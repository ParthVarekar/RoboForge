import * as THREE from 'three';
import {
  DIP_SWITCH_4,
  HC12_433,
  LED_BARGRAPH_10,
  MAX485_RS485,
  MAX485_TERM_X_MM,
  MCP2515_CAN,
  MCP2515_TERM_X_MM,
  NRF24_PALNA,
  PN532_NFC,
  REED_SWITCH,
  TOGGLE_MTS102,
  TOUCH_MPR121,
} from '../../../../catalog/expansion/inputsGeometry';
import { dipSwitch4Texture, springAntenna } from '../../../kit/expansion/inputs';
import { leadTube, v3 } from '../../../kit/leads';
import { chipPassive, crystalHc49s, crystalSmd3225, decal, ledSmd, mesh, qfn, rbox, shieldCan, soic, soicWide, sot23, tssop } from '../../../kit/packages';
import { PBR, plastic } from '../../../kit/pbr';
import { MM } from '../../../kit/pcb';
import { screwTerminal, trimpot3362 } from '../../../kit/thruhole';
import { moduleBoard } from '../../moduleKit';
import { box, cyl } from '../../shapes';
import type { PartBuilder } from '../../types';

/* ================================================================== Batch 6: toggle_switch_spdt */

const buildToggleSwitchSpdt: PartBuilder = ({ group }) => {
  const g = TOGGLE_MTS102;
  const zc = g.bodyCenterZMm * MM;
  const yc = (g.bodyHMm / 2) * MM;

  // blue phenolic / bakelite body lying flat on bench (y = 0..8 mm)
  group.add(mesh(rbox(g.bodyWMm, g.bodyHMm, g.bodyDMm, 0.5), plastic(0x1f55a6, 0.45, 0.15), 0, yc, zc));
  // crimped nickel mounting frame around the north shoulder of the body
  const zNorth = (g.bodyCenterZMm - g.bodyDMm / 2) * MM;
  group.add(mesh(rbox(g.bodyWMm + 0.5, g.bodyHMm + 0.3, 1.4, 0.25), PBR.nickel(), 0, yc, zNorth - 0.4 * MM));

  // M6 threaded bushing pointing north (-Z)
  const bushLen = g.bushingLenMm * MM;
  const zBushMid = zNorth - 0.8 * MM - bushLen / 2;
  const bush = cyl(3.0 * MM, bushLen, PBR.nickel(), 0, yc, zBushMid, 24);
  bush.rotation.x = Math.PI / 2;
  group.add(bush);
  // subtle thread rings along the M6 bushing
  for (let i = 0; i < 6; i += 1) {
    const tz = zNorth - 2.2 * MM - i * 1.15 * MM;
    const ring = cyl(3.15 * MM, 0.45 * MM, PBR.steel(), 0, yc, tz, 24);
    ring.rotation.x = Math.PI / 2;
    group.add(ring);
  }
  // flat panel washer + hex mounting nut seated midway along the bushing
  const washer = cyl(5.0 * MM, 0.6 * MM, PBR.nickel(), 0, yc, zNorth - 2.2 * MM, 24);
  washer.rotation.x = Math.PI / 2;
  group.add(washer);
  const nut = cyl(4.9 * MM, 2.0 * MM, PBR.nickel(), 0, yc, zNorth - 4.0 * MM, 6);
  nut.rotation.x = Math.PI / 2;
  group.add(nut);

  // chrome bat toggle lever emerging from the bushing end, tilted 18 deg toward -X (Terminal A)
  const zPivot = zNorth - 0.8 * MM - bushLen + 0.8 * MM;
  const leverGroup = new THREE.Group();
  leverGroup.position.set(0, yc, zPivot);
  leverGroup.rotation.y = 0.31; // ~18 deg toward -X (Terminal A closed)
  const chrome = new THREE.MeshStandardMaterial({ color: 0xe6eaef, metalness: 0.94, roughness: 0.14 });
  const shaft = new THREE.CylinderGeometry(1.55 * MM, 1.1 * MM, g.leverLenMm * MM, 20);
  shaft.rotateX(-Math.PI / 2);
  leverGroup.add(mesh(shaft, chrome, 0, 0, -(g.leverLenMm / 2) * MM));
  leverGroup.add(mesh(new THREE.SphereGeometry(1.55 * MM, 20, 14), chrome, 0, 0, -g.leverLenMm * MM));
  group.add(leverGroup);

  // three flat silver/brass solder lugs sticking straight south (+Z) at 4.7 mm pitch
  const zSouth = (g.bodyCenterZMm + g.bodyDMm / 2) * MM;
  for (let i = 0; i < 3; i += 1) {
    const x = (i - 1) * g.lugPitchMm * MM;
    const lug = mesh(rbox(1.9, 0.65, g.lugLenMm + 0.6, 0.12), PBR.tin(), x, yc, zSouth + (g.lugLenMm / 2 - 0.3) * MM);
    group.add(lug);
    // tiny dark hole punched through the solder lug
    const hole = cyl(0.45 * MM, 0.72 * MM, plastic(0x1b1d20, 0.8), x, yc, zSouth + (g.lugLenMm - 1.3) * MM, 12);
    group.add(hole);
  }
};

