import type { PlatformKind } from '../../schema/kinds/platforms';
import type { PartSpec } from '../partsCatalog';

/**
 * Lane A of the parts expansion (platforms and new infrastructure); see docs/PARTS_BUILD_PLAN.md. Only lane A edits this file.
 * One `PartSpec` per kind in `PLATFORM_KINDS`, built with the helpers in `./helpers` (`spec`, `modulePins`, `P`, `GND`,
 * `lead`) from the geometry in `./platformsGeometry`, the same way `partsCatalogExtra.ts` builds the extended library.
 * Sources and the numbers not checked against a source go in docs/05_COMPONENT_REFERENCE.md, "Expansion lane A".
 */
export const PLATFORM_PARTS: Record<PlatformKind, PartSpec> = {};
