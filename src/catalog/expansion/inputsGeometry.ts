import { HCSR04, HEADER_PITCH_MM, MM, PCB_T_MM } from '../boardGeometry';
import { A4988_MODULE, AXIAL_LEAD_END, corners, row, type ModuleGeom } from '../moduleGeometry';
import type { Vec3 } from '../../schema/projectSchema';

/**
 * Lane D of the parts expansion (inputs, communication, logic and small drivers); see docs/PARTS_BUILD_PLAN.md. Only lane D edits this file.
 * Real dimensions and pin positions of this lane's parts: one geometry constant and pin-tip function per part, read by
 * both the catalog (`./inputs.ts`) and the 3D builders, so a wire always lands on the drawn pin. Conventions as in
 * `catalog/moduleGeometry.ts` (millimetres here, centimetres in the pin tips; x from the left edge, y from the north
 * edge; origin at the board centre on the bench).
 */

const round4 = (v: number): number => Number(v.toFixed(4));

/* ================================================================== Batch 1 */

/** 220 ohm 1/4 W axial carbon-film resistor: 6.3 x 2.3 mm body, leads trimmed to +-AXIAL_LEAD_END. */
export const RESISTOR_220 = {
  bodyLenMm: 6.3,
  capRadiusMm: 1.17,
  waistRadiusMm: 1.0,
  leadRadiusMm: 0.3,
  leadEndCm: AXIAL_LEAD_END,
} as const;

export function resistor220Tip(side: 'A' | 'B'): Vec3 {
  return [side === 'A' ? -RESISTOR_220.leadEndCm : RESISTOR_220.leadEndCm, round4(RESISTOR_220.capRadiusMm * MM), 0];
}

/** 1N5819 Schottky barrier diode (DO-41 / DO-204AL): 5.2 x 2.7 mm black body, grey cathode band at +x. */
export const DIODE_1N5819 = {
  bodyLenMm: 5.2,
  bodyRadiusMm: 1.35,
  leadRadiusMm: 0.4,
  bandWidthMm: 0.9,
  bandOffsetMm: 1.75,
  leadEndCm: AXIAL_LEAD_END,
} as const;

export function diode1n5819Tip(side: 'A' | 'K'): Vec3 {
  return [side === 'A' ? -DIODE_1N5819.leadEndCm : DIODE_1N5819.leadEndCm, round4(DIODE_1N5819.bodyRadiusMm * MM), 0];
}

/**
 * 4-channel bi-directional BSS138 logic level shifter (SparkFun BOB-12009 layout):
 * 16.05 x 13.33 mm red PCB, two 1 x 6 rows along X at 2.54 mm pitch, 10.16 mm (0.400") row spacing.
 */
export const LEVEL_SHIFTER_4CH: ModuleGeom = {
  key: 'level-shifter-4ch',
  wMm: 16.05,
  dMm: 13.33,
  boardBottomMm: 1.8,
  mask: '#b3262a',
  cornerMm: 0.6,
  rows: [
    row(['HV1', 'HV2', 'HV', 'GND_HV', 'HV3', 'HV4'], 1.675, 1.585, 'x', {
      silk: ['HV1', 'HV2', 'HV', 'GND', 'HV3', 'HV4'],
      silkSide: 's',
    }),
    row(['LV1', 'LV2', 'LV', 'GND_LV', 'LV3', 'LV4'], 1.675, 11.745, 'x', {
      silk: ['LV1', 'LV2', 'LV', 'GND', 'LV3', 'LV4'],
      silkSide: 'n',
    }),
  ],
};

/**
 * TI SN74HC595N 8-bit shift register in loose PDIP-16 (N / R-PDIP-T16):
 * 19.31 x 6.35 x 3.3 mm body seated 1.6 mm above the bench, 7.62 mm row spacing, 2.54 mm pitch,
 * loose legs splayed outward to +-5.0 mm at y = 0.35 mm for soldered leads.
 */
export const SHIFT_REG_74HC595 = {
  pins: 16,
  bodyLenMm: 19.31,
  bodyWidthMm: 6.35,
  bodyHeightMm: 3.3,
  liftMm: 1.6,
  rowSpacingMm: 7.62,
  pitchMm: HEADER_PITCH_MM,
  footXMm: 5.0,
  footYMm: 0.35,
  /** West row (pins 1-8, north to south), notch facing north (-Z). */
  westPins: [
    ['QB', 'QB (Bit 1 Out, Pin 1)'],
    ['QC', 'QC (Bit 2 Out, Pin 2)'],
    ['QD', 'QD (Bit 3 Out, Pin 3)'],
    ['QE', 'QE (Bit 4 Out, Pin 4)'],
    ['QF', 'QF (Bit 5 Out, Pin 5)'],
    ['QG', 'QG (Bit 6 Out, Pin 6)'],
    ['QH', 'QH (Bit 7 Out, Pin 7)'],
    ['GND', 'GND (Pin 8)'],
  ] as const,
  /** East row (pins 16-9, north to south). */
  eastPins: [
    ['VCC', 'VCC (2.0-6.0 V, Pin 16)'],
    ['QA', 'QA (Bit 0 Out, Pin 15)'],
    ['SER', 'SER (Serial Data In, Pin 14)'],
    ['OE', 'OE (Output Enable, Active Low, Pin 13)'],
    ['RCLK', 'RCLK (Latch Clock, Pin 12)'],
    ['SRCLK', 'SRCLK (Shift Clock, Pin 11)'],
    ['SRCLR', 'SRCLR (Master Clear, Active Low, Pin 10)'],
    ['QH_PRIME', "QH' (Serial Cascade Out, Pin 9)"],
  ] as const,
} as const;

