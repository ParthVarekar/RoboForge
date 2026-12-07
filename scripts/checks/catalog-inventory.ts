import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { ARENA_TEMPLATES } from '../../src/catalog/arenaPresets';
import { PARTS_CATALOG } from '../../src/catalog/partsCatalog';
import { getPartCapabilities } from '../../src/catalog/partCapabilities';
import { SKETCH_TEMPLATES, STUDIO_PRESETS } from '../../src/catalog/presets';
import { HAL_API, HAL_CLASSES } from '../../src/engine/halApi';

const parts = Object.entries(PARTS_CATALOG).sort(([a], [b]) => a.localeCompare(b, 'en')).map(([id, spec]) => ({
  id,
  name: spec.name,
  category: spec.category,
  legacySimulatedFlag: spec.simulated === true,
  capabilities: getPartCapabilities(spec.kind),
  variantSource: spec.variantSource ?? null,
  pins: spec.pins.map((pin) => pin.id),
}));

const inventory = {
  version: 1,
  registered: parts.length,
  legacySimulatedFlagCount: parts.filter((part) => part.legacySimulatedFlag).length,
  presets: STUDIO_PRESETS.map(({ id }) => id),
  worldTemplates: ARENA_TEMPLATES.map(({ id }) => id),
  sketchTemplates: SKETCH_TEMPLATES.map(({ id }) => id),
  hal: HAL_API.map(({ name }) => name),
  libraryClasses: HAL_CLASSES.map(({ name, members }) => ({ name, members: members?.map((member) => member.name) ?? [] })),
  parts,
};

const output = process.argv[2];
if (output) {
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, JSON.stringify(inventory, null, 2) + '\n');
} else {
  console.log(JSON.stringify(inventory, null, 2));
}
