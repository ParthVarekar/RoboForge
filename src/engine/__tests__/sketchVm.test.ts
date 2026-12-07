import { describe, expect, it, vi } from 'vitest';
import { preloadSketchRuntime } from '../runtime';
import { SketchVm, SketchVmStopped } from '../sketchVm';

describe('isolated sketch VM', () => {
  it('exposes sketch values and leaves browser and system APIs outside the guest', async () => {
    const vm = new SketchVm(await preloadSketchRuntime());
    try {
      const observed: string[] = [];
      const { setup } = vm.load(`
        async function setup() {
          __hal.report([typeof window, typeof fetch, typeof indexedDB, typeof process].join(','));
        }
        return { setup };
      `, { report: (text: string) => observed.push(text) });
      await setup?.();
      expect(observed).toEqual(['undefined,undefined,undefined,undefined']);
    } finally {
      vm.dispose();
    }
  });

  it('interrupts an uncooperative compute loop within one second', async () => {
    const vm = new SketchVm(await preloadSketchRuntime());
    try {
      const { setup } = vm.load('return { setup: function setup() { while (true) {} } };', {});
      const start = performance.now();
      await expect(setup?.()).rejects.toThrow(/interrupt/i);
      expect(performance.now() - start).toBeLessThan(1_000);
    } finally {
      vm.dispose();
    }
  });

  it('lets short guest calls finish when the host is rescheduled during a time slice', async () => {
    const vm = new SketchVm(await preloadSketchRuntime());
    const report = vi.fn();
    const { setup } = vm.load('return { setup: function setup() { __hal.report(42); } };', { report });
    let mockTime = 0;
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => (mockTime += 200));
    try {
      await setup?.();
      expect(report).toHaveBeenCalledExactlyOnceWith(42);
    } finally {
      clock.mockRestore();
      vm.dispose();
    }
  });

  it('disposes a paused run immediately and ignores its later result', async () => {
    const vm = new SketchVm(await preloadSketchRuntime());
    let finish: (() => void) | undefined;
    const { setup } = vm.load('return { setup: async function setup() { await __hal.pause(); } };', {
      pause: () => new Promise<void>((resolve) => { finish = resolve; }),
    });
    try {
      const pending = setup?.();
      vm.stop();
      await expect(pending).rejects.toBeInstanceOf(SketchVmStopped);
    } finally {
      vm.dispose();
      finish?.();
    }
  });
});
