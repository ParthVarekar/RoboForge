import type { InputKind } from '../../../schema/kinds/inputs';
import type { PartBuilder } from '../types';
import { INPUT_BUILDERS_BATCH1_5 } from './inputs/batch1to5';
import { INPUT_BUILDERS_BATCH6_7 } from './inputs/batch6to7';
import { INPUT_BUILDERS_BATCH8_9 } from './inputs/batch8to9';

/**
 * Lane D of the parts expansion (inputs, communication, logic and small drivers); see docs/PARTS_BUILD_PLAN.md. Only lane D edits this file.
 * One builder per kind in `INPUT_KINDS`. Split into sub-files under `./inputs/` to keep each file under ~1500 lines.
 */
export const INPUT_BUILDERS: Record<InputKind, PartBuilder> = {
  ...INPUT_BUILDERS_BATCH1_5,
  ...INPUT_BUILDERS_BATCH6_7,
  ...INPUT_BUILDERS_BATCH8_9,
};
