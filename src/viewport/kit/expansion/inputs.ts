import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { leadTube, v3 } from '../leads';
import { markingTop, mesh, pin1Dot, placed, rbox, type IcOptions } from '../packages';
import { PBR, markShared, plastic } from '../pbr';
import { MM } from '../pcb';
import { cylAlong } from '../../parts/shapes';

/**
 * Lane D of the parts expansion (inputs, communication, logic and small drivers); see docs/PARTS_BUILD_PLAN.md. Only lane D edits this file.
 * Packages (connectors, chips, loose through-hole parts) this lane adds, in the style of `viewport/kit/packages.ts`
 * and `viewport/kit/thruhole.ts`: real datasheet sizes, `at` on the board top under the part's centre, `rot` about
 * the vertical axis.
 */

/* ------------------------------------------------------------------ axial carbon-film resistor */

const BAND_COLORS: Record<number, string> = {
  0: '#161616',
  1: '#6b3a1e',
  2: '#c8281e',
  3: '#e2711d',
  4: '#e8c91c',
  5: '#2f8f3a',
  6: '#2453b3',
  7: '#7b3fa6',
  8: '#8a8a8a',
  9: '#f2f2ee',
};

const resistorTexCache = new Map<string, THREE.CanvasTexture>();

function axialResistorTexture(ohms: number, profileY: (v: number) => number): THREE.CanvasTexture {
  const key = `laneD_r_${ohms}`;
  const hit = resistorTexCache.get(key);
  if (hit) return hit;
  const digits = String(Math.round(ohms));
  const d1 = Number(digits[0] ?? 1);
  const d2 = Number(digits[1] ?? 0);
  const mult = Math.max(0, digits.length - 2);
  const bands: Array<[number, string]> = [
    [-2.25, BAND_COLORS[d1] ?? '#161616'],
    [-1.35, BAND_COLORS[d2] ?? '#161616'],
    [-0.45, BAND_COLORS[mult] ?? '#161616'],
    [2.2, '#c9a54b'],
  ];
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 512;
  const ctx = c.getContext('2d');
  if (ctx) {
    for (let row = 0; row < 512; row += 1) {
      const v = 1 - (row + 0.5) / 512;
      const y = profileY(v);
      const band = bands.find(([pos]) => Math.abs(y - pos) < 0.3);
      ctx.fillStyle = band ? band[1] : '#d6bd8f';
      ctx.fillRect(0, row, 64, 1);
    }
    // deterministic mottling of the carbon-film lacquer
    for (let i = 0; i < 240; i += 1) {
      const rx = (i * 29) % 64;
      const ry = (i * 97) % 512;
      ctx.fillStyle = `rgba(120,90,50,${0.03 + (i % 5) * 0.01})`;
      ctx.fillRect(rx, ry, 2, 3);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  markShared(t);
  resistorTexCache.set(key, t);
  return t;
}

/** 1/4 W axial carbon-film resistor lying along X on the bench, with IEC 60062 4-band (5%) colour code. */
export function axialResistor(
  group: THREE.Group,
  opts: { ohms: number; bodyLenMm: number; capRadiusMm: number; waistRadiusMm: number; leadRadiusMm: number; leadEndCm: number },
): void {
  const L = opts.bodyLenMm;
  const N = 40;
  const pts: THREE.Vector2[] = [new THREE.Vector2(0, -L / 2)];
  const radiusAt = (y: number): number => {
    const a = Math.abs(y);
    const cap = opts.capRadiusMm;
    const mid = opts.waistRadiusMm;
    let r = a > 1.75 ? cap : a > 1.35 ? mid + (cap - mid) * ((a - 1.35) / 0.4) : mid;
    if (a > 2.55) r = cap * Math.sqrt(Math.max(0.02, 1 - ((a - 2.55) / 0.62) ** 2));
    return r;
  };
  for (let i = 0; i <= N; i += 1) {
    const y = -L / 2 + (L * i) / N;
    pts.push(new THREE.Vector2(radiusAt(y), y));
  }
  pts.push(new THREE.Vector2(0, L / 2));
  const profileY = (v: number): number => {
    const j = v * (pts.length - 1);
    return -L / 2 + (L * Math.min(N, Math.max(0, j - 1))) / N;
  };
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.scale(MM, MM, MM);
  geo.rotateZ(-Math.PI / 2);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    map: axialResistorTexture(opts.ohms, profileY),
    roughness: 0.5,
    clearcoat: 0.35,
    clearcoatRoughness: 0.4,
  });
  const yC = opts.capRadiusMm * MM;
  group.add(mesh(geo, bodyMat, 0, yC, 0));
  const stubHalf = (L / 2 - 0.3) * MM;
  const leadLen = opts.leadEndCm - stubHalf;
  for (const sx of [-1, 1]) {
    const leadGeo = new THREE.CylinderGeometry(opts.leadRadiusMm * MM, opts.leadRadiusMm * MM, leadLen, 12);
    leadGeo.rotateZ(Math.PI / 2);
    group.add(mesh(leadGeo, PBR.tin(), sx * (stubHalf + leadLen / 2), yC, 0));
  }
}

