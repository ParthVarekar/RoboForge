import type { Vec3 } from '../../schema/projectSchema';
import type { PlatformKind } from '../../schema/kinds/platforms';
import { MM } from '../boardGeometry';
import type { PartSpec, PinSpec } from '../partsCatalog';
import { GND, P, modulePins, spec, type PinDef } from './helpers';
import {
  BREADBOARD_400,
  BREADBOARD_830,
  MB102_PSU,
  RAIL_NAMES,
  breadboardHoleTip,
  breadboardHoles,
  breadboardStrips,
  mb102JackTip,
  ARDUINO_PRO_MICRO,
  ARDUINO_PRO_MINI,
  PRO_MINI_INNER,
  boardPadTip,
  C3_LEFT,
  C3_RIGHT,
  ESP32_C3_SUPERMINI,
  ESP32_S3_DEVKITC,
  NODEMCU_V2,
  S3_J1,
  S3_J3,
  WEMOS_D1_MINI,
  C6_J1,
  C6_J3,
  C6_MODULE_OVERHANG_MM,
  ESP01S,
  ESP32_C6_DEVKITC,
  PAN_TILT,
  PAN_TILT_PLUGS,
  PICO_W,
  PICO_W_SWD,
  WS2812_STRIP,
  panTiltPinTip,
  ws2812StripLength,
  ws2812StripPadTip,
  ws2812StripPads,
  ARDUINO_UNO_R4_WIFI,
  BLACK_PILL,
  BLUE_PILL,
  DIGISPARK,
  DIGISPARK_HOLES,
  R4_OFF_HOLES,
  MECANUM_60,
  PI_PIN_NUMBER,
  RPI_4B,
  RPI_4B_LAYOUT,
  RPLIDAR_A1,
  TEENSY_40,
  rplidarPinTip,
  type BreadboardGeom,
} from './platformsGeometry';

/**
 * Lane A of the parts expansion (platforms and new infrastructure); see docs/PARTS_BUILD_PLAN.md. Only lane A edits this file.
 * One `PartSpec` per kind in `PLATFORM_KINDS`, from the geometry in `./platformsGeometry`. Sources and the numbers not
 * checked against a source: docs/05_COMPONENT_REFERENCE.md, "Expansion lane A: platforms".
 */

/** Every hole of a breadboard as a socket (one jumper each), joined into strips the way the board joins them. */
function breadboardPins(g: BreadboardGeom): PinSpec[] {
  return breadboardHoles(g).map((h) => ({
    id: h.id,
    label: h.rail ? `${h.id} (${RAIL_NAMES[h.rail]}, hole ${h.n})` : `${h.id} (column ${h.n}, ${h.row! <= 'E' ? 'A-E' : 'F-J'} strip)`,
    role: 'passive' as const,
    localPos: breadboardHoleTip(g, h),
    contact: 'socket' as const,
    maxVoltage: 36,
  }));
}

const breadboardSize = (g: BreadboardGeom): Vec3 => [g.wMm * MM, g.hMm * MM, g.dMm * MM];

/** 3.3 V GPIO pins named GPIOn: the GPIO number and any note in the label. No `gpioNumber`: the circuit check reads
 * that as "driven by the simulated ESP32 sketch", and these boards are wiring only. */
function gpioDefs(ids: readonly string[], notes: Record<number, string>): Record<string, PinDef> {
  const out: Record<string, PinDef> = {};
  for (const id of ids) {
    const m = /^GPIO(\d+)$/.exec(id);
    if (!m) continue;
    const n = Number(m[1]);
    out[id] = P('passive', 3.6, notes[n] ? `GPIO${n} (${notes[n]})` : `GPIO${n}`);
  }
  return out;
}

/** The ESP8266 boards' D-pins and serial pins, with their GPIO numbers (3.3 V, not 5 V tolerant). */
function esp8266Defs(): Record<string, PinDef> {
  const io = (label: string) => P('passive', 3.6, label);
  return {
    D0: io('D0 / GPIO16 (wake from deep sleep)'),
    D1: io('D1 / GPIO5 (SCL)'),
    D2: io('D2 / GPIO4 (SDA)'),
    D3: io('D3 / GPIO0 (strapping pin, pulled up)'),
    D4: io('D4 / GPIO2 (strapping pin, blue LED)'),
    D5: io('D5 / GPIO14 (SCK)'),
    D6: io('D6 / GPIO12 (MISO)'),
    D7: io('D7 / GPIO13 (MOSI)'),
    D8: io('D8 / GPIO15 (strapping pin, pulled down)'),
    RX: io('RX / GPIO3'),
    TX: io('TX / GPIO1'),
  };
}

/** The Pico W's 40 header pins (the same as the Pico's), 3.3 V GPIO with their usual jobs in the label. */
function picoWDefs(): Record<string, PinDef> {
  const notes: Record<number, string> = { 0: 'UART0 TX', 1: 'UART0 RX', 4: 'I2C0 SDA', 5: 'I2C0 SCL', 26: 'ADC0', 27: 'ADC1', 28: 'ADC2' };
  const out: Record<string, PinDef> = {};
  for (const n of [...Array.from({ length: 23 }, (_, i) => i), 26, 27, 28]) out[`GP${n}`] = P('passive', 3.6, notes[n] ? `GP${n} (${notes[n]})` : `GP${n}`);
  for (const id of ['GND_3', 'GND_8', 'GND_13', 'GND_18', 'GND_23', 'GND_28', 'GND_38']) out[id] = { ...GND, label: 'GND' };
  return {
    ...out,
    AGND: { ...GND, label: 'AGND (ground for the ADC pins)' },
    VBUS: P('power_in', 5.5, 'VBUS (USB 5 V, in or out)'),
    VSYS: P('power_in', 5.5, 'VSYS (1.8-5.5 V in)'),
    '3V3_EN': P('passive', 5.5, '3V3_EN (low turns the 3.3 V off)'),
    '3V3': P('power_out', 3.6, '3V3 (out, keep under 300 mA)', 3.3),
    ADC_VREF: P('passive', 3.6, 'ADC_VREF'),
    RUN: P('passive', 3.6, 'RUN (low resets)'),
  };
}

/** One servo's three plug pins on the pan-tilt bracket. */
function panTiltPins(): PinSpec[] {
  const out: PinSpec[] = [];
  for (const plug of PAN_TILT_PLUGS) {
    const name = plug === 'PAN' ? 'pan' : 'tilt';
    ['GND', 'VCC', 'SIG'].forEach((pin, i) => {
      out.push({
        id: `${plug}_${pin}`,
        label: [`GND (${name} servo, brown)`, `V+ (${name} servo, red, 4.8-6 V)`, `Signal (${name} servo, orange, PWM)`][i]!,
        role: pin === 'GND' ? 'gnd' : pin === 'VCC' ? 'power_in' : 'passive',
        localPos: panTiltPinTip(plug, i),
        dir: [1, 0, 0],
        nominalVoltage: pin === 'GND' ? 0 : undefined,
        maxVoltage: pin === 'VCC' ? 6.0 : pin === 'SIG' ? 5.5 : undefined,
      });
    });
  }
  return out;
}

