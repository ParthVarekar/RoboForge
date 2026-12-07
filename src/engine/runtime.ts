import { createActuatorLibraries, type DhtReading } from './actuatorLibs';
import { SKETCH_SOURCE_URL, transpileArduinoSketch, type SketchProblem } from './sketchTranspiler';
import { MonoGfx, SSD1306_WHITE } from './displays/gfx';
import { createDisplayLibraries } from './displays/libraries';
import type { DisplayBench, Ssd1306Panel } from './displays/panels';
import { decodeSketchText, encodeSketchText, formatPrintValue } from './printFormat';
import { SketchVm, SketchVmStopped } from './sketchVm';
import { DEFAULT_BOARD_PROFILE, quantizeAdc, type BoardProfile } from './boardProfiles';

export type PinModeValue = 'INPUT' | 'OUTPUT' | 'INPUT_PULLUP';

export interface SerialEntry {
  id: number;
  timeMs: number;
  text: string;
  level: 'info' | 'warn' | 'error' | 'rx';
}

export interface SignalSample {
  timeMs: number;
  pwm25: number;
  pwm27: number;
  distCm: number;
  yawDeg: number;
}

export interface HardwareEnvironmentHooks {
  boardProfile?: () => BoardProfile;
  readAnalogVolts?: (pin: number) => number | null;
  isEsp32Powered: () => boolean;
  isMpuReady: () => boolean;
  isOledReady?: () => boolean;
  isUltrasonicReady: (trigPin: number, echoPin: number) => boolean;
  readUltrasonicCm: () => number | null;
  readYawDeg: () => number;
  readYawRateDegPerSec: () => number;
  zeroYaw: () => void;
  readExternalPinHigh?: (pin: number) => boolean;
  /** Lines shown by the simple `oled` helper (also drawn on the bench's OLED when `displays` is given). */
  onOledUpdate?: (lines: string[]) => void;
  /** The display modules on the bench (OLED, LCD), driven by the display libraries and the `oled` helper. */
  displays?: () => DisplayBench | null;
  /** The DHT sensor wired and powered with DATA on this pin, with the air it measures; null if none answers there. */
  readDht?: (pin: number) => DhtReading | null;
  onSerial: (entry: SerialEntry) => void;
  /** A fault while the sketch runs; `line` is the sketch line when it can be found from the stack. */
  onRuntimeError: (message: string, line?: number) => void;
  onRunningChange?: (running: boolean) => void;
  clock?: {
    nowMs: () => number;
    sleep: (ms: number, isStopped: () => boolean) => Promise<void>;
  };
  /** Stop a loop that runs this long (real time) without delay()/yield(). Default 8000 ms. */
  watchdogMs?: number;
}

export type StartResult =
  | { ok: true; warnings: SketchProblem[] }
  | { ok: false; error: string; line?: number; problems: SketchProblem[] };

const INPUT_ONLY_PINS = new Set([34, 35, 36, 39]);

function validatePin(pin: number): void {
  if (!Number.isInteger(pin) || pin < 0 || pin > 39) throw new Error('ESP32 GPIO must be an integer from 0 to 39.');
}

/** Initialize the isolated VM before starting a time-sensitive run. */
export function preloadSketchRuntime() {
  return import('quickjs-emscripten').then(({ getQuickJS }) => getQuickJS());
}

class StopSignal extends Error {
  constructor() {
    super('STOP_SIGNAL');
  }
}

class WatchdogError extends Error {
  constructor(line: number | undefined, seconds: number) {
    super(
      `watchdog: the loop${line ? ` on line ${line}` : ''} ran for ${seconds} s without delay() or yield(), so the simulator stopped the sketch. Add a delay() inside long-running loops.`,
    );
  }
}

const SKETCH_FRAME = new RegExp(`${SKETCH_SOURCE_URL.split('.').join('\\.')}:([0-9]+)(?::[0-9]+)?`);

