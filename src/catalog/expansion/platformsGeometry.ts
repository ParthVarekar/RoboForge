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

/* ================================================================== controller boards (batch 2) */

/** Top of a pad a wire is soldered to (contact 'lead'), for through-hole pads without a header (cm, part frame). */
export function boardPadTip(g: ModuleGeom, x: number, y: number): [number, number, number] {
  return [r4((x - g.wMm / 2) * MM), r4((g.boardBottomMm + PCB_T_MM + 0.4) * MM), r4((y - g.dMm / 2) * MM)];
}

/** ESP32-S3-DevKitC-1 v1.1 (Espressif): 62.74 x 25.40 mm, 2 x 22 pins, the WROOM-1 antenna at the north end, two USB-C at the south end. */
export const S3_J1 = ['3V3', '3V3_2', 'RST', 'GPIO4', 'GPIO5', 'GPIO6', 'GPIO7', 'GPIO15', 'GPIO16', 'GPIO17', 'GPIO18', 'GPIO8', 'GPIO3', 'GPIO46', 'GPIO9', 'GPIO10', 'GPIO11', 'GPIO12', 'GPIO13', 'GPIO14', '5V', 'GND'] as const;
export const S3_J3 = ['GND_2', 'GPIO43', 'GPIO44', 'GPIO1', 'GPIO2', 'GPIO42', 'GPIO41', 'GPIO40', 'GPIO39', 'GPIO38', 'GPIO37', 'GPIO36', 'GPIO35', 'GPIO0', 'GPIO45', 'GPIO48', 'GPIO47', 'GPIO21', 'GPIO20', 'GPIO19', 'GND_3', 'GND_4'] as const;
const s3silk = (ids: readonly string[]) => ids.map((id) => (id.startsWith('GPIO') ? (id === 'GPIO43' ? 'TX' : id === 'GPIO44' ? 'RX' : id.slice(4)) : id.startsWith('GND') ? 'G' : id.replace(/_\d$/, '')));
export const ESP32_S3_DEVKITC: ModuleGeom = {
  key: 'esp32-s3-devkitc',
  wMm: 25.4,
  dMm: 62.74,
  boardBottomMm: 1.8,
  mask: '#141518',
  rows: [
    row(S3_J1, 1.27, 8.0, 'y', { silk: s3silk(S3_J1), silkSide: 'e' }),
    row(S3_J3, 24.13, 8.0, 'y', { silk: s3silk(S3_J3), silkSide: 'w' }),
  ],
};

/** ESP32-C3 SuperMini (V1601 silkscreen): 22.52 x 18 mm, 2 x 8 pins 15.24 mm apart, USB-C at the north end, ceramic antenna at the south end. */
export const C3_LEFT = ['GPIO5', 'GPIO6', 'GPIO7', 'GPIO8', 'GPIO9', 'GPIO10', 'GPIO20', 'GPIO21'] as const;
export const C3_RIGHT = ['5V', 'GND', '3V3', 'GPIO4', 'GPIO3', 'GPIO2', 'GPIO1', 'GPIO0'] as const;
export const ESP32_C3_SUPERMINI: ModuleGeom = {
  key: 'esp32-c3-supermini',
  wMm: 18.0,
  dMm: 22.52,
  boardBottomMm: 1.8,
  mask: '#17191c',
  rows: [
    // the top silkscreen names only 5V, G, 3.3, 0 and 21; the other numbers are on the underside
    row(C3_LEFT, 1.38, 2.37, 'y', { silk: ['', '', '', '', '', '', '', '21'], silkSide: 'e' }),
    row(C3_RIGHT, 16.62, 2.37, 'y', { silk: ['5V', 'G', '3.3', '', '', '', '', '0'], silkSide: 'w' }),
  ],
};

/** NodeMCU DevKit 1.0 "V2" (Amica, narrow): 48.5 x 26 mm, 2 x 15 pins 22.86 mm apart, ESP-12E at the north end, micro-USB at the south end. */
export const NODEMCU_LEFT = ['A0', 'RSV', 'RSV_2', 'SD3', 'SD2', 'SD1', 'CMD', 'SD0', 'CLK', 'GND', '3V3', 'EN', 'RST', 'GND_2', 'VIN'] as const;
export const NODEMCU_RIGHT = ['D0', 'D1', 'D2', 'D3', 'D4', '3V3_2', 'GND_3', 'D5', 'D6', 'D7', 'D8', 'RX', 'TX', 'GND_4', '3V3_3'] as const;
const plainSilk = (ids: readonly string[]) => ids.map((id) => id.replace(/_\d$/, '').replace(/^VIN$/, 'Vin'));
export const NODEMCU_V2: ModuleGeom = {
  key: 'nodemcu-v2',
  wMm: 26.0,
  dMm: 48.5,
  boardBottomMm: 1.8,
  mask: '#151619',
  rows: [
    row(NODEMCU_LEFT, 1.57, 6.47, 'y', { silk: plainSilk(NODEMCU_LEFT), silkSide: 'e' }),
    row(NODEMCU_RIGHT, 24.43, 6.47, 'y', { silk: plainSilk(NODEMCU_RIGHT), silkSide: 'w' }),
  ],
  holes: [
    { x: 2.7, y: 2.7, d: 3.0 },
    { x: 23.3, y: 2.7, d: 3.0 },
    { x: 2.7, y: 45.8, d: 3.0 },
    { x: 23.3, y: 45.8, d: 3.0 },
  ],
};

