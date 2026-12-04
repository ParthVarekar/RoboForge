import type { InputKind } from '../../../schema/kinds/inputs';
import {
  ADC_ADS1115,
  DIODE_1N5819,
  LEVEL_SHIFTER_4CH,
  RESISTOR_220,
  SHIFT_REG_74HC595,
} from '../../../catalog/expansion/inputsGeometry';
import { axialDiode, axialResistor, dipLoose, msop } from '../../kit/expansion/inputs';
import { chipPassive, sot23 } from '../../kit/packages';
import { moduleBoard } from '../moduleKit';
import type { PartBuilder } from '../types';

/**
 * Lane D of the parts expansion (inputs, communication, logic and small drivers); see docs/PARTS_BUILD_PLAN.md. Only lane D edits this file.
 * One builder per kind in `INPUT_KINDS`. Build on `moduleBoard` (`../moduleKit`) and the kit packages; put packages this
 * lane adds in `viewport/kit/expansion/inputs.ts`.
 */

/* ================================================================== Batch 1 builders */

const buildResistor220: PartBuilder = ({ group }) => {
  axialResistor(group, { ohms: 220, ...RESISTOR_220 });
};

const buildDiode1n5819: PartBuilder = ({ group }) => {
  axialDiode(group, { marking: '1N5819', ...DIODE_1N5819 });
};

const buildLevelShifter4ch: PartBuilder = ({ group }) => {
  const g = LEVEL_SHIFTER_4CH;
  // 4 channels aligned horizontally with HV1/LV1, HV2/LV2, HV3/LV3, HV4/LV4
  const chX = [1.675, 4.215, 11.835, 14.375] as const;
  // spaced 3.25 mm apart so 2.9 mm SOT-23 bodies have a clean 0.35 mm gap
  const fetX = [1.85, 5.1, 10.95, 14.2] as const;
  const hvLabels = ['HV1', 'HV2', 'HV', 'GND', 'HV3', 'HV4'] as const;
  const lvLabels = ['LV1', 'LV2', 'LV', 'GND', 'LV3', 'LV4'] as const;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      // GND trace bridging GND_HV and GND_LV down the centre-right
      p.trace([[9.295, 1.585], [9.295, 11.745]], 0.45);
      // HV & LV supply rail traces routed along the centre band clear of pin labels
      p.trace([[6.755, 1.585], [6.755, 4.85], [1.85, 4.85]], 0.25);
      p.trace([[6.755, 4.85], [14.2, 4.85]], 0.25);
      p.trace([[6.755, 11.745], [6.755, 8.48], [1.85, 8.48]], 0.25);
      p.trace([[6.755, 8.48], [14.2, 8.48]], 0.25);
      // signal traces and SMD pads for each of the 4 channels
      chX.forEach((cx, i) => {
        const fx = fetX[i]!;
        p.trace([[cx, 1.585], [fx, 4.85], [fx, 6.665], [fx, 8.48], [cx, 11.745]], 0.22);
        p.pad(fx - 0.65, 4.85, 0.7, 0.85, { finish: 'tin' });
        p.pad(fx + 0.65, 4.85, 0.7, 0.85, { finish: 'tin' });
        p.pad(fx - 0.65, 8.48, 0.7, 0.85, { finish: 'tin' });
        p.pad(fx + 0.65, 8.48, 0.7, 0.85, { finish: 'tin' });
        p.pad(fx, 6.665, 2.2, 1.5, { finish: 'tin' });
      });
      // crisp upright silkscreen labels sitting cleanly between spacers (2.83 / 10.50) and resistors (4.45 / 8.88)
      hvLabels.forEach((lbl, i) => p.silkText(lbl, 1.675 + i * 2.54, 3.6, 0.65, { weight: 700 }));
      lvLabels.forEach((lbl, i) => p.silkText(lbl, 1.675 + i * 2.54, 9.73, 0.65, { weight: 700 }));
      p.silkText('BSS138', 8.02, 6.665, 0.72, { weight: 700 });
      p.via(8.02, 5.5);
      p.via(8.02, 7.83);
    },
  });
  const at = board.at;
  for (const fx of fetX) {
    // 4 x BSS138 N-channel MOSFETs in SOT-23 across the centre line
    sot23(group, { at: at(fx, 6.665), rot: Math.PI / 2, leads: 3, marking: ['J1'] });
    // 8 x 10 kOhm pull-up resistors (0603), 4 HV-side and 4 LV-side
    chipPassive(group, { at: at(fx, 4.85), code: '0603', kind: 'R', marking: '103' });
    chipPassive(group, { at: at(fx, 8.48), code: '0603', kind: 'R', marking: '103' });
  }
};

