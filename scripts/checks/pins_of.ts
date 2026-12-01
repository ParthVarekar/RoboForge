// Prints a part's pins as JSON [[id, contact], ...] for the browser checks. Usage: bun scripts/checks/pins_of.ts <kind>
import { getPartSpec } from '../../src/catalog/partsCatalog';
import type { ComponentKind } from '../../src/schema/projectSchema';

const kind = process.argv[2] as ComponentKind;
console.log(JSON.stringify(getPartSpec(kind).pins.map((p) => [p.id, p.contact ?? 'header'])));
