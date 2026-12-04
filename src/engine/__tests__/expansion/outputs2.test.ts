import { describe, expect, it } from 'vitest';
import { OUTPUT2_PARTS } from '../../../catalog/expansion/outputs2';
import { PARTS_CATALOG, getPinSpec } from '../../../catalog/partsCatalog';
import { createPresetProject } from '../../../catalog/presets';
import { OUTPUT2_KINDS } from '../../../schema/kinds/outputs2';
import type { ComponentKind, StudioProject } from '../../../schema/projectSchema';
import { PART_BUILDERS } from '../../../viewport/parts';
import { analyzeCircuit } from '../../circuit';
import { pinCapacity } from '../../pinCapacity';

// Lane B, second half (built by lane A in its own files; see schema/kinds/outputs2.ts).

/** Whether wiring a battery's + and GND to two pins of a part raises an over-voltage on the + pin. */
function overvolt(kind: ComponentKind, battery: ComponentKind, pin: string, gnd: string): boolean {
  const project: StudioProject = createPresetProject('blank_bench');
  project.components = [
    { id: 'bat', kind: battery, label: 'bat', position: [0, 0, 0], rotationY: 0 },
    { id: 'part', kind, label: 'part', position: [20, 0, 0], rotationY: 0 },
  ];
  project.wires = [
    { id: 'w0', from: { componentId: 'bat', pinId: 'BAT_POS' }, to: { componentId: 'part', pinId: pin }, color: '#d00', style: 'routed' },
    { id: 'w1', from: { componentId: 'bat', pinId: 'GND' }, to: { componentId: 'part', pinId: gnd }, color: '#000', style: 'routed' },
  ];
  return analyzeCircuit(project).diagnostics.some((d) => d.id === `overvolt-part-${pin}`);
}

describe('parts expansion, lane B second half (built by lane A)', () => {
  it('registers every kind once, in the catalog and with a 3D builder, all wiring only', () => {
    expect(Object.keys(OUTPUT2_PARTS).sort()).toEqual([...OUTPUT2_KINDS].sort());
    for (const kind of OUTPUT2_KINDS as readonly ComponentKind[]) {
      expect(PARTS_CATALOG[kind], kind).toBeDefined();
      expect(typeof PART_BUILDERS[kind], kind).toBe('function');
      expect(PARTS_CATALOG[kind].simulated, kind).toBe(false);
    }
  });

  it('keeps the DFPlayer Mini pin order and its rows 18.03 mm apart', () => {
    const ids = PARTS_CATALOG.dfplayer_mini.pins.map((p) => p.id);
    expect(ids.slice(0, 8)).toEqual(['VCC', 'RX', 'TX', 'DAC_R', 'DAC_L', 'SPK2', 'GND', 'SPK1']);
    expect(ids.slice(8)).toEqual(['BUSY', 'USB_M', 'USB_P', 'ADKEY2', 'ADKEY1', 'IO2', 'GND_2', 'IO1']);
    const x = (id: string) => getPinSpec('dfplayer_mini', id)!.localPos[0] * 10;
    expect(x('BUSY') - x('VCC')).toBeCloseTo(18.03, 2);
    expect(overvolt('dfplayer_mini', 'battery_4aa', 'VCC', 'GND')).toBe(false);
    expect(overvolt('dfplayer_mini', 'battery_2s', 'VCC', 'GND')).toBe(true);
  });

  it('gives the SSR its input header and two soldered-in load terminals rated for mains', () => {
    const pins = PARTS_CATALOG.ssr_g3mb.pins;
    expect(pins.map((p) => p.id)).toEqual(['DC_P', 'DC_N', 'CH1', 'A1', 'B1']);
    expect(pinCapacity('ssr_g3mb', 'CH1')).toBe(1);
    expect(getPinSpec('ssr_g3mb', 'A1')?.contact).toBe('lead');
    expect(getPinSpec('ssr_g3mb', 'A1')?.maxVoltage).toBe(264);
    expect(getPinSpec('ssr_g3mb', 'CH1')?.label).toMatch(/LOW/);
  });

  it('rates the 3.3 V Nokia 5110 and the 3 V vibration motor so a 4 x AA pack is flagged, and the 5 V solenoid so it is not', () => {
    expect(PARTS_CATALOG.nokia_5110.pins.map((p) => p.id)).toEqual(['RST', 'CE', 'DC', 'DIN', 'CLK', 'VCC', 'BL', 'GND']);
    expect(overvolt('nokia_5110', 'battery_4aa', 'VCC', 'GND')).toBe(true);
    expect(overvolt('vibration_motor', 'battery_4aa', 'VM_P', 'VM_N')).toBe(true);
    expect(overvolt('solenoid_5v', 'battery_4aa', 'COIL_A', 'COIL_B')).toBe(false);
    expect(overvolt('solenoid_5v', 'battery_2s', 'COIL_A', 'COIL_B')).toBe(true);
  });
});
