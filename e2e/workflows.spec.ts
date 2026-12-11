import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.describe('compact touch workflow', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('@e2e add, wire, edit, run, stop and export on a compact viewport', async ({ page }, info) => {
    await page.goto('/#app?preset=actuator_lab');
    const workspace = page.getByRole('navigation', { name: 'Studio workspace' });
    await workspace.getByRole('button', { name: 'Parts', exact: true }).tap();
    const parts = page.getByRole('complementary', { name: 'Parts library' });
    await parts.getByRole('textbox', { name: 'Search parts' }).fill('10 kOhm Potentiometer');
    await parts.getByRole('button', { name: /10 kOhm Potentiometer/ }).tap();
    await workspace.getByRole('button', { name: 'Inspect', exact: true }).tap();
    await page.getByText('Wire by pin', { exact: true }).tap();
    await page.getByRole('combobox', { name: 'From part' }).selectOption({ label: 'Splice GND' });
    await page.getByRole('combobox', { name: 'From pin' }).selectOption('J');
    await page.getByRole('combobox', { name: 'To part' }).selectOption({ label: 'Pot 10k 1' });
    await page.getByRole('combobox', { name: 'To pin' }).selectOption('A');
    await page.getByRole('button', { name: 'Connect pins' }).tap();
    await expect(page.getByText('Wire added.', { exact: true })).toBeVisible();

    await workspace.getByRole('button', { name: 'Code', exact: true }).tap();
    const sketch = 'void setup() { Serial.println("Compact bench ready"); }\nvoid loop() { delay(25); }';
    await page.getByRole('textbox', { name: 'Sketch editor', exact: true }).fill(sketch);
    const simulation = page.getByRole('group', { name: 'Simulation controls' });
    await simulation.getByRole('button', { name: 'Run', exact: true }).tap();
    await page.getByRole('group', { name: 'Project panels' }).getByRole('button', { name: 'Serial' }).tap();
    await expect(page.getByText('Compact bench ready', { exact: true })).toBeVisible();
    await simulation.getByRole('button', { name: 'E-STOP' }).tap();
    await expect(simulation.getByRole('button', { name: 'Run', exact: true })).toBeVisible();

    await workspace.getByRole('button', { name: 'More', exact: true }).tap();
    await expect(page.getByRole('combobox', { name: 'Starter Preset' })).toBeInViewport();
    await page.getByRole('button', { name: 'Build it for real' }).tap();
    const dialog = page.getByRole('dialog', { name: 'Build package' });
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      dialog.getByRole('button', { name: 'Download netlist' }).tap(),
    ]);
    const path = info.outputPath('compact-build-netlist.json');
    await download.saveAs(path);
    const exported = JSON.parse(await readFile(path, 'utf8')) as {
      components: Array<{ id: string; kind: string }>;
      wires: Array<{ from: { componentId: string; pinId: string }; to: { componentId: string; pinId: string } }>;
    };
    const potentiometer = exported.components.find(({ kind }) => kind === 'pot_10k');
    expect(potentiometer).toBeDefined();
    expect(exported.wires).toContainEqual(expect.objectContaining({
      from: { componentId: 'sp_gnd', pinId: 'J' },
      to: { componentId: potentiometer?.id, pinId: 'A' },
    }));
    await dialog.getByRole('button', { name: 'Close', exact: true }).tap();
  });
});

test('@e2e the no-key design assistant verifies and builds an offline request', async ({ page }) => {
  await page.goto('/#app?preset=blank_bench');
  const attemptedProviderRequests: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.pathname === '/api/design/chat' || url.hostname === 'openrouter.ai') attemptedProviderRequests.push(url.pathname);
  });
  await page.getByRole('group', { name: 'Project panels' }).getByRole('button', { name: 'Design' }).click();
  await expect(page.getByRole('checkbox', { name: 'Offline planner' })).toBeDisabled();
  await page.getByPlaceholder('What should it do?').fill('Build a bench project with an OLED and an HC-SR04.');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  const apply = page.getByRole('button', { name: 'Build on the bench' });
  await expect(apply).toBeEnabled();
  await apply.click();
  const finish = page.getByRole('button', { name: 'Finish now' });
  if (await finish.isVisible()) await finish.click();
  await page.getByRole('group', { name: 'Project panels' }).getByRole('button', { name: 'Serial' }).click();
  await expect(page.getByText(/Design built: .*\(\d+ steps\)/)).toBeVisible();
  expect(attemptedProviderRequests).toEqual([]);
});