/** Wemos / LOLIN D1 mini v3 (ESP-12F, micro-USB, CH340): 34.2 x 25.6 mm, 2 x 8 pins 22.86 mm apart, antenna at the north end. */
export const D1_LEFT = ['RST', 'A0', 'D0', 'D5', 'D6', 'D7', 'D8', '3V3'] as const;
export const D1_RIGHT = ['TX', 'RX', 'D1', 'D2', 'D3', 'D4', 'GND', '5V'] as const;
export const WEMOS_D1_MINI: ModuleGeom = {
  key: 'wemos-d1-mini',
  wMm: 25.6,
  dMm: 34.2,
  boardBottomMm: 1.8,
  mask: '#1f5fae',
  rows: [
    row(D1_LEFT, 1.37, 13.97, 'y', { silk: plainSilk(D1_LEFT), silkSide: 'e' }),
    row(D1_RIGHT, 24.23, 13.97, 'y', { silk: ['TX', 'RX', 'D1', 'D2', 'D3', 'D4', 'G', '5V'], silkSide: 'w' }),
  ],
  holes: [
    { x: 2.5, y: 2.2, d: 2.0 },
    { x: 22.9, y: 2.2, d: 2.0 },
  ],
};

/** Arduino Pro Mini 5 V / 16 MHz (the common blue copy of SparkFun's layout): 33.02 x 17.78 mm, 2 x 12 side pins 15.24 mm apart, the 6-pin FTDI header at the north edge. */
export const PRO_MINI_LEFT = ['TXO', 'RXI', 'RST', 'GND', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9'] as const;
export const PRO_MINI_RIGHT = ['RAW', 'GND_2', 'RST_2', 'VCC', 'A3', 'A2', 'A1', 'A0', 'D13', 'D12', 'D11', 'D10'] as const;
export const PRO_MINI_FTDI = ['FTDI_BLK', 'FTDI_GND', 'FTDI_VCC', 'FTDI_RXI', 'FTDI_TXO', 'FTDI_GRN'] as const;
export const ARDUINO_PRO_MINI: ModuleGeom = {
  key: 'arduino-pro-mini',
  wMm: 17.78,
  dMm: 33.02,
  boardBottomMm: 1.8,
  mask: '#1b4f9c',
  rows: [
    row(PRO_MINI_FTDI, 2.54, 1.27, 'x', { silk: ['BLK', 'GND', 'VCC', 'RXI', 'TXO', 'GRN'], silkSide: 's' }),
    row(PRO_MINI_LEFT, 1.27, 3.81, 'y', { silk: PRO_MINI_LEFT.map((s) => s.replace(/^D/, '')), silkSide: 'e' }),
    row(PRO_MINI_RIGHT, 16.51, 3.81, 'y', { silk: ['RAW', 'GND', 'RST', 'VCC', 'A3', 'A2', 'A1', 'A0', '13', '12', '11', '10'], silkSide: 'w' }),
  ],
};
/** A4-A7 on plated holes inside the board with no header (a wire is soldered on); positions not checked against a source. */
export const PRO_MINI_INNER = [
  { id: 'A4', x: 5.08, y: 12.3 },
  { id: 'A5', x: 7.62, y: 12.3 },
  { id: 'A6', x: 10.16, y: 12.3 },
  { id: 'A7', x: 12.7, y: 12.3 },
] as const;

/** SparkFun Pro Micro 5 V / 16 MHz (ATmega32U4, micro-USB): 33.02 x 17.78 mm, 2 x 12 pins 15.24 mm apart, USB at the north end. */
export const PRO_MICRO_LEFT = ['TX', 'RX', 'GND', 'GND_2', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9'] as const;
export const PRO_MICRO_RIGHT = ['RAW', 'GND_3', 'RST', 'VCC', 'A3', 'A2', 'A1', 'A0', 'D15', 'D14', 'D16', 'D10'] as const;
export const ARDUINO_PRO_MICRO: ModuleGeom = {
  key: 'arduino-pro-micro',
  wMm: 17.78,
  dMm: 33.02,
  boardBottomMm: 1.8,
  mask: '#c0262d',
  rows: [
    row(PRO_MICRO_LEFT, 1.27, 3.81, 'y', { silk: ['TXO', 'RXI', 'GND', 'GND', '2', '3', '4', '5', '6', '7', '8', '9'], silkSide: 'e' }),
    row(PRO_MICRO_RIGHT, 16.51, 3.81, 'y', { silk: ['RAW', 'GND', 'RST', 'VCC', 'A3', 'A2', 'A1', 'A0', '15', '14', '16', '10'], silkSide: 'w' }),
  ],
};
