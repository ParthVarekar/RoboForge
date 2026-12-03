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
};