const newCatalogParts = [
  { title: 'DHT11 V1.3', kind: 'dht11-v1.3', name: 'Aosong DHT11 Temperature & Humidity', source: 'Aosong V1.3_20170331 datasheet' },
  { title: 'FS90R V1.0', kind: 'fs90r-v1.0', name: 'FEETECH FS90R V1.0 Continuous Servo', source: 'FEETECH FS90R V1.0 datasheet' },
  { title: 'Murata PKM13EPYH4000-A0', kind: 'pkm13epyh4000-a0', name: 'Murata PKM13EPYH4000-A0 Passive Piezo', source: 'Murata PKM13EPYH4000-A0 · JGB40-1586A datasheet' },
  { title: 'Adafruit PCA9685 Rev C', kind: 'pca9685-rev-c', name: 'Adafruit PCA9685 16-Channel PWM/Servo Driver #815 Rev C', source: 'Adafruit #815 Rev C datasheet' },
];

for (const part of newCatalogParts) {
  test(`@visual ${part.title} renders a catalog thumbnail or reports unavailable graphics`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/#app?preset=blank_bench');
    const library = page.getByRole('complementary', { name: 'Parts library' });
    await library.getByRole('textbox', { name: 'Search parts' }).fill(part.name);
    const card = library.getByRole('button', { name: part.name });
    const picture = card.getByRole('img', { name: part.name });
    const unavailable = card.getByText('3D preview unavailable', { exact: true });
    await expect(picture.or(unavailable)).toBeVisible();
    const rendered = await picture.isVisible();
    if (info.project.name === 'chromium') expect(rendered).toBe(true);
    if (rendered) await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    await card.screenshot({ path: info.outputPath(`${part.kind}-catalog.png`) });
    await card.click();
    await expect(page.getByRole('link', { name: part.source })).toBeVisible();
    const canvas = page.locator('.viewport-canvas canvas').first();
    const fallback = page.getByRole('region', { name: '3D graphics fallback' });
    await expect(canvas.or(fallback).first()).toBeVisible();
    if (info.project.name === 'chromium') await expect(canvas).toBeVisible();
    await page.screenshot({ path: info.outputPath(`${part.kind}-bench.png`) });
    expect(errors).toEqual([]);
  });
}

test('@visual the Vishay CRCW expansion renders each package and places the exact catalog variants', async ({ page }, info) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#app?preset=blank_bench');
  const library = page.getByRole('complementary', { name: 'Parts library' });
  const search = library.getByRole('textbox', { name: 'Search parts' });
  await search.fill('Vishay CRCW');
  await expect(library.getByText('1–32 of 1443', { exact: true })).toBeVisible();
  await library.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(library.getByText('33–64 of 1443', { exact: true })).toBeVisible();
  const samples = [
    ['CRCW060310R2FKEA', '10.2'],
    ['CRCW0805562RFKEA', '562'],
    ['CRCW12061M00FKEA', '1000000'],
  ] as const;
  for (const [mpn, resistance] of samples) {
    await search.fill(mpn);
    const card = library.getByRole('button', { name: new RegExp(mpn) });
    const picture = card.getByRole('img', { name: new RegExp(mpn) });
    const unavailable = card.getByText('3D preview unavailable', { exact: true });
    await expect(picture.or(unavailable)).toBeVisible();
    if (info.project.name === 'chromium') await expect(picture).toBeVisible();
    await card.screenshot({ path: info.outputPath(`${mpn}-catalog.png`) });
    await card.click();
    const value = page.getByLabel('Resistance (Ω)', { exact: true });
    await expect(value).toHaveValue(resistance);
    await expect(value).not.toBeEditable();
    await expect(page.getByRole('link', { name: 'Vishay 20035 · 2026-04-14 datasheet' })).toBeVisible();
  }
  await page.getByRole('button', { name: 'Build it for real' }).click();
  const dialog = page.getByRole('dialog', { name: 'Build package' });
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('button', { name: 'Download BOM CSV' }).click(),
  ]);
  const path = info.outputPath('crcw-bom.csv');
  await download.saveAs(path);
  const rows = (await readFile(path, 'utf8')).trimEnd().split('\n');
  for (const [mpn] of samples) expect(rows.filter((line) => line.includes(mpn))).toHaveLength(1);
  expect(errors).toEqual([]);
});

