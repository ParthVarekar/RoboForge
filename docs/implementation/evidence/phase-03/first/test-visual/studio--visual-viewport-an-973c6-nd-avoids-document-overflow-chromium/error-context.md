# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: studio.spec.ts >> @visual viewport and theme matrix preserves emergency stop and avoids document overflow
- Location: e2e\studio.spec.ts:72:1

# Error details

```
Test timeout of 240000ms exceeded.
```

```
Error: page.screenshot: Test timeout of 240000ms exceeded.
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - link "Skip to workspace" [ref=e4] [cursor=pointer]:
    - /url: "#studio-workspace"
  - banner [ref=e5]:
    - generic [ref=e6]:
      - button "RoboForge Studio Trial" [ref=e7] [cursor=pointer]:
        - generic [ref=e11]: RoboForge Studio
        - generic [ref=e12]: Trial
      - button "Undo (Ctrl+Z)" [disabled] [ref=e13]
      - button "Redo (Ctrl+Y)" [disabled] [ref=e17]
      - combobox "Starter Preset" [ref=e21]:
        - option "RoboForge 2WD Rover (Wired)" [selected]
        - option "Autonomous 360° Room Mapper"
        - option "5-Inch Freestyle Quadcopter"
        - option "Circuit Fault Diagnostics Lab"
        - 'option "Display Lab: OLED + 16x2 LCD"'
        - 'option "Actuator Lab: servo, buzzer, relay, DHT22"'
        - option "Blank Workbench"
      - group "Workspace mode" [ref=e22]:
        - button "Bench" [pressed] [ref=e23] [cursor=pointer]
        - button "Arena" [ref=e27] [cursor=pointer]
    - group "Simulation controls" [ref=e31]:
      - button "Run" [ref=e32] [cursor=pointer]
      - button "E-STOP" [ref=e35] [cursor=pointer]
    - generic [ref=e38]:
      - 'button "Guard: ON" [ref=e39] [cursor=pointer]'
      - button "Build it for real" [ref=e44] [cursor=pointer]
      - button "Projects" [ref=e47] [cursor=pointer]
      - generic [ref=e48] [cursor=pointer]:
        - text: Import
        - button "Import" [ref=e52]
      - button "Toggle Light or Dark Theme" [ref=e53] [cursor=pointer]
  - main [ref=e60]:
    - generic [ref=e61]:
      - toolbar "CAD Workbench Tools" [ref=e62]:
        - button "Box" [ref=e63] [cursor=pointer]
        - button "Cylinder" [ref=e68] [cursor=pointer]
        - button "Standoff" [ref=e73] [cursor=pointer]
        - button "CF Plate" [ref=e77] [cursor=pointer]
        - button "Select" [ref=e84] [cursor=pointer]
        - button "Wire" [ref=e88] [cursor=pointer]
        - button "Move" [ref=e96] [cursor=pointer]
        - button "Lift" [ref=e103] [cursor=pointer]
        - button "Turn" [ref=e108] [cursor=pointer]
        - button "+15°" [disabled] [ref=e114]
        - button "Copy" [disabled] [ref=e119]
        - button "Delete" [disabled] [ref=e124]
        - button "Measure" [ref=e130] [cursor=pointer]
        - button "CoM" [ref=e138] [cursor=pointer]
      - generic [ref=e142]:
        - generic [ref=e145]:
          - button "Browser 20 items" [ref=e147] [cursor=pointer]:
            - strong [ref=e151]: Browser
            - generic [ref=e152]: 20 items
          - generic [ref=e155]:
            - generic [ref=e156]:
              - generic [ref=e157]: HC-SR04 TARGET
              - generic [ref=e158]: 85 cm
            - slider [ref=e159]: "85"
        - generic "3D Orientation Gizmo (click to reset Isometric view)" [ref=e161] [cursor=pointer]:
          - img [ref=e162]:
            - generic [ref=e166]: X
            - generic [ref=e168]: "Y"
            - generic [ref=e170]: Z
        - generic [ref=e171]:
          - button "Iso" [ref=e172] [cursor=pointer]
          - button "Top" [ref=e173] [cursor=pointer]
          - button "Front" [ref=e174] [cursor=pointer]
          - button "Right" [ref=e175] [cursor=pointer]
          - button "Fit" [ref=e176] [cursor=pointer]
          - button "Mat" [ref=e177] [cursor=pointer]
          - button "Zoom out" [ref=e178] [cursor=pointer]
          - button "Zoom in" [ref=e180] [cursor=pointer]
  - navigation "Studio workspace" [ref=e182]:
    - button "Bench" [pressed] [ref=e183]
    - button "Parts" [ref=e184]
    - button "Code" [ref=e185]
    - button "Inspect" [ref=e186]
    - button "Arena" [ref=e187]
    - button "More" [ref=e188]
  - contentinfo [ref=e189]:
    - generic [ref=e190]:
      - generic [ref=e191]:
        - text: Units
        - strong [ref=e192]: mm
      - generic [ref=e193]:
        - text: Snap
        - strong [ref=e194]: "1"
      - generic [ref=e195]:
        - text: Turn
        - strong [ref=e196]: 15°
      - generic [ref=e197]: X 0.0 · Y 0.0
      - generic [ref=e198]:
        - text: Parts
        - strong [ref=e199]: "20"
      - generic [ref=e200]: Nothing selected
    - generic [ref=e201]:
      - generic [ref=e202]:
        - text: Mass
        - strong [ref=e203]: 373 g
      - generic [ref=e204]:
        - text: Est.
        - strong [ref=e205]: ₹5,729
      - generic [ref=e206]: No problems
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
  28  |   await expect(page.getByLabel('Starter Preset')).toBeVisible();
  29  |   await expect(page.locator('.toolbar .btn-estop')).toBeInViewport();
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
  41  |   const canvas = page.locator('.viewport-canvas canvas').first();
  42  |   const fallback = page.getByRole('region', { name: '3D graphics fallback' });
  43  |   const rendering = [];
  44  |   for (const { id } of STUDIO_PRESETS) {
  45  |     if (await preset.inputValue() !== id) {
  46  |       await preset.selectOption(id);
  47  |       await expect.poll(async () => (await preset.inputValue()) === id || (await confirm.isVisible())).toBe(true);
  48  |       if (await confirm.isVisible()) await confirm.click();
  49  |     }
  50  |     await expect(preset).toHaveValue(id);
  51  |     await expect(canvas.or(fallback).first()).toBeVisible();
  52  |     if (await fallback.isVisible()) {
  53  |       expect(info.project.name).not.toBe('chromium');
  54  |       await expect(fallback.getByRole('button', { name: 'Retry 3D' })).toBeVisible();
  55  |       rendering.push({ preset: id, renderer: 'fallback' });
  56  |     } else {
  57  |       await fit.click({ timeout: 15_000 });
  58  |       await expect(canvas).toBeVisible();
  59  |       rendering.push({ preset: id, renderer: 'webgl' });
  60  |     }
  61  |     if (info.project.name === 'chromium') await page.screenshot({ path: info.outputPath(`preset-${id}.png`) });
  62  |   }
  63  |   await info.attach('preset-renderers', { body: JSON.stringify(rendering, null, 2), contentType: 'application/json' });
  64  |   expect(issues).toEqual([]);
  65  | });
  66  | 
  67  | const viewports = [
  68  |   [320, 568], [360, 800], [390, 844], [430, 932], [768, 1024],
  69  |   [820, 1180], [1024, 768], [1280, 800], [1440, 900], [1920, 1080],
  70  | ] as const;
  71  | 
  72  | test('@visual viewport and theme matrix preserves emergency stop and avoids document overflow', async ({ page }, info) => {
  73  |   test.setTimeout(240_000);
  74  |   const issues = observePage(page);
  75  |   await page.goto('/#app');
  76  |   await expect(page.getByLabel('Starter Preset')).toBeVisible();
  77  |   const themeToggle = page.getByRole('button', { name: 'Toggle Light or Dark Theme' });
  78  |   const emergencyStop = page.getByRole('button', { name: 'E-STOP', exact: true });
  79  |   const measurements = [];
  80  |   for (const theme of ['light', 'dark']) {
  81  |     for (const [width, height] of viewports) {
  82  |       await page.setViewportSize({ width, height });
  83  |       const dimensions = await page.evaluate(() => ({
  84  |         width: innerWidth,
  85  |         scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
  86  |       }));
  87  |       const stop = await emergencyStop.boundingBox();
  88  |       const emergencyVisible = stop !== null && stop.x >= 0 && stop.y >= 0 && stop.x + stop.width <= width + 1 && stop.y + stop.height <= height + 1;
  89  |       measurements.push({ ...dimensions, height, theme, emergencyVisible });
> 90  |       if (info.project.name === 'chromium') await page.screenshot({ path: info.outputPath(`${width}x${height}-${theme}.png`) });
      |                                                        ^ Error: page.screenshot: Test timeout of 240000ms exceeded.
  91  |     }
  92  |     if (theme === 'light') await themeToggle.click();
  93  |   }
  94  |   await info.attach('viewport-matrix', { body: JSON.stringify(measurements, null, 2), contentType: 'application/json' });
  95  |   expect(issues).toEqual([]);
  96  |   expect(measurements.filter(({ scrollWidth, width, emergencyVisible }) => scrollWidth > width + 1 || !emergencyVisible)).toEqual([]);
  97  | });
  98  | 
  99  | test('@visual landing and bench accessibility', async ({ page }, info) => {
  100 |   const findings = [];
  101 |   for (const route of ['/', '/#app']) {
  102 |     await page.goto(route);
  103 |     if (route === '/') await expect(page.getByRole('button', { name: 'Open Studio' }).first()).toBeVisible();
  104 |     else await expect(page.getByLabel('Starter Preset')).toBeVisible();
  105 |     const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  106 |     findings.push(...result.violations.map(({ id, impact, nodes }) => ({ route, id, impact, targets: nodes.map(({ target }) => target) })));
  107 |   }
  108 |   await info.attach('axe', { body: JSON.stringify(findings, null, 2), contentType: 'application/json' });
  109 |   expect(findings.filter(({ impact }) => impact === 'critical' || impact === 'serious')).toEqual([]);
  110 | });
  111 | 
  112 | test('@perf initial landing and studio render timings', async ({ page, browser }, info) => {
  113 |   const issues = observePage(page);
  114 |   const measurements = [];
  115 |   for (const [route, ready] of [
  116 |     ['/', page.getByRole('button', { name: 'Open Studio', exact: true }).first()],
  117 |     ['/#app', page.getByLabel('Starter Preset')],
  118 |   ] as const) {
  119 |     const start = performance.now();
  120 |     await page.goto(route);
  121 |     await expect(ready).toBeVisible();
  122 |     measurements.push({ route, timeToControlMs: Math.round(performance.now() - start) });
  123 |   }
  124 |   await info.attach('load-timings', {
  125 |     body: JSON.stringify({ browser: browser.version(), platform: process.platform, measurements }, null, 2),
  126 |     contentType: 'application/json',
  127 |   });
  128 |   expect(issues).toEqual([]);
  129 | });
  130 | 
```