import * as THREE from 'three';
import { OLED_SH1106_13 } from '../../../catalog/expansion/outputsGeometry';
import { moduleHeaderPins, moduleTip } from '../../../catalog/moduleGeometry';
import type { OutputKind } from '../../../schema/kinds/outputs';
import { boardTopMaterial, createBoardArt, type BoardPainter } from '../../kit/boardArt';
import { addHeaderPins } from '../../kit/headers';
import { chipPassive, mesh, rbox, sot23 } from '../../kit/packages';
import { buildPcb, MM, type PcbResult } from '../../kit/pcb';
import { PBR, plastic } from '../../kit/pbr';
import type { PartBuilder } from '../types';

/**
 * Lane B of the parts expansion (outputs, motion and simulation); see docs/PARTS_BUILD_PLAN.md. Only lane B edits this file.
 * One builder per kind in `OUTPUT_KINDS`. Build on `moduleBoard` (`../moduleKit`) and the kit packages; put packages this
 * lane adds in `viewport/kit/expansion/outputs.ts`. If this file grows past about 1500 lines, split it into files under
 * `viewport/parts/expansion/outputs/` and spread them in here.
 */

function drawOledBack(p: BoardPainter): void {
  const g = OLED_SH1106_13;
  p.pour(4, 4, g.wMm - 8, g.dMm - 9);
  p.silkText('1.30"IIC', 4.6, 6.5, 1.25);
  for (const h of g.holes) p.ring(h.x, h.y, 3.8, h.d, { finish: 'tin' });
  for (const [i, pin] of moduleHeaderPins(g).entries()) {
    const x = g.wMm - pin.x;
    const y = 12.6 + i * 0.95;
    p.ring(x, pin.y, 1.75, 1.02, { finish: 'tin', square: i === 0 });
    p.trace([[x, pin.y], [x, y - 1.7], [x - 1.7, y], [x - 3.2, y]], 0.24, 0.2);
    p.via(x - 3.2, y, 0.52);
  }
  for (const [i, [name, x, y]] of g.rearPassives.entries()) {
    p.silkRect(x - 0.95, y - 1.45, 1.9, 2.9, 0.13);
    p.silkText(name, x, y + 2.05, 0.66);
    p.pad(x, y - 0.77, 1.11, 0.83, { finish: 'tin' });
    p.pad(x, y + 0.77, 1.11, 0.83, { finish: 'tin' });
    if (i < 11) p.trace([[x, y + 0.77], [x, 21], [7.5 + i * 1.8, g.flex.bondY]], 0.21, 0.19);
  }
  const { x, y } = g.rearDiode;
  p.silkText('D1', x + 2.2, y + 1.5, 0.7);
  p.pad(x - 0.95, y + 1.05, 0.65, 0.8, { finish: 'tin' });
  p.pad(x + 0.95, y + 1.05, 0.65, 0.8, { finish: 'tin' });
  p.pad(x, y - 1.05, 0.65, 0.8, { finish: 'tin' });
  const { bondWidth, bondY, bondDepth } = g.flex;
  for (let i = 0; i < 30; i++) {
    const pitch = bondWidth / 30;
    p.pad((g.wMm - bondWidth) / 2 + (i + 0.5) * pitch, bondY, pitch * 0.62, bondDepth, { finish: 'tin' });
  }
}

/** Polyimide strip across the glass edge, folding back to the underside pads through the PCB notch. */
function addOledFlex(group: THREE.Group, board: PcbResult): void {
  const g = OLED_SH1106_13;
  const { panel, flex } = g;
  const ledge = board.top / MM + panel.tape + panel.substrate;
  const rear = board.bottom / MM - flex.ribbonThickness;
  const z = (y: number) => (g.dMm / 2 - y) * MM;
  const glassEnd = panel.north + panel.depth;
  const hinge = glassEnd + flex.bendDepth;
  const contour = new THREE.Shape();
  contour.moveTo(z(panel.north + panel.coverDepth), (ledge + flex.ribbonThickness) * MM);
  contour.lineTo(z(glassEnd), (ledge + flex.ribbonThickness) * MM);
  contour.quadraticCurveTo(z(hinge), (ledge + flex.ribbonThickness) * MM, z(hinge), (ledge + rear) * MM / 2);
  contour.quadraticCurveTo(z(hinge), rear * MM, z(glassEnd), rear * MM);
  contour.lineTo(z(flex.bondY), rear * MM);
  contour.lineTo(z(flex.bondY), (rear + flex.ribbonThickness) * MM);
  contour.lineTo(z(glassEnd), (rear + flex.ribbonThickness) * MM);
  contour.quadraticCurveTo(z(hinge - flex.ribbonThickness), (rear + flex.ribbonThickness) * MM, z(hinge - flex.ribbonThickness), (ledge + rear) * MM / 2);
  contour.quadraticCurveTo(z(hinge - flex.ribbonThickness), ledge * MM, z(glassEnd), ledge * MM);
  contour.lineTo(z(panel.north + panel.coverDepth), ledge * MM);
  contour.closePath();
  const strip = new THREE.ExtrudeGeometry(contour, { depth: flex.width * MM, bevelEnabled: false, curveSegments: 12 });
  strip.translate(0, 0, -flex.width * MM / 2);
  strip.rotateY(Math.PI / 2);
  group.add(mesh(strip, PBR.kapton()));
  const exposedDepth = panel.depth - panel.coverDepth;
  const cover = board.at(g.wMm / 2, glassEnd - exposedDepth / 2);
  group.add(mesh(rbox(flex.coverWidth, flex.coverThickness, exposedDepth, flex.coverThickness / 2),
    plastic(0x19181c, 0.7), cover.x, (ledge + flex.ribbonThickness + flex.coverThickness / 2) * MM, cover.z));
}

const buildOledSh1106: PartBuilder = ({ group }) => {
  const g = OLED_SH1106_13;
  const pins = moduleHeaderPins(g);
  const board = buildPcb({ ...g, yBottom: g.boardBottomMm * MM, clearcoat: 0.25, draw: (p) => {
    for (const h of g.holes) p.ring(h.x, h.y, 3.8, h.d, { finish: 'tin' });
    for (const [i, pin] of pins.entries()) {
      p.ring(pin.x, pin.y, 1.75, 1.02, { finish: 'tin', square: i === 0 });
      p.trace([[pin.x, pin.y + 0.65], [pin.x, pin.y + 2.8], [pin.x + 2.8, 6.3 + i]], 0.23);
    }
    for (const pin of pins) p.silkText(pin.silk, pin.x, pin.y + 1.92, 0.76);
    const first = pins[0]!;
    const last = pins[pins.length - 1]!;
    p.silkText('1', first.x - 2.4, first.y + 0.1, 0.92);
    p.silkText('4', last.x + 2.4, last.y + 0.1, 0.92);
  } });
  group.add(board.mesh);
  addHeaderPins(group, { tips: pins.map((pin) => moduleTip(g, pin.id)), boardTop: board.top, boardBottom: board.bottom });

  const back = createBoardArt(`${g.key}-back`, g.wMm, g.dMm, { mask: g.mask }, drawOledBack);
  for (const texture of [back.map, back.orm, back.bump]) {
    texture.repeat.x = -1;
    texture.offset.x = 1;
  }
  if (Array.isArray(board.mesh.material)) board.mesh.material[2] = boardTopMaterial(back, 0.4, g.mask);
  const rear = new THREE.Group();
  rear.rotation.z = Math.PI;
  rear.position.y = board.bottom;
  group.add(rear);
  const rearAt = (x: number, y: number) => new THREE.Vector3((x - g.wMm / 2) * MM, 0, (y - g.dMm / 2) * MM);
  for (const [name, x, y] of g.rearPassives) {
    chipPassive(rear, { at: rearAt(x, y), code: '0603', kind: name.startsWith('R') ? 'R' : 'C', rot: Math.PI / 2 });
  }
  sot23(rear, { at: rearAt(g.rearDiode.x, g.rearDiode.y), marking: ['D1'] });

  const p = g.panel;
  const centre = board.at(g.wMm / 2, p.north + p.depth / 2);
  const view = board.at(g.wMm / 2, p.north + p.coverDepth / 2);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x0b0c13, roughness: 0.32, metalness: 0, specularIntensity: 0.12 });
  group.add(mesh(rbox(p.width - 1.2, p.tape, p.depth - 1.2, p.radius), plastic(0x24252b, 0.66), centre.x, board.top + p.tape * MM / 2, centre.z));
  group.add(mesh(rbox(p.width, p.substrate, p.depth, p.radius), glass, centre.x, board.top + (p.tape + p.substrate / 2) * MM, centre.z));
  group.add(mesh(rbox(p.width, p.cover, p.coverDepth, p.radius), glass, view.x, board.top + (p.tape + p.substrate + p.cover / 2) * MM, view.z));
  addOledFlex(group, board);
};

export const OUTPUT_BUILDERS: Record<OutputKind, PartBuilder> = {
  oled_sh1106_13: buildOledSh1106,
};
