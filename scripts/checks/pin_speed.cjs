// How smooth the bench stays with many pins: puts each part kind alone on the bench, then measures the frame time
// while idle and while the mouse sweeps across the part (each move raycasts every pin target for the hover).
// Usage: node scripts/checks/pin_speed.cjs <kind> [kind ...]. Needs the dev server on http://127.0.0.1:8070, or on the
// address in STUDIO_URL. Headless Chrome numbers are a comparison between parts, not what a user's screen shows.
const path = require('path');
const { chromium } = require(path.join(process.env.APPDATA, 'npm/node_modules/@playwright/mcp/node_modules/playwright'));
const BASE = (process.env.STUDIO_URL || 'http://127.0.0.1:8070').replace(/\/+$/, '');

const kinds = process.argv.slice(2);
if (!kinds.length) {
  console.log('usage: node scripts/checks/pin_speed.cjs <kind> [kind ...]');
  process.exit(2);
}
const wait = (page, ms) => page.waitForTimeout(ms);

/** Average and worst frame interval (ms) over `ms`, while `during` runs. */
async function frames(page, ms, during) {
  await page.evaluate((dur) => {
    window.__ft = [];
    let last = performance.now();
    const end = last + dur;
    const tick = (t) => {
      window.__ft.push(t - last);
      last = t;
      if (t < end) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, ms);
  if (during) await during();
  await wait(page, ms + 200);
  const ft = await page.evaluate(() => window.__ft.slice(1));
  const avg = ft.reduce((a, b) => a + b, 0) / Math.max(1, ft.length);
  const sorted = [...ft].sort((a, b) => a - b);
  return { avg: avg.toFixed(1), p95: (sorted[Math.floor(sorted.length * 0.95)] ?? 0).toFixed(1), frames: ft.length };
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'],
  });
  const page = await browser.newPage({ viewport: { width: 1200, height: 860 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e}`));
  await page.goto(`${BASE}/#app`, { waitUntil: 'networkidle' });
  await wait(page, 2000);
  const base = await page.evaluate(() => localStorage.getItem('roboforge.studio.session.v1'));
  const btn = (n) => page.getByRole('button', { name: n, exact: true }).first();
  for (const kind of kinds) {
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
    await page.evaluate(([b, k]) => {
      const s = JSON.parse(b);
      s.project.components = [{ id: 'part_1', kind: k, label: k, position: [0, 0, 0], rotationY: 0 }];
      s.project.wires = [];
      localStorage.setItem('roboforge.studio.session.v1', JSON.stringify(s));
    }, [base, kind]);
    const t0 = Date.now();
    await page.goto(`${BASE}/#app`, { waitUntil: 'networkidle' });
    await page.locator('canvas').first().waitFor();
    const loadMs = Date.now() - t0;
    await wait(page, 1500);
    await btn('Top').click();
    await btn('Fit').click();
    await wait(page, 1200);
    const box = await page.locator('canvas').first().boundingBox();
    const idle = await frames(page, 2500);
    const sweep = await frames(page, 2500, async () => {
      for (let i = 0; i < 120; i += 1) {
        const fx = 0.2 + 0.6 * ((i % 40) / 40);
        const fy = 0.35 + 0.3 * (Math.floor(i / 40) / 2);
        await page.mouse.move(box.x + box.width * fx, box.y + box.height * fy);
        await wait(page, 16);
      }
    });
    console.log(`${kind}: page load ${loadMs} ms; idle ${idle.avg} ms/frame (p95 ${idle.p95}); mouse sweep ${sweep.avg} ms/frame (p95 ${sweep.p95})`);
  }
  await browser.close();
  console.log(errors.length ? `console problems:\n  ${errors.join('\n  ')}` : 'console: clean');
})().catch((e) => { console.error(e); process.exit(1); });