export function shiftReg595Tip(side: 'west' | 'east', rowIndex: number): Vec3 {
  const zMm = (rowIndex - (SHIFT_REG_74HC595.pins / 2 - 1) / 2) * SHIFT_REG_74HC595.pitchMm;
  const xMm = side === 'west' ? -SHIFT_REG_74HC595.footXMm : SHIFT_REG_74HC595.footXMm;
  return [round4(xMm * MM), round4(SHIFT_REG_74HC595.footYMm * MM), round4(zMm * MM)];
}

/**
 * ADS1115 16-bit 4-channel I2C ADC breakout (generic blue GY-ADS1115 / HW-198 10-pin):
 * 28.0 x 17.0 mm blue PCB, two 2.5 mm mounting holes near north corners, 1 x 10 header along south edge.
 */
export const ADC_ADS1115: ModuleGeom = {
  key: 'adc-ads1115',
  wMm: 28.0,
  dMm: 17.0,
  boardBottomMm: 1.8,
  mask: '#1d55b0',
  cornerMm: 0.8,
  rows: [
    row(['VDD', 'GND', 'SCL', 'SDA', 'ADDR', 'ALRT', 'A0', 'A1', 'A2', 'A3'], 2.57, 14.8, 'x', {
      silkSide: 'n',
    }),
  ],
  holes: [
    { x: 3.0, y: 3.0, d: 2.5 },
    { x: 25.0, y: 3.0, d: 2.5 },
  ],
};


/* ================================================================== Batch 2 */

/** Pololu DRV8825 stepper carrier (purple): shares A4988_MODULE's 15.24 x 20.32 mm footprint and 12.7 mm row spacing. */
export const DRV8825_MODULE: ModuleGeom = {
  key: 'drv8825',
  wMm: A4988_MODULE.wMm,
  dMm: A4988_MODULE.dMm,
  boardBottomMm: A4988_MODULE.boardBottomMm,
  mask: '#5b2d91',
  rows: [
    row(['EN', 'M0', 'M1', 'M2', 'RST', 'SLP', 'STEP', 'DIR'], 1.27, 1.27, 'y', { silkSide: 'e' }),
    row(['VMOT', 'GND', 'B2', 'B1', 'A1', 'A2', 'FAULT', 'GND_2'], 13.97, 1.27, 'y', {
      silk: ['VMOT', 'GND', 'B2', 'B1', 'A1', 'A2', 'FLT', 'GND'],
      silkSide: 'w',
    }),
  ],
};

/** TMC2209 SilentStepStick (black): shares A4988_MODULE's 15.24 x 20.32 mm footprint and 12.7 mm row spacing. */
export const TMC2209_MODULE: ModuleGeom = {
  key: 'tmc2209',
  wMm: A4988_MODULE.wMm,
  dMm: A4988_MODULE.dMm,
  boardBottomMm: A4988_MODULE.boardBottomMm,
  mask: '#18191c',
  rows: [
    row(['EN', 'MS1', 'MS2', 'CLK', 'UART', 'PDN', 'STEP', 'DIR'], 1.27, 1.27, 'y', { silkSide: 'e' }),
    row(['VM', 'GND', '2B', '2A', '1A', '1B', 'VIO', 'GND_2'], 13.97, 1.27, 'y', {
      silk: ['VM', 'GND', '2B', '2A', '1A', '1B', 'VIO', 'GND'],
      silkSide: 'w',
    }),
  ],
};

/** L9110S dual H-bridge motor driver module (blue): 29 x 23 mm, south 6-pin header, north dual 2-pin screw terminals. */
export const L9110S_MODULE: ModuleGeom = {
  key: 'l9110s',
  wMm: 29.0,
  dMm: 23.0,
  boardBottomMm: 1.8,
  mask: '#1d55b0',
  rows: [
    row(['B_1A', 'B_1B', 'GND', 'VCC', 'A_1A', 'A_1B'], 8.15, 20.5, 'x', {
      silk: ['B-1A', 'B-1B', 'GND', 'VCC', 'A-1A', 'A-1B'],
      silkSide: 'n',
    }),
  ],
  holes: [
    { x: 2.4, y: 11.2, d: 2.8 },
    { x: 26.6, y: 11.2, d: 2.8 },
    { x: 2.4, y: 20.6, d: 2.8 },
    { x: 26.6, y: 20.6, d: 2.8 },
  ],
};

/** North screw-terminal entries of L9110S: two 2-way 5.08 mm blocks centred at x = 9.35 and 19.65, y = 4.2 mm. */
export const L9110S_TERM_CENTERS = [9.35, 19.65] as const;
export const L9110S_TERM_Y_MM = 4.2;
export const L9110S_TERMINALS: ReadonlyArray<readonly [string, string, number]> = [
  ['OB1', 'Motor B Out 1 (OB1)', 9.35 - 2.54],
  ['OB2', 'Motor B Out 2 (OB2)', 9.35 + 2.54],
  ['OA1', 'Motor A Out 1 (OA1)', 19.65 - 2.54],
  ['OA2', 'Motor A Out 2 (OA2)', 19.65 + 2.54],
];

export function l9110sTerminalTip(id: string): Vec3 {
  const g = L9110S_MODULE;
  const t = L9110S_TERMINALS.find((x) => x[0] === id);
  if (!t) throw new Error(`l9110s: unknown terminal ${id}`);
  // screwTerminal is 7.5 mm deep, wire entry at -3.62 mm -> mouth at y = 4.2 - 3.75 = 0.45 mm, protrude 0.5 mm north
  const yMouthMm = L9110S_TERM_Y_MM - 4.0;
  return [
    round4((t[2] - g.wMm / 2) * MM),
    round4((g.boardBottomMm + PCB_T_MM + 3.4) * MM),
    round4((yMouthMm - g.dMm / 2) * MM),
  ];
}

