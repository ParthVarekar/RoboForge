import { describe, expect, it } from 'vitest';
import { INPUT_PARTS } from '../../../catalog/expansion/inputs';
import { PARTS_CATALOG } from '../../../catalog/partsCatalog';
import { INPUT_KINDS } from '../../../schema/kinds/inputs';
import { PART_BUILDERS } from '../../../viewport/parts';
import type { ComponentKind } from '../../../schema/projectSchema';

// Lane D of the parts expansion (inputs, communication, logic and small drivers); see docs/PARTS_BUILD_PLAN.md. Only lane D edits this file.
describe('parts expansion, lane D: inputs, communication, logic and small drivers', () => {
  it('registers every lane kind once, in the catalog and with a 3D builder', () => {
    expect(Object.keys(INPUT_PARTS).sort()).toEqual([...INPUT_KINDS].sort());
    for (const kind of INPUT_KINDS as readonly ComponentKind[]) {
      expect(PARTS_CATALOG[kind], kind).toBe((INPUT_PARTS as Record<string, unknown>)[kind]);
      expect(PARTS_CATALOG[kind].kind, kind).toBe(kind);
      expect(typeof PART_BUILDERS[kind], kind).toBe('function');
    }
  });
});
