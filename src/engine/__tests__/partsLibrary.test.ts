import { describe, expect, it, vi } from 'vitest';
import { Box3, ConeGeometry, Group, Mesh, Vector3 } from 'three';
import { DHT11, FS90R, PKM13EPYH4000 } from '../../catalog/moduleGeometry';
import { PARTS_CATALOG, getPinSpec } from '../../catalog/partsCatalog';
import { EXPANSION_PARTS } from '../../catalog/expansion';
import { EXTRA_PARTS } from '../../catalog/partsCatalogExtra';
import { createPresetProject } from '../../catalog/presets';
import { ComponentKindSchema, type ComponentKind, type StudioProject } from '../../schema/projectSchema';
import { PART_BUILDERS } from '../../viewport/parts';
import { disposeObject } from '../../viewport/kit/pbr';
import { analyzeCircuit } from '../circuit';
import { pinCapacity, pinRefusal } from '../pinCapacity';

// The geometry gate runs without a DOM. Playwright covers rendered label textures.
vi.mock(import('../../viewport/kit/boardArt'), async (importOriginal) => {
  const { CanvasTexture } = await import('three');
  return { ...await importOriginal(), labelTexture: () => new CanvasTexture({} as HTMLCanvasElement) };
});

type End = readonly [string, string];

/** A bench with the given parts and wires (wires as [componentId, pinId] pairs). */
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

