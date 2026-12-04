import { describe, expect, it } from 'vitest';
import { PLATFORM_PARTS } from '../../../catalog/expansion/platforms';
import {
  BREADBOARD_400,
  BREADBOARD_830,
  MECANUM_60,
  breadboardColumnX,
  breadboardRailX,
  mecanumRollerProfile,
} from '../../../catalog/expansion/platformsGeometry';
import { PARTS_CATALOG, getPinSpec } from '../../../catalog/partsCatalog';
import { createPresetProject } from '../../../catalog/presets';
import { PLATFORM_KINDS } from '../../../schema/kinds/platforms';
import type { ComponentKind, StudioProject } from '../../../schema/projectSchema';
import { PART_BUILDERS } from '../../../viewport/parts';
import { analyzeCircuit, pinKey } from '../../circuit';
import { pinCapacity, pinRefusal } from '../../pinCapacity';

// Lane A of the parts expansion (platforms and new infrastructure); see docs/PARTS_BUILD_PLAN.md. Only lane A edits this file.

type End = readonly [string, string];

function bench(parts: ReadonlyArray<readonly [string, ComponentKind]>, wires: ReadonlyArray<readonly [End, End]> = []): StudioProject {
  const project = createPresetProject('blank_bench');
  project.components = parts.map(([id, kind], i) => ({ id, kind, label: id, position: [i * 20, 0, 0], rotationY: 0 }));
  project.wires = wires.map(([a, b], i) => ({
    id: `w${i}`,
    from: { componentId: a[0], pinId: a[1] },
    to: { componentId: b[0], pinId: b[1] },
    color: '#3b82f6',
    style: 'routed',
  }));
  return project;
}

/** Net id of a pin on a bench. */
const netOf = (a: ReturnType<typeof analyzeCircuit>, componentId: string, pinId: string) => a.pinToNet.get(pinKey({ componentId, pinId }))?.id;

describe('parts expansion, lane A: platforms and new infrastructure', () => {
  it('registers every lane kind once, in the catalog and with a 3D builder', () => {
    expect(Object.keys(PLATFORM_PARTS).sort()).toEqual([...PLATFORM_KINDS].sort());
    for (const kind of PLATFORM_KINDS as readonly ComponentKind[]) {
      expect(PARTS_CATALOG[kind], kind).toBe((PLATFORM_PARTS as Record<string, unknown>)[kind]);
      expect(PARTS_CATALOG[kind].kind, kind).toBe(kind);
      expect(typeof PART_BUILDERS[kind], kind).toBe('function');
    }
  });
});

