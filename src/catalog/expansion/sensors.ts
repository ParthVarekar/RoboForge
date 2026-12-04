import type { SensorKind } from '../../schema/kinds/sensors';
import type { PartSpec } from '../partsCatalog';
import { boardSize, GND, lead, modulePins, P, spec } from './helpers';
import {
  ACS712_MODULE,
  acs712TerminalTip,
  ADXL345_GY291,
  AHT20_ADA4566,
  AM312_PIR,
  am312PinTip,
  barrelTerminalTip,
  BATTERY_1S_18650,
  BATTERY_3S_LIPO,
  BATTERY_9V_SNAP,
  bat18650PinTip,
  bat3sLipoPinTip,
  bat9vPinTip,
  BH1750_GY302,
  BMP280_GY_3V3,
  BMS_3S_25A,
  bms3sPadTip,
  BNO055_ADAFRUIT,
  CCS811_CJMCU,
  DC_BARREL_JACK,
  ds18b20PinTip,
  FC51_IR_OBSTACLE,
  fc51PinTip,
  fsr402PinTip,
  HALL_A3144_KY003,
  hallPinTip,
  HX711_PCB_GEOM,
  hx711PinTip,
  INA219_GY219,
  ina219BusLeadTip,
  INMP441_MIC,
  jsnSr04tPinTip,
  KY038_SOUND_GEOM,
  ky038PinTip,
  LDR_PHOTORESISTOR,
  ldrPinTip,
  LM7805_FEET,
  max6675PinTip,
  MLX90614_GY906,
  MP1584_BUCK,
  MPU9250_GY9250,
  MQ135_AIR_FC22,
  MQ2_GAS_FC22,
  mqPinTip,
  QMC5883L_GY271,
  rainPinTip,
  RCWL0516_RADAR,
  SHARP_GP2Y0A21,
  sharpGp2yPinTip,
  SOIL_MOISTURE_CAP,
  soilCapPinTip,
  SW420_VIBRATION,
  sw420PinTip,
  TCS3200_GY31,
  TFLUNA_LIDAR,
  tfLunaPinTip,
  VL53L1X_POLOLU,
  VS1838B_KY022,
  vs1838bPinTip,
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

  /* ------------------------------------------------------------------ Batch 2 */
  ds18b20: spec(
    'ds18b20',
    {
      name: 'DS18B20 Waterproof Temperature Probe',
      shortName: 'DS18B20 Probe',
      category: 'Sensors',
      description:
        'Stainless-steel 1-Wire digital temperature sensor probe (3.0-5.5 V; requires external 4.7 kOhm pull-up on DQ).',
      massGrams: 22.0,
      unitPriceUsd: 3.5,
      idleCurrentMa: 0.001,
      peakCurrentMa: 1.5,
      sizeCm: [2.4, 0.8, 7.6],
      defaultColor: '#9aa0a6',
      simulated: false,
    },
    [
      lead('VCC', 'VCC (red, 3-5.5 V)', 'power_in', ds18b20PinTip(0), [0, 0, 1], 5.5, 5),
      lead('DQ', 'DQ (yellow, 1-Wire)', 'gpio', ds18b20PinTip(1), [0, 0, 1], 5.5),
      lead('GND', 'GND (black)', 'gnd', ds18b20PinTip(2), [0, 0, 1], undefined, 0),
    ],
  ),

  bmp280: spec(
    'bmp280',
    {
      name: 'BMP280 Barometric Pressure Sensor (3.3 V)',
      shortName: 'BMP280 3.3V',
      category: 'Sensors',
      description:
        'GY-BMP280-3.3 barometric pressure and temperature breakout without onboard regulator (strictly 1.71-3.6 V on all pins).',
      massGrams: 1.2,
      unitPriceUsd: 2.5,
      idleCurrentMa: 0.001,
      peakCurrentMa: 1.12,
      sizeCm: boardSize(BMP280_GY_3V3, 1.15),
      defaultColor: BMP280_GY_3V3.mask,
      simulated: false,
    },
    modulePins(BMP280_GY_3V3, {
      VCC: P('power_in', 3.6, 'VCC (3.3 V ONLY)', 3.3),
      GND,
      SCL: P('i2c_scl', 3.6),
      SDA: P('i2c_sda', 3.6),
      CSB: P('gpio', 3.6, 'CSB'),
      SDO: P('gpio', 3.6, 'SDO'),
    }),
  ),

  ldr_photoresistor: spec(
    'ldr_photoresistor',
    {
      name: 'LDR Photoresistor Light Module (LM393)',
      shortName: 'LDR Module',
      category: 'Sensors',
      description:
        'GL5528 CdS photoresistor module with LM393 comparator, threshold trimmer, analog AO and digital DO outputs (3.3-5 V).',
      massGrams: 4.0,
      unitPriceUsd: 1.4,
      idleCurrentMa: 5,
      peakCurrentMa: 15,
      sizeCm: [LDR_PHOTORESISTOR.wMm * 0.1, 1.0, 4.2],
      defaultColor: LDR_PHOTORESISTOR.mask,
      simulated: false,
    },
    [
      { ...lead('AO', 'AO (analog out)', 'gpio', ldrPinTip(0), [0, 0, 1], 5.5), contact: 'header' as const },
      { ...lead('DO', 'DO (digital out)', 'gpio', ldrPinTip(1), [0, 0, 1], 5.5), contact: 'header' as const },
      { ...lead('GND', 'GND', 'gnd', ldrPinTip(2), [0, 0, 1], undefined, 0), contact: 'header' as const },
      { ...lead('VCC', 'VCC (3.3-5 V)', 'power_in', ldrPinTip(3), [0, 0, 1], 5.5, 5), contact: 'header' as const },
    ],
  ),

  bh1750: spec(
    'bh1750',
    {
      name: 'BH1750 Ambient Light Sensor (GY-302)',
      shortName: 'BH1750 Lux',
      category: 'Sensors',
      description:
        'GY-302 digital lux sensor with onboard 3.3 V LDO on VCC (I2C 0x23/0x5C; SCL/SDA/ADDR are 3.3 V unshifted).',
      massGrams: 1.5,
      unitPriceUsd: 2.4,
      idleCurrentMa: 0.001,
      peakCurrentMa: 0.19,
      sizeCm: boardSize(BH1750_GY302, 1.15),
      defaultColor: BH1750_GY302.mask,
      simulated: false,
    },
    modulePins(BH1750_GY302, {
      ADDR: P('gpio', 3.6, 'ADDR'),
      SDA: P('i2c_sda', 3.6),
      SCL: P('i2c_scl', 3.6),
      GND,
      VCC: P('power_in', 5.5, 'VCC (3.3-5 V)', 5),
    }),
  ),

  sharp_gp2y0a21: spec(
    'sharp_gp2y0a21',
    {
      name: 'Sharp GP2Y0A21YK0F IR Distance (10-80 cm)',
      shortName: 'GP2Y0A21 IR',
      category: 'Sensors',
      description:
        'Sharp analog triangulation infrared proximity sensor (10-80 cm range, 4.5-5.5 V supply, rear 3-pin JST-PH pigtail).',
      massGrams: 3.6,
      unitPriceUsd: 8.5,
      idleCurrentMa: 30,
      peakCurrentMa: 40,
      sizeCm: [SHARP_GP2Y0A21.earSpanW * 0.1, SHARP_GP2Y0A21.bodyH * 0.1, 2.8],
      defaultColor: '#1b1c20',
      simulated: false,
    },
    [
      lead('VO', 'VO (yellow, analog out)', 'gpio', sharpGp2yPinTip(0), [0, 0, 1], 5.5),
      lead('GND', 'GND (black)', 'gnd', sharpGp2yPinTip(1), [0, 0, 1], undefined, 0),
      lead('VCC', 'VCC (red, 4.5-5.5 V)', 'power_in', sharpGp2yPinTip(2), [0, 0, 1], 5.5, 5),
    ],
  ),

  /* ------------------------------------------------------------------ Batch 3 */
  mq2_gas: spec(
    'mq2_gas',
    {
      name: 'MQ-2 Flammable Gas & Smoke Sensor',
      shortName: 'MQ-2 Gas',
      category: 'Sensors',
      description:
        'Tin-oxide combustible gas and smoke sensor (LPG, methane, propane, CO) with LM393 comparator and internal ~150 mA 5 V heater.',
      massGrams: 8.5,
      unitPriceUsd: 2.8,
      idleCurrentMa: 150,
      peakCurrentMa: 165,
      sizeCm: boardSize(MQ2_GAS_FC22, 2.2),
      defaultColor: MQ2_GAS_FC22.mask,
      simulated: false,
    },
    [
      { ...lead('VCC', 'VCC (5 V heater)', 'power_in', mqPinTip(0), [1, 0, 0], 5.5, 5), contact: 'header' as const },
      { ...lead('GND', 'GND', 'gnd', mqPinTip(1), [1, 0, 0], undefined, 0), contact: 'header' as const },
      { ...lead('DO', 'DO (digital out)', 'gpio', mqPinTip(2), [1, 0, 0], 5.5), contact: 'header' as const },
      { ...lead('AO', 'AO (analog out)', 'gpio', mqPinTip(3), [1, 0, 0], 5.5), contact: 'header' as const },
    ],
  ),

  soil_moisture_cap: spec(
    'soil_moisture_cap',
    {
      name: 'Capacitive Soil Moisture Sensor v1.2',
      shortName: 'Soil Cap v1.2',
      category: 'Sensors',
      description:
        'Corrosion-resistant capacitive soil moisture probe with NE555/TL555 oscillator and 3.3 V LDO (3.3-5.5 V supply, analog output).',
      massGrams: 9.5,
      unitPriceUsd: 2.0,
      idleCurrentMa: 5,
      peakCurrentMa: 7,
      sizeCm: [SOIL_MOISTURE_CAP.wMm * 0.1, 0.9, 11.6],
      defaultColor: SOIL_MOISTURE_CAP.mask,
      simulated: false,
    },
    [
      lead('GND', 'GND (black)', 'gnd', soilCapPinTip(0), [0, 0, -1], undefined, 0),
      lead('VCC', 'VCC (red, 3.3-5.5 V)', 'power_in', soilCapPinTip(1), [0, 0, -1], 5.5, 5),
      lead('AOUT', 'AOUT (yellow, analog)', 'gpio', soilCapPinTip(2), [0, 0, -1], 5.5),
    ],
  ),

  rain_water_level: spec(
    'rain_water_level',
    {
      name: 'Raindrop Sensor Module (FC-37 + YL-38)',
      shortName: 'Raindrop Sensor',
      category: 'Sensors',
      description:
        'Nickel-plated raindrop sensing plate paired with YL-38 LM393 comparator board (3.3-5 V, analog AO and threshold-trimmed DO).',
      massGrams: 14.0,
      unitPriceUsd: 1.9,
      idleCurrentMa: 5,
      peakCurrentMa: 15,
      sizeCm: [6.8, 1.1, 5.6],
      defaultColor: '#16171b',
      simulated: false,
    },
    [
      { ...lead('AO', 'AO (analog out)', 'gpio', rainPinTip(0), [0, 0, -1], 5.5), contact: 'header' as const },
      { ...lead('DO', 'DO (digital out)', 'gpio', rainPinTip(1), [0, 0, -1], 5.5), contact: 'header' as const },
      { ...lead('GND', 'GND', 'gnd', rainPinTip(2), [0, 0, -1], undefined, 0), contact: 'header' as const },
      { ...lead('VCC', 'VCC (3.3-5 V)', 'power_in', rainPinTip(3), [0, 0, -1], 5.5, 5), contact: 'header' as const },
    ],
  ),

  hx711_loadcell: spec(
    'hx711_loadcell',
    {
      name: 'HX711 Load Cell Amplifier + TAL220 Bar',
      shortName: 'HX711 Load Cell',
      category: 'Sensors',
      description:
        '24-bit Wheatstone bridge ADC wired to a TAL220 aluminium parallel-beam load cell (2.6-5.5 V supply, DT/SCK two-wire interface).',
      massGrams: 34.0,
      unitPriceUsd: 4.9,
      idleCurrentMa: 0.001,
      peakCurrentMa: 1.5,
      sizeCm: [5.0, 1.4, 8.0],
      defaultColor: HX711_PCB_GEOM.mask,
      simulated: false,
    },
    [
      { ...lead('GND', 'GND', 'gnd', hx711PinTip(0), [0, 1, 0], undefined, 0), contact: 'header' as const },
      { ...lead('DT', 'DT (data out)', 'gpio', hx711PinTip(1), [0, 1, 0], 5.5), contact: 'header' as const },
      { ...lead('SCK', 'SCK (clock in)', 'gpio', hx711PinTip(2), [0, 1, 0], 5.5), contact: 'header' as const },
      { ...lead('VCC', 'VCC (2.6-5.5 V)', 'power_in', hx711PinTip(3), [0, 1, 0], 5.5, 5), contact: 'header' as const },
    ],
  ),

  ina219: spec(
    'ina219',
    {
      name: 'INA219 I2C High-Side Current Sensor (GY-219)',
      shortName: 'INA219 Current',
      category: 'Sensors',
      description:
        'Bidirectional high-side DC current and power monitor (0.1 Ohm shunt, 0-26 V bus range, 3.0-5.5 V I2C logic, addr 0x40).',
      massGrams: 3.5,
      unitPriceUsd: 3.9,
      idleCurrentMa: 0.7,
      peakCurrentMa: 1.0,
      sizeCm: boardSize(INA219_GY219, 1.25),
      defaultColor: INA219_GY219.mask,
      simulated: false,
    },
    [
      ...modulePins(INA219_GY219, {
        VCC: P('power_in', 5.5, 'VCC (3.0-5.5 V)', 5),
        GND,
        SCL: P('i2c_scl', 5.5),
        SDA: P('i2c_sda', 5.5),
        'VIN-': P('passive', 26, 'Vin- (load)'),
        'VIN+': P('passive', 26, 'Vin+ (supply)'),
      }),
      lead('BUS_MINUS', 'Vin- terminal (0-26 V)', 'passive', ina219BusLeadTip(0), [0, 0, -1], 26),
      lead('BUS_PLUS', 'Vin+ terminal (0-26 V)', 'passive', ina219BusLeadTip(1), [0, 0, -1], 26),
    ],
    [
      ['VIN-', 'BUS_MINUS'],
      ['VIN+', 'BUS_PLUS'],
    ],
  ),

  /* ------------------------------------------------------------------ Batch 4 */
  acs712: spec(
    'acs712',
    {
      name: 'ACS712 Hall Current Sensor Module (5 A)',
      shortName: 'ACS712 5A',
      category: 'Sensors',
      description:
        'Isolated Hall-effect bidirectional current sensor (5 A variant, 185 mV/A, 5 V logic header and 5.08 mm IP+/IP- screw terminals).',
      massGrams: 3.0,
      unitPriceUsd: 2.2,
      idleCurrentMa: 10,
      peakCurrentMa: 13,
      sizeCm: boardSize(ACS712_MODULE, 1.3),
      defaultColor: ACS712_MODULE.mask,
      simulated: false,
    },
    [
      ...modulePins(ACS712_MODULE, {
        GND,
        OUT: P('gpio', 5.5, 'OUT (analog)'),
        VCC: P('power_in', 5.5, 'VCC (5 V)', 5),
      }),
      lead('IP_POS', 'IP+ (load in)', 'passive', acs712TerminalTip(0), [-1, 0, 0], 30),
      lead('IP_NEG', 'IP- (load out)', 'passive', acs712TerminalTip(1), [-1, 0, 0], 30),
    ],
  ),

  hall_a3144: spec(
    'hall_a3144',
    {
      name: 'A3144 Hall Magnetic Switch Module (KY-003)',
      shortName: 'A3144 Hall',
      category: 'Sensors',
      description:
        'Unipolar digital Hall-effect magnetic field switch with indicator LED and pull-up resistor (4.5-5.5 V module rating).',
      massGrams: 2.0,
      unitPriceUsd: 1.2,
      idleCurrentMa: 4,
      peakCurrentMa: 9,
      sizeCm: [2.6, 0.9, 1.5],
      defaultColor: HALL_A3144_KY003.mask,
      simulated: false,
    },
    [
      { ...lead('GND', 'GND (-)', 'gnd', hallPinTip(0), [-1, 0, 0], undefined, 0), contact: 'header' as const },
      { ...lead('VCC', 'VCC (+)', 'power_in', hallPinTip(1), [-1, 0, 0], 5.5, 5), contact: 'header' as const },
      { ...lead('OUT', 'OUT (S)', 'gpio', hallPinTip(2), [-1, 0, 0], 5.5), contact: 'header' as const },
    ],
  ),

  ky038_sound: spec(
    'ky038_sound',
    {
      name: 'KY-038 Microphone Sound Sensor Module',
      shortName: 'KY-038 Sound',
      category: 'Sensors',
      description:
        'Electret microphone module with LM393 comparator, multi-turn 3296W threshold trimmer, analog AO and digital DO outputs (3.3-5 V).',
      massGrams: 5.0,
      unitPriceUsd: 1.5,
      idleCurrentMa: 4,
      peakCurrentMa: 5,
      sizeCm: boardSize(KY038_SOUND_GEOM, 1.3),
      defaultColor: KY038_SOUND_GEOM.mask,
      simulated: false,
    },
    [
      { ...lead('AO', 'AO (analog out)', 'gpio', ky038PinTip(0), [1, 0, 0], 5.5), contact: 'header' as const },
      { ...lead('GND', 'GND (G)', 'gnd', ky038PinTip(1), [1, 0, 0], undefined, 0), contact: 'header' as const },
      { ...lead('VCC', 'VCC (+)', 'power_in', ky038PinTip(2), [1, 0, 0], 5.5, 5), contact: 'header' as const },
      { ...lead('DO', 'DO (digital out)', 'gpio', ky038PinTip(3), [1, 0, 0], 5.5), contact: 'header' as const },
    ],
  ),

  vs1838b_ir_rx: spec(
    'vs1838b_ir_rx',
    {
      name: 'VS1838B 38 kHz IR Receiver Module (KY-022)',
      shortName: 'VS1838B IR RX',
      category: 'Sensors',
      description:
        '38 kHz modulated infrared remote receiver with shielded dome, status LED and active-LOW demodulated output (2.7-5.5 V).',
      massGrams: 2.5,
      unitPriceUsd: 1.3,
      idleCurrentMa: 0.4,
      peakCurrentMa: 1.5,
      sizeCm: boardSize(VS1838B_KY022, 1.25),
      defaultColor: VS1838B_KY022.mask,
      simulated: false,
    },
    [
      { ...lead('GND', 'GND (-)', 'gnd', vs1838bPinTip(0), [1, 0, 0], undefined, 0), contact: 'header' as const },
      { ...lead('VCC', 'VCC (+)', 'power_in', vs1838bPinTip(1), [1, 0, 0], 5.5, 5), contact: 'header' as const },
      { ...lead('OUT', 'OUT (S)', 'gpio', vs1838bPinTip(2), [1, 0, 0], 5.5), contact: 'header' as const },
    ],
  ),

  battery_1s_18650: spec(
    'battery_1s_18650',
    {
      name: '1S 18650 Li-ion Cell in Holder (3.7 V)',
      shortName: '1S 18650 Pack',
      category: 'Power',
      description:
        'Single-cell 18650 lithium-ion cradle with unbranded cell (3.7 V nominal, 4.2 V charged) and red/black wire leads.',
      massGrams: 55.0,
      unitPriceUsd: 5.5,
      idleCurrentMa: 0,
      peakCurrentMa: 0,
      sizeCm: [BATTERY_1S_18650.wMm * 0.1, BATTERY_1S_18650.hMm * 0.1, (BATTERY_1S_18650.dMm + 22) * 0.1],
      defaultColor: '#197e96',
      simulated: false,
    },
    [
      lead('BAT_POS', 'BAT+ (3.7 V)', 'power_out', bat18650PinTip(true), [0, 0, 1], undefined, 3.7),
      lead('GND', 'GND (-)', 'gnd', bat18650PinTip(false), [0, 0, 1], undefined, 0),
    ],
  ),

  /* ------------------------------------------------------------------ Batch 5 */
  battery_9v_snap: spec(
    'battery_9v_snap',
    {
      name: '9 V Battery with Snap Clip (PP3)',
      shortName: '9V Battery',
      category: 'Power',
      description:
        'Unbranded 9 V rectangular battery fitted with molded vinyl T-snap clip and red/black tinned wire leads.',
      massGrams: 45.0,
      unitPriceUsd: 3.0,
      idleCurrentMa: 0,
      peakCurrentMa: 0,
      sizeCm: [BATTERY_9V_SNAP.wMm * 0.1, BATTERY_9V_SNAP.hMm * 0.1, 7.6],
      defaultColor: '#25282e',
      simulated: false,
    },
    [
      lead('BAT_POS', 'BAT+ (9 V)', 'power_out', bat9vPinTip(true), [0, 0, 1], undefined, 9.0),
      lead('GND', 'GND (-)', 'gnd', bat9vPinTip(false), [0, 0, 1], undefined, 0),
    ],
  ),

  lm7805: spec(
    'lm7805',
    {
      name: 'LM7805 5 V Linear Regulator (TO-220)',
      shortName: 'LM7805 5V',
      category: 'Power',
      description:
        'Fixed +5.0 V linear voltage regulator in TO-220 package (7-35 V input, ~1 A with heat sink; IN / GND / OUT front left-to-right).',
      massGrams: 2.0,
      unitPriceUsd: 0.75,
      idleCurrentMa: 6,
      peakCurrentMa: 0,
      sizeCm: [1.1, 2.0, 1.0],
      defaultColor: '#16171a',
      simulated: false,
    },
    LM7805_FEET.map(([id, x]) =>
      id === 'IN'
        ? lead('IN', 'IN (7-35 V)', 'power_in', [x, 0.03, 0.55], [0, 0, 1], 35)
        : id === 'GND'
          ? lead('GND', 'GND', 'gnd', [x, 0.03, 0.55], [0, 0, 1], undefined, 0)
          : lead('OUT', 'OUT (5.0 V)', 'power_out', [x, 0.03, 0.55], [0, 0, 1], 5.5, 5.0),
    ),
  ),

  mp1584_buck: spec(
    'mp1584_buck',
    {
      name: 'MP1584EN Mini Buck Converter (set to 5.0 V)',
      shortName: 'MP1584 Buck 5V',
      category: 'Power',
      description:
        'Compact 3 A step-down DC-DC converter (4.5-28 V input, 0.8-20 V trimmer adjustable; shown set to 5.0 V).',
      massGrams: 2.5,
      unitPriceUsd: 1.8,
      idleCurrentMa: 0.2,
      peakCurrentMa: 0,
      sizeCm: boardSize(MP1584_BUCK, 0.7),
      defaultColor: MP1584_BUCK.mask,
      simulated: false,
    },
    modulePins(MP1584_BUCK, {
      OUT_NEG: GND,
      OUT_POS: P('power_out', 5.5, 'OUT+ (5.0 V as set)', 5.0),
      IN_NEG: GND,
      IN_POS: P('power_in', 28, 'IN+ (4.5-28 V)'),
    }),
  ),

  dc_barrel_jack: spec(
    'dc_barrel_jack',
    {
      name: '5.5 x 2.1 mm DC Barrel Jack Adapter',
      shortName: 'DC Barrel Jack',
      category: 'Power',
      description:
        'Coaxial 5.5 x 2.1 mm DC barrel socket molded onto a 2-pin 5.0 mm green screw terminal block (center-positive + / -).',
      massGrams: 7.0,
      unitPriceUsd: 1.1,
      idleCurrentMa: 0,
      peakCurrentMa: 0,
      sizeCm: [DC_BARREL_JACK.lenMm * 0.1, DC_BARREL_JACK.hMm * 0.1, DC_BARREL_JACK.wMm * 0.1],
      defaultColor: '#18191d',
      simulated: false,
    },
    [
      lead('POS', '+ (center pin, up to 30 V)', 'passive', barrelTerminalTip(true), [1, 0, 0], 30),
      lead('NEG', '- (barrel sleeve)', 'gnd', barrelTerminalTip(false), [1, 0, 0], undefined, 0),
    ],
  ),

  rcwl0516_radar: spec(
    'rcwl0516_radar',
    {
      name: 'RCWL-0516 Microwave Radar Motion Sensor',
      shortName: 'RCWL-0516 Radar',
      category: 'Sensors',
      description:
        '3.2 GHz Doppler radar motion detector with planar PCB antenna, onboard 3.3 V output and wide 4-28 V input range.',
      massGrams: 2.2,
      unitPriceUsd: 1.6,
      idleCurrentMa: 2.8,
      peakCurrentMa: 3.0,
      sizeCm: boardSize(RCWL0516_RADAR, 1.1),
      defaultColor: RCWL0516_RADAR.mask,
      simulated: false,
    },
    modulePins(RCWL0516_RADAR, {
      '3V3': P('power_out', 3.6, '3V3 (3.3 V out)', 3.3),
      GND,
      OUT: P('gpio', 3.6, 'OUT (3.3 V trigger)'),
      VIN: P('power_in', 28, 'VIN (4-28 V)', 5),
      CDS: P('gpio', 3.6, 'CDS (LDR enable)'),
    }),
  ),

  /* ------------------------------------------------------------------ Batch 6 */
  am312_pir: spec(
    'am312_pir',
    {
      name: 'AM312 Mini PIR Motion Sensor',
      shortName: 'AM312 PIR',
      category: 'Sensors',
      description:
        'Compact passive infrared human motion detector with Fresnel lens dome and on-board 3.3 V regulator (2.7-12 V input, 3.3 V trigger out).',
      massGrams: 2.0,
      unitPriceUsd: 1.8,
      idleCurrentMa: 0.1,
      peakCurrentMa: 0.2,
      sizeCm: [1.2, 1.55, 2.25],
      defaultColor: AM312_PIR.mask,
      simulated: false,
    },
    [
      { ...lead('VCC', 'VCC (+, 2.7-12 V)', 'power_in', am312PinTip(0), [0, 0, 1], 12, 5), contact: 'header' as const },
      { ...lead('OUT', 'OUT (3.3 V trigger)', 'gpio', am312PinTip(1), [0, 0, 1], 3.6), contact: 'header' as const },
      { ...lead('GND', 'GND (-)', 'gnd', am312PinTip(2), [0, 0, 1], undefined, 0), contact: 'header' as const },
    ],
  ),

  jsn_sr04t: spec(
    'jsn_sr04t',
    {
      name: 'JSN-SR04T V3.0 Waterproof Ultrasonic Module',
      shortName: 'JSN-SR04T',
      category: 'Sensors',
      description:
        'Single-transducer sealed 23 mm waterproof ultrasonic ranging probe wired to the JSN-SR04T V3.0 driver PCB (3.0-5.5 V, TRIG/ECHO).',
      massGrams: 45,
      unitPriceUsd: 5.5,
      idleCurrentMa: 6,
      peakCurrentMa: 30,
      sizeCm: [7.2, 2.4, 4.4],
      defaultColor: '#1654b0',
      simulated: false,
    },
    [
      { ...lead('VCC', '5V (3.0-5.5 V)', 'power_in', jsnSr04tPinTip(0), [0, 0, 1], 5.5, 5), contact: 'header' as const },
      { ...lead('TRIG', 'TRIG (RX)', 'gpio', jsnSr04tPinTip(1), [0, 0, 1], 5.5), contact: 'header' as const },
      { ...lead('ECHO', 'ECHO (TX)', 'gpio', jsnSr04tPinTip(2), [0, 0, 1], 5.5), contact: 'header' as const },
      { ...lead('GND', 'GND', 'gnd', jsnSr04tPinTip(3), [0, 0, 1], undefined, 0), contact: 'header' as const },
    ],
  ),

  tfluna_lidar: spec(
    'tfluna_lidar',
    {
      name: 'Benewake TF-Luna Single-Point LiDAR',
      shortName: 'TF-Luna LiDAR',
      category: 'Sensors',
      description:
        'Compact 0.2-8 m ToF LiDAR rangefinder with dual coated optical lenses and 6-wire UART/I2C harness (5 V supply, 3.3 V logic).',
      massGrams: 5.0,
      unitPriceUsd: 24.0,
      idleCurrentMa: 70,
      peakCurrentMa: 150,
      sizeCm: [TFLUNA_LIDAR.wMm / 10, 1.45, 4.4],
      defaultColor: '#222428',
      simulated: false,
    },
    [
      lead('VCC_5V', '+5V (3.7-5.2 V)', 'power_in', tfLunaPinTip(0), [0, 0, -1], 5.5, 5),
      lead('RXD_SDA', 'RXD / SDA (3.3 V)', 'i2c_sda', tfLunaPinTip(1), [0, 0, -1], 3.6),
      lead('TXD_SCL', 'TXD / SCL (3.3 V)', 'i2c_scl', tfLunaPinTip(2), [0, 0, -1], 3.6),
      lead('GND', 'GND', 'gnd', tfLunaPinTip(3), [0, 0, -1], undefined, 0),
      lead('CONFIG', 'CONFIG (I2C/UART)', 'gpio', tfLunaPinTip(4), [0, 0, -1], 3.6),
      lead('OUT_IO', 'OUT (I/O detect)', 'gpio', tfLunaPinTip(5), [0, 0, -1], 3.6),
    ],
  ),

  adxl345: spec(
    'adxl345',
    {
      name: 'ADXL345 3-Axis Accelerometer Breakout (GY-291)',
      shortName: 'ADXL345 GY-291',
      category: 'Sensors',
      description:
        '3-axis digital MEMS accelerometer on GY-291 carrier with 3.3 V LDO on VCC and 3.3 V direct pull-ups on I2C/SPI signal pins.',
      massGrams: 2.0,
      unitPriceUsd: 2.4,
      idleCurrentMa: 0.1,
      peakCurrentMa: 0.2,
      sizeCm: boardSize(ADXL345_GY291, 1.25),
      defaultColor: ADXL345_GY291.mask,
      simulated: false,
    },
    modulePins(ADXL345_GY291, {
      GND,
      VCC: P('power_in', 5.5, 'VCC (3.0-5.5 V)', 5),
      CS: P('gpio', 3.6, 'CS (3.3 V)'),
      INT1: P('gpio', 3.6, 'INT1 (3.3 V)'),
      INT2: P('gpio', 3.6, 'INT2 (3.3 V)'),
      SDO: P('gpio', 3.6, 'SDO / MISO (3.3 V)'),
      SDA: P('i2c_sda', 3.6, 'SDA / MOSI (3.3 V)'),
      SCL: P('i2c_scl', 3.6, 'SCL / SCK (3.3 V)'),
    }),
  ),

  sw420_vibration: spec(
    'sw420_vibration',
    {
      name: 'SW-420 Vibration Sensor Module (FC-01)',
      shortName: 'SW-420 Vibr',
      category: 'Sensors',
      description:
        'Normally-closed spring vibration switch with LM393 comparator and 3362 threshold trimmer producing a digital DO shock trigger (3.3-5 V).',
      massGrams: 4.0,
      unitPriceUsd: 1.4,
      idleCurrentMa: 15,
      peakCurrentMa: 20,
      sizeCm: [4.25, 1.3, 1.45],
      defaultColor: SW420_VIBRATION.mask,
      simulated: false,
    },
    [
      { ...lead('DO', 'DO (digital out)', 'gpio', sw420PinTip(0), [1, 0, 0], 5.5), contact: 'header' as const },
      { ...lead('GND', 'GND', 'gnd', sw420PinTip(1), [1, 0, 0], undefined, 0), contact: 'header' as const },
      { ...lead('VCC', 'VCC (3.3-5 V)', 'power_in', sw420PinTip(2), [1, 0, 0], 5.5, 5), contact: 'header' as const },
    ],
  ),

  /* ------------------------------------------------------------------ Batch 7 */
  aht20: spec(
    'aht20',
    {
      name: 'AHT20 Temperature & Humidity Breakout (Adafruit 4566)',
      shortName: 'AHT20 Temp/RH',
      category: 'Sensors',
      description:
        'Digital I2C (0x38) temperature and relative-humidity sensor on 25.4 x 17.7 mm STEMMA QT carrier with native 2.0-5.5 V supply and I2C tolerance.',
      massGrams: 2.0,
      unitPriceUsd: 4.5,
      idleCurrentMa: 0.01,
      peakCurrentMa: 0.03,
      sizeCm: boardSize(AHT20_ADA4566, 1.2),
      defaultColor: AHT20_ADA4566.mask,
      simulated: false,
    },
    modulePins(AHT20_ADA4566, {
      VIN: P('power_in', 5.5, 'VIN (2.0-5.5 V)', 5),
      GND,
      SCL: P('i2c_scl', 5.5),
      SDA: P('i2c_sda', 5.5),
    }),
  ),

  mlx90614: spec(
    'mlx90614',
    {
      name: 'MLX90614 Non-Contact IR Thermometer (GY-906)',
      shortName: 'MLX90614 IR',
      category: 'Sensors',
      description:
        'TO-39 infrared thermopile temperature sensor on GY-906 carrier (I2C 0x5A, 3.3-5 V VIN via LDO, 3.3 V direct pull-ups on SCL/SDA).',
      massGrams: 2.5,
      unitPriceUsd: 9.5,
      idleCurrentMa: 1.3,
      peakCurrentMa: 2.5,
      sizeCm: boardSize(MLX90614_GY906, 1.25),
      defaultColor: MLX90614_GY906.mask,
      simulated: false,
    },
    modulePins(MLX90614_GY906, {
      VIN: P('power_in', 5.5, 'VIN (3.3-5 V)', 5),
      GND,
      SCL: P('i2c_scl', 3.6, 'SCL (3.3 V)'),
      SDA: P('i2c_sda', 3.6, 'SDA (3.3 V)'),
    }),
  ),

  max6675_thermocouple: spec(
    'max6675_thermocouple',
    {
      name: 'MAX6675 K-Type Thermocouple Module + M6 Probe (HW-550)',
      shortName: 'MAX6675 K-Type',
      category: 'Sensors',
      description:
        'Cold-junction-compensated K-type thermocouple digitizer (0-1024 C, read-only SPI) pre-wired to a braided stainless M6 threaded probe.',
      massGrams: 22,
      unitPriceUsd: 4.5,
      idleCurrentMa: 1.5,
      peakCurrentMa: 2.0,
      sizeCm: [7.4, 1.4, 2.8],
      defaultColor: '#1654b0',
      simulated: false,
    },
    [
      { ...lead('GND', 'GND', 'gnd', max6675PinTip(0), [-1, 0, 0], undefined, 0), contact: 'header' as const },
      { ...lead('VCC', 'VCC (3.0-5.5 V)', 'power_in', max6675PinTip(1), [-1, 0, 0], 5.5, 5), contact: 'header' as const },
      { ...lead('SCK', 'SCK (SPI clk)', 'gpio', max6675PinTip(2), [-1, 0, 0], 5.5), contact: 'header' as const },
      { ...lead('CS', 'CS (chip sel)', 'gpio', max6675PinTip(3), [-1, 0, 0], 5.5), contact: 'header' as const },
      { ...lead('SO', 'SO (MISO data)', 'gpio', max6675PinTip(4), [-1, 0, 0], 5.5), contact: 'header' as const },
    ],
  ),

  tcs3200_color: spec(
    'tcs3200_color',
    {
      name: 'TCS3200 RGB Color Sensor Module (GY-31)',
      shortName: 'TCS3200 Color',
      category: 'Sensors',
      description:
        'Programmable color light-to-frequency photodiode array with optical lens shroud, four white illumination LEDs and dual 5-pin headers (2.7-5.5 V).',
      massGrams: 5.0,
      unitPriceUsd: 3.5,
      idleCurrentMa: 2,
      peakCurrentMa: 25,
      sizeCm: boardSize(TCS3200_GY31, 1.4),
      defaultColor: TCS3200_GY31.mask,
      simulated: false,
    },
    modulePins(TCS3200_GY31, {
      GND,
      OUT: P('gpio', 5.5, 'OUT (freq out)'),
      S2: P('gpio', 5.5, 'S2 (filter sel)'),
      S3: P('gpio', 5.5, 'S3 (filter sel)'),
      VCC: P('power_in', 5.5, 'VCC (2.7-5.5 V)', 5),
      VCC2: P('power_in', 5.5, 'VCC (north rail)', 5),
      S1: P('gpio', 5.5, 'S1 (scale sel)'),
      S0: P('gpio', 5.5, 'S0 (scale sel)'),
      LED: P('gpio', 5.5, 'LED (illumination)'),
      GND2: GND,
    }),
    [
      ['GND', 'GND2'],
      ['VCC', 'VCC2'],
    ],
  ),

  mq135_air: spec(
    'mq135_air',
    {
      name: 'MQ-135 Air Quality Gas Sensor Module (FC-22)',
      shortName: 'MQ-135 Air',
      category: 'Sensors',
      description:
        'SnO2 air-quality sensor sensitive to NH3, NOx, benzene, smoke and CO2 on FC-22 comparator board (~150 mA heater at 5 V, AO + DO outputs).',
      massGrams: 7.0,
      unitPriceUsd: 2.5,
      idleCurrentMa: 150,
      peakCurrentMa: 165,
      sizeCm: [4.3, 2.7, 2.1],
      defaultColor: MQ135_AIR_FC22.mask,
      simulated: false,
    },
    [
      { ...lead('VCC', 'VCC (5 V heater)', 'power_in', mqPinTip(0), [1, 0, 0], 5.5, 5), contact: 'header' as const },
      { ...lead('GND', 'GND', 'gnd', mqPinTip(1), [1, 0, 0], undefined, 0), contact: 'header' as const },
      { ...lead('DO', 'DO (comparator)', 'gpio', mqPinTip(2), [1, 0, 0], 5.5), contact: 'header' as const },
      { ...lead('AO', 'AO (analog out)', 'gpio', mqPinTip(3), [1, 0, 0], 5.5), contact: 'header' as const },
    ],
  ),

  /* ------------------------------------------------------------------ Batch 8 */
  ccs811_voc: spec(
    'ccs811_voc',
    {
      name: 'CCS811 TVOC / eCO2 Air Quality Breakout (CJMCU-811, 3.3 V)',
      shortName: 'CCS811 VOC',
      category: 'Sensors',
      description:
        'Digital metal-oxide gas sensor computing eCO2 and TVOC over I2C (0x5A/0x5B). Strictly 1.8-3.3 V (no onboard regulator or level shifter).',
      massGrams: 2.0,
      unitPriceUsd: 8.5,
      idleCurrentMa: 26,
      peakCurrentMa: 54,
      sizeCm: boardSize(CCS811_CJMCU, 1.25),
      defaultColor: CCS811_CJMCU.mask,
      simulated: false,
    },
    modulePins(CCS811_CJMCU, {
      VCC: P('power_in', 3.6, 'VCC (3.3 V max)', 3.3),
      GND,
      SCL: P('i2c_scl', 3.6, 'SCL (3.3 V)'),
      SDA: P('i2c_sda', 3.6, 'SDA (3.3 V)'),
      WAK: P('gpio', 3.6, 'WAK (active LOW)'),
      INT: P('gpio', 3.6, 'INT (3.3 V)'),
      RST: P('gpio', 3.6, 'RST (3.3 V)'),
      ADD: P('gpio', 3.6, 'ADD (addr sel)'),
    }),
  ),

  fsr402: spec(
    'fsr402',
    {
      name: 'FSR 402 Round Force-Sensing Resistor',
      shortName: 'FSR 402 Force',
      category: 'Sensors',
      description:
        'Thin polymer thick-film resistive force sensor (12.7 mm active circle, 56.3 mm tail) whose resistance drops under applied force.',
      massGrams: 0.5,
      unitPriceUsd: 6.5,
      idleCurrentMa: 0,
      peakCurrentMa: 0.5,
      sizeCm: [1.9, 0.15, 5.7],
      defaultColor: '#1f7a68',
      simulated: false,
    },
    [
      lead('PIN1', 'Pin 1 (resistive)', 'passive', fsr402PinTip(0), [0, 0, 1], 5.5),
      lead('PIN2', 'Pin 2 (resistive)', 'passive', fsr402PinTip(1), [0, 0, 1], 5.5),
    ],
  ),

  inmp441_mic: spec(
    'inmp441_mic',
    {
      name: 'INMP441 Omnidirectional I2S MEMS Microphone (3.3 V)',
      shortName: 'INMP441 Mic',
      category: 'Sensors',
      description:
        'Round 14 mm breakout carrying the 24-bit digital I2S MEMS microphone with high SNR (strictly 1.62-3.6 V logic and supply).',
      massGrams: 1.0,
      unitPriceUsd: 2.8,
      idleCurrentMa: 1.4,
      peakCurrentMa: 1.8,
      sizeCm: boardSize(INMP441_MIC, 1.2),
      defaultColor: INMP441_MIC.mask,
      simulated: false,
    },
    modulePins(INMP441_MIC, {
      SCK: P('gpio', 3.6, 'SCK (I2S bit clk)'),
      WS: P('gpio', 3.6, 'WS (I2S word sel)'),
      SD: P('gpio', 3.6, 'SD (I2S data out)'),
      VDD: P('power_in', 3.6, 'VDD (3.3 V max)', 3.3),
      GND,
      L_R: P('gpio', 3.6, 'L/R (channel sel)'),
    }),
  ),

  battery_3s_lipo: spec(
    'battery_3s_lipo',
    {
      name: '3S 2200 mAh 11.1 V LiPo Battery Pack (XT60)',
      shortName: '3S LiPo 2200',
      category: 'Power',
      description:
        'Unbranded 3S1P 11.1 V nominal (12.6 V max) 2200 mAh / 24.4 Wh soft-case LiPo pack with 12 AWG leads, XT60 connector and 4-pin balance plug.',
      massGrams: 170,
      unitPriceUsd: 19.0,
      idleCurrentMa: 0,
      peakCurrentMa: 0,
      sizeCm: [BATTERY_3S_LIPO.wMm / 10, 2.5, 4.9],
      defaultColor: '#22262e',
      simulated: false,
    },
    [
      lead('BAT_POS', 'XT60 + (11.1 V)', 'power_out', bat3sLipoPinTip(0), [1, 0, 0], 12.6, 11.1),
      lead('GND', 'XT60 - (GND)', 'gnd', bat3sLipoPinTip(1), [1, 0, 0], undefined, 0),
    ],
  ),

  bms_2s_3s: spec(
    'bms_2s_3s',
    {
      name: '3S 25 A Li-ion BMS Board with Balance (HX-3S-FL25A-A)',
      shortName: '3S 25A BMS',
      category: 'Power',
      description:
        '3S 11.1/12.6 V 25 A lithium-ion battery management and cell-balancing PCB (HX-3S-FL25A-A) with B-/B1/B2/B+ cell pads and P-/P+ output pads.',
      massGrams: 12,
      unitPriceUsd: 3.2,
      idleCurrentMa: 0.05,
      peakCurrentMa: 56,
      sizeCm: boardSize(BMS_3S_25A, 0.7),
      defaultColor: BMS_3S_25A.mask,
      simulated: false,
    },
    [
      lead('B2', 'B2 (7.4 V cell tap)', 'passive', bms3sPadTip('B2'), [0, 1, 0], 9.0),
      lead('B_MINUS', 'B- (pack 0 V)', 'gnd', bms3sPadTip('B_MINUS'), [0, 1, 0], undefined, 0),
      lead('B_PLUS', 'B+ (11.1-12.6 V in)', 'power_in', bms3sPadTip('B_PLUS'), [0, 1, 0], 13.5, 11.1),
      lead('P_PLUS', 'P+ (11.1 V out/chg)', 'power_out', bms3sPadTip('P_PLUS'), [0, 1, 0], 12.6, 11.1),
      lead('P_MINUS', 'P- (load/chg GND)', 'gnd', bms3sPadTip('P_MINUS'), [0, 1, 0], undefined, 0),
      lead('B1', 'B1 (3.7 V cell tap)', 'passive', bms3sPadTip('B1'), [0, 1, 0], 5.0),
    ],
  ),
};