/** Dual AOD4184 / D4184 MOSFET PWM trigger switch module (blue): 34 x 17 mm, west/east 2-way screw terminals, south PWM/GND header. */
export const MOSFET_PWM_MODULE: ModuleGeom = {
  key: 'mosfet-driver-pwm',
  wMm: 34.0,
  dMm: 17.0,
  boardBottomMm: 1.8,
  mask: '#1d55b0',
  rows: [row(['TRIG', 'GND'], 15.73, 14.8, 'x', { silk: ['PWM', 'GND'], silkSide: 'n' })],
};

export const MOSFET_PWM_TERM_X = { west: 4.0, east: 30.0 } as const;
export const MOSFET_PWM_TERMINALS: ReadonlyArray<readonly [string, string, 'west' | 'east', number, Vec3]> = [
  ['VIN_POS', 'VIN+ (DC+ 5-36 V)', 'west', 8.5 - 2.54, [-1, 0, 0]],
  ['VIN_NEG', 'VIN- (DC- / GND)', 'west', 8.5 + 2.54, [-1, 0, 0]],
  ['OUT_POS', 'OUT+ (Load+, tied to VIN+)', 'east', 8.5 - 2.54, [1, 0, 0]],
  ['OUT_NEG', 'OUT- (Switched Low-Side)', 'east', 8.5 + 2.54, [1, 0, 0]],
];

export function mosfetPwmTerminalTip(id: string): Vec3 {
  const g = MOSFET_PWM_MODULE;
  const t = MOSFET_PWM_TERMINALS.find((x) => x[0] === id);
  if (!t) throw new Error(`mosfet_driver_pwm: unknown terminal ${id}`);
  const xMouthMm = t[2] === 'west' ? MOSFET_PWM_TERM_X.west - 4.0 : MOSFET_PWM_TERM_X.east + 4.0;
  return [
    round4((xMouthMm - g.wMm / 2) * MM),
    round4((g.boardBottomMm + PCB_T_MM + 3.4) * MM),
    round4((t[3] - g.dMm / 2) * MM),
  ];
}

/** KY-040 EC11 rotary encoder module (black): 31 x 19 mm, 5-pin west header, EC11 encoder on east half. */
export const ROTARY_KY040: ModuleGeom = {
  key: 'rotary-ky040',
  wMm: 31.0,
  dMm: 19.0,
  boardBottomMm: 1.8,
  mask: '#18191c',
  cornerMm: 1.0,
  rows: [
    row(['CLK', 'DT', 'SW', 'VCC', 'GND'], 2.4, 4.42, 'y', {
      silk: ['CLK', 'DT', 'SW', '+', 'GND'],
      silkSide: 'e',
    }),
  ],
  holes: [
    { x: 28.0, y: 3.0, d: 3.0 },
    { x: 28.0, y: 16.0, d: 3.0 },
  ],
};


/* ================================================================== Batch 3 */

/** 4 x 4 membrane matrix keypad (69 x 76 x 1.0 mm) with 26 mm south ribbon tail ending in an 8-way female connector. */
export const KEYPAD_4X4 = {
  padWMm: 69.0,
  padDMm: 76.0,
  padThickMm: 1.0,
  padCenterZMm: -14.0,
  ribbonWMm: 20.6,
  ribbonLenMm: 26.0,
  connectorZMm: 50.0,
  socketTopMm: 8.5,
  pitchMm: HEADER_PITCH_MM,
  pins: ['R1', 'R2', 'R3', 'R4', 'C1', 'C2', 'C3', 'C4'] as const,
} as const;

export function keypad4x4Tip(index: number): Vec3 {
  const xMm = (index - (KEYPAD_4X4.pins.length - 1) / 2) * KEYPAD_4X4.pitchMm;
  return [round4(xMm * MM), round4(KEYPAD_4X4.socketTopMm * MM), round4(KEYPAD_4X4.connectorZMm * MM)];
}

/** TTP223 capacitive touch switch module (red mini 11 x 15 mm): touch pad north, 3-pin header south. */
export const TOUCH_TTP223: ModuleGeom = {
  key: 'touch-ttp223',
  wMm: 11.0,
  dMm: 15.0,
  boardBottomMm: 1.8,
  mask: '#b3262a',
  cornerMm: 0.6,
  rows: [row(['VCC', 'IO', 'GND'], 2.96, 13.0, 'x', { silk: ['VCC', 'I/O', 'GND'], silkSide: 'n' })],
};

/** KW11-3Z roller-lever micro limit switch lying flat on its 20.0 x 10.2 mm face (6.4 mm thick), tabs south. */
export const LIMIT_KW11 = {
  wMm: 20.0,
  dMm: 10.2,
  hMm: 6.4,
  tabLenMm: 4.0,
  tabs: [
    ['COM', 'COM (Common)', -6.5],
    ['NO', 'NO (Normally Open)', 0.8],
    ['NC', 'NC (Normally Closed)', 6.5],
  ] as const,
} as const;

export function limitKw11Tip(id: 'COM' | 'NO' | 'NC'): Vec3 {
  const t = LIMIT_KW11.tabs.find((x) => x[0] === id)!;
  return [round4(t[2] * MM), round4((LIMIT_KW11.hMm / 2) * MM), round4((LIMIT_KW11.dMm / 2 + LIMIT_KW11.tabLenMm) * MM)];
}

