import { HEADER_PITCH_MM, MM, PCB_T_MM } from '../boardGeometry';
import { ARDUINO_UNO, RPI_PICO, SG90, row, type ModuleGeom } from '../moduleGeometry';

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

/* ================================================================== batch 3: Pico W, ESP-01S, ESP32-C6, LED strip, pan-tilt */

/**
 * Raspberry Pi Pico W (Rev3): the Pico's 21 x 51 x 1 mm board, 40 pins and four 2.1 mm holes (Raspberry Pi's
 * datasheet says the same pinout), with the CYW43439 under a shield can and the PCB antenna at the south end.
 */
export const PICO_W: ModuleGeom = { ...RPI_PICO, key: 'rpi-pico-w' };
/** The three SWD holes between the RP2040 and the shield can, SWCLK, GND, SWDIO from west to east (USB north); position not checked against a source. */
export const PICO_W_SWD = [
  { id: 'SWCLK', x: 7.96, y: 31.8 },
  { id: 'SWD_GND', x: 10.5, y: 31.8 },
  { id: 'SWDIO', x: 13.04, y: 31.8 },
] as const;
/** The shield can over the CYW43439 and the antenna area (the datasheet's 14 x 9 mm cut-out), board mm; can size and position not checked against a source. */
export const PICO_W_LAYOUT = {
  can: { x: 10.5, y: 37.8, w: 11.0, d: 9.2, h: 1.4 },
  antenna: { x0: 3.5, y0: 42.0, w: 14.0, d: 9.0 },
} as const;

/**
 * ESP-01S (Ai-Thinker): 24.7 x 14.4 mm (the drawing; the text says 24.6), PCB antenna at the north end, 2 x 4 header
 * at the south end at x 3.5-11.12 mm, rows y 20.66 and 23.2 mm. Pin names are printed only on the underside.
 */
export const ESP01S_INNER = ['GND', 'IO2', 'IO0', 'RX'] as const;
export const ESP01S_OUTER = ['TX', 'EN', 'RST', '3V3'] as const;
export const ESP01S: ModuleGeom = {
  key: 'esp01s',
  wMm: 14.4,
  dMm: 24.7,
  boardBottomMm: 1.8,
  mask: '#141518',
  cornerMm: 0.5,
  rows: [row(ESP01S_INNER, 3.5, 20.66, 'x'), row(ESP01S_OUTER, 3.5, 23.2, 'x')],
};

/**
 * ESP32-C6-DevKitC-1 v1.2 (Espressif): 51.8 x 25.4 mm, 2 x 16 pins 22.86 mm apart (1.27 mm in from each long edge), pin
 * 1 of each header at the module end; the WROOM-1 module's antenna end overhangs the north edge by 6.35 mm. Two USB-C
 * at the south end.
 */
export const C6_J1 = ['3V3', 'RST', 'GPIO4', 'GPIO5', 'GPIO6', 'GPIO7', 'GPIO0', 'GPIO1', 'GPIO8', 'GPIO10', 'GPIO11', 'GPIO2', 'GPIO3', '5V', 'GND', 'NC'] as const;
export const C6_J3 = ['GND_2', 'GPIO16', 'GPIO17', 'GPIO15', 'GPIO23', 'GPIO22', 'GPIO21', 'GPIO20', 'GPIO19', 'GPIO18', 'GPIO9', 'GND_3', 'GPIO13', 'GPIO12', 'GND_4', 'NC_2'] as const;
const c6silk = (ids: readonly string[]) => ids.map((id) => (id === 'GPIO16' ? 'TX' : id === 'GPIO17' ? 'RX' : id.startsWith('GPIO') ? id.slice(4) : id.startsWith('GND') ? 'G' : id.replace(/_\d$/, '')));
export const ESP32_C6_DEVKITC: ModuleGeom = {
  key: 'esp32-c6-devkitc',
  wMm: 25.4,
  dMm: 51.8,
  boardBottomMm: 1.8,
  mask: '#141518',
  rows: [
    // pin 1 2.0 mm from the north edge: not checked against a source
    row(C6_J1, 1.27, 2.0, 'y', { silk: c6silk(C6_J1), silkSide: 'e' }),
    row(C6_J3, 24.13, 2.0, 'y', { silk: c6silk(C6_J3), silkSide: 'w' }),
  ],
};
/** How far the module's antenna end reaches past the north edge, mm. */
export const C6_MODULE_OVERHANG_MM = 6.35;

