import type { PlatformKind } from '../../../schema/kinds/platforms';
import type { OutputKind } from '../../../schema/kinds/outputs';
import type { SensorKind } from '../../../schema/kinds/sensors';
import type { InputKind } from '../../../schema/kinds/inputs';
import type { Output2Kind } from '../../../schema/kinds/outputs2';
import type { PartBuilder } from '../types';
import { PLATFORM_BUILDERS } from './platforms';
import { OUTPUT_BUILDERS } from './outputs';
import { SENSOR_BUILDERS } from './sensors';
import { INPUT_BUILDERS } from './inputs';
import { OUTPUT2_BUILDERS } from './outputs2';

/** The four lanes' 3D builders (docs/PARTS_BUILD_PLAN.md) and lane B's second half (`./outputs2.ts`), spread into `PART_BUILDERS`. */
export const EXPANSION_BUILDERS: Record<PlatformKind | OutputKind | SensorKind | InputKind | Output2Kind, PartBuilder> = {
  ...PLATFORM_BUILDERS,
  ...OUTPUT_BUILDERS,
  ...SENSOR_BUILDERS,
  ...INPUT_BUILDERS,
  ...OUTPUT2_BUILDERS,
};
