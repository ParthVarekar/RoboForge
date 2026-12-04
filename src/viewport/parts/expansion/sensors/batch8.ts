import * as THREE from 'three';
import {
  BATTERY_3S_LIPO,
  BMS_3S_25A,
  BMS_PAD_POS_MM,
  CCS811_CJMCU,
  FSR402_FILM,
  INMP441_MIC,
} from '../../../../catalog/expansion/sensorsGeometry';
import { labelTexture } from '../../../kit/boardArt';
import { PBR, plastic } from '../../../kit/pbr';
import { MM } from '../../../kit/pcb';
import {
  chipPassive,
  decal,
  mesh,
  rbox,
  sot23,
} from '../../../kit/packages';
import {
  dpakMosfet,
  xt60Connector,
} from '../../../kit/expansion/sensors';
import { moduleBoard } from '../../moduleKit';
import type { PartBuilder } from '../../types';

/** Batch 8 3D builders (`ccs811_voc`, `fsr402`, `inmp441_mic`, `battery_3s_lipo`, `bms_2s_3s`). */

export const buildCcs811Voc: PartBuilder = ({ group }) => {
  const g = CCS811_CJMCU;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(3.2, 1.4, 8.6, 18.2);
      const pins = ['VCC', 'GND', 'SCL', 'SDA', 'WAK', 'INT', 'RST', 'ADD'] as const;
      pins.forEach((lbl, i) => {
        p.silkText(lbl, 4.1, 1.61 + i * 2.54, 0.54);
      });
      p.silkText('CJMCU-811', 9.0, 2.2, 0.68);
      p.silkText('3.3V', 9.4, 19.0, 0.72);
    },
  });
  const at = board.at;

  // CCS811 10-LGA (2.7 x 4.0 x 1.1 mm) with metallic slate lid and dual gas diffusion ports
  const icPos = at(8.6, 10.6);
  const pkg = new THREE.Group();
  pkg.position.copy(icPos);
  group.add(pkg);
  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(2.7 * MM, 1.1 * MM, 4.0 * MM),
    new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.42, metalness: 0.45 }),
  );
  lid.position.y = 0.55 * MM;
  lid.castShadow = true;
  pkg.add(lid);
  for (const sz of [-0.9, 0.9]) {
    const vent = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32 * MM, 0.32 * MM, 0.1 * MM, 12),
      new THREE.MeshStandardMaterial({ color: 0x0e1014, roughness: 0.85 }),
    );
    vent.position.set(0.55 * MM, 1.12 * MM, sz * MM);
    pkg.add(vent);
  }
  for (let i = 0; i < 5; i += 1) {
    for (const sx of [-1.32, 1.32]) {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.28 * MM, 0.22 * MM, 0.35 * MM), PBR.tin());
      pad.position.set(sx * MM, 0.11 * MM, (-1.4 + i * 0.7) * MM);
      pkg.add(pad);
    }
  }

  // 4-resistor 4701 array, 0603 pull-ups and decoupling MLCC (strictly no LDO)
  const arr = new THREE.Mesh(
    new THREE.BoxGeometry(3.2 * MM, 0.65 * MM, 1.6 * MM),
    new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.55 }),
  );
  arr.position.set(at(8.8, 5.6).x, board.top + 0.33 * MM, at(8.8, 5.6).z);
  group.add(arr);
  chipPassive(group, { at: at(7.6, 15.2), code: '0603', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(10.0, 15.2), code: '0603', kind: 'R', marking: '103' });
  chipPassive(group, { at: at(11.6, 10.6), rot: Math.PI / 2, code: '0603', kind: 'C' });
};

