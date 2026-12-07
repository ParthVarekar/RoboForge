import { getTdkChip, TDK_CHIP_KINDS } from '../../catalog/tdkChips';
import { MM } from '../kit/pcb';
import { PBR, plastic } from '../kit/pbr';
import { box } from './shapes';
import type { PartBuilder } from './types';

const buildTdkChip: PartBuilder = ({ group, instance }) => {
  const chip = getTdkChip(instance.kind);
  if (!chip) throw new Error(`Unknown TDK chip ${instance.kind}`);
  const { length, width, height, terminal } = chip;
  const w = width * MM;
  const h = height * MM;
  const x = (length - terminal) * MM / 2;
  const body = plastic(Number.parseInt(chip.color.slice(1), 16), 0.62);
  group.add(box((length - 2 * terminal) * MM, h, w, body, 0, h / 2, 0));
  for (const side of [-1, 1]) group.add(box(terminal * MM, h, w, PBR.tin(), x * side, h / 2, 0));
};

export const TDK_CHIP_BUILDERS = Object.fromEntries(TDK_CHIP_KINDS.map((kind) => [kind, buildTdkChip])) as Record<typeof TDK_CHIP_KINDS[number], PartBuilder>;
