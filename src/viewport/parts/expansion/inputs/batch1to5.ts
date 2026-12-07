import * as THREE from 'three';
import {
  ADC_ADS1115,
  BALL_CASTER,
  DIODE_1N5819,
  DRV8825_MODULE,
  FT232RL_USB_TTL,
  HM10_BLE,
  IR_REMOTE_NEC,
  KEYPAD_4X4,
  L9110S_MODULE,
  L9110S_TERM_CENTERS,
  L9110S_TERM_Y_MM,
  LEVEL_SHIFTER_4CH,
  LIMIT_KW11,
  LORA_SX1278,
  MOSFET_PWM_MODULE,
  MOSFET_PWM_TERM_X,
  RC522_RFID,
  RESISTOR_220,
  RF433_PAIR,
  RGB_LED_5MM,
  ROTARY_KY040,
  SEG7_5161AS,
  SHIFT_REG_74HC595,
  SLIDE_SS12D00,
  TMC2209_MODULE,
  TOUCH_TTP223,
  TRIMPOT_10K,
  ULN2003_ARRAY,
  ULN2003_JST,
  keypad4x4Tip,
  rf433Tip,
  uln2003JstTip,
} from '../../../../catalog/expansion/inputsGeometry';
import {
  airCoreCoil,
  axialDiode,
  axialResistor,
  dipLoose,
  dpak,
  ec11Encoder,
  irRemote21Texture,
  jstXhShroud,
  keypad4x4Texture,
  miniUsb,
  msop,
  sevenSeg1Texture,
  smdTrimpot,
  springAntenna,
} from '../../../kit/expansion/inputs';
import { labelTexture } from '../../../kit/boardArt';
import { addFemaleHeaders, addHeaderPins } from '../../../kit/headers';
import { leadTube, v3 } from '../../../kit/leads';
import { chipPassive, crystalHc49s, crystalSmd3225, decal, ledSmd, mesh, qfn, rbox, shieldCan, soic, sot23, tssop } from '../../../kit/packages';
import { PBR, plastic } from '../../../kit/pbr';
import { MM, buildPcb } from '../../../kit/pcb';
import { dip, screwTerminal, trimpot3362 } from '../../../kit/thruhole';
import { moduleBoard } from '../../moduleKit';
import { box, cyl, cylAlong } from '../../shapes';
import type { PartBuilder } from '../../types';

/**
 * Lane D of the parts expansion (inputs, communication, logic and small drivers); see docs/PARTS_BUILD_PLAN.md. Only lane D edits this file.
 * One builder per kind in `INPUT_KINDS`. Build on `moduleBoard` (`../moduleKit`) and the kit packages; put packages this
 * lane adds in `viewport/kit/expansion/inputs.ts`.
 */

/* ================================================================== Batch 1 builders */

const buildResistor220: PartBuilder = ({ group, instance }) => {
  axialResistor(group, { ohms: instance.parameters?.resistanceOhms ?? 220, ...RESISTOR_220 });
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

/* ================================================================== Batch 2 builders */

const buildDrv8825: PartBuilder = ({ group }) => {
  const g = DRV8825_MODULE;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(3.2, 6.2, 8.84, 10.6);
      p.silkText('DRV8825', 7.62, 18.6, 1.05, { weight: 700 });
      for (let i = 0; i < 8; i += 1) {
        const y = 1.27 + i * 2.54;
        p.trace([[1.27, y], [4.5, Math.min(16.0, Math.max(6.8, y))]], 0.25);
        p.trace([[13.97, y], [10.74, Math.min(16.0, Math.max(6.8, y))]], 0.25);
      }
      for (const vy of [8.0, 10.0, 12.0, 14.0]) {
        p.via(6.6, vy);
        p.via(8.64, vy);
      }
    },
  });
  const at = board.at;
  smdTrimpot(group, { at: at(7.62, 3.6) });
  tssop(group, { at: at(7.62, 11.4), pins: 28, marking: ['DRV8825'] });
  // sense resistors (R100) and charge-pump / decoupling capacitors
  chipPassive(group, { at: at(4.4, 3.6), code: '0805', kind: 'R', marking: 'R100', rot: Math.PI / 2 });
  chipPassive(group, { at: at(10.84, 3.6), code: '0805', kind: 'R', marking: 'R100', rot: Math.PI / 2 });
  chipPassive(group, { at: at(4.4, 6.2), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(10.84, 6.2), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(4.4, 17.0), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(10.84, 17.0), code: '0603', kind: 'R', marking: '103' });
};

const buildTmc2209: PartBuilder = ({ group }) => {
  const g = TMC2209_MODULE;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(3.2, 6.2, 8.84, 10.6);
      // gold thermal via array around the QFN-28 core
      for (let gx = 0; gx < 3; gx += 1) {
        for (let gy = 0; gy < 3; gy += 1) {
          p.pad(6.22 + gx * 1.4, 14.2 + gy * 1.3, 0.85, 0.85, { finish: 'gold' });
          p.via(6.22 + gx * 1.4, 14.2 + gy * 1.3);
        }
      }
      p.silkText('TMC2209', 7.62, 18.7, 1.05, { weight: 700 });
      for (let i = 0; i < 8; i += 1) {
        const y = 1.27 + i * 2.54;
        p.trace([[1.27, y], [4.9, Math.min(13.2, Math.max(7.2, y))]], 0.25);
        p.trace([[13.97, y], [10.34, Math.min(13.2, Math.max(7.2, y))]], 0.25);
      }
    },
  });
  const at = board.at;
  smdTrimpot(group, { at: at(7.62, 3.6) });
  qfn(group, { at: at(7.62, 10.0), size: 5.0, pins: 28, marking: ['TMC2209', 'LA'] });
  // 0.11 ohm sense resistors (R110) and bypass caps
  chipPassive(group, { at: at(4.3, 3.6), code: '0805', kind: 'R', marking: 'R110', rot: Math.PI / 2 });
  chipPassive(group, { at: at(10.94, 3.6), code: '0805', kind: 'R', marking: 'R110', rot: Math.PI / 2 });
  chipPassive(group, { at: at(4.4, 6.2), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(10.84, 6.2), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(4.4, 14.8), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(10.84, 14.8), code: '0603', kind: 'C' });
};

const buildL9110s: PartBuilder = ({ group }) => {
  const g = L9110S_MODULE;
  const pinLabels = ['B-1A', 'B-1B', 'GND', 'VCC', 'A-1A', 'A-1B'] as const;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(5.5, 8.6, 18.0, 8.0);
      p.silkText('L9110S', 14.5, 9.6, 1.15, { weight: 700 });
      p.silkText('MOTOR B', L9110S_TERM_CENTERS[0], 8.6, 0.72, { weight: 700 });
      p.silkText('MOTOR A', L9110S_TERM_CENTERS[1], 8.6, 0.72, { weight: 700 });
      // traces from south 6-pin header to both SOIC-8 L9110S drivers
      pinLabels.forEach((lbl, i) => {
        const px = 8.15 + i * 2.54;
        const targetX = i < 3 ? L9110S_TERM_CENTERS[0] : L9110S_TERM_CENTERS[1];
        p.trace([[px, 20.5], [px, 16.5], [targetX, 13.0]], 0.3);
        p.silkText(lbl, px, 17.5, 0.72, { rot: -Math.PI / 2, weight: 700 });
      });
      // heavy motor output traces from SOIC-8 drivers to north screw terminals
      for (const cx of L9110S_TERM_CENTERS) {
        p.trace([[cx - 2.0, 12.6], [cx - 2.54, L9110S_TERM_Y_MM]], 0.55);
        p.trace([[cx + 2.0, 12.6], [cx + 2.54, L9110S_TERM_Y_MM]], 0.55);
      }
      p.via(5.5, 13.5);
      p.via(23.5, 13.5);
    },
  });
  const at = board.at;
  // two 2-way 5.08 mm screw terminals along the north edge (wire mouths face north = -Z)
  for (const cx of L9110S_TERM_CENTERS) {
    screwTerminal(group, { at: at(cx, L9110S_TERM_Y_MM), ways: 2, color: 0x24824d });
  }
  // dual L9110S SOIC-8 H-bridge chips (rotated -PI/2 so laser text reads upright in Top view)
  soic(group, { at: at(L9110S_TERM_CENTERS[0], 12.8), pins: 8, rot: -Math.PI / 2, marking: ['L9110S'] });
  soic(group, { at: at(L9110S_TERM_CENTERS[1], 12.8), pins: 8, rot: -Math.PI / 2, marking: ['L9110S'] });
  // power LED + resistor + decoupling capacitors (clear of the side mounting holes)
  ledSmd(group, { at: at(14.5, 12.8), code: '0805', color: 0xd93030, glow: 0.04 });
  chipPassive(group, { at: at(14.5, 14.8), code: '0603', kind: 'R', marking: '102' });
  chipPassive(group, { at: at(5.6, 15.6), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(23.4, 15.6), code: '0603', kind: 'C' });
};

