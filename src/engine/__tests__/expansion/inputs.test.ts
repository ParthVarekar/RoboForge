import { describe, expect, it } from 'vitest';
import { INPUT_PARTS } from '../../../catalog/expansion/inputs';
import { PARTS_CATALOG } from '../../../catalog/partsCatalog';
import { createPresetProject } from '../../../catalog/presets';
import { INPUT_KINDS } from '../../../schema/kinds/inputs';
import type { ComponentKind, StudioProject } from '../../../schema/projectSchema';
import { PART_BUILDERS } from '../../../viewport/parts';
import { analyzeCircuit } from '../../circuit';

type End = readonly [string, string];

function bench(parts: ReadonlyArray<readonly [string, ComponentKind]>, wires: ReadonlyArray<readonly [End, End]>): StudioProject {
  const project = createPresetProject('blank_bench');
  project.components = parts.map(([id, kind], i) => ({ id, kind, label: id, position: [i * 12, 0, 0], rotationY: 0 }));
  project.wires = wires.map(([a, b], i) => ({
    id: `w${i}`,
    from: { componentId: a[0], pinId: a[1] },
    to: { componentId: b[0], pinId: b[1] },
    color: '#3b82f6',
    style: 'routed',
  }));
  return project;
}

function distMm(a: readonly [number, number, number], b: readonly [number, number, number]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 10;
}