/**
 * WS2812B LED strip, 60 LEDs per metre on a 10 mm white flexible board with adhesive tape underneath: a fixed segment
 * of `leds` LEDs cut at the copper pads. Every number of the strip and its six end pads comes from this one constant,
 * so a different fixed length is a change to `leds` only.
 */
export const WS2812_STRIP = {
  key: 'ws2812-strip',
  leds: 10,
  pitchMm: 1000 / 60,
  dMm: 10,
  thicknessMm: 0.25,
  tapeMm: 0.15,
  mask: '#f1f0ea',
  /** Pad rows across the strip, mm from the north edge: +5V, data, GND. */
  padY: { v: 1.9, d: 5.0, g: 8.1 },
  /** Pad centres measured in from each cut line, mm. */
  padInsetMm: 1.3,
} as const;
export const ws2812StripLength = (g = WS2812_STRIP): number => g.leds * g.pitchMm;
/** The six end pads: +5V, DIN, GND at the input (west) end, +5V, DOUT, GND at the output (east) end. */
export function ws2812StripPads(g = WS2812_STRIP): Array<{ id: string; x: number; y: number; silk: string }> {
  const xo = ws2812StripLength(g) - g.padInsetMm;
  const xi = g.padInsetMm;
  return [
    { id: '5V', x: xi, y: g.padY.v, silk: '+5V' },
    { id: 'DIN', x: xi, y: g.padY.d, silk: 'Din' },
    { id: 'GND', x: xi, y: g.padY.g, silk: 'GND' },
    { id: '5V_OUT', x: xo, y: g.padY.v, silk: '+5V' },
    { id: 'DOUT', x: xo, y: g.padY.d, silk: 'Do' },
    { id: 'GND_OUT', x: xo, y: g.padY.g, silk: 'GND' },
  ];
}
/** Top of a strip pad where a soldered wire's joint sits (cm, part frame). */
export function ws2812StripPadTip(x: number, y: number, g = WS2812_STRIP): [number, number, number] {
  return [r4((x - ws2812StripLength(g) / 2) * MM), r4((g.tapeMm + g.thicknessMm + 0.3) * MM), r4((y - g.dMm / 2) * MM)];
}

/**
 * Two-axis pan-tilt bracket (the common black nylon kit for SG90 servos) with both servos fitted. Base 37 x 33 x 3 mm
 * with four holes 30 x 26 mm apart, top plate 38 x 36 mm and 67 mm tall at zero tilt (Adafruit's listing for its kit;
 * Leobot's gives the same base); the other sizes are estimates. The pan servo stands in the base, shaft up; the tilt
 * servo lies on the pan servo's cradle with its shaft along +x; the top plate faces up. Each lead ends in a 3-pin plug
 * with a header adapter pointing east, like the `servo_sg90` part. All mm, y up from the bench, origin at the base centre.
 */