/** Sketch line of the innermost sketch frame in an error's stack, if there is one. */
function sketchLineOf(err: unknown, lineOffset: number): number | undefined {
  const m = SKETCH_FRAME.exec(err instanceof Error ? (err.stack ?? '') : '');
  if (!m) return undefined;
  const line = Number(m[1]) - 1 - lineOffset;
  return line >= 1 ? line : undefined;
}

/** JavaScript error text in the words a C++ programmer expects. */
function friendlyRuntimeMessage(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  const undef = /^(\w+) is not defined$/.exec(msg);
  if (undef) return `'${undef[1]}' was not declared in this scope`;
  const notFn = /^(.+) is not a function$/.exec(msg);
  if (notFn) return `'${notFn[1]}' is not a function`;
  if (/Assignment to constant variable/.test(msg)) return 'assignment to a const variable';
  return msg;
}

/**
 * In-browser virtual ESP32/FC HAL runtime executing transpiled sketches against live
 * GPIO/PWM registers, serial console buffers, 0.96" OLED frame buffer, tactile button inputs,
 * oscilloscope signal samples, and wired sensor hooks.
 */
export class VirtualEsp32Runtime {
  private pinModes = new Map<number, PinModeValue>();
  private pinPwm = new Map<number, number>();
  private running = false;
  private stopRequested = false;
  private runId = 0;
  private startPerfMs = 0;
  private serialSeq = 1;
  private serialRxQueue: string[] = [];
  private serialLineBuf = '';
  private oledLines: string[] = ['ROBOFORGE', 'READY'];
  private oledCurLine = '';
  private signalHistory: SignalSample[] = [];
  private lastSampleMs = -100;
  private guardTicks = 0;
  private lastYieldReal = 0;
  private lastPauseReal = 0;
  private lineOffset = 2;
  private ledcChannels = new Map<number, number>();
  /** Servo pulse width (us) per pin, while a Servo object sends pulses there. */
  private servoPulse = new Map<number, number>();
  /** tone() per pin: frequency and, for a timed tone, when it ends (sketch clock). */
  private tones = new Map<number, { freq: number; untilMs: number | null }>();
  private loopPromise: Promise<void> | null = null;
  private sketchVm: SketchVm | null = null;
  /** Hints already shown this run (each once). */
  private hintsShown = new Set<string>();
  private displayTick: ((now: number) => void) | null = null;
  private readonly hooks: HardwareEnvironmentHooks;

  constructor(hooks: HardwareEnvironmentHooks) {
    this.hooks = hooks;
  }

  /**
   * Returns a read-only snapshot of all GPIO PWM values (0..255).
   */
  public getPinPwmMap(): ReadonlyMap<number, number> {
    return this.pinPwm;
  }

  /** Servo pulse widths (us) by GPIO, for the pins a Servo object is attached to. */
  public getServoPulses(): ReadonlyMap<number, number> {
    return this.servoPulse;
  }

  /** Frequencies (Hz) of the tone() calls still sounding, by GPIO. */
  public getActiveTones(): ReadonlyMap<number, number> {
    const out = new Map<number, number>();
    if (!this.running) return out;
    const now = this.nowMs();
    for (const [pin, t] of this.tones) if (t.untilMs === null || now < t.untilMs) out.set(pin, t.freq);
    return out;
  }

  /**
   * Returns the rolling time-series signal history for the live oscilloscope plotter.
   */
  public getSignalHistory(): readonly SignalSample[] {
    return this.signalHistory;
  }

  /**
   * Returns the current text lines displayed on the virtual 0.96" OLED I2C display.
   */
  public getOledLines(): readonly string[] {
    return this.oledLines;
  }

  /**
   * Returns whether the sketch loop is currently executing.
   */
  public isRunning(): boolean {
    return this.running;
  }

