/**
 * Lane B of the parts expansion (outputs, motion and simulation); see docs/PARTS_BUILD_PLAN.md. Only lane B edits this file.
 * Add each new part kind id here, in the order you build them. `ComponentKindSchema` (schema/projectSchema.ts) spreads
 * this list in, so no lane edits the shared schema.
 */
export const OUTPUT_KINDS = ['oled_sh1106_13'] as const;

export type OutputKind = (typeof OUTPUT_KINDS)[number];
