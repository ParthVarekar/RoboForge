# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: studio.spec.ts >> @e2e landing can launch the bench and the emergency stop remains available
- Location: e2e\studio.spec.ts:21:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByLabel('Starter Preset')
Expected: visible
Timeout: 15000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByLabel('Starter Preset') with timeout 15000ms
  - waiting for getByLabel('Starter Preset')

```

# Test source

```ts
  1   | import AxeBuilder from '@axe-core/playwright';
  2   | import { expect, test, type Page } from '@playwright/test';
  3   | import { STUDIO_PRESETS } from '../src/catalog/presets';
  4   | 
  5   | function observePage(page: Page) {
  6   |   const issues: string[] = [];
  7   |   page.on('console', (message) => {
  8   |     if (message.type() === 'error') issues.push(`console: ${message.text()}`);
  9   |   });
  10  |   page.on('pageerror', (error) => issues.push(`page: ${error.message}`));
  11  |   page.on('requestfailed', (request) => {
  12  |     const error = request.failure()?.errorText ?? '';
  13  |     if (!/ABORT|CANCEL/i.test(error)) issues.push(`request: ${new URL(request.url()).pathname} ${error}`);
  14  |   });
  15  |   page.on('response', (response) => {
  16  |     if (response.status() >= 400) issues.push(`http: ${new URL(response.url()).pathname} ${response.status()}`);
  17  |   });
  18  |   return issues;
  19  | }
  20  | 
  21  | test('@e2e landing can launch the bench and the emergency stop remains available', async ({ page, browser }, info) => {
  22  |   const issues = observePage(page);
  23  |   await page.goto('/');
  24  |   const launch = page.getByRole('button', { name: 'Open Studio', exact: true }).first();
  25  |   await expect(launch).toBeVisible();
  26  |   await launch.focus();
  27  |   await page.keyboard.press('Enter');
> 28  |   await expect(page.getByLabel('Starter Preset')).toBeVisible();
      |                                                   ^ Error: expect(locator).toBeVisible() failed
  29  |   await expect(page.getByRole('button', { name: 'E-STOP', exact: true })).toBeInViewport();
  30  |   await info.attach('browser', { body: browser.version(), contentType: 'text/plain' });
  31  |   expect(issues).toEqual([]);
  32  | });
  33  | 
  34  | test('@e2e every preset can be opened and fitted', async ({ page }, info) => {
  35  |   test.setTimeout(240_000);
  36  |   const issues = observePage(page);
  37  |   await page.goto('/#app');
  38  |   const preset = page.getByLabel('Starter Preset');
  39  |   const confirm = page.getByRole('button', { name: 'Replace my build' });
  40  |   const fit = page.getByRole('button', { name: 'Fit', exact: true });
  41  |   for (const { id } of STUDIO_PRESETS) {
  42  |     if (await preset.inputValue() !== id) {
  43  |       await preset.selectOption(id);
  44  |       await expect.poll(async () => (await preset.inputValue()) === id || (await confirm.isVisible())).toBe(true);
  45  |       if (await confirm.isVisible()) await confirm.click();
  46  |     }
  47  |     await expect(preset).toHaveValue(id);
  48  |     await fit.click();
  49  |     await expect(page.locator('.viewport-canvas canvas').first()).toBeVisible();
  50  |     if (info.project.name === 'chromium') await page.screenshot({ path: info.outputPath(`preset-${id}.png`) });
  51  |   }
  52  |   expect(issues).toEqual([]);
  53  | });
  54  | 
  55  | const viewports = [
  56  |   [320, 568], [360, 800], [390, 844], [430, 932], [768, 1024],
  57  |   [820, 1180], [1024, 768], [1280, 800], [1440, 900], [1920, 1080],
  58  | ] as const;
  59  | 
  60  | test('@visual viewport and theme matrix preserves emergency stop and avoids document overflow', async ({ page }, info) => {
  61  |   test.setTimeout(240_000);
  62  |   const issues = observePage(page);
  63  |   await page.goto('/#app');
  64  |   await expect(page.getByLabel('Starter Preset')).toBeVisible();
  65  |   const themeToggle = page.getByRole('button', { name: 'Toggle Light or Dark Theme' });
  66  |   const emergencyStop = page.getByRole('button', { name: 'E-STOP', exact: true });
  67  |   const measurements = [];
  68  |   for (const theme of ['light', 'dark']) {
  69  |     for (const [width, height] of viewports) {
  70  |       await page.setViewportSize({ width, height });
  71  |       const dimensions = await page.evaluate(() => ({
  72  |         width: innerWidth,
  73  |         scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
  74  |       }));
  75  |       const stop = await emergencyStop.boundingBox();
  76  |       const emergencyVisible = stop !== null && stop.x >= 0 && stop.y >= 0 && stop.x + stop.width <= width + 1 && stop.y + stop.height <= height + 1;
  77  |       measurements.push({ ...dimensions, height, theme, emergencyVisible });
  78  |       if (info.project.name === 'chromium') await page.screenshot({ path: info.outputPath(`${width}x${height}-${theme}.png`) });
  79  |     }
  80  |     if (theme === 'light') await themeToggle.click();
  81  |   }
  82  |   await info.attach('viewport-matrix', { body: JSON.stringify(measurements, null, 2), contentType: 'application/json' });
  83  |   expect(issues).toEqual([]);
  84  |   expect(measurements.filter(({ scrollWidth, width, emergencyVisible }) => scrollWidth > width + 1 || !emergencyVisible)).toEqual([]);
  85  | });
  86  | 
  87  | test('@visual landing and bench accessibility', async ({ page }, info) => {
  88  |   const findings = [];
  89  |   for (const route of ['/', '/#app']) {
  90  |     await page.goto(route);
  91  |     if (route === '/') await expect(page.getByRole('button', { name: 'Open Studio' }).first()).toBeVisible();
  92  |     else await expect(page.getByLabel('Starter Preset')).toBeVisible();
  93  |     const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  94  |     findings.push(...result.violations.map(({ id, impact, nodes }) => ({ route, id, impact, targets: nodes.map(({ target }) => target) })));
  95  |   }
  96  |   await info.attach('axe', { body: JSON.stringify(findings, null, 2), contentType: 'application/json' });
  97  |   expect(findings.filter(({ impact }) => impact === 'critical' || impact === 'serious')).toEqual([]);
  98  | });
  99  | 
  100 | test('@perf initial landing and studio render timings', async ({ page, browser }, info) => {
  101 |   const issues = observePage(page);
  102 |   const measurements = [];
  103 |   for (const [route, ready] of [
  104 |     ['/', page.getByRole('button', { name: 'Open Studio', exact: true }).first()],
  105 |     ['/#app', page.getByLabel('Starter Preset')],
  106 |   ] as const) {
  107 |     const start = performance.now();
  108 |     await page.goto(route);
  109 |     await expect(ready).toBeVisible();
  110 |     measurements.push({ route, timeToControlMs: Math.round(performance.now() - start) });
  111 |   }
  112 |   await info.attach('load-timings', {
  113 |     body: JSON.stringify({ browser: browser.version(), platform: process.platform, measurements }, null, 2),
  114 |     contentType: 'application/json',
  115 |   });
  116 |   expect(issues).toEqual([]);
  117 | });
  118 | 
```