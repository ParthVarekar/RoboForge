import * as THREE from 'three';
import { HEADER_TIP_ABOVE_BOARD_MM } from '../../catalog/boardGeometry';
import {
  ARDUINO_16U2_ICSP_CENTRE,
  ARDUINO_ICSP_CENTRE,
  ARDUINO_LEONARDO,
  ARDUINO_MEGA,
  ARDUINO_UNO,
  type ModuleGeom,
} from '../../catalog/moduleGeometry';
import type { BoardPainter } from '../kit/boardArt';
import { addHeaderPins } from '../kit/headers';
import { chipPassive, crystalHc49s, crystalSmd3225, diodeSma, electrolyticSmd, ledSmd, lqfp, microUsb, qfn, soic, sot223, sot23, tactSmd } from '../kit/packages';
import { MM, type PcbResult } from '../kit/pcb';
import { barrelJack, dip, usbB } from '../kit/thruhole';
import { moduleBoard } from './moduleKit';
import type { PartBuilder } from './types';

/**
 * Arduino boards with the Uno shield layout (catalog/moduleGeometry.ts): USB socket and DC jack on the west edge,
 * female headers on the shield grid, the ICSP headers, the regulator, the reset button and the L / TX / RX / ON LEDs.
 * Plain silkscreen text only: no logo artwork. What is measured and what is placed from photos:
 * docs/05_COMPONENT_REFERENCE.md ("Arduino boards").
 */

type Pt = readonly [number, number];

/** The six pins of a 2 x 3 ICSP header around its centre: three along y (main chip) or along x (16U2). */
function icspPins(c: Pt, along: 'x' | 'y'): Pt[] {
  const out: Pt[] = [];
  for (let i = -1; i <= 1; i += 1) {
    for (const j of [-0.5, 0.5]) out.push(along === 'y' ? [c[0] + j * 2.54, c[1] + i * 2.54] : [c[0] + i * 2.54, c[1] + j * 2.54]);
  }
  return out;
}

function icspArt(p: BoardPainter, c: Pt, along: 'x' | 'y', label: string, labelAt: Pt): void {
  icspPins(c, along).forEach(([x, y], i) => p.ring(x, y, 1.75, 1.02, { finish: 'tin', square: i === 0 }));
  const [hw, hh] = along === 'y' ? [5.08, 7.62] : [7.62, 5.08];
  p.silkRect(c[0] - hw / 2 - 0.3, c[1] - hh / 2 - 0.3, hw + 0.6, hh + 0.6, 0.18);
  p.silkText(label, labelAt[0], labelAt[1], 1.1, along === 'y' ? { rot: -Math.PI / 2 } : {});
}

/** Male 2 x 3 ICSP pins (drawn only; they are not wiring points in the catalog yet). */
function icspHeader(group: THREE.Group, g: ModuleGeom, board: PcbResult, c: Pt, along: 'x' | 'y'): void {
  const tipY = board.top + HEADER_TIP_ABOVE_BOARD_MM * MM;
  const tips = icspPins(c, along).map(([x, y]) => [(x - g.wMm / 2) * MM, tipY, (y - g.dMm / 2) * MM] as const);
  addHeaderPins(group, { tips, boardTop: board.top, boardBottom: board.bottom });
}

interface Layout {
  ledX: number;
  onLed: Pt;
  reset: Pt;
  regulator: Pt;
}

/** The silkscreen and copper the three boards share: LED and button labels, the power-input area, header captions. */
function commonArt(p: BoardPainter, l: Layout): void {
  p.silkText('L', l.ledX - 2.4, 11.18, 1.1);
  p.silkText('TX', l.ledX - 2.8, 16.76, 1.1);
  p.silkText('RX', l.ledX - 2.8, 19.05, 1.1);
  p.silkText('ON', l.onLed[0], l.onLed[1] - 2.0, 1.1);
  p.silkText('RESET', l.reset[0] + 0.4, l.reset[1] + 3.6, 0.9);
  p.silkText('DIGITAL (PWM~)', 41.0, 9.6, 1.25);
  for (const [x, y] of [[13.0, 25.0], [24.5, 13.0], [30.0, 25.0], [12.0, 31.0], [22.5, 36.5], [40.0, 15.0]] as const) p.via(x, y);
  p.pour(1.0, 24.0, 10.5, 7.0);
}

