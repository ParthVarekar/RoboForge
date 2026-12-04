import * as THREE from 'three';
import { HEADER_PITCH_MM, HEADER_TIP_ABOVE_BOARD_MM } from '../../../catalog/boardGeometry';
import { ARDUINO_ICSP_CENTRE, SG90 } from '../../../catalog/moduleGeometry';
import {
  ARDUINO_UNO_R4_WIFI,
  BLACK_PILL,
  BLUE_PILL,
  BLUE_PILL_LAYOUT,
  DIGISPARK,
  DIGISPARK_HOLES,
  R4_LAYOUT,
  R4_OFF_HOLES,
  MECANUM_60,
  MECANUM_WHEEL_X,
  RPI_4B,
  RPI_4B_LAYOUT,
  RPLIDAR_A1,
  TEENSY_40,
  mecanumRollerProfile,
  C6_MODULE_OVERHANG_MM,
  ESP01S,
  ESP32_C6_DEVKITC,
  PAN_TILT,
  PICO_W,
  PICO_W_LAYOUT,
  PICO_W_SWD,
  WS2812_STRIP,
  ws2812StripLength,
  ws2812StripPads,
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
import {
  avJack,
  boardTopPlane,
  breadboardAbs,
  breadboardTopMaterial,
  chipAntenna,
  dpak,
  espModule,
  ffcConnector,
  jumperCap,
  latchSwitch8,
  ledGrid,
  microHdmi,
  pinsDown,
  qwiicSh,
  rj45,
  usbA,
  usbAStack,
} from '../../kit/expansion/platforms';
import { leadTube, v3 } from '../../kit/leads';
import { chipPassive, crystalHc49s, crystalSmd3225, diodeSma, electrolyticSmd, inductorShielded, ledSmd, lqfp, markingTop, mesh, microUsb, qfn, rbox, soic, sot223, sot23, tactSmd, usbC } from '../../kit/packages';
import { PBR, plastic, siliconeJacket } from '../../kit/pbr';
import { MM, buildPcb, type PcbResult } from '../../kit/pcb';
import { barrelJack, ws2812 } from '../../kit/thruhole';
import { moduleBoard } from '../moduleKit';
import { box, cyl, cylAlong, sideLabel } from '../shapes';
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

/* ================================================================== batch 3 */

/**
 * Raspberry Pi Pico W: the Pico's green board and castellated edges, micro-USB, BOOTSEL, LED, RP2040 and its flash, the
 * buck converter, the three SWD holes, the CYW43439 under its shield can and the antenna at the south end. The antenna
 * is drawn as a plain meander: the real (licensed) pattern is not copied. GPIO names are on the underside, as on the Pico.
 */
export const buildRpiPicoW: PartBuilder = ({ group }) => {
  const g = PICO_W;
  const L = PICO_W_LAYOUT;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      for (let i = 0; i < 20; i += 1) {
        const y = 1.37 + i * 2.54;
        p.pad(0.45, y, 0.9, 1.5, { finish: 'gold' });
        p.pad(g.wMm - 0.45, y, 0.9, 1.5, { finish: 'gold' });
      }
      p.pour(4.0, 5.0, 13.0, 25.0);
      p.silkText('1', 3.1, 1.37, 0.7, { align: 'left' });
      p.silkText('20', 3.1, 49.63, 0.7, { align: 'left' });
      p.silkText('40', g.wMm - 3.1, 1.37, 0.7, { align: 'right' });
      p.silkText('21', g.wMm - 3.1, 49.63, 0.7, { align: 'right' });
      p.silkText('LED', 5.4, 7.7, 0.6);
      p.silkText('BOOTSEL', 7.6, 14.6, 0.6);
      for (const h of PICO_W_SWD) p.ring(h.x, h.y, 1.7, 1.0, { finish: 'gold', square: h.id === 'SWCLK' });
      p.silkText('DEBUG', 10.5, 30.3, 0.55);
      const a = L.antenna;
      const pts: Array<[number, number]> = [[a.x0 + 0.8, a.y0 + 5.2]];
      for (let i = 0; i < 6; i += 1) {
        const x = a.x0 + 0.8 + i * 2.15;
        pts.push([x, a.y0 + 1.0], [x + 1.07, a.y0 + 1.0], [x + 1.07, a.y0 + 5.2], [x + 2.15, a.y0 + 5.2]);
      }
      p.trace(pts, 0.45, 0.25);
      p.silkText('Pico W', 10.5, 49.0, 0.9);
      for (const [x, y] of [[6.0, 20.5], [15.0, 20.5], [5.2, 33.0], [15.8, 33.0]] as const) p.via(x, y);
    },
  });
  const at = board.at;
  microUsb(group, { at: at(10.5, 2.6), overhangMm: 1.3 });
  ledSmd(group, { at: at(5.4, 6.2), code: '0603', color: 0x2ed060, glow: 0.05 });
  tactSmd(group, { at: at(7.6, 11.8), size: 3.6 });
  crystalSmd3225(group, { at: at(14.4, 13.4) });
  qfn(group, { at: at(10.5, 20.5), size: 7, pins: 56, marking: ['RP2040', 'RP2-B2'] });
  soic(group, { at: at(10.5, 27.6), pins: 8, marking: ['W25Q16JV'], rot: Math.PI / 2 });
  inductorShielded(group, { at: at(4.6, 27.6), size: 2.6, h: 1.2 });
  qfn(group, { at: at(16.6, 27.6), size: 2.0, sizeD: 3.0, pins: 10, height: 0.75 });
  const c = at(L.can.x, L.can.y);
  group.add(mesh(rbox(L.can.w, L.can.h, L.can.d, 0.25, 3), PBR.nickel(), c.x, board.top + (L.can.h / 2) * MM, c.z));
  for (const [x, y, r] of [[6.0, 22.6, true], [15.0, 22.6, true], [10.5, 16.0, false], [10.5, 24.6, false], [3.6, 36.0, true], [17.4, 36.0, true]] as const) {
    chipPassive(group, { at: at(x, y), code: '0402', kind: 'C', rot: r ? Math.PI / 2 : 0 });
  }
};

/** ESP-01S: black board, the printed antenna at the north end, ESP8266EX, its flash and crystal, the blue LED, the 2 x 4 header. */
export const buildEsp01s: PartBuilder = ({ group }) => {
  const g = ESP01S;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      const pts: Array<[number, number]> = [[1.3, 7.2]];
      for (let i = 0; i < 6; i += 1) {
        const x = 1.3 + i * 2.0;
        pts.push([x, 1.2], [x + 1.0, 1.2], [x + 1.0, 6.2], [x + 2.0, 6.2]);
      }
      p.trace(pts, 0.5, 0.25);
      p.pour(1.0, 8.6, 12.4, 9.4);
      p.via(3.0, 9.4);
      p.via(12.6, 9.4);
    },
  });
  const at = board.at;
  qfn(group, { at: at(5.0, 12.4), size: 5, pins: 32, marking: ['ESP8266EX'] });
  soic(group, { at: at(10.8, 13.0), pins: 8, rot: Math.PI / 2, marking: ['25Q80'] });
  crystalSmd3225(group, { at: at(5.0, 16.9) });
  ledSmd(group, { at: at(10.8, 17.6), code: '0603', color: 0x3a7bff, glow: 0.03 });
  chipPassive(group, { at: at(1.7, 12.4), code: '0402', kind: 'C', rot: Math.PI / 2 });
  chipPassive(group, { at: at(13.1, 17.6), code: '0402', kind: 'R', rot: Math.PI / 2 });
};

