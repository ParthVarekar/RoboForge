import type { ArenaConfig, ArenaEnvironment, ArenaObstacle } from '../schema/projectSchema';

export type Point2D = [number, number];

export type GoalNavStatus = 'idle' | 'navigating' | 'arrived' | 'blocked';

export interface GoalNavOverlay {
  start: Point2D;
  goal: Point2D;
  path: Point2D[];
  status: GoalNavStatus;
  distanceToGoalM: number;
}

export interface GoalDriveResult {
  left: number;
  right: number;
  arrived: boolean;
  needsReplan: boolean;
  distanceToGoalM: number;
}

const PRIMARY_CLEARANCE_M = 0.24;
const FALLBACK_CLEARANCE_M = 0.155;
const SOFT_MARGIN_M = 0.58;
const GOAL_TOLERANCE_M = 0.2;

/**
 * Returns true for indoor room / maze / sandbox environments where rover start-to-goal
 * navigation should automatically activate on load in the Mapping / Simulation view.
 */
export function isRoomOrMazeEnvironment(env: ArenaEnvironment): boolean {
  return env === 'indoor_lab' || env === 'warehouse_maze' || env === 'sandbox_open';
}

function wrap180(deg: number): number {
  let a = deg % 360;
  if (a > 180) a -= 360;
  if (a <= -180) a += 360;
  return a;
}

/**
 * Computes the classic start Z coordinate matching `ArenaPhysicsEngine.computeStartZ()`.
 */
export function computeArenaStartZ(arenaConfig: ArenaConfig): number {
  const halfL = arenaConfig.lengthM / 2;
  if (Math.abs(arenaConfig.lengthM - 6.4) < 0.05 && Math.abs(arenaConfig.widthM - 4.0) < 0.05) {
    return 2.2;
  }
  return Number(Math.min(halfL * 0.62, Math.max(0.8, halfL - 1.4)).toFixed(2));
}

/**
 * Shortest horizontal distance from world point `(wx, wz)` to the exterior of an obstacle collider.
 * Returns `0` when inside the obstacle footprint.
 */
export function distanceToObstacle2D(wx: number, wz: number, obs: ArenaObstacle): number {
  const [sx, sy, sz] = obs.size;
  const ox = obs.position[0];
  const oz = obs.position[2];
  const rotY = obs.rotationY ?? 0;

  if (obs.kind === 'tree') {
    const trunkR = Math.max(0.12, sx * 0.13);
    return Math.max(0, Math.hypot(wx - ox, wz - oz) - trunkR);
  }
  if (obs.kind === 'sphere') {
    const r = Math.max(0.14, Math.min(sx, sy, sz) * 0.5);
    return Math.max(0, Math.hypot(wx - ox, wz - oz) - r);
  }
  if (obs.kind === 'pillar' || obs.kind === 'cylinder') {
    const r = Math.max(0.1, sx * 0.5);
    return Math.max(0, Math.hypot(wx - ox, wz - oz) - r);
  }

  // Transform world delta into obstacle local frame (matches cannon-es setFromEuler(0, rotY, 0))
  const dx = wx - ox;
  const dz = wz - oz;
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  const lx = dx * cos - dz * sin;
  const lz = dx * sin + dz * cos;

  if (obs.kind === 'gate') {
    // Open archway: only the left and right posts block a ground rover
    const postW = Math.max(0.12, Math.min(0.24, sx * 0.1));
    const halfSpan = Math.max(0.3, sx / 2 - postW / 2);
    const depth = Math.max(0.14, sz);
    const halfPostW = postW / 2;
    const halfDepth = depth / 2;
    const distPost = (cx: number): number => {
      const px = Math.max(0, Math.abs(lx - cx) - halfPostW);
      const pz = Math.max(0, Math.abs(lz) - halfDepth);
      return Math.hypot(px, pz);
    };
    return Math.min(distPost(-halfSpan), distPost(halfSpan));
  }

  // Oriented box collider (wall, box, bag, cone, ramp)
  const ex = Math.max(0, Math.abs(lx) - sx / 2);
  const ez = Math.max(0, Math.abs(lz) - sz / 2);
  return Math.hypot(ex, ez);
}

/**
 * Shortest clearance from `(wx, wz)` to the nearest obstacle or arena boundary.
 */
