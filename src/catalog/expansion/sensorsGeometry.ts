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

/* ------------------------------------------------------------------ Batch 2 */

/** Waterproof DS18B20 stainless-steel probe on a compact bench cable with 3 south tinned wire ends (`VCC, DQ, GND`). */
export const DS18B20_PROBE = {
  probeD: 6.0,
  probeLen: 50.0,
  leadPitchMm: 2.54,
  leadYCm: 0.25,
  leadTipZCm: 3.6,
} as const;

/** Pin tip of DS18B20 cable (`i = 0..2`: `VCC (red), DQ (yellow), GND (black)`). */
export function ds18b20PinTip(index: number): Vec3 {
  return [(index - 1) * DS18B20_PROBE.leadPitchMm * MM, DS18B20_PROBE.leadYCm, DS18B20_PROBE.leadTipZCm];
}

/** GY-BMP280-3.3 6-pin purple pressure/temperature breakout (11.5 x 15.0 mm, strictly 3.3 V). */
export const BMP280_GY_3V3: ModuleGeom = {
  key: 'bmp280',
  wMm: 11.5,
  dMm: 15.0,
  boardBottomMm: 1.8,
  mask: '#5b2d91',
  rows: [row(['VCC', 'GND', 'SCL', 'SDA', 'CSB', 'SDO'], 1.27, 1.15, 'y')],
  holes: [
    { x: 9.0, y: 2.6, d: 3.0 },
    { x: 9.0, y: 12.4, d: 3.0 },
  ],
};

/** LDR GL5528 + LM393 light module (14 x 32 mm blue PCB, 4-pin south right-angle header). */
export const LDR_PHOTORESISTOR: ModuleGeom = {
  key: 'ldr-photoresistor',
  wMm: 14.0,
  dMm: 32.0,
  boardBottomMm: 1.8,
  mask: '#1d55b0',
  rows: [],
  holes: [{ x: 7.0, y: 24.4, d: 3.0 }],
};

export const LDR_PAD_X_MM = [3.19, 5.73, 8.27, 10.81] as const;
export const LDR_PAD_Y_MM = 30.2;
export const LDR_TIP_Y_MM = 40.2;

/** Pin tip of LDR module right-angle south header (`i = 0..3`: `AO, DO, GND, VCC`). */
export function ldrPinTip(index: number): Vec3 {
  const xMm = LDR_PAD_X_MM[index]!;
  const hCm = (LDR_PHOTORESISTOR.boardBottomMm + PCB_T_MM + 2.54) * MM;
  return boardPointCm(LDR_PHOTORESISTOR.wMm, LDR_PHOTORESISTOR.dMm, xMm, LDR_TIP_Y_MM, hCm);
}

/** GY-302 BH1750 ambient light sensor breakout (13.5 x 18.5 mm blue PCB, 5-pin south row). */
export const BH1750_GY302: ModuleGeom = {
  key: 'bh1750',
  wMm: 13.5,
  dMm: 18.5,
  boardBottomMm: 1.8,
  mask: '#1654b0',
  rows: [row(['ADDR', 'SDA', 'SCL', 'GND', 'VCC'], 1.67, 17.0, 'x')],
  holes: [
    { x: 2.6, y: 2.6, d: 3.0 },
    { x: 10.9, y: 2.6, d: 3.0 },
  ],
};

/** Sharp GP2Y0A21YK0F infrared proximity sensor with mounting ears and rear 3-wire JST-PH pigtail. */
export const SHARP_GP2Y0A21 = {
  bodyW: 29.5,
  bodyH: 13.5,
  bodyD: 13.0,
  earSpanW: 44.5,
  holePitchW: 37.0,
  holeD: 3.2,
  lensPitchW: 20.0,
  tabW: 14.0,
  tabExtendD: 5.9,
  leadPitchMm: 2.54,
  leadYCm: 0.28,
  leadTipZCm: 2.65,
} as const;

