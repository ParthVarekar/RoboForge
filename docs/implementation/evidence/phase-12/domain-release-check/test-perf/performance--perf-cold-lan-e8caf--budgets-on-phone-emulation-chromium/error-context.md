# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: performance.spec.ts >> @perf cold landing and launch budgets on phone emulation
- Location: e2e\performance.spec.ts:37:3

# Error details

```
Error: landing LCP p95

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 3000
Received:    3256
```

```
Error: time from app navigation to actionable E-STOP p95

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 5000
Received:    18974
```

# Test source

```ts
  1   | import { cpus, release } from 'node:os';
  2   | import { expect, test } from '@playwright/test';
  3   | 
  4   | const profiles = [
  5   |   { name: 'desktop', width: 1280, height: 800, dpr: 1, cpu: 1, latencyMs: 20, downloadMbit: 12, uploadMbit: 4, lcpMs: 2500 },
  6   |   { name: 'phone emulation', width: 390, height: 844, dpr: 2, cpu: 3, latencyMs: 60, downloadMbit: 4, uploadMbit: 2, lcpMs: 3000 },
  7   | ] as const;
  8   | 
  9   | type PageMetrics = {
  10  |   lcpMs: number;
  11  |   layoutShifts: Array<{ time: number; score: number }>;
  12  | };
  13  | type MetricsWindow = Window & { __roboPageMetrics?: PageMetrics };
  14  | 
  15  | function peakLayoutShift(shifts: PageMetrics['layoutShifts']): number {
  16  |   let peak = 0;
  17  |   let start = -Infinity;
  18  |   let previous = -Infinity;
  19  |   let total = 0;
  20  |   for (const { time, score } of shifts) {
  21  |     if (time - previous >= 1000 || time - start >= 5000) {
  22  |       start = time;
  23  |       total = 0;
  24  |     }
  25  |     total += score;
  26  |     peak = Math.max(peak, total);
  27  |     previous = time;
  28  |   }
  29  |   return peak;
  30  | }
  31  | 
  32  | function percentile(values: number[], fraction: number): number {
  33  |   return [...values].sort((a, b) => a - b)[Math.ceil(values.length * fraction) - 1]!;
  34  | }
  35  | 
  36  | for (const profile of profiles) {
  37  |   test(`@perf cold landing and launch budgets on ${profile.name}`, async ({ browser, baseURL }, info) => {
  38  |     test.setTimeout(180_000);
  39  |     const runs = [];
  40  |     for (let sample = 0; sample < 3; sample += 1) {
  41  |       const context = await browser.newContext({
  42  |         baseURL,
  43  |         viewport: { width: profile.width, height: profile.height },
  44  |         deviceScaleFactor: profile.dpr,
  45  |         isMobile: profile.dpr > 1,
  46  |         hasTouch: profile.dpr > 1,
  47  |       });
  48  |       try {
  49  |         const page = await context.newPage();
  50  |         const devTools = await context.newCDPSession(page);
  51  |         await devTools.send('Network.enable');
  52  |         await devTools.send('Network.setCacheDisabled', { cacheDisabled: true });
  53  |         await devTools.send('Network.emulateNetworkConditions', {
  54  |           offline: false,
  55  |           latency: profile.latencyMs,
  56  |           downloadThroughput: profile.downloadMbit * 125_000,
  57  |           uploadThroughput: profile.uploadMbit * 125_000,
  58  |         });
  59  |         await devTools.send('Emulation.setCPUThrottlingRate', { rate: profile.cpu });
  60  |         await page.addInitScript(() => {
  61  |           const metrics: PageMetrics = { lcpMs: 0, layoutShifts: [] };
  62  |           Object.defineProperty(window, '__roboPageMetrics', { value: metrics });
  63  |           new PerformanceObserver((records) => {
  64  |             for (const entry of records.getEntries()) metrics.lcpMs = entry.startTime;
  65  |           }).observe({ type: 'largest-contentful-paint', buffered: true });
  66  |           new PerformanceObserver((records) => {
  67  |             for (const entry of records.getEntries()) {
  68  |               const shift = entry as PerformanceEntry & { hadRecentInput: boolean; value: number };
  69  |               if (!shift.hadRecentInput) metrics.layoutShifts.push({ time: shift.startTime, score: shift.value });
  70  |             }
  71  |           }).observe({ type: 'layout-shift', buffered: true });
  72  |         });
  73  |         await page.goto('/');
  74  |         await page.waitForFunction(() => ((window as MetricsWindow).__roboPageMetrics?.lcpMs ?? 0) > 0);
  75  |         await page.waitForLoadState('networkidle');
  76  |         const metrics = await page.evaluate(() => (window as MetricsWindow).__roboPageMetrics);
  77  |         if (!metrics) throw new Error('Missing landing performance metrics.');
  78  |         const start = performance.now();
  79  |         await page.goto('/#app', { waitUntil: 'domcontentloaded' });
  80  |         await page.getByRole('button', { name: 'E-STOP', exact: true }).click({ timeout: 30_000 });
  81  |         runs.push({ lcpMs: metrics.lcpMs, cls: peakLayoutShift(metrics.layoutShifts), timeToActionMs: Math.round(performance.now() - start) });
  82  |       } finally {
  83  |         await context.close();
  84  |       }
  85  |     }
  86  | 
  87  |     const summary = {
  88  |       lcpMs: { p50: percentile(runs.map((run) => run.lcpMs), 0.5), p95: percentile(runs.map((run) => run.lcpMs), 0.95) },
  89  |       cls: { p50: percentile(runs.map((run) => run.cls), 0.5), p95: percentile(runs.map((run) => run.cls), 0.95) },
  90  |       timeToActionMs: { p50: percentile(runs.map((run) => run.timeToActionMs), 0.5), p95: percentile(runs.map((run) => run.timeToActionMs), 0.95) },
  91  |     };
  92  |     await info.attach('profile-metrics', {
  93  |       body: JSON.stringify({ browser: browser.version(), platform: process.platform, osRelease: release(), cpu: cpus()[0]?.model, profile, runs, summary }, null, 2),
  94  |       contentType: 'application/json',
  95  |     });
  96  |     expect.soft(summary.lcpMs.p95, 'landing LCP p95').toBeLessThanOrEqual(profile.lcpMs);
  97  |     expect.soft(summary.cls.p95, 'landing CLS p95').toBeLessThanOrEqual(0.1);
> 98  |     expect.soft(summary.timeToActionMs.p95, 'time from app navigation to actionable E-STOP p95').toBeLessThanOrEqual(5_000);
      |                                                                                                  ^ Error: time from app navigation to actionable E-STOP p95
  99  |   });
  100 | }
  101 | 
```