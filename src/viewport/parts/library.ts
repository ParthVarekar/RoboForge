import * as THREE from 'three';
import { getLibraryGeom, LIBRARY_KINDS, type LibGeom, type LibKind } from '../../catalog/library';
import type { Feature } from '../../catalog/library/core';
import { finnedHeatsink } from '../kit/thruhole';
import { markingTop } from '../kit/packages';
import { MM } from '../kit/pcb';
import { ledEmitter, PBR, plastic } from '../kit/pbr';
import { moduleBoard } from './moduleKit';
import { box, cyl, cylAlong } from './shapes';
import type { PartBuilder } from './types';

/**
 * Generic builders for the generated component library (catalog/library/). Each package type is drawn from its
 * `LibGeom` at the catalog's dimensions, with every lead, tab, wire end or header pin ending on the catalog pin
 * position. Sizes in the geometry are millimetres; the scene is in centimetres.
 */

const hex = (color: string) => Number.parseInt(color.replace('#', '').slice(0, 6), 16) || 0x2a2d33;
const WIRE_COLORS = [0xc62828, 0x1a1a1a, 0xf9a825, 0x1565c0, 0x2e7d32, 0xf5f5f5, 0x6a1b9a, 0xef6c00];

function lead(group: THREE.Group, x: number, z: number, fromY: number, toY: number, rMm = 0.25): void {
  const h = Math.max(0.01, toY - fromY);
  group.add(cyl(rMm * MM, h, PBR.tin(), x, fromY + h / 2, z, 8));
}

function label(group: THREE.Group, text: string | undefined, wMm: number, dMm: number, topCm: number): void {
  if (!text || wMm < 2.5 || dMm < 2.5) return;
  group.add(markingTop([text.slice(0, 14)], wMm, dMm, topCm));
}

/* ------------------------------------------------------------------ two-terminal and radial parts */

function axial(group: THREE.Group, g: Extract<LibGeom, { t: 'axial' }>): void {
  const r = g.dia / 2 * MM;
  group.add(cylAlong('x', r, g.body * MM, plastic(hex(g.color), 0.55), 0, r, 0, 24));
  const bands = g.bands ?? [];
  bands.forEach((band, i) => {
    const x = (-g.body / 2 + g.body * (0.18 + i * (0.64 / Math.max(1, bands.length - 1 || 1)))) * MM;
    group.add(cylAlong('x', r * 1.04, Math.min(0.9, g.body * 0.09) * MM, plastic(hex(band), 0.5), bands.length === 1 ? (g.body / 2 - g.body * 0.12) * MM : x, r, 0, 24));
  });
  const half = g.span / 2 * MM;
  for (const side of [-1, 1]) group.add(cylAlong('x', 0.3 * MM, half - g.body / 2 * MM, PBR.tin(), side * (half + g.body / 2 * MM) / 2, r, 0, 8));
}

