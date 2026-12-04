/**
 * Lane C of the parts expansion (sensors and power modules); see docs/PARTS_BUILD_PLAN.md. Only lane C edits this file.
 * Add each new part kind id here, in the order you build them. `ComponentKindSchema` (schema/projectSchema.ts) spreads
 * this list in, so no lane edits the shared schema.
 */
export const SENSOR_KINDS = [
  // Batch 1
  'fc51_ir_obstacle',
  'vl53l1x',
  'bno055',
  'mpu9250',
  'qmc5883l',
  // Batch 2
  'ds18b20',
  'bmp280',
  'ldr_photoresistor',
  'bh1750',
  'sharp_gp2y0a21',
  // Batch 3
  'mq2_gas',
  'soil_moisture_cap',
  'rain_water_level',
  'hx711_loadcell',
  'ina219',
  // Batch 4
  'acs712',
  'hall_a3144',
  'ky038_sound',
  'vs1838b_ir_rx',
  'battery_1s_18650',
  // Batch 5
  'battery_9v_snap',
  'lm7805',
  'mp1584_buck',
  'dc_barrel_jack',
  'rcwl0516_radar',
  // Batch 6
  'am312_pir',
  'jsn_sr04t',
  'tfluna_lidar',
  'adxl345',
  'sw420_vibration',
  // Batch 7
  'aht20',
  'mlx90614',
  'max6675_thermocouple',
  'tcs3200_color',
  'mq135_air',
  // Batch 8
  'ccs811_voc',
  'fsr402',
  'inmp441_mic',
  'battery_3s_lipo',
  'bms_2s_3s',
] as const;

export type SensorKind = (typeof SENSOR_KINDS)[number];