/**
 * STM32 port pins (PA0, PB12...) with their usual job and their 5 V tolerance in the label: a 5 V tolerant (FT) pin is
 * rated 5.5 V, any other 3.6 V, so the circuit check flags 5 V on a pin that cannot take it.
 */
function stmDefs(ids: readonly string[], fiveVoltTolerant: (id: string) => boolean, notes: Record<string, string>): Record<string, PinDef> {
  const out: Record<string, PinDef> = {};
  for (const id of ids) {
    if (!/^P[ABC]\d+$/.test(id)) continue;
    const ft = fiveVoltTolerant(id);
    out[id] = P('passive', ft ? 5.5 : 3.6, `${id} (${notes[id] ? `${notes[id]}, ` : ''}${ft ? '5 V tolerant' : '3.3 V only'})`);
  }
  return out;
}
const STM_ADC = ['PA0', 'PA1', 'PA2', 'PA3', 'PA4', 'PA5', 'PA6', 'PA7', 'PB0', 'PB1'];
/** The Blue Pill's (STM32F103) 5 V tolerant pins, from ST's datasheet: PA8-PA15, PB2-PB4, PB6-PB15. */
const f103Ft = (id: string) => /^PA(8|9|1[0-5])$/.test(id) || /^PB([2-4]|[6-9]|1[0-5])$/.test(id);

/** The Teensy 4.0's edge pins 0-23 (3.3 V, not 5 V tolerant) with their usual jobs. */
function teensyDefs(): Record<string, PinDef> {
  const notes: Record<number, string> = {
    0: 'RX1',
    1: 'TX1',
    7: 'RX2',
    8: 'TX2',
    10: 'CS',
    11: 'MOSI',
    12: 'MISO',
    13: 'SCK, LED',
    14: 'A0, TX3',
    15: 'A1, RX3',
    16: 'A2, RX4, SCL1',
    17: 'A3, TX4, SDA1',
    18: 'A4, SDA',
    19: 'A5, SCL',
    20: 'A6, TX5',
    21: 'A7, RX5',
    22: 'A8',
    23: 'A9',
  };
  return Object.fromEntries(Array.from({ length: 24 }, (_, n) => [`D${n}`, P('passive', 3.6, notes[n] ? `Pin ${n} (${notes[n]})` : `Pin ${n}`)]));
}

/** The Raspberry Pi's 40-pin header: the header pin number, the BCM GPIO number and its usual job in each label. */
function piDefs(): Record<string, PinDef> {
  const notes: Record<number, string> = {
    0: 'ID_SD, HAT EEPROM',
    1: 'ID_SC, HAT EEPROM',
    2: 'SDA1',
    3: 'SCL1',
    4: 'GPCLK0',
    7: 'SPI0 CE1',
    8: 'SPI0 CE0',
    9: 'SPI0 MISO',
    10: 'SPI0 MOSI',
    11: 'SPI0 SCLK',
    12: 'PWM0',
    13: 'PWM1',
    14: 'TXD, UART',
    15: 'RXD, UART',
    18: 'PCM CLK, PWM0',
    19: 'PCM FS, PWM1',
    20: 'PCM DIN',
    21: 'PCM DOUT',
  };
  const out: Record<string, PinDef> = {};
  for (const [id, n] of Object.entries(PI_PIN_NUMBER)) {
    const m = /^GPIO(\d+)$/.exec(id);
    if (m) {
      const k = Number(m[1]);
      out[id] = P('passive', 3.6, `Pin ${n}: GPIO${k}${notes[k] ? ` (${notes[k]})` : ''}`);
    } else if (id.startsWith('5V')) out[id] = P('power_in', 5.5, `Pin ${n}: 5V (5 V in, 3 A, or out)`);
    else if (id.startsWith('3V3')) out[id] = P('power_out', 3.6, `Pin ${n}: 3.3V (out)`, 3.3);
    else out[id] = { ...GND, label: `Pin ${n}: GND` };
  }
  return out;
}

/** 5 V AVR I/O pins with the PWM ones marked. */
function avrDefs(ids: readonly string[], pwm: readonly string[]): Record<string, PinDef> {
  return Object.fromEntries(ids.map((id) => [id, P('passive', 5.5, pwm.includes(id) ? `${id} (PWM)` : id)]));
}

