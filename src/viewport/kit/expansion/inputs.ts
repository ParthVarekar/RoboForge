import * as THREE from 'three';
import { fourBandDigits } from '../../../catalog/resistance';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { leadTube, v3 } from '../leads';
import { markingTop, mesh, pin1Dot, placed, rbox, type IcOptions, type Place } from '../packages';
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
  const digits = fourBandDigits(ohms);
  const key = digits?.join('/') ?? 'unbanded';
  const hit = resistorTexCache.get(key);
  if (hit) return hit;
  const bands: Array<[number, string]> = digits ? [
    [-2.25, BAND_COLORS[digits[0]] ?? '#161616'],
    [-1.35, BAND_COLORS[digits[1]] ?? '#161616'],
    [-0.45, digits[2] === -1 ? '#c9a54b' : BAND_COLORS[digits[2]] ?? '#161616'],
    [2.2, '#c9a54b'],
  ] : [];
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
  // the knurled top of the shaft (18 teeth) split by the slot down its middle, as on the EC11 (owner review
  // 2026-12-05: was a smooth extruded D)
  const knurl = new THREE.Shape();
  const teeth = 18;
  for (let i = 0; i < teeth * 2; i += 1) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 === 0 ? 3.0 : 2.62;
    if (i === 0) knurl.moveTo(rr * Math.cos(a), rr * Math.sin(a));
    else knurl.lineTo(rr * Math.cos(a), rr * Math.sin(a));
  }
  knurl.closePath();
  const kGeo = new THREE.ExtrudeGeometry(knurl, { depth: 9.5, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 1 });
  kGeo.scale(MM, MM, MM);
  kGeo.rotateX(-Math.PI / 2);
  sub.add(mesh(kGeo, PBR.aluminium(), 0, 16.4 * MM, 0));
  sub.add(mesh(new THREE.BoxGeometry(5.2 * MM, 6.0 * MM, 0.9 * MM), plastic(0x2a2c30, 0.8), 0, (16.4 + 9.6 - 2.9) * MM, 0, false));
}


/* ------------------------------------------------------------------ 4 x 4 membrane keypad texture */

let keypadTexCache: THREE.CanvasTexture | null = null;

/** Crisp 4 x 4 membrane keypad face texture (1-3 A / 4-6 B / 7-9 C / * 0 # D). */
export function keypad4x4Texture(): THREE.CanvasTexture {
  if (keypadTexCache) return keypadTexCache;
  const c = document.createElement('canvas');
  c.width = 690;
  c.height = 760;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1b1c20';
    ctx.fillRect(0, 0, 690, 760);
    // outer silver-white border line
    ctx.strokeStyle = '#d4d8df';
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, 642, 712);

    const keys = [
      ['1', '2', '3', 'A'],
      ['4', '5', '6', 'B'],
      ['7', '8', '9', 'C'],
      ['*', '0', '#', 'D'],
    ];
    const cellW = 136;
    const cellH = 148;
    const gapX = 18;
    const gapY = 22;
    const startX = (690 - (4 * cellW + 3 * gapX)) / 2;
    const startY = (760 - (4 * cellH + 3 * gapY)) / 2;

    for (let r = 0; r < 4; r += 1) {
      for (let col = 0; col < 4; col += 1) {
        const ch = keys[r]![col]!;
        const x = startX + col * (cellW + gapX);
        const y = startY + r * (cellH + gapY);
        const isRed = col === 3 || ch === '*' || ch === '#';
        // outer key frame
        ctx.fillStyle = '#e5e7eb';
        ctx.beginPath();
        ctx.roundRect(x, y, cellW, cellH, 16);
        ctx.fill();
        // inner coloured dome face
        ctx.fillStyle = isRed ? '#b3322c' : '#255fa6';
        ctx.beginPath();
        ctx.roundRect(x + 8, y + 8, cellW - 16, cellH - 16, 12);
        ctx.fill();
        // key legend
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 64px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ch, x + cellW / 2, y + cellH / 2 + 2);
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  markShared(t);
  keypadTexCache = t;
  return t;
}

