import { HEADER_TIP_ABOVE_BOARD_MM } from '../../../catalog/boardGeometry';
import {
  BREADBOARD_400,
  BREADBOARD_830,
  BREADBOARD_CHANNEL_MM,
  ARDUINO_PRO_MICRO,
  ARDUINO_PRO_MINI,
  PRO_MINI_INNER,
  ESP32_C3_SUPERMINI,
  ESP32_S3_DEVKITC,
  MB102_LAYOUT,
  MB102_PSU,
  NODEMCU_V2,
  WEMOS_D1_MINI,
  type BreadboardGeom,
} from '../../../catalog/expansion/platformsGeometry';
import type { PlatformKind } from '../../../schema/kinds/platforms';
import { addHeaderPins } from '../../kit/headers';
import { boardTopPlane, breadboardAbs, breadboardTopMaterial, chipAntenna, espModule, jumperCap, latchSwitch8, pinsDown, usbA } from '../../kit/expansion/platforms';
import { chipPassive, crystalSmd3225, diodeSma, electrolyticSmd, ledSmd, lqfp, mesh, microUsb, qfn, rbox, soic, sot223, sot23, tactSmd, usbC } from '../../kit/packages';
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


/* ================================================================== controller boards (batch 2) */

const north = 0;
const south = Math.PI;

/** ESP32-S3-DevKitC-1 v1.1: black board, WROOM-1 at the north end, two USB-C at the south end. */
export const buildEsp32S3Devkit: PartBuilder = ({ group }) => {
  const g = ESP32_S3_DEVKITC;
  const board = moduleBoard(group, g, {
    labelMm: 0.7,
    draw: (p) => {
      p.silkText('ESP32-S3-DevKitC-1', 12.7, 39.5, 1.1);
      p.silkText('BOOT', 4.8, 52.8, 0.7);
      p.silkText('RST', 20.6, 52.8, 0.7);
      p.silkText('UART', 7.3, 58.3, 0.7);
      p.silkText('USB', 18.1, 58.3, 0.7);
      p.silkText('RGB', 17.5, 32.6, 0.6);
      p.pour(4.0, 27.0, 17.4, 9.0);
      for (const [x, y] of [[6.0, 37.0], [19.4, 37.0], [12.7, 46.5], [9.5, 42.0]] as const) p.via(x, y);
      p.trace([[7.3, 51.5], [7.3, 47.0], [10.5, 44.0]], 0.3);
    },
  });
  const at = board.at;
  espModule(group, { at: at(12.7, 12.75), w: 18, d: 25.5, canW: 15.8, canD: 17.6, canH: 2.3, antD: 6.0, pcb: 0x1a1b1e, lines: ['ESP32-S3-WROOM-1', 'N8R8'], padsPerSide: 14 });
  usbC(group, { at: at(7.3, 59.3), rot: south, overhangMm: 0.8 });
  usbC(group, { at: at(18.1, 59.3), rot: south, overhangMm: 0.8 });
  qfn(group, { at: at(7.3, 48.6), size: 4, pins: 24, marking: ['CP2102N'] });
  sot223(group, { at: at(12.7, 31.2), marking: ['SGM2212', '3.3'] });
  ledSmd(group, { at: at(17.5, 29.8), code: '1206', color: 0xf2f2f2, glow: 0 });
  ledSmd(group, { at: at(12.7, 43.5), code: '0603', color: 0xff3a2a, glow: 0.12 });
  tactSmd(group, { at: at(4.8, 55.6), size: 4.0 });
  tactSmd(group, { at: at(20.6, 55.6), size: 4.0 });
  for (const [x, y, r] of [[10.6, 48.6, true], [12.7, 46.0, false], [16.0, 43.5, false], [9.0, 31.2, true], [16.4, 31.2, true], [15.0, 50.0, false]] as const) {
    chipPassive(group, { at: at(x, y), code: '0603', kind: r ? 'C' : 'R', rot: r ? Math.PI / 2 : 0, marking: r ? undefined : '103' });
  }
};