export function clearanceAtPoint(
  wx: number,
  wz: number,
  arenaConfig: ArenaConfig,
  obstacles: readonly ArenaObstacle[],
): number {
  const halfW = arenaConfig.widthM / 2;
  const halfL = arenaConfig.lengthM / 2;
  const wallInset = arenaConfig.enclosed && arenaConfig.wallHeightM > 0.02 ? 0.06 : 0.0;
  let minD = Math.min(
    halfW - wallInset - Math.abs(wx),
    halfL - wallInset - Math.abs(wz),
  );
  if (minD <= 0) return 0;

  for (const obs of obstacles) {
    const d = distanceToObstacle2D(wx, wz, obs);
    if (d < minD) minD = d;
    if (minD <= 0) return 0;
  }
  return minD;
}

/**
 * Snaps a candidate world point to the nearest obstacle-free coordinate inside the arena.
 */
export function snapToClearPoint(
  target: Point2D,
  arenaConfig: ArenaConfig,
  obstacles: readonly ArenaObstacle[],
  minClearanceM = PRIMARY_CLEARANCE_M,
): Point2D {
  const halfW = arenaConfig.widthM / 2;
  const halfL = arenaConfig.lengthM / 2;
  const boundX = Math.max(0.25, halfW - minClearanceM - 0.08);
  const boundZ = Math.max(0.25, halfL - minClearanceM - 0.08);
  const cx = Math.max(-boundX, Math.min(boundX, target[0]));
  const cz = Math.max(-boundZ, Math.min(boundZ, target[1]));

  if (clearanceAtPoint(cx, cz, arenaConfig, obstacles) >= minClearanceM) {
    return [Number(cx.toFixed(2)), Number(cz.toFixed(2))];
  }

  // Spiral search outward to find nearest clear point
  for (let radius = 0.15; radius <= Math.max(arenaConfig.widthM, arenaConfig.lengthM) * 0.6; radius += 0.15) {
    const steps = Math.max(12, Math.round((2 * Math.PI * radius) / 0.15));
    for (let i = 0; i < steps; i += 1) {
      const ang = (i / steps) * Math.PI * 2;
      const px = cx + Math.cos(ang) * radius;
      const pz = cz + Math.sin(ang) * radius;
      if (Math.abs(px) > boundX || Math.abs(pz) > boundZ) continue;
      if (clearanceAtPoint(px, pz, arenaConfig, obstacles) >= minClearanceM) {
        return [Number(px.toFixed(2)), Number(pz.toFixed(2))];
      }
    }
  }
  return [Number(cx.toFixed(2)), Number(cz.toFixed(2))];
}

/**
 * Returns obstacle-free default Start and Goal coordinates for the active room/maze.
 */
export function getDefaultStartAndGoal(
  arenaConfig: ArenaConfig,
  obstacles: readonly ArenaObstacle[],
): { start: Point2D; goal: Point2D } {
  const startZ = computeArenaStartZ(arenaConfig);
  const start = snapToClearPoint([0, startZ], arenaConfig, obstacles, FALLBACK_CLEARANCE_M);

  let rawGoal: Point2D;
  if (arenaConfig.environment === 'warehouse_maze') {
    // Far north-west chamber past West Partition, Cone, East Partition, Center Spine Wall, and Pallet Crate B
    rawGoal = [-2.1, -Math.min(3.55, arenaConfig.lengthM / 2 - 0.85)];
  } else if (arenaConfig.environment === 'indoor_lab') {
    // Opposite north end past both Demo Bags
    rawGoal = [0, -Math.min(2.35, arenaConfig.lengthM / 2 - 0.75)];
  } else {
    rawGoal = [0, -startZ];
  }

  const goal = snapToClearPoint(rawGoal, arenaConfig, obstacles, PRIMARY_CLEARANCE_M);
  return { start, goal };
}

/**
 * Checks whether the straight segment `a -> b` maintains at least `clearanceM` from all obstacles and walls.
 */
function hasClearSegment(
  a: Point2D,
  b: Point2D,
  arenaConfig: ArenaConfig,
  obstacles: readonly ArenaObstacle[],
  clearanceM: number,
): boolean {
  const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const steps = Math.max(2, Math.ceil(dist / 0.07));
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    const x = a[0] + (b[0] - a[0]) * t;
    const z = a[1] + (b[1] - a[1]) * t;
    if (clearanceAtPoint(x, z, arenaConfig, obstacles) < clearanceM) {
      return false;
    }
  }
  return true;
}

