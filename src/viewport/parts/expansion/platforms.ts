import { HEADER_TIP_ABOVE_BOARD_MM } from '../../../catalog/boardGeometry';
import {
  BREADBOARD_400,
  BREADBOARD_830,
  BREADBOARD_CHANNEL_MM,
  MB102_LAYOUT,
  MB102_PSU,
  type BreadboardGeom,
} from '../../../catalog/expansion/platformsGeometry';
import type { PlatformKind } from '../../../schema/kinds/platforms';
import { addHeaderPins } from '../../kit/headers';
import { boardTopPlane, breadboardAbs, breadboardTopMaterial, jumperCap, latchSwitch8, pinsDown, usbA } from '../../kit/expansion/platforms';
import { chipPassive, diodeSma, electrolyticSmd, ledSmd, mesh, rbox, sot223 } from '../../kit/packages';
import { MM } from '../../kit/pcb';
import { barrelJack } from '../../kit/thruhole';
import { moduleBoard } from '../moduleKit';
import type { PartBuilder } from '../types';

/**
 * Lane A of the parts expansion (platforms and new infrastructure); see docs/PARTS_BUILD_PLAN.md. Only lane A edits this file.
 * One builder per kind in `PLATFORM_KINDS`, on the geometry in `catalog/expansion/platformsGeometry.ts`.
 */

/* ================================================================== solderless breadboards */

/**
 * A breadboard body: two white ABS blocks either side of the centre channel's groove (the floor of the groove lower),
 * the printed top with every hole, rail line, number and letter as one texture. The holes the jumpers plug into are
 * the catalog's socket positions on the top face.
 */
function buildBreadboard(g: BreadboardGeom): PartBuilder {
  return ({ group }) => {
    const abs = breadboardAbs();
    const top = breadboardTopMaterial(g);
    const ch = BREADBOARD_CHANNEL_MM;
    const half = (g.dMm - ch) / 2;
    const r = 0.5;
    for (const side of [-1, 1]) {
      const zc = side * (ch / 2 + half / 2);
      group.add(mesh(rbox(g.wMm, g.hMm, half, r), abs, 0, (g.hMm / 2) * MM, zc * MM));
      const y0 = side < 0 ? r : g.dMm / 2 + ch / 2 + r;
      const y1 = side < 0 ? g.dMm / 2 - ch / 2 - r : g.dMm - r;
      group.add(boardTopPlane(g, r, g.wMm - r, y0, y1, g.hMm * MM, top));
    }
    // the floor of the channel, 1.4 mm down
    group.add(mesh(rbox(g.wMm, g.hMm - 1.4, ch + 0.4, 0.3), abs, 0, ((g.hMm - 1.4) / 2) * MM, 0));
  };
}

/* ================================================================== MB102 breadboard power supply */

export const buildMb102: PartBuilder = ({ group }) => {
  const g = MB102_PSU;
  const L = MB102_LAYOUT;
  const selectorPins = (x: number) => [0, 1, 2, 3].map((i) => [x, L.selectors[0][1] + i * 2.54] as const);
  const board = moduleBoard(group, g, {
    labelMm: 0.8,
    draw: (p) => {
      for (const [sx] of L.selectors) {
        selectorPins(sx).forEach(([x, y], i) => p.ring(x, y, 1.75, 1.02, { finish: 'tin', square: i === 0 }));
        p.silkText('5V', sx - 2.2, L.selectors[0][1], 0.8, { align: 'right' });
        p.silkText('OFF', sx - 2.2, L.selectors[0][1] + 3.81, 0.8, { align: 'right' });
        p.silkText('3V3', sx - 2.2, L.selectors[0][1] + 7.62, 0.8, { align: 'right' });
      }
      for (const [x, y] of L.railPins) p.ring(x, y, 1.75, 1.02, { finish: 'tin' });
      // + and - over the breadboard pins: the west end meets the north rails (+ outer), the east end the south rails (- outer)
      for (const y of [21.8, 34.0]) {
        p.silkText('+', 3.64, y, 1.1);
        p.silkText('−', 6.18, y, 1.1);
        p.silkText('+', 46.82, y, 1.1);
        p.silkText('−', 49.36, y, 1.1);
      }
      p.silkText('MB V2', 36.0, 31.6, 1.2);
      p.silkText('ON/OFF', 44.0, 16.0, 0.8);
      p.silkText('DC IN', 9.5, 15.4, 0.8);
      p.silkText('USB', 27.0, 15.4, 0.8);
      p.trace([[16.5, 16.0], [16.5, 13.0], [12.0, 13.0]], 0.6);
      p.trace([[29.0, 23.0], [29.0, 25.0]], 0.5);
      p.trace([[19.0, 19.6], [26.0, 19.6]], 0.5);
      p.pour(31.5, 15.0, 9.0, 8.0);
    },
  });
  const at = board.at;
  barrelJack(group, { at: at(L.jack[0], L.jack[1]) });
  usbA(group, { at: at(L.usb[0], L.usb[1]) });
  latchSwitch8(group, { at: at(L.switch[0], L.switch[1]) });
  ledSmd(group, { at: at(L.led[0], L.led[1]), code: '0805', color: 0x2ed060, glow: 0.12 });
  chipPassive(group, { at: at(L.led[0] + 3.0, L.led[1]), code: '0603', kind: 'R', marking: '471' });
  sot223(group, { at: at(L.reg5[0], L.reg5[1]), marking: ['AMS1117', '5.0'] });
  sot223(group, { at: at(L.reg33[0], L.reg33[1]), marking: ['AMS1117', '3.3'] });
  diodeSma(group, { at: at(9.5, 18.6), rot: Math.PI / 2, marking: 'M7' });
  electrolyticSmd(group, { at: at(36.0, 21.0), dMm: 4.0, hMm: 5.4 });
  for (const [x, y] of [[21.0, 23.6], [33.0, 23.6], [21.0, 15.6]] as const) chipPassive(group, { at: at(x, y), code: '0805', kind: 'C' });
  // the two voltage selectors with their jumpers on 5V (pins 1-2)
  const tipY = board.top + HEADER_TIP_ABOVE_BOARD_MM * MM;
  for (const [sx] of L.selectors) {
    const tips = selectorPins(sx).map(([x, y]) => [(x - g.wMm / 2) * MM, tipY, (y - g.dMm / 2) * MM] as const);
    addHeaderPins(group, { tips, boardTop: board.top, boardBottom: board.bottom });
    jumperCap(group, { at: at(sx, L.selectors[0][1] + 1.27) });
  }
  // the breadboard pins underneath, which it stands on
  pinsDown(group, L.railPins.map(([x, y]) => [(x - g.wMm / 2) * MM, (y - g.dMm / 2) * MM] as const), board.top, board.bottom, 0);
};

export const PLATFORM_BUILDERS: Record<PlatformKind, PartBuilder> = {
  breadboard_830: buildBreadboard(BREADBOARD_830),
  breadboard_400: buildBreadboard(BREADBOARD_400),
  mb102_breadboard_psu: buildMb102,
};
