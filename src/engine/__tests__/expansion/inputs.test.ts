import { describe, expect, it } from 'vitest';
import { HCSR04 } from '../../../catalog/boardGeometry';
import { INPUT_PARTS } from '../../../catalog/expansion/inputs';
import { ULTRASONIC_MOUNT } from '../../../catalog/expansion/inputsGeometry';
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
    expect(INPUT_KINDS).toHaveLength(42);
    expect(Object.keys(INPUT_PARTS).sort()).toEqual([...INPUT_KINDS].sort());
    for (const kind of INPUT_KINDS as readonly ComponentKind[]) {
      expect(PARTS_CATALOG[kind], kind).toBe((INPUT_PARTS as Record<string, unknown>)[kind]);
      expect(PARTS_CATALOG[kind].kind, kind).toBe(kind);
      expect(PARTS_CATALOG[kind].simulated, kind).toBe(false);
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

  describe('Batch 2: drv8825, tmc2209, l9110s, mosfet_driver_pwm, rotary_encoder_ky040', () => {
    it('defines pin counts, physical order, contacts and key pitches', () => {
      const drv = INPUT_PARTS.drv8825;
      expect(drv.pins.map((p) => p.id)).toEqual([
        'EN', 'M0', 'M1', 'M2', 'RST', 'SLP', 'STEP', 'DIR',
        'VMOT', 'GND', 'B2', 'B1', 'A1', 'A2', 'FAULT', 'GND_2',
      ]);
      expect(drv.pins.every((p) => p.contact === undefined)).toBe(true);
      expect(distMm(drv.pins[0]!.localPos, drv.pins[1]!.localPos)).toBeCloseTo(2.54, 2);
      expect(distMm(drv.pins[0]!.localPos, drv.pins[8]!.localPos)).toBeCloseTo(12.7, 2);

      const tmc = INPUT_PARTS.tmc2209;
      expect(tmc.pins.map((p) => p.id)).toEqual([
        'EN', 'MS1', 'MS2', 'CLK', 'UART', 'PDN', 'STEP', 'DIR',
        'VM', 'GND', '2B', '2A', '1A', '1B', 'VIO', 'GND_2',
      ]);
      expect(tmc.pins.every((p) => p.contact === undefined)).toBe(true);
      expect(distMm(tmc.pins[0]!.localPos, tmc.pins[8]!.localPos)).toBeCloseTo(12.7, 2);

      const l9110 = INPUT_PARTS.l9110s;
      expect(l9110.pins.map((p) => p.id)).toEqual(['B_1A', 'B_1B', 'GND', 'VCC', 'A_1A', 'A_1B', 'OB1', 'OB2', 'OA1', 'OA2']);
      expect(l9110.pins.slice(0, 6).every((p) => p.contact === undefined)).toBe(true);
      expect(l9110.pins.slice(6).every((p) => p.contact === 'lead')).toBe(true);
      expect(distMm(l9110.pins[0]!.localPos, l9110.pins[1]!.localPos)).toBeCloseTo(2.54, 2);
      expect(distMm(l9110.pins[6]!.localPos, l9110.pins[7]!.localPos)).toBeCloseTo(5.08, 2);

      const m = INPUT_PARTS.mosfet_driver_pwm;
      expect(m.pins.map((p) => p.id)).toEqual(['TRIG', 'GND', 'VIN_POS', 'VIN_NEG', 'OUT_POS', 'OUT_NEG']);
      expect(m.pins.slice(0, 2).every((p) => p.contact === undefined)).toBe(true);
      expect(m.pins.slice(2).every((p) => p.contact === 'lead')).toBe(true);
      expect(distMm(m.pins[2]!.localPos, m.pins[3]!.localPos)).toBeCloseTo(5.08, 2);

      const enc = INPUT_PARTS.rotary_encoder_ky040;
      expect(enc.pins.map((p) => p.id)).toEqual(['CLK', 'DT', 'SW', 'VCC', 'GND']);
      expect(enc.pins.every((p) => p.contact === undefined)).toBe(true);
      expect(distMm(enc.pins[0]!.localPos, enc.pins[1]!.localPos)).toBeCloseTo(2.54, 2);
    });

    it('flags overvoltage and accepts rated supply on Batch 2 power inputs', () => {
      // drv8825 VMOT accepts 22.2 V (6S LiPo, within 45 V max)
      const drvOk = bench(
        [['bat', 'battery_6s_lipo'], ['d', 'drv8825']],
        [[['bat', 'BAT_POS'], ['d', 'VMOT']], [['bat', 'BAT_NEG'], ['d', 'GND']]],
      );
      expect(analyzeCircuit(drvOk).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);

      // tmc2209 VIO: 7.4 V flagged, 4.8 V accepted; VM accepts 22.2 V
      const tmcVioOver = bench(
        [['bat', 'battery_2s'], ['t', 'tmc2209']],
        [[['bat', 'BAT_POS'], ['t', 'VIO']], [['bat', 'BAT_NEG'], ['t', 'GND_2']]],
      );
      expect(analyzeCircuit(tmcVioOver).diagnostics.some((d) => d.id === 'overvolt-t-VIO' && d.severity === 'critical')).toBe(true);

      const tmcVioOk = bench(
        [['bat', 'battery_4aa'], ['t', 'tmc2209']],
        [[['bat', 'BAT_POS'], ['t', 'VIO']], [['bat', 'GND'], ['t', 'GND_2']]],
      );
      expect(analyzeCircuit(tmcVioOk).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);

      // l9110s VCC: 22.2 V flagged, 7.4 V accepted
      const l9110Over = bench(
        [['bat', 'battery_6s_lipo'], ['d', 'l9110s']],
        [[['bat', 'BAT_POS'], ['d', 'VCC']], [['bat', 'BAT_NEG'], ['d', 'GND']]],
      );
      expect(analyzeCircuit(l9110Over).diagnostics.some((d) => d.id === 'overvolt-d-VCC' && d.severity === 'critical')).toBe(true);

      const l9110Ok = bench(
        [['bat', 'battery_2s'], ['d', 'l9110s']],
        [[['bat', 'BAT_POS'], ['d', 'VCC']], [['bat', 'BAT_NEG'], ['d', 'GND']]],
      );
      expect(analyzeCircuit(l9110Ok).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);

      // mosfet_driver_pwm VIN_POS accepts 22.2 V (within 36 V max)
      const mosOk = bench(
        [['bat', 'battery_6s_lipo'], ['m', 'mosfet_driver_pwm']],
        [[['bat', 'BAT_POS'], ['m', 'VIN_POS']], [['bat', 'BAT_NEG'], ['m', 'VIN_NEG']]],
      );
      expect(analyzeCircuit(mosOk).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);

      // rotary_encoder_ky040 VCC: 7.4 V flagged, 4.8 V accepted
      const encOver = bench(
        [['bat', 'battery_2s'], ['e', 'rotary_encoder_ky040']],
        [[['bat', 'BAT_POS'], ['e', 'VCC']], [['bat', 'BAT_NEG'], ['e', 'GND']]],
      );
      expect(analyzeCircuit(encOver).diagnostics.some((d) => d.id === 'overvolt-e-VCC' && d.severity === 'critical')).toBe(true);

      const encOk = bench(
        [['bat', 'battery_4aa'], ['e', 'rotary_encoder_ky040']],
        [[['bat', 'BAT_POS'], ['e', 'VCC']], [['bat', 'GND'], ['e', 'GND']]],
      );
      expect(analyzeCircuit(encOk).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);
    });
  });

  describe('Batch 3: keypad_4x4, touch_ttp223, limit_switch_kw11, slide_switch_spdt, ir_remote_nec', () => {
    it('defines pin counts, physical order, contacts and key pitches', () => {
      const kp = INPUT_PARTS.keypad_4x4;
      expect(kp.pins.map((p) => p.id)).toEqual(['R1', 'R2', 'R3', 'R4', 'C1', 'C2', 'C3', 'C4']);
      expect(kp.pins.every((p) => p.contact === 'socket')).toBe(true);
      expect(distMm(kp.pins[0]!.localPos, kp.pins[1]!.localPos)).toBeCloseTo(2.54, 2);

      const ttp = INPUT_PARTS.touch_ttp223;
      expect(ttp.pins.map((p) => p.id)).toEqual(['VCC', 'IO', 'GND']);
      expect(ttp.pins.every((p) => p.contact === undefined)).toBe(true);
      expect(distMm(ttp.pins[0]!.localPos, ttp.pins[1]!.localPos)).toBeCloseTo(2.54, 2);

      const kw = INPUT_PARTS.limit_switch_kw11;
      expect(kw.pins.map((p) => p.id)).toEqual(['COM', 'NO', 'NC']);
      expect(kw.pins.every((p) => p.contact === 'lead')).toBe(true);
      expect(kw.internal).toEqual([['COM', 'NC']]);

      const sw = INPUT_PARTS.slide_switch_spdt;
      expect(sw.pins.map((p) => p.id)).toEqual(['A', 'COM', 'B']);
      expect(sw.pins.every((p) => p.contact === 'lead')).toBe(true);
      expect(distMm(sw.pins[0]!.localPos, sw.pins[1]!.localPos)).toBeCloseTo(2.54, 2);
      expect(sw.internal).toEqual([['A', 'COM']]);

      const ir = INPUT_PARTS.ir_remote_nec;
      expect(ir.pins).toEqual([]);
    });

    it('flags overvoltage and accepts rated supply on touch_ttp223', () => {
      const over = bench(
        [['bat', 'battery_2s'], ['t', 'touch_ttp223']],
        [[['bat', 'BAT_POS'], ['t', 'VCC']], [['bat', 'BAT_NEG'], ['t', 'GND']]],
      );
      expect(analyzeCircuit(over).diagnostics.some((d) => d.id === 'overvolt-t-VCC' && d.severity === 'critical')).toBe(true);

      const ok = bench(
        [['bat', 'battery_4aa'], ['t', 'touch_ttp223']],
        [[['bat', 'BAT_POS'], ['t', 'VCC']], [['bat', 'GND'], ['t', 'GND']]],
      );
      expect(analyzeCircuit(ok).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);
    });
  });

  describe('Batch 4: trimpot_10k, rgb_led_5mm, seg7_1digit, rc522_rfid, hm10_ble', () => {
    it('defines pin counts, physical order, contacts and key pitches', () => {
      const pot = INPUT_PARTS.trimpot_10k;
      expect(pot.pins.map((p) => p.id)).toEqual(['A', 'W', 'B']);
      expect(pot.pins.every((p) => p.contact === 'lead')).toBe(true);
      expect(distMm(pot.pins[0]!.localPos, pot.pins[1]!.localPos)).toBeCloseTo(2.54, 2);

      const rgb = INPUT_PARTS.rgb_led_5mm;
      expect(rgb.pins.map((p) => p.id)).toEqual(['R', 'GND', 'G', 'B']);
      expect(rgb.pins.every((p) => p.contact === 'lead')).toBe(true);
      // common cathode leg extends further along +Z than R/G/B
      expect(rgb.pins[1]!.localPos[2]).toBeGreaterThan(rgb.pins[0]!.localPos[2]);

      const seg = INPUT_PARTS.seg7_1digit;
      expect(seg.pins.map((p) => p.id)).toEqual(['E', 'D', 'CC1', 'C', 'DP', 'G', 'F', 'CC2', 'A', 'B']);
      expect(seg.pins.every((p) => p.contact === 'lead')).toBe(true);
      expect(seg.internal).toEqual([['CC1', 'CC2']]);
      expect(distMm(seg.pins[0]!.localPos, seg.pins[1]!.localPos)).toBeCloseTo(2.54, 2);

      const rfid = INPUT_PARTS.rc522_rfid;
      expect(rfid.pins.map((p) => p.id)).toEqual(['SDA', 'SCK', 'MOSI', 'MISO', 'IRQ', 'GND', 'RST', 'VCC_3V3']);
      expect(rfid.pins.every((p) => p.contact === undefined)).toBe(true);
      expect(distMm(rfid.pins[0]!.localPos, rfid.pins[1]!.localPos)).toBeCloseTo(2.54, 2);

      const hm = INPUT_PARTS.hm10_ble;
      expect(hm.pins.map((p) => p.id)).toEqual(['STATE', 'RXD', 'TXD', 'GND', 'VCC', 'BRK']);
      expect(hm.pins.every((p) => p.contact === undefined)).toBe(true);
      expect(distMm(hm.pins[0]!.localPos, hm.pins[1]!.localPos)).toBeCloseTo(2.54, 2);
    });

    it('flags overvoltage and accepts rated supply on rc522_rfid (3.3 V strict) and hm10_ble (6.0 V)', () => {
      // rc522_rfid: 4.8 V flagged, 3.3 V accepted
      const rfidOver = bench(
        [['bat', 'battery_4aa'], ['r', 'rc522_rfid']],
        [[['bat', 'BAT_POS'], ['r', 'VCC_3V3']], [['bat', 'GND'], ['r', 'GND']]],
      );
      expect(analyzeCircuit(rfidOver).diagnostics.some((d) => d.id === 'overvolt-r-VCC_3V3' && d.severity === 'critical')).toBe(true);

      const rfidOk = bench(
        [['bat', 'battery_4aa'], ['reg', 'ams1117_3v3'], ['r', 'rc522_rfid']],
        [
          [['bat', 'BAT_POS'], ['reg', 'VIN']],
          [['bat', 'GND'], ['reg', 'GND']],
          [['reg', 'VOUT'], ['r', 'VCC_3V3']],
          [['reg', 'GND'], ['r', 'GND']],
        ],
      );
      expect(analyzeCircuit(rfidOk).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);

      // hm10_ble: 7.4 V flagged, 4.8 V accepted
      const hmOver = bench(
        [['bat', 'battery_2s'], ['h', 'hm10_ble']],
        [[['bat', 'BAT_POS'], ['h', 'VCC']], [['bat', 'BAT_NEG'], ['h', 'GND']]],
      );
      expect(analyzeCircuit(hmOver).diagnostics.some((d) => d.id === 'overvolt-h-VCC' && d.severity === 'critical')).toBe(true);

      const hmOk = bench(
        [['bat', 'battery_4aa'], ['h', 'hm10_ble']],
        [[['bat', 'BAT_POS'], ['h', 'VCC']], [['bat', 'GND'], ['h', 'GND']]],
      );
      expect(analyzeCircuit(hmOk).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);
    });
  });

  describe('Batch 5: lora_sx1278, rf433_tx_rx, ft232rl_usb_ttl, ball_caster, uln2003_array', () => {
    it('defines pin counts, physical order, contacts, internal links and key pitches', () => {
      const lora = INPUT_PARTS.lora_sx1278;
      expect(lora.pins.map((p) => p.id)).toEqual([
        'GND', 'VCC_3V3', 'RST', 'DIO0', 'DIO1', 'DIO2', 'DIO3', 'GND_2',
        'NSS', 'MOSI', 'MISO', 'SCK', 'DIO5', 'DIO4', 'GND_3', 'ANT',
      ]);
      expect(distMm(lora.pins[0]!.localPos, lora.pins[1]!.localPos)).toBeCloseTo(2.54, 2);
      expect(distMm(lora.pins[0]!.localPos, lora.pins[8]!.localPos)).toBeCloseTo(27.94, 2);

      const rf = INPUT_PARTS.rf433_tx_rx;
      expect(rf.pins.map((p) => p.id)).toEqual(['TX_DATA', 'TX_VCC', 'TX_GND', 'RX_VCC', 'RX_DATA1', 'RX_DATA2', 'RX_GND']);
      expect(rf.internal).toEqual([['RX_DATA1', 'RX_DATA2']]);
      expect(distMm(rf.pins[0]!.localPos, rf.pins[1]!.localPos)).toBeCloseTo(2.54, 2);
      expect(distMm(rf.pins[3]!.localPos, rf.pins[4]!.localPos)).toBeCloseTo(2.54, 2);

      const ft = INPUT_PARTS.ft232rl_usb_ttl;
      expect(ft.pins.map((p) => p.id)).toEqual(['DTR', 'RX', 'TX', 'VCC', 'CTS', 'GND']);
      expect(ft.pins.find((p) => p.id === 'VCC')?.nominalVoltage).toBe(3.3);
      expect(distMm(ft.pins[0]!.localPos, ft.pins[1]!.localPos)).toBeCloseTo(2.54, 2);

      const caster = INPUT_PARTS.ball_caster;
      expect(caster.pins).toEqual([]);

      const uln = INPUT_PARTS.uln2003_array;
      expect(uln.pins.map((p) => p.id)).toEqual(['IN1', 'IN2', 'IN3', 'IN4', 'GND', 'VCC', 'OUT1', 'OUT2', 'OUT3', 'OUT4', 'COM']);
      expect(uln.internal).toEqual([['VCC', 'COM']]);
      expect(distMm(uln.pins[6]!.localPos, uln.pins[7]!.localPos)).toBeCloseTo(2.5, 2);
    });

    it('flags overvoltage and accepts rated supply on lora_sx1278 (3.3 V strict), rf433_tx_rx and uln2003_array', () => {
      // lora_sx1278: 4.8 V flagged, 3.3 V accepted
      const loraOver = bench(
        [['bat', 'battery_4aa'], ['l', 'lora_sx1278']],
        [[['bat', 'BAT_POS'], ['l', 'VCC_3V3']], [['bat', 'GND'], ['l', 'GND']]],
      );
      expect(analyzeCircuit(loraOver).diagnostics.some((d) => d.id === 'overvolt-l-VCC_3V3' && d.severity === 'critical')).toBe(true);

      const loraOk = bench(
        [['bat', 'battery_4aa'], ['reg', 'ams1117_3v3'], ['l', 'lora_sx1278']],
        [
          [['bat', 'BAT_POS'], ['reg', 'VIN']],
          [['bat', 'GND'], ['reg', 'GND']],
          [['reg', 'VOUT'], ['l', 'VCC_3V3']],
          [['reg', 'GND'], ['l', 'GND']],
        ],
      );
      expect(analyzeCircuit(loraOk).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);

      // rf433_tx_rx: TX accepts 7.4 V (up to 12 V), RX flags 7.4 V (max 5.5 V)
      const rxOver = bench(
        [['bat', 'battery_2s'], ['r', 'rf433_tx_rx']],
        [[['bat', 'BAT_POS'], ['r', 'RX_VCC']], [['bat', 'BAT_NEG'], ['r', 'RX_GND']]],
      );
      expect(analyzeCircuit(rxOver).diagnostics.some((d) => d.id === 'overvolt-r-RX_VCC' && d.severity === 'critical')).toBe(true);

      const txOk = bench(
        [['bat', 'battery_2s'], ['r', 'rf433_tx_rx']],
        [[['bat', 'BAT_POS'], ['r', 'TX_VCC']], [['bat', 'BAT_NEG'], ['r', 'TX_GND']]],
      );
      expect(analyzeCircuit(txOk).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);

      // uln2003_array: accepts 7.4 V (up to 12 V)
      const ulnOk = bench(
        [['bat', 'battery_2s'], ['u', 'uln2003_array']],
        [[['bat', 'BAT_POS'], ['u', 'VCC']], [['bat', 'BAT_NEG'], ['u', 'GND']]],
      );
      expect(analyzeCircuit(ulnOk).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);
    });
  });

  describe('Batch 6: toggle_switch_spdt, dip_switch_4, reed_switch, touch_mpr121, led_bargraph_10', () => {
    it('defines pin counts, physical order, contacts, internal links and key pitches', () => {
      const tog = INPUT_PARTS.toggle_switch_spdt;
      expect(tog.pins.map((p) => p.id)).toEqual(['A', 'COM', 'B']);
      expect(tog.pins.every((p) => p.contact === 'lead')).toBe(true);
      expect(tog.internal).toEqual([['A', 'COM']]);
      expect(distMm(tog.pins[0]!.localPos, tog.pins[1]!.localPos)).toBeCloseTo(4.7, 2);

      const dipSw = INPUT_PARTS.dip_switch_4;
      expect(dipSw.pins.map((p) => p.id)).toEqual(['SW1A', 'SW2A', 'SW3A', 'SW4A', 'SW1B', 'SW2B', 'SW3B', 'SW4B']);
      expect(dipSw.pins.every((p) => p.contact === 'lead')).toBe(true);
      expect(distMm(dipSw.pins[0]!.localPos, dipSw.pins[1]!.localPos)).toBeCloseTo(2.54, 2);

      const reed = INPUT_PARTS.reed_switch;
      expect(reed.pins.map((p) => p.id)).toEqual(['VCC', 'GND', 'DO', 'AO']);
      expect(distMm(reed.pins[0]!.localPos, reed.pins[1]!.localPos)).toBeCloseTo(2.54, 2);

      const mpr = INPUT_PARTS.touch_mpr121;
      expect(mpr.pins.map((p) => p.id)).toEqual([
        'VIN', 'V3O', 'GND', 'ADDR', 'SDA', 'SCL', 'IRQ',
        'E0', 'E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7', 'E8', 'E9', 'E10', 'E11',
      ]);
      expect(mpr.pins.find((p) => p.id === 'V3O')?.nominalVoltage).toBe(3.3);
      expect(distMm(mpr.pins[0]!.localPos, mpr.pins[1]!.localPos)).toBeCloseTo(2.54, 2);
      expect(distMm(mpr.pins[7]!.localPos, mpr.pins[8]!.localPos)).toBeCloseTo(2.54, 2);

      const bar = INPUT_PARTS.led_bargraph_10;
      expect(bar.pins).toHaveLength(20);
      expect(bar.pins.slice(0, 10).every((p) => p.role === 'led_anode' && p.contact === 'lead')).toBe(true);
      expect(bar.pins.slice(10).every((p) => p.role === 'led_cathode' && p.contact === 'lead')).toBe(true);
      expect(distMm(bar.pins[0]!.localPos, bar.pins[1]!.localPos)).toBeCloseTo(2.54, 2);
    });

    it('flags overvoltage and accepts rated supply on reed_switch and touch_mpr121', () => {
      for (const [kind, vPin] of [['reed_switch', 'VCC'], ['touch_mpr121', 'VIN']] as const) {
        const over = bench(
          [['bat', 'battery_2s'], ['p', kind]],
          [[['bat', 'BAT_POS'], ['p', vPin]], [['bat', 'BAT_NEG'], ['p', 'GND']]],
        );
        expect(analyzeCircuit(over).diagnostics.some((d) => d.id === `overvolt-p-${vPin}` && d.severity === 'critical')).toBe(true);

        const ok = bench(
          [['bat', 'battery_4aa'], ['p', kind]],
          [[['bat', 'BAT_POS'], ['p', vPin]], [['bat', 'GND'], ['p', 'GND']]],
        );
        expect(analyzeCircuit(ok).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);
      }
    });
  });

  describe('Batch 7: nrf24l01_palna, hc12_433, pn532_nfc, mcp2515_can, max485_rs485', () => {
    it('defines pin counts, physical order, contacts, internal links and key pitches', () => {
      const nrf = INPUT_PARTS.nrf24l01_palna;
      expect(nrf.pins.map((p) => p.id)).toEqual(['GND', 'CE', 'SCK', 'MISO', 'VCC', 'CSN', 'MOSI', 'IRQ']);
      expect(distMm(nrf.pins[0]!.localPos, nrf.pins[1]!.localPos)).toBeCloseTo(2.54, 2);
      expect(distMm(nrf.pins[0]!.localPos, nrf.pins[4]!.localPos)).toBeCloseTo(2.54, 2);

      const hc12 = INPUT_PARTS.hc12_433;
      expect(hc12.pins.map((p) => p.id)).toEqual(['VCC', 'GND', 'RXD', 'TXD', 'SET']);
      expect(distMm(hc12.pins[0]!.localPos, hc12.pins[1]!.localPos)).toBeCloseTo(2.54, 2);

      const pn = INPUT_PARTS.pn532_nfc;
      expect(pn.pins.map((p) => p.id)).toEqual(['GND', 'VCC', 'SDA', 'SCL', 'SCK', 'MISO', 'MOSI', 'SS', 'IRQ', 'RSTO']);

      const can = INPUT_PARTS.mcp2515_can;
      expect(can.pins.map((p) => p.id)).toEqual(['INT', 'SCK', 'SI', 'SO', 'CS', 'GND', 'VCC', 'CANH', 'CANL']);
      expect(can.pins.slice(7).every((p) => p.contact === 'lead')).toBe(true);
      expect(distMm(can.pins[7]!.localPos, can.pins[8]!.localPos)).toBeCloseTo(5.08, 2);

      const rs = INPUT_PARTS.max485_rs485;
      expect(rs.pins.map((p) => p.id)).toEqual(['RO', 'RE', 'DE', 'DI', 'VCC', 'B', 'A', 'GND', 'BUS_A', 'BUS_B']);
      expect(rs.internal).toEqual([['A', 'BUS_A'], ['B', 'BUS_B']]);
      expect(distMm(rs.pins[8]!.localPos, rs.pins[9]!.localPos)).toBeCloseTo(5.08, 2);
    });

    it('flags overvoltage and accepts rated supply on nrf24l01_palna (3.3 V strict) and 5 V comm modules', () => {
      // nrf24l01_palna: 4.8 V flagged, 3.3 V accepted
      const nrfOver = bench(
        [['bat', 'battery_4aa'], ['n', 'nrf24l01_palna']],
        [[['bat', 'BAT_POS'], ['n', 'VCC']], [['bat', 'GND'], ['n', 'GND']]],
      );
      expect(analyzeCircuit(nrfOver).diagnostics.some((d) => d.id === 'overvolt-n-VCC' && d.severity === 'critical')).toBe(true);

      const nrfOk = bench(
        [['bat', 'battery_4aa'], ['reg', 'ams1117_3v3'], ['n', 'nrf24l01_palna']],
        [
          [['bat', 'BAT_POS'], ['reg', 'VIN']],
          [['bat', 'GND'], ['reg', 'GND']],
          [['reg', 'VOUT'], ['n', 'VCC']],
          [['reg', 'GND'], ['n', 'GND']],
        ],
      );
      expect(analyzeCircuit(nrfOk).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);

      // 5 V comm modules: 7.4 V flagged, 4.8 V accepted
      for (const kind of ['hc12_433', 'pn532_nfc', 'mcp2515_can', 'max485_rs485'] as const) {
        const over = bench(
          [['bat', 'battery_2s'], ['m', kind]],
          [[['bat', 'BAT_POS'], ['m', 'VCC']], [['bat', 'BAT_NEG'], ['m', 'GND']]],
        );
        expect(analyzeCircuit(over).diagnostics.some((d) => d.id === 'overvolt-m-VCC' && d.severity === 'critical')).toBe(true);

        const ok = bench(
          [['bat', 'battery_4aa'], ['m', kind]],
          [[['bat', 'BAT_POS'], ['m', 'VCC']], [['bat', 'GND'], ['m', 'GND']]],
        );
        expect(analyzeCircuit(ok).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);
      }
    });
  });

  describe('Batch 8: w5500_ethernet, i2c_expander_pcf8574, mux_cd74hc4067, optocoupler_pc817, screw_terminal_2p', () => {
    it('defines pin counts, physical order, contacts, internal links and key pitches', () => {
      const eth = INPUT_PARTS.w5500_ethernet;
      expect(eth.pins.map((p) => p.id)).toEqual(['NC', 'INT', 'RST', 'GND', 'V5', 'SCLK', 'SCS', 'MOSI', 'MISO', 'V33']);
      expect(distMm(eth.pins[0]!.localPos, eth.pins[1]!.localPos)).toBeCloseTo(2.54, 2);
      expect(distMm(eth.pins[0]!.localPos, eth.pins[5]!.localPos)).toBeCloseTo(2.54, 2);

      const pcf = INPUT_PARTS.i2c_expander_pcf8574;
      expect(pcf.pins).toHaveLength(17);
      expect(pcf.internal).toEqual([['VCC', 'VCC_OUT'], ['SDA', 'SDA_OUT'], ['SCL', 'SCL_OUT']]);

      const mux = INPUT_PARTS.mux_cd74hc4067;
      expect(mux.pins).toHaveLength(24);
      expect(mux.pins.slice(0, 16).map((p) => p.id)).toEqual(Array.from({ length: 16 }, (_, i) => `C${i}`));
      expect(mux.pins.slice(16).map((p) => p.id)).toEqual(['GND', 'VCC', 'EN', 'S0', 'S1', 'S2', 'S3', 'SIG']);
      expect(distMm(mux.pins[0]!.localPos, mux.pins[1]!.localPos)).toBeCloseTo(2.54, 2);

      const opto = INPUT_PARTS.optocoupler_pc817;
      expect(opto.pins.map((p) => p.id)).toEqual(['IN', 'GND_IN', 'V1', 'OUT', 'GND_OUT']);
      expect(opto.pins.every((p) => p.contact === 'lead')).toBe(true);
      expect(opto.pins.find((p) => p.id === 'GND_IN')?.role).toBe('passive');
      expect(distMm(opto.pins[0]!.localPos, opto.pins[1]!.localPos)).toBeCloseTo(5.08, 2);
      expect(distMm(opto.pins[2]!.localPos, opto.pins[3]!.localPos)).toBeCloseTo(5.08, 2);

      const term = INPUT_PARTS.screw_terminal_2p;
      expect(term.pins.map((p) => p.id)).toEqual(['T1', 'T2']);
      expect(term.pins.every((p) => p.contact === 'lead')).toBe(true);
      expect(distMm(term.pins[0]!.localPos, term.pins[1]!.localPos)).toBeCloseTo(5.08, 2);
    });

    it('flags overvoltage and accepts rated supply on w5500_ethernet (V33 strict / V5 5 V), pcf8574, mux and pc817', () => {
      // w5500_ethernet: 4.8 V on V33 flagged, 4.8 V on V5 accepted
      const ethV33Over = bench(
        [['bat', 'battery_4aa'], ['e', 'w5500_ethernet']],
        [[['bat', 'BAT_POS'], ['e', 'V33']], [['bat', 'GND'], ['e', 'GND']]],
      );
      expect(analyzeCircuit(ethV33Over).diagnostics.some((d) => d.id === 'overvolt-e-V33' && d.severity === 'critical')).toBe(true);

      const ethV5Ok = bench(
        [['bat', 'battery_4aa'], ['e', 'w5500_ethernet']],
        [[['bat', 'BAT_POS'], ['e', 'V5']], [['bat', 'GND'], ['e', 'GND']]],
      );
      expect(analyzeCircuit(ethV5Ok).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);

      // pcf8574 & mux: 7.4 V flagged, 4.8 V accepted
      for (const kind of ['i2c_expander_pcf8574', 'mux_cd74hc4067'] as const) {
        const over = bench(
          [['bat', 'battery_2s'], ['c', kind]],
          [[['bat', 'BAT_POS'], ['c', 'VCC']], [['bat', 'BAT_NEG'], ['c', 'GND']]],
        );
        expect(analyzeCircuit(over).diagnostics.some((d) => d.id === 'overvolt-c-VCC' && d.severity === 'critical')).toBe(true);

        const ok = bench(
          [['bat', 'battery_4aa'], ['c', kind]],
          [[['bat', 'BAT_POS'], ['c', 'VCC']], [['bat', 'GND'], ['c', 'GND']]],
        );
        expect(analyzeCircuit(ok).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);
      }

      // pc817 output stage accepts 7.4 V (rated up to 24 V)
      const optoOk = bench(
        [['bat', 'battery_2s'], ['o', 'optocoupler_pc817']],
        [[['bat', 'BAT_POS'], ['o', 'V1']], [['bat', 'BAT_NEG'], ['o', 'GND_OUT']]],
      );
      expect(analyzeCircuit(optoOk).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);
    });
  });

  describe('Batch 9: ultrasonic_mount, sim800l_gsm (all 42 Lane D parts complete)', () => {
    it('completes all 42 Lane D kinds and verifies ultrasonic_mount and sim800l_gsm geometry', () => {
      expect(INPUT_KINDS).toHaveLength(42);

      const mount = INPUT_PARTS.ultrasonic_mount;
      expect(mount.pins).toEqual([]);
      expect(ULTRASONIC_MOUNT.canSpacingMm).toBe(HCSR04.canSpacingMm);
      expect(ULTRASONIC_MOUNT.canHoleDiaMm).toBeGreaterThan(HCSR04.canDMm);

      const gsm = INPUT_PARTS.sim800l_gsm;
      expect(gsm.pins.map((p) => p.id)).toEqual([
        'NET', 'VCC', 'RST', 'RXD', 'TXD', 'GND',
        'RING', 'DTR', 'MICP', 'MICN', 'SPKP', 'SPKN',
      ]);
      expect(gsm.peakCurrentMa).toBe(2000);
      expect(distMm(gsm.pins[0]!.localPos, gsm.pins[1]!.localPos)).toBeCloseTo(2.54, 2);
      expect(distMm(gsm.pins[0]!.localPos, gsm.pins[6]!.localPos)).toBeCloseTo(20.32, 2);
    });

    it('flags 4.8 V overvoltage and accepts 3.3 V / Li-ion range on sim800l_gsm (max 4.4 V)', () => {
      const over = bench(
        [['bat', 'battery_4aa'], ['g', 'sim800l_gsm']],
        [[['bat', 'BAT_POS'], ['g', 'VCC']], [['bat', 'GND'], ['g', 'GND']]],
      );
      expect(analyzeCircuit(over).diagnostics.some((d) => d.id === 'overvolt-g-VCC' && d.severity === 'critical')).toBe(true);

      const ok = bench(
        [['bat', 'battery_4aa'], ['reg', 'ams1117_3v3'], ['g', 'sim800l_gsm']],
        [
          [['bat', 'BAT_POS'], ['reg', 'VIN']],
          [['bat', 'GND'], ['reg', 'GND']],
          [['reg', 'VOUT'], ['g', 'VCC']],
          [['reg', 'GND'], ['g', 'GND']],
        ],
      );
      expect(analyzeCircuit(ok).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);
    });
  });
});