function smoothWaypoints(
  raw: Point2D[],
  arenaConfig: ArenaConfig,
  obstacles: readonly ArenaObstacle[],
  clearanceM: number,
): Point2D[] {
  if (raw.length <= 2) return raw;
  const out: Point2D[] = [raw[0]!];
  let anchor = 0;
  while (anchor < raw.length - 1) {
    let farthest = anchor + 1;
    for (let j = raw.length - 1; j > anchor + 1; j -= 1) {
      if (hasClearSegment(raw[anchor]!, raw[j]!, arenaConfig, obstacles, clearanceM)) {
        farthest = j;
        break;
      }
    }
    out.push(raw[farthest]!);
    anchor = farthest;
  }
  return out;
}

class MinHeap {
  private nodes: number[] = [];
  private scores: number[] = [];

  public get size(): number {
    return this.nodes.length;
  }

  public push(node: number, score: number): void {
    this.nodes.push(node);
    this.scores.push(score);
    let idx = this.nodes.length - 1;
    while (idx > 0) {
      const parent = (idx - 1) >> 1;
      if (this.scores[parent]! <= this.scores[idx]!) break;
      this.swap(idx, parent);
      idx = parent;
    }
  }

  public pop(): number {
    const top = this.nodes[0]!;
    const lastN = this.nodes.pop()!;
    const lastS = this.scores.pop()!;
    if (this.nodes.length > 0) {
      this.nodes[0] = lastN;
      this.scores[0] = lastS;
      let idx = 0;
      const len = this.nodes.length;
      while (true) {
        const left = idx * 2 + 1;
        const right = left + 1;
        let smallest = idx;
        if (left < len && this.scores[left]! < this.scores[smallest]!) smallest = left;
        if (right < len && this.scores[right]! < this.scores[smallest]!) smallest = right;
        if (smallest === idx) break;
        this.swap(idx, smallest);
        idx = smallest;
      }
    }
    return top;
  }

  private swap(a: number, b: number): void {
    const tn = this.nodes[a]!;
    this.nodes[a] = this.nodes[b]!;
    this.nodes[b] = tn;
    const ts = this.scores[a]!;
    this.scores[a] = this.scores[b]!;
    this.scores[b] = ts;
  }
}

function runGridAStar(
  start: Point2D,
  goal: Point2D,
  arenaConfig: ArenaConfig,
  obstacles: readonly ArenaObstacle[],
  clearanceM: number,
  fineGrid = false,
): Point2D[] | null {
  const halfW = arenaConfig.widthM / 2;
  const halfL = arenaConfig.lengthM / 2;
  const maxDim = Math.max(arenaConfig.widthM, arenaConfig.lengthM);
  const cellM = fineGrid ? Math.max(0.09, maxDim / 110) : Math.max(0.14, maxDim / 90);
  const cols = Math.max(12, Math.round(arenaConfig.widthM / cellM));
  const rows = Math.max(12, Math.round(arenaConfig.lengthM / cellM));
  const total = cols * rows;

  const toCell = (wx: number, wz: number): [number, number] => [
    Math.max(0, Math.min(cols - 1, Math.floor((wx + halfW) / cellM))),
    Math.max(0, Math.min(rows - 1, Math.floor((wz + halfL) / cellM))),
  ];
  const cellCenter = (c: number, r: number): Point2D => [
    -halfW + (c + 0.5) * cellM,
    -halfL + (r + 0.5) * cellM,
  ];

  // Precompute walkability and soft wall-avoidance penalty for every cell
  const blocked = new Uint8Array(total);
  const penalty = new Float32Array(total);
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const [wx, wz] = cellCenter(c, r);
      const d = clearanceAtPoint(wx, wz, arenaConfig, obstacles);
      const idx = r * cols + c;
      if (d < clearanceM) {
        blocked[idx] = 1;
      } else if (d < SOFT_MARGIN_M) {
        const frac = (SOFT_MARGIN_M - d) / Math.max(0.05, SOFT_MARGIN_M - clearanceM);
        penalty[idx] = frac * frac * 1.9;
      }
    }
  }

  let [sc, sr] = toCell(start[0], start[1]);
  let [gc, gr] = toCell(goal[0], goal[1]);

  // If the start or goal cell itself fell on a borderline blocked cell, pick nearest open neighbor
  const findNearestOpen = (c0: number, r0: number): [number, number] | null => {
    if (!blocked[r0 * cols + c0]) return [c0, r0];
    for (let rad = 1; rad <= 4; rad += 1) {
      let best: [number, number] | null = null;
      let bestDist = Infinity;
      for (let dr = -rad; dr <= rad; dr += 1) {
        for (let dc = -rad; dc <= rad; dc += 1) {
          const nc = c0 + dc;
          const nr = r0 + dr;
          if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
          if (blocked[nr * cols + nc]) continue;
          const dist = Math.hypot(dc, dr);
          if (dist < bestDist) {
            bestDist = dist;
            best = [nc, nr];
          }
        }
      }
      if (best) return best;
    }
    return null;
  };

  const openStart = findNearestOpen(sc, sr);
  const openGoal = findNearestOpen(gc, gr);
  if (!openStart || !openGoal) return null;
  [sc, sr] = openStart;
  [gc, gr] = openGoal;

  const startIdx = sr * cols + sc;
  const goalIdx = gr * cols + gc;

  if (startIdx === goalIdx) {
    return [start, goal];
  }

  const gScore = new Float32Array(total).fill(Infinity);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const heap = new MinHeap();

  gScore[startIdx] = 0;
  heap.push(startIdx, Math.hypot(gc - sc, gr - sr));

  const dirs: ReadonlyArray<[number, number, number]> = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, Math.SQRT2],
    [1, -1, Math.SQRT2],
    [-1, 1, Math.SQRT2],
    [-1, -1, Math.SQRT2],
  ];

  while (heap.size > 0) {
    const cur = heap.pop();
    if (cur === goalIdx) break;
    if (closed[cur]) continue;
    closed[cur] = 1;

    const cc = cur % cols;
    const cr = (cur - cc) / cols;
    const curG = gScore[cur]!;

    for (const [dc, dr, stepCost] of dirs) {
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue;
      const nIdx = nr * cols + nc;
      if (closed[nIdx] || blocked[nIdx]) continue;
      // Prevent diagonal corner cutting past obstacle corners
      if (dc !== 0 && dr !== 0) {
        if (blocked[cr * cols + nc] || blocked[nr * cols + cc]) continue;
      }

      const nextG = curG + stepCost * (1 + penalty[nIdx]!);
      if (nextG < gScore[nIdx]!) {
        gScore[nIdx] = nextG;
        cameFrom[nIdx] = cur;
        const h = Math.hypot(gc - nc, gr - nr);
        heap.push(nIdx, nextG + h);
      }
    }
  }

  if (cameFrom[goalIdx] === -1) return null;

  const raw: Point2D[] = [];
  let cursor = goalIdx;
  while (cursor !== -1) {
    const c = cursor % cols;
    const r = (cursor - c) / cols;
    raw.push(cellCenter(c, r));
    cursor = cameFrom[cursor]!;
  }
  raw.reverse();
  raw[0] = [start[0], start[1]];
  raw[raw.length - 1] = [goal[0], goal[1]];

  return smoothWaypoints(raw, arenaConfig, obstacles, clearanceM);
}