/* ------------------------------------------------------------------ axial DO-41 diode */

const axialPrintCache = new Map<string, THREE.CanvasTexture>();

function axialDiodePrint(text: string): THREE.CanvasTexture {
  const hit = axialPrintCache.get(text);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#141416';
    ctx.fillRect(0, 0, 512, 256);
    ctx.save();
    ctx.translate(128, 110);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = 'rgba(182,186,192,0.92)';
    ctx.font = 'bold 34px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  markShared(t);
  axialPrintCache.set(text, t);
  return t;
}

/** Axial DO-41 diode lying along X, black epoxy body with printed part number and cathode band at +X. */
export function axialDiode(
  group: THREE.Group,
  opts: { marking: string; bodyLenMm: number; bodyRadiusMm: number; leadRadiusMm: number; bandWidthMm: number; bandOffsetMm: number; leadEndCm: number; bandColor?: number },
): void {
  const y = opts.bodyRadiusMm * MM;
  const bodyMat = new THREE.MeshPhysicalMaterial({ map: axialDiodePrint(opts.marking), roughness: 0.45, clearcoat: 0.3 });
  group.add(cylAlong('x', opts.bodyRadiusMm * MM, opts.bodyLenMm * MM, bodyMat, 0, y, 0, 32));
  for (const sx of [-1, 1]) {
    const end = new THREE.Mesh(new THREE.SphereGeometry(opts.bodyRadiusMm * MM, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), PBR.icEpoxy());
    end.scale.set(1, 0.35, 1);
    end.rotation.z = -sx * (Math.PI / 2);
    end.position.set(sx * (opts.bodyLenMm / 2) * MM, y, 0);
    end.castShadow = true;
    group.add(end);
  }
  group.add(cylAlong('x', (opts.bodyRadiusMm + 0.02) * MM, opts.bandWidthMm * MM, plastic(opts.bandColor ?? 0xa9adb3, 0.45), opts.bandOffsetMm * MM, y, 0, 32));
  group.add(cylAlong('x', opts.leadRadiusMm * MM, opts.leadEndCm * 2, PBR.tin(), 0, y, 0, 12));
}

/* ------------------------------------------------------------------ loose DIP IC */

/**
 * Loose PDIP IC standing on the bench with formed shoulders and splayed bench feet (where `contact: 'lead'` wires
 * solder cleanly). Notch faces north (-Z), pin 1 is north-west.
 */
export function dipLoose(
  group: THREE.Group,
  opts: {
    pins: number;
    bodyLenMm: number;
    bodyWidthMm: number;
    bodyHeightMm: number;
    liftMm: number;
    rowSpacingMm: number;
    pitchMm: number;
    footXMm: number;
    footYMm: number;
    marking: readonly string[];
  },
): void {
  const per = opts.pins / 2;
  const yBody = opts.liftMm + opts.bodyHeightMm / 2;
  group.add(mesh(rbox(opts.bodyWidthMm, opts.bodyHeightMm, opts.bodyLenMm, 0.3), PBR.icEpoxy(), 0, yBody * MM, 0));

  // upper shoulders protruding from the epoxy body sides before dropping down
  const shoulderGeo = new THREE.BoxGeometry(0.85 * MM, 0.3 * MM, 1.35 * MM);
  const shoulders: THREE.BufferGeometry[] = [];
  const shoulderY = (opts.liftMm + opts.bodyHeightMm * 0.45) * MM;
  const halfRow = opts.rowSpacingMm / 2;
  for (let i = 0; i < per; i += 1) {
    const zMm = (i - (per - 1) / 2) * opts.pitchMm;
    for (const sx of [-1, 1]) {
      const sh = shoulderGeo.clone();
      sh.translate(sx * (opts.bodyWidthMm / 2 + 0.3) * MM, shoulderY, zMm * MM);
      shoulders.push(sh);
      // formed leg from shoulder -> standard 7.62 mm drop -> splayed bench foot at footXMm
      group.add(
        leadTube(
          [
            v3(sx * (opts.bodyWidthMm / 2 + 0.45) * MM, shoulderY, zMm * MM),
            v3(sx * halfRow * MM, (opts.liftMm + 0.6) * MM, zMm * MM),
            v3(sx * halfRow * MM, opts.footYMm * MM, zMm * MM),
            v3(sx * opts.footXMm * MM, opts.footYMm * MM, zMm * MM),
          ],
          0.22 * MM,
          PBR.tin(),
          0.45 * MM,
          6,
        ),
      );
    }
  }
  group.add(mesh(mergeGeometries(shoulders), PBR.tin(), 0, 0, 0, false));
  shoulders.forEach((g) => g.dispose());
  shoulderGeo.dispose();

  const topCm = (opts.liftMm + opts.bodyHeightMm) * MM;
  const notch = new THREE.Mesh(new THREE.CircleGeometry(0.95 * MM, 24, Math.PI, Math.PI), plastic(0x0c0c0d, 0.4));
  notch.rotation.x = -Math.PI / 2;
  notch.position.set(0, topCm + 0.002, (-opts.bodyLenMm / 2) * MM);
  group.add(notch);
  group.add(pin1Dot(-opts.bodyWidthMm / 2 + 1.15, -opts.bodyLenMm / 2 + 1.5, topCm, 0.4));
  group.add(markingTop(opts.marking, opts.bodyWidthMm, opts.bodyLenMm, topCm));
}

