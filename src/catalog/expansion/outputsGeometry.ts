import { HEADER_TIP_ABOVE_BOARD_MM, PCB_T_MM } from '../boardGeometry';
import { row, type ModuleGeom } from '../moduleGeometry';

/**
 * Lane B of the parts expansion (outputs, motion and simulation); see docs/PARTS_BUILD_PLAN.md. Only lane B edits this file.
 * Real dimensions and pin positions of this lane's parts: one geometry constant and pin-tip function per part, read by
 * both the catalog (`./outputs.ts`) and the 3D builders, so a wire always lands on the drawn pin. Conventions as in
 * `catalog/moduleGeometry.ts` (millimetres here, centimetres in the pin tips; x from the left edge, y from the north
 * edge; origin at the board centre on the bench). Reuse its helpers: `row`, `corners`, `moduleTip`, `modulePadTip`,
 * `rowPinXY`, `moduleHeaderPins` and the `ModuleGeom` type.
 */
const oledWidth = 35.5;
const oledDepth = 33.7;
const oledStand = 1.4;
const oledNotchWidth = 14.5;
const oledNotchDepth = 4;

/** ETT OLED 1.3 I2C WHITE, with the flex notch at the south edge. */
export const OLED_SH1106_13 = {
  key: 'oled-sh1106-13',
  wMm: oledWidth,
  dMm: oledDepth,
  boardBottomMm: oledStand,
  mask: '#153e70',
  rows: [row(['VDD', 'GND', 'SCK', 'SDA'], 13.94, 1.3, 'x')],
  holes: [
    { x: 2, y: 3, d: 3 },
    { x: oledWidth - 2, y: 3, d: 3 },
    { x: 2, y: oledDepth - 2, d: 3 },
    { x: oledWidth - 2, y: oledDepth - 2, d: 3 },
  ],
  outline: [
    [0, 0], [oledWidth, 0], [oledWidth, oledDepth],
    [(oledWidth + oledNotchWidth) / 2, oledDepth],
    [(oledWidth + oledNotchWidth) / 2, oledDepth - oledNotchDepth],
    [(oledWidth - oledNotchWidth) / 2, oledDepth - oledNotchDepth],
    [(oledWidth - oledNotchWidth) / 2, oledDepth], [0, oledDepth],
  ],
  heightMm: oledStand + PCB_T_MM + HEADER_TIP_ABOVE_BOARD_MM,
  panel: { width: 34.5, depth: 23, north: 6.2, tape: 0.2, substrate: 0.7, cover: 0.65, coverDepth: 18.2, radius: 0.15 },
  flex: { width: 13.8, ribbonThickness: 0.12, bendDepth: 2.2, bondY: 23.7, bondWidth: 22, bondDepth: 1.6, coverWidth: 11.5, coverThickness: 0.1 },
  // Rear components in the frame seen from underneath, matching the photograph.
  rearPassives: [
    ['C7', 2.8, 17], ['C6', 5.3, 17], ['C5', 7.9, 17], ['R5', 10.5, 17],
    ['R2', 13.1, 17], ['R1', 15.7, 17], ['C8', 18.3, 17], ['C2', 20.9, 17],
    ['C1', 23.5, 17], ['C10', 26.1, 17], ['C3', 28.7, 17],
    ['R6', 10.5, 12.2], ['R4', 24.5, 10.3], ['R3', 24.5, 12.4], ['C9', 29.9, 8.8],
  ],
  rearDiode: { x: 29.4, y: 12.4 },
} as const satisfies ModuleGeom & Record<string, unknown>;
