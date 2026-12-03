// One jumper on every pin of a part (parts guide V4): neighbouring pins are joined in pairs by short arched jumpers
// (a pin left over goes to a solder splice beside the part), then Iso, Top and close-up shots so you can see each
// DuPont end sitting on its pin. Usage: node scripts/checks/jumper_every_pin.cjs <kind> [kind ...]
// Writes part_shots/jumpers/<kind>_{iso,top,close_a,close_b}.png. Needs the dev server on http://127.0.0.1:8070, or on the address in STUDIO_URL
// and bun (it reads the pin list from the catalog).
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');
const { chromium } = require(path.join(process.env.APPDATA, 'npm/node_modules/@playwright/mcp/node_modules/playwright'));
const BASE = (process.env.STUDIO_URL || 'http://127.0.0.1:8070').replace(/\/+$/, '');

const kinds = process.argv.slice(2);
if (!kinds.length) {
  console.log('usage: node scripts/checks/jumper_every_pin.cjs <kind> [kind ...]');
  process.exit(2);
}
const OUT = path.join('part_shots', 'jumpers');
const wait = (page, ms) => page.waitForTimeout(ms);
const COLORS = ['#d23b2f', '#1f1f22', '#e2a21b', '#2f7bd2', '#2a9d4b', '#8e44ad', '#e8e8ea', '#e06b1f'];

function pinsOf(kind) {
  return JSON.parse(execSync(`bun scripts/checks/pins_of.ts ${kind}`, { encoding: 'utf8' }).trim());
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'],
  });
  const page = await browser.newPage({ viewport: { width: 1200, height: 860 }, deviceScaleFactor: 1.25 });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e}`));
  page.on('dialog', (d) => d.accept());
  await page.goto(`${BASE}/#app`, { waitUntil: 'networkidle' });
  await wait(page, 2000);
  const base = await page.evaluate(() => localStorage.getItem('roboforge.studio.session.v1'));
  if (!base) throw new Error('the app did not save a session');
  const btn = (n) => page.getByRole('button', { name: n, exact: true }).first();

  for (const kind of kinds) {
    const pins = pinsOf(kind);
    const wires = [];
    for (let i = 0; i + 1 < pins.length; i += 2) {
      wires.push({ id: `w${i}`, from: { componentId: 'part_1', pinId: pins[i][0] }, to: { componentId: 'part_1', pinId: pins[i + 1][0] }, color: COLORS[(i / 2) % COLORS.length], style: 'arched' });
    }
    const components = [{ id: 'part_1', kind, label: kind, position: [0, 0, 0], rotationY: 0 }];
    if (pins.length % 2) {
      components.push({ id: 'splice_1', kind: 'wire_splice', label: 'splice', position: [0, 0, 9], rotationY: 0 });
      wires.push({ id: 'w_last', from: { componentId: 'part_1', pinId: pins[pins.length - 1][0] }, to: { componentId: 'splice_1', pinId: 'J' }, color: '#d23b2f' });
    }
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
    await page.evaluate(([b, c, w]) => {
      const s = JSON.parse(b);
      s.project.components = c;
      s.project.wires = w;
      localStorage.setItem('roboforge.studio.session.v1', JSON.stringify(s));
    }, [base, components, wires]);
    await page.goto(`${BASE}/#app`, { waitUntil: 'networkidle' });
    await wait(page, 3000);
    const canvas = page.locator('canvas').first();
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
})().catch((e) => { console.error(e); process.exit(1); });