/** Pin tip of Sharp GP2Y0A21 rear JST-PH pigtail (`i = 0..2`: `VO (yellow), GND (black), VCC (red)`). */
export function sharpGp2yPinTip(index: number): Vec3 {
  return [(index - 1) * SHARP_GP2Y0A21.leadPitchMm * MM, SHARP_GP2Y0A21.leadYCm, SHARP_GP2Y0A21.leadTipZCm];
}

/* ------------------------------------------------------------------ Batch 3 */

/** Shared MQ gas module board factory (FC-22 style, 32 x 20 mm blue PCB + east right-angle 4-pin header). */
export function mqModuleGeom(key: string): ModuleGeom {
  return {
    key,
    wMm: 32.0,
    dMm: 20.0,
    boardBottomMm: 1.8,
    mask: '#164a9a',
    rows: [],
    holes: corners(32.0, 20.0, 2.5, 3.0),
  };
}

export const MQ_PAD_X_MM = 30.2;
export const MQ_PAD_Y_MM = [6.19, 8.73, 11.27, 13.81] as const;
export const MQ_TIP_X_MM = 40.2;

/** Pin tip of MQ-2 / MQ-135 east right-angle header (`i = 0..3`: `VCC, GND, DO, AO` N-to-S). */
export function mqPinTip(index: number): Vec3 {
  const yMm = MQ_PAD_Y_MM[index]!;
  const hCm = (1.8 + PCB_T_MM + 2.54) * MM;
  return boardPointCm(32.0, 20.0, MQ_TIP_X_MM, yMm, hCm);
}

export const MQ2_GAS_FC22: ModuleGeom = mqModuleGeom('mq2-gas');

/** Capacitive Soil Moisture Sensor v1.2 (98 x 23 mm tapered matte-black blade + north 3-pin JST-PH pigtail). */
export const SOIL_MOISTURE_CAP: ModuleGeom = {
  key: 'soil-moisture-cap',
  wMm: 23.0,
  dMm: 98.0,
  boardBottomMm: 0.6,
  mask: '#16171b',
  outline: [
    [0, 0],
    [23.0, 0],
    [23.0, 78.0],
    [11.5, 98.0],
    [0, 78.0],
  ],
  rows: [],
};

/** Pin tip of capacitive soil sensor north JST-PH pigtail (`i = 0..2`: `GND (black), VCC (red), AOUT (yellow)`). */
export function soilCapPinTip(index: number): Vec3 {
  return [(index - 1) * 2.54 * MM, 0.28, -6.55];
}

/** Raindrop sensor kit: FC-37 40 x 54 mm pad (west) + YL-38 14.2 x 31 mm LM393 comparator board (east). */
export const RAIN_PAD_GEOM: ModuleGeom = {
  key: 'rain-pad',
  wMm: 40.0,
  dMm: 54.0,
  boardBottomMm: 0.6,
  mask: '#16171b',
  rows: [],
  holes: corners(40.0, 54.0, 3.5, 3.0),
};

export const RAIN_COMP_GEOM: ModuleGeom = {
  key: 'rain-comp',
  wMm: 14.2,
  dMm: 31.0,
  boardBottomMm: 1.8,
  mask: '#1d55b0',
  rows: [],
  holes: [{ x: 7.1, y: 14.2, d: 3.0 }],
};

export const RAIN_COMP_OFFSET_X_CM = 2.3;
export const RAIN_COMP_OFFSET_Z_CM = 0.0;
export const RAIN_PAD_OFFSET_X_CM = -1.4;
export const RAIN_PIN_X_MM = [3.29, 5.83, 8.37, 10.91] as const;

