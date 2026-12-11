import type { ArenaConfig, ArenaEnvironment, ArenaObstacle, ArenaObstacleKind, Vec3 } from '../schema/projectSchema';

export interface ArenaTemplate {
  id: ArenaEnvironment;
  label: string;
  shortLabel: string;
  description: string;
  config: ArenaConfig;
  obstacles: ArenaObstacle[];
}

export interface ArenaElementPaletteItem {
  kind: ArenaObstacleKind;
  label: string;
  defaultSize: Vec3;
  defaultColor: string;
}

export const ARENA_ELEMENT_PALETTE: ArenaElementPaletteItem[] = [
  { kind: 'wall', label: 'Wall', defaultSize: [1.8, 0.6, 0.12], defaultColor: '#d6d9de' },
  { kind: 'tree', label: 'Tree', defaultSize: [1.6, 4.0, 1.6], defaultColor: '#2f5d3a' },
  { kind: 'gate', label: 'Gate', defaultSize: [1.8, 1.7, 0.16], defaultColor: '#f26b1d' },
  { kind: 'box', label: 'Crate', defaultSize: [0.45, 0.4, 0.45], defaultColor: '#b88a5a' },
  { kind: 'shelf', label: 'Racking', defaultSize: [2.2, 1.6, 0.6], defaultColor: '#2f5aa8' },
  { kind: 'cylinder', label: 'Barrel', defaultSize: [0.42, 0.62, 0.42], defaultColor: '#1f6fb2' },
  { kind: 'sphere', label: 'Rock', defaultSize: [0.6, 0.45, 0.6], defaultColor: '#7b7d80' },
  { kind: 'pillar', label: 'Pole', defaultSize: [0.12, 2.4, 0.12], defaultColor: '#e2e4e8' },
  { kind: 'cone', label: 'Cone', defaultSize: [0.24, 0.36, 0.24], defaultColor: '#f26b1d' },
  { kind: 'bag', label: 'Target Bag', defaultSize: [0.3, 0.24, 0.24], defaultColor: '#a4532b' },
  { kind: 'ramp', label: 'Ramp', defaultSize: [0.7, 0.12, 0.95], defaultColor: '#6b7280' },
];

/**
 * Returns the default catalog entry (size and color) for a given Arena obstacle kind.
 */
export function getArenaElementSpec(kind: ArenaObstacleKind): ArenaElementPaletteItem {
  return ARENA_ELEMENT_PALETTE.find((e) => e.kind === kind) ?? ARENA_ELEMENT_PALETTE[0]!;
}

/**
 * Creates a newly placed Arena obstacle centered at world `(x, z)` with optional rotation and size override.
 */
export function createArenaObstacle(
  kind: ArenaObstacleKind,
  x: number,
  z: number,
  index: number,
  overrides?: Partial<Pick<ArenaObstacle, 'size' | 'rotationY' | 'color' | 'label'>>,
): ArenaObstacle {
  const spec = getArenaElementSpec(kind);
  return {
    id: `${kind}_${Date.now().toString(36).slice(-4)}_${index}`,
    kind,
    label: overrides?.label ?? `${spec.label} ${index}`,
    position: [Number(x.toFixed(2)), 0, Number(z.toFixed(2))],
    size: overrides?.size ?? [...spec.defaultSize],
    color: overrides?.color ?? spec.defaultColor,
    rotationY: overrides?.rotationY ?? 0,
  };
}

type Placement = [id: string, label: string, x: number, z: number, size: Vec3, color: string, rotationY?: number];

function place(kind: ArenaObstacleKind, items: Placement[]): ArenaObstacle[] {
  return items.map(([id, label, x, z, size, color, rotationY = 0]) => ({ id, kind, label, position: [x, 0, z], size, color, rotationY }));
}

