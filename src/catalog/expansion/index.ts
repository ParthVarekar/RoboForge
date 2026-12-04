import type { PlatformKind } from '../../schema/kinds/platforms';
import type { OutputKind } from '../../schema/kinds/outputs';
import type { SensorKind } from '../../schema/kinds/sensors';
import type { InputKind } from '../../schema/kinds/inputs';
import type { Output2Kind } from '../../schema/kinds/outputs2';
import type { PartSpec } from '../partsCatalog';
import { PLATFORM_PARTS } from './platforms';
import { OUTPUT_PARTS } from './outputs';
import { SENSOR_PARTS } from './sensors';
import { INPUT_PARTS } from './inputs';
import { OUTPUT2_PARTS } from './outputs2';

/**
 * The four lanes of the parts expansion (docs/PARTS_BUILD_PLAN.md), merged into `PARTS_CATALOG`, plus lane B's second
 * half, which lane A builds in its own files (`./outputs2.ts`). Each lane edits only its own file in this folder; this
 * file only spreads them in.
 */
export type ExpansionKind = PlatformKind | OutputKind | SensorKind | InputKind | Output2Kind;

export const EXPANSION_PARTS: Record<ExpansionKind, PartSpec> = {
  ...PLATFORM_PARTS,
  ...OUTPUT_PARTS,
  ...SENSOR_PARTS,
  ...INPUT_PARTS,
  ...OUTPUT2_PARTS,
};
