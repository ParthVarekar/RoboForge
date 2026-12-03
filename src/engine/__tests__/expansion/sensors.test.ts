import { describe, expect, it } from 'vitest';
import { SENSOR_PARTS } from '../../../catalog/expansion/sensors';
import { PARTS_CATALOG } from '../../../catalog/partsCatalog';
import { SENSOR_KINDS } from '../../../schema/kinds/sensors';
import { PART_BUILDERS } from '../../../viewport/parts';
import type { ComponentKind } from '../../../schema/projectSchema';

// Lane C of the parts expansion (sensors and power modules); see docs/PARTS_BUILD_PLAN.md. Only lane C edits this file.
describe('parts expansion, lane C: sensors and power modules', () => {
  it('registers every lane kind once, in the catalog and with a 3D builder', () => {
    expect(Object.keys(SENSOR_PARTS).sort()).toEqual([...SENSOR_KINDS].sort());
    for (const kind of SENSOR_KINDS as readonly ComponentKind[]) {
      expect(PARTS_CATALOG[kind], kind).toBe((SENSOR_PARTS as Record<string, unknown>)[kind]);
      expect(PARTS_CATALOG[kind].kind, kind).toBe(kind);
      expect(typeof PART_BUILDERS[kind], kind).toBe('function');
    }
  });
});
