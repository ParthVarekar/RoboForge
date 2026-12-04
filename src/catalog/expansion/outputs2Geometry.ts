import { HEADER_PITCH_MM, MM, PCB_T_MM } from '../boardGeometry';
import { corners, row, type ModuleGeom } from '../moduleGeometry';

/**
 * Lane B, second half (built by lane A; see `schema/kinds/outputs2.ts`). One geometry constant and pin-tip function per
 * part, read by both the catalog (`./outputs2.ts`) and the 3D builders, so a wire always lands on the drawn pin.
 * Millimetres here, centimetres in the pin tips; x from the west edge, y (board) or z from the north; origin at the
 * part's centre on the bench. Sources and the numbers not checked against a source: docs/05_COMPONENT_REFERENCE.md,
 * "Expansion lane B, second half".
 */

const r4 = (v: number) => Number(v.toFixed(4));

/* ================================================================== coin vibration motor */

/**
 * 10 mm coin vibration motor (ERM, the 1027 size: 10 x 2.7 mm, Vybronics and DFRobot data) on its adhesive pad, the
 * two leads running south to bare ends.
 */
export const VIBRATION_MOTOR = { diaMm: 10.0, hMm: 2.7, padMm: 0.5, leadEndZMm: 24.0, leadPitchMm: 3.0 } as const;
/** Bare end of a lead: 0 = red (+), 1 = blue (-). */
export function vibrationLeadTip(index: number): [number, number, number] {
  const g = VIBRATION_MOTOR;
  return [r4((index === 0 ? -1 : 1) * (g.leadPitchMm / 2) * MM), r4(0.5 * MM), r4(g.leadEndZMm * MM)];
}

/* ================================================================== DFPlayer Mini */

/**
 * DFRobot DFPlayer Mini (DFR0299): 20.32 mm square, two rows of eight pins 18.03 mm (0.71 in) apart, the microSD
 * socket on top; the chips are on the underside. Pin 1 (VCC) at the north-west corner, pins 9-16 up the east row.
 */
export const DFPLAYER_WEST = ['VCC', 'RX', 'TX', 'DAC_R', 'DAC_L', 'SPK2', 'GND', 'SPK1'] as const;
export const DFPLAYER_EAST = ['BUSY', 'USB_M', 'USB_P', 'ADKEY2', 'ADKEY1', 'IO2', 'GND_2', 'IO1'] as const;
export const DFPLAYER_MINI: ModuleGeom = {
  key: 'dfplayer-mini',
  wMm: 20.32,
  dMm: 20.32,
  boardBottomMm: 1.8,
  mask: '#16171a',
  cornerMm: 0.6,
  rows: [
    row(DFPLAYER_WEST, (20.32 - 18.03) / 2, 1.27, 'y', { silk: ['VCC', 'RX', 'TX', 'DACR', 'DACL', 'SPK2', 'GND', 'SPK1'], silkSide: 'e' }),
    row(DFPLAYER_EAST, 20.32 - (20.32 - 18.03) / 2, 1.27, 'y', { silk: ['BUSY', 'USB-', 'USB+', 'AD2', 'AD1', 'IO2', 'GND', 'IO1'], silkSide: 'w' }),
  ],
};
/** The microSD socket on top, board mm (centre and size); position not checked against a source. */
export const DFPLAYER_SD = { x: 10.16, y: 8.6, w: 14.0, d: 15.2, h: 1.85 } as const;

/* ================================================================== G3MB-202P solid-state relay module */

/**
 * One-channel Omron G3MB-202P SSR module: 34 x 25 mm board, 25 mm tall over the relay (ProtoSupplies, CB
 * Electronics). Input header DC+, DC-, CH (active low) on the west edge; a two-way screw terminal for the AC load on
 * the east edge, its wire mouths facing east.
 */
export const SSR_G3MB: ModuleGeom = {
  key: 'ssr-g3mb',
  wMm: 34.0,
  dMm: 25.0,
  boardBottomMm: 1.8,
  mask: '#1f5fb8',
  rows: [row(['DC_P', 'DC_N', 'CH1'], 2.4, 12.5 - HEADER_PITCH_MM, 'y', { silk: ['DC+', 'DC-', 'CH1'], silkSide: 'e' })],
  holes: corners(34.0, 25.0, 2.6, 3.0),
};
/** The relay (SIP, standing), the terminal and the fuse, board mm; part positions not checked against a source. */
export const SSR_G3MB_LAYOUT = {
  relay: { x: 16.5, y: 12.5, w: 24.5, t: 5.8, h: 20.5 },
  terminal: { x: 30.6, y: 12.5 },
  fuse: { x: 22.5, y: 21.6 },
} as const;
export const SSR_LOAD_TERMINALS = ['A1', 'B1'] as const;
/** The load terminal's wire mouths (cm, part frame), north to south, as on the relay_1ch part. */
export function ssrTerminalTip(index: number): [number, number, number] {
  const g = SSR_G3MB;
  const L = SSR_G3MB_LAYOUT.terminal;
  const y = L.y + (index - 0.5) * 5.08;
  return [r4((L.x + 3.75 + 0.6 - g.wMm / 2) * MM), r4((g.boardBottomMm + PCB_T_MM + 3.4) * MM), r4((y - g.dMm / 2) * MM)];
}