const buildMosfetDriverPwm: PartBuilder = ({ group }) => {
  const g = MOSFET_PWM_MODULE;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      // wide copper bus pours for high-current 15 A DC+/DC- and OUT+/OUT- paths
      p.pour(8.0, 2.2, 18.0, 4.6);
      p.pour(8.0, 7.6, 18.0, 3.6);
      p.trace([[MOSFET_PWM_TERM_X.west, 5.96], [MOSFET_PWM_TERM_X.east, 5.96]], 0.9);
      p.trace([[MOSFET_PWM_TERM_X.west, 11.04], [13.4, 11.04]], 0.9);
      p.trace([[20.6, 11.04], [MOSFET_PWM_TERM_X.east, 11.04]], 0.9);
      p.trace([[15.73, 14.8], [13.4, 11.6]], 0.3);
      p.trace([[18.27, 14.8], [18.27, 11.04]], 0.35);
      p.silkText('DC+', 8.4, 2.2, 0.78, { weight: 700, align: 'left' });
      p.silkText('DC-', 8.4, 14.8, 0.78, { weight: 700, align: 'left' });
      p.silkText('OUT+', 25.6, 2.2, 0.78, { weight: 700, align: 'right' });
      p.silkText('OUT-', 25.6, 14.8, 0.78, { weight: 700, align: 'right' });
      p.silkText('PWM', 15.73, 12.6, 0.7, { weight: 700 });
      p.silkText('GND', 18.27, 12.6, 0.7, { weight: 700 });
      p.silkText('D4184', 17.0, 1.35, 0.9, { weight: 700 });
    },
  });
  const at = board.at;
  // west input screw terminal (wire mouths face west: rot +PI/2) and east output screw terminal (face east: rot -PI/2)
  screwTerminal(group, { at: at(MOSFET_PWM_TERM_X.west, 8.5), ways: 2, rot: Math.PI / 2, color: 0x2b7fd0 });
  screwTerminal(group, { at: at(MOSFET_PWM_TERM_X.east, 8.5), ways: 2, rot: -Math.PI / 2, color: 0x2b7fd0 });
  // dual parallel AOD4184 TO-252 (DPAK) MOSFETs positioned cleanly above the PWM/GND labels
  dpak(group, { at: at(13.3, 6.4), marking: ['AOD', '4184'] });
  dpak(group, { at: at(20.7, 6.4), marking: ['AOD', '4184'] });
  // gate resistors + status LED
  chipPassive(group, { at: at(12.2, 14.8), code: '0603', kind: 'R', marking: '101' });
  chipPassive(group, { at: at(21.8, 14.8), code: '0603', kind: 'R', marking: '103' });
  ledSmd(group, { at: at(17.0, 9.2), code: '0805', color: 0x2ed060, glow: 0.04 });
};

const buildRotaryEncoderKy040: PartBuilder = ({ group }) => {
  const g = ROTARY_KY040;
  const labels = ['CLK', 'DT', 'SW', '+', 'GND'] as const;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(11.0, 3.0, 14.0, 13.0);
      p.silkText('KY-040', 8.8, 1.9, 1.05, { weight: 700 });
      // traces from the 5 west pins to the EC11 encoder terminals, labels neatly above each trace
      for (let i = 0; i < 5; i += 1) {
        const y = 4.42 + i * 2.54;
        p.trace([[2.4, y], [11.5, y], [15.0, 6.0 + i * 1.75]], 0.28);
        p.silkText(labels[i]!, 4.2, y - 0.85, 0.78, { align: 'left', weight: 700 });
      }
      // pads for the three 10 kOhm pull-up resistors
      for (const ry of [5.5, 9.5, 13.5]) {
        p.pad(9.2, ry - 0.65, 0.85, 0.7, { finish: 'tin' });
        p.pad(9.2, ry + 0.65, 0.85, 0.7, { finish: 'tin' });
      }
      p.via(11.5, 3.0);
      p.via(11.5, 16.0);
    },
  });
  const at = board.at;
  // EC11 rotary encoder centred on the east half
  ec11Encoder(group, { at: at(18.5, 9.5) });
  // 3 x 10 kOhm pull-up resistors (CLK, DT, SW)
  for (const ry of [5.5, 9.5, 13.5]) {
    chipPassive(group, { at: at(9.2, ry), code: '0603', kind: 'R', marking: '103', rot: Math.PI / 2 });
  }
};

/* ================================================================== Batch 3 builders */

const buildKeypad4x4: PartBuilder = ({ group }) => {
  const g = KEYPAD_4X4;
  // main flat 69 x 76 x 1.0 mm membrane pad
  group.add(mesh(rbox(g.padWMm, g.padThickMm, g.padDMm, 0.4), plastic(0x1b1c20, 0.58), 0, (g.padThickMm / 2) * MM, g.padCenterZMm * MM));
  const face = decal(keypad4x4Texture(), g.padWMm - 0.6, g.padDMm - 0.6, g.padThickMm * MM + 0.002);
  face.position.z = g.padCenterZMm * MM;
  group.add(face);
  // raised keys over the printed layout (owner review 2026-12-05: the face was only a flat picture): a light frame
  // ring and an embossed coloured dome per key, with its legend on top
  const keys = ['123A', '456B', '789C', '*0#D'];
  const frame = plastic(0xe3e5e9, 0.5);
  const top = g.padThickMm;
  keys.forEach((row, r) => {
    [...row].forEach((ch, c) => {
      const x = -g.padWMm / 2 + 4.6 + 6.8 + c * 15.4;
      const z = g.padCenterZMm - g.padDMm / 2 + 5.1 + 7.4 + r * 17.0;
      const red = c === 3 || ch === '*' || ch === '#';
      group.add(mesh(rbox(13.6, 0.3, 14.8, 0.9), frame, x * MM, (top + 0.15) * MM, z * MM));
      group.add(mesh(rbox(11.8, 0.9, 13.0, 0.5, 3), plastic(red ? 0xb3322c : 0x255fa6, 0.38, 0.25), x * MM, (top + 0.3 + 0.45) * MM, z * MM));
      const legend = decal(labelTexture([ch], { wPx: 128, hPx: 128, color: '#f8fafc', weight: 800, sizes: [96] }), 8.5, 8.5, (top + 1.2) * MM + 0.003);
      legend.position.x = x * MM;
      legend.position.z = z * MM;
      group.add(legend);
    });
  });

  // translucent flex ribbon tail connecting the south edge of the keypad to the 8-pin female header
  const padSouthMm = g.padCenterZMm + g.padDMm / 2;
  const ribbonMidZ = (padSouthMm + g.connectorZMm) / 2;
  const ribbonLen = g.connectorZMm - padSouthMm;
  group.add(mesh(rbox(g.ribbonWMm, 0.35, ribbonLen, 0.08), plastic(0x3a3e46, 0.45, 0.15), 0, 0.22 * MM, ribbonMidZ * MM));
  // 8 subtle printed silver tracks along the ribbon
  for (let i = 0; i < 8; i += 1) {
    const tx = (i - 3.5) * g.pitchMm;
    group.add(mesh(new THREE.BoxGeometry(0.65 * MM, 0.06 * MM, (ribbonLen - 1.0) * MM), PBR.aluminium(), tx * MM, 0.42 * MM, ribbonMidZ * MM, false));
  }
  // 8-way 2.54 mm female housing (standing on bench y = 0..8.5 mm, sockets facing up)
  const strip = g.pins.map((_, i) => keypad4x4Tip(i));
  addFemaleHeaders(group, { strips: [strip], boardTop: 0.2 * MM, boardBottom: 0.2 * MM });
};

