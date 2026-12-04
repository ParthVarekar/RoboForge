import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PBR } from '../pbr';
import { MM } from '../pcb';
import { labelTexture } from '../boardArt';

/**
 * Lane C of the parts expansion (sensors and power modules); see docs/PARTS_BUILD_PLAN.md. Only lane C edits this file.
 * Packages (connectors, chips, mechanical pieces) this lane adds, in the style of `viewport/kit/packages.ts` and
 * `viewport/kit/thruhole.ts`: real datasheet sizes, `at` on the board top under the part's centre, `rot` about the
 * vertical axis.
 */

export interface PlaceAt {
  at: THREE.Vector3;
  rot?: number;
}

function makeGroup(g: THREE.Group, at: THREE.Vector3, rot = 0): THREE.Group {
  const sub = new THREE.Group();
  sub.position.copy(at);
  if (rot) sub.rotation.y = rot;
  g.add(sub);
  return sub;
}

function addBox(
  g: THREE.Group,
  wMm: number,
  hMm: number,
  dMm: number,
  mat: THREE.Material,
  xMm: number,
  yMm: number,
  zMm: number,
  rMm = 0,
): THREE.Mesh {
  const w = wMm * MM;
  const h = hMm * MM;
  const d = dMm * MM;
  const geom = rMm > 0 ? new RoundedBoxGeometry(w, h, d, 2, rMm * MM) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geom, mat);
  m.position.set(xMm * MM, yMm * MM, zMm * MM);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

/** 2.54 mm right-angle male header soldered into PCB holes and bent along +Z (`dir: 'S'`) or -Z (`dir: 'N'`). */
export function rightAngleHeader(
  g: THREE.Group,
  o: {
    solderPoints: ReadonlyArray<THREE.Vector3>;
    boardBottom: number;
    tipExtendMm?: number;
    dir?: 'N' | 'S' | 'E' | 'W';
    finish?: 'gold' | 'tin';
  },
): void {
  const count = o.solderPoints.length;
  if (count === 0) return;
  const dir = o.dir ?? 'S';
  const extend = o.tipExtendMm ?? 10.0;
  const bendH = 2.54;
  const pinW = 0.64;
  const pinMat = o.finish === 'tin' ? PBR.tin() : PBR.gold();
  const [dx, dz] =
    dir === 'S' ? [0, 1] : dir === 'N' ? [0, -1] : dir === 'E' ? [1, 0] : [-1, 0];
  const boardTop = o.solderPoints[0]!.y;

  // Individual solder tails, vertical riser, 90-degree knee, horizontal pin + pointed tip
  for (const pt of o.solderPoints) {
    const sub = makeGroup(g, pt, 0);
    // underside fillet + trimmed pin
    const fillet = new THREE.Mesh(
      new THREE.CylinderGeometry(pinW * 0.75 * MM, 1.1 * MM, 0.7 * MM, 12, 1, true),
      PBR.solder(),
    );
    fillet.position.y = o.boardBottom - boardTop - 0.35 * MM;
    sub.add(fillet);
    const tailDrop = (boardTop - o.boardBottom) / MM + 1.2;
    addBox(sub, pinW, tailDrop + bendH, pinW, pinMat, 0, (bendH - tailDrop) / 2, 0);

    // black PA66 spacer shifted along pin axis past the knee
    const blockOff = 3.2;
    addBox(sub, 2.48, 2.48, 2.48, PBR.headerPlastic(), dx * blockOff, bendH, dz * blockOff, 0.22);

    // horizontal shaft & conical pyramidal tip
    const shaftLen = extend - 0.6;
    const shaftMid = shaftLen / 2;
    if (dx !== 0) {
      addBox(sub, shaftLen, pinW, pinW, pinMat, dx * shaftMid, bendH, 0);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(pinW * 0.72 * MM, 0.6 * MM, 4, 1), pinMat);
      tip.rotation.z = dx > 0 ? -Math.PI / 2 : Math.PI / 2;
      tip.rotation.x = Math.PI / 4;
      tip.position.set(dx * (extend - 0.3) * MM, bendH * MM, 0);
      sub.add(tip);
    } else {
      addBox(sub, pinW, pinW, shaftLen, pinMat, 0, bendH, dz * shaftMid);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(pinW * 0.72 * MM, 0.6 * MM, 4, 1), pinMat);
      tip.rotation.x = dz > 0 ? Math.PI / 2 : -Math.PI / 2;
      tip.rotation.z = Math.PI / 4;
      tip.position.set(0, bendH * MM, dz * (extend - 0.3) * MM);
      sub.add(tip);
    }
  }
}