/** SS12D00G3 SPDT vertical miniature slide switch (8.5 x 3.7 x 7.2 mm body, 3 mm handle), 3 legs at 2.54 mm pitch. */
export const SLIDE_SS12D00 = {
  wMm: 8.5,
  dMm: 3.7,
  bodyHMm: 7.2,
  liftMm: 1.8,
  handleHMm: 3.0,
  pitchMm: HEADER_PITCH_MM,
  footZMm: 4.2,
  footYMm: 0.35,
  pins: [
    ['A', 'Terminal A (Closed)'],
    ['COM', 'Common (Centre)'],
    ['B', 'Terminal B (Open)'],
  ] as const,
} as const;

export function slideSpdtTip(index: number): Vec3 {
  const xMm = (index - 1) * SLIDE_SS12D00.pitchMm;
  return [round4(xMm * MM), round4(SLIDE_SS12D00.footYMm * MM), round4(SLIDE_SS12D00.footZMm * MM)];
}

/** 21-key NEC IR remote control (Arduino starter-kit style): 40 x 86 x 6.5 mm, no pins. */
export const IR_REMOTE_NEC = {
  wMm: 40.0,
  dMm: 86.0,
  hMm: 6.5,
} as const;


/* ================================================================== Batch 4 */

/** 10 kOhm Bourns 3362P-style trimmer potentiometer (6.6 x 6.6 x 4.6 mm) on 3 formed south legs at 2.54 mm pitch. */
export const TRIMPOT_10K = {
  liftMm: 1.8,
  pitchMm: HEADER_PITCH_MM,
  footZMm: 4.8,
  footYMm: 0.35,
  pins: [
    ['A', 'Terminal A (CCW)'],
    ['W', 'Wiper (Output)'],
    ['B', 'Terminal B (CW)'],
  ] as const,
} as const;

export function trimpot10kTip(index: number): Vec3 {
  const xMm = (index - 1) * TRIMPOT_10K.pitchMm;
  return [round4(xMm * MM), round4(TRIMPOT_10K.footYMm * MM), round4(TRIMPOT_10K.footZMm * MM)];
}

/** 5 mm Common-Cathode RGB LED (4 legs fanned to 2.54 mm feet; GND common cathode is longest). */
export const RGB_LED_5MM = {
  yBaseMm: 5.0,
  footYMm: 0.35,
  pins: [
    ['R', 'Red Anode (R)', -3.81, 4.5],
    ['GND', 'Common Cathode (Longest Leg)', -1.27, 6.2],
    ['G', 'Green Anode (G)', 1.27, 4.5],
    ['B', 'Blue Anode (B)', 3.81, 4.5],
  ] as const,
} as const;

export function rgbLedTip(index: number): Vec3 {
  const p = RGB_LED_5MM.pins[index]!;
  return [round4(p[2] * MM), round4(RGB_LED_5MM.footYMm * MM), round4(p[3] * MM)];
}

/** 5161AS 0.56" single-digit 7-segment LED display (Common Cathode, 12.6 x 19.0 x 8.0 mm, 10 pins). */
export const SEG7_5161AS = {
  wMm: 12.6,
  dMm: 19.0,
  hMm: 8.0,
  liftMm: 1.6,
  pitchMm: HEADER_PITCH_MM,
  rowSpacingMm: 15.24,
  footZMm: 9.8,
  footYMm: 0.35,
  /** South row (pins 1-5, W -> E). */
  southPins: [
    ['E', 'Segment E (Pin 1)'],
    ['D', 'Segment D (Pin 2)'],
    ['CC1', 'Common Cathode (Pin 3)'],
    ['C', 'Segment C (Pin 4)'],
    ['DP', 'Decimal Point (Pin 5)'],
  ] as const,
  /** North row (pins 10-6, W -> E). */
  northPins: [
    ['G', 'Segment G (Pin 10)'],
    ['F', 'Segment F (Pin 9)'],
    ['CC2', 'Common Cathode (Pin 8)'],
    ['A', 'Segment A (Pin 7)'],
    ['B', 'Segment B (Pin 6)'],
  ] as const,
} as const;

export function seg7Tip(rowSide: 'south' | 'north', index: number): Vec3 {
  const xMm = (index - 2) * SEG7_5161AS.pitchMm;
  const zMm = rowSide === 'south' ? SEG7_5161AS.footZMm : -SEG7_5161AS.footZMm;
  return [round4(xMm * MM), round4(SEG7_5161AS.footYMm * MM), round4(zMm * MM)];
}

/** MFRC522 13.56 MHz RFID reader module (blue, 60 x 40 mm, 8-pin west header, east copper loop antenna). */
export const RC522_RFID: ModuleGeom = {
  key: 'rc522-rfid',
  wMm: 60.0,
  dMm: 40.0,
  boardBottomMm: 1.8,
  mask: '#1d55b0',
  cornerMm: 1.2,
  rows: [
    row(['SDA', 'SCK', 'MOSI', 'MISO', 'IRQ', 'GND', 'RST', 'VCC_3V3'], 2.5, 11.11, 'y', {
      silk: ['SDA', 'SCK', 'MOSI', 'MISO', 'IRQ', 'GND', 'RST', '3.3V'],
      silkSide: 'e',
    }),
  ],
};

/** HM-10 BLE 4.0 module on 6-pin blue base board (16 x 37 mm, like HC-05). */
export const HM10_BLE: ModuleGeom = {
  key: 'hm10-ble',
  wMm: 16.0,
  dMm: 37.0,
  boardBottomMm: 1.8,
  mask: '#1d55b0',
  cornerMm: 0.8,
  rows: [
    row(['STATE', 'RXD', 'TXD', 'GND', 'VCC', 'BRK'], 1.65, 34.8, 'x', {
      silkSide: 'n',
    }),
  ],
};


/* ================================================================== Batch 5 */