/* ------------------------------------------------------------------ 21-key NEC IR remote texture */

let irRemoteTexCache: THREE.CanvasTexture | null = null;

/** Crisp 21-key NEC IR remote control keypad texture (7 rows x 3 columns). */
export function irRemote21Texture(): THREE.CanvasTexture {
  if (irRemoteTexCache) return irRemoteTexCache;
  const c = document.createElement('canvas');
  c.width = 400;
  c.height = 860;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1d1e22';
    ctx.fillRect(0, 0, 400, 860);
    ctx.strokeStyle = '#3a3d45';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(14, 18, 372, 824, 24);
    ctx.stroke();

    const rows: ReadonlyArray<ReadonlyArray<readonly [string, string]>> = [
      [['CH-', '#9c2d28'], ['CH', '#9c2d28'], ['CH+', '#9c2d28']],
      [['<<', '#2d5c9e'], ['>>', '#2d5c9e'], ['>||', '#2b7a4b']],
      [['-', '#2d5c9e'], ['+', '#2d5c9e'], ['EQ', '#b56e24']],
      [['0', '#2c2f36'], ['100+', '#2c2f36'], ['200+', '#2c2f36']],
      [['1', '#2c2f36'], ['2', '#2c2f36'], ['3', '#2c2f36']],
      [['4', '#2c2f36'], ['5', '#2c2f36'], ['6', '#2c2f36']],
      [['7', '#2c2f36'], ['8', '#2c2f36'], ['9', '#2c2f36']],
    ];
    const colX = [88, 200, 312];
    const startY = 104;
    const stepY = 106;

    for (let r = 0; r < rows.length; r += 1) {
      for (let col = 0; col < 3; col += 1) {
        const [label, fill] = rows[r]![col]!;
        const cx = colX[col]!;
        const cy = startY + r * stepY;
        ctx.fillStyle = '#e2e5ea';
        ctx.beginPath();
        ctx.arc(cx, cy, 40, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(cx, cy, 35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.font = label.length > 2 ? 'bold 24px Arial' : 'bold 30px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, cx, cy + 1);
      }
    }
    ctx.fillStyle = '#9ca3af';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('NEC 38kHz IR', 200, 818);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  markShared(t);
  irRemoteTexCache = t;
  return t;
}


/* ------------------------------------------------------------------ single-digit 7-segment display face */

let seg7SingleCache: THREE.CanvasTexture | null = null;

/** 0.56" single-digit 7-segment display top face texture (black face, unlit grey segments + decimal point). */
export function sevenSeg1Texture(): THREE.CanvasTexture {
  if (seg7SingleCache) return seg7SingleCache;
  const c = document.createElement('canvas');
  c.width = 252;
  c.height = 380;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, 252, 380);
    ctx.fillStyle = '#c8c4be';

    const drawHexH = (cx: number, cy: number, len: number, thick: number) => {
      const h = thick / 2;
      const w = len / 2;
      ctx.beginPath();
      ctx.moveTo(cx - w + h, cy - h);
      ctx.lineTo(cx + w - h, cy - h);
      ctx.lineTo(cx + w, cy);
      ctx.lineTo(cx + w - h, cy + h);
      ctx.lineTo(cx - w + h, cy + h);
      ctx.lineTo(cx - w, cy);
      ctx.closePath();
      ctx.fill();
    };
    const drawHexV = (cx: number, cy: number, len: number, thick: number) => {
      const h = thick / 2;
      const l = len / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - l);
      ctx.lineTo(cx + h, cy - l + h);
      ctx.lineTo(cx + h, cy + l - h);
      ctx.lineTo(cx, cy + l);
      ctx.lineTo(cx - h, cy + l - h);
      ctx.lineTo(cx - h, cy - l + h);
      ctx.closePath();
      ctx.fill();
    };

    ctx.save();
    ctx.translate(112, 190);
    ctx.transform(1, 0, -0.11, 1, 0, 0);
    const t = 24;
    const hw = 108;
    const vh = 114;
    // a, g, d (horizontal)
    drawHexH(0, -124, hw, t);
    drawHexH(0, 0, hw, t);
    drawHexH(0, 124, hw, t);
    // f, b, e, c (vertical)
    drawHexV(-60, -62, vh, t);
    drawHexV(60, -62, vh, t);
    drawHexV(-60, 62, vh, t);
    drawHexV(60, 62, vh, t);
    ctx.restore();

    // right-hand decimal point (DP)
    ctx.beginPath();
    ctx.arc(204, 314, 15, 0, Math.PI * 2);
    ctx.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  markShared(t);
  seg7SingleCache = t;
  return t;
}