  /**
   * Queues an incoming serial command line for `Serial.available()` / `Serial.readStringUntil()`.
   */
  public pushSerialInput(line: string): void {
    const bounded = line.slice(0, 4_096);
    if (this.serialRxQueue.length >= 64) this.serialRxQueue.shift();
    this.serialRxQueue.push(encodeSketchText(bounded));
    this.emitSerial(`> ${bounded}`, 'rx');
  }

  /**
   * Appends a telemetry sample to the oscilloscope ring buffer (throttled to ~25 Hz).
   */
  private nowMs(): number {
    return this.hooks.clock ? this.hooks.clock.nowMs() : performance.now();
  }

  public recordSignalSample(): void {
    if (!this.running) return;
    const now = Math.max(0, Math.round(this.nowMs() - this.startPerfMs));
    if (now - this.lastSampleMs < 40) return;
    this.lastSampleMs = now;
    const dist = this.hooks.readUltrasonicCm();
    this.signalHistory.push({
      timeMs: now,
      pwm25: this.pinPwm.get(25) ?? 0,
      pwm27: this.pinPwm.get(27) ?? 0,
      distCm: dist !== null ? Math.min(200, Math.max(0, dist)) : 0,
      yawDeg: this.hooks.readYawDeg(),
    });
    if (this.signalHistory.length > 220) {
      this.signalHistory.shift();
    }
  }

  /**
   * Compiles and starts running an Arduino/ESP32 sketch asynchronously.
   */
  public start(source: string): StartResult {
    this.stop();
    const compiled = transpileArduinoSketch(source);
    if (!compiled.ok) {
      return { ok: false, error: compiled.message, line: compiled.line, problems: compiled.problems };
    }
    this.lineOffset = compiled.lineOffset;
    this.ledcChannels.clear();
    this.servoPulse.clear();
    this.tones.clear();

    this.pinModes.clear();
    this.pinPwm.clear();
    this.serialLineBuf = '';
    this.oledLines = [];
    this.oledCurLine = '';
    this.hintsShown.clear();
    this.signalHistory = [];
    this.lastSampleMs = -100;
    this.stopRequested = false;
    this.running = true;
    this.hooks.onRunningChange?.(true);
    this.startPerfMs = this.nowMs();
    this.guardTicks = 0;
    this.lastYieldReal = performance.now();
    this.lastPauseReal = this.lastYieldReal;

    this.loopPromise = this.executeSketch(this.runId, compiled.jsSource);
    return { ok: true, warnings: compiled.warnings };
  }

  /**
   * Immediately halts execution and zeroes all GPIO PWM outputs.
   */
  public stop(): void {
    this.runId += 1;
    this.sketchVm?.stop();
    this.stopRequested = true;
    this.running = false;
    this.pinPwm.clear();
    // no more servo pulses (a servo then stays where it is) and no more tones
    this.servoPulse.clear();
    this.tones.clear();
    this.hooks.onRunningChange?.(false);
  }

  /**
   * Waits for the currently executing async loop task to settle (used primarily in tests).
   */
  public async waitUntilStopped(): Promise<void> {
    if (this.loopPromise) {
      await this.loopPromise;
    }
  }

  private async executeSketch(id: number, source: string): Promise<void> {
    let interpreter: SketchVm | undefined;
    try {
      const module = await preloadSketchRuntime();
      if (this.runId !== id) return;
      this.startPerfMs = this.nowMs();
      this.lastPauseReal = this.lastYieldReal = performance.now();
      interpreter = new SketchVm(module);
      this.sketchVm = interpreter;
      const { setup, loop } = interpreter.load(source, this.createHal(id));
      await this.runLifecycle(id, setup, loop);
    } catch (error) {
      if (this.runId === id && !(error instanceof SketchVmStopped)) {
        const message = friendlyRuntimeMessage(error);
        this.running = false;
        this.pinPwm.clear();
        this.servoPulse.clear();
        this.tones.clear();
        this.hooks.onRunningChange?.(false);
        this.hooks.onRuntimeError(message, sketchLineOf(error, this.lineOffset));
      }
    } finally {
      if (this.sketchVm === interpreter) this.sketchVm = null;
      interpreter?.dispose();
    }
  }