/** 5 mm dome LED bent horizontally off a PCB edge with two 0.5 mm leads into solder pads. */
export function horizontalLed5mm(
  g: THREE.Group,
  o: {
    padMid: THREE.Vector3;
    boardBottom: number;
    overhangMm: number;
    dir?: 'N' | 'S';
    clear?: boolean;
    tint?: number;
  },
): void {
  const dir = o.dir ?? 'N';
  const signZ = dir === 'N' ? -1 : 1;
  const sub = makeGroup(g, o.padMid, 0);
  const centerH = 3.2; // mm above boardTop
  const dropMm = (o.padMid.y - o.boardBottom) / MM + 1.0;
  // Two leads (2.54 mm spacing) going down through PCB and bending toward LED collar
  for (const sx of [-1.27, 1.27]) {
    addBox(sub, 0.5, centerH + dropMm, 0.5, PBR.tin(), sx, (centerH - dropMm) / 2, 0);
    const fillet = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42 * MM, 0.9 * MM, 0.6 * MM, 10, 1, true),
      PBR.solder(),
    );
    fillet.position.set(sx * MM, -dropMm * MM + 0.65 * MM, 0);
    sub.add(fillet);
    const run = Math.max(1.5, o.overhangMm - 6.5);
    addBox(sub, 0.5, 0.5, run, PBR.tin(), sx, centerH, signZ * (run / 2));
  }

  // Body starts near edge: brim + cylinder + hemispherical dome
  const mat = o.clear
    ? new THREE.MeshPhysicalMaterial({
        color: o.tint ?? 0xe8f3ff,
        roughness: 0.08,
        metalness: 0,
        transmission: 0.65,
        thickness: 0.4,
        ior: 1.5,
        clearcoat: 1,
      })
    : new THREE.MeshPhysicalMaterial({
        color: o.tint ?? 0x100f18,
        roughness: 0.14,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
      });

  const bodyStart = Math.max(2.0, o.overhangMm - 8.6);
  const bodyLen = 5.4;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(2.9 * MM, 2.9 * MM, 1.0 * MM, 28), mat);
  brim.rotation.x = Math.PI / 2;
  brim.position.set(0, centerH * MM, signZ * (bodyStart + 0.5) * MM);
  brim.castShadow = true;
  sub.add(brim);

  const cylBody = new THREE.Mesh(new THREE.CylinderGeometry(2.5 * MM, 2.5 * MM, bodyLen * MM, 28), mat);
  cylBody.rotation.x = Math.PI / 2;
  cylBody.position.set(0, centerH * MM, signZ * (bodyStart + 1.0 + bodyLen / 2) * MM);
  cylBody.castShadow = true;
  sub.add(cylBody);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(2.5 * MM, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    mat,
  );
  dome.rotation.x = signZ < 0 ? -Math.PI / 2 : Math.PI / 2;
  dome.position.set(0, centerH * MM, signZ * (bodyStart + 1.0 + bodyLen) * MM);
  dome.castShadow = true;
  sub.add(dome);
}

/** LGA optical ToF sensor package (e.g. VL53L1X) with molded dark body and emitter/collector windows. */
export function lgaOpticalSensor(
  g: THREE.Group,
  p: PlaceAt & { wMm: number; dMm: number; hMm: number; windowTint?: number },
): void {
  const sub = makeGroup(g, p.at, p.rot);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.42, metalness: 0.05 });
  addBox(sub, p.wMm, p.hMm, p.dMm, bodyMat, 0, p.hMm / 2, 0, 0.14);

  // Thin darker top cap with recessed rectangular apertures + Kapton/amber IR windows
  const capMat = new THREE.MeshStandardMaterial({ color: 0x101116, roughness: 0.35, metalness: 0.08 });
  addBox(sub, p.wMm * 0.92, 0.12, p.dMm * 0.92, capMat, 0, p.hMm + 0.04, 0, 0.05);

  const winMat = new THREE.MeshPhysicalMaterial({
    color: p.windowTint ?? 0xc98a18,
    roughness: 0.25,
    metalness: 0.12,
    clearcoat: 0.7,
  });
  // Two apertures along the long axis (like VL53L1X TX/RX windows)
  const vertical = p.dMm >= p.wMm;
  const winW = vertical ? p.wMm * 0.44 : p.wMm * 0.26;
  const winD = vertical ? p.dMm * 0.25 : p.dMm * 0.44;
  for (const s of [-1, 1]) {
    const off = s * (vertical ? p.dMm * 0.21 : p.wMm * 0.21);
    addBox(
      sub,
      winW,
      0.08,
      winD,
      winMat,
      vertical ? 0 : off,
      p.hMm + 0.11,
      vertical ? off : 0,
    );
  }
  // LGA gold perimeter pads under body
  for (const s of [-1, 1]) {
    addBox(sub, 0.16, 0.24, p.dMm * 0.72, PBR.gold(), s * (p.wMm / 2 + 0.02), 0.12, 0);
  }
}

/** 32.768 kHz cylindrical watch crystal soldered flat on the board. */
export function cylCrystal32k(g: THREE.Group, p: PlaceAt & { dMm?: number; lenMm?: number }): void {
  const sub = makeGroup(g, p.at, p.rot);
  const d = p.dMm ?? 2.0;
  const len = p.lenMm ?? 6.0;
  const cylMesh = new THREE.Mesh(
    new THREE.CylinderGeometry((d / 2) * MM, (d / 2) * MM, len * MM, 20),
    PBR.aluminiumBrushed(),
  );
  cylMesh.rotation.z = Math.PI / 2;
  cylMesh.position.y = (d / 2 + 0.05) * MM;
  cylMesh.castShadow = true;
  sub.add(cylMesh);
  // Two leads exiting left end onto board pads
  for (const sz of [-0.45, 0.45]) {
    addBox(sub, 1.4, 0.3, 0.3, PBR.tin(), -len / 2 - 0.7, 0.35, sz);
  }
}