/* ================================================================== Batch 6: dip_switch_4 */

const buildDipSwitch4: PartBuilder = ({ group }) => {
  const g = DIP_SWITCH_4;
  const redMat = plastic(0xc22828, 0.42, 0.12);
  const darkRecess = plastic(0x1c1d20, 0.7);
  const whiteMat = plastic(0xf4f3ef, 0.45);
  const yBot = g.liftMm * MM;
  const yTop = (g.liftMm + g.hMm) * MM;

  // red through-hole DIP body seated above bench on its 8 formed leads
  group.add(mesh(rbox(g.wMm, g.hMm, g.dMm, 0.35), redMat, 0, yBot + (g.hMm / 2) * MM, 0));
  // top silkscreen decal ("ON" west + "1 2 3 4" east)
  group.add(decal(dipSwitch4Texture(), g.wMm * 0.94, g.dMm * 0.94, yTop + 0.002));

  // four recessed horizontal slide tracks with white actuators pushed to the east (OFF) position
  for (let i = 0; i < 4; i += 1) {
    const z = (i - 1.5) * g.pitchMm * MM;
    // dark switch well recessed in top face
    group.add(box(4.6 * MM, 0.3 * MM, 1.35 * MM, darkRecess, 0, yTop - 0.05 * MM, z));
    // white slider toggle sitting in the east (OFF) half of the channel
    group.add(mesh(rbox(1.5, 1.1, 1.1, 0.14), whiteMat, 1.15 * MM, yTop + 0.42 * MM, z));
  }

  // 8 loose tinned leads at 7.62 mm row spacing splayed out to bench feet at x = +-footXMm
  for (let i = 0; i < 4; i += 1) {
    const z = (i - 1.5) * g.pitchMm * MM;
    for (const sx of [-1, 1]) {
      const pts = [
        v3(sx * 3.81 * MM, (g.liftMm + 0.4) * MM, z),
        v3(sx * 3.81 * MM, (g.footYMm + 0.3) * MM, z),
        v3(sx * (g.footXMm - 0.6) * MM, g.footYMm * MM, z),
        v3(sx * g.footXMm * MM, g.footYMm * MM, z),
      ];
      group.add(leadTube(pts, 0.25 * MM, PBR.tin()));
    }
  }
};

/* ================================================================== Batch 6: reed_switch */

