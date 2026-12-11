import { z } from 'zod';
import { getPinSpec } from '../catalog/partsCatalog';
import { pinCapacity } from '../engine/pinCapacity';
import { canEditResistance, nominalResistance } from '../catalog/resistance';
import { CRCW_KINDS, getCrcwVariant } from '../catalog/vishayCrcw';
import { AXIAL_KINDS, getAxialVariant } from '../catalog/vishayAxial';
import { getTdkChip, TDK_CHIP_KINDS } from '../catalog/tdkChips';
import { SOURCED_DISCRETE_KINDS } from '../catalog/sourcedDiscretes';
import { PDIP8_KINDS } from '../catalog/pdip8';
import { LIBRARY_KINDS } from '../catalog/library';

// Keep schema validation compatible with the production script policy in every browser.
z.config({ jitless: true });
import { PLATFORM_KINDS } from './kinds/platforms';
import { OUTPUT_KINDS } from './kinds/outputs';
import { SENSOR_KINDS } from './kinds/sensors';
import { INPUT_KINDS } from './kinds/inputs';
import { OUTPUT2_KINDS } from './kinds/outputs2';

const coordinate = z.number().finite().min(-10_000).max(10_000);
const dimension = z.number().finite().positive().max(1_000);
const SizeSchema = z.tuple([dimension, dimension, dimension]);
const idSchema = z.string().min(1).max(160);
const labelSchema = z.string().min(1).max(250);
export const Vec3Schema = z.tuple([coordinate, coordinate, coordinate]);
export const MAX_PROJECT_FILE_BYTES = 4 * 1024 * 1024;

export const ComponentKindSchema = z.enum([
  'esp32_devkit',
  'drv8833',
  'mpu6050',
  'hcsr04',
  'dc_motor',
  'battery_2s',
  'lm2596_buck',
  'resistor_10k',
  'led_5mm',
  'cap_1000uf',
  'wire_splice',
  'esp32_cam',
  'chassis_2wd',
  'oled_ssd1306',
  'lcd1602_i2c',
  'lcd2004_i2c',
  'tactile_button',
  'frame_quad_5in',
  'brushless_2207',
  'fc_esc_stack',
  'battery_6s_lipo',
  'vtx_antenna',
  'cad_box',
  'cad_cylinder',
  'cad_standoff',
  'cad_plate',
  // extended parts library (catalog/partsCatalogExtra.ts)
  'servo_sg90',
  'servo_mg996r',
  'servo_fs90r',
  'dht22',
  'dht11',
  'gps_neo6m',
  'buzzer_active',
  'buzzer_passive',
  'relay_1ch',
  'line_tcrt5000',
  'ws2812_stick8',
  'l298n',
  'tb6612fng',
  'a4988',
  'mt3608_boost',
  'tp4056_charger',
  'ams1117_3v3',
  'battery_4aa',
  'rocker_switch',
  'arduino_nano',
  'arduino_uno',
  'arduino_mega',
  'arduino_leonardo',
  'rpi_pico',
  'hc05_bt',
  'nrf24l01',
  'rtc_ds3231',
  'microsd_module',
  'bme280',
  'vl53l0x',
  'pir_hcsr501',
  'joystick_ky023',
  'pot_10k',
  'max7219_matrix',
  'tm1637_4digit',
  'stepper_28byj48',
  'n20_motor',
  'diode_1n4007',
  'npn_2n2222',
  'mosfet_irlz44n',
  'cap_100nf',
  // the parts expansion lanes (docs/PARTS_BUILD_PLAN.md): each lane lists its ids in its own file in schema/kinds/
  ...PLATFORM_KINDS,
  ...OUTPUT_KINDS,
  ...SENSOR_KINDS,
  ...INPUT_KINDS,
  // lane B's second half, built by lane A in its own files (schema/kinds/outputs2.ts)
  ...OUTPUT2_KINDS,
  ...PDIP8_KINDS,
  'pca9685',
  ...CRCW_KINDS,
  ...AXIAL_KINDS,
  ...TDK_CHIP_KINDS,
  ...SOURCED_DISCRETE_KINDS,
  // the generated component library (catalog/library/)
  ...LIBRARY_KINDS,
]);

