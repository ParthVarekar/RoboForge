import { describe, expect, it } from 'vitest';
import { ARENA_TEMPLATES, getArenaTemplate } from '../../catalog/arenaPresets';
import { ARENA_WORLD_ORDER, TRACK_LINE_WIDTH_M, distanceToFloorLines, floorLinesFor, startPoseFor } from '../../catalog/arenaWorlds';
import { DEFAULT_FAULTS } from '../../catalog/presets';
import { ArenaConfigSchema, ArenaObstacleSchema, type ArenaObstacle } from '../../schema/projectSchema';
import { ArenaPhysicsEngine } from '../arenaPhysics';

// balanced motors: the default fault set pulls to one side on purpose
const faults = { ...DEFAULT_FAULTS, leftMotorScale: 1, rightMotorScale: 1, usNoiseCm: 0, gyroDriftDegPerSec: 0 };

function engineFor(env: (typeof ARENA_WORLD_ORDER)[number], obstacles?: ArenaObstacle[]): ArenaPhysicsEngine {
  const tpl = getArenaTemplate(env);
  return new ArenaPhysicsEngine(360, obstacles ?? tpl.obstacles, faults, tpl.config);
}

describe('arena worlds', () => {
  it('offers every world in the picker, each with a template', () => {
    expect(ARENA_WORLD_ORDER).toHaveLength(7);
    for (const env of ARENA_WORLD_ORDER) expect(ARENA_TEMPLATES.some((t) => t.id === env)).toBe(true);
  });

  it.each(ARENA_TEMPLATES.map((t) => [t.id, t] as const))('%s: valid layout, inside the arena, clear start', (_id, tpl) => {
    expect(ArenaConfigSchema.safeParse(tpl.config).success).toBe(true);
    const ids = new Set<string>();
    const start = startPoseFor(tpl.config);
    const halfW = tpl.config.widthM / 2;
    const halfL = tpl.config.lengthM / 2;
    expect(Math.abs(start.x)).toBeLessThan(halfW);
    expect(Math.abs(start.z)).toBeLessThan(halfL);
    for (const obs of tpl.obstacles) {
      expect(ArenaObstacleSchema.safeParse(obs).success, obs.id).toBe(true);
      expect(ids.has(obs.id), `duplicate id ${obs.id}`).toBe(false);
      ids.add(obs.id);
      expect(Math.abs(obs.position[0]), obs.id).toBeLessThanOrEqual(halfW);
      expect(Math.abs(obs.position[2]), obs.id).toBeLessThanOrEqual(halfL);
      // nothing within 0.3 m of the start pose (gates are open in the middle)
      if (obs.kind !== 'gate') {
        const reach = Math.max(obs.size[0], obs.size[2]) / 2 + 0.3;
        expect(Math.hypot(obs.position[0] - start.x, obs.position[2] - start.z), obs.id).toBeGreaterThan(reach);
      }
    }
  });

  it.each(ARENA_WORLD_ORDER.map((env) => [env]))('%s: the rover starts upright and drives forward', (env) => {
    const engine = engineFor(env);
    const before = engine.getTelemetry();
    for (let i = 0; i < 45; i += 1) engine.step(1 / 60, 0.7, 0.7);
    const after = engine.getTelemetry();
    expect(Number.isFinite(after.x) && Number.isFinite(after.z)).toBe(true);
    expect(after.z).toBeLessThan(before.z - 0.05);
    expect(Math.abs(after.yawDeg)).toBeLessThan(10);
    expect(after.elapsedSec).toBeGreaterThan(0.7);
  });
});

