// Render cost of parts against the parts guide's budget (G6: about 15k triangles for a small module, 60k for a large
// board, canvas textures at most 2048 px). Builds each part in the running app through the dev server's own modules
// and counts what the GPU draws: triangles (instances included), meshes (draw calls), the largest texture side, and
// the build time. Usage: node scripts/checks/part_budget.cjs <kind|lane:A|lane:B|lane:C|lane:D|all> [...]
// Needs the dev server on http://127.0.0.1:8070, or on the address in STUDIO_URL. Prints one line per part, worst first.
const path = require('path');
const { chromium } = require(path.join(process.env.APPDATA, 'npm/node_modules/@playwright/mcp/node_modules/playwright'));
const BASE = (process.env.STUDIO_URL || 'http://127.0.0.1:8070').replace(/\/+$/, '');

const args = process.argv.slice(2);
if (!args.length) {
  console.log('usage: node scripts/checks/part_budget.cjs <kind|lane:A|lane:B|lane:C|lane:D|all> [...]');
  process.exit(2);
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'],
  });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e}`));
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  const rows = await page.evaluate(async (wanted) => {
    const { buildComponentGroup } = await import('/src/viewport/componentMeshes.ts');
    const lanes = {
      A: (await import('/src/schema/kinds/platforms.ts')).PLATFORM_KINDS,
      B: (await import('/src/schema/kinds/outputs.ts')).OUTPUT_KINDS,
      C: (await import('/src/schema/kinds/sensors.ts')).SENSOR_KINDS,
      D: (await import('/src/schema/kinds/inputs.ts')).INPUT_KINDS,
    };
    const { ComponentKindSchema } = await import('/src/schema/projectSchema.ts');
    const kinds = [];
    for (const a of wanted) {
      if (a === 'all') kinds.push(...ComponentKindSchema.options);
      else if (a.startsWith('lane:')) kinds.push(...(lanes[a.slice(5)] ?? []));
      else kinds.push(a);
    }
    const texKeys = ['map', 'bumpMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'alphaMap', 'emissiveMap', 'clearcoatMap'];
    const out = [];
    for (const kind of [...new Set(kinds)]) {
      const t0 = performance.now();
      const h = buildComponentGroup({ id: 'budget', kind, label: kind, position: [0, 0, 0], rotationY: 0 });
      const ms = performance.now() - t0;
      let tris = 0;
      let meshes = 0;
      let pins = 0;
      let maxTex = 0;
      h.group.traverse((o) => {
        if (!o.isMesh) return;
        if (o.userData?.pickType === 'pin') {
          pins += 1;
          return;
        }
        if (o.userData?.noFrame) return;
        const g = o.geometry;
        const n = g.index ? g.index.count : g.attributes.position.count;
        tris += (n / 3) * (o.isInstancedMesh ? o.count : 1);
        meshes += 1;
        for (const m of [].concat(o.material)) {
          for (const k of texKeys) {
            const img = m?.[k]?.image;
            if (img) maxTex = Math.max(maxTex, img.width ?? 0, img.height ?? 0);
          }
        }
      });
      out.push({ kind, tris: Math.round(tris), meshes, pins, maxTex, ms: Math.round(ms) });
    }
    return out;
  }, args);
  rows.sort((a, b) => b.tris - a.tris);
  for (const r of rows) {
    const flag = r.tris > 60000 ? ' OVER-LARGE' : r.tris > 15000 ? ' over-small' : '';
    const tex = r.maxTex > 2048 ? ' TEX>2048' : '';
    console.log(`${r.kind.padEnd(26)} ${String(r.tris).padStart(7)} tris ${String(r.meshes).padStart(4)} meshes ${String(r.pins).padStart(4)} pins  tex ${String(r.maxTex).padStart(4)}  ${String(r.ms).padStart(4)} ms${flag}${tex}`);
  }
  await browser.close();
  console.log(errors.length ? `console problems:\n  ${errors.join('\n  ')}` : 'console: clean');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