const buildReedSwitch: PartBuilder = ({ group }) => {
  const g = REED_SWITCH;
  const labels = ['VCC', 'GND', 'DO', 'AO'];
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(8.5, 0.8, 22.0, 12.4);
      labels.forEach((lbl, i) => {
        const py = 3.19 + i * 2.54;
        p.trace([[2.4, py], [7.8, py]], 0.28);
        p.silkText(lbl, 5.5, py - 0.55, 0.68, { weight: 700 });
      });
      p.silkText('REED', 21.0, 1.5, 0.9, { weight: 700 });
      p.silkText('LM393', 11.4, 12.6, 0.7, { weight: 700 });
      // east solder pads for the glass reed switch leads
      p.pad(30.2, 2.2, 1.8, 1.8, { round: true, finish: 'gold' });
      p.pad(30.2, 11.8, 1.8, 1.8, { round: true, finish: 'gold' });
    },
  });
  const at = board.at;
  // LM393 SOIC-8 comparator (upright text) + blue 3362 threshold trimmer + 2 indicator LEDs + passives
  soic(group, { at: at(11.4, 7.0), pins: 8, rot: -Math.PI / 2, marking: ['LM393'] });
  trimpot3362(group, { at: at(23.2, 7.0) });
  ledSmd(group, { at: at(19.6, 12.4), code: '0603', color: 0xff2a1a, glow: 0.1 });
  ledSmd(group, { at: at(25.2, 12.4), code: '0603', color: 0x2ed060, glow: 0.05 });
  chipPassive(group, { at: at(14.0, 1.8), code: '0603', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(17.2, 1.8), code: '0603', kind: 'R', marking: '102' });
  chipPassive(group, { at: at(14.4, 12.4), code: '0603', kind: 'C' });

  // glass-encapsulated normally-open magnetic reed switch mounted along the east edge (13 mm long, 2.2 mm dia)
  const reedX = 31.2;
  const reedY = board.top + 2.1 * MM;
  const rMid = at(reedX, 7.0);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8f4f0,
    roughness: 0.08,
    metalness: 0,
    transparent: true,
    opacity: 0.42,
    clearcoat: 1,
    depthWrite: false,
  });
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.1 * MM, 1.1 * MM, 9.4 * MM, 24), glassMat);
  tube.rotation.x = Math.PI / 2;
  tube.position.set(rMid.x, reedY, rMid.z);
  tube.renderOrder = 3;
  group.add(tube);
  // glass dome end seals
  for (const sz of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.1 * MM, 18, 12), glassMat);
    cap.position.set(rMid.x, reedY, rMid.z + sz * 4.7 * MM);
    cap.renderOrder = 3;
    group.add(cap);
  }
  // two overlapping gold/nickel magnetic reed blades inside the glass tube
  group.add(box(0.55 * MM, 0.16 * MM, 5.2 * MM, PBR.gold(), rMid.x, reedY + 0.18 * MM, rMid.z - 1.9 * MM));
  group.add(box(0.55 * MM, 0.16 * MM, 5.2 * MM, PBR.gold(), rMid.x, reedY - 0.18 * MM, rMid.z + 1.9 * MM));
  // formed axial leads connecting the reed switch ends into the two east pads at (30.2, 2.2) and (30.2, 11.8)
  for (const [endZ, padY] of [[-5.6, 2.2], [5.6, 11.8]] as const) {
    const pPad = at(30.2, padY);
    const pts = [
      new THREE.Vector3(rMid.x, reedY, rMid.z + endZ * MM),
      new THREE.Vector3(rMid.x, reedY, pPad.z),
      new THREE.Vector3(pPad.x, reedY, pPad.z),
      new THREE.Vector3(pPad.x, board.top, pPad.z),
    ];
    group.add(leadTube(pts, 0.26 * MM, PBR.tin()));
  }
};

/* ================================================================== Batch 6: touch_mpr121 */

const buildTouchMpr121: PartBuilder = ({ group }) => {
  const g = TOUCH_MPR121;
  const northLabels = ['VIN', '3Vo', 'GND', 'ADD', 'SDA', 'SCL', 'IRQ'];
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.silkText('MPR121', 16.5, 6.4, 0.9, { weight: 700 });
      p.silkText('12-Key Touch', 16.5, 13.0, 0.72, { weight: 700 });
      northLabels.forEach((lbl, i) => {
        const px = 8.88 + i * 2.54;
        p.trace([[px, 2.0], [px, 5.2]], 0.22);
        p.silkText(lbl, px, 4.5, 0.56, { weight: 700 });
      });
      for (let i = 0; i < 12; i += 1) {
        const px = 2.53 + i * 2.54;
        p.trace([[px, 17.2], [px, 14.2]], 0.22);
        p.silkText(String(i), px, 14.8, 0.65, { weight: 700 });
      }
    },
  });
  const at = board.at;
  // MPR121 QFN-20 capacitive touch controller IC
  qfn(group, { at: at(16.5, 9.7), size: 3.6, pins: 20, marking: ['MPR121'] });
  // SOT-23-5 3.3 V LDO regulator on west side + two BSS138 I2C level-shift FETs on east side
  sot23(group, { at: at(7.6, 9.7), leads: 5, marking: ['L33'] });
  sot23(group, { at: at(23.8, 9.7), rot: -Math.PI / 2, marking: ['702'] });
  sot23(group, { at: at(27.8, 9.7), rot: -Math.PI / 2, marking: ['702'] });
  // decoupling caps & I2C pull-ups
  for (const [x, y, kind] of [
    [4.0, 9.7, 'C'],
    [11.4, 9.7, 'C'],
    [20.6, 8.2, 'R'],
    [20.6, 11.2, 'R'],
    [30.8, 8.4, 'R'],
    [30.8, 11.0, 'R'],
  ] as const) {
    chipPassive(group, { at: at(x, y), code: '0603', kind, marking: kind === 'R' ? '103' : undefined });
  }
};

