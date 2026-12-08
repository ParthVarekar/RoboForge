import { describe, expect, it } from 'vitest';
import { getArenaTemplate } from '../../catalog/arenaPresets';
import { DEFAULT_FAULTS } from '../../catalog/presets';
import type { ArenaConfig, ArenaObstacle } from '../../schema/projectSchema';
import { ArenaPhysicsEngine } from '../arenaPhysics';
import {
  computeGoalDriveCommand,
  getDefaultStartAndGoal,
  planArenaPath,
  snapToClearPoint,
  type Point2D,
} from '../goalNavigator';

function simulateGoalRun(
  config: ArenaConfig,
  obstacles: ArenaObstacle[],
  customGoal?: Point2D,
  maxSimSec = 45,
) {
  const physics = new ArenaPhysicsEngine(650, obstacles, DEFAULT_FAULTS, config);
  const defaults = getDefaultStartAndGoal(config, obstacles);
  const goal = customGoal ? snapToClearPoint(customGoal, config, obstacles) : defaults.goal;
  let path = planArenaPath(defaults.start, goal, config, obstacles);

  const dt = 1 / 60;
  let arrived = false;
  let replanCooldown = 0;

  for (let s = 0; s < maxSimSec * 60; s += 1) {
    const tel = physics.getTelemetry();
    const cmd = computeGoalDriveCommand(
      tel.x,
      tel.z,
      physics.getRawYawDeg(),
      path,
      goal,
      DEFAULT_FAULTS.minStartPwm,
      tel.ultrasonicCm,
    );
    if (cmd.arrived) {
      arrived = true;
      physics.step(dt, 0, 0);
      break;
    }
    if (cmd.needsReplan && replanCooldown <= 0) {
      path = planArenaPath([tel.x, tel.z], goal, config, obstacles);
      replanCooldown = 25;
    }
    if (replanCooldown > 0) replanCooldown -= 1;
    physics.step(dt, cmd.left, cmd.right);
  }

  return {
    arrived,
    telemetry: physics.getTelemetry(),
    grid: physics.getOccupancyGrid(),
    start: defaults.start,
    goal,
    initialPath: path,
  };
}

describe('Mapping & Simulation Goal Navigator', () => {
  it('navigates the Indoor Lab around both demo bags from Start to Goal with zero collisions', () => {
    const tpl = getArenaTemplate('indoor_lab');
    const res = simulateGoalRun(tpl.config, tpl.obstacles, undefined, 25);

    expect(res.arrived).toBe(true);
    expect(res.telemetry.collisions).toBe(0);
    expect(Math.hypot(res.telemetry.x - res.goal[0], res.telemetry.z - res.goal[1])).toBeLessThanOrEqual(0.22);
    expect(res.grid.exploredPercent).toBeGreaterThan(20);
  });

  it('navigates the Warehouse Maze around interior partition walls, cone, and crates to the north-west Goal with zero collisions', () => {
    const tpl = getArenaTemplate('warehouse_maze');
    const res = simulateGoalRun(tpl.config, tpl.obstacles, undefined, 45);

    expect(res.arrived).toBe(true);
    expect(res.telemetry.collisions).toBe(0);
    expect(Math.hypot(res.telemetry.x - res.goal[0], res.telemetry.z - res.goal[1])).toBeLessThanOrEqual(0.22);
    expect(res.telemetry.pathLengthM).toBeGreaterThan(6.5);
  });

  it('navigates into the narrow north-east chamber of the Warehouse Maze when clicked as a custom Goal', () => {
    const tpl = getArenaTemplate('warehouse_maze');
    const res = simulateGoalRun(tpl.config, tpl.obstacles, [2.0, -2.5], 45);

    expect(res.arrived).toBe(true);
    expect(res.telemetry.collisions).toBe(0);
    expect(Math.hypot(res.telemetry.x - res.goal[0], res.telemetry.z - res.goal[1])).toBeLessThanOrEqual(0.22);
  });

  it('snaps a goal placed on top of a wall to clear space and drives there without colliding', () => {
    const tpl = getArenaTemplate('warehouse_maze');
    // Click directly on top of Pallet Crate A at [2.0, 2.2]
    const res = simulateGoalRun(tpl.config, tpl.obstacles, [2.0, 2.2], 20);

    expect(res.arrived).toBe(true);
    expect(res.telemetry.collisions).toBe(0);
    expect(Math.hypot(res.goal[0] - 2.0, res.goal[1] - 2.2)).toBeGreaterThan(0.35);
  });

  it('returns an empty path cleanly when the goal is completely enclosed by walls', () => {
    const cfg: ArenaConfig = {
      environment: 'sandbox_open',
      widthM: 6,
      lengthM: 6,
      wallHeightM: 0.8,
      enclosed: true,
    };
    const sealedBox: ArenaObstacle[] = [
      { id: 'w1', kind: 'wall', label: 'Seal', position: [0, 0, 0], size: [6.0, 0.8, 0.2], color: '#475569', rotationY: 0 },
    ];
    const path = planArenaPath([0, 2.0], [0, -2.0], cfg, sealedBox);
    expect(path).toEqual([]);
  });

  it('routes cleanly through the open center of a Drone Gate while avoiding side posts', () => {
    const cfg: ArenaConfig = {
      environment: 'sandbox_open',
      widthM: 6,
      lengthM: 6,
      wallHeightM: 0.4,
      enclosed: true,
    };
    const gate: ArenaObstacle[] = [
      { id: 'g1', kind: 'gate', label: 'Center Gate', position: [0, 0, 0], size: [2.0, 1.8, 0.2], color: '#06b6d4', rotationY: 0 },
    ];
    const res = simulateGoalRun(cfg, gate, [0, -2.0], 20);
    expect(res.arrived).toBe(true);
    expect(res.telemetry.collisions).toBe(0);
  });
});
