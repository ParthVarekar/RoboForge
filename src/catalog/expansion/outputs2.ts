import type { Output2Kind } from '../../schema/kinds/outputs2';
import type { PartSpec } from '../partsCatalog';
import { MM } from '../boardGeometry';
import { boardSize, GND, lead, modulePins, P, spec } from './helpers';
import {
  DFPLAYER_MINI,
  NOKIA_5110,
  SOLENOID_JF0530B,
  SSR_G3MB,
  SSR_LOAD_TERMINALS,
  solenoidLeadTip,
  ssrTerminalTip,
  vibrationLeadTip,
} from './outputs2Geometry';

/**
 * Lane B, second half (built by lane A; see `schema/kinds/outputs2.ts`): one `PartSpec` per kind in `OUTPUT2_KINDS`,
 * all wiring only, from the geometry in `./outputs2Geometry`. Sources and the numbers not checked against a source:
 * docs/05_COMPONENT_REFERENCE.md, "Expansion lane B, second half".
 */
export const OUTPUT2_PARTS: Record<Output2Kind, PartSpec> = {
  vibration_motor: spec(
    'vibration_motor',
    {
      name: '10 mm coin vibration motor (3 V)',
      shortName: 'Vibration motor',
      category: 'Actuators',
      description:
        'Flat coin ERM motor, 10 x 2.7 mm, rated 3 V (2.5-3.5 V), about 60-85 mA. Drive it through a transistor with a diode across it, not straight from a pin. Red is +, blue is -. Wiring only: it does not buzz in the simulator.',
      massGrams: 1,
      unitPriceUsd: 0.8,
      idleCurrentMa: 0,
      peakCurrentMa: 85,
      sizeCm: [1.2, 0.35, 3.0],
      defaultColor: '#b8bcc2',
    },
    [
      lead('VM_P', 'Red lead (+, 3 V)', 'power_in', vibrationLeadTip(0), [0, 0, 1], 3.8),
      lead('VM_N', 'Blue lead (-)', 'passive', vibrationLeadTip(1), [0, 0, 1]),
    ],
  ),
  dfplayer_mini: spec(
    'dfplayer_mini',
    {
      name: 'DFPlayer Mini MP3 player (DFRobot DFR0299)',
      shortName: 'DFPlayer Mini',
      category: 'Actuators',
      description:
        'Plays MP3 and WAV files from a microSD card, controlled over a 9600-baud 3.3 V UART (put 1 kOhm in series with RX from a 5 V board), two trigger inputs or resistor-ladder keys. 3.2-5 V. Drives a speaker up to 3 W on SPK1/SPK2 or line out on DAC_L/DAC_R; BUSY is low while playing. Wiring only: no sound in the simulator.',
      massGrams: 2,
      unitPriceUsd: 3,
      idleCurrentMa: 20,
      peakCurrentMa: 400,
      sizeCm: boardSize(DFPLAYER_MINI, 1.2),
      defaultColor: DFPLAYER_MINI.mask,
    },
    modulePins(DFPLAYER_MINI, {
      VCC: P('power_in', 5.5, 'VCC (3.2-5 V)'),
      RX: P('passive', 5.5, 'RX (UART in, 3.3 V; 1 kOhm in series from 5 V)'),
      TX: P('passive', 5.5, 'TX (UART out, 3.3 V)'),
      DAC_R: P('passive', 5.5, 'DAC_R (line out, right)'),
      DAC_L: P('passive', 5.5, 'DAC_L (line out, left)'),
      SPK1: P('passive', 5.5, 'SPK1 (speaker +, up to 3 W)'),
      SPK2: P('passive', 5.5, 'SPK2 (speaker -)'),
      GND,
      GND_2: GND,
      BUSY: P('passive', 5.5, 'BUSY (low while playing)'),
      USB_M: P('passive', 3.6, 'USB- (D-)'),
      USB_P: P('passive', 3.6, 'USB+ (D+)'),
      ADKEY1: P('passive', 5.5, 'ADKEY1 (resistor-ladder keys)'),
      ADKEY2: P('passive', 5.5, 'ADKEY2 (resistor-ladder keys)'),
      IO1: P('passive', 5.5, 'IO1 (to GND: previous; hold: volume down)'),
      IO2: P('passive', 5.5, 'IO2 (to GND: next; hold: volume up)'),
    }),
  ),
  ssr_g3mb: spec(
    'ssr_g3mb',
    {
      name: '1-channel solid-state relay module (Omron G3MB-202P)',
      shortName: 'SSR G3MB-202P',
      category: 'Drivers',
      description:
        'Switches an AC load of 100-240 V at up to 2 A (zero-cross, with a 2 A fuse); not for DC loads, which it may not switch off. Powered from 4-6 V on DC+ / DC-; CH1 LOW turns it on (active low), and a 3.3 V board may not pull it fully off. Mains on the screw terminal is dangerous: keep it away from the bench wiring. Wiring only.',
      massGrams: 13,
      unitPriceUsd: 3,
      idleCurrentMa: 2,
      peakCurrentMa: 12,
      sizeCm: boardSize(SSR_G3MB, 2.5),
      defaultColor: SSR_G3MB.mask,
    },
    [
      ...modulePins(SSR_G3MB, {
        DC_P: P('power_in', 6.0, 'DC+ (4-6 V)'),
        DC_N: { ...GND, label: 'DC- (GND)' },
        CH1: P('passive', 5.5, 'CH1 (LOW turns the relay on)'),
      }),
      ...SSR_LOAD_TERMINALS.map((id, i) => lead(id, `${id} (AC load switch, up to 240 V 2 A)`, 'passive', ssrTerminalTip(i), [1, 0, 0], 264)),
    ],
  ),
  nokia_5110: spec(
    'nokia_5110',
    {
      name: 'Nokia 5110 LCD, 84 x 48 (PCD8544, red board)',
      shortName: 'Nokia 5110 LCD',
      category: 'Displays',
      description:
        'Monochrome 84 x 48 graphic LCD with a blue backlight on SPI (RST, CE, DC, DIN, CLK). Rated as a 3.3 V module: some red boards take 5 V, many do not, so use level shifting from a 5 V board. LIGHT to GND turns the backlight on. Wiring only: the screen stays blank.',
      massGrams: 9,
      unitPriceUsd: 3,
      idleCurrentMa: 1,
      peakCurrentMa: 20,
      sizeCm: boardSize(NOKIA_5110, 1.4),
      defaultColor: NOKIA_5110.mask,
    },
    modulePins(NOKIA_5110, {
      RST: P('passive', 3.6, 'RST (low resets)'),
      CE: P('passive', 3.6, 'CE (chip enable, low selects)'),
      DC: P('passive', 3.6, 'DC (high: data, low: command)'),
      DIN: P('passive', 3.6, 'DIN (SPI data in)'),
      CLK: P('passive', 3.6, 'CLK (SPI clock)'),
      VCC: P('power_in', 3.6, 'VCC (3.3 V)'),
      BL: P('passive', 3.6, 'LIGHT (backlight; to GND turns it on)'),
      GND,
    }),
  ),
  solenoid_5v: spec(
    'solenoid_5v',
    {
      name: 'Push-pull solenoid JF-0530B, 5 V',
      shortName: 'Solenoid 5 V',
      category: 'Actuators',
      description:
        'Open-frame solenoid: the coil pulls the 6 mm plunger in (about 10 mm stroke, about 5 N at full current) and the spring pushes it back. 5 V coil drawing roughly an amp: switch it with a MOSFET and put a diode across it, and only power it for a few seconds at a time. The leads have no polarity. Wiring only: the plunger does not move in the simulator.',
      massGrams: 27,
      unitPriceUsd: 4,
      idleCurrentMa: 0,
      peakCurrentMa: 1100,
      sizeCm: [7.8, SOLENOID_JF0530B.frameH * MM, 3.0],
      defaultColor: '#9aa0a8',
    },
    [
      lead('COIL_A', 'Coil lead (red, 5 V; either way round)', 'power_in', solenoidLeadTip(0), [0, 0, 1], 6.0),
      lead('COIL_B', 'Coil lead (black; either way round)', 'passive', solenoidLeadTip(1), [0, 0, 1]),
    ],
  ),
};
