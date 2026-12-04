import * as THREE from 'three';
import {
  DIP_SWITCH_4,
  LED_BARGRAPH_10,
  REED_SWITCH,
  TOGGLE_MTS102,
  TOUCH_MPR121,
} from '../../../../catalog/expansion/inputsGeometry';
import { dipSwitch4Texture } from '../../../kit/expansion/inputs';
import { leadTube, v3 } from '../../../kit/leads';
import { chipPassive, decal, ledSmd, mesh, qfn, rbox, soic, sot23 } from '../../../kit/packages';
import { PBR, plastic } from '../../../kit/pbr';
import { MM } from '../../../kit/pcb';
import { trimpot3362 } from '../../../kit/thruhole';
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

export const INPUT_BUILDERS_BATCH6_7 = {
  toggle_switch_spdt: buildToggleSwitchSpdt,
  dip_switch_4: buildDipSwitch4,
  reed_switch: buildReedSwitch,
  touch_mpr121: buildTouchMpr121,
  led_bargraph_10: buildLedBargraph10,
} satisfies Record<string, PartBuilder>;
