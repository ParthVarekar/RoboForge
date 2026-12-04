import * as THREE from 'three';
import {
  HX711_BAR_OFFSET_X_CM,
  HX711_PCB_GEOM,
  HX711_PCB_OFFSET_X_CM,
  INA219_GY219,
  MQ2_GAS_FC22,
  MQ_PAD_X_MM,
  MQ_PAD_Y_MM,
  RAIN_COMP_GEOM,
  RAIN_COMP_OFFSET_X_CM,
  RAIN_COMP_OFFSET_Z_CM,
  RAIN_PAD_GEOM,
  RAIN_PAD_OFFSET_X_CM,
  RAIN_PIN_X_MM,
  SOIL_MOISTURE_CAP,
  soilCapPinTip,
} from '../../../../catalog/expansion/sensorsGeometry';
import type { ModuleGeom } from '../../../../catalog/moduleGeometry';
import { PBR } from '../../../kit/pbr';
import { MM } from '../../../kit/pcb';
import {
  chipPassive,
  ledSmd,
  soic,
  sot23,
} from '../../../kit/packages';
import { trimpot3362 } from '../../../kit/thruhole';
import {
  diodeSod323,
  jstPhSocket,
  mqSensorCan,
  rightAngleHeader,
  screwTerminal35,
  wirePigtailLeads,
} from '../../../kit/expansion/sensors';
import { moduleBoard } from '../../moduleKit';
import type { PartBuilder } from '../../types';

/** Shared FC-22 carrier + steel mesh gas head builder reused by `mq2_gas` and `mq135_air`. */
export function buildMqGasModule(group: THREE.Group, g: ModuleGeom, canLabel: string): void {
  const board = moduleBoard(group, g, {
    headers: false,
    draw: (p) => {
      p.pour(1.5, 1.5, 29.0, 17.0);
      for (const y of MQ_PAD_Y_MM) p.ring(MQ_PAD_X_MM, y, 0.85, 0.42);
      p.silkText(canLabel, 25.2, 2.2, 1.0);
      p.silkText('VCC', 28.0, MQ_PAD_Y_MM[0], 0.58);
      p.silkText('GND', 28.0, MQ_PAD_Y_MM[1], 0.58);
      p.silkText('DO', 28.0, MQ_PAD_Y_MM[2], 0.58);
      p.silkText('AO', 28.0, MQ_PAD_Y_MM[3], 0.58);
      for (const [vx, vy] of [[21.5, 4.0], [21.5, 16.0]] as const) p.via(vx, vy);
    },
  });
  const at = board.at;

  mqSensorCan(group, { at: at(11.4, 10.0), rot: -Math.PI / 2, label: canLabel });
  soic(group, { at: at(23.7, 10.0), pins: 8, marking: ['LM393', '35M'] });
  ledSmd(group, { at: at(25.2, 4.4), code: '0603', color: 0xff2a1a, glow: 0.14 });
  ledSmd(group, { at: at(25.2, 15.6), code: '0603', color: 0x2ed060, glow: 0.08 });
  chipPassive(group, { at: at(21.8, 15.6), code: '0603', kind: 'R', marking: '102' });

  rightAngleHeader(group, {
    solderPoints: MQ_PAD_Y_MM.map((y) => at(MQ_PAD_X_MM, y)),
    boardBottom: board.bottom,
    tipExtendMm: 10.0,
    dir: 'E',
  });
}

export const buildMq2Gas: PartBuilder = ({ group }) => {
  buildMqGasModule(group, MQ2_GAS_FC22, 'MQ-2');
};

export const buildSoilMoistureCap: PartBuilder = ({ group }) => {
  const g = SOIL_MOISTURE_CAP;
  const board = moduleBoard(group, g, {
    draw: (p) => {
      // Interdigitated outer/inner capacitive sense stripes across spear blade
      p.trace([[4.5, 27.0], [4.5, 76.0], [11.5, 91.0], [18.5, 76.0], [18.5, 27.0]], 1.4, 0.1);
      p.trace([[8.2, 29.0], [8.2, 74.0], [11.5, 83.0], [14.8, 74.0], [14.8, 29.0]], 1.2, 0.1);
      p.silkRect(2.6, 25.0, 17.8, 52.0, 0.25);
      p.silkText('Capacitive Soil', 11.5, 42.0, 1.25);
      p.silkText('Moisture v1.2', 11.5, 47.0, 1.15);
      p.silkText('GND VCC AO', 11.5, 7.6, 0.72);
    },
  });
  const at = board.at;

  // North 3-pin JST-PH connector + NE555/TL555 + 662K LDO + diode + SMDs
  jstPhSocket(group, { at: at(11.5, 2.8), rot: Math.PI, pins: 3 });
  soic(group, { at: at(11.5, 13.5), pins: 8, marking: ['TL555', '42K'] });
  sot23(group, { at: at(6.4, 9.6), leads: 5, marking: ['662K'] });
  diodeSod323(group, { at: at(6.4, 17.5), rot: Math.PI / 2 });
  chipPassive(group, { at: at(6.4, 13.5), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(16.6, 10.6), code: '0603', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(16.6, 13.5), code: '0603', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(16.6, 16.4), code: '0603', kind: 'C' });

  wirePigtailLeads(group, {
    radiusCm: 0.055,
    bareMm: 3.0,
    tipDir: [0, 0, -1],
    wires: [
      { pts: [[-0.2, 0.5, -4.85], [-0.25, 0.35, -5.6]], tip: soilCapPinTip(0), color: 0x1a1b1f },
      { pts: [[0, 0.5, -4.85], [0, 0.35, -5.6]], tip: soilCapPinTip(1), color: 0xd82828 },
      { pts: [[0.2, 0.5, -4.85], [0.25, 0.35, -5.6]], tip: soilCapPinTip(2), color: 0xe6bf1a },
    ],
  });
};

export const buildRainWaterLevel: PartBuilder = ({ group }) => {
  // 1) West FC-37 matte-black rain collector pad (40 x 54 mm)
  const padGroup = new THREE.Group();
  padGroup.position.x = RAIN_PAD_OFFSET_X_CM;
  group.add(padGroup);

  const padBoard = moduleBoard(padGroup, RAIN_PAD_GEOM, {
    draw: (p) => {
      // Interdigitated tin-silver moisture comb fingers
      const busTop = 10.5;
      const busBot = 46.5;
      p.trace([[5.5, busTop], [5.5, busBot]], 1.4, 0.15);
      p.trace([[34.5, busTop], [34.5, busBot]], 1.4, 0.15);
      for (let i = 0; i < 14; i += 1) {
        const y = busTop + i * 2.65;
        if (i % 2 === 0) p.trace([[5.5, y], [31.2, y]], 1.05, 0.15);
        else p.trace([[8.8, y], [34.5, y]], 1.05, 0.15);
      }
      p.ring(18.7, 2.2, 0.8, 0.4);
      p.ring(21.3, 2.2, 0.8, 0.4);
      p.silkText('RAIN PAD', 20.0, 50.2, 1.3);
    },
  });
  rightAngleHeader(padGroup, {
    solderPoints: [padBoard.at(18.7, 2.2), padBoard.at(21.3, 2.2)],
    boardBottom: padBoard.bottom,
    tipExtendMm: 5.5,
    dir: 'N',
  });

  // 2) East YL-38 blue LM393 comparator board (14.2 x 31.0 mm)
  const compGroup = new THREE.Group();
  compGroup.position.set(RAIN_COMP_OFFSET_X_CM, 0, RAIN_COMP_OFFSET_Z_CM);
  group.add(compGroup);

  const compBoard = moduleBoard(compGroup, RAIN_COMP_GEOM, {
    headers: false,
    draw: (p) => {
      p.pour(1.2, 4.2, 11.8, 22.8);
      for (const x of RAIN_PIN_X_MM) p.ring(x, 1.8, 0.82, 0.4);
      p.ring(5.83, 29.2, 0.82, 0.4);
      p.ring(8.37, 29.2, 0.82, 0.4);
      (['AO', 'DO', 'GND', 'VCC'] as const).forEach((lbl, i) => {
        p.silkText(lbl, RAIN_PIN_X_MM[i]!, 3.7, 0.56);
      });
      p.silkText('YL-38', 7.1, 26.2, 0.95);
    },
  });
  const cAt = compBoard.at;
  soic(compGroup, { at: cAt(9.2, 22.0), pins: 8, marking: ['LM393', '35M'] });
  trimpot3362(compGroup, { at: cAt(7.1, 8.6) });
  ledSmd(compGroup, { at: cAt(2.4, 17.6), code: '0603', color: 0xff2a1a, glow: 0.14 });
  ledSmd(compGroup, { at: cAt(11.8, 17.6), code: '0603', color: 0x2ed060, glow: 0.08 });
  chipPassive(compGroup, { at: cAt(3.2, 22.0), rot: Math.PI / 2, code: '0603', kind: 'R', marking: '103' });

  rightAngleHeader(compGroup, {
    solderPoints: RAIN_PIN_X_MM.map((x) => cAt(x, 1.8)),
    boardBottom: compBoard.bottom,
    tipExtendMm: 10.0,
    dir: 'N',
  });
  rightAngleHeader(compGroup, {
    solderPoints: [cAt(5.83, 29.2), cAt(8.37, 29.2)],
    boardBottom: compBoard.bottom,
    tipExtendMm: 5.5,
    dir: 'S',
  });

  // Route the two internal kit wires neatly down the open gap (x = +0.92..+1.10 cm) between pad and comparator
  const wireRoutes: ReadonlyArray<{ xOff: number; chX: number; zSign: number; color: number }> = [
    { xOff: -0.13, chX: 0.94, zSign: 0, color: 0xd82828 },
    { xOff: 0.13, chX: 1.12, zSign: 0.16, color: 0x2a2b30 },
  ];
  for (const r of wireRoutes) {
    const startX = RAIN_PAD_OFFSET_X_CM + r.xOff;
    const endX = RAIN_COMP_OFFSET_X_CM + r.xOff;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(startX, 0.46, -3.05),
      new THREE.Vector3(r.chX, 0.42, -3.4 - r.zSign),
      new THREE.Vector3(r.chX, 0.25, -1.8),
      new THREE.Vector3(r.chX, 0.25, 1.4),
      new THREE.Vector3(endX, 0.44, 2.38 + r.zSign),
      new THREE.Vector3(endX, 0.59, 1.95),
    ]);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 36, 0.06, 10, false),
      new THREE.MeshStandardMaterial({ color: r.color, roughness: 0.48 }),
    );
    tube.castShadow = true;
    group.add(tube);
  }
};

export const buildHx711Loadcell: PartBuilder = ({ group }) => {
  // 1) West TAL220 aluminium beam load cell (12.7 x 12.7 x 80 mm along Z)
  const barLen = 80.0;
  const barH = 12.7;
  const barW = 12.7;
  // Side profile in (z, y) with central double-bore strain cutout
  const shape = new THREE.Shape();
  shape.moveTo(-barLen / 2, 0);
  shape.lineTo(barLen / 2, 0);
  shape.lineTo(barLen / 2, barH);
  shape.lineTo(-barLen / 2, barH);
  shape.closePath();

  const cut = new THREE.Path();
  cut.absarc(-7.5, barH / 2, 3.8, Math.PI / 2, (3 * Math.PI) / 2, false);
  cut.lineTo(7.5, barH / 2 - 2.4);
  cut.absarc(7.5, barH / 2, 3.8, -Math.PI / 2, Math.PI / 2, false);
  cut.lineTo(-7.5, barH / 2 + 2.4);
  shape.holes.push(cut);

  const barGeo = new THREE.ExtrudeGeometry(shape, { depth: barW, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.25, curveSegments: 20 });
  barGeo.scale(MM, MM, MM);
  barGeo.rotateY(Math.PI / 2);
  barGeo.translate((-barW / 2) * MM + HX711_BAR_OFFSET_X_CM, 0.02, 0);
  const barMesh = new THREE.Mesh(barGeo, PBR.aluminiumBrushed());
  barMesh.castShadow = true;
  barMesh.receiveShadow = true;
  group.add(barMesh);

  // White silicone strain-gauge potting coat on top + 4 dark M4/M5 mounting bores above bevel
  const silMat = new THREE.MeshStandardMaterial({ color: 0xf0f1ec, roughness: 0.45 });
  const pot = new THREE.Mesh(new THREE.BoxGeometry(10.4 * MM, 0.6 * MM, 22.0 * MM), silMat);
  pot.position.set(HX711_BAR_OFFSET_X_CM, barH * MM + 0.05, 0);
  group.add(pot);

  const boreMat = new THREE.MeshStandardMaterial({ color: 0x202228, roughness: 0.65 });
  for (const [zMm, rMm] of [[-35, 2.5], [-20, 2.5], [20, 2.0], [35, 2.0]] as const) {
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(rMm * MM, rMm * MM, 0.2 * MM, 18), boreMat);
    hole.position.set(HX711_BAR_OFFSET_X_CM, barH * MM + 0.055, zMm * MM);
    group.add(hole);
  }

  // Exit bead on east side of bar where 4 Wheatstone wires emerge cleanly
  const exitX = HX711_BAR_OFFSET_X_CM + (barW / 2) * MM + 0.02;
  const exitBead = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.9), silMat);
  exitBead.position.set(exitX, 0.62, 0.25);
  group.add(exitBead);

  // 2) East green HX711 PCB (20.0 x 35.0 mm)
  const pcbGroup = new THREE.Group();
  pcbGroup.position.x = HX711_PCB_OFFSET_X_CM;
  group.add(pcbGroup);

  const board = moduleBoard(pcbGroup, HX711_PCB_GEOM, {
    silk: false,
    draw: (p) => {
      p.pour(1.5, 5.0, 17.0, 24.5);
      const topPins = ['GND', 'DT', 'SCK', 'VCC'] as const;
      topPins.forEach((lbl, i) => {
        p.silkText(lbl, 6.19 + i * 2.54, 4.1, 0.64);
      });
      const brPins = ['E+', 'E-', 'A-', 'A+', 'B-', 'B+'] as const;
      brPins.forEach((lbl, i) => {
        const bx = 3.65 + i * 2.54;
        p.ring(bx, 32.8, 0.85, 0.4);
        p.silkText(lbl, bx, 30.8, 0.68);
      });
      p.silkText('HX711', 10.0, 9.5, 1.05);
      for (const [vx, vy] of [[4.0, 12.0], [16.0, 12.0], [4.0, 24.0], [16.0, 24.0]] as const) p.via(vx, vy);
    },
  });
  const at = board.at;
  soic(pcbGroup, { at: at(10.0, 17.5), rot: Math.PI / 2, pins: 16, marking: ['HX711', '24B'] });
  sot23(pcbGroup, { at: at(4.4, 15.0), leads: 3, marking: ['S8550'] });
  chipPassive(pcbGroup, { at: at(15.6, 13.0), rot: Math.PI / 2, code: '0603', kind: 'R', marking: '103' });
  chipPassive(pcbGroup, { at: at(15.6, 17.5), rot: Math.PI / 2, code: '0603', kind: 'R', marking: '822' });
  chipPassive(pcbGroup, { at: at(5.6, 24.5), code: '0603', kind: 'C' });
  chipPassive(pcbGroup, { at: at(10.0, 25.5), code: '0603', kind: 'C' });
  chipPassive(pcbGroup, { at: at(14.4, 24.5), code: '0603', kind: 'C' });

  // 4-wire Wheatstone bridge bundle exiting bar east face to HX711 E+, E-, A-, A+ pads
  const colors = [0xd82828, 0x1a1b1f, 0xf2f2ec, 0x2fb350] as const;
  colors.forEach((col, i) => {
    const padX = HX711_PCB_OFFSET_X_CM + (-1.0 + (3.65 + i * 2.54) * MM);
    const padZ = (32.8 - 17.5) * MM;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(exitX + 0.04, 0.62, -0.05 + i * 0.2),
      new THREE.Vector3(-0.35, 0.24, 1.15 + i * 0.16),
      new THREE.Vector3(padX - 0.1, 0.48, padZ + 0.28),
      new THREE.Vector3(padX, board.top + 0.03, padZ),
    ]);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.048, 8, false),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.48 }),
    );
    tube.castShadow = true;
    group.add(tube);
  });
};