/* ================================================================== Batch 6: led_bargraph_10 */

const buildLedBargraph10: PartBuilder = ({ group }) => {
  const g = LED_BARGRAPH_10;
  const bodyMat = plastic(0x1b1d20, 0.52, 0.12);
  const segMat = new THREE.MeshStandardMaterial({
    color: 0xd84848,
    emissive: 0x3a0808,
    emissiveIntensity: 0.35,
    roughness: 0.3,
    metalness: 0.02,
  });
  const yBot = g.liftMm * MM;
  const yTop = (g.liftMm + g.hMm) * MM;

  // matte dark-grey/black HDSP-48xx 10-segment DIP housing
  group.add(mesh(rbox(g.wMm, g.hMm, g.dMm, 0.35), bodyMat, 0, yBot + (g.hMm / 2) * MM, 0));
  // subtle pin-1 / anode side bevel indicator bar on the north-west corner
  group.add(box(1.1 * MM, 0.15 * MM, 1.1 * MM, plastic(0xe6e4de, 0.6), -4.1 * MM, yTop + 0.04 * MM, -11.7 * MM));

  // 10 stacked rectangular frosted red diffuser bars recessed cleanly into the top face
  for (let i = 0; i < 10; i += 1) {
    const z = (i - 4.5) * g.pitchMm * MM;
    group.add(mesh(rbox(6.4, 0.35, 1.65, 0.12), segMat, 0, yTop + 0.05 * MM, z));
  }

  // 20 loose tinned DIP leads (10 anodes west, 10 cathodes east) bent out to bench feet at +-footXMm
  for (let i = 0; i < 10; i += 1) {
    const z = (i - 4.5) * g.pitchMm * MM;
    for (const sx of [-1, 1]) {
      const pts = [
        v3(sx * 3.81 * MM, (g.liftMm + 0.4) * MM, z),
        v3(sx * 3.81 * MM, (g.footYMm + 0.3) * MM, z),
        v3(sx * (g.footXMm - 0.6) * MM, g.footYMm * MM, z),
        v3(sx * g.footXMm * MM, g.footYMm * MM, z),
      ];
      group.add(leadTube(pts, 0.24 * MM, PBR.tin()));
    }
  }
};

/* ================================================================== Batch 7: nrf24l01_palna */

const buildNrf24l01Palna: PartBuilder = ({ group }) => {
  const g = NRF24_PALNA;
  const pairs = ['GND/VCC', 'CE/CSN', 'SCK/MOSI', 'MISO/IRQ'];
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.silkText('nRF24L01+ PA+LNA', 22.0, 1.3, 0.85, { weight: 700 });
      pairs.forEach((lbl, i) => {
        const py = 3.94 + i * 2.54;
        p.silkText(lbl, 9.2, py, 0.56, { weight: 700 });
      });
    },
  });
  const at = board.at;
  // nickel RF shield can covering the nRF24L01+ + RFX2401C PA/LNA front end
  shieldCan(group, {
    at: at(22.5, 7.75),
    w: 16.5,
    d: 11.4,
    h: 2.6,
    lines: ['nRF24L01+', 'PA + LNA', '2.4GHz'],
    sizes: [68, 56, 52],
  });
  // SMD 16 MHz crystal + bypass caps between header and shield
  crystalSmd3225(group, { at: at(12.2, 4.2) });
  chipPassive(group, { at: at(12.2, 8.2), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(12.2, 11.2), code: '0603', kind: 'R', marking: '223' });
  // edge-mounted gold SMA connector on the east edge (x = 41.0 mm)
  const smaBase = at(39.4, 7.75);
  const smaY = board.top + 1.8 * MM;
  group.add(mesh(rbox(4.8, 4.8, 6.2, 0.2), PBR.gold(), smaBase.x, smaY, smaBase.z));
  // threaded gold SMA barrel + hex nut extending east
  const barrel = cyl(3.1 * MM, 7.2 * MM, PBR.gold(), smaBase.x + 5.6 * MM, smaY, smaBase.z, 24);
  barrel.rotation.z = Math.PI / 2;
  group.add(barrel);
  const hexNut = cyl(4.2 * MM, 3.2 * MM, PBR.gold(), smaBase.x + 7.6 * MM, smaY, smaBase.z, 6);
  hexNut.rotation.z = Math.PI / 2;
  group.add(hexNut);
  // articulated matte-black 2.4 GHz SMA rubber-ducky whip antenna hinged upright at the east knuckle
  const antMat = plastic(0x16171a, 0.48, 0.15);
  const knuckleX = smaBase.x + 11.0 * MM;
  const collar = cyl(4.4 * MM, 4.5 * MM, antMat, knuckleX - 1.2 * MM, smaY, smaBase.z, 24);
  collar.rotation.z = Math.PI / 2;
  group.add(collar);
  // hinge pivot sphere + vertical tapering dipole whip (~42 mm tall for clean bench framing)
  group.add(mesh(new THREE.SphereGeometry(4.2 * MM, 20, 16), antMat, knuckleX + 1.0 * MM, smaY, smaBase.z));
  group.add(cyl(4.2 * MM, 8.0 * MM, antMat, knuckleX + 1.0 * MM, smaY + 4.0 * MM, smaBase.z, 24));
  const whip = new THREE.CylinderGeometry(2.6 * MM, 4.0 * MM, 34.0 * MM, 24);
  group.add(mesh(whip, antMat, knuckleX + 1.0 * MM, smaY + 25.0 * MM, smaBase.z));
  group.add(mesh(new THREE.SphereGeometry(2.6 * MM, 18, 12), antMat, knuckleX + 1.0 * MM, smaY + 42.0 * MM, smaBase.z));
};