function radial(group: THREE.Group, g: Extract<LibGeom, { t: 'radial' }>, text: string): void {
  const lift = g.lift * MM;
  const w = g.w * MM;
  const h = g.h * MM;
  const d = g.d * MM;
  const mat = plastic(hex(g.color), 0.45);
  const top = lift + h;
  switch (g.shape) {
    case 'can':
      group.add(cyl(w / 2, h, mat, 0, lift + h / 2, 0, 32));
      group.add(cyl(w / 2 * 0.92, 0.004, PBR.aluminium(), 0, top + 0.002, 0, 32));
      if (g.top) group.add(box(w * 0.2, h * 0.98, 0.002, plastic(hex(g.top), 0.5), 0, lift + h / 2, -w / 2 - 0.001));
      break;
    case 'cyl':
    case 'drum':
      group.add(cyl(w / 2, h, mat, 0, lift + h / 2, 0, 32));
      if (g.top) group.add(cyl(w / 2 * 0.6, 0.004, plastic(hex(g.top), 0.4), 0, top + 0.002, 0, 24));
      break;
    case 'disc':
      group.add(cylAlong('z', w / 2, Math.max(d, 0.05), mat, 0, lift + w / 2, 0, 32));
      break;
    case 'dome': {
      group.add(cyl(w / 2, h * 0.4, mat, 0, lift + h * 0.2, 0, 32));
      const dome = new THREE.Mesh(new THREE.SphereGeometry(w / 2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat);
      dome.scale.set(1, (h * 0.6) / (w / 2), 1);
      dome.position.set(0, lift + h * 0.4, 0);
      group.add(dome);
      break;
    }
    case 'drop': {
      const drop = new THREE.Mesh(new THREE.SphereGeometry(w / 2, 20, 14), mat);
      drop.scale.set(1, h / w, d / w);
      drop.position.set(0, lift + h / 2, 0);
      group.add(drop);
      break;
    }
    case 'led': {
      const glow = ledEmitter(hex(g.color), 0.12);
      glow.transparent = true;
      glow.opacity = 0.85;
      group.add(cyl(w / 2 * 1.1, 1 * MM, glow, 0, lift + 0.5 * MM, 0, 24));
      group.add(cyl(w / 2, h - w / 2, glow, 0, lift + (h - w / 2) / 2, 0, 24));
      const cap = new THREE.Mesh(new THREE.SphereGeometry(w / 2, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), glow);
      cap.position.set(0, lift + h - w / 2, 0);
      group.add(cap);
      break;
    }
    case 'ledsq':
      group.add(box(w, h, d, ledEmitter(hex(g.color), 0.12), 0, lift + h / 2, 0, 0.01));
      break;
    case 'toroid': {
      const torus = new THREE.Mesh(new THREE.TorusGeometry(w / 2 * 0.72, w / 2 * 0.28, 12, 32), PBR.enamelledCopper());
      torus.position.set(0, lift + w / 2, 0);
      group.add(torus);
      break;
    }
    case 'crystal':
      group.add(box(w, h, d, PBR.steel(), 0, lift + h / 2, 0, Math.min(d / 2, 0.08)));
      label(group, g.label, g.w, g.d, top);
      break;
    case 'box':
    default:
      group.add(box(w, h, d, mat, 0, lift + h / 2, 0, Math.min(w, d) * 0.08));
      if (g.top) group.add(cyl(Math.min(w, d) * 0.32, 1.2 * MM, plastic(hex(g.top), 0.4), 0, top + 0.6 * MM, 0, 24));
      else label(group, g.label ?? text, g.w, g.d, top);
  }
  for (let i = 0; i < g.pins; i += 1) lead(group, (i - (g.pins - 1) / 2) * g.pitch * MM, 0, 0, lift + 0.05, 0.25);
}

function chip(group: THREE.Group, g: Extract<LibGeom, { t: 'chip' }>): void {
  const h = g.h * MM;
  group.add(box((g.l - 2 * g.term) * MM, h, g.w * MM, plastic(hex(g.color), 0.6), 0, h / 2, 0));
  const x = (g.l - g.term) * MM / 2;
  for (const side of [-1, 1]) group.add(box(g.term * MM, h, g.w * MM, PBR.tin(), side * x, h / 2, 0));
}

/* ------------------------------------------------------------------ IC and transistor packages */

function dipPackage(group: THREE.Group, g: Extract<LibGeom, { t: 'dip' }>, color: string): void {
  const per = g.pins / 2;
  const len = per * 2.54 + 0.9;
  const bodyW = g.row - 1.3;
  const base = 1.0 * MM;
  const h = 3.3 * MM;
  const socket = g.label === '' || g.label === 'ZIF';
  group.add(box(bodyW * MM, h, len * MM, socket ? plastic(hex(color), 0.6) : PBR.icEpoxy(), 0, base + h / 2, 0, 0.02));
  const used = g.pinsAt ? new Set(g.pinsAt.map((p) => p - 1)) : null;
  for (let i = 0; i < g.pins; i += 1) {
    if (used && !used.has(i)) continue;
    const west = i < per;
    const k = west ? i : g.pins - 1 - i;
    const x = (west ? -1 : 1) * g.row / 2 * MM;
    const z = (k - (per - 1) / 2) * 2.54 * MM;
    group.add(box(0.5 * MM, base + 1.0 * MM, 0.5 * MM, PBR.tin(), x, (base + 1.0 * MM) / 2, z));
    group.add(box(Math.abs(x) - bodyW / 2 * MM + 0.25 * MM, 0.25 * MM, 1.2 * MM, PBR.tin(), x - Math.sign(x) * (Math.abs(x) - bodyW / 2 * MM) / 2, base + 1.0 * MM, z));
  }
  if (!socket) {
    group.add(cyl(0.4 * MM, 0.002, plastic(0x0c0c0d, 0.3), -bodyW * 0.3 * MM, base + h + 0.001, -len * 0.4 * MM, 16));
    label(group, g.label, bodyW, len, base + h);
  } else {
    for (let i = 0; i < per; i += 1) for (const sx of [-1, 1]) group.add(box(0.8 * MM, 0.002, 0.8 * MM, plastic(0x050506, 0.4), sx * g.row / 2 * MM, base + h + 0.001, (i - (per - 1) / 2) * 2.54 * MM));
  }
}

function to92(group: THREE.Group, g: Extract<LibGeom, { t: 'to92' }>): void {
  const leg = 3 * MM;
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 2.4, -0.25 * Math.PI, 1.25 * Math.PI, false);
  shape.closePath();
  const body = new THREE.ExtrudeGeometry(shape, { depth: 4.6, bevelEnabled: false, curveSegments: 20 });
  body.scale(MM, MM, MM);
  body.rotateX(-Math.PI / 2);
  body.rotateY(Math.PI);
  const m = new THREE.Mesh(body, PBR.icEpoxy());
  m.position.set(0, leg, -0.2 * MM);
  m.castShadow = true;
  group.add(m);
  for (let i = -1; i <= 1; i += 1) group.add(box(0.45 * MM, leg + 0.2 * MM, 0.45 * MM, PBR.tin(), i * 1.27 * MM, (leg + 0.2 * MM) / 2, 0.1 * MM));
  const face = markingTop([g.label.slice(0, 10)], 3.6, 2.4, 0);
  face.rotation.set(0, Math.PI, 0);
  face.position.set(0, leg + 2.6 * MM, -2.0 * MM);
  group.add(face);
}