/** Captions over the power and analog headers (the Uno's chip covers that strip, so only the other boards print them). */
function headerCaptions(p: BoardPainter, analogX: number): void {
  p.silkText('POWER', 36.83, 44.6, 1.2);
  p.silkText('ANALOG IN', analogX, 44.6, 1.2);
}

/** The parts the three boards share: USB socket, DC jack, regulator and its capacitors, reset button, LEDs, ICSP. */
function commonParts(group: THREE.Group, g: ModuleGeom, board: PcbResult, l: Layout, usb: 'b' | 'micro'): void {
  const at = board.at;
  if (usb === 'b') usbB(group, { at: at(1.7, 15.24), rot: Math.PI / 2 });
  else microUsb(group, { at: at(2.5, 13.97), rot: Math.PI / 2, overhangMm: 1.0 });
  barrelJack(group, { at: at(5.2, 44.8), rot: Math.PI / 2 });
  sot223(group, { at: at(l.regulator[0], l.regulator[1]), rot: Math.PI / 2, marking: ['NCP1117', '5.0'] });
  electrolyticSmd(group, { at: at(15.8, 36.2), dMm: 6.3, hMm: 5.4 });
  electrolyticSmd(group, { at: at(15.8, 43.0), dMm: 6.3, hMm: 5.4 });
  diodeSma(group, { at: at(21.5, 45.2), rot: Math.PI / 2, marking: 'M7' });
  tactSmd(group, { at: at(l.reset[0], l.reset[1]), size: 6.0 });
  ledSmd(group, { at: at(l.ledX, 11.18), code: '0805', color: 0xffa020, glow: 0.03 });
  ledSmd(group, { at: at(l.ledX, 16.76), code: '0805', color: 0xffa020, glow: 0.03 });
  ledSmd(group, { at: at(l.ledX, 19.05), code: '0805', color: 0xffa020, glow: 0.03 });
  ledSmd(group, { at: at(l.onLed[0], l.onLed[1]), code: '0805', color: 0x2ed060, glow: 0.12 });
  for (const y of [11.18, 16.76, 19.05]) chipPassive(group, { at: at(l.ledX + 3.0, y), code: '0603', kind: 'R', marking: '102' });
  chipPassive(group, { at: at(l.onLed[0] + 3.0, l.onLed[1]), code: '0603', kind: 'R', marking: '102' });
  icspHeader(group, g, board, ARDUINO_ICSP_CENTRE, 'y');
}

/* ================================================================== Uno R3 */

const UNO_LAYOUT: Layout = { ledX: 27.94, onLed: [58.42, 16.76], reset: [6.35, 3.94], regulator: [7.75, 35.94] };
/** The ATmega328P's socket: rows 7.62 mm apart, notch towards the ICSP (east). Centre placed from photos. */
const UNO_DIP_CENTRE: Pt = [48.26, 41.91];

/** Fanned traces from the 328P's legs to the digital and analog headers (a few of the real ones, for the look). */
function unoTraces(p: BoardPainter): void {
  const north = UNO_DIP_CENTRE[1] - 3.81;
  const south = UNO_DIP_CENTRE[1] + 3.81;
  const legX = (pin: number) => (pin <= 14 ? UNO_DIP_CENTRE[0] + (6.5 - (pin - 1)) * 2.54 : UNO_DIP_CENTRE[0] + (pin - 15 - 6.5) * 2.54);
  // D0-D4 on legs 2-6 run almost straight north
  [[2, 63.5], [3, 60.96], [4, 58.42], [5, 55.88], [6, 53.34]].forEach(([pin, hx]) => {
    const x = legX(pin!);
    p.trace([[x, north - 1.2], [x, 12.0], [hx!, 9.0], [hx!, 4.0]], 0.3);
  });
  // D5-D8 on legs 11-14 fan out to the east
  [[11, 50.8], [12, 48.26], [13, 45.72], [14, 41.656]].forEach(([pin, hx]) => {
    const x = legX(pin!);
    p.trace([[x, north - 1.2], [x, 30.0], [hx!, 19.5], [hx!, 4.0]], 0.3);
  });
  // A0-A5 on legs 23-28 drop to the analog header
  [[23, 50.8], [24, 53.34], [25, 55.88], [26, 58.42], [27, 60.96], [28, 63.5]].forEach(([pin, hx]) => {
    const x = legX(pin!);
    p.trace([[x, south + 1.2], [x, 47.6], [hx!, 49.0]], 0.3);
  });
  for (let pin = 1; pin <= 28; pin += 1) p.ring(legX(pin), pin <= 14 ? north : south, 1.6, 0.9, { finish: 'tin', square: pin === 1 });
}

