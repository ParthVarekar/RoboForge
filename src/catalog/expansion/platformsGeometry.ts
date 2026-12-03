import { HEADER_PITCH_MM, MM, PCB_T_MM } from '../boardGeometry';
import { row, type ModuleGeom } from '../moduleGeometry';

/**
 * Lane A of the parts expansion (platforms and new infrastructure); see docs/PARTS_BUILD_PLAN.md. Only lane A edits this file.
 * Real dimensions and pin positions of this lane's parts: one geometry constant and pin-tip function per part, read by
 * both the catalog (`./platforms.ts`) and the 3D builders, so a wire always lands on the drawn pin. Conventions as in
 * `catalog/moduleGeometry.ts` (millimetres here, centimetres in the pin tips; x from the left edge, y from the north
 * edge; origin at the board centre on the bench). Sources and the numbers not checked against a source:
 * docs/05_COMPONENT_REFERENCE.md, "Expansion lane A: platforms".
 */

const r4 = (v: number) => Number(v.toFixed(4));

/* ================================================================== solderless breadboards */

export interface BreadboardGeom {
  key: string;
  /** Length (along the columns), width and height of the body, mm. */
  wMm: number;
  dMm: number;
  hMm: number;
  /** Numbered columns in the terminal area (each one is two strips of five: A-E and F-J). */
  columns: number;
  /** Holes in each of the four rails (groups of five with one empty place between groups). */
  railHoles: number;
  /** x of the first rail hole measured from column 1, mm. */
  railStartMm: number;
  /** Whether each rail runs the whole length as one strip (true on the BB830 and BB400). */
  railsJoined: boolean;
}

/**
 * Hole rows across the board, mm from the centre line (north negative): the four rails (TP = north +, TN = north -,
 * BP = south +, BN = south -), and the terminal rows J to F north of the centre channel and E to A south of it. Rows F
 * and E are 7.62 mm apart (a DIP-300 chip straddles the channel); each rail row sits 6.35 mm out from the nearest
 * terminal row.
 */
export const BREADBOARD_ROWS = {
  TP: -22.86,
  TN: -20.32,
  J: -13.97,
  I: -11.43,
  H: -8.89,
  G: -6.35,
  F: -3.81,
  E: 3.81,
  D: 6.35,
  C: 8.89,
  B: 11.43,
  A: 13.97,
  BP: 20.32,
  BN: 22.86,
} as const;
export const TERMINAL_ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'] as const;
export const RAILS = ['TP', 'TN', 'BP', 'BN'] as const;
export type RailKey = (typeof RAILS)[number];
export const RAIL_NAMES: Record<RailKey, string> = { TP: 'north + rail', TN: 'north - rail', BP: 'south + rail', BN: 'south - rail' };
/** Width of the centre channel's groove, mm (a V-shaped valley about 2 mm wide). */
export const BREADBOARD_CHANNEL_MM = 2.0;

/** BusBoard BB830: 830 tie-points, 165.1 x 54.6 x 8.5 mm, 63 columns, four 50-hole rails that run the full length. */
export const BREADBOARD_830: BreadboardGeom = {
  key: 'breadboard-830',
  wMm: 165.1,
  dMm: 54.6,
  hMm: 8.5,
  columns: 63,
  railHoles: 50,
  railStartMm: 2 * HEADER_PITCH_MM,
  railsJoined: true,
};

/** BusBoard BB400: 400 tie-points, 83.82 x 54.3 x 8.5 mm, 30 columns, four 25-hole rails that run the full length. */
export const BREADBOARD_400: BreadboardGeom = {
  key: 'breadboard-400',
  wMm: 83.82,
  dMm: 54.3,
  hMm: 8.5,
  columns: 30,
  railHoles: 25,
  railStartMm: HEADER_PITCH_MM / 2,
  railsJoined: true,
};

/** x of a terminal column (1-based) from the west end, mm: the columns are centred along the board. */
export function breadboardColumnX(g: BreadboardGeom, column: number): number {
  return (g.wMm - (g.columns - 1) * HEADER_PITCH_MM) / 2 + (column - 1) * HEADER_PITCH_MM;
}

/** x of a rail hole (1-based) from the west end, mm. */
export function breadboardRailX(g: BreadboardGeom, hole: number): number {
  const group = Math.floor((hole - 1) / 5);
  const k = (hole - 1) % 5;
  return breadboardColumnX(g, 1) + g.railStartMm + (group * 6 + k) * HEADER_PITCH_MM;
}

export interface BreadboardHole {
  id: string;
  /** Board mm: x from the west end, y from the north edge. */
  x: number;
  y: number;
  rail?: RailKey;
  row?: (typeof TERMINAL_ROWS)[number];
  /** Column (terminal holes) or hole number along the rail (rail holes), 1-based. */
  n: number;
}

