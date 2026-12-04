import * as THREE from 'three';
import {
  BATTERY_9V_SNAP,
  bat9vPinTip,
  DC_BARREL_JACK,
  LM7805_FEET,
  MP1584_BUCK,
  RCWL0516_RADAR,
} from '../../../../catalog/expansion/sensorsGeometry';
import { labelTexture } from '../../../kit/boardArt';
import { leadTube, v3 } from '../../../kit/leads';
import { PBR, plastic } from '../../../kit/pbr';
import { MM } from '../../../kit/pcb';
import {
  chipPassive,
  decal,
  diodeSma,
  inductorShielded,
  mesh,
  rbox,
  soic,
  sot23,
} from '../../../kit/packages';
import { screwTerminal, to220 } from '../../../kit/thruhole';
import { miniRotaryTrimmer, wirePigtailLeads } from '../../../kit/expansion/sensors';
import { moduleBoard, tinnedPads } from '../../moduleKit';
import type { PartBuilder } from '../../types';

/** Batch 5 3D builders (`battery_9v_snap`, `lm7805`, `mp1584_buck`, `dc_barrel_jack`, `rcwl0516_radar`). */

export const buildBattery9vSnap: PartBuilder = ({ group }) => {
  const { wMm, hMm } = BATTERY_9V_SNAP;
  const midY = (hMm / 2) * MM;
  // PP3 cell lying flat along Z (north = base, south = terminal end): rounded can in an unbranded two-tone wrap
  // (owner review 2026-12-05: was two sharp boxes and a flat clip)
  const can = 44.5;
  const canZ0 = -24.25;
  group.add(mesh(rbox(wMm, hMm, can, 2.4, 3), plastic(0x1f2126, 0.4, 0.35), 0, midY, (canZ0 + can / 2) * MM));
  group.add(mesh(rbox(wMm + 0.25, hMm + 0.25, 13.0, 2.5, 3), plastic(0xb8862e, 0.3, 0.45), 0, midY, (canZ0 + can - 6.5 - 1.2) * MM));
  // the steel base plate and the crimped steel top around the terminals
  group.add(mesh(rbox(wMm - 2.0, hMm - 2.0, 0.6, 1.2), PBR.steel(), 0, midY, (canZ0 - 0.2) * MM));
  group.add(mesh(rbox(wMm - 0.6, hMm - 0.6, 1.4, 2.0), PBR.steel(), 0, midY, (canZ0 + can + 0.5) * MM));
  // the print on the wrap: the voltage on the dark part, the cell type on the band (plain text, no brand)
  const print = decal(labelTexture(['9V', 'PP3 · 6LR61'], { wPx: 512, hPx: 320, color: '#e7c46a', weight: 800, sizes: [150, 46] }), 20, 18, hMm * MM + 0.004);
  print.position.z = -12.0 * MM;
  print.rotation.z = Math.PI / 2;
  group.add(print);
  const band = decal(labelTexture(['ALKALINE'], { wPx: 512, hPx: 96, color: 'rgba(32,24,10,0.85)', weight: 800 }), 20, 4, (hMm + 0.125) * MM + 0.004);
  band.position.z = 9.3 * MM;
  group.add(band);
  // the moulded snap clip over the terminals, with the strain-relief boot the leads leave from
  const clip = plastic(0x141416, 0.72);
  group.add(mesh(rbox(24.6, 15.2, 7.0, 3.0, 3), clip, 0, midY, (canZ0 + can + 1.2 + 3.5) * MM));
  const boot = new THREE.Mesh(new THREE.CylinderGeometry(2.4 * MM, 3.0 * MM, 3.2 * MM, 20), clip);
  boot.rotation.x = Math.PI / 2;
  boot.position.set(0, midY, (canZ0 + can + 1.2 + 7.0 + 1.5) * MM);
  boot.castShadow = true;
  group.add(boot);

  wirePigtailLeads(group, {
    radiusCm: 0.06,
    bareMm: 3.5,
    tipDir: [0, 0, 1],
    wires: [
      { pts: [[-0.07, midY, 3.0], [-0.1, midY - 0.05, 3.3], [-0.16, 0.55, 3.62]], tip: bat9vPinTip(true), color: 0xd82828 },
      { pts: [[0.07, midY, 3.0], [0.1, midY - 0.05, 3.3], [0.16, 0.55, 3.62]], tip: bat9vPinTip(false), color: 0x1a1b1f },
    ],
  });
};

export const buildLm7805: PartBuilder = ({ group }) => {
  to220(group, {
    at: new THREE.Vector3(0, 0.5 * MM, 0),
    rot: Math.PI,
    legMm: 3.0,
    marking: ['L7805CV', '5.0 V'],
  });
  for (const [, x] of LM7805_FEET) {
    group.add(
      leadTube(
        [v3(x, 1.6 * MM, 0), v3(x, 0.3 * MM, 0), v3(x, 0.3 * MM, 5.5 * MM)],
        0.3 * MM,
        PBR.tin(),
        0.7 * MM,
        6,
      ),
    );
  }
};

