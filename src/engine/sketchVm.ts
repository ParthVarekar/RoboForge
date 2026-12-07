import type { QuickJSContext, QuickJSDeferredPromise, QuickJSHandle, QuickJSWASMModule } from 'quickjs-emscripten';
import { halClass, halEntry } from './halApi';
import { SKETCH_SOURCE_URL } from './sketchTranspiler';

const MAX_ARGS = 16;
const MAX_ARRAY = 16_384;
const MAX_STRING = 65_536;
const MAX_DEVICES = 64;
const CPU_SLICE_MS = 100;
const MIN_INTERRUPT_POLLS = 8;
const MAX_INTERRUPT_POLLS = 4096;
const MAX_WAIT_WITHOUT_HAL_MS = 8_000;
const memoryLimit = 8 * 1024 * 1024;
const stackLimit = 256 * 1024;

type Hal = Record<string, unknown>;
type Routine = () => Promise<void>;

export class SketchVmStopped extends Error {}

/** One QuickJS runtime per sketch. Its globals live in WASM and its only host functions are the modeled HAL. */
export class SketchVm {
  private readonly vm: QuickJSContext;
  private readonly deferred = new Set<QuickJSDeferredPromise>();
  private readonly owned: QuickJSHandle[] = [];
  private deadline = 0;
  private interruptPolls = 0;
  private cancelled = false;
  private wake: (() => void) | undefined;
  private devices = 0;

  constructor(module: QuickJSWASMModule) {
    this.vm = module.newContext();
    this.vm.runtime.setMemoryLimit(memoryLimit);
    this.vm.runtime.setMaxStackSize(stackLimit);
    this.vm.runtime.setInterruptHandler(() => {
      this.interruptPolls += 1;
      // Host scheduling can consume a time slice before a short guest call has done any work.
      return this.cancelled || this.interruptPolls >= MAX_INTERRUPT_POLLS ||
        (this.interruptPolls >= MIN_INTERRUPT_POLLS && performance.now() >= this.deadline);
    });
  }

  public load(source: string, hal: Hal): { setup: Routine | null; loop: Routine | null } {
    this.setDeadline();
    const bridge = this.vm.newObject();
    try {
      for (const [name, value] of Object.entries(hal)) {
        const member = halClass(name);
        let property: QuickJSHandle;
        if (typeof value === 'function') {
          property = this.vm.newFunction(name, (...args) => {
            const values = this.readArgs(args);
            if (member && ++this.devices > MAX_DEVICES) throw new Error('Sketch device instance limit reached.');
            if (name === 'Adafruit_SSD1306' && values.length >= 2 && (Number(values[0]) > 128 || Number(values[1]) > 64)) {
              throw new Error('The modeled SSD1306 buffer is at most 128 × 64 pixels.');
            }
            const result: unknown = Reflect.apply(value, undefined, values);
            return member && result && typeof result === 'object'
              ? this.wrapDevice(result, member.members?.map((entry) => entry.name) ?? [])
              : this.writeValue(result);
          });
        } else if (value && typeof value === 'object') {
          property = this.wrapDevice(value, halEntry(name)?.members?.map((entry) => entry.name) ?? []);
        } else {
          property = this.writeValue(value);
        }
        this.vm.setProp(bridge, name, property);
        property.dispose();
      }
      this.setDeadline();
      const factory = this.vm.unwrapResult(this.vm.evalCode(`(function(__hal){\n${source}\n})`, SKETCH_SOURCE_URL));
      try {
        this.setDeadline();
        const exports = this.vm.unwrapResult(this.vm.callFunction(factory, this.vm.undefined, bridge));
        try {
          return { setup: this.routine(exports, 'setup'), loop: this.routine(exports, 'loop') };
        } finally {
          exports.dispose();
        }
      } finally {
        factory.dispose();
      }
    } finally {
      bridge.dispose();
    }
  }

  public stop(): void {
    this.cancelled = true;
    this.wake?.();
  }

  public dispose(): void {
    this.stop();
    for (const pending of this.deferred) pending.dispose();
    this.deferred.clear();
    for (const handle of this.owned) handle.dispose();
    this.owned.length = 0;
    this.vm.dispose();
  }

  private setDeadline(): void {
    if (this.cancelled) throw new SketchVmStopped();
    this.interruptPolls = 0;
    this.deadline = performance.now() + CPU_SLICE_MS;
  }

