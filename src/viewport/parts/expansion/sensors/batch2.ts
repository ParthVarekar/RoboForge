import * as THREE from 'three';
import {
  BH1750_GY302,
  BMP280_GY_3V3,
  DS18B20_PROBE,
  ds18b20PinTip,
  LDR_PAD_X_MM,
  LDR_PAD_Y_MM,
  LDR_PHOTORESISTOR,
  SHARP_GP2Y0A21,
  sharpGp2yPinTip,
} from '../../../../catalog/expansion/sensorsGeometry';
import { PBR } from '../../../kit/pbr';
import { MM } from '../../../kit/pcb';
import {
  chipPassive,
  ledSmd,
  qfn,
  soic,
  sot23,
} from '../../../kit/packages';
import { trimpot3362 } from '../../../kit/thruhole';
import {
  jstPhSocket,
  ldrGl5528,
  rightAngleHeader,
  wirePigtailLeads,
} from '../../../kit/expansion/sensors';
import { moduleBoard } from '../../moduleKit';
import type { PartBuilder } from '../../types';

/** Batch 2 3D builders (`ds18b20`, `bmp280`, `ldr_photoresistor`, `bh1750`, `sharp_gp2y0a21`). */

export const buildDs18b20: PartBuilder = ({ group }) => {
  const { probeD, probeLen } = DS18B20_PROBE;
  const rProbe = (probeD / 2) * MM;
  const lenCm = probeLen * MM;
  const steelMat = PBR.aluminiumBrushed();
  const shrinkMat = new THREE.MeshStandardMaterial({ color: 0x16171a, roughness: 0.72 });
  const pvcMat = new THREE.MeshStandardMaterial({ color: 0x141518, roughness: 0.52 });

  // Horizontal stainless-steel probe along -Z (pointing north) with rounded dome tip
  const probeY = rProbe + 0.04;
  const probeZ = -1.1;
  const tube = new THREE.Mesh(
    new THREE.CylinderGeometry(rProbe, rProbe, lenCm - rProbe, 32, 1, true),
    steelMat,
  );
  tube.rotation.x = Math.PI / 2;
  tube.position.set(-0.45, probeY, probeZ);
  tube.castShadow = true;
  group.add(tube);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(rProbe, 24, 16), steelMat);
  dome.position.set(-0.45, probeY, probeZ - (lenCm - rProbe) / 2);
  dome.castShadow = true;
  group.add(dome);

  // Black heat-shrink strain-relief neck on south end of steel sleeve
  const shrinkLen = 1.45;
  const shrink = new THREE.Mesh(new THREE.CylinderGeometry(rProbe * 1.07, rProbe * 0.9, shrinkLen, 24), shrinkMat);
  shrink.rotation.x = Math.PI / 2;
  shrink.position.set(-0.45, probeY, probeZ + (lenCm - rProbe) / 2 + shrinkLen * 0.35);
  shrink.castShadow = true;
  group.add(shrink);

  // Compact coiled PVC bench cable emerging from shrink neck to south wire split
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.45, probeY, 1.8),
    new THREE.Vector3(-0.35, 0.25, 2.55),
    new THREE.Vector3(0.45, 0.25, 2.55),
    new THREE.Vector3(0.68, 0.25, 1.55),
    new THREE.Vector3(0.32, 0.25, 0.85),
    new THREE.Vector3(-0.02, 0.25, 1.65),
    new THREE.Vector3(0, 0.25, 2.55),
  ]);
  const pvc = new THREE.Mesh(new THREE.TubeGeometry(curve, 52, 0.16, 12, false), pvcMat);
  pvc.castShadow = true;
  group.add(pvc);

  // 3 color-coded conductors splitting from south jacket exit to tinned wire leads (VCC red, DQ yellow, GND black)
  const splitPt: readonly [number, number, number] = [0, 0.25, 2.55];
  wirePigtailLeads(group, {
    radiusCm: 0.055,
    bareMm: 3.0,
    tipDir: [0, 0, 1],
    wires: [
      { pts: [splitPt, [-0.2, 0.25, 3.05]], tip: ds18b20PinTip(0), color: 0xd82828 },
      { pts: [splitPt, [0, 0.25, 3.05]], tip: ds18b20PinTip(1), color: 0xe6bf1a },
      { pts: [splitPt, [0.2, 0.25, 3.05]], tip: ds18b20PinTip(2), color: 0x1a1b1f },
    ],
  });
};

export const buildBmp280: PartBuilder = ({ group }) => {
  const g = BMP280_GY_3V3;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(4.1, 1.2, 6.4, 12.6);
      const pins = ['VCC', 'GND', 'SCL', 'SDA', 'CSB', 'SDO'] as const;
      pins.forEach((lbl, i) => {
        const py = 1.15 + i * 2.54;
        p.trace([[1.27, py], [4.3, py]], 0.24, 0.14);
        p.silkText(lbl, 3.3, py, 0.58);
      });
      p.silkText('BMP280', 6.3, 1.4, 0.72);
      for (const [vx, vy] of [[6.4, 4.5], [6.4, 10.5]] as const) p.via(vx, vy);
    },
  });
  const at = board.at;

  // Bosch BMP280 LGA-8 brushed silver lid (2.0 x 2.5 x 0.95 mm) with vent port dot
  const lga = at(7.5, 7.5);
  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(2.0 * MM, 0.95 * MM, 2.5 * MM),
    PBR.aluminiumBrushed(),
  );
  lid.position.set(lga.x, board.top + 0.475 * MM, lga.z);
  lid.castShadow = true;
  group.add(lid);
  const port = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16 * MM, 0.16 * MM, 0.08 * MM, 12),
    new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.7 }),
  );
  port.position.set(lga.x + 0.42 * MM, board.top + 0.96 * MM, lga.z - 0.55 * MM);
  group.add(port);

  // Column of 4 horizontal 103 resistors + 2 brown MLCCs (matching ProtoSupplies GY-BMP280-3.3)
  for (const ry of [5.4, 7.0, 8.6, 10.2]) {
    chipPassive(group, { at: at(5.1, ry), code: '0603', kind: 'R', marking: '103' });
  }
  chipPassive(group, { at: at(5.1, 3.6), code: '0603', kind: 'C' });
  chipPassive(group, { at: at(9.8, 7.5), rot: Math.PI / 2, code: '0603', kind: 'C' });
};

export const buildLdrPhotoresistor: PartBuilder = ({ group }) => {
  const g = LDR_PHOTORESISTOR;
  const board = moduleBoard(group, g, {
    headers: false,
    draw: (p) => {
      p.pour(1.2, 4.0, 11.6, 22.0);
      for (const x of LDR_PAD_X_MM) p.ring(x, LDR_PAD_Y_MM, 0.85, 0.42);
      p.ring(7.0 - 1.27, 2.2, 0.75, 0.36);
      p.ring(7.0 + 1.27, 2.2, 0.75, 0.36);
      p.trace([[7.0, 9.6], [7.0, 17.5]], 0.3, 0.2);
      p.silkText('LDR', 7.0, 5.5, 1.3);
      p.silkText('AO', 3.19, 28.4, 0.68);
      p.silkText('DO', 5.73, 28.4, 0.68);
      p.silkText('GND', 8.27, 28.4, 0.68);
      p.silkText('VCC', 10.81, 28.4, 0.68);
      p.silkText('PWR', 2.4, 24.4, 0.74);
      p.silkText('DO', 11.6, 24.4, 0.74);
      for (const [vx, vy] of [[2.2, 8.2], [11.8, 8.2]] as const) p.via(vx, vy);
    },
  });
  const at = board.at;

  ldrGl5528(group, { padMid: at(7.0, 2.2), boardBottom: board.bottom, overhangMm: 10.5 });
  soic(group, { at: at(8.6, 10.8), pins: 8, marking: ['LM393', '35M'] });
  trimpot3362(group, { at: at(5.6, 18.2) });
  chipPassive(group, { at: at(3.4, 9.0), rot: Math.PI / 2, code: '0603', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(3.4, 12.2), rot: Math.PI / 2, code: '0603', kind: 'C' });
  chipPassive(group, { at: at(11.4, 15.8), code: '0603', kind: 'R', marking: '102' });
  chipPassive(group, { at: at(2.6, 15.8), code: '0603', kind: 'R', marking: '102' });
  ledSmd(group, { at: at(2.4, 22.6), code: '0603', color: 0xff2a1a, glow: 0.14 });
  ledSmd(group, { at: at(11.6, 22.6), code: '0603', color: 0x2ed060, glow: 0.08 });

  rightAngleHeader(group, {
    solderPoints: LDR_PAD_X_MM.map((x) => at(x, LDR_PAD_Y_MM)),
    boardBottom: board.bottom,
    tipExtendMm: 10.0,
    dir: 'S',
  });
};

export const buildBh1750: PartBuilder = ({ group }) => {
  const g = BH1750_GY302;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(1.5, 5.2, 10.5, 9.4);
      p.pad(11.83, 17.0, 1.9, 1.9);
      const pins = ['ADD', 'SDA', 'SCL', 'GND', 'VCC'] as const;
      pins.forEach((lbl, i) => {
        const px = 1.67 + i * 2.54;
        p.trace([[px, 17.0], [px, 14.0]], 0.24, 0.14);
        p.silkText(lbl, px, 14.85, 0.54);
      });
      p.silkText('GY-302', 6.75, 2.4, 0.95);
      p.silkText('BH1750', 6.75, 9.1, 0.9);
      for (const [vx, vy] of [[4.2, 6.2], [9.3, 6.2]] as const) p.via(vx, vy);
    },
  });
  const at = board.at;

  // Optical WSOF6 ambient light IC (translucent dark top resin)
  qfn(group, {
    at: at(6.75, 6.0),
    size: 3.0,
    sizeD: 1.6,
    pins: 6,
    height: 0.7,
    marking: ['1750'],
  });
  sot23(group, { at: at(9.6, 12.2), leads: 5, marking: ['662K'] });
  chipPassive(group, { at: at(2.8, 11.4), rot: Math.PI / 2, code: '0603', kind: 'R', marking: '102' });
  chipPassive(group, { at: at(4.4, 11.4), rot: Math.PI / 2, code: '0603', kind: 'R', marking: '472' });
  chipPassive(group, { at: at(6.0, 11.4), rot: Math.PI / 2, code: '0603', kind: 'R', marking: '472' });
  chipPassive(group, { at: at(7.6, 11.4), rot: Math.PI / 2, code: '0603', kind: 'C' });
  chipPassive(group, { at: at(6.75, 3.8), code: '0603', kind: 'C' });
};