const PT_BASE_T = 3;
const PT_PLATE_T = 2.5;
/** Top of the round servo horn above the servo's case bottom. */
const PT_HORN_TOP = SG90.caseH + SG90.bossH + 3.2;
export const PAN_TILT = {
  base: { w: 37, d: 33, t: PT_BASE_T, holeDx: 30, holeDz: 26, holeD: 2.2 },
  hornTop: PT_HORN_TOP,
  plateT: PT_PLATE_T,
  /**
   * The tilt servo, lying on its side on the cradle screwed to the pan horn: case bottom at x `caseX`, the middle of
   * its width (the tilt axis) at height `axisY`, the case centre at z `caseZ` so its shaft is on z 0. The pan servo is
   * centred on the base, so the pan axis is at x -5.3.
   */
  tilt: {
    caseX: -16.65,
    axisY: PT_BASE_T + PT_HORN_TOP + PT_PLATE_T + SG90.bodyW / 2,
    caseZ: SG90.bodyL / 2 - SG90.shaftFromEnd,
  },
  top: { w: 38, d: 36, y: 64.5 },
  heightMm: 67,
  /** x where each plug's pins end, and each plug's centre z. */
  plugTipX: 48,
  plugZ: { PAN: -6.5, TILT: 6.5 },
} as const;
export const PAN_TILT_PLUGS = ['PAN', 'TILT'] as const;
/** Tip of pin `index` (0 GND, 1 V+, 2 signal) of a servo plug (cm, part frame). */
export function panTiltPinTip(plug: (typeof PAN_TILT_PLUGS)[number], index: number): [number, number, number] {
  return [r4(PAN_TILT.plugTipX * MM), r4(1.4 * MM), r4((PAN_TILT.plugZ[plug] + (index - 1) * HEADER_PITCH_MM) * MM)];
}

/* ================================================================== batch 4: Uno R4 WiFi, Blue Pill, Black Pill, Digispark */

/**
 * Arduino Uno R4 WiFi (ABX00087): the Uno R3's 68.58 x 53.34 mm outline, holes and female headers (Arduino's datasheet
 * gives the same pin list; the power header's first socket is BOOT where the R3 has NC), USB-C where the R3 has USB-B.
 */
export const ARDUINO_UNO_R4_WIFI: ModuleGeom = {
  ...ARDUINO_UNO,
  key: 'arduino-uno-r4-wifi',
  rows: ARDUINO_UNO.rows.map((r) => (r.ids.includes('NC') ? { ...r, ids: r.ids.map((id) => (id === 'NC' ? 'BOOT' : id)) } : r)),
};
/** The OFF header's holes (no header fitted): VRTC, OFF and GND, board mm; position and order not checked against a source. */
export const R4_OFF_HOLES = [
  { id: 'VRTC', x: 19.05, y: 50.8 },
  { id: 'OFF', x: 21.59, y: 50.8 },
  { id: 'OFF_GND', x: 24.13, y: 50.8 },
] as const;
/** Parts of the R4 WiFi, board mm; positions estimated, not checked against a source. */
export const R4_LAYOUT = {
  matrix: { x: 48.5, y: 29.0, cols: 12, rows: 8, pitch: 2.0 },
  esp: { x: 21.0, y: 22.5 },
  mcu: { x: 26.0, y: 40.0 },
  espHeader: { x: 12.0, y: 4.5 },
  qwiic: { x: 63.6, y: 33.5 },
} as const;

/** The STM32 pills' header labels as printed: the port letter and number without the P, G for ground, R for reset. */
const stmSilk = (ids: readonly string[]) =>
  ids.map((id) => (/^P[ABC]\d+$/.test(id) ? id.slice(1) : id.includes('GND') ? 'G' : id === 'NRST' ? 'R' : id === 'VBAT' ? 'VB' : id.includes('3V3') ? '3.3' : id === 'SWDIO' ? 'IO' : id === 'SWCLK' ? 'CLK' : id.replace(/_\d$/, '')));

/**
 * STM32F103C8T6 "Blue Pill": 53.0 x 22.5 mm (mcauser's notes; stm32-base says 53 x 23), 2 x 20 pins and a 4-pin SWD
 * header across the far end, micro-USB at the north end. Pin order from stm32-base.org; the row spacing (15.24 mm)
 * and the rows centred along the board are not checked against a drawing.
 */
