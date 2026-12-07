# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: workflows.spec.ts >> compact touch workflow >> @e2e add, wire, edit, run, stop and export on a compact viewport
- Location: e2e\workflows.spec.ts:7:3

# Error details

```
Test timeout of 90000ms exceeded.
```

```
Error: locator.selectOption: Test timeout of 90000ms exceeded.
Call log:
  - waiting for getByRole('group', { name: 'From', exact: true }).getByLabel('Part', { exact: true })

```

# Test source

```ts
  1  | import { readFile } from 'node:fs/promises';
  2  | import { expect, test } from '@playwright/test';
  3  | 
  4  | test.describe('compact touch workflow', () => {
  5  |   test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  6  | 
  7  |   test('@e2e add, wire, edit, run, stop and export on a compact viewport', async ({ page }, info) => {
  8  |     await page.goto('/#app?preset=actuator_lab');
  9  |     const workspace = page.getByRole('navigation', { name: 'Studio workspace' });
  10 |     await workspace.getByRole('button', { name: 'Parts', exact: true }).tap();
  11 |     const parts = page.getByRole('complementary', { name: 'Parts library' });
  12 |     await parts.getByRole('textbox', { name: 'Search parts' }).fill('10 kOhm Potentiometer');
  13 |     await parts.getByRole('button', { name: /10 kOhm Potentiometer/ }).tap();
  14 |     await workspace.getByRole('button', { name: 'Inspect', exact: true }).tap();
  15 |     await page.getByText('Wire by pin', { exact: true }).tap();
  16 |     const from = page.getByRole('group', { name: 'From', exact: true });
  17 |     const to = page.getByRole('group', { name: 'To', exact: true });
> 18 |     await from.getByLabel('Part', { exact: true }).selectOption({ label: 'Splice GND' });
     |                                                    ^ Error: locator.selectOption: Test timeout of 90000ms exceeded.
  19 |     await from.getByLabel('Pin', { exact: true }).selectOption('J');
  20 |     await to.getByLabel('Part', { exact: true }).selectOption({ label: 'Pot 10k 1' });
  21 |     await to.getByLabel('Pin', { exact: true }).selectOption('A');
  22 |     await page.getByRole('button', { name: 'Connect pins' }).tap();
  23 |     await expect(page.getByText('Wire added.', { exact: true })).toBeVisible();
  24 | 
  25 |     await workspace.getByRole('button', { name: 'Code', exact: true }).tap();
  26 |     const sketch = 'void setup() { Serial.println("Compact bench ready"); }\nvoid loop() { delay(25); }';
  27 |     await page.getByRole('textbox', { name: 'Sketch editor', exact: true }).fill(sketch);
  28 |     const simulation = page.getByRole('group', { name: 'Simulation controls' });
  29 |     await simulation.getByRole('button', { name: 'Run', exact: true }).tap();
  30 |     await page.getByRole('group', { name: 'Project panels' }).getByRole('button', { name: 'Serial' }).tap();
  31 |     await expect(page.getByText('Compact bench ready', { exact: true })).toBeVisible();
  32 |     await simulation.getByRole('button', { name: 'E-STOP' }).tap();
  33 |     await expect(simulation.getByRole('button', { name: 'Run', exact: true })).toBeVisible();
  34 | 
  35 |     await workspace.getByRole('button', { name: 'More', exact: true }).tap();
  36 |     await page.getByRole('button', { name: 'Build it for real' }).tap();
  37 |     const dialog = page.getByRole('dialog', { name: 'Build package' });
  38 |     const [download] = await Promise.all([
  39 |       page.waitForEvent('download'),
  40 |       dialog.getByRole('button', { name: 'Download netlist' }).tap(),
  41 |     ]);
  42 |     const path = info.outputPath('compact-build-netlist.json');
  43 |     await download.saveAs(path);
  44 |     const exported = JSON.parse(await readFile(path, 'utf8')) as {
  45 |       components: Array<{ id: string; kind: string }>;
  46 |       wires: Array<{ from: { componentId: string; pinId: string }; to: { componentId: string; pinId: string } }>;
  47 |     };
  48 |     const potentiometer = exported.components.find(({ kind }) => kind === 'pot_10k');
  49 |     expect(potentiometer).toBeDefined();
  50 |     expect(exported.wires).toContainEqual(expect.objectContaining({
  51 |       from: { componentId: 'sp_gnd', pinId: 'J' },
  52 |       to: { componentId: potentiometer?.id, pinId: 'A' },
  53 |     }));
  54 |     await dialog.getByRole('button', { name: 'Close', exact: true }).tap();
  55 |   });
  56 | });
  57 | 
  58 | test('@e2e the no-key design assistant verifies and builds an offline request', async ({ page }) => {
  59 |   await page.goto('/#app?preset=blank_bench');
  60 |   const attemptedProviderRequests: string[] = [];
  61 |   page.on('request', (request) => {
  62 |     const url = new URL(request.url());
  63 |     if (url.pathname === '/api/design/chat' || url.hostname === 'openrouter.ai') attemptedProviderRequests.push(url.pathname);
  64 |   });
  65 |   await page.getByRole('group', { name: 'Project panels' }).getByRole('button', { name: 'Design' }).click();
  66 |   await expect(page.getByRole('checkbox', { name: 'Offline planner' })).toBeDisabled();
  67 |   await page.getByPlaceholder('What should it do?').fill('Build a bench project with an OLED and an HC-SR04.');
  68 |   await page.getByRole('button', { name: 'Send', exact: true }).click();
  69 |   const apply = page.getByRole('button', { name: 'Build on the bench' });
  70 |   await expect(apply).toBeEnabled();
  71 |   await apply.click();
  72 |   const finish = page.getByRole('button', { name: 'Finish now' });
  73 |   if (await finish.isVisible()) await finish.click();
  74 |   await expect(page.getByText(/Built: \d+ steps/)).toBeVisible();
  75 |   expect(attemptedProviderRequests).toEqual([]);
  76 | });
  77 | 
  78 | test('@visual DHT11 V1.3 renders a catalog thumbnail or reports unavailable graphics', async ({ page }, info) => {
  79 |   await page.goto('/#app?preset=blank_bench');
  80 |   const library = page.getByRole('complementary', { name: 'Parts library' });
  81 |   await library.getByRole('textbox', { name: 'Search parts' }).fill('Aosong DHT11');
  82 |   const card = library.getByRole('button', { name: /Aosong DHT11 Temperature & Humidity/ });
  83 |   const picture = card.getByRole('img', { name: 'Aosong DHT11 Temperature & Humidity' });
  84 |   const unavailable = card.getByText('3D preview unavailable', { exact: true });
  85 |   await expect(picture.or(unavailable)).toBeVisible();
  86 |   const rendered = await picture.isVisible();
  87 |   if (info.project.name === 'chromium') expect(rendered).toBe(true);
  88 |   if (rendered) await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  89 |   await card.screenshot({ path: info.outputPath('dht11-v1.3-catalog.png') });
  90 |   await card.click();
  91 |   await expect(page.getByRole('link', { name: 'Aosong V1.3_20170331 datasheet' })).toBeVisible();
  92 |   const canvas = page.locator('.viewport-canvas canvas').first();
  93 |   const fallback = page.getByRole('region', { name: '3D graphics fallback' });
  94 |   await expect(canvas.or(fallback).first()).toBeVisible();
  95 |   if (info.project.name === 'chromium') await expect(canvas).toBeVisible();
  96 |   await page.screenshot({ path: info.outputPath('dht11-v1.3-bench.png') });
  97 | });
  98 | 
```