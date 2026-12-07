import type { PartCategory } from './partsCatalog';

export type ReferenceCategory = PartCategory | 'Semiconductors' | 'Connectors' | 'Protection' | 'Timing' | 'Test Equipment' | 'IoT Devices';
export interface ComponentReference {
  id: string;
  name: string;
  category: ReferenceCategory;
  description: string;
  url: string;
  source: string;
  aliases: readonly string[];
}

const curated: readonly ComponentReference[] = [
  {
    id: 'npg_lite_esp32c6',
    name: 'Upside Down Labs Neuro PlayGround (NPG) Lite',
    category: 'Sensors',
    description: 'ESP32-C6 edition. The manufacturer documents its board layout and pinout. A dimensioned package drawing or CAD model for this edition is needed for workbench placement.',
    url: 'https://docs.upsidedownlabs.tech/hardware/bioamp/neuro-play-ground-lite/index.html',
    source: 'Manufacturer documentation',
    aliases: ['neuro playground', 'neuro play ground', 'npg', 'npg lite', 'npg light', 'npg light neuro playground', 'upside down labs', 'upsidedownlabs'],
  },
  {
    id: 'thingsboard:am308-sensor', name: 'Milesight AM308', category: 'Sensors',
    description: 'LoRaWAN indoor air quality monitor.', url: 'https://thingsboard.io/iot-hub/devices/am308-sensor/',
    source: 'ThingsBoard IoT Hub', aliases: ['am308', 'milesight am308'],
  },
  {
    id: 'thingsboard:recomputer-r1100', name: 'Seeed Studio reComputer R1100', category: 'Communication',
    description: 'Industrial IoT gateway.', url: 'https://thingsboard.io/iot-hub/devices/recomputer-r1100/',
    source: 'ThingsBoard IoT Hub', aliases: ['recomputer r1100', 'r1100'],
  },
  {
    id: 'thingsboard:co2-display-lite-temperature-and-humidity-sensor', name: 'MClimate CO₂ Display Lite', category: 'Sensors',
    description: 'Indoor environmental monitor with a display.', url: 'https://thingsboard.io/iot-hub/devices/co2-display-lite-temperature-and-humidity-sensor/',
    source: 'ThingsBoard IoT Hub', aliases: ['mclimate co2 display lite', 'co2 display lite'],
  },
];

const compact = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
const phrase = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const index = (references: readonly ComponentReference[]) => references.map((reference) =>
  ({ reference, key: compact([reference.name, reference.category, reference.description, reference.source, ...reference.aliases].join(' ')) }));

let searchRecords = index(curated);
let exactNames = curated;
const exactPartReferences = new Map<string, ComponentReference[]>();
let load: Promise<void> | undefined;

export function loadComponentReferences(): Promise<void> {
  load ??= import('./supplierReferences').then(({ deviceReferences, distributorReferences }) => {
    const curatedIds = new Set(curated.map(({ id }) => id));
    const devices = deviceReferences.filter(({ id }) => !curatedIds.has(id));
    searchRecords = index([...curated, ...distributorReferences, ...devices]);
    exactNames = [...curated, ...devices.map((item) => ({ ...item, aliases: /\d/.test(item.name) ? [phrase(item.name)] : [] }))];
    for (const item of distributorReferences) {
      for (const alias of item.aliases) {
        const code = alias.toLowerCase();
        if (compact(code).length < 5 || !/\d/.test(code)) continue;
        const list = exactPartReferences.get(code) ?? [];
        if (!list.includes(item)) list.push(item);
        exactPartReferences.set(code, list);
      }
    }
  }).catch((error: unknown) => { load = undefined; throw error; });
  return load;
}

export function componentReferenceCount() { return searchRecords.length; }
export function referenceCategories() { return [...new Set(searchRecords.map(({ reference }) => reference.category))].sort(); }

export function searchComponentReferences(query: string, category: ReferenceCategory | 'All' = 'All') {
  const terms = query.trim().split(/\s+/).map(compact).filter(Boolean);
  return searchRecords.filter(({ reference, key }) =>
    (category === 'All' || category === reference.category) && terms.every((term) => key.includes(term))).map(({ reference }) => reference);
}

export function findComponentReferences(text: string) {
  const normalized = ` ${phrase(text)} `;
  const matches = new Set(exactNames.filter((item) => item.aliases.some((alias) => normalized.includes(` ${alias} `))));
  for (const token of text.toLowerCase().matchAll(/[a-z0-9]+(?:[-+./_][a-z0-9]+)*/g)) {
    for (const item of exactPartReferences.get(token[0]) ?? []) matches.add(item);
  }
  return [...matches];
}