/** ESP32-C6-DevKitC-1: black board, the WROOM-1 overhanging the north edge, J5 jumper, LDO, RGB LED, USB-UART bridge, BOOT and RESET, two USB-C south. */
export const buildEsp32C6Devkit: PartBuilder = ({ group }) => {
  const g = ESP32_C6_DEVKITC;
  const board = moduleBoard(group, g, {
    labelMm: 0.7,
    draw: (p) => {
      p.silkText('ESP32-C6-DevKitC-1', 12.7, 29.4, 1.0);
      p.silkText('BOOT', 9.0, 42.6, 0.6);
      p.silkText('RST', 16.6, 42.6, 0.6);
      p.silkText('J5', 5.4, 20.6, 0.6);
      p.silkText('RGB', 17.4, 37.2, 0.55);
      p.pour(7.0, 24.0, 11.4, 3.6);
      for (const [x, y] of [[6.0, 27.0], [19.4, 27.0], [12.7, 38.5]] as const) p.via(x, y);
      p.trace([[8.6, 37.0], [8.6, 40.0], [7.3, 43.5]], 0.3);
    },
  });
  const at = board.at;
  espModule(group, { at: at(12.7, 25.5 / 2 - C6_MODULE_OVERHANG_MM), w: 18, d: 25.5, canW: 15.8, canD: 17.6, canH: 2.3, antD: 6.0, pcb: 0x1a1b1e, lines: ['ESP32-C6-WROOM-1', 'N8'], padsPerSide: 14 });
  // J5: the current-measurement header, shipped with its jumper on (not a wiring point here)
  const tipY = board.top + HEADER_TIP_ABOVE_BOARD_MM * MM;
  addHeaderPins(group, { tips: [22.4, 24.94].map((y) => [at(5.4, y).x, tipY, at(5.4, y).z] as const), boardTop: board.top, boardBottom: board.bottom });
  jumperCap(group, { at: at(5.4, 23.67) });
  sot23(group, { at: at(12.7, 22.2), leads: 5 });
  ledSmd(group, { at: at(18.0, 22.2), code: '0603', color: 0xff3a2a, glow: 0.12 });
  qfn(group, { at: at(8.6, 35.0), size: 4, pins: 24 });
  ledSmd(group, { at: at(17.4, 35.0), code: '1206', color: 0xf2f2f2, glow: 0 });
  tactSmd(group, { at: at(4.8, 42.6), size: 3.6 });
  tactSmd(group, { at: at(20.6, 42.6), size: 3.6 });
  usbC(group, { at: at(7.3, 48.4), rot: south, overhangMm: 0.8 });
  usbC(group, { at: at(18.1, 48.4), rot: south, overhangMm: 0.8 });
  for (const [x, y, r] of [[10.2, 22.2, true], [15.2, 22.2, true], [12.7, 25.8, false], [11.6, 35.0, true], [14.6, 32.4, false]] as const) {
    chipPassive(group, { at: at(x, y), code: '0603', kind: r ? 'C' : 'R', rot: r ? Math.PI / 2 : 0, marking: r ? undefined : '103' });
  }
};

/**
 * WS2812B strip piece: the white flexible board on its adhesive tape, a 5050 LED and a 100 nF capacitor per LED, the two
 * power rails along the edges, copper pads either side of every cut line with the cut mark between them, the data hops
 * and direction arrows, and solder on the six end pads.
 */