describe('extended parts library', () => {
  it('has a catalog entry and a 3D builder for every part kind', () => {
    for (const kind of ComponentKindSchema.options) {
      expect(PARTS_CATALOG[kind], kind).toBeDefined();
      expect(typeof PART_BUILDERS[kind], kind).toBe('function');
    }
    expect(Object.keys(EXTRA_PARTS).length).toBeGreaterThanOrEqual(35);
    // no kind listed twice, across the core list and the four expansion lanes
    expect(new Set(ComponentKindSchema.options).size).toBe(ComponentKindSchema.options.length);
  });

  it('gives every part unique pins with labels, inside (or just outside) its footprint', () => {
    for (const [kind, spec] of Object.entries(PARTS_CATALOG)) {
      const ids = spec.pins.map((p) => p.id);
      expect(new Set(ids).size, `${kind} pin ids`).toBe(ids.length);
      const [sx, sy, sz] = spec.sizeCm;
      for (const pin of spec.pins) {
        expect(pin.label.length, `${kind}.${pin.id} label`).toBeGreaterThan(0);
        const [x, y, z] = pin.localPos;
        expect([x, y, z].every(Number.isFinite), `${kind}.${pin.id} position`).toBe(true);
        // new parts: leads and adapters may stick out of the body a little, nothing far away (the older battery
        // packs have long leads on purpose)
        if (!(kind in EXTRA_PARTS) && !Object.hasOwn(EXPANSION_PARTS, kind)) continue;
        expect(Math.abs(x), `${kind}.${pin.id} x`).toBeLessThanOrEqual(sx / 2 + 2.5);
        expect(Math.abs(z), `${kind}.${pin.id} z`).toBeLessThanOrEqual(sz / 2 + 2.5);
        expect(y, `${kind}.${pin.id} y`).toBeGreaterThanOrEqual(0);
        expect(y, `${kind}.${pin.id} y`).toBeLessThanOrEqual(sy + 1.5);
      }
      for (const group of spec.internal ?? []) for (const id of group) expect(ids, `${kind} internal link ${id}`).toContain(id);
    }
  });

  it('gives every power output its voltage and every power input its rating', () => {
    // a pass-through pin (VCC carried on to the next board) is a rated power_in joined to VCC, not a power_out
    // without a voltage, which the circuit check would treat as a source on a ground short
    for (const [kind, spec] of Object.entries(PARTS_CATALOG)) {
      for (const pin of spec.pins) {
        if (pin.role === 'power_out') expect(typeof pin.nominalVoltage, `${kind}.${pin.id} nominal voltage`).toBe('number');
        if (pin.role === 'power_in') expect(pin.maxVoltage, `${kind}.${pin.id} rating`).toBeTypeOf('number');
      }
    }
  });

  it('locates the four DHT11 leads within the documented V1.3 outline', () => {
    const spec = PARTS_CATALOG.dht11;
    const group = new Group();
    try {
      PART_BUILDERS.dht11({
        instance: { id: 'sensor', label: 'DHT11', kind: 'dht11', position: [0, 0, 0], rotationY: 0 },
        group, spec, size: spec.sizeCm,
      });
      expect(spec.variantSource).toMatchObject({ manufacturer: 'Aosong', revision: 'V1.3_20170331', datasheet: DHT11.source });
      expect(spec.pins.map(({ id }) => id)).toEqual(['VCC', 'DATA', 'NC', 'GND']);
      const bounds = new Box3().setFromObject(group);
      const size = bounds.getSize(new Vector3()).toArray();
      for (const [index, cm] of spec.sizeCm.entries()) expect(size[index]).toBeCloseTo(cm, 4);
      const leads = group.children.filter((child) => child instanceof Mesh &&
        Math.abs(new Box3().setFromObject(child).min.y) < 1e-7).map((child) => new Box3().setFromObject(child));
      expect(leads).toHaveLength(4);
      for (const pin of spec.pins) {
        const tip = new Vector3(...pin.localPos).add(new Vector3(0, 1e-6, 0));
        expect(leads.filter((lead) => lead.containsPoint(tip)), pin.id).toHaveLength(1);
      }
      expect(spec.massGrams).toBeNull();
      expect(spec.unitPriceUsd).toBeNull();
    } finally {
      disposeObject(group);
    }
  });

  it.each([
    { kind: 'servo_fs90r', source: FS90R.source, pins: ['GND', 'VCC', 'SIG'], size: [6.815, 3.07, 1.21] },
    { kind: 'buzzer_passive', source: PKM13EPYH4000.source, pins: ['DRIVE', 'RETURN'], size: [1.26, 2.98, 1.26] },
  ] as const)('locates the $kind terminals on its rendered model', ({ kind, source, pins, size }) => {
    const spec = PARTS_CATALOG[kind];
    const group = new Group();
    try {
      PART_BUILDERS[kind]({
        instance: { id: kind, label: spec.shortName, kind, position: [0, 0, 0], rotationY: 0 },
        group, spec, size: spec.sizeCm,
      });
      expect(spec.variantSource?.datasheet).toBe(source);
      expect(spec.pins.map(({ id }) => id)).toEqual(pins);
      expect(spec.unitPriceUsd).toBeNull();
      const bounds = new Box3().setFromObject(group).getSize(new Vector3()).toArray();
      for (const [index, cm] of size.entries()) {
        expect(spec.sizeCm[index]).toBeCloseTo(cm, 4);
        expect(bounds[index]).toBeCloseTo(cm, 2);
      }
      const metalTips = group.children.filter((child) => child instanceof Mesh &&
        (kind === 'buzzer_passive' || child.geometry instanceof ConeGeometry))
        .map((child) => new Box3().setFromObject(child).expandByScalar(1e-6));
      for (const pin of spec.pins) {
        const tip = new Vector3(...pin.localPos);
        expect(metalTips.filter((candidate) => candidate.containsPoint(tip)), pin.id).toHaveLength(1);
      }
    } finally {
      disposeObject(group);
    }
  });

  it('treats module header pins as one-jumper pins and soldered pads and leads as multi-wire points', () => {
    expect(pinCapacity('arduino_nano', 'D13')).toBe(1);
    expect(pinCapacity('l298n', 'IN1')).toBe(1);
    expect(pinCapacity('l298n', 'OUT1')).toBe(Number.POSITIVE_INFINITY);
    expect(pinCapacity('tp4056_charger', 'B_POS')).toBe(Number.POSITIVE_INFINITY);
    expect(pinCapacity('servo_sg90', 'SIG')).toBe(1);
  });

  it('flags 4.8 V on a 3.3 V-only sensor, also through the power switch, and not behind the 3.3 V regulator', () => {
    const direct = bench(
      [
        ['bat', 'battery_4aa'],
        ['bme', 'bme280'],
      ],
      [
        [['bat', 'BAT_POS'], ['bme', 'VIN']],
        [['bat', 'GND'], ['bme', 'GND']],
      ],
    );
    expect(analyzeCircuit(direct).diagnostics.some((d) => d.id === 'overvolt-bme-VIN' && d.severity === 'critical')).toBe(true);

    const switched = bench(
      [
        ['bat', 'battery_4aa'],
        ['sw', 'rocker_switch'],
        ['bme', 'bme280'],
      ],
      [
        [['bat', 'BAT_POS'], ['sw', 'IN']],
        [['sw', 'OUT'], ['bme', 'VIN']],
        [['bat', 'GND'], ['bme', 'GND']],
      ],
    );
    expect(analyzeCircuit(switched).diagnostics.some((d) => d.id === 'overvolt-bme-VIN')).toBe(true);

    const regulated = bench(
      [
        ['bat', 'battery_4aa'],
        ['reg', 'ams1117_3v3'],
        ['bme', 'bme280'],
      ],
      [
        [['bat', 'BAT_POS'], ['reg', 'VIN']],
        [['bat', 'GND'], ['reg', 'GND']],
        [['reg', 'VOUT'], ['bme', 'VIN']],
        [['reg', 'GND'], ['bme', 'GND']],
      ],
    );
    expect(analyzeCircuit(regulated).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);
  });

  it('counts the AA pack in the run-time estimate and does not count a regulator as a load', () => {
    const project = bench(
      [
        ['bat', 'battery_4aa'],
        ['reg', 'ams1117_3v3'],
        ['gps', 'gps_neo6m'],
      ],
      [
        [['bat', 'BAT_POS'], ['reg', 'VIN']],
        [['bat', 'GND'], ['reg', 'GND']],
        [['reg', 'VOUT'], ['gps', 'VCC']],
        [['reg', 'GND'], ['gps', 'GND']],
      ],
    );
    const { budget } = analyzeCircuit(project);
    expect(budget.estimatedRuntimeMin).not.toBeNull();
    // 2000 mAh at 85 % over the GPS alone (45-67 mA): roughly 25-40 hours, not cut short by the regulator's 800 mA
    expect(budget.estimatedRuntimeMin!).toBeGreaterThan(20 * 60);
  });
});

