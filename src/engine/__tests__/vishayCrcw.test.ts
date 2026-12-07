import { Box3, Group, Raycaster, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { getPartCapabilities } from '../../catalog/partCapabilities';
import { getPartSpec } from '../../catalog/partsCatalog';
import { createPresetProject } from '../../catalog/presets';
import { resistanceOhms } from '../../catalog/resistance';
import { CRCW_VARIANTS } from '../../catalog/vishayCrcw';
import { ComponentInstanceSchema, parseStudioProjectFile, serializeStudioProject, type ComponentInstance } from '../../schema/projectSchema';
import { disposeObject } from '../../viewport/kit/pbr';
import { PART_BUILDERS } from '../../viewport/parts';
import { analyzeCircuit, pinKey } from '../circuit';
import { bomCsv, projectBom } from '../projectExports';
import { estimateProjectDc } from '../resistiveDc';

const samples = [
  { kind: 'vishay_crcw060310r2fkea', ohms: 10.2, size: [1.55, 0.45, 0.85], top: 0.3, mass: 0.002 },
  { kind: 'vishay_crcw0805562rfkea', ohms: 562, size: [2, 0.50, 1.25], top: 0.3, mass: 0.0055 },
  { kind: 'vishay_crcw12061m00fkea', ohms: 1_000_000, size: [3.2, 0.55, 1.60], top: 0.4, mass: 0.01 },
] as const;

const component = (kind: ComponentInstance['kind']): ComponentInstance =>
  ({ kind, id: 'part', label: 'Vishay resistor', position: [0, 0, 0], rotationY: 0 });

describe('Vishay CRCW catalog expansion', () => {
  it('has a unique documented order code and exact nominal resistance for every E96 variant', () => {
    const expected = [1, 10, 100, 1_000, 10_000].flatMap((factor) =>
      Array.from({ length: 96 }, (_, index) => Math.round(100 * 10 ** (index / 96)) * factor / 10));
    expected.push(1_000_000);
    expect(CRCW_VARIANTS).toHaveLength(1_443);
    expect(new Set(CRCW_VARIANTS.map(({ kind }) => kind)).size).toBe(1_443);
    expect(new Set(CRCW_VARIANTS.map(({ mpn }) => mpn)).size).toBe(1_443);
    for (const packageCode of ['0603', '0805', '1206']) {
      expect(CRCW_VARIANTS.filter((variant) => variant.packageCode === packageCode).map(({ ohms }) => ohms)).toEqual(expected);
    }
    for (const { kind, ohms, mpn, packageCode } of CRCW_VARIANTS) {
      const match = /^CRCW(0603|0805|1206)([0-9]+)([RKM])([0-9]*)FKEA$/.exec(mpn);
      expect(match?.[1]).toBe(packageCode);
      expect(mpn.length).toBe(16);
      const multiplier = { R: 1, K: 1_000, M: 1_000_000 }[match![3] as 'R' | 'K' | 'M'];
      const decodedOhms = Number(`${match![2]}.${match![4]}`) * multiplier;
      expect(decodedOhms).toBeCloseTo(ohms, 8);
      const part = ComponentInstanceSchema.parse(component(kind));
      expect(resistanceOhms(part)).toBe(ohms);
      expect(getPartSpec(kind).name).toContain(mpn);
      expect(getPartSpec(kind).variantSource?.revision).toBe('20035 · 2026-04-14');
      expect(getPartCapabilities(kind).behavior?.label).toBe('DC resistance');
    }
  });

  it.each(samples)('matches the geometry and terminal contacts of $kind', ({ kind, ohms, size, top, mass }) => {
    const part = component(kind);
    const spec = getPartSpec(kind);
    const group = new Group();
    try {
      PART_BUILDERS[kind]!({ instance: part, spec, group, size: spec.sizeCm });
      group.updateMatrixWorld(true);
      const bounds = new Box3().setFromObject(group).getSize(new Vector3()).toArray();
      for (const [index, mm] of size.entries()) expect(bounds[index]).toBeCloseTo(mm / 10, 5);
      expect(spec.massGrams).toBe(mass);
      expect(resistanceOhms(part)).toBe(ohms);
      expect(spec.pins.map(({ id, contact }) => [id, contact])).toEqual([['A', 'lead'], ['B', 'lead']]);
      for (const pin of spec.pins) {
        expect(Math.abs(pin.localPos[0])).toBeCloseTo((size[0] - top) / 20, 5);
        const above = new Vector3(...pin.localPos).add(new Vector3(0, 0.02, 0));
        const hits = new Raycaster(above, new Vector3(0, -1, 0), 0, 0.021).intersectObjects(group.children);
        expect(hits[0]?.point.y).toBeCloseTo(size[1] / 10, 5);
      }
    } finally {
      disposeObject(group);
    }
  });

  it('round-trips part identity and exports different nominal values separately', () => {
    const project = createPresetProject('blank_bench');
    const one = component('vishay_crcw060310k0fkea');
    const two = { ...component('vishay_crcw060320k0fkea'), id: 'second' };
    project.components = [one, two, { ...one, id: 'third' }];
    const imported = parseStudioProjectFile(serializeStudioProject(project));
    expect(imported.components).toEqual(project.components);
    expect(projectBom(imported).map(({ rfId, qty }) => [rfId, qty])).toEqual([[one.kind, 2], [two.kind, 1]]);
    expect(bomCsv(imported)).toContain('CRCW060320K0FKEA');
    expect(bomCsv(imported)).toContain('https://www.vishay.com/docs/20035/dcrcwe3.pdf');
    expect(ComponentInstanceSchema.safeParse({ ...one, kind: 'vishay_crcw060310r1fkea' }).success).toBe(false);
    expect(ComponentInstanceSchema.safeParse({ ...one, sizeOverride: [1, 1, 1] }).success).toBe(false);
    expect(ComponentInstanceSchema.safeParse({ ...one, parameters: { resistanceOhms: 20_000 } }).success).toBe(false);
  });

  it('contributes its fixed resistance to the production circuit solver', () => {
    const project = createPresetProject('actuator_lab');
    const top = component('vishay_crcw060310k0fkea');
    const bottom = { ...component('vishay_crcw120620k0fkea'), id: 'bottom' };
    project.components.push(top, bottom);
    const wire = (id: string, from: [string, string], to: [string, string]) =>
      project.wires.push({
        id,
        from: { componentId: from[0], pinId: from[1] },
        to: { componentId: to[0], pinId: to[1] },
        color: '#0284c7', style: 'routed',
      });
    wire('supply', ['sp_3v3', 'J'], [top.id, 'A']);
    wire('sense', [top.id, 'B'], [bottom.id, 'A']);
    wire('return', [bottom.id, 'B'], ['sp_gnd', 'J']);
    const analysis = analyzeCircuit(project);
    const net = (componentId: string, pinId: string) => analysis.pinToNet.get(pinKey({ componentId, pinId }))!.id;
    expect(estimateProjectDc(project, analysis, net('esp32_1', 'GND_L')).get(net(top.id, 'B'))).toBeCloseTo(2.2);
  });
});
