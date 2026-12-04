import { describe, expect, it } from 'vitest';
import { PLATFORM_PARTS } from '../../../catalog/expansion/platforms';
import { PARTS_CATALOG } from '../../../catalog/partsCatalog';
import { PLATFORM_KINDS } from '../../../schema/kinds/platforms';
import { PART_BUILDERS } from '../../../viewport/parts';
import type { ComponentKind } from '../../../schema/projectSchema';

// Lane A of the parts expansion (platforms and new infrastructure); see docs/PARTS_BUILD_PLAN.md. Only lane A edits this file.
describe('parts expansion, lane A: platforms and new infrastructure', () => {
  it('registers every lane kind once, in the catalog and with a 3D builder', () => {
    expect(Object.keys(PLATFORM_PARTS).sort()).toEqual([...PLATFORM_KINDS].sort());
    for (const kind of PLATFORM_KINDS as readonly ComponentKind[]) {
      expect(PARTS_CATALOG[kind], kind).toBe((PLATFORM_PARTS as Record<string, unknown>)[kind]);
      expect(PARTS_CATALOG[kind].kind, kind).toBe(kind);
      expect(typeof PART_BUILDERS[kind], kind).toBe('function');
    }
  });
});
