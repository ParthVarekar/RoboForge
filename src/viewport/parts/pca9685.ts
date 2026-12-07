import { PCA9685_BOARD, PCA9685_TERMINAL } from '../../catalog/pca9685';
import { screwTerminal35 } from '../kit/expansion/sensors';
import { chipPassive, ledSmd, tssop } from '../kit/packages';
import { PBR } from '../kit/pbr';
import { MM } from '../kit/pcb';
import { moduleBoard } from './moduleKit';
import { box } from './shapes';
import type { PartBuilder } from './types';

export const buildPca9685: PartBuilder = ({ group }) => {
  const g = PCA9685_BOARD;
  const board = moduleBoard(group, g, { silk: false, draw: (p) => {
    p.silkText('PCA9685', 28.5, 16.1, 1.35);
    const sideLabels = ['GND', 'OE', 'SCL', 'SDA', 'VCC', 'V+'];
    sideLabels.forEach((label, i) => {
      p.silkText(label, 3.6, 6.223 + 2.54 * i, 0.75, { align: 'left' });
      p.silkText(label, 58.6, 6.223 + 2.54 * i, 0.75, { align: 'right' });
    });
    [6.985, 19.685, 34.925, 47.625].forEach((x, bank) => {
      for (let index = 0; index < 4; index += 1) p.silkText(String(bank * 4 + 3 - index), x + index * 2.54, 16.6, 0.8);
    });
    for (let bit = 0; bit < 6; bit += 1) {
      const x = 53.594 - bit * 2.54;
      p.pad(x, 2, 1.45, 0.9, { finish: 'tin' });
      p.pad(x, 3.4, 1.45, 0.9, { finish: 'tin' });
      p.silkText(`A${bit}`, x, 5.2, 0.7);
    }
    p.ring(10.033, 4.191, 1.6, 0.81, { finish: 'tin' });
    p.ring(13.589, 4.191, 1.6, 0.81, { finish: 'tin', square: true });
  } });
  tssop(group, { at: board.at(31.115, 12.446), pins: 28, rot: Math.PI / 2, marking: ['PCA9685'] });
  screwTerminal35(group, { at: board.at(PCA9685_TERMINAL.x, PCA9685_TERMINAL.y), ways: 2, color: 0x2879b2 });
  const fet = board.at(20.46, 3.745);
  group.add(box(6.4 * MM, 0.025, 5 * MM, PBR.tin(), fet.x, board.top + 0.0125, fet.z));
  group.add(box(6.2 * MM, 2.25 * MM, 5.7 * MM, PBR.icEpoxy(), fet.x, board.top + 0.13, fet.z + 0.08));
  ledSmd(group, { at: board.at(37.338, 2.413), code: '0805', color: 0x4cc46a });
  chipPassive(group, { at: board.at(8.6835, 10.9855), code: '0805', kind: 'C', rot: Math.PI / 2 });
  chipPassive(group, { at: board.at(6.858, 4.6355), code: '0805', kind: 'R', rot: Math.PI / 2 });
  chipPassive(group, { at: board.at(37.338, 6.604), code: '0805', kind: 'R', rot: Math.PI / 2 });
  for (const [x, y] of [[17.78, 14.605], [53.086, 14.732], [11.43, 14.605], [45.466, 14.732], [44.069, 7.239], [51.054, 7.239]] as const) {
    const at = board.at(x, y);
    group.add(box(3.2 * MM, 0.55 * MM, 1.6 * MM, PBR.icEpoxy(), at.x, board.top + 0.0275, at.z));
  }
};