/** A deterministic sequence in [0, 1), so every visitor gets the same forest. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

const PINE_GREENS = ['#2b4f34', '#30573a', '#274a31', '#355f40'];
const BROADLEAF_GREENS = ['#4a6b2f', '#557537', '#3f612b'];

function buildForestObstacles(): ArenaObstacle[] {
  const rand = seeded(20_731);
  const trees: ArenaObstacle[] = [];
  const spacing = 2.3;
  for (let gx = -8.05; gx <= 8.1; gx += spacing) {
    for (let gz = -8.05; gz <= 8.1; gz += spacing) {
      const x = gx + (rand() - 0.5) * 1.1;
      const z = gz + (rand() - 0.5) * 1.1;
      // a clear flight and drive corridor up the middle, and room around the start
      if (Math.abs(x) < 2.1) continue;
      if (Math.abs(x) > 8.4 || Math.abs(z) > 8.4) continue;
      const broadleaf = rand() < 0.32;
      const height = broadleaf ? 3.4 + rand() * 1.4 : 3.8 + rand() * 1.8;
      const palette = broadleaf ? BROADLEAF_GREENS : PINE_GREENS;
      const n = trees.length + 1;
      trees.push({
        id: `tree_${n}`,
        kind: 'tree',
        label: `${broadleaf ? 'Oak' : 'Pine'} ${n}`,
        position: [Number(x.toFixed(2)), 0, Number(z.toFixed(2))],
        size: [Number((height * (broadleaf ? 0.5 : 0.4)).toFixed(2)), Number(height.toFixed(2)), Number((height * (broadleaf ? 0.5 : 0.4)).toFixed(2))],
        color: palette[Math.floor(rand() * palette.length)]!,
        rotationY: Number((rand() * Math.PI * 2).toFixed(2)),
      });
    }
  }
  return [
    ...trees,
    ...place('gate', [
      ['gate_forest_1', 'Gate 1', 0, -0.8, [2.2, 2.0, 0.16], '#f26b1d'],
      ['gate_forest_2', 'Gate 2', 0.4, -4.6, [2.2, 2.0, 0.16], '#f26b1d', 0.2],
    ]),
    ...place('sphere', [
      ['rock_1', 'Rock 1', -1.5, 1.6, [0.7, 0.45, 0.6], '#7b7d80', 0.4],
      ['rock_2', 'Rock 2', 1.6, -2.4, [0.55, 0.38, 0.6], '#85878a', 1.1],
      ['rock_3', 'Rock 3', -1.4, -6.4, [0.8, 0.5, 0.7], '#727477', 2.0],
    ]),
  ];
}

function buildLabObstacles(): ArenaObstacle[] {
  return [
    ...place('bag', [
      ['bag_1', 'Target Bag 1', 0, 0.7, [0.3, 0.24, 0.24], '#a4532b'],
      ['bag_2', 'Target Bag 2', 0, -1.05, [0.3, 0.24, 0.24], '#8f4826'],
    ]),
    ...place('box', [
      ['lab_box_1', 'Crate 1', -1.35, -2.4, [0.5, 0.4, 0.5], '#b88a5a', 0.2],
      ['lab_box_2', 'Crate 2', 1.4, -0.3, [0.45, 0.35, 0.6], '#b88a5a', -0.1],
    ]),
  ];
}

function buildWarehouseObstacles(): ArenaObstacle[] {
  const wall = '#c9ccd1';
  return [
    ...place('wall', [
      ['wh_wall_1', 'Partition West', -2.3, 0.8, [3.4, 1.0, 0.14], wall],
      ['wh_wall_2', 'Partition East', 2.3, 0.8, [3.4, 1.0, 0.14], wall],
      ['wh_wall_3', 'Back Partition', -0.8, -2.4, [6.4, 1.0, 0.14], wall],
      ['wh_wall_4', 'Store Room Wall', -1.6, -3.2, [0.14, 1.0, 1.6], wall],
    ]),
    ...place('shelf', [
      ['wh_rack_1', 'Racking A', -3.6, 3.0, [0.6, 1.8, 2.2], '#2f5aa8'],
      ['wh_rack_2', 'Racking B', 3.6, 3.0, [0.6, 1.8, 2.2], '#2f5aa8'],
      ['wh_rack_3', 'Racking C', -2.1, -0.8, [2.2, 1.6, 0.6], '#2f5aa8'],
      ['wh_rack_4', 'Racking D', 2.2, -0.8, [2.2, 1.6, 0.6], '#2f5aa8'],
    ]),
    ...place('box', [
      ['wh_pallet_1', 'Pallet 1', 1.6, 2.3, [0.8, 0.5, 0.8], '#b88a5a', 0.15],
      ['wh_pallet_2', 'Pallet 2', -2.9, -4.2, [0.7, 0.6, 0.7], '#b88a5a', -0.2],
      ['wh_pallet_3', 'Pallet 3', 3.0, -4.0, [0.8, 0.45, 0.8], '#a87c4f'],
    ]),
    ...place('cone', [['wh_cone_1', 'Cone', 2.9, -1.9, [0.24, 0.36, 0.24], '#f26b1d']]),
  ];
}

function buildObstacleCourse(): ArenaObstacle[] {
  const gate: Vec3 = [1.4, 0.9, 0.12];
  return [
    ...place('gate', [
      ['oc_gate_1', 'Checkpoint 1', 0, 3.0, gate, '#f26b1d'],
      ['oc_gate_2', 'Checkpoint 2', 0, -0.4, gate, '#f26b1d'],
      ['oc_gate_3', 'Checkpoint 3', 0, -3.6, gate, '#f26b1d'],
      ['oc_gate_4', 'Finish', 0, -5.45, gate, '#1c1f24'],
    ]),
    ...place('cone', [
      ['oc_cone_1', 'Slalom Cone 1', 0, 2.1, [0.24, 0.36, 0.24], '#f26b1d'],
      ['oc_cone_2', 'Slalom Cone 2', 0, 1.3, [0.24, 0.36, 0.24], '#f26b1d'],
      ['oc_cone_3', 'Slalom Cone 3', 0, 0.5, [0.24, 0.36, 0.24], '#f26b1d'],
    ]),
    ...place('wall', [
      ['oc_corridor_l', 'Corridor Left', -0.45, -2.2, [0.12, 0.45, 2.0], '#e4e5e7'],
      ['oc_corridor_r', 'Corridor Right', 0.45, -2.2, [0.12, 0.45, 2.0], '#e4e5e7'],
    ]),
    ...place('cylinder', [
      ['oc_barrel_1', 'Barrel 1', -0.8, -4.35, [0.42, 0.62, 0.42], '#1f6fb2'],
      ['oc_barrel_2', 'Barrel 2', 0.75, -4.6, [0.42, 0.62, 0.42], '#1f6fb2'],
      ['oc_barrel_3', 'Barrel 3', 1.9, -4.1, [0.42, 0.62, 0.42], '#1f6fb2'],
    ]),
    ...place('sphere', [
      ['oc_rock_1', 'Rock 1', -2.0, -1.5, [0.6, 0.42, 0.55], '#7b7d80'],
      ['oc_rock_2', 'Rock 2', 2.2, -2.8, [0.55, 0.4, 0.6], '#85878a'],
    ]),
    ...place('ramp', [['oc_ramp_1', 'Ramp', 2.0, 1.0, [0.7, 0.12, 1.0], '#6b7280']]),
  ];
}

function buildAirfieldObstacles(): ArenaObstacle[] {
  const size: Vec3 = [2.0, 2.0, 0.16];
  return [
    ...place('gate', [
      ['af_gate_1', 'Gate 1', 0, 4.0, size, '#f26b1d'],
      ['af_gate_2', 'Gate 2', -4.2, 0.2, size, '#f26b1d', -0.6],
      ['af_gate_3', 'Gate 3', -3.2, -6.0, [2.0, 2.8, 0.16], '#f26b1d', 0.45],
      ['af_gate_4', 'Gate 4', 3.0, -7.0, size, '#f26b1d', -0.35],
      ['af_gate_5', 'Gate 5', 5.0, -1.2, size, '#f26b1d', 0.5],
    ]),
    ...place('pillar', [
      ['af_pole_1', 'Marker Pole 1', -6.4, 5.0, [0.12, 2.6, 0.12], '#e2e4e8'],
      ['af_pole_2', 'Marker Pole 2', 6.4, 5.0, [0.12, 2.6, 0.12], '#e2e4e8'],
      ['af_pole_3', 'Marker Pole 3', -6.4, -8.4, [0.12, 2.6, 0.12], '#e2e4e8'],
      ['af_pole_4', 'Marker Pole 4', 6.4, -8.4, [0.12, 2.6, 0.12], '#e2e4e8'],
      ['af_pole_5', 'Centre Pole', 0.4, -2.6, [0.12, 3.2, 0.12], '#e2e4e8'],
    ]),
  ];
}

export const ARENA_TEMPLATES: ArenaTemplate[] = [
  {
    id: 'indoor_lab',
    label: 'Robotics Lab (4 × 6.4 m)',
    shortLabel: 'Lab',
    description: 'Enclosed epoxy floor with two target bags and crates for range and mapping tests.',
    config: { environment: 'indoor_lab', widthM: 4.0, lengthM: 6.4, wallHeightM: 0.3, enclosed: true },
    obstacles: buildLabObstacles(),
  },
  {
    id: 'line_track',
    label: 'Line Track (4 × 5.2 m)',
    shortLabel: 'Line',
    description: 'White mat with a 25 mm black line loop for TCRT5000 line followers.',
    config: { environment: 'line_track', widthM: 4.0, lengthM: 5.2, wallHeightM: 0.1, enclosed: true },
    obstacles: [],
  },
  {
    id: 'warehouse_maze',
    label: 'Warehouse (8 × 10 m)',
    shortLabel: 'Warehouse',
    description: 'Rooms, doorways, racking and pallets on concrete for wall following and mapping.',
    config: { environment: 'warehouse_maze', widthM: 8.0, lengthM: 10.0, wallHeightM: 1.0, enclosed: true },
    obstacles: buildWarehouseObstacles(),
  },
  {
    id: 'obstacle_course',
    label: 'Obstacle Course (6 × 12 m)',
    shortLabel: 'Course',
    description: 'Four checkpoint gates through a cone slalom, a narrow corridor and barrels.',
    config: { environment: 'obstacle_course', widthM: 6.0, lengthM: 12.0, wallHeightM: 0.3, enclosed: true },
    obstacles: buildObstacleCourse(),
  },
  {
    id: 'forest_park',
    label: 'Forest (18 × 18 m)',
    shortLabel: 'Forest',
    description: 'Woodland with a clear centre corridor, rocks and two gates for drones and rovers.',
    config: { environment: 'forest_park', widthM: 18.0, lengthM: 18.0, wallHeightM: 0, enclosed: false },
    obstacles: buildForestObstacles(),
  },
  {
    id: 'drone_course',
    label: 'Drone Airfield (16 × 20 m)',
    shortLabel: 'Airfield',
    description: 'A five-gate circuit with marker poles and a landing pad.',
    config: { environment: 'drone_course', widthM: 16.0, lengthM: 20.0, wallHeightM: 0, enclosed: false },
    obstacles: buildAirfieldObstacles(),
  },
  {
    id: 'sandbox_open',
    label: 'Sandbox (10 × 10 m)',
    shortLabel: 'Sandbox',
    description: 'An empty gridded floor: resize it, draw walls and drop in any element.',
    config: { environment: 'sandbox_open', widthM: 10.0, lengthM: 10.0, wallHeightM: 0.4, enclosed: true },
    obstacles: [],
  },
];

/**
 * Returns a fresh deep copy of an ArenaTemplate (config + obstacles) by environment ID.
 */
export function getArenaTemplate(env: ArenaEnvironment): ArenaTemplate {
  const found = ARENA_TEMPLATES.find((t) => t.id === env) ?? ARENA_TEMPLATES[0]!;
  return structuredClone(found);
}