/** Ai-Thinker Ra-02 (SX1278) 433 MHz LoRa module on a 32 x 24 mm 2.54 mm breadboard adapter, rows 27.94 mm apart. */
export const LORA_SX1278: ModuleGeom = {
  key: 'lora-sx1278',
  wMm: 32.0,
  dMm: 24.0,
  boardBottomMm: 1.8,
  mask: '#1d55b0',
  cornerMm: 0.8,
  rows: [
    row(['GND', 'VCC_3V3', 'RST', 'DIO0', 'DIO1', 'DIO2', 'DIO3', 'GND_2'], 2.03, 3.11, 'y', {
      silk: ['GND', '3.3V', 'RST', 'DIO0', 'DIO1', 'DIO2', 'DIO3', 'GND'],
      silkSide: 'e',
    }),
    row(['NSS', 'MOSI', 'MISO', 'SCK', 'DIO5', 'DIO4', 'GND_3', 'ANT'], 29.97, 3.11, 'y', {
      silk: ['NSS', 'MOSI', 'MISO', 'SCK', 'DIO5', 'DIO4', 'GND', 'ANT'],
      silkSide: 'w',
    }),
  ],
};

/**
 * 433 MHz ASK RF TX/RX pair (FS1000A 19 x 19 mm west + XY-MK-5V 30 x 14 mm east, 12 mm gap between boards).
 * Total footprint: 61.0 x 19.0 mm centred at the part origin.
 */
export const RF433_PAIR = {
  boardBottomMm: 1.8,
  gapMm: 12.0,
  tx: { wMm: 19.0, dMm: 19.0, cxMm: -21.0, pinZMm: 7.3, pins: ['TX_DATA', 'TX_VCC', 'TX_GND'] as const },
  rx: { wMm: 30.0, dMm: 14.0, cxMm: 15.5, pinZMm: 4.8, pins: ['RX_VCC', 'RX_DATA1', 'RX_DATA2', 'RX_GND'] as const },
} as const;

export function rf433Tip(id: string): Vec3 {
  const yTip = round4((RF433_PAIR.boardBottomMm + PCB_T_MM + 8.5) * MM);
  const ti = (RF433_PAIR.tx.pins as readonly string[]).indexOf(id);
  if (ti >= 0) {
    const xMm = RF433_PAIR.tx.cxMm + (ti - 1) * HEADER_PITCH_MM;
    return [round4(xMm * MM), yTip, round4(RF433_PAIR.tx.pinZMm * MM)];
  }
  const ri = (RF433_PAIR.rx.pins as readonly string[]).indexOf(id);
  if (ri >= 0) {
    const xMm = RF433_PAIR.rx.cxMm + (ri - 1.5) * HEADER_PITCH_MM;
    return [round4(xMm * MM), yTip, round4(RF433_PAIR.rx.pinZMm * MM)];
  }
  throw new Error(`rf433_tx_rx: unknown pin ${id}`);
}

/** Red FT232RL Mini-USB to TTL serial adapter (36 x 18 mm, Mini-USB west, 6-pin header east, jumper set to 3.3 V). */
export const FT232RL_USB_TTL: ModuleGeom = {
  key: 'ft232rl-usb-ttl',
  wMm: 36.0,
  dMm: 18.0,
  boardBottomMm: 1.8,
  mask: '#b3262a',
  cornerMm: 0.8,
  rows: [
    row(['DTR', 'RX', 'TX', 'VCC', 'CTS', 'GND'], 33.8, 2.65, 'y', {
      silk: ['DTR', 'RXD', 'TXD', 'VCC', 'CTS', 'GND'],
      silkSide: 'w',
    }),
  ],
};

/** Pololu 1/2" metal ball caster (#953): 22 x 16 mm mounting flange, 12.7 mm chrome ball, 13.5 mm total height. */
export const BALL_CASTER = {
  wMm: 22.0,
  dMm: 16.0,
  hMm: 13.5,
  ballDiaMm: 12.7,
  holeSpacingMm: 14.7,
  holeDiaMm: 2.2,
} as const;

/** Standalone ULN2003 Darlington array breakout board (blue 35 x 32 mm, shares ULN2003_BOARD outline + north 5-pin JST XH). */
export const ULN2003_ARRAY: ModuleGeom = {
  key: 'uln2003-array',
  wMm: 35.0,
  dMm: 32.0,
  boardBottomMm: 1.8,
  mask: '#1d55b0',
  cornerMm: 1.0,
  rows: [
    row(['IN1', 'IN2', 'IN3', 'IN4'], 2.6, 11.19, 'y', { silkSide: 'e' }),
    row(['GND', 'VCC'], 22.0, 29.6, 'x', { silk: ['-', '+'], silkSide: 'n' }),
  ],
  holes: corners(35, 32, 2.6, 3.1),
};

export const ULN2003_JST = {
  xCenterMm: 17.5,
  yMm: 3.6,
  pitchMm: 2.5,
  pins: [
    ['OUT1', 'OUT1 (Coil A / Pin 16)'],
    ['OUT2', 'OUT2 (Coil B / Pin 15)'],
    ['OUT3', 'OUT3 (Coil C / Pin 14)'],
    ['OUT4', 'OUT4 (Coil D / Pin 13)'],
    ['COM', 'COM (Common Diode / +V)'],
  ] as const,
} as const;

export function uln2003JstTip(index: number): Vec3 {
  const g = ULN2003_ARRAY;
  const xMm = ULN2003_JST.xCenterMm + (index - 2) * ULN2003_JST.pitchMm;
  return [
    round4((xMm - g.wMm / 2) * MM),
    round4((g.boardBottomMm + PCB_T_MM + 8.5) * MM),
    round4((ULN2003_JST.yMm - g.dMm / 2) * MM),
  ];
}