export const buildWs2812Strip: PartBuilder = ({ group }) => {
  const g = WS2812_STRIP;
  const w = ws2812StripLength(g);
  group.add(box(w * MM, g.tapeMm * MM, g.dMm * MM, plastic(0xd8d2c2, 0.85), 0, (g.tapeMm / 2) * MM, 0));
  const board = buildPcb({
    key: `ws2812-strip-${g.leds}`,
    wMm: w,
    dMm: g.dMm,
    thicknessMm: g.thicknessMm,
    cornerMm: 0.1,
    mask: g.mask,
    yBottom: g.tapeMm * MM,
    draw: (p) => {
      p.trace([[0.5, g.padY.v], [w - 0.5, g.padY.v]], 1.4, 0.2);
      p.trace([[0.5, g.padY.g], [w - 0.5, g.padY.g]], 1.4, 0.2);
      for (let cut = 0; cut <= g.leds; cut += 1) {
        const x = cut * g.pitchMm;
        for (const side of [-1, 1]) {
          const px = x + side * g.padInsetMm;
          if (px < 0 || px > w) continue;
          for (const y of [g.padY.v, g.padY.d, g.padY.g]) p.pad(px, y, 1.8, 2.3, { finish: 'tin', radiusMm: 0.3 });
        }
        if (cut > 0 && cut < g.leds) p.silkLine([[x, 0.4], [x, g.dMm - 0.4]], 0.1);
      }
      for (let i = 0; i < g.leds; i += 1) {
        const cx = (i + 0.5) * g.pitchMm;
        p.silkRect(cx - 3.0, g.padY.d - 3.0, 6.0, 6.0, 0.1);
        p.trace([[cx - g.pitchMm / 2 + g.padInsetMm + 0.9, g.padY.d], [cx - 2.6, g.padY.d]], 0.35, 0.2);
        p.trace([[cx + 2.6, g.padY.d], [cx + g.pitchMm / 2 - g.padInsetMm - 0.9, g.padY.d]], 0.35, 0.2);
        p.silkLine([[cx + 3.8, 3.5], [cx + 5.4, 3.5]], 0.12);
        p.silkLine([[cx + 4.9, 3.1], [cx + 5.4, 3.5], [cx + 4.9, 3.9]], 0.12);
      }
      for (const pad of ws2812StripPads(g)) {
        const west = pad.x < w / 2;
        p.silkText(pad.silk, west ? pad.x + 1.3 : pad.x - 1.3, pad.y, 0.6, { align: west ? 'left' : 'right' });
      }
    },
  });
  group.add(board.mesh);
  const at = board.at;
  for (let i = 0; i < g.leds; i += 1) {
    const cx = (i + 0.5) * g.pitchMm;
    ws2812(group, { at: at(cx, g.padY.d) });
    chipPassive(group, { at: at(cx + 4.6, 6.7), code: '0603', kind: 'C' });
  }
  const blob = new THREE.SphereGeometry(0.75 * MM, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  for (const pad of ws2812StripPads(g)) {
    const m = new THREE.Mesh(blob, PBR.solder());
    m.scale.set(1.0, 0.35, 1.25);
    const a = at(pad.x, pad.y);
    m.position.set(a.x, board.top, a.z);
    group.add(m);
  }
};

/**
 * An SG90's body for assemblies: case in three shells, mounting tabs with their holes, output boss, spline, a round horn
 * and the sticker, standing on its base with the shaft up at the -x end, in its own group (place and turn the group).
 * Same sizes as the `servo_sg90` part; the assembly draws the lead.
 */
function sg90Body(parent: THREE.Object3D): THREE.Group {
  const s = SG90;
  const sub = new THREE.Group();
  parent.add(sub);
  const shell = plastic(s.color, 0.35, 0.35);
  const L = s.bodyL * MM;
  const W = s.bodyW * MM;
  const H = s.caseH * MM;
  const cuts = [0, 0.18, 0.82, 1];
  for (let i = 0; i < 3; i += 1) {
    const y0 = cuts[i]! * H;
    const y1 = cuts[i + 1]! * H;
    sub.add(box(L, y1 - y0 - 0.15 * MM, W, shell, 0, (y0 + y1) / 2, 0, 0.6 * MM));
  }
  const tabY = s.tabTop * MM - (s.tabT * MM) / 2;
  const tabLen = ((s.tabSpan - s.bodyL) / 2) * MM;
  for (const sx of [-1, 1]) {
    sub.add(box(tabLen + 0.6 * MM, s.tabT * MM, W, shell, sx * (L / 2 + tabLen / 2 - 0.3 * MM), tabY, 0, 0.4 * MM));
    sub.add(cyl(1.0 * MM, s.tabT * MM + 0.02, plastic(0x0a0a0b, 0.9), sx * (L / 2 + tabLen * 0.55), tabY, 0, 20));
  }
  const shaftX = -L / 2 + s.shaftFromEnd * MM;
  sub.add(cyl((s.bossD / 2) * MM, s.bossH * MM, shell, shaftX, H + (s.bossH / 2) * MM, 0, 48));
  const white = plastic(0xf5f5f0, 0.45);
  sub.add(cyl(2.4 * MM, 1.6 * MM, white, shaftX, H + (s.bossH + 0.8) * MM, 0, 24));
  sub.add(cyl(8.0 * MM, 1.6 * MM, white, shaftX, H + (s.bossH + 2.4) * MM, 0, 40));
  sideLabel(sub, ['SG90  9g', 'MICRO SERVO'], s.bodyL * 0.8, s.caseH * 0.36, 0, H * 0.48, -W / 2 - 0.0015, -1, { bg: 'rgba(244,244,240,0.96)' });
  return sub;
}

/**
 * A lead's plug with its header adapter (`n` pins, 3 for a servo as on the servo_sg90 part), pins ending at x `tipX`
 * and centred on z `zc` (cm). Returns the x where the wires go in.
 */
function servoPlug(group: THREE.Group, tipX: number, zc: number, n = 3): number {
  const housingL = 14 * MM;
  const housingEnd = tipX - 6.3 * MM;
  const housingStart = housingEnd - 2.5 * MM - housingL;
  const span = n * HEADER_PITCH_MM;
  group.add(box(housingL, 2.6 * MM, (span + 0.18) * MM, PBR.headerPlastic(), housingStart + housingL / 2, 1.3 * MM, zc, 0.25 * MM));
  group.add(box(2.5 * MM, 2.5 * MM, span * MM, PBR.headerPlastic(), housingEnd - 1.25 * MM, 1.4 * MM, zc, 0.2 * MM));
  for (let i = 0; i < n; i += 1) {
    const z = zc + (i - (n - 1) / 2) * HEADER_PITCH_MM * MM;
    group.add(box(8.8 * MM, 0.64 * MM, 0.64 * MM, PBR.gold(), housingEnd - 2.5 * MM + 4.4 * MM, 1.4 * MM, z));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.46 * MM, 0.6 * MM, 4), PBR.gold());
    tip.rotation.z = -Math.PI / 2;
    tip.rotation.x = Math.PI / 4;
    tip.position.set(tipX - 0.3 * MM, 1.4 * MM, z);
    group.add(tip);
  }
  return housingStart;
}

/**
 * Pan-tilt bracket with two SG90s: the base plate and its four holes, two split posts under the pan servo's tabs, the
 * pan servo standing in the base, the cradle on its horn carrying the tilt servo on its side between two end posts, the
 * U-shaped top bracket on the tilt horn (a pivot screw on the far side) with the 38 x 36 mm top plate, and both leads
 * running to their plugs east of the base.
 */
