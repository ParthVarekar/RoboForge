/**
 * Lane A of the parts expansion (platforms and new infrastructure); see docs/PARTS_BUILD_PLAN.md. Only lane A edits this file.
 * Add each new part kind id here, in the order you build them. `ComponentKindSchema` (schema/projectSchema.ts) spreads
 * this list in, so no lane edits the shared schema.
 */
export const PLATFORM_KINDS = ['breadboard_830', 'breadboard_400', 'mb102_breadboard_psu'] as const;

export type PlatformKind = (typeof PLATFORM_KINDS)[number];