/* ================================================================== Batch 6 */

/** MTS-102 SPDT mini toggle switch lying flat on its 8 mm thick side: bushing + bat lever north, 3 solder lugs south. */
export const TOGGLE_MTS102 = {
  bodyWMm: 13.0,
  bodyDMm: 10.0,
  bodyHMm: 8.0,
  bodyCenterZMm: 7.5,
  bushingLenMm: 9.0,
  leverLenMm: 10.5,
  lugLenMm: 4.0,
  lugPitchMm: 4.7,
  pins: [
    ['A', 'Terminal A (Closed)'],
    ['COM', 'Common (Centre)'],
    ['B', 'Terminal B (Open)'],
  ] as const,
} as const;

export function toggleSpdtTip(index: number): Vec3 {
  const g = TOGGLE_MTS102;
  const xMm = (index - 1) * g.lugPitchMm;
  const zMm = g.bodyCenterZMm + g.bodyDMm / 2 + g.lugLenMm;
  return [round4(xMm * MM), round4((g.bodyHMm / 2) * MM), round4(zMm * MM)];
}

/** 4-position through-hole DIP switch (CTS 206-4 style, red): 9.8 x 12.5 x 6.5 mm body, 8 loose leads at 2.54 mm pitch. */
export const DIP_SWITCH_4 = {
  wMm: 9.8,
  dMm: 12.5,
  hMm: 6.5,
  liftMm: 1.6,
  pitchMm: HEADER_PITCH_MM,
  footXMm: 5.8,
  footYMm: 0.35,
  westPins: ['SW1A', 'SW2A', 'SW3A', 'SW4A'] as const,
  eastPins: ['SW1B', 'SW2B', 'SW3B', 'SW4B'] as const,
} as const;

export function dipSwitch4Tip(side: 'west' | 'east', index: number): Vec3 {
  const g = DIP_SWITCH_4;
  const xMm = side === 'west' ? -g.footXMm : g.footXMm;
  const zMm = (index - 1.5) * g.pitchMm;
  return [round4(xMm * MM), round4(g.footYMm * MM), round4(zMm * MM)];
}

/** Magnetic reed switch sensor module (blue LM393, 32 x 14 mm, west 4-pin header, east glass reed switch). */
export const REED_SWITCH: ModuleGeom = {
  key: 'reed-switch',
  wMm: 32.0,
  dMm: 14.0,
  boardBottomMm: 1.8,
  mask: '#1d55b0',
  cornerMm: 0.8,
  rows: [
    row(['VCC', 'GND', 'DO', 'AO'], 2.4, 3.19, 'y', { silkSide: 'e' }),
  ],
  holes: [{ x: 16.5, y: 7.0, d: 3.1 }],
};

/** Adafruit MPR121 12-key capacitive touch breakout (black 33.0 x 19.2 mm, 7 north control + 12 south electrodes). */
export const TOUCH_MPR121: ModuleGeom = {
  key: 'touch-mpr121',
  wMm: 33.0,
  dMm: 19.2,
  boardBottomMm: 1.8,
  mask: '#18191c',
  cornerMm: 1.5,
  rows: [
    row(['VIN', 'V3O', 'GND', 'ADDR', 'SDA', 'SCL', 'IRQ'], 8.88, 2.0, 'x', {
      silk: ['VIN', '3Vo', 'GND', 'ADD', 'SDA', 'SCL', 'IRQ'],
      silkSide: 's',
    }),
    row(['E0', 'E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9', 'E10', 'E11'], 2.53, 17.2, 'x', {
      silk: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'],
      silkSide: 'n',
    }),
  ],
  holes: [
    { x: 2.5, y: 2.5, d: 2.5 },
    { x: 30.5, y: 2.5, d: 2.5 },
  ],
};

/** 10-segment LED bar graph (Broadcom HDSP-48xx 20-pin DIP, red): 10.16 x 25.40 x 6.10 mm, 20 loose leads. */
export const LED_BARGRAPH_10 = {
  wMm: 10.16,
  dMm: 25.4,
  hMm: 6.1,
  liftMm: 1.6,
  pitchMm: HEADER_PITCH_MM,
  footXMm: 6.0,
  footYMm: 0.35,
  anodes: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10'] as const,
  cathodes: ['K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7', 'K8', 'K9', 'K10'] as const,
} as const;

export function ledBargraph10Tip(side: 'west' | 'east', index: number): Vec3 {
  const g = LED_BARGRAPH_10;
  const xMm = side === 'west' ? -g.footXMm : g.footXMm;
  const zMm = (index - 4.5) * g.pitchMm;
  return [round4(xMm * MM), round4(g.footYMm * MM), round4(zMm * MM)];
}


/* ================================================================== Batch 7 */

/** nRF24L01+ PA+LNA 2.4 GHz transceiver (black 41.0 x 15.5 mm, same 2 x 4 west header as NRF24_MODULE + east SMA whip). */
export const NRF24_PALNA: ModuleGeom = {
  key: 'nrf24l01-palna',
  wMm: 41.0,
  dMm: 15.5,
  boardBottomMm: 1.8,
  mask: '#18191c',
  cornerMm: 0.6,
  rows: [
    row(['GND', 'CE', 'SCK', 'MISO'], 2.0, 3.94, 'y', { silkSide: 'e' }),
    row(['VCC', 'CSN', 'MOSI', 'IRQ'], 4.54, 3.94, 'y', { silkSide: 'e' }),
  ],
};