/* ------------------------------------------------------------------ helical spring antenna (433 MHz / GSM) */

/** Helical brass/copper coiled spring antenna (used on Ra-02 LoRa, HC-12, SIM800L). Coils rise along +Y or tilt along axis. */
export function springAntenna(
  g: THREE.Group,
  p: Place & { turns?: number; coilDiaMm?: number; lengthMm?: number; wireDiaMm?: number; tiltX?: number; tiltZ?: number; copper?: boolean },
): void {
  const sub = placed(g, p);
  const turns = p.turns ?? 10;
  const radius = ((p.coilDiaMm ?? 4.2) / 2) * MM;
  const len = (p.lengthMm ?? 18.0) * MM;
  const wireR = ((p.wireDiaMm ?? 0.55) / 2) * MM;
  const stem = 2.6 * MM;
  const pts: THREE.Vector3[] = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, stem, 0)];
  const steps = turns * 14;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    const r = i === 0 ? radius * 0.35 : radius;
    pts.push(new THREE.Vector3(Math.cos(angle) * r, stem + t * len, Math.sin(angle) * r));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, steps, wireR, 8, false);
  const coil = mesh(geo, p.copper ? PBR.copper() : PBR.brass(), 0, 0, 0);
  if (p.tiltX) coil.rotation.x = p.tiltX;
  if (p.tiltZ) coil.rotation.z = p.tiltZ;
  sub.add(coil);
}


/* ------------------------------------------------------------------ Mini-USB B receptacle (FT232RL) */