/* ================================================================== Batch 7: hc12_433 */

const buildHc12433: PartBuilder = ({ group }) => {
  const g = HC12_433;
  const labels = ['VCC', 'GND', 'RXD', 'TXD', 'SET'];
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.silkText('HC-12', 14.5, 1.4, 0.9, { weight: 700 });
      p.silkText('433MHz', 14.5, 13.0, 0.72, { weight: 700 });
      labels.forEach((lbl, i) => {
        const py = 2.12 + i * 2.54;
        p.trace([[2.2, py], [7.2, py]], 0.24);
        p.silkText(lbl, 5.2, py - 0.52, 0.6, { weight: 700 });
      });
      p.pad(25.4, 7.2, 2.2, 2.2, { round: true, finish: 'gold' });
      p.silkText('ANT', 25.4, 11.2, 0.65, { weight: 700 });
    },
  });
  const at = board.at;
  // STM8S003 TSSOP-20 MCU (upright text) + Si4463 QFN-20 433 MHz transceiver + SMD crystal + passives
  tssop(group, { at: at(11.4, 7.2), pins: 20, rot: -Math.PI / 2, marking: ['STM8S', '003F3'] });
  qfn(group, { at: at(19.6, 7.4), size: 4.0, pins: 20, marking: ['Si4463'] });
  crystalSmd3225(group, { at: at(19.6, 2.7) });
  for (const [x, y, kind] of [
    [15.6, 4.0, 'C'],
    [15.6, 10.6, 'C'],
    [22.8, 3.8, 'L'],
    [22.8, 10.8, 'C'],
  ] as const) {
    chipPassive(group, { at: at(x, y), code: '0402', kind });
  }
  // helical brass spring antenna soldered upright at the east ANT pad
  springAntenna(group, { at: at(25.4, 7.2), turns: 8, coilDiaMm: 3.6, lengthMm: 15.0, wireDiaMm: 0.52 });
};

/* ================================================================== Batch 7: pn532_nfc */