/** Pin tip of YL-38 comparator north right-angle header (`i = 0..3`: `AO, DO, GND, VCC` W-to-E). */
export function rainPinTip(index: number): Vec3 {
  const xMm = RAIN_PIN_X_MM[index]!;
  const hCm = (RAIN_COMP_GEOM.boardBottomMm + PCB_T_MM + 2.54) * MM;
  const local = boardPointCm(RAIN_COMP_GEOM.wMm, RAIN_COMP_GEOM.dMm, xMm, -10.0, hCm);
  return [local[0] + RAIN_COMP_OFFSET_X_CM, local[1], local[2] + RAIN_COMP_OFFSET_Z_CM];
}

/** Green HX711 24-bit ADC board (20 x 35 mm) paired with TAL220 aluminium bar load cell (12.7 x 12.7 x 80 mm). */
export const HX711_PCB_GEOM: ModuleGeom = {
  key: 'hx711-pcb',
  wMm: 20.0,
  dMm: 35.0,
  boardBottomMm: 1.8,
  mask: '#187a3b',
  rows: [row(['GND', 'DT', 'SCK', 'VCC'], 6.19, 1.8, 'x')],
  holes: [
    { x: 2.8, y: 2.8, d: 2.8 },
    { x: 17.2, y: 2.8, d: 2.8 },
  ],
};

export const HX711_BAR_OFFSET_X_CM = -1.6;
export const HX711_PCB_OFFSET_X_CM = 1.4;

/** Pin tip of HX711 north MCU header (`i = 0..3`: `GND, DT, SCK, VCC` W-to-E). */
export function hx711PinTip(index: number): Vec3 {
  const id = (['GND', 'DT', 'SCK', 'VCC'] as const)[index]!;
  const base = moduleTip(HX711_PCB_GEOM, id);
  return [base[0] + HX711_PCB_OFFSET_X_CM, base[1], base[2]];
}

/** GY-219 INA219 I2C current sensor breakout (22.3 x 25.5 mm blue PCB, 6-pin south + 3.5 mm north screw terminal). */
export const INA219_GY219: ModuleGeom = {
  key: 'ina219',
  wMm: 22.3,
  dMm: 25.5,
  boardBottomMm: 1.8,
  mask: '#1654b0',
  rows: [row(['VCC', 'GND', 'SCL', 'SDA', 'VIN-', 'VIN+'], 4.8, 23.8, 'x')],
  holes: corners(22.3, 25.5, 2.5, 3.0),
};

/** Screw-terminal `lead` positions along north edge (`i = 0`: `BUS_MINUS / VIN-`, `i = 1`: `BUS_PLUS / VIN+`). */
export function ina219BusLeadTip(index: number): Vec3 {
  const xMm = index === 0 ? 9.4 : 12.9;
  const yCm = (INA219_GY219.boardBottomMm + PCB_T_MM + 3.4) * MM;
  return boardPointCm(INA219_GY219.wMm, INA219_GY219.dMm, xMm, -0.3, yCm);
}

/* ------------------------------------------------------------------ Batch 4 */

/** ACS712-05B 5 A Hall current sensor breakout (30 x 13 mm blue PCB, 3-pin east header + 5.08 mm west terminal). */
export const ACS712_MODULE: ModuleGeom = {
  key: 'acs712',
  wMm: 30.0,
  dMm: 13.0,
  boardBottomMm: 1.8,
  mask: '#164a9a',
  rows: [row(['GND', 'OUT', 'VCC'], 28.2, 3.96, 'y')],
  holes: [
    { x: 11.4, y: 2.2, d: 2.8 },
    { x: 11.4, y: 10.8, d: 2.8 },
  ],
};

/** Screw-terminal `lead` positions along west edge of ACS712 (`i = 0`: `IP+`, `i = 1`: `IP-`). */
export function acs712TerminalTip(index: number): Vec3 {
  const yMm = index === 0 ? 3.96 : 9.04;
  const yCm = (ACS712_MODULE.boardBottomMm + PCB_T_MM + 3.4) * MM;
  return boardPointCm(ACS712_MODULE.wMm, ACS712_MODULE.dMm, -0.2, yMm, yCm);
}