export const buildFsr402: PartBuilder = ({ group }) => {
  const { headDMm, activeDMm, tailWMm, thickMm } = FSR402_FILM;
  const h = thickMm * MM;
  const headZ = -18.8 * MM;

  // Matte charcoal outer polymer ring & circular active interdigitated silver-trace face
  const blackFilm = new THREE.MeshStandardMaterial({ color: 0x1b1d20, roughness: 0.52 });
  const head = new THREE.Mesh(new THREE.CylinderGeometry((headDMm / 2) * MM, (headDMm / 2) * MM, h, 36), blackFilm);
  head.position.set(0, h / 2, headZ);
  head.castShadow = true;
  head.receiveShadow = true;
  group.add(head);

  // CanvasTexture for the Ø12.7 mm interdigitated silver finger grid inside active area
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#24272c';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#d4d8dd';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 4;
    for (let i = -9; i <= 9; i += 1) {
      const y = 128 + i * 11;
      const half = Math.sqrt(Math.max(0, 112 * 112 - (y - 128) * (y - 128)));
      const gap = i % 2 === 0 ? 12 : -12;
      ctx.beginPath();
      ctx.moveTo(128 - half + (gap > 0 ? 0 : 14), y);
      ctx.lineTo(128 + half - (gap > 0 ? 14 : 0), y);
      ctx.stroke();
    }
  }
  const activeTex = new THREE.CanvasTexture(c);
  activeTex.colorSpace = THREE.SRGBColorSpace;
  const activeDisc = new THREE.Mesh(
    new THREE.CylinderGeometry((activeDMm / 2) * MM, (activeDMm / 2) * MM, 0.08 * MM, 32),
    new THREE.MeshStandardMaterial({ map: activeTex, roughness: 0.35, metalness: 0.3 }),
  );
  activeDisc.position.set(0, h + 0.04 * MM, headZ);
  group.add(activeDisc);

  // Translucent teal polymer ribbon tail (7.62 mm wide) running south from head to crimp collar
  const tailLen = 35.6;
  const tailMat = new THREE.MeshPhysicalMaterial({
    color: 0x168872,
    roughness: 0.34,
    transmission: 0.28,
    clearcoat: 0.35,
  });
  const tail = new THREE.Mesh(new THREE.BoxGeometry(tailWMm * MM, h, tailLen * MM), tailMat);
  tail.position.set(0, h / 2, 7.2 * MM);
  tail.castShadow = true;
  tail.receiveShadow = true;
  group.add(tail);

  // Two parallel silver conductive ink tracks along the translucent tail
  const silverInk = new THREE.MeshStandardMaterial({ color: 0xd8dce0, roughness: 0.28, metalness: 0.65 });
  for (const sx of [-1.27, 1.27]) {
    const track = new THREE.Mesh(new THREE.BoxGeometry(1.15 * MM, 0.08 * MM, 34.0 * MM), silverInk);
    track.position.set(sx * MM, h + 0.04 * MM, 6.8 * MM);
    group.add(track);

    // Crimped metal solder tab + south flat prong at z = 25..28.2 mm (`fsr402PinTip`)
    const crimp = new THREE.Mesh(new THREE.BoxGeometry(1.65 * MM, 0.8 * MM, 3.2 * MM), PBR.tin());
    crimp.position.set(sx * MM, 0.45 * MM, 23.6 * MM);
    group.add(crimp);

    const prong = new THREE.Mesh(new THREE.BoxGeometry(0.65 * MM, 0.38 * MM, 3.4 * MM), PBR.tin());
    prong.position.set(sx * MM, 0.4 * MM, 26.6 * MM);
    prong.castShadow = true;
    group.add(prong);
  }
};

export const buildInmp441Mic: PartBuilder = ({ group }) => {
  const g = INMP441_MIC;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      // Gold conductive perimeter trace ring around the Ø14 mm circular black PCB
      p.ring(7.0, 7.0, 6.7, 6.0);
      p.silkText('INMP441', 7.0, 2.0, 0.56);
      p.silkText('SCK', 4.3, 4.46, 0.44);
      p.silkText('WS', 4.3, 7.0, 0.44);
      p.silkText('SD', 4.3, 9.54, 0.44);
      p.silkText('VDD', 9.7, 4.46, 0.44);
      p.silkText('GND', 9.7, 7.0, 0.44);
      p.silkText('L/R', 9.7, 9.54, 0.44);
    },
  });
  const at = board.at;

  // Brushed metallic INMP441 LGA MEMS package (3.76 x 4.72 x 1.0 mm) centered on round PCB
  const micPos = at(7.0, 7.0);
  const can = new THREE.Mesh(
    new THREE.BoxGeometry(3.76 * MM, 1.0 * MM, 4.72 * MM),
    PBR.nickel(),
  );
  can.position.set(micPos.x, micPos.y + 0.5 * MM, micPos.z);
  can.castShadow = true;
  group.add(can);

  const port = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45 * MM, 0.45 * MM, 0.08 * MM, 14),
    new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.85 }),
  );
  port.position.set(micPos.x, micPos.y + 1.02 * MM, micPos.z - 1.1 * MM);
  group.add(port);

  chipPassive(group, { at: at(6.2, 11.4), code: '0402', kind: 'R', marking: '104' });
  chipPassive(group, { at: at(7.8, 11.4), code: '0402', kind: 'C' });
};

export const buildBattery3sLipo: PartBuilder = ({ group }) => {
  const { wMm, dMm, hMm } = BATTERY_3S_LIPO;
  // Soft-case 3S LiPo pouch lying flat along X: rounded cells under glossy shrink wrap, the wrap folded over both
  // ends, a light rating label (owner review 2026-12-05: was a sharp box with a dark-on-dark label)
  group.add(mesh(rbox(wMm, hMm, dMm, 3.2, 4), plastic(0x1d2d57, 0.3, 0.55), 0, (hMm / 2) * MM, 0));
  for (const sx of [-1, 1]) {
    group.add(mesh(rbox(1.6, hMm - 3.0, dMm - 3.0, 0.7), plastic(0x15203f, 0.5, 0.3), sx * (wMm / 2 + 0.3) * MM, (hMm / 2) * MM, 0));
  }

  // the rating label on top (plain text, no brand artwork) with a red "3S" badge, and the print on the south side
  const top = hMm * MM + 0.012;
  const label = decal(labelTexture(['3S LiPo  11.1 V', '2200 mAh  25C  24.4 Wh'], { bg: '#e8ebef', color: '#1b1e24', weight: 800, wPx: 1024, hPx: 288, sizes: [96, 64] }), 78, 22, top);
  label.position.x = -6.0 * MM;
  group.add(label);
  const badge = decal(labelTexture(['3S'], { bg: '#d6332a', color: '#ffffff', weight: 900, wPx: 256, hPx: 288, sizes: [150] }), 14, 22, top);
  badge.position.x = 41.0 * MM;
  group.add(badge);
  const side = new THREE.Mesh(
    new THREE.PlaneGeometry(64.0 * MM, 7.0 * MM),
    new THREE.MeshStandardMaterial({ map: labelTexture(['11.1 V  2200 mAh  3S1P  LIPO'], { color: 'rgba(232,236,240,0.92)', weight: 700, wPx: 1024, hPx: 112 }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
  );
  side.position.set(0, (hMm / 2) * MM, (dMm / 2) * MM + 0.004);
  group.add(side);

  // Yellow XT60 connector south-east of pouch (open face pointing +X, matching bat3sLipoPinTip)
  xt60Connector(group, { at: new THREE.Vector3(1.48, 0.035, 2.63), rot: 0 });

  // Thick 12 AWG red (+) and black (-) silicone leads routing from west pouch exit into XT60 rear
  const leadDefs: ReadonlyArray<{ color: number; zEnd: number; zMid: number }> = [
    { color: 0xd92626, zEnd: 2.28, zMid: 2.38 },
    { color: 0x16181c, zEnd: 2.98, zMid: 3.12 },
  ];
  for (const ld of leadDefs) {
    const curve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-4.5, 0.9, 1.55),
        new THREE.Vector3(-4.6, 0.65, ld.zMid),
        new THREE.Vector3(-1.4, 0.46, ld.zMid),
        new THREE.Vector3(0.75, 0.44, ld.zEnd),
      ],
      false,
      'centripetal',
      0.3,
    );
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 28, 0.16, 12, false),
      new THREE.MeshStandardMaterial({ color: ld.color, roughness: 0.44 }),
    );
    tube.castShadow = true;
    group.add(tube);
  }

  // Decorative 4-pin white JST-XH balance plug tucked south-west on short 4-wire ribbon
  const balPlug = new THREE.Mesh(
    new THREE.BoxGeometry(12.2 * MM, 5.6 * MM, 7.2 * MM),
    new THREE.MeshStandardMaterial({ color: 0xf0eee8, roughness: 0.46 }),
  );
  balPlug.position.set(-2.9, 0.28, 3.65);
  balPlug.castShadow = true;
  group.add(balPlug);

  const balColors = [0x1a1c20, 0x1e6dd6, 0xe8b91e, 0xd92626] as const;
  balColors.forEach((col, i) => {
    const cBal = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.95, 0.72, 1.48),
      new THREE.Vector3(-4.95, 0.42, 3.35 + i * 0.1),
      new THREE.Vector3(-3.45, 0.28, 3.45 + i * 0.13),
    ]);
    const w = new THREE.Mesh(
      new THREE.TubeGeometry(cBal, 16, 0.045, 8, false),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 }),
    );
    group.add(w);
  });
};