export const BLUE_PILL_WEST = ['PB12', 'PB13', 'PB14', 'PB15', 'PA8', 'PA9', 'PA10', 'PA11', 'PA12', 'PA15', 'PB3', 'PB4', 'PB5', 'PB6', 'PB7', 'PB8', 'PB9', '5V', 'GND', '3V3'] as const;
export const BLUE_PILL_EAST = ['GND_2', 'GND_3', '3V3_2', 'NRST', 'PB11', 'PB10', 'PB1', 'PB0', 'PA7', 'PA6', 'PA5', 'PA4', 'PA3', 'PA2', 'PA1', 'PA0', 'PC15', 'PC14', 'PC13', 'VBAT'] as const;
export const PILL_SWD = ['SWD_3V3', 'SWDIO', 'SWCLK', 'SWD_GND'] as const;
export const BLUE_PILL: ModuleGeom = {
  key: 'stm32-blue-pill',
  wMm: 22.5,
  dMm: 53.0,
  boardBottomMm: 1.8,
  mask: '#1f4ea6',
  rows: [
    row(BLUE_PILL_WEST, 3.63, 2.37, 'y', { silk: stmSilk(BLUE_PILL_WEST), silkSide: 'e' }),
    row(BLUE_PILL_EAST, 18.87, 2.37, 'y', { silk: stmSilk(BLUE_PILL_EAST), silkSide: 'w' }),
    // the SWD header across the south end; which end is 3.3 V is not checked against a source
    row(PILL_SWD, 7.44, 51.7, 'x', { silk: stmSilk(PILL_SWD), silkSide: 'n' }),
  ],
};
/** The BOOT0 and BOOT1 jumper headers (1 x 3 each, along y) and the reset button, board mm; positions not checked. */
export const BLUE_PILL_LAYOUT = { boot: { x: [9.98, 12.52], y: 10.6 }, reset: [11.25, 20.0] as const, mcu: [11.25, 30.0] as const } as const;

/**
 * WeAct "Black Pill" STM32F411CEU6 v3.1: 52.81 x 20.78 mm (stm32-base, mcauser), 2 x 20 pins, SWD across the far
 * end, USB-C at the north end. Pin order from WeAct's drawing as published by mokxi.com and olerast.com; the row
 * spacing (15.24 mm) and the rows centred along the board are not checked against the drawing.
 */
export const BLACK_PILL_WEST = ['PB12', 'PB13', 'PB14', 'PB15', 'PA8', 'PA9', 'PA10', 'PA11', 'PA12', 'PA15', 'PB3', 'PB4', 'PB5', 'PB6', 'PB7', 'PB8', 'PB9', '5V', 'GND', '3V3'] as const;
export const BLACK_PILL_EAST = ['5V_2', 'GND_2', '3V3_2', 'PB10', 'PB2', 'PB1', 'PB0', 'PA7', 'PA6', 'PA5', 'PA4', 'PA3', 'PA2', 'PA1', 'PA0', 'NRST', 'PC15', 'PC14', 'PC13', 'VBAT'] as const;
export const BLACK_PILL: ModuleGeom = {
  key: 'stm32-black-pill',
  wMm: 20.78,
  dMm: 52.81,
  boardBottomMm: 1.8,
  mask: '#17181b',
  rows: [
    row(BLACK_PILL_WEST, 2.77, 2.275, 'y', { silk: stmSilk(BLACK_PILL_WEST), silkSide: 'e' }),
    row(BLACK_PILL_EAST, 18.01, 2.275, 'y', { silk: stmSilk(BLACK_PILL_EAST), silkSide: 'w' }),
    row(PILL_SWD, 6.58, 51.5, 'x', { silk: stmSilk(PILL_SWD), silkSide: 'n' }),
  ],
};

/**
 * Digispark (the Digistump layout, ATtiny85): 26.5 x 19.0 mm including the 9.0 x 12.03 mm USB-A plug at the west end,
 * which is the board itself with four gold fingers (sizes from the Digistump Eagle file, via olerast.com). P5 to P0
 * down the east edge and 5V, GND, VIN along the south edge are bare holes: a wire or a header is soldered in. Hole
 * positions are not checked against the Eagle file.
 */
export const DIGISPARK: ModuleGeom = {
  key: 'digispark',
  wMm: 26.5,
  dMm: 19.0,
  boardBottomMm: 0.6,
  mask: '#1f4fa0',
  rows: [],
  outline: [
    [0, 3.485],
    [9.0, 3.485],
    [9.0, 0],
    [26.5, 0],
    [26.5, 19.0],
    [9.0, 19.0],
    [9.0, 15.515],
    [0, 15.515],
  ],
};
export const DIGISPARK_HOLES = [
  ...['P5', 'P4', 'P3', 'P2', 'P1', 'P0'].map((id, i) => ({ id, x: 25.0, y: 2.15 + i * 2.54 })),
  ...['5V', 'GND', 'VIN'].map((id, i) => ({ id, x: 11.0 + i * 2.54, y: 17.4 })),
] as const;