function to220(group: THREE.Group, g: Extract<LibGeom, { t: 'to220' }>): void {
  const dims = g.style === 'to247' ? { w: 15.6, h: 20, t: 5, tab: 0 } : g.style === 'to126' ? { w: 7.8, h: 11, t: 2.8, tab: 0 } : { w: 10.16, h: 9, t: 4.5, tab: 6.3 };
  const leg = 3.5 * MM;
  group.add(box(dims.w * MM, dims.h * MM, dims.t * MM, PBR.icEpoxy(), 0, leg + dims.h / 2 * MM, 0, 0.02));
  if (dims.tab) {
    group.add(box(dims.w * MM, dims.tab * MM, 1.27 * MM, PBR.tin(), 0, leg + (dims.h + dims.tab / 2) * MM, (dims.t / 2 - 0.64) * MM));
    group.add(cylAlong('z', 1.8 * MM, 1.4 * MM, plastic(0x0b0b0c, 0.6), 0, leg + (dims.h + 3.5) * MM, (dims.t / 2 - 0.64) * MM, 16));
  }
  const n = g.leads;
  const pitch = n === 5 ? 1.7 : g.style === 'to247' ? 5.45 : g.style === 'to126' ? 2.28 : 2.54;
  for (let i = 0; i < n; i += 1) group.add(box(0.8 * MM, leg + 0.3 * MM, 0.5 * MM, PBR.tin(), ((n - 1) / 2 - i) * pitch * MM, (leg + 0.3 * MM) / 2, 0));
  const face = markingTop([g.label.slice(0, 12)], dims.w * 0.85, dims.h * 0.6, 0);
  face.rotation.set(0, Math.PI, 0);
  face.position.set(0, leg + dims.h / 2 * MM, -dims.t / 2 * MM - 0.002);
  group.add(face);
}

function to3(group: THREE.Group, g: Extract<LibGeom, { t: 'to3' }>): void {
  const lift = 1.5 * MM;
  group.add(box(39 * MM, 1.2 * MM, 26 * MM, PBR.steel(), 0, lift + 0.6 * MM, 0, 0.15));
  group.add(cyl(11 * MM, 7 * MM, PBR.steel(), 0, lift + 4.7 * MM, 0, 32));
  label(group, g.label, 16, 10, lift + 8.2 * MM);
  for (const z of [0.27, -0.27]) lead(group, -0.55, z, 0, lift + 0.1, 0.5);
  group.add(box(4 * MM, 0.5 * MM, 6 * MM, PBR.tin(), 1.6, 0.15, 0));
}

/* ------------------------------------------------------------------ boards and modules */

