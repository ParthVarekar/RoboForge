import type { OutputKind } from '../../schema/kinds/outputs';
import type { PartSpec } from '../partsCatalog';
import { MM } from '../boardGeometry';
import { boardSize, GND, modulePins, P, spec } from './helpers';
import { OLED_SH1106_13 } from './outputsGeometry';

/**
 * Lane B of the parts expansion (outputs, motion and simulation); see docs/PARTS_BUILD_PLAN.md. Only lane B edits this file.
 * One `PartSpec` per kind in `OUTPUT_KINDS`, built with the helpers in `./helpers` (`spec`, `modulePins`, `P`, `GND`,
 * `lead`) from the geometry in `./outputsGeometry`, the same way `partsCatalogExtra.ts` builds the extended library.
 * Sources and the numbers not checked against a source go in docs/05_COMPONENT_REFERENCE.md, "Expansion lane B".
 */
export const OUTPUT_PARTS: Record<OutputKind, PartSpec> = {
  oled_sh1106_13: spec('oled_sh1106_13', {
    name: '1.3-inch SH1106 OLED (I2C)',
    shortName: 'SH1106 OLED',
    category: 'Displays',
    description: 'Blue four-pin module with a white 128 × 64 OLED. Wiring only. The screen stays dark.',
    massGrams: 6,
    unitPriceUsd: 4.5,
    idleCurrentMa: 0,
    peakCurrentMa: 8,
    sizeCm: boardSize(OLED_SH1106_13, OLED_SH1106_13.heightMm * MM),
    defaultColor: OLED_SH1106_13.mask,
  }, modulePins(OLED_SH1106_13, {
    VDD: P('power_in', 5, 'VDD', 3.3),
    GND,
    SCK: P('i2c_scl', 5),
    SDA: P('i2c_sda', 5),
  })),
};