/** KY-003 A3144 Hall switch module (18.5 x 15 mm black PCB, 3-pin west RA header, east TO-92S Hall IC). */
export const HALL_A3144_KY003: ModuleGeom = {
  key: 'hall-a3144',
  wMm: 18.5,
  dMm: 15.0,
  boardBottomMm: 1.8,
  mask: '#18191c',
  rows: [],
  holes: [
    { x: 16.0, y: 2.6, d: 2.6 },
    { x: 16.0, y: 12.4, d: 2.6 },
  ],
};

export const HALL_PAD_X_MM = 1.8;
export const HALL_PAD_Y_MM = [4.96, 7.5, 10.04] as const;

export function hallPinTip(index: number): Vec3 {
  const yMm = HALL_PAD_Y_MM[index]!;
  const hCm = (1.8 + PCB_T_MM + 2.54) * MM;
  return boardPointCm(18.5, 15.0, -8.2, yMm, hCm);
}

/** KY-038 sound module (34 x 16 mm U-notched black PCB, 4-pin east RA header). */
export const KY038_SOUND_GEOM: ModuleGeom = {
  key: 'ky038-sound',
  wMm: 34.0,
  dMm: 16.0,
  boardBottomMm: 1.8,
  mask: '#18191c',
  outline: [
    [0, 0],
    [34.0, 0],
    [34.0, 16.0],
    [0, 16.0],
    [0, 12.6],
    [6.6, 12.6],
    [6.6, 3.4],
    [0, 3.4],
  ],
  rows: [],
  holes: [{ x: 26.8, y: 8.0, d: 3.0 }],
};

export const KY038_PAD_X_MM = 32.2;
export const KY038_PAD_Y_MM = [4.19, 6.73, 9.27, 11.81] as const;

export function ky038PinTip(index: number): Vec3 {
  const yMm = KY038_PAD_Y_MM[index]!;
  const hCm = (1.8 + PCB_T_MM + 2.54) * MM;
  return boardPointCm(34.0, 16.0, 42.2, yMm, hCm);
}

/** KY-022 VS1838B IR receiver module (18.5 x 15 mm black PCB, 3-pin east RA header). */
export const VS1838B_KY022: ModuleGeom = {
  key: 'vs1838b-ir-rx',
  wMm: 18.5,
  dMm: 15.0,
  boardBottomMm: 1.8,
  mask: '#18191c',
  rows: [],
  holes: [
    { x: 2.6, y: 2.8, d: 2.6 },
    { x: 2.6, y: 12.2, d: 2.6 },
  ],
};

export const VS1838B_PAD_X_MM = 16.7;
export const VS1838B_PAD_Y_MM = [4.96, 7.5, 10.04] as const;

export function vs1838bPinTip(index: number): Vec3 {
  const yMm = VS1838B_PAD_Y_MM[index]!;
  const hCm = (1.8 + PCB_T_MM + 2.54) * MM;
  return boardPointCm(18.5, 15.0, 26.7, yMm, hCm);
}

/** 1S 18650 holder (74.5 x 21.5 x 17.7 mm) + unbranded Li-ion cell (`BAT_POS`, `GND` south leads). */
export const BATTERY_1S_18650 = {
  wMm: 21.5,
  dMm: 74.5,
  hMm: 17.7,
  leadPitchMm: 3.5,
  leadYCm: 0.25,
  leadTipZCm: 5.55,
} as const;

export function bat18650PinTip(isPos: boolean): Vec3 {
  return [(isPos ? -1 : 1) * (BATTERY_1S_18650.leadPitchMm / 2) * MM, BATTERY_1S_18650.leadYCm, BATTERY_1S_18650.leadTipZCm];
}

/* ------------------------------------------------------------------ Batch 5 */

