// Fast review gallery: every part rendered in one page load (no app reload per part), lit like the parts-list
// thumbnails, nine parts to an image with their kind names. Two views per part side by side: three-quarter and from
// above. For reviewing a whole lane at once; the bench views (part_sheet.cjs, part_shots.cjs) stay the final check.
// Usage: node scripts/checks/part_gallery.cjs <kind|lane:A|lane:B|lane:C|lane:D|all> [...]
// Writes part_shots/gallery/sheet_NN.png. Needs the dev server on http://127.0.0.1:8070, or on the address in STUDIO_URL.
// GALLERY_TILE=600x480 renders each view bigger (default 300x240); GALLERY_COLS sets parts per row (default 3).
const path = require('path');
const fs = require('fs');
const { chromium } = require(path.join(process.env.APPDATA, 'npm/node_modules/@playwright/mcp/node_modules/playwright'));
const BASE = (process.env.STUDIO_URL || 'http://127.0.0.1:8070').replace(/\/+$/, '');
const OUT = path.join('part_shots', 'gallery');

const args = process.argv.slice(2);
if (!args.length) {
  console.log('usage: node scripts/checks/part_gallery.cjs <kind|lane:A|lane:B|lane:C|lane:D|all> [...]');
  process.exit(2);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'],
  });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
  // 'load', not 'networkidle': the parts' modules are imported below, after the page is up
  await page.goto(`${BASE}/`, { waitUntil: 'load', timeout: 120000 });
  const [tileW, tileH] = (process.env.GALLERY_TILE || '300x240').split('x').map(Number);
  const cols = Number(process.env.GALLERY_COLS || 3);
  const sheets = await page.evaluate(async ([wanted, VW, VH, COLS]) => {
    // the same three.js module instance the app's builders use: read the URLs Vite rewrote into partPreview.ts
    const src = await (await fetch('/src/viewport/partPreview.ts')).text();
    const threeUrl = src.match(/from\s+["']([^"']*\/deps\/three\.js[^"']*)["']/)[1];
    const envUrl = src.match(/from\s+["']([^"']*RoomEnvironment[^"']*)["']/)[1];
    const THREE = await import(threeUrl);
    const { RoomEnvironment } = await import(envUrl);
    const { buildComponentGroup } = await import('/src/viewport/componentMeshes.ts');
    const { disposeObject } = await import('/src/viewport/kit/pbr.ts');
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
    const canvas = document.createElement('canvas');
    canvas.width = VW;
    canvas.height = VH;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(VW, VH, false);
    renderer.setClearColor(0xeef0f3, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
    scene.environmentIntensity = 0.62;
    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(6, 10, 7);
    const fill = new THREE.DirectionalLight(0xdfe8ff, 0.5);
    fill.position.set(-8, 4, -3);
    scene.add(key, fill, new THREE.HemisphereLight(0xffffff, 0xd0d4da, 0.3));
    const camera = new THREE.PerspectiveCamera(30, VW / VH, 0.05, 400);
    const views = [new THREE.Vector3(0.62, 0.58, 0.9), new THREE.Vector3(0.0001, 1, 0.12)];

    const ROWS = 3;
    const TW = VW * 2;
    const TH = VH + 26;
    const out = [];
    for (let s = 0; s < kinds.length; s += COLS * ROWS) {
      const sheet = document.createElement('canvas');
      sheet.width = TW * COLS;
      sheet.height = TH * ROWS;
      const ctx = sheet.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, sheet.width, sheet.height);
      kinds.slice(s, s + COLS * ROWS).forEach((kind, i) => {
        const x0 = (i % COLS) * TW;
        const y0 = Math.floor(i / COLS) * TH;
        ctx.fillStyle = '#111';
        ctx.font = 'bold 16px Arial';
        ctx.fillText(`${s + i + 1}. ${kind}`, x0 + 6, y0 + 18);
        let h;
        try {
          h = buildComponentGroup({ id: `g_${kind}`, kind, label: kind, position: [0, 0, 0], rotationY: 0 });
        } catch (e) {
          ctx.fillStyle = '#c00';
          ctx.fillText(`build failed: ${e}`, x0 + 6, y0 + 60);
          return;
        }
        const g = h.group;
        const strip = [];
        g.traverse((o) => { if (o.userData.noFrame || o.userData.pickType === 'pin') strip.push(o); });
        for (const o of strip) o.parent?.remove(o);
        scene.add(g);
        const sphere = new THREE.Box3().setFromObject(g).getBoundingSphere(new THREE.Sphere());
        views.forEach((v, vi) => {
          const dir = v.clone().normalize();
          const dist = (sphere.radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2))) * 0.95;
          camera.position.copy(sphere.center).addScaledVector(dir, dist);
          camera.near = Math.max(0.01, dist - sphere.radius * 2);
          camera.far = dist + sphere.radius * 2;
          camera.updateProjectionMatrix();
          camera.lookAt(sphere.center);
          renderer.render(scene, camera);
          ctx.drawImage(canvas, x0 + vi * VW, y0 + 24);
        });
        ctx.strokeStyle = '#bbb';
        ctx.strokeRect(x0 + 0.5, y0 + 0.5, TW - 1, TH - 1);
        scene.remove(g);
        disposeObject(g);
      });
      out.push(sheet.toDataURL('image/png'));
    }
    renderer.dispose();
    return out;
  }, [args, tileW, tileH, cols]);
  sheets.forEach((url, i) => {
    const file = path.join(OUT, `sheet_${String(i + 1).padStart(2, '0')}.png`);
    fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
    console.log(file);
  });
  await browser.close();
  console.log(errors.length ? `console problems:\n  ${errors.join('\n  ')}` : 'console: clean');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