export const ComponentInstanceSchema = z.object({
  id: idSchema,
  kind: ComponentKindSchema,
  label: labelSchema,
  position: Vec3Schema,
  rotationY: coordinate,
  side: z.enum(['left', 'right', 'center']).optional(),
  color: z.string().max(64).optional(),
  sizeOverride: SizeSchema.optional(),
  parameters: z.object({ resistanceOhms: z.number().finite().min(1).max(10_000_000).optional() }).strict().optional(),
}).superRefine((part, context) => {
  if (part.parameters?.resistanceOhms !== undefined && !canEditResistance(part.kind)) {
    const message = nominalResistance(part.kind) === undefined
      ? 'Resistance can only be set on resistor parts.'
      : 'Choose the catalog variant with the required resistance.';
    context.addIssue({ code: 'custom', path: ['parameters', 'resistanceOhms'], message });
  }
  if (part.sizeOverride && (getCrcwVariant(part.kind) || getAxialVariant(part.kind) || getTdkChip(part.kind) || SOURCED_DISCRETE_KINDS.some((kind) => kind === part.kind))) {
    context.addIssue({ code: 'custom', path: ['sizeOverride'], message: 'Manufacturer package dimensions are fixed.' });
  }
});

export const WirePinRefSchema = z.object({
  componentId: idSchema,
  pinId: idSchema,
});

export const WireStyleSchema = z.enum(['routed', 'direct', 'arched']);

export const WireConnectionSchema = z.object({
  id: idSchema,
  from: WirePinRefSchema,
  to: WirePinRefSchema,
  color: z.string().min(1).max(64),
  style: WireStyleSchema.optional(),
  clearanceCm: z.number().min(0.1).max(6).optional(),
  waypoints: z.array(Vec3Schema).max(96).optional(),
});

export const ArenaObstacleKindSchema = z.enum([
  'bag',
  'box',
  'cone',
  'ramp',
  'wall',
  'tree',
  'gate',
  'pillar',
  'sphere',
  'cylinder',
  'shelf',
]);

export const ArenaObstacleSchema = z.object({
  id: idSchema,
  kind: ArenaObstacleKindSchema,
  label: labelSchema,
  position: Vec3Schema,
  size: SizeSchema,
  color: z.string().min(1).max(64),
  rotationY: coordinate.optional(),
});

export const ArenaEnvironmentSchema = z.enum([
  'indoor_lab',
  'forest_park',
  'warehouse_maze',
  'drone_course',
  'sandbox_open',
  'line_track',
  'obstacle_course',
]);

export const ArenaConfigSchema = z.object({
  environment: ArenaEnvironmentSchema,
  widthM: z.number().min(2).max(40),
  lengthM: z.number().min(2).max(40),
  wallHeightM: z.number().min(0).max(5),
  enclosed: z.boolean(),
});

export const TwinFaultConfigSchema = z.object({
  leftMotorScale: z.number().min(0).max(1.5),
  rightMotorScale: z.number().min(0).max(1.5),
  minStartPwm: z.number().min(0).max(240),
  gyroDriftDegPerSec: z.number().min(-15).max(15),
  floorFriction: z.number().min(0.05).max(1.5),
  usNoiseCm: z.number().min(0).max(10),
});

export const StudioProjectSchema = z.object({
  version: z.literal(1),
  name: labelSchema,
  description: z.string().max(8_192),
  components: z.array(ComponentInstanceSchema).max(1_000),
  wires: z.array(WireConnectionSchema).max(4_000),
  code: z.string().max(256 * 1024),
  obstacles: z.array(ArenaObstacleSchema).max(500),
  arena: ArenaConfigSchema.optional(),
  faults: TwinFaultConfigSchema,
  circuitProtection: z.boolean(),
});

export type Vec3 = z.infer<typeof Vec3Schema>;
export type ComponentKind = z.infer<typeof ComponentKindSchema>;
export type ComponentInstance = z.infer<typeof ComponentInstanceSchema>;
export type WirePinRef = z.infer<typeof WirePinRefSchema>;
export type WireStyle = z.infer<typeof WireStyleSchema>;
export type WireConnection = z.infer<typeof WireConnectionSchema>;
export type ArenaObstacleKind = z.infer<typeof ArenaObstacleKindSchema>;
export type ArenaObstacle = z.infer<typeof ArenaObstacleSchema>;
export type ArenaEnvironment = z.infer<typeof ArenaEnvironmentSchema>;
export type ArenaConfig = z.infer<typeof ArenaConfigSchema>;
export type TwinFaultConfig = z.infer<typeof TwinFaultConfigSchema>;
export type StudioProject = z.infer<typeof StudioProjectSchema>;