export const buildPanTiltBracket: PartBuilder = ({ group }) => {
  const T = PAN_TILT;
  const s = SG90;
  const b = T.base;
  const mm = (v: number) => v * MM;
  const nylon = plastic(0x1c1c1e, 0.78);
  const dark = plastic(0x070708, 0.9);
  const steel = PBR.steelDark();
  const hole = (x: number, y: number, z: number, d: number) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(mm(d / 2), 18), dark);
    m.rotation.x = -Math.PI / 2;
    m.position.set(mm(x), mm(y) + 0.002, mm(z));
    group.add(m);
  };
  // base plate and its four holes
  group.add(box(mm(b.w), mm(b.t), mm(b.d), nylon, 0, mm(b.t / 2), 0, mm(0.8)));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) hole((sx * b.holeDx) / 2, b.t, (sz * b.holeDz) / 2, b.holeD);
  // the pan servo standing on the base, its tabs on split posts (the lead runs out between the halves)
  const pan = sg90Body(group);
  pan.position.set(0, mm(b.t), 0);
  const postH = s.tabTop - s.tabT;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) group.add(box(mm(4.6), mm(postH), mm(2.8), nylon, mm(sx * 13.9), mm(b.t + postH / 2), mm(sz * 4.5), mm(0.4)));
  // the cradle on the pan horn
  const tc = T.tilt;
  const panTop = b.t + T.hornTop;
  const cx0 = tc.caseX - 0.9;
  const cx1 = tc.caseX + s.caseH + 0.9;
  const cz0 = tc.caseZ - s.tabSpan / 2 - 0.8;
  const cz1 = tc.caseZ + s.tabSpan / 2 + 0.8;
  group.add(box(mm(cx1 - cx0), mm(T.plateT), mm(cz1 - cz0), nylon, mm((cx0 + cx1) / 2), mm(panTop + T.plateT / 2), mm((cz0 + cz1) / 2), mm(0.6)));
  const cradleTop = panTop + T.plateT;
  // the tilt servo on its side: its shaft (local +y) along +x, its length (local +x) along +z, local +z up
  const tilt = sg90Body(group);
  tilt.setRotationFromMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)));
  tilt.position.set(mm(tc.caseX), mm(tc.axisY), mm(tc.caseZ));
  for (const sz of [-1, 1]) group.add(box(mm(2.5), mm(s.bodyW), mm(4.6), nylon, mm(tc.caseX + postH - 1.25), mm(cradleTop + s.bodyW / 2), mm(tc.caseZ + sz * 13.9), mm(0.4)));
  // the U-shaped top bracket: one arm on the tilt horn, a pivot screw through the other into the case's far end
  const hornX = tc.caseX + T.hornTop;
  const armBottom = tc.axisY - 5.5;
  const armH = T.top.y - armBottom;
  const armA = hornX + T.plateT / 2;
  const armB = tc.caseX - 0.9 - T.plateT / 2 - 0.5;
  for (const x of [armA, armB]) group.add(box(mm(T.plateT), mm(armH), mm(16), nylon, mm(x), mm(armBottom + armH / 2), 0, mm(0.6)));
  group.add(cylAlong('x', mm(1.0), mm(armB - tc.caseX), steel, mm((armB + tc.caseX) / 2), mm(tc.axisY), 0, 16));
  for (const x of [armA + T.plateT / 2 + 0.5, armB - T.plateT / 2 - 0.5]) group.add(cylAlong('x', mm(2.0), mm(1.0), steel, mm(x), mm(tc.axisY), 0, 20));
  const topX = (armA + armB) / 2;
  group.add(box(mm(T.top.w), mm(T.plateT), mm(T.top.d), nylon, mm(topX), mm(T.top.y + T.plateT / 2), 0, mm(0.8)));
  for (const [dx, dz] of [[-12, -12], [12, -12], [-12, 12], [12, 12]] as const) hole(topX + dx, T.top.y + T.plateT, dz, 2.2);
  // the two leads and their plugs
  const colors = [0x6b3f22, 0xc62d2d, 0xe8892a];
  const tipX = mm(T.plugTipX);
  const panIn = servoPlug(group, tipX, mm(T.plugZ.PAN));
  const tiltIn = servoPlug(group, tipX, mm(T.plugZ.TILT));
  const leadEnd = s.bodyL / 2 - 0.5;
  colors.forEach((col, i) => {
    const o = (i - 1) * 0.95;
    const jacket = siliconeJacket(col);
    const panPts = [
      v3(mm(leadEnd), mm(b.t + 3.5), mm(o)),
      v3(mm(15.0), mm(b.t + 3.0), mm(o)),
      v3(mm(19.8), mm(4.0), mm(o - 1.5)),
      v3(mm(21.0), mm(0.6), mm(o - 2.5)),
      v3(panIn - mm(1.5), mm(0.6), mm(T.plugZ.PAN + o * 1.6)),
      v3(panIn + mm(0.5), mm(1.25), mm(T.plugZ.PAN + (i - 1) * HEADER_PITCH_MM)),
    ];
    group.add(leadTube(panPts, mm(0.48), jacket, mm(2.2), 10));
    const x0 = tc.caseX + 3.5;
    const z0 = tc.caseZ + leadEnd;
    const tiltPts = [
      v3(mm(x0), mm(tc.axisY + o), mm(z0)),
      v3(mm(x0), mm(tc.axisY + o), mm(20.0)),
      v3(mm(x0 + o), mm(tc.axisY - 4), mm(24.0)),
      v3(mm(x0 + 1 + o), mm(20.0), mm(24.0)),
      v3(mm(-8 + o), mm(4.0), mm(22.0)),
      v3(mm(-3.0), mm(0.6), mm(20.0 + o)),
      v3(mm(21.0), mm(0.6), mm(17.0 + o)),
      v3(tiltIn - mm(1.5), mm(0.6), mm(T.plugZ.TILT + 2.5 + o * 1.6)),
      v3(tiltIn + mm(0.5), mm(1.25), mm(T.plugZ.TILT + (i - 1) * HEADER_PITCH_MM)),
    ];
    group.add(leadTube(tiltPts, mm(0.48), jacket, mm(2.2), 10));
  });
};

/* ================================================================== batch 4 */

/** Board points of a block of header pins centred on (cx, cy): `nx` along x by `ny` along y, 2.54 mm apart. */
function pinBlock(cx: number, cy: number, nx: number, ny: number): Array<readonly [number, number]> {
  const out: Array<readonly [number, number]> = [];
  for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) out.push([cx + (i - (nx - 1) / 2) * HEADER_PITCH_MM, cy + (j - (ny - 1) / 2) * HEADER_PITCH_MM]);
  return out;
}

/** Upright male pins on board points that are not wiring points in the catalog (ICSP, ESP header, jumper headers). */
function drawnPins(group: THREE.Group, board: PcbResult, pts: ReadonlyArray<readonly [number, number]>): void {
  const tipY = board.top + HEADER_TIP_ABOVE_BOARD_MM * MM;
  const tips = pts.map(([x, y]) => {
    const a = board.at(x, y);
    return [a.x, tipY, a.z] as const;
  });
  addHeaderPins(group, { tips, boardTop: board.top, boardBottom: board.bottom });
}

/**
 * Arduino Uno R4 WiFi: the Uno grid and female headers, USB-C and the DC jack on the west edge, the ESP32-S3-MINI-1,
 * the RA4M1, the 12 x 8 red LED matrix, the Qwiic socket, the ICSP and ESP headers (drawn only), the OFF holes, the
 * buck converter, the reset button and the LEDs. Plain text only, no logo artwork; part positions are estimates.
 */
