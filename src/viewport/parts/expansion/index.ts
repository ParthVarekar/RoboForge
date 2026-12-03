import type { PartBuilder } from '../types';
import { PLATFORM_BUILDERS } from './platforms';
import { OUTPUT_BUILDERS } from './outputs';
import { SENSOR_BUILDERS } from './sensors';
import { INPUT_BUILDERS } from './inputs';

/** The four lanes' 3D builders (docs/PARTS_BUILD_PLAN.md), spread into `PART_BUILDERS`. */
export const EXPANSION_BUILDERS: Record<string, PartBuilder> = {
  ...PLATFORM_BUILDERS,
  ...OUTPUT_BUILDERS,
  ...SENSOR_BUILDERS,
  ...INPUT_BUILDERS,
};