describe('solderless breadboards (BB830 and BB400 layouts)', () => {
  it('has every hole as a socket that takes one jumper', () => {
    for (const [kind, holes, columns, rail] of [
      ['breadboard_830', 830, 63, 50],
      ['breadboard_400', 400, 30, 25],
    ] as const) {
      const pins = PARTS_CATALOG[kind].pins;
      expect(pins.length, kind).toBe(holes);
      expect(pins.filter((p) => /^[A-J]\d+$/.test(p.id)).length, kind).toBe(columns * 10);
      for (const r of ['TP', 'TN', 'BP', 'BN']) expect(pins.filter((p) => p.id.startsWith(r)).length, `${kind} ${r}`).toBe(rail);
      expect(pins.every((p) => p.contact === 'socket')).toBe(true);
      expect(pins.every((p) => p.localPos[1] === 0.85)).toBe(true);
      expect(pinCapacity(kind, 'A1')).toBe(1);
      expect(pinCapacity(kind, 'TP1')).toBe(1);
    }
  });

  it('joins each column\'s A-E and F-J strips and each rail along its whole length, and nothing else', () => {
    const a = analyzeCircuit(bench([['bb', 'breadboard_830']]));
    const n = (pin: string) => netOf(a, 'bb', pin);
    expect(n('A1')).toBe(n('E1'));
    expect(n('F1')).toBe(n('J1'));
    expect(n('A1')).not.toBe(n('F1'));
    expect(n('A1')).not.toBe(n('A2'));
    expect(n('E63')).toBe(n('B63'));
    expect(n('TP1')).toBe(n('TP50'));
    expect(n('BN1')).toBe(n('BN50'));
    expect(n('TP1')).not.toBe(n('TN1'));
    expect(n('TP1')).not.toBe(n('BP1'));
    expect(n('TN1')).not.toBe(n('A1'));
  });

  it('puts the holes on the 2.54 mm grid, the channel 7.62 mm wide for a DIP chip, and the rails in groups of five', () => {
    const z = (kind: ComponentKind, id: string) => getPinSpec(kind, id)!.localPos[2] * 10;
    const x = (kind: ComponentKind, id: string) => getPinSpec(kind, id)!.localPos[0] * 10;
    expect(z('breadboard_830', 'E1') - z('breadboard_830', 'F1')).toBeCloseTo(7.62, 3);
    expect(z('breadboard_830', 'A1') - z('breadboard_830', 'E1')).toBeCloseTo(10.16, 3);
    expect(x('breadboard_830', 'A2') - x('breadboard_830', 'A1')).toBeCloseTo(2.54, 3);
    expect(x('breadboard_830', 'A63') - x('breadboard_830', 'A1')).toBeCloseTo(62 * 2.54, 3);
    // columns centred along the board, rails lined up with columns 3-7, 9-13, ... 57-61 on the 830
    expect(breadboardColumnX(BREADBOARD_830, 1) + breadboardColumnX(BREADBOARD_830, 63)).toBeCloseTo(BREADBOARD_830.wMm, 3);
    expect(breadboardRailX(BREADBOARD_830, 1)).toBeCloseTo(breadboardColumnX(BREADBOARD_830, 3), 3);
    expect(breadboardRailX(BREADBOARD_830, 6)).toBeCloseTo(breadboardColumnX(BREADBOARD_830, 9), 3);
    expect(breadboardRailX(BREADBOARD_830, 50)).toBeCloseTo(breadboardColumnX(BREADBOARD_830, 61), 3);
    // the 400's 25-hole rails are centred along its 30 columns
    const first = breadboardRailX(BREADBOARD_400, 1) - breadboardColumnX(BREADBOARD_400, 1);
    const last = breadboardColumnX(BREADBOARD_400, 30) - breadboardRailX(BREADBOARD_400, 25);
    expect(first).toBeCloseTo(last, 3);
    // rail rows 6.35 mm out from the nearest terminal row
    expect(z('breadboard_400', 'J1') - z('breadboard_400', 'TN1')).toBeCloseTo(6.35, 3);
    expect(z('breadboard_400', 'BP1') - z('breadboard_400', 'A1')).toBeCloseTo(6.35, 3);
  });

  it('says a socket takes one jumper pin when a second wire is refused', () => {
    const project = bench(
      [
        ['bb', 'breadboard_400'],
        ['led', 'led_5mm'],
      ],
      [[['bb', 'C10'], ['led', 'ANODE']]],
    );
    expect(pinRefusal(project, { componentId: 'bb', pinId: 'C10' })).toMatch(/header socket takes one jumper pin/);
  });

  it('carries a signal from one hole of a strip to another', () => {
    const project = bench(
      [
        ['bat', 'battery_2s'],
        ['bb', 'breadboard_830'],
        ['led', 'led_5mm'],
      ],
      [
        [['bat', 'BAT_POS'], ['bb', 'TP1']],
        [['bb', 'TP50'], ['bb', 'A20']],
        [['bb', 'E20'], ['led', 'ANODE']],
      ],
    );
    const a = analyzeCircuit(project);
    expect(netOf(a, 'led', 'ANODE')).toBe(netOf(a, 'bat', 'BAT_POS'));
    expect(a.pinToNet.get(pinKey({ componentId: 'led', pinId: 'ANODE' }))?.voltage).toBeCloseTo(7.4, 3);
  });
});