/** Compact SOD-323 switching diode (1N4148 style, black epoxy with cathode silver band). */
export function diodeSod323(g: THREE.Group, p: PlaceAt): void {
  const sub = makeGroup(g, p.at, p.rot);
  const body = new THREE.MeshStandardMaterial({ color: 0x1a1b1f, roughness: 0.4 });
  addBox(sub, 1.7, 0.9, 1.25, body, 0, 0.45, 0, 0.08);
  addBox(sub, 0.35, 0.93, 1.27, PBR.tin(), 0.52, 0.45, 0, 0.03);
  for (const sx of [-1, 1]) {
    addBox(sub, 0.45, 0.3, 0.35, PBR.tin(), sx * 1.05, 0.15, 0);
  }
}
export function tantalumCap(
  g: THREE.Group,
  p: PlaceAt & { wMm?: number; dMm?: number; hMm?: number; marking?: string },
): void {
  const sub = makeGroup(g, p.at, p.rot);
  const w = p.wMm ?? 3.2;
  const d = p.dMm ?? 1.6;
  const h = p.hMm ?? 1.6;
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xdca024, roughness: 0.38, metalness: 0.05 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x7c5012, roughness: 0.45, metalness: 0.05 });
  addBox(sub, w, h, d, bodyMat, 0, h / 2, 0, 0.16);
  // Cathode/anode band on +X side
  addBox(sub, w * 0.22, h + 0.04, d + 0.02, stripeMat, w * 0.32, h / 2, 0, 0.05);
  for (const sx of [-1, 1]) {
    addBox(sub, 0.45, h * 0.45, d * 0.65, PBR.tin(), sx * (w / 2 + 0.08), h * 0.22, 0);
  }
  if (p.marking) {
    const tex = labelTexture([p.marking], { wPx: 192, hPx: 96, color: 'rgba(80,45,10,0.92)' });
    const decal = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 0.62 * MM, d * 0.7 * MM),
      new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false }),
    );
    decal.rotation.x = -Math.PI / 2;
    decal.position.set(-0.2 * MM, (h + 0.03) * MM, 0);
    sub.add(decal);
  }
}

/** 2.0 mm pitch white JST-PH shrouded connector with internal silver pin blades. */
export function jstPhSocket(g: THREE.Group, p: PlaceAt & { pins: number }): void {
  const sub = makeGroup(g, p.at, p.rot);
  const w = p.pins * 2.0 + 1.9;
  const d = 4.5;
  const h = 6.0;
  const shellMat = new THREE.MeshStandardMaterial({ color: 0xf4f1e8, roughness: 0.48 });
  const cavityMat = new THREE.MeshStandardMaterial({ color: 0x35373d, roughness: 0.75 });
  addBox(sub, w, h, d, shellMat, 0, h / 2, 0, 0.25);
  addBox(sub, w - 1.4, h - 1.6, 1.4, cavityMat, 0, h / 2 + 0.3, d / 2 - 0.65);
  for (let i = 0; i < p.pins; i += 1) {
    const px = (i - (p.pins - 1) / 2) * 2.0;
    addBox(sub, 0.5, 0.5, 3.2, PBR.tin(), px, h / 2 + 0.2, 0.4);
  }
}

/**
 * Multi-conductor wire pigtail routing smoothly from `starts` (cm) to `tips` (cm), ending each in a 3 mm
 * bare tinned conductor pointing along `tipDir` (default +Z).
 */
export function wirePigtailLeads(
  g: THREE.Group,
  o: {
    wires: ReadonlyArray<{
      pts: ReadonlyArray<readonly [number, number, number]>;
      tip: readonly [number, number, number];
      color: number;
    }>;
    radiusCm?: number;
    bareMm?: number;
    tipDir?: readonly [number, number, number];
  },
): void {
  const r = o.radiusCm ?? 0.055;
  const bareCm = (o.bareMm ?? 3.0) * MM;
  const [dx, dy, dz] = o.tipDir ?? [0, 0, 1];
  for (const w of o.wires) {
    const [tx, ty, tz] = w.tip;
    const collar: [number, number, number] = [tx - dx * bareCm, ty - dy * bareCm, tz - dz * bareCm];
    const curvePts = [...w.pts, collar].map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const curve = new THREE.CatmullRomCurve3(curvePts, false, 'centripetal', 0.25);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, r, 10, false),
      new THREE.MeshStandardMaterial({ color: w.color, roughness: 0.46 }),
    );
    tube.castShadow = true;
    g.add(tube);

    // Stripped tinned conductor tip
    const mid: [number, number, number] = [tx - (dx * bareCm) / 2, ty - (dy * bareCm) / 2, tz - (dz * bareCm) / 2];
    const bare = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.56, r * 0.56, bareCm, 10), PBR.tin());
    bare.position.set(mid[0], mid[1], mid[2]);
    if (Math.abs(dz) > 0.5) bare.rotation.x = Math.PI / 2;
    else if (Math.abs(dx) > 0.5) bare.rotation.z = Math.PI / 2;
    bare.castShadow = true;
    g.add(bare);
  }
}

