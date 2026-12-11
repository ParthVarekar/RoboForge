import type { ArenaConfig, ArenaEnvironment } from '../schema/projectSchema';

/**
 * The test worlds of the arena: what each one is for, the surface the vehicle drives on, and the floor markings
 * that sensors can read. Physics (engine/arenaPhysics.ts), the 3D scene (viewport/ArenaScene.ts) and the map
 * panel all read these, so the line a TCRT5000 sees is exactly the line that is drawn.
 */

export type ArenaSurface = 'epoxy' | 'vinyl_mat' | 'concrete' | 'asphalt' | 'grass' | 'turf' | 'grid';

export interface ArenaWorld {
  id: ArenaEnvironment;
  name: string;
  /** One line: what the world is for. */
  purpose: string;
  /** The behaviours it is built to test. */
  tests: readonly string[];
  surface: ArenaSurface;
  /** Tyre grip relative to the lab floor (1). Multiplies the twin's floor friction. */
  grip: number;
  outdoor: boolean;
  /** The vehicle the world is laid out for (both can enter every world). */
  suits: 'rover' | 'drone' | 'both';
}

export const ARENA_WORLDS: Record<ArenaEnvironment, ArenaWorld> = {
  indoor_lab: {
    id: 'indoor_lab',
    name: 'Robotics Lab',
    purpose: 'An enclosed, evenly lit floor for first drives, sensor checks and mapping.',
    tests: ['Straight-line drive and drift', 'Ultrasonic range to targets', 'Gyro turns', 'Room mapping'],
    surface: 'epoxy',
    grip: 1,
    outdoor: false,
    suits: 'rover',
  },
  line_track: {
    id: 'line_track',
    name: 'Line Track',
    purpose: 'A white vinyl mat with a black 25 mm line: straights, an S-bend and a hairpin.',
    tests: ['Line following with TCRT5000 sensors', 'PID steering on curves', 'Lap time and consistency'],
    surface: 'vinyl_mat',
    grip: 1.05,
    outdoor: false,
    suits: 'rover',
  },
  warehouse_maze: {
    id: 'warehouse_maze',
    name: 'Warehouse',
    purpose: 'Connected rooms, doorways and racking on sealed concrete.',
    tests: ['Wall following', 'Doorway navigation', 'Multi-room mapping', 'Obstacle avoidance'],
    surface: 'concrete',
    grip: 0.95,
    outdoor: false,
    suits: 'rover',
  },
  obstacle_course: {
    id: 'obstacle_course',
    name: 'Obstacle Course',
    purpose: 'Checkpoint gates through a cone slalom, a narrow corridor and scattered barrels.',
    tests: ['Avoidance under time', 'Tight turning', 'Checkpoint order', 'Recovery after contact'],
    surface: 'asphalt',
    grip: 1.1,
    outdoor: true,
    suits: 'rover',
  },
  forest_park: {
    id: 'forest_park',
    name: 'Forest',
    purpose: 'Open woodland with a clear corridor, rocks and two gates.',
    tests: ['Drone flight between trees', 'Outdoor rover driving on grass', 'Range readings on natural shapes'],
    surface: 'grass',
    grip: 0.8,
    outdoor: true,
    suits: 'both',
  },
  drone_course: {
    id: 'drone_course',
    name: 'Drone Airfield',
    purpose: 'Mown turf with a gate circuit, marker poles and a landing pad.',
    tests: ['Gate-to-gate flight', 'Altitude hold', 'Yaw control', 'Landing on the pad'],
    surface: 'turf',
    grip: 0.85,
    outdoor: true,
    suits: 'drone',
  },
  sandbox_open: {
    id: 'sandbox_open',
    name: 'Sandbox',
    purpose: 'An empty gridded floor to lay out your own test.',
    tests: ['Anything you build with the arena tools'],
    surface: 'grid',
    grip: 1,
    outdoor: false,
    suits: 'both',
  },
};

/** The worlds in the order they are offered. */
export const ARENA_WORLD_ORDER: readonly ArenaEnvironment[] = [
  'indoor_lab',
  'line_track',
  'warehouse_maze',
  'obstacle_course',
  'forest_park',
  'drone_course',
  'sandbox_open',
];

export function getArenaWorld(environment: ArenaEnvironment): ArenaWorld {
  return ARENA_WORLDS[environment];
}

/* ------------------------------------------------------------------ start pose */

export interface ArenaStartPose {
  x: number;
  z: number;
}

const LAB_WIDTH = 4.0;
const LAB_LENGTH = 6.4;

/** Where the vehicle starts (it always faces -Z, "up" on the map). */
export function startPoseFor(config: ArenaConfig): ArenaStartPose {
  if (config.environment === 'line_track') {
    const [x, z] = lineTrackStart(config);
    return { x, z };
  }
  if (Math.abs(config.lengthM - LAB_LENGTH) < 0.05 && Math.abs(config.widthM - LAB_WIDTH) < 0.05) {
    return { x: 0, z: 2.2 };
  }
  const halfL = config.lengthM / 2;
  return { x: 0, z: Number(Math.min(halfL * 0.62, Math.max(0.8, halfL - 1.4)).toFixed(2)) };
}

