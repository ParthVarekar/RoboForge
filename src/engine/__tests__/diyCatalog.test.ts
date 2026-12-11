import { beforeAll, describe, expect, it } from 'vitest';
import { getPartSpec, PARTS_CATALOG } from '../../catalog/partsCatalog';
import { findComponentReferences, loadComponentReferences, searchComponentReferences } from '../../catalog/componentDiscovery';
import { findComponentMentions } from '../../catalog/componentMentions';
import { AXIAL_KINDS, getAxialVariant } from '../../catalog/vishayAxial';
import { TDK_CHIP_KINDS } from '../../catalog/tdkChips';
import { SOURCED_DISCRETE_KINDS } from '../../catalog/sourcedDiscretes';
import { nominalResistance } from '../../catalog/resistance';
import { getPartCapabilities } from '../../catalog/partCapabilities';
import { PDIP8_KINDS, pdip8PinPosition } from '../../catalog/pdip8';
import { createPresetProject } from '../../catalog/presets';
import { parseStudioProjectFile, serializeStudioProject } from '../../schema/projectSchema';
import { PART_BUILDERS } from '../../viewport/parts';
import { assemble, bomCsv } from '../design/assemble';
import { offlineTurn } from '../design/offline';
import { parsePlan } from '../design/plan';
import { verifyDesign } from '../design/verify';
import { analyzeCircuit, pinKey } from '../circuit';

