/**
 * Lane D of the parts expansion (inputs, communication, logic and small drivers); see docs/PARTS_BUILD_PLAN.md. Only lane D edits this file.
 * Add each new part kind id here, in the order you build them. `ComponentKindSchema` (schema/projectSchema.ts) spreads
 * this list in, so no lane edits the shared schema.
 */
export const INPUT_KINDS = [
  // Batch 1 (P1)
  'resistor_220_330',
  'diode_1n5819',
  'level_shifter_4ch',
  'shift_reg_74hc595',
  'adc_ads1115',
  // Batch 2 (P1)
  'drv8825',
  'tmc2209',
  'l9110s',
  'mosfet_driver_pwm',
  'rotary_encoder_ky040',
  // Batch 3 (P1)
  'keypad_4x4',
  'touch_ttp223',
  'limit_switch_kw11',
  'slide_switch_spdt',
  'ir_remote_nec',
  // Batch 4 (P1)
  'trimpot_10k',
  'rgb_led_5mm',
  'seg7_1digit',
  'rc522_rfid',
  'hm10_ble',
  // Batch 5 (P1 + P2)
  'lora_sx1278',
  'rf433_tx_rx',
  'ft232rl_usb_ttl',
  'ball_caster',
  'uln2003_array',
  // Batch 6 (P2)
  'toggle_switch_spdt',
  'dip_switch_4',
  'reed_switch',
  'touch_mpr121',
  'led_bargraph_10',
  // Batch 7 (P2)
  'nrf24l01_palna',
  'hc12_433',
  'pn532_nfc',
  'mcp2515_can',
  'max485_rs485',
  // Batch 8 (P2)
  'w5500_ethernet',
  'i2c_expander_pcf8574',
  'mux_cd74hc4067',
  'optocoupler_pc817',
  'screw_terminal_2p',
  // Batch 9 (P2 + P3)
  'ultrasonic_mount',
  'sim800l_gsm',
] as const;

export type InputKind = (typeof INPUT_KINDS)[number];