  private routine(exports: QuickJSHandle, name: string): Routine | null {
    const method = this.vm.getProp(exports, name);
    if (this.vm.typeof(method) !== 'function') {
      method.dispose();
      return null;
    }
    this.owned.push(method);
    return async () => {
      this.setDeadline();
      const result = this.vm.unwrapResult(this.vm.callFunction(method, this.vm.undefined));
      try {
        let lastProgress = performance.now();
        while (!this.cancelled) {
          this.setDeadline();
          const state = this.vm.getPromiseState(result);
          if (state.type === 'fulfilled' && state.notAPromise) return;
          if (state.type !== 'pending') {
            this.vm.unwrapResult(state).dispose();
            return;
          }
          if (this.vm.runtime.hasPendingJob()) {
            this.vm.unwrapResult(this.vm.runtime.executePendingJobs(128));
            lastProgress = performance.now();
            if (this.vm.runtime.hasPendingJob()) await new Promise<void>((resolve) => setTimeout(resolve, 0));
          } else {
            if (!this.deferred.size && performance.now() - lastProgress > MAX_WAIT_WITHOUT_HAL_MS) {
              throw new Error('watchdog: the sketch stopped making progress.');
            }
            await this.waitForHost();
          }
        }
        throw new SketchVmStopped();
      } finally {
        result.dispose();
      }
    };
  }

  private waitForHost(): Promise<void> {
    return new Promise((resolve) => {
      const ready = () => {
        clearTimeout(timer);
        this.wake = undefined;
        resolve();
      };
      const timer = setTimeout(ready, 40);
      this.wake = ready;
    });
  }

  private readArgs(args: readonly QuickJSHandle[]): unknown[] {
    if (args.length > MAX_ARGS) throw new Error('Too many HAL arguments.');
    return args.map((arg) => this.readValue(arg));
  }

  private readValue(arg: QuickJSHandle, allowArray = true): unknown {
    switch (this.vm.typeof(arg)) {
      case 'number': return this.vm.getNumber(arg);
      case 'boolean': return this.vm.eq(arg, this.vm.true);
      case 'string': {
        const text = this.vm.getString(arg);
        if (text.length > MAX_STRING) throw new Error('HAL text argument is too large.');
        return text;
      }
      case 'undefined': return undefined;
      case 'object': {
        if (this.vm.eq(arg, this.vm.null)) return null;
        if (!allowArray) throw new Error('HAL arrays must contain scalar values.');
        const lengthHandle = this.vm.getProp(arg, 'length');
        const length = this.vm.typeof(lengthHandle) === 'number' ? this.vm.getNumber(lengthHandle) : undefined;
        lengthHandle.dispose();
        // The SSD1306 constructor selects the modeled Wire bus when given an object.
        if (length === undefined) return undefined;
        if (!Number.isInteger(length) || length < 0 || length > MAX_ARRAY) throw new Error('HAL array argument is too large.');
        const values: unknown[] = [];
        for (let index = 0; index < length; index += 1) {
          const item = this.vm.getProp(arg, index);
          try {
            values.push(this.readValue(item, false));
          } finally {
            item.dispose();
          }
        }
        return values;
      }
      default: throw new Error('HAL arguments must be values rather than executable code.');
    }
  }

  private wrapDevice(device: object, methods: string[]): QuickJSHandle {
    const wrapped = this.vm.newObject();
    for (const name of methods) {
      const method: unknown = Reflect.get(device, name);
      if (typeof method !== 'function') continue;
      const fn = this.vm.newFunction(name, (...args) => {
        const values = this.readArgs(args);
        if (/^(?:draw|fill)/.test(name) && values.some((value) => typeof value === 'number' && (!Number.isFinite(value) || Math.abs(value) > 512))) {
          throw new Error('Display drawing coordinates exceed the modeled workspace.');
        }
        if (name === 'drawBitmap' && (Math.abs(Number(values[3])) > 128 || Math.abs(Number(values[4])) > 64)) {
          throw new Error('Display bitmap exceeds the modeled panel dimensions.');
        }
        return this.writeValue(Reflect.apply(method, device, values));
      });
      this.vm.setProp(wrapped, name, fn);
      fn.dispose();
    }
    return wrapped;
  }

  private writeValue(value: unknown): QuickJSHandle {
    if (value instanceof Promise) {
      const pending = this.vm.newPromise();
      this.deferred.add(pending);
      void value.then(
        () => { if (!this.cancelled) this.settle(pending); },
        (error: unknown) => { if (!this.cancelled) this.settle(pending, error instanceof Error ? error : new Error('HAL operation ended.')); },
      );
      return pending.handle.dup();
    }
    if (value === undefined) return this.vm.undefined;
    if (value === null) return this.vm.null;
    if (typeof value === 'boolean') return value ? this.vm.true : this.vm.false;
    if (typeof value === 'number') return this.vm.newNumber(value);
    if (typeof value === 'string') return this.vm.newString(value);
    throw new Error('Unsupported HAL result.');
  }

  private settle(pending: QuickJSDeferredPromise, error?: Error): void {
    try {
      this.setDeadline();
      if (!error) pending.resolve();
      else {
        const guestError = this.vm.newError(error.message);
        try {
          pending.reject(guestError);
        } finally {
          guestError.dispose();
        }
      }
    } finally {
      this.deferred.delete(pending);
      pending.dispose();
      this.wake?.();
    }
  }
}