/** Mini-USB B receptacle (7.7 x 3.9 x 9.0 mm stepped nickel shell, mouth facing `-z` before rotation). */
export function miniUsb(g: THREE.Group, p: Place & { overhangMm?: number }): void {
  const sub = placed(g, p);
  const w = 7.7;
  const h = 3.9;
  const d = 9.0;
  const oh = p.overhangMm ?? 1.5;
  const outer = new THREE.Shape();
  outer.moveTo(-w / 2, h);
  outer.lineTo(w / 2, h);
  outer.lineTo(w / 2, 1.9);
  outer.lineTo(w / 2 - 0.65, 1.5);
  outer.lineTo(w / 2 - 0.65, 0.15);
  outer.lineTo(-w / 2 + 0.65, 0.15);
  outer.lineTo(-w / 2 + 0.65, 1.5);
  outer.lineTo(-w / 2, 1.9);
  outer.closePath();

  const inner = new THREE.Path();
  const iw = 6.9;
  inner.moveTo(-iw / 2, h - 0.35);
  inner.lineTo(-iw / 2, 2.05);
  inner.lineTo(-iw / 2 + 0.6, 1.65);
  inner.lineTo(-iw / 2 + 0.6, 0.5);
  inner.lineTo(iw / 2 - 0.6, 0.5);
  inner.lineTo(iw / 2 - 0.6, 1.65);
  inner.lineTo(iw / 2, 2.05);
  inner.lineTo(iw / 2, h - 0.35);
  inner.closePath();
  outer.holes.push(inner);

  const shell = new THREE.ExtrudeGeometry(outer, { depth: d, bevelEnabled: false });
  shell.scale(MM, MM, MM);
  shell.translate(0, 0, (-d / 2 - oh) * MM);
  sub.add(mesh(shell, PBR.nickel(), 0, 0, 0));
  sub.add(mesh(new THREE.BoxGeometry(w * MM, (h - 0.15) * MM, 0.2 * MM), PBR.nickel(), 0, ((h + 0.15) / 2) * MM, (d / 2 - oh) * MM));
  // black contact tongue + 5 gold contacts
  sub.add(mesh(new THREE.BoxGeometry(4.6 * MM, 1.0 * MM, 5.5 * MM), plastic(0x18181a, 0.6), 0, 1.85 * MM, (-0.8 - oh) * MM, false));
  for (let i = 0; i < 5; i += 1) {
    sub.add(mesh(new THREE.BoxGeometry(0.32 * MM, 0.05 * MM, 3.8 * MM), PBR.gold(), (i - 2) * 0.8 * MM, 2.38 * MM, (-1.2 - oh) * MM, false));
  }
  // side solder tabs flush against the nickel shell
  for (const sx of [-1, 1]) {
    sub.add(mesh(new THREE.BoxGeometry(0.6 * MM, 0.8 * MM, 2.2 * MM), PBR.nickel(), sx * (w / 2 + 0.05) * MM, 0.4 * MM, (1.2 - oh) * MM, false));
  }
}


/* ------------------------------------------------------------------ horizontal air-core copper inductor coil */

/** Horizontal air-core enamelled-copper coil (used on 433 MHz FS1000A TX and XY-MK-5V RX). */
export function airCoreCoil(
  g: THREE.Group,
  p: Place & { turns?: number; diaMm?: number; lenMm?: number; wireMm?: number },
): void {
  const sub = placed(g, p);
  const turns = p.turns ?? 5;
  const r = ((p.diaMm ?? 3.0) / 2) * MM;
  const len = (p.lenMm ?? 4.5) * MM;
  const wr = ((p.wireMm ?? 0.45) / 2) * MM;
  const steps = turns * 12;
  const pts: THREE.Vector3[] = [new THREE.Vector3(-len / 2, 0, 0)];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const a = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(-len / 2 + t * len, r + 0.4 * MM + Math.sin(a) * r, Math.cos(a) * r));
  }
  pts.push(new THREE.Vector3(len / 2, 0, 0));
  const curve = new THREE.CatmullRomCurve3(pts);
  sub.add(mesh(new THREE.TubeGeometry(curve, steps + 8, wr, 7, false), PBR.copper(), 0, 0, 0));
}


/* ------------------------------------------------------------------ open-top white JST XH shrouded header */

/** Open-top white JST XH 2.5 mm shrouded header housing (walls only — pins drawn with addHeaderPins so jumpers mate inside). */
export function jstXhShroud(g: THREE.Group, p: Place & { pins: number; wallHMm?: number }): void {
  const sub = placed(g, p);
  const w = p.pins * 2.5 + 2.4;
  const d = 5.75;
  const h = p.wallHMm ?? 5.6;
  const t = 0.85;
  const mat = plastic(0xf2efe6, 0.55);
  // floor slab
  sub.add(mesh(rbox(w, 1.4, d, 0.15), mat, 0, 0.7 * MM, 0));
  // south back wall (solid)
  sub.add(mesh(rbox(w, h, t, 0.12), mat, 0, (h / 2) * MM, (d / 2 - t / 2) * MM));
  // west and east side walls
  for (const sx of [-1, 1]) {
    sub.add(mesh(rbox(t, h, d, 0.12), mat, sx * (w / 2 - t / 2) * MM, (h / 2) * MM, 0));
  }
  // north keying wall with central latch slot
  const sideW = (w - 4.2) / 2;
  for (const sx of [-1, 1]) {
    sub.add(mesh(rbox(sideW, h, t, 0.12), mat, sx * (w / 2 - sideW / 2) * MM, (h / 2) * MM, (-d / 2 + t / 2) * MM));
  }
  sub.add(mesh(rbox(4.2, 2.2, t, 0.1), mat, 0, 1.1 * MM, (-d / 2 + t / 2) * MM));
}


