import type { SensorKind } from '../../../schema/kinds/sensors';
import type { PartBuilder } from '../types';
import {
  buildBno055,
  buildFc51IrObstacle,
  buildMpu9250,
  buildQmc5883l,
  buildVl53l1x,
} from './sensors/batch1';
import {
  buildBh1750,
  buildBmp280,
  buildDs18b20,
  buildLdrPhotoresistor,
  buildSharpGp2y0a21,
} from './sensors/batch2';
import {
  buildHx711Loadcell,
  buildIna219,
  buildMq2Gas,
  buildRainWaterLevel,
  buildSoilMoistureCap,
} from './sensors/batch3';
import {
  buildAcs712,
  buildBattery1s18650,
  buildHallA3144,
  buildKy038Sound,
  buildVs1838bIrRx,
} from './sensors/batch4';
import {
  buildBattery9vSnap,
  buildDcBarrelJack,
  buildLm7805,
  buildMp1584Buck,
  buildRcwl0516Radar,
} from './sensors/batch5';
import {
  buildAdxl345,
  buildAm312Pir,
  buildJsnSr04t,
  buildSw420Vibration,
  buildTfLunaLidar,
} from './sensors/batch6';
import {
  buildAht20,
  buildMax6675Thermocouple,
  buildMlx90614,
  buildMq135Air,
  buildTcs3200Color,
} from './sensors/batch7';
import {
  buildBattery3sLipo,
  buildBms3s25a,
  buildCcs811Voc,
  buildFsr402,
  buildInmp441Mic,
} from './sensors/batch8';

/**
 * Lane C of the parts expansion (sensors and power modules); see docs/PARTS_BUILD_PLAN.md. Only lane C edits this file.
 * One builder per kind in `SENSOR_KINDS`. Split into batch modules under `./sensors/` to keep file sizes small.
 */
export const SENSOR_BUILDERS: Record<SensorKind, PartBuilder> = {
  // Batch 1
  fc51_ir_obstacle: buildFc51IrObstacle,
  vl53l1x: buildVl53l1x,
  bno055: buildBno055,
  mpu9250: buildMpu9250,
  qmc5883l: buildQmc5883l,
  // Batch 2
  ds18b20: buildDs18b20,
  bmp280: buildBmp280,
  ldr_photoresistor: buildLdrPhotoresistor,
  bh1750: buildBh1750,
  sharp_gp2y0a21: buildSharpGp2y0a21,
  // Batch 3
  mq2_gas: buildMq2Gas,
  soil_moisture_cap: buildSoilMoistureCap,
  rain_water_level: buildRainWaterLevel,
  hx711_loadcell: buildHx711Loadcell,
  ina219: buildIna219,
  // Batch 4
  acs712: buildAcs712,
  hall_a3144: buildHallA3144,
  ky038_sound: buildKy038Sound,
  vs1838b_ir_rx: buildVs1838bIrRx,
  battery_1s_18650: buildBattery1s18650,
  // Batch 5
  battery_9v_snap: buildBattery9vSnap,
  lm7805: buildLm7805,
  mp1584_buck: buildMp1584Buck,
  dc_barrel_jack: buildDcBarrelJack,
  rcwl0516_radar: buildRcwl0516Radar,
  // Batch 6
  am312_pir: buildAm312Pir,
  jsn_sr04t: buildJsnSr04t,
  tfluna_lidar: buildTfLunaLidar,
  adxl345: buildAdxl345,
  sw420_vibration: buildSw420Vibration,
  // Batch 7
  aht20: buildAht20,
  mlx90614: buildMlx90614,
  max6675_thermocouple: buildMax6675Thermocouple,
  tcs3200_color: buildTcs3200Color,
  mq135_air: buildMq135Air,
  // Batch 8
  ccs811_voc: buildCcs811Voc,
  fsr402: buildFsr402,
  inmp441_mic: buildInmp441Mic,
  battery_3s_lipo: buildBattery3sLipo,
  bms_2s_3s: buildBms3s25a,
};