/** 9 V PP3 cell with top molded snap clip and red/black wire leads exiting south. */
export const BATTERY_9V_SNAP = {
  wMm: 26.5,
  hMm: 17.5,
  dMm: 48.5,
  leadPitchMm: 3.5,
  leadYCm: 0.3,
  leadTipZCm: 4.15,
} as const;

export function bat9vPinTip(isPos: boolean): Vec3 {
  return [(isPos ? -1 : 1) * (BATTERY_9V_SNAP.leadPitchMm / 2) * MM, BATTERY_9V_SNAP.leadYCm, BATTERY_9V_SNAP.leadTipZCm];
}

/** Loose TO-220 LM7805 linear regulator on bent south leads (`IN, GND, OUT` W-to-E). */
export const LM7805_FEET = [
  ['IN', -0.254],
  ['GND', 0],
  ['OUT', 0.254],
] as const;

/** Green MP1584EN mini adjustable buck converter module (22.5 x 17.2 mm, corner `lead` pads, set to 5.0 V). */
export const MP1584_BUCK: ModuleGeom = {
  key: 'mp1584-buck',
  wMm: 22.5,
  dMm: 17.2,
  boardBottomMm: 0.8,
  mask: '#187a3b',
  rows: [],
  pads: [
    { id: 'OUT_NEG', x: 2.0, y: 2.8, silk: 'OUT-' },
    { id: 'OUT_POS', x: 2.0, y: 14.4, silk: 'OUT+' },
    { id: 'IN_NEG', x: 20.5, y: 2.8, silk: 'IN-' },
    { id: 'IN_POS', x: 20.5, y: 14.4, silk: 'IN+' },
  ],
};

/** 5.5 x 2.1 mm coaxial DC barrel jack to 2-pin 5.0 mm green screw terminal adapter (`~37 x 14 x 12.5 mm`). */
export const DC_BARREL_JACK = {
  lenMm: 37.0,
  wMm: 14.0,
  hMm: 12.5,
  termXCm: 1.85,
  termYCm: 0.42,
  termPitchMm: 5.0,
} as const;

export function barrelTerminalTip(isPos: boolean): Vec3 {
  return [
    DC_BARREL_JACK.termXCm,
    DC_BARREL_JACK.termYCm,
    (isPos ? -1 : 1) * (DC_BARREL_JACK.termPitchMm / 2) * MM,
  ];
}

/** RCWL-0516 microwave Doppler motion radar module (35.9 x 17.3 mm green PCB, 5-pin west header). */
export const RCWL0516_RADAR: ModuleGeom = {
  key: 'rcwl0516-radar',
  wMm: 35.9,
  dMm: 17.3,
  boardBottomMm: 1.8,
  mask: '#187a3b',
  rows: [row(['3V3', 'GND', 'OUT', 'VIN', 'CDS'], 1.6, 3.57, 'y')],
};

/* ------------------------------------------------------------------ Batch 6 */

/** AM312 mini PIR motion sensor module (10 x 14 mm green PCB, north Ø12 mm Fresnel dome, south 3-pin RA header). */
export const AM312_PIR: ModuleGeom = {
  key: 'am312-pir',
  wMm: 10.0,
  dMm: 14.0,
  boardBottomMm: 2.0,
  mask: '#187a3b',
  rows: [],
};

export const AM312_PIN_X_MM = [2.46, 5.0, 7.54] as const;
export const AM312_PAD_Y_MM = 12.4;

/** Pin tip of AM312 south right-angle header (`i = 0..2`: `VCC, OUT, GND` W-to-E). */
export function am312PinTip(index: number): Vec3 {
  const xMm = AM312_PIN_X_MM[index]!;
  const yCm = (AM312_PIR.boardBottomMm + PCB_T_MM + 2.54) * MM;
  return boardPointCm(AM312_PIR.wMm, AM312_PIR.dMm, xMm, AM312_PAD_Y_MM + 10.0, yCm);
}