export const buildSharpGp2y0a21: PartBuilder = ({ group }) => {
  const { bodyW, bodyH, bodyD, earSpanW, holePitchW, holeD, lensPitchW, tabW, tabExtendD } = SHARP_GP2Y0A21;
  const housingMat = new THREE.MeshStandardMaterial({ color: 0x1b1c20, roughness: 0.56, metalness: 0.04 });
  const recessMat = new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 0.7 });
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0x120f1c,
    roughness: 0.08,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
  });
  const phenolicMat = new THREE.MeshStandardMaterial({ color: 0xc2934b, roughness: 0.65 });

  // Main black PPS enclosure facing -Z (north)
  const mainBody = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW * MM, bodyH * MM, bodyD * MM),
    housingMat,
  );
  mainBody.position.set(0, (bodyH / 2) * MM, 0);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  group.add(mainBody);

  // Two side mounting ears extending to earSpanW with Ø3.2 mm extruded hole flange
  const earW = (earSpanW - bodyW) / 2;
  const earShape = new THREE.Shape();
  earShape.moveTo(-earW / 2, -bodyD / 2);
  earShape.lineTo(earW / 2, -bodyD / 2);
  earShape.lineTo(earW / 2, bodyD / 2);
  earShape.lineTo(-earW / 2, bodyD / 2);
  earShape.closePath();
  const earHole = new THREE.Path();
  earHole.absarc(0, 0, holeD / 2, 0, Math.PI * 2, true);
  earShape.holes.push(earHole);
  const earGeo = new THREE.ExtrudeGeometry(earShape, { depth: 3.2, bevelEnabled: false, curveSegments: 16 });
  earGeo.scale(MM, MM, MM);
  earGeo.rotateX(-Math.PI / 2);
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(earGeo, housingMat);
    ear.position.set(sx * (holePitchW / 2) * MM, 0, 0);
    ear.castShadow = true;
    group.add(ear);
  }

  // Front IR emitter & PSD receiver recessed dark bezels + glossy black optical lenses facing -Z
  for (const sx of [-1, 1]) {
    const lx = sx * (lensPitchW / 2) * MM;
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(4.3 * MM, 4.3 * MM, 1.4 * MM, 28), recessMat);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(lx, (bodyH * 0.55) * MM, -(bodyD / 2 + 0.2) * MM);
    group.add(bezel);

    const lens = new THREE.Mesh(new THREE.SphereGeometry(3.5 * MM, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), lensMat);
    lens.rotation.x = -Math.PI / 2;
    lens.position.set(lx, (bodyH * 0.55) * MM, -(bodyD / 2 + 0.15) * MM);
    group.add(lens);
  }

  // Rear phenolic PCB tab + white 3-pin JST-PH shroud facing +Z
  const tab = new THREE.Mesh(
    new THREE.BoxGeometry(tabW * MM, 1.2 * MM, tabExtendD * MM),
    phenolicMat,
  );
  tab.position.set(0, 0.22, (bodyD / 2 + tabExtendD / 2) * MM);
  tab.castShadow = true;
  group.add(tab);

  jstPhSocket(group, {
    at: new THREE.Vector3(0, 0.28, (bodyD / 2 + 2.8) * MM),
    pins: 3,
  });

  // Short 3-wire JST-PH pigtail (1 = VO yellow, 2 = GND black, 3 = VCC red)
  const jstExitZ = (bodyD / 2 + 4.8) * MM;
  wirePigtailLeads(group, {
    radiusCm: 0.055,
    bareMm: 3.0,
    tipDir: [0, 0, 1],
    wires: [
      { pts: [[-0.2, 0.55, jstExitZ], [-0.25, 0.38, 1.85]], tip: sharpGp2yPinTip(0), color: 0xe6bf1a },
      { pts: [[0, 0.55, jstExitZ], [0, 0.38, 1.85]], tip: sharpGp2yPinTip(1), color: 0x1a1b1f },
      { pts: [[0.2, 0.55, jstExitZ], [0.25, 0.38, 1.85]], tip: sharpGp2yPinTip(2), color: 0xd82828 },
    ],
  });
};
