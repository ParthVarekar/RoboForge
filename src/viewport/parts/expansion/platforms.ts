import type { PlatformKind } from '../../../schema/kinds/platforms';
import type { PartBuilder } from '../types';

/**
 * Lane A of the parts expansion (platforms and new infrastructure); see docs/PARTS_BUILD_PLAN.md. Only lane A edits this file.
 * One builder per kind in `PLATFORM_KINDS`. Build on `moduleBoard` (`../moduleKit`) and the kit packages; put packages this
 * lane adds in `viewport/kit/expansion/platforms.ts`. If this file grows past about 1500 lines, split it into files under
 * `viewport/parts/expansion/platforms/` and spread them in here.
 */
export const PLATFORM_BUILDERS: Record<PlatformKind, PartBuilder> = {};
