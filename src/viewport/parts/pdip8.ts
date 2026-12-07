import { PDIP8_KINDS, pdip8Geometry, pdip8PinPosition } from '../../catalog/pdip8';
import { markingTop } from '../kit/packages';
import { MM } from '../kit/pcb';
import { PBR, plastic } from '../kit/pbr';
import { box, cyl } from './shapes';
import type { PartBuilder } from './types';

type Kind = typeof PDIP8_KINDS[number];
export const PDIP8_BUILDERS = Object.fromEntries(PDIP8_KINDS.map((kind): [Kind, PartBuilder] => [kind, ({ group, spec }) => {
  const pkg = pdip8Geometry(kind);
  const base = (pkg.leadLength + pkg.clearance) * MM;
  const top = base + pkg.bodyHeight * MM;
  group.add(box(pkg.width * MM, pkg.bodyHeight * MM, pkg.length * MM, PBR.icEpoxy(), 0, (base + top) / 2, 0, 0.018));
  const metal = PBR.tin();
  for (let index = 0; index < 8; index += 1) {
    const [x, , z] = pdip8PinPosition(index);
    const leadHeight = base + 0.08;
    const shoulder = Math.abs(x) - pkg.width * MM / 2;
    group.add(box(pkg.leadThickness * MM, leadHeight, pkg.leadWidth * MM, metal, x, leadHeight / 2, z));
    group.add(box(shoulder + pkg.leadThickness * MM, pkg.leadThickness * MM, pkg.leadWidth * MM, metal, x - Math.sign(x) * shoulder / 2, leadHeight - pkg.leadThickness * MM / 2, z));
  }
  group.add(cyl(0.038, 0.002, plastic(0x121316, 0.75), -pkg.width * MM * 0.32, top + 0.001, -pkg.length * MM * 0.32, 20));
  group.add(markingTop([spec.shortName.replace(' PDIP', '')], pkg.width * 0.75, pkg.length * 0.75, top));
}])) as Record<Kind, PartBuilder>;
