import type { InputKind } from '../../schema/kinds/inputs';
import type { PartSpec } from '../partsCatalog';
import { GND, P, boardSize, lead, modulePins, spec } from './helpers';
import {
  ADC_ADS1115,
  BALL_CASTER,
  DRV8825_MODULE,
  FT232RL_USB_TTL,
  HM10_BLE,
  IR_REMOTE_NEC,
  KEYPAD_4X4,
  L9110S_MODULE,
  L9110S_TERMINALS,
  LEVEL_SHIFTER_4CH,
  LIMIT_KW11,
  LORA_SX1278,
  MOSFET_PWM_MODULE,
  MOSFET_PWM_TERMINALS,
  RC522_RFID,
  RGB_LED_5MM,
  ROTARY_KY040,
  SEG7_5161AS,
  SHIFT_REG_74HC595,
  SLIDE_SS12D00,
  TMC2209_MODULE,
  TOUCH_TTP223,
  TRIMPOT_10K,
  ULN2003_ARRAY,
  ULN2003_JST,
  diode1n5819Tip,
  keypad4x4Tip,
  l9110sTerminalTip,
  limitKw11Tip,
  mosfetPwmTerminalTip,
  resistor220Tip,
  rf433Tip,
  rgbLedTip,
  seg7Tip,
  shiftReg595Tip,
  slideSpdtTip,
  trimpot10kTip,
  uln2003JstTip,
} from './inputsGeometry';

/**
 * Lane D of the parts expansion (inputs, communication, logic and small drivers); see docs/PARTS_BUILD_PLAN.md. Only lane D edits this file.
 * One `PartSpec` per kind in `INPUT_KINDS`, built with the helpers in `./helpers` (`spec`, `modulePins`, `P`, `GND`,
 * `lead`) from the geometry in `./inputsGeometry`.
 * Sources and numbers not checked against a source: docs/05_COMPONENT_REFERENCE.md, "Expansion lane D: inputs".
 */