  private async runLifecycle(
    id: number,
    setupFn: (() => Promise<void>) | null,
    loopFn: (() => Promise<void>) | null,
  ): Promise<void> {
    try {
      if (!this.hooks.isEsp32Powered()) {
        this.emitSerial('Controller unpowered: connect regulated power & common GND.', 'warn');
        this.running = false;
        this.hooks.onRunningChange?.(false);
        return;
      }
      if (setupFn) await setupFn();
      if (this.runId !== id) return;
      this.displayTick?.(this.nowMs());
      while (this.runId === id && !this.stopRequested && loopFn) {
        if (!this.hooks.isEsp32Powered()) {
          this.emitSerial('Controller power lost — MCU halted.', 'error');
          break;
        }
        await loopFn();
        if (this.runId !== id) return;
        this.displayTick?.(this.nowMs());
        // the board's loop task pauses between loop() calls, which also feeds the watchdog
        this.lastPauseReal = performance.now();
        await this.sleep(16, id);
      }
    } catch (err) {
      if (this.runId === id && !(err instanceof StopSignal) && !(err instanceof SketchVmStopped)) {
        const msg = friendlyRuntimeMessage(err);
        const line = sketchLineOf(err, this.lineOffset);
        this.emitSerial(`Runtime fault${line ? ` (line ${line})` : ''}: ${msg}`, 'error');
        this.hooks.onRuntimeError(msg, line);
      }
    } finally {
      if (this.runId === id) {
        this.running = false;
        this.pinPwm.clear();
        this.servoPulse.clear();
        this.tones.clear();
        this.hooks.onRunningChange?.(false);
      }
    }
  }

  private emitSerial(text: string, level: SerialEntry['level'] = 'info'): void {
    this.hooks.onSerial({
      id: this.serialSeq++,
      timeMs: Math.round(this.nowMs() - this.startPerfMs),
      text,
      level,
    });
  }

  private sleep(ms: number, id: number): Promise<void> {
    const stopped = () => this.stopRequested || this.runId !== id;
    if (stopped()) return Promise.reject(new StopSignal());
    if (this.hooks.clock) {
      return this.hooks.clock.sleep(ms, stopped).then(() => {
        if (stopped()) throw new StopSignal();
      });
    }
    const clamped = Math.max(0, Math.min(30_000, ms));
    return new Promise((resolve, reject) => {
      const start = performance.now();
      const step = () => {
        if (stopped()) {
          reject(new StopSignal());
          return;
        }
        if (performance.now() - start >= clamped) {
          resolve();
          return;
        }
        setTimeout(step, Math.min(15, Math.max(1, clamped - (performance.now() - start))));
      };
      setTimeout(step, Math.min(15, clamped));
    });
  }