export const buildArduinoUnoR4Wifi: PartBuilder = ({ group }) => {
  const g = ARDUINO_UNO_R4_WIFI;
  const L = R4_LAYOUT;
  const esp = pinBlock(L.espHeader.x, L.espHeader.y, 3, 2);
  const icsp = pinBlock(ARDUINO_ICSP_CENTRE[0], ARDUINO_ICSP_CENTRE[1], 2, 3);
  const board = moduleBoard(group, g, {
    labelMm: 0.85,
    draw: (p) => {
      p.silkText('DIGITAL (PWM~)', 46.0, 9.6, 1.25);
      p.silkText('POWER', 36.83, 44.6, 1.2);
      p.silkText('ANALOG IN', 57.15, 44.6, 1.2);
      p.silkText('UNO R4 WiFi', 48.5, 40.4, 1.7, { weight: 800 });
      ['L', 'TX', 'RX'].forEach((t, i) => p.silkText(t, 30.5 + i * 2.0, 13.4, 0.7));
      p.silkText('ON', 58.5, 14.6, 0.8);
      p.silkText('RESET', 5.0, 8.6, 0.8);
      esp.forEach(([x, y], i) => p.ring(x, y, 1.75, 1.02, { finish: 'tin', square: i === 0 }));
      icsp.forEach(([x, y], i) => p.ring(x, y, 1.75, 1.02, { finish: 'tin', square: i === 0 }));
      p.silkText('ESP', L.espHeader.x, L.espHeader.y + 3.4, 0.8);
      p.silkText('ICSP', ARDUINO_ICSP_CENTRE[0] + 4.3, ARDUINO_ICSP_CENTRE[1], 1.1, { rot: -Math.PI / 2 });
      for (const h of R4_OFF_HOLES) {
        p.ring(h.x, h.y, 1.75, 1.02, { finish: 'tin', square: h.id === 'VRTC' });
        p.silkText(h.id === 'OFF_GND' ? 'GND' : h.id, h.x, h.y - 2.0, 0.55);
      }
      p.silkText('I2C', L.qwiic.x - 1.0, L.qwiic.y - 4.2, 0.7);
      p.trace([[6.2, 13.6], [12.6, 13.6], [14.6, 15.6]], 0.3);
      p.trace([[6.2, 16.8], [12.6, 16.8], [14.6, 18.8]], 0.3);
      for (const [x, y] of [[12.0, 36.0], [33.0, 30.0], [34.0, 18.0], [62.0, 40.0], [8.0, 34.0]] as const) p.via(x, y);
    },
  });
  const at = board.at;
  usbC(group, { at: at(3.6, 15.24), rot: Math.PI / 2, overhangMm: 1.2 });
  barrelJack(group, { at: at(5.2, 44.8), rot: Math.PI / 2 });
  tactSmd(group, { at: at(5.0, 4.6), size: 5.0 });
  drawnPins(group, board, esp);
  drawnPins(group, board, icsp);
  espModule(group, { at: at(L.esp.x, L.esp.y), w: 15.4, d: 20.5, canW: 13.2, canD: 13.6, canH: 1.9, antD: 5.6, pcb: 0x1a1b1e, lines: ['ESP32-S3-MINI-1', 'N8'], padsPerSide: 0 });
  lqfp(group, { at: at(L.mcu.x, L.mcu.y), size: 10, pins: 64, pitch: 0.5, marking: ['R7FA4M1', 'AB3CFM'] });
  ledGrid(group, { at: at(L.matrix.x, L.matrix.y), cols: L.matrix.cols, rows: L.matrix.rows, pitch: L.matrix.pitch, color: 0xff3020 });
  qwiicSh(group, { at: at(L.qwiic.x, L.qwiic.y), rot: Math.PI / 2 });
  inductorShielded(group, { at: at(16.5, 38.5), size: 4.0, h: 2.0 });
  qfn(group, { at: at(16.5, 44.0), size: 3, pins: 16 });
  sot23(group, { at: at(8.5, 27.0), leads: 5 });
  qfn(group, { at: at(31.6, 22.0), size: 3.5, pins: 20 });
  [0xffa020, 0xffa020, 0xffa020].forEach((c, i) => ledSmd(group, { at: at(30.5 + i * 2.0, 11.5), code: '0603', color: c, glow: 0.03, rot: Math.PI / 2 }));
  ledSmd(group, { at: at(58.5, 16.5), code: '0603', color: 0x2ed060, glow: 0.12 });
  for (const [x, y, r] of [[20.0, 40.0, true], [32.0, 40.0, true], [26.0, 34.4, false], [26.0, 45.6, false], [8.5, 30.0, true], [31.6, 25.0, false], [12.8, 44.0, true]] as const) {
    chipPassive(group, { at: at(x, y), code: '0603', kind: r ? 'C' : 'R', rot: r ? Math.PI / 2 : 0, marking: r ? undefined : '103' });
  }
};

/**
 * STM32 Blue Pill: blue board, micro-USB at the north end, the 3.3 V regulator, the BOOT0 / BOOT1 jumper headers (both
 * caps on 0), the reset button, power and PC13 LEDs, the LQFP-48 turned 45 degrees, the 8 MHz and 32 kHz crystals.
 */
export const buildStm32BluePill: PartBuilder = ({ group }) => {
  const g = BLUE_PILL;
  const L = BLUE_PILL_LAYOUT;
  const boot = L.boot.x.flatMap((x) => [0, 1, 2].map((i) => [x, L.boot.y + i * HEADER_PITCH_MM] as const));
  const board = moduleBoard(group, g, {
    labelMm: 0.6,
    draw: (p) => {
      boot.forEach(([x, y], i) => p.ring(x, y, 1.6, 1.0, { finish: 'tin', square: i % 3 === 0 }));
      p.silkText('B0', L.boot.x[0], 9.0, 0.55);
      p.silkText('B1', L.boot.x[1], 9.0, 0.55);
      p.silkText('0', 8.0, L.boot.y, 0.55);
      p.silkText('1', 8.0, L.boot.y + 2 * HEADER_PITCH_MM, 0.55);
      p.silkText('RESET', L.reset[0], 23.0, 0.5);
      p.silkText('PWR', 6.3, 17.4, 0.45);
      p.silkText('PC13', 16.2, 17.4, 0.45);
      for (const [x, y] of [[7.0, 40.0], [15.5, 44.0], [11.25, 24.6]] as const) p.via(x, y);
    },
  });
  const at = board.at;
  microUsb(group, { at: at(g.wMm / 2, 2.5), rot: north, overhangMm: 1.0 });
  sot23(group, { at: at(g.wMm / 2, 7.2), leads: 5 });
  drawnPins(group, board, boot);
  for (const x of L.boot.x) jumperCap(group, { at: at(x, L.boot.y + HEADER_PITCH_MM / 2) });
  tactSmd(group, { at: at(L.reset[0], L.reset[1]), size: 4.5 });
  ledSmd(group, { at: at(6.3, 19.0), code: '0603', color: 0xff3a2a, glow: 0.12 });
  ledSmd(group, { at: at(16.2, 19.0), code: '0603', color: 0x2ed060, glow: 0.03 });
  lqfp(group, { at: at(L.mcu[0], L.mcu[1]), size: 7, pins: 48, pitch: 0.5, rot: Math.PI / 4, marking: ['STM32F103', 'C8T6'] });
  crystalHc49s(group, { at: at(g.wMm / 2, 43.5), rot: Math.PI / 2, marking: '8.000' });
  crystalSmd3225(group, { at: at(15.6, 37.8) });
  for (const [x, y, r] of [[6.5, 37.8, true], [6.5, 24.5, false], [16.0, 24.5, false], [6.5, 47.5, true]] as const) {
    chipPassive(group, { at: at(x, y), code: '0603', kind: r ? 'C' : 'R', rot: r ? Math.PI / 2 : 0, marking: r ? undefined : '102' });
  }
};

/**
 * WeAct Black Pill: black board, USB-C at the north end, the regulator, BOOT0 / NRST / KEY buttons, the F411 (QFN-48),
 * the 25 MHz and 32 kHz crystals, power and PC13 LEDs, and the empty footprint for the optional SPI flash.
 */