const buildTouchTtp223: PartBuilder = ({ group }) => {
  const g = TOUCH_TTP223;
  const labels = ['VCC', 'I/O', 'GND'] as const;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      // circular copper-under-mask touch pad on the north half
      p.pour(1.5, 1.1, 8.0, 7.6);
      p.silkCircle(5.5, 4.9, 3.6, 0.22);
      p.silkCircle(5.5, 4.9, 2.3, 0.15);
      p.silkText('TOUCH', 5.5, 4.9, 0.72, { weight: 700 });
      // A & B jumper solder pads
      p.pad(2.0, 9.6, 0.9, 0.7, { finish: 'tin' });
      p.pad(3.1, 9.6, 0.9, 0.7, { finish: 'tin' });
      p.silkText('A', 2.55, 8.5, 0.55);
      p.pad(7.9, 9.6, 0.9, 0.7, { finish: 'tin' });
      p.pad(9.0, 9.6, 0.9, 0.7, { finish: 'tin' });
      p.silkText('B', 8.45, 8.5, 0.55);
      // traces and labels for VCC, I/O, GND
      labels.forEach((lbl, i) => {
        const px = 2.96 + i * 2.54;
        p.trace([[px, 13.0], [px, 10.6], [5.5, 9.8]], 0.24);
        p.silkText(lbl, px, 11.2, 0.58, { weight: 700 });
      });
    },
  });
  const at = board.at;
  // TTP223-BA6 in SOT-23-6 (rotated -PI/2 so "223" reads upright in Top view)
  sot23(group, { at: at(5.5, 9.6), leads: 6, rot: -Math.PI / 2, marking: ['223'] });
  // decoupling cap and status LED in north corners clear of pin labels
  chipPassive(group, { at: at(1.6, 1.6), code: '0603', kind: 'C' });
  ledSmd(group, { at: at(9.4, 1.6), code: '0603', color: 0xd93030, glow: 0.04 });
};

const buildLimitSwitchKw11: PartBuilder = ({ group }) => {
  const g = LIMIT_KW11;
  // black PBT body resting flat on its 20.0 x 10.2 mm face (y = 0..6.4 mm)
  group.add(mesh(rbox(g.wMm, g.hMm, g.dMm, 0.4), plastic(0x191a1d, 0.56), 0, (g.hMm / 2) * MM, 0));
  // two mounting-hole bushings through the flat face
  for (const hx of [-4.75, 4.75]) {
    group.add(cyl(1.35 * MM, (g.hMm + 0.08) * MM, plastic(0x0a0a0c, 0.85), hx * MM, (g.hMm / 2) * MM, 1.4 * MM, 20));
  }
  // small red snap-action plunger peeking out north edge
  group.add(mesh(rbox(2.2, 2.4, 1.8, 0.2), plastic(0xb82e28, 0.48), -3.5 * MM, (g.hMm / 2) * MM, (-g.dMm / 2 - 0.6) * MM));
  // stainless steel hinge lever pivoted near NW corner, angled outward across north edge to roller at NE
  const lever = new THREE.Group();
  lever.position.set(-8.6 * MM, (g.hMm / 2) * MM, (-g.dMm / 2 - 0.2) * MM);
  lever.rotation.y = 0.16;
  lever.add(mesh(rbox(19.0, 4.0, 0.45, 0.08), PBR.steel(), 9.5 * MM, 0, -0.6 * MM));
  // roller fork + 5 mm white nylon roller wheel at lever tip
  lever.add(cyl(2.5 * MM, 3.6 * MM, plastic(0xedeae2, 0.45), 18.8 * MM, 0, -2.5 * MM, 28));
  lever.add(cyl(0.8 * MM, 4.2 * MM, PBR.steel(), 18.8 * MM, 0, -2.5 * MM, 16));
  group.add(lever);
  // three flat brass/tinned solder tabs extending south (+Z)
  for (const [, , xMm] of g.tabs) {
    group.add(mesh(rbox(0.55, 3.2, g.tabLenMm + 0.6, 0.06), PBR.brass(), xMm * MM, (g.hMm / 2) * MM, (g.dMm / 2 + g.tabLenMm / 2 - 0.3) * MM));
  }
};

const buildSlideSwitchSpdt: PartBuilder = ({ group }) => {
  const g = SLIDE_SS12D00;
  // black phenolic base + stamped steel top cover standing at y = liftMm
  group.add(mesh(rbox(g.wMm, 1.8, g.dMm, 0.15), plastic(0x1c1c20, 0.62), 0, (g.liftMm + 0.9) * MM, 0));
  group.add(mesh(rbox(g.wMm + 0.2, g.bodyHMm - 1.8, g.dMm + 0.2, 0.2), PBR.steel(), 0, (g.liftMm + 1.8 + (g.bodyHMm - 1.8) / 2) * MM, 0));
  // recessed dark slot on top + black actuator handle slid to the west (A-COM closed)
  group.add(mesh(new THREE.BoxGeometry(5.6 * MM, 0.2 * MM, 1.8 * MM), plastic(0x0c0c0e, 0.8), 0, (g.liftMm + g.bodyHMm + 0.02) * MM, 0, false));
  group.add(mesh(rbox(2.0, g.handleHMm, 1.8, 0.15), plastic(0x16171a, 0.48), -1.1 * MM, (g.liftMm + g.bodyHMm + g.handleHMm / 2) * MM, 0));
  // three legs at 2.54 mm pitch dropping down and bending forward into south bench feet
  for (let i = 0; i < 3; i += 1) {
    const xMm = (i - 1) * g.pitchMm;
    group.add(
      leadTube(
        [v3(xMm * MM, (g.liftMm + 0.4) * MM, 0), v3(xMm * MM, g.footYMm * MM, 0), v3(xMm * MM, g.footYMm * MM, g.footZMm * MM)],
        0.26 * MM,
        PBR.tin(),
        0.5 * MM,
        6,
      ),
    );
  }
};