/* ------------------------------------------------------------------ MSOP / VSSOP package */

/**
 * MSOP / VSSOP (e.g. TI ADS1115 VSSOP-10: 3.0 x 3.0 mm body, 0.5 mm lead pitch, 4.9 mm overall span across leads).
 */
export function msop(g: THREE.Group, p: IcOptions & { pins: number; bodyWMm?: number; bodyLMm?: number; pitchMm?: number }): void {
  const sub = placed(g, p);
  const perSide = p.pins / 2;
  const pitch = p.pitchMm ?? 0.5;
  const bodyW = p.bodyWMm ?? 3.0;
  const bodyL = p.bodyLMm ?? Math.max(3.0, perSide * pitch + 0.5);
  const bodyH = 0.85;
  const standoff = 0.08;
  const yBody = standoff + bodyH / 2;

  sub.add(mesh(rbox(bodyW, bodyH, bodyL, 0.08), PBR.icEpoxy(), 0, yBody * MM, 0));

  // gull-wing leads (0.95 mm span on each side -> 4.9 mm total)
  const leadLen = 0.95;
  const leadW = 0.22;
  const t = 0.13;
  const s = new THREE.Shape();
  s.moveTo(-0.05, yBody + t / 2);
  s.lineTo(leadLen * 0.25, yBody + t / 2);
  s.quadraticCurveTo(leadLen * 0.45, yBody + t / 2, leadLen * 0.55, t);
  s.lineTo(leadLen, t);
  s.lineTo(leadLen, 0);
  s.lineTo(leadLen * 0.48, 0);
  s.quadraticCurveTo(leadLen * 0.36, yBody - t / 2, leadLen * 0.2, yBody - t / 2);
  s.lineTo(-0.05, yBody - t / 2);
  s.closePath();
  const baseLead = new THREE.ExtrudeGeometry(s, { depth: leadW, bevelEnabled: false, curveSegments: 6 });
  baseLead.translate(0, 0, -leadW / 2);
  baseLead.scale(MM, MM, MM);

  const geos: THREE.BufferGeometry[] = [];
  for (const dir of [0, Math.PI]) {
    for (let i = 0; i < perSide; i += 1) {
      const along = (i - (perSide - 1) / 2) * pitch;
      const l = baseLead.clone();
      l.translate((bodyW / 2) * MM, 0, along * MM);
      l.rotateY(dir);
      geos.push(l);
    }
  }
  baseLead.dispose();
  sub.add(mesh(mergeGeometries(geos), PBR.tin(), 0, 0, 0, false));
  geos.forEach((x) => x.dispose());

  const topCm = (standoff + bodyH) * MM;
  if (p.marking) sub.add(markingTop(p.marking, bodyW, bodyL, topCm));
  sub.add(pin1Dot(-bodyW / 2 + 0.45, -bodyL / 2 + 0.45, topCm, 0.2));
}


/* ------------------------------------------------------------------ SMD trimmer pot (3 mm) */