describe('MB102 breadboard power supply', () => {
  it('has the 2 x 4 output header and the DC jack input', () => {
    const pins = PARTS_CATALOG.mb102_breadboard_psu.pins;
    expect(pins.map((p) => p.id)).toEqual(['GND', 'GND_2', 'GND_3', 'GND_4', '3V3', '3V3_2', '5V', '5V_2', 'VIN', 'GND_IN']);
    expect(pins.filter((p) => (p.contact ?? 'header') === 'header').length).toBe(8);
    expect(getPinSpec('mb102_breadboard_psu', '5V')?.nominalVoltage).toBe(5.0);
    expect(getPinSpec('mb102_breadboard_psu', '3V3')?.nominalVoltage).toBe(3.3);
    // the output header rows are 2.54 mm apart
    const z = (id: string) => getPinSpec('mb102_breadboard_psu', id)!.localPos[2] * 10;
    expect(z('3V3') - z('GND')).toBeCloseTo(2.54, 3);
  });

  it('accepts a 2S pack on VIN, flags a 6S pack there, and flags the pack on the 5V output', () => {
    const run = (battery: ComponentKind, pin: string) =>
      analyzeCircuit(
        bench(
          [
            ['bat', battery],
            ['psu', 'mb102_breadboard_psu'],
          ],
          [
            [['bat', 'BAT_POS'], ['psu', pin]],
            [['bat', 'GND'], ['psu', 'GND_IN']],
          ],
        ),
      ).diagnostics.filter((d) => d.id.startsWith('overvolt-psu'));
    expect(run('battery_2s', 'VIN')).toEqual([]);
    expect(run('battery_6s_lipo', 'VIN').some((d) => d.id === 'overvolt-psu-VIN')).toBe(true);
    expect(run('battery_2s', '5V').some((d) => d.id === 'overvolt-psu-5V')).toBe(true);
  });
});

describe('controller boards (batch 2)', () => {
  const boards = [
    ['esp32_s3_devkit', 44, 22.86],
    ['esp32_c3_supermini', 16, 15.24],
    ['esp8266_nodemcu', 30, 22.86],
    ['wemos_d1_mini', 16, 22.86],
    ['arduino_pro_mini', 34, 15.24],
    ['arduino_pro_micro', 24, 15.24],
  ] as const;

  it('has the right pin count, two rows the right distance apart, and no simulated GPIO numbers', () => {
    for (const [kind, count, rowsMm] of boards) {
      const pins = PARTS_CATALOG[kind].pins;
      expect(pins.length, kind).toBe(count);
      const xs = [...new Set(pins.filter((p) => (p.contact ?? 'header') === 'header').map((p) => p.localPos[0]))].sort((a, b) => a - b);
      expect((xs[xs.length - 1]! - xs[0]!) * 10, kind).toBeCloseTo(rowsMm, 2);
      // wiring only: a gpioNumber would make the circuit check treat the pin as driven by the simulated ESP32 sketch
      expect(pins.some((p) => p.gpioNumber !== undefined || p.bootStrapping), kind).toBe(false);
    }
  });

  it('keeps the pin order of the real headers', () => {
    const ids = (kind: ComponentKind) => PARTS_CATALOG[kind].pins.map((p) => p.id);
    expect(ids('esp32_s3_devkit').slice(0, 4)).toEqual(['3V3', '3V3_2', 'RST', 'GPIO4']);
    expect(ids('esp32_s3_devkit').slice(22, 26)).toEqual(['GND_2', 'GPIO43', 'GPIO44', 'GPIO1']);
    expect(ids('esp32_c3_supermini').slice(8, 11)).toEqual(['5V', 'GND', '3V3']);
    expect(ids('esp8266_nodemcu').slice(15, 20)).toEqual(['D0', 'D1', 'D2', 'D3', 'D4']);
    expect(ids('wemos_d1_mini').slice(0, 3)).toEqual(['RST', 'A0', 'D0']);
    expect(ids('arduino_pro_micro').slice(12, 16)).toEqual(['RAW', 'GND_3', 'RST', 'VCC']);
    expect(getPinSpec('esp32_s3_devkit', 'GPIO0')?.label).toMatch(/strapping/);
    expect(getPinSpec('wemos_d1_mini', 'D1')?.label).toBe('D1 / GPIO5 (SCL)');
  });

  it('joins the Pro Mini FTDI header to its side pins', () => {
    const a = analyzeCircuit(bench([['pm', 'arduino_pro_mini']]));
    expect(netOf(a, 'pm', 'FTDI_TXO')).toBe(netOf(a, 'pm', 'TXO'));
    expect(netOf(a, 'pm', 'FTDI_VCC')).toBe(netOf(a, 'pm', 'VCC'));
    expect(netOf(a, 'pm', 'FTDI_BLK')).toBe(netOf(a, 'pm', 'GND'));
    expect(getPinSpec('arduino_pro_mini', 'A4')?.contact).toBe('lead');
  });

  it('rates each power input: a 2S pack is fine on the regulator inputs and flagged on the 5 V pins', () => {
    const over = (kind: ComponentKind, battery: ComponentKind, pin: string) =>
      analyzeCircuit(
        bench(
          [
            ['bat', battery],
            ['mcu', kind],
          ],
          [
            [['bat', 'BAT_POS'], ['mcu', pin]],
            [['bat', 'GND'], ['mcu', 'GND']],
          ],
        ),
      ).diagnostics.some((d) => d.id === `overvolt-mcu-${pin}`);
    expect(over('esp8266_nodemcu', 'battery_2s', 'VIN')).toBe(false);
    expect(over('esp8266_nodemcu', 'battery_6s_lipo', 'VIN')).toBe(true);
    expect(over('arduino_pro_mini', 'battery_2s', 'RAW')).toBe(false);
    expect(over('arduino_pro_mini', 'battery_2s', 'VCC')).toBe(true);
    expect(over('arduino_pro_micro', 'battery_2s', 'RAW')).toBe(false);
    for (const kind of ['esp32_s3_devkit', 'esp32_c3_supermini', 'wemos_d1_mini'] as const) expect(over(kind, 'battery_2s', '5V'), kind).toBe(true);
  });
});

