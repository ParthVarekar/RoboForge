const { chromium } = require('@playwright/test');

const BASE_URL = new URL(process.env.BASE_URL || process.env.STUDIO_URL || 'http://127.0.0.1:8060');
const STUDIO_URL = new URL('#app', BASE_URL).href;
BASE_URL.hash = '';

function launchBrowser() {
  return chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || undefined,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
}

async function importBenchFixture(page, name, components, wires = []) {
  const text = await page.evaluate(async ({ name, components, wires }) => {
    const { createPresetProject } = await import('/src/catalog/presets.ts');
    const { serializeStudioProject } = await import('/src/schema/projectSchema.ts');
    return serializeStudioProject({ ...createPresetProject('blank_bench'), name, components, wires });
  }, { name, components, wires });
  await page.locator('input[type="file"]').setInputFiles({
    name: 'bench-fixture.studio.json',
    mimeType: 'application/json',
    buffer: Buffer.from(text),
  });
  const panels = page.getByRole('group', { name: 'Project panels' });
  await panels.getByRole('button', { name: 'Serial', exact: true }).click();
  await page.getByText(`Imported project "${name}".`, { exact: true }).waitFor({ state: 'visible' });
  await panels.getByRole('button', { name: 'Inspect', exact: true }).click();
}

module.exports = { BASE_URL: BASE_URL.href.replace(/\/$/, ''), STUDIO_URL, launchBrowser, importBenchFixture };