/** 3 x 3 mm SMD open-frame rotary current-limit trimmer (Pololu DRV8825 / SilentStepStick style). */
export function smdTrimpot(g: THREE.Group, p: { at: THREE.Vector3; rot?: number }): void {
  const sub = placed(g, p);
  sub.add(mesh(rbox(3.2, 0.9, 3.2, 0.15), plastic(0xddd8cc, 0.55), 0, 0.45 * MM, 0));
  sub.add(mesh(new THREE.CylinderGeometry(1.15 * MM, 1.15 * MM, 0.5 * MM, 24), PBR.steel(), 0, 1.15 * MM, 0));
  for (const r of [0, Math.PI / 2]) {
    const slot = mesh(new THREE.BoxGeometry(1.7 * MM, 0.18 * MM, 0.32 * MM), plastic(0x2a2c30, 0.7), 0, 1.42 * MM, 0, false);
    slot.rotation.y = r;
    sub.add(slot);
  }
}

/* ------------------------------------------------------------------ TO-252 (DPAK) power MOSFET */

/** TO-252 (DPAK) surface-mount power MOSFET (AOD4184 style: 6.5 x 6.1 x 2.3 mm epoxy + drain tab + 2 gull-wing leads). */
export function dpak(g: THREE.Group, p: IcOptions): void {
  const sub = placed(g, p);
  // metal drain tab extending north (-Z)
  sub.add(mesh(rbox(5.3, 0.5, 2.2, 0.08), PBR.tin(), 0, 0.25 * MM, -3.5 * MM));
  // moulded epoxy body
  sub.add(mesh(rbox(6.5, 2.3, 6.1, 0.18), PBR.icEpoxy(), 0, 1.15 * MM, 0));
  // gate & source bent leads extending south (+Z) plus clipped centre drain stub
  sub.add(mesh(new THREE.BoxGeometry(0.8 * MM, 0.45 * MM, 0.9 * MM), PBR.tin(), 0, 0.55 * MM, 3.35 * MM, false));
  for (const sx of [-1, 1]) {
    const x = sx * 2.28 * MM;
    sub.add(mesh(new THREE.BoxGeometry(0.76 * MM, 0.45 * MM, 1.4 * MM), PBR.tin(), x, 0.55 * MM, 3.6 * MM, false));
    sub.add(mesh(new THREE.BoxGeometry(0.76 * MM, 0.45 * MM, 1.5 * MM), PBR.tin(), x, 0.22 * MM, 4.7 * MM, false));
  }
  if (p.marking) sub.add(markingTop(p.marking, 6.2, 5.6, 2.3 * MM));
}

/* ------------------------------------------------------------------ EC11 rotary encoder */

/** EC11 mechanical rotary encoder with push switch: 12 x 12 mm body, steel shell, M7 threaded collar, 6 mm D-shaft. */
export function ec11Encoder(g: THREE.Group, p: { at: THREE.Vector3; rot?: number }): void {
  const sub = placed(g, p);
  // lower blue/dark plastic base (12 x 12 x 4.4 mm)
  sub.add(mesh(rbox(12.0, 4.4, 12.0, 0.35), plastic(0x28548c, 0.52), 0, 2.2 * MM, 0));
  // stamped steel top bracket (12.4 x 2.0 x 12.4 mm) + side mounting tabs
  sub.add(mesh(rbox(12.4, 2.0, 12.4, 0.25), PBR.steel(), 0, 5.4 * MM, 0));
  for (const sz of [-1, 1]) {
    sub.add(mesh(new THREE.BoxGeometry(2.6 * MM, 5.2 * MM, 0.4 * MM), PBR.steel(), 0, 2.6 * MM, sz * 6.35 * MM));
  }
  // M7 threaded collar + hex mounting nut
  sub.add(mesh(new THREE.CylinderGeometry(3.5 * MM, 3.5 * MM, 5.5 * MM, 32), PBR.nickel(), 0, 9.15 * MM, 0));
  sub.add(mesh(new THREE.CylinderGeometry(5.2 * MM, 5.2 * MM, 1.6 * MM, 6), PBR.nickel(), 0, 7.3 * MM, 0));
  // 6 mm diameter D-flat knurled aluminium shaft (14 mm tall)
  sub.add(mesh(new THREE.CylinderGeometry(3.0 * MM, 3.0 * MM, 4.5 * MM, 32), PBR.aluminium(), 0, 14.15 * MM, 0));
  const dShape = new THREE.Shape();
  const r = 3.0;
  const flat = 1.6;
  const a0 = Math.acos(flat / r);
  dShape.absarc(0, 0, r, a0, Math.PI * 2 - a0, false);
  dShape.closePath();
  const dGeo = new THREE.ExtrudeGeometry(dShape, { depth: 9.5, bevelEnabled: true, bevelSize: 0.18, bevelThickness: 0.18, curveSegments: 32 });
  dGeo.scale(MM, MM, MM);
  dGeo.rotateX(-Math.PI / 2);
  sub.add(mesh(dGeo, PBR.aluminium(), 0, 16.4 * MM, 0));
}
