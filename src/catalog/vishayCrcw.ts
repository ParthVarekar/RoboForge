import { MM } from './boardGeometry';
import type { PartSpec } from './partsCatalog';
import type { Vec3 } from '../schema/projectSchema';

// Vishay 20035, 14-Apr-2026. Standard-mode ratings (pp. 1–2), ET1 ordering (p. 3),
// and nominal package dimensions and mass (p. 11). T1 is under the body, T2 is above it.
export const CRCW_PACKAGES = {
  '0603': { length: 1.55, width: 0.85, height: 0.45, t1: 0.30, t2: 0.30, massMg: 2, watts: 0.10, voltage: 75 },
  '0805': { length: 2.00, width: 1.25, height: 0.50, t1: 0.30, t2: 0.30, massMg: 5.5, watts: 0.125, voltage: 150 },
  '1206': { length: 3.20, width: 1.60, height: 0.55, t1: 0.45, t2: 0.40, massMg: 10, watts: 0.25, voltage: 200 },
} as const;

type CrcwPackage = keyof typeof CRCW_PACKAGES;
export type CrcwKind = `vishay_crcw${CrcwPackage}${string}`;

const source = {
  manufacturer: 'Vishay',
  revision: '20035 · 2026-04-14',
  datasheet: 'https://www.vishay.com/docs/20035/dcrcwe3.pdf',
  accessedOn: '2026-12-07',
};

// Vishay 28372, E96 table. Work in tenths of an ohm to avoid decimal artifacts
// in the manufacturer ordering code at the lower end of the range.
export const E96_TENTHS = [
  100, 102, 105, 107, 110, 113, 115, 118, 121, 124, 127, 130,
  133, 137, 140, 143, 147, 150, 154, 158, 162, 165, 169, 174,
  178, 182, 187, 191, 196, 200, 205, 210, 215, 221, 226, 232,
  237, 243, 249, 255, 261, 267, 274, 280, 287, 294, 301, 309,
  316, 324, 332, 340, 348, 357, 365, 374, 383, 392, 402, 412,
  422, 432, 442, 453, 464, 475, 487, 499, 511, 523, 536, 549,
  562, 576, 590, 604, 619, 634, 649, 665, 681, 698, 715, 732,
  750, 768, 787, 806, 825, 845, 866, 887, 909, 931, 953, 976,
];
const tenthsOfOhm = [1, 10, 100, 1_000, 10_000].flatMap((scale) => E96_TENTHS.map((value) => value * scale));
tenthsOfOhm.push(10_000_000);

export function resistanceCode(tenths: number): string {
  const [divisor, letter] = tenths >= 10_000_000 ? [10_000_000, 'M'] as const
    : tenths >= 10_000 ? [10_000, 'K'] as const
    : [10, 'R'] as const;
  const [integer, fraction = ''] = (tenths / divisor).toString().split('.');
  return `${integer}${letter}${fraction}`.padEnd(4, '0');
}

interface CrcwVariant {
  kind: CrcwKind;
  packageCode: CrcwPackage;
  mpn: string;
  ohms: number;
}

export const CRCW_VARIANTS: readonly CrcwVariant[] = (Object.keys(CRCW_PACKAGES) as CrcwPackage[]).flatMap((packageCode) =>
  tenthsOfOhm.map((tenths) => {
    const mpn = `CRCW${packageCode}${resistanceCode(tenths)}FKEA`;
    const kind: CrcwKind = `vishay_crcw${packageCode}${mpn.slice(8).toLowerCase()}`;
    return { kind, packageCode, mpn, ohms: tenths / 10 };
  }),
);

const variantsByKind = new Map<string, CrcwVariant>(CRCW_VARIANTS.map((variant) => [variant.kind, variant]));
export const CRCW_KINDS = CRCW_VARIANTS.map(({ kind }) => kind);

export function getCrcwVariant(kind: string): CrcwVariant | undefined {
  return variantsByKind.get(kind);
}

export function resistanceLabel(ohms: number): string {
  if (ohms >= 1_000_000) return `${ohms / 1_000_000} MΩ`;
  if (ohms >= 1_000) return `${ohms / 1_000} kΩ`;
  return `${ohms} Ω`;
}

export function crcwCatalog(): Record<CrcwKind, PartSpec> {
  return Object.fromEntries(CRCW_VARIANTS.map(({ kind, packageCode, mpn, ohms }): [CrcwKind, PartSpec] => {
    const pkg = CRCW_PACKAGES[packageCode];
    const label = resistanceLabel(ohms);
    const topContactX = (pkg.length - pkg.t2) * MM / 2;
    const pins = ['A', 'B'].map((id, index) => ({
      id, label: `Terminal ${id}`, role: 'passive' as const, contact: 'lead' as const,
      localPos: [index === 0 ? -topContactX : topContactX, pkg.height * MM, 0] as Vec3,
      pickScale: topContactX / 0.16,
    }));
    return [kind, {
      kind,
      name: `Vishay ${mpn} · ${label}`,
      mpn,
      shortName: `${packageCode} ${label} Resistor`,
      category: 'Passives',
      description: `${packageCode} thick-film chip resistor, ±1%, ±100 ppm/K. Standard mode: ${pkg.watts} W at 70 °C, ${pkg.voltage} V ceiling. Surface-mount solder terminals.`,
      massGrams: pkg.massMg / 1_000,
      unitPriceUsd: null,
      variantSource: source,
      simulated: true,
      idleCurrentMa: 0,
      peakCurrentMa: null,
      sizeCm: [pkg.length * MM, pkg.height * MM, pkg.width * MM],
      defaultColor: '#24262b',
      roboforgePartId: kind,
      pins,
    }];
  })) as Record<CrcwKind, PartSpec>;
}
