import * as THREE from 'three';
import {
  MUX_CD74HC4067,
  OPTO_PC817,
  OPTO_PC817_TERM_X,
  PCF8574_EXPANDER,
  SIM800L_GSM,
  ULTRASONIC_MOUNT,
  W5500_ETHERNET,
} from '../../../../catalog/expansion/inputsGeometry';
import { rj45Jack, springAntenna } from '../../../kit/expansion/inputs';
import { chipPassive, crystalHc49s, ledSmd, lqfp, mesh, shieldCan, soic, sot223, tssop } from '../../../kit/packages';
import { PBR, plastic } from '../../../kit/pbr';
import { MM } from '../../../kit/pcb';
import { dip, screwTerminal } from '../../../kit/thruhole';
import { moduleBoard } from '../../moduleKit';
import { box, cyl } from '../../shapes';
import type { PartBuilder } from '../../types';

/* ================================================================== Batch 8: w5500_ethernet */

const buildW5500Ethernet: PartBuilder = ({ group }) => {
  const g = W5500_ETHERNET;
  const pairs = ['NC/SCLK', 'INT/SCS', 'RST/MOSI', 'GND/MISO', '5V/3V3'];
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.silkText('W5500 Ethernet', 31.0, 25.0, 1.1, { weight: 700 });
      pairs.forEach((lbl, i) => {
        const py = 8.92 + i * 2.54;
        p.silkText(lbl, 44.2, py, 0.56, { weight: 700 });
      });
    },
  });
  const at = board.at;
  // shielded RJ45 MagJack overhanging the west edge (opening facing west -X -> rot: Math.PI / 2)
  rj45Jack(group, { at: at(9.6, 14.0), rot: Math.PI / 2 });
  // WIZnet W5500 LQFP-48 Ethernet controller + 25.000 MHz crystal + AMS1117-3.3 LDO
  lqfp(group, { at: at(30.5, 14.0), size: 7.0, pins: 48, marking: ['WIZnet', 'W5500'] });
  crystalHc49s(group, { at: at(30.5, 4.4), marking: '25.000' });
  sot223(group, { at: at(42.5, 22.8), rot: -Math.PI / 2, marking: ['AMS1117', '3.3'] });
  // decoupling caps, 49.9 ohm magnetics resistors + red power LED
  for (const [x, y, kind] of [
    [22.5, 8.5, 'R'],
    [22.5, 11.2, 'R'],
    [22.5, 16.8, 'R'],
    [22.5, 19.5, 'R'],
    [38.5, 5.2, 'C'],
    [38.5, 19.5, 'C'],
    [24.0, 23.0, 'C'],
  ] as const) {
    chipPassive(group, { at: at(x, y), code: '0603', kind, marking: kind === 'R' ? '49R9' : undefined });
  }
  ledSmd(group, { at: at(42.5, 4.4), code: '0603', color: 0xff2a2a, glow: 0.08 });
};

/* ================================================================== Batch 8: i2c_expander_pcf8574 */

const buildI2cExpanderPcf8574: PartBuilder = ({ group }) => {
  const g = PCF8574_EXPANDER;
  const i2cLabels = ['VCC', 'GND', 'SDA', 'SCL'];
  const ioLabels = ['P0', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'INT'];
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.silkText('PCF8574 I2C', 19.0, 1.5, 0.85, { weight: 700 });
      i2cLabels.forEach((lbl, i) => {
        const py = 4.19 + i * 2.54;
        p.trace([[2.4, py], [8.6, py]], 0.22);
        p.silkText(lbl, 5.4, py - 0.52, 0.62, { weight: 700 });
        p.trace([[45.6, py], [39.6, py]], 0.22);
        p.silkText(lbl, 42.6, py - 0.52, 0.62, { weight: 700 });
      });
      ioLabels.forEach((lbl, i) => {
        const px = 13.84 + i * 2.54;
        p.trace([[px, 13.8], [px, 10.2]], 0.2);
        p.silkText(lbl, px, 11.4, 0.58, { weight: 700 });
      });
      p.silkText('A0 A1 A2', 33.4, 1.5, 0.65, { weight: 700 });
    },
  });
  const at = board.at;
  // PCF8574T SOIC-16 expander IC (upright text)
  soic(group, { at: at(19.0, 6.2), pins: 16, rot: -Math.PI / 2, marking: ['PCF8574T', 'NXP'] });
  // three 3-pin address jumper blocks (A0, A1, A2) with black shunt caps on the low (-) side
  for (let i = 0; i < 3; i += 1) {
    const jx = 30.8 + i * 2.54;
    for (let k = 0; k < 3; k += 1) {
      const pt = at(jx, 3.4 + k * 2.2);
      group.add(box(2.0 * MM, 2.0 * MM, 2.0 * MM, PBR.headerPlastic(), pt.x, board.top + 1.0 * MM, pt.z, 0.12 * MM));
      group.add(box(0.55 * MM, 4.6 * MM, 0.55 * MM, PBR.gold(), pt.x, board.top + 3.0 * MM, pt.z));
    }
    const shunt = at(jx, 6.7);
    group.add(box(2.2 * MM, 4.2 * MM, 4.3 * MM, plastic(0x1b1b1e, 0.55), shunt.x, board.top + 4.0 * MM, shunt.z, 0.2 * MM));
  }
  // red power LED + pull-up resistors + decoupling cap
  ledSmd(group, { at: at(9.8, 12.6), code: '0603', color: 0xff2a2a, glow: 0.08 });
  chipPassive(group, { at: at(9.8, 9.6), code: '0603', kind: 'R', marking: '102' });
  chipPassive(group, { at: at(9.8, 3.6), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(39.4, 12.6), code: '0603', kind: 'R', marking: '103' });
};

