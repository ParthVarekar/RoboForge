import { PARTS_CATALOG } from './partsCatalog';
import { isLibraryKind, LIBRARY_ALIASES } from './library';
import type { ComponentKind } from '../schema/projectSchema';

/** µ and Ω keep their place (one character each) so match positions stay on the original text. */
const unify = (text: string): string => text.toLowerCase().replace(/[µμ]/g, 'u').replace(/[Ωω]/g, ' ');
const normalized = (text: string): string => unify(text).replace(/[^a-z0-9]+/g, ' ').trim();
const keys = new Map<string, ComponentKind | null>();
const add = (name: string, kind: ComponentKind) => {
  const key = normalized(name);
  if (key && keys.get(key) !== kind) keys.set(key, keys.has(key) ? null : kind);
};
for (const part of Object.values(PARTS_CATALOG)) {
  if (isLibraryKind(part.kind)) continue;
  add(part.kind, part.kind);
  add(part.name, part.kind);
  if (part.mpn) add(part.mpn, part.kind);
  if (part.shortName.length >= 6 && /\d|\s/.test(part.shortName)) add(part.shortName, part.kind);
}

// The generated library (catalog/library/) answers to its own ids always, and to its names, part numbers and common
// shop names only where no curated part already uses the words. Words the planner reads as automatic modules
// ("button", "screen", "camera") stay with those modules.
const RESERVED = new Set(['button', 'buttons', 'push button', 'push buttons', 'switch', 'switches', 'led', 'leds', 'light', 'lights', 'lamp', 'screen',
  'display', 'oled', 'lcd', 'camera', 'imu', 'gyro', 'ultrasonic', 'ultrasonic sensor', 'distance sensor', 'compass', 'accelerometer', 'sensor', 'module', 'motor']);
const weak = (name: string, kind: ComponentKind) => {
  const key = normalized(name);
  if (key && !keys.has(key) && !RESERVED.has(key)) keys.set(key, kind);
};
for (const part of Object.values(PARTS_CATALOG)) {
  if (!isLibraryKind(part.kind)) continue;
  keys.set(normalized(part.kind), part.kind);
  weak(part.name, part.kind);
  if (part.mpn) weak(part.mpn, part.kind);
  if (part.shortName.length >= 6 && /\d|\s/.test(part.shortName)) weak(part.shortName, part.kind);
}
for (const [alias, kind] of LIBRARY_ALIASES) weak(alias, kind as ComponentKind);

