import type { Vec3 } from '../../schema/projectSchema';
import type { PlatformKind } from '../../schema/kinds/platforms';
import { MM } from '../boardGeometry';
import type { PartSpec, PinSpec } from '../partsCatalog';
import { GND, P, modulePins, spec } from './helpers';
import {
  BREADBOARD_400,
  BREADBOARD_830,
  MB102_PSU,
  RAIL_NAMES,
  breadboardHoleTip,
  breadboardHoles,
  breadboardStrips,
  mb102JackTip,
  type BreadboardGeom,
} from './platformsGeometry';

/**
 * Lane A of the parts expansion (platforms and new infrastructure); see docs/PARTS_BUILD_PLAN.md. Only lane A edits this file.
 * One `PartSpec` per kind in `PLATFORM_KINDS`, from the geometry in `./platformsGeometry`. Sources and the numbers not
 * checked against a source: docs/05_COMPONENT_REFERENCE.md, "Expansion lane A: platforms".
 */

/** Every hole of a breadboard as a socket (one jumper each), joined into strips the way the board joins them. */
function breadboardPins(g: BreadboardGeom): PinSpec[] {
  return breadboardHoles(g).map((h) => ({
    id: h.id,
    label: h.rail ? `${h.id} (${RAIL_NAMES[h.rail]}, hole ${h.n})` : `${h.id} (column ${h.n}, ${h.row! <= 'E' ? 'A-E' : 'F-J'} strip)`,
    role: 'passive' as const,
    localPos: breadboardHoleTip(g, h),
    contact: 'socket' as const,
    maxVoltage: 36,
  }));
}

const breadboardSize = (g: BreadboardGeom): Vec3 => [g.wMm * MM, g.hMm * MM, g.dMm * MM];

export const PLATFORM_PARTS: Record<PlatformKind, PartSpec> = {
  breadboard_830: spec(
    'breadboard_830',
    {
      name: 'Solderless breadboard, 830 tie-points (BB830 layout)',
      shortName: 'Breadboard 830',
      category: 'Passives',
      description:
        '63 columns of two 5-hole strips (A-E and F-J) either side of the centre channel, and four 50-hole rails that run the full length. A jumper plugs into each hole with a male pin, one per hole. Rated 36 V, 2 A. Parts cannot be pushed into it yet: wire them to it with jumpers.',
      massGrams: 60,
      unitPriceUsd: 8.5,
      idleCurrentMa: 0,
      peakCurrentMa: 0,
      sizeCm: breadboardSize(BREADBOARD_830),
      defaultColor: '#f2f0ea',
    },
    breadboardPins(BREADBOARD_830),
    breadboardStrips(BREADBOARD_830),
  ),
  breadboard_400: spec(
    'breadboard_400',
    {
      name: 'Solderless breadboard, 400 tie-points (BB400 layout)',
      shortName: 'Breadboard 400',
      category: 'Passives',
      description:
        '30 columns of two 5-hole strips (A-E and F-J) either side of the centre channel, and four 25-hole rails that run the full length. A jumper plugs into each hole with a male pin, one per hole. Rated 36 V, 2 A. Parts cannot be pushed into it yet: wire them to it with jumpers.',
      massGrams: 30,
      unitPriceUsd: 5.0,
      idleCurrentMa: 0,
      peakCurrentMa: 0,
      sizeCm: breadboardSize(BREADBOARD_400),
      defaultColor: '#f2f0ea',
    },
    breadboardPins(BREADBOARD_400),
    breadboardStrips(BREADBOARD_400),
  ),
  mb102_breadboard_psu: spec(
    'mb102_breadboard_psu',
    {
      name: 'MB102 breadboard power supply (YwRobot MB V2)',
      shortName: 'MB102 PSU',
      category: 'Power',
      description:
        '6.5-12 V in on the DC jack; AMS1117 regulators give 5 V and 3.3 V, up to about 700 mA. Outputs on the 2 x 4 header (two 5V, two 3V3, four GND). Shown with both rail jumpers on 5V. The pins underneath plug into breadboard rails in real life; here they only hold it up, so wire the header to the rails. A wire to VIN stands for a barrel-plug lead.',
      massGrams: 10,
      unitPriceUsd: 1.5,
      idleCurrentMa: 6,
      peakCurrentMa: 10,
      sizeCm: [MB102_PSU.wMm * MM, 2.1, (MB102_PSU.dMm + 1.0) * MM],
      defaultColor: MB102_PSU.mask,
    },
    [
      ...modulePins(MB102_PSU, {
        GND,
        GND_2: GND,
        GND_3: GND,
        GND_4: GND,
        '3V3': P('power_out', 3.6, '3V3 out', 3.3),
        '3V3_2': P('power_out', 3.6, '3V3 out', 3.3),
        '5V': P('power_out', 5.5, '5V out', 5.0),
        '5V_2': P('power_out', 5.5, '5V out', 5.0),
      }),
      { id: 'VIN', label: 'VIN + (DC jack centre pin, 6.5-12 V)', role: 'power_in', localPos: mb102JackTip('pos'), contact: 'lead', dir: [0, 0, -1], maxVoltage: 12 },
      { id: 'GND_IN', label: 'VIN - (DC jack sleeve)', role: 'gnd', localPos: mb102JackTip('neg'), contact: 'lead', dir: [0, 0, -1], nominalVoltage: 0 },
    ],
    [
      ['5V', '5V_2'],
      ['3V3', '3V3_2'],
    ],
  ),
};