/** JSN-SR04T V3.0 driver PCB (41 x 28.5 mm blue PCB shifted east; paired with west Ø23 mm probe). */
export const JSN_SR04T_BOARD: ModuleGeom = {
  key: 'jsn-sr04t-board',
  wMm: 41.0,
  dMm: 28.5,
  boardBottomMm: 1.8,
  mask: '#1654b0',
  rows: [],
  holes: corners(41.0, 28.5, 3.0, 3.0),
};

export const JSN_BOARD_OFFSET_X_CM = 1.5;
export const JSN_PROBE_OFFSET_X_CM = -2.4;
export const JSN_PIN_X_MM = [16.69, 19.23, 21.77, 24.31] as const;
export const JSN_PAD_Y_MM = 26.5;

/** Pin tip of JSN-SR04T south right-angle header (`i = 0..3`: `5V, TRIG, ECHO, GND` W-to-E). */
export function jsnSr04tPinTip(index: number): Vec3 {
  const xMm = JSN_PIN_X_MM[index]!;
  const yCm = (JSN_SR04T_BOARD.boardBottomMm + PCB_T_MM + 2.54) * MM;
  const local = boardPointCm(
    JSN_SR04T_BOARD.wMm,
    JSN_SR04T_BOARD.dMm,
    xMm,
    JSN_PAD_Y_MM + 10.0,
    yCm,
  );
  return [local[0] + JSN_BOARD_OFFSET_X_CM, local[1], local[2]];
}

/** Benewake TF-Luna LiDAR module (35 mm across ears, 26.5 x 21.25 x 13.5 mm black chassis). */
export const TFLUNA_LIDAR = {
  wMm: 35.0,
  bodyWMm: 26.5,
  dMm: 21.25,
  hMm: 13.5,
  earPitchMm: 30.5,
} as const;

/** Rear 6-pin pigtail wire-end positions (`i = 0..5`: `VCC_5V, RXD_SDA, TXD_SCL, GND, CONFIG, OUT_IO`). */
export function tfLunaPinTip(index: number): Vec3 {
  const xMm = (index - 2.5) * 4.2;
  return [xMm * MM, 0.12, -2.15];
}

/** GY-291 ADXL345 3-axis accelerometer breakout (16 x 20 mm blue PCB, 8-pin west upright header). */
export const ADXL345_GY291: ModuleGeom = {
  key: 'adxl345-gy291',
  wMm: 16.0,
  dMm: 20.0,
  boardBottomMm: 1.8,
  mask: '#1654b0',
  rows: [row(['GND', 'VCC', 'CS', 'INT1', 'INT2', 'SDO', 'SDA', 'SCL'], 1.6, 1.11, 'y')],
  holes: [
    { x: 13.4, y: 2.8, d: 3.0 },
    { x: 13.4, y: 17.2, d: 3.0 },
  ],
};

/** SW-420 / FC-01 vibration sensor module (32 x 14 mm blue PCB, west cylinder, east 3-pin RA header). */
export const SW420_VIBRATION: ModuleGeom = {
  key: 'sw420-vibration',
  wMm: 32.0,
  dMm: 14.0,
  boardBottomMm: 1.8,
  mask: '#1654b0',
  rows: [],
  holes: [{ x: 23.8, y: 7.0, d: 3.0 }],
};

export const SW420_PAD_X_MM = 30.2;
export const SW420_PAD_Y_MM = [4.46, 7.0, 9.54] as const;

/** Pin tip of SW-420 east right-angle header (`i = 0..2`: `DO, GND, VCC` N-to-S). */
export function sw420PinTip(index: number): Vec3 {
  const yMm = SW420_PAD_Y_MM[index]!;
  const yCm = (SW420_VIBRATION.boardBottomMm + PCB_T_MM + 2.54) * MM;
  return boardPointCm(SW420_VIBRATION.wMm, SW420_VIBRATION.dMm, SW420_PAD_X_MM + 10.0, yMm, yCm);
}

/* ------------------------------------------------------------------ Batch 7 */

