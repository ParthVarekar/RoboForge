import type { Output2Kind } from '../../schema/kinds/outputs2';
import type { PartSpec, PinSpec } from '../partsCatalog';
import { MM } from '../boardGeometry';
import { boardSize, GND, lead, modulePins, P, spec } from './helpers';
import {
  BTS7960_MODULE,
  BTS7960_TERMINAL,
  DFPLAYER_MINI,
  ESC_BATTERY,
  ESC_MOTOR,
  ESC_SERVO,
  FAN_4010,
  MDD10A,
  MDD10A_TERMINAL,
  MDD10A_TERMINAL_ORDER,
  PUMP_JTDC3W,
  edgeTerminalDir,
  edgeTerminalTip,
  escBatteryTip,
  escMotorTip,
  escServoTip,
  fanLeadTip,
  pumpLeadTip,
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
  bts7960: spec(
    'bts7960',
    {
      name: 'BTS7960 43 A H-bridge motor driver (IBT-2)',
      shortName: 'BTS7960 IBT-2',
      category: 'Drivers',
      description:
        'One big brushed DC motor at 6-27 V, up to 43 A peak (the chips limit it there). RPWM drives forward, LPWM reverse; R_EN and L_EN must be HIGH for each side to work. R_IS / L_IS give a small current proportional to the load (put 1 kOhm to GND). VCC is the 3.3-5 V logic supply; GND is joined to B- on the board. Wiring only.',
      massGrams: 66,
      unitPriceUsd: 6,
      idleCurrentMa: 5,
      peakCurrentMa: 43000,
      sizeCm: [5.0, 4.3, 5.0],
      defaultColor: BTS7960_MODULE.mask,
    },
    [
      ...modulePins(BTS7960_MODULE, {
        RPWM: P('passive', 5.5, 'RPWM (PWM: forward)'),
        LPWM: P('passive', 5.5, 'LPWM (PWM: reverse)'),
        R_EN: P('passive', 5.5, 'R_EN (HIGH enables the M+ side)'),
        L_EN: P('passive', 5.5, 'L_EN (HIGH enables the M- side)'),
        R_IS: P('passive', 5.5, 'R_IS (current sense, M+ side)'),
        L_IS: P('passive', 5.5, 'L_IS (current sense, M- side)'),
        VCC: P('power_in', 5.5, 'VCC (logic, 3.3-5 V)'),
        GND,
      }),
      lead('B_N', 'B- (motor supply -, joined to GND)', 'gnd', edgeTerminalTip(BTS7960_MODULE, BTS7960_TERMINAL, 'B_N'), edgeTerminalDir(BTS7960_TERMINAL), undefined, 0),
      lead('B_P', 'B+ (motor supply, 6-27 V)', 'power_in', edgeTerminalTip(BTS7960_MODULE, BTS7960_TERMINAL, 'B_P'), edgeTerminalDir(BTS7960_TERMINAL), 27),
      lead('M_P', 'M+ (motor)', 'passive', edgeTerminalTip(BTS7960_MODULE, BTS7960_TERMINAL, 'M_P'), edgeTerminalDir(BTS7960_TERMINAL), 27),
      lead('M_N', 'M- (motor)', 'passive', edgeTerminalTip(BTS7960_MODULE, BTS7960_TERMINAL, 'M_N'), edgeTerminalDir(BTS7960_TERMINAL), 27),
    ],
  ),
  cytron_mdd10a: spec(
    'cytron_mdd10a',
    {
      name: 'Cytron MDD10A dual 10 A motor driver (Rev2.0)',
      shortName: 'Cytron MDD10A',
      category: 'Drivers',
      description:
        'Two brushed DC motors at 5-30 V, 10 A each continuous (30 A for up to 10 s). Each motor takes a DIR and a PWM input (3.3 V or 5 V logic, up to 20 kHz); PWM LOW stops it. Test buttons on the board drive each motor by hand. Use a battery, not a bench supply, for motors. Wiring only.',
      massGrams: 55,
      unitPriceUsd: 14,
      idleCurrentMa: 30,
      peakCurrentMa: 20000,
      sizeCm: boardSize(MDD10A, 1.8),
      defaultColor: MDD10A.mask,
    },
    [
      ...modulePins(MDD10A, {
        GND,
        PWM2: P('passive', 5.5, 'PWM2 (speed, motor 2)'),
        DIR2: P('passive', 5.5, 'DIR2 (direction, motor 2)'),
        PWM1: P('passive', 5.5, 'PWM1 (speed, motor 1)'),
        DIR1: P('passive', 5.5, 'DIR1 (direction, motor 1)'),
      }),
      ...MDD10A_TERMINAL_ORDER.map((id) => {
        const tip = edgeTerminalTip(MDD10A, MDD10A_TERMINAL, id);
        const dir = edgeTerminalDir(MDD10A_TERMINAL);
        if (id === 'POWER_P') return lead(id, 'POWER + (battery, 5-30 V)', 'power_in', tip, dir, 30);
        if (id === 'POWER_N') return lead(id, 'POWER - (battery -)', 'gnd', tip, dir, undefined, 0);
        return lead(id, `${id} (motor ${id[1]} output ${id[2]})`, 'passive', tip, dir, 30);
      }),
    ],
  ),
  esc_30a_single: spec(
    'esc_30a_single',
    {
      name: '30 A brushless ESC with 5 V BEC (2-4S, SimonK)',
      shortName: 'ESC 30 A',
      category: 'Drivers',
      description:
        'Runs one brushless motor from a 2-4S LiPo (7.4-16.8 V), 30 A continuous, 35 A for 10 s. Controlled like a servo: 50-490 Hz pulses of 1-2 ms on the signal wire, after the arming beeps. The red wire of the servo lead is a 5 V 2 A BEC output: do not join it to another 5 V supply. Swap any two motor leads to reverse the motor. Wiring only.',
      massGrams: 24,
      unitPriceUsd: 12,
      idleCurrentMa: 30,
      peakCurrentMa: 30000,
      sizeCm: [11.0, 0.9, 5.4],
      defaultColor: '#2456b8',
    },
    [
      ...ESC_BATTERY.map((id, i) =>
        i === 0 ? lead(id, 'Battery + (red, 2-4S)', 'power_in', escBatteryTip(i), [-1, 0, 0], 17.0) : lead(id, 'Battery - (black)', 'gnd', escBatteryTip(i), [-1, 0, 0], undefined, 0),
      ),
      ...ESC_MOTOR.map((id, i) => lead(id, `Motor lead ${'ABC'[i]} (3.5 mm bullet)`, 'passive', escMotorTip(i), [1, 0, 0], 17.0)),
      ...ESC_SERVO.map((id, i): PinSpec => ({
        id,
        label: ['Signal (white, servo PWM)', 'BEC + (red, 5 V out)', 'BEC - (black, GND)'][i]!,
        role: id === 'SIG' ? 'passive' : id === 'BEC_5V' ? 'power_out' : 'gnd',
        localPos: escServoTip(i),
        dir: [0, 0, 1],
        contact: 'socket',
        maxVoltage: id === 'BEC_GND' ? undefined : 5.5,
        nominalVoltage: id === 'BEC_5V' ? 5.0 : id === 'BEC_GND' ? 0 : undefined,
      })),
    ],
  ),
  cooling_fan_5v: spec(
    'cooling_fan_5v',
    {
      name: '40 x 40 x 10 mm cooling fan, 5 V (4010)',
      shortName: 'Fan 40 mm 5 V',
      category: 'Actuators',
      description:
        'Brushless 5 V fan, about 0.14 A and 5000 rpm, two wires (no speed signal). Red to +5 V, black to GND; switch it with a transistor or MOSFET from a pin, not straight from the pin. Mount with four screws 32 mm apart. Wiring only: the blades do not turn in the simulator.',
      massGrams: 14,
      unitPriceUsd: 2.5,
      idleCurrentMa: 0,
      peakCurrentMa: 140,
      sizeCm: [FAN_4010.sizeMm * MM, FAN_4010.hMm * MM, 7.6],
      defaultColor: '#1b1c1f',
    },
    [
      lead('FAN_P', 'Red lead (+5 V)', 'power_in', fanLeadTip(0), [0, 0, 1], 6.0),
      lead('FAN_N', 'Black lead (-)', 'passive', fanLeadTip(1), [0, 0, 1]),
    ],
  ),
  water_pump_5v: spec(
    'water_pump_5v',
    {
      name: 'Mini submersible water pump, 3-5 V (JT-DC3W)',
      shortName: 'Water pump 5 V',
      category: 'Actuators',
      description:
        'Small horizontal pump for 7.5 mm tubing, 80-120 L/h, lifts water up to about 0.4-1.1 m, 130-220 mA at 3-5 V. Use it under water only (running dry wears it out). Switch it with a transistor, MOSFET or relay, with a diode across it. Red is +. Wiring only: no water moves in the simulator.',
      massGrams: 30,
      unitPriceUsd: 2,
      idleCurrentMa: 0,
      peakCurrentMa: 220,
      sizeCm: [5.4, PUMP_JTDC3W.diaMm * MM, 5.6],
      defaultColor: '#1c1d20',
    },
    [
      lead('PUMP_P', 'Red lead (+, 3-5 V)', 'power_in', pumpLeadTip(0), [0, 0, 1], 6.0),
      lead('PUMP_N', 'Black lead (-)', 'passive', pumpLeadTip(1), [0, 0, 1]),
    ],
  ),
};