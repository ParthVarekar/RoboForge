import * as THREE from 'three';
import {
  ADXL345_GY291,
  AM312_PAD_Y_MM,
  AM312_PIN_X_MM,
  AM312_PIR,
  JSN_BOARD_OFFSET_X_CM,
  JSN_PAD_Y_MM,
  JSN_PIN_X_MM,
  JSN_PROBE_OFFSET_X_CM,
  JSN_SR04T_BOARD,
  SW420_PAD_X_MM,
  SW420_PAD_Y_MM,
  SW420_VIBRATION,
  TFLUNA_LIDAR,
  tfLunaPinTip,
} from '../../../../catalog/expansion/sensorsGeometry';
import { labelTexture } from '../../../kit/boardArt';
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
  electrolyticCan,
  fresnelDome,
  hc49Crystal,
  ifTransformerCube,
  jstPhSocket,
  rightAngleHeader,
  sw420Switch,
  tantalumCap,
  wirePigtailLeads,
} from '../../../kit/expansion/sensors';
import { moduleBoard } from '../../moduleKit';
import type { PartBuilder } from '../../types';

/** Batch 6 3D builders (`am312_pir`, `jsn_sr04t`, `tfluna_lidar`, `adxl345`, `sw420_vibration`). */

export const buildAm312Pir: PartBuilder = ({ group }) => {
  const g = AM312_PIR;
  const board = moduleBoard(group, g, {
    headers: false,
    silk: false,
    draw: (p) => {
      p.pour(0.6, 0.6, 8.8, 12.8);
      for (const x of AM312_PIN_X_MM) p.ring(x, AM312_PAD_Y_MM, 0.78, 0.36);
      p.silkText('+', AM312_PIN_X_MM[0], 11.0, 0.72);
      p.silkText('OUT', AM312_PIN_X_MM[1], 11.0, 0.52);
      p.silkText('-', AM312_PIN_X_MM[2], 11.0, 0.72);
    },
  });
  const at = board.at;

  // White Fresnel dome mounted on the north end of the mini green PCB
  fresnelDome(group, { at: at(5.0, 3.2), radiusMm: 5.0, flangeMm: 6.0, collarH: 4.0 });

  // 7533 3.3 V LDO & brown decoupling MLCC on the south top section
  sot23(group, { at: at(3.8, 9.1), rot: Math.PI / 2, marking: ['7533'] });
  chipPassive(group, { at: at(7.2, 9.1), code: '0805', kind: 'C' });

  rightAngleHeader(group, {
    solderPoints: AM312_PIN_X_MM.map((x) => at(x, AM312_PAD_Y_MM)),
    boardBottom: board.bottom,
    tipExtendMm: 10.0,
    dir: 'S',
  });
};