describe('Arduino boards with female headers (Uno R3, Leonardo, Mega 2560 R3)', () => {
  const pin = (kind: ComponentKind, id: string) => {
    const p = getPinSpec(kind, id);
    if (!p) throw new Error(`${kind} has no pin ${id}`);
    return p;
  };
  /** Pin x in board millimetres from the west edge (the catalog stores cm from the board centre). */
  const boardX = (kind: ComponentKind, w: number, id: string) => pin(kind, id).localPos[0] * 10 + w / 2;

  it('has every header position as a socket that takes one male jumper', () => {
    for (const [kind, count] of [['arduino_uno', 32], ['arduino_leonardo', 32], ['arduino_mega', 86]] as const) {
      const spec = PARTS_CATALOG[kind];
      expect(spec.pins.length, kind).toBe(count);
      for (const p of spec.pins) {
        expect(p.contact, `${kind}.${p.id}`).toBe('socket');
        // the socket tops: 1.8 mm feet + 1.6 mm board + 8.5 mm female header
        expect(p.localPos[1], `${kind}.${p.id} height`).toBeCloseTo(1.19, 4);
        expect(pinCapacity(kind, p.id)).toBe(1);
      }
    }
  });

  it('puts the sockets on the shield grid, with the 160 mil step between D8 and D7', () => {
    for (const [kind, w] of [['arduino_uno', 68.58], ['arduino_leonardo', 68.58], ['arduino_mega', 101.6]] as const) {
      expect(boardX(kind, w, 'SCL'), kind).toBeCloseTo(18.796, 3);
      expect(boardX(kind, w, 'D7') - boardX(kind, w, 'D8'), kind).toBeCloseTo(4.064, 3);
      expect(boardX(kind, w, 'D0'), kind).toBeCloseTo(63.5, 3);
      expect(boardX(kind, w, 'A0') - boardX(kind, w, 'VIN'), kind).toBeCloseTo(5.08, 3);
      // digital headers along the north edge, power and analog along the south edge, 48.26 mm apart
      expect((pin(kind, 'A0').localPos[2] - pin(kind, 'D0').localPos[2]) * 10, kind).toBeCloseTo(48.26, 3);
    }
    // the Mega's extra headers
    expect(boardX('arduino_mega', 101.6, 'D14')).toBeCloseTo(68.58, 3);
    expect(boardX('arduino_mega', 101.6, 'A15')).toBeCloseTo(91.44, 3);
    expect(boardX('arduino_mega', 101.6, 'D22')).toBeCloseTo(93.98, 3);
    expect(boardX('arduino_mega', 101.6, 'D23')).toBeCloseTo(96.52, 3);
    expect((pin('arduino_mega', 'D53').localPos[2] - pin('arduino_mega', 'D23').localPos[2]) * 10).toBeCloseTo(15 * 2.54, 3);
  });

  it('joins the pins the board joins: SDA/SCL, the 5V sockets and IOREF', () => {
    expect(PARTS_CATALOG.arduino_uno.internal).toContainEqual(['SDA', 'A4']);
    expect(PARTS_CATALOG.arduino_leonardo.internal).toContainEqual(['SCL', 'D3']);
    expect(PARTS_CATALOG.arduino_mega.internal).toContainEqual(['5V', 'IOREF', '5V_A', '5V_B']);
  });

  it('says a header socket takes one jumper pin when a second wire is refused', () => {
    const project = bench(
      [
        ['uno', 'arduino_uno'],
        ['led', 'led_5mm'],
      ],
      [[['uno', 'D13'], ['led', 'ANODE']]],
    );
    expect(pinRefusal(project, { componentId: 'uno', pinId: 'D13' })).toMatch(/header socket takes one jumper pin/);
  });

  it('accepts a 2S pack on VIN and flags it on the 5V pin', () => {
    const onVin = bench(
      [
        ['bat', 'battery_2s'],
        ['mega', 'arduino_mega'],
      ],
      [
        [['bat', 'BAT_POS'], ['mega', 'VIN']],
        [['bat', 'GND'], ['mega', 'GND']],
      ],
    );
    expect(analyzeCircuit(onVin).diagnostics.filter((d) => d.id.startsWith('overvolt'))).toEqual([]);
    const on5v = bench(
      [
        ['bat', 'battery_2s'],
        ['uno', 'arduino_uno'],
      ],
      [
        [['bat', 'BAT_POS'], ['uno', '5V']],
        [['bat', 'GND'], ['uno', 'GND']],
      ],
    );
    expect(analyzeCircuit(on5v).diagnostics.some((d) => d.id === 'overvolt-uno-5V' && d.severity === 'critical')).toBe(true);
  });
});
