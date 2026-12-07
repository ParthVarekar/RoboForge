import { getPartSpec } from '../catalog/partsCatalog';
import type { ComponentKind } from '../schema/projectSchema';

export interface BoardProfile {
  kind: ComponentKind;
  name: string;
  adc: { pins: ReadonlySet<number>; defaultBits: number; fullScaleVolts: number } | null;
}

const boardProfiles = {
  esp32_devkit: {
    kind: 'esp32_devkit',
    name: 'ESP32 virtual sketch',
    // Exposed ADC1 pins on the existing 30-pin DevKit model. Idealized nominal attenuation.
    adc: { pins: new Set([32, 33, 34, 35, 36, 39]), defaultBits: 12, fullScaleVolts: 3.1 },
  },
  fc_esc_stack: { kind: 'fc_esc_stack', name: 'Quad bench drive sketch', adc: null },
} satisfies Partial<Record<ComponentKind, BoardProfile>>;

export const DEFAULT_BOARD_PROFILE: BoardProfile = boardProfiles.esp32_devkit;

export function selectBoard(kinds: readonly ComponentKind[]): { profile?: BoardProfile; reason?: string } {
  const controllers = kinds.filter((kind) => getPartSpec(kind).category === 'Controllers');
  if (!controllers.length) return {};
  if (controllers.length > 1) return { reason: 'This sketch needs a project with one controller. Separate controller runtimes are unavailable.' };
  const [kind] = controllers;
  if (kind === 'esp32_devkit' || kind === 'fc_esc_stack') return { profile: boardProfiles[kind] };
  return { reason: `${getPartSpec(kind!).name} has no sketch runtime in this Studio.` };
}

export function quantizeAdc(volts: number, bits: number, fullScaleVolts: number): number {
  return Math.round(Math.min(1, Math.max(0, volts / fullScaleVolts)) * (2 ** bits - 1));
}