export const PLATFORM_PARTS: Record<PlatformKind, PartSpec> = {
  breadboard_830: spec(
    'breadboard_830',
    {
      name: 'Solderless breadboard, 830 tie-points (BB830 layout)',
      shortName: 'Breadboard 830',
      category: 'Passives',
      description:
        '63 columns of two 5-hole strips (A-E and F-J) either side of the centre channel, and four 50-hole rails that run the full length. A jumper plugs into each hole with a male pin, one per hole. Rated 36 V, 2 A. Parts cannot be pushed into it yet: wire them to it with jumpers.',
      massGrams: 60,
      unitPriceUsd: 8.5,
      idleCurrentMa: 0,
      peakCurrentMa: 0,
      sizeCm: breadboardSize(BREADBOARD_830),
      defaultColor: '#f2f0ea',
    },
    breadboardPins(BREADBOARD_830),
    breadboardStrips(BREADBOARD_830),
  ),
  breadboard_400: spec(
    'breadboard_400',
    {
      name: 'Solderless breadboard, 400 tie-points (BB400 layout)',
      shortName: 'Breadboard 400',
      category: 'Passives',
      description:
        '30 columns of two 5-hole strips (A-E and F-J) either side of the centre channel, and four 25-hole rails that run the full length. A jumper plugs into each hole with a male pin, one per hole. Rated 36 V, 2 A. Parts cannot be pushed into it yet: wire them to it with jumpers.',
      massGrams: 30,
      unitPriceUsd: 5.0,
      idleCurrentMa: 0,
      peakCurrentMa: 0,
      sizeCm: breadboardSize(BREADBOARD_400),
      defaultColor: '#f2f0ea',
    },
    breadboardPins(BREADBOARD_400),
    breadboardStrips(BREADBOARD_400),
  ),
  mb102_breadboard_psu: spec(
    'mb102_breadboard_psu',
    {
      name: 'MB102 breadboard power supply (YwRobot MB V2)',
      shortName: 'MB102 PSU',
      category: 'Power',
      description:
        '6.5-12 V in on the DC jack; AMS1117 regulators give 5 V and 3.3 V, up to about 700 mA. Outputs on the 2 x 4 header (two 5V, two 3V3, four GND). Shown with both rail jumpers on 5V. The pins underneath plug into breadboard rails in real life; here they only hold it up, so wire the header to the rails. A wire to VIN stands for a barrel-plug lead.',
      massGrams: 10,
      unitPriceUsd: 1.5,
      idleCurrentMa: 6,
      peakCurrentMa: 10,
      sizeCm: [MB102_PSU.wMm * MM, 2.1, (MB102_PSU.dMm + 1.0) * MM],
      defaultColor: MB102_PSU.mask,
    },
    [
      ...modulePins(MB102_PSU, {
        GND,
        GND_2: GND,
        GND_3: GND,
        GND_4: GND,
        '3V3': P('power_out', 3.6, '3V3 out', 3.3),
        '3V3_2': P('power_out', 3.6, '3V3 out', 3.3),
        '5V': P('power_out', 5.5, '5V out', 5.0),
        '5V_2': P('power_out', 5.5, '5V out', 5.0),
      }),
      { id: 'VIN', label: 'VIN + (DC jack centre pin, 6.5-12 V)', role: 'power_in', localPos: mb102JackTip('pos'), contact: 'lead', dir: [0, 0, -1], maxVoltage: 12 },
      { id: 'GND_IN', label: 'VIN - (DC jack sleeve)', role: 'gnd', localPos: mb102JackTip('neg'), contact: 'lead', dir: [0, 0, -1], nominalVoltage: 0 },
    ],
    [
      ['5V', '5V_2'],
      ['3V3', '3V3_2'],
    ],
  ),
  esp32_s3_devkit: spec(
    'esp32_s3_devkit',
    {
      name: 'ESP32-S3-DevKitC-1 v1.1 (ESP32-S3-WROOM-1)',
      shortName: 'ESP32-S3 DevKitC',
      category: 'Controllers',
      description:
        'Espressif board: dual-core 240 MHz ESP32-S3, Wi-Fi and Bluetooth LE, 3.3 V I/O (not 5 V tolerant). Power from either USB-C, 5 V on 5V, or 3.3 V on 3V3. Strapping pins GPIO0, 3, 45 and 46; the RGB LED is on GPIO38. Wiring only: sketches run on the ESP32 DevKit V1 for now.',
      massGrams: 10,
      unitPriceUsd: 15,
      idleCurrentMa: 45,
      peakCurrentMa: 350,
      sizeCm: [ESP32_S3_DEVKITC.wMm * MM, 1.3, (ESP32_S3_DEVKITC.dMm + 1.4) * MM],
      defaultColor: ESP32_S3_DEVKITC.mask,
    },
    modulePins(ESP32_S3_DEVKITC, {
      ...gpioDefs([...S3_J1, ...S3_J3], {
        0: 'strapping pin: BOOT button',
        3: 'strapping pin',
        45: 'strapping pin',
        46: 'strapping pin',
        43: 'TX, UART0',
        44: 'RX, UART0',
        19: 'USB D-',
        20: 'USB D+',
        38: 'RGB LED',
        35: 'used by octal PSRAM on N8R8 modules',
        36: 'used by octal PSRAM on N8R8 modules',
        37: 'used by octal PSRAM on N8R8 modules',
      }),
      '3V3': P('power_out', 3.6, '3V3 (out, or 3.3 V in)', 3.3),
      '3V3_2': P('power_out', 3.6, '3V3 (out, or 3.3 V in)', 3.3),
      RST: P('passive', 3.6, 'RST / EN (low resets)'),
      '5V': P('power_in', 5.5, '5V (in, or USB 5 V out)'),
      GND,
      GND_2: GND,
      GND_3: GND,
      GND_4: GND,
    }),
  ),
  esp32_c3_supermini: spec(
    'esp32_c3_supermini',
    {
      name: 'ESP32-C3 SuperMini (V1601)',
      shortName: 'ESP32-C3 SuperMini',
      category: 'Controllers',
      description:
        'Tiny ESP32-C3 board: RISC-V 160 MHz, Wi-Fi and Bluetooth LE, USB-C straight to the chip, 3.3 V I/O (not 5 V tolerant). Use USB or the 5V pin, not both. Strapping pins GPIO2, 8 and 9 (BOOT button on 9, blue LED on 8). Wiring only: sketches run on the ESP32 DevKit V1 for now.',
      massGrams: 2,
      unitPriceUsd: 3,
      idleCurrentMa: 25,
      peakCurrentMa: 350,
      sizeCm: [ESP32_C3_SUPERMINI.wMm * MM, 1.3, (ESP32_C3_SUPERMINI.dMm + 1.0) * MM],
      defaultColor: ESP32_C3_SUPERMINI.mask,
    },
    modulePins(ESP32_C3_SUPERMINI, {
      ...gpioDefs([...C3_LEFT, ...C3_RIGHT], {
        0: 'ADC1',
        1: 'ADC1',
        2: 'strapping pin, ADC1',
        3: 'ADC1',
        4: 'ADC1',
        8: 'strapping pin; blue LED, lights LOW',
        9: 'strapping pin: BOOT button',
        20: 'RX, UART0',
        21: 'TX, UART0',
      }),
      '5V': P('power_in', 5.5, '5V (in, or USB 5 V out)'),
      '3V3': P('power_out', 3.6, '3V3 (out)', 3.3),
      GND,
    }),
  ),
  esp8266_nodemcu: spec(
    'esp8266_nodemcu',
    {
      name: 'NodeMCU DevKit 1.0 "V2" (Amica, ESP-12E)',
      shortName: 'NodeMCU V2',
      category: 'Controllers',
      description:
        'ESP8266 (80 MHz, Wi-Fi) on an ESP-12E module, CP2102 USB serial, micro-USB, 3.3 V I/O (not 5 V tolerant). The narrow board: it fits a breadboard with a free row each side. VIN 4.5-10 V. D-names are not GPIO numbers (D1 is GPIO5). Wiring only: sketches run on the ESP32 DevKit V1 for now.',
      massGrams: 9,
      unitPriceUsd: 4,
      idleCurrentMa: 75,
      peakCurrentMa: 300,
      sizeCm: [NODEMCU_V2.wMm * MM, 1.3, (NODEMCU_V2.dMm + 1.4) * MM],
      defaultColor: NODEMCU_V2.mask,
    },
    modulePins(NODEMCU_V2, {
      ...esp8266Defs(),
      A0: P('passive', 3.3, 'A0 (analog in, 0-3.3 V)'),
      RSV: P('passive', 3.6, 'RSV (not connected)'),
      RSV_2: P('passive', 3.6, 'RSV (not connected)'),
      SD3: P('passive', 3.6, 'SD3 / GPIO10 (flash: avoid)'),
      SD2: P('passive', 3.6, 'SD2 / GPIO9 (flash: avoid)'),
      SD1: P('passive', 3.6, 'SD1 / GPIO8 (flash)'),
      CMD: P('passive', 3.6, 'CMD / GPIO11 (flash)'),
      SD0: P('passive', 3.6, 'SD0 / GPIO7 (flash)'),
      CLK: P('passive', 3.6, 'CLK / GPIO6 (flash)'),
      EN: P('passive', 3.6, 'EN (high to run)'),
      RST: P('passive', 3.6, 'RST (low resets)'),
      VIN: P('power_in', 10, 'VIN (4.5-10 V)'),
      '3V3': P('power_out', 3.6, '3V3 (out)', 3.3),
      '3V3_2': P('power_out', 3.6, '3V3 (out)', 3.3),
      '3V3_3': P('power_out', 3.6, '3V3 (out)', 3.3),
      GND,
      GND_2: GND,
      GND_3: GND,
      GND_4: GND,
    }),
    [['3V3', '3V3_2', '3V3_3']],
  ),
  wemos_d1_mini: spec(
    'wemos_d1_mini',
    {
      name: 'Wemos / LOLIN D1 mini v3 (ESP-12F)',
      shortName: 'D1 mini',
      category: 'Controllers',
      description:
        'ESP8266 (Wi-Fi) on an ESP-12F module, CH340 USB serial, micro-USB, 3.3 V I/O (not 5 V tolerant); A0 reads 0-3.2 V. 5V is the USB rail (in or out). D-names are not GPIO numbers (D1 is GPIO5). Wiring only: sketches run on the ESP32 DevKit V1 for now.',
      massGrams: 3,
      unitPriceUsd: 3,
      idleCurrentMa: 70,
      peakCurrentMa: 300,
      sizeCm: [WEMOS_D1_MINI.wMm * MM, 1.3, (WEMOS_D1_MINI.dMm + 1.0) * MM],
      defaultColor: WEMOS_D1_MINI.mask,
    },
    modulePins(WEMOS_D1_MINI, {
      ...esp8266Defs(),
      A0: P('passive', 3.2, 'A0 (analog in, 0-3.2 V)'),
      RST: P('passive', 3.6, 'RST (low resets)'),
      '3V3': P('power_out', 3.6, '3V3 (out)', 3.3),
      '5V': P('power_in', 6.0, '5V (USB rail, in or out)'),
      GND,
    }),
  ),
  arduino_pro_mini: spec(
    'arduino_pro_mini',
    {
      name: 'Arduino Pro Mini 5 V / 16 MHz (ATmega328P)',
      shortName: 'Pro Mini 5V',
      category: 'Controllers',
      description:
        'ATmega328P, 5 V 16 MHz, no USB: program it through the 6-pin FTDI header with a USB-serial adapter. RAW 5-12 V (regulated to 5 V), or 5 V on VCC. A4/A5 (I2C) and A6/A7 are inner pads without a header. Wiring only: the simulator runs ESP32 sketches, not AVR code.',
      massGrams: 2,
      unitPriceUsd: 3,
      idleCurrentMa: 15,
      peakCurrentMa: 150,
      sizeCm: [ARDUINO_PRO_MINI.wMm * MM, 1.3, ARDUINO_PRO_MINI.dMm * MM],
      defaultColor: ARDUINO_PRO_MINI.mask,
    },
    modulePins(ARDUINO_PRO_MINI, {
      ...avrDefs(['D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13', 'A0', 'A1', 'A2', 'A3'], ['D3', 'D5', 'D6', 'D9', 'D10', 'D11']),
      D13: P('passive', 5.5, 'D13 / SCK (LED)'),
      TXO: P('passive', 5.5, 'TXO / D1'),
      RXI: P('passive', 5.5, 'RXI / D0'),
      RST: P('passive', 5.5, 'RST (low resets)'),
      RST_2: P('passive', 5.5, 'RST (low resets)'),
      GND,
      GND_2: GND,
      VCC: P('power_out', 5.5, 'VCC (5 V out, or 5 V in)', 5.0),
      RAW: P('power_in', 12, 'RAW (5-12 V in)'),
      FTDI_BLK: { ...GND, label: 'FTDI BLK (GND)' },
      FTDI_GND: { ...GND, label: 'FTDI GND' },
      FTDI_VCC: P('power_out', 5.5, 'FTDI VCC (5 V)', 5.0),
      FTDI_RXI: P('passive', 5.5, 'FTDI RXI (to D0)'),
      FTDI_TXO: P('passive', 5.5, 'FTDI TXO (from D1)'),
      FTDI_GRN: P('passive', 5.5, 'FTDI GRN / DTR (resets through 100 nF)'),
    }).concat(
      PRO_MINI_INNER.map((h) => ({
        id: h.id,
        label: { A4: 'A4 / SDA (inner hole)', A5: 'A5 / SCL (inner hole)', A6: 'A6 (analog in only, inner hole)', A7: 'A7 (analog in only, inner hole)' }[h.id],
        role: 'passive' as const,
        localPos: boardPadTip(ARDUINO_PRO_MINI, h.x, h.y),
        contact: 'lead' as const,
        maxVoltage: 5.5,
      })),
    ),
    [
      ['TXO', 'FTDI_TXO'],
      ['RXI', 'FTDI_RXI'],
      ['VCC', 'FTDI_VCC'],
      ['RST', 'RST_2'],
    ],
  ),
  arduino_pro_micro: spec(
    'arduino_pro_micro',
    {
      name: 'SparkFun Pro Micro 5 V / 16 MHz (ATmega32U4)',
      shortName: 'Pro Micro 5V',
      category: 'Controllers',
      description:
        'ATmega32U4 with USB built in (micro-USB), so it can act as a USB keyboard or mouse. RAW up to 12 V (regulated to 5 V), or 5 V on VCC. SPI on D14-D16, I2C on D2/D3, Serial1 on TX/RX. Wiring only: the simulator runs ESP32 sketches, not AVR code.',
      massGrams: 2,
      unitPriceUsd: 19.95,
      idleCurrentMa: 20,
      peakCurrentMa: 150,
      sizeCm: [ARDUINO_PRO_MICRO.wMm * MM, 1.3, (ARDUINO_PRO_MICRO.dMm + 1.2) * MM],
      defaultColor: ARDUINO_PRO_MICRO.mask,
    },
    modulePins(ARDUINO_PRO_MICRO, {
      ...avrDefs(['D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'D14', 'D15', 'D16', 'A0', 'A1', 'A2', 'A3'], ['D3', 'D5', 'D6', 'D9', 'D10']),
      D2: P('passive', 5.5, 'D2 / SDA'),
      D3: P('passive', 5.5, 'D3 (PWM) / SCL'),
      D14: P('passive', 5.5, 'D14 / MISO'),
      D15: P('passive', 5.5, 'D15 / SCK'),
      D16: P('passive', 5.5, 'D16 / MOSI'),
      TX: P('passive', 5.5, 'TX / D1 (Serial1)'),
      RX: P('passive', 5.5, 'RX / D0 (Serial1)'),
      RST: P('passive', 5.5, 'RST (low resets)'),
      GND,
      GND_2: GND,
      GND_3: GND,
      VCC: P('power_out', 5.5, 'VCC (5 V out, or 5 V in)', 5.0),
      RAW: P('power_in', 12, 'RAW (up to 12 V in)'),
    }),
  ),
  rpi_pico_w: spec(
    'rpi_pico_w',
    {
      name: 'Raspberry Pi Pico W (RP2040, CYW43439)',
      shortName: 'Pi Pico W',
      category: 'Controllers',
      description:
        'The Pico with 2.4 GHz Wi-Fi 4 and Bluetooth 5.2 (Infineon CYW43439 under the shield can; the PCB antenna is at the end away from the USB, so keep metal clear of it). Same 40-pin layout as the Pico: 26 GPIO at 3.3 V (not 5 V tolerant), 3 ADC inputs. The LED is on the wireless chip (WL_GPIO0), not GP25. VSYS 1.8-5.5 V. Three SWD holes in the middle. Wiring only: sketches run on the ESP32 DevKit V1 for now.',
      massGrams: 4,
      unitPriceUsd: 6,
      idleCurrentMa: 25,
      peakCurrentMa: 300,
      sizeCm: [PICO_W.wMm * MM, 1.4, PICO_W.dMm * MM + 0.1],
      defaultColor: PICO_W.mask,
    },
    modulePins(PICO_W, picoWDefs()).concat(
      PICO_W_SWD.map((h) => ({
        id: h.id,
        label: { SWCLK: 'SWCLK (debug clock)', SWD_GND: 'GND (debug)', SWDIO: 'SWDIO (debug data)' }[h.id],
        role: h.id === 'SWD_GND' ? ('gnd' as const) : ('passive' as const),
        localPos: boardPadTip(PICO_W, h.x, h.y),
        contact: 'lead' as const,
        nominalVoltage: h.id === 'SWD_GND' ? 0 : undefined,
        maxVoltage: h.id === 'SWD_GND' ? undefined : 3.6,
      })),
    ),
  ),
  esp01s: spec(
    'esp01s',
    {
      name: 'ESP-01S Wi-Fi module (Ai-Thinker, ESP8266EX)',
      shortName: 'ESP-01S',
      category: 'Communication',
      description:
        'ESP8266 Wi-Fi on a 24.7 x 14.4 mm board with a 2 x 4 header: a Wi-Fi add-on driven with AT commands over serial, or a tiny ESP8266 of its own. 3.3 V only for the supply and the signals, and it draws up to about 300 mA when sending (more than an Uno\'s 3.3 V pin gives). EN and RST are pulled up on the S version; IO0 low at reset starts the flash loader. Blue LED on GPIO2. Pins drawn pointing up (they point down on the real module). Wiring only.',
      massGrams: 2,
      unitPriceUsd: 2,
      idleCurrentMa: 70,
      peakCurrentMa: 300,
      sizeCm: [ESP01S.wMm * MM, 1.3, ESP01S.dMm * MM],
      defaultColor: ESP01S.mask,
    },
    modulePins(ESP01S, {
      GND,
      IO2: P('passive', 3.6, 'IO2 / GPIO2 (strapping pin, high at boot; blue LED lights LOW)'),
      IO0: P('passive', 3.6, 'IO0 / GPIO0 (strapping pin: LOW at reset = flash mode)'),
      RX: P('passive', 3.6, 'RX / GPIO3 (UART0 in, 3.3 V)'),
      TX: P('passive', 3.6, 'TX / GPIO1 (UART0 out)'),
      EN: P('passive', 3.6, 'EN / CH_PD (high to run, pulled up)'),
      RST: P('passive', 3.6, 'RST (low resets, pulled up)'),
      '3V3': P('power_in', 3.6, '3V3 / VCC (3.0-3.6 V only)'),
    }),
  ),
  esp32_c6_devkit: spec(
    'esp32_c6_devkit',
    {
      name: 'ESP32-C6-DevKitC-1 v1.2 (ESP32-C6-WROOM-1)',
      shortName: 'ESP32-C6 DevKitC',
      category: 'Controllers',
      description:
        'Espressif board: RISC-V 160 MHz ESP32-C6 with Wi-Fi 6, Bluetooth LE and 802.15.4 (Zigbee, Thread), 3.3 V I/O (not 5 V tolerant). Power from either USB-C, 5 V on 5V, or 3.3 V on 3V3. Strapping pins GPIO4, 5, 8, 9 and 15; the RGB LED is on GPIO8; GPIO12 and 13 are the chip\'s own USB. The module\'s antenna end hangs past the board edge. Wiring only: sketches run on the ESP32 DevKit V1 for now.',
      massGrams: 9,
      unitPriceUsd: 9,
      idleCurrentMa: 40,
      peakCurrentMa: 350,
      sizeCm: [ESP32_C6_DEVKITC.wMm * MM, 1.3, (ESP32_C6_DEVKITC.dMm + C6_MODULE_OVERHANG_MM + 1.0) * MM],
      defaultColor: ESP32_C6_DEVKITC.mask,
    },
    modulePins(ESP32_C6_DEVKITC, {
      ...gpioDefs([...C6_J1, ...C6_J3], {
        4: 'strapping pin (MTMS), ADC1',
        5: 'strapping pin (MTDI), ADC1',
        8: 'strapping pin; RGB LED',
        9: 'strapping pin: BOOT button',
        15: 'strapping pin',
        16: 'TX, UART0',
        17: 'RX, UART0',
        0: 'ADC1',
        1: 'ADC1',
        2: 'ADC1',
        3: 'ADC1',
        6: 'ADC1, LP I2C SDA',
        7: 'LP I2C SCL',
        12: 'USB D-',
        13: 'USB D+',
      }),
      '3V3': P('power_out', 3.6, '3V3 (out, or 3.3 V in)', 3.3),
      RST: P('passive', 3.6, 'RST / EN (low resets)'),
      '5V': P('power_in', 5.5, '5V (in, or USB 5 V out)'),
      NC: P('passive', 3.6, 'NC (not connected)'),
      NC_2: P('passive', 3.6, 'NC (not connected)'),
      GND,
      GND_2: GND,
      GND_3: GND,
      GND_4: GND,
    }),
  ),
  ws2812_strip: spec(
    'ws2812_strip',
    {
      name: `WS2812B LED strip, ${WS2812_STRIP.leds} LEDs (60 per metre, 10 mm)`,
      shortName: `WS2812B strip x${WS2812_STRIP.leds}`,
      category: 'Displays',
      description: `A ${WS2812_STRIP.leds}-LED piece (${Math.round(ws2812StripLength())} mm) cut from a 5 V addressable RGB strip: one data line in at DIN, out at DOUT to the next piece. Up to about 60 mA per LED at full white (${WS2812_STRIP.leds * 60} mA for this piece): feed 5 V and GND at the input pads, from a supply, not from a board pin, with a common GND. Solder wires to the end pads. The LED count is fixed for now. Wiring only.`,
      massGrams: 4,
      unitPriceUsd: 1.5,
      idleCurrentMa: WS2812_STRIP.leds * 1,
      peakCurrentMa: WS2812_STRIP.leds * 60,
      sizeCm: [ws2812StripLength() * MM, 0.2, WS2812_STRIP.dMm * MM],
      defaultColor: WS2812_STRIP.mask,
    },
    ws2812StripPads().map((pad) => ({
      id: pad.id,
      label: {
        '5V': '+5V (input end)',
        DIN: 'DIN (data in)',
        GND: 'GND (input end)',
        '5V_OUT': '+5V (output end)',
        DOUT: 'DOUT (data out, to the next strip)',
        GND_OUT: 'GND (output end)',
      }[pad.id]!,
      role: pad.id.startsWith('GND') ? ('gnd' as const) : pad.id.startsWith('5V') ? ('power_in' as const) : ('passive' as const),
      localPos: ws2812StripPadTip(pad.x, pad.y),
      contact: 'lead' as const,
      nominalVoltage: pad.id.startsWith('GND') ? 0 : undefined,
      maxVoltage: pad.id.startsWith('GND') ? undefined : 5.5,
    })),
    [['5V', '5V_OUT']],
  ),
  pan_tilt_bracket: spec(
    'pan_tilt_bracket',
    {
      name: 'Pan-tilt bracket with two SG90 servos',
      shortName: 'Pan-tilt (2 x SG90)',
      category: 'Actuators',
      description:
        'Black nylon two-axis bracket with both SG90 micro servos fitted: about 180 degrees of pan and 150 of tilt, and a 38 x 36 mm top plate for a camera (an ESP32-CAM fits) or an ultrasonic sensor. Each servo keeps its own 3-pin plug (brown GND, red V+, orange signal): power both from 5 V, not from a board 3V3, with a common GND. Wiring only for now: the servos do not move in the simulator.',
      massGrams: 37,
      unitPriceUsd: 6,
      idleCurrentMa: 20,
      peakCurrentMa: 1300,
      sizeCm: [8.0, PAN_TILT.heightMm * MM, 3.8],
      defaultColor: '#1c1c1e',
    },
    panTiltPins(),
  ),
  arduino_uno_r4_wifi: spec(
    'arduino_uno_r4_wifi',
    {
      name: 'Arduino Uno R4 WiFi (Renesas RA4M1, ESP32-S3)',
      shortName: 'Uno R4 WiFi',
      category: 'Controllers',
      description:
        '48 MHz Arm Cortex-M4 (RA4M1) at 5 V, with an ESP32-S3 module for Wi-Fi and Bluetooth, a 12 x 8 red LED matrix, USB-C and a Qwiic socket (3.3 V I2C, drawn only). Uno R3 headers and size: a jumper plugs into each socket with a male pin. Each pin gives only 8 mA. Power from USB-C (5 V only), 6-24 V on VIN or the DC jack, or 5 V on the 5V pin. A0 is also a 12-bit DAC. The OFF and VRTC holes have no header. Wiring only: the simulator runs ESP32 sketches, not RA4M1 code.',
      massGrams: 26,
      unitPriceUsd: 27.5,
      idleCurrentMa: 60,
      peakCurrentMa: 300,
      sizeCm: [(ARDUINO_UNO_R4_WIFI.wMm + 12.6) * MM, 1.45, ARDUINO_UNO_R4_WIFI.dMm * MM],
      defaultColor: ARDUINO_UNO_R4_WIFI.mask,
    },
    modulePins(ARDUINO_UNO_R4_WIFI, {
      ...avrDefs(['D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D12', 'A1', 'A2', 'A3'], ['D3', 'D5', 'D6', 'D9']),
      D0: P('passive', 5.5, 'D0 / RX (Serial1)'),
      D1: P('passive', 5.5, 'D1 / TX (Serial1)'),
      D10: P('passive', 5.5, 'D10 (PWM) / CS'),
      D11: P('passive', 5.5, 'D11 (PWM) / COPI'),
      D12: P('passive', 5.5, 'D12 / CIPO'),
      D13: P('passive', 5.5, 'D13 / SCK (LED L)'),
      A0: P('passive', 5.5, 'A0 (analog in, or the 12-bit DAC out)'),
      A4: P('passive', 5.5, 'A4 / SDA'),
      A5: P('passive', 5.5, 'A5 / SCL'),
      SDA: P('passive', 5.5, 'SDA (same pin as A4)'),
      SCL: P('passive', 5.5, 'SCL (same pin as A5)'),
      AREF: P('passive', 5.5, 'AREF (analog reference in)'),
      BOOT: P('passive', 5.5, 'BOOT (mode select)'),
      IOREF: P('power_out', 5.5, 'IOREF (5 V I/O level)', 5.0),
      RESET: P('passive', 5.5, 'RESET (pull LOW to reset)'),
      '3V3': P('power_out', 3.6, '3.3V (out)', 3.3),
      '5V': P('power_out', 5.5, '5V', 5.0),
      GND: { ...GND, label: 'GND' },
      GND_2: { ...GND, label: 'GND' },
      GND_D: { ...GND, label: 'GND' },
      VIN: P('power_in', 24, 'VIN (6-24 V)'),
    }).concat(
      R4_OFF_HOLES.map((h) => ({
        id: h.id,
        label: { VRTC: 'VRTC (a coin cell here keeps the clock running)', OFF: 'OFF (to GND switches the board off)', OFF_GND: 'GND (OFF header)' }[h.id],
        role: h.id === 'OFF_GND' ? ('gnd' as const) : ('passive' as const),
        localPos: boardPadTip(ARDUINO_UNO_R4_WIFI, h.x, h.y),
        contact: 'lead' as const,
        nominalVoltage: h.id === 'OFF_GND' ? 0 : undefined,
        maxVoltage: h.id === 'VRTC' ? 3.6 : h.id === 'OFF' ? 5.5 : undefined,
      })),
    ),
    [
      ['SDA', 'A4'],
      ['SCL', 'A5'],
      ['5V', 'IOREF'],
    ],
  ),
  stm32_blue_pill: spec(
    'stm32_blue_pill',
    {
      name: 'STM32F103C8T6 "Blue Pill"',
      shortName: 'Blue Pill',
      category: 'Controllers',
      description:
        '72 MHz Arm Cortex-M3 at 3.3 V on a breadboard-friendly board, micro-USB, SWD header, BOOT0/BOOT1 jumpers (both on 0: run from flash). Many pins are 5 V tolerant as inputs (each label says): PA0-PA7, PB0, PB1, PB5 and PC13-PC15 are not. The 5V pins go straight to USB 5 V with no diode: do not feed both. The LED on PC13 lights LOW. Wiring only: the simulator runs ESP32 sketches, not STM32 code.',
      massGrams: 6,
      unitPriceUsd: 4,
      idleCurrentMa: 30,
      peakCurrentMa: 100,
      sizeCm: [BLUE_PILL.wMm * MM, 1.3, (BLUE_PILL.dMm + 1.0) * MM],
      defaultColor: BLUE_PILL.mask,
    },
    modulePins(BLUE_PILL, {
      ...stmDefs([...BLUE_PILL.rows.flatMap((r) => r.ids)], f103Ft, {
        ...Object.fromEntries(STM_ADC.map((id) => [id, 'ADC'])),
        PA2: 'USART2 TX, ADC',
        PA3: 'USART2 RX, ADC',
        PA5: 'SPI1 SCK, ADC',
        PA6: 'SPI1 MISO, ADC',
        PA7: 'SPI1 MOSI, ADC',
        PA9: 'USART1 TX',
        PA10: 'USART1 RX',
        PA11: 'USB D-',
        PA12: 'USB D+',
        PA15: 'JTAG at reset',
        PB3: 'JTAG at reset',
        PB4: 'JTAG at reset',
        PB6: 'I2C1 SCL',
        PB7: 'I2C1 SDA',
        PB10: 'I2C2 SCL',
        PB11: 'I2C2 SDA',
        PC13: 'LED, lights LOW; 3 mA at most',
        PC14: '32 kHz crystal',
        PC15: '32 kHz crystal',
      }),
      '5V': P('power_in', 5.5, '5V (USB 5 V, in or out; no diode)'),
      '3V3': P('power_out', 3.6, '3.3 (out, or 3.3 V in)', 3.3),
      '3V3_2': P('power_out', 3.6, '3.3 (out, or 3.3 V in)', 3.3),
      NRST: P('passive', 3.6, 'NRST (low resets)'),
      VBAT: P('passive', 3.6, 'VBAT (1.8-3.6 V backup for the clock)'),
      GND,
      GND_2: GND,
      GND_3: GND,
      SWD_3V3: P('power_out', 3.6, '3.3 (SWD header)', 3.3),
      SWDIO: P('passive', 5.5, 'SWDIO / PA13 (debug data, 5 V tolerant)'),
      SWCLK: P('passive', 5.5, 'SWCLK / PA14 (debug clock, 5 V tolerant)'),
      SWD_GND: { ...GND, label: 'GND (SWD header)' },
    }),
    [['3V3', '3V3_2', 'SWD_3V3']],
  ),
  stm32_black_pill: spec(
    'stm32_black_pill',
    {
      name: 'WeAct "Black Pill" STM32F411CEU6 v3.1',
      shortName: 'Black Pill F411',
      category: 'Controllers',
      description:
        '100 MHz Arm Cortex-M4 with floating point at 3.3 V, USB-C, buttons BOOT0, NRST and KEY (on PA0, no pull-up: use INPUT_PULLUP), SWD header. Every header GPIO is 5 V tolerant as an input except PA0 and PB5, and only while the board has 3.3 V and the pin is not an analog input. The LED on PC13 lights LOW. Hold BOOT0 and tap NRST for the USB bootloader. Wiring only: the simulator runs ESP32 sketches, not STM32 code.',
      massGrams: 5,
      unitPriceUsd: 6,
      idleCurrentMa: 30,
      peakCurrentMa: 120,
      sizeCm: [BLACK_PILL.wMm * MM, 1.3, (BLACK_PILL.dMm + 1.0) * MM],
      defaultColor: BLACK_PILL.mask,
    },
    modulePins(BLACK_PILL, {
      ...stmDefs([...BLACK_PILL.rows.flatMap((r) => r.ids)], (id) => id !== 'PA0' && id !== 'PB5', {
        ...Object.fromEntries(STM_ADC.map((id) => [id, 'ADC'])),
        PA0: 'KEY button, ADC',
        PA2: 'USART2 TX, ADC',
        PA3: 'USART2 RX, ADC',
        PA5: 'SPI1 SCK, ADC',
        PA6: 'SPI1 MISO, ADC',
        PA7: 'SPI1 MOSI, ADC',
        PA9: 'USART1 TX',
        PA10: 'USART1 RX',
        PA11: 'USB D-',
        PA12: 'USB D+',
        PB2: 'BOOT1',
        PB6: 'I2C1 SCL',
        PB7: 'I2C1 SDA',
        PC13: 'blue LED, lights LOW',
        PC14: '32 kHz crystal',
        PC15: '32 kHz crystal',
      }),
      '5V': P('power_in', 5.5, '5V (USB 5 V through a diode, or 5 V in)'),
      '5V_2': P('power_in', 5.5, '5V (USB 5 V through a diode, or 5 V in)'),
      '3V3': P('power_out', 3.6, '3V3 (out)', 3.3),
      '3V3_2': P('power_out', 3.6, '3V3 (out)', 3.3),
      NRST: P('passive', 3.6, 'NRST (low resets)'),
      VBAT: P('passive', 3.6, 'VBAT (1.65-3.6 V backup for the clock)'),
      GND,
      GND_2: GND,
      SWD_3V3: P('power_out', 3.6, '3V3 (SWD header)', 3.3),
      SWDIO: P('passive', 5.5, 'SWDIO / PA13 (debug data, 5 V tolerant)'),
      SWCLK: P('passive', 5.5, 'SWCLK / PA14 (debug clock, 5 V tolerant)'),
      SWD_GND: { ...GND, label: 'GND (SWD header)' },
    }),
    [
      ['5V', '5V_2'],
      ['3V3', '3V3_2', 'SWD_3V3'],
    ],
  ),
  attiny85_digispark: spec(
    'attiny85_digispark',
    {
      name: 'Digispark ATtiny85 USB board',
      shortName: 'Digispark',
      category: 'Controllers',
      description:
        'ATtiny85 (8 KB flash, about 6 KB free) on a board whose end is the USB-A plug itself. Six I/O holes P0-P5 at 5 V: P3 and P4 are the USB lines, P1 has the LED on most boards, P5 is a weak pin (and the reset pin on many copies). VIN 7-35 V (12 V or less is better) through a 78M05, or 5 V on 5V. The holes have no header: solder a wire or pins in. Wiring only: the simulator runs ESP32 sketches, not AVR code.',
      massGrams: 3,
      unitPriceUsd: 2,
      idleCurrentMa: 20,
      peakCurrentMa: 100,
      sizeCm: [DIGISPARK.wMm * MM, 0.5, DIGISPARK.dMm * MM],
      defaultColor: DIGISPARK.mask,
    },
    DIGISPARK_HOLES.map((h) => {
      const d: Record<string, PinDef> = {
        P0: P('passive', 5.5, 'P0 / PB0 (PWM, I2C SDA, MOSI)'),
        P1: P('passive', 5.5, 'P1 / PB1 (PWM, MISO; the LED on most boards)'),
        P2: P('passive', 5.5, 'P2 / PB2 (A1, I2C SCL, SCK)'),
        P3: P('passive', 5.5, 'P3 / PB3 (A3; USB D-, 1.5 k pull-up)'),
        P4: P('passive', 5.5, 'P4 / PB4 (A2, PWM; USB D+)'),
        P5: P('passive', 5.5, 'P5 / PB5 (A0; weak output, reset on many copies)'),
        '5V': P('power_out', 5.5, '5V (regulator out, or 5 V in)', 5.0),
        GND: { ...GND, label: 'GND' },
        VIN: P('power_in', 35, 'VIN (7-35 V, 12 V or less is better)'),
      };
      const def = d[h.id]!;
      return {
        id: h.id,
        label: def.label ?? h.id,
        role: def.role,
        localPos: boardPadTip(DIGISPARK, h.x, h.y),
        contact: 'lead' as const,
        nominalVoltage: def.vNom,
        maxVoltage: def.vMax,
      };
    }),
  ),
  teensy_40: spec(
    'teensy_40',
    {
      name: 'PJRC Teensy 4.0 (NXP i.MX RT1062)',
      shortName: 'Teensy 4.0',
      category: 'Controllers',
      description:
        '600 MHz Arm Cortex-M7 on a 35.6 x 17.8 mm board with micro-USB. 3.3 V I/O, not 5 V tolerant, about 4 mA per pin. VIN 3.6-5.5 V, joined to USB 5 V (do not feed both); 3.3V gives up to 250 mA. LED on pin 13. Only the 24 edge pins are wiring points: pins 24-33 and the rest are pads underneath. Wiring only: the simulator runs ESP32 sketches, not Teensy code.',
      massGrams: 3,
      unitPriceUsd: 23.8,
      idleCurrentMa: 100,
      peakCurrentMa: 150,
      sizeCm: [TEENSY_40.wMm * MM, 1.3, (TEENSY_40.dMm + 1.0) * MM],
      defaultColor: TEENSY_40.mask,
    },
    modulePins(TEENSY_40, {
      ...teensyDefs(),
      GND,
      GND_2: GND,
      VIN: P('power_in', 5.5, 'VIN (3.6-5.5 V, joined to USB 5 V)'),
      '3V3': P('power_out', 3.6, '3.3V (out, up to 250 mA)', 3.3),
    }),
  ),
  rpi_4_5: spec(
    'rpi_4_5',
    {
      name: 'Raspberry Pi 4 Model B (40-pin header)',
      shortName: 'Raspberry Pi 4',
      category: 'Controllers',
      description:
        'Linux single-board computer (BCM2711, four Cortex-A72 cores at 1.5 GHz) as a companion board: wire its 40-pin header to the robot. The GPIO is 3.3 V and not 5 V tolerant. Power it with 5 V, 3 A on USB-C or on the 5V header pins. Each label gives the header pin number and the BCM GPIO number. Wiring only: the simulator does not run Linux.',
      massGrams: 46,
      unitPriceUsd: 55,
      idleCurrentMa: 600,
      peakCurrentMa: 1300,
      sizeCm: [(RPI_4B.wMm + 2 * RPI_4B_LAYOUT.eastOverhangMm) * MM, 2.0, (RPI_4B.dMm + 3.0) * MM],
      defaultColor: RPI_4B.mask,
    },
    modulePins(RPI_4B, piDefs()),
    [
      ['5V', '5V_2'],
      ['3V3', '3V3_2'],
    ],
  ),
  mecanum_wheel_set: spec(
    'mecanum_wheel_set',
    {
      name: '60 mm mecanum wheels, one left-hand and one right-hand',
      shortName: 'Mecanum 60 mm (L+R)',
      category: 'Drone / Frame',
      description: `Two ${MECANUM_60.diameterMm} mm aluminium mecanum wheels, ${MECANUM_60.widthMm} mm wide, each with ${MECANUM_60.rollers} rubber rollers at 45 degrees: the left-hand wheel on the west, the right-hand wheel on the east. A four-wheel rover takes two sets, the left-hand wheels on diagonally opposite corners; with each wheel driven on its own it can drive sideways and turn on the spot. Fits a motor through a hub (not included). No wiring.`,
      massGrams: 172,
      unitPriceUsd: 20,
      idleCurrentMa: 0,
      peakCurrentMa: 0,
      sizeCm: [(2 * MECANUM_60.widthMm + MECANUM_60.gapMm) * MM, MECANUM_60.diameterMm * MM, MECANUM_60.diameterMm * MM],
      defaultColor: '#c9ced4',
    },
    [],
  ),
  rplidar_a1: spec(
    'rplidar_a1',
    {
      name: 'Slamtec RPLIDAR A1 (A1M8) 360-degree laser scanner',
      shortName: 'RPLIDAR A1',
      category: 'Sensors',
      description:
        "2D laser range scanner: 360 degrees at about 5.5 turns a second, 0.15-12 m, 8000 samples a second, sent over a 3.3 V UART at 115200 baud. The scan core takes 4.9-5.5 V (about 100 mA); the belt motor takes 5-9 V on 5V_MOTO and spins while CTRL_MOTO is high (or PWM sets its speed). Keep the head's window clear. The real unit has two small 1.25 mm connectors; here they end in one 7-pin header plug. Wiring only: it does not scan in the simulator.",
      massGrams: 170,
      unitPriceUsd: 99,
      idleCurrentMa: 100,
      peakCurrentMa: 350,
      sizeCm: [10.8, RPLIDAR_A1.heightMm * MM, RPLIDAR_A1.widthMm * MM],
      defaultColor: '#1b1c1f',
    },
    RPLIDAR_A1.pins.map((id, i) => {
      const d: Record<string, PinDef> = {
        TX: P('passive', 5.5, 'TX (scan data out, 3.3 V level)'),
        RX: P('passive', 5.5, 'RX (commands in)'),
        VCC_5V: P('power_in', 5.5, 'VCC 5V (scan core, 4.9-5.5 V)'),
        GND: { ...GND, label: 'GND (scan core)' },
        GND_MOTO: { ...GND, label: 'GND (motor)' },
        CTRL_MOTO: P('passive', 9, 'CTRL_MOTO (high or PWM spins the motor)'),
        '5V_MOTO': P('power_in', 9, '5V_MOTO (motor, 5-9 V)'),
      };
      const def = d[id]!;
      return { id, label: def.label ?? id, role: def.role, localPos: rplidarPinTip(i), dir: [1, 0, 0] as Vec3, nominalVoltage: def.vNom, maxVoltage: def.vMax };
    }),
  ),
};