test('@e2e the DIY catalog places the NPG Lite and bare chips, with documented references, in a real parts layout', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#app?preset=blank_bench');
  const library = page.getByRole('complementary', { name: 'Parts library' });
  const search = library.getByRole('textbox', { name: 'Search parts' });
  // the NPG Lite is a workbench part (with its maker's documentation named), even under its common misspelling
  await search.fill('NPG Light Neuro Playground');
  const npg = library.getByRole('button', { name: /Upside Down Labs NPG Lite/ });
  await expect(npg).toBeVisible();
  await expect(npg).toContainText('docs.upsidedownlabs.tech');
  await npg.screenshot({ path: info.outputPath('npg-lite-part.png') });
  await search.fill('ATtiny 85');
  const tiny = library.getByRole('button', { name: /Microchip ATtiny85-20PU/ });
  const picture = tiny.getByRole('img', { name: 'Microchip ATtiny85-20PU' });
  await expect(picture.or(tiny.getByText('3D preview unavailable'))).toBeVisible();
  if (info.project.name === 'chromium') await expect(picture).toBeVisible();
  await tiny.screenshot({ path: info.outputPath('bare-attiny85.png') });
  // a package the bench has no model for is listed as a documented supplier reference
  const reference = library.getByRole('article').filter({ hasText: 'ATTINY85-20SU' });
  await expect(reference.getByText('Reference only')).toBeVisible();
  await expect(reference.getByRole('link')).toHaveAttribute('href', /^https:\/\//);

  const panels = page.getByRole('group', { name: 'Project panels' });
  await panels.getByRole('button', { name: 'Design' }).click();
  await page.getByPlaceholder('What should it do?').fill('A parts layout with NPG Lite, a bare ATtiny 85, and two NE555P.');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  // "a bare ATtiny 85" names the ATtiny; "bare" adds no part of its own
  await expect(page.getByText('Upside Down Labs NPG Lite').first()).toBeVisible();
  await expect(page.getByText(/Piezo/)).toHaveCount(0);
  const apply = page.getByRole('button', { name: 'Build on the bench' });
  await expect(apply).toBeEnabled();
  await apply.click();
  await panels.getByRole('button', { name: 'Serial' }).click();
  await expect(page.getByText(/Design built: .*\(4 steps\)/)).toBeVisible();

  await page.getByRole('button', { name: 'Build it for real' }).click();
  const dialog = page.getByRole('dialog', { name: 'Build package' });
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('button', { name: 'Download netlist' }).click(),
  ]);
  const path = info.outputPath('diy-layout-netlist.json');
  await download.saveAs(path);
  const netlist = JSON.parse(await readFile(path, 'utf8')) as { components: Array<{ kind: string }>; wires: unknown[] };
  expect(netlist.components.map(({ kind }) => kind)).toEqual(['lib_udl_npg_lite', 'attiny85_pdip', 'ne555p', 'ne555p']);
  expect(netlist.wires).toEqual([]);
  expect(errors).toEqual([]);
});

test('@e2e the broad catalog searches source records and places exact passives by part number', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#app?preset=blank_bench');
  const library = page.getByRole('complementary', { name: 'Parts library' });
  const search = library.getByRole('textbox', { name: 'Search parts' });
  await library.getByRole('button', { name: 'References', exact: true }).click();
  await library.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(library.getByRole('status')).toHaveText(/^33–64 of /);
  await library.getByRole('button', { name: 'Connectors', exact: true }).click();
  await search.fill('3M5607CT-ND');
  const reference = library.getByRole('article').filter({ hasText: '3M 2908-05WB-MG' });
  await expect(reference.getByRole('link', { name: 'DigiKey listing' })).toHaveAttribute('href', /^https:\/\/www\.digikey\.com\//);
  await reference.screenshot({ path: info.outputPath('digikey-reference.png') });
  await library.getByRole('button', { name: 'IoT Devices', exact: true }).click();
  await search.fill('Teltonika RUT955');
  const iot = library.getByRole('article').filter({ hasText: 'Teltonika RUT955' });
  await expect(iot.getByRole('link', { name: 'ThingsBoard IoT Hub' })).toHaveAttribute('href', /thingsboard\.io\/iot-hub\/devices\//);
  const licenseUrl = await library.getByRole('link', { name: 'DigiKey KiCad data license' }).getAttribute('href');
  const license = await page.request.get(new URL(licenseUrl!, page.url()).href);
  expect(license.ok()).toBe(true);
  expect(await license.text()).toContain('Digi-Key KiCad Library License');

  await library.getByRole('button', { name: 'Workbench parts', exact: true }).click();
  await search.fill('100nF 50V X7R C1608X7R1H104K080AA');
  const capacitor = library.getByRole('button', { name: /TDK C1608X7R1H104K080AA/ });
  await expect(capacitor).toHaveCount(1);
  await capacitor.click();
  await expect(page.getByRole('link', { name: /TDK C series.*datasheet/ })).toBeVisible();
  await search.fill('AC03000001509JAC00');
  await library.getByRole('button', { name: /Vishay AC03000001509JAC00/ }).click();
  await expect(page.getByRole('link', { name: /Vishay Draloric 28730.*datasheet/ })).toBeVisible();
  await expect(page.getByText('DC resistance', { exact: true }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Build it for real' }).click();
  const dialog = page.getByRole('dialog', { name: 'Build package' });
  const [download] = await Promise.all([
    page.waitForEvent('download'), dialog.getByRole('button', { name: 'Download netlist' }).click(),
  ]);
  const path = info.outputPath('broad-catalog-netlist.json');
  await download.saveAs(path);
  const project = JSON.parse(await readFile(path, 'utf8')) as { components: Array<{ kind: string }> };
  expect(project.components.map(({ kind }) => kind)).toEqual(['esp32_devkit', 'battery_2s', 'tdk_chip_c1608x7r1h104k080aa', 'vishay_axial_ac03000001509jac00']);
  expect(errors).toEqual([]);
});