/** 5 mm GL5528 CdS photoresistor (LDR) protruding horizontally north with serpentine red-brown track. */
export function ldrGl5528(
  g: THREE.Group,
  o: { padMid: THREE.Vector3; boardBottom: number; overhangMm: number },
): void {
  const sub = makeGroup(g, o.padMid, 0);
  const centerH = 3.2;
  const dropMm = (o.padMid.y - o.boardBottom) / MM + 1.0;
  for (const sx of [-1.27, 1.27]) {
    addBox(sub, 0.5, centerH + dropMm, 0.5, PBR.tin(), sx, (centerH - dropMm) / 2, 0);
    const fillet = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42 * MM, 0.9 * MM, 0.6 * MM, 10, 1, true),
      PBR.solder(),
    );
    fillet.position.set(sx * MM, -dropMm * MM + 0.65 * MM, 0);
    sub.add(fillet);
    const run = Math.max(2.0, o.overhangMm - 4.4);
    addBox(sub, 0.5, 0.5, run, PBR.tin(), sx, centerH, -(run / 2));
  }

  // Painted GL5528 CdS zigzag texture on top of flat oval ceramic wafer
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#e7dac2';
    ctx.fillRect(0, 0, 256, 192);
    ctx.strokeStyle = '#a44b24';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const y = 34 + i * 24;
      const xA = i % 2 === 0 ? 44 : 212;
      const xB = i % 2 === 0 ? 212 : 44;
      if (i === 0) ctx.moveTo(xA, y);
      else ctx.lineTo(xA, y);
      ctx.lineTo(xB, y);
    }
    ctx.stroke();
    ctx.fillStyle = '#c8cace';
    ctx.fillRect(8, 72, 24, 48);
    ctx.fillRect(224, 72, 24, 48);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const waferZ = -(o.overhangMm - 2.2);
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(2.55 * MM, 2.55 * MM, 1.8 * MM, 28),
    new THREE.MeshStandardMaterial({ color: 0xe2d4ba, roughness: 0.5 }),
  );
  body.scale.set(1.0, 1.0, 0.84);
  body.position.set(0, centerH * MM, waferZ * MM);
  body.castShadow = true;
  sub.add(body);

  const topDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.45 * MM, 28),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42 }),
  );
  topDisc.scale.set(1.0, 0.84, 1.0);
  topDisc.rotation.x = -Math.PI / 2;
  topDisc.position.set(0, (centerH + 0.92) * MM, waferZ * MM);
  sub.add(topDisc);
}

/** 3.5 mm pitch PCB screw terminal (green or blue, wire openings facing -Z before rotation). */
export function screwTerminal35(
  g: THREE.Group,
  p: PlaceAt & { ways: number; color?: number },
): void {
  const sub = makeGroup(g, p.at, p.rot);
  const pitch = 3.5;
  const w = p.ways * pitch + 0.6;
  const h = 8.4;
  const d = 6.5;
  const mat = new THREE.MeshStandardMaterial({ color: p.color ?? 0x299649, roughness: 0.5, metalness: 0.04 });
  const holeMat = new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.8 });
  addBox(sub, w, h, d, mat, 0, h / 2, 0, 0.35);
  for (let i = 0; i < p.ways; i += 1) {
    const xMm = (i - (p.ways - 1) / 2) * pitch;
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(1.25 * MM, 1.25 * MM, 0.9 * MM, 20), PBR.nickel());
    screw.position.set(xMm * MM, (h - 0.15) * MM, 0.9 * MM);
    sub.add(screw);
    const slot = addBox(sub, 2.0, 0.25, 0.4, holeMat, xMm, h + 0.35, 0.9);
    slot.rotation.y = Math.PI / 5;
    addBox(sub, 2.3, 2.4, 0.3, holeMat, xMm, 3.1, -d / 2 + 0.08);
    addBox(sub, 1.8, 0.45, 0.35, PBR.nickel(), xMm, 2.1, -d / 2 + 0.15);
  }
}