export const buildArduinoUno: PartBuilder = ({ group }) => {
  const g = ARDUINO_UNO;
  const board = moduleBoard(group, g, {
    labelMm: 0.85,
    draw: (p) => {
      unoTraces(p);
      commonArt(p, UNO_LAYOUT);
      icspArt(p, ARDUINO_ICSP_CENTRE, 'y', 'ICSP', [ARDUINO_ICSP_CENTRE[0] - 4.3, ARDUINO_ICSP_CENTRE[1]]);
      icspArt(p, ARDUINO_16U2_ICSP_CENTRE, 'x', 'ICSP', [ARDUINO_16U2_ICSP_CENTRE[0], ARDUINO_16U2_ICSP_CENTRE[1] + 4.0]);
      p.silkText('UNO', 50.0, 26.0, 6.0, { weight: 800 });
      p.silkText('16U2', 21.5, 25.0, 0.8);
    },
  });
  const at = board.at;
  commonParts(group, g, board, UNO_LAYOUT, 'b');
  icspHeader(group, g, board, ARDUINO_16U2_ICSP_CENTRE, 'x');
  dip(group, { at: at(UNO_DIP_CENTRE[0], UNO_DIP_CENTRE[1]), pins: 28, socket: true, rot: -Math.PI / 2, marking: ['ATMEGA328P-PU', '2412'] });
  qfn(group, { at: at(21.5, 21.0), size: 5, pins: 32, marking: ['ATMEGA16U2', 'MU'] });
  crystalHc49s(group, { at: at(21.0, 29.0), marking: '16.000' });
  crystalSmd3225(group, { at: at(33.0, 33.6) }); // the 328P's 16 MHz ceramic resonator
  soic(group, { at: at(40.5, 31.0), pins: 8, marking: ['LMV358'], rot: Math.PI / 2 });
  sot23(group, { at: at(44.0, 21.5), leads: 5, marking: ['LP2985'] });
  for (const [x, y, r] of [[17.6, 21.0, true], [25.4, 21.0, true], [21.5, 24.6, false], [16.0, 26.5, false], [26.0, 29.0, true], [36.2, 33.6, true], [44.0, 24.6, false]] as const) {
    chipPassive(group, { at: at(x, y), code: '0603', kind: r ? 'C' : 'R', rot: r ? Math.PI / 2 : 0, marking: r ? undefined : '103' });
  }
};

/* ================================================================== Leonardo */

const LEONARDO_LAYOUT: Layout = { ledX: 27.94, onLed: [58.42, 16.76], reset: [6.35, 3.94], regulator: [7.75, 35.94] };

export const buildArduinoLeonardo: PartBuilder = ({ group }) => {
  const g = ARDUINO_LEONARDO;
  const board = moduleBoard(group, g, {
    labelMm: 0.85,
    draw: (p) => {
      commonArt(p, LEONARDO_LAYOUT);
      icspArt(p, ARDUINO_ICSP_CENTRE, 'y', 'ICSP', [ARDUINO_ICSP_CENTRE[0] - 4.3, ARDUINO_ICSP_CENTRE[1]]);
      headerCaptions(p, 57.15);
      p.silkText('LEONARDO', 47.0, 41.0, 3.4, { weight: 800 });
      p.pour(36.0, 22.0, 20.0, 14.0);
      // the 32U4's USB pair and a few signal runs to the headers
      p.trace([[4.0, 13.4], [14.0, 13.4], [38.0, 26.0]], 0.35);
      p.trace([[4.0, 14.6], [14.0, 14.6], [38.0, 27.2]], 0.35);
      for (const hx of [45.72, 48.26, 50.8, 53.34, 55.88, 58.42, 60.96, 63.5]) {
        p.trace([[hx, 4.0], [hx, 12.0], [hx - 4.0, 20.0]], 0.3);
        p.via(hx - 4.0, 20.0);
      }
    },
  });
  const at = board.at;
  commonParts(group, g, board, LEONARDO_LAYOUT, 'micro');
  lqfp(group, { at: at(46.0, 29.0), size: 10, pins: 44, pitch: 0.8, marking: ['ATMEGA32U4', '-AU 2412'] });
  crystalSmd3225(group, { at: at(36.5, 34.5) });
  soic(group, { at: at(36.0, 18.0), pins: 8, marking: ['LMV358'], rot: Math.PI / 2 });
  sot23(group, { at: at(30.5, 31.0), leads: 5, marking: ['LP2985'] });
  for (const [x, y, r] of [[40.0, 29.0, true], [52.0, 29.0, true], [46.0, 23.0, false], [46.0, 35.0, false], [33.5, 34.5, true], [39.5, 34.5, true]] as const) {
    chipPassive(group, { at: at(x, y), code: '0603', kind: r ? 'C' : 'R', rot: r ? Math.PI / 2 : 0, marking: r ? undefined : '103' });
  }
};