/** Adafruit AHT20 STEMMA QT breakout (PID 4566, 25.4 x 17.7 mm black PCB, 4-pin south upright header). */
export const AHT20_ADA4566: ModuleGeom = {
  key: 'aht20-ada4566',
  wMm: 25.4,
  dMm: 17.7,
  boardBottomMm: 1.8,
  mask: '#181b20',
  rows: [row(['VIN', 'GND', 'SCL', 'SDA'], 8.89, 16.0, 'x')],
  holes: corners(25.4, 17.7, 2.54, 2.5),
};

/** GY-906 MLX90614ESF-BAA IR thermometer breakout (11.5 x 17.0 mm blue PCB, TO-39 can, 4-pin south header). */
export const MLX90614_GY906: ModuleGeom = {
  key: 'mlx90614-gy906',
  wMm: 11.5,
  dMm: 17.0,
  boardBottomMm: 1.8,
  mask: '#1654b0',
  rows: [row(['VIN', 'GND', 'SCL', 'SDA'], 1.94, 15.2, 'x')],
  holes: [
    { x: 2.4, y: 2.3, d: 2.5 },
    { x: 9.1, y: 2.3, d: 2.5 },
  ],
};

/** HW-550 MAX6675 thermocouple converter PCB (32 x 15 mm blue PCB shifted west; braided M6 probe east). */
export const MAX6675_HW550: ModuleGeom = {
  key: 'max6675-hw550',
  wMm: 32.0,
  dMm: 15.0,
  boardBottomMm: 1.8,
  mask: '#1654b0',
  rows: [],
  holes: [{ x: 15.6, y: 7.5, d: 3.2 }],
};

export const MAX6675_BOARD_OFFSET_X_CM = -1.3;
export const MAX6675_PAD_X_MM = 1.8;
export const MAX6675_PAD_Y_MM = [2.42, 4.96, 7.5, 10.04, 12.58] as const;

/** Pin tip of MAX6675 west right-angle SPI header (`i = 0..4`: `GND, VCC, SCK, CS, SO` N-to-S). */
export function max6675PinTip(index: number): Vec3 {
  const yMm = MAX6675_PAD_Y_MM[index]!;
  const yCm = (MAX6675_HW550.boardBottomMm + PCB_T_MM + 2.54) * MM;
  const local = boardPointCm(
    MAX6675_HW550.wMm,
    MAX6675_HW550.dMm,
    MAX6675_PAD_X_MM - 10.0,
    yMm,
    yCm,
  );
  return [local[0] + MAX6675_BOARD_OFFSET_X_CM, local[1], local[2]];
}

/** GY-31 TCS3200 color sensor breakout (28.4 x 28.4 mm blue PCB, dual 5-pin upright headers, 4 LEDs). */
export const TCS3200_GY31: ModuleGeom = {
  key: 'tcs3200-gy31',
  wMm: 28.4,
  dMm: 28.4,
  boardBottomMm: 1.8,
  mask: '#1654b0',
  rows: [
    row(['GND', 'OUT', 'S2', 'S3', 'VCC'], 9.12, 26.4, 'x'),
    row(['VCC2', 'S1', 'S0', 'LED', 'GND2'], 9.12, 2.0, 'x'),
  ],
  holes: corners(28.4, 28.4, 3.2, 3.0),
};

/** MQ-135 air quality sensor module sharing the 32 x 20 mm FC-22 geometry with `mq2_gas`. */
export const MQ135_AIR_FC22: ModuleGeom = mqModuleGeom('mq135-air');

/* ------------------------------------------------------------------ Batch 8 */

