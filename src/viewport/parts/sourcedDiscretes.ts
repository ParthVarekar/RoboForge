import { Vector3 } from 'three';
import { getSourcedCapacitor, SOURCED_DISCRETE_KINDS } from '../../catalog/sourcedDiscretes';
import { electrolyticRadial } from '../kit/packages';
import { MM } from '../kit/pcb';
import { PBR, plastic } from '../kit/pbr';
import { buildMccRectifier } from './discretesExtra';
import { box, cyl } from './shapes';
import type { PartBuilder } from './types';

const buildCatalogCapacitor: PartBuilder = ({ group, instance }) => {
  const part = getSourcedCapacitor(instance.kind);
  if (!part) throw new Error(`Unknown capacitor ${instance.kind}`);
  const [length, height, width] = part.body.map((mm) => mm * MM) as [number, number, number];
  const clearance = part.leads[0] * MM;
  const leadX = part.spacing * MM / 2;
  const tin = PBR.tin();
  if (part.package === 'radial') {
    electrolyticRadial(group, { at: new Vector3(0, clearance - 0.3 * MM, 0), dMm: part.body[0], hMm: part.body[1],
      sleeve: part.color, lines: [part.mpn, '25V'] });
  } else {
    const material = plastic(Number.parseInt(part.color.slice(1), 16), 0.67);
    group.add(box(length, height, width, material, 0, clearance + height / 2, 0, 0.07 * MM));
  }

  if (part.package === 'tantalum') {
    // Case A end terminations wrap beneath the ceramic body. The stripe marks the anode.
    for (const side of [-1, 1]) {
      group.add(box(0.8 * MM, 0.12 * MM, 1.2 * MM, tin, leadX * side, 0.06 * MM, 0));
      group.add(box(0.10 * MM, 0.40 * MM, 1.2 * MM, tin, (length - 0.10 * MM) * side / 2, 0.20 * MM, 0));
    }
    group.add(box(0.24 * MM, 0.02 * MM, width * 0.86, plastic(0x554438, 0.65), -leadX, height, 0));
  } else {
    for (const side of [-1, 1]) group.add(cyl(part.leadDiameter * MM / 2, clearance, tin, side * leadX, clearance / 2, 0, 12));
  }
};

export const SOURCED_DISCRETE_BUILDERS = Object.fromEntries(SOURCED_DISCRETE_KINDS.map((kind) =>
  [kind, getSourcedCapacitor(kind) ? buildCatalogCapacitor : buildMccRectifier])) as Record<typeof SOURCED_DISCRETE_KINDS[number], PartBuilder>;