/**
 * Plans a collision-free smoothed polyline from `start` to `goal` around all arena obstacles and walls.
 * Returns an empty array if the goal is completely walled off.
 */
export function planArenaPath(
  start: Point2D,
  goal: Point2D,
  arenaConfig: ArenaConfig,
  obstacles: readonly ArenaObstacle[],
): Point2D[] {
  if (Math.hypot(goal[0] - start[0], goal[1] - start[1]) <= GOAL_TOLERANCE_M) {
    return [start, goal];
  }
  const primary = runGridAStar(start, goal, arenaConfig, obstacles, PRIMARY_CLEARANCE_M, false);
  if (primary) return primary;
  const tight = runGridAStar(start, goal, arenaConfig, obstacles, FALLBACK_CLEARANCE_M, true);
  return tight ?? [];
}

/**
 * Maps a desired normalized wheel output `[-1..+1]` above the rover's `minStartPwm` deadband
 * so small gentle steering corrections actually turn the wheels in `ArenaPhysicsEngine`.
 */
function compensateDeadband(desired: number, minStartPwm: number): number {
  const mag = Math.abs(desired);
  if (mag < 0.03) return 0;
  const minFrac = Math.min(0.86, Math.max(0, minStartPwm / 255) + 0.025);
  const clamped = Math.min(1, mag);
  return Math.sign(desired) * (minFrac + clamped * (1 - minFrac));
}

/**
 * Computes the point on polyline `path` that is `lookaheadM` ahead of the rover's closest projection.
 */