describe('line track', () => {
  const tpl = getArenaTemplate('line_track');

  it('starts the rover on the line, facing along it', () => {
    const lines = floorLinesFor(tpl.config);
    expect(lines).toHaveLength(1);
    const start = startPoseFor(tpl.config);
    expect(distanceToFloorLines(lines, start.x, start.z)).toBeLessThan(0.005);
    // 15 cm ahead, the line is still under the sensor
    expect(distanceToFloorLines(lines, start.x, start.z - 0.15)).toBeLessThan(TRACK_LINE_WIDTH_M / 2);
  });

  it('reads dark over the line and bright on the mat beside it', () => {
    const engine = engineFor('line_track');
    const onLine = engine.readFloorReflectance(0, 0.05);
    const beside = engine.readFloorReflectance(0.06, 0.05);
    expect(onLine).toBeLessThan(0.2);
    expect(beside).toBeGreaterThan(0.8);
  });

  it('has no floor lines in the other worlds', () => {
    for (const env of ARENA_WORLD_ORDER.filter((e) => e !== 'line_track')) {
      expect(floorLinesFor(getArenaTemplate(env).config)).toHaveLength(0);
    }
  });
});

describe('checkpoints', () => {
  const gate = (id: string, x: number, z: number, rotationY: number): ArenaObstacle => ({
    id, kind: 'gate', label: id, position: [x, 0, z], size: [1.4, 0.9, 0.12], color: '#f26b1d', rotationY,
  });

  it('counts a gate crossed at an angle once', () => {
    const engine = engineFor('sandbox_open', [gate('g1', 0, 1.2, 0.5)]);
    expect(engine.getTelemetry().checkpointsTotal).toBe(1);
    for (let i = 0; i < 1200 && engine.getTelemetry().z > 0.2; i += 1) engine.step(1 / 60, 0.7, 0.7);
    const tel = engine.getTelemetry();
    expect(tel.z).toBeLessThan(0.6);
    expect(tel.bagsPassed).toBe(1);
    expect(tel.collisions).toBe(0);
    expect(engine.getPassedCheckpointIds().has('g1')).toBe(true);
  });

  it('does not count driving past a gate outside its posts', () => {
    const engine = engineFor('sandbox_open', [gate('g_side', 2.2, 1.2, 0)]);
    for (let i = 0; i < 1200 && engine.getTelemetry().z > 0.2; i += 1) engine.step(1 / 60, 0.7, 0.7);
    expect(engine.getTelemetry().bagsPassed).toBe(0);
  });

  it('obstacle course: the rover passes the first checkpoint cleanly', () => {
    const engine = engineFor('obstacle_course');
    expect(engine.getTelemetry().checkpointsTotal).toBe(4);
    for (let i = 0; i < 900 && engine.getTelemetry().z > 2.6; i += 1) engine.step(1 / 60, 0.7, 0.7);
    const tel = engine.getTelemetry();
    expect(tel.z).toBeLessThan(2.7);
    expect(tel.bagsPassed).toBe(1);
    expect(tel.collisions).toBe(0);
  });

  it('resets the count with the vehicle', () => {
    const engine = engineFor('sandbox_open', [gate('g1', 0, 1.2, 0)]);
    for (let i = 0; i < 1200 && engine.getTelemetry().z > 0.2; i += 1) engine.step(1 / 60, 0.7, 0.7);
    expect(engine.getTelemetry().bagsPassed).toBe(1);
    engine.resetRover();
    expect(engine.getTelemetry().bagsPassed).toBe(0);
    expect(engine.getPassedCheckpointIds().size).toBe(0);
  });

  it('airfield: a drone climbs and flies through the first gate', () => {
    const engine = engineFor('drone_course');
    engine.setVehicleMode('drone');
    engine.resetRover();
    const total = engine.getTelemetry().checkpointsTotal;
    expect(total).toBeGreaterThanOrEqual(5);
    for (let i = 0; i < 60; i += 1) engine.stepDrone(1 / 60, { forward: 0, strafe: 0, climb: 0.7, yaw: 0, throttle: 0.7 });
    expect(engine.getTelemetry().altitudeM).toBeGreaterThan(0.6);
    for (let i = 0; i < 360 && engine.getTelemetry().bagsPassed === 0; i += 1) {
      engine.stepDrone(1 / 60, { forward: 0.8, strafe: 0, climb: 0, yaw: 0, throttle: 0.7 });
    }
    const tel = engine.getTelemetry();
    expect(tel.bagsPassed).toBe(1);
    expect(tel.collisions).toBe(0);
  });
});