/** MQ-series cylindrical mesh gas sensor head (`Ø20 mm` brushed collar + woven stainless-steel mesh cage). */
export function mqSensorCan(g: THREE.Group, p: PlaceAt & { label: string }): void {
  const sub = makeGroup(g, p.at, p.rot);
  // Label collar around chrome base ring
  const lc = document.createElement('canvas');
  lc.width = 512;
  lc.height = 128;
  const lctx = lc.getContext('2d');
  if (lctx) {
    lctx.fillStyle = '#c8cdd3';
    lctx.fillRect(0, 0, 512, 128);
    lctx.fillStyle = '#181a1f';
    lctx.font = 'bold 54px Arial';
    lctx.textAlign = 'center';
    lctx.textBaseline = 'middle';
    lctx.fillText(p.label, 256, 68);
  }
  const labelTex = new THREE.CanvasTexture(lc);
  labelTex.colorSpace = THREE.SRGBColorSpace;
  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(9.8 * MM, 10.0 * MM, 5.2 * MM, 36),
    new THREE.MeshStandardMaterial({ map: labelTex, metalness: 0.78, roughness: 0.28 }),
  );
  skirt.position.y = 2.6 * MM;
  skirt.castShadow = true;
  sub.add(skirt);

  // Inner black separator bezel + bevelled shoulder ring
  const sep = new THREE.Mesh(
    new THREE.CylinderGeometry(8.9 * MM, 9.5 * MM, 1.4 * MM, 32),
    new THREE.MeshStandardMaterial({ color: 0x1f2126, roughness: 0.6 }),
  );
  sep.position.y = 5.6 * MM;
  sub.add(sep);

  // A see-through woven stainless cage (owner review 2026-12-05: was a smooth silver dome with the weave only
  // painted on): the weave cuts real holes (alpha test) and shows the dark sensing element and the inner mesh layer
  // behind it; flat top as on the real MQ cans.
  const weave = document.createElement('canvas');
  weave.width = 128;
  weave.height = 128;
  const wctx = weave.getContext('2d');
  if (wctx) {
    wctx.fillStyle = '#000';
    wctx.fillRect(0, 0, 128, 128);
    wctx.strokeStyle = '#fff';
    wctx.lineWidth = 3.2;
    for (let k = 0; k <= 128; k += 8) {
      wctx.beginPath();
      wctx.moveTo(k, 0);
      wctx.lineTo(k, 128);
      wctx.moveTo(0, k);
      wctx.lineTo(128, k);
      wctx.stroke();
    }
  }
  const weaveTex = new THREE.CanvasTexture(weave);
  weaveTex.wrapS = THREE.RepeatWrapping;
  weaveTex.wrapT = THREE.RepeatWrapping;
  weaveTex.repeat.set(10, 3);
  // no mipmaps: blurred levels average the holes away and the cage turns solid grey from a distance
  weaveTex.generateMipmaps = false;
  weaveTex.minFilter = THREE.LinearFilter;
  const meshMat = new THREE.MeshStandardMaterial({ color: 0xc9cdd2, alphaMap: weaveTex, alphaTest: 0.5, metalness: 0.85, roughness: 0.32, side: THREE.DoubleSide });
  const topTex = weaveTex.clone();
  topTex.repeat.set(3, 3);
  topTex.needsUpdate = true;
  const topMat = meshMat.clone();
  topMat.alphaMap = topTex;

  // the outer weave, the inner weave (finer, a little darker) and the dark element inside
  const cage = new THREE.Mesh(new THREE.CylinderGeometry(8.3 * MM, 8.3 * MM, 9.4 * MM, 48, 1, true), meshMat);
  cage.position.y = 11.0 * MM;
  sub.add(cage);
  const innerMat = meshMat.clone();
  innerMat.color.setHex(0x8e9298);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(7.4 * MM, 7.4 * MM, 9.0 * MM, 40, 1, true), innerMat);
  inner.position.y = 10.9 * MM;
  sub.add(inner);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(6.6 * MM, 6.6 * MM, 8.6 * MM, 32), new THREE.MeshStandardMaterial({ color: 0x24201c, roughness: 0.8 }));
  core.position.y = 10.6 * MM;
  sub.add(core);
  const top = new THREE.Mesh(new THREE.CircleGeometry(8.3 * MM, 48), topMat);
  top.rotation.x = -Math.PI / 2;
  top.position.y = 15.7 * MM;
  sub.add(top);
  // the rolled rim holding the weave at the top
  const rim = new THREE.Mesh(new THREE.TorusGeometry(8.3 * MM, 0.35 * MM, 8, 48), PBR.steel());
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 15.7 * MM;
  sub.add(rim);
}

/** Horizontal TO-92S package on 3 bent silver leads (for A3144 Hall sensor / DS18B20 TO-92). */
export function to92Horizontal(
  g: THREE.Group,
  o: { padMid: THREE.Vector3; boardBottom: number; overhangMm: number; marking?: readonly string[] },
): void {
  const sub = makeGroup(g, o.padMid, 0);
  const h = 3.2;
  const drop = (o.padMid.y - o.boardBottom) / MM + 1.0;
  for (const sz of [-1.27, 0, 1.27]) {
    addBox(sub, 0.45, h + drop, 0.45, PBR.tin(), 0, (h - drop) / 2, sz);
    const fillet = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4 * MM, 0.8 * MM, 0.6 * MM, 10, 1, true),
      PBR.solder(),
    );
    fillet.position.set(0, -drop * MM + 0.65 * MM, sz * MM);
    sub.add(fillet);
    addBox(sub, o.overhangMm - 2.0, 0.45, 0.45, PBR.tin(), (o.overhangMm - 2.0) / 2, h, sz);
  }
  const ep = new THREE.MeshStandardMaterial({ color: 0x1a1b1f, roughness: 0.42 });
  addBox(sub, 4.1, 1.5, 3.2, ep, o.overhangMm - 0.5, h, 0, 0.2);
  if (o.marking) {
    const tex = labelTexture(o.marking, { wPx: 128, hPx: 96, color: 'rgba(215,218,224,0.9)' });
    const decal = new THREE.Mesh(
      new THREE.PlaneGeometry(3.6 * MM, 2.8 * MM),
      new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false }),
    );
    decal.rotation.x = -Math.PI / 2;
    decal.position.set((o.overhangMm - 0.5) * MM, (h + 0.77) * MM, 0);
    sub.add(decal);
  }
}

/** Cylindrical Ø9.7 x 6.7 mm electret condenser microphone with black acoustic felt disc on top. */
export function electretMic(g: THREE.Group, p: PlaceAt): void {
  const sub = makeGroup(g, p.at, p.rot);
  const r = 4.85 * MM;
  const h = 6.7 * MM;
  const can = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), PBR.aluminiumBrushed());
  can.position.y = h / 2;
  can.castShadow = true;
  sub.add(can);
  const felt = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.86, r * 0.86, 0.25 * MM, 28),
    new THREE.MeshStandardMaterial({ color: 0x151618, roughness: 0.92 }),
  );
  felt.position.y = h + 0.05 * MM;
  sub.add(felt);
}