/* ================================================================== Batch 8: mux_cd74hc4067 */

const buildMuxCd74hc4067: PartBuilder = ({ group }) => {
  const g = MUX_CD74HC4067;
  const ctrlLabels = ['GND', 'VCC', 'EN', 'S0', 'S1', 'S2', 'S3', 'SIG'];
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.silkText('CD74HC4067', 7.2, 9.0, 0.85, { weight: 700 });
      p.silkText('16-CH MUX', 34.4, 9.0, 0.8, { weight: 700 });
      for (let i = 0; i < 16; i += 1) {
        const px = 1.45 + i * 2.54;
        p.trace([[px, 1.8], [px, 5.2]], 0.18);
        p.silkText(`C${i}`, px, 4.5, 0.52, { weight: 700 });
      }
      ctrlLabels.forEach((lbl, i) => {
        const px = 11.61 + i * 2.54;
        p.trace([[px, 16.2], [px, 12.8]], 0.2);
        p.silkText(lbl, px, 13.4, 0.56, { weight: 700 });
      });
    },
  });
  const at = board.at;
  // CD74HC4067 24-pin SSOP/TSSOP IC centred on board (upright text)
  tssop(group, { at: at(20.5, 9.0), pins: 24, rot: -Math.PI / 2, marking: ['CD74HC', '4067SM'] });
  // decoupling cap + pull-down resistor
  chipPassive(group, { at: at(6.8, 13.6), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(34.6, 13.6), code: '0603', kind: 'R', marking: '103' });
};

/* ================================================================== Batch 8: optocoupler_pc817 */

const buildOptocouplerPc817: PartBuilder = ({ group }) => {
  const g = OPTO_PC817;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.silkText('PC817 OPTO', 17.5, 1.5, 0.85, { weight: 700 });
      p.silkText('IN+', 9.8, 5.71, 0.72, { weight: 700 });
      p.silkText('IN-', 9.8, 10.79, 0.72, { weight: 700 });
      p.silkText('V1', 28.2, 3.17, 0.72, { weight: 700 });
      p.silkText('OUT', 28.0, 8.25, 0.7, { weight: 700 });
      p.silkText('GND', 28.0, 13.33, 0.7, { weight: 700 });
      // dashed galvanic isolation barrier line straight through the middle of the DIP-4 PC817
      for (let y = 3.2; y < 14.5; y += 2.2) {
        p.silkLine([[17.8, y], [17.8, y + 1.1]], 0.2);
      }
      p.silkText('ISOLATED', 17.8, 15.1, 0.62, { weight: 700 });
    },
  });
  const at = board.at;
  // DIP-4 PC817 / EL817 optocoupler centred over the isolation barrier
  dip(group, { at: at(17.8, 8.25), pins: 4, marking: ['817C'] });
  // west 2-pin 5.08 mm input screw terminal (facing west -X -> rot: Math.PI / 2)
  screwTerminal(group, { at: at(OPTO_PC817_TERM_X.west, 8.25), ways: 2, rot: Math.PI / 2, color: 0x228b3b });
  // east 3-pin 5.08 mm output screw terminal (facing east +X -> rot: -Math.PI / 2)
  screwTerminal(group, { at: at(OPTO_PC817_TERM_X.east, 8.25), ways: 3, rot: -Math.PI / 2, color: 0x228b3b });
  // input status LED + current-limiting resistor (west) + output pull-up resistor + jumper (east)
  ledSmd(group, { at: at(11.6, 3.2), code: '0603', color: 0xff2a2a, glow: 0.1 });
  chipPassive(group, { at: at(11.6, 13.4), code: '0805', kind: 'R', marking: '331' });
  chipPassive(group, { at: at(24.0, 4.8), code: '0805', kind: 'R', marking: '302' });
  chipPassive(group, { at: at(24.0, 11.6), code: '0805', kind: 'R', marking: '103' });
};

