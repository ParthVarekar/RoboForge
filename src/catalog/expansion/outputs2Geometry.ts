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