function feature(group: THREE.Group, f: Feature, top: number, label0: string, w: number, d: number): void {
  const at = (x = 0, y = 0) => new THREE.Vector3(x * MM, top, y * MM);
  switch (f.f) {
    case 'chip': {
      const h = 1.2 * MM;
      group.add(box(f.w * MM, h, f.d * MM, f.color ? plastic(hex(f.color), 0.6) : PBR.icEpoxy(), (f.x ?? 0) * MM, top + h / 2, (f.y ?? 0) * MM, 0.01));
      label(group, f.label, f.w, f.d, top + h);
      break;
    }
    case 'screen': {
      const h = 1.6 * MM;
      group.add(box((f.w + 2) * MM, h, (f.d + 2) * MM, plastic(0x111214, 0.5), (f.x ?? 0) * MM, top + h / 2, (f.y ?? 0) * MM));
      group.add(box(f.w * MM, 0.004, f.d * MM, PBR.glassBlack(), (f.x ?? 0) * MM, top + h + 0.002, (f.y ?? 0) * MM));
      break;
    }
    case 'can':
      group.add(cyl(f.dia / 2 * MM, f.h * MM, PBR.steel(), 0, top + f.h / 2 * MM, 0, 32));
      break;
    case 'dome': {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(f.dia / 2 * MM, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), plastic(0xf2f2f0, 0.35));
      dome.position.copy(at());
      group.add(dome);
      break;
    }
    case 'eyes':
      for (const s of [-1, 1]) {
        group.add(cyl(f.dia / 2 * MM, 12 * MM, PBR.steel(), s * f.gap / 2 * MM, top + 6 * MM, 0, 28));
        group.add(cyl(f.dia / 2 * 0.8 * MM, 0.003, plastic(0x202124, 0.9), s * f.gap / 2 * MM, top + 12 * MM + 0.002, 0, 24));
      }
      break;
    case 'relay':
      for (let i = 0; i < f.n; i += 1) {
        const x = (i - (f.n - 1) / 2) * Math.min(17, (w - 4) / f.n);
        group.add(box(Math.min(15.5, (w - 4) / f.n - 1) * MM, 15 * MM, Math.min(19, d * 0.6) * MM, plastic(0x1e5fbf, 0.4), x * MM, top + 7.5 * MM, 0, 0.02));
      }
      break;
    case 'heatsink':
      finnedHeatsink(group, { at: at(), wMm: f.w, hMm: f.h, dMm: f.d, fins: Math.max(3, Math.round(f.w / 3)) });
      break;
    case 'lens':
      group.add(box((f.dia + 2) * MM, 2 * MM, (f.dia + 2) * MM, plastic(0x18191b, 0.6), 0, top + 1 * MM, 0));
      group.add(cyl(f.dia / 2 * MM, 3 * MM, plastic(0x111214, 0.4), 0, top + 3.5 * MM, 0, 24));
      group.add(cyl(f.dia / 2 * 0.7 * MM, 0.004, PBR.lensGlass(), 0, top + 5 * MM + 0.002, 0, 24));
      break;
    case 'coil': {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(f.dia / 2 * MM, f.dia / 8 * MM, 10, 28), PBR.enamelledCopper());
      coil.rotation.x = Math.PI / 2;
      coil.position.set(0, top + f.dia / 8 * MM, 0);
      group.add(coil);
      break;
    }
    case 'blocks':
      for (let i = 0; i < f.n; i += 1) {
        const step = Math.min(8, (w - 6) / f.n);
        group.add(box(step * 0.7 * MM, f.h * MM, Math.min(6, d * 0.3) * MM, plastic(hex(f.color), 0.4), (i - (f.n - 1) / 2) * step * MM, top + f.h / 2 * MM, 0, 0.005));
      }
      break;
    case 'knob':
      group.add(cyl(f.dia / 2 * 0.6 * MM, 6 * MM, PBR.steel(), 0, top + 3 * MM, 0, 20));
      group.add(cyl(f.dia / 2 * MM, 12 * MM, plastic(0x1a1a1b, 0.5), 0, top + 12 * MM, 0, 28));
      break;
    case 'shield':
      group.add(box(f.w * MM, 3 * MM, f.d * MM, PBR.nickel(), 0, top + 1.5 * MM, 0, 0.01));
      label(group, label0, f.w, f.d, top + 3 * MM);
      break;
    case 'none':
    default:
      break;
  }
}

function moduleBuild(group: THREE.Group, g: Extract<LibGeom, { t: 'module' }>): void {
  const board = moduleBoard(group, g.g);
  feature(group, g.feature, board.top, g.label, g.g.wMm, g.g.dMm);
}

/* ------------------------------------------------------------------ devices, mechanical parts, connectors */

function deviceBuild(group: THREE.Group, g: Extract<LibGeom, { t: 'device' }>, spec: { pins: ReadonlyArray<{ localPos: readonly [number, number, number] }> }): void {
  const w = g.w * MM;
  const h = g.h * MM;
  const d = g.d * MM;
  const mat = plastic(hex(g.color), 0.45);
  const accent = g.accent ? plastic(hex(g.accent), 0.4) : null;
  switch (g.shape) {
    case 'cyl':
      group.add(cyl(w / 2, h, mat, 0, h / 2, 0, 32));
      if (accent) group.add(cyl(w / 2 * 0.5, h * 0.12, accent, 0, h * 1.06, 0, 24));
      break;
    case 'cylx':
      group.add(cylAlong('x', h / 2, w, mat, 0, h / 2, 0, 32));
      if (accent) group.add(cylAlong('x', h / 2 * 0.92, w * 0.12, accent, -w * 0.44, h / 2, 0, 28));
      group.add(cylAlong('x', Math.max(0.1, h * 0.06), Math.min(1.2, w * 0.2), PBR.steel(), w / 2 + Math.min(0.6, w * 0.1), h / 2, 0, 12));
      break;
    case 'disc':
      group.add(cyl(w / 2, h, mat, 0, h / 2, 0, 36));
      if (accent) group.add(cyl(w / 2 * 0.45, 0.004, accent, 0, h + 0.002, 0, 24));
      break;
    case 'panel': {
      group.add(box(w, h, d, plastic(0xb9bec4, 0.4), 0, h / 2, 0));
      group.add(box(w * 0.94, 0.004, d * 0.92, plastic(hex(g.color), 0.2, 0.6), 0, h + 0.002, 0));
      const lines = accent ?? plastic(0x90caf9, 0.3);
      for (let i = 1; i < 6; i += 1) group.add(box(0.01, 0.005, d * 0.9, lines, (i / 6 - 0.5) * w * 0.94, h + 0.004, 0));
      break;
    }
    case 'flat':
    case 'box':
    default:
      group.add(box(w, h, d, mat, 0, h / 2, 0, Math.min(w, h, d) * 0.06));
      if (accent) group.add(box(w * 0.08, h * 0.9, d * 0.9, accent, w * 0.42, h / 2, 0));
  }
  label(group, g.label, g.w, g.d, h);
  spec.pins.forEach((pin, i) => {
    const [px, py, pz] = pin.localPos;
    if (g.leads === 'wires') {
      const len = Math.abs(px) - w / 2;
      group.add(cylAlong('x', 0.45 * MM, len, plastic(WIRE_COLORS[i % WIRE_COLORS.length]!, 0.6), px + len / 2, py, pz, 10));
      group.add(cylAlong('x', 0.3 * MM, 1.5 * MM, PBR.tin(), px + 0.75 * MM, py, pz, 8));
    } else if (g.leads === 'tabs') {
      group.add(box(1.5 * MM, Math.max(0.15, Math.min(h, 4 * MM)), Math.min(2.5, g.d / Math.max(1, spec.pins.length)) * MM, PBR.tin(), px + 0.75 * MM, py, pz));
    } else {
      group.add(box(2 * MM, 0.004, 2 * MM, PBR.tin(), px, py + 0.002, pz));
    }
  });
}

function mechBuild(group: THREE.Group, g: Extract<LibGeom, { t: 'mech' }>): void {
  const w = g.w * MM;
  const h = g.h * MM;
  const d = g.d * MM;
  const mat = plastic(hex(g.color), 0.5);
  switch (g.shape) {
    case 'cyl':
    case 'disc':
      group.add(cyl(w / 2, h, mat, 0, h / 2, 0, 36));
      break;
    case 'ring': {
      group.add(cyl(w / 2, h, mat, 0, h / 2, 0, 36));
      group.add(cyl(w / 2 * 0.45, h + 0.004, plastic(0x0b0b0c, 0.8), 0, h / 2, 0, 24));
      break;
    }
    case 'wheel':
      group.add(cylAlong('z', w / 2, d, plastic(hex(g.color), 0.9), 0, h / 2, 0, 40));
      group.add(cylAlong('z', w / 2 * 0.6, d * 1.04, plastic(0xd0d3d8, 0.4), 0, h / 2, 0, 28));
      break;
    case 'rod':
      group.add(cylAlong('x', Math.min(h, d) / 2, w, mat, 0, h / 2, 0, 20));
      break;
    case 'frame': {
      const t = Math.min(3 * MM, h * 0.5);
      group.add(box(w, t, d, mat, 0, t / 2, 0, 0.02));
      if (h > 12 * MM) {
        group.add(box(w * 0.9, t, d * 0.9, mat, 0, h - t / 2, 0, 0.02));
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) group.add(cyl(2.5 * MM, h - 2 * t, PBR.aluminium(), sx * w * 0.4, h / 2, sz * d * 0.4, 12));
      }
      break;
    }
    case 'plate':
    case 'box':
    default:
      group.add(box(w, h, d, mat, 0, h / 2, 0, Math.min(w, h, d) * 0.05));
  }
}