/** Whether wiring a battery's + and GND to two pins of a part raises an over-voltage on the + pin. */
function overvolt(kind: ComponentKind, battery: ComponentKind, pin: string, gnd: string): boolean {
  return analyzeCircuit(
    bench(
      [
        ['bat', battery],
        ['part', kind],
      ],
      [
        [['bat', 'BAT_POS'], ['part', pin]],
        [['bat', 'GND'], ['part', gnd]],
      ],
    ),
  ).diagnostics.some((d) => d.id === `overvolt-part-${pin}`);
}

describe('batch 3: Pico W, ESP-01S, ESP32-C6, LED strip, pan-tilt bracket', () => {
  it('gives the Pico W the Pico\'s 40 header pins in the same places, plus three SWD holes', () => {
    const pico = PARTS_CATALOG.rpi_pico.pins;
    const picoW = PARTS_CATALOG.rpi_pico_w.pins;
    expect(picoW.length).toBe(43);
    expect(picoW.slice(0, 40).map((p) => [p.id, p.localPos])).toEqual(pico.map((p) => [p.id, p.localPos]));
    expect(picoW.slice(40).map((p) => [p.id, p.contact])).toEqual([
      ['SWCLK', 'lead'],
      ['SWD_GND', 'lead'],
      ['SWDIO', 'lead'],
    ]);
    const a = analyzeCircuit(bench([['pw', 'rpi_pico_w']]));
    expect(netOf(a, 'pw', 'SWD_GND')).toBe(netOf(a, 'pw', 'GND_3'));
    expect(PARTS_CATALOG.rpi_pico_w.pins.some((p) => p.gpioNumber !== undefined)).toBe(false);
  });

  it('lays out the ESP-01S and ESP32-C6 headers as on the real boards', () => {
    const ids = (kind: ComponentKind) => PARTS_CATALOG[kind].pins.map((p) => p.id);
    expect(ids('esp01s')).toEqual(['GND', 'IO2', 'IO0', 'RX', 'TX', 'EN', 'RST', '3V3']);
    const mm = (kind: ComponentKind, id: string) => {
      const [x, y, z] = getPinSpec(kind, id)!.localPos;
      return [x * 10, y * 10, z * 10] as const;
    };
    // 2 x 4 at 2.54 mm: the rows 2.54 mm apart, the four columns 7.62 mm end to end
    expect(mm('esp01s', 'TX')[2] - mm('esp01s', 'GND')[2]).toBeCloseTo(2.54, 3);
    expect(mm('esp01s', 'RX')[0] - mm('esp01s', 'GND')[0]).toBeCloseTo(7.62, 3);
    const c6 = PARTS_CATALOG.esp32_c6_devkit.pins;
    expect(c6.length).toBe(32);
    expect(ids('esp32_c6_devkit').slice(0, 3)).toEqual(['3V3', 'RST', 'GPIO4']);
    expect(ids('esp32_c6_devkit').slice(16, 19)).toEqual(['GND_2', 'GPIO16', 'GPIO17']);
    expect(mm('esp32_c6_devkit', 'GND_2')[0] - mm('esp32_c6_devkit', '3V3')[0]).toBeCloseTo(22.86, 3);
    expect(getPinSpec('esp32_c6_devkit', 'GPIO16')?.label).toMatch(/TX/);
    expect(getPinSpec('esp32_c6_devkit', 'GPIO9')?.label).toMatch(/strapping/);
    expect(c6.some((p) => p.gpioNumber !== undefined || p.bootStrapping)).toBe(false);
  });

  it('flags 5 V and up on the 3.3 V-only ESP-01S and a 2S pack on the 5 V pins', () => {
    expect(overvolt('esp01s', 'battery_4aa', '3V3', 'GND')).toBe(true);
    expect(overvolt('esp32_c6_devkit', 'battery_2s', '5V', 'GND')).toBe(true);
    expect(overvolt('rpi_pico_w', 'battery_4aa', 'VSYS', 'GND_38')).toBe(false);
    expect(overvolt('rpi_pico_w', 'battery_2s', 'VSYS', 'GND_38')).toBe(true);
  });

  it('joins the LED strip\'s 5 V ends, keeps data in and out apart, and puts the pads at the two cut ends', () => {
    const pins = PARTS_CATALOG.ws2812_strip.pins;
    expect(pins.map((p) => p.id)).toEqual(['5V', 'DIN', 'GND', '5V_OUT', 'DOUT', 'GND_OUT']);
    expect(pins.every((p) => p.contact === 'lead')).toBe(true);
    const a = analyzeCircuit(bench([['strip', 'ws2812_strip']]));
    expect(netOf(a, 'strip', '5V')).toBe(netOf(a, 'strip', '5V_OUT'));
    expect(netOf(a, 'strip', 'GND')).toBe(netOf(a, 'strip', 'GND_OUT'));
    expect(netOf(a, 'strip', 'DIN')).not.toBe(netOf(a, 'strip', 'DOUT'));
    // the pads sit just inside the two ends of the 10-LED piece (60 LEDs per metre)
    const x = (id: string) => getPinSpec('ws2812_strip', id)!.localPos[0] * 10;
    expect(x('DOUT') - x('DIN')).toBeCloseTo((10 * 1000) / 60 - 2 * 1.3, 2);
    expect(overvolt('ws2812_strip', 'battery_4aa', '5V', 'GND')).toBe(false);
    expect(overvolt('ws2812_strip', 'battery_2s', '5V', 'GND')).toBe(true);
  });

  it('gives the pan-tilt bracket two servo plugs, 2.54 mm pitch, rated like the SG90', () => {
    const pins = PARTS_CATALOG.pan_tilt_bracket.pins;
    expect(pins.map((p) => p.id)).toEqual(['PAN_GND', 'PAN_VCC', 'PAN_SIG', 'TILT_GND', 'TILT_VCC', 'TILT_SIG']);
    const z = (id: string) => getPinSpec('pan_tilt_bracket', id)!.localPos[2] * 10;
    expect(z('PAN_SIG') - z('PAN_GND')).toBeCloseTo(5.08, 3);
    expect(z('TILT_GND') - z('PAN_SIG')).toBeGreaterThan(2.54);
    expect(pinCapacity('pan_tilt_bracket', 'TILT_SIG')).toBe(1);
    expect(overvolt('pan_tilt_bracket', 'battery_4aa', 'PAN_VCC', 'PAN_GND')).toBe(false);
    expect(overvolt('pan_tilt_bracket', 'battery_2s', 'TILT_VCC', 'TILT_GND')).toBe(true);
  });
});

