import { describe, expect, it, vi } from 'vitest';
import { Box3, Group, Vector3 } from 'three';
import { getPartSpec, PARTS_CATALOG, PART_CATEGORIES } from '../../catalog/partsCatalog';
import { getLibraryGeom, LIBRARY_ALIASES, LIBRARY_KINDS } from '../../catalog/library';
import { ComponentKindSchema, type ComponentKind } from '../../schema/projectSchema';
import { PART_BUILDERS } from '../../viewport/parts';
import { disposeObject } from '../../viewport/kit/pbr';
import { findComponentMentions } from '../../catalog/componentMentions';
import { assemble } from '../design/assemble';
import { offlineTurn } from '../design/offline';
import { markNamedParts } from '../design/designChat';
import type { BuildPlan } from '../design/plan';
import { verifyDesign } from '../design/verify';

// The geometry gate runs without a DOM.
vi.mock(import('../../viewport/kit/boardArt'), async (importOriginal) => {
  const { CanvasTexture } = await import('three');
  return { ...await importOriginal(), labelTexture: () => new CanvasTexture({} as HTMLCanvasElement) };
});

const specOf = (kind: string) => getPartSpec(kind as ComponentKind);
const builderOf = (kind: string) => PART_BUILDERS[kind as ComponentKind]!;

describe('generated component library', () => {
  it('registers thousands of parts, each in the schema with a catalog entry and a builder', () => {
    expect(LIBRARY_KINDS.length).toBeGreaterThan(3000);
    const schema = new Set<string>(ComponentKindSchema.options);
    const missing = LIBRARY_KINDS.filter((kind) => !schema.has(kind) || !(kind in PARTS_CATALOG) || typeof PART_BUILDERS[kind as ComponentKind] !== 'function');
    expect(missing).toEqual([]);
  });

  it('keeps every pin unique, labelled, rated and on its part', () => {
    const problems: string[] = [];
    for (const kind of LIBRARY_KINDS) {
      const spec = specOf(kind);
      const ids = spec.pins.map((p) => p.id);
      if (new Set(ids).size !== ids.length) problems.push(`${kind}: duplicate pin ids`);
      const [sx, sy, sz] = spec.sizeCm;
      if (![sx, sy, sz].every((v) => Number.isFinite(v) && v > 0 && v <= 1000)) problems.push(`${kind}: size ${spec.sizeCm.join(',')}`);
      for (const pin of spec.pins) {
        const [x, y, z] = pin.localPos;
        if (!pin.label) problems.push(`${kind}.${pin.id}: no label`);
        if (Math.abs(x) > sx / 2 + 2.5 || Math.abs(z) > sz / 2 + 2.5 || y < 0 || y > sy + 1.5) problems.push(`${kind}.${pin.id}: outside ${pin.localPos.join(',')}`);
        if (pin.role === 'power_out' && typeof pin.nominalVoltage !== 'number') problems.push(`${kind}.${pin.id}: power out without voltage`);
        if (pin.role === 'power_in' && typeof pin.maxVoltage !== 'number') problems.push(`${kind}.${pin.id}: power in without rating`);
      }
      for (const group of spec.internal ?? []) for (const id of group) if (!ids.includes(id)) problems.push(`${kind}: internal link ${id}`);
      if (!PART_CATEGORIES.includes(spec.category)) problems.push(`${kind}: category ${spec.category}`);
    }
    expect(problems.slice(0, 40)).toEqual([]);
  });

  it('draws every package type with finite geometry close to the catalog footprint', () => {
    // one part per package description (type + shape), which covers every builder branch except the module boards:
    // those paint their PCB art on a canvas, so the browser checks cover them
    const seen = new Map<string, string>();
    for (const kind of LIBRARY_KINDS) {
      const g = getLibraryGeom(kind)!;
      if (g.t === 'module') continue;
      const key = g.t === 'radial' || g.t === 'device' || g.t === 'mech' ? `${g.t}:${g.shape}` : g.t === 'pot' ? `pot:${g.style}` : g.t;
      if (!seen.has(key)) seen.set(key, kind);
    }
    expect(seen.size).toBeGreaterThan(25);
    const problems: string[] = [];
    for (const kind of seen.values()) {
      const spec = specOf(kind);
      const group = new Group();
      try {
        builderOf(kind)({ instance: { id: 'p', label: 'p', kind: kind as ComponentKind, position: [0, 0, 0], rotationY: 0 }, group, spec, size: spec.sizeCm });
        const size = new Box3().setFromObject(group).getSize(new Vector3()).toArray();
        if (!size.every(Number.isFinite) || size.every((v) => v === 0)) problems.push(`${kind}: empty model`);
        // the drawn model stays within a generous margin of the catalog footprint (features may stand taller)
        size.forEach((v, i) => { if (v > spec.sizeCm[i]! * 3 + 3) problems.push(`${kind}: axis ${i} drawn ${v.toFixed(2)} vs ${spec.sizeCm[i]}`); });
      } catch (error) {
        problems.push(`${kind}: ${(error as Error).message}`);
      } finally {
        disposeObject(group);
      }
    }
    expect(problems).toEqual([]);
  });

  it('covers small parts to full development platforms, including the NPG Lite and ATtiny85', () => {
    // searched across the whole catalog: some parts (the NE555, for one) were already in it before the library
    const names = Object.values(PARTS_CATALOG).map((spec) => `${spec.name} ${spec.mpn ?? ''}`.toLowerCase());
    for (const needle of ['attiny85', 'npg lite', 'bioamp exg pill', 'esp32-s3', 'raspberry pi 5', 'nema 17', 'tactile switch', 'xt60', 'mecanum', 'l7806', 'ne555', 'atmega328p', '74hc595', 'tip120', 'irfz44n']) {
      expect(names.some((name) => name.includes(needle)), needle).toBe(true);
    }
    const count = (category: string) => LIBRARY_KINDS.filter((kind) => specOf(kind).category === category).length;
    expect(count('Passives')).toBeGreaterThan(1000);
    for (const category of PART_CATEGORIES.filter((c) => c !== 'CAD Shapes')) expect(count(category), category).toBeGreaterThan(5);
    const resistors = LIBRARY_KINDS.filter((kind) => /resistor/i.test(specOf(kind).name)).length;
    const capacitors = LIBRARY_KINDS.filter((kind) => /capacitor/i.test(specOf(kind).name)).length;
    expect(resistors).toBeGreaterThan(400);
    expect(capacitors).toBeGreaterThan(400);
    const npg = LIBRARY_ALIASES.filter(([alias]) => alias === 'npg light neuro playground');
    expect(npg).toHaveLength(1);
    expect(specOf(npg[0]![1]).pins.some((p) => p.id === 'CH1+')).toBe(true);
  });
});