/* ------------------------------------------------------------------ floor lines (line track) */

export interface FloorLine {
  /** Centre line in world metres [x, z]. */
  points: ReadonlyArray<readonly [number, number]>;
  widthM: number;
  closed: boolean;
}

/** Competition line width. */
export const TRACK_LINE_WIDTH_M = 0.025;

// The loop as fractions of the mat (x of width, z of length): up the start straight, a hairpin at the top,
// down the far side through an S-bend, and back along the bottom into the straight.
const TRACK_SHAPE: ReadonlyArray<readonly [number, number]> = [
  [-0.17, 0.3],
  [-0.17, 0.02],
  [-0.17, -0.2],
  [-0.09, -0.37],
  [0.07, -0.4],
  [0.17, -0.28],
  [0.13, -0.1],
  [0.03, 0.02],
  [0.13, 0.15],
  [0.17, 0.31],
  [0.05, 0.42],
  [-0.11, 0.41],
];

const trackCache = new Map<string, FloorLine[]>();

/** Floor markings a line sensor can read, in world metres. Only the line track has any. */
export function floorLinesFor(config: ArenaConfig): FloorLine[] {
  if (config.environment !== 'line_track') return [];
  const key = `${config.widthM}x${config.lengthM}`;
  const hit = trackCache.get(key);
  if (hit) return hit;
  const control = TRACK_SHAPE.map(([u, v]) => [u * config.widthM, v * config.lengthM] as const);
  const lines = [{ points: catmullRomLoop(control, 20), widthM: TRACK_LINE_WIDTH_M, closed: true }];
  trackCache.set(key, lines);
  return lines;
}

function lineTrackStart(config: ArenaConfig): [number, number] {
  const [u, v] = TRACK_SHAPE[0]!;
  return [Number((u * config.widthM).toFixed(3)), Number((v * config.lengthM).toFixed(3))];
}

/** A smooth closed curve through the control points (uniform Catmull-Rom), as a polyline. */
function catmullRomLoop(points: ReadonlyArray<readonly [number, number]>, perSegment: number): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  const n = points.length;
  for (let i = 0; i < n; i += 1) {
    const p0 = points[(i - 1 + n) % n]!;
    const p1 = points[i]!;
    const p2 = points[(i + 1) % n]!;
    const p3 = points[(i + 2) % n]!;
    for (let s = 0; s < perSegment; s += 1) {
      const t = s / perSegment;
      const t2 = t * t;
      const t3 = t2 * t;
      const at = (k: 0 | 1) =>
        0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
      out.push([at(0), at(1)]);
    }
  }
  return out;
}

/** Distance in metres from a floor point to the nearest line centre (Infinity when there are no lines). */
export function distanceToFloorLines(lines: readonly FloorLine[], x: number, z: number): number {
  let best = Infinity;
  for (const line of lines) {
    const pts = line.points;
    const count = line.closed ? pts.length : pts.length - 1;
    for (let i = 0; i < count; i += 1) {
      const a = pts[i]!;
      const b = pts[(i + 1) % pts.length]!;
      const abx = b[0] - a[0];
      const abz = b[1] - a[1];
      const len2 = abx * abx + abz * abz;
      const t = len2 > 0 ? Math.max(0, Math.min(1, ((x - a[0]) * abx + (z - a[1]) * abz) / len2)) : 0;
      const d = Math.hypot(x - (a[0] + abx * t), z - (a[1] + abz * t));
      if (d < best) best = d;
    }
  }
  return best;
}

/**
 * Infrared reflectance of the floor at a point, 0 (black line) to 1 (white): the line has a soft 4 mm edge,
 * as a TCRT5000's spot is a few millimetres across.
 */
export function floorReflectance(lines: readonly FloorLine[], x: number, z: number, surface: ArenaSurface): number {
  const base = SURFACE_REFLECTANCE[surface];
  if (!lines.length) return base;
  const d = distanceToFloorLines(lines, x, z);
  const half = (lines[0]?.widthM ?? TRACK_LINE_WIDTH_M) / 2;
  const edge = 0.004;
  if (d <= half - edge) return LINE_REFLECTANCE;
  if (d >= half + edge) return base;
  const t = (d - (half - edge)) / (2 * edge);
  return LINE_REFLECTANCE + (base - LINE_REFLECTANCE) * t;
}

const LINE_REFLECTANCE = 0.06;
const SURFACE_REFLECTANCE: Record<ArenaSurface, number> = {
  epoxy: 0.62,
  vinyl_mat: 0.9,
  concrete: 0.45,
  asphalt: 0.12,
  grass: 0.22,
  turf: 0.25,
  grid: 0.7,
};