export const buildJsnSr04t: PartBuilder = ({ group }) => {
  const g = JSN_SR04T_BOARD;
  const boardGroup = new THREE.Group();
  boardGroup.position.x = JSN_BOARD_OFFSET_X_CM;
  group.add(boardGroup);

  const board = moduleBoard(boardGroup, g, {
    headers: false,
    silk: false,
    draw: (p) => {
      p.pour(4.5, 4.0, 32.0, 21.0);
      for (const x of JSN_PIN_X_MM) p.ring(x, JSN_PAD_Y_MM, 0.8, 0.38);
      const lbls = ['5V', 'RX', 'TX', 'GND'] as const;
      lbls.forEach((lbl, i) => {
        p.silkText(lbl, JSN_PIN_X_MM[i]!, 24.4, 0.56);
      });
      p.silkText('JSN-SR04T V3.0', 22.0, 2.2, 0.85);
      p.silkText('J1', 8.0, 10.2, 0.68);
    },
  });
  const at = board.at;

  // 2-pin probe socket (NW), IF tuning can, 8 MHz crystal, 2x radial electrolytics, LM324 & STM8
  jstPhSocket(boardGroup, { at: at(8.0, 5.2), pins: 2 });
  ifTransformerCube(boardGroup, { at: at(19.0, 9.5), wMm: 10.0, hMm: 11.2 });
  hc49Crystal(boardGroup, { at: at(31.5, 7.0), rot: Math.PI / 2 });
  electrolyticCan(boardGroup, { at: at(8.2, 17.5), dMm: 5.5, hMm: 9.0, color: 0x1b2b44 });
  electrolyticCan(boardGroup, { at: at(33.2, 16.5), dMm: 6.3, hMm: 10.5, color: 0x1b2b44 });
  soic(boardGroup, { at: at(15.5, 19.2), pins: 14, marking: ['LM324', '39M'] });
  soic(boardGroup, { at: at(27.2, 19.2), pins: 16, marking: ['STM8S', '003'] });
  ledSmd(boardGroup, { at: at(12.2, 24.5), code: '0603', color: 0xff2a1a, glow: 0.14 });
  chipPassive(boardGroup, { at: at(14.6, 13.5), code: '0603', kind: 'R', marking: '103' });
  chipPassive(boardGroup, { at: at(24.0, 13.5), code: '0603', kind: 'C' });

  rightAngleHeader(boardGroup, {
    solderPoints: JSN_PIN_X_MM.map((x) => at(x, JSN_PAD_Y_MM)),
    boardBottom: board.bottom,
    tipExtendMm: 10.0,
    dir: 'S',
  });

  // Sealed Ø23 mm waterproof ultrasonic bumper probe west of the driver board
  const probeX = JSN_PROBE_OFFSET_X_CM;
  const probeY = 1.15;
  const rubber = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.72 });
  const bezel = new THREE.MeshStandardMaterial({ color: 0x262930, roughness: 0.5 });

  // Outer stepped bumper barrel aligned along Z, acoustic face pointing south (+Z)
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(11.5 * MM, 11.5 * MM, 6.0 * MM, 32), rubber);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(probeX, probeY, 0.55);
  collar.castShadow = true;
  collar.receiveShadow = true;
  group.add(collar);

  const rearBody = new THREE.Mesh(new THREE.CylinderGeometry(9.6 * MM, 9.6 * MM, 11.0 * MM, 28), bezel);
  rearBody.rotation.x = Math.PI / 2;
  rearBody.position.set(probeX, probeY, -0.25);
  rearBody.castShadow = true;
  group.add(rearBody);

  // Piezo acoustic transducer face slightly recessed in front of rubber collar
  const metalFace = new THREE.Mesh(
    new THREE.CylinderGeometry(7.8 * MM, 7.8 * MM, 1.0 * MM, 28),
    PBR.aluminiumBrushed(),
  );
  metalFace.rotation.x = Math.PI / 2;
  metalFace.position.set(probeX, probeY, 0.84);
  group.add(metalFace);

  const ringGroove = new THREE.Mesh(
    new THREE.TorusGeometry(8.5 * MM, 0.45 * MM, 10, 28),
    new THREE.MeshStandardMaterial({ color: 0x121316, roughness: 0.85 }),
  );
  ringGroove.position.set(probeX, probeY, 0.87);
  group.add(ringGroove);

  // Strain relief boot & looped coaxial cable connecting probe rear to J1 socket on board
  const boot = new THREE.Mesh(new THREE.CylinderGeometry(2.6 * MM, 3.8 * MM, 6.0 * MM, 16), rubber);
  boot.rotation.x = Math.PI / 2;
  boot.position.set(probeX, probeY, -1.05);
  group.add(boot);

  const j1Pos = at(8.0, 5.2);
  const cableCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(probeX, probeY, -1.3),
      new THREE.Vector3(probeX - 0.1, 0.45, -1.8),
      new THREE.Vector3((probeX + j1Pos.x) / 2, 0.35, -1.85),
      new THREE.Vector3(j1Pos.x + JSN_BOARD_OFFSET_X_CM, j1Pos.y + 0.55, j1Pos.z - 0.5),
      new THREE.Vector3(j1Pos.x + JSN_BOARD_OFFSET_X_CM, j1Pos.y + 0.25, j1Pos.z),
    ],
    false,
    'centripetal',
    0.35,
  );
  const coax = new THREE.Mesh(
    new THREE.TubeGeometry(cableCurve, 32, 0.11, 10, false),
    new THREE.MeshStandardMaterial({ color: 0x141518, roughness: 0.52 }),
  );
  coax.castShadow = true;
  group.add(coax);
};

export const buildTfLunaLidar: PartBuilder = ({ group }) => {
  const { bodyWMm, dMm, hMm, earPitchMm } = TFLUNA_LIDAR;
  const absMat = new THREE.MeshPhysicalMaterial({ color: 0x1d1f24, roughness: 0.48, clearcoat: 0.14 });
  const darkInner = new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.78 });
  const lensCoat = new THREE.MeshPhysicalMaterial({
    color: 0x1e1338,
    roughness: 0.08,
    metalness: 0.25,
    clearcoat: 0.9,
    clearcoatRoughness: 0.05,
  });

  // Main black ABS+PC LiDAR enclosure resting directly on bench
  const body = new THREE.Mesh(new THREE.BoxGeometry(bodyWMm * MM, hMm * MM, dMm * MM), absMat);
  body.position.set(0, (hMm / 2) * MM, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Bottom side mounting ears (R2.25 outer lugs, Ø2.2 mm holes at 30.5 mm pitch)
  for (const sx of [-1, 1]) {
    const xEar = sx * (earPitchMm / 2);
    const lug = new THREE.Mesh(new THREE.CylinderGeometry(2.25 * MM, 2.25 * MM, 2.2 * MM, 18), absMat);
    lug.position.set(xEar * MM, 1.1 * MM, 3.0 * MM);
    lug.castShadow = true;
    group.add(lug);

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(4.5 * MM, 2.2 * MM, 4.5 * MM), absMat);
    bridge.position.set((xEar - sx * 1.4) * MM, 1.1 * MM, 3.0 * MM);
    group.add(bridge);

    const bore = new THREE.Mesh(new THREE.CylinderGeometry(1.1 * MM, 1.1 * MM, 2.35 * MM, 16), darkInner);
    bore.position.set(xEar * MM, 1.1 * MM, 3.0 * MM);
    group.add(bore);
  }

  // Dual recessed Ø10.5 mm front optical barrels + coated IR lenses (10.5 mm pitch, south face)
  for (const lx of [-5.25, 5.25]) {
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(5.25 * MM, 5.25 * MM, 1.4 * MM, 28), absMat);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.set(lx * MM, (hMm / 2) * MM, (dMm / 2 + 0.5) * MM);
    bezel.castShadow = true;
    group.add(bezel);

    const cavity = new THREE.Mesh(new THREE.CylinderGeometry(4.25 * MM, 4.25 * MM, 1.5 * MM, 24), darkInner);
    cavity.rotation.x = Math.PI / 2;
    cavity.position.set(lx * MM, (hMm / 2) * MM, (dMm / 2 + 0.55) * MM);
    group.add(cavity);

    const glass = new THREE.Mesh(new THREE.CylinderGeometry(3.8 * MM, 3.8 * MM, 0.5 * MM, 24), lensCoat);
    glass.rotation.x = Math.PI / 2;
    glass.position.set(lx * MM, (hMm / 2) * MM, (dMm / 2 + 1.0) * MM);
    group.add(glass);
  }

  // Crisp matte technical top markings (no brand artwork)
  const topLabel = labelTexture(['TF-LUNA  0.2-8m  ToF'], {
    bg: '#1d1f24',
    color: '#d8dce2',
    font: 'bold 42px monospace',
    wPx: 512,
    hPx: 128,
  });
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(bodyWMm * 0.84 * MM, 5.2 * MM),
    new THREE.MeshStandardMaterial({ map: topLabel, roughness: 0.5 }),
  );
  plate.rotation.x = -Math.PI / 2;
  plate.position.set(0, hMm * MM + 0.015, -1.5 * MM);
  group.add(plate);

  // Rear 1.25 mm 6-pin white socket & fanned 6-wire pigtail exiting north (-Z)
  const jstBlock = new THREE.Mesh(
    new THREE.BoxGeometry(9.6 * MM, 3.2 * MM, 4.0 * MM),
    new THREE.MeshStandardMaterial({ color: 0xf1efe8, roughness: 0.45 }),
  );
  jstBlock.position.set(0, 3.8 * MM, (-dMm / 2 - 1.2) * MM);
  jstBlock.castShadow = true;
  group.add(jstBlock);

  const wireColors = [0xd92626, 0xe8b91e, 0xf2f2ec, 0x1a1c20, 0x1e6dd6, 0x249d46] as const;
  wirePigtailLeads(group, {
    radiusCm: 0.045,
    bareMm: 2.6,
    tipDir: [0, 0, -1],
    wires: wireColors.map((color, i) => {
      const tip = tfLunaPinTip(i);
      const startX = (i - 2.5) * 1.25 * MM;
      return {
        color,
        tip,
        pts: [
          [startX, 3.8 * MM, (-dMm / 2 - 2.8) * MM],
          [(startX + tip[0]) * 0.55, 2.2 * MM, -1.52],
        ],
      };
    }),
  });
};