const buildIrRemoteNec: PartBuilder = ({ group }) => {
  const g = IR_REMOTE_NEC;
  // slim matte charcoal ABS body (40 x 86 x 6.5 mm)
  group.add(mesh(rbox(g.wMm, g.hMm, g.dMm, 1.4), plastic(0x1c1d21, 0.54, 0.12), 0, (g.hMm / 2) * MM, 0));
  // 21-key membrane top face decal
  group.add(decal(irRemote21Texture(), g.wMm - 1.2, g.dMm - 1.2, g.hMm * MM + 0.002));
  // subtle 5 mm clear IR emitter LED peeking out north end (-Z)
  group.add(cylAlong('z', 2.2 * MM, 2.4 * MM, plastic(0x2e2b38, 0.15, 0.8), 0, (g.hMm / 2) * MM, (-g.dMm / 2 - 0.5) * MM, 24));
  // embossed membrane buttons over the printed layout (owner review 2026-12-05: was only the flat print): a low
  // dome per key in the key's colour, its legend on the dome
  const colX = [-11.2, 0, 11.2];
  const rows: ReadonlyArray<ReadonlyArray<readonly [string, number]>> = [
    [['CH-', 0x9c2d28], ['CH', 0x9c2d28], ['CH+', 0x9c2d28]],
    [['<<', 0x2d5c9e], ['>>', 0x2d5c9e], ['>||', 0x2b7a4b]],
    [['-', 0x2d5c9e], ['+', 0x2d5c9e], ['EQ', 0xb56e24]],
    [['0', 0x2c2f36], ['100+', 0x2c2f36], ['200+', 0x2c2f36]],
    [['1', 0x2c2f36], ['2', 0x2c2f36], ['3', 0x2c2f36]],
    [['4', 0x2c2f36], ['5', 0x2c2f36], ['6', 0x2c2f36]],
    [['7', 0x2c2f36], ['8', 0x2c2f36], ['9', 0x2c2f36]],
  ];
  const domeGeo = new THREE.SphereGeometry(3.5 * MM, 20, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  domeGeo.scale(1, 0.3, 1);
  const ring = new THREE.TorusGeometry(3.85 * MM, 0.32 * MM, 5, 24);
  ring.rotateX(Math.PI / 2);
  rows.forEach((row, r) => {
    // key centres as on the printed layout (400 x 860 px over 38.8 x 84.8 mm)
    const zMm = -32.15 + r * 10.45;
    row.forEach(([label, color], c) => {
      const xMm = colX[c]! * 0.97;
      group.add(mesh(ring, plastic(0xd8dbe0, 0.45), xMm * MM, g.hMm * MM + 0.05 * MM, zMm * MM, false));
      group.add(mesh(domeGeo, plastic(color, 0.4, 0.3), xMm * MM, g.hMm * MM, zMm * MM));
      const legend = decal(labelTexture([label], { wPx: 128, hPx: 128, color: '#f8fafc', weight: 800, sizes: [label.length > 2 ? 46 : 64] }), 5.6, 5.6, g.hMm * MM + 1.06 * MM + 0.003);
      legend.position.set(xMm * MM, legend.position.y, zMm * MM);
      group.add(legend);
    });
  });
};

/* ================================================================== Batch 4 builders */

const buildTrimpot10k: PartBuilder = ({ group }) => {
  const g = TRIMPOT_10K;
  trimpot3362(group, { at: v3(0, g.liftMm * MM, 0) });
  // side "103" marking on the south face
  const tex = labelTexture(['103'], { wPx: 192, hPx: 128, color: 'rgba(242,244,248,0.92)' });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(4.2 * MM, 2.4 * MM), new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false }));
  face.position.set(0, (g.liftMm + 2.3) * MM, 3.32 * MM);
  group.add(face);
  for (let i = 0; i < 3; i += 1) {
    const xMm = (i - 1) * g.pitchMm;
    group.add(
      leadTube(
        [v3(xMm * MM, (g.liftMm + 0.3) * MM, 0), v3(xMm * MM, g.footYMm * MM, 0), v3(xMm * MM, g.footYMm * MM, g.footZMm * MM)],
        0.24 * MM,
        PBR.tin(),
        0.5 * MM,
        6,
      ),
    );
  }
};

const buildRgbLed5mm: PartBuilder = ({ group }) => {
  const g = RGB_LED_5MM;
  const yBase = g.yBaseMm * MM;
  const epoxy = new THREE.MeshPhysicalMaterial({
    color: 0xeaf0f6,
    roughness: 0.14,
    metalness: 0,
    transparent: true,
    opacity: 0.72,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });

  // flange with the flat on the Red (-x) side
  const fl = new THREE.Shape();
  const r = 2.9;
  const flatX = 2.5;
  const a0 = Math.acos(flatX / r);
  fl.absarc(0, 0, r, Math.PI + a0, Math.PI * 3 - a0, false);
  fl.lineTo(-flatX, Math.sqrt(r * r - flatX * flatX));
  fl.closePath();
  const flGeo = new THREE.ExtrudeGeometry(fl, { depth: 1.0, bevelEnabled: false, curveSegments: 40 });
  flGeo.scale(MM, MM, MM);
  flGeo.rotateX(-Math.PI / 2);
  group.add(mesh(flGeo, epoxy, 0, yBase, 0));

  // clear 5 mm dome
  const prof: THREE.Vector2[] = [new THREE.Vector2(2.5, 1.0), new THREE.Vector2(2.5, 6.1)];
  for (let i = 1; i <= 16; i += 1) {
    const t = (i / 16) * (Math.PI / 2);
    prof.push(new THREE.Vector2(2.5 * Math.cos(t), 6.1 + 2.5 * Math.sin(t)));
  }
  const bodyGeo = new THREE.LatheGeometry(prof, 48);
  bodyGeo.scale(MM, MM, MM);
  group.add(mesh(bodyGeo, epoxy, 0, yBase, 0));

  // internal lead frame: 4 posts + tiny R/G/B micro-dies visible inside the clear dome
  const frame = PBR.steel();
  const innerX = [-1.5, -0.5, 0.5, 1.5];
  innerX.forEach((ix, i) => {
    group.add(mesh(new THREE.BoxGeometry(0.38 * MM, (i === 1 ? 4.2 : 3.4) * MM, 0.35 * MM), frame, ix * MM, yBase + (i === 1 ? 3.1 : 2.7) * MM, 0, false));
  });
  for (const [dx, col] of [[-0.85, 0xc8281e], [-0.45, 0x2f8f3a], [-0.05, 0x2453b3]] as const) {
    group.add(mesh(new THREE.BoxGeometry(0.32 * MM, 0.22 * MM, 0.32 * MM), plastic(col, 0.35), dx * MM, yBase + 5.1 * MM, 0, false));
  }

  // 4 formed legs leaving at 1.27 mm and fanning to 2.54 mm feet (GND common cathode extends longest!)
  g.pins.forEach(([, , footX, footZ], i) => {
    const startX = (i - 1.5) * 1.27;
    group.add(
      leadTube(
        [
          v3(startX * MM, yBase + 0.4 * MM, 0),
          v3(footX * MM, (g.yBaseMm * 0.45) * MM, 0),
          v3(footX * MM, g.footYMm * MM, 0),
          v3(footX * MM, g.footYMm * MM, footZ * MM),
        ],
        0.24 * MM,
        PBR.tin(),
        0.5 * MM,
        6,
      ),
    );
  });
};