export const DEFAULT_ARENA_CONFIG: ArenaConfig = {
  environment: 'indoor_lab',
  widthM: 4.0,
  lengthM: 6.4,
  wallHeightM: 0.24,
  enclosed: true,
};

/**
 * Returns the resolved ArenaConfig for a project, falling back to DEFAULT_ARENA_CONFIG if absent.
 */
export function resolveArenaConfig(project: Pick<StudioProject, 'arena'>): ArenaConfig {
  return project.arena ?? DEFAULT_ARENA_CONFIG;
}

/**
 * Validates and parses an unknown JSON payload into a typed StudioProject.
 */
export function parseStudioProject(raw: unknown): StudioProject {
  validateProjectInput(raw);
  const result = StudioProjectSchema.safeParse(raw);
  if (!result.success) {
    const first = result.error.issues[0];
    throw new Error(first ? `${first.path.join('.') || 'Project'}: ${first.message}` : 'Invalid project data.');
  }
  validateProjectGraph(result.data);
  return result.data;
}

export function parseStudioProjectFile(text: string): StudioProject {
  if (text.length > MAX_PROJECT_FILE_BYTES || new TextEncoder().encode(text).byteLength > MAX_PROJECT_FILE_BYTES) {
    throw new Error('Project JSON exceeds the 4 MiB file limit.');
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Project file contains malformed JSON.');
  }
  return parseStudioProject(parsed);
}

function validateProjectInput(value: unknown): void {
  const visit = (node: unknown, depth: number): void => {
    if (!node || typeof node !== 'object') return;
    if (depth > 16) throw new Error('Project data is nested too deeply.');
    if (Array.isArray(node)) {
      if (node.length > 4_000) throw new Error('A project collection exceeds 4,000 entries.');
      for (const item of node) visit(item, depth + 1);
      return;
    }
    for (const [key, item] of Object.entries(node)) {
      if (key === '__proto__' || key === 'prototype' || key === 'constructor') {
        throw new Error('Project data contains an invalid object key.');
      }
      visit(item, depth + 1);
    }
  };
  visit(value, 0);
}

/** Check references and physical endpoint capacity independently of circuit fault diagnostics. */
export function validateProjectGraph(project: StudioProject): void {
  function indexRecords<T extends { id: string }>(records: readonly T[], type: string) {
    const index = new Map<string, T>();
    for (const record of records) {
      if (index.has(record.id)) throw new Error(`Duplicate ${type} ID: ${record.id}`);
      index.set(record.id, record);
    }
    return index;
  }
  const components = indexRecords(project.components, 'component');
  indexRecords(project.obstacles, 'obstacle');
  indexRecords(project.wires, 'wire');

  const endpoints = new Map<string, number>();
  const connections = new Set<string>();
  for (const wire of project.wires) {
    function registerEndpoint(ref: WirePinRef): string {
      const part = components.get(ref.componentId);
      if (!part) throw new Error(`Wire ${wire.id} references missing component ${ref.componentId}.`);
      if (!getPinSpec(part.kind, ref.pinId)) throw new Error(`Wire ${wire.id} references unknown pin ${part.id}/${ref.pinId}.`);
      const key = JSON.stringify([ref.componentId, ref.pinId]);
      endpoints.set(key, (endpoints.get(key) ?? 0) + 1);
      return key;
    }
    const from = registerEndpoint(wire.from);
    const to = registerEndpoint(wire.to);
    if (from === to) throw new Error(`Wire ${wire.id} connects a pin to itself.`);
    const edge = JSON.stringify(from < to ? [from, to] : [to, from]);
    if (connections.has(edge)) throw new Error(`Wire ${wire.id} duplicates another connection.`);
    connections.add(edge);
    for (const [key, ref] of [[from, wire.from], [to, wire.to]] as const) {
      const part = components.get(ref.componentId);
      if (part && (endpoints.get(key) ?? 0) > pinCapacity(part.kind, ref.pinId)) {
        throw new Error(`Wire ${wire.id} exceeds the jumper capacity of ${ref.componentId}/${ref.pinId}.`);
      }
    }
  }
}

/**
 * Serializes a StudioProject to formatted JSON after schema verification.
 */
export function serializeStudioProject(project: StudioProject): string {
  const validated = parseStudioProject(project);
  return JSON.stringify(validated, null, 2);
}
