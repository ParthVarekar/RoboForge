import type { OutputKind } from '../../../schema/kinds/outputs';
import type { PartBuilder } from '../types';

/**
 * Lane B of the parts expansion (outputs, motion and simulation); see docs/PARTS_BUILD_PLAN.md. Only lane B edits this file.
 * One builder per kind in `OUTPUT_KINDS`. Build on `moduleBoard` (`../moduleKit`) and the kit packages; put packages this
 * lane adds in `viewport/kit/expansion/outputs.ts`. If this file grows past about 1500 lines, split it into files under
 * `viewport/parts/expansion/outputs/` and spread them in here.
 */
export const OUTPUT_BUILDERS: Record<OutputKind, PartBuilder> = {};