/** Silver-shielded VS1838B infrared receiver dome sitting upright on 3 bent silver pins. */
export function vs1838bCage(g: THREE.Group, p: PlaceAt): void {
  const sub = makeGroup(g, p.at, p.rot);
  const epMat = new THREE.MeshPhysicalMaterial({ color: 0x110e18, roughness: 0.14, clearcoat: 1 });
  // Plastic dark body standing slightly above board on 3 pins
  for (const sz of [-2.54, 0, 2.54]) {
    addBox(sub, 0.5, 2.6, 0.5, PBR.tin(), 0, 1.1, sz);
  }
  addBox(sub, 5.2, 6.8, 6.4, epMat, 0, 5.6, 0, 0.35);
  // Dark hemispherical IR lens protruding from front (+X after rot = PI/2 or -X)
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.3 * MM, 24, 14), epMat);
  dome.position.set(2.2 * MM, 6.0 * MM, 0);
  sub.add(dome);
  // Stamped silver metal shield cage (top, back, sides, and front X-ribs)
  const sh = PBR.aluminiumBrushed();
  addBox(sub, 5.5, 0.45, 6.7, sh, 0, 9.1, 0);
  addBox(sub, 5.5, 7.0, 0.45, sh, 0, 5.6, -3.2);
  addBox(sub, 5.5, 7.0, 0.45, sh, 0, 5.6, 3.2);
  addBox(sub, 0.45, 7.0, 6.7, sh, -2.6, 5.6, 0);
  // Front X-brace bars
  for (const ang of [Math.PI / 4, -Math.PI / 4]) {
    const bar = addBox(sub, 0.35, 0.65, 5.6, sh, 2.7, 5.9, 0);
    bar.rotation.x = ang;
  }
}

/** 3 x 3 mm SMD open-frame rotary trimpot (silver wiper rotor on white/grey ceramic carrier). */
export function miniRotaryTrimmer(g: THREE.Group, p: PlaceAt): void {
  const sub = makeGroup(g, p.at, p.rot);
  const ceramic = new THREE.MeshStandardMaterial({ color: 0xe6e4dd, roughness: 0.55 });
  addBox(sub, 3.0, 0.65, 3.0, ceramic, 0, 0.32, 0, 0.12);
  const rotor = new THREE.Mesh(new THREE.CylinderGeometry(1.1 * MM, 1.1 * MM, 0.55 * MM, 18), PBR.nickel());
  rotor.position.y = 0.85 * MM;
  sub.add(rotor);
  addBox(sub, 1.8, 0.16, 0.35, new THREE.MeshStandardMaterial({ color: 0x35373d, roughness: 0.7 }), 0, 1.16, 0);
  for (const sx of [-1.2, 1.2]) {
    addBox(sub, 0.5, 0.4, 0.9, PBR.tin(), sx, 0.2, 1.35);
    addBox(sub, 0.5, 0.4, 0.9, PBR.tin(), sx, 0.2, -1.35);
  }
}

/** Mini translucent white Fresnel dome + shroud collar (AM312 PIR style). */
export function fresnelDome(
  g: THREE.Group,
  p: PlaceAt & { radiusMm?: number; flangeMm?: number; collarH?: number },
): void {
  const sub = makeGroup(g, p.at, p.rot);
  const r = p.radiusMm ?? 5.0;
  const rFlange = p.flangeMm ?? 6.0;
  const collarH = p.collarH ?? 3.8;
  const polyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f5f2,
    roughness: 0.42,
    transmission: 0.24,
    thickness: 0.08,
    clearcoat: 0.15,
  });

  // Base cylindrical barrel + flared upper lip
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(r * MM, r * MM, collarH * MM, 28, 1, false),
    polyMat,
  );
  collar.position.y = (collarH / 2) * MM;
  collar.castShadow = true;
  collar.receiveShadow = true;
  sub.add(collar);

  const brim = new THREE.Mesh(
    new THREE.CylinderGeometry(rFlange * MM, rFlange * MM, 0.9 * MM, 28),
    polyMat,
  );
  brim.position.y = (collarH + 0.45) * MM;
  brim.castShadow = true;
  sub.add(brim);

  // Faceted geodesic hemisphere mimicking Fresnel micro-lenses
  const dome = new THREE.Mesh(
    new THREE.IcosahedronGeometry(r * MM, 1),
    new THREE.MeshPhysicalMaterial({
      color: 0xf8f9f6,
      roughness: 0.36,
      transmission: 0.3,
      flatShading: true,
    }),
  );
  dome.scale.set(1, 1.05, 1);
  dome.position.y = (collarH + 0.9) * MM;
  dome.castShadow = true;
  sub.add(dome);
}

/** Shielded tunable IF transformer / coil can (10 x 10 x 11.5 mm silver steel can with dark ferrite slot). */
export function ifTransformerCube(g: THREE.Group, p: PlaceAt & { wMm?: number; hMm?: number }): void {
  const sub = makeGroup(g, p.at, p.rot);
  const w = p.wMm ?? 10.0;
  const h = p.hMm ?? 11.5;
  addBox(sub, w, h, w, PBR.tin(), 0, h / 2, 0, 0.3);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(2.6 * MM, 2.6 * MM, 0.6 * MM, 18), PBR.icEpoxy());
  core.position.y = h * MM - 0.1 * MM;
  sub.add(core);
  addBox(sub, 3.6, 0.35, 0.85, new THREE.MeshStandardMaterial({ color: 0x101114, roughness: 0.8 }), 0, h + 0.15, 0);
}