export const buildStm32BlackPill: PartBuilder = ({ group }) => {
  const g = BLACK_PILL;
  const cx = g.wMm / 2;
  const board = moduleBoard(group, g, {
    labelMm: 0.6,
    draw: (p) => {
      p.silkText('BOOT0', 6.0, 15.6, 0.5);
      p.silkText('NRST', cx, 15.6, 0.5);
      p.silkText('KEY', 14.78, 15.6, 0.5);
      for (let i = 0; i < 4; i += 1) for (const sx of [-1, 1]) p.pad(cx + sx * 2.7, 41.0 + (i - 1.5) * 1.27, 1.5, 0.6, { finish: 'tin' });
      p.silkRect(cx - 2.0, 38.0, 4.0, 6.0, 0.12);
      p.silkText('V3.1', cx, 47.0, 0.7);
      for (const [x, y] of [[6.0, 20.0], [14.8, 20.0], [cx, 34.0]] as const) p.via(x, y);
    },
  });
  const at = board.at;
  usbC(group, { at: at(cx, 3.675), rot: north, overhangMm: 0.8 });
  sot23(group, { at: at(cx, 9.4), leads: 5 });
  for (const x of [6.0, cx, 14.78]) tactSmd(group, { at: at(x, 13.0), size: 3.6 });
  qfn(group, { at: at(cx, 24.5), size: 7, pins: 48, marking: ['STM32F411', 'CEU6'] });
  crystalSmd3225(group, { at: at(cx - 2.8, 31.6) });
  crystalSmd3225(group, { at: at(cx + 2.8, 31.6) });
  ledSmd(group, { at: at(6.3, 35.5), code: '0603', color: 0xff3a2a, glow: 0.12 });
  ledSmd(group, { at: at(14.5, 35.5), code: '0603', color: 0x3a7bff, glow: 0.03 });
  for (const [x, y, r] of [[5.6, 24.5, true], [15.2, 24.5, true], [cx, 19.6, false], [cx, 29.0, true]] as const) {
    chipPassive(group, { at: at(x, y), code: '0402', kind: r ? 'C' : 'R', rot: r ? Math.PI / 2 : 0 });
  }
};

/**
 * Digispark: blue board whose west end is the USB-A plug (four gold fingers, the outer two longer), the ATtiny85, the
 * 78M05 in its DPAK, the power and P1 LEDs, the USB zeners and resistors, and the nine bare holes with their labels.
 */
export const buildDigispark: PartBuilder = ({ group }) => {
  const g = DIGISPARK;
  const board = moduleBoard(group, g, {
    draw: (p) => {
      for (const [y, x0] of [[5.75, 0.6], [8.25, 1.4], [10.75, 1.4], [13.25, 0.6]] as const) p.pad((x0 + 7.6) / 2, y, 7.6 - x0, 1.5, { finish: 'gold', radiusMm: 0.3 });
      for (const y of [5.75, 8.25, 10.75, 13.25]) p.trace([[7.6, y], [10.4, y]], 0.4);
      for (const h of DIGISPARK_HOLES) {
        p.ring(h.x, h.y, 1.8, 1.0, { finish: 'tin', square: h.id === 'P0' || h.id === '5V' });
        if (h.id.startsWith('P')) p.silkText(h.id, h.x - 1.6, h.y, 0.6, { align: 'right' });
        else p.silkText(h.id, h.x, h.y - 1.7, 0.55);
      }
      p.silkText('Digispark', 15.5, 1.3, 0.7);
      p.via(13.0, 9.5);
      p.via(21.5, 4.0);
    },
  });
  const at = board.at;
  soic(group, { at: at(15.5, 5.6), pins: 8, marking: ['ATTINY85', '20SU'] });
  dpak(group, { at: at(20.5, 12.8), marking: ['78M05'] });
  ledSmd(group, { at: at(11.4, 11.4), code: '0603', color: 0xff3a2a, glow: 0.12, rot: Math.PI / 2 });
  ledSmd(group, { at: at(13.2, 11.4), code: '0603', color: 0x2ed060, glow: 0.03, rot: Math.PI / 2 });
  for (const [x, y, r] of [[10.6, 6.6, true], [10.6, 9.0, true], [12.6, 13.6, false], [14.6, 13.6, false], [15.5, 9.4, false]] as const) {
    chipPassive(group, { at: at(x, y), code: '0805', kind: r ? 'C' : 'R', rot: r ? Math.PI / 2 : 0, marking: r ? undefined : '1K5' });
  }
};

/* ================================================================== batch 5 */

/**
 * Teensy 4.0: green board, micro-USB at the north end, the regulator and the bootloader chip, the i.MX RT1062 (BGA,
 * no visible leads), its flash, the orange LED on pin 13 and the program button at the south end.
 */
export const buildTeensy40: PartBuilder = ({ group }) => {
  const g = TEENSY_40;
  const cx = g.wMm / 2;
  const board = moduleBoard(group, g, {
    labelMm: 0.55,
    draw: (p) => {
      p.silkText('Teensy 4.0', cx, 29.4, 0.8);
      p.pour(4.2, 11.0, 9.4, 12.0);
      for (const [x, y] of [[4.6, 23.6], [13.2, 23.6], [cx, 10.6]] as const) p.via(x, y);
    },
  });
  const at = board.at;
  microUsb(group, { at: at(cx, 2.4), rot: north, overhangMm: 1.0 });
  sot23(group, { at: at(12.6, 7.2), leads: 5 });
  qfn(group, { at: at(5.2, 7.4), size: 3, pins: 24 });
  const c = at(cx, 17.0);
  group.add(mesh(rbox(10, 1.0, 10, 0.3), PBR.icEpoxy(), c.x, board.top + 0.5 * MM, c.z));
  const mark = markingTop(['MIMXRT1062', 'DVJ6B'], 10, 10, board.top + 1.0 * MM);
  mark.position.x += c.x;
  mark.position.z += c.z;
  group.add(mark);
  qfn(group, { at: at(cx, 25.2), size: 5, sizeD: 6, pins: 8, marking: ['W25Q16'] });
  ledSmd(group, { at: at(13.5, 31.4), code: '0603', color: 0xffa020, glow: 0.04 });
  tactSmd(group, { at: at(cx, 32.8), size: 3.0 });
  for (const [x, y] of [[3.8, 17.0], [13.98, 17.0], [cx, 11.4]] as const) chipPassive(group, { at: at(x, y), code: '0402', kind: 'C', rot: Math.PI / 2 });
};

/**
 * Raspberry Pi 4 Model B: green board, the 40-pin header, the Ethernet and two USB stacks over the east edge (blue
 * tongues on the middle one), USB-C, two micro-HDMI and the A/V jack on the south edge, the camera and display ribbon
 * sockets, the SoC under its metal lid, the RAM, the USB 3 chip, the wireless module's can, the power chip and the PoE
 * pins. Plain text only, no logo.
 */
