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

# Page snapshot

```yaml
- generic [ref=e3]:
  - link "Skip to workspace" [ref=e4] [cursor=pointer]:
    - /url: "#studio-workspace"
  - banner [ref=e5]:
    - generic [ref=e6]:
      - button "RoboForge Studio Trial" [ref=e7] [cursor=pointer]:
        - generic [ref=e19]: RoboForge Studio
        - generic [ref=e20]: Trial
      - button "Undo (Ctrl+Z)" [ref=e21] [cursor=pointer]
      - button "Redo (Ctrl+Y)" [disabled] [ref=e25]
      - combobox "Starter Preset" [ref=e29]:
        - option "RoboForge 2WD Rover (Wired)"
        - option "Autonomous 360° Room Mapper"
        - option "5-Inch Freestyle Quadcopter"
        - option "Circuit Fault Diagnostics Lab"
        - 'option "Display Lab: OLED + 16x2 LCD"'
        - 'option "Actuator Lab: servo, buzzer, relay, DHT22" [selected]'
        - option "Blank Workbench"
    - group "Simulation controls" [ref=e30]:
      - button "Run" [ref=e31] [cursor=pointer]
      - button "E-STOP" [ref=e34] [cursor=pointer]
  - main [ref=e39]:
    - region "Project tools" [ref=e40]:
      - group "Project panels" [ref=e41]:
        - button "Inspect" [pressed] [ref=e42] [cursor=pointer]
        - button "Design" [ref=e45] [cursor=pointer]
        - button "Code" [ref=e52] [cursor=pointer]
        - button "Serial" [ref=e57] [cursor=pointer]
        - button "Scope" [ref=e61] [cursor=pointer]
        - button "Map" [ref=e64] [cursor=pointer]
        - button "Twin" [ref=e69] [cursor=pointer]
        - button "Nets" [ref=e80] [cursor=pointer]
      - generic [ref=e81]:
        - group [ref=e82]:
          - generic "Wire by pin" [active] [ref=e83]
          - generic [ref=e84]:
            - group "From" [ref=e85]:
              - generic [ref=e87]:
                - text: Part
                - combobox "Part" [ref=e88]:
                  - option "Choose a part" [selected]
                  - option "ESP32 Main"
                  - option "SG90 Servo"
                  - option "Buzzer"
                  - option "Relay 5V"
                  - option "R LED"
                  - option "Relay LED"
                  - option "DHT22"
                  - option "R pull-up"
                  - option "Splice 3V3"
                  - option "Splice 5V"
                  - option "Splice GND"
                  - option "LM2596 5.2V"
                  - option "2S Li-Ion 7.4V"
                  - option "Pot 10k 1"
              - generic [ref=e89]:
                - text: Pin
                - combobox "Pin" [disabled] [ref=e90]:
                  - option "Choose a pin" [selected]
            - group "To" [ref=e91]:
              - generic [ref=e93]:
                - text: Part
                - combobox "Part" [ref=e94]:
                  - option "Choose a part" [selected]
                  - option "ESP32 Main"
                  - option "SG90 Servo"
                  - option "Buzzer"
                  - option "Relay 5V"
                  - option "R LED"
                  - option "Relay LED"
                  - option "DHT22"
                  - option "R pull-up"
                  - option "Splice 3V3"
                  - option "Splice 5V"
                  - option "Splice GND"
                  - option "LM2596 5.2V"
                  - option "2S Li-Ion 7.4V"
                  - option "Pot 10k 1"
              - generic [ref=e95]:
                - text: Pin
                - combobox "Pin" [disabled] [ref=e96]:
                  - option "Choose a pin" [selected]
            - button "Connect pins" [disabled] [ref=e97]
            - status
        - generic [ref=e98]:
          - generic [ref=e99]:
            - strong [ref=e100]: Pot 10k 1
            - generic [ref=e101]: 2 g
          - textbox "Component Label" [ref=e102]: Pot 10k 1
          - generic [ref=e103]:
            - generic [ref=e104]:
              - text: X (mm)
              - spinbutton "X (mm)" [ref=e105]: "25"
            - generic [ref=e106]:
              - text: Lift Z (mm)
              - spinbutton "Lift Z (mm)" [ref=e107]: "5"
            - generic [ref=e108]:
              - text: Y (mm)
              - spinbutton "Y (mm)" [ref=e109]: "5"
          - generic [ref=e110]:
            - button "+15°" [ref=e111] [cursor=pointer]
            - button "Duplicate" [ref=e115] [cursor=pointer]
            - button "Delete" [ref=e119] [cursor=pointer]
          - generic [ref=e126]:
            - generic [ref=e127]: PINOUT & LIVE NET VOLTAGES
            - generic [ref=e128]:
              - generic [ref=e129]:
                - generic [ref=e130]: End A
                - generic [ref=e131]: Open
              - generic [ref=e132]:
                - generic [ref=e133]: Wiper (middle)
                - generic [ref=e134]: Open
              - generic [ref=e135]:
                - generic [ref=e136]: End B
                - generic [ref=e137]: Open
        - generic [ref=e138]:
          - button "Circuit checks All clear" [ref=e139] [cursor=pointer]:
            - generic [ref=e140]: Circuit checks
            - generic [ref=e143]: All clear
          - generic [ref=e144]: No electrical rule issues found. Verify physically with a multimeter before powering hardware.
  - navigation "Studio workspace" [ref=e150]:
    - button "Bench" [ref=e151]
    - button "Parts" [ref=e152]
    - button "Code" [ref=e153]
    - button "Inspect" [pressed] [ref=e154]
    - button "Arena" [ref=e155]
    - button "More" [ref=e156]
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
  16 |     await page.getByRole('combobox', { name: 'From part' }).selectOption({ label: 'Splice GND' });
  17 |     await page.getByRole('combobox', { name: 'From pin' }).selectOption('J');
> 18 |     await page.getByRole('combobox', { name: 'To part' }).selectOption({ label: 'Pot 10k 1' });
     |                                                    ^ Error: locator.selectOption: Test timeout of 90000ms exceeded.
  19 |     await page.getByRole('combobox', { name: 'To pin' }).selectOption('A');
  20 |     await page.getByRole('button', { name: 'Connect pins' }).tap();
  21 |     await expect(page.getByText('Wire added.', { exact: true })).toBeVisible();
  22 | 
  23 |     await workspace.getByRole('button', { name: 'Code', exact: true }).tap();
  24 |     const sketch = 'void setup() { Serial.println("Compact bench ready"); }\nvoid loop() { delay(25); }';
  25 |     await page.getByRole('textbox', { name: 'Sketch editor', exact: true }).fill(sketch);
  26 |     const simulation = page.getByRole('group', { name: 'Simulation controls' });
  27 |     await simulation.getByRole('button', { name: 'Run', exact: true }).tap();
  28 |     await page.getByRole('group', { name: 'Project panels' }).getByRole('button', { name: 'Serial' }).tap();
  29 |     await expect(page.getByText('Compact bench ready', { exact: true })).toBeVisible();
  30 |     await simulation.getByRole('button', { name: 'E-STOP' }).tap();
  31 |     await expect(simulation.getByRole('button', { name: 'Run', exact: true })).toBeVisible();
  32 | 
  33 |     await workspace.getByRole('button', { name: 'More', exact: true }).tap();
  34 |     await expect(page.getByRole('combobox', { name: 'Starter Preset' })).toBeInViewport();
  35 |     await page.getByRole('button', { name: 'Build it for real' }).tap();
  36 |     const dialog = page.getByRole('dialog', { name: 'Build package' });
  37 |     const [download] = await Promise.all([
  38 |       page.waitForEvent('download'),
  39 |       dialog.getByRole('button', { name: 'Download netlist' }).tap(),
  40 |     ]);
  41 |     const path = info.outputPath('compact-build-netlist.json');
  42 |     await download.saveAs(path);
  43 |     const exported = JSON.parse(await readFile(path, 'utf8')) as {
  44 |       components: Array<{ id: string; kind: string }>;
  45 |       wires: Array<{ from: { componentId: string; pinId: string }; to: { componentId: string; pinId: string } }>;
  46 |     };
  47 |     const potentiometer = exported.components.find(({ kind }) => kind === 'pot_10k');
  48 |     expect(potentiometer).toBeDefined();
  49 |     expect(exported.wires).toContainEqual(expect.objectContaining({
  50 |       from: { componentId: 'sp_gnd', pinId: 'J' },
  51 |       to: { componentId: potentiometer?.id, pinId: 'A' },
  52 |     }));
  53 |     await dialog.getByRole('button', { name: 'Close', exact: true }).tap();
  54 |   });
  55 | });
  56 | 
  57 | test('@e2e the no-key design assistant verifies and builds an offline request', async ({ page }) => {
  58 |   await page.goto('/#app?preset=blank_bench');
  59 |   const attemptedProviderRequests: string[] = [];
  60 |   page.on('request', (request) => {
  61 |     const url = new URL(request.url());
  62 |     if (url.pathname === '/api/design/chat' || url.hostname === 'openrouter.ai') attemptedProviderRequests.push(url.pathname);
  63 |   });
  64 |   await page.getByRole('group', { name: 'Project panels' }).getByRole('button', { name: 'Design' }).click();
  65 |   await expect(page.getByRole('checkbox', { name: 'Offline planner' })).toBeDisabled();
  66 |   await page.getByPlaceholder('What should it do?').fill('Build a bench project with an OLED and an HC-SR04.');
  67 |   await page.getByRole('button', { name: 'Send', exact: true }).click();
  68 |   const apply = page.getByRole('button', { name: 'Build on the bench' });
  69 |   await expect(apply).toBeEnabled();
  70 |   await apply.click();
  71 |   const finish = page.getByRole('button', { name: 'Finish now' });
  72 |   if (await finish.isVisible()) await finish.click();
  73 |   await expect(page.getByText(/Built: \d+ steps/)).toBeVisible();
  74 |   expect(attemptedProviderRequests).toEqual([]);
  75 | });
  76 | 
  77 | test('@visual DHT11 V1.3 renders a catalog thumbnail or reports unavailable graphics', async ({ page }, info) => {
  78 |   await page.goto('/#app?preset=blank_bench');
  79 |   const library = page.getByRole('complementary', { name: 'Parts library' });
  80 |   await library.getByRole('textbox', { name: 'Search parts' }).fill('Aosong DHT11');
  81 |   const card = library.getByRole('button', { name: /Aosong DHT11 Temperature & Humidity/ });
  82 |   const picture = card.getByRole('img', { name: 'Aosong DHT11 Temperature & Humidity' });
  83 |   const unavailable = card.getByText('3D preview unavailable', { exact: true });
  84 |   await expect(picture.or(unavailable)).toBeVisible();
  85 |   const rendered = await picture.isVisible();
  86 |   if (info.project.name === 'chromium') expect(rendered).toBe(true);
  87 |   if (rendered) await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  88 |   await card.screenshot({ path: info.outputPath('dht11-v1.3-catalog.png') });
  89 |   await card.click();
  90 |   await expect(page.getByRole('link', { name: 'Aosong V1.3_20170331 datasheet' })).toBeVisible();
  91 |   const canvas = page.locator('.viewport-canvas canvas').first();
  92 |   const fallback = page.getByRole('region', { name: '3D graphics fallback' });
  93 |   await expect(canvas.or(fallback).first()).toBeVisible();
  94 |   if (info.project.name === 'chromium') await expect(canvas).toBeVisible();
  95 |   await page.screenshot({ path: info.outputPath('dht11-v1.3-bench.png') });
  96 | });
  97 | 
```