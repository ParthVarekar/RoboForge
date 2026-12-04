import * as THREE from 'three';
import {
  ACS712_MODULE,
  BATTERY_1S_18650,
  bat18650PinTip,
  HALL_A3144_KY003,
  HALL_PAD_X_MM,
  HALL_PAD_Y_MM,
  KY038_PAD_X_MM,
  KY038_PAD_Y_MM,
  KY038_SOUND_GEOM,
  VS1838B_KY022,
  VS1838B_PAD_X_MM,
  VS1838B_PAD_Y_MM,
} from '../../../../catalog/expansion/sensorsGeometry';
import { PBR } from '../../../kit/pbr';
import { MM } from '../../../kit/pcb';
import {
  chipPassive,
  ledSmd,
  soic,
  trimpot3296w,
} from '../../../kit/packages';
import { screwTerminal } from '../../../kit/thruhole';
import {
  electretMic,
  rightAngleHeader,
  to92Horizontal,
  vs1838bCage,
  wirePigtailLeads,
} from '../../../kit/expansion/sensors';
import { moduleBoard } from '../../moduleKit';
import type { PartBuilder } from '../../types';

/** Batch 4 3D builders (`acs712`, `hall_a3144`, `ky038_sound`, `vs1838b_ir_rx`, `battery_1s_18650`). */

export const buildAcs712: PartBuilder = ({ group }) => {
  const g = ACS712_MODULE;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(7.5, 1.4, 21.0, 10.2);
      (['GND', 'OUT', 'VCC'] as const).forEach((lbl, i) => {
        const py = 3.96 + i * 2.54;
        p.trace([[28.2, py], [24.0, py]], 0.24, 0.14);
        p.silkText(lbl, 25.4, py, 0.56);
      });
      p.silkText('ACS712', 17.6, 2.2, 0.9);
      p.silkText('5A', 17.6, 10.6, 0.85);
      p.silkText('IP+', 8.6, 4.0, 0.65);
      p.silkText('IP-', 8.6, 9.0, 0.65);
    },
  });
  const at = board.at;

  // West 5.08 mm 2-way green screw terminal facing -X
  screwTerminal(group, { at: at(4.2, 6.5), rot: Math.PI / 2, ways: 2, color: 0x2ca24c });
  soic(group, { at: at(15.2, 6.5), pins: 8, marking: ['ACS712', '05B'] });
  chipPassive(group, { at: at(21.4, 3.8), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(21.4, 6.5), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(21.4, 9.2), code: '0603', kind: 'R', marking: '102' });
  ledSmd(group, { at: at(18.6, 6.5), code: '0603', color: 0xff2a1a, glow: 0.14 });
};

export const buildHallA3144: PartBuilder = ({ group }) => {
  const g = HALL_A3144_KY003;
  const board = moduleBoard(group, g, {
    headers: false,
    draw: (p) => {
      p.pour(3.2, 1.4, 12.0, 12.2);
      for (const y of HALL_PAD_Y_MM) p.ring(HALL_PAD_X_MM, y, 0.82, 0.4);
      for (const y of [4.96, 7.5, 10.04]) p.ring(12.8, y, 0.72, 0.36);
      p.silkText('-', 4.0, HALL_PAD_Y_MM[0], 0.72);
      p.silkText('+', 4.0, HALL_PAD_Y_MM[1], 0.72);
      p.silkText('S', 4.0, HALL_PAD_Y_MM[2], 0.72);
      p.silkText('HALL', 8.8, 3.0, 0.9);
      p.silkText('R1', 6.4, 12.6, 0.65);
    },
  });
  const at = board.at;

  to92Horizontal(group, {
    padMid: at(12.8, 7.5),
    boardBottom: board.bottom,
    overhangMm: 10.2,
    marking: ['3144', '402'],
  });
  chipPassive(group, { at: at(8.8, 12.0), code: '0603', kind: 'R', marking: '681' });
  ledSmd(group, { at: at(8.8, 6.8), code: '0603', color: 0xff2a1a, glow: 0.12 });

  rightAngleHeader(group, {
    solderPoints: HALL_PAD_Y_MM.map((y) => at(HALL_PAD_X_MM, y)),
    boardBottom: board.bottom,
    tipExtendMm: 10.0,
    dir: 'W',
  });
};

export const buildKy038Sound: PartBuilder = ({ group }) => {
  const g = KY038_SOUND_GEOM;
  const board = moduleBoard(group, g, {
    headers: false,
    draw: (p) => {
      p.pour(7.2, 1.4, 23.0, 13.2);
      for (const y of KY038_PAD_Y_MM) p.ring(KY038_PAD_X_MM, y, 0.82, 0.4);
      p.silkText('AO', 29.8, KY038_PAD_Y_MM[0], 0.56);
      p.silkText('G', 29.8, KY038_PAD_Y_MM[1], 0.56);
      p.silkText('+', 29.8, KY038_PAD_Y_MM[2], 0.56);
      p.silkText('DO', 29.8, KY038_PAD_Y_MM[3], 0.56);
      p.silkText('KY-038', 11.4, 2.5, 0.82);
      p.silkText('PWR', 23.0, 3.0, 0.65);
      p.silkText('SLED', 23.0, 13.0, 0.65);
    },
  });
  const at = board.at;

  electretMic(group, { at: at(4.4, 8.0) });
  trimpot3296w(group, { at: at(18.0, 8.0), rot: Math.PI / 2, marking: 'W104' });
  soic(group, { at: at(12.2, 4.4), rot: Math.PI / 2, pins: 8, marking: ['LM393'] });
  chipPassive(group, { at: at(11.4, 12.6), code: '0603', kind: 'R', marking: '104' });
  chipPassive(group, { at: at(14.4, 12.6), code: '0603', kind: 'R', marking: '103' });
  ledSmd(group, { at: at(23.0, 5.0), code: '0603', color: 0xff2a1a, glow: 0.14 });
  ledSmd(group, { at: at(23.0, 11.0), code: '0603', color: 0x2ed060, glow: 0.08 });

  rightAngleHeader(group, {
    solderPoints: KY038_PAD_Y_MM.map((y) => at(KY038_PAD_X_MM, y)),
    boardBottom: board.bottom,
    tipExtendMm: 10.0,
    dir: 'E',
  });
};

export const buildVs1838bIrRx: PartBuilder = ({ group }) => {
  const g = VS1838B_KY022;
  const board = moduleBoard(group, g, {
    headers: false,
    draw: (p) => {
      p.pour(4.6, 1.4, 10.6, 12.2);
      for (const y of VS1838B_PAD_Y_MM) p.ring(VS1838B_PAD_X_MM, y, 0.82, 0.4);
      p.silkText('-', 14.3, VS1838B_PAD_Y_MM[0], 0.72);
      p.silkText('+', 14.3, VS1838B_PAD_Y_MM[1], 0.72);
      p.silkText('S', 14.3, VS1838B_PAD_Y_MM[2], 0.72);
      p.silkText('IR RX', 6.4, 2.8, 0.9);
    },
  });
  const at = board.at;

  vs1838bCage(group, { at: at(9.2, 7.5), rot: -Math.PI / 2 });
  chipPassive(group, { at: at(6.4, 12.4), code: '0603', kind: 'R', marking: '102' });
  ledSmd(group, { at: at(12.2, 12.6), code: '0603', color: 0x2ed060, glow: 0.12 });

  rightAngleHeader(group, {
    solderPoints: VS1838B_PAD_Y_MM.map((y) => at(VS1838B_PAD_X_MM, y)),
    boardBottom: board.bottom,
    tipExtendMm: 10.0,
    dir: 'E',
  });
};

export const buildBattery1s18650: PartBuilder = ({ group }) => {
  const { wMm, dMm, hMm } = BATTERY_1S_18650;
  const cradleMat = new THREE.MeshStandardMaterial({ color: 0x18191d, roughness: 0.65 });
  const cellMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b7c96,
    roughness: 0.35,
    clearcoat: 0.4,
    clearcoatRoughness: 0.25,
  });

  // Molded ABS cradle: bottom baseplate, 2 raised end walls, 2 side lips
  const floor = new THREE.Mesh(new THREE.BoxGeometry(wMm * MM, 2.2 * MM, dMm * MM), cradleMat);
  floor.position.set(0, 1.1 * MM, 0);
  floor.castShadow = true;
  floor.receiveShadow = true;
  group.add(floor);

  for (const sz of [-1, 1]) {
    const endWall = new THREE.Mesh(new THREE.BoxGeometry(wMm * MM, hMm * MM, 2.6 * MM), cradleMat);
    endWall.position.set(0, (hMm / 2) * MM, sz * (dMm / 2 - 1.3) * MM);
    endWall.castShadow = true;
    group.add(endWall);
  }
  for (const sx of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(1.7 * MM, 11.5 * MM, (dMm - 4) * MM), cradleMat);
    wall.position.set(sx * (wMm / 2 - 0.85) * MM, 6.8 * MM, 0);
    wall.castShadow = true;
    group.add(wall);
    // Mid-span solid vertical pillar + top clip lip gripping cell
    const post = new THREE.Mesh(new THREE.BoxGeometry(1.7 * MM, 6.0 * MM, 14.0 * MM), cradleMat);
    post.position.set(sx * (wMm / 2 - 0.85) * MM, 14.5 * MM, 0);
    post.castShadow = true;
    group.add(post);
    const tab = new THREE.Mesh(new THREE.BoxGeometry(2.8 * MM, 2.0 * MM, 14.0 * MM), cradleMat);
    tab.position.set(sx * (wMm / 2 - 1.4) * MM, (hMm - 1.2) * MM, 0);
    group.add(tab);
  }

  // Positive flat nickel button at north (-Z) and negative helical spring rings at south (+Z)
  const posTab = new THREE.Mesh(new THREE.CylinderGeometry(3.5 * MM, 3.5 * MM, 0.8 * MM, 20), PBR.nickel());
  posTab.rotation.x = Math.PI / 2;
  posTab.position.set(0, 10.6 * MM, -(dMm / 2 - 2.9) * MM);
  group.add(posTab);
  for (let i = 0; i < 3; i += 1) {
    const springRing = new THREE.Mesh(
      new THREE.TorusGeometry((3.8 - i * 0.7) * MM, 0.35 * MM, 8, 20),
      PBR.nickel(),
    );
    springRing.position.set(0, 10.6 * MM, (dMm / 2 - 3.2 - i * 1.1) * MM);
    group.add(springRing);
  }

  // Seated plain unbranded Ø18 x 65 mm 18650 cell (north = + button cap)
  const cellR = 9.0 * MM;
  const cellBody = new THREE.Mesh(new THREE.CylinderGeometry(cellR, cellR, 62.0 * MM, 32), cellMat);
  cellBody.rotation.x = Math.PI / 2;
  cellBody.position.set(0, 10.6 * MM, -0.5 * MM);
  cellBody.castShadow = true;
  group.add(cellBody);
  const isoRing = new THREE.Mesh(
    new THREE.CylinderGeometry(cellR * 0.94, cellR * 0.94, 0.6 * MM, 28),
    new THREE.MeshStandardMaterial({ color: 0xf4f4ef, roughness: 0.5 }),
  );
  isoRing.rotation.x = Math.PI / 2;
  isoRing.position.set(0, 10.6 * MM, -31.8 * MM);
  group.add(isoRing);
  const posCap = new THREE.Mesh(new THREE.CylinderGeometry(3.2 * MM, 3.4 * MM, 1.4 * MM, 20), PBR.aluminiumBrushed());
  posCap.rotation.x = Math.PI / 2;
  posCap.position.set(0, 10.6 * MM, -32.4 * MM);
  group.add(posCap);

  // Red BAT+ and Black GND leads exiting south end
  const exitZ = (dMm / 2) * MM;
  wirePigtailLeads(group, {
    radiusCm: 0.065,
    bareMm: 3.5,
    tipDir: [0, 0, 1],
    wires: [
      { pts: [[-0.25, 0.35, exitZ], [-0.2, 0.28, exitZ + 0.75]], tip: bat18650PinTip(true), color: 0xd82828 },
      { pts: [[0.25, 0.35, exitZ], [0.2, 0.28, exitZ + 0.75]], tip: bat18650PinTip(false), color: 0x1a1b1f },
    ],
  });
};