/** ESP32-C3 SuperMini: USB-C at the north end, the chip in the middle, the ceramic antenna at the south end. */
export const buildEsp32C3SuperMini: PartBuilder = ({ group }) => {
  const g = ESP32_C3_SUPERMINI;
  const board = moduleBoard(group, g, {
    labelMm: 0.65,
    draw: (p) => {
      p.silkText('BOOT', 4.5, 11.0, 0.55);
      p.silkText('RST', 13.5, 11.0, 0.55);
      p.pour(4.0, 18.6, 10.0, 3.2);
      p.via(6.0, 14.5);
      p.via(12.0, 14.5);
    },
  });
  const at = board.at;
  usbC(group, { at: at(9.0, 3.675), rot: north, overhangMm: 0.8 });
  sot23(group, { at: at(9.0, 8.6), leads: 5, marking: ['ME6211'] });
  tactSmd(group, { at: at(4.5, 9.0), size: 3.0 });
  tactSmd(group, { at: at(13.5, 9.0), size: 3.0 });
  qfn(group, { at: at(9.0, 12.6), size: 5, pins: 32, marking: ['ESP32-C3', 'FH4'] });
  ledSmd(group, { at: at(5.4, 16.0), code: '0603', color: 0xff3a2a, glow: 0.12 });
  ledSmd(group, { at: at(12.6, 16.0), code: '0603', color: 0x3a7bff, glow: 0.04 });
  crystalSmd3225(group, { at: at(9.0, 17.0) });
  chipAntenna(group, { at: at(9.0, 20.8) });
  for (const [x, y] of [[6.2, 12.6], [11.8, 12.6]] as const) chipPassive(group, { at: at(x, y), code: '0402', kind: 'C', rot: Math.PI / 2 });
};

/** NodeMCU DevKit 1.0 (Amica): ESP-12E at the north end, CP2102 and AMS1117, FLASH and RST buttons, micro-USB south. */
export const buildNodeMcuV2: PartBuilder = ({ group }) => {
  const g = NODEMCU_V2;
  const board = moduleBoard(group, g, {
    labelMm: 0.75,
    draw: (p) => {
      p.silkText('NodeMCU', 13.0, 37.0, 1.3);
      p.silkText('DEVKIT 1.0', 13.0, 39.0, 0.8);
      p.silkText('FLASH', 6.3, 44.4, 0.7);
      p.silkText('RST', 19.8, 44.4, 0.7);
      p.pour(5.0, 25.0, 16.0, 9.5);
      for (const [x, y] of [[9.0, 35.0], [17.0, 35.0], [13.0, 26.0]] as const) p.via(x, y);
    },
  });
  const at = board.at;
  espModule(group, { at: at(13.0, 12.0), w: 16, d: 24, canW: 12.2, canD: 15.0, canH: 2.4, antD: 7.2, pcb: 0x16233f, lines: ['ESP8266MOD', 'ISM 2.4GHz', 'PA +25dBm'], padsPerSide: 8 });
  sot223(group, { at: at(8.0, 29.5), rot: Math.PI / 2, marking: ['AMS1117', '3.3'] });
  qfn(group, { at: at(17.5, 31.5), size: 5, pins: 28, marking: ['CP2102', 'DCL00X'] });
  microUsb(group, { at: at(13.0, 46.0), rot: south, overhangMm: 1.2 });
  tactSmd(group, { at: at(5.5, 41.5), size: 4.5 });
  tactSmd(group, { at: at(20.5, 41.5), size: 4.5 });
  ledSmd(group, { at: at(13.0, 41.0), code: '0603', color: 0x3a7bff, glow: 0.03 });
  for (const [x, y, r] of [[11.0, 26.0, true], [15.0, 26.0, false], [21.5, 28.0, true], [13.0, 35.0, false]] as const) {
    chipPassive(group, { at: at(x, y), code: '0603', kind: r ? 'C' : 'R', rot: r ? Math.PI / 2 : 0, marking: r ? undefined : '472' });
  }
};

/** Wemos D1 mini v3: ESP-12F at the north end, CH340G, LDO, reset button, micro-USB south. */
export const buildWemosD1Mini: PartBuilder = ({ group }) => {
  const g = WEMOS_D1_MINI;
  const board = moduleBoard(group, g, {
    labelMm: 0.75,
    draw: (p) => {
      p.silkText('D1 mini', 12.8, 32.6, 0.9);
      p.silkText('RESET', 21.0, 28.4, 0.6);
      p.via(6.0, 25.5);
      p.via(19.6, 25.5);
    },
  });
  const at = board.at;
  espModule(group, { at: at(12.8, 12.0), w: 16, d: 24, canW: 12.2, canD: 15.0, canH: 2.4, antD: 7.2, pcb: 0x16233f, lines: ['ESP8266MOD', 'ISM 2.4GHz', 'PA +25dBm'], padsPerSide: 8 });
  soic(group, { at: at(12.8, 27.0), pins: 16, rot: Math.PI / 2, marking: ['CH340G'] });
  sot23(group, { at: at(5.6, 28.0), leads: 5, marking: ['ME6211'] });
  crystalSmd3225(group, { at: at(5.6, 31.6) });
  microUsb(group, { at: at(12.8, 31.7), rot: south, overhangMm: 1.0 });
  tactSmd(group, { at: at(21.0, 30.8), size: 3.0 });
};

