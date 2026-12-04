import * as THREE from 'three';
import {
  DFPLAYER_MINI,
  DFPLAYER_SD,
  NOKIA_5110,
  NOKIA_LCD,
  SOLENOID_JF0530B,
  SSR_G3MB,
  SSR_G3MB_LAYOUT,
  VIBRATION_MOTOR,
  solenoidLeadTip,
  vibrationLeadTip,
} from '../../../catalog/expansion/outputs2Geometry';
import type { Output2Kind } from '../../../schema/kinds/outputs2';
import { labelTexture } from '../../kit/boardArt';
import { leadTube, v3 } from '../../kit/leads';
import { chipPassive, decal, ledSmd, mesh, rbox, sot23 } from '../../kit/packages';
import { PBR, plastic, siliconeJacket } from '../../kit/pbr';
import { MM } from '../../kit/pcb';
import { screwTerminal } from '../../kit/thruhole';
import { moduleBoard } from '../moduleKit';
import { cyl, cylAlong, sideLabel } from '../shapes';
import type { PartBuilder } from '../types';

/**
 * Lane B, second half (built by lane A; see `schema/kinds/outputs2.ts`): one builder per kind in `OUTPUT2_KINDS`, on the
 * geometry in `catalog/expansion/outputs2Geometry.ts`.
 */

/** Two insulated leads ending in tinned bare ends at the given tips (cm), each starting at its own point (cm). */
function bareLeads(group: THREE.Group, leads: ReadonlyArray<{ from: THREE.Vector3[]; tip: readonly [number, number, number]; color: number }>, radius = 0.45): void {
  for (const l of leads) {
    const [tx, ty, tz] = l.tip;
    const bare = 3.0 * MM;
    group.add(leadTube([...l.from, v3(tx, ty, tz - bare)], radius * MM, siliconeJacket(l.color), 1.6 * MM, 8));
    group.add(cylAlong('z', radius * 0.55 * MM, bare, PBR.tin(), tx, ty, tz - bare / 2, 10));
  }
}

/* ================================================================== coin vibration motor */

/** Coin vibration motor: white foam pad, the stainless can with its rolled edge and centre boss, the lead exit blob, two leads. */
const buildVibrationMotor: PartBuilder = ({ group }) => {
  const g = VIBRATION_MOTOR;
  const r = g.diaMm / 2;
  group.add(cyl((r + 0.2) * MM, g.padMm * MM, plastic(0xece8de, 0.85), 0, (g.padMm / 2) * MM, 0, 40));
  const y0 = g.padMm;
  group.add(cyl(r * MM, (g.hMm - 0.3) * MM, PBR.steel(), 0, (y0 + (g.hMm - 0.3) / 2) * MM, 0, 48));
  const rim = new THREE.Mesh(new THREE.TorusGeometry((r - 0.15) * MM, 0.15 * MM, 8, 48), PBR.steel());
  rim.rotation.x = Math.PI / 2;
  rim.position.y = (y0 + g.hMm - 0.3) * MM;
  group.add(rim);
  group.add(cyl((r - 0.15) * MM, 0.3 * MM, PBR.aluminiumBrushed(), 0, (y0 + g.hMm - 0.15) * MM, 0, 48));
  group.add(cyl(2.2 * MM, 0.12 * MM, PBR.steel(), 0, (y0 + g.hMm + 0.06) * MM, 0, 32));
  // the epoxy where the leads leave the can on its south edge
  group.add(mesh(rbox(3.0, 1.0, 1.8, 0.35), plastic(0x1a1b1e, 0.55), 0, (y0 + 0.6) * MM, (r + 0.4) * MM));
  bareLeads(group, [
    { from: [v3(-0.5 * MM, (y0 + 0.6) * MM, (r + 1.2) * MM), v3(-1.2 * MM, 0.5 * MM, (r + 6) * MM)], tip: vibrationLeadTip(0), color: 0xc62d2d },
    { from: [v3(0.5 * MM, (y0 + 0.6) * MM, (r + 1.2) * MM), v3(1.2 * MM, 0.5 * MM, (r + 6) * MM)], tip: vibrationLeadTip(1), color: 0x2f6fd6 },
  ], 0.35);
};

/* ================================================================== DFPlayer Mini */

/** DFPlayer Mini: black board, the microSD socket's steel shell with its card slot and latch ridges, a few passives. */
const buildDfplayerMini: PartBuilder = ({ group }) => {
  const g = DFPLAYER_MINI;
  const S = DFPLAYER_SD;
  const board = moduleBoard(group, g, {
    labelMm: 0.5,
    draw: (p) => {
      p.silkText('DFPlayer Mini', 10.16, 18.6, 0.8, { weight: 700 });
      for (const [x, y] of [[5.0, 18.0], [15.3, 18.0]] as const) p.via(x, y);
    },
  });
  const at = board.at;
  const c = at(S.x, S.y);
  const shell = PBR.steel();
  group.add(mesh(rbox(S.w, S.h, S.d, 0.2), shell, c.x, board.top + (S.h / 2) * MM, c.z));
  // the card slot at the north edge and the pressed ridges on the shell
  group.add(mesh(new THREE.BoxGeometry((S.w - 2.4) * MM, 0.9 * MM, 0.4 * MM), plastic(0x0d0e10, 0.85), c.x, board.top + 0.75 * MM, c.z - (S.d / 2 - 0.1) * MM, false));
  for (const dx of [-4, 0, 4]) group.add(mesh(new THREE.BoxGeometry(1.2 * MM, 0.08 * MM, (S.d - 5) * MM), shell, c.x + dx * MM, board.top + (S.h + 0.04) * MM, c.z + 0.8 * MM, false));
  for (const x of [6.4, 9.0, 11.6, 14.2]) chipPassive(group, { at: at(x, 17.4), code: '0402', kind: x < 10 ? 'C' : 'R', rot: Math.PI / 2 });
};

/* ================================================================== G3MB-202P SSR module */

/** SSR module: blue board, the G3MB-202P standing in its black SIP case, the load terminal facing east, fuse, driver, LED. */
const buildSsrG3mb: PartBuilder = ({ group }) => {
  const g = SSR_G3MB;
  const L = SSR_G3MB_LAYOUT;
  const board = moduleBoard(group, g, {
    labelMm: 0.75,
    draw: (p) => {
      p.silkText('SSR', 9.0, 3.4, 1.0, { weight: 800 });
      p.silkText('G3MB', 9.0, 21.8, 0.8, { weight: 700 });
      p.silkRect(L.relay.x - L.relay.t / 2 - 0.4, 0.4, L.relay.t + 0.8, 24.2, 0.15);
      p.trace([[22.5, 19.0], [27.0, 16.0]], 1.2, 0.3);
      p.trace([[19.5, 6.0], [27.0, 9.0]], 1.2, 0.3);
      p.silkText('A1', 25.0, 5.0, 0.7);
      p.silkText('B1', 25.0, 20.0, 0.7);
    },
  });
  const at = board.at;
  // the relay: black SIP case, long side along the board's depth, its marking on the west face
  const rc = at(L.relay.x, L.relay.y);
  group.add(mesh(rbox(L.relay.t, L.relay.h, L.relay.w, 0.15), plastic(0x17181b, 0.5), rc.x, board.top + (L.relay.h / 2 + 0.6) * MM, rc.z));
  for (const face of ['w', 'e'] as const) {
    const fx = rc.x + (face === 'e' ? 1 : -1) * ((L.relay.t / 2) * MM + 0.0015);
    sideLabel(group, ['G3MB-202P', 'DC5V   2A 240VAC'], L.relay.w * 0.8, 6, fx, board.top + (L.relay.h * 0.62) * MM, rc.z, face, { color: 'rgba(222,224,228,0.9)' });
  }
  screwTerminal(group, { at: at(L.terminal.x, L.terminal.y), ways: 2, rot: -Math.PI / 2 });
  // the 2 A fuse lying on the board, the driver transistor, resistors and the red LED by the input
  const fc = at(L.fuse.x, L.fuse.y);
  group.add(cylAlong('x', 1.3 * MM, 5.6 * MM, plastic(0xd9cfb6, 0.55), fc.x, board.top + 1.4 * MM, fc.z, 20));
  for (const sx of [-1, 1]) group.add(cylAlong('x', 1.4 * MM, 1.2 * MM, PBR.tin(), fc.x + sx * 3.2 * MM, board.top + 1.4 * MM, fc.z, 20));
  sot23(group, { at: at(8.0, 12.5), leads: 3 });
  ledSmd(group, { at: at(7.0, 6.2), code: '0603', color: 0xff3a2a, glow: 0.06 });
  for (const [x, y] of [[9.2, 6.2], [8.0, 16.0], [10.6, 16.0]] as const) chipPassive(group, { at: at(x, y), code: '0603', kind: 'R', marking: '102' });
};

/* ================================================================== Nokia 5110 LCD */

/** Nokia 5110: red board, the LCD's metal frame with its side clips, the grey-green glass and the darker viewing area. */
const buildNokia5110: PartBuilder = ({ group }) => {
  const g = NOKIA_5110;
  const N = NOKIA_LCD;
  const board = moduleBoard(group, g, {
    labelMm: 0.7,
    draw: (p) => {
      p.silkText('Nokia 5110', 22.6, 41.0, 0.9, { weight: 700 });
      for (let i = 0; i < 8; i += 1) p.trace([[(45.2 - 7 * 2.54) / 2 + i * 2.54, 3.4], [(45.2 - 7 * 2.54) / 2 + i * 2.54, 8.6]], 0.3);
    },
  });
  const c = board.at(N.x, N.y);
  const steel = PBR.steel();
  const frameTop = board.top + N.frameH * MM;
  group.add(mesh(rbox(N.frameW, N.frameH, N.frameD, 0.3), steel, c.x, board.top + (N.frameH / 2) * MM, c.z));
  // the frame's clip tabs folding round the board edge, two a side
  for (const sx of [-1, 1]) for (const dz of [-8, 8]) group.add(mesh(new THREE.BoxGeometry(0.4 * MM, (N.frameH + 1.6) * MM, 4.0 * MM), steel, c.x + sx * (N.frameW / 2 + 0.2) * MM, board.top + (N.frameH / 2 - 0.8) * MM, c.z + dz * MM));
  // glass, bezel line and the viewing area, standing just proud of the frame
  group.add(mesh(rbox(N.glassW, 0.5, N.glassD, 0.15), plastic(0xa9b3a6, 0.25, 0.4), c.x, frameTop + 0.25 * MM, c.z));
  group.add(mesh(new THREE.BoxGeometry(N.viewW * MM, 0.06 * MM, N.viewD * MM), plastic(0x8d9a8b, 0.2, 0.5), c.x, frameTop + 0.53 * MM, c.z, false));
  const mark = decal(labelTexture(['84 x 48'], { wPx: 256, hPx: 64, color: 'rgba(60,66,60,0.55)', weight: 600 }), 8, 2, frameTop + 0.57 * MM);
  mark.position.set(c.x + 12 * MM, mark.position.y, c.z + 11.2 * MM);
  group.add(mark);
};

/* ================================================================== push-pull solenoid */

/** JF-0530B: the steel U-frame, the taped coil, the plunger with its return spring, stop washer and back clip, two leads. */
const buildSolenoid5v: PartBuilder = ({ group }) => {
  const g = SOLENOID_JF0530B;
  const steel = PBR.steel();
  const L = g.frameL;
  const t = g.sheetT;
  const axisY = g.frameH / 2;
  // the U-frame: base and two end plates, the coil between them
  group.add(mesh(rbox(L, t, g.frameW, 0.2), steel, 0, (t / 2) * MM, 0));
  for (const sx of [-1, 1]) group.add(mesh(rbox(t, g.frameH, g.frameW, 0.2), steel, sx * (L / 2 - t / 2) * MM, (g.frameH / 2) * MM, 0));
  group.add(cylAlong('x', 6.6 * MM, (L - 2 * t - 0.6) * MM, plastic(0xd4a93a, 0.45, 0.25), 0, axisY * MM, 0, 40));
  for (const sx of [-1, 1]) group.add(cylAlong('x', 7.0 * MM, 0.6 * MM, plastic(0x1c1c1f, 0.6), sx * (L / 2 - t - 0.3) * MM, axisY * MM, 0, 40));
  sideLabel(group, ['JF-0530B', 'DC 5V'], 16, 5, 0, axisY * MM, 6.62 * MM, 1, { color: 'rgba(30,26,12,0.85)' });
  // the plunger: out of the west end by `plungerOutX`, a short tail out of the east end
  const x0 = -L / 2 + g.plungerOutX;
  const x1 = x0 + g.plungerL;
  group.add(cylAlong('x', (g.plungerDia / 2) * MM, g.plungerL * MM, PBR.steel(), ((x0 + x1) / 2) * MM, axisY * MM, 0, 32));
  group.add(cylAlong('x', 4.4 * MM, 0.8 * MM, PBR.nickel(), (x0 + 4) * MM, axisY * MM, 0, 32));
  group.add(cylAlong('x', 3.6 * MM, 0.6 * MM, PBR.steelDark(), (x1 - 1.5) * MM, axisY * MM, 0, 24));
  // the return spring between the stop washer and the frame
  const pts: THREE.Vector3[] = [];
  const sx0 = x0 + 4.5;
  const sx1 = -L / 2;
  const turns = 9;
  for (let i = 0; i <= turns * 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const x = sx0 + ((sx1 - sx0) * i) / (turns * 16);
    pts.push(v3(x * MM, (axisY + 3.8 * Math.cos(a)) * MM, 3.8 * Math.sin(a) * MM));
  }
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 24, 0.35 * MM, 6, false), steel));
  // the leads leave the coil at the top and drop to the south
  bareLeads(group, [
    { from: [v3(-1.2 * MM, (axisY + 6.4) * MM, 2.0 * MM), v3(-1.5 * MM, (axisY + 2) * MM, 9.0 * MM), v3(-1.5 * MM, 0.5 * MM, 14 * MM)], tip: solenoidLeadTip(0), color: 0xc62d2d },
    { from: [v3(1.2 * MM, (axisY + 6.4) * MM, 2.0 * MM), v3(1.5 * MM, (axisY + 2) * MM, 9.0 * MM), v3(1.5 * MM, 0.5 * MM, 14 * MM)], tip: solenoidLeadTip(1), color: 0x1a1a1b },
  ]);
};

export const OUTPUT2_BUILDERS: Record<Output2Kind, PartBuilder> = {
  vibration_motor: buildVibrationMotor,
  dfplayer_mini: buildDfplayerMini,
  ssr_g3mb: buildSsrG3mb,
  nokia_5110: buildNokia5110,
  solenoid_5v: buildSolenoid5v,
};