/** HC-49S low-profile silver crystal resonator cylinder (11 x 4.5 x 3.6 mm). */
export function hc49Crystal(g: THREE.Group, p: PlaceAt): void {
  const sub = makeGroup(g, p.at, p.rot);
  const nickel = PBR.nickel();
  addBox(sub, 10.8, 0.65, 4.5, nickel, 0, 0.32, 0, 0.3);
  const body = addBox(sub, 9.4, 3.0, 3.6, nickel, 0, 2.1, 0, 0.9);
  const tex = labelTexture(['8.000'], { bg: '#c8ccd2', color: '#2b2f35', font: 'bold 58px monospace', wPx: 256, hPx: 96 });
  body.material = [
    nickel,
    nickel,
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.28, metalness: 0.6 }),
    nickel,
    nickel,
    nickel,
  ];
}

/** Radial aluminium electrolytic capacitor can (dark sleeve, light polarity stripe, scored silver top). */
export function electrolyticCan(
  g: THREE.Group,
  p: PlaceAt & { dMm?: number; hMm?: number; color?: number },
): void {
  const sub = makeGroup(g, p.at, p.rot);
  const r = ((p.dMm ?? 6.3) / 2) * MM;
  const h = (p.hMm ?? 11.0) * MM;
  const sleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(r, r, h - 0.3 * MM, 22, 1, false),
    new THREE.MeshPhysicalMaterial({ color: p.color ?? 0x1e2b3e, roughness: 0.38, clearcoat: 0.25 }),
  );
  sleeve.position.y = h / 2;
  sleeve.castShadow = true;
  sub.add(sleeve);

  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.88, r * 0.88, 0.35 * MM, 20), PBR.aluminiumBrushed());
  capTop.position.y = h - 0.12 * MM;
  sub.add(capTop);

  // Polarity minus stripe along -X side
  const stripe = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 1.01, r * 1.01, h * 0.86, 16, 1, true, Math.PI * 0.86, Math.PI * 0.28),
    new THREE.MeshStandardMaterial({ color: 0xcfd4dc, roughness: 0.55 }),
  );
  stripe.position.y = h / 2;
  sub.add(stripe);
}

/** SW-420 sealed spring-ball vibration switch cylinder (`Ø3.6 x 10.2 mm` blue sleeve + axial leads). */
export function sw420Switch(g: THREE.Group, p: PlaceAt & { leadSpanMm?: number }): void {
  const sub = makeGroup(g, p.at, p.rot);
  const span = p.leadSpanMm ?? 10.6;
  const half = span / 2;
  const matBlue = new THREE.MeshPhysicalMaterial({ color: 0x1c75bc, roughness: 0.34, clearcoat: 0.3 });
  // Cylinder runs along Z in local coords (rot rotates in XZ)
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.85 * MM, 1.85 * MM, 8.2 * MM, 20), matBlue);
  body.rotation.x = Math.PI / 2;
  body.position.y = 2.0 * MM;
  body.castShadow = true;
  sub.add(body);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.92 * MM, 1.92 * MM, 0.9 * MM, 20), PBR.brass());
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 2.0 * MM, 4.1 * MM);
  sub.add(rim);

  for (const sz of [-1, 1]) {
    addBox(sub, 0.55, 0.55, half - 3.6, PBR.tin(), 0, 2.0, sz * ((half + 3.6) / 2));
    addBox(sub, 0.55, 2.9, 0.55, PBR.tin(), 0, 0.65, sz * half);
  }
}

/** 4-pin 1.0 mm pitch horizontal JST-SH STEMMA QT cream socket (6.0 x 4.2 x 2.9 mm). */
export function jstShSocket(g: THREE.Group, p: PlaceAt): void {
  const sub = makeGroup(g, p.at, p.rot);
  const cream = new THREE.MeshStandardMaterial({ color: 0xeee9da, roughness: 0.44 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.85 });
  addBox(sub, 4.2, 2.8, 6.0, cream, 0, 1.4, 0, 0.16);
  // Opening faces +X before rotation
  addBox(sub, 1.0, 1.9, 4.8, dark, 1.75, 1.45, 0);
  for (let i = 0; i < 4; i += 1) {
    addBox(sub, 0.7, 0.35, 0.42, PBR.tin(), -2.15, 0.2, -1.5 + i * 1.0);
  }
  for (const sz of [-2.85, 2.85]) {
    addBox(sub, 1.4, 0.7, 0.45, PBR.tin(), 0.7, 0.35, sz);
  }
}

/** Stepped brushed-nickel TO-39 infrared thermopile can (Ø9.1 mm brim, Ø8.2 x 4.1 mm body, IR lens window). */
export function to39IrCan(g: THREE.Group, p: PlaceAt): void {
  const sub = makeGroup(g, p.at, p.rot);
  const metal = PBR.nickel();
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(4.55 * MM, 4.55 * MM, 0.85 * MM, 32), metal);
  brim.position.y = 0.425 * MM;
  brim.castShadow = true;
  sub.add(brim);

  // Small orientation index tab on brim
  addBox(sub, 0.9, 0.85, 1.2, metal, 4.55, 0.425, 0);

  const lower = new THREE.Mesh(new THREE.CylinderGeometry(4.1 * MM, 4.1 * MM, 2.15 * MM, 32), metal);
  lower.position.y = 1.9 * MM;
  lower.castShadow = true;
  sub.add(lower);

  const upper = new THREE.Mesh(new THREE.CylinderGeometry(3.45 * MM, 3.65 * MM, 1.25 * MM, 32), metal);
  upper.position.y = 3.55 * MM;
  upper.castShadow = true;
  sub.add(upper);

  // Dark slate-green silicon IR bandpass filter aperture recessed in top cap
  const bezel = new THREE.Mesh(
    new THREE.TorusGeometry(2.25 * MM, 0.32 * MM, 10, 28),
    metal,
  );
  bezel.rotation.x = Math.PI / 2;
  bezel.position.y = 4.18 * MM;
  sub.add(bezel);

  const windowMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b4d44,
    roughness: 0.12,
    metalness: 0.38,
    clearcoat: 0.85,
  });
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(2.1 * MM, 2.1 * MM, 0.25 * MM, 28), windowMat);
  lens.position.y = 4.1 * MM;
  sub.add(lens);
}

