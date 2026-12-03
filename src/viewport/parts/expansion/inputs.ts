import type { InputKind } from '../../../schema/kinds/inputs';
import type { PartBuilder } from '../types';

/**
 * Lane D of the parts expansion (inputs, communication, logic and small drivers); see docs/PARTS_BUILD_PLAN.md. Only lane D edits this file.
 * One builder per kind in `INPUT_KINDS`. Build on `moduleBoard` (`../moduleKit`) and the kit packages; put packages this
 * lane adds in `viewport/kit/expansion/inputs.ts`. If this file grows past about 1500 lines, split it into files under
 * `viewport/parts/expansion/inputs/` and spread them in here.
 */
export const INPUT_BUILDERS: Record<InputKind, PartBuilder> = {};
