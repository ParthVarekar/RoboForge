/**
 * Lane A of the parts expansion (platforms and new infrastructure); see docs/PARTS_BUILD_PLAN.md. Only lane A edits this file.
 * Add each new part kind id here, in the order you build them. `ComponentKindSchema` (schema/projectSchema.ts) spreads
 * this list in, so no lane edits the shared schema.
 */
export const PLATFORM_KINDS = [
  'breadboard_830',
  'breadboard_400',
  'mb102_breadboard_psu',
  'esp32_s3_devkit',
  'esp32_c3_supermini',
  'esp8266_nodemcu',
  'wemos_d1_mini',
  'arduino_pro_mini',
  'arduino_pro_micro',
  'rpi_pico_w',
  'esp01s',
  'esp32_c6_devkit',
  'ws2812_strip',
  'pan_tilt_bracket',
  'arduino_uno_r4_wifi',
  'stm32_blue_pill',
  'stm32_black_pill',
  'attiny85_digispark',
  'teensy_40',
  'rpi_4_5',
  'mecanum_wheel_set',
  'rplidar_a1',
] as const;

export type PlatformKind = (typeof PLATFORM_KINDS)[number];