/** HC-12 433 MHz SI4463 UART transceiver (green 27.8 x 14.4 mm, west 5-pin header, east spring antenna). */
export const HC12_433: ModuleGeom = {
  key: 'hc12-433',
  wMm: 27.8,
  dMm: 14.4,
  boardBottomMm: 1.8,
  mask: '#1a7a3a',
  cornerMm: 0.7,
  rows: [
    row(['VCC', 'GND', 'RXD', 'TXD', 'SET'], 2.2, 2.12, 'y', { silkSide: 'e' }),
  ],
};

/** Elechouse PN532 NFC RFID module V3 (red 42.7 x 40.4 mm, 4-pin west I2C/HSU + 6-pin north SPI/aux, loop antenna). */
export const PN532_NFC: ModuleGeom = {
  key: 'pn532-nfc',
  wMm: 42.7,
  dMm: 40.4,
  boardBottomMm: 1.8,
  mask: '#b3262a',
  cornerMm: 1.5,
  rows: [
    row(['GND', 'VCC', 'SDA', 'SCL'], 2.6, 16.39, 'y', { silkSide: 'e' }),
    row(['SCK', 'MISO', 'MOSI', 'SS', 'IRQ', 'RSTO'], 15.0, 2.6, 'x', { silkSide: 's' }),
  ],
  holes: corners(42.7, 40.4, 2.6, 2.2),
};

/** MCP2515 + TJA1050 CAN bus module (blue 40 x 28 mm, 7-pin west SPI header, east 2-pin 5.08 mm CANH/CANL terminal). */
export const MCP2515_CAN: ModuleGeom = {
  key: 'mcp2515-can',
  wMm: 40.0,
  dMm: 28.0,
  boardBottomMm: 1.8,
  mask: '#1d55b0',
  cornerMm: 1.0,
  rows: [
    row(['INT', 'SCK', 'SI', 'SO', 'CS', 'GND', 'VCC'], 2.6, 6.38, 'y', { silkSide: 'e' }),
  ],
  holes: corners(40.0, 28.0, 2.8, 3.0),
};

export const MCP2515_TERM_X_MM = 35.8;
export const MCP2515_TERMINALS: ReadonlyArray<readonly [string, string, number]> = [
  ['CANH', 'CANH (CAN Bus High)', 14.0 - 2.54],
  ['CANL', 'CANL (CAN Bus Low)', 14.0 + 2.54],
];

export function mcp2515TerminalTip(id: string): Vec3 {
  const g = MCP2515_CAN;
  const t = MCP2515_TERMINALS.find((x) => x[0] === id);
  if (!t) throw new Error(`mcp2515_can: unknown terminal ${id}`);
  return [
    round4((MCP2515_TERM_X_MM + 4.0 - g.wMm / 2) * MM),
    round4((g.boardBottomMm + PCB_T_MM + 3.4) * MM),
    round4((t[2] - g.dMm / 2) * MM),
  ];
}

/** MAX485 TTL-to-RS485 transceiver module (blue 44 x 14 mm, west TTL header, east-mid power/bus header, east screw terminal). */
export const MAX485_RS485: ModuleGeom = {
  key: 'max485-rs485',
  wMm: 44.0,
  dMm: 14.0,
  boardBottomMm: 1.8,
  mask: '#1d55b0',
  cornerMm: 0.7,
  rows: [
    row(['RO', 'RE', 'DE', 'DI'], 2.4, 3.19, 'y', { silkSide: 'e' }),
    row(['VCC', 'B', 'A', 'GND'], 31.8, 3.19, 'y', { silkSide: 'w' }),
  ],
};

export const MAX485_TERM_X_MM = 39.8;
export const MAX485_TERMINALS: ReadonlyArray<readonly [string, string, number]> = [
  ['BUS_A', 'A (RS-485 Non-Inverting Screw Terminal)', 7.0 - 2.54],
  ['BUS_B', 'B (RS-485 Inverting Screw Terminal)', 7.0 + 2.54],
];

export function max485TerminalTip(id: string): Vec3 {
  const g = MAX485_RS485;
  const t = MAX485_TERMINALS.find((x) => x[0] === id);
  if (!t) throw new Error(`max485_rs485: unknown terminal ${id}`);
  return [
    round4((MAX485_TERM_X_MM + 4.0 - g.wMm / 2) * MM),
    round4((g.boardBottomMm + PCB_T_MM + 3.4) * MM),
    round4((t[2] - g.dMm / 2) * MM),
  ];
}


/* ================================================================== Batch 8 */

/** W5500 hardware TCP/IP Ethernet module (blue 55 x 28 mm, RJ45 MagJack west, 2 x 5 SPI/power header east). */
export const W5500_ETHERNET: ModuleGeom = {
  key: 'w5500-ethernet',
  wMm: 55.0,
  dMm: 28.0,
  boardBottomMm: 1.8,
  mask: '#1d55b0',
  cornerMm: 1.0,
  rows: [
    row(['NC', 'INT', 'RST', 'GND', 'V5'], 49.46, 8.92, 'y', { silkSide: 'w' }),
    row(['SCLK', 'SCS', 'MOSI', 'MISO', 'V33'], 52.0, 8.92, 'y', { silkSide: 'w' }),
  ],
  holes: corners(55.0, 28.0, 2.8, 3.0),
};

/** PCF8574 8-bit I2C I/O expander module (red 48 x 16 mm, west/east pass-through I2C headers, south P0-P7 + INT). */
export const PCF8574_EXPANDER: ModuleGeom = {
  key: 'i2c-expander-pcf8574',
  wMm: 48.0,
  dMm: 16.0,
  boardBottomMm: 1.8,
  mask: '#b3262a',
  cornerMm: 0.7,
  rows: [
    row(['VCC', 'GND', 'SDA', 'SCL'], 2.4, 4.19, 'y', { silkSide: 'e' }),
    row(['VCC_OUT', 'GND_OUT', 'SDA_OUT', 'SCL_OUT'], 45.6, 4.19, 'y', {
      silk: ['VCC', 'GND', 'SDA', 'SCL'],
      silkSide: 'w',
    }),
    row(['P0', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'INT'], 13.84, 13.8, 'x', { silkSide: 'n' }),
  ],
};