/* ================================================================== batch 5: Teensy 4.0, Raspberry Pi 4, mecanum wheels, RPLIDAR A1 */

/**
 * PJRC Teensy 4.0: 35.56 x 17.78 mm (1.4 x 0.7 in), 2 x 14 pins 15.24 mm apart from 1.27 mm in, micro-USB at the north
 * end (PJRC's pinout card). The 16 pads on the underside (pins 24-33, VBAT, On/Off, Program, USB host, SD) are not
 * drawn: the board lies on them.
 */
export const TEENSY_LEFT = ['GND', 'D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12'] as const;
export const TEENSY_RIGHT = ['VIN', 'GND_2', '3V3', 'D23', 'D22', 'D21', 'D20', 'D19', 'D18', 'D17', 'D16', 'D15', 'D14', 'D13'] as const;
export const TEENSY_40: ModuleGeom = {
  key: 'teensy-40',
  wMm: 17.78,
  dMm: 35.56,
  boardBottomMm: 1.8,
  mask: '#1f7a44',
  rows: [
    row(TEENSY_LEFT, 1.27, 1.27, 'y', { silk: TEENSY_LEFT.map((id) => id.replace(/^D/, '')), silkSide: 'e' }),
    row(TEENSY_RIGHT, 16.51, 1.27, 'y', { silk: ['VIN', 'GND', '3.3V', ...TEENSY_RIGHT.slice(3).map((id) => id.replace(/^D/, ''))], silkSide: 'w' }),
  ],
};

/**
 * Raspberry Pi 4 Model B: 85 x 56 mm, 3 mm corners, four 2.7 mm holes on 58 x 49 mm 3.5 mm in from the west and long
 * edges, the 40-pin header centred 32.5 mm from the west edge on the north hole line (Raspberry Pi's mechanical drawing,
 * as re-keyed by xemstudio.com and boxyourcircuit.com). Pin 1 is at the west end of the inner row; odd pins inner, even
 * pins on the edge row. USB and Ethernet on the east edge, USB-C, two micro-HDMI and the A/V jack on the south edge.
 */
const PI_PINS = [
  '3V3', '5V', 'GPIO2', '5V_2', 'GPIO3', 'GND', 'GPIO4', 'GPIO14', 'GND_2', 'GPIO15',
  'GPIO17', 'GPIO18', 'GPIO27', 'GND_3', 'GPIO22', 'GPIO23', '3V3_2', 'GPIO24', 'GPIO10', 'GND_4',
  'GPIO9', 'GPIO25', 'GPIO11', 'GPIO8', 'GND_5', 'GPIO7', 'GPIO0', 'GPIO1', 'GPIO5', 'GND_6',
  'GPIO6', 'GPIO12', 'GPIO13', 'GND_7', 'GPIO19', 'GPIO16', 'GPIO26', 'GPIO20', 'GND_8', 'GPIO21',
] as const;
/** Header pin number (1-40) of each pin id. */
export const PI_PIN_NUMBER: Record<string, number> = Object.fromEntries(PI_PINS.map((id, i) => [id, i + 1]));
export const PI_ODD = PI_PINS.filter((_, i) => i % 2 === 0);
export const PI_EVEN = PI_PINS.filter((_, i) => i % 2 === 1);
export const RPI_4B: ModuleGeom = {
  key: 'rpi-4b',
  wMm: 85,
  dMm: 56,
  boardBottomMm: 2.0,
  mask: '#1a7340',
  cornerMm: 3.0,
  rows: [row(PI_ODD, 32.5 - 9.5 * 2.54, 3.5 + 1.27, 'x'), row(PI_EVEN, 32.5 - 9.5 * 2.54, 3.5 - 1.27, 'x')],
  holes: [
    { x: 3.5, y: 3.5, d: 2.7 },
    { x: 61.5, y: 3.5, d: 2.7 },
    { x: 3.5, y: 52.5, d: 2.7 },
    { x: 61.5, y: 52.5, d: 2.7 },
  ],
};
/**
 * Connector and chip centres on the Pi 4, board mm (y from the north edge): the edge connectors and the SoC from the
 * drawing; the overhang past the east edge, which stack is USB 3, and every other part are estimates.
 */