/* ------------------------------------------------------------------ 4-position DIP switch top face */

let dip4TexCache: THREE.CanvasTexture | null = null;

/** Top silkscreen decal for a red 4-position DIP switch ("ON" on west side, "1 2 3 4" on east side). */
export function dipSwitch4Texture(): THREE.CanvasTexture {
  if (dip4TexCache) return dip4TexCache;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 320);
    ctx.fillStyle = 'rgba(245,245,242,0.95)';
    ctx.font = 'bold 28px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // ON legend + arrow along west side
    ctx.save();
    ctx.translate(34, 160);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('ON', 0, 0);
    ctx.restore();
    // small directional arrow pointing west at north-west corner
    ctx.beginPath();
    ctx.moveTo(22, 30);
    ctx.lineTo(44, 20);
    ctx.lineTo(44, 40);
    ctx.closePath();
    ctx.fill();
    // numbers 1-4 along east side
    ctx.font = 'bold 34px Arial';
    for (let i = 0; i < 4; i += 1) {
      const y = 62 + i * 65;
      ctx.fillText(String(i + 1), 224, y);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  markShared(t);
  dip4TexCache = t;
  return t;
}


/* ------------------------------------------------------------------ shielded RJ45 MagJack (W5500 Ethernet) */

/** Shielded RJ45 8P8C Ethernet MagJack (16.0 wide x 21.2 deep x 13.5 mm tall), opening facing `-z` before rotation. */
export function rj45Jack(g: THREE.Group, p: Place): void {
  const sub = placed(g, p);
  const w = 16.0;
  const d = 21.2;
  const h = 13.5;
  // brushed nickel outer EMI shield housing
  sub.add(mesh(rbox(w, h, d, 0.35), PBR.nickel(), 0, (h / 2) * MM, 0));
  // recessed dark RJ45 plug opening on the front (-z) face
  const zFront = (-d / 2) * MM;
  sub.add(mesh(new THREE.BoxGeometry(11.8 * MM, 6.8 * MM, 1.2 * MM), plastic(0x101114, 0.85), 0, 5.2 * MM, zFront + 0.52 * MM, false));
  // upper latch-tab cutout notch above the plug mouth
  sub.add(mesh(new THREE.BoxGeometry(5.6 * MM, 2.8 * MM, 1.2 * MM), plastic(0x101114, 0.85), 0, 9.4 * MM, zFront + 0.52 * MM, false));
  // 8 angled gold contact fingers visible inside the mouth
  for (let i = 0; i < 8; i += 1) {
    const x = (i - 3.5) * 1.02 * MM;
    const pin = mesh(new THREE.BoxGeometry(0.38 * MM, 3.6 * MM, 0.35 * MM), PBR.gold(), x, 3.8 * MM, zFront + 0.3 * MM, false);
    pin.rotation.x = 0.25;
    sub.add(pin);
  }
  // link (green, left) and activity (amber/yellow, right) LED light-pipe windows at upper front corners
  sub.add(mesh(rbox(2.4, 1.6, 0.6, 0.1), plastic(0x28c958, 0.35), -5.6 * MM, 11.4 * MM, zFront + 0.15 * MM, false));
  sub.add(mesh(rbox(2.4, 1.6, 0.6, 0.1), plastic(0xf2b52c, 0.35), 5.6 * MM, 11.4 * MM, zFront + 0.15 * MM, false));
}