const buildSeg7Single: PartBuilder = ({ group }) => {
  const g = SEG7_5161AS;
  // light-grey moulded housing sides with recessed black top bezel
  group.add(mesh(rbox(g.wMm, g.hMm - 0.5, g.dMm, 0.25), plastic(0xcfd3d8, 0.55), 0, (g.liftMm + (g.hMm - 0.5) / 2) * MM, 0));
  group.add(mesh(rbox(g.wMm - 0.3, 0.6, g.dMm - 0.3, 0.15), plastic(0x161619, 0.48), 0, (g.liftMm + g.hMm - 0.3) * MM, 0));
  group.add(decal(sevenSeg1Texture(), g.wMm - 0.6, g.dMm - 0.6, (g.liftMm + g.hMm) * MM + 0.002));
  // the segments as raised diffuser shapes over the print (owner review 2026-12-05: was only the flat print);
  // positions from the print's own layout (252 x 380 px over the face, italic slant 0.11)
  const pxMm = (g.wMm - 0.6) / 252;
  const face = (g.liftMm + g.hMm) * MM;
  const segMat = plastic(0xd9d5cd, 0.35, 0.2);
  const seg = (cx: number, cy: number, len: number, vertical: boolean) => {
    const t = 24 / 2;
    const l = len / 2;
    const s = new THREE.Shape();
    const pts: Array<[number, number]> = vertical
      ? [[0, -l], [t, -l + t], [t, l - t], [0, l], [-t, l - t], [-t, -l + t]]
      : [[-l + t, -t], [l - t, -t], [l, 0], [l - t, t], [-l + t, t], [-l, 0]];
    pts.forEach(([x, y], i) => {
      // italic slant as in the print, then centred on the face (canvas origin 112, 190 px)
      const px = 112 + cx + x - 0.11 * (cy + y);
      const pz = 190 + cy + y;
      const X = (px - 126) * pxMm;
      const Z = (pz - 190) * pxMm;
      if (i === 0) s.moveTo(X, Z);
      else s.lineTo(X, Z);
    });
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: false });
    geo.rotateX(Math.PI / 2);
    geo.scale(MM, MM, MM);
    group.add(mesh(geo, segMat, 0, face + 0.35 * MM, 0, false));
  };
  for (const cy of [-124, 0, 124]) seg(0, cy, 108, false);
  for (const [cx, cy] of [[-60, -62], [60, -62], [-60, 62], [60, 62]] as const) seg(cx, cy, 114, true);
  group.add(cyl(15 * pxMm * MM, 0.35 * MM, segMat, (204 - 126) * pxMm * MM, face + 0.175 * MM, (314 - 190) * pxMm * MM, 20));

  // 10 loose DIP legs in 2 x 5 rows (15.24 mm spacing), splayed slightly outward to +-footZMm
  const halfRow = g.rowSpacingMm / 2;
  for (let i = 0; i < 5; i += 1) {
    const xMm = (i - 2) * g.pitchMm;
    for (const sz of [-1, 1]) {
      group.add(
        leadTube(
          [
            v3(xMm * MM, (g.liftMm + 0.4) * MM, sz * halfRow * MM),
            v3(xMm * MM, g.footYMm * MM, sz * halfRow * MM),
            v3(xMm * MM, g.footYMm * MM, sz * g.footZMm * MM),
          ],
          0.24 * MM,
          PBR.tin(),
          0.45 * MM,
          6,
        ),
      );
    }
  }
};

const buildRc522Rfid: PartBuilder = ({ group }) => {
  const g = RC522_RFID;
  const labels = ['SDA', 'SCK', 'MOSI', 'MISO', 'IRQ', 'GND', 'RST', '3.3V'] as const;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      // 4-turn 13.56 MHz rectangular PCB loop antenna on the east half (x = 24..57.5, y = 2.8..37.2)
      for (let t = 0; t < 4; t += 1) {
        const x0 = 24.5 + t * 1.35;
        const x1 = 57.5 - t * 1.35;
        const y0 = 2.8 + t * 1.35;
        const y1 = 37.2 - t * 1.35;
        const c = 2.2;
        p.trace(
          [
            [x0, 18.0],
            [x0, y0 + c],
            [x0 + c, y0],
            [x1 - c, y0],
            [x1, y0 + c],
            [x1, y1 - c],
            [x1 - c, y1],
            [x0 + c, y1],
            [x0, y1 - c],
            [x0, 22.0],
          ],
          0.65,
        );
      }
      // antenna feed traces back to the MFRC522 matching network
      p.trace([[24.5, 18.0], [20.2, 18.0], [18.0, 19.2]], 0.45);
      p.trace([[24.5, 22.0], [20.2, 22.0], [18.0, 20.8]], 0.45);
      // west header traces and cleanly offset pin labels
      for (let i = 0; i < 8; i += 1) {
        const y = 11.11 + i * 2.54;
        p.trace([[2.5, y], [11.5, y], [13.2, 17.5 + i * 0.7]], 0.25);
        p.silkText(labels[i]!, 4.5, y - 0.85, 0.85, { align: 'left', weight: 700 });
      }
      p.pour(11.0, 13.0, 11.5, 14.0);
      p.silkText('RFID-RC522', 41.0, 17.5, 2.2, { weight: 800 });
      p.silkText('13.56 MHz', 41.0, 22.0, 1.35, { weight: 700 });
      p.silkCircle(41.0, 28.0, 3.0, 0.25);
      p.silkCircle(41.0, 28.0, 1.6, 0.2);
      p.via(11.5, 14.0);
      p.via(11.5, 26.0);
      p.via(22.0, 15.0);
      p.via(22.0, 25.0);
    },
  });
  const at = board.at;
  // NXP MFRC522 QFN-32 + 27.12 MHz HC-49S crystal + matching network passives
  qfn(group, { at: at(15.5, 20.0), size: 5.0, pins: 32, marking: ['MFRC522', '02'] });
  crystalHc49s(group, { at: at(15.5, 8.0), marking: '27.120' });
  for (const [x, y, kind] of [
    [21.2, 16.5, 'L'],
    [21.2, 23.5, 'L'],
    [21.2, 18.8, 'C'],
    [21.2, 21.2, 'C'],
    [15.5, 27.2, 'C'],
    [15.5, 29.4, 'R'],
    [12.5, 32.0, 'R'],
  ] as const) {
    chipPassive(group, { at: at(x, y), code: '0603', kind, marking: kind === 'R' ? '102' : undefined });
  }
  ledSmd(group, { at: at(16.0, 32.0), code: '0805', color: 0xd93030, glow: 0.04 });
};