describe('design chat with the full catalog', () => {
  const requests = [
    'Build an automatic plant watering system',
    'Make a smart door lock with a fingerprint sensor',
    'I want an EEG brain computer interface',
    'Build a muscle controlled robotic gripper',
    'A weather station for my balcony',
    'A line follower robot',
    'Build a CNC pen plotter',
    'A LoRa soil sensor node that reports to ThingsBoard',
    'Something with an ATtiny85, a 10k resistor and a 100uF capacitor',
    'Lay out a 2N2222, a BC547, an LM317 and a 1N4148',
    'A circuit with a 4.7kΩ resistor and a 22µF electrolytic capacitor',
    'I need a hexapod robot',
    'Build a GPS tracker',
    'A NEMA 17 stepper with a TMC2209 driver',
    'Build an ECG heart monitor',
    'A Teensy 4.1 synth with a 6.35 mm jack and a slide potentiometer',
    'Build an NPG Lite neuro playground with a vibration motor',
    'An air quality monitor',
    'Build a smart dustbin',
    'Raspberry Pi 5 robot with a 7 inch display and a LiDAR',
  ];
  it.each(requests)('plans "%s" from catalog parts', (request) => {
    const answer = offlineTurn(request, null);
    expect(answer.reply).not.toMatch(/not available|unavailable|cannot be built|no such part/i);
    expect(answer.plan, answer.reply).not.toBeNull();
    const plan = answer.plan!;
    expect(plan.parts.length).toBeGreaterThan(0);
    const build = assemble(plan);
    expect(verifyDesign(build, plan)).toEqual([]);
  });

  it('reads values, part numbers and shop names', () => {
    const kindOf = (text: string) => findComponentMentions(text)[0]?.kind ?? '';
    expect(getPartSpec(kindOf('10k resistor') as ComponentKind).name).toMatch(/10 k.*resistor/i);
    expect(getPartSpec(kindOf('100uF capacitor') as ComponentKind).name).toMatch(/100 µF/);
    expect(getPartSpec(kindOf('22µF 25V electrolytic') as ComponentKind).name).toMatch(/22 µF/);
    expect(kindOf('npg light neuro playground')).toBe('lib_udl_npg_lite');
    expect(kindOf('BC547')).toMatch(/bc547/);
    expect(kindOf('esp32 s3')).toBe('esp32_s3_devkit');
    expect(kindOf('water pump')).toBe('water_pump_5v');
  });
});

describe('parts list tags', () => {
  const sourceOf = (plan: BuildPlan, kind: string) => assemble(plan).bom.find((line) => line.kind === kind)?.source;

  it('tags named parts as asked for and the planner\'s picks as suggested', () => {
    const plan = offlineTurn('Build an automatic plant watering system with a DS18B20', null).plan!;
    expect(sourceOf(plan, 'ds18b20')).toBe('asked');
    expect(sourceOf(plan, 'soil_moisture_cap')).toBe('suggested');
    expect(sourceOf(plan, 'esp32_devkit')).toBe('platform');
    const layout = offlineTurn('A parts layout with NPG Lite and an NE555P.', null).plan!;
    expect(sourceOf(layout, 'lib_udl_npg_lite')).toBe('asked');
    expect(sourceOf(layout, 'ne555p')).toBe('asked');
    const rover = offlineTurn('Build a rover', null).plan!;
    expect(rover.parts.every(({ locked }) => !locked)).toBe(true);
    expect(sourceOf(rover, 'hcsr04')).toBe('suggested');
  });

  it('marks the parts the user named in an AI plan', () => {
    const ai: BuildPlan = { title: 'Weather', summary: '', platform: 'bench', parts: [
      { kind: 'bme280', qty: 1, role: 'weather', placement: 'any', locked: false },
      { kind: 'oled_ssd1306', qty: 1, role: 'screen', placement: 'any', locked: false },
      { kind: 'dht22', qty: 1, role: 'humidity', placement: 'any', locked: false },
    ] };
    const previous: BuildPlan = { ...ai, parts: [{ ...ai.parts[2]!, locked: true }] };
    const marked = markNamedParts(ai, ['A weather station with a BME280'], previous, ['oled_ssd1306']);
    expect(marked.parts.map(({ kind, locked }) => [kind, locked])).toEqual([['bme280', true], ['oled_ssd1306', true], ['dht22', true]]);
    expect(markNamedParts(ai, ['A weather station']).parts.every(({ locked }) => !locked)).toBe(true);
  });
});
