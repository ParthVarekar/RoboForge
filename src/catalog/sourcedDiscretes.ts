import { MM } from './boardGeometry';
import type { PartSpec, PinSpec } from './partsCatalog';

const capacitors = {
  kemet_r82dc3100aa50k: {
    mpn: 'R82DC3100AA50K', manufacturer: 'KEMET', name: '100 nF Polyester Film Capacitor', package: 'film',
    body: [7.2, 6.5, 2.5], spacing: 5, leadDiameter: 0.5, leads: [4, 4], color: '#a03f38', mass: null,
    rating: '100 nF ±10%, 63 V DC or 40 V AC', revision: 'R82 · straight 4 mm leads', datasheet: 'https://content.kemet.com/datasheets/KEM_F3101_R82.pdf',
  },
  avx_taja106k016rnj: {
    mpn: 'TAJA106K016RNJ', manufacturer: 'KYOCERA AVX', name: '10 µF Tantalum Capacitor', package: 'tantalum',
    body: [3.2, 1.6, 1.6], spacing: 2.4, leadDiameter: 0, leads: [0, 0], color: '#d2a764', mass: null,
    rating: '10 µF ±10%, 16 V DC at up to 85 °C', revision: 'TAJ · Case A (3216-18)', datasheet: 'https://datasheets.kyocera-avx.com/TAJ.pdf',
  },
  panasonic_eeufc1e471: {
    mpn: 'EEUFC1E471', manufacturer: 'Panasonic', name: '470 µF Aluminum Electrolytic Capacitor', package: 'radial',
    body: [10, 16, 10], spacing: 5, leadDiameter: 0.6, leads: [3, 3], color: '#232d31', mass: 2.01,
    rating: '470 µF ±20%, 25 V DC', revision: 'FC-A · unformed leads', datasheet: 'https://industrial.panasonic.com/ww/products/pt/aluminum-cap-lead/models/EEUFC1E471',
  },
  panasonic_eeufc1e102: {
    mpn: 'EEUFC1E102', manufacturer: 'Panasonic', name: '1000 µF Aluminum Electrolytic Capacitor', package: 'radial',
    body: [12.5, 20, 12.5], spacing: 5, leadDiameter: 0.6, leads: [3, 3], color: '#232d31', mass: 3.93,
    rating: '1000 µF ±20%, 25 V DC', revision: 'FC-A · unformed leads', datasheet: 'https://industrial.panasonic.com/ww/products/pt/aluminum-cap-lead/models/EEUFC1E102',
  },
} as const;

type CapacitorKind = keyof typeof capacitors;
type RectifierKind = `mcc_1n400${1 | 2 | 3 | 4 | 5 | 6 | 7}tp`;
const rectifiers = ([1, 2, 3, 4, 5, 6, 7] as const).map((n): RectifierKind => `mcc_1n400${n}tp`);
export const SOURCED_DISCRETE_KINDS = [...Object.keys(capacitors) as CapacitorKind[], ...rectifiers];
export const getSourcedCapacitor = (kind: string) => Object.hasOwn(capacitors, kind) ? capacitors[kind as CapacitorKind] : undefined;

// DO-41 values inside the stated tolerance envelope, with the published minimum unformed lead length.
export const MCC_DO41 = { body: 4.65, diameter: 2.35, span: 55.45, leadDiameter: 0.80 };

const sourceDate = '2026-12-07';
const constant = { unitPriceUsd: null, peakCurrentMa: null, idleCurrentMa: null, simulated: false };

export function sourcedDiscreteCatalog(): Record<typeof SOURCED_DISCRETE_KINDS[number], PartSpec> {
  const capacitorEntries = (Object.keys(capacitors) as CapacitorKind[]).map((kind): [CapacitorKind, PartSpec] => {
    const part = capacitors[kind];
    const polar = part.package !== 'film';
    const polarLabel = ['Positive', 'Negative'];
    const mount = part.leads[0] * MM;
    const pins: PinSpec[] = (polar ? ['POS', 'NEG'] : ['A', 'B']).map((id, index) => ({
      id, label: polar ? polarLabel[index]! : `Terminal ${id}`, role: polar ? (index === 0 ? 'cap_pos' : 'cap_neg') : 'passive', contact: 'lead',
      localPos: [(index === 0 ? -1 : 1) * part.spacing * MM / 2, mount - part.leads[index]! * MM, 0],
      dir: [0, part.package === 'tantalum' ? 1 : -1, 0], pickScale: part.spacing * MM / 0.32,
    }));
    return [kind, { ...constant, kind, mpn: part.mpn, name: `${part.manufacturer} ${part.mpn} · ${part.name}`, shortName: part.name,
      category: 'Passives', description: `${part.rating}. ${polar ? 'Polarized.' : 'Nonpolar.'}${part.package === 'radial' ? ' Shown with trimmed leads.' : ''}`, massGrams: part.mass,
      variantSource: { manufacturer: part.manufacturer, revision: part.revision, datasheet: part.datasheet, accessedOn: sourceDate },
      sizeCm: [part.body[0] * MM, part.body[1] * MM + mount, part.body[2] * MM], defaultColor: part.color, roboforgePartId: kind, pins }];
  });
  const diodeEntries = rectifiers.map((kind, index): [RectifierKind, PartSpec] => {
    const mpn = `1N400${index + 1}-TP`;
    const voltage = [50, 100, 200, 400, 600, 800, 1000][index]!;
    const { span, diameter, leadDiameter } = MCC_DO41;
    const pins: PinSpec[] = ['A', 'K'].map((id, pin) => ({ id, label: pin === 0 ? 'Anode' : 'Cathode', role: 'passive', contact: 'lead',
      localPos: [(pin === 0 ? -1 : 1) * (span - leadDiameter) * MM / 2, (diameter + leadDiameter) * MM / 2, 0] }));
    return [kind, { ...constant, kind, mpn, name: `MCC ${mpn} · Rectifier Diode`, shortName: `${mpn} Rectifier Diode`, category: 'Passives',
      description: `Axial DO-41 rectifier, ${voltage} V reverse rating and 1 A average forward rating at 75 °C ambient under the datasheet conditions.`,
      massGrams: null, defaultColor: '#212124', roboforgePartId: kind, sizeCm: [span * MM, diameter * MM, diameter * MM], pins,
      variantSource: { manufacturer: 'Micro Commercial Components', revision: 'Rev. 3-1 · 2019-01-01 · DO-41', accessedOn: sourceDate,
        datasheet: 'https://www.mouser.com/datasheet/2/258/1N4001_7e1N4007_DO_41__V1-1825050.pdf' } }];
  });
  return Object.fromEntries([...capacitorEntries, ...diodeEntries]) as Record<typeof SOURCED_DISCRETE_KINDS[number], PartSpec>;
}