export const buildBms3s25a: PartBuilder = ({ group }) => {
  const g = BMS_3S_25A;
  const board = moduleBoard(group, g, {
    headers: false,
    silk: false,
    draw: (p) => {
      p.pour(8.5, 2.0, 36.0, 41.0);
      p.silkText('HX-3S-FL25A-A', 22.0, 3.6, 0.92);
      p.silkText('3S 25A BMS', 22.0, 6.2, 0.78);
      p.silkText('B2', 4.0, 11.2, 0.95);
      p.silkText('B-', 4.0, 33.8, 0.95);
      p.silkText('B+', 51.8, 11.2, 0.95);
      p.silkText('P+', 44.5, 16.5, 0.95);
      p.silkText('P-', 44.5, 28.5, 0.95);
      p.silkText('B1', 51.8, 33.8, 0.95);
    },
  });
  const at = board.at;

  // Heavy rectangular corner solder pads (B2, B-, B+, B1) and round power output pads (P+, P-)
  for (const id of ['B2', 'B_MINUS', 'B_PLUS', 'B1'] as const) {
    const [px, py] = BMS_PAD_POS_MM[id];
    const pad = new THREE.Mesh(new THREE.BoxGeometry(6.4 * MM, 0.35 * MM, 6.8 * MM), PBR.tin());
    pad.position.set(at(px, py).x, board.top + 0.17 * MM, at(px, py).z);
    group.add(pad);
  }
  for (const id of ['P_PLUS', 'P_MINUS'] as const) {
    const [px, py] = BMS_PAD_POS_MM[id];
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(3.8 * MM, 3.8 * MM, 0.35 * MM, 24), PBR.tin());
    disc.position.set(at(px, py).x, board.top + 0.17 * MM, at(px, py).z);
    group.add(disc);
    const hole = new THREE.Mesh(
      new THREE.CylinderGeometry(1.3 * MM, 1.3 * MM, 0.38 * MM, 16),
      new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.8 }),
    );
    hole.position.set(at(px, py).x, board.top + 0.18 * MM, at(px, py).z);
    group.add(hole);
  }

  // Two rows of 4 DPAK power MOSFETs (8 total) matching HX-3S-FL25A-A layout
  for (let i = 0; i < 4; i += 1) {
    dpakMosfet(group, { at: at(17.5 + i * 7.8, 22.0), rot: 0, marking: ['HY1906'] });
    dpakMosfet(group, { at: at(17.5 + i * 7.8, 33.0), rot: 0, marking: ['HY1906'] });
  }

  // Dual R005 2512 current-sense shunts near B-
  for (const sy of [36.2, 40.4]) {
    chipPassive(group, { at: at(12.2, sy), code: '1206', kind: 'R', marking: 'R005' });
  }

  // Cell-balancing 101 resistors near B+ and 3x SOT-23 protection ICs along north-west control strip
  for (let i = 0; i < 3; i += 1) {
    chipPassive(group, { at: at(41.5, 4.4 + i * 2.8), code: '1206', kind: 'R', marking: '101' });
    sot23(group, { at: at(14.0 + i * 6.8, 12.2), marking: ['S825'] });
    chipPassive(group, { at: at(14.0 + i * 6.8, 15.2), code: '0603', kind: 'R', marking: '102' });
  }
};