export const buildRaspberryPi4: PartBuilder = ({ group }) => {
  const g = RPI_4B;
  const L = RPI_4B_LAYOUT;
  const poe = pinBlock(61.5, 9.6, 2, 2);
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.silkText('Raspberry Pi 4 Model B', 38.0, 33.0, 1.5);
      p.silkText('J8', 5.6, 3.5, 0.9);
      p.silkText('1', 8.37, 6.6, 0.8);
      poe.forEach(([x, y], i) => p.ring(x, y, 1.75, 1.02, { finish: 'tin', square: i === 0 }));
      p.silkText('PoE', 61.5, 12.8, 0.8);
      p.silkText('DISPLAY', 7.6, L.dsi.y, 0.8, { rot: -Math.PI / 2 });
      p.silkText('CAMERA', L.csi.x + 3.6, L.csi.y, 0.8, { rot: -Math.PI / 2 });
      p.silkText('POWER', L.usbC, 47.0, 0.8);
      p.silkText('HDMI0', L.hdmi[0], 48.6, 0.8);
      p.silkText('HDMI1', L.hdmi[1], 48.6, 0.8);
      p.silkText('A/V', L.av, 43.6, 0.8);
      p.pour(40.0, 16.0, 13.0, 12.0);
      for (const [x, y] of [[19.0, 26.0], [39.0, 30.0], [57.0, 24.0], [24.0, 40.0], [60.0, 32.0]] as const) p.via(x, y);
      for (let i = 0; i < 6; i += 1) p.trace([[38.0, 18.0 + i * 1.6], [54.0, 18.0 + i * 1.6]], 0.25);
    },
  });
  const at = board.at;
  const east = -Math.PI / 2;
  const edge = g.wMm + L.eastOverhangMm;
  rj45(group, { at: at(edge - 21.3 / 2, L.eth.y), rot: east });
  usbAStack(group, { at: at(edge - 17.3 / 2, L.usbMid.y), rot: east, tongue: 0x2f6fd6 });
  usbAStack(group, { at: at(edge - 17.3 / 2, L.usbSouth.y), rot: east, tongue: 0x18181a });
  usbC(group, { at: at(L.usbC, 52.4), rot: south, overhangMm: 0.6 });
  for (const x of L.hdmi) microHdmi(group, { at: at(x, 53.4), rot: south });
  avJack(group, { at: at(L.av, 50.8), rot: south });
  ffcConnector(group, { at: at(L.dsi.x, L.dsi.y), rot: Math.PI / 2, w: 21 });
  ffcConnector(group, { at: at(L.csi.x, L.csi.y), rot: Math.PI / 2, w: 21 });
  const s = at(L.soc.x, L.soc.y);
  group.add(mesh(rbox(17, 0.8, 17, 0.3), plastic(0x24432f, 0.6), s.x, board.top + 0.4 * MM, s.z));
  group.add(mesh(rbox(15, 1.6, 15, 0.6, 3), PBR.nickel(), s.x, board.top + 1.6 * MM, s.z));
  const ram = at(46.5, 23.5);
  group.add(mesh(rbox(15, 1.0, 11, 0.3), PBR.icEpoxy(), ram.x, board.top + 0.5 * MM, ram.z));
  qfn(group, { at: at(64.0, 25.0), size: 7, pins: 56, marking: ['VL805'] });
  const can = at(13.0, 16.0);
  group.add(mesh(rbox(11, 1.5, 13, 0.4, 3), PBR.nickel(), can.x, board.top + 0.75 * MM, can.z));
  qfn(group, { at: at(21.0, 44.5), size: 6, pins: 40 });
  inductorShielded(group, { at: at(15.0, 42.0), size: 3.0, h: 1.5 });
  inductorShielded(group, { at: at(27.5, 42.0), size: 3.0, h: 1.5 });
  drawnPins(group, board, poe);
  ledSmd(group, { at: at(1.8, 44.0), code: '0603', color: 0xff3a2a, glow: 0.12, rot: Math.PI / 2 });
  ledSmd(group, { at: at(1.8, 46.5), code: '0603', color: 0x2ed060, glow: 0.04, rot: Math.PI / 2 });
  for (const [x, y, r] of [[37.6, 15.0, true], [37.6, 31.0, true], [55.5, 20.0, true], [55.5, 27.0, true], [18.0, 39.0, false], [24.5, 47.5, false]] as const) {
    chipPassive(group, { at: at(x, y), code: '0402', kind: r ? 'C' : 'R', rot: r ? Math.PI / 2 : 0 });
  }
};

/**
 * 60 mm mecanum wheels, left-hand (west) and right-hand (east): two aluminium plates and a hub each, the plates' lugs
 * holding the roller ends, and the 16 barrel rollers at 45 degrees as one instanced mesh (the lugs as another).
 */
export const buildMecanumWheelSet: PartBuilder = ({ group }) => {
  const W = MECANUM_60;
  const R = W.diameterMm / 2;
  const rc = R - W.rollerMaxRMm;
  const prof = mecanumRollerProfile();
  const lathe = [new THREE.Vector2(0, prof[0]![1] * MM), ...prof.map(([r, s]) => new THREE.Vector2(r * MM, s * MM)), new THREE.Vector2(0, prof[prof.length - 1]![1] * MM)];
  const n = 2 * W.rollers;
  const rollers = new THREE.InstancedMesh(new THREE.LatheGeometry(lathe, 20), PBR.rubber(), n);
  const lugs = new THREE.InstancedMesh(new THREE.BoxGeometry(2.4 * MM, 6.0 * MM, 3.6 * MM), PBR.aluminium(), 2 * n);
  const up = new THREE.Vector3(0, 1, 0);
  const one = new THREE.Vector3(1, 1, 1);
  const m = new THREE.Matrix4();
  let k = 0;
  let j = 0;
  for (const [hand, cx] of [
    [1, MECANUM_WHEEL_X.left],
    [-1, MECANUM_WHEEL_X.right],
  ] as const) {
    for (let i = 0; i < W.rollers; i += 1) {
      const phi = (i / W.rollers) * Math.PI * 2;
      const radial = new THREE.Vector3(0, Math.cos(phi), Math.sin(phi));
      const tangent = new THREE.Vector3(0, -Math.sin(phi), Math.cos(phi));
      const axis = new THREE.Vector3(Math.SQRT1_2, 0, 0).addScaledVector(tangent, hand * Math.SQRT1_2);
      const pos = new THREE.Vector3(cx * MM, R * MM, 0).addScaledVector(radial, rc * MM);
      rollers.setMatrixAt(k, m.compose(pos, new THREE.Quaternion().setFromUnitVectors(up, axis), one));
      k += 1;
      for (const end of [-1, 1]) {
        // the lug sits against the plate at the roller's end, pointing out along the end's radius
        const e = pos.clone().addScaledVector(axis, end * (W.rollerLenMm / 2) * MM);
        const psi = Math.atan2(e.z, e.y - R * MM);
        const rho = Math.hypot(e.z, e.y - R * MM) - 1.6 * MM;
        const lugPos = new THREE.Vector3((cx + Math.sign(e.x - cx * MM) * (W.plateGapMm / 2 - 1.2)) * MM, R * MM + rho * Math.cos(psi), rho * Math.sin(psi));
        lugs.setMatrixAt(j, m.compose(lugPos, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), psi), one));
        j += 1;
      }
    }
    for (const sx of [-1, 1]) group.add(cylAlong('x', W.plateRMm * MM, 1.5 * MM, PBR.aluminium(), (cx + (sx * W.plateGapMm) / 2) * MM, R * MM, 0, 48));
    group.add(cylAlong('x', W.hubRMm * MM, W.widthMm * MM, PBR.aluminiumBrushed(), cx * MM, R * MM, 0, 32));
    for (const sx of [-1, 1]) {
      const hex = new THREE.Mesh(new THREE.CircleGeometry(3.4 * MM, 6), plastic(0x0a0a0b, 0.9));
      hex.rotation.y = (sx * Math.PI) / 2;
      hex.position.set((cx + (sx * W.widthMm) / 2) * MM + sx * 0.002, R * MM, 0);
      group.add(hex);
    }
  }
  rollers.castShadow = true;
  lugs.castShadow = true;
  group.add(rollers, lugs);
};