export const buildIna219: PartBuilder = ({ group }) => {
  const g = INA219_GY219;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(1.5, 5.2, 19.3, 15.8);
      const pins = ['VCC', 'GND', 'SCL', 'SDA', 'V-', 'V+'] as const;
      pins.forEach((lbl, i) => {
        const px = 4.8 + i * 2.54;
        p.trace([[px, 23.8], [px, 20.6]], 0.24, 0.14);
        p.silkText(lbl, px, 21.45, 0.54);
      });
      p.silkText('INA219', 5.4, 8.2, 1.0);
      p.silkText('VIN-', 6.0, 3.2, 0.72);
      p.silkText('VIN+', 16.4, 3.2, 0.72);
      p.silkText('A0 A1', 18.0, 15.6, 0.65);
      for (const [vx, vy] of [[5.6, 12.2], [16.8, 12.2]] as const) p.via(vx, vy);
    },
  });
  const at = board.at;

  // North green 3.5 mm 2-way screw terminal facing north (-Z)
  screwTerminal35(group, { at: at(11.15, 3.2), ways: 2, color: 0x2ca24c });
  // Large 2512 R100 current sense shunt resistor (6.3 x 3.2 mm)
  chipPassive(group, { at: at(11.15, 9.6), code: '2512', kind: 'R', marking: 'R100' });
  // INA219 SOT-23-8 IC + pull-ups + decoupling cap
  soic(group, { at: at(11.15, 14.8), pins: 8, marking: ['219'] });
  chipPassive(group, { at: at(5.6, 14.6), code: '0603', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(5.6, 17.0), code: '0603', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(5.6, 11.4), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(17.6, 13.4), code: '0603', kind: 'R', marking: '103' });
};