/* ================================================================== Mega 2560 R3 */

const MEGA_LAYOUT: Layout = { ledX: 27.97, onLed: [76.23, 16.5], reset: [6.25, 4.56], regulator: [8.66, 35.55] };
const MEGA_CHIP: Pt = [50.83, 24.98];

export const buildArduinoMega: PartBuilder = ({ group }) => {
  const g = ARDUINO_MEGA;
  const board = moduleBoard(group, g, {
    labelMm: 0.8,
    draw: (p) => {
      commonArt(p, MEGA_LAYOUT);
      icspArt(p, ARDUINO_ICSP_CENTRE, 'y', 'ICSP', [ARDUINO_ICSP_CENTRE[0] + 4.3, ARDUINO_ICSP_CENTRE[1]]);
      icspArt(p, ARDUINO_16U2_ICSP_CENTRE, 'x', 'ICSP', [ARDUINO_16U2_ICSP_CENTRE[0], ARDUINO_16U2_ICSP_CENTRE[1] + 4.0]);
      headerCaptions(p, 71.12);
      p.silkText('MEGA 2560', 78.0, 33.0, 4.2, { weight: 800 });
      p.silkText('COMMUNICATION', 77.5, 9.6, 1.2);
      p.silkText('DIGITAL', 87.0, 26.0, 1.2, { rot: -Math.PI / 2 });
      p.silkText('16U2', 21.5, 25.0, 0.8);
      p.pour(40.0, 14.5, 21.5, 21.0);
      // short runs from the header pins that drop through vias to the inner layers, the way the real board routes them
      for (let i = 0; i < 8; i += 1) {
        const cx = 68.58 + i * 2.54;
        p.trace([[cx, 4.0], [cx, 7.5 + (i % 2) * 1.6]], 0.28);
        p.via(cx, 7.5 + (i % 2) * 1.6);
        const ax = 73.66 + i * 2.54;
        p.trace([[ax, 49.4], [ax, 45.5 - (i % 2) * 1.6]], 0.28);
        p.via(ax, 45.5 - (i % 2) * 1.6);
      }
      for (let i = 0; i < 16; i += 1) {
        const y = 5.08 + i * 2.54;
        const x = 86.5 - (i % 3) * 2.2;
        p.trace([[92.6, y], [x, y]], 0.25);
        p.via(x, y);
      }
    },
  });
  const at = board.at;
  commonParts(group, g, board, MEGA_LAYOUT, 'b');
  icspHeader(group, g, board, ARDUINO_16U2_ICSP_CENTRE, 'x');
  lqfp(group, { at: at(MEGA_CHIP[0], MEGA_CHIP[1]), size: 14, pins: 100, pitch: 0.5, rot: Math.PI / 4, marking: ['ATMEGA2560', '16AU 2412'] });
  qfn(group, { at: at(21.5, 21.0), size: 5, pins: 32, marking: ['ATMEGA16U2', 'MU'] });
  crystalHc49s(group, { at: at(21.0, 29.0), marking: '16.000' });
  crystalSmd3225(group, { at: at(38.5, 33.5) });
  soic(group, { at: at(36.0, 18.0), pins: 8, marking: ['LMV358'], rot: Math.PI / 2 });
  sot23(group, { at: at(44.0, 38.0), leads: 5, marking: ['LP2985'] });
  for (const [x, y, r] of [[17.6, 21.0, true], [25.4, 21.0, true], [21.5, 24.6, false], [40.5, 25.0, true], [61.2, 25.0, true], [50.8, 14.6, false], [50.8, 35.4, false], [35.5, 33.5, true]] as const) {
    chipPassive(group, { at: at(x, y), code: '0603', kind: r ? 'C' : 'R', rot: r ? Math.PI / 2 : 0, marking: r ? undefined : '103' });
  }
};