export const INPUT_PARTS: Record<InputKind, PartSpec> = {
  /* ================================================================ Batch 1 (P1) */
  resistor_220_330: spec(
    'resistor_220_330',
    {
      name: 'Resistor 220 Ohm (1/4 W)',
      shortName: '220R Res',
      category: 'Passives',
      description: 'Axial 220 ohm 1/4 W carbon-film resistor (red-red-brown-gold, 5%): standard LED current-limiting resistor for 3.3 V and 5 V logic.',
      massGrams: 1,
      unitPriceUsd: 0.05,
      idleCurrentMa: 0,
      peakCurrentMa: 25,
      sizeCm: [2.2, 0.5, 0.6],
      defaultColor: '#d4a373',
    },
    [
      lead('A', 'Lead A', 'passive', resistor220Tip('A'), [-1, 0, 0]),
      lead('B', 'Lead B', 'passive', resistor220Tip('B'), [1, 0, 0]),
    ],
  ),

  diode_1n5819: spec(
    'diode_1n5819',
    {
      name: '1N5819 Schottky Diode (DO-41)',
      shortName: '1N5819',
      category: 'Passives',
      description: '1 A, 40 V Schottky barrier diode (DO-41 / DO-204AL) with low forward drop (~0.45 V) for reverse-polarity protection and fast flyback clamping. The grey band marks the cathode.',
      massGrams: 0.4,
      unitPriceUsd: 0.08,
      idleCurrentMa: 0,
      peakCurrentMa: 0,
      sizeCm: [2.2, 0.4, 0.4],
      defaultColor: '#16171a',
    },
    [
      lead('A', 'Anode', 'passive', diode1n5819Tip('A'), [-1, 0, 0], 40),
      lead('K', 'Cathode (band)', 'passive', diode1n5819Tip('K'), [1, 0, 0], 40),
    ],
  ),

  level_shifter_4ch: spec(
    'level_shifter_4ch',
    {
      name: '4-Channel BSS138 Logic Level Shifter',
      shortName: 'Level Shift',
      category: 'Passives',
      description: 'Bi-directional 4-channel MOSFET level converter (SparkFun BOB-12009 layout): translates I2C, UART and digital signals between LV (1.8-3.6 V) and HV (2.8-5.5 V) rails.',
      massGrams: 1.2,
      unitPriceUsd: 2.5,
      idleCurrentMa: 0.5,
      peakCurrentMa: 5,
      sizeCm: boardSize(LEVEL_SHIFTER_4CH, 1.3),
      defaultColor: '#b3262a',
    },
    modulePins(LEVEL_SHIFTER_4CH, {
      HV1: P('passive', 5.5, 'HV1 (High-Side Ch 1)'),
      HV2: P('passive', 5.5, 'HV2 (High-Side Ch 2)'),
      HV: P('power_in', 5.5, 'HV (High-Voltage Supply, 2.8-5.5 V)'),
      GND_HV: { ...GND, label: 'GND (HV Side)' },
      HV3: P('passive', 5.5, 'HV3 (High-Side Ch 3)'),
      HV4: P('passive', 5.5, 'HV4 (High-Side Ch 4)'),
      LV1: P('passive', 3.6, 'LV1 (Low-Side Ch 1)'),
      LV2: P('passive', 3.6, 'LV2 (Low-Side Ch 2)'),
      LV: P('power_in', 3.6, 'LV (Low-Voltage Supply, 1.8-3.6 V)'),
      GND_LV: { ...GND, label: 'GND (LV Side)' },
      LV3: P('passive', 3.6, 'LV3 (Low-Side Ch 3)'),
      LV4: P('passive', 3.6, 'LV4 (Low-Side Ch 4)'),
    }),
  ),

  shift_reg_74hc595: spec(
    'shift_reg_74hc595',
    {
      name: 'SN74HC595N 8-Bit Shift Register (DIP-16)',
      shortName: '74HC595',
      category: 'Passives',
      description: '8-bit serial-in, parallel-out shift register with output latch (TI PDIP-16, 2.0-6.0 V). Expands three microcontroller GPIOs into eight digital outputs; loose legs take soldered leads.',
      massGrams: 1.0,
      unitPriceUsd: 0.4,
      idleCurrentMa: 0.1,
      peakCurrentMa: 35,
      sizeCm: [1.1, 0.6, 2.1],
      defaultColor: '#16171a',
    },
    [
      ...SHIFT_REG_74HC595.westPins.map(([id, label], i) =>
        id === 'GND'
          ? lead(id, label, 'gnd', shiftReg595Tip('west', i), [-1, 0, 0], undefined, 0)
          : lead(id, label, 'passive', shiftReg595Tip('west', i), [-1, 0, 0], 6.0),
      ),
      ...SHIFT_REG_74HC595.eastPins.map(([id, label], i) =>
        id === 'VCC'
          ? lead(id, label, 'power_in', shiftReg595Tip('east', i), [1, 0, 0], 6.0)
          : lead(id, label, 'passive', shiftReg595Tip('east', i), [1, 0, 0], 6.0),
      ),
    ],
  ),

  adc_ads1115: spec(
    'adc_ads1115',
    {
      name: 'ADS1115 16-Bit 4-Ch I2C ADC Breakout',
      shortName: 'ADS1115',
      category: 'Passives',
      description: '16-bit 4-channel I2C analog-to-digital converter with programmable gain amplifier (generic blue GY-ADS1115 10-pin board, 2.0-5.5 V).',
      massGrams: 2.0,
      unitPriceUsd: 2.5,
      idleCurrentMa: 0.2,
      peakCurrentMa: 1.0,
      sizeCm: boardSize(ADC_ADS1115, 1.3),
      defaultColor: '#1d55b0',
    },
    modulePins(ADC_ADS1115, {
      VDD: P('power_in', 5.5, 'VDD (2.0-5.5 V)'),
      GND,
      SCL: P('i2c_scl', 5.5, 'SCL (I2C Clock, 10k pull-up)'),
      SDA: P('i2c_sda', 5.5, 'SDA (I2C Data, 10k pull-up)'),
      ADDR: P('passive', 5.5, 'ADDR (I2C Address Select)'),
      ALRT: P('passive', 5.5, 'ALRT (Comparator Alert/Ready)'),
      A0: P('passive', 5.5, 'A0 (Analog In 0)'),
      A1: P('passive', 5.5, 'A1 (Analog In 1)'),
      A2: P('passive', 5.5, 'A2 (Analog In 2)'),
      A3: P('passive', 5.5, 'A3 (Analog In 3)'),
    }),
  ),

  /* ================================================================ Batch 2 (P1) */
  drv8825: spec(
    'drv8825',
    {
      name: 'DRV8825 Stepper Motor Driver Carrier',
      shortName: 'DRV8825',
      category: 'Drivers',
      description: 'Pololu-footprint bipolar stepper driver carrier (8.2-45 V motor supply, up to 1/32 microstepping, 2.2 A peak). Pin names sit under the real board and appear on hover.',
      massGrams: 1.6,
      unitPriceUsd: 2.0,
      idleCurrentMa: 5,
      peakCurrentMa: 2200,
      sizeCm: boardSize(DRV8825_MODULE, 1.3),
      defaultColor: '#5b2d91',
    },
    modulePins(DRV8825_MODULE, {
      EN: P('passive', 5.5, 'ENABLE (Active Low)'),
      M0: P('passive', 5.5, 'M0 (Microstep Bit 0)'),
      M1: P('passive', 5.5, 'M1 (Microstep Bit 1)'),
      M2: P('passive', 5.5, 'M2 (Microstep Bit 2)'),
      RST: P('passive', 5.5, 'RESET (Active Low)'),
      SLP: P('passive', 5.5, 'SLEEP (Active Low)'),
      STEP: P('passive', 5.5, 'STEP (Step Pulse In)'),
      DIR: P('passive', 5.5, 'DIR (Direction In)'),
      VMOT: P('power_in', 45, 'VMOT (Motor Power 8.2-45 V)'),
      GND: { ...GND, label: 'GND (Motor)' },
      B2: P('motor_out', 45, 'B2 (Coil B2)'),
      B1: P('motor_out', 45, 'B1 (Coil B1)'),
      A1: P('motor_out', 45, 'A1 (Coil A1)'),
      A2: P('motor_out', 45, 'A2 (Coil A2)'),
      FAULT: P('passive', 5.5, 'FAULT (Active Low Fault Out)'),
      GND_2: { ...GND, label: 'GND (Logic)' },
    }),
  ),

  tmc2209: spec(
    'tmc2209',
    {
      name: 'TMC2209 SilentStepStick Stepper Driver',
      shortName: 'TMC2209',
      category: 'Drivers',
      description: 'Ultra-quiet StealthChop2 / UART bipolar stepper driver on the standard 16-pin StepStick footprint (4.75-28 V motor rail, 3.3-5 V VIO logic).',
      massGrams: 1.8,
      unitPriceUsd: 4.5,
      idleCurrentMa: 10,
      peakCurrentMa: 2000,
      sizeCm: boardSize(TMC2209_MODULE, 1.3),
      defaultColor: '#18191c',
    },
    modulePins(TMC2209_MODULE, {
      EN: P('passive', 5.5, 'EN (Enable, Active Low)'),
      MS1: P('passive', 5.5, 'MS1 (Microstep / UART Addr 0)'),
      MS2: P('passive', 5.5, 'MS2 (Microstep / UART Addr 1)'),
      CLK: P('passive', 5.5, 'CLK / SPREAD (Tie GND for internal osc)'),
      UART: P('passive', 5.5, 'UART (Single-Wire Config)'),
      PDN: P('passive', 5.5, 'PDN_UART (Power Down / UART)'),
      STEP: P('passive', 5.5, 'STEP (Step Pulse In)'),
      DIR: P('passive', 5.5, 'DIR (Direction In)'),
      VM: P('power_in', 28, 'VM (Motor Power 4.75-28 V)'),
      GND: { ...GND, label: 'GND (Motor)' },
      '2B': P('motor_out', 28, '2B (Coil 2B)'),
      '2A': P('motor_out', 28, '2A (Coil 2A)'),
      '1A': P('motor_out', 28, '1A (Coil 1A)'),
      '1B': P('motor_out', 28, '1B (Coil 1B)'),
      VIO: P('power_in', 5.5, 'VIO (Logic Supply 3.3-5 V)'),
      GND_2: { ...GND, label: 'GND (Logic)' },
    }),
  ),

  l9110s: spec(
    'l9110s',
    {
      name: 'L9110S Dual H-Bridge Motor Driver',
      shortName: 'L9110S',
      category: 'Drivers',
      description: 'Compact dual-channel DC motor / 4-wire stepper driver module (2.5-12 V, 800 mA per channel) with 6-pin control header and dual screw terminals.',
      massGrams: 5.5,
      unitPriceUsd: 1.5,
      idleCurrentMa: 5,
      peakCurrentMa: 1600,
      sizeCm: boardSize(L9110S_MODULE, 1.4),
      defaultColor: '#1d55b0',
    },
    [
      ...modulePins(L9110S_MODULE, {
        B_1A: P('motor_in', 5.5, 'B-1A (Motor B Input A)'),
        B_1B: P('motor_in', 5.5, 'B-1B (Motor B Input B)'),
        GND,
        VCC: P('power_in', 12, 'VCC (Power 2.5-12 V)'),
        A_1A: P('motor_in', 5.5, 'A-1A (Motor A Input A)'),
        A_1B: P('motor_in', 5.5, 'A-1B (Motor A Input B)'),
      }),
      ...L9110S_TERMINALS.map(([id, label]) => lead(id, label, 'motor_out', l9110sTerminalTip(id), [0, 0, -1], 12)),
    ],
  ),

  mosfet_driver_pwm: spec(
    'mosfet_driver_pwm',
    {
      name: 'Dual MOSFET PWM Trigger Module (AOD4184)',
      shortName: 'MOSFET PWM',
      category: 'Drivers',
      description: 'Dual parallel N-channel AOD4184 low-side PWM switch module (5-36 V load, up to 15 A continuous, 3.3-20 V trigger). VIN+ is tied to OUT+; GND is tied to VIN-.',
      massGrams: 6.0,
      unitPriceUsd: 1.2,
      idleCurrentMa: 2,
      peakCurrentMa: 15000,
      sizeCm: [MOSFET_PWM_MODULE.wMm * 0.1 + 0.3, 1.4, MOSFET_PWM_MODULE.dMm * 0.1],
      defaultColor: '#1d55b0',
    },
    [
      ...modulePins(MOSFET_PWM_MODULE, {
        TRIG: P('passive', 20, 'TRIG / PWM (3.3-20 V Input)'),
        GND: { ...GND, label: 'GND (Trigger Ground)' },
      }),
      ...MOSFET_PWM_TERMINALS.map(([id, label, , , dir]) =>
        id === 'VIN_POS'
          ? lead(id, label, 'power_in', mosfetPwmTerminalTip(id), dir, 36)
          : id === 'VIN_NEG'
            ? lead(id, label, 'gnd', mosfetPwmTerminalTip(id), dir, undefined, 0)
            : lead(id, label, 'passive', mosfetPwmTerminalTip(id), dir, 36),
      ),
    ],
    [
      ['VIN_POS', 'OUT_POS'],
      ['VIN_NEG', 'GND'],
    ],
  ),

  rotary_encoder_ky040: spec(
    'rotary_encoder_ky040',
    {
      name: 'KY-040 Rotary Encoder Module (EC11)',
      shortName: 'KY-040 Enc',
      category: 'Input',
      description: '20-detent incremental rotary encoder module (EC11) with integrated push switch and onboard 10 kOhm pull-ups (3.3-5 V).',
      massGrams: 10,
      unitPriceUsd: 1.5,
      idleCurrentMa: 1,
      peakCurrentMa: 5,
      sizeCm: boardSize(ROTARY_KY040, 3.0),
      defaultColor: '#18191c',
    },
    modulePins(ROTARY_KY040, {
      CLK: P('passive', 5.5, 'CLK (Encoder Phase A)'),
      DT: P('passive', 5.5, 'DT (Encoder Phase B)'),
      SW: P('passive', 5.5, 'SW (Push Button, Active Low)'),
      VCC: P('power_in', 5.5, '+ (VCC 3.3-5 V)'),
      GND,
    }),
  ),

  /* ================================================================ Batch 3 (P1) */
  keypad_4x4: spec(
    'keypad_4x4',
    {
      name: '4x4 Membrane Matrix Keypad',
      shortName: '4x4 Keypad',
      category: 'Input',
      description: '16-key self-adhesive membrane keypad (69 x 76 mm, 1-3/A..*/0/#/D) with ribbon cable ending in an 8-way 2.54 mm female header (R1-R4, C1-C4).',
      massGrams: 7,
      unitPriceUsd: 1.8,
      idleCurrentMa: 0,
      peakCurrentMa: 2,
      sizeCm: [7.0, 1.0, 10.6],
      defaultColor: '#1b1c20',
    },
    KEYPAD_4X4.pins.map((id, i) => ({
      id,
      label: id.startsWith('R') ? `${id} (Matrix Row ${id[1]})` : `${id} (Matrix Col ${id[1]})`,
      role: 'passive',
      localPos: keypad4x4Tip(i),
      contact: 'socket',
      maxVoltage: 24,
    })),
  ),

  touch_ttp223: spec(
    'touch_ttp223',
    {
      name: 'TTP223 Capacitive Touch Switch Module',
      shortName: 'TTP223',
      category: 'Input',
      description: 'Single-channel red mini capacitive touch sensor breakout (11 x 15 mm, 2.0-5.5 V) with configurable A/B latch and active-level jumpers.',
      massGrams: 1.0,
      unitPriceUsd: 0.5,
      idleCurrentMa: 0.01,
      peakCurrentMa: 5,
      sizeCm: boardSize(TOUCH_TTP223, 1.3),
      defaultColor: '#b3262a',
    },
    modulePins(TOUCH_TTP223, {
      VCC: P('power_in', 5.5, 'VCC (2.0-5.5 V)'),
      IO: P('passive', 5.5, 'I/O (Digital Touch Output)'),
      GND,
    }),
  ),

  limit_switch_kw11: spec(
    'limit_switch_kw11',
    {
      name: 'KW11-3Z Roller-Lever Micro Limit Switch',
      shortName: 'Limit Switch',
      category: 'Input',
      description: 'SPDT snap-action micro limit switch with roller hinge lever and three flat solder tabs (COM, NO, NC). Shown at rest (COM closed to NC).',
      massGrams: 2.0,
      unitPriceUsd: 0.6,
      idleCurrentMa: 0,
      peakCurrentMa: 0,
      sizeCm: [2.2, 0.7, 2.0],
      defaultColor: '#18191c',
    },
    LIMIT_KW11.tabs.map(([id, label]) => lead(id, label, 'passive', limitKw11Tip(id), [0, 0, 1], 250)),
    [['COM', 'NC']],
  ),

  slide_switch_spdt: spec(
    'slide_switch_spdt',
    {
      name: 'SPDT Slide Switch (SS12D00G3)',
      shortName: 'Slide SW',
      category: 'Input',
      description: 'Miniature vertical SPDT slide switch (2.54 mm pitch, 3 mm handle) with three legs bent into feet. Shown switched to terminal A (A-COM closed).',
      massGrams: 0.5,
      unitPriceUsd: 0.2,
      idleCurrentMa: 0,
      peakCurrentMa: 0,
      sizeCm: [0.9, 1.2, 0.9],
      defaultColor: '#252629',
    },
    SLIDE_SS12D00.pins.map(([id, label], i) => lead(id, label, 'passive', slideSpdtTip(i), [0, 0, 1], 50)),
    [['A', 'COM']],
  ),

  ir_remote_nec: spec(
    'ir_remote_nec',
    {
      name: '21-Key NEC IR Remote Control',
      shortName: 'IR Remote',
      category: 'Input',
      description: 'Hand-held 21-key 38 kHz NEC infrared transmitter (86 x 40 x 6.5 mm, CR2025 cell) used with VS1838B / KY-022 IR receivers. Wireless (no pins).',
      massGrams: 15,
      unitPriceUsd: 1.5,
      idleCurrentMa: 0,
      peakCurrentMa: 0,
      sizeCm: [IR_REMOTE_NEC.wMm * 0.1, IR_REMOTE_NEC.hMm * 0.1, IR_REMOTE_NEC.dMm * 0.1],
      defaultColor: '#1d1e22',
    },
    [],
  ),

  /* ================================================================ Batch 4 (P1) */
  trimpot_10k: spec(
    'trimpot_10k',
    {
      name: '10 kOhm Trimmer Potentiometer (3362P)',
      shortName: '10k Trimpot',
      category: 'Input',
      description: 'Single-turn 10 kOhm blue PCB trimmer potentiometer (Bourns 3362P style, 6.6 mm square) with three legs formed at 2.54 mm pitch.',
      massGrams: 0.5,
      unitPriceUsd: 0.25,
      idleCurrentMa: 0,
      peakCurrentMa: 1,
      sizeCm: [0.8, 0.7, 0.9],
      defaultColor: '#2f62c4',
    },
    TRIMPOT_10K.pins.map(([id, label], i) => lead(id, label, 'passive', trimpot10kTip(i), [0, 0, 1], 50)),
  ),

  rgb_led_5mm: spec(
    'rgb_led_5mm',
    {
      name: '5mm RGB LED (Common Cathode)',
      shortName: 'RGB LED',
      category: 'Displays',
      description: '5 mm clear/frosted 4-leg common-cathode RGB LED (R, GND, G, B). The common cathode leg is visibly the longest; each anode needs a current-limiting resistor.',
      massGrams: 0.4,
      unitPriceUsd: 0.2,
      idleCurrentMa: 0,
      peakCurrentMa: 60,
      sizeCm: [0.9, 1.4, 1.0],
      defaultColor: '#e2e8f0',
    },
    RGB_LED_5MM.pins.map(([id, label], i) =>
      id === 'GND'
        ? lead(id, label, 'gnd', rgbLedTip(i), [0, 0, 1], undefined, 0)
        : lead(id, label, 'led_anode', rgbLedTip(i), [0, 0, 1], 5.5),
    ),
  ),

  seg7_1digit: spec(
    'seg7_1digit',
    {
      name: '0.56" 1-Digit 7-Segment Display (5161AS, CC)',
      shortName: '7-Seg (CC)',
      category: 'Displays',
      description: '0.56-inch single-digit common-cathode 7-segment LED display with decimal point (5161AS, 10 loose pins at 2.54 mm pitch, 15.24 mm row spacing). CC1 and CC2 are joined internally.',
      massGrams: 2.0,
      unitPriceUsd: 0.5,
      idleCurrentMa: 0,
      peakCurrentMa: 160,
      sizeCm: [1.3, 1.0, 2.0],
      defaultColor: '#18181b',
    },
    [
      ...SEG7_5161AS.southPins.map(([id, label], i) =>
        id === 'CC1'
          ? lead(id, label, 'gnd', seg7Tip('south', i), [0, 0, 1], undefined, 0)
          : lead(id, label, 'led_anode', seg7Tip('south', i), [0, 0, 1], 5.5),
      ),
      ...SEG7_5161AS.northPins.map(([id, label], i) =>
        id === 'CC2'
          ? lead(id, label, 'gnd', seg7Tip('north', i), [0, 0, -1], undefined, 0)
          : lead(id, label, 'led_anode', seg7Tip('north', i), [0, 0, -1], 5.5),
      ),
    ],
    [['CC1', 'CC2']],
  ),

  rc522_rfid: spec(
    'rc522_rfid',
    {
      name: 'MFRC522 13.56 MHz RFID Reader Module',
      shortName: 'RC522 RFID',
      category: 'Communication',
      description: '13.56 MHz SPI RFID reader/writer board (60 x 40 mm blue PCB with etched loop antenna). Requires a strict 3.3 V supply (max 3.6 V).',
      massGrams: 10,
      unitPriceUsd: 2.5,
      idleCurrentMa: 13,
      peakCurrentMa: 30,
      sizeCm: boardSize(RC522_RFID, 1.3),
      defaultColor: '#1d55b0',
    },
    modulePins(RC522_RFID, {
      SDA: P('passive', 3.6, 'SDA / SS (SPI Chip Select)'),
      SCK: P('passive', 3.6, 'SCK (SPI Clock)'),
      MOSI: P('passive', 3.6, 'MOSI (SPI Data In)'),
      MISO: P('passive', 3.6, 'MISO (SPI Data Out)'),
      IRQ: P('passive', 3.6, 'IRQ (Interrupt Out)'),
      GND,
      RST: P('passive', 3.6, 'RST (Reset / Power-Down)'),
      VCC_3V3: P('power_in', 3.6, '3.3V (Strictly 2.5-3.3 V)'),
    }),
  ),

  hm10_ble: spec(
    'hm10_ble',
    {
      name: 'HM-10 Bluetooth 4.0 BLE Serial Module',
      shortName: 'HM-10 BLE',
      category: 'Communication',
      description: 'CC2541 BLE 4.0 UART module on a 6-pin base board (3.6-6 V VCC through onboard 3.3 V regulator; 3.3 V logic on RXD/TXD).',
      massGrams: 4.0,
      unitPriceUsd: 4.5,
      idleCurrentMa: 9,
      peakCurrentMa: 30,
      sizeCm: boardSize(HM10_BLE, 1.3),
      defaultColor: '#1d55b0',
    },
    modulePins(HM10_BLE, {
      STATE: P('passive', 3.6, 'STATE (BLE Link Status)'),
      RXD: P('passive', 3.6, 'RXD (3.3 V UART In)'),
      TXD: P('passive', 3.6, 'TXD (3.3 V UART Out)'),
      GND,
      VCC: P('power_in', 6.0, 'VCC (3.6-6.0 V)'),
      BRK: P('passive', 3.6, 'BRK / EN (Disconnect / Wake)'),
    }),
  ),

  /* ================================================================ Batch 5 (P1 + P2) */
  lora_sx1278: spec(
    'lora_sx1278',
    {
      name: 'LoRa Ra-02 (SX1278) 433 MHz Module',
      shortName: 'LoRa Ra-02',
      category: 'Communication',
      description: 'Ai-Thinker Ra-02 (SX1278) 433 MHz LoRa transceiver on a 2.54 mm breadboard adapter with IPEX jack and helical brass spring antenna. Strictly 3.3 V supply and SPI (max 3.6 V).',
      massGrams: 5.0,
      unitPriceUsd: 5.0,
      idleCurrentMa: 12,
      peakCurrentMa: 120,
      sizeCm: boardSize(LORA_SX1278, 2.4),
      defaultColor: '#1d55b0',
    },
    modulePins(LORA_SX1278, {
      GND,
      VCC_3V3: P('power_in', 3.6, '3.3V (Strictly 2.5-3.6 V)'),
      RST: P('passive', 3.6, 'RST (Active Low Reset)'),
      DIO0: P('passive', 3.6, 'DIO0 (TX/RX Done IRQ)'),
      DIO1: P('passive', 3.6, 'DIO1 (Digital I/O)'),
      DIO2: P('passive', 3.6, 'DIO2 (Digital I/O)'),
      DIO3: P('passive', 3.6, 'DIO3 (Digital I/O)'),
      GND_2: { ...GND, label: 'GND' },
      NSS: P('passive', 3.6, 'NSS (SPI Chip Select)'),
      MOSI: P('passive', 3.6, 'MOSI (SPI Data In)'),
      MISO: P('passive', 3.6, 'MISO (SPI Data Out)'),
      SCK: P('passive', 3.6, 'SCK (SPI Clock)'),
      DIO5: P('passive', 3.6, 'DIO5 (Digital I/O)'),
      DIO4: P('passive', 3.6, 'DIO4 (Digital I/O)'),
      GND_3: { ...GND, label: 'GND' },
      ANT: P('passive', 3.6, 'ANT (433 MHz RF Output)'),
    }),
  ),

  rf433_tx_rx: spec(
    'rf433_tx_rx',
    {
      name: '433 MHz ASK RF TX/RX Pair (FS1000A + XY-MK-5V)',
      shortName: '433MHz TX/RX',
      category: 'Communication',
      description: 'Matched 433 MHz ASK transmitter (FS1000A, 3-12 V) and super-regenerative receiver (XY-MK-5V, 5 V) placed side by side as one bench pair.',
      massGrams: 6.0,
      unitPriceUsd: 1.8,
      idleCurrentMa: 5,
      peakCurrentMa: 40,
      sizeCm: [6.1, 1.3, 1.9],
      defaultColor: '#1a7a3a',
    },
    [
      { id: 'TX_DATA', label: 'TX DATA (ASK Input)', role: 'passive', localPos: rf433Tip('TX_DATA'), maxVoltage: 5.5 },
      { id: 'TX_VCC', label: 'TX VCC (3-12 V)', role: 'power_in', localPos: rf433Tip('TX_VCC'), maxVoltage: 12 },
      { id: 'TX_GND', label: 'TX GND', role: 'gnd', localPos: rf433Tip('TX_GND'), nominalVoltage: 0 },
      { id: 'RX_VCC', label: 'RX VCC (5 V)', role: 'power_in', localPos: rf433Tip('RX_VCC'), maxVoltage: 5.5 },
      { id: 'RX_DATA1', label: 'RX DATA (Out 1)', role: 'passive', localPos: rf433Tip('RX_DATA1'), maxVoltage: 5.5 },
      { id: 'RX_DATA2', label: 'RX DATA (Out 2)', role: 'passive', localPos: rf433Tip('RX_DATA2'), maxVoltage: 5.5 },
      { id: 'RX_GND', label: 'RX GND', role: 'gnd', localPos: rf433Tip('RX_GND'), nominalVoltage: 0 },
    ],
    [['RX_DATA1', 'RX_DATA2']],
  ),

  ft232rl_usb_ttl: spec(
    'ft232rl_usb_ttl',
    {
      name: 'FT232RL Mini-USB to TTL Serial Adapter',
      shortName: 'FT232RL USB',
      category: 'Communication',
      description: 'Red FT232RL Mini-USB UART adapter with 3.3 V / 5 V voltage selector jumper set to 3.3 V (VCC outputs 3.3 V).',
      massGrams: 5.0,
      unitPriceUsd: 2.5,
      idleCurrentMa: 15,
      peakCurrentMa: 50,
      sizeCm: boardSize(FT232RL_USB_TTL, 1.3),
      defaultColor: '#b3262a',
    },
    modulePins(FT232RL_USB_TTL, {
      DTR: P('passive', 3.6, 'DTR (Auto-Reset Out)'),
      RX: P('passive', 3.6, 'RXD (UART In, 3.3 V)'),
      TX: P('passive', 3.6, 'TXD (UART Out, 3.3 V)'),
      VCC: P('power_out', 3.6, 'VCC (3.3 V Out, jumper on 3V3)', 3.3),
      CTS: P('passive', 3.6, 'CTS (Clear To Send)'),
      GND,
    }),
  ),

  ball_caster: spec(
    'ball_caster',
    {
      name: 'Metal Ball Caster Wheel (1/2")',
      shortName: 'Ball Caster',
      category: 'Drone / Frame',
      description: 'Pololu #953 style 12.7 mm (1/2") chrome steel ball caster in a black ABS retainer housing with two M2 mounting holes spaced 14.7 mm apart.',
      massGrams: 8.0,
      unitPriceUsd: 2.5,
      idleCurrentMa: 0,
      peakCurrentMa: 0,
      sizeCm: [BALL_CASTER.wMm * 0.1, BALL_CASTER.hMm * 0.1, BALL_CASTER.dMm * 0.1],
      defaultColor: '#1b1d20',
    },
    [],
  ),

  uln2003_array: spec(
    'uln2003_array',
    {
      name: 'ULN2003 Darlington Transistor Array Breakout',
      shortName: 'ULN2003 Board',
      category: 'Drivers',
      description: 'Standalone blue ULN2003APG 4-channel Darlington sink driver board with phase LEDs A-D, 5-12 V power header + jumper, and 5-pin JST XH output header.',
      massGrams: 6.0,
      unitPriceUsd: 1.2,
      idleCurrentMa: 5,
      peakCurrentMa: 500,
      sizeCm: boardSize(ULN2003_ARRAY, 1.3),
      defaultColor: '#1d55b0',
    },
    [
      ...modulePins(ULN2003_ARRAY, {
        IN1: P('motor_in', 5.5, 'IN1 (Channel A)'),
        IN2: P('motor_in', 5.5, 'IN2 (Channel B)'),
        IN3: P('motor_in', 5.5, 'IN3 (Channel C)'),
        IN4: P('motor_in', 5.5, 'IN4 (Channel D)'),
        GND: { ...GND, label: 'GND (-)' },
        VCC: P('power_in', 12, 'VCC (+ 5-12 V)'),
      }),
      ...ULN2003_JST.pins.map(([id, label], i) => ({
        id,
        label,
        role: (id === 'COM' ? 'power_out' : 'motor_out') as 'power_out' | 'motor_out',
        localPos: uln2003JstTip(i),
        maxVoltage: 12,
      })),
    ],
    [['VCC', 'COM']],
  ),
};