// Lane D of the parts expansion (inputs, communication, logic and small drivers); see docs/PARTS_BUILD_PLAN.md. Only lane D edits this file.
describe('parts expansion, lane D: inputs, communication, logic and small drivers', () => {
  it('registers every lane kind once, in the catalog and with a 3D builder', () => {
    expect(Object.keys(INPUT_PARTS).sort()).toEqual([...INPUT_KINDS].sort());
    for (const kind of INPUT_KINDS as readonly ComponentKind[]) {
      expect(PARTS_CATALOG[kind], kind).toBe((INPUT_PARTS as Record<string, unknown>)[kind]);
      expect(PARTS_CATALOG[kind].kind, kind).toBe(kind);
      expect(typeof PART_BUILDERS[kind], kind).toBe('function');
    }
  });

  describe('Batch 1: resistor_220_330, diode_1n5819, level_shifter_4ch, shift_reg_74hc595, adc_ads1115', () => {
    it('defines pin counts, physical order, contacts and key pitches', () => {
      const r220 = INPUT_PARTS.resistor_220_330;
      expect(r220.pins.map((p) => p.id)).toEqual(['A', 'B']);
      expect(r220.pins.every((p) => p.contact === 'lead')).toBe(true);
      expect(distMm(r220.pins[0]!.localPos, r220.pins[1]!.localPos)).toBeCloseTo(21.0, 2);

      const d5819 = INPUT_PARTS.diode_1n5819;
      expect(d5819.pins.map((p) => p.id)).toEqual(['A', 'K']);
      expect(d5819.pins.every((p) => p.contact === 'lead')).toBe(true);
      expect(distMm(d5819.pins[0]!.localPos, d5819.pins[1]!.localPos)).toBeCloseTo(21.0, 2);

      const ls = INPUT_PARTS.level_shifter_4ch;
      expect(ls.pins.map((p) => p.id)).toEqual([
        'HV1', 'HV2', 'HV', 'GND_HV', 'HV3', 'HV4',
        'LV1', 'LV2', 'LV', 'GND_LV', 'LV3', 'LV4',
      ]);
      expect(ls.pins.every((p) => p.contact === undefined)).toBe(true);
      expect(distMm(ls.pins[0]!.localPos, ls.pins[1]!.localPos)).toBeCloseTo(2.54, 2);
      expect(distMm(ls.pins[0]!.localPos, ls.pins[6]!.localPos)).toBeCloseTo(10.16, 2);

      const sr = INPUT_PARTS.shift_reg_74hc595;
      expect(sr.pins.map((p) => p.id)).toEqual([
        'QB', 'QC', 'QD', 'QE', 'QF', 'QG', 'QH', 'GND',
        'VCC', 'QA', 'SER', 'OE', 'RCLK', 'SRCLK', 'SRCLR', 'QH_PRIME',
      ]);
      expect(sr.pins.every((p) => p.contact === 'lead')).toBe(true);
      expect(distMm(sr.pins[0]!.localPos, sr.pins[1]!.localPos)).toBeCloseTo(2.54, 2);
      expect(distMm(sr.pins[0]!.localPos, sr.pins[8]!.localPos)).toBeCloseTo(10.0, 2);

      const adc = INPUT_PARTS.adc_ads1115;
      expect(adc.pins.map((p) => p.id)).toEqual(['VDD', 'GND', 'SCL', 'SDA', 'ADDR', 'ALRT', 'A0', 'A1', 'A2', 'A3']);
      expect(adc.pins.every((p) => p.contact === undefined)).toBe(true);
      expect(distMm(adc.pins[0]!.localPos, adc.pins[1]!.localPos)).toBeCloseTo(2.54, 2);
      expect(distMm(adc.pins[0]!.localPos, adc.pins[9]!.localPos)).toBeCloseTo(22.86, 2);
    });

    it('flags overvoltage and accepts rated supply on level_shifter_4ch (LV and HV), shift_reg_74hc595, and adc_ads1115', () => {
      // level_shifter_4ch LV: 4.8 V flagged, 3.3 V accepted
      const lsLvOver = bench(
        [['bat', 'battery_4aa'], ['ls', 'level_shifter_4ch']],
        [[['bat', 'BAT_POS'], ['ls', 'LV']], [['bat', 'GND'], ['ls', 'GND_LV']]],
      );
      expect(analyzeCircuit(lsLvOver).diagnostics.some((d) => d.id === 'overvolt-ls-LV' && d.severity === 'critical')).toBe(true);

      const lsLvOk = bench(
        [['bat', 'battery_4aa'], ['reg', 'ams1117_3v3'], ['ls', 'level_shifter_4ch']],
        [
          [['bat', 'BAT_POS'], ['reg', 'VIN']],
          [['bat', 'GND'], ['reg', 'GND']],
          [['reg', 'VOUT'], ['ls', 'LV']],
          [['reg', 'GND'], ['ls', 'GND_LV']],
        ],
      );
      expect(analyzeCircuit(lsLvOk).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);

      // level_shifter_4ch HV: 7.4 V flagged, 4.8 V accepted
      const lsHvOver = bench(
        [['bat', 'battery_2s'], ['ls', 'level_shifter_4ch']],
        [[['bat', 'BAT_POS'], ['ls', 'HV']], [['bat', 'BAT_NEG'], ['ls', 'GND_HV']]],
      );
      expect(analyzeCircuit(lsHvOver).diagnostics.some((d) => d.id === 'overvolt-ls-HV' && d.severity === 'critical')).toBe(true);

      const lsHvOk = bench(
        [['bat', 'battery_4aa'], ['ls', 'level_shifter_4ch']],
        [[['bat', 'BAT_POS'], ['ls', 'HV']], [['bat', 'GND'], ['ls', 'GND_HV']]],
      );
      expect(analyzeCircuit(lsHvOk).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);

      // shift_reg_74hc595 VCC: 7.4 V flagged, 4.8 V accepted
      const srOver = bench(
        [['bat', 'battery_2s'], ['sr', 'shift_reg_74hc595']],
        [[['bat', 'BAT_POS'], ['sr', 'VCC']], [['bat', 'BAT_NEG'], ['sr', 'GND']]],
      );
      expect(analyzeCircuit(srOver).diagnostics.some((d) => d.id === 'overvolt-sr-VCC' && d.severity === 'critical')).toBe(true);

      const srOk = bench(
        [['bat', 'battery_4aa'], ['sr', 'shift_reg_74hc595']],
        [[['bat', 'BAT_POS'], ['sr', 'VCC']], [['bat', 'GND'], ['sr', 'GND']]],
      );
      expect(analyzeCircuit(srOk).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);

      // adc_ads1115 VDD: 7.4 V flagged, 4.8 V accepted
      const adcOver = bench(
        [['bat', 'battery_2s'], ['adc', 'adc_ads1115']],
        [[['bat', 'BAT_POS'], ['adc', 'VDD']], [['bat', 'BAT_NEG'], ['adc', 'GND']]],
      );
      expect(analyzeCircuit(adcOver).diagnostics.some((d) => d.id === 'overvolt-adc-VDD' && d.severity === 'critical')).toBe(true);

      const adcOk = bench(
        [['bat', 'battery_4aa'], ['adc', 'adc_ads1115']],
        [[['bat', 'BAT_POS'], ['adc', 'VDD']], [['bat', 'GND'], ['adc', 'GND']]],
      );
      expect(analyzeCircuit(adcOk).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);
    });
  });
});