const buildPn532Nfc: PartBuilder = ({ group }) => {
  const g = PN532_NFC;
  const westLabels = ['GND', 'VCC', 'SDA', 'SCL'];
  const northLabels = ['SCK', 'MISO', 'MOSI', 'SS', 'IRQ', 'RSTO'];
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      // 4-turn chamfered octagonal 13.56 MHz copper loop antenna across the east/south zone
      for (let t = 0; t < 4; t += 1) {
        const inset = t * 1.15;
        const x1 = 21.8 + inset;
        const x2 = 40.4 - inset;
        const y1 = 8.4 + inset;
        const y2 = 38.0 - inset;
        const c = 2.6;
        p.trace(
          [
            [x1, y1 + c],
            [x1 + c, y1],
            [x2 - c, y1],
            [x2, y1 + c],
            [x2, y2 - c],
            [x2 - c, y2],
            [x1 + c, y2],
            [x1, y2 - c],
            [x1, y1 + c],
          ],
          0.45,
        );
      }
      p.silkText('PN532 NFC', 31.1, 20.4, 1.35, { weight: 700 });
      p.silkText('V3  13.56 MHz', 31.1, 23.4, 0.9, { weight: 700 });
      // NFC wave emblem (concentric arcs)
      p.silkCircle(31.1, 29.0, 2.2, 0.25);
      p.silkCircle(31.1, 29.0, 3.8, 0.25);
      // west I2C/HSU labels
      westLabels.forEach((lbl, i) => {
        const py = 16.39 + i * 2.54;
        p.trace([[2.6, py], [9.2, py]], 0.25);
        p.silkText(lbl, 6.0, py - 0.55, 0.65, { weight: 700 });
      });
      // north SPI/aux labels
      northLabels.forEach((lbl, i) => {
        const px = 15.0 + i * 2.54;
        p.trace([[px, 2.6], [px, 7.6]], 0.22);
        p.silkText(lbl, px, 5.4, 0.56, { rot: -Math.PI / 2, weight: 700 });
      });
      p.silkText('I2C: 1-ON 2-OFF', 13.0, 35.6, 0.68, { weight: 700 });
    },
  });
  const at = board.at;
  // PN532 QFN-40 controller IC + 27.12 MHz crystal + passives + red power LED
  qfn(group, { at: at(14.0, 20.2), size: 6.0, pins: 40, marking: ['PN532', 'NXP'] });
  crystalSmd3225(group, { at: at(14.0, 12.6) });
  ledSmd(group, { at: at(7.5, 30.8), code: '0603', color: 0xff2a2a, glow: 0.1 });
  for (const [x, y, kind] of [
    [10.2, 12.6, 'C'],
    [17.8, 12.6, 'C'],
    [19.2, 18.6, 'C'],
    [19.2, 21.8, 'C'],
    [7.5, 28.0, 'R'],
  ] as const) {
    chipPassive(group, { at: at(x, y), code: '0603', kind, marking: kind === 'R' ? '102' : undefined });
  }
  // 2-position red SMD DIP mode switch showing I2C mode (SW1 ON = north, SW2 OFF = south)
  const sw = at(13.6, 30.8);
  group.add(mesh(rbox(6.4, 1.8, 5.2, 0.2), plastic(0xc42828, 0.45), sw.x, board.top + 0.9 * MM, sw.z));
  for (const [idx, isOn] of [[0, true], [1, false]] as const) {
    const sx = sw.x + (idx === 0 ? -1.4 : 1.4) * MM;
    group.add(box(1.2 * MM, 0.25 * MM, 3.4 * MM, plastic(0x18181b, 0.7), sx, board.top + 1.82 * MM, sw.z));
    group.add(mesh(rbox(1.0, 0.7, 1.1, 0.1), plastic(0xf4f3ef, 0.45), sx, board.top + 2.15 * MM, sw.z + (isOn ? -0.9 : 0.9) * MM));
  }
};

/* ================================================================== Batch 7: mcp2515_can */

