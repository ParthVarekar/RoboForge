import { MM, PCB_T_MM } from './boardGeometry';
import { row, type ModuleGeom } from './moduleGeometry';
import type { PartSpec } from './partsCatalog';
import type { Vec3 } from '../schema/projectSchema';
import { modulePins, P } from './partsCatalogExtra';

export const PCA9685_KIND = 'pca9685' as const;
export const PCA9685_SOURCE = 'https://learn.adafruit.com/16-channel-pwm-servo-driver/downloads';
const boardNetNames = ['GND', 'OE', 'SCL', 'SDA', 'VCC', 'VPLUS'] as const;
const channelIds = (base: number, net: string) => Array.from({ length: 4 }, (_, index) => `CH${base + 3 - index}_${net}`);
export const PCA9685_BOARD: ModuleGeom = {
  key: 'adafruit-815-rev-c',
  wMm: 62.23, dMm: 25.4, boardBottomMm: 1.8, cornerMm: 3.175, mask: '#174aa0',
  holes: [3.175, 59.055].flatMap((x) => [3.175, 22.225].map((y) => ({ x, y, d: 2.5 }))),
  rows: [
    row(boardNetNames, 1.905, 6.223, 'y'),
    row(boardNetNames.map((id) => `${id}_R`), 60.325, 6.223, 'y', { silk: boardNetNames, silkSide: 'w' }),
    ...[6.985, 19.685, 34.925, 47.625].flatMap((x, bank) =>
      [['PWM', 18.923], ['VPLUS', 21.463], ['GND', 24.003]].map(([name, z]) =>
        row(channelIds(bank * 4, String(name)), x, Number(z), 'x'))),
  ],
};

export const PCA9685_TERMINAL = { x: 31.065, y: 3.81 };
function terminalTip(index: number): Vec3 {
  return [(PCA9685_TERMINAL.x - PCA9685_BOARD.wMm / 2 + (index === 0 ? -1.75 : 1.75)) * MM,
    (PCA9685_BOARD.boardBottomMm + PCB_T_MM + 3.1) * MM, (PCA9685_TERMINAL.y - PCA9685_BOARD.dMm / 2 - 3.25) * MM];
}

const pcaPins: Record<string, ReturnType<typeof P>> = {};
for (const suffix of ['', '_R']) {
  pcaPins[`GND${suffix}`] = P('gnd', undefined, 'Ground', 0);
  pcaPins[`OE${suffix}`] = P('passive', 5.5, 'OE (active low)');
  pcaPins[`SCL${suffix}`] = P('i2c_scl', 5.5, 'SCL');
  pcaPins[`SDA${suffix}`] = P('i2c_sda', 5.5, 'SDA');
  pcaPins[`VCC${suffix}`] = P('power_in', 5.5, 'VCC (logic supply)');
  pcaPins[`VPLUS${suffix}`] = P('passive', undefined, 'V+ (servo rail)');
}
const channelSupply = ['VPLUS', 'VPLUS_R'];
const grounds = ['GND', 'GND_R', 'TERM_GND'];
for (let channel = 0; channel < 16; channel += 1) {
  pcaPins[`CH${channel}_PWM`] = P('passive', undefined, `Channel ${channel} PWM`);
  pcaPins[`CH${channel}_VPLUS`] = P('passive', undefined, `Channel ${channel} V+`);
  pcaPins[`CH${channel}_GND`] = P('gnd', undefined, `Channel ${channel} ground`, 0);
  channelSupply.push(`CH${channel}_VPLUS`);
  grounds.push(`CH${channel}_GND`);
}

export const PCA9685_PART: PartSpec = {
  kind: PCA9685_KIND, name: 'Adafruit PCA9685 16-Channel PWM/Servo Driver #815 Rev C',
  shortName: 'PCA9685 Rev C', category: 'Drivers',
  description: '16 PWM channels with a separate servo rail and dual I²C headers. Default hardware address 0x40. Workbench wiring and connector layout.',
  unitPriceUsd: null, massGrams: null, idleCurrentMa: null, peakCurrentMa: null, simulated: false,
  variantSource: { manufacturer: 'Adafruit', revision: '#815 Rev C', datasheet: PCA9685_SOURCE, accessedOn: '2026-12-07' },
  sizeCm: [PCA9685_BOARD.wMm * MM, (PCA9685_BOARD.boardBottomMm + PCB_T_MM + 8.65) * MM, PCA9685_BOARD.dMm * MM],
  defaultColor: PCA9685_BOARD.mask, roboforgePartId: 'pca9685',
  pins: [
    ...modulePins(PCA9685_BOARD, pcaPins),
    { id: 'TERM_PWR', label: 'Terminal + (protected V+ input)', role: 'passive', localPos: terminalTip(0), dir: [0, 0, -1], contact: 'lead' },
    { id: 'TERM_GND', label: 'Terminal ground', role: 'gnd', localPos: terminalTip(1), dir: [0, 0, -1], contact: 'lead', nominalVoltage: 0 },
  ],
  // J1+ feeds the servo rail through its reverse-polarity protection circuit.
  // The wiring-only model leaves that active path out of the passive electrical graph.
  internal: ['OE', 'SCL', 'SDA', 'VCC'].map((id) => [id, `${id}_R`]).concat([channelSupply, grounds]),
};
