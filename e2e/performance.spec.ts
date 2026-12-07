import { cpus, release } from 'node:os';
import { expect, test } from '@playwright/test';

const profiles = [
  { name: 'desktop', width: 1280, height: 800, dpr: 1, cpu: 1, latencyMs: 20, downloadMbit: 12, uploadMbit: 4, lcpMs: 2500 },
  { name: 'phone emulation', width: 390, height: 844, dpr: 2, cpu: 3, latencyMs: 60, downloadMbit: 4, uploadMbit: 2, lcpMs: 3000 },
] as const;

type PageMetrics = {
  lcpMs: number;
  layoutShifts: Array<{ time: number; score: number }>;
};
type MetricsWindow = Window & { __roboPageMetrics?: PageMetrics };

function peakLayoutShift(shifts: PageMetrics['layoutShifts']): number {
  let peak = 0;
  let start = -Infinity;
  let previous = -Infinity;
  let total = 0;
  for (const { time, score } of shifts) {
    if (time - previous >= 1000 || time - start >= 5000) {
      start = time;
      total = 0;
    }
    total += score;
    peak = Math.max(peak, total);
    previous = time;
  }
  return peak;
}

function percentile(values: number[], fraction: number): number {
  return [...values].sort((a, b) => a - b)[Math.ceil(values.length * fraction) - 1]!;
}

for (const profile of profiles) {
  test(`@perf cold landing and launch budgets on ${profile.name}`, async ({ browser, baseURL }, info) => {
    test.setTimeout(180_000);
    const runs = [];
    for (let sample = 0; sample < 3; sample += 1) {
      const context = await browser.newContext({
        baseURL,
        viewport: { width: profile.width, height: profile.height },
        deviceScaleFactor: profile.dpr,
        isMobile: profile.dpr > 1,
        hasTouch: profile.dpr > 1,
      });
      try {
        const page = await context.newPage();
        const devTools = await context.newCDPSession(page);
        await devTools.send('Network.enable');
        await devTools.send('Network.setCacheDisabled', { cacheDisabled: true });
        await devTools.send('Network.emulateNetworkConditions', {
          offline: false,
          latency: profile.latencyMs,
          downloadThroughput: profile.downloadMbit * 125_000,
          uploadThroughput: profile.uploadMbit * 125_000,
        });
        await devTools.send('Emulation.setCPUThrottlingRate', { rate: profile.cpu });
        await page.addInitScript(() => {
          const metrics: PageMetrics = { lcpMs: 0, layoutShifts: [] };
          Object.defineProperty(window, '__roboPageMetrics', { value: metrics });
          new PerformanceObserver((records) => {
            for (const entry of records.getEntries()) metrics.lcpMs = entry.startTime;
          }).observe({ type: 'largest-contentful-paint', buffered: true });
          new PerformanceObserver((records) => {
            for (const entry of records.getEntries()) {
              const shift = entry as PerformanceEntry & { hadRecentInput: boolean; value: number };
              if (!shift.hadRecentInput) metrics.layoutShifts.push({ time: shift.startTime, score: shift.value });
            }
          }).observe({ type: 'layout-shift', buffered: true });
        });
        await page.goto('/');
        await page.waitForFunction(() => ((window as MetricsWindow).__roboPageMetrics?.lcpMs ?? 0) > 0);
        await page.waitForLoadState('networkidle');
        const metrics = await page.evaluate(() => (window as MetricsWindow).__roboPageMetrics);
        if (!metrics) throw new Error('Missing landing performance metrics.');
        const start = performance.now();
        await page.goto('/#app', { waitUntil: 'domcontentloaded' });
        await page.getByRole('button', { name: 'E-STOP', exact: true }).click({ timeout: 30_000 });
        runs.push({ lcpMs: metrics.lcpMs, cls: peakLayoutShift(metrics.layoutShifts), timeToActionMs: Math.round(performance.now() - start) });
      } finally {
        await context.close();
      }
    }

    const summary = {
      lcpMs: { p50: percentile(runs.map((run) => run.lcpMs), 0.5), p95: percentile(runs.map((run) => run.lcpMs), 0.95) },
      cls: { p50: percentile(runs.map((run) => run.cls), 0.5), p95: percentile(runs.map((run) => run.cls), 0.95) },
      timeToActionMs: { p50: percentile(runs.map((run) => run.timeToActionMs), 0.5), p95: percentile(runs.map((run) => run.timeToActionMs), 0.95) },
    };
    await info.attach('profile-metrics', {
      body: JSON.stringify({ browser: browser.version(), platform: process.platform, osRelease: release(), cpu: cpus()[0]?.model, profile, runs, summary }, null, 2),
      contentType: 'application/json',
    });
    expect.soft(summary.lcpMs.p95, 'landing LCP p95').toBeLessThanOrEqual(profile.lcpMs);
    expect.soft(summary.cls.p95, 'landing CLS p95').toBeLessThanOrEqual(0.1);
    expect.soft(summary.timeToActionMs.p95, 'time from app navigation to actionable E-STOP p95').toBeLessThanOrEqual(5_000);
  });
}
