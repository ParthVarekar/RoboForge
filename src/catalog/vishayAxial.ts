import { MM } from './boardGeometry';
import type { PartSpec, PinSpec } from './partsCatalog';
import { E96_TENTHS, resistanceCode, resistanceLabel } from './vishayCrcw';

const ccfSource = { manufacturer: 'Vishay Dale', revision: '31068 · 2012-10-29', datasheet: 'https://www.vishay.com/docs/31068/ccf60.pdf', accessedOn: '2026-12-07' };
const acSource = { manufacturer: 'Vishay Draloric', revision: '28730 · 2024-12-05', datasheet: 'https://www.vishay.com/docs/28730/ac_ac-at_ac-ni.pdf', accessedOn: '2026-12-07' };

interface AxialSize { body: number; diameter: number; span: number; leadDiameter: number }
const ccf60: AxialSize = { body: 8.74, diameter: 3.53, span: 8.74 + 2 * 25.4, leadDiameter: 0.64 };

// Standard, straight axial AC series. Dimensions use the documented body envelope and lead span.
const cemented = [
  { model: 'AC01', min: 0.10, max: 2_400, body: 11, diameter: 4.3, span: 63, mass: 0.52, p70: 0.9, packaging: 'A1' },
  { model: 'AC03', min: 0.10, max: 5_100, body: 13, diameter: 4.8, span: 63, mass: 0.75, p70: 2.5, packaging: 'AC' },
  { model: 'AC04', min: 0.10, max: 6_800, body: 16.5, diameter: 5.5, span: 63, mass: 1.10, p70: 3.5, packaging: 'AC' },
  { model: 'AC05', min: 0.10, max: 10_000, body: 18, diameter: 7.5, span: 63, mass: 1.90, p70: 4.7, packaging: 'AC' },
  { model: 'AC07', min: 0.10, max: 15_000, body: 26, diameter: 7.5, span: 73, mass: 2.60, p70: 5.8, packaging: 'AC' },
  { model: 'AC10', min: 0.22, max: 27_000, body: 44, diameter: 8, span: 88, mass: 4.50, p70: 8.4, packaging: 'AB' },
] as const;
const e24 = [100, 110, 120, 130, 150, 160, 180, 200, 220, 240, 270, 300, 330, 360, 390, 430, 470, 510, 560, 620, 680, 750, 820, 910];

type AxialKind = `vishay_axial_${string}`;
interface AxialVariant {
  kind: AxialKind;
  mpn: string;
  model: string;
  ohms: number;
  size: AxialSize;
  mass: number | null;
  source: typeof ccfSource;
  p70: number;
  technology: 'metal film' | 'cemented wirewound';
}

const variants: AxialVariant[] = [];
for (const tenths of [...[1, 10, 100, 1_000, 10_000].flatMap((scale) => E96_TENTHS.map((value) => value * scale)), 10_000_000]) {
  const mpn = `CCF60${resistanceCode(tenths)}FKE36`;
  variants.push({ kind: `vishay_axial_${mpn.toLowerCase()}`, mpn, model: 'CCF60', ohms: tenths / 10,
    size: ccf60, mass: null, p70: 1, technology: 'metal film', source: ccfSource });
}
for (const model of cemented) {
  for (const exponent of [-3, -2, -1, 0, 1, 2]) {
    for (const significant of e24) {
      const ohms = Number(`${significant}e${exponent}`);
      if (ohms < model.min || ohms > model.max) continue;
      const orderCode = `${significant}${exponent < 0 ? exponent + 10 : exponent}`;
      const mpn = `${model.model}00000${orderCode}J${model.packaging}00`;
      variants.push({ kind: `vishay_axial_${mpn.toLowerCase()}`, model: model.model, mpn, ohms, p70: model.p70,
        size: { ...model, leadDiameter: 0.8 }, mass: model.mass, technology: 'cemented wirewound', source: acSource });
    }
  }
}

const variantsByKind = new Map<string, AxialVariant>(variants.map((variant) => [variant.kind, variant]));
export const AXIAL_KINDS = variants.map(({ kind }) => kind);
export const getAxialVariant = (kind: string) => variantsByKind.get(kind);

export const axialFinish = { 'metal film': '#bda56b', 'cemented wirewound': '#4b635e' };

export function axialCatalog(): Record<AxialKind, PartSpec> {
  return Object.fromEntries(variants.map(({ kind, mpn, model, ohms, size, mass, source, p70, technology }): [AxialKind, PartSpec] => {
    const label = resistanceLabel(ohms);
    const pins: PinSpec[] = ['A', 'B'].map((id, i) => ({
      id, label: `Terminal ${id}`, role: 'passive', contact: 'lead',
      localPos: [(i === 0 ? -1 : 1) * (size.span - size.leadDiameter) * MM / 2,
        (size.diameter + size.leadDiameter) * MM / 2, 0],
    }));
    return [kind, {
      kind, name: `Vishay ${mpn} · ${label}`, mpn, shortName: `${model} ${label} Resistor`, category: 'Passives',
      description: `Axial ${technology} resistor, ±${model === 'CCF60' ? 1 : 5}%, ${p70} W at 70 °C. Straight leads.`,
      massGrams: mass, unitPriceUsd: null, variantSource: source, simulated: true, idleCurrentMa: 0, peakCurrentMa: null,
      sizeCm: [size.span * MM, size.diameter * MM, size.diameter * MM], defaultColor: axialFinish[technology], roboforgePartId: kind, pins,
    }];
  })) as Record<AxialKind, PartSpec>;
}