/** Every hole of a breadboard: the terminal holes column by column (A1..J1, A2..J2, ...), then the four rails. */
export function breadboardHoles(g: BreadboardGeom): BreadboardHole[] {
  const out: BreadboardHole[] = [];
  const y = (k: keyof typeof BREADBOARD_ROWS) => g.dMm / 2 + BREADBOARD_ROWS[k];
  for (let c = 1; c <= g.columns; c += 1) {
    for (const r of TERMINAL_ROWS) out.push({ id: `${r}${c}`, x: breadboardColumnX(g, c), y: y(r), row: r, n: c });
  }
  for (const rail of RAILS) {
    for (let i = 1; i <= g.railHoles; i += 1) out.push({ id: `${rail}${i}`, x: breadboardRailX(g, i), y: y(rail), rail, n: i });
  }
  return out;
}

/** Where a wire's male pin enters a hole: the top face over the hole (cm, part frame). */
export function breadboardHoleTip(g: BreadboardGeom, h: { x: number; y: number }): [number, number, number] {
  return [r4((h.x - g.wMm / 2) * MM), r4(g.hMm * MM), r4((h.y - g.dMm / 2) * MM)];
}

/** The strips the board joins inside: each column's A-E and F-J, and each rail along its length. */
export function breadboardStrips(g: BreadboardGeom): string[][] {
  const out: string[][] = [];
  for (let c = 1; c <= g.columns; c += 1) {
    out.push(['A', 'B', 'C', 'D', 'E'].map((r) => `${r}${c}`));
    out.push(['F', 'G', 'H', 'I', 'J'].map((r) => `${r}${c}`));
  }
  for (const rail of RAILS) out.push(Array.from({ length: g.railHoles }, (_, i) => `${rail}${i + 1}`));
  return out;
}

/* ================================================================== MB102 breadboard power supply */

/**
 * YwRobot MB102 (MB V2) breadboard power supply, 53 x 35 mm. Its long side spans a breadboard: the pins underneath
 * plug into the north rails at the west end and the south rails at the east end. On the bench it stands on those pins.
 * The wiring points are the 2 x 4 output header on top (one row of GND, one of 3.3 V, 3.3 V, 5 V, 5 V) and the DC jack
 * input. DC jack and USB-A face north.
 */
export const MB102_PSU: ModuleGeom = {
  key: 'mb102-psu',
  wMm: 53,
  dMm: 35,
  // a 2.5 mm spacer and 6 mm of pin under the board
  boardBottomMm: 8.5,
  mask: '#b3241f',
  cornerMm: 1.0,
  rows: [
    row(['GND', 'GND_2', 'GND_3', 'GND_4'], 22.69, 26.0, 'x', { silk: ['G', 'G', 'G', 'G'], silkSide: 'n' }),
    row(['3V3', '3V3_2', '5V', '5V_2'], 22.69, 28.54, 'x', { silk: ['3V3', '3V3', '5V', '5V'], silkSide: 's' }),
  ],
  holes: [
    { x: 2.6, y: 2.6, d: 2.0 },
    { x: 50.4, y: 2.6, d: 2.0 },
  ],
};

/** Parts on the MB102, board mm (x from the west end, y from the north edge). */
export const MB102_LAYOUT = {
  jack: [9.5, 7.0] as const,
  usb: [27.0, 7.0] as const,
  switch: [44.0, 6.2] as const,
  led: [44.0, 12.6] as const,
  reg5: [16.5, 19.6] as const,
  reg33: [29.0, 19.6] as const,
  /** The 1 x 3 voltage selectors (5V / OFF / 3V3 along y), one per side. */
  selectors: [
    [9.5, 23.0],
    [43.5, 23.0],
  ] as const,
  /** Pins under the board, in two sets per end: (x, y) pairs; the west end feeds the north rails, the east end the south rails. */
  railPins: [
    [3.64, 24.0], [6.18, 24.0], [3.64, 31.62], [6.18, 31.62],
    [46.82, 24.0], [49.36, 24.0], [46.82, 31.62], [49.36, 31.62],
  ] as const,
};
/** Height of the DC jack's centre pin above the board top, mm (see `barrelJack` in viewport/kit/thruhole.ts). */
export const MB102_JACK_CENTRE_MM = 6.5;

/** The DC jack input as wiring points (a barrel-plug lead): the centre pin (+) and the sleeve (-), at the jack's mouth. */
export function mb102JackTip(which: 'pos' | 'neg'): [number, number, number] {
  const g = MB102_PSU;
  const [jx] = MB102_LAYOUT.jack;
  const x = jx + (which === 'neg' ? 2.2 : 0);
  const y = g.boardBottomMm + PCB_T_MM + MB102_JACK_CENTRE_MM - (which === 'neg' ? 1.2 : 0);
  return [r4((x - g.wMm / 2) * MM), r4(y * MM), r4((-0.4 - g.dMm / 2) * MM)];
}
