import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  BREADBOARD_ROWS,
  TERMINAL_ROWS,
  breadboardColumnX,
  breadboardHoles,
  breadboardRailX,
  type BreadboardGeom,
} from '../../../catalog/expansion/platformsGeometry';
import { mesh, placed, rbox, type Place } from '../packages';
import { PBR, markShared, plastic } from '../pbr';
import { MM } from '../pcb';

/**
 * Lane A of the parts expansion (platforms and new infrastructure); see docs/PARTS_BUILD_PLAN.md. Only lane A edits this file.
 * Packages this lane adds, in the style of `viewport/kit/packages.ts`: real datasheet sizes, `at` on the board top under
 * the part's centre, `rot` about the vertical axis, millimetres converted with MM.
 */

/* ------------------------------------------------------------------ breadboard top face */

const topCache = new Map<string, THREE.MeshStandardMaterial>();
const INK = '#1f1f21';
const RED = '#d0302a';

/**
 * The printed top face of a breadboard as one texture (with a matching bump map): the square wire holes with their
 * lead-in, the red and black rail lines with + and - at both ends, the column numbers every five columns and the row
 * letters at both ends. One material per board size, shared by every instance.
 */
export function breadboardTopMaterial(g: BreadboardGeom): THREE.MeshStandardMaterial {
  const hit = topCache.get(g.key);
  if (hit) return hit;
  const pxPerMm = Math.min(2048 / g.wMm, 2048 / g.dMm);
  const W = Math.round(g.wMm * pxPerMm);
  const H = Math.round(g.dMm * pxPerMm);
  const mk = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    return c;
  };
  const colour = mk();
  const bump = mk();
  const ctx = colour.getContext('2d');
  const bx = bump.getContext('2d');
  const px = (mm: number) => mm * pxPerMm;
  const yRow = (k: keyof typeof BREADBOARD_ROWS) => g.dMm / 2 + BREADBOARD_ROWS[k];
  if (ctx && bx) {
    ctx.fillStyle = '#efede7';
    ctx.fillRect(0, 0, W, H);
    bx.fillStyle = '#ffffff';
    bx.fillRect(0, 0, W, H);
    const square = (c: CanvasRenderingContext2D, x: number, y: number, s: number, fill: string) => {
      c.fillStyle = fill;
      c.fillRect(px(x - s / 2), px(y - s / 2), px(s), px(s));
    };
    for (const h of breadboardHoles(g)) {
      square(ctx, h.x, h.y, 1.45, '#d6d2c9');
      square(ctx, h.x, h.y, 1.1, '#8f8a83');
      square(ctx, h.x, h.y, 0.72, '#232221');
      square(bx, h.x, h.y, 1.45, '#9a9a9a');
      square(bx, h.x, h.y, 1.1, '#3a3a3a');
      square(bx, h.x, h.y, 0.72, '#000000');
    }
    // rail lines: red beside the + row, black beside the - row, outside the hole pair on the north and south edges
    const x0 = breadboardRailX(g, 1) - 2.2;
    const x1 = breadboardRailX(g, g.railHoles) + 2.2;
    const line = (y: number, colourHex: string, sign: string) => {
      ctx.fillStyle = colourHex;
      ctx.fillRect(px(x0), px(y - 0.28), px(x1 - x0), px(0.56));
      ctx.font = `700 ${px(1.9)}px Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sign, px(x0 - 1.6), px(y));
      ctx.fillText(sign, px(x1 + 1.6), px(y));
    };
    line(yRow('TP') - 2.0, RED, '+');
    line(yRow('TN') + 2.0, INK, '−');
    line(yRow('BP') - 2.0, RED, '+');
    line(yRow('BN') + 2.0, INK, '−');
    // column numbers every five columns, beside rows J and A
    ctx.fillStyle = INK;
    ctx.font = `600 ${px(1.35)}px Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let c = 1; c <= g.columns; c += 1) {
      if (c !== 1 && c % 5 !== 0) continue;
      const x = breadboardColumnX(g, c);
      ctx.fillText(String(c), px(x), px(yRow('J') - 2.5));
      ctx.fillText(String(c), px(x), px(yRow('A') + 2.5));
    }
    // row letters at both ends
    for (const r of TERMINAL_ROWS) {
      ctx.fillText(r, px(breadboardColumnX(g, 1) - 2.25), px(yRow(r)));
      ctx.fillText(r, px(breadboardColumnX(g, g.columns) + 2.25), px(yRow(r)));
    }
  }
  const map = markShared(new THREE.CanvasTexture(colour));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const bumpMap = markShared(new THREE.CanvasTexture(bump));
  const mat = markShared(new THREE.MeshStandardMaterial({ map, bumpMap, bumpScale: 1.6, roughness: 0.62, metalness: 0 }));
  topCache.set(g.key, mat);
  return mat;
}

/** White ABS of the breadboard body. */
export const breadboardAbs = () => plastic(0xefede7, 0.6);

/**
 * A flat plane laid on a top face, mapped onto the board-wide top texture: `x0..x1` and `y0..y1` are board mm (x from
 * the west end, y from the north edge), `top` the face height in cm.
 */
export function boardTopPlane(g: { wMm: number; dMm: number }, x0: number, x1: number, y0: number, y1: number, top: number, mat: THREE.Material): THREE.Mesh {
  const geo = new THREE.PlaneGeometry((x1 - x0) * MM, (y1 - y0) * MM);
  geo.rotateX(-Math.PI / 2);
  geo.translate(((x0 + x1) / 2 - g.wMm / 2) * MM, 0, ((y0 + y1) / 2 - g.dMm / 2) * MM);
  const pos = geo.getAttribute('position');
  const uv = geo.getAttribute('uv');
  for (let i = 0; i < pos.count; i += 1) {
    const xMm = pos.getX(i) / MM + g.wMm / 2;
    const yMm = pos.getZ(i) / MM + g.dMm / 2;
    uv.setXY(i, xMm / g.wMm, 1 - yMm / g.dMm);
  }
  uv.needsUpdate = true;
  const m = new THREE.Mesh(geo, mat);
  m.position.y = top + 0.002;
  m.receiveShadow = true;
  return m;
}

/* ------------------------------------------------------------------ connectors and switches */

/**
 * USB type-A receptacle (through-hole): a 13.2 x 5.8 x 14 mm nickel shell, the 12.5 x 5.1 mm mouth open to a 9.5 mm
 * deep cavity, the plastic tongue in the upper half with the four contacts on its underside. Faces -z before rotation;
 * `at` is under the middle of the shell.
 */
export function usbA(g: THREE.Group, p: Place): void {
  const sub = placed(g, p);
  const w = 13.2;
  const h = 5.8;
  const len = 14.0;
  const front = 9.5;
  const mw = 12.5;
  const mh = 5.1;
  const outer = new THREE.Shape();
  outer.moveTo(-w / 2, 0);
  outer.lineTo(w / 2, 0);
  outer.lineTo(w / 2, h);
  outer.lineTo(-w / 2, h);
  outer.closePath();
  const mouth = new THREE.Path();
  const my = (h - mh) / 2;
  mouth.moveTo(-mw / 2, my);
  mouth.lineTo(mw / 2, my);
  mouth.lineTo(mw / 2, my + mh);
  mouth.lineTo(-mw / 2, my + mh);
  mouth.closePath();
  outer.holes.push(mouth);
  const shell = new THREE.ExtrudeGeometry(outer, { depth: front, bevelEnabled: false });
  shell.scale(MM, MM, MM);
  shell.translate(0, 0, (-len / 2) * MM);
  sub.add(mesh(shell, PBR.nickel(), 0, 0, 0));
  sub.add(mesh(new THREE.BoxGeometry(w * MM, h * MM, (len - front) * MM), PBR.nickel(), 0, (h / 2) * MM, (front + (len - front) / 2 - len / 2) * MM));
  // the dark back of the cavity
  sub.add(mesh(new THREE.BoxGeometry(mw * MM, mh * MM, 0.2 * MM), plastic(0x242527, 0.7), 0, (my + mh / 2) * MM, (front - len / 2 - 0.1) * MM, false));
  // tongue, upper half of the mouth, contacts underneath
  const tongueL = front - 1.2;
  const tz = (front - len / 2 - tongueL / 2) * MM;
  const ty = my + mh - 0.6 - 0.92;
  sub.add(mesh(rbox(11.0, 1.84, tongueL, 0.2), plastic(0x1a1b1d, 0.55), 0, ty * MM, tz));
  for (let i = 0; i < 4; i += 1) {
    const x = (i - 1.5) * 2.5;
    sub.add(mesh(new THREE.BoxGeometry(1.0 * MM, 0.08 * MM, (tongueL - 1.4) * MM), PBR.gold(), x * MM, (ty - 0.96) * MM, tz + 0.04 * MM, false));
  }
  // stamped spring tabs on top of the shell
  for (const sx of [-1, 1]) sub.add(mesh(new THREE.BoxGeometry(1.6 * MM, 0.06 * MM, 3.0 * MM), PBR.steelDark(), sx * 3.0 * MM, (h + 0.03) * MM, (-len / 2 + 3.0) * MM, false));
}

/**
 * Self-locking 8 x 8 mm push switch (power on/off): black body with its square button, drawn latched (pressed in).
 */
export function latchSwitch8(g: THREE.Group, p: Place): void {
  const sub = placed(g, p);
  sub.add(mesh(rbox(8.5, 6.8, 8.5, 0.4), plastic(0x1b1b1d, 0.55), 0, 3.4 * MM, 0));
  sub.add(mesh(rbox(4.6, 2.4, 4.6, 0.35), plastic(0x2c2d30, 0.5), 0, (6.8 + 1.2) * MM, 0));
  // the metal frame clips on two sides
  for (const sx of [-1, 1]) sub.add(mesh(new THREE.BoxGeometry(0.3 * MM, 4.0 * MM, 5.0 * MM), PBR.nickel(), sx * 4.33 * MM, 3.6 * MM, 0, false));
}

/** Yellow 2.54 mm jumper cap on two pins, sitting on the header's spacer (centre between the pins, along z). */
export function jumperCap(g: THREE.Group, p: Place): void {
  const sub = placed(g, p);
  sub.add(mesh(rbox(2.5, 6.0, 5.0, 0.3), plastic(0xe1bd1d, 0.48), 0, (2.5 + 3.0) * MM, 0));
  sub.add(mesh(new THREE.BoxGeometry(1.9 * MM, 0.4 * MM, 0.8 * MM), plastic(0xc9a713, 0.5), 0, (2.5 + 6.0 + 0.1) * MM, 1.6 * MM, false));
}

/* ------------------------------------------------------------------ pins pointing down */

const PIN = 0.64 * MM;
let downSpacer: THREE.BufferGeometry | null = null;
let downShaft: THREE.BufferGeometry | null = null;
let downTip: THREE.BufferGeometry | null = null;

/**
 * Header pins that point down out of the underside (the MB102's breadboard pins): the black spacer under the board,
 * the square pin down to `tipY` with its pointed end, and the solder fillet on the top side. `xz` are part-frame cm.
 */
export function pinsDown(group: THREE.Group, xz: ReadonlyArray<readonly [number, number]>, boardTop: number, boardBottom: number, tipY = 0): void {
  if (!downSpacer) {
    downSpacer = markShared(new RoundedBoxGeometry(2.48 * MM, 2.5 * MM, 2.48 * MM, 2, 0.22 * MM));
    downShaft = markShared(new THREE.BoxGeometry(PIN, 1, PIN));
    const t = new THREE.ConeGeometry(PIN * 0.72, 0.6 * MM, 4, 1);
    t.rotateY(Math.PI / 4);
    t.rotateX(Math.PI);
    downTip = markShared(t);
  }
  const n = xz.length;
  const m = new THREE.Matrix4();
  const spacers = new THREE.InstancedMesh(downSpacer, PBR.headerPlastic(), n);
  const shafts = new THREE.InstancedMesh(downShaft!, PBR.gold(), n);
  const tips = new THREE.InstancedMesh(downTip!, PBR.gold(), n);
  const fillets = new THREE.InstancedMesh(new THREE.CylinderGeometry(PIN * 0.75, 1.15 * MM, 0.7 * MM, 14, 1, true), PBR.solder(), n);
  const yHigh = boardTop + 0.6 * MM;
  const yLow = tipY + 0.6 * MM;
  xz.forEach(([x, z], i) => {
    m.makeTranslation(x, boardBottom - 1.25 * MM, z);
    spacers.setMatrixAt(i, m);
    m.compose(new THREE.Vector3(x, (yHigh + yLow) / 2, z), new THREE.Quaternion(), new THREE.Vector3(1, yHigh - yLow, 1));
    shafts.setMatrixAt(i, m);
    m.makeTranslation(x, tipY + 0.3 * MM, z);
    tips.setMatrixAt(i, m);
    m.makeTranslation(x, boardTop + 0.35 * MM, z);
    fillets.setMatrixAt(i, m);
  });
  for (const o of [spacers, shafts, tips, fillets]) {
    o.castShadow = true;
    group.add(o);
  }
}
