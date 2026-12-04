import { describe, expect, it } from 'vitest';
import { OUTPUT_PARTS } from '../../../catalog/expansion/outputs';
import { PARTS_CATALOG } from '../../../catalog/partsCatalog';
import { createPresetProject } from '../../../catalog/presets';
import { OUTPUT_KINDS } from '../../../schema/kinds/outputs';
import { PART_BUILDERS } from '../../../viewport/parts';
import type { ComponentKind, StudioProject } from '../../../schema/projectSchema';
import { analyzeCircuit } from '../../circuit';
import { pinCapacity } from '../../pinCapacity';

type End = readonly [componentId: string, pinId: string];

function wiredBench(parts: ReadonlyArray<readonly [string, ComponentKind]>, wires: ReadonlyArray<readonly [End, End]>): StudioProject {
  const project = createPresetProject('blank_bench');
  project.components = parts.map(([id, kind], i) => ({ id, kind, label: id, position: [i * 12, 0, 0], rotationY: 0 }));
  project.wires = wires.map(([from, to], i) => ({
    id: `w${i}`,
    from: { componentId: from[0], pinId: from[1] },
    to: { componentId: to[0], pinId: to[1] },
    color: '#3b82f6',
    style: 'routed',
  }));
  return project;
}

// Lane B of the parts expansion (outputs, motion and simulation); see docs/PARTS_BUILD_PLAN.md. Only lane B edits this file.
describe('parts expansion, lane B: outputs, motion and simulation', () => {
  it('registers every lane kind once, in the catalog and with a 3D builder', () => {
    expect(Object.keys(OUTPUT_PARTS).sort()).toEqual([...OUTPUT_KINDS].sort());
    for (const kind of OUTPUT_KINDS as readonly ComponentKind[]) {
      expect(PARTS_CATALOG[kind], kind).toBe((OUTPUT_PARTS as Record<string, unknown>)[kind]);
      expect(PARTS_CATALOG[kind].kind, kind).toBe(kind);
      expect(typeof PART_BUILDERS[kind], kind).toBe('function');
    }
  });

  it('places the ETT OLED pins in the drawing order and at 2.54 mm pitch', () => {
    const { pins } = OUTPUT_PARTS.oled_sh1106_13;
    expect(pins.map((pin) => pin.id)).toEqual(['VDD', 'GND', 'SCK', 'SDA']);
    expect(pins.map((pin) => pin.role)).toEqual(['power_in', 'gnd', 'i2c_scl', 'i2c_sda']);
    for (const [i, pin] of pins.entries()) {
      expect(pin.contact ?? 'header').toBe('header');
      expect(pinCapacity('oled_sh1106_13', pin.id)).toBe(1);
      expect(pin.localPos[0]).toBeCloseTo((13.94 + i * 2.54 - 35.5 / 2) / 10, 4);
      expect(pin.localPos[2]).toBeCloseTo((1.3 - 33.7 / 2) / 10, 4);
    }
  });

  it.each([
    ['battery_4aa', false],
    ['battery_2s', true],
  ] as const)('checks the OLED VDD limit against %s', (battery, overvoltage) => {
    const project = wiredBench([['supply', battery], ['screen', 'oled_sh1106_13']], [
      [['supply', 'BAT_POS'], ['screen', 'VDD']],
      [['supply', 'GND'], ['screen', 'GND']],
    ]);
    expect(analyzeCircuit(project).diagnostics.some((d) => d.id === 'overvolt-screen-VDD' && d.severity === 'critical')).toBe(overvoltage);
  });
});