describe('DIY catalog and project layouts', () => {
  beforeAll(loadComponentReferences);

  it('registers distinct axial order codes with fixed nominal resistance and audited package boundaries', () => {
    expect(AXIAL_KINDS.length).toBeGreaterThan(1000);
    expect(new Set(AXIAL_KINDS).size).toBe(AXIAL_KINDS.length);
    expect(getAxialVariant('vishay_axial_ccf60301rfke36')).toMatchObject({ ohms: 301, model: 'CCF60' });
    expect(getAxialVariant('vishay_axial_ac03000001509jac00')).toMatchObject({ ohms: 15, model: 'AC03' });
    expect(getAxialVariant('vishay_axial_ac10000002207jab00')).toMatchObject({ ohms: 0.22, model: 'AC10' });
    expect(getAxialVariant('vishay_axial_ac10000001007jab00')).toBeUndefined();
    for (const kind of AXIAL_KINDS) {
      const part = getPartSpec(kind);
      expect(findComponentMentions(part.mpn!)[0]?.kind, kind).toBe(kind);
      expect(nominalResistance(kind), kind).toBeGreaterThan(0);
      expect(getPartCapabilities(kind).label, kind).toBe('DC resistance');
    }
  });

  it('reports ceramic dielectric and exact body codes, including sub-picofarad and high-capacitance packages', () => {
    expect(getPartSpec('tdk_chip_c1005c0g1h1r5b050ba').description).toContain('1.5 pF ±0.10 pF, 50 V DC');
    expect(getPartSpec('tdk_chip_c1608x7r1h104k080aa').description).toContain('100 nF ±10%, 50 V DC');
    expect(getPartSpec('tdk_chip_c4532x6s0j107m280kc').description).toContain('100 µF ±20%, 6.3 V DC');
    expect(getPartSpec('tdk_chip_mlz1608m100wt000').description).toContain('10 µH ±20%');
    for (const kind of [...TDK_CHIP_KINDS, ...SOURCED_DISCRETE_KINDS]) {
      const part = getPartSpec(kind);
      expect(part.description, kind).not.toMatch(/undefined|NaN/);
      expect(part.pins, kind).toHaveLength(2);
      expect(getPartCapabilities(kind).label, kind).toBe('Wiring only');
    }
    expect(getPartSpec('mcc_1n4007tp').pins.map(({ label }) => label)).toEqual(['Anode', 'Cathode']);
    expect(getPartSpec('avx_taja106k016rnj').pins.map(({ role }) => role)).toEqual(['cap_pos', 'cap_neg']);
    expect(getPartSpec('kemet_r82dc3100aa50k').pins.map(({ role }) => role)).toEqual(['passive', 'passive']);
  });

  it('indexes licensed supplier records by maker, family, MPN and SKU without creating substitute models', () => {
    const references = searchComponentReferences('');
    // 1068 listings, less the 55 whose exact MPN is a placeable catalog part (the generated library) and so not a reference
    expect(references.filter(({ source }) => source === 'DigiKey listing')).toHaveLength(1013);
    expect(references.filter(({ source }) => source === 'ThingsBoard IoT Hub')).toHaveLength(142);
    expect(new Set(references.map(({ id }) => id)).size).toBe(references.length);
    expect(searchComponentReferences('3M5607CT-ND', 'Connectors')[0]).toMatchObject({ name: '3M 2908-05WB-MG' });
    expect(searchComponentReferences('IoT Hub gateway')).toContainEqual(expect.objectContaining({ name: 'Seeed Studio reComputer R1100' }));
    expect(searchComponentReferences('Teltonika RUT955', 'IoT Devices')[0]).toMatchObject({ name: 'Teltonika RUT955', url: 'https://thingsboard.io/iot-hub/devices/teltonika-rut955-and-siemens-logo/' });
    expect(findComponentReferences('Layout with a 2908-05WB-MG and NE555P.').map(({ name }) => name)).toEqual(['3M 2908-05WB-MG']);
    expect(findComponentReferences('Layout with a 1N4001-TP.')).toEqual([]);
    const request = offlineTurn('Layout with a 2908-05WB-MG and an NE555P.', null);
    expect(request.plan?.parts.map(({ kind }) => kind)).toEqual(['ne555p']);
    expect(request.reply).toContain('3M 2908-05WB-MG has a catalog reference');
  });

  it('recognizes and lays out every registered catalog ID without requiring an auto-wiring recipe', () => {
    for (const { kind } of Object.values(PARTS_CATALOG)) {
      const plan = offlineTurn(`Parts layout with ${kind}.`, null).plan;
      expect(plan?.parts.map((part) => part.kind), kind).toEqual([kind]);
      const build = assemble(plan!);
      expect(build.project.components.map((part) => part.kind), kind).toEqual([kind]);
      expect(verifyDesign(build, plan!), kind).toEqual([]);
    }
  });

  it('registers the exact bare PDIP components with eight terminals and source records', () => {
    const orders = [
      ['PB5_RESET', 'PB3', 'PB4', 'GND', 'PB0', 'PB1', 'PB2', 'VCC'],
      ['GND', 'TRIG', 'OUT', 'RESET', 'CONT', 'THRES', 'DISCH', 'VCC'],
      ['OUT1', 'IN1_NEG', 'IN1_POS', 'V_MINUS', 'IN2_POS', 'IN2_NEG', 'OUT2', 'V_PLUS'],
    ];
    for (const kind of PDIP8_KINDS) {
      const part = getPartSpec(kind);
      expect(part.pins.map(({ id }) => id)).toEqual(orders[kind === 'ne555p' ? 1 : kind === 'lm358p' ? 2 : 0]);
      expect(part.pins.map(({ localPos }) => localPos)).toEqual(part.pins.map((_, index) => pdip8PinPosition(index)));
      expect(part.simulated).toBe(false);
      expect(part.variantSource?.datasheet).toMatch(/^https:\/\//);
      expect(typeof PART_BUILDERS[kind]).toBe('function');
    }
  });

  it('places a bare ATtiny, a separate Digispark and two exact resistors without inventing a controller or circuit', () => {
    const plan = offlineTurn('Lay out an ATtiny 85, a Digispark and two CRCW060310R2FKEA.', null).plan!;
    expect(plan.platform).toBe('layout');
    const build = assemble(plan);
    expect(build.project.components.map(({ kind }) => kind)).toEqual([
      'attiny85_pdip', 'attiny85_digispark', 'vishay_crcw060310r2fkea', 'vishay_crcw060310r2fkea',
    ]);
    expect(build.project.wires).toEqual([]);
    expect(build.project.code).toBe('');
    expect(verifyDesign(build, plan)).toEqual([]);
    expect(bomCsv(build)).toContain('ATtiny85-20PU');
    expect(parseStudioProjectFile(serializeStudioProject(build.project)).components).toEqual(build.project.components);
  });

  it('reads "bare" as describing a named chip, not as a part of its own', () => {
    const plan = offlineTurn('A parts layout with NPG Lite, a bare ATtiny 85, and two NE555P.', null).plan!;
    expect(plan.platform).toBe('layout');
    expect(assemble(plan).project.components.map(({ kind }) => kind)).toEqual(['lib_udl_npg_lite', 'attiny85_pdip', 'ne555p', 'ne555p']);
  });

  it('retains verified catalog parts with the existing rover wiring and preserves manual parts on a platform switch', () => {
    const plan = offlineTurn('A rover with an ultrasonic sensor, an FS90R, a GPS module and a BME280.', null).plan!;
    const build = assemble(plan);
    const staged = build.project.components.filter(({ id }) => id.startsWith('staged_'));
    expect(staged.map(({ kind }) => kind)).toEqual(['servo_fs90r', 'gps_neo6m', 'bme280']);
    expect(build.project.wires.every(({ from, to }) => ![from.componentId, to.componentId].some((id) => id.startsWith('staged_')))).toBe(true);
    expect(verifyDesign(build, plan)).toEqual([]);
    const edit = offlineTurn('Switch to a drone instead.', plan).plan!;
    expect(edit.parts).toEqual(plan.parts);
    expect(verifyDesign(assemble(edit), edit)).toEqual([]);
  });

  it('places the NPG Lite as a workbench part, alone or with other components', () => {
    const npg = offlineTurn('Build an NPG Light Neuro Playground by Upside Down Labs', null);
    expect(npg.plan?.parts.map(({ kind }) => kind)).toEqual(['lib_udl_npg_lite']);
    expect(npg.reply).not.toMatch(/not available|unavailable|pending/i);
    const mixed = offlineTurn('A parts layout with NPG Lite and an NE555P.', null);
    expect(mixed.plan!.parts.map(({ kind }) => kind)).toEqual(['lib_udl_npg_lite', 'ne555p']);
    const build = assemble(mixed.plan!);
    expect(build.project.components.map(({ kind }) => kind)).toEqual(['lib_udl_npg_lite', 'ne555p']);
    expect(verifyDesign(build, mixed.plan!)).toEqual([]);
  });

  it('accepts a provider plan containing verified parts outside automatic wiring', () => {
    const result = parsePlan({ title: 'Starter circuit', platform: 'layout', parts: [{ kind: 'lm358p' }, { kind: 'attiny85_pdip' }] });
    expect('plan' in result && result.plan.parts.map(({ kind }) => kind)).toEqual(['lm358p', 'attiny85_pdip']);
  });

  it('places the exact PCA9685 Rev C and keeps logic, servo and protected input terminals distinct', () => {
    const plan = offlineTurn('A parts layout using an Adafruit 815 and an FS90R.', null).plan!;
    const layout = assemble(plan);
    expect(verifyDesign(layout, plan)).toEqual([]);
    expect(layout.project.components.map(({ kind }) => kind)).toEqual(['pca9685', 'servo_fs90r']);
    const spec = getPartSpec('pca9685');
    expect(spec.pins).toHaveLength(62);
    expect(spec.variantSource?.revision).toBe('#815 Rev C');
    expect(spec.pins.find(({ id }) => id === 'CH0_PWM')?.localPos).toMatchObject([-1.651, 1.19, 0.6223]);
    expect(spec.pins.find(({ id }) => id === 'CH15_GND')?.localPos).toMatchObject([1.651, 1.19, 1.1303]);

    const project = createPresetProject('blank_bench');
    project.components = [{ id: 'driver', kind: 'pca9685', label: 'PCA9685', position: [0, 0, 0], rotationY: 0 }];
    project.wires = [];
    const analysis = analyzeCircuit(project);
    const net = (id: string) => analysis.pinToNet.get(pinKey({ componentId: 'driver', pinId: id }))?.id;
    expect(net('SDA')).toBe(net('SDA_R'));
    expect(net('GND')).toBe(net('CH15_GND'));
    expect(net('VPLUS')).toBe(net('CH15_VPLUS'));
    expect(net('VPLUS')).not.toBe(net('VCC'));
    expect(net('TERM_PWR')).not.toBe(net('VPLUS'));
    expect(net('CH0_PWM')).not.toBe(net('CH15_PWM'));
  });
});