function findLookaheadTarget(
  rx: number,
  rz: number,
  path: readonly Point2D[],
  lookaheadM: number,
): { target: Point2D; crossTrackM: number } {
  if (path.length === 1) {
    return { target: path[0]!, crossTrackM: Math.hypot(path[0]![0] - rx, path[0]![1] - rz) };
  }

  let bestSeg = 0;
  let bestT = 0;
  let bestDist = Infinity;

  for (let i = 0; i < path.length - 1; i += 1) {
    const ax = path[i]![0];
    const az = path[i]![1];
    const bx = path[i + 1]![0];
    const bz = path[i + 1]![1];
    const vx = bx - ax;
    const vz = bz - az;
    const lenSq = vx * vx + vz * vz;
    const t = lenSq > 1e-6 ? Math.max(0, Math.min(1, ((rx - ax) * vx + (rz - az) * vz) / lenSq)) : 0;
    const px = ax + vx * t;
    const pz = az + vz * t;
    const d = Math.hypot(rx - px, rz - pz);
    if (d < bestDist) {
      bestDist = d;
      bestSeg = i;
      bestT = t;
    }
  }

  // Walk forward along the polyline from the closest point by `lookaheadM`
  let seg = bestSeg;
  let curX = path[seg]![0] + (path[seg + 1]![0] - path[seg]![0]) * bestT;
  let curZ = path[seg]![1] + (path[seg + 1]![1] - path[seg]![1]) * bestT;
  let remaining = lookaheadM;

  while (seg < path.length - 1) {
    const nx = path[seg + 1]![0];
    const nz = path[seg + 1]![1];
    const segRem = Math.hypot(nx - curX, nz - curZ);
    if (segRem >= remaining) {
      const f = segRem > 1e-6 ? remaining / segRem : 1;
      return {
        target: [curX + (nx - curX) * f, curZ + (nz - curZ) * f],
        crossTrackM: bestDist,
      };
    }
    remaining -= segRem;
    curX = nx;
    curZ = nz;
    seg += 1;
  }

  return { target: path[path.length - 1]!, crossTrackM: bestDist };
}

/**
 * Pure-pursuit differential-drive controller guiding a 2WD rover along a planned A* path to `goal`.
 * Convention matches `ArenaPhysicsEngine`: `yawDeg = 0` faces `-Z`, positive `yawDeg` is CCW left,
 * and `right > left` yields positive angular velocity (CCW left).
 */
export function computeGoalDriveCommand(
  roverX: number,
  roverZ: number,
  roverYawDeg: number,
  path: readonly Point2D[],
  goal: Point2D,
  minStartPwm = 150,
  ultrasonicCm: number | null = null,
): GoalDriveResult {
  const distToGoal = Math.hypot(goal[0] - roverX, goal[1] - roverZ);
  if (distToGoal <= GOAL_TOLERANCE_M) {
    return { left: 0, right: 0, arrived: true, needsReplan: false, distanceToGoalM: distToGoal };
  }
  if (path.length === 0) {
    return { left: 0, right: 0, arrived: false, needsReplan: false, distanceToGoalM: distToGoal };
  }

  const { target, crossTrackM } = findLookaheadTarget(roverX, roverZ, path, 0.34);
  const dx = target[0] - roverX;
  const dz = target[1] - roverZ;
  const targetYawDeg = (Math.atan2(-dx, -dz) * 180) / Math.PI;
  const errDeg = wrap180(targetYawDeg - roverYawDeg);
  const absErr = Math.abs(errDeg);

  // If pushed well off the planned route, request a fresh A* plan from current pose
  const needsReplan = crossTrackM > 0.42;

  // Pivot cleanly in place for sharp heading changes (or tight reactive frontal clearance)
  const frontBlocked = ultrasonicCm !== null && ultrasonicCm < 20 && distToGoal > 0.32;
  if (absErr > 38 || frontBlocked) {
    const turnDir = errDeg >= 0 ? 1 : -1;
    const turnSpeed = Math.min(0.55, Math.max(0.14, absErr / 110));
    const cmd = compensateDeadband(turnSpeed, minStartPwm);
    return {
      left: -turnDir * cmd,
      right: turnDir * cmd,
      arrived: false,
      needsReplan: needsReplan || frontBlocked,
      distanceToGoalM: distToGoal,
    };
  }

  // Smooth differential forward cruise with proportional heading tracking
  const approachScale = distToGoal < 0.65 ? Math.max(0.28, distToGoal / 0.65) : 1.0;
  const turnDamp = Math.max(0.35, 1 - absErr / 55);
  const base = 0.72 * approachScale * turnDamp;
  const steer = Math.max(-0.55, Math.min(0.55, errDeg / 42));

  const rawLeft = base - steer;
  const rawRight = base + steer;
  return {
    left: compensateDeadband(rawLeft, minStartPwm),
    right: compensateDeadband(rawRight, minStartPwm),
    arrived: false,
    needsReplan,
    distanceToGoalM: distToGoal,
  };
}
