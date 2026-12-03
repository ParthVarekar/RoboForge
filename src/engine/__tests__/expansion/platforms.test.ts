import { describe, expect, it } from 'vitest';
import { PLATFORM_PARTS } from '../../../catalog/expansion/platforms';
import {
  BREADBOARD_400,
  BREADBOARD_830,
  breadboardColumnX,
  breadboardRailX,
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
