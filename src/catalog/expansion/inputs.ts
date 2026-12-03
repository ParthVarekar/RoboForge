import type { InputKind } from '../../schema/kinds/inputs';
import type { PartSpec } from '../partsCatalog';

/**
 * Lane D of the parts expansion (inputs, communication, logic and small drivers); see docs/PARTS_BUILD_PLAN.md. Only lane D edits this file.
 * One `PartSpec` per kind in `INPUT_KINDS`, built with the helpers in `./helpers` (`spec`, `modulePins`, `P`, `GND`,
 * `lead`) from the geometry in `./inputsGeometry`, the same way `partsCatalogExtra.ts` builds the extended library.
 * Sources and the numbers not checked against a source go in docs/05_COMPONENT_REFERENCE.md, "Expansion lane D".
 */
export const INPUT_PARTS: Record<InputKind, PartSpec> = {};