const buildShiftReg74hc595: PartBuilder = ({ group }) => {
  dipLoose(group, {
    pins: SHIFT_REG_74HC595.pins,
    bodyLenMm: SHIFT_REG_74HC595.bodyLenMm,
    bodyWidthMm: SHIFT_REG_74HC595.bodyWidthMm,
    bodyHeightMm: SHIFT_REG_74HC595.bodyHeightMm,
    liftMm: SHIFT_REG_74HC595.liftMm,
    rowSpacingMm: SHIFT_REG_74HC595.rowSpacingMm,
    pitchMm: SHIFT_REG_74HC595.pitchMm,
    footXMm: SHIFT_REG_74HC595.footXMm,
    footYMm: SHIFT_REG_74HC595.footYMm,
    marking: ['SN74HC595N', '2418'],
  });
};

const buildAdcAds1115: PartBuilder = ({ group }) => {
  const g = ADC_ADS1115;
  const pinLabels = ['VDD', 'GND', 'SCL', 'SDA', 'ADDR', 'ALRT', 'A0', 'A1', 'A2', 'A3'] as const;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(7.0, 1.8, 14.0, 7.6);
      p.silkText('ADS1115', 14.0, 2.3, 1.35, { weight: 700 });
      p.silkText('16-BIT I2C ADC', 14.0, 3.85, 0.72);
      // traces fanning from the 10-pin south header (x = 2.57 + i*2.54) to the VSSOP-10 IC at (14, 6.6)
      for (let i = 0; i < 10; i += 1) {
        const px = 2.57 + i * 2.54;
        const targetX = i < 5 ? 11.8 : 16.2;
        const targetY = 5.4 + (i % 5) * 0.6;
        p.trace([[px, 14.8], [px, 10.0], [targetX, targetY]], 0.25);
        // pin labels clearly north of the 2.5 mm header spacers (spacer north edge = 13.56 mm)
        p.silkText(pinLabels[i]!, px, 11.9, 0.78, { rot: -Math.PI / 2, weight: 700 });
      }
      // SMD pads under the passives and IC
      for (const [rx, ry] of [[6.2, 6.0], [6.2, 8.0], [9.0, 6.0], [9.0, 8.0], [19.2, 6.0], [19.2, 8.0], [21.8, 6.0], [21.8, 8.0]] as const) {
        p.pad(rx - 0.65, ry, 0.7, 0.85, { finish: 'tin' });
        p.pad(rx + 0.65, ry, 0.7, 0.85, { finish: 'tin' });
      }
      p.via(5.0, 9.6);
      p.via(23.0, 9.6);
      p.via(10.8, 4.4);
      p.via(17.2, 4.4);
    },
  });
  const at = board.at;
  // TI ADS1115 in VSSOP-10 (3.0 x 3.0 mm body, 0.5 mm lead pitch)
  msop(group, { at: at(14.0, 6.6), pins: 10, bodyWMm: 3.0, bodyLMm: 3.0, pitchMm: 0.5, marking: ['ADS1115'] });
  // 4 x 10 kOhm pull-up/pull-down resistors (SDA, SCL, ALRT, ADDR)
  chipPassive(group, { at: at(6.2, 6.0), code: '0603', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(6.2, 8.0), code: '0603', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(9.0, 6.0), code: '0603', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(9.0, 8.0), code: '0603', kind: 'R', marking: '103' });
  // decoupling capacitors and analog input filter passives
  chipPassive(group, { at: at(19.2, 6.0), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(19.2, 8.0), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(21.8, 6.0), code: '0603', kind: 'L' });
  chipPassive(group, { at: at(21.8, 8.0), code: '0603', kind: 'C' });
};

export const INPUT_BUILDERS: Record<InputKind, PartBuilder> = {
  resistor_220_330: buildResistor220,
  diode_1n5819: buildDiode1n5819,
  level_shifter_4ch: buildLevelShifter4ch,
  shift_reg_74hc595: buildShiftReg74hc595,
  adc_ads1115: buildAdcAds1115,
};
