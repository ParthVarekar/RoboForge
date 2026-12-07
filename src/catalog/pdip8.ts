import { MM } from './boardGeometry';
import type { PartSpec, PinRole } from './partsCatalog';
import type { Vec3 } from '../schema/projectSchema';

const atmel = { manufacturer: 'Microchip', revision: '2586Q · 8P3 Rev B', datasheet: 'https://ww1.microchip.com/downloads/en/DeviceDoc/atmel-2586-avr-8-bit-microcontroller-attiny25-attiny45-attiny85_datasheet.pdf', accessedOn: '2026-12-07' };
const tiTimer = { manufacturer: 'Texas Instruments', revision: 'SLFS022K · P', datasheet: 'https://www.ti.com/lit/ds/symlink/ne555.pdf', accessedOn: '2026-12-07' };
const tiAmp = { manufacturer: 'Texas Instruments', revision: 'SLOS068AB · P', datasheet: 'https://www.ti.com/lit/ds/symlink/lm358.pdf', accessedOn: '2026-12-07' };

// Millimetres. Atmel drawing 8P3 uses nominal dimensions. TI R-PDIP-T8 uses
// midpoints of the drawing tolerances where no nominal is specified.
const avr = { width: 6.35, length: 9.271, bodyHeight: 3.302, leadLength: 3.302, leadWidth: 0.4572, leadThickness: 0.254 };
const ti = { width: 6.35, length: 9.59, bodyHeight: 3.3, leadLength: 3.19, leadWidth: 0.457, leadThickness: 0.254 };
const standard = { rowWidth: 7.62, pitch: 2.54, clearance: 0.4 };
export const PDIP8_KINDS = ['attiny25_pdip', 'attiny45_pdip', 'attiny85_pdip', 'ne555p', 'lm358p'] as const;
type Kind = typeof PDIP8_KINDS[number];

type Chip = { name: string; mpn: string; shortName: string; category: PartSpec['category']; description: string; source: NonNullable<PartSpec['variantSource']>; package: typeof avr; pins: readonly string[]; supply: number };
const avrPinout = ['PB5_RESET', 'PB3', 'PB4', 'GND', 'PB0', 'PB1', 'PB2', 'VCC'];
const tiny = (series: number, flash: number): Chip => ({
  name: `Microchip ATtiny${series}-20PU`, mpn: `ATtiny${series}-20PU`, shortName: `ATtiny${series} PDIP`, category: 'Controllers',
  description: `8-pin AVR with ${flash} KB program flash and a 2.7–5.5 V operating supply. Workbench wiring and pinout.`,
  source: atmel, package: avr, pins: avrPinout, supply: 5.5,
});
const chips: Record<Kind, Chip> = {
  attiny25_pdip: tiny(25, 2), attiny45_pdip: tiny(45, 4), attiny85_pdip: tiny(85, 8),
  ne555p: {
    name: 'Texas Instruments NE555P Precision Timer', mpn: 'NE555P', shortName: 'NE555P', category: 'Passives',
    description: '8-pin bipolar 555 timer with a 4.5–16 V operating supply. Workbench wiring and pinout.',
    source: tiTimer, package: ti, supply: 16,
    pins: ['GND', 'TRIG', 'OUT', 'RESET', 'CONT', 'THRES', 'DISCH', 'VCC'],
  },
  lm358p: {
    name: 'Texas Instruments LM358P Dual Op Amp', mpn: 'LM358P', shortName: 'LM358P', category: 'Passives',
    description: '8-pin dual operational amplifier with a 3–30 V total supply range. Workbench wiring and pinout.',
    source: tiAmp, package: ti, supply: 30,
    pins: ['OUT1', 'IN1_NEG', 'IN1_POS', 'V_MINUS', 'IN2_POS', 'IN2_NEG', 'OUT2', 'V_PLUS'],
  },
};

export function pdip8Geometry(kind: Kind) {
  return { ...chips[kind].package, ...standard };
}

export function pdip8PinPosition(index: number): Vec3 {
  const west = index < 4;
  return [(west ? -1 : 1) * standard.rowWidth * MM / 2, 0, ((west ? index : 7 - index) - 1.5) * standard.pitch * MM];
}

export const PDIP8_PARTS = Object.fromEntries(PDIP8_KINDS.map((kind): [Kind, PartSpec] => {
  const chip = chips[kind];
  const pkg = pdip8Geometry(kind);
  return [kind, {
    kind, name: chip.name, mpn: chip.mpn, shortName: chip.shortName, description: chip.description, category: chip.category,
    massGrams: null, unitPriceUsd: null, variantSource: chip.source,
    idleCurrentMa: null, peakCurrentMa: null, simulated: false,
    sizeCm: [(pkg.rowWidth + pkg.leadThickness) * MM, (pkg.leadLength + pkg.clearance + pkg.bodyHeight) * MM, pkg.length * MM],
    defaultColor: '#262629', roboforgePartId: kind,
    pins: chip.pins.map((id, index) => {
      const supply = id === 'VCC' || id === 'V_PLUS';
      const role: PinRole = id === 'GND' ? 'gnd' : supply ? 'power_in' : 'passive';
      return {
        id, label: `${index + 1} · ${id === 'PB5_RESET' ? 'PB5 / RESET' : id}`,
        localPos: pdip8PinPosition(index), dir: [0, -1, 0], contact: 'lead', role,
        ...(supply ? { maxVoltage: chip.supply } : {}),
      };
    }),
  }];
})) as Record<Kind, PartSpec>;
