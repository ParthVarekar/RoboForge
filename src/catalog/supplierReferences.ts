import { PARTS_CATALOG } from './partsCatalog';
import type { ComponentReference, ReferenceCategory } from './componentDiscovery';
import digikey from './snapshots/digikeyKicad.json';
import thingsboard from './snapshots/thingsboardIot.json';

const sourceCategories: Record<string, ReferenceCategory> = {
  'Discrete Semiconductor Products': 'Semiconductors', 'Integrated Circuits (ICs)': 'Semiconductors',
  'Connectors, Interconnects': 'Connectors', 'Sensors, Transducers': 'Sensors', 'RF/IF and RFID': 'Communication',
  Optoelectronics: 'Displays', 'Circuit Protection': 'Protection', Switches: 'Input', Isolators: 'Semiconductors',
  'Test and Measurement': 'Test Equipment', Relays: 'Drivers', Filters: 'Passives', 'Crystals, Oscillators, Resonators': 'Timing',
  'Power Supplies - Board Mount': 'Power', 'Audio Products': 'Actuators', 'Inductors, Coils, Chokes': 'Passives',
  'Potentiometers, Variable Resistors': 'Passives', 'Battery Products': 'Power',
  'Development Boards, Kits, Programmers': 'Controllers', Resistors: 'Passives',
};

function distributorCategory(category: string, family: string): ReferenceCategory {
  if (family.startsWith('Embedded - Microcontrollers')) return 'Controllers';
  if (family.startsWith('Interface -')) return 'Communication';
  if (/Drivers|Motor Drivers/.test(family) && family.startsWith('PMIC')) return 'Drivers';
  if (family.startsWith('PMIC')) return 'Power';
  if (family.startsWith('Clock/Timing')) return 'Timing';
  return sourceCategories[category] ?? 'Semiconductors';
}

const placeableMpns = new Set(Object.values(PARTS_CATALOG).flatMap(({ mpn }) => mpn ? [mpn.toLowerCase()] : []));
export const distributorReferences: ComponentReference[] = digikey.parts.filter(({ mpn }) => !placeableMpns.has(mpn.toLowerCase())).map((part) => ({
  id: `digikey:${part.sku}`, name: `${part.manufacturer} ${part.mpn}`, category: distributorCategory(part.category, part.family),
  description: part.family, url: `https://www.digikey.com${part.listingPath}`, source: 'DigiKey listing', aliases: [part.mpn, part.sku],
}));

export const deviceReferences: ComponentReference[] = thingsboard.parts.map(({ name, contributor, path }) => ({
  id: `thingsboard:${path.split('/')[3]}`, name, category: 'IoT Devices', description: `Device profile by ${contributor}.`,
  url: `https://thingsboard.io${path}`, source: 'ThingsBoard IoT Hub', aliases: [name, contributor],
}));