/* ================================================================== Nokia 5110 LCD */

/**
 * Nokia 5110 LCD (PCD8544, 84 x 48 dots) on the common red board: 45.2 x 43.1 mm (Random Nerd Tutorials), four
 * 3 mm corner holes, the 8-pin row along the north edge in the order RST, CE, DC, DIN, CLK, VCC, BL, GND; the LCD in
 * its metal frame over the middle.
 */
export const NOKIA_PINS = ['RST', 'CE', 'DC', 'DIN', 'CLK', 'VCC', 'BL', 'GND'] as const;
export const NOKIA_5110: ModuleGeom = {
  key: 'nokia-5110',
  wMm: 45.2,
  dMm: 43.1,
  boardBottomMm: 1.8,
  mask: '#c0262d',
  rows: [row(NOKIA_PINS, (45.2 - 7 * HEADER_PITCH_MM) / 2, 2.4, 'x', { silk: ['RST', 'CE', 'DC', 'DIN', 'CLK', 'VCC', 'LIGHT', 'GND'], silkSide: 's' })],
  holes: corners(45.2, 43.1, 2.6, 3.0),
};
/** The LCD's metal frame and glass, board mm (centre, sizes); not checked against a drawing. */
export const NOKIA_LCD = { x: 22.6, y: 25.2, frameW: 41.0, frameD: 31.0, frameH: 4.2, glassW: 36.0, glassD: 25.0, viewW: 30.0, viewD: 20.0 } as const;

/* ================================================================== push-pull solenoid */

/**
 * JF-0530B push-pull solenoid, 5 V version: 30 x 16 x 15 mm steel frame, coil inside, a 6 mm plunger about 58 mm
 * long with its return spring and stop washer, 10 mm stroke (TinyTronics, Grobotronics listings of the 12 V model; the
 * frame is shared). Lying on its frame with the plunger along x; the two leads run south to bare ends.
 */
export const SOLENOID_JF0530B = {
  frameL: 30.0,
  frameW: 16.0,
  frameH: 15.0,
  sheetT: 1.0,
  plungerDia: 6.0,
  plungerL: 58.0,
  plungerOutX: -24.0,
  leadEndZMm: 26.0,
  leadPitchMm: 3.0,
} as const;
/** Bare end of a coil lead (either way round): 0 = red, 1 = black. */
export function solenoidLeadTip(index: number): [number, number, number] {
  const g = SOLENOID_JF0530B;
  return [r4((index === 0 ? -1 : 1) * (g.leadPitchMm / 2) * MM), r4(0.5 * MM), r4(g.leadEndZMm * MM)];
}

/* ================================================================== shared: screw terminals on a board edge */

/** A block of 5.08 mm screw-terminal cells (`screwTerminal` in the 3D kit): centre (board mm), the side its wire mouths face, ids in the kit's cell order once turned that way. */
export interface EdgeTerminal {
  readonly ids: readonly string[];
  readonly x: number;
  readonly y: number;
  readonly face: 'n' | 's' | 'e' | 'w';
}
const FACE_DIR = { n: [0, 0, -1], s: [0, 0, 1], e: [1, 0, 0], w: [-1, 0, 0] } as const;
/** The kit's turn for a block whose mouths face `face` (they face north unturned). */
export const TERMINAL_ROT = { n: 0, s: Math.PI, e: -Math.PI / 2, w: Math.PI / 2 } as const;