describe('batch 4: Uno R4 WiFi, Blue Pill, Black Pill, Digispark', () => {
  it('gives the Uno R4 WiFi the Uno R3 headers in the same places (BOOT for NC) plus the OFF holes, and VIN up to 24 V', () => {
    const r3 = PARTS_CATALOG.arduino_uno.pins;
    const r4 = PARTS_CATALOG.arduino_uno_r4_wifi.pins;
    expect(r4.length).toBe(r3.length + 3);
    expect(r4.slice(0, r3.length).map((p) => [p.id === 'BOOT' ? 'NC' : p.id, p.localPos, p.contact])).toEqual(r3.map((p) => [p.id, p.localPos, p.contact]));
    expect(r4.slice(r3.length).map((p) => p.id)).toEqual(['VRTC', 'OFF', 'OFF_GND']);
    expect(overvolt('arduino_uno_r4_wifi', 'battery_6s_lipo', 'VIN', 'GND')).toBe(false);
    expect(overvolt('arduino_uno_r4_wifi', 'battery_2s', '5V', 'GND')).toBe(true);
    const a = analyzeCircuit(bench([['r4', 'arduino_uno_r4_wifi']]));
    expect(netOf(a, 'r4', 'SDA')).toBe(netOf(a, 'r4', 'A4'));
  });

  it('lays out both STM32 pills: 2 x 20 pins 15.24 mm apart and the SWD header, in the boards\' order', () => {
    for (const kind of ['stm32_blue_pill', 'stm32_black_pill'] as const) {
      const pins = PARTS_CATALOG[kind].pins;
      expect(pins.length, kind).toBe(44);
      expect(pins.slice(0, 4).map((p) => p.id), kind).toEqual(['PB12', 'PB13', 'PB14', 'PB15']);
      expect(pins.slice(40).map((p) => p.id), kind).toEqual(['SWD_3V3', 'SWDIO', 'SWCLK', 'SWD_GND']);
      const x = (id: string) => getPinSpec(kind, id)!.localPos[0] * 10;
      expect(x('PA0') - x('PB12'), kind).toBeCloseTo(15.24, 3);
      expect(pins.some((p) => p.gpioNumber !== undefined), kind).toBe(false);
    }
    expect(PARTS_CATALOG.stm32_blue_pill.pins[20]!.id).toBe('GND_2');
    expect(PARTS_CATALOG.stm32_black_pill.pins[20]!.id).toBe('5V_2');
    expect(getPinSpec('stm32_blue_pill', 'PB6')?.label).toMatch(/5 V tolerant/);
    expect(getPinSpec('stm32_blue_pill', 'PA0')?.label).toMatch(/3\.3 V only/);
  });

  it('flags a 5 V signal only on the pills\' pins that are not 5 V tolerant', () => {
    expect(overvolt('stm32_blue_pill', 'battery_4aa', 'PA9', 'GND')).toBe(false);
    expect(overvolt('stm32_blue_pill', 'battery_4aa', 'PB6', 'GND')).toBe(false);
    expect(overvolt('stm32_blue_pill', 'battery_4aa', 'PA0', 'GND')).toBe(true);
    expect(overvolt('stm32_blue_pill', 'battery_4aa', 'PB5', 'GND')).toBe(true);
    expect(overvolt('stm32_black_pill', 'battery_4aa', 'PA1', 'GND')).toBe(false);
    expect(overvolt('stm32_black_pill', 'battery_4aa', 'PA0', 'GND')).toBe(true);
    expect(overvolt('stm32_black_pill', 'battery_4aa', 'PB5', 'GND')).toBe(true);
  });

  it('gives the Digispark nine soldered holes, VIN through the 78M05 and 5V for 5 V only', () => {
    const pins = PARTS_CATALOG.attiny85_digispark.pins;
    expect(pins.map((p) => p.id)).toEqual(['P5', 'P4', 'P3', 'P2', 'P1', 'P0', '5V', 'GND', 'VIN']);
    expect(pins.every((p) => p.contact === 'lead')).toBe(true);
    expect(overvolt('attiny85_digispark', 'battery_2s', 'VIN', 'GND')).toBe(false);
    expect(overvolt('attiny85_digispark', 'battery_2s', '5V', 'GND')).toBe(true);
  });
});