function stripBuild(group: THREE.Group, g: Extract<LibGeom, { t: 'strip' }>, spec: { pins: ReadonlyArray<{ localPos: readonly [number, number, number] }> }): void {
  const h = g.h * MM;
  group.add(box(g.cols * g.pitch * MM, h, g.rows * g.pitch * MM, plastic(hex(g.color), 0.55), 0, h / 2, 0, 0.01));
  for (const pin of spec.pins) {
    const [x, y, z] = pin.localPos;
    if (g.female) group.add(box(Math.min(1, g.pitch * 0.45) * MM, 0.004, Math.min(1, g.pitch * 0.45) * MM, plastic(0x050506, 0.5), x, h + 0.002, z));
    else {
      const s = Math.min(0.64, g.pitch * 0.26) * MM;
      group.add(box(s, y + 3 * MM, s, PBR.gold(), x, (y - 3 * MM) / 2, z));
    }
  }
}

function potBuild(group: THREE.Group, g: Extract<LibGeom, { t: 'pot' }>, spec: { pins: ReadonlyArray<{ localPos: readonly [number, number, number] }> }): void {
  const w = g.w * MM;
  const h = g.h * MM;
  const d = g.d * MM;
  const mat = plastic(hex(g.color), 0.5);
  if (g.style === 'rotary') {
    const depth = d + (g.gangs - 1) * 2.5 * MM;
    group.add(cylAlong('z', w / 2, depth, PBR.steel(), 0, w / 2 + 1 * MM, (g.gangs - 1) * 1.25 * MM, 32));
    group.add(cylAlong('z', 3 * MM, 15 * MM, PBR.aluminium(), 0, w / 2 + 1 * MM, -d / 2 - 7.5 * MM, 18));
    group.add(cylAlong('z', 4.5 * MM, 6 * MM, PBR.brass(), 0, w / 2 + 1 * MM, -d / 2 - 2 * MM, 18));
  } else if (g.style === 'slide') {
    group.add(box(w, h * 0.6, d, mat, 0, h * 0.3, 0, 0.02));
    group.add(box(w * 0.85, 0.004, 1.2 * MM, plastic(0x050506, 0.6), 0, h * 0.6 + 0.002, 0));
    group.add(box(4 * MM, h * 0.4, 8 * MM, plastic(0x1a1a1b, 0.5), 0, h * 0.8, 0, 0.02));
  } else {
    group.add(box(w, h * 0.85, d, mat, 0, h * 0.425, 0, 0.02));
    if (g.style === 'trimtop') group.add(cyl(Math.min(w, d) * 0.35, h * 0.15, PBR.brass(), 0, h * 0.925, 0, 20));
    else group.add(cyl(Math.min(w, h) * 0.35, h * 0.15, PBR.brass(), 0, h * 0.925, 0, 20));
  }
  for (const pin of spec.pins) {
    const [x, , z] = pin.localPos;
    lead(group, x, z, 0, g.style === 'rotary' ? 2 * MM : h * 0.3, 0.35);
  }
}

/* ------------------------------------------------------------------ dispatch */

const buildLibraryPart: PartBuilder = ({ group, instance, spec }) => {
  const g = getLibraryGeom(instance.kind);
  if (!g) throw new Error(`Unknown library part ${instance.kind}`);
  switch (g.t) {
    case 'axial': return axial(group, g);
    case 'radial': return radial(group, g, spec.shortName);
    case 'chip': return chip(group, g);
    case 'dip': return dipPackage(group, g, spec.defaultColor);
    case 'to92': return to92(group, g);
    case 'to220': return to220(group, g);
    case 'to3': return to3(group, g);
    case 'module': return moduleBuild(group, g);
    case 'device': return deviceBuild(group, g, spec);
    case 'mech': return mechBuild(group, g);
    case 'strip': return stripBuild(group, g, spec);
    case 'pot': return potBuild(group, g, spec);
  }
};

export const LIBRARY_BUILDERS = Object.fromEntries(LIBRARY_KINDS.map((kind) => [kind, buildLibraryPart])) as Record<LibKind, PartBuilder>;
