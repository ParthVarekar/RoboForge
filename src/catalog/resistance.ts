import type { ComponentInstance, ComponentKind } from '../schema/projectSchema';
import { getCrcwVariant } from './vishayCrcw';
import { getAxialVariant } from './vishayAxial';

const nominal: Partial<Record<ComponentKind, number>> = { resistor_10k: 10_000, resistor_220_330: 220 };

export function nominalResistance(kind: ComponentKind): number | undefined {
  return nominal[kind] ?? getCrcwVariant(kind)?.ohms ?? getAxialVariant(kind)?.ohms;
}

export function canEditResistance(kind: ComponentKind): boolean {
  return nominal[kind] !== undefined;
}

export function resistanceOhms(part: ComponentInstance): number | undefined {
  return (canEditResistance(part.kind) ? part.parameters?.resistanceOhms : undefined) ?? nominalResistance(part.kind);
}

/** Values with more than two significant digits are left unbanded in a four-band model. */
export function fourBandDigits(ohms: number): [number, number, number] | null {
  const multiplier = Math.floor(Math.log10(ohms)) - 1;
  const unit = 10 ** multiplier;
  const digits = Math.round(ohms / unit);
  if (digits < 10 || digits > 99 || Math.abs(digits * unit - ohms) > Number.EPSILON * 8 * ohms) return null;
  return [Math.floor(digits / 10), digits % 10, multiplier];
}