const buildMcp2515Can: PartBuilder = ({ group }) => {
  const g = MCP2515_CAN;
  const labels = ['INT', 'SCK', 'SI', 'SO', 'CS', 'GND', 'VCC'];
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.silkText('MCP2515 CAN', 17.5, 24.8, 1.05, { weight: 700 });
      p.silkText('H', 31.0, 11.46, 0.85, { weight: 700 });
      p.silkText('L', 31.0, 16.54, 0.85, { weight: 700 });
      p.silkText('J1 120R', 27.0, 19.6, 0.65, { weight: 700 });
      labels.forEach((lbl, i) => {
        const py = 6.38 + i * 2.54;
        p.trace([[2.6, py], [9.5, py]], 0.24);
        p.silkText(lbl, 5.8, py - 0.55, 0.65, { weight: 700 });
      });
    },
  });
  const at = board.at;
  // MCP2515 SOIC-18 wide CAN controller + 8.000 MHz HC-49S crystal + TJA1050 SOIC-8 transceiver
  soicWide(group, { at: at(15.6, 14.0), pins: 18, rot: -Math.PI / 2, marking: ['MCP2515', 'I/SO'] });
  crystalHc49s(group, { at: at(15.6, 4.5), marking: '8.000' });
  soic(group, { at: at(26.6, 14.0), pins: 8, rot: -Math.PI / 2, marking: ['TJA1050'] });
  // east 2-pin 5.08 mm screw terminal (rot: -PI/2 -> wire mouths face east +X)
  screwTerminal(group, { at: at(MCP2515_TERM_X_MM, 14.0), ways: 2, rot: -Math.PI / 2 });
  // J1 120 ohm termination jumper with black shunt cap fitted
  const j1 = at(27.0, 23.0);
  group.add(box(5.08 * MM, 2.2 * MM, 2.3 * MM, PBR.headerPlastic(), j1.x, board.top + 1.1 * MM, j1.z, 0.15 * MM));
  group.add(box(4.8 * MM, 5.2 * MM, 2.2 * MM, plastic(0x1b1b1e, 0.55), j1.x, board.top + 4.6 * MM, j1.z, 0.2 * MM));
  // decoupling caps + 120 ohm termination resistor + power LED
  chipPassive(group, { at: at(26.6, 5.5), code: '0805', kind: 'R', marking: '121' });
  chipPassive(group, { at: at(22.2, 5.5), code: '0805', kind: 'C' });
  chipPassive(group, { at: at(10.5, 22.2), code: '0805', kind: 'C' });
  ledSmd(group, { at: at(7.5, 24.8), code: '0603', color: 0xff2a2a, glow: 0.08 });
};

/* ================================================================== Batch 7: max485_rs485 */

const buildMax485Rs485: PartBuilder = ({ group }) => {
  const g = MAX485_RS485;
  const westLabels = ['RO', 'RE', 'DE', 'DI'];
  const eastLabels = ['VCC', 'B', 'A', 'GND'];
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.silkText('MAX485', 16.5, 1.6, 0.9, { weight: 700 });
      p.silkText('RS-485', 16.5, 12.5, 0.78, { weight: 700 });
      westLabels.forEach((lbl, i) => {
        const py = 3.19 + i * 2.54;
        p.trace([[2.4, py], [10.8, py]], 0.25);
        p.silkText(lbl, 5.4, py - 0.55, 0.65, { weight: 700 });
      });
      eastLabels.forEach((lbl, i) => {
        const py = 3.19 + i * 2.54;
        p.trace([[31.8, py], [24.2, py]], 0.25);
        p.silkText(lbl, 28.4, py - 0.55, 0.65, { weight: 700 });
      });
      p.silkText('A', 35.0, 4.46, 0.75, { weight: 700 });
      p.silkText('B', 35.0, 9.54, 0.75, { weight: 700 });
    },
  });
  const at = board.at;
  // MAX485 SOIC-8 RS-485 transceiver (upright text) + 4 bias/termination resistors + cap + red power LED
  soic(group, { at: at(16.5, 7.0), pins: 8, rot: -Math.PI / 2, marking: ['MAX485', 'ESA'] });
  chipPassive(group, { at: at(10.5, 3.0), code: '0805', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(10.5, 11.0), code: '0805', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(23.2, 3.0), code: '0805', kind: 'R', marking: '121' });
  chipPassive(group, { at: at(23.2, 7.0), code: '0805', kind: 'R', marking: '203' });
  chipPassive(group, { at: at(23.2, 11.0), code: '0805', kind: 'C' });
  ledSmd(group, { at: at(10.5, 7.0), code: '0603', color: 0xff2a2a, glow: 0.08 });
  // east 2-pin 5.08 mm screw terminal (wire mouths facing east +X)
  screwTerminal(group, { at: at(MAX485_TERM_X_MM, 7.0), ways: 2, rot: -Math.PI / 2 });
};

export const INPUT_BUILDERS_BATCH6_7 = {
  toggle_switch_spdt: buildToggleSwitchSpdt,
  dip_switch_4: buildDipSwitch4,
  reed_switch: buildReedSwitch,
  touch_mpr121: buildTouchMpr121,
  led_bargraph_10: buildLedBargraph10,
  nrf24l01_palna: buildNrf24l01Palna,
  hc12_433: buildHc12433,
  pn532_nfc: buildPn532Nfc,
  mcp2515_can: buildMcp2515Can,
  max485_rs485: buildMax485Rs485,
} satisfies Record<string, PartBuilder>;