/**
 * RPLIDAR A1: the teardrop base (round under the head, narrowing to the motor end), the motor and its pulley, the belt,
 * the scanner head as its own group (`userData.spinAxis` 'y', for a later animation) with the optical window, and the
 * cable to its 7-pin plug east of the base.
 */
export const buildRplidarA1: PartBuilder = ({ group }) => {
  const L = RPLIDAR_A1;
  const mm = (v: number) => v * MM;
  const housing = plastic(0x1b1c1f, 0.62);
  const r1 = L.widthMm / 2;
  const r2 = 18;
  const x2 = L.lengthMm / 2 - r2;
  const alpha = Math.acos((r1 - r2) / (x2 - L.headX));
  const outline = new THREE.Shape();
  outline.absarc(L.headX, 0, r1, alpha, 2 * Math.PI - alpha, false);
  outline.absarc(x2, 0, r2, -alpha, alpha, false);
  outline.closePath();
  const baseGeo = new THREE.ExtrudeGeometry(outline, { depth: 16, bevelEnabled: true, bevelThickness: 1.0, bevelSize: 1.0, bevelSegments: 2, curveSegments: 48 });
  baseGeo.rotateX(-Math.PI / 2);
  baseGeo.scale(MM, MM, MM);
  const base = new THREE.Mesh(baseGeo, housing);
  base.position.y = mm(1.0);
  base.castShadow = true;
  group.add(base);
  group.add(cyl(mm(33), mm(3.0), plastic(0x2a2c30, 0.7), mm(L.headX), mm(18.5), 0, 64));
  // the motor and its pulley at the east end, the belt round both pulleys
  group.add(cyl(mm(6), mm(3.0), PBR.steelDark(), mm(L.motorX), mm(18.5), 0, 24));
  group.add(cyl(mm(3.5), mm(3.0), PBR.brass(), mm(L.motorX), mm(L.baseTopMm + 1.5), 0, 24));
  const beltPts: THREE.Vector3[] = [];
  const pr = 26;
  const ar = Math.acos((pr - 3.5) / (L.motorX - L.headX));
  for (let a = ar; a <= 2 * Math.PI - ar + 1e-6; a += Math.PI / 24) beltPts.push(v3(mm(L.headX + pr * Math.cos(a)), mm(L.baseTopMm + 2.0), mm(pr * Math.sin(a))));
  for (let a = -ar; a <= ar + 1e-6; a += Math.PI / 12) beltPts.push(v3(mm(L.motorX + 3.5 * Math.cos(a)), mm(L.baseTopMm + 2.0), mm(3.5 * Math.sin(a))));
  beltPts.push(beltPts[0]!.clone());
  group.add(leadTube(beltPts, mm(0.7), PBR.rubber(), mm(1.0), 8));
  // the scanner head, turning about its own vertical axis
  const head = new THREE.Group();
  head.position.set(mm(L.headX), 0, 0);
  head.userData.spinAxis = 'y';
  group.add(head);
  head.add(cyl(mm(pr), mm(3.5), plastic(0x2a2c30, 0.6), 0, mm(L.baseTopMm + 1.75), 0, 64));
  head.add(cyl(mm(L.headDiaMm / 2), mm(27.5), housing, 0, mm(L.baseTopMm + 3.5 + 13.75), 0, 64));
  head.add(cyl(mm(L.headDiaMm / 2 - 2), mm(4.0), plastic(0x121315, 0.5, 0.1), 0, mm(L.heightMm - 2.0), 0, 64));
  const glass = PBR.glassBlack();
  head.add(box(mm(1.6), mm(11), mm(18), glass, mm(-L.headDiaMm / 2 - 0.4), mm(37), 0, mm(0.4)));
  for (const z of [-4.5, 4.5]) head.add(cylAlong('x', mm(2.6), mm(1.2), PBR.lensGlass(), mm(-L.headDiaMm / 2 - 1.4), mm(37), mm(z), 24));
  // the cable from the base's east end to the plug
  const tipX = mm(L.plugTipX);
  const plugIn = servoPlug(group, tipX, 0, L.pins.length);
  const colors = [0xe8c11c, 0x2aa04a, 0xc62d2d, 0x1a1a1b, 0x3a3a3c, 0x2f6fd6, 0xe8892a];
  colors.forEach((col, i) => {
    const o = (i - 3) * 0.95;
    const pts = [v3(mm(L.lengthMm / 2 - 1.0), mm(4.0), mm(o)), v3(mm(L.lengthMm / 2 + 2.0), mm(2.0), mm(o)), v3(plugIn - mm(1.0), mm(0.9), mm((i - 3) * 2.0)), v3(plugIn + mm(0.5), mm(1.25), mm((i - 3) * HEADER_PITCH_MM))];
    group.add(leadTube(pts, mm(0.45), siliconeJacket(col), mm(1.6), 8));
  });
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
  rpi_pico_w: buildRpiPicoW,
  esp01s: buildEsp01s,
  esp32_c6_devkit: buildEsp32C6Devkit,
  ws2812_strip: buildWs2812Strip,
  pan_tilt_bracket: buildPanTiltBracket,
  arduino_uno_r4_wifi: buildArduinoUnoR4Wifi,
  stm32_blue_pill: buildStm32BluePill,
  stm32_black_pill: buildStm32BlackPill,
  attiny85_digispark: buildDigispark,
  teensy_40: buildTeensy40,
  rpi_4_5: buildRaspberryPi4,
  mecanum_wheel_set: buildMecanumWheelSet,
  rplidar_a1: buildRplidarA1,
};