const buildHm10Ble: PartBuilder = ({ group }) => {
  const g = HM10_BLE;
  const labels = ['STATE', 'RXD', 'TXD', 'GND', 'VCC', 'BRK'] as const;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.silkText('HM-10 BLE', 8.0, 29.2, 0.82, { weight: 700 });
      labels.forEach((lbl, i) => {
        const px = 1.65 + i * 2.54;
        p.trace([[px, 34.8], [px, 30.2]], 0.25);
        p.silkText(lbl, px, 32.1, 0.65, { rot: -Math.PI / 2, weight: 700 });
      });
    },
  });
  const at = board.at;
  // castellated green CC2541 BLE core daughterboard on top of the blue base board (like HC-05)
  const subW = 13.0;
  const subD = 27.0;
  const subY0 = 0.8;
  const sub = buildPcb({
    key: 'hm10-core',
    wMm: subW,
    dMm: subD,
    thicknessMm: 0.8,
    cornerMm: 0.4,
    mask: '#1d4f9e',
    yBottom: board.top + 0.05 * MM,
    draw: (p) => {
      // inverted-F / meander 2.4 GHz PCB antenna on north end
      const pts: Array<[number, number]> = [[1.4, 6.2]];
      for (let i = 0; i < 6; i += 1) {
        const x = 1.4 + i * 1.9;
        pts.push([x, 1.0], [x + 0.95, 1.0], [x + 0.95, 5.2], [x + 1.9, 5.2]);
      }
      p.trace(pts, 0.5);
      for (let i = 0; i < 13; i += 1) {
        const y = 8.4 + i * 1.5;
        p.pad(0.35, y, 0.7, 0.9, { finish: 'gold' });
        p.pad(subW - 0.35, y, 0.7, 0.9, { finish: 'gold' });
      }
      p.silkLine([[0.6, 7.0], [subW - 0.6, 7.0]], 0.14);
      p.silkText('HM-10', 6.5, 24.8, 0.85, { weight: 700 });
    },
  });
  const dz = (subY0 + subD / 2 - g.dMm / 2) * MM;
  sub.mesh.position.z += dz;
  group.add(sub.mesh);
  const sat = (x: number, y: number) => sub.at(x, y).add(new THREE.Vector3(0, 0, dz));
  qfn(group, { at: sat(6.5, 15.2), size: 6.0, pins: 40, marking: ['CC2541', 'TI 24'] });
  crystalSmd3225(group, { at: sat(3.5, 9.6) });
  for (const [x, y] of [[9.8, 9.6], [10.4, 15.2], [2.4, 15.2], [9.8, 21.4], [3.2, 21.4]] as const) {
    chipPassive(group, { at: sat(x, y), code: '0402', kind: 'C', rot: Math.PI / 2 });
  }
  // solder fillets where castellations meet the base board
  for (let i = 0; i < 13; i += 1) {
    for (const sx of [-1, 1]) {
      const pt = at(8.0 + sx * (subW / 2 + 0.15), subY0 + 8.4 + i * 1.5);
      group.add(box(0.5 * MM, 0.6 * MM, 0.8 * MM, PBR.solder(), pt.x, board.top + 0.3 * MM, pt.z));
    }
  }
  // base board 3.3 V LDO regulator, status LED and pull-up resistor
  sot23(group, { at: at(12.2, 29.2), marking: ['662K'] });
  ledSmd(group, { at: at(3.2, 29.2), code: '0603', color: 0x2f7bd2, glow: 0.05 });
};

/* ================================================================== Batch 5: lora_sx1278 */

const buildLoraSx1278: PartBuilder = ({ group }) => {
  const g = LORA_SX1278;
  const leftLabels = ['GND', '3.3V', 'RST', 'DIO0', 'DIO1', 'DIO2', 'DIO3', 'GND'];
  const rightLabels = ['NSS', 'MOSI', 'MISO', 'SCK', 'DIO5', 'DIO4', 'GND', 'ANT'];
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.silkText('LoRa Ra-02', 16.0, 2.0, 0.9, { weight: 700 });
      p.silkText('SX1278 433MHz', 16.0, 22.1, 0.78, { weight: 700 });
      for (let i = 0; i < 8; i += 1) {
        const yPin = 3.11 + i * 2.54;
        const yCast = 5.0 + i * 2.0;
        p.trace([[2.03, yPin], [4.5, yPin], [7.5, yCast]], 0.22);
        p.trace([[29.97, yPin], [27.5, yPin], [24.5, yCast]], 0.22);
        p.silkText(leftLabels[i]!, 5.1, yPin - 0.55, 0.62, { weight: 700 });
        p.silkText(rightLabels[i]!, 26.8, yPin - 0.55, 0.62, { weight: 700 });
      }
    },
  });
  const at = board.at;
  // Ai-Thinker Ra-02 core PCB (17.0 x 16.0 x 0.8 mm green castellated daughterboard)
  const core = buildPcb({
    key: 'lora-ra02-core',
    wMm: 17.0,
    dMm: 16.0,
    thicknessMm: 0.8,
    cornerMm: 0.4,
    mask: '#1a7a3a',
    yBottom: board.top + 0.05 * MM,
    draw: (p) => {
      for (let i = 0; i < 8; i += 1) {
        const y = 1.0 + i * 2.0;
        p.pad(0.4, y, 0.8, 1.0, { finish: 'gold' });
        p.pad(16.6, y, 0.8, 1.0, { finish: 'gold' });
      }
    },
  });
  group.add(core.mesh);
  // solder fillets on the 16 castellations
  for (let i = 0; i < 8; i += 1) {
    const yBoard = 5.0 + i * 2.0;
    for (const sx of [-1, 1]) {
      const pt = at(16.0 + sx * 8.65, yBoard);
      group.add(box(0.55 * MM, 0.6 * MM, 0.95 * MM, PBR.solder(), pt.x, board.top + 0.3 * MM, pt.z));
    }
  }
  const coreTop = board.top + 0.85 * MM;
  // stamped nickel RF shield can on the Ra-02 module (shifted slightly west to clear IPEX + spring antenna)
  shieldCan(group, {
    at: new THREE.Vector3(at(14.1, 12.0).x, coreTop, at(14.1, 12.0).z),
    w: 10.6,
    d: 13.0,
    h: 2.3,
    lines: ['Ra-02', 'SX1278', '433MHz'],
    sizes: [84, 62, 54],
  });
  // tiny IPEX / U.FL coax socket on the north-east corner of the core, clear of the spring antenna
  const ipex = at(22.0, 7.2);
  group.add(box(2.4 * MM, 0.55 * MM, 2.4 * MM, plastic(0xf0ece2, 0.5), ipex.x, coreTop + 0.275 * MM, ipex.z));
  group.add(cyl(0.85 * MM, 0.8 * MM, PBR.gold(), ipex.x, coreTop + 0.85 * MM, ipex.z, 18));
  group.add(cyl(0.32 * MM, 0.95 * MM, PBR.gold(), ipex.x, coreTop + 0.9 * MM, ipex.z, 12));
  // soldered helical brass spring antenna rising from the south-east ANT corner, clear of shield can and IPEX
  springAntenna(group, {
    at: new THREE.Vector3(at(22.1, 17.4).x, coreTop + 0.2 * MM, at(22.1, 17.4).z),
    turns: 9,
    coilDiaMm: 3.1,
    lengthMm: 16.0,
    wireDiaMm: 0.52,
  });
};

/* ================================================================== Batch 5: rf433_tx_rx */