export const RPI_4B_LAYOUT = {
  eastOverhangMm: 2.9,
  eth: { y: 56 - 45.75, h: 13.5 },
  usbMid: { y: 56 - 27, h: 16.0 },
  usbSouth: { y: 56 - 9, h: 16.0 },
  usbC: 11.2,
  hdmi: [26.0, 39.5],
  av: 54.0,
  dsi: { x: 4.0, y: 28.0 },
  csi: { x: 46.5, y: 56 - 11.5 },
  soc: { x: 29.25, y: 56 - 32.5 },
} as const;

/**
 * A 60 mm mecanum wheel pair, one left-hand and one right-hand: 31 mm wide, eight rollers 30 mm long between two
 * aluminium plates, rollers at 45 degrees to the axle (the common aluminium design sold by Nexus Robot, Seeed and
 * Mecawheel). Axles along x, the wheels standing on the bench side by side.
 */
export const MECANUM_60 = {
  diameterMm: 60,
  widthMm: 31,
  rollers: 8,
  rollerLenMm: 30,
  /** Largest roller radius, at its middle; the roller axes sit this far inside the 30 mm outer radius. */
  rollerMaxRMm: 6,
  plateRMm: 22,
  plateGapMm: 25,
  hubRMm: 7,
  /** Gap between the two wheels on the bench. */
  gapMm: 9,
} as const;
/** x of the left-hand and right-hand wheel centres, mm. */
export const MECANUM_WHEEL_X = { left: -(MECANUM_60.widthMm + MECANUM_60.gapMm) / 2, right: (MECANUM_60.widthMm + MECANUM_60.gapMm) / 2 } as const;
/**
 * A roller's barrel profile, (radius, position along its axis) in mm: the radius that keeps its surface on the
 * wheel's 30 mm outer radius at 45 degrees, from the middle out to the ends.
 */
export function mecanumRollerProfile(steps = 8, g = MECANUM_60): Array<[number, number]> {
  const R = g.diameterMm / 2;
  const rc = R - g.rollerMaxRMm;
  const half = g.rollerLenMm / 2;
  const out: Array<[number, number]> = [];
  for (let i = -steps; i <= steps; i += 1) {
    const s = (half * i) / steps;
    out.push([R - Math.hypot(rc, s * Math.SQRT1_2), s]);
  }
  return out;
}

/**
 * Slamtec RPLIDAR A1 (A1M8): 96.8 x 70.3 x 55 mm, 170 g (Slamtec's spec page). The round scanner head sits over the
 * west end of the base, the belt motor at the east end. Its two small connectors (PH1.25) are drawn as one cable to a
 * 7-pin plug with a header adapter pointing east, pins in the order of Slamtec's kit drawing. Mm, origin at the base
 * centre; head and base sizes other than the overall ones are estimates.
 */
export const RPLIDAR_A1 = {
  lengthMm: 96.8,
  widthMm: 70.3,
  heightMm: 55,
  headX: -96.8 / 2 + 70.3 / 2,
  headDiaMm: 64,
  baseTopMm: 20,
  motorX: 36,
  plugTipX: 78,
  pins: ['TX', 'RX', 'VCC_5V', 'GND', 'GND_MOTO', 'CTRL_MOTO', '5V_MOTO'],
} as const;
/** Tip of plug pin `index` (cm, part frame): seven pins 2.54 mm apart across z. */
export function rplidarPinTip(index: number): [number, number, number] {
  return [r4(RPLIDAR_A1.plugTipX * MM), r4(1.4 * MM), r4((index - 3) * HEADER_PITCH_MM * MM)];
}