/** Upright 5 mm water-clear white dome LED on twin vertical leads (used on TCS3200 GY-31). */
export function uprightLed5mm(g: THREE.Group, p: PlaceAt & { color?: number; glow?: number }): void {
  const sub = makeGroup(g, p.at, p.rot);
  const legH = 2.0;
  for (const sx of [-1.27, 1.27]) {
    addBox(sub, 0.48, legH + 0.6, 0.48, PBR.tin(), sx, (legH - 0.6) / 2, 0);
  }
  const glass = new THREE.MeshPhysicalMaterial({
    color: p.color ?? 0xf5f8ff,
    emissive: p.color ?? 0xffffff,
    emissiveIntensity: p.glow ?? 0.22,
    roughness: 0.12,
    transmission: 0.58,
    thickness: 0.15,
    clearcoat: 0.9,
  });
  const baseLip = new THREE.Mesh(new THREE.CylinderGeometry(2.85 * MM, 2.85 * MM, 0.85 * MM, 20), glass);
  baseLip.position.y = (legH + 0.42) * MM;
  sub.add(baseLip);

  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(2.5 * MM, 2.5 * MM, 4.4 * MM, 20, 1, true),
    glass,
  );
  barrel.position.y = (legH + 3.0) * MM;
  barrel.castShadow = true;
  sub.add(barrel);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(2.5 * MM, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    glass,
  );
  dome.position.y = (legH + 5.2) * MM;
  sub.add(dome);

  // Tiny warm-yellow phosphor LED die inside cup
  const die = new THREE.Mesh(
    new THREE.CylinderGeometry(1.0 * MM, 0.8 * MM, 0.6 * MM, 12),
    new THREE.MeshStandardMaterial({ color: 0xeed458, emissive: 0xfff0a0, emissiveIntensity: 0.45, roughness: 0.4 }),
  );
  die.position.y = (legH + 2.4) * MM;
  sub.add(die);
}

/** Standard yellow PA66 XT60 connector body (15.5 L x 15.8 W x 8.1 H mm; open face +X, +/- bullets at z = -/+3.5 mm). */
export function xt60Connector(g: THREE.Group, p: PlaceAt): void {
  const sub = makeGroup(g, p.at, p.rot);
  const yellow = new THREE.MeshPhysicalMaterial({ color: 0xf0b516, roughness: 0.36, clearcoat: 0.18 });
  const darkRecess = new THREE.MeshStandardMaterial({ color: 0x1a1710, roughness: 0.82 });

  // Main housing with slightly beveled negative side (D-keyed silhouette)
  addBox(sub, 15.5, 8.1, 15.8, yellow, 0, 4.05, 0, 0.45);
  // Subtle chamfer ridge strips on the +Z (negative) end to indicate polarity keying
  addBox(sub, 15.6, 1.4, 1.4, yellow, 0, 7.6, 7.2);
  addBox(sub, 15.6, 1.4, 1.4, yellow, 0, 0.5, 7.2);

  // Recessed socket cavities & twin 3.5 mm gold bullet sleeves facing +X
  for (const [sz, isNeg] of [[-3.5, false], [3.5, true]] as const) {
    addBox(sub, 2.4, 5.4, 5.6, darkRecess, 6.65, 4.05, sz, isNeg ? 0.9 : 0.2);
    const bullet = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75 * MM, 1.75 * MM, 5.2 * MM, 18),
      PBR.gold(),
    );
    bullet.rotation.z = Math.PI / 2;
    bullet.position.set(5.2 * MM, 4.05 * MM, sz * MM);
    sub.add(bullet);
  }
}

/** TO-252 (DPAK) power MOSFET package (6.5 x 6.1 x 2.3 mm black epoxy with wide silver drain tab & 3 leads). */
export function dpakMosfet(g: THREE.Group, p: PlaceAt & { marking?: readonly string[] }): void {
  const sub = makeGroup(g, p.at, p.rot);
  const body = addBox(sub, 6.5, 2.3, 6.1, PBR.icEpoxy(), 0, 1.15, 0, 0.16);
  if (p.marking?.length) {
    const tex = labelTexture(p.marking, {
      bg: '#1c1e22',
      color: '#cfd4dc',
      font: 'bold 42px monospace',
      wPx: 256,
      hPx: 192,
    });
    body.material = [
      PBR.icEpoxy(),
      PBR.icEpoxy(),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.48 }),
      PBR.icEpoxy(),
      PBR.icEpoxy(),
      PBR.icEpoxy(),
    ];
  }
  // Exposed tinned drain tab at -Z and 3 gull-wing leads at +Z
  addBox(sub, 5.4, 0.55, 1.7, PBR.tin(), 0, 0.28, -3.7);
  for (const sx of [-2.28, 0, 2.28]) {
    const isMid = sx === 0;
    addBox(sub, 0.85, 0.5, isMid ? 1.1 : 2.6, PBR.tin(), sx, 0.25, isMid ? 3.5 : 4.2);
  }
}
