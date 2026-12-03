import { describe, expect, it } from 'vitest';
import { OUTPUT_PARTS } from '../../../catalog/expansion/outputs';
import { PARTS_CATALOG } from '../../../catalog/partsCatalog';
import { OUTPUT_KINDS } from '../../../schema/kinds/outputs';
import { PART_BUILDERS } from '../../../viewport/parts';
import type { ComponentKind } from '../../../schema/projectSchema';

// Lane B of the parts expansion (outputs, motion and simulation); see docs/PARTS_BUILD_PLAN.md. Only lane B edits this file.
describe('parts expansion, lane B: outputs, motion and simulation', () => {
  it('registers every lane kind once, in the catalog and with a 3D builder', () => {
    expect(Object.keys(OUTPUT_PARTS).sort()).toEqual([...OUTPUT_KINDS].sort());
    for (const kind of OUTPUT_KINDS as readonly ComponentKind[]) {
      expect(PARTS_CATALOG[kind], kind).toBe((OUTPUT_PARTS as Record<string, unknown>)[kind]);
      expect(PARTS_CATALOG[kind].kind, kind).toBe(kind);
      expect(typeof PART_BUILDERS[kind], kind).toBe('function');
    }
  });
});