/** Board position (mm) of cell `i` of a block, as `screwTerminal` lays the cells out once turned to face `t.face`. */
export function terminalCellXY(t: EdgeTerminal, i: number): [number, number] {
  const o = (i - (t.ids.length - 1) / 2) * 5.08;
  if (t.face === 'n') return [t.x + o, t.y];
  if (t.face === 's') return [t.x - o, t.y];
  if (t.face === 'e') return [t.x, t.y + o];
  return [t.x, t.y - o];
}
/** A cell's wire mouth (cm, part frame), 0.6 mm in front of the block's face. */
export function edgeTerminalTip(g: ModuleGeom, t: EdgeTerminal, id: string): [number, number, number] {
  const i = t.ids.indexOf(id);
  if (i < 0) throw new Error(`${g.key}: no terminal ${id}`);
  const [cx, cy] = terminalCellXY(t, i);
  const d = FACE_DIR[t.face];
  return [r4((cx + d[0] * 4.35 - g.wMm / 2) * MM), r4((g.boardBottomMm + PCB_T_MM + 3.4) * MM), r4((cy + d[2] * 4.35 - g.dMm / 2) * MM)];
}
export function edgeTerminalDir(t: EdgeTerminal): [number, number, number] {
  const d = FACE_DIR[t.face];
  return [d[0], d[1], d[2]];
}

/* ================================================================== BTS7960 (IBT-2) */

/**
 * IBT-2 BTS7960 module: about 50 x 50 x 43 mm with the heatsink (robopro, The Engineering Projects), the red board
 * about 40 x 50 mm. The two BTS7960 chips sit on the underside against the finned aluminium heatsink, so on the bench
 * the module stands on its fins with the board on top. 8-pin header RPWM, LPWM, R_EN, L_EN, R_IS, L_IS, VCC, GND
 * (pin 1 RPWM, square pad; Jonkoping University notes), a 4-way terminal B-, B+, M+, M- from the capacitor end.
 */
export const BTS7960_HEADER = ['GND', 'VCC', 'L_IS', 'R_IS', 'L_EN', 'R_EN', 'LPWM', 'RPWM'] as const;
export const BTS7960_MODULE: ModuleGeom = {
  key: 'bts7960',
  wMm: 40.0,
  dMm: 50.0,
  boardBottomMm: 28.5,
  mask: '#b3262a',
  // pin 1 (RPWM) at the east end, so the row is listed west to east
  rows: [row(BTS7960_HEADER, 13.0, 46.5, 'x', { silkSide: 'n' })],
  holes: corners(40.0, 50.0, 2.6, 3.0),
};
export const BTS7960_TERMINAL: EdgeTerminal = { ids: ['B_N', 'B_P', 'M_P', 'M_N'], x: 40.0 - 3.75 - 0.4, y: 24.0, face: 'e' };
/** The heatsink under the board and the parts on top, board mm; positions not checked against a drawing. */
export const BTS7960_LAYOUT = {
  heatsink: { w: 50.0, d: 50.0, base: 4.0, fins: 10, finT: 1.5 },
  cap: { x: 29.0, y: 8.0, d: 10.0, h: 12.5 },
  buffer: { x: 21.0, y: 37.0 },
  chips: [{ x: 12.0, y: 18.0 }, { x: 26.0, y: 18.0 }],
} as const;

/* ================================================================== Cytron MDD10A */

/**
 * Cytron MDD10A Rev2.0: 84.5 x 62 mm, four 3 mm holes on a 78.74 x 55.88 mm rectangle (user's manual V2.0). The
 * six-way terminal (M1B, M1A, POWER +, POWER -, M2A, M2B) on the west short edge, the 5-way 2510 input header (GND,
 * PWM2, DIR2, PWM1, DIR1) and the four test buttons on the east side, all eight MOSFETs on the top without a heatsink.
 */
export const MDD10A_HEADER = ['GND', 'PWM2', 'DIR2', 'PWM1', 'DIR1'] as const;
export const MDD10A: ModuleGeom = {
  key: 'mdd10a',
  wMm: 84.5,
  dMm: 62.0,
  boardBottomMm: 1.8,
  mask: '#b3262a',
  rows: [row(MDD10A_HEADER, 80.0, 31.0 - 2 * HEADER_PITCH_MM, 'y', { silkSide: 'w' })],
  holes: [
    { x: 2.88, y: 3.06, d: 3.0 },
    { x: 81.62, y: 3.06, d: 3.0 },
    { x: 2.88, y: 58.94, d: 3.0 },
    { x: 81.62, y: 58.94, d: 3.0 },
  ],
};
/** Manual order 1-6 of the terminal; the cells run M1B (north) to M2B (south), which end is pin 1 not checked. */
export const MDD10A_TERMINAL_ORDER = ['M1B', 'M1A', 'POWER_P', 'POWER_N', 'M2A', 'M2B'] as const;
export const MDD10A_TERMINAL: EdgeTerminal = { ids: [...MDD10A_TERMINAL_ORDER].reverse(), x: 0.5 + 3.75, y: 31.0, face: 'w' };
/** Test buttons and their LEDs (board mm, north to south: M1A, M1B, M2A, M2B); positions read loosely off the manual's photo. */
export const MDD10A_BUTTONS = [
  { id: 'M1A', y: 9.0 },
  { id: 'M1B', y: 17.0 },
  { id: 'M2A', y: 45.0 },
  { id: 'M2B', y: 53.0 },
] as const;

