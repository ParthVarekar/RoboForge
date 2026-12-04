import * as THREE from 'three';
import {
  DS3218,
  EPAPER_29,
  EPAPER_PANEL,
  GC9A01_GLASS,
  GC9A01_ROUND,
  MAX7219_4IN1,
  MAX7219_4IN1_LAYOUT,
  PAM8403_BOARD,
  PAM8403_POT,
  PAM8403_SPEAKER,
  max7219_4in1PadY,
  BTS7960_LAYOUT,
  BTS7960_MODULE,
  BTS7960_TERMINAL,
  DFPLAYER_MINI,
  DFPLAYER_SD,
  ESC_30A,
  ESC_BATTERY,
  ESC_MOTOR,
  ESC_SERVO,
  FAN_4010,
  MDD10A,
  MDD10A_BUTTONS,
  MDD10A_HEADER,
  MDD10A_TERMINAL,
  PUMP_JTDC3W,
  TERMINAL_ROT,
  escBatteryTip,
  escMotorTip,
  escServoTip,
  fanLeadTip,
  pumpLeadTip,
  terminalCellXY,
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
import { chipPassive, decal, electrolyticRadial, ledSmd, mesh, rbox, soic, sot223, sot23, tactSmd } from '../../kit/packages';
import { dpak } from '../../kit/expansion/platforms';
import { PBR, plastic, siliconeJacket } from '../../kit/pbr';
import { MM } from '../../kit/pcb';
import { ledMatrix8, screwTerminal } from '../../kit/thruhole';
import { rightAngleHeader } from '../../kit/expansion/sensors';
import { buildServo } from '../actuatorsExtra';
import { moduleBoard, tinnedPads } from '../moduleKit';
import { cyl, cylAlong, roundedRectPath, sideLabel, topLabel } from '../shapes';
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

/** A wire ending in a tinned bare end at `tip` (cm), its last stretch running along `axis` into the tip. */
function wireEnd(group: THREE.Group, from: THREE.Vector3[], tip: readonly [number, number, number], axis: 'x+' | 'x-', color: number, radiusMm: number, bareMm = 3.0): void {
  const [tx, ty, tz] = tip;
  const d = axis === 'x+' ? 1 : -1;
  const b = bareMm * MM;
  group.add(leadTube([...from, v3(tx - d * b, ty, tz)], radiusMm * MM, siliconeJacket(color), Math.max(1.6, radiusMm * 2.5) * MM, 10));
  group.add(cylAlong('x', radiusMm * 0.55 * MM, b, PBR.tin(), tx - (d * b) / 2, ty, tz, 12));
}

/* ================================================================== BTS7960 (IBT-2) */

/**
 * IBT-2: standing on its finned aluminium heatsink, the two BTS7960 (TO-263) chips clamped between the heatsink and the
 * red board, on top the 74HC244 buffer, the input capacitor, the 4-way terminal facing east and the 8-pin header with
 * its printed pin table.
 */
const buildBts7960: PartBuilder = ({ group }) => {
  const g = BTS7960_MODULE;
  const L = BTS7960_LAYOUT;
  const T = BTS7960_TERMINAL;
  const hs = L.heatsink;
  const alu = PBR.aluminium();
  const sinkTop = g.boardBottomMm - 4.5;
  group.add(mesh(new THREE.BoxGeometry(hs.w * MM, hs.base * MM, hs.d * MM), alu, 0, (sinkTop - hs.base / 2) * MM, 0));
  const finH = sinkTop - hs.base;
  const step = (hs.w - hs.finT) / (hs.fins - 1);
  for (let i = 0; i < hs.fins; i += 1) group.add(mesh(new THREE.BoxGeometry(hs.finT * MM, finH * MM, hs.d * MM), alu, (-hs.w / 2 + hs.finT / 2 + i * step) * MM, (finH / 2) * MM, 0));
  const cellY = (id: string) => terminalCellXY(T, T.ids.indexOf(id))[1];
  const board = moduleBoard(group, g, {
    labelMm: 0.75,
    draw: (p) => {
      p.silkText('IBT-2', 11.0, 5.2, 1.5, { weight: 800 });
      // the pin table printed beside the header
      p.silkRect(2.4, 25.4, 9.4, 16.2, 0.15);
      ['RPWM', 'LPWM', 'R_EN', 'L_EN', 'R_IS', 'L_IS', 'VCC', 'GND'].forEach((n, i) => p.silkText(`${i + 1} ${n}`, 3.1, 27.0 + i * 1.95, 0.8, { align: 'left' }));
      // heavy copper from the terminal to the chips underneath, and their via fields
      p.trace([[32, cellY('B_P')], [8, cellY('B_P')]], 2.4, 0.4);
      p.trace([[32, cellY('M_P')], [26, cellY('M_P')], [26, 21]], 2.0, 0.4);
      p.trace([[32, cellY('M_N')], [13, cellY('M_N')], [13, 21]], 2.0, 0.4);
      p.trace([[32, cellY('B_N')], [19, cellY('B_N')], [19, 12]], 2.0, 0.4);
      for (const c of L.chips) for (let i = 0; i < 3; i += 1) for (let j = 0; j < 3; j += 1) p.via(c.x - 2.2 + i * 2.2, c.y - 3.4 + j * 2.0, 0.7);
    },
  });
  const at = board.at;
  // the chips in the gap between board and heatsink, on grey thermal pads, their leads soldered to the board's underside
  for (const c of L.chips) {
    const cc = at(c.x, c.y);
    group.add(mesh(new THREE.BoxGeometry(12 * MM, 0.3 * MM, 11 * MM), plastic(0x8f9399, 0.8), cc.x, (sinkTop + 0.15) * MM, cc.z, false));
    group.add(mesh(rbox(10.0, 4.1, 9.0, 0.2), PBR.icEpoxy(), cc.x, (sinkTop + 0.3 + 2.05) * MM, cc.z));
    for (let k = 0; k < 7; k += 1) group.add(mesh(new THREE.BoxGeometry(0.6 * MM, 0.5 * MM, 2.4 * MM), PBR.tin(), cc.x + (k - 3) * 1.27 * MM, (g.boardBottomMm - 0.25) * MM, cc.z + 5.6 * MM, false));
  }
  electrolyticRadial(group, { at: at(L.cap.x, L.cap.y), dMm: L.cap.d, hMm: L.cap.h, lines: ['470uF', '35V'] });
  screwTerminal(group, { at: at(T.x, T.y), ways: T.ids.length, rot: TERMINAL_ROT[T.face] });
  soic(group, { at: at(L.buffer.x, L.buffer.y), pins: 20, rot: Math.PI / 2, marking: ['74HC244'] });
  for (const x of [15.5, 18.0, 20.5, 23.0, 25.5, 28.0]) chipPassive(group, { at: at(x, 31.6), code: '0805', kind: 'R', marking: '103', rot: Math.PI / 2 });
  for (const x of [29.5, 31.5]) chipPassive(group, { at: at(x, 37), code: '0603', kind: 'C', rot: Math.PI / 2 });
};

/* ================================================================== Cytron MDD10A */

/** MDD10A: red board, the 6-way terminal on the west edge, two 4-MOSFET bridges, drivers, caps, test buttons and LEDs, the white 2510 header. */
const buildMdd10a: PartBuilder = ({ group }) => {
  const g = MDD10A;
  const T = MDD10A_TERMINAL;
  const silkName: Record<string, string> = { POWER_P: 'PWR+', POWER_N: 'PWR-' };
  const cellY = (id: string) => terminalCellXY(T, T.ids.indexOf(id))[1];
  const fets = [[32, 11], [42, 11], [32, 22], [42, 22], [32, 40], [42, 40], [32, 51], [42, 51]] as const;
  const board = moduleBoard(group, g, {
    labelMm: 0.9,
    draw: (p) => {
      p.silkText('MDD10A', 62.0, 5.2, 2.4, { weight: 800 });
      p.silkText('Rev2.0  5-30V 10A', 62.0, 8.4, 1.0);
      p.silkText('CYTRON', 62.0, 57.6, 1.7, { weight: 800 });
      T.ids.forEach((id) => p.silkText(silkName[id] ?? id, 9.4, cellY(id), 1.0, { align: 'left', weight: 700 }));
      p.pour(27.5, 5.5, 19, 21);
      p.pour(27.5, 34.5, 19, 21);
      p.trace([[14.5, cellY('M1B')], [27.5, 13]], 2.4, 0.4);
      p.trace([[14.5, cellY('M1A')], [27.5, 22]], 2.4, 0.4);
      p.trace([[14.5, cellY('POWER_P')], [27.5, 28.5], [48, 28.5]], 2.6, 0.4);
      p.trace([[14.5, cellY('POWER_N')], [27.5, 33.5], [48, 33.5]], 2.6, 0.4);
      p.trace([[14.5, cellY('M2A')], [27.5, 40]], 2.4, 0.4);
      p.trace([[14.5, cellY('M2B')], [27.5, 49]], 2.4, 0.4);
      for (const b of MDD10A_BUTTONS) p.silkText(b.id, 76.8, b.y, 0.9, { align: 'left' });
      p.silkText('PWR', 67.5, 33.4, 0.8);
    },
  });
  const at = board.at;
  screwTerminal(group, { at: at(T.x, T.y), ways: T.ids.length, rot: TERMINAL_ROT[T.face] });
  for (const y of [20, 42]) electrolyticRadial(group, { at: at(20, y), dMm: 10, hMm: 16, lines: ['470uF', '35V'] });
  for (const [x, y] of fets) dpak(group, { at: at(x, y) });
  soic(group, { at: at(54, 16), pins: 8 });
  soic(group, { at: at(54, 46), pins: 8 });
  soic(group, { at: at(57, 31), pins: 14, rot: Math.PI / 2 });
  sot223(group, { at: at(44, 31) });
  for (const [x, y] of [[50, 21], [50, 41], [52, 25], [52, 37], [62, 24], [62, 38]] as const) chipPassive(group, { at: at(x, y), code: '0603', kind: x > 55 ? 'C' : 'R' });
  for (const b of MDD10A_BUTTONS) {
    tactSmd(group, { at: at(73, b.y), size: 6 });
    ledSmd(group, { at: at(67.5, b.y), code: '0603', color: 0xff3a2a, glow: 0.04 });
  }
  ledSmd(group, { at: at(67.5, 31), code: '0603', color: 0x35e04a, glow: 0.08 });
  // the 2510 header: natural-coloured base round the black spacers, and its friction-lock wall on the inboard side
  const hc = at(80, 31);
  const nylon = plastic(0xefe9dc, 0.55);
  const len = MDD10A_HEADER.length * 2.54 + 0.3;
  group.add(mesh(rbox(2.9, 2.75, len, 0.1), nylon, hc.x, board.top + 1.375 * MM, hc.z));
  group.add(mesh(rbox(0.8, 5.8, len, 0.1), nylon, hc.x - 1.85 * MM, board.top + 2.9 * MM, hc.z));
};

/* ================================================================== 30 A brushless ESC */

/** ESC: blue heat-shrink body over the FETs and caps with its sticker, battery and servo leads west, three bulleted motor leads east. */
const buildEsc30a: PartBuilder = ({ group }) => {
  const g = ESC_30A;
  const H = g.hMm;
  const shrink = plastic(0x2456b8, 0.32, 0.35);
  group.add(mesh(rbox(g.lenMm, H, g.wMm, 2.0), shrink, 0, (H / 2) * MM, 0));
  // the capacitor bank and FET row pressing up through the shrink, and the shrink pinched round the leads at each end
  group.add(mesh(rbox(30, 1.6, 20, 0.7), shrink, 6 * MM, (H - 0.1) * MM, 0));
  for (const sx of [-1, 1]) group.add(mesh(rbox(5, H * 0.62, g.wMm * 0.82, 1.4), shrink, sx * (g.lenMm / 2 + 1.4) * MM, (H * 0.31) * MM, 0));
  topLabel(group, ['30A ESC', '2-4S LiPo   BEC 5V 2A', 'SimonK'], 28, 16, 6 * MM, (H + 0.72) * MM, 0, { color: 'rgba(25,28,34,0.92)', bg: 'rgba(240,242,245,0.97)', sizes: [96, 40, 36] });
  // battery leads (16 AWG), out of the west end down to the bench
  ESC_BATTERY.forEach((_, i) => {
    const z = g.batZMm[i]!;
    wireEnd(group, [v3((-g.lenMm / 2 - 2) * MM, (H / 2) * MM, z * MM), v3((-g.lenMm / 2 - 11) * MM, g.batR * MM, z * MM)], escBatteryTip(i), 'x-', i === 0 ? 0xc62d2d : 0x1a1a1b, g.batR, 4.0);
  });
  // motor leads with gold 3.5 mm female bullets, the back of each bullet under heat-shrink
  const gold = PBR.gold();
  ESC_MOTOR.forEach((_, i) => {
    const [tx, ty, tz] = escMotorTip(i);
    const x0 = tx - g.bulletLenMm * MM;
    group.add(leadTube([v3((g.lenMm / 2 + 2) * MM, (H / 2) * MM, tz), v3((g.lenMm / 2 + 9) * MM, ty, tz), v3(x0 + 1 * MM, ty, tz)], g.batR * MM, siliconeJacket(0x1a1a1b), 3.2 * MM, 10));
    group.add(cylAlong('x', g.bulletR * MM, g.bulletLenMm * MM, gold, x0 + (g.bulletLenMm / 2) * MM, ty, tz, 24));
    group.add(cylAlong('x', (g.bulletR + 0.25) * MM, 6 * MM, plastic(0x26272b, 0.5), x0 + 3 * MM, ty, tz, 24));
    group.add(cylAlong('x', 1.75 * MM, 0.1 * MM, plastic(0x0d0d0e, 0.9), tx + 0.03 * MM, ty, tz, 20));
  });
  // servo lead: white / red / black ribbon to a black 3-pin JR plug, its sockets facing south
  const P = g.plug;
  [0xe8e8e6, 0xc62d2d, 0x1a1a1b].forEach((color, k) => {
    const [sx] = escServoTip(k);
    const pts = [v3((-g.lenMm / 2 - 1) * MM, 2.6 * MM, (7.0 + k) * MM), v3((-g.lenMm / 2 - 8) * MM, 0.55 * MM, (9.0 + k) * MM), v3(sx, 0.55 * MM, (P.z - P.d / 2 - 5) * MM), v3(sx, (P.h / 2) * MM, (P.z - P.d / 2 + 0.5) * MM)];
    group.add(leadTube(pts, 0.5 * MM, siliconeJacket(color), 1.6 * MM, 8));
  });
  group.add(mesh(rbox(P.w, P.h, P.d, 0.3), plastic(0x161618, 0.55), P.x * MM, (P.h / 2) * MM, P.z * MM));
  group.add(mesh(new THREE.BoxGeometry(3.0 * MM, 0.4 * MM, 6.0 * MM), plastic(0x161618, 0.55), P.x * MM, (P.h + 0.2) * MM, (P.z + 2) * MM, false));
  ESC_SERVO.forEach((_, k) => {
    const [sx, sy, sz] = escServoTip(k);
    group.add(mesh(new THREE.BoxGeometry(1.0 * MM, 1.0 * MM, 0.06 * MM), plastic(0x050505, 0.9), sx, sy, sz + 0.03 * MM, false));
  });
};

/* ================================================================== 40 mm fan */

/** One fan blade as a thin pitched, swept slab from `r0` to `r1` (mm), in the part's frame. */
function fanBladeGeometry(r0: number, r1: number): THREE.BufferGeometry {
  const nA = 10;
  const nB = 8;
  const th = 0.7;
  const point = (u: number, v: number): [number, number, number] => {
    const r = r0 + (r1 - r0) * u;
    const chord = 7.5 + 4.5 * u;
    const pitch = ((42 - 16 * u) * Math.PI) / 180;
    const phi = 0.55 * u * u - (v * chord * Math.cos(pitch)) / r;
    return [r * Math.cos(phi), 5.6 + (0.5 - v) * chord * Math.sin(pitch), r * Math.sin(phi)];
  };
  const pos: number[] = [];
  const idx: number[] = [];
  const N = (nA + 1) * (nB + 1);
  for (const s of [1, -1]) {
    for (let a = 0; a <= nA; a += 1) {
      for (let b = 0; b <= nB; b += 1) {
        const [x, y, z] = point(a / nA, b / nB);
        pos.push(x * MM, (y + (s * th) / 2) * MM, z * MM);
      }
    }
  }
  const id = (s: number, a: number, b: number) => (s > 0 ? 0 : N) + a * (nB + 1) + b;
  const quad = (q: readonly number[]) => idx.push(q[0]!, q[1]!, q[2]!, q[0]!, q[2]!, q[3]!);
  for (let a = 0; a < nA; a += 1) {
    for (let b = 0; b < nB; b += 1) {
      quad([id(1, a, b), id(1, a, b + 1), id(1, a + 1, b + 1), id(1, a + 1, b)]);
      quad([id(-1, a, b), id(-1, a + 1, b), id(-1, a + 1, b + 1), id(-1, a, b + 1)]);
    }
  }
  // the four edges get their own vertices so they shade as crisp faces, not rounded into the blade's faces
  const edge = (pairs: ReadonlyArray<readonly [number, number]>) => {
    for (let k = 0; k + 1 < pairs.length; k += 1) {
      const base = pos.length / 3;
      for (const [a, b] of [pairs[k]!, pairs[k + 1]!]) {
        for (const s of [1, -1]) {
          const [x, y, z] = point(a / nA, b / nB);
          pos.push(x * MM, (y + (s * th) / 2) * MM, z * MM);
        }
      }
      quad([base, base + 1, base + 3, base + 2]);
    }
  };
  edge(Array.from({ length: nB + 1 }, (_, b) => [0, b] as const));
  edge(Array.from({ length: nB + 1 }, (_, b) => [nA, b] as const));
  edge(Array.from({ length: nA + 1 }, (_, a) => [a, 0] as const));
  edge(Array.from({ length: nA + 1 }, (_, a) => [a, nB] as const));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/**
 * 4010 fan lying flat: the square frame with its round bore and four through holes, the motor mount on four struts at
 * the bottom, the rotor (hub and seven pitched blades) as its own group (`userData.spinAxis` 'y', for a later
 * animation), the leads out of the south side.
 */
const buildFan4010: PartBuilder = ({ group }) => {
  const g = FAN_4010;
  const s = g.sizeMm / 2;
  const frameMat = plastic(0x1b1c1f, 0.62);
  const shape = new THREE.Shape();
  roundedRectPath(shape, -s, -s, g.sizeMm, g.sizeMm, 2.0);
  const bore = new THREE.Path();
  bore.absarc(0, 0, g.boreDiaMm / 2, 0, Math.PI * 2, true);
  shape.holes.push(bore);
  const hp = g.holeSpacingMm / 2;
  for (const [hx, hy] of [[-hp, -hp], [hp, -hp], [-hp, hp], [hp, hp]] as const) {
    const h = new THREE.Path();
    h.absarc(hx, hy, g.holeDiaMm / 2, 0, Math.PI * 2, true);
    shape.holes.push(h);
  }
  const frame = new THREE.ExtrudeGeometry(shape, { depth: g.hMm - 0.4, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.2, bevelSegments: 1, curveSegments: 40 });
  frame.rotateX(-Math.PI / 2);
  frame.translate(0, 0.2, 0);
  frame.scale(MM, MM, MM);
  group.add(mesh(frame, frameMat));
  // the motor mount and its four struts on the outlet side
  group.add(cyl(7.6 * MM, 1.6 * MM, frameMat, 0, 0.8 * MM, 0, 40));
  for (let k = 0; k < 4; k += 1) {
    const a = Math.PI / 4 + (k * Math.PI) / 2;
    const st = mesh(new THREE.BoxGeometry(12 * MM, 1.6 * MM, 1.8 * MM), frameMat, Math.cos(a) * 13 * MM, 0.8 * MM, Math.sin(a) * 13 * MM);
    st.rotation.y = -a;
    group.add(st);
  }
  sideLabel(group, ['DC 5V  0.14A'], 16, 3, 0, 5 * MM, (s + 0.22) * MM, 1, { color: 'rgba(128,130,136,0.8)' });
  // the rotor
  const rotor = new THREE.Group();
  rotor.userData.spinAxis = 'y';
  const bladeMat = new THREE.MeshPhysicalMaterial({ color: 0x1e1f22, roughness: 0.42, clearcoat: 0.15, side: THREE.DoubleSide });
  rotor.add(cyl(7.4 * MM, 7.2 * MM, bladeMat, 0, 5.6 * MM, 0, 48));
  rotor.add(cyl(6.0 * MM, 0.1 * MM, plastic(0x131416, 0.35), 0, 9.25 * MM, 0, 40));
  const blade = fanBladeGeometry(7.0, 18.4);
  for (let i = 0; i < g.blades; i += 1) {
    const m = new THREE.Mesh(blade, bladeMat);
    m.rotation.y = (i * Math.PI * 2) / g.blades;
    m.castShadow = true;
    rotor.add(m);
  }
  group.add(rotor);
  // the leads leave through a grommet in the south side
  group.add(mesh(rbox(3.6, 1.6, 1.2, 0.3), frameMat, g.leadXMm * MM, 1.2 * MM, (s + 0.5) * MM));
  bareLeads(group, [
    { from: [v3((g.leadXMm - 0.6) * MM, 1.0 * MM, (s + 0.8) * MM), v3((g.leadXMm - 1.2) * MM, 0.5 * MM, (s + 7) * MM)], tip: fanLeadTip(0), color: 0xc62d2d },
    { from: [v3((g.leadXMm + 0.6) * MM, 1.0 * MM, (s + 0.8) * MM), v3((g.leadXMm + 1.2) * MM, 0.5 * MM, (s + 7) * MM)], tip: fanLeadTip(1), color: 0x1a1a1b },
  ], 0.5);
};

/* ================================================================== mini submersible pump */

/** JT-DC3W: black motor can on its side, the seam to the pump head, the intake on the head's end face, the outlet spout pointing north, the leads out of the back. */
const buildWaterPump: PartBuilder = ({ group }) => {
  const g = PUMP_JTDC3W;
  const r = g.diaMm / 2;
  const body = plastic(0x1c1d20, 0.6);
  const head = plastic(0x1f2023, 0.45, 0.15);
  const dark = plastic(0x08080a, 0.9);
  const x0 = -g.lenMm / 2;
  const x1 = g.lenMm / 2;
  const xh = x1 - g.headLenMm;
  group.add(cylAlong('x', r * MM, (xh - 0.35 - x0 - 1.2) * MM, body, ((x0 + 1.2 + xh - 0.35) / 2) * MM, r * MM, 0, 56));
  group.add(cylAlong('x', (r - 0.7) * MM, 1.2 * MM, body, (x0 + 0.6) * MM, r * MM, 0, 56));
  group.add(cylAlong('x', 4.2 * MM, 2.0 * MM, plastic(0x141416, 0.4), (x0 - 1.0) * MM, r * MM, 0, 32));
  group.add(cylAlong('x', (r - 0.5) * MM, 0.7 * MM, dark, xh * MM, r * MM, 0, 56));
  group.add(cylAlong('x', r * MM, (g.headLenMm - 0.35) * MM, head, ((xh + 0.35 + x1) / 2) * MM, r * MM, 0, 56));
  // intake: a ring of holes and a centre hole in the end face, inside a moulded lip
  const lip = new THREE.Mesh(new THREE.TorusGeometry(9.4 * MM, 0.35 * MM, 8, 48), head);
  lip.rotation.y = Math.PI / 2;
  lip.position.set(x1 * MM, r * MM, 0);
  group.add(lip);
  group.add(cylAlong('x', 2.0 * MM, 0.1 * MM, dark, (x1 + 0.05) * MM, r * MM, 0, 24));
  for (let k = 0; k < 8; k += 1) {
    const a = (k * Math.PI) / 4;
    group.add(cylAlong('x', 1.1 * MM, 0.1 * MM, dark, (x1 + 0.05) * MM, (r + Math.sin(a) * 6.2) * MM, Math.cos(a) * 6.2 * MM, 20));
  }
  // the outlet: a tangential volute block, the spout with one barb, its bore
  const xo = xh + g.headLenMm / 2;
  const yo = r + g.outletLiftMm;
  group.add(mesh(rbox(g.headLenMm - 2, 9.0, 6.0, 0.8), head, xo * MM, (yo - 1.0) * MM, -(r - 2.0) * MM));
  const spoutLen = g.outletReachMm - (r - 2.0);
  group.add(cylAlong('z', (g.outletOdMm / 2) * MM, spoutLen * MM, head, xo * MM, yo * MM, -((r - 2.0 + g.outletReachMm) / 2) * MM, 32));
  group.add(cylAlong('z', (g.outletOdMm / 2 + 0.35) * MM, 1.2 * MM, head, xo * MM, yo * MM, -(g.outletReachMm - 2.6) * MM, 32));
  group.add(cylAlong('z', (g.outletIdMm / 2) * MM, 0.1 * MM, dark, xo * MM, yo * MM, -(g.outletReachMm + 0.05) * MM, 24));
  topLabel(group, ['JT-DC3W   DC 3-5V'], 16, 3.2, -6 * MM, (2 * r + 0.06) * MM, 0, { color: 'rgba(150,152,158,0.75)' });
  bareLeads(group, [
    { from: [v3((x0 - 2) * MM, r * MM, -0.8 * MM), v3((x0 - 4) * MM, 5 * MM, 6 * MM), v3((x0 - 4.5) * MM, 0.5 * MM, 15 * MM)], tip: pumpLeadTip(0), color: 0xc62d2d },
    { from: [v3((x0 - 2) * MM, r * MM, 0.8 * MM), v3((x0 - 2) * MM, 5 * MM, 6 * MM), v3((x0 - 1.5) * MM, 0.5 * MM, 15 * MM)], tip: pumpLeadTip(1), color: 0x1a1a1b },
  ], 0.5);
};

/* ================================================================== MAX7219 4-in-1 (FC-16) */

/** FC-16: blue board, four 8 x 8 matrices on their sockets side by side, right-angle pins under each end pointing out. */
const buildMax7219_4in1: PartBuilder = ({ group }) => {
  const g = MAX7219_4IN1;
  const L = MAX7219_4IN1_LAYOUT;
  const ends = [L.padInsetMm, g.wMm - L.padInsetMm] as const;
  const board = moduleBoard(group, g, {
    draw: (p) => {
      for (const x of ends) for (let i = 0; i < 5; i += 1) p.ring(x, max7219_4in1PadY(i), 1.75, 1.02, { finish: 'tin', square: i === 0 });
    },
  });
  const at = board.at;
  ends.forEach((x, e) => {
    rightAngleHeader(group, {
      solderPoints: [0, 1, 2, 3, 4].map((i) => at(x, max7219_4in1PadY(i))),
      boardBottom: board.bottom,
      tipExtendMm: L.pinReachMm,
      dir: e === 0 ? 'W' : 'E',
    });
  });
  for (let k = 0; k < 4; k += 1) {
    const cx = 16 + k * 32;
    for (const y of [3.3, 28.7]) {
      const s = at(cx, y);
      group.add(mesh(rbox(20.32, L.socketMm, 2.54, 0.2), PBR.headerPlastic(), s.x, board.top + (L.socketMm / 2) * MM, s.z));
    }
    const m = at(cx, 16);
    ledMatrix8(group, { at: new THREE.Vector3(m.x, board.top + L.socketMm * MM, m.z) });
  }
};

/* ================================================================== 1.28" GC9A01 round TFT */

/** Round TFT: blue round board with its header tab, the round panel with its black bezel and glass, the flex folding to the board. */
const buildGc9a01Round: PartBuilder = ({ group }) => {
  const g = GC9A01_ROUND;
  const G = GC9A01_GLASS;
  const board = moduleBoard(group, g, { labelMm: 0.75 });
  const c = board.at(G.x, G.y);
  const y0 = board.top + 0.3 * MM;
  group.add(cyl((G.dia / 2) * MM, G.h * MM, plastic(0x0e0f11, 0.5), c.x, y0 + (G.h / 2) * MM, c.z, 96));
  group.add(cyl((G.activeDia / 2) * MM, 0.08 * MM, PBR.glassBlack(), c.x, y0 + (G.h + 0.04) * MM, c.z, 96));
  const f = board.at(G.x, G.y + G.dia / 2 + 1.0);
  group.add(mesh(new THREE.BoxGeometry(12 * MM, 0.12 * MM, 2.0 * MM), PBR.kapton(), f.x, board.top + 0.06 * MM, f.z, false));
};

/* ================================================================== 2.9" e-paper */

/** E-paper: blue driver board, the panel's backplane glass, the front laminate and the slightly lighter active area, the amber flex at the east end. */
const buildEpaper29: PartBuilder = ({ group }) => {
  const g = EPAPER_29;
  const E = EPAPER_PANEL;
  const board = moduleBoard(group, g, { labelMm: 0.75 });
  const at = board.at;
  const y0 = board.top + 0.2 * MM;
  const c = at(E.x, E.y);
  group.add(mesh(rbox(E.w, 0.6, E.d, 0.08), plastic(0xbfc1bc, 0.6), c.x, y0 + 0.3 * MM, c.z));
  const fpl = at(E.x - 2.0, E.y);
  group.add(mesh(rbox(E.w - 5.0, 0.45, E.d - 2.4, 0.06), plastic(0xd6d7d1, 0.85), fpl.x, y0 + (0.6 + 0.225) * MM, fpl.z));
  const a = at(E.activeX, E.y);
  group.add(mesh(new THREE.BoxGeometry(E.activeW * MM, 0.03 * MM, E.activeD * MM), plastic(0xe4e4de, 0.9), a.x, y0 + 1.065 * MM, a.z, false));
  const k = at(E.x + E.w / 2 + 1.0, E.y);
  group.add(mesh(new THREE.BoxGeometry(2.4 * MM, 0.12 * MM, 16 * MM), PBR.kapton(), k.x, board.top + 0.06 * MM, k.z, false));
};

/* ================================================================== speaker + PAM8403 */

/** PAM8403 board (chip, volume knob, headers, the tinned L pads) and the 40 mm speaker north of it, soldered to L+ / L-. */
const buildSpeakerPam8403: PartBuilder = ({ group }) => {
  const g = PAM8403_BOARD;
  const S = PAM8403_SPEAKER;
  const K = PAM8403_POT;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      for (const [s, x] of [['R-', 3.0], ['R+', 5.54], ['L-', 21.5], ['L+', 25.0]] as const) p.silkText(s, x, 4.3, 0.75, { weight: 700 });
      for (const [s, x] of [['L', 3.0], ['G', 5.54], ['R', 8.08], ['-', 23.4], ['+', 25.94]] as const) p.silkText(s, x, 15.7, 0.75, { weight: 700 });
    },
  });
  const at = board.at;
  tinnedPads(group, g, board);
  soic(group, { at: at(20, 10.2), pins: 16, rot: Math.PI / 2, marking: ['PAM8403'] });
  for (const [x, y] of [[27.3, 7.0], [27.3, 13.0], [16.0, 4.3], [16.0, 15.8]] as const) chipPassive(group, { at: at(x, y), code: '0603', kind: 'C', rot: Math.PI / 2 });
  // the volume knob: plastic base, steel can, knurled shaft
  const kc = at(K.x, K.y);
  group.add(mesh(rbox(9.5, 1.5, 9.5, 0.2), plastic(0x2f6fd6, 0.5), kc.x, board.top + 0.75 * MM, kc.z));
  group.add(mesh(rbox(9.5, 4.6, 9.5, 0.15), PBR.steel(), kc.x, board.top + (1.5 + 2.3) * MM, kc.z));
  group.add(cyl(3.0 * MM, 5.0 * MM, plastic(0xf0f0ec, 0.5), kc.x, board.top + (6.1 + 2.5) * MM, kc.z, 36));
  for (let i = 0; i < 18; i += 1) {
    const a = (i * Math.PI * 2) / 18;
    const rib = mesh(new THREE.BoxGeometry(0.5 * MM, 4.6 * MM, 0.5 * MM), plastic(0xf0f0ec, 0.5), kc.x + Math.cos(a) * 3.0 * MM, board.top + (6.3 + 2.3) * MM, kc.z + Math.sin(a) * 3.0 * MM, false);
    rib.rotation.y = -a + Math.PI / 4;
    group.add(rib);
  }
  // the speaker: magnet, stamped basket, flange with its holes, paper cone, rubber surround, dust cap, solder tabs
  const r = S.dia / 2;
  const sx = S.x * MM;
  const sz = S.z * MM;
  const twoSided = new THREE.MeshStandardMaterial({ color: 0x9ea3aa, metalness: 0.85, roughness: 0.38, side: THREE.DoubleSide });
  group.add(cyl((S.magnetDia / 2) * MM, 6.0 * MM, PBR.steelDark(), sx, 3.0 * MM, sz, 48));
  group.add(mesh(new THREE.CylinderGeometry((r - 1.0) * MM, 11.5 * MM, 8.8 * MM, 56, 1, true), twoSided, sx, (6.0 + 4.4) * MM, sz));
  const flange = new THREE.RingGeometry((r - 2.2) * MM, r * MM, 72);
  flange.rotateX(-Math.PI / 2);
  group.add(mesh(flange, twoSided, sx, 15.6 * MM, sz));
  group.add(mesh(new THREE.CylinderGeometry(r * MM, r * MM, 0.6 * MM, 72, 1, true), twoSided, sx, 15.3 * MM, sz));
  for (let i = 0; i < 4; i += 1) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.9 * MM, 16), plastic(0x0a0a0b, 0.9));
    hole.rotation.x = -Math.PI / 2;
    hole.position.set(sx + Math.cos(a) * (r - 1.1) * MM, 15.62 * MM, sz + Math.sin(a) * (r - 1.1) * MM);
    group.add(hole);
  }
  const paper = new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.9, side: THREE.DoubleSide });
  const cone = new THREE.LatheGeometry([new THREE.Vector2(5.5 * MM, 8.8 * MM), new THREE.Vector2((r - 3.6) * MM, 14.8 * MM)], 64);
  group.add(mesh(cone, paper, sx, 0, sz));
  const roll = new THREE.Mesh(new THREE.TorusGeometry((r - 2.6) * MM, 1.0 * MM, 10, 72), PBR.rubber());
  roll.rotation.x = Math.PI / 2;
  roll.position.set(sx, 15.0 * MM, sz);
  group.add(roll);
  group.add(mesh(new THREE.SphereGeometry(8 * MM, 40, 12, 0, Math.PI * 2, 0, 0.78), plastic(0x111113, 0.45), sx, 3.3 * MM, sz));
  // solder tabs on a fibre strip at the south edge of the basket, and the leads to the board's L pads
  group.add(mesh(rbox(10, 0.8, 4, 0.1), plastic(0x8a5a2b, 0.8), sx, 13.0 * MM, sz + (r - 1.5) * MM));
  const pads = g.pads ?? [];
  ([['L_P', 0xc62d2d, -2.5], ['L_N', 0x1a1a1b, 2.5]] as const).forEach(([id, color, lx]) => {
    group.add(mesh(new THREE.BoxGeometry(1.4 * MM, 0.4 * MM, 2.4 * MM), PBR.tin(), sx + lx * MM, 13.6 * MM, sz + (r - 0.6) * MM, false));
    const pad = pads.find((q) => q.id === id)!;
    const pc = at(pad.x, pad.y);
    const pts = [v3(sx + lx * MM, 13.8 * MM, sz + (r + 0.4) * MM), v3(sx + lx * 0.6 * MM, 8 * MM, sz + (r + 3.0) * MM), v3(pc.x, board.top + 3.0 * MM, pc.z - 2.0 * MM), v3(pc.x, board.top + 0.4 * MM, pc.z)];
    group.add(leadTube(pts, 0.45 * MM, siliconeJacket(color), 1.6 * MM, 8));
  });
};
export const OUTPUT2_BUILDERS: Record<Output2Kind, PartBuilder> = {
  vibration_motor: buildVibrationMotor,
  dfplayer_mini: buildDfplayerMini,
  ssr_g3mb: buildSsrG3mb,
  nokia_5110: buildNokia5110,
  solenoid_5v: buildSolenoid5v,
  bts7960: buildBts7960,
  cytron_mdd10a: buildMdd10a,
  esc_30a_single: buildEsc30a,
  cooling_fan_5v: buildFan4010,
  water_pump_5v: buildWaterPump,
  servo_ds3218: buildServo(DS3218, 'DS3218', ['DS3218', '20KG DIGITAL', 'IP66']),
  speaker_pam8403: buildSpeakerPam8403,
  max7219_4in1: buildMax7219_4in1,
  tft_gc9a01_round: buildGc9a01Round,
  epaper_29: buildEpaper29,
};
