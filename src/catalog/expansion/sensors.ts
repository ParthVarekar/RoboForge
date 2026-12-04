import type { SensorKind } from '../../schema/kinds/sensors';
import type { PartSpec } from '../partsCatalog';

/**
 * Lane C of the parts expansion (sensors and power modules); see docs/PARTS_BUILD_PLAN.md. Only lane C edits this file.
 * One `PartSpec` per kind in `SENSOR_KINDS`, built with the helpers in `./helpers` (`spec`, `modulePins`, `P`, `GND`,
 * `lead`) from the geometry in `./sensorsGeometry`, the same way `partsCatalogExtra.ts` builds the extended library.
 * Sources and the numbers not checked against a source go in docs/05_COMPONENT_REFERENCE.md, "Expansion lane C".
 */
export const SENSOR_PARTS: Record<SensorKind, PartSpec> = {};
