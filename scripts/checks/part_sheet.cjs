// Quick review shots of several parts: each one alone on the bench, Iso and Top views plus a close-up, light theme,
// and any console errors. Usage: node scripts/checks/part_sheet.cjs <kind> [kind ...]
// Writes part_shots/sheet/<kind>_{iso,top,close}.png. Needs the dev server on the app dev URL, or at BASE_URL.
// For the full set of views the parts guide asks for, use part_shots.cjs on one part.
const path = require('path');
const fs = require('fs');
const { launchBrowser, BASE_URL, importBenchFixture } = require('./browser.cjs');
const BASE = BASE_URL;

const kinds = process.argv.slice(2);
if (!kinds.length) {
  console.log('usage: node scripts/checks/part_sheet.cjs <kind> [kind ...]');
  process.exit(2);
}
const OUT = path.join('part_shots', 'sheet');
const wait = (page, ms) => page.waitForTimeout(ms);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1.25 });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e}`));
  page.on('dialog', (d) => d.accept());
  await page.goto(`${BASE}/#app?preset=blank_bench`, { waitUntil: 'domcontentloaded', timeout: 120_000 });

  const btn = (n) => page.getByRole('button', { name: n, exact: true }).first();
  for (const kind of kinds) {
    await importBenchFixture(page, kind, [{ id: 'part_1', kind, label: kind, position: [0, 0, 0], rotationY: 0 }]);
    const canvas = page.locator('.viewport-canvas canvas').first();
    await canvas.waitFor({ state: 'visible' });
    const shoot = async (name) => { await wait(page, 700); await canvas.screenshot({ path: path.join(OUT, `${kind}_${name}.png`) }); };
    const view = async (v) => { await btn(v).click(); await wait(page, 250); await btn('Fit').click(); await wait(page, 1000); };
    await view('Iso');
    await shoot('iso');
    await view('Top');
    await shoot('top');
    await view('Iso');
    const b = await canvas.boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    for (let i = 0; i < 4; i += 1) { await page.mouse.wheel(0, -300); await wait(page, 40); }
    await shoot('close');
    console.log('ok', kind);
  }
  await browser.close();
  console.log(errors.length ? `console problems:\n  ${errors.join('\n  ')}` : 'console: clean');
  if (errors.length) process.exitCode = 1;
})().catch((e) => { console.error(e); process.exit(1); });