/** Purple CJMCU-811 CCS811 VOC / eCO2 sensor breakout (15 x 21 mm PCB, 8-pin west upright header, 3.3 V only). */
export const CCS811_CJMCU: ModuleGeom = {
  key: 'ccs811-cjmcu',
  wMm: 15.0,
  dMm: 21.0,
  boardBottomMm: 1.8,
  mask: '#4b2078',
  rows: [row(['VCC', 'GND', 'SCL', 'SDA', 'WAK', 'INT', 'RST', 'ADD'], 1.6, 1.61, 'y')],
  holes: [
    { x: 12.6, y: 2.8, d: 2.8 },
    { x: 12.6, y: 18.2, d: 2.8 },
  ],
};

/** Interlink FSR 402 thin round polymer force sensor (Ø18.28 mm head, 7.62 mm tail, 56.3 mm total length). */
export const FSR402_FILM = {
  headDMm: 18.28,
  activeDMm: 12.7,
  tailWMm: 7.62,
  totalLenMm: 56.3,
  thickMm: 0.55,
} as const;

/** Flat crimp prong `lead` tips at south end of FSR 402 tail (`i = 0`: `PIN1`, `i = 1`: `PIN2`). */
export function fsr402PinTip(index: number): Vec3 {
  const xMm = index === 0 ? -1.27 : 1.27;
  return [xMm * MM, 0.04, 2.82];
}

function circleOutline(dMm: number, segs = 32): ReadonlyArray<readonly [number, number]> {
  const r = dMm / 2;
  const pts: [number, number][] = [];
  for (let i = 0; i < segs; i += 1) {
    const a = (i / segs) * Math.PI * 2;
    pts.push([r + Math.cos(a) * r, r + Math.sin(a) * r]);
  }
  return pts;
}

/** Round INMP441 I2S MEMS microphone breakout (Ø14 mm black PCB, dual 3-pin upright headers, 3.3 V only). */
export const INMP441_MIC: ModuleGeom = {
  key: 'inmp441-mic',
  wMm: 14.0,
  dMm: 14.0,
  boardBottomMm: 1.8,
  mask: '#181b20',
  outline: circleOutline(14.0, 32),
  rows: [
    row(['SCK', 'WS', 'SD'], 2.5, 4.46, 'y'),
    row(['VDD', 'GND', 'L_R'], 11.5, 4.46, 'y'),
  ],
};

/** Unbranded 3S 2200 mAh 11.1 V soft-case LiPo pack (105 x 34 x 24 mm) with XT60 power output. */
export const BATTERY_3S_LIPO = {
  wMm: 105.0,
  dMm: 34.0,
  hMm: 24.0,
} as const;

/** XT60 bullet socket `lead` positions south-east of 3S LiPo pack (`i = 0`: `BAT_POS`, `i = 1`: `GND`). */
export function bat3sLipoPinTip(index: number): Vec3 {
  const zMm = index === 0 ? 22.8 : 29.8;
  return [2.25, 0.44, zMm * MM];
}

/** HX-3S-FL25A-A 3S 25 A Li-ion BMS PCB (56 x 45 mm green PCB, 6 heavy tinned `lead` pads). */
export const BMS_3S_25A: ModuleGeom = {
  key: 'bms-3s-25a',
  wMm: 56.0,
  dMm: 45.0,
  boardBottomMm: 1.8,
  mask: '#187a3b',
  rows: [],
};

export const BMS_PAD_POS_MM = {
  B2: [4.0, 5.5],
  B_MINUS: [4.0, 39.5],
  B_PLUS: [52.0, 5.5],
  P_PLUS: [51.0, 16.5],
  P_MINUS: [51.0, 28.5],
  B1: [52.0, 39.5],
} as const;

/** Top-surface `lead` pad position for HX-3S-FL25A-A BMS terminals. */
export function bms3sPadTip(id: keyof typeof BMS_PAD_POS_MM): Vec3 {
  const [xMm, yMm] = BMS_PAD_POS_MM[id];
  const yCm = (BMS_3S_25A.boardBottomMm + PCB_T_MM + 0.35) * MM;
  return boardPointCm(BMS_3S_25A.wMm, BMS_3S_25A.dMm, xMm, yMm, yCm);
}
