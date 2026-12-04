import {
  BNO055_ADAFRUIT,
  FC51_IR_OBSTACLE,
  FC51_PAD_X_MM,
  FC51_PAD_Y_MM,
  MPU9250_GY9250,
  QMC5883L_GY271,
  VL53L1X_POLOLU,
} from '../../../../catalog/expansion/sensorsGeometry';
import {
  chipPassive,
  ledSmd,
  qfn,
  soic,
  sot23,
} from '../../../kit/packages';
import { trimpot3362 } from '../../../kit/thruhole';
import {
  cylCrystal32k,
  diodeSod323,
  horizontalLed5mm,
  lgaOpticalSensor,
  rightAngleHeader,
  tantalumCap,
} from '../../../kit/expansion/sensors';
import { moduleBoard } from '../../moduleKit';
import type { PartBuilder } from '../../types';

/** Batch 1 3D builders (`fc51_ir_obstacle`, `vl53l1x`, `bno055`, `mpu9250`, `qmc5883l`). */

export const buildFc51IrObstacle: PartBuilder = ({ group }) => {
  const g = FC51_IR_OBSTACLE;
  const board = moduleBoard(group, g, {
    headers: false,
    draw: (p) => {
      p.pour(1.2, 4.0, 11.6, 22.0);
      for (const x of FC51_PAD_X_MM) {
        p.ring(x, FC51_PAD_Y_MM, 0.9, 0.45);
      }
      for (const cx of [4.1, 9.9]) {
        p.ring(cx - 1.27, 2.2, 0.72, 0.36);
        p.ring(cx + 1.27, 2.2, 0.72, 0.36);
      }
      p.trace([[7.0, 11.5], [7.0, 18.4]], 0.35, 0.25);
      p.trace([[4.46, 30.2], [4.46, 23.0], [5.8, 12.5]], 0.3, 0.2);
      p.trace([[9.54, 30.2], [11.2, 23.0], [11.2, 10.5]], 0.3, 0.2);
      p.silkText('FC-51', 7.0, 6.2, 1.45);
      p.silkText('OUT', 4.3, 28.4, 0.72);
      p.silkText('GND', 7.0, 28.4, 0.72);
      p.silkText('VCC', 9.7, 28.4, 0.72);
      p.silkText('PWR', 2.4, 24.4, 0.78);
      p.silkText('OBS', 2.4, 15.8, 0.78);
      for (const [vx, vy] of [[2.2, 8.2], [11.8, 8.2], [11.8, 21.0]] as const) p.via(vx, vy);
    },
  });
  const at = board.at;

  horizontalLed5mm(group, {
    padMid: at(4.1, 2.2),
    boardBottom: board.bottom,
    overhangMm: 12.2,
    dir: 'N',
    clear: true,
    tint: 0xe6f2ff,
  });
  horizontalLed5mm(group, {
    padMid: at(9.9, 2.2),
    boardBottom: board.bottom,
    overhangMm: 12.2,
    dir: 'N',
    clear: false,
    tint: 0x0f0e16,
  });

  soic(group, { at: at(7.0, 11.4), pins: 8, marking: ['LM393', '35M'] });
  chipPassive(group, { at: at(2.6, 10.2), code: '0603', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(11.4, 10.2), code: '0603', kind: 'R', marking: '101' });
  chipPassive(group, { at: at(2.6, 12.8), code: '0603', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(11.4, 12.8), code: '0603', kind: 'C' });
  trimpot3362(group, { at: at(7.0, 18.4) });
  ledSmd(group, { at: at(2.4, 17.4), code: '0603', color: 0x2ed060, glow: 0.08 });
  ledSmd(group, { at: at(2.4, 22.6), code: '0603', color: 0xff2a1a, glow: 0.14 });

  rightAngleHeader(group, {
    solderPoints: FC51_PAD_X_MM.map((x) => at(x, FC51_PAD_Y_MM)),
    boardBottom: board.bottom,
    tipExtendMm: 10.0,
    dir: 'S',
  });
};

export const buildVl53l1x: PartBuilder = ({ group }) => {
  const g = VL53L1X_POLOLU;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(4.4, 1.0, 7.4, 15.8);
      p.pad(1.27, 6.35, 1.9, 1.9);
      for (let i = 0; i < 7; i += 1) {
        const py = 1.27 + i * 2.54;
        p.trace([[1.27, py], [4.6, py]], 0.26, 0.16);
      }
      const labels = ['VDD', 'VIN', 'GND', 'SDA', 'SCL', 'XSH', 'GP1'] as const;
      labels.forEach((lbl, i) => {
        p.silkText(lbl, 3.6, 1.27 + i * 2.54, 0.72);
      });
      p.silkText('VL53L1X', 7.2, 1.4, 0.82);
      for (const [vx, vy] of [[7.6, 5.2], [7.6, 12.6]] as const) p.via(vx, vy);
    },
  });
  const at = board.at;

  lgaOpticalSensor(group, {
    at: at(6.8, 8.9),
    wMm: 2.5,
    dMm: 4.9,
    hMm: 1.56,
    windowTint: 0xc98a18,
  });
  sot23(group, { at: at(6.6, 3.6), leads: 5, marking: ['28A'] });
  sot23(group, { at: at(10.1, 8.9), leads: 6, marking: ['702'] });
  chipPassive(group, { at: at(6.6, 13.8), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(8.8, 5.6), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(8.8, 12.2), code: '0603', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(6.6, 15.8), code: '0603', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(9.8, 11.6), code: '0402', kind: 'R', marking: '01C' });
};

export const buildBno055: PartBuilder = ({ group }) => {
  const g = BNO055_ADAFRUIT;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(4.5, 4.2, 17.6, 11.8);
      const southPins = ['VIN', '3VO', 'GND', 'SDA', 'SCL', 'RST'] as const;
      southPins.forEach((lbl, i) => {
        const px = 6.985 + i * 2.54;
        p.trace([[px, 19.05], [px, 16.2]], 0.28, 0.16);
        p.silkText(lbl, px, 16.9, 0.65);
      });
      const northPins = ['PS0', 'PS1', 'INT', 'ADR'] as const;
      northPins.forEach((lbl, i) => {
        const px = 9.525 + i * 2.54;
        p.trace([[px, 1.27], [px, 4.1]], 0.28, 0.16);
        p.silkText(lbl, px, 3.35, 0.65);
      });
      p.silkText('BNO055', 3.0, 9.8, 0.85);
      p.silkText('9-DOF', 23.6, 10.2, 0.82);
      for (const [vx, vy] of [[10.6, 7.2], [16.1, 7.2], [10.6, 13.1], [16.1, 13.1]] as const) {
        p.via(vx, vy);
      }
    },
  });
  const at = board.at;

  qfn(group, {
    at: at(13.335, 10.16),
    size: 3.8,
    sizeD: 5.2,
    pins: 28,
    height: 1.0,
    marking: ['BNO055', 'BOSCH'],
  });
  cylCrystal32k(group, { at: at(6.3, 8.2), rot: Math.PI / 2, dMm: 1.8, lenMm: 5.0 });
  sot23(group, { at: at(7.5, 14.2), leads: 5, marking: ['LG33'] });
  sot23(group, { at: at(20.6, 6.4), leads: 3, marking: ['J1Y'] });
  sot23(group, { at: at(20.6, 14.0), leads: 3, marking: ['J1Y'] });
  diodeSod323(group, { at: at(18.8, 10.16), rot: Math.PI / 2 });

  for (const [cx, cy] of [[10.2, 5.4], [16.8, 5.4], [10.2, 13.8], [16.8, 13.8], [10.0, 10.0]] as const) {
    chipPassive(group, { at: at(cx, cy), code: '0805', kind: 'C' });
  }
  for (const [rx, ry, rot] of [
    [13.3, 5.2, 0],
    [22.4, 7.6, Math.PI / 2],
    [22.4, 12.6, Math.PI / 2],
    [5.2, 12.0, 0],
  ] as const) {
    chipPassive(group, { at: at(rx, ry), rot, code: '0603', kind: 'R', marking: '103' });
  }
  ledSmd(group, { at: at(17.8, 11.8), code: '0603', color: 0x2ed060, glow: 0.1 });
};

export const buildMpu9250: PartBuilder = ({ group }) => {
  const g = MPU9250_GY9250;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(2.0, 4.8, 22.0, 7.2);
      p.pad(1.57, 14.6, 1.9, 1.9);
      const pins = ['VCC', 'GND', 'SCL', 'SDA', 'EDA', 'ECL', 'AD0', 'INT', 'NCS', 'FSY'] as const;
      pins.forEach((lbl, i) => {
        const px = 1.57 + i * 2.54;
        p.trace([[px, 14.6], [px, 11.4]], 0.25, 0.15);
        p.silkText(lbl, px, 12.45, 0.56);
      });
      p.silkText('MPU-9250', 13.0, 2.2, 1.2);
      p.silkText('X ->', 21.8, 6.8, 0.85);
      p.silkText('Y ^', 21.8, 9.0, 0.85);
      for (const [vx, vy] of [[8.8, 4.6], [17.2, 4.6], [8.8, 9.4], [17.2, 9.4]] as const) p.via(vx, vy);
    },
  });
  const at = board.at;

  qfn(group, {
    at: at(13.0, 6.4),
    size: 3.0,
    pins: 24,
    height: 1.0,
    marking: ['MP92', '50'],
  });
  tantalumCap(group, { at: at(6.2, 8.4), marking: '106A' });
  sot23(group, { at: at(6.2, 5.0), leads: 5, marking: ['662K'] });
  chipPassive(group, { at: at(9.6, 6.4), rot: Math.PI / 2, code: '0603', kind: 'C' });
  chipPassive(group, { at: at(16.4, 6.4), rot: Math.PI / 2, code: '0603', kind: 'C' });
  chipPassive(group, { at: at(13.0, 9.0), code: '0603', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(15.6, 9.0), code: '0603', kind: 'R', marking: '472' });
  chipPassive(group, { at: at(18.2, 9.0), code: '0603', kind: 'R', marking: '472' });
  ledSmd(group, { at: at(19.6, 5.0), code: '0603', color: 0xff2a1a, glow: 0.1 });
};

export const buildQmc5883l: PartBuilder = ({ group }) => {
  const g = QMC5883L_GY271;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(1.5, 4.8, 10.5, 9.0);
      p.pad(1.67, 16.6, 1.9, 1.9);
      const pins = ['VCC', 'GND', 'SCL', 'SDA', 'DRY'] as const;
      pins.forEach((lbl, i) => {
        const px = 1.67 + i * 2.54;
        p.trace([[px, 16.6], [px, 13.4]], 0.25, 0.15);
        p.silkText(lbl, px, 14.45, 0.56);
      });
      p.silkText('GY-271', 6.75, 2.5, 1.05);
      p.silkText('QMC5883L', 6.75, 4.5, 0.8);
      for (const [vx, vy] of [[4.8, 6.2], [8.8, 6.2]] as const) p.via(vx, vy);
    },
  });
  const at = board.at;

  qfn(group, {
    at: at(6.8, 7.9),
    size: 3.0,
    pins: 16,
    height: 0.92,
    marking: ['DA', '5883'],
  });
  sot23(group, { at: at(3.2, 10.8), leads: 5, marking: ['662K'] });
  chipPassive(group, { at: at(3.2, 7.4), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(10.2, 7.4), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(10.0, 10.2), code: '0603', kind: 'R', marking: '472' });
  chipPassive(group, { at: at(10.0, 11.8), code: '0603', kind: 'R', marking: '472' });
  chipPassive(group, { at: at(6.7, 11.4), code: '0603', kind: 'R', marking: '103' });
  ledSmd(group, { at: at(10.6, 5.2), code: '0603', color: 0xff2a1a, glow: 0.1 });
};
