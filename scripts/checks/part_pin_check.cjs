// Do the wiring points sit on drawn geometry? For every pin of every part, casts a short ray from just outside the
// pin tip back along the pin's direction and reports pins with nothing drawn there (a jumper would float in the air).
// Much faster than jumper_every_pin.cjs (one page load for all parts); that script stays the visual check.
// Usage: node scripts/checks/part_pin_check.cjs <kind|prefix:prefix|lane:A|lane:B|lane:C|lane:D|all> [...]
// Needs the dev server on the app dev URL, or at BASE_URL.
const { launchBrowser, BASE_URL } = require('./browser.cjs');
const BASE = BASE_URL;

const args = process.argv.slice(2);
if (!args.length) {
  console.log('usage: node scripts/checks/part_pin_check.cjs <kind|prefix:prefix|lane:A|lane:B|lane:C|lane:D|all> [...]');
  process.exit(2);
}

(async () => {
  const browser = await launchBrowser();
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e}`));
  await page.goto(`${BASE}/`, { waitUntil: 'load', timeout: 120000 });
  const report = await page.evaluate(async (wanted) => {
    const src = await (await fetch('/src/viewport/partPreview.ts')).text();
    const THREE = await import(src.match(/from\s+["']([^"']*\/deps\/three\.js[^"']*)["']/)[1]);
    const { buildComponentGroup } = await import('/src/viewport/componentMeshes.ts');
    const { disposeObject } = await import('/src/viewport/kit/pbr.ts');
    const { getPartSpec } = await import('/src/catalog/partsCatalog.ts');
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
      else if (a.startsWith('prefix:')) {
        const matches = ComponentKindSchema.options.filter((kind) => kind.startsWith(a.slice(7)));
        if (!matches.length || a === 'prefix:') throw new Error(`Unknown part prefix ${a.slice(7)}`);
        kinds.push(...matches);
      }
      else kinds.push(a);
    }
    const ray = new THREE.Raycaster();
    const out = { checked: 0, pins: 0, misses: [] };
    for (const kind of [...new Set(kinds)]) {
      const spec = getPartSpec(kind);
      if (!spec.pins.length) continue;
      const h = buildComponentGroup({ id: 'pc', kind, label: kind, position: [0, 0, 0], rotationY: 0 });
      h.group.updateMatrixWorld(true);
      const solids = [];
      h.group.traverse((o) => {
        if (o.isMesh && !o.userData?.noFrame && o.userData?.pickType !== 'pin' && o.visible) solids.push(o);
      });
      out.checked += 1;
      for (const pin of spec.pins) {
        out.pins += 1;
        const dir = new THREE.Vector3(...(pin.dir ?? [0, 1, 0])).normalize();
        const tip = new THREE.Vector3(...pin.localPos);
        // sockets are holes: allow the ray to travel into the opening; headers and pads should be hit at once
        const reach = pin.contact === 'socket' ? 1.2 : 0.45;
        ray.set(tip.clone().addScaledVector(dir, 0.15), dir.clone().negate());
        ray.far = 0.15 + reach;
        let hit = ray.intersectObjects(solids, false)[0];
        // a sideways pin (a bent leg or a cable end, drawn as an open tube that an axial ray passes through): look
        // straight down onto the leg just behind the tip, and from both sides across it
        if (!hit && Math.abs(dir.y) < 0.7) {
          const back = tip.clone().addScaledVector(dir, -0.06);
          const side = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
          for (const [from, to] of [
            [back.clone().add(new THREE.Vector3(0, 0.3, 0)), new THREE.Vector3(0, -1, 0)],
            [back.clone().addScaledVector(side, 0.3), side.clone().negate()],
            [back.clone().addScaledVector(side, -0.3), side.clone()],
          ]) {
            ray.set(from, to);
            ray.far = 0.36;
            hit = ray.intersectObjects(solids, false)[0];
            if (hit) break;
          }
        }
        if (!hit) out.misses.push(`${kind}.${pin.id} (${pin.contact ?? 'header'}) at [${pin.localPos.map((v) => v.toFixed(3)).join(', ')}]`);
      }
      disposeObject(h.group);
    }
    return out;
  }, args);
  console.log(`${report.checked} parts, ${report.pins} pins checked; ${report.misses.length} with nothing drawn at the tip`);
  for (const m of report.misses) console.log(`  ${m}`);
  await browser.close();
  console.log(errors.length ? `console problems:\n  ${errors.join('\n  ')}` : 'console: clean');
  if (report.misses.length || errors.length) process.exitCode = 1;
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
