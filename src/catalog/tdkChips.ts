import { MM } from './boardGeometry';
import type { PartSpec, PinSpec } from './partsCatalog';

const mlccSource = { manufacturer: 'TDK', revision: 'C series · 2018-10-10', datasheet: 'https://media.digikey.com/pdf/Data%20Sheets/TDK%20PDFs/C_Series_Rev2018.pdf', accessedOn: '2026-12-07' };
const mlzSource = { manufacturer: 'TDK', revision: 'MLZ1608 commercial', datasheet: 'https://product.tdk.com/system/files/dam/doc/product/inductor/inductor/smd/catalog/inductor_commercial_decoupling_mlz1608_en.pdf', accessedOn: '2026-12-07' };

// A subset of the explicitly listed codes, covering each case size and dielectric from the reviewed catalog.
const capacitors = [
  'C0402C0G1C220J020BC', 'C0402X5R0J473M020BC', 'C0402X6S0J331K020BC', 'C0402X7R0J471K020BC',
  'C0603C0G1H010C030BA', 'C0603X5R1C224M030BC', 'C0603X6S1A154M030BC', 'C0603X7R1E102K030BA', 'C0603X7S0J224M030BC',
  'C1005C0G1H1R5B050BA', 'C1005X5R1E223K050BA', 'C1005X6S1C154M050BB', 'C1005X7R1H221K050BA', 'C1005X7S0J684K050BC',
  'C1608C0G1H221J080AA', 'C1608X5R1E474K080AC', 'C1608X6S1C335M080AC', 'C1608X7R1E684K080AB', 'C1608X7R1H104K080AA', 'C1608X7S0J475M080AC',
  'C2012C0G1H332J060AA', 'C2012X5R1E106M125AB', 'C2012X6S1C685M125AC', 'C2012X7R1E474M125AA', 'C2012X7S0J226M125AC',
  'C3216C0G1H472J060AA', 'C3216X5R1E475K160AA', 'C3216X6S1E475K085AB', 'C3216X7R1H105K160AB', 'C3216X7S0J336M160AC',
  'C3225C0G1H333K160AA', 'C3225X5R1C685K200AA', 'C3225X6S1H106M250AC', 'C3225X7R1E685M250AB', 'C3225X7S1H106M250AB',
  'C4532C0G1H224K320KA', 'C4532X5R1C226M230KA', 'C4532X6S0J107M280KC', 'C4532X7R1E475M200KA',
  'C5750X5R1C476M230KA', 'C5750X7R1H106K230KB',
];

// The chart fixes nominal L/W and specifies a minimum length for the terminal wrap.
const cases = {
  C0402: ['01005', 0.4, 0.2, 0.07], C0603: ['0201', 0.6, 0.3, 0.10], C1005: ['0402', 1, 0.5, 0.10],
  C1608: ['0603', 1.6, 0.8, 0.20], C2012: ['0805', 2, 1.25, 0.20], C3216: ['1206', 3.2, 1.6, 0.20],
  C3225: ['1210', 3.2, 2.5, 0.20], C4532: ['1812', 4.5, 3.2, 0.20], C5750: ['2220', 5.7, 5, 0.20],
} as const;
const voltages: Record<string, number> = { '0G': 4, '0J': 6.3, '1A': 10, '1C': 16, '1E': 25, '1V': 35, '1H': 50, '1N': 75 };
const tolerances: Record<string, string> = { B: '0.10 pF', C: '0.25 pF', D: '0.50 pF', F: '1%', G: '2%', J: '5%', K: '10%', M: '20%' };

const inductors = [
  ['DR10D', 0.1], ['DR22D', 0.22], ['DR47D', 0.47],
  ['A1R0W', 1], ['A1R5W', 1.5], ['A2R2W', 2.2], ['M3R3W', 3.3], ['M4R7W', 4.7],
  ['M6R8W', 6.8], ['M100W', 10], ['M150W', 15], ['M220W', 22],
  ['N1R0L', 1], ['N1R5L', 1.5], ['N2R2L', 2.2], ['N3R3L', 3.3], ['N4R7L', 4.7],
] as const;

type TdkChipKind = `tdk_chip_${string}`;
interface Chip {
  mpn: string;
  length: number;
  width: number;
  height: number;
  terminal: number;
  shortName: string;
  description: string;
  color: string;
  source: typeof mlccSource;
}

const chips: Chip[] = capacitors.map((mpn) => {
  const [eia, length, width, terminal] = cases[mpn.slice(0, 5) as keyof typeof cases];
  const dielectric = mpn.slice(5, 8);
  const voltage = voltages[mpn.slice(8, 10)];
  const capacitanceCode = mpn.slice(10, 13);
  const pF = capacitanceCode.includes('R') ? Number(capacitanceCode.replace('R', '.')) : Number(`${capacitanceCode.slice(0, 2)}e${capacitanceCode[2]}`);
  const capacitance = pF >= 1e6 ? `${pF / 1e6} µF` : pF >= 1e3 ? `${pF / 1e3} nF` : `${pF} pF`;
  const tolerance = tolerances[mpn[13]!];
  const height = Number(mpn.slice(14, 17)) / 100;
  return { mpn, length, width, height, terminal, shortName: `${eia} ${capacitance} MLCC`,
    description: `${eia} ${dielectric} ceramic capacitor, ${capacitance} ±${tolerance}, ${voltage} V DC.`, color: '#ac7854', source: mlccSource };
});
for (const [code, value] of inductors) {
  chips.push({ mpn: `MLZ1608${code}T000`, length: 1.6, width: 0.8, height: 0.8, terminal: 0.30,
    shortName: `0603 ${value} µH Inductor`, description: `MLZ1608 (0603) multilayer ferrite inductor, ${value} µH ±20%.`,
    color: '#3e4142', source: mlzSource });
}

const chipByKind = new Map(chips.map((chip): [TdkChipKind, Chip] => [`tdk_chip_${chip.mpn.toLowerCase()}`, chip]));
export const TDK_CHIP_KINDS = [...chipByKind.keys()];
export const getTdkChip = (kind: string) => chipByKind.get(kind as TdkChipKind);

export function tdkChipCatalog(): Record<TdkChipKind, PartSpec> {
  return Object.fromEntries([...chipByKind].map(([kind, chip]): [TdkChipKind, PartSpec] => {
    const topX = (chip.length - chip.terminal) * MM / 2;
    const pins: PinSpec[] = ['A', 'B'].map((id, index) => ({ id, label: `Terminal ${id}`, role: 'passive', contact: 'lead',
      localPos: [(index === 0 ? -1 : 1) * topX, chip.height * MM, 0], pickScale: topX / 0.16 }));
    return [kind, { kind, mpn: chip.mpn, name: `TDK ${chip.mpn} · ${chip.shortName}`, shortName: chip.shortName,
      category: 'Passives', description: chip.description, massGrams: null, unitPriceUsd: null, variantSource: chip.source,
      simulated: false, idleCurrentMa: null, peakCurrentMa: null, defaultColor: chip.color, roboforgePartId: kind,
      sizeCm: [chip.length * MM, chip.height * MM, chip.width * MM], pins }];
  })) as Record<TdkChipKind, PartSpec>;
}