/* ================================================================== Batch 8: screw_terminal_2p */

const buildScrewTerminal2p: PartBuilder = ({ group }) => {
  // Reuse the shared kit KF301 screwTerminal sitting flat on the bench, wire mouths facing south (+Z -> rot: Math.PI)
  screwTerminal(group, { at: new THREE.Vector3(0, 0, 0), ways: 2, rot: Math.PI });
};

/* ================================================================== Batch 9: ultrasonic_mount */

function roundedRectShape(x1: number, y1: number, x2: number, y2: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(x1 + r, y1);
  s.lineTo(x2 - r, y1);
  s.quadraticCurveTo(x2, y1, x2, y1 + r);
  s.lineTo(x2, y2 - r);
  s.quadraticCurveTo(x2, y2, x2 - r, y2);
  s.lineTo(x1 + r, y2);
  s.quadraticCurveTo(x1, y2, x1, y2 - r);
  s.lineTo(x1, y1 + r);
  s.quadraticCurveTo(x1, y1, x1 + r, y1);
  return s;
}

const buildUltrasonicMount: PartBuilder = ({ group }) => {
  const g = ULTRASONIC_MOUNT;
  const acrylic = new THREE.MeshPhysicalMaterial({
    color: 0x2468d6,
    roughness: 0.2,
    metalness: 0.04,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    transparent: true,
    opacity: 0.88,
  });

  // 1. Vertical sensor face at the north edge (z = -baseDMm/2 .. -baseDMm/2 + thickMm, y = 0 .. hMm)
  const face = roundedRectShape(-g.wMm / 2, 0, g.wMm / 2, g.hMm, 2.2);
  // two 16.5 mm circular transducer cutouts at 26.0 mm centre-to-centre (matching HCSR04)
  for (const sx of [-1, 1]) {
    const canHole = new THREE.Path();
    canHole.absarc(sx * (g.canSpacingMm / 2), g.canCenterYMm, g.canHoleDiaMm / 2, 0, Math.PI * 2, true);
    face.holes.push(canHole);
  }
  // four 1.8 mm HC-SR04 PCB corner screw holes
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const mHole = new THREE.Path();
      mHole.absarc(sx * g.sensorHoleDxMm, g.canCenterYMm + sy * g.sensorHoleDyMm, 0.9, 0, Math.PI * 2, true);
      face.holes.push(mHole);
    }
  }
  const faceGeo = new THREE.ExtrudeGeometry(face, { depth: g.thickMm, bevelEnabled: false, curveSegments: 32 });
  faceGeo.scale(MM, MM, MM);
  group.add(mesh(faceGeo, acrylic, 0, 0, (-g.baseDMm / 2) * MM));

  // 2. Horizontal base foot extending south from the vertical wall (z = -baseDMm/2 + thickMm .. +baseDMm/2, y = 0 .. thickMm)
  // After rotateX(-PI/2): shape (x, y) -> world (x, 0, -y), depth -> world +y
  const foot = roundedRectShape(-g.wMm / 2, -g.baseDMm / 2, g.wMm / 2, g.baseDMm / 2 - g.thickMm, 2.0);
  for (const sx of [-1, 1]) {
    const bHole = new THREE.Path();
    bHole.absarc(sx * (g.baseHoleSpacingMm / 2), -1.5, g.baseHoleDiaMm / 2, 0, Math.PI * 2, true);
    foot.holes.push(bHole);
  }
  const footGeo = new THREE.ExtrudeGeometry(foot, { depth: g.thickMm, bevelEnabled: false, curveSegments: 24 });
  footGeo.scale(MM, MM, MM);
  footGeo.rotateX(-Math.PI / 2);
  group.add(mesh(footGeo, acrylic, 0, 0, 0));

  // 3. Two side triangular gussets stiffening the L-bend
  const gussetShape = new THREE.Shape();
  gussetShape.moveTo(0, 0);
  gussetShape.lineTo(8.5, 0);
  gussetShape.lineTo(0, 10.5);
  gussetShape.closePath();
  const gussetGeo = new THREE.ExtrudeGeometry(gussetShape, { depth: 2.2, bevelEnabled: false });
  gussetGeo.scale(MM, MM, MM);
  gussetGeo.rotateY(-Math.PI / 2);
  for (const sx of [-1, 1]) {
    const xPos = sx === -1 ? (-g.wMm / 2 + 2.2) * MM : (g.wMm / 2) * MM;
    group.add(mesh(gussetGeo, acrylic, xPos, g.thickMm * MM, (-g.baseDMm / 2 + g.thickMm) * MM));
  }
};