const buildRf433TxRx: PartBuilder = ({ group }) => {
  const { tx, rx, boardBottomMm } = RF433_PAIR;
  const yBot = boardBottomMm * MM;
  const yTop = (boardBottomMm + 1.6) * MM;

  // --- West board: FS1000A 433 MHz ASK transmitter (19 x 19 mm green PCB) ---
  const txPcb = buildPcb({
    key: 'rf433-fs1000a',
    wMm: tx.wMm,
    dMm: tx.dMm,
    thicknessMm: 1.6,
    cornerMm: 0.7,
    mask: '#1a7a3a',
    yBottom: yBot,
    holes: [{ x: 2.4, y: 2.4, d: 1.4 }],
    draw: (p) => {
      p.pad(2.4, 2.4, 2.6, 2.6, { round: true, finish: 'gold' });
      p.silkText('ANT', 5.6, 2.4, 0.8, { weight: 700 });
      p.silkText('FS1000A', 12.2, 2.4, 0.85, { weight: 700 });
      const pinSilk = ['DATA', 'VCC', 'GND'];
      pinSilk.forEach((lbl, i) => {
        const px = tx.wMm / 2 + (i - 1) * 2.54;
        p.pad(px, 16.8, 1.7, 1.7, { round: true, finish: 'gold' });
        p.silkText(lbl, px, 14.3, 0.62, { weight: 700 });
      });
    },
  });
  txPcb.mesh.position.x = tx.cxMm * MM;
  group.add(txPcb.mesh);
  const txAt = (xMm: number, yMm: number) => txPcb.at(xMm, yMm).add(new THREE.Vector3(tx.cxMm * MM, 0, 0));

  // round silver SAW resonator (R433A, 9 mm diameter can, positioned clear of south header + transistors)
  const saw = txAt(6.0, 7.6);
  group.add(cyl(4.4 * MM, 0.6 * MM, PBR.nickel(), saw.x, yTop + 0.3 * MM, saw.z, 28));
  group.add(cyl(4.0 * MM, 2.8 * MM, PBR.nickel(), saw.x, yTop + 1.9 * MM, saw.z, 28));
  const sawLbl = labelTexture(['R433A'], { wPx: 192, hPx: 96, color: 'rgba(55,58,64,0.85)', weight: 700 });
  const sawDecal = decal(sawLbl, 5.4, 2.7, yTop + 3.33 * MM);
  sawDecal.position.x = saw.x;
  sawDecal.position.z = saw.z;
  group.add(sawDecal);

  // small copper air-core coil + two SOT-23 RF transistors + passives (all clear of SAW can and labels)
  airCoreCoil(group, { at: txAt(14.5, 6.8), turns: 4, diaMm: 3.0, lenMm: 4.0, rot: Math.PI / 2 });
  sot23(group, { at: txAt(15.2, 11.4), marking: ['R25'] });
  sot23(group, { at: txAt(11.4, 11.4), marking: ['J3Y'] });
  chipPassive(group, { at: txAt(3.6, 13.6), code: '0805', kind: 'R', marking: '103' });
  chipPassive(group, { at: txAt(15.6, 15.2), code: '0603', kind: 'C' });

  // --- East board: XY-MK-5V 433 MHz super-regenerative receiver (30 x 14 mm green PCB) ---
  const rxPcb = buildPcb({
    key: 'rf433-xymk5v',
    wMm: rx.wMm,
    dMm: rx.dMm,
    thicknessMm: 1.6,
    cornerMm: 0.7,
    mask: '#1a7a3a',
    yBottom: yBot,
    holes: [{ x: 2.2, y: 2.2, d: 1.4 }],
    draw: (p) => {
      p.pad(2.2, 2.2, 2.4, 2.4, { round: true, finish: 'gold' });
      p.silkText('ANT', 5.2, 2.2, 0.78, { weight: 700 });
      p.silkText('XY-MK-5V', 22.0, 2.2, 0.85, { weight: 700 });
      const pinSilk = ['VCC', 'DATA', 'DATA', 'GND'];
      pinSilk.forEach((lbl, i) => {
        const px = rx.wMm / 2 + (i - 1.5) * 2.54;
        p.pad(px, 11.8, 1.7, 1.7, { round: true, finish: 'gold' });
        p.silkText(lbl, px, 9.6, 0.58, { weight: 700 });
      });
    },
  });
  rxPcb.mesh.position.x = rx.cxMm * MM;
  group.add(rxPcb.mesh);
  const rxAt = (xMm: number, yMm: number) => rxPcb.at(xMm, yMm).add(new THREE.Vector3(rx.cxMm * MM, 0, 0));

  // LM358 SOIC-8 op-amp (rot: -PI/2 so marking reads upright in top view)
  soic(group, { at: rxAt(22.8, 6.8), pins: 8, rot: -Math.PI / 2, marking: ['LM358'] });
  // tunable coil slug (plastic housing + red copper coil + brass adjustment core)
  const slug = rxAt(10.5, 5.2);
  group.add(cyl(2.6 * MM, 4.2 * MM, PBR.copper(), slug.x, yTop + 2.1 * MM, slug.z, 22));
  group.add(cyl(1.4 * MM, 4.5 * MM, PBR.brass(), slug.x, yTop + 2.25 * MM, slug.z, 18));
  group.add(box(2.0 * MM, 0.25 * MM, 0.4 * MM, plastic(0x28282a, 0.7), slug.x, yTop + 4.55 * MM, slug.z));
  // two air-core coils + passives
  airCoreCoil(group, { at: rxAt(4.8, 7.6), turns: 5, diaMm: 2.8, lenMm: 4.5, rot: Math.PI / 2 });
  airCoreCoil(group, { at: rxAt(15.6, 5.4), turns: 4, diaMm: 2.5, lenMm: 3.6 });
  chipPassive(group, { at: rxAt(27.2, 6.8), code: '0805', kind: 'C', rot: Math.PI / 2 });
  chipPassive(group, { at: rxAt(27.2, 10.6), code: '0805', kind: 'R', marking: '104' });
  chipPassive(group, { at: rxAt(4.2, 11.4), code: '0805', kind: 'C' });

  // male header pins on both boards directly from rf433Tip()
  const allTips = [...tx.pins, ...rx.pins].map((id) => rf433Tip(id));
  addHeaderPins(group, { tips: allTips, boardTop: yTop, boardBottom: yBot });
};

/* ================================================================== Batch 5: ft232rl_usb_ttl */

const buildFt232rlUsbTtl: PartBuilder = ({ group }) => {
  const g = FT232RL_USB_TTL;
  const labels = ['DTR', 'RXD', 'TXD', 'VCC', 'CTS', 'GND'];
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.silkText('FT232RL', 18.0, 2.2, 1.0, { weight: 700 });
      p.silkText('USB-TTL', 18.0, 15.8, 0.85, { weight: 700 });
      p.silkText('3V3', 23.4, 3.6, 0.72, { weight: 700 });
      p.silkText('5V', 23.6, 8.6, 0.72, { weight: 700 });
      p.silkText('TX', 11.2, 2.0, 0.65, { weight: 700 });
      p.silkText('RX', 11.2, 15.8, 0.65, { weight: 700 });
      labels.forEach((lbl, i) => {
        const py = 2.65 + i * 2.54;
        p.trace([[33.8, py], [29.4, py]], 0.22);
        p.silkText(lbl, 30.8, py - 0.55, 0.68, { weight: 700 });
      });
    },
  });
  const at = board.at;
  // Mini-USB B receptacle on the west edge (mouth facing -X -> rot: Math.PI / 2)
  miniUsb(group, { at: at(4.4, 9.0), rot: Math.PI / 2, overhangMm: 1.4 });
  // FT232RL SSOP-28 chip centred on board
  tssop(group, { at: at(17.2, 9.0), pins: 28, rot: -Math.PI / 2, marking: ['FTDI', 'FT232RL'] });
  // 3-pin 3.3 V / 5 V selector jumper with black shunt cap bridging north pair (3.3 V selected)
  const jX = 26.4;
  const jYs = [3.4, 5.94, 8.48];
  for (const jy of jYs) {
    const pt = at(jX, jy);
    group.add(box(2.2 * MM, 2.2 * MM, 2.2 * MM, PBR.headerPlastic(), pt.x, board.top + 1.1 * MM, pt.z, 0.15 * MM));
    group.add(box(0.64 * MM, 5.2 * MM, 0.64 * MM, PBR.gold(), pt.x, board.top + 3.4 * MM, pt.z));
  }
  // black jumper shunt cap over north two pins (3.3 V + centre VCC)
  const shunt = at(jX, (jYs[0]! + jYs[1]!) / 2);
  group.add(box(2.5 * MM, 4.8 * MM, 5.0 * MM, plastic(0x1b1b1e, 0.5), shunt.x, board.top + 4.4 * MM, shunt.z, 0.25 * MM));
  // PWR / TX / RX SMD LEDs + polyfuse + decoupling caps
  ledSmd(group, { at: at(11.2, 3.8), code: '0603', color: 0x35c852, glow: 0.05 });
  ledSmd(group, { at: at(11.2, 14.2), code: '0603', color: 0xff2a2a, glow: 0.05 });
  ledSmd(group, { at: at(26.2, 13.8), code: '0603', color: 0xff9a1f, glow: 0.05 });
  chipPassive(group, { at: at(11.2, 6.2), code: '0603', kind: 'R', marking: '102' });
  chipPassive(group, { at: at(11.2, 11.8), code: '0603', kind: 'R', marking: '102' });
  chipPassive(group, { at: at(11.2, 9.0), code: '1206', kind: 'L' }); // 500 mA polyfuse
  chipPassive(group, { at: at(22.8, 13.8), code: '0805', kind: 'C' });
};

