import type { InputKind } from '../../schema/kinds/inputs';
import type { PartSpec } from '../partsCatalog';
import { GND, P, boardSize, lead, modulePins, spec } from './helpers';
import {
  ADC_ADS1115,
  LEVEL_SHIFTER_4CH,
  SHIFT_REG_74HC595,
  diode1n5819Tip,
  resistor220Tip,
  shiftReg595Tip,
} from './inputsGeometry';

/**
 * Lane D of the parts expansion (inputs, communication, logic and small drivers); see docs/PARTS_BUILD_PLAN.md. Only lane D edits this file.
 * One `PartSpec` per kind in `INPUT_KINDS`, built with the helpers in `./helpers` (`spec`, `modulePins`, `P`, `GND`,
 * `lead`) from the geometry in `./inputsGeometry`.
 * Sources and numbers not checked against a source: docs/05_COMPONENT_REFERENCE.md, "Expansion lane D: inputs".
 */
export const INPUT_PARTS: Record<InputKind, PartSpec> = {
  /* ================================================================ Batch 1 (P1) */
  resistor_220_330: spec(
    'resistor_220_330',
    {
      name: 'Resistor 220 Ohm (1/4 W)',
      shortName: '220R Res',
      category: 'Passives',
      description: 'Axial 220 ohm 1/4 W carbon-film resistor (red-red-brown-gold, 5%): standard LED current-limiting resistor for 3.3 V and 5 V logic.',
      massGrams: 1,
      unitPriceUsd: 0.05,
      idleCurrentMa: 0,
      peakCurrentMa: 25,
      sizeCm: [2.2, 0.5, 0.6],
      defaultColor: '#d4a373',
    },
    [
      lead('A', 'Lead A', 'passive', resistor220Tip('A'), [-1, 0, 0]),
      lead('B', 'Lead B', 'passive', resistor220Tip('B'), [1, 0, 0]),
    ],
  ),

  diode_1n5819: spec(
    'diode_1n5819',
    {
      name: '1N5819 Schottky Diode (DO-41)',
      shortName: '1N5819',
      category: 'Passives',
      description: '1 A, 40 V Schottky barrier diode (DO-41 / DO-204AL) with low forward drop (~0.45 V) for reverse-polarity protection and fast flyback clamping. The grey band marks the cathode.',
      massGrams: 0.4,
      unitPriceUsd: 0.08,
      idleCurrentMa: 0,
      peakCurrentMa: 0,
      sizeCm: [2.2, 0.4, 0.4],
      defaultColor: '#16171a',
    },
    [
      lead('A', 'Anode', 'passive', diode1n5819Tip('A'), [-1, 0, 0], 40),
      lead('K', 'Cathode (band)', 'passive', diode1n5819Tip('K'), [1, 0, 0], 40),
    ],
  ),

  level_shifter_4ch: spec(
    'level_shifter_4ch',
    {
      name: '4-Channel BSS138 Logic Level Shifter',
      shortName: 'Level Shift',
      category: 'Passives',
      description: 'Bi-directional 4-channel MOSFET level converter (SparkFun BOB-12009 layout): translates I2C, UART and digital signals between LV (1.8-3.6 V) and HV (2.8-5.5 V) rails.',
      massGrams: 1.2,
      unitPriceUsd: 2.5,
      idleCurrentMa: 0.5,
      peakCurrentMa: 5,
      sizeCm: boardSize(LEVEL_SHIFTER_4CH, 1.3),
      defaultColor: '#b3262a',
    },
    modulePins(LEVEL_SHIFTER_4CH, {
      HV1: P('passive', 5.5, 'HV1 (High-Side Ch 1)'),
      HV2: P('passive', 5.5, 'HV2 (High-Side Ch 2)'),
      HV: P('power_in', 5.5, 'HV (High-Voltage Supply, 2.8-5.5 V)'),
      GND_HV: { ...GND, label: 'GND (HV Side)' },
      HV3: P('passive', 5.5, 'HV3 (High-Side Ch 3)'),
      HV4: P('passive', 5.5, 'HV4 (High-Side Ch 4)'),
      LV1: P('passive', 3.6, 'LV1 (Low-Side Ch 1)'),
      LV2: P('passive', 3.6, 'LV2 (Low-Side Ch 2)'),
      LV: P('power_in', 3.6, 'LV (Low-Voltage Supply, 1.8-3.6 V)'),
      GND_LV: { ...GND, label: 'GND (LV Side)' },
      LV3: P('passive', 3.6, 'LV3 (Low-Side Ch 3)'),
      LV4: P('passive', 3.6, 'LV4 (Low-Side Ch 4)'),
    }),
  ),

  shift_reg_74hc595: spec(
    'shift_reg_74hc595',
    {
      name: 'SN74HC595N 8-Bit Shift Register (DIP-16)',
      shortName: '74HC595',
      category: 'Passives',
      description: '8-bit serial-in, parallel-out shift register with output latch (TI PDIP-16, 2.0-6.0 V). Expands three microcontroller GPIOs into eight digital outputs; loose legs take soldered leads.',
      massGrams: 1.0,
      unitPriceUsd: 0.4,
      idleCurrentMa: 0.1,
      peakCurrentMa: 35,
      sizeCm: [1.1, 0.6, 2.1],
      defaultColor: '#16171a',
    },
    [
      ...SHIFT_REG_74HC595.westPins.map(([id, label], i) =>
        id === 'GND'
          ? lead(id, label, 'gnd', shiftReg595Tip('west', i), [-1, 0, 0], undefined, 0)
          : lead(id, label, 'passive', shiftReg595Tip('west', i), [-1, 0, 0], 6.0),
      ),
      ...SHIFT_REG_74HC595.eastPins.map(([id, label], i) =>
        id === 'VCC'
          ? lead(id, label, 'power_in', shiftReg595Tip('east', i), [1, 0, 0], 6.0)
          : lead(id, label, 'passive', shiftReg595Tip('east', i), [1, 0, 0], 6.0),
      ),
    ],
  ),

  adc_ads1115: spec(
    'adc_ads1115',
    {
      name: 'ADS1115 16-Bit 4-Ch I2C ADC Breakout',
      shortName: 'ADS1115',
      category: 'Passives',
      description: '16-bit 4-channel I2C analog-to-digital converter with programmable gain amplifier (generic blue GY-ADS1115 10-pin board, 2.0-5.5 V).',
      massGrams: 2.0,
      unitPriceUsd: 2.5,
      idleCurrentMa: 0.2,
      peakCurrentMa: 1.0,
      sizeCm: boardSize(ADC_ADS1115, 1.3),
      defaultColor: '#1d55b0',
    },
    modulePins(ADC_ADS1115, {
      VDD: P('power_in', 5.5, 'VDD (2.0-5.5 V)'),
      GND,
      SCL: P('i2c_scl', 5.5, 'SCL (I2C Clock, 10k pull-up)'),
      SDA: P('i2c_sda', 5.5, 'SDA (I2C Data, 10k pull-up)'),
      ADDR: P('passive', 5.5, 'ADDR (I2C Address Select)'),
      ALRT: P('passive', 5.5, 'ALRT (Comparator Alert/Ready)'),
      A0: P('passive', 5.5, 'A0 (Analog In 0)'),
      A1: P('passive', 5.5, 'A1 (Analog In 1)'),
      A2: P('passive', 5.5, 'A2 (Analog In 2)'),
      A3: P('passive', 5.5, 'A3 (Analog In 3)'),
    }),
  ),
};
