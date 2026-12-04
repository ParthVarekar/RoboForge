import type { SensorKind } from '../../../schema/kinds/sensors';
import type { PartBuilder } from '../types';
import {
  buildBno055,
  buildFc51IrObstacle,
  buildMpu9250,
  buildQmc5883l,
  buildVl53l1x,
} from './sensors/batch1';

/**
 * Lane C of the parts expansion (sensors and power modules); see docs/PARTS_BUILD_PLAN.md. Only lane C edits this file.
 * One builder per kind in `SENSOR_KINDS`. Split into batch modules under `./sensors/` to keep file sizes small.
 */
export const SENSOR_BUILDERS: Record<SensorKind, PartBuilder> = {
  // Batch 1
  fc51_ir_obstacle: buildFc51IrObstacle,
  vl53l1x: buildVl53l1x,
  bno055: buildBno055,
  mpu9250: buildMpu9250,
  qmc5883l: buildQmc5883l,
};