/* ================================================================== Batch 5: ball_caster */

const buildBallCaster: PartBuilder = ({ group }) => {
  const { wMm, dMm, hMm, ballDiaMm, holeSpacingMm, holeDiaMm } = BALL_CASTER;
  const housingMat = plastic(0x1b1d20, 0.48, 0.15);
  // stadium mounting flange resting flat on bench at y = 0 (2.6 mm thick) with two true cut-out M2 holes
  const rFlange = dMm / 2;
  const straight = wMm / 2 - rFlange;
  const flange = new THREE.Shape();
  flange.moveTo(-straight, -rFlange);
  flange.lineTo(straight, -rFlange);
  flange.absarc(straight, 0, rFlange, -Math.PI / 2, Math.PI / 2, false);
  flange.lineTo(-straight, rFlange);
  flange.absarc(-straight, 0, rFlange, Math.PI / 2, (3 * Math.PI) / 2, false);
  for (const sx of [-1, 1]) {
    const hole = new THREE.Path();
    hole.absarc(sx * (holeSpacingMm / 2), 0, holeDiaMm / 2, 0, Math.PI * 2, true);
    flange.holes.push(hole);
  }
  const flangeGeo = new THREE.ExtrudeGeometry(flange, {
    depth: 2.4,
    bevelEnabled: true,
    bevelThickness: 0.25,
    bevelSize: 0.25,
    bevelSegments: 2,
    curveSegments: 28,
  });
  flangeGeo.scale(MM, MM, MM);
  flangeGeo.rotateX(-Math.PI / 2);
  group.add(mesh(flangeGeo, housingMat, 0, 0.25 * MM, 0));

  // tapered ABS socket cup narrow at the flange base so both M2 mounting holes stay 100% open
  const cupH = 6.2;
  group.add(mesh(new THREE.CylinderGeometry(7.05 * MM, 5.7 * MM, cupH * MM, 36), housingMat, 0, (2.4 + cupH / 2) * MM, 0));
  // three snap-retainer clip fingers rising slightly past the ball equator
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const finger = mesh(rbox(3.4, 3.6, 1.3, 0.25), housingMat, Math.cos(a) * 6.45 * MM, 9.0 * MM, Math.sin(a) * 6.45 * MM);
    finger.rotation.y = -a + Math.PI / 2;
    group.add(finger);
  }

  // 12.7 mm (1/2") polished chrome steel ball seated cleanly inside the cup, top at hMm (13.5 mm)
  const ballR = (ballDiaMm / 2) * MM;
  const ballY = hMm * MM - ballR;
  const chrome = new THREE.MeshStandardMaterial({ color: 0xe6eaf0, metalness: 0.96, roughness: 0.1 });
  group.add(mesh(new THREE.SphereGeometry(ballR, 36, 28), chrome, 0, ballY, 0));
};

/* ================================================================== Batch 5: uln2003_array */

const buildUln2003Array: PartBuilder = ({ group }) => {
  const g = ULN2003_ARRAY;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.silkText('ULN2003', 28.0, 17.5, 1.15, { weight: 700 });
      ['IN1', 'IN2', 'IN3', 'IN4'].forEach((lbl, i) => {
        const py = 11.19 + i * 2.54;
        p.trace([[2.6, py], [8.5, py]], 0.28);
        p.silkText(lbl, 6.2, py - 0.55, 0.72, { weight: 700 });
      });
      p.silkText('-', 22.0, 26.8, 1.0, { weight: 700 });
      p.silkText('+', 24.54, 26.8, 1.0, { weight: 700 });
      p.silkText('5-12V', 23.3, 24.8, 0.72, { weight: 700 });
      ['A', 'B', 'C', 'D'].forEach((n, i) => p.silkText(n, 25.8 + i * 2.2, 13.5, 0.85, { weight: 700 }));
      p.silkText('JST 1-4,+', 28.0, 5.2, 0.62, { weight: 700 });
      p.silkText('EN', 28.8, 21.0, 0.68, { weight: 700 });
      for (let i = 0; i < 5; i += 1) {
        const px = ULN2003_JST.xCenterMm + (i - 2) * ULN2003_JST.pitchMm;
        p.pad(px, ULN2003_JST.yMm, 1.6, 1.6, { round: true, finish: 'gold' });
      }
    },
  });
  const at = board.at;
  // DIP-16 ULN2003APG Darlington array (clear of north JST shroud and south edge)
  dip(group, { at: at(15.5, 17.8), pins: 16, marking: ['ULN2003APG'] });
  // four red phase indicator LEDs + 1 kOhm resistors
  for (let i = 0; i < 4; i += 1) {
    ledSmd(group, { at: at(25.8 + i * 2.2, 11.4), color: 0xff2a2a, glow: 0.05 });
    chipPassive(group, { at: at(25.8 + i * 2.2, 8.2), code: '0805', kind: 'R', marking: '102', rot: Math.PI / 2 });
  }
  // open-top white 5-pin JST XH shroud on north edge + 5 tinned male pins inside matching uln2003JstTip()
  jstXhShroud(group, { at: at(ULN2003_JST.xCenterMm, ULN2003_JST.yMm), pins: 5, wallHMm: 5.4 });
  const jstTips = ULN2003_JST.pins.map((_, i) => uln2003JstTip(i));
  addHeaderPins(group, { tips: jstTips, boardTop: board.top, boardBottom: board.bottom, finish: 'tin', spacer: false });

  // 2-pin power enable jumper cap placed clear of south-east mounting hole
  const jAt = at(28.8, 24.4);
  group.add(box(2.4 * MM, 2.4 * MM, 5.08 * MM, PBR.headerPlastic(), jAt.x, board.top + 1.2 * MM, jAt.z, 0.2 * MM));
  group.add(box(2.3 * MM, 5.6 * MM, 4.9 * MM, plastic(0x1b1b1d, 0.55), jAt.x, board.top + 5.0 * MM, jAt.z, 0.25 * MM));
};

export const INPUT_BUILDERS_BATCH1_5 = {
  resistor_220_330: buildResistor220,
  diode_1n5819: buildDiode1n5819,
  level_shifter_4ch: buildLevelShifter4ch,
  shift_reg_74hc595: buildShiftReg74hc595,
  adc_ads1115: buildAdcAds1115,
  drv8825: buildDrv8825,
  tmc2209: buildTmc2209,
  l9110s: buildL9110s,
  mosfet_driver_pwm: buildMosfetDriverPwm,
  rotary_encoder_ky040: buildRotaryEncoderKy040,
  keypad_4x4: buildKeypad4x4,
  touch_ttp223: buildTouchTtp223,
  limit_switch_kw11: buildLimitSwitchKw11,
  slide_switch_spdt: buildSlideSwitchSpdt,
  ir_remote_nec: buildIrRemoteNec,
  trimpot_10k: buildTrimpot10k,
  rgb_led_5mm: buildRgbLed5mm,
  seg7_1digit: buildSeg7Single,
  rc522_rfid: buildRc522Rfid,
  hm10_ble: buildHm10Ble,
  lora_sx1278: buildLoraSx1278,
  rf433_tx_rx: buildRf433TxRx,
  ft232rl_usb_ttl: buildFt232rlUsbTtl,
  ball_caster: buildBallCaster,
  uln2003_array: buildUln2003Array,
};