/** Arduino Pro Mini 5 V (blue copy of the SparkFun layout): 328P turned 45 degrees, MIC5205, reset button. */
export const buildArduinoProMini: PartBuilder = ({ group }) => {
  const g = ARDUINO_PRO_MINI;
  const board = moduleBoard(group, g, {
    labelMm: 0.6,
    draw: (p) => {
      p.silkText('Pro Mini', 12.4, 28.3, 0.7);
      for (const h of PRO_MINI_INNER) {
        p.ring(h.x, h.y, 1.5, 0.9, { finish: 'tin' });
        p.silkText(h.id, h.x, h.y + 1.45, 0.5);
      }
      p.silkText('RST', 8.89, 29.6, 0.55);
      for (const [x, y] of [[5.0, 12.0], [12.8, 12.0], [8.89, 27.4]] as const) p.via(x, y);
    },
  });
  const at = board.at;
  sot23(group, { at: at(8.89, 7.4), leads: 5, marking: ['KB33'] });
  ledSmd(group, { at: at(5.4, 10.2), code: '0603', color: 0xff3a2a, glow: 0.12 });
  ledSmd(group, { at: at(12.4, 10.2), code: '0603', color: 0x2ed060, glow: 0.03 });
  lqfp(group, { at: at(8.89, 21.0), size: 7, pins: 32, pitch: 0.8, rot: Math.PI / 4, marking: ['ATMEGA328P', 'AU 2412'] });
  crystalSmd3225(group, { at: at(4.6, 28.5) });
  tactSmd(group, { at: at(8.89, 31.3), size: 3.0 });
};

/** SparkFun Pro Micro 5 V: micro-USB at the north end, 32U4 turned 45 degrees, regulator and the TX/RX LEDs. */
export const buildArduinoProMicro: PartBuilder = ({ group }) => {
  const g = ARDUINO_PRO_MICRO;
  const board = moduleBoard(group, g, {
    labelMm: 0.6,
    draw: (p) => {
      p.silkText('Pro Micro', 8.89, 23.6, 0.8);
      p.silkText('5V/16MHz', 8.89, 24.9, 0.55);
      p.silkText('TX', 5.0, 31.2, 0.5);
      p.silkText('RX', 12.8, 31.2, 0.5);
      p.via(5.5, 12.0);
      p.via(12.3, 12.0);
    },
  });
  const at = board.at;
  microUsb(group, { at: at(8.89, 2.5), rot: north, overhangMm: 1.0 });
  sot23(group, { at: at(8.89, 9.0), leads: 5, marking: ['KB33'] });
  ledSmd(group, { at: at(12.8, 6.6), code: '0603', color: 0xff3a2a, glow: 0.12 });
  qfn(group, { at: at(8.89, 17.0), size: 7, pins: 44, rot: Math.PI / 4, marking: ['ATMEGA32U4', 'MU'] });
  crystalSmd3225(group, { at: at(8.89, 27.3) });
  ledSmd(group, { at: at(5.0, 29.6), code: '0603', color: 0x2ed060, glow: 0.03 });
  ledSmd(group, { at: at(12.8, 29.6), code: '0603', color: 0xffb020, glow: 0.03 });
};

export const PLATFORM_BUILDERS: Record<PlatformKind, PartBuilder> = {
  breadboard_830: buildBreadboard(BREADBOARD_830),
  breadboard_400: buildBreadboard(BREADBOARD_400),
  mb102_breadboard_psu: buildMb102,
  esp32_s3_devkit: buildEsp32S3Devkit,
  esp32_c3_supermini: buildEsp32C3SuperMini,
  esp8266_nodemcu: buildNodeMcuV2,
  wemos_d1_mini: buildWemosD1Mini,
  arduino_pro_mini: buildArduinoProMini,
  arduino_pro_micro: buildArduinoProMicro,
};