export const buildAdxl345: PartBuilder = ({ group }) => {
  const g = ADXL345_GY291;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(3.2, 1.4, 9.6, 17.2);
      const pins = ['GND', 'VCC', 'CS', 'INT1', 'INT2', 'SDO', 'SDA', 'SCL'] as const;
      pins.forEach((lbl, i) => {
        p.silkText(lbl, 4.1, 1.11 + i * 2.54, 0.56);
      });
      p.silkText('GY-291', 9.8, 2.0, 0.82);
      p.silkText('ADXL345', 9.8, 18.2, 0.78);
      p.silkText('X ->', 10.2, 13.8, 0.58);
      p.silkText('Y ^', 13.2, 10.6, 0.58);
    },
  });
  const at = board.at;

  // ADXL345 LGA-14 (3.0 x 5.0 x 0.95 mm) at board center with pin-1 dot and tin castellation pads
  const chipPos = at(9.2, 9.6);
  const pkg = new THREE.Group();
  pkg.position.copy(chipPos);
  group.add(pkg);
  const lgaMat = new THREE.MeshPhysicalMaterial({ color: 0x1b1d21, roughness: 0.4, clearcoat: 0.1 });
  const lga = new THREE.Mesh(new THREE.BoxGeometry(3.0 * MM, 0.95 * MM, 5.0 * MM), lgaMat);
  lga.position.y = 0.48 * MM;
  lga.castShadow = true;
  pkg.add(lga);
  const dot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28 * MM, 0.28 * MM, 0.08 * MM, 12),
    new THREE.MeshStandardMaterial({ color: 0xd8dce0, roughness: 0.4 }),
  );
  dot.position.set(-0.9 * MM, 0.96 * MM, -1.7 * MM);
  pkg.add(dot);
  for (let i = 0; i < 5; i += 1) {
    for (const sx of [-1.42, 1.42]) {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.32 * MM, 0.22 * MM, 0.45 * MM), PBR.tin());
      pad.position.set(sx * MM, 0.11 * MM, (-1.6 + i * 0.8) * MM);
      pkg.add(pad);
    }
  }

  // 5333 SOT-23 3.3 V LDO, yellow 106A tantalum, 3x 472 pull-ups & bypass passives (no FET level shifters)
  sot23(group, { at: at(6.8, 5.0), marking: ['5333'] });
  tantalumCap(group, { at: at(6.8, 15.2), rot: Math.PI / 2, wMm: 3.2, dMm: 1.6, hMm: 1.4, marking: '106A' });
  chipPassive(group, { at: at(10.6, 5.2), code: '0603', kind: 'R', marking: '472' });
  chipPassive(group, { at: at(12.2, 5.2), code: '0603', kind: 'R', marking: '472' });
  chipPassive(group, { at: at(12.2, 7.2), code: '0603', kind: 'R', marking: '472' });
  chipPassive(group, { at: at(12.2, 13.8), code: '0603', kind: 'C' });
};

export const buildSw420Vibration: PartBuilder = ({ group }) => {
  const g = SW420_VIBRATION;
  const board = moduleBoard(group, g, {
    headers: false,
    silk: false,
    draw: (p) => {
      p.pour(6.2, 1.4, 21.8, 11.2);
      for (const y of SW420_PAD_Y_MM) p.ring(SW420_PAD_X_MM, y, 0.78, 0.36);
      for (const y of [1.7, 12.3]) p.ring(2.6, y, 0.72, 0.34);
      const lbls = ['DO', 'GND', 'VCC'] as const;
      lbls.forEach((lbl, i) => {
        p.silkText(lbl, 27.6, SW420_PAD_Y_MM[i]!, 0.56);
      });
      p.silkText('SW-420', 11.5, 2.0, 0.78);
      p.silkText('FC-01', 21.2, 2.0, 0.72);
    },
  });
  const at = board.at;

  // Blue SW-420 spring vibration cylinder transversely mounted on the west end
  sw420Switch(group, { at: at(2.6, 7.0), leadSpanMm: 10.6 });

  // 3x passives, LM393 SOIC-8 comparator, blue 3362 trimpot, PWR + DO LEDs
  chipPassive(group, { at: at(6.4, 4.2), code: '0603', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(6.4, 7.0), code: '0603', kind: 'R', marking: '102' });
  chipPassive(group, { at: at(6.4, 9.8), code: '0603', kind: 'C' });
  soic(group, { at: at(11.4, 7.0), pins: 8, marking: ['LM393', '35B'] });
  trimpot3362(group, { at: at(17.6, 7.0) });
  ledSmd(group, { at: at(26.4, 3.0), code: '0603', color: 0x24d148, glow: 0.14 });
  ledSmd(group, { at: at(26.4, 11.0), code: '0603', color: 0xff2a1a, glow: 0.12 });

  rightAngleHeader(group, {
    solderPoints: SW420_PAD_Y_MM.map((y) => at(SW420_PAD_X_MM, y)),
    boardBottom: board.bottom,
    tipExtendMm: 10.0,
    dir: 'E',
  });
};