describe('batch 5: Teensy 4.0, Raspberry Pi 4, mecanum wheels, RPLIDAR A1', () => {
  it('gives the Teensy 4.0 its 28 edge pins in order, 3.3 V only, VIN up to 5.5 V', () => {
    const ids = PARTS_CATALOG.teensy_40.pins.map((p) => p.id);
    expect(ids.length).toBe(28);
    expect(ids.slice(0, 3)).toEqual(['GND', 'D0', 'D1']);
    expect(ids.slice(14, 18)).toEqual(['VIN', 'GND_2', '3V3', 'D23']);
    const x = (id: string) => getPinSpec('teensy_40', id)!.localPos[0] * 10;
    expect(x('VIN') - x('GND')).toBeCloseTo(15.24, 3);
    expect(overvolt('teensy_40', 'battery_4aa', 'VIN', 'GND')).toBe(false);
    expect(overvolt('teensy_40', 'battery_2s', 'VIN', 'GND')).toBe(true);
    expect(overvolt('teensy_40', 'battery_4aa', 'D0', 'GND')).toBe(true);
  });

  it('numbers the Raspberry Pi header as the board does: odd pins inner, pin 1 at the west end, 2.54 mm grid', () => {
    const pins = PARTS_CATALOG.rpi_4_5.pins;
    expect(pins.length).toBe(40);
    const mm = (id: string) => {
      const [x, , z] = getPinSpec('rpi_4_5', id)!.localPos;
      return [x * 10, z * 10] as const;
    };
    // pin 1 (3V3) inner row, pin 2 (5V) beside it on the edge row (further north), pin 3 one step east of pin 1
    expect(mm('5V')[0]).toBeCloseTo(mm('3V3')[0], 3);
    expect(mm('3V3')[1] - mm('5V')[1]).toBeCloseTo(2.54, 3);
    expect(mm('GPIO2')[0] - mm('3V3')[0]).toBeCloseTo(2.54, 3);
    expect(mm('GPIO21')[0] - mm('3V3')[0]).toBeCloseTo(19 * 2.54, 3);
    // the header is centred 32.5 mm from the west edge of the 85 mm board
    expect((mm('3V3')[0] + mm('GPIO21')[0]) / 2 + 42.5).toBeCloseTo(32.5, 3);
    expect(getPinSpec('rpi_4_5', 'GPIO2')?.label).toBe('Pin 3: GPIO2 (SDA1)');
    expect(getPinSpec('rpi_4_5', 'GND_8')?.label).toBe('Pin 39: GND');
    expect(overvolt('rpi_4_5', 'battery_4aa', '5V', 'GND')).toBe(false);
    expect(overvolt('rpi_4_5', 'battery_4aa', 'GPIO17', 'GND')).toBe(true);
    const a = analyzeCircuit(bench([['pi', 'rpi_4_5']]));
    expect(netOf(a, 'pi', '5V')).toBe(netOf(a, 'pi', '5V_2'));
  });

  it('builds the mecanum pair with no wiring and rollers that keep the 60 mm outline', () => {
    expect(PARTS_CATALOG.mecanum_wheel_set.pins).toEqual([]);
    const prof = mecanumRollerProfile();
    const mid = prof[(prof.length - 1) / 2]!;
    expect(mid[1]).toBe(0);
    expect(mid[0]).toBeCloseTo(MECANUM_60.rollerMaxRMm, 6);
    expect(prof[0]![0]).toBeLessThan(mid[0]);
    expect(prof[0]![1]).toBeCloseTo(-MECANUM_60.rollerLenMm / 2, 6);
    // a roller at the bottom of the wheel touches the bench
    expect(MECANUM_60.diameterMm / 2 - (MECANUM_60.diameterMm / 2 - MECANUM_60.rollerMaxRMm) - mid[0]).toBeCloseTo(0, 6);
  });

  it('gives the RPLIDAR A1 its seven plug pins, the core at 5 V and the motor up to 9 V', () => {
    expect(PARTS_CATALOG.rplidar_a1.pins.map((p) => p.id)).toEqual(['TX', 'RX', 'VCC_5V', 'GND', 'GND_MOTO', 'CTRL_MOTO', '5V_MOTO']);
    expect(overvolt('rplidar_a1', 'battery_2s', 'VCC_5V', 'GND')).toBe(true);
    expect(overvolt('rplidar_a1', 'battery_2s', '5V_MOTO', 'GND_MOTO')).toBe(false);
    expect(overvolt('rplidar_a1', 'battery_6s_lipo', '5V_MOTO', 'GND_MOTO')).toBe(true);
    expect(pinCapacity('rplidar_a1', 'TX')).toBe(1);
  });
});