const aliases: ReadonlyArray<readonly [ComponentKind, string[]]> = [
  ['attiny85_pdip', ['attiny85', 'attiny 85', 'at tiny 85', 'attiny85-20pu']],
  ['attiny45_pdip', ['attiny45', 'attiny 45', 'at tiny 45', 'attiny45-20pu']],
  ['attiny25_pdip', ['attiny25', 'attiny 25', 'at tiny 25', 'attiny25-20pu']],
  ['attiny85_digispark', ['digispark', 'digispark attiny85', 'attiny85 digispark']],
  ['ne555p', ['ne555', '555 timer']],
  ['lm358p', ['lm358', 'lm358 op amp']],
  ['dht11', ['dht11']],
  ['dht22', ['dht22', 'humidity sensor', 'temperature sensor', 'temperature', 'humidity']],
  ['bme280', ['bme280']],
  ['gps_neo6m', ['neo-6m', 'neo6m', 'gps module', 'gps']],
  ['servo_sg90', ['sg90', 'servo', 'servos']],
  ['servo_fs90r', ['fs90r', 'continuous rotation servo']],
  ['servo_mg996r', ['mg996r']],
  ['buzzer_active', ['active buzzer', 'buzzer']],
  ['buzzer_passive', ['passive piezo', 'passive buzzer', 'pkm13epyh4000-a0']],
  ['relay_1ch', ['relay', '5v relay']],
  ['line_tcrt5000', ['tcrt5000', 'line sensor', 'line follower sensor']],
  ['ws2812_stick8', ['ws2812b', 'ws2812', 'neopixel stick', 'led strip']],
  ['tb6612fng', ['tb6612fng']],
  ['pca9685', ['pca9685', 'adafruit 815', '16 channel servo driver', '16 channel pwm driver']],
  ['rpi_pico', ['raspberry pi pico', 'rp2040 pico', 'pico']],
  // common names of curated parts (the generated library leaves these to them)
  ['esp32_devkit', ['esp32', 'esp 32', 'esp32 devkit', 'esp32 dev board', 'esp32 wroom']],
  ['esp32_s3_devkit', ['esp32 s3', 'esp32s3', 'esp32 s3 devkit', 'esp32 s3 devkitc']],
  ['esp32_c3_supermini', ['esp32 c3', 'esp32c3', 'c3 supermini', 'esp32 c3 supermini']],
  ['esp32_c6_devkit', ['esp32 c6', 'esp32c6', 'esp32 c6 devkit']],
  ['esp8266_nodemcu', ['nodemcu v2', 'nodemcu amica', 'esp8266 nodemcu']],
  ['wemos_d1_mini', ['d1 mini', 'wemos d1 mini', 'lolin d1 mini']],
  ['arduino_pro_mini', ['pro mini', 'arduino pro mini']],
  ['arduino_pro_micro', ['pro micro', 'arduino pro micro']],
  ['rpi_pico_w', ['pico w', 'raspberry pi pico w']],
  ['esp01s', ['esp01', 'esp 01', 'esp01s', 'esp 01s']],
  ['arduino_uno', ['arduino', 'arduino uno', 'uno']],
  ['arduino_nano', ['arduino nano', 'nano']],
  ['arduino_mega', ['arduino mega', 'mega 2560', 'mega2560']],
  ['arduino_uno_r4_wifi', ['uno r4 wifi', 'arduino r4 wifi']],
  ['stm32_blue_pill', ['blue pill', 'bluepill', 'stm32f103']],
  ['stm32_black_pill', ['black pill', 'blackpill', 'stm32f411']],
  ['teensy_40', ['teensy 4', 'teensy 4 0']],
  ['rpi_4_5', ['raspberry pi', 'raspberry pi 4', 'pi 4', 'rpi 4']],
  ['breadboard_830', ['breadboard', 'full breadboard', '830 breadboard']],
  ['breadboard_400', ['half breadboard', '400 breadboard']],
  ['keypad_4x4', ['keypad', '4x4 keypad', 'membrane keypad', 'matrix keypad']],
  ['rotary_encoder_ky040', ['rotary encoder', 'ky040', 'ky 040', 'encoder module']],
  ['touch_ttp223', ['touch sensor', 'ttp223', 'touch button', 'capacitive touch']],
  ['limit_switch_kw11', ['limit switch', 'end stop', 'endstop', 'micro switch', 'microswitch']],
  ['reed_switch', ['reed switch']],
  ['pan_tilt_bracket', ['pan tilt', 'pan and tilt', 'pan tilt bracket']],
  ['ball_caster', ['ball caster', 'caster wheel', 'castor wheel']],
  ['vs1838b_ir_rx', ['ir receiver', 'ky022', 'ky 022', 'vs1838b', 'tsop1838']],
  ['ir_remote_nec', ['ir remote', 'tv remote', 'remote control']],
  ['dc_barrel_jack', ['barrel jack', 'dc jack']],
  ['screw_terminal_2p', ['screw terminal', 'terminal block']],
  ['dip_switch_4', ['dip switch']],
  ['servo_ds3218', ['ds3218', '20kg servo']],
  ['solenoid_5v', ['solenoid', 'push pull solenoid', 'jf0530b']],
  ['vibration_motor', ['vibration motor', 'coin vibration motor', 'haptic motor']],
  ['cooling_fan_5v', ['fan', 'cooling fan', 'dc fan', '5v fan']],
  ['water_pump_5v', ['water pump', 'pump', 'mini water pump', 'submersible pump']],
  ['battery_1s_18650', ['18650', '18650 battery', '18650 cell', 'li ion battery']],
  ['battery_3s_lipo', ['3s lipo', '11 1v lipo']],
  ['mecanum_wheel_set', ['mecanum', 'mecanum wheel', 'mecanum wheels']],
  ['lm7805', ['7805', 'lm7805', 'l7805', '5v regulator']],
  ['soil_moisture_cap', ['soil moisture sensor', 'soil sensor', 'moisture sensor', 'capacitive soil moisture sensor']],
  ['mq2_gas', ['mq2', 'mq 2', 'smoke sensor', 'gas sensor']],
  ['mq135_air', ['mq135', 'mq 135', 'air quality sensor']],
  ['pir_hcsr501', ['pir', 'pir sensor', 'motion sensor', 'hc sr501']],
  ['rc522_rfid', ['rfid', 'rc522', 'rfid reader', 'rfid module']],
  ['hx711_loadcell', ['hx711', 'load cell amplifier']],
  ['dfplayer_mini', ['dfplayer', 'mp3 module', 'mp3 player module']],
  ['ds18b20', ['ds18b20', 'waterproof temperature sensor', 'temperature probe']],
  ['ldr_photoresistor', ['ldr', 'light sensor', 'photoresistor']],
  ['sim800l_gsm', ['sim800l', 'gsm module', 'gsm']],
  ['rtc_ds3231', ['rtc', 'real time clock', 'ds3231']],
  ['tm1637_4digit', ['tm1637', '7 segment display', 'seven segment display']],
  ['hc05_bt', ['hc05', 'hc 05', 'bluetooth module', 'bluetooth']],
  ['l298n', ['l298n', 'l298', 'motor driver']],
  ['joystick_ky023', ['joystick', 'joystick module', 'thumb joystick']],
  ['rain_water_level', ['rain sensor', 'raindrop sensor']],
  ['max7219_matrix', ['led matrix', '8x8 led matrix', 'dot matrix']],
  ['ws2812_strip', ['addressable led strip', 'ws2812b strip']],
];
for (const [kind, names] of aliases) for (const name of names) keys.set(normalized(name), kind);

const maxWords = Math.max(...[...keys.keys()].map((key) => key.split(' ').length));

export function findComponentMentions(text: string) {
  const words = Array.from(unify(text).matchAll(/[a-z0-9]+/g));
  const result: Array<{ kind: ComponentKind; start: number; end: number }> = [];
  for (let first = 0; first < words.length; first += 1) {
    const start = words[first]!.index;
    let match: { kind: ComponentKind; last: number } | undefined;
    let key = '';
    for (let last = first; last < Math.min(first + maxWords, words.length); last += 1) {
      key += (last === first ? '' : ' ') + words[last]![0];
      // "two BO motors": a plural last word also matches the singular name
      const kind = keys.get(key) ?? (/[a-z]{3}s$/.test(key) && !/(ss|us|is)$/.test(key) ? keys.get(key.slice(0, -1)) : undefined);
      if (kind) match = { kind, last };
    }
    if (match) {
      const last = words[match.last]!;
      result.push({ kind: match.kind, start, end: last.index + last[0].length });
      first = match.last;
    }
  }
  return result;
}