/* ================================================================== 30 A brushless ESC */

/**
 * Generic 30 A multirotor ESC (SimonK firmware), 2-4S, 5 V 2 A linear BEC: 55 x 26 x 8 mm in blue heat-shrink, 16 AWG
 * leads (flyingtech listing). Lying flat with its length along x: battery leads and the servo lead leave the west end,
 * the three motor leads the east end, ending in 3.5 mm female bullets. The servo lead ends in a 3-pin JR plug.
 */
export const ESC_30A = {
  lenMm: 55.0,
  wMm: 26.0,
  hMm: 8.0,
  batEndXMm: -53.5,
  batZMm: [-6.0, -1.0],
  batR: 1.3,
  motorEndXMm: 56.5,
  bulletLenMm: 12.0,
  bulletR: 2.3,
  motorZMm: [-7.5, 0, 7.5],
  plug: { x: -44.0, z: 20.0, w: 7.8, h: 3.4, d: 14.0 },
} as const;
export const ESC_BATTERY = ['BAT_P', 'BAT_N'] as const;
export const ESC_MOTOR = ['MOT_A', 'MOT_B', 'MOT_C'] as const;
export const ESC_SERVO = ['SIG', 'BEC_5V', 'BEC_GND'] as const;
export function escBatteryTip(i: number): [number, number, number] {
  const g = ESC_30A;
  return [r4(g.batEndXMm * MM), r4(g.batR * MM), r4(g.batZMm[i]! * MM)];
}
export function escMotorTip(i: number): [number, number, number] {
  const g = ESC_30A;
  return [r4(g.motorEndXMm * MM), r4(g.bulletR * MM), r4(g.motorZMm[i]! * MM)];
}
/** The servo plug's sockets on its south face, west to east: signal, BEC +, BEC -. */
export function escServoTip(i: number): [number, number, number] {
  const p = ESC_30A.plug;
  return [r4((p.x + (i - 1) * HEADER_PITCH_MM) * MM), r4((p.h / 2) * MM), r4((p.z + p.d / 2) * MM)];
}

/* ================================================================== 40 mm fan */

/**
 * 4010 5 V brushless fan: 40 x 40 x 10 mm, four 3.5 mm holes 32 mm apart, seven blades, 0.14 A (Envistia 4010S; San
 * Ace 40 drawing for the holes). Lying flat, air drawn in at the top; the leads leave the south side to bare ends.
 */
export const FAN_4010 = { sizeMm: 40.0, hMm: 10.0, holeSpacingMm: 32.0, holeDiaMm: 3.5, boreDiaMm: 38.0, hubDiaMm: 15.0, blades: 7, leadXMm: 13.5, leadEndZMm: 38.0, leadPitchMm: 3.0 } as const;
/** Bare end of a lead: 0 = red (+), 1 = black (-). */
export function fanLeadTip(i: number): [number, number, number] {
  const g = FAN_4010;
  return [r4((g.leadXMm + (i === 0 ? -1 : 1) * (g.leadPitchMm / 2)) * MM), r4(0.5 * MM), r4(g.leadEndZMm * MM)];
}

/* ================================================================== mini submersible pump */

/**
 * JT-DC3W horizontal mini submersible pump, 3-5 V: 42.6 mm long, 22.7 mm round body, the outlet (7.5 mm outside, 4.7
 * mm bore) sticking out sideways to 38.5 mm overall width (Core Electronics, Thingbits, mikroelectron). Lying on its
 * side, the pump head east with the intake on its end face, the outlet pointing north, the leads out of the west end.
 */
export const PUMP_JTDC3W = { lenMm: 42.6, diaMm: 22.7, headLenMm: 12.0, outletOdMm: 7.5, outletIdMm: 4.7, outletReachMm: 26.55, outletLiftMm: 5.0, leadEndZMm: 24.0, leadPitchMm: 3.0 } as const;
/** Bare end of a lead: 0 = red (+), 1 = black (-). */
export function pumpLeadTip(i: number): [number, number, number] {
  const g = PUMP_JTDC3W;
  return [r4((-g.lenMm / 2 - 3.0 + (i === 0 ? -1 : 1) * (g.leadPitchMm / 2)) * MM), r4(0.5 * MM), r4(g.leadEndZMm * MM)];
}