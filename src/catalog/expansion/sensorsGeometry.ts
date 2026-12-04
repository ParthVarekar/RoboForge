import { MM, PCB_T_MM } from '../boardGeometry';
import { corners, modulePadTip, moduleTip, row, type ModuleGeom } from '../moduleGeometry';
import type { Vec3 } from '../../schema/projectSchema';

/**
 * Lane C of the parts expansion (sensors and power modules); see docs/PARTS_BUILD_PLAN.md. Only lane C edits this file.
 * Real dimensions and pin positions of this lane's parts: one geometry constant and pin-tip function per part, read by
 * both the catalog (`./sensors.ts`) and the 3D builders, so a wire always lands on the drawn pin. Conventions as in
 * `catalog/moduleGeometry.ts` (millimetres here, centimetres in the pin tips; x from the left edge, y from the north
 * edge; origin at the board centre on the bench).
 */

export { corners, modulePadTip, moduleTip, row };

/** Converts a PCB board coordinate `(xMm, yMm)` and height in cm to part-local centimetres. */
export function boardPointCm(wMm: number, dMm: number, xMm: number, yMm: number, yCm: number): Vec3 {
  return [(xMm - wMm / 2) * MM, yCm, (yMm - dMm / 2) * MM];
}

/* ------------------------------------------------------------------ Batch 1 */

/** FC-51 IR obstacle module (blue 3-pin LM393 variant, 14 x 32 mm PCB + south right-angle 3-pin header). */
export const FC51_IR_OBSTACLE: ModuleGeom = {
  key: 'fc51-ir-obstacle',
  wMm: 14.0,
  dMm: 32.0,
  boardBottomMm: 1.8,
  mask: '#1d55b0',
  rows: [],
  holes: [{ x: 7.0, y: 24.4, d: 3.0 }],
};

export const FC51_PAD_X_MM = [4.46, 7.0, 9.54] as const;
export const FC51_PAD_Y_MM = 30.2;
export const FC51_TIP_Y_MM = 40.2;

/** Pin tip of FC-51 right-angle south header (`i = 0..2`: `OUT, GND, VCC`). */
export function fc51PinTip(index: number): Vec3 {
  const xMm = FC51_PAD_X_MM[index]!;
  const hCm = (FC51_IR_OBSTACLE.boardBottomMm + PCB_T_MM + 2.54) * MM;
  return boardPointCm(FC51_IR_OBSTACLE.wMm, FC51_IR_OBSTACLE.dMm, xMm, FC51_TIP_Y_MM, hCm);
}

/** Pololu #3415 VL53L1X Time-of-Flight carrier (12.7 x 17.8 mm green PCB, 7-pin west row). */
export const VL53L1X_POLOLU: ModuleGeom = {
  key: 'vl53l1x',
  wMm: 12.7,
  dMm: 17.8,
  boardBottomMm: 1.8,
  mask: '#187a3b',
  rows: [row(['VDD', 'VIN', 'GND', 'SDA', 'SCL', 'XSHUT', 'GPIO1'], 1.27, 1.27, 'y', { silkSide: 'e' })],
  holes: [
    { x: 10.2, y: 2.5, d: 2.2 },
    { x: 10.2, y: 15.3, d: 2.2 },
  ],
};

/** Adafruit #2472 BNO055 Rev C 9-DOF IMU breakout (26.67 x 20.32 mm blue PCB, 6-pin south + 4-pin north rows). */
export const BNO055_ADAFRUIT: ModuleGeom = {
  key: 'bno055',
  wMm: 26.67,
  dMm: 20.32,
  boardBottomMm: 1.8,
  mask: '#164a9a',
  rows: [
    row(['VIN', '3vo', 'GND', 'SDA', 'SCL', 'RST'], 6.985, 19.05, 'x', { silkSide: 'n' }),
    row(['PS0', 'PS1', 'INT', 'ADR'], 9.525, 1.27, 'x', { silkSide: 's' }),
  ],
  holes: corners(26.67, 20.32, 2.54, 2.5),
};

/** GY-9250 MPU-9250 10-pin 9-DOF IMU breakout (26.0 x 16.0 mm blue PCB). */
export const MPU9250_GY9250: ModuleGeom = {
  key: 'mpu9250',
  wMm: 26.0,
  dMm: 16.0,
  boardBottomMm: 1.8,
  mask: '#164a9a',
  rows: [row(['VCC', 'GND', 'SCL', 'SDA', 'EDA', 'ECL', 'AD0', 'INT', 'NCS', 'FSYNC'], 1.57, 14.6, 'x', { silkSide: 'n' })],
  holes: [
    { x: 2.6, y: 2.6, d: 3.0 },
    { x: 23.4, y: 2.6, d: 3.0 },
  ],
};

/** GY-271 QMC5883L 2-hole compass breakout (13.5 x 18.0 mm blue PCB, 5-pin south row). */
export const QMC5883L_GY271: ModuleGeom = {
  key: 'qmc5883l',
  wMm: 13.5,
  dMm: 18.0,
  boardBottomMm: 1.8,
  mask: '#164a9a',
  rows: [row(['VCC', 'GND', 'SCL', 'SDA', 'DRDY'], 1.67, 16.6, 'x', { silkSide: 'n' })],
  holes: [
    { x: 2.5, y: 2.5, d: 2.8 },
    { x: 11.0, y: 2.5, d: 2.8 },
  ],
};
