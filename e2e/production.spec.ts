import { expect, test } from '@playwright/test';
import { createPresetProject } from '../src/catalog/presets';
import { serializeStudioProject, type WirePinRef } from '../src/schema/projectSchema';

test.beforeEach(async ({ context }) => {
  // Exercise the production workspace without depending on the runner's GPU.
  await context.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function(this: HTMLCanvasElement, id: string, ...args: unknown[]) {
        return id.startsWith('webgl') ? null : Reflect.apply(getContext, this, [id, ...args]);
      },
    });
  });
});

test('@e2e production sketch runs in WASM and stops under the app CSP', async ({ page, request }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  const response = await request.get('/api/design/status');
  expect(response.ok()).toBe(true);
  expect(await response.json()).toEqual({ configured: false });
  const root = await page.goto('/#app?preset=actuator_lab');
  expect(root?.headers()['content-security-policy']).toContain("script-src 'self' 'wasm-unsafe-eval'");
  await page.getByRole('group', { name: 'Project panels' }).getByRole('button', { name: 'Serial' }).click();
  const toolbar = page.getByRole('group', { name: 'Simulation controls' });
  await toolbar.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.getByText(/Actuator Lab ready/).first()).toBeVisible();
  await toolbar.getByRole('button', { name: 'E-STOP' }).click();
  await expect(toolbar.getByRole('button', { name: 'Run', exact: true })).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test('@e2e IndexedDB saves a local project and reload restores the part', async ({ page }) => {
  await page.goto('/#app?preset=blank_bench');
  const parts = page.getByRole('complementary', { name: 'Parts library' });
  await parts.getByRole('textbox', { name: 'Search parts' }).fill('10 kOhm Potentiometer');
  await parts.getByRole('button', { name: /10 kOhm Potentiometer/ }).click();
  const viewport = page.getByRole('region', { name: '3D graphics fallback' });
  await expect(viewport.getByRole('button', { name: /Pot/ })).toBeVisible();
  await page.getByRole('button', { name: 'Projects', exact: true }).click();
  const library = page.getByRole('dialog', { name: 'Projects in this browser' });
  await expect(library.getByRole('button', { name: 'Open', exact: true }).first()).toBeVisible();
  await library.getByRole('button', { name: 'Close', exact: true }).click();
  await page.goto('/#app');
  await page.reload();
  await expect(viewport.getByRole('button', { name: /Pot/ })).toBeVisible();
});

test('@e2e an idle second tab leaves the active revision alone and a stale edit is rejected', async ({ page, context }) => {
  await page.goto('/#app?preset=blank_bench');
  await page.getByRole('button', { name: 'Projects', exact: true }).click();
  const library = page.getByRole('dialog', { name: 'Projects in this browser' });
  await expect(library.getByRole('button', { name: 'Open', exact: true }).first()).toBeEnabled();
  await library.getByRole('button', { name: 'Close', exact: true }).click();

  const stale = await context.newPage();
  try {
    await stale.goto('/#app');
    await stale.getByRole('button', { name: 'Projects', exact: true }).click();
    await stale.getByRole('dialog').getByRole('button', { name: 'Close', exact: true }).click();
    const addPart = async (target: typeof page, name: string) => {
      const parts = target.getByRole('complementary', { name: 'Parts library' });
      await parts.getByRole('textbox', { name: 'Search parts' }).fill(name);
      await parts.getByRole('button', { name: new RegExp(name) }).click();
    };
    await addPart(page, '10 kOhm Potentiometer');
    await page.getByRole('button', { name: 'Projects', exact: true }).click();
    await expect(library).toBeVisible();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await library.getByRole('button', { name: 'Close', exact: true }).click();

    await addPart(stale, 'Aosong DHT11');
    await expect(stale.getByRole('alert')).toContainText('changed in another tab');
    await page.goto('/#app');
    const view = page.getByRole('region', { name: '3D graphics fallback' });
    await expect(view.getByRole('button', { name: /Pot 10k/ })).toBeVisible();
    await expect(view.getByRole('button', { name: /DHT11/ })).toHaveCount(0);
  } finally {
    await stale.close();
  }
});

test('@e2e the ESP32 sketch reads the imported project divider through ADC1', async ({ page }) => {
  const project = createPresetProject('actuator_lab');
  project.name = 'ADC Divider';
  project.code = 'void setup() { Serial.print("Divider ADC "); Serial.println(analogRead(32)); }\nvoid loop() { delay(25); }';
  project.components.push(
    { id: 'adc_top', kind: 'resistor_10k', label: 'Divider top', position: [-2, 0, -5], rotationY: 0 },
    { id: 'adc_bottom', kind: 'resistor_10k', label: 'Divider bottom', position: [0, 0, -5], rotationY: 0 },
  );
  const connect = (id: string, from: WirePinRef, to: WirePinRef) => {
    project.wires.push({ id, from, to, style: 'routed', color: '#0284c7' });
  };
  connect('adc-supply', { componentId: 'sp_3v3', pinId: 'J' }, { componentId: 'adc_top', pinId: 'A' });
  connect('adc-middle', { componentId: 'adc_top', pinId: 'B' }, { componentId: 'adc_bottom', pinId: 'A' });
  connect('adc-sense', { componentId: 'adc_top', pinId: 'B' }, { componentId: 'esp32_1', pinId: 'GPIO32' });
  connect('adc-return', { componentId: 'adc_bottom', pinId: 'B' }, { componentId: 'sp_gnd', pinId: 'J' });

  await page.goto('/#app?preset=blank_bench');
  await page.locator('input[type="file"]').setInputFiles({
    name: 'adc-divider.studio.json',
    mimeType: 'application/json',
    buffer: Buffer.from(serializeStudioProject(project)),
  });
  await expect(page.getByRole('region', { name: '3D graphics fallback' }).getByRole('button', { name: 'Divider top' })).toBeVisible();
  await page.getByRole('group', { name: 'Project panels' }).getByRole('button', { name: 'Serial' }).click();
  const simulation = page.getByRole('group', { name: 'Simulation controls' });
  await simulation.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.getByText('Divider ADC 2180', { exact: true })).toBeVisible();
  await simulation.getByRole('button', { name: 'E-STOP' }).click();
});
