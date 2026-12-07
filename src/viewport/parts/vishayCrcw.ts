import { CRCW_KINDS, CRCW_PACKAGES, getCrcwVariant, type CrcwKind } from '../../catalog/vishayCrcw';
import { MM } from '../kit/pcb';
import { PBR, plastic } from '../kit/pbr';
import { box } from './shapes';
import type { PartBuilder } from './types';

const buildCrcw: PartBuilder = ({ instance, group }) => {
  const variant = getCrcwVariant(instance.kind);
  if (!variant) throw new Error(`Missing CRCW variant ${instance.kind}`);
  const { length, width, height, t1, t2 } = CRCW_PACKAGES[variant.packageCode];
  const tin = PBR.tin();
  // The drawing gives the outside dimensions and wrap lengths. The plating layer is visually exaggerated.
  const wrap = 0.03 * MM;
  const x = length * MM;
  const y = height * MM;
  const z = width * MM;
  group.add(box(x - 2 * wrap, y - 2 * wrap, z, plastic(0xe3ddd0, 0.75), 0, y / 2, 0));
  group.add(box((length - 2 * t2) * MM, wrap, z, plastic(0x24262b, 0.66), 0, y - wrap / 2, 0));
  for (const side of [-1, 1]) {
    group.add(box(wrap, y, z, tin, side * (x - wrap) / 2, y / 2, 0));
    group.add(box(t2 * MM - wrap, wrap, z, tin, side * (x - t2 * MM - wrap) / 2, y - wrap / 2, 0));
    group.add(box(t1 * MM - wrap, wrap, z, tin, side * (x - t1 * MM - wrap) / 2, wrap / 2, 0));
  }
};

export const CRCW_BUILDERS = Object.fromEntries(CRCW_KINDS.map((kind) => [kind, buildCrcw])) as Record<CrcwKind, PartBuilder>;
