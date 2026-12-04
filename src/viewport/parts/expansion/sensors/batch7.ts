import * as THREE from 'three';
import {
  AHT20_ADA4566,
  MAX6675_BOARD_OFFSET_X_CM,
  MAX6675_HW550,
  MAX6675_PAD_X_MM,
  MAX6675_PAD_Y_MM,
  MLX90614_GY906,
  MQ135_AIR_FC22,
  TCS3200_GY31,
} from '../../../../catalog/expansion/sensorsGeometry';
import { PBR } from '../../../kit/pbr';
import { MM } from '../../../kit/pcb';
import {
  chipPassive,
  ledSmd,
  soic,
} from '../../../kit/packages';
import { screwTerminal } from '../../../kit/thruhole';
import {
  jstShSocket,
  rightAngleHeader,
  to39IrCan,
  uprightLed5mm,
} from '../../../kit/expansion/sensors';
import { moduleBoard } from '../../moduleKit';
import type { PartBuilder } from '../../types';
import { buildMqGasModule } from './batch3';

/** Batch 7 3D builders (`aht20`, `mlx90614`, `max6675_thermocouple`, `tcs3200_color`, `mq135_air`). */

export const buildAht20: PartBuilder = ({ group }) => {
  const g = AHT20_ADA4566;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(5.6, 1.4, 14.2, 13.0);
      // U-shaped dark thermal-isolation cutout slot graphic framing the AHT20 package
      p.trace(
        [
          [9.9, 11.4],
          [9.9, 6.2],
          [15.5, 6.2],
          [15.5, 11.4],
        ],
        0.7,
        0.0,
      );
      const pins = ['VIN', 'GND', 'SCL', 'SDA'] as const;
      pins.forEach((lbl, i) => {
        p.silkText(lbl, 8.89 + i * 2.54, 13.8, 0.56);
      });
      p.silkText('AHT20', 12.7, 2.3, 1.05);
      p.silkText('TEMP / RH', 12.7, 4.4, 0.6);
    },
  });
  const at = board.at;

  // Dual 4-pin STEMMA QT JST-SH sockets on west and east edges
  jstShSocket(group, { at: at(2.4, 8.85), rot: Math.PI });
  jstShSocket(group, { at: at(23.0, 8.85), rot: 0 });

  // White/cream AHT20 DFN-6 (3.0 x 3.0 x 1.0 mm) with central PTFE humidity window
  const ahtPos = at(12.7, 8.9);
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(3.0 * MM, 1.0 * MM, 3.0 * MM),
    new THREE.MeshStandardMaterial({ color: 0xe9e6dc, roughness: 0.42 }),
  );
  body.position.set(ahtPos.x, ahtPos.y + 0.5 * MM, ahtPos.z);
  body.castShadow = true;
  group.add(body);
  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(1.7 * MM, 0.14 * MM, 1.7 * MM),
    new THREE.MeshStandardMaterial({ color: 0xf7f7f4, roughness: 0.65 }),
  );
  cap.position.set(ahtPos.x, ahtPos.y + 1.02 * MM, ahtPos.z);
  group.add(cap);

  // Pull-ups (103), decoupling capacitors & green power LED (no LDO / no FET shifters)
  chipPassive(group, { at: at(7.6, 11.2), code: '0805', kind: 'C' });
  chipPassive(group, { at: at(17.8, 9.2), code: '0603', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(17.8, 11.2), code: '0603', kind: 'R', marking: '103' });
  ledSmd(group, { at: at(7.6, 7.6), code: '0603', color: 0x24d148, glow: 0.14 });
};

export const buildMlx90614: PartBuilder = ({ group }) => {
  const g = MLX90614_GY906;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(1.0, 4.6, 9.5, 9.2);
      const pins = ['VIN', 'GND', 'SCL', 'SDA'] as const;
      pins.forEach((lbl, i) => {
        p.silkText(lbl, 1.94 + i * 2.54, 13.0, 0.5);
      });
      p.silkText('GY-906', 5.75, 1.6, 0.62);
    },
  });
  const at = board.at;

  // Stepped brushed-nickel TO-39 IR thermopile can dominating board center
  to39IrCan(group, { at: at(5.75, 7.8), rot: -Math.PI / 4 });
};

export const buildMax6675Thermocouple: PartBuilder = ({ group }) => {
  const g = MAX6675_HW550;
  const boardGroup = new THREE.Group();
  boardGroup.position.x = MAX6675_BOARD_OFFSET_X_CM;
  group.add(boardGroup);

  const board = moduleBoard(boardGroup, g, {
    headers: false,
    silk: false,
    draw: (p) => {
      p.pour(4.0, 1.2, 18.6, 12.6);
      for (const y of MAX6675_PAD_Y_MM) p.ring(MAX6675_PAD_X_MM, y, 0.76, 0.36);
      const lbls = ['GND', 'VCC', 'SCK', 'CS', 'SO'] as const;
      lbls.forEach((lbl, i) => {
        p.silkText(lbl, 4.4, MAX6675_PAD_Y_MM[i]!, 0.52);
      });
      p.silkText('HW-550', 15.6, 13.2, 0.68);
      p.silkText('+', 21.8, 4.8, 0.85);
      p.silkText('-', 21.8, 10.2, 0.85);
    },
  });
  const at = board.at;

  soic(boardGroup, { at: at(9.6, 7.5), pins: 8, marking: ['MAX6675', 'ISA'] });
  chipPassive(boardGroup, { at: at(10.0, 2.6), code: '0603', kind: 'C' });

  // East 5.08 mm 2-way green screw terminal facing +X
  screwTerminal(boardGroup, { at: at(27.0, 7.5), rot: -Math.PI / 2, ways: 2, color: 0x2ca24c });

  rightAngleHeader(boardGroup, {
    solderPoints: MAX6675_PAD_Y_MM.map((y) => at(MAX6675_PAD_X_MM, y)),
    boardBottom: board.bottom,
    tipExtendMm: 10.0,
    dir: 'W',
  });

  // Pre-clamped red (+) and blue (-) spade insulation boots merging into braided cable & M6 probe east
  const termTopY = board.top + 3.4 * MM;
  const termExitX = MAX6675_BOARD_OFFSET_X_CM + (g.wMm / 2) * MM;
  const redSleeve = new THREE.MeshStandardMaterial({ color: 0xd92626, roughness: 0.45 });
  const blueSleeve = new THREE.MeshStandardMaterial({ color: 0x1e6dd6, roughness: 0.45 });

  for (const [zOff, mat] of [[-2.54 * MM, redSleeve], [2.54 * MM, blueSleeve]] as const) {
    const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.65, 14), mat);
    boot.rotation.z = Math.PI / 2;
    boot.position.set(termExitX + 0.34, termTopY, zOff);
    boot.castShadow = true;
    group.add(boot);

    const leadCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(termExitX + 0.62, termTopY, zOff),
      new THREE.Vector3(termExitX + 1.05, 0.42, zOff * 0.45),
      new THREE.Vector3(termExitX + 1.32, 0.32, 0),
    ]);
    const wire = new THREE.Mesh(new THREE.TubeGeometry(leadCurve, 14, 0.055, 8, false), mat);
    wire.castShadow = true;
    group.add(wire);
  }

  // Stainless steel braided cable loop on east bench ending in threaded M6 hex probe
  const braidMat = new THREE.MeshStandardMaterial({
    color: 0xbec3ca,
    roughness: 0.42,
    metalness: 0.78,
  });
  const braidCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(termExitX + 1.28, 0.32, 0),
    new THREE.Vector3(termExitX + 2.35, 0.22, -0.88),
    new THREE.Vector3(termExitX + 3.05, 0.28, 0.12),
    new THREE.Vector3(termExitX + 2.15, 0.35, 0.85),
    new THREE.Vector3(termExitX + 1.55, 0.44, 0.92),
  ]);
  const braid = new THREE.Mesh(new THREE.TubeGeometry(braidCurve, 36, 0.13, 12, false), braidMat);
  braid.castShadow = true;
  group.add(braid);

  // M6 stainless hex nut + threaded sensing barrel pointing east along +X
  const probeY = 0.48;
  const probeZ = 0.92;
  const nutX = termExitX + 1.65;
  const steel = PBR.aluminiumBrushed();

  const hexNut = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.32, 6), steel);
  hexNut.rotation.z = Math.PI / 2;
  hexNut.position.set(nutX, probeY, probeZ);
  hexNut.castShadow = true;
  group.add(hexNut);

  const threadShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.35, 20), steel);
  threadShaft.rotation.z = Math.PI / 2;
  threadShaft.position.set(nutX + 0.82, probeY, probeZ);
  threadShaft.castShadow = true;
  group.add(threadShaft);

  // Subtle machined thread rings + sensing tip
  for (let i = 0; i < 6; i += 1) {
    const ridge = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.025, 8, 20), PBR.nickel());
    ridge.rotation.y = Math.PI / 2;
    ridge.position.set(nutX + 0.32 + i * 0.19, probeY, probeZ);
    group.add(ridge);
  }
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.25, 16), steel);
  tip.rotation.z = Math.PI / 2;
  tip.position.set(nutX + 1.58, probeY, probeZ);
  group.add(tip);
};

export const buildTcs3200Color: PartBuilder = ({ group }) => {
  const g = TCS3200_GY31;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(3.6, 4.6, 21.2, 19.2);
      const southPins = ['GND', 'OUT', 'S2', 'S3', 'VCC'] as const;
      southPins.forEach((lbl, i) => {
        p.silkText(lbl, 9.12 + i * 2.54, 24.3, 0.56);
      });
      const northPins = ['VCC', 'S1', 'S0', 'LED', 'GND'] as const;
      northPins.forEach((lbl, i) => {
        p.silkText(lbl, 9.12 + i * 2.54, 4.1, 0.56);
      });
      p.silkText('GY-31', 14.2, 6.2, 0.72);
    },
  });
  const at = board.at;

  // Center clear-bodied TCS3200 SOIC-8 exposing internal photodiode die array
  const icPos = at(14.2, 14.2);
  const clearEpoxy = new THREE.MeshPhysicalMaterial({
    color: 0xe6e0cf,
    roughness: 0.16,
    transmission: 0.55,
    thickness: 0.12,
    clearcoat: 0.7,
  });
  const icBody = new THREE.Mesh(new THREE.BoxGeometry(4.9 * MM, 1.5 * MM, 3.9 * MM), clearEpoxy);
  icBody.position.set(icPos.x, icPos.y + 0.75 * MM, icPos.z);
  icBody.castShadow = true;
  group.add(icBody);

  const die = new THREE.Mesh(
    new THREE.BoxGeometry(2.1 * MM, 0.35 * MM, 2.1 * MM),
    new THREE.MeshStandardMaterial({ color: 0x3b3022, metalness: 0.55, roughness: 0.3 }),
  );
  die.position.set(icPos.x, icPos.y + 0.9 * MM, icPos.z);
  group.add(die);

  for (let i = 0; i < 4; i += 1) {
    for (const sz of [-2.4, 2.4]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.45 * MM, 0.45 * MM, 1.1 * MM), PBR.tin());
      leg.position.set(icPos.x + (-1.9 + i * 1.27) * MM, icPos.y + 0.24 * MM, icPos.z + sz * MM);
      group.add(leg);
    }
  }

  // Hollow matte-black circular optical lens shroud + mounting wings framing TCS3200
  const shroudMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.68 });
  const outerShape = new THREE.Shape();
  outerShape.absarc(0, 0, 6.6 * MM, 0, Math.PI * 2, false);
  const innerHole = new THREE.Path();
  innerHole.absarc(0, 0, 4.9 * MM, 0, Math.PI * 2, true);
  outerShape.holes.push(innerHole);
  const ringGeo = new THREE.ExtrudeGeometry(outerShape, { depth: 6.2 * MM, bevelEnabled: false, curveSegments: 32 });
  ringGeo.rotateX(-Math.PI / 2);
  const shroud = new THREE.Mesh(ringGeo, shroudMat);
  shroud.position.copy(icPos);
  shroud.castShadow = true;
  shroud.receiveShadow = true;
  group.add(shroud);

  for (const sx of [-7.6, 7.6]) {
    const wing = new THREE.Mesh(new THREE.CylinderGeometry(1.7 * MM, 1.7 * MM, 2.8 * MM, 16), shroudMat);
    wing.position.set(icPos.x + sx * MM, icPos.y + 1.4 * MM, icPos.z);
    group.add(wing);
  }

  // Four 5 mm water-clear white illumination LEDs framing the shroud corners + SMD resistors
  for (const [lx, ly] of [
    [6.6, 9.0],
    [6.6, 19.4],
    [21.8, 9.0],
    [21.8, 19.4],
  ] as const) {
    uprightLed5mm(group, { at: at(lx, ly), glow: 0.25 });
  }
  chipPassive(group, { at: at(25.2, 12.2), code: '0603', kind: 'R', marking: '331' });
  chipPassive(group, { at: at(25.2, 16.2), code: '0603', kind: 'R', marking: '331' });
};

export const buildMq135Air: PartBuilder = ({ group }) => {
  buildMqGasModule(group, MQ135_AIR_FC22, 'MQ-135');
};
