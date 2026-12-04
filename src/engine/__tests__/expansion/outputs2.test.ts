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

  it('gives the IBT-2 its 8-pin header and the four terminals B-, B+, M+, M- facing east', () => {
    const pins = PARTS_CATALOG.bts7960.pins;
    expect(pins.slice(0, 8).map((p) => p.id)).toEqual(['GND', 'VCC', 'L_IS', 'R_IS', 'L_EN', 'R_EN', 'LPWM', 'RPWM']);
    expect(pins.slice(8).map((p) => p.id)).toEqual(['B_N', 'B_P', 'M_P', 'M_N']);
    for (const id of ['B_N', 'B_P', 'M_P', 'M_N']) expect(getPinSpec('bts7960', id)?.contact, id).toBe('lead');
    // the terminal cells run north to south, 5.08 mm apart
    const z = (id: string) => getPinSpec('bts7960', id)!.localPos[2] * 10;
    expect(z('B_P') - z('B_N')).toBeCloseTo(5.08, 2);
    expect(z('M_N') - z('M_P')).toBeCloseTo(5.08, 2);
    expect(overvolt('bts7960', 'battery_2s', 'B_P', 'B_N')).toBe(false);
    expect(overvolt('bts7960', 'battery_2s', 'VCC', 'GND')).toBe(true);
  });

  it('keeps the MDD10A terminal and input header in the order of its manual', () => {
    const ids = PARTS_CATALOG.cytron_mdd10a.pins.map((p) => p.id);
    expect(ids.slice(0, 5)).toEqual(['GND', 'PWM2', 'DIR2', 'PWM1', 'DIR1']);
    expect(ids.slice(5)).toEqual(['M1B', 'M1A', 'POWER_P', 'POWER_N', 'M2A', 'M2B']);
    expect(getPinSpec('cytron_mdd10a', 'POWER_P')?.maxVoltage).toBe(30);
    expect(overvolt('cytron_mdd10a', 'battery_2s', 'POWER_P', 'POWER_N')).toBe(false);
  });

  it('gives the ESC battery and motor leads and a servo plug whose red wire is a 5 V output', () => {
    const esc = PARTS_CATALOG.esc_30a_single;
    expect(esc.pins.map((p) => p.id)).toEqual(['BAT_P', 'BAT_N', 'MOT_A', 'MOT_B', 'MOT_C', 'SIG', 'BEC_5V', 'BEC_GND']);
    expect(getPinSpec('esc_30a_single', 'BEC_5V')).toMatchObject({ role: 'power_out', nominalVoltage: 5, contact: 'socket' });
    expect(getPinSpec('esc_30a_single', 'SIG')?.contact).toBe('socket');
    expect(getPinSpec('esc_30a_single', 'MOT_A')?.contact).toBe('lead');
    expect(overvolt('esc_30a_single', 'battery_2s', 'BAT_P', 'BAT_N')).toBe(false);
  });

  it('rates the 5 V fan and pump so a 4 x AA pack is fine and a 2S pack is flagged', () => {
    for (const [kind, pos, neg] of [['cooling_fan_5v', 'FAN_P', 'FAN_N'], ['water_pump_5v', 'PUMP_P', 'PUMP_N']] as const) {
      expect(overvolt(kind, 'battery_4aa', pos, neg), kind).toBe(false);
      expect(overvolt(kind, 'battery_2s', pos, neg), kind).toBe(true);
    }
  });

  it('gives the DS3218 the MG996R wiring with its own 6.8 V rating', () => {
    expect(PARTS_CATALOG.servo_ds3218.pins.map((p) => p.id)).toEqual(PARTS_CATALOG.servo_mg996r.pins.map((p) => p.id));
    expect(overvolt('servo_ds3218', 'battery_4aa', 'VCC', 'GND')).toBe(false);
    expect(overvolt('servo_ds3218', 'battery_2s', 'VCC', 'GND')).toBe(true);
  });

  it('chains the 4-in-1 matrix: in pins point west, out pins east, power and clock passed through', () => {
    const m = PARTS_CATALOG.max7219_4in1;
    expect(m.pins.map((p) => p.id)).toEqual(['VCC', 'GND', 'DIN', 'CS', 'CLK', 'VCC_OUT', 'GND_OUT', 'DOUT', 'CS_OUT', 'CLK_OUT']);
    expect(getPinSpec('max7219_4in1', 'DIN')?.dir).toEqual([-1, 0, 0]);
    expect(getPinSpec('max7219_4in1', 'DOUT')?.dir).toEqual([1, 0, 0]);
    expect(m.internal).toContainEqual(['CLK', 'CLK_OUT']);
    expect(m.internal?.some((pair) => pair.includes('DIN'))).toBe(false);
  });

  it('flags 5 V logic on the round TFT but not on the e-paper board, and keeps their pin orders', () => {
    expect(PARTS_CATALOG.tft_gc9a01_round.pins.map((p) => p.id)).toEqual(['VCC', 'GND', 'SCL', 'SDA', 'DC', 'CS', 'RST']);
    expect(PARTS_CATALOG.epaper_29.pins.map((p) => p.id)).toEqual(['VCC', 'GND', 'DIN', 'CLK', 'CS', 'DC', 'RST', 'BUSY']);
    expect(getPinSpec('tft_gc9a01_round', 'SDA')?.maxVoltage).toBe(3.6);
    expect(getPinSpec('tft_gc9a01_round', 'VCC')?.maxVoltage).toBe(5.5);
    expect(getPinSpec('epaper_29', 'DIN')?.maxVoltage).toBe(5.5);
  });

  it('solders the speaker to the PAM8403 left output and keeps the right output on header pins', () => {
    expect(getPinSpec('speaker_pam8403', 'L_P')?.contact).toBe('lead');
    expect(getPinSpec('speaker_pam8403', 'R_P')?.contact).toBeUndefined();
    expect(overvolt('speaker_pam8403', 'battery_4aa', 'VCC', 'GND')).toBe(false);
    expect(overvolt('speaker_pam8403', 'battery_2s', 'VCC', 'GND')).toBe(true);
  });
});
