import type { OutputKind } from '../../schema/kinds/outputs';
import type { PartSpec } from '../partsCatalog';

/**
 * Lane B of the parts expansion (outputs, motion and simulation); see docs/PARTS_BUILD_PLAN.md. Only lane B edits this file.
 * One `PartSpec` per kind in `OUTPUT_KINDS`, built with the helpers in `./helpers` (`spec`, `modulePins`, `P`, `GND`,
 * `lead`) from the geometry in `./outputsGeometry`, the same way `partsCatalogExtra.ts` builds the extended library.
 * Sources and the numbers not checked against a source go in docs/05_COMPONENT_REFERENCE.md, "Expansion lane B".
 */
export const OUTPUT_PARTS: Record<OutputKind, PartSpec> = {};
