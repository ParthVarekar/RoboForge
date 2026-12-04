import * as THREE from 'three';
import type { InputKind } from '../../../schema/kinds/inputs';
import {
  ADC_ADS1115,
  DIODE_1N5819,
  DRV8825_MODULE,
  HM10_BLE,
  IR_REMOTE_NEC,
  KEYPAD_4X4,
  L9110S_MODULE,
  L9110S_TERM_CENTERS,
  L9110S_TERM_Y_MM,
  LEVEL_SHIFTER_4CH,
  LIMIT_KW11,
  MOSFET_PWM_MODULE,
  MOSFET_PWM_TERM_X,
  RC522_RFID,
  RESISTOR_220,
  RGB_LED_5MM,
  ROTARY_KY040,
  SEG7_5161AS,
  SHIFT_REG_74HC595,
  SLIDE_SS12D00,
  TMC2209_MODULE,
  TOUCH_TTP223,
  TRIMPOT_10K,
  keypad4x4Tip,
} from '../../../catalog/expansion/inputsGeometry';
import {
  axialDiode,
  axialResistor,
  dipLoose,
  dpak,
  ec11Encoder,
  irRemote21Texture,
  keypad4x4Texture,
  msop,
  sevenSeg1Texture,
  smdTrimpot,
} from '../../kit/expansion/inputs';
import { labelTexture } from '../../kit/boardArt';
import { addFemaleHeaders } from '../../kit/headers';
import { leadTube, v3 } from '../../kit/leads';
import { chipPassive, crystalHc49s, crystalSmd3225, decal, ledSmd, mesh, qfn, rbox, soic, sot23, tssop } from '../../kit/packages';
import { PBR, plastic } from '../../kit/pbr';
import { MM, buildPcb } from '../../kit/pcb';
import { screwTerminal, trimpot3362 } from '../../kit/thruhole';
import { moduleBoard } from '../moduleKit';
import { box, cyl, cylAlong } from '../shapes';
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
  // subtle tactile bump discs under the 21 key centers
  const colX = [-11.2, 0, 11.2];
  for (let r = 0; r < 7; r += 1) {
    const zMm = -32.6 + r * 10.6;
    for (const xMm of colX) {
      group.add(cyl(3.4 * MM, 0.25 * MM, plastic(0x2a2c32, 0.5), xMm * MM, g.hMm * MM - 0.04 * MM, zMm * MM, 16));
    }
  }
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

export const INPUT_BUILDERS: Record<InputKind, PartBuilder> = {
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
};
