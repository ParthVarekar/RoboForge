// One jumper on every pin of a part (parts guide V4): neighbouring pins are joined in pairs by short arched jumpers
// (a pin left over goes to a solder splice beside the part), then Iso, Top and close-up shots so you can see each
// DuPont end sitting on its pin. Usage: node scripts/checks/jumper_every_pin.cjs <kind> [kind ...]
// Writes part_shots/jumpers/<kind>_{iso,top,close_a,close_b}.png. Needs the dev server on the app dev URL, or at BASE_URL
// It reads the pin list from the dev server's catalog module.
const path = require('path');
const fs = require('fs');
const { launchBrowser, BASE_URL, importBenchFixture } = require('./browser.cjs');
const BASE = BASE_URL;

const kinds = process.argv.slice(2);
if (!kinds.length) {
  console.log('usage: node scripts/checks/jumper_every_pin.cjs <kind> [kind ...]');
  process.exit(2);
}
const OUT = path.join('part_shots', 'jumpers');
const wait = (page, ms) => page.waitForTimeout(ms);
const COLORS = ['#d23b2f', '#1f1f22', '#e2a21b', '#2f7bd2', '#2a9d4b', '#8e44ad', '#e8e8ea', '#e06b1f'];

function pinsOf(page, kind) {
  return page.evaluate(async (id) => {
    const { PARTS_CATALOG } = await import('/src/catalog/partsCatalog.ts');
    if (!Object.hasOwn(PARTS_CATALOG, id)) throw new Error('Unknown part: ' + id);
    return PARTS_CATALOG[id].pins.map((pin) => [pin.id, pin.contact ?? 'header']);
  }, kind);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1200, height: 860 }, deviceScaleFactor: 1.25 });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e}`));
  page.on('dialog', (d) => d.accept());
  await page.goto(`${BASE}/#app?preset=blank_bench`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
  const btn = (n) => page.getByRole('button', { name: n, exact: true }).first();

  for (const kind of kinds) {
    const pins = await pinsOf(page, kind);
    const wires = [];
    for (let i = 0; i + 1 < pins.length; i += 2) {
      wires.push({ id: `w${i}`, from: { componentId: 'part_1', pinId: pins[i][0] }, to: { componentId: 'part_1', pinId: pins[i + 1][0] }, color: COLORS[(i / 2) % COLORS.length], style: 'arched' });
    }
    const components = [{ id: 'part_1', kind, label: kind, position: [0, 0, 0], rotationY: 0 }];
    if (pins.length % 2) {
      components.push({ id: 'splice_1', kind: 'wire_splice', label: 'splice', position: [0, 0, 9], rotationY: 0 });
      wires.push({ id: 'w_last', from: { componentId: 'part_1', pinId: pins[pins.length - 1][0] }, to: { componentId: 'splice_1', pinId: 'J' }, color: '#d23b2f' });
    }
    await importBenchFixture(page, kind, components, wires);
    const canvas = page.locator('.viewport-canvas canvas').first();
    await canvas.waitFor({ state: 'visible' });
    const b = await canvas.boundingBox();
    const shoot = async (name) => { await wait(page, 900); await canvas.screenshot({ path: path.join(OUT, `${kind}_${name}.png`) }); };
    const view = async (v) => { await btn(v).click(); await wait(page, 250); await btn('Fit').click(); await wait(page, 1200); };
    await view('Iso');
    await shoot('iso');
    await view('Top');
    await shoot('top');
    for (const [name, fx, fy] of [['close_a', 0.4, 0.42], ['close_b', 0.62, 0.62]]) {
      await view('Iso');
      await page.mouse.move(b.x + b.width * fx, b.y + b.height * fy);
      for (let i = 0; i < 6; i += 1) { await page.mouse.wheel(0, -300); await wait(page, 40); }
      await shoot(name);
    }
    const counts = pins.reduce((m, [, c]) => ({ ...m, [c]: (m[c] ?? 0) + 1 }), {});
    console.log('ok', kind, `${pins.length} pins`, JSON.stringify(counts), `${wires.length} wires`);
  }
  await browser.close();
  console.log(errors.length ? `console problems:\n  ${errors.join('\n  ')}` : 'console: clean');
  if (errors.length) process.exitCode = 1;
})().catch((e) => { console.error(e); process.exit(1); });