export const buildMp1584Buck: PartBuilder = ({ group }) => {
  const g = MP1584_BUCK;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(3.6, 1.2, 15.3, 14.8);
      for (const y of [5.4, 11.8]) {
        p.ring(2.0, y, 0.85, 0.42);
        p.ring(20.5, y, 0.85, 0.42);
      }
      p.silkText('OUT-', 5.0, 2.8, 0.65);
      p.silkText('OUT+', 5.0, 14.4, 0.65);
      p.silkText('IN-', 17.5, 2.8, 0.65);
      p.silkText('IN+', 17.5, 14.4, 0.65);
      p.silkText('5V SET', 11.2, 15.2, 0.72);
    },
  });
  tinnedPads(group, g, board);
  const at = board.at;

  soic(group, { at: at(9.2, 9.6), pins: 8, marking: ['MP1584'] });
  inductorShielded(group, { at: at(14.5, 6.4), size: 6.4, h: 3.0, marking: '4R7' });
  diodeSma(group, { at: at(7.6, 4.4), marking: 'SS34' });
  miniRotaryTrimmer(group, { at: at(15.2, 12.6) });
  chipPassive(group, { at: at(4.4, 9.2), rot: Math.PI / 2, code: '1206', kind: 'C' });
  chipPassive(group, { at: at(18.6, 8.6), rot: Math.PI / 2, code: '1206', kind: 'C' });
  chipPassive(group, { at: at(9.2, 13.6), code: '0603', kind: 'R', marking: '104' });
  chipPassive(group, { at: at(12.2, 13.6), code: '0603', kind: 'R', marking: '102' });
};

export const buildDcBarrelJack: PartBuilder = ({ group }) => {
  const { wMm, hMm } = DC_BARREL_JACK;
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x1a1b1f, roughness: 0.64 });
  const recessMat = new THREE.MeshStandardMaterial({ color: 0x090a0c, roughness: 0.78 });

  // Coaxial 5.5 x 2.1 mm metal barrel protruding west (-X)
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(3.6 * MM, 3.6 * MM, 11.0 * MM, 28), PBR.nickel());
  sleeve.rotation.z = Math.PI / 2;
  sleeve.position.set(-14.5 * MM, 6.2 * MM, 0);
  sleeve.castShadow = true;
  group.add(sleeve);

  const bore = new THREE.Mesh(new THREE.CylinderGeometry(2.75 * MM, 2.75 * MM, 11.2 * MM, 24), recessMat);
  bore.rotation.z = Math.PI / 2;
  bore.position.set(-14.6 * MM, 6.2 * MM, 0);
  group.add(bore);

  const centerPin = new THREE.Mesh(new THREE.CylinderGeometry(1.05 * MM, 1.05 * MM, 10.0 * MM, 16), PBR.nickel());
  centerPin.rotation.z = Math.PI / 2;
  centerPin.position.set(-13.8 * MM, 6.2 * MM, 0);
  group.add(centerPin);

  // Ribbed black PVC grip collar (middle) + rectangular molded shoulder with + / - embossing
  const barrelShroud = new THREE.Mesh(new THREE.CylinderGeometry(5.8 * MM, 5.8 * MM, 10.5 * MM, 28), gripMat);
  barrelShroud.rotation.z = Math.PI / 2;
  barrelShroud.position.set(-8.0 * MM, 6.2 * MM, 0);
  barrelShroud.castShadow = true;
  group.add(barrelShroud);

  for (const xRib of [-4.0, -2.0, 0.0]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(1.1 * MM, (hMm - 0.8) * MM, (wMm - 0.6) * MM), gripMat);
    rib.position.set(xRib * MM, (hMm / 2) * MM, 0);
    rib.castShadow = true;
    group.add(rib);
  }

  const block = new THREE.Mesh(new THREE.BoxGeometry(11.0 * MM, hMm * MM, wMm * MM), gripMat);
  block.position.set(6.5 * MM, (hMm / 2) * MM, 0);
  block.castShadow = true;
  group.add(block);

  // Green 2-way 5.0 mm screw terminal on east end (+X, wire openings facing +X via rot: -PI/2)
  screwTerminal(group, {
    at: new THREE.Vector3(14.5 * MM, 0.08, 0),
    rot: -Math.PI / 2,
    ways: 2,
    color: 0x299649,
  });
};

export const buildRcwl0516Radar: PartBuilder = ({ group }) => {
  const g = RCWL0516_RADAR;
  const board = moduleBoard(group, g, {
    silk: false,
    draw: (p) => {
      p.pour(4.4, 1.4, 16.5, 14.5);
      const pins = ['3V3', 'GND', 'OUT', 'VIN', 'CDS'] as const;
      pins.forEach((lbl, i) => {
        const py = 3.57 + i * 2.54;
        p.trace([[1.6, py], [4.6, py]], 0.24, 0.14);
        p.silkText(lbl, 3.5, py, 0.56);
      });
      // East planar microwave meander trace antenna artwork (distinctive curved microstrip loop)
      p.trace(
        [
          [23.2, 5.2],
          [32.2, 5.2],
          [32.2, 8.65],
          [24.5, 8.65],
          [24.5, 12.1],
          [32.2, 12.1],
          [32.2, 14.4],
        ],
        1.1,
        0.1,
      );
      p.silkText('RCWL-0516', 14.2, 1.8, 0.85);
      // Perimeter shielding via stitching along N/S ground edge
      for (let x = 6.0; x <= 33.5; x += 2.2) {
        p.via(x, 1.1);
        p.via(x, 16.2);
      }
    },
  });
  const at = board.at;

  soic(group, { at: at(12.2, 8.65), rot: Math.PI / 2, pins: 16, marking: ['RCWL', '9196'] });
  sot23(group, { at: at(25.2, 8.65), leads: 3, marking: ['32W'] });
  for (const [rx, ry, lbl] of [
    [9.4, 4.0, '105'],
    [12.2, 4.0, '563'],
    [15.0, 4.0, '153'],
    [12.2, 13.2, '103'],
    [22.4, 13.8, '102'],
  ] as const) {
    chipPassive(group, { at: at(rx, ry), code: '0603', kind: 'R', marking: lbl });
  }
  for (const [cx, cy] of [[17.6, 4.0], [17.6, 13.2], [28.0, 14.2]] as const) {
    chipPassive(group, { at: at(cx, cy), code: '0603', kind: 'C' });
  }
};
