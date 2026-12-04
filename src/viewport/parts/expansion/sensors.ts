import type { SensorKind } from '../../../schema/kinds/sensors';
import type { PartBuilder } from '../types';

/**
 * Lane C of the parts expansion (sensors and power modules); see docs/PARTS_BUILD_PLAN.md. Only lane C edits this file.
 * One builder per kind in `SENSOR_KINDS`. Build on `moduleBoard` (`../moduleKit`) and the kit packages; put packages this
 * lane adds in `viewport/kit/expansion/sensors.ts`. If this file grows past about 1500 lines, split it into files under
 * `viewport/parts/expansion/sensors/` and spread them in here.
 */
export const SENSOR_BUILDERS: Record<SensorKind, PartBuilder> = {};
