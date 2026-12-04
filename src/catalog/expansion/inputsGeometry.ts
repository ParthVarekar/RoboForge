import { HEADER_PITCH_MM, MM } from '../boardGeometry';
import { AXIAL_LEAD_END, row, type ModuleGeom } from '../moduleGeometry';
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