/* ================================================================== Batch 9: sim800l_gsm */

const buildSim800lGsm: PartBuilder = ({ group }) => {
  const g = SIM800L_GSM;
  const westLabels = ['NET', 'VCC', 'RST', 'RXD', 'TXD', 'GND'];
  const eastLabels = ['RING', 'DTR', 'MIC+', 'MIC-', 'SPK+', 'SPK-'];
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.silkText('SIM800L', 13.5, 2.2, 0.95, { weight: 700 });
      p.silkText('3.7-4.2V 2A', 12.5, 21.1, 0.68, { weight: 700 });
      for (let i = 0; i < 6; i += 1) {
        const py = 5.15 + i * 2.54;
        p.silkText(westLabels[i]!, 4.8, py, 0.52, { weight: 700 });
        p.silkText(eastLabels[i]!, 20.1, py, 0.52, { weight: 700 });
      }
      // north-west antenna solder pad (clear of the NET header pin DuPont housing at y = 5.15)
      p.pad(3.4, 1.85, 2.0, 2.0, { round: true, finish: 'gold' });
    },
  });
  const at = board.at;
  // SIM800L metal RF shield can centred on board, leaving clear space for pin labels on both sides
  shieldCan(group, {
    at: at(12.5, 12.0),
    w: 11.6,
    d: 13.8,
    h: 2.3,
    lines: ['SIM800L', 'GSM/GPRS', 'CE'],
    sizes: [76, 52, 46],
  });
  // IPEX coax socket on the north edge + helical brass spring antenna soldered at north-west NET pad
  const ipex = at(8.2, 2.2);
  group.add(box(2.4 * MM, 0.55 * MM, 2.4 * MM, plastic(0xf0ece2, 0.5), ipex.x, board.top + 0.275 * MM, ipex.z));
  group.add(cyl(0.85 * MM, 0.8 * MM, PBR.gold(), ipex.x, board.top + 0.85 * MM, ipex.z, 18));
  springAntenna(group, { at: at(3.4, 1.85), turns: 8, coilDiaMm: 2.8, lengthMm: 16.5, wireDiaMm: 0.48, tiltX: -0.2 });
  // status blinking red LED + yellow 100 uF tantalum bulk cap for 2 A GSM bursts
  ledSmd(group, { at: at(20.6, 2.2), code: '0603', color: 0xff2a2a, glow: 0.1 });
  const tant = at(17.5, 2.2);
  group.add(box(3.2 * MM, 1.5 * MM, 1.8 * MM, plastic(0xe3a82b, 0.45), tant.x, board.top + 0.75 * MM, tant.z, 0.15 * MM));
  group.add(box(0.55 * MM, 1.54 * MM, 1.82 * MM, plastic(0x8a5614, 0.5), tant.x - 1.0 * MM, board.top + 0.75 * MM, tant.z));
  // underside micro-SIM metal cage peeking beneath the raised red PCB (y = 0.7..3.45 mm)
  group.add(box(14.0 * MM, 2.6 * MM, 15.0 * MM, PBR.nickel(), 0, 2.0 * MM, 0, 0.25 * MM));
};

export const INPUT_BUILDERS_BATCH8_9 = {
  w5500_ethernet: buildW5500Ethernet,
  i2c_expander_pcf8574: buildI2cExpanderPcf8574,
  mux_cd74hc4067: buildMuxCd74hc4067,
  optocoupler_pc817: buildOptocouplerPc817,
  screw_terminal_2p: buildScrewTerminal2p,
  ultrasonic_mount: buildUltrasonicMount,
  sim800l_gsm: buildSim800lGsm,
} satisfies Record<string, PartBuilder>;