  private createHal(id: number) {
    const checkStop = () => {
      if (this.stopRequested || this.runId !== id) throw new StopSignal();
    };

    const writePwm = (pin: number, value: number) => {
      checkStop();
      validatePin(pin);
      if (!Number.isFinite(value)) throw new Error('PWM duty must be finite.');
      if (INPUT_ONLY_PINS.has(pin)) {
        throw new Error(`GPIO${pin} is input-only on ESP32 and cannot drive output.`);
      }
      const clamped = Math.max(0, Math.min(255, Math.round(value)));
      this.pinPwm.set(pin, clamped);
    };

    const formatValue = formatPrintValue;
    const libs = createDisplayLibraries({
      bench: () => this.hooks.displays?.() ?? null,
      nowMs: () => this.nowMs(),
      hint: (text) => {
        if (this.hintsShown.has(text)) return;
        this.hintsShown.add(text);
        this.emitSerial(text, 'warn');
      },
      checkStop,
    });
    this.displayTick = libs.tick;
    const hintOnce = (text: string) => {
      if (this.hintsShown.has(text)) return;
      this.hintsShown.add(text);
      this.emitSerial(text, 'warn');
    };
    const actuators = createActuatorLibraries({
      checkStop,
      nowMs: () => Math.max(0, this.nowMs() - this.startPerfMs),
      hint: hintOnce,
      assertOutput: (pin, what) => {
        validatePin(pin);
        if (INPUT_ONLY_PINS.has(pin)) throw new Error(`${what}: GPIO${pin} is input-only on ESP32 and cannot drive an output.`);
      },
      setServoPulse: (pin, us) => {
        if (us === null) this.servoPulse.delete(pin);
        else this.servoPulse.set(pin, us);
      },
      setTone: (pin, freq, untilMs) => {
        // the sketch clock counts from the start; tones keep the absolute end time
        this.tones.set(pin, { freq, untilMs: untilMs === null ? null : untilMs + this.startPerfMs });
      },
      clearTone: (pin) => {
        this.tones.delete(pin);
      },
      readDht: (pin) => this.hooks.readDht?.(pin) ?? null,
    });
    /** The simple `oled` helper draws its lines with the built-in font on the first OLED that is wired. */
    const helperGfx = new MonoGfx(128, 64);
    const helperOled = (): Ssd1306Panel | null => {
      const bench = this.hooks.displays?.();
      if (!bench) return null;
      for (const d of bench.wiring()) {
        if (d.kind !== 'oled_ssd1306' || !d.powered || d.sdaGpio === null || d.sclGpio === null) continue;
        const p = bench.panel(d.componentId);
        if (p && p.type === 'oled') return p;
      }
      return null;
    };
    const drawHelperLines = () => {
      const panel = helperOled();
      if (!panel) return;
      helperGfx.setRotation(0);
      helperGfx._alloc();
      helperGfx.setTextWrap(false);
      helperGfx.setTextColor(SSD1306_WHITE);
      this.oledLines.forEach((line, i) => {
        helperGfx.setCursor(0, i * 8);
        helperGfx.print(line);
      });
      panel.on = true;
      panel.inverted = false;
      panel.load(helperGfx._frame(), 128, 64);
    };
    /** delay()/yield(): sleeps and restarts the watchdog window. */
    const userPause = (ms: number) => {
      this.lastPauseReal = performance.now();
      return this.sleep(ms, id).then(() => {
        this.lastPauseReal = performance.now();
      });
    };
    const watchdogMs = this.hooks.watchdogMs ?? 8000;
    const adc = (this.hooks.boardProfile?.() ?? DEFAULT_BOARD_PROFILE).adc;
    let adcBits = adc?.defaultBits ?? 12;

    return {
      OUTPUT: 'OUTPUT' as PinModeValue,
      INPUT: 'INPUT' as PinModeValue,
      INPUT_PULLUP: 'INPUT_PULLUP' as PinModeValue,
      HIGH: 1,
      LOW: 0,
      PI: Math.PI,
      LED_BUILTIN: 2,
      BIN: 2,
      OCT: 8,
      DEC: 10,
      HEX: 16,
      ...libs.constants,
      ...actuators.constants,
      Wire: libs.Wire,
      Adafruit_SSD1306: libs.Adafruit_SSD1306,
      LiquidCrystal_I2C: libs.LiquidCrystal_I2C,
      Servo: actuators.Servo,
      DHT: actuators.DHT,
      tone: actuators.tone,
      noTone: actuators.noTone,
      pinMode: (pin: number, mode: PinModeValue) => {
        checkStop();
        validatePin(pin);
        if (mode !== 'INPUT' && mode !== 'OUTPUT' && mode !== 'INPUT_PULLUP') throw new Error('Unsupported GPIO mode.');
        if (mode === 'OUTPUT' && INPUT_ONLY_PINS.has(pin)) {
          throw new Error(`pinMode(GPIO${pin}, OUTPUT) invalid: GPIO34–39 are input-only on ESP32.`);
        }
        this.pinModes.set(pin, mode);
      },
      digitalWrite: (pin: number, val: number | boolean) => writePwm(pin, val ? 255 : 0),
      digitalRead: (pin: number) => {
        checkStop();
        validatePin(pin);
        if (this.hooks.readExternalPinHigh?.(pin)) return 1;
        return (this.pinPwm.get(pin) ?? 0) >= 128 ? 1 : 0;
      },
      analogWrite: (pin: number, pwm: number) => writePwm(pin, pwm),
      analogReadResolution: (bits: number) => {
        checkStop();
        if (!adc) throw new Error('ADC is unavailable on the selected virtual board.');
        if (!Number.isInteger(bits) || bits < 1 || bits > 16) throw new Error('ADC resolution must be an integer from 1 to 16.');
        adcBits = bits;
      },
      analogRead: (pin: number) => {
        checkStop();
        if (!adc?.pins.has(pin)) throw new Error(`GPIO${pin} has no modeled ADC input on this board.`);
        const voltage = this.hooks.readAnalogVolts?.(pin);
        if (voltage === null || voltage === undefined || !Number.isFinite(voltage)) {
          hintOnce(`GPIO${pin}: ADC voltage unavailable. Connect a node with a modeled DC voltage.`);
          return 0;
        }
        return quantizeAdc(voltage, adcBits, adc.fullScaleVolts);
      },
      ledcWrite: (pinOrChannel: number, pwm: number) => writePwm(this.ledcChannels.get(pinOrChannel) ?? pinOrChannel, pwm),
      ledcSetup: (_channel: number, freq: number, _bits: number) => freq,
      ledcAttachPin: (pin: number, channel: number) => {
        checkStop();
        validatePin(pin);
        if (!Number.isInteger(channel) || channel < 0 || channel > 15) throw new Error('LEDC channel must be an integer from 0 to 15.');
        this.ledcChannels.set(channel, pin);
      },
      ledcAttach: (_pin: number, _freq: number, _bits: number) => true,
      millis: () => Math.max(0, Math.round(this.nowMs() - this.startPerfMs)),
      micros: () => Math.max(0, Math.round((this.nowMs() - this.startPerfMs) * 1000)),
      delay: (ms: number) => userPause(ms),
      delayMicroseconds: (us: number) => userPause(Math.ceil(Math.max(0, us) / 1000)),
      yieldTask: () => userPause(0),
      /**
       * Called from every loop condition. Every 64 passes it looks at the clock: it gives the page a moment every
       * ~12 ms (so a busy loop never freezes the tab) and stops a loop that ran watchdogMs without delay().
       */
      guard: (line?: number) => {
        checkStop();
        this.guardTicks += 1;
        if ((this.guardTicks & 63) !== 0) return;
        const now = performance.now();
        if (now - this.lastPauseReal > watchdogMs) throw new WatchdogError(line, Math.round(watchdogMs / 1000));
        if (now - this.lastYieldReal >= 12) {
          this.lastYieldReal = now;
          return this.sleep(0, id);
        }
      },
      ultrasonicReadCm: (trigPin: number, echoPin: number): number => {
        checkStop();
        if (!this.hooks.isUltrasonicReady(trigPin, echoPin)) return -1;
        const dist = this.hooks.readUltrasonicCm();
        return dist === null ? -1 : Number(dist.toFixed(1));
      },
      pulseIn: (echoPin: number, _state: number): number => {
        checkStop();
        if (!this.hooks.isUltrasonicReady(-1, echoPin)) return 0;
        const dist = this.hooks.readUltrasonicCm();
        return dist === null ? 0 : Math.round(dist * 58.2);
      },
      abs: Math.abs,
      min: Math.min,
      max: Math.max,
      sq: (x: number) => x * x,
      sqrt: Math.sqrt,
      pow: Math.pow,
      sin: Math.sin,
      cos: Math.cos,
      tan: Math.tan,
      isnan: (x: number) => Number.isNaN(x),
      atan2: Math.atan2,
      hypot: Math.hypot,
      fmod: (a: number, b: number) => a % b,
      floor: Math.floor,
      ceil: Math.ceil,
      round: Math.round,
      random: (a: number, b?: number) =>
        b === undefined ? Math.floor(Math.random() * a) : Math.floor(a + Math.random() * (b - a)),
      randomSeed: (_seed: number) => undefined,
      bitRead: (x: number, n: number) => (x >>> n) & 1,
      bitSet: (x: number, n: number) => x | (1 << n),
      bitClear: (x: number, n: number) => x & ~(1 << n),
      bitWrite: (x: number, n: number, b: number) => (b ? x | (1 << n) : x & ~(1 << n)),
      highByte: (x: number) => (x >>> 8) & 0xff,
      lowByte: (x: number) => x & 0xff,
      toInt: (str: unknown) => {
        const n = parseInt(String(str).trim(), 10);
        return Number.isNaN(n) ? 0 : n;
      },
      toFloat: (str: unknown) => {
        const n = parseFloat(String(str).trim());
        return Number.isNaN(n) ? 0 : n;
      },
      strEquals: (a: unknown, b: unknown) => String(a) === String(b),
      strEqualsIgnoreCase: (a: unknown, b: unknown) => String(a).toLowerCase() === String(b).toLowerCase(),
      radians: (deg: number) => (deg * Math.PI) / 180,
      degrees: (rad: number) => (rad * 180) / Math.PI,
      constrain: (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x)),
      map: (x: number, inMin: number, inMax: number, outMin: number, outMax: number) =>
        ((x - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin,
      Serial: {
        begin: (baud: number) => this.emitSerial(`Serial ready at ${baud} baud.`, 'info'),
        print: (val: unknown, format?: number) => {
          this.serialLineBuf = (this.serialLineBuf + formatValue(val, format)).slice(0, 4_096);
        },
        println: (val: unknown = '', format?: number) => {
          const line = (this.serialLineBuf + formatValue(val, format)).slice(0, 4_096);
          this.serialLineBuf = '';
          this.emitSerial(decodeSketchText(line), 'info');
        },
        available: () => this.serialRxQueue.length,
        readStringUntil: (_delim = '\n') => this.serialRxQueue.shift() ?? '',
      },
      imu: {
        begin: () => {
          if (!this.hooks.isMpuReady()) {
            this.emitSerial('MPU6050 not detected — check VCC, GND, SDA, and SCL wiring.', 'warn');
            return false;
          }
          this.hooks.zeroYaw();
          this.emitSerial('MPU6050 ready (yaw zeroed).', 'info');
          return true;
        },
        readYawDeg: () => (this.hooks.isMpuReady() ? this.hooks.readYawDeg() : 0),
        readYawRate: () => (this.hooks.isMpuReady() ? this.hooks.readYawRateDegPerSec() : 0),
        zero: () => {
          if (this.hooks.isMpuReady()) this.hooks.zeroYaw();
        },
        ready: () => this.hooks.isMpuReady(),
      },
      oled: {
        clear: () => {
          this.oledLines = [];
          this.oledCurLine = '';
          if (this.hooks.isOledReady?.() !== false) this.hooks.onOledUpdate?.([]);
          drawHelperLines();
        },
        print: (val: unknown, format?: number) => {
          this.oledCurLine = (this.oledCurLine + formatValue(val, format)).slice(0, 4_096);
        },
        println: (val: unknown = '', format?: number) => {
          const line = (this.oledCurLine + formatValue(val, format)).slice(0, 4_096);
          this.oledCurLine = '';
          // eight rows of the built-in 6 x 8 font fit the 64-pixel screen; older lines scroll off the top
          this.oledLines = [...this.oledLines.slice(-7), line];
          if (this.hooks.isOledReady?.() !== false) this.hooks.onOledUpdate?.(this.oledLines);
          drawHelperLines();
        },
      },
    };
  }
}
