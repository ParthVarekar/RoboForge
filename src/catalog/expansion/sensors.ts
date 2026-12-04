import type { SensorKind } from '../../schema/kinds/sensors';
import type { PartSpec } from '../partsCatalog';
import { boardSize, GND, lead, modulePins, P, spec } from './helpers';
import {
  BNO055_ADAFRUIT,
  FC51_IR_OBSTACLE,
  fc51PinTip,
  MPU9250_GY9250,
  QMC5883L_GY271,
  VL53L1X_POLOLU,
} from './sensorsGeometry';

/**
 * Lane C of the parts expansion (sensors and power modules); see docs/PARTS_BUILD_PLAN.md. Only lane C edits this file.
 * One `PartSpec` per kind in `SENSOR_KINDS`, built with the helpers in `./helpers` (`spec`, `modulePins`, `P`, `GND`,
 * `lead`) from the geometry in `./sensorsGeometry`, the same way `partsCatalogExtra.ts` builds the extended library.
 * Sources and the numbers not checked against a source go in docs/05_COMPONENT_REFERENCE.md, "Expansion lane C".
 */
export const SENSOR_PARTS: Record<SensorKind, PartSpec> = {
  /* ------------------------------------------------------------------ Batch 1 */
  fc51_ir_obstacle: spec(
    'fc51_ir_obstacle',
    {
      name: 'FC-51 IR Obstacle Sensor Module',
      shortName: 'FC-51 IR',
      category: 'Sensors',
      description:
        'Short-range infrared obstacle detector with LM393 comparator and threshold trimmer (3.3-5 V supply, active-LOW OUT).',
      massGrams: 4.5,
      unitPriceUsd: 1.5,
      idleCurrentMa: 20,
      peakCurrentMa: 40,
      sizeCm: [FC51_IR_OBSTACLE.wMm * 0.1, 1.0, 4.4],
      defaultColor: FC51_IR_OBSTACLE.mask,
      simulated: false,
    },
    [
      { ...lead('OUT', 'OUT', 'gpio', fc51PinTip(0), [0, 0, 1], 5.5), contact: 'header' as const },
      { ...lead('GND', 'GND', 'gnd', fc51PinTip(1), [0, 0, 1], undefined, 0), contact: 'header' as const },
      { ...lead('VCC', 'VCC', 'power_in', fc51PinTip(2), [0, 0, 1], 5.5, 5), contact: 'header' as const },
    ],
  ),

  vl53l1x: spec(
    'vl53l1x',
    {
      name: 'VL53L1X Time-of-Flight Sensor (Pololu #3415)',
      shortName: 'VL53L1X ToF',
      category: 'Sensors',
      description:
        'Pololu #3415 4 m laser time-of-flight ranging breakout with 2.8 V LDO and I2C level shifters (I2C 0x29; XSHUT/GPIO1 are 3.3 V unshifted).',
      massGrams: 0.5,
      unitPriceUsd: 13.95,
      idleCurrentMa: 0.1,
      peakCurrentMa: 40,
      sizeCm: boardSize(VL53L1X_POLOLU, 1.15),
      defaultColor: VL53L1X_POLOLU.mask,
      simulated: false,
    },
    modulePins(VL53L1X_POLOLU, {
      VDD: P('power_out', 2.8, 'VDD (2.8 V out)', 2.8),
      VIN: P('power_in', 5.5, 'VIN (2.6-5.5 V)', 5),
      GND,
      SDA: P('i2c_sda', 5.5),
      SCL: P('i2c_scl', 5.5),
      XSHUT: P('gpio', 3.6, 'XSHUT'),
      GPIO1: P('gpio', 3.6, 'GPIO1'),
    }),
  ),

  bno055: spec(
    'bno055',
    {
      name: 'BNO055 9-DOF Absolute Orientation IMU (Adafruit #2472)',
      shortName: 'BNO055 IMU',
      category: 'Sensors',
      description:
        'Adafruit #2472 Rev C 9-axis absolute orientation IMU with onboard quaternion fusion, 3.3 V LDO and 5 V-tolerant SDA/SCL/RST.',
      massGrams: 3.0,
      unitPriceUsd: 29.95,
      idleCurrentMa: 0.4,
      peakCurrentMa: 12.3,
      sizeCm: boardSize(BNO055_ADAFRUIT, 1.15),
      defaultColor: BNO055_ADAFRUIT.mask,
      simulated: false,
    },
    modulePins(BNO055_ADAFRUIT, {
      VIN: P('power_in', 5.5, 'VIN (3.3-5 V)', 5),
      '3vo': P('power_out', 3.3, '3vo (3.3 V out)', 3.3),
      GND,
      SDA: P('i2c_sda', 5.5),
      SCL: P('i2c_scl', 5.5),
      RST: P('gpio', 5.5, 'RST'),
      PS0: P('gpio', 3.6, 'PS0'),
      PS1: P('gpio', 3.6, 'PS1'),
      INT: P('gpio', 3.6, 'INT'),
      ADR: P('gpio', 3.6, 'ADR'),
    }),
  ),

  mpu9250: spec(
    'mpu9250',
    {
      name: 'MPU-9250 9-DOF IMU Breakout (GY-9250)',
      shortName: 'MPU-9250 IMU',
      category: 'Sensors',
      description:
        'GY-9250 9-axis gyro, accelerometer and magnetometer breakout with onboard 3.3 V LDO (all logic pins are 3.3 V max).',
      massGrams: 2.8,
      unitPriceUsd: 7.9,
      idleCurrentMa: 0.01,
      peakCurrentMa: 3.7,
      sizeCm: boardSize(MPU9250_GY9250, 1.15),
      defaultColor: MPU9250_GY9250.mask,
      simulated: false,
    },
    modulePins(MPU9250_GY9250, {
      VCC: P('power_in', 5.5, 'VCC (3.3-5 V)', 5),
      GND,
      SCL: P('i2c_scl', 3.6),
      SDA: P('i2c_sda', 3.6),
      EDA: P('i2c_sda', 3.6, 'EDA'),
      ECL: P('i2c_scl', 3.6, 'ECL'),
      AD0: P('gpio', 3.6, 'AD0'),
      INT: P('gpio', 3.6, 'INT'),
      NCS: P('gpio', 3.6, 'NCS'),
      FSYNC: P('gpio', 3.6, 'FSYNC'),
    }),
  ),

  qmc5883l: spec(
    'qmc5883l',
    {
      name: 'QMC5883L 3-Axis Compass Breakout (GY-271)',
      shortName: 'QMC5883L',
      category: 'Sensors',
      description:
        'GY-271 3-axis magnetometer breakout with onboard 3.3 V LDO on VCC (I2C 0x0D; SCL/SDA/DRDY are 3.3 V max).',
      massGrams: 1.5,
      unitPriceUsd: 2.2,
      idleCurrentMa: 0.01,
      peakCurrentMa: 2.6,
      sizeCm: boardSize(QMC5883L_GY271, 1.15),
      defaultColor: QMC5883L_GY271.mask,
      simulated: false,
    },
    modulePins(QMC5883L_GY271, {
      VCC: P('power_in', 5.5, 'VCC (3.3-5 V)', 5),
      GND,
      SCL: P('i2c_scl', 3.6),
      SDA: P('i2c_sda', 3.6),
      DRDY: P('gpio', 3.6, 'DRDY'),
    }),
  ),
};