/** CD74HC4067 16-channel analog/digital mux breakout (blue 41 x 18 mm, north C0-C15 + south 8-pin control header). */
export const MUX_CD74HC4067: ModuleGeom = {
  key: 'mux-cd74hc4067',
  wMm: 41.0,
  dMm: 18.0,
  boardBottomMm: 1.8,
  mask: '#1d55b0',
  cornerMm: 0.8,
  rows: [
    row(
      ['C0', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9', 'C10', 'C11', 'C12', 'C13', 'C14', 'C15'],
      1.45,
      1.8,
      'x',
      { silkSide: 's' },
    ),
    row(['GND', 'VCC', 'EN', 'S0', 'S1', 'S2', 'S3', 'SIG'], 11.61, 16.2, 'x', { silkSide: 'n' }),
  ],
};

/** PC817 1-channel optocoupler isolation module (green 38 x 16.5 mm, west 2-pin input + east 3-pin output terminals). */
export const OPTO_PC817: ModuleGeom = {
  key: 'optocoupler-pc817',
  wMm: 38.0,
  dMm: 16.5,
  boardBottomMm: 1.8,
  mask: '#1a7a3a',
  cornerMm: 0.8,
  rows: [],
};

export const OPTO_PC817_TERM_X = { west: 4.2, east: 33.8 } as const;
export const OPTO_PC817_TERMINALS: ReadonlyArray<readonly [string, string, 'west' | 'east', number, Vec3]> = [
  ['IN', 'IN+ (Isolated Input 3.3-5 V)', 'west', 8.25 - 2.54, [-1, 0, 0]],
  ['GND_IN', 'IN- (Isolated Input Return)', 'west', 8.25 + 2.54, [-1, 0, 0]],
  ['V1', 'VCC / V1 (Output Supply 1.8-24 V)', 'east', 8.25 - 5.08, [1, 0, 0]],
  ['OUT', 'OUT (Phototransistor Output)', 'east', 8.25, [1, 0, 0]],
  ['GND_OUT', 'GND (Output Ground)', 'east', 8.25 + 5.08, [1, 0, 0]],
];

export function optoPc817TerminalTip(id: string): Vec3 {
  const g = OPTO_PC817;
  const t = OPTO_PC817_TERMINALS.find((x) => x[0] === id);
  if (!t) throw new Error(`optocoupler_pc817: unknown terminal ${id}`);
  const xMouthMm = t[2] === 'west' ? OPTO_PC817_TERM_X.west - 4.0 : OPTO_PC817_TERM_X.east + 4.0;
  return [
    round4((xMouthMm - g.wMm / 2) * MM),
    round4((g.boardBottomMm + PCB_T_MM + 3.4) * MM),
    round4((t[3] - g.dMm / 2) * MM),
  ];
}

/** Standalone 2-pin 5.08 mm KF301 PCB screw terminal block (10.16 x 7.5 x 10.0 mm), wire mouths facing south (+Z). */
export const SCREW_TERM_2P = {
  wMm: 10.16,
  dMm: 7.5,
  hMm: 10.0,
  pitchMm: 5.08,
  entryYMm: 3.4,
  entryZMm: 3.9,
  pins: [
    ['T1', 'Terminal 1 (West)'],
    ['T2', 'Terminal 2 (East)'],
  ] as const,
} as const;

export function screwTerm2pTip(index: number): Vec3 {
  const xMm = (index === 0 ? -0.5 : 0.5) * SCREW_TERM_2P.pitchMm;
  return [round4(xMm * MM), round4(SCREW_TERM_2P.entryYMm * MM), round4(SCREW_TERM_2P.entryZMm * MM)];
}


/* ================================================================== Batch 9 */

/** HC-SR04 acrylic L-mounting bracket (50 x 26 x 15 mm, cutouts derived directly from HCSR04 in boardGeometry.ts). */
export const ULTRASONIC_MOUNT = {
  wMm: 50.0,
  hMm: 26.0,
  baseDMm: 15.0,
  thickMm: 3.0,
  canHoleDiaMm: HCSR04.canDMm + 0.5,
  canSpacingMm: HCSR04.canSpacingMm,
  canCenterYMm: 14.5,
  sensorHoleDxMm: 20.9,
  sensorHoleDyMm: 8.4,
  baseHoleSpacingMm: 30.0,
  baseHoleDiaMm: 3.2,
} as const;

/** SIM800L red mini GSM/GPRS module (25 x 23 mm, raised 3.5 mm over underside micro-SIM cage, 2 x 6 headers). */
export const SIM800L_GSM: ModuleGeom = {
  key: 'sim800l-gsm',
  wMm: 25.0,
  dMm: 23.0,
  boardBottomMm: 3.5,
  mask: '#b3262a',
  cornerMm: 0.8,
  rows: [
    row(['NET', 'VCC', 'RST', 'RXD', 'TXD', 'GND'], 2.34, 5.15, 'y', { silkSide: 'e' }),
    row(['RING', 'DTR', 'MICP', 'MICN', 'SPKP', 'SPKN'], 22.66, 5.15, 'y', {
      silk: ['RING', 'DTR', 'MIC+', 'MIC-', 'SPK+', 'SPK-'],
      silkSide: 'w',
    }),
  ],
};
