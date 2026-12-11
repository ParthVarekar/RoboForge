import { dip, type PinOpts } from './core';

/**
 * Through-hole integrated circuits with their full datasheet pin order (pin 1 first). Supply pins are typed, so the
 * circuit check rates them; every other pin is a plain signal rated for the logic family.
 */

type Fam = { prefix: string; desc: string; o: PinOpts };
const HC: Fam = { prefix: '74HC', desc: 'high-speed CMOS, 2–6 V', o: { vmax: 6, vio: 6 } };
const LS: Fam = { prefix: '74LS', desc: 'low-power Schottky TTL, 5 V', o: { vmax: 5.5, vio: 5.5 } };
const HCT: Fam = { prefix: '74HCT', desc: 'TTL-compatible CMOS, 5 V', o: { vmax: 5.5, vio: 5.5 } };

const QUAD2 = '1A~ 1B~ 1Y~ 2A~ 2B~ 2Y~ GND 3Y~ 3A~ 3B~ 4Y~ 4A~ 4B~ VCC';
const HEX = '1A~ 1Y~ 2A~ 2Y~ 3A~ 3Y~ GND 4Y~ 4A~ 5Y~ 5A~ 6Y~ 6A~ VCC';
const TRIPLE3 = '1A~ 1B~ 2A~ 2B~ 2C~ 2Y~ GND 3Y~ 3A~ 3B~ 3C~ 1Y~ 1C~ VCC';
const DUAL4 = '1A~ 1B~ NC~ 1C~ 1D~ 1Y~ GND 2Y~ 2A~ 2B~ NC~ 2C~ 2D~ VCC';

const LOGIC: Array<[string, string, string, string[]?]> = [
  ['00', 'Quad 2-input NAND gate', QUAD2, ['nand gate']],
  ['02', 'Quad 2-input NOR gate', '1Y~ 1A~ 1B~ 2Y~ 2A~ 2B~ GND 3A~ 3B~ 3Y~ 4A~ 4B~ 4Y~ VCC', ['nor gate']],
  ['04', 'Hex inverter', HEX, ['not gate', 'inverter ic']],
  ['08', 'Quad 2-input AND gate', QUAD2, ['and gate']],
  ['10', 'Triple 3-input NAND gate', TRIPLE3],
  ['11', 'Triple 3-input AND gate', TRIPLE3],
  ['14', 'Hex Schmitt-trigger inverter', HEX, ['schmitt trigger']],
  ['20', 'Dual 4-input NAND gate', DUAL4],
  ['21', 'Dual 4-input AND gate', DUAL4],
  ['27', 'Triple 3-input NOR gate', TRIPLE3],
  ['32', 'Quad 2-input OR gate', QUAD2, ['or gate']],
  ['86', 'Quad 2-input XOR gate', QUAD2, ['xor gate']],
  ['132', 'Quad 2-input Schmitt NAND gate', QUAD2],
  ['125', 'Quad 3-state buffer (active-low enable)', '1OE~ 1A~ 1Y~ 2OE~ 2A~ 2Y~ GND 3Y~ 3A~ 3OE~ 4Y~ 4A~ 4OE~ VCC'],
  ['126', 'Quad 3-state buffer (active-high enable)', '1OE~ 1A~ 1Y~ 2OE~ 2A~ 2Y~ GND 3Y~ 3A~ 3OE~ 4Y~ 4A~ 4OE~ VCC'],
  ['74', 'Dual D flip-flop with set and reset', '1CLR~ 1D~ 1CLK~ 1PRE~ 1Q~ 1Q_N~ GND 2Q_N~ 2Q~ 2PRE~ 2CLK~ 2D~ 2CLR~ VCC', ['d flip flop']],
  ['393', 'Dual 4-bit binary counter', '1CLK~ 1CLR~ 1QA~ 1QB~ 1QC~ 1QD~ GND 2QD~ 2QC~ 2QB~ 2QA~ 2CLR~ 2CLK~ VCC'],
  ['164', '8-bit serial-in parallel-out shift register', '1A~ 1B~ QA~ QB~ QC~ QD~ GND CLK~ CLR~ QE~ QF~ QG~ QH~ VCC'],
  ['138', '3-to-8 line decoder/demultiplexer', 'A~ B~ C~ G2A~ G2B~ G1~ Y7~ GND Y6~ Y5~ Y4~ Y3~ Y2~ Y1~ Y0~ VCC', ['3 to 8 decoder']],
  ['139', 'Dual 2-to-4 line decoder', '1G~ 1A~ 1B~ 1Y0~ 1Y1~ 1Y2~ 1Y3~ GND 2Y3~ 2Y2~ 2Y1~ 2Y0~ 2B~ 2A~ 2G~ VCC'],
  ['151', '8-input multiplexer', 'D3~ D2~ D1~ D0~ Y~ W~ G~ GND C~ B~ A~ D7~ D6~ D5~ D4~ VCC'],
  ['153', 'Dual 4-input multiplexer', '1G~ B~ 1C3~ 1C2~ 1C1~ 1C0~ 1Y~ GND 2Y~ 2C0~ 2C1~ 2C2~ 2C3~ A~ 2G~ VCC'],
  ['157', 'Quad 2-input multiplexer', 'S~ 1I0~ 1I1~ 1Y~ 2I0~ 2I1~ 2Y~ GND 3Y~ 3I1~ 3I0~ 4Y~ 4I1~ 4I0~ E~ VCC'],
  ['161', 'Synchronous 4-bit binary counter', 'CLR~ CLK~ A~ B~ C~ D~ ENP~ GND LOAD~ ENT~ QD~ QC~ QB~ QA~ RCO~ VCC'],
  ['163', 'Synchronous 4-bit binary counter (sync clear)', 'CLR~ CLK~ A~ B~ C~ D~ ENP~ GND LOAD~ ENT~ QD~ QC~ QB~ QA~ RCO~ VCC'],
  ['165', '8-bit parallel-in serial-out shift register', 'SH_LD~ CLK~ E~ F~ G~ H~ QH_N~ GND QH~ SER~ A~ B~ C~ D~ CLK_INH~ VCC', ['piso shift register']],
  ['166', '8-bit parallel-in serial-out shift register (sync load)', 'SER~ A~ B~ C~ D~ CLK_INH~ CLK~ GND CLR~ E~ F~ G~ QH~ H~ SH_LD~ VCC'],
  ['595', '8-bit shift register with output latches', 'QB~ QC~ QD~ QE~ QF~ QG~ QH~ GND QH_S~ SRCLR~ SRCLK~ RCLK~ OE~ SER~ QA~ VCC', ['595 shift register', 'sipo shift register']],
  ['193', 'Synchronous 4-bit up/down counter', 'B~ QB~ QA~ DOWN~ UP~ QC~ QD~ GND D~ C~ LOAD~ CO~ BO~ CLR~ A~ VCC'],
  ['283', '4-bit binary full adder', 'S2~ B2~ A2~ S1~ A1~ B1~ CIN~ GND COUT~ S4~ B4~ A4~ S3~ A3~ B3~ VCC', ['full adder']],
  ['244', 'Octal 3-state buffer/line driver', '1OE~ 1A1~ 2Y4~ 1A2~ 2Y3~ 1A3~ 2Y2~ 1A4~ 2Y1~ GND 2A1~ 1Y4~ 2A2~ 1Y3~ 2A3~ 1Y2~ 2A4~ 1Y1~ 2OE~ VCC'],
  ['245', 'Octal bus transceiver', 'DIR~ A1~ A2~ A3~ A4~ A5~ A6~ A7~ A8~ GND B8~ B7~ B6~ B5~ B4~ B3~ B2~ B1~ OE~ VCC', ['bus transceiver']],
  ['273', 'Octal D flip-flop with clear', 'CLR~ 1Q~ 1D~ 2D~ 2Q~ 3Q~ 3D~ 4D~ 4Q~ GND CLK~ 5Q~ 5D~ 6D~ 6Q~ 7Q~ 7D~ 8D~ 8Q~ VCC'],
  ['373', 'Octal transparent D latch, 3-state', 'OE~ 1Q~ 1D~ 2D~ 2Q~ 3Q~ 3D~ 4D~ 4Q~ GND LE~ 5Q~ 5D~ 6D~ 6Q~ 7Q~ 7D~ 8D~ 8Q~ VCC'],
  ['374', 'Octal D flip-flop, 3-state', 'OE~ 1Q~ 1D~ 2D~ 2Q~ 3Q~ 3D~ 4D~ 4Q~ GND CLK~ 5Q~ 5D~ 6D~ 6Q~ 7Q~ 7D~ 8D~ 8Q~ VCC'],
  ['541', 'Octal buffer/line driver, 3-state', 'OE1~ A1~ A2~ A3~ A4~ A5~ A6~ A7~ A8~ GND Y8~ Y7~ Y6~ Y5~ Y4~ Y3~ Y2~ Y1~ OE2~ VCC'],
  ['573', 'Octal transparent D latch, 3-state (flow-through)', 'OE~ D1~ D2~ D3~ D4~ D5~ D6~ D7~ D8~ GND LE~ Q8~ Q7~ Q6~ Q5~ Q4~ Q3~ Q2~ Q1~ VCC'],
  ['574', 'Octal D flip-flop, 3-state (flow-through)', 'OE~ D1~ D2~ D3~ D4~ D5~ D6~ D7~ D8~ GND CLK~ Q8~ Q7~ Q6~ Q5~ Q4~ Q3~ Q2~ Q1~ VCC'],
  ['4017', 'Decade counter with 10 decoded outputs', 'Q5~ Q1~ Q0~ Q2~ Q6~ Q7~ Q3~ GND Q8~ Q4~ Q9~ CO~ CLK_INH~ CLK~ RST~ VCC'],
  ['4040', '12-stage binary ripple counter', 'Q12~ Q6~ Q5~ Q7~ Q4~ Q3~ Q2~ GND Q1~ CLK~ RST~ Q9~ Q8~ Q10~ Q11~ VCC'],
  ['4051', '8-channel analog multiplexer', 'Y4~ Y6~ Z~ Y7~ Y5~ E~ VEE~ GND S2~ S1~ S0~ Y3~ Y0~ Y1~ Y2~ VCC', ['analog multiplexer']],
  ['4052', 'Dual 4-channel analog multiplexer', '2Y0~ 2Y2~ 2Z~ 2Y3~ 2Y1~ E~ VEE~ GND S1~ S0~ 1Y3~ 1Y0~ 1Z~ 1Y1~ 1Y2~ VCC'],
  ['4053', 'Triple 2-channel analog multiplexer', 'Y1~ Y0~ Z1~ Z~ Z0~ E~ VEE~ GND S3~ S2~ S1~ X0~ X1~ X~ Y~ VCC'],
  ['4060', '14-stage counter with oscillator', 'Q12~ Q13~ Q14~ Q6~ Q5~ Q7~ Q4~ GND PHI_O~ PHI_O_N~ PHI_I~ MR~ Q9~ Q8~ Q10~ VCC'],
  ['4066', 'Quad bilateral analog switch', '1Y~ 1Z~ 2Z~ 2Y~ 2E~ 3E~ GND 3Y~ 3Z~ 4Z~ 4Y~ 4E~ 1E~ VCC', ['analog switch']],
  ['4067', '16-channel analog multiplexer', 'COM~ I7~ I6~ I5~ I4~ I3~ I2~ I1~ I0~ S0~ S1~ GND S3~ S2~ E~ I15~ I14~ I13~ I12~ I11~ I10~ I9~ I8~ VCC'],
  ['4511', 'BCD to 7-segment latch/decoder/driver', 'B~ C~ LT~ BI~ LE~ D~ A~ GND SEG_E~ SEG_D~ SEG_C~ SEG_B~ SEG_A~ SEG_G~ SEG_F~ VCC'],
];

const CMOS: Array<[string, string, string, string[]?]> = [
  ['4001', 'Quad 2-input NOR gate', '1A~ 1B~ 1Y~ 2Y~ 2A~ 2B~ VSS 3A~ 3B~ 3Y~ 4Y~ 4A~ 4B~ VDD'],
  ['4011', 'Quad 2-input NAND gate', '1A~ 1B~ 1Y~ 2Y~ 2A~ 2B~ VSS 3A~ 3B~ 3Y~ 4Y~ 4A~ 4B~ VDD'],
  ['4071', 'Quad 2-input OR gate', '1A~ 1B~ 1Y~ 2Y~ 2A~ 2B~ VSS 3A~ 3B~ 3Y~ 4Y~ 4A~ 4B~ VDD'],
  ['4081', 'Quad 2-input AND gate', '1A~ 1B~ 1Y~ 2Y~ 2A~ 2B~ VSS 3A~ 3B~ 3Y~ 4Y~ 4A~ 4B~ VDD'],
  ['4070', 'Quad 2-input XOR gate', '1A~ 1B~ 1Y~ 2Y~ 2A~ 2B~ VSS 3A~ 3B~ 3Y~ 4Y~ 4A~ 4B~ VDD'],
  ['4093', 'Quad 2-input Schmitt NAND gate', '1A~ 1B~ 1Y~ 2Y~ 2A~ 2B~ VSS 3A~ 3B~ 3Y~ 4Y~ 4A~ 4B~ VDD'],
  ['4069', 'Hex inverter', '1A~ 1Y~ 2A~ 2Y~ 3A~ 3Y~ VSS 4Y~ 4A~ 5Y~ 5A~ 6Y~ 6A~ VDD'],
  ['4013', 'Dual D flip-flop', 'Q1~ Q1_N~ CLK1~ RST1~ D1~ SET1~ VSS SET2~ D2~ RST2~ CLK2~ Q2_N~ Q2~ VDD'],
  ['4027', 'Dual JK flip-flop', 'Q2~ Q2_N~ CLK2~ RST2~ K2~ J2~ SET2~ VSS SET1~ J1~ K1~ RST1~ CLK1~ Q1_N~ Q1~ VDD', ['jk flip flop']],
  ['4017', 'Decade counter/divider with 10 decoded outputs', 'Q5~ Q1~ Q0~ Q2~ Q6~ Q7~ Q3~ VSS Q8~ Q4~ Q9~ CO~ CLK_INH~ CLK~ RST~ VDD', ['4017', 'decade counter', 'cd4017 counter']],
  ['4040', '12-stage binary ripple counter', 'Q12~ Q6~ Q5~ Q7~ Q4~ Q3~ Q2~ VSS Q1~ CLK~ RST~ Q9~ Q8~ Q10~ Q11~ VDD'],
  ['4060', '14-stage ripple counter with oscillator', 'Q12~ Q13~ Q14~ Q6~ Q5~ Q7~ Q4~ VSS PHI_O~ PHI_O_N~ PHI_I~ MR~ Q9~ Q8~ Q10~ VDD'],
  ['4066', 'Quad bilateral switch', '1IO~ 1OI~ 2OI~ 2IO~ 2CTL~ 3CTL~ VSS 3IO~ 3OI~ 4OI~ 4IO~ 4CTL~ 1CTL~ VDD'],
  ['4049', 'Hex inverting buffer', 'VDD 1Y~ 1A~ 2Y~ 2A~ 3Y~ 3A~ VSS 4A~ 4Y~ 5A~ 5Y~ NC~ 6A~ 6Y~ NC~'],
  ['4050', 'Hex non-inverting buffer / level shifter', 'VDD 1Y~ 1A~ 2Y~ 2A~ 3Y~ 3A~ VSS 4A~ 4Y~ 5A~ 5Y~ NC~ 6A~ 6Y~ NC~'],
  ['4051', '8-channel analog multiplexer', 'CH4~ CH6~ COM~ CH7~ CH5~ INH~ VEE~ VSS C~ B~ A~ CH3~ CH0~ CH1~ CH2~ VDD'],
  ['4052', 'Dual 4-channel analog multiplexer', 'Y0~ Y2~ Y_COM~ Y3~ Y1~ INH~ VEE~ VSS B~ A~ X3~ X0~ X_COM~ X1~ X2~ VDD'],
  ['4053', 'Triple 2-channel analog multiplexer', 'BY~ BX~ CY~ C_COM~ CX~ INH~ VEE~ VSS C~ B~ A~ AX~ AY~ A_COM~ B_COM~ VDD'],
  ['4511', 'BCD to 7-segment latch/decoder/driver', 'B~ C~ LT~ BI~ LE~ D~ A~ VSS SEG_E~ SEG_D~ SEG_C~ SEG_B~ SEG_A~ SEG_G~ SEG_F~ VDD', ['bcd to 7 segment']],
];

/** Analog, mixed-signal, interface, driver, memory and controller ICs: [id, name, description, pins, options, aliases]. */
const OTHER: Array<[string, string, string, string, PinOpts & { wide?: boolean }, string[]?]> = [
  // timers and op-amps
  ['LM555CN', 'LM555 Timer', 'Bipolar 555 timer, 4.5–16 V', 'GND TRIG~ OUT~ RESET~ CONT~ THRES~ DISCH~ VCC', { vmax: 16, vio: 16 }, ['lm555']],
  ['ICM7555', 'ICM7555 CMOS Timer', 'Low-power CMOS 555 timer, 2–18 V', 'GND TRIG~ OUT~ RESET~ CONT~ THRES~ DISCH~ VCC', { vmax: 18, vio: 18 }, ['7555', 'cmos 555']],
  ['NE556N', 'NE556 Dual Timer', 'Two 555 timers in one package, 4.5–16 V', 'DISCH1~ THRES1~ CONT1~ RESET1~ OUT1~ TRIG1~ GND TRIG2~ OUT2~ RESET2~ CONT2~ THRES2~ DISCH2~ VCC', { vmax: 16, vio: 16 }, ['ne556', '556 timer', 'dual timer']],
  ['UA741CP', 'µA741 Op Amp', 'General-purpose single op amp, ±18 V', 'OFFSET_N1~ IN_MINUS~ IN_PLUS~ V_MINUS~ OFFSET_N2~ OUT~ V_PLUS~ NC~', { vio: 36 }, ['741', 'lm741', 'ua741', 'op amp', 'opamp', 'operational amplifier']],
  ['TL071CP', 'TL071 JFET-Input Op Amp', 'Low-noise JFET-input single op amp', 'OFFSET_N1~ IN_MINUS~ IN_PLUS~ VCC_MINUS~ OFFSET_N2~ OUT~ VCC_PLUS~ NC~', { vio: 36 }, ['tl071']],
  ['TL081CP', 'TL081 JFET-Input Op Amp', 'JFET-input single op amp', 'OFFSET_N1~ IN_MINUS~ IN_PLUS~ VCC_MINUS~ OFFSET_N2~ OUT~ VCC_PLUS~ NC~', { vio: 36 }, ['tl081']],
  ['OP07CP', 'OP07 Precision Op Amp', 'Ultra-low-offset precision op amp', 'VOS_TRIM1~ IN_MINUS~ IN_PLUS~ V_MINUS~ NC~ OUT~ V_PLUS~ VOS_TRIM2~', { vio: 44 }, ['op07']],
  ['CA3140E', 'CA3140 BiMOS Op Amp', 'MOSFET-input op amp, single-supply capable', 'OFFSET_N1~ IN_MINUS~ IN_PLUS~ V_MINUS~ OFFSET_N2~ OUT~ V_PLUS~ STROBE~', { vio: 36 }, ['ca3140']],
  ['TL072CP', 'TL072 Dual JFET Op Amp', 'Low-noise dual JFET-input op amp for audio', 'OUT1~ IN1_MINUS~ IN1_PLUS~ VCC_MINUS~ IN2_PLUS~ IN2_MINUS~ OUT2~ VCC_PLUS~', { vio: 36 }, ['tl072']],
  ['TL082CP', 'TL082 Dual JFET Op Amp', 'Dual JFET-input op amp', 'OUT1~ IN1_MINUS~ IN1_PLUS~ VCC_MINUS~ IN2_PLUS~ IN2_MINUS~ OUT2~ VCC_PLUS~', { vio: 36 }, ['tl082']],
  ['NE5532P', 'NE5532 Dual Low-Noise Op Amp', 'Dual low-noise audio op amp', 'OUT1~ IN1_MINUS~ IN1_PLUS~ VCC_MINUS~ IN2_PLUS~ IN2_MINUS~ OUT2~ VCC_PLUS~', { vio: 44 }, ['ne5532', '5532']],
  ['LM2904P', 'LM2904 Dual Op Amp', 'Dual single-supply op amp, 3–26 V', 'OUT1~ IN1_MINUS~ IN1_PLUS~ GND IN2_PLUS~ IN2_MINUS~ OUT2~ VCC', { vmax: 26, vio: 26 }, ['lm2904']],
  ['MCP6002', 'MCP6002 Rail-to-Rail Dual Op Amp', 'Dual 1 MHz rail-to-rail CMOS op amp, 1.8–6 V', 'OUT1~ IN1_MINUS~ IN1_PLUS~ VSS IN2_PLUS~ IN2_MINUS~ OUT2~ VDD', { vmax: 6, vio: 6 }, ['mcp6002', 'rail to rail op amp']],
  ['RC4558P', 'RC4558 Dual Op Amp', 'Dual general-purpose op amp', 'OUT1~ IN1_MINUS~ IN1_PLUS~ VCC_MINUS~ IN2_PLUS~ IN2_MINUS~ OUT2~ VCC_PLUS~', { vio: 36 }, ['4558', 'jrc4558']],
  ['LM833N', 'LM833 Dual Audio Op Amp', 'Dual low-noise audio op amp', 'OUT1~ IN1_MINUS~ IN1_PLUS~ V_MINUS~ IN2_PLUS~ IN2_MINUS~ OUT2~ V_PLUS~', { vio: 36 }, ['lm833']],
  ['LM324N', 'LM324 Quad Op Amp', 'Quad single-supply op amp, 3–32 V', 'OUT1~ IN1_MINUS~ IN1_PLUS~ VCC IN2_PLUS~ IN2_MINUS~ OUT2~ OUT3~ IN3_MINUS~ IN3_PLUS~ GND IN4_PLUS~ IN4_MINUS~ OUT4~', { vmax: 32, vio: 32 }, ['lm324', 'quad op amp']],
  ['TL074CN', 'TL074 Quad JFET Op Amp', 'Quad low-noise JFET-input op amp', 'OUT1~ IN1_MINUS~ IN1_PLUS~ VCC_PLUS~ IN2_PLUS~ IN2_MINUS~ OUT2~ OUT3~ IN3_MINUS~ IN3_PLUS~ VCC_MINUS~ IN4_PLUS~ IN4_MINUS~ OUT4~', { vio: 36 }, ['tl074']],
  ['TL084CN', 'TL084 Quad JFET Op Amp', 'Quad JFET-input op amp', 'OUT1~ IN1_MINUS~ IN1_PLUS~ VCC_PLUS~ IN2_PLUS~ IN2_MINUS~ OUT2~ OUT3~ IN3_MINUS~ IN3_PLUS~ VCC_MINUS~ IN4_PLUS~ IN4_MINUS~ OUT4~', { vio: 36 }, ['tl084']],
  ['LM393P', 'LM393 Dual Comparator', 'Dual open-collector voltage comparator, 2–36 V', 'OUT1~ IN1_MINUS~ IN1_PLUS~ GND IN2_PLUS~ IN2_MINUS~ OUT2~ VCC', { vmax: 36, vio: 36 }, ['lm393', 'comparator']],
  ['LM2903P', 'LM2903 Dual Comparator', 'Dual comparator, automotive range', 'OUT1~ IN1_MINUS~ IN1_PLUS~ GND IN2_PLUS~ IN2_MINUS~ OUT2~ VCC', { vmax: 36, vio: 36 }, ['lm2903']],
  ['LM311P', 'LM311 Comparator', 'Single high-speed comparator with strobe', 'GND IN_PLUS~ IN_MINUS~ V_MINUS~ BALANCE~ BAL_STROBE~ OUT~ V_PLUS~', { vio: 36 }, ['lm311']],
  ['LM339N', 'LM339 Quad Comparator', 'Quad open-collector comparator, 2–36 V', 'OUT2~ OUT1~ VCC IN1_MINUS~ IN1_PLUS~ IN2_MINUS~ IN2_PLUS~ IN3_MINUS~ IN3_PLUS~ IN4_MINUS~ IN4_PLUS~ GND OUT4~ OUT3~', { vmax: 36, vio: 36 }, ['lm339', 'quad comparator']],
  ['LM386N-1', 'LM386 Audio Power Amplifier', 'Low-voltage 0.3 W audio amplifier, 4–12 V, gain 20–200', 'GAIN1~ IN_MINUS~ IN_PLUS~ GND VOUT~ VS BYPASS~ GAIN8~', { vmax: 12, vio: 12 }, ['lm386', 'audio amplifier ic']],
  ['LM567CN', 'LM567 Tone Decoder', 'Phase-locked-loop tone decoder', 'OUT_FILTER~ LOOP_FILTER~ INPUT~ VCC TIMING_R~ TIMING_C~ GND OUTPUT~', { vmax: 9, vio: 9 }, ['lm567', 'tone decoder']],
  ['LM3914N', 'LM3914 Dot/Bar Display Driver', 'Drives 10 LEDs as a linear bar or dot meter', 'LED1~ V_MINUS~ V_PLUS<25 RLO~ SIG~ RHI~ REF_OUT~ REF_ADJ~ MODE~ LED10~ LED9~ LED8~ LED7~ LED6~ LED5~ LED4~ LED3~ LED2~', { vio: 25 }, ['lm3914', 'bar graph driver', 'vu meter ic']],
  ['LM3915N', 'LM3915 Log Dot/Bar Display Driver', 'Drives 10 LEDs on a 3 dB/step log scale', 'LED1~ V_MINUS~ V_PLUS<25 RLO~ SIG~ RHI~ REF_OUT~ REF_ADJ~ MODE~ LED10~ LED9~ LED8~ LED7~ LED6~ LED5~ LED4~ LED3~ LED2~', { vio: 25 }, ['lm3915']],
  // power
  ['MC34063AP', 'MC34063 DC-DC Converter Controller', 'Buck/boost/inverting switching regulator, 1.5 A switch, 3–40 V', 'SW_C~ SW_E~ TC~ GND CII~ VCC IPK~ DRC~', { vmax: 40, vio: 40 }, ['mc34063', '34063']],
  ['TL494CN', 'TL494 PWM Controller', 'Dual-output PWM control circuit for SMPS', '1IN_PLUS~ 1IN_MINUS~ FEEDBACK~ DTC~ CT~ RT~ GND C1~ E1~ E2~ C2~ VCC OUTPUT_CTRL~ REF~ 2IN_MINUS~ 2IN_PLUS~', { vmax: 41, vio: 41 }, ['tl494', 'pwm controller']],
  ['SG3525AN', 'SG3525 PWM Controller', 'Push-pull PWM controller for inverters', 'INV~ NI~ SYNC~ OSC_OUT~ CT~ RT~ DISCHARGE~ SOFT_START~ COMP~ SHUTDOWN~ OUT_A~ GND VC~ OUT_B~ VCC VREF~', { vmax: 35, vio: 35 }, ['sg3525', '3525']],
  ['UC3842', 'UC3842 Current-Mode PWM Controller', 'Off-line flyback PWM controller', 'COMP~ VFB~ ISENSE~ RT_CT~ GND OUTPUT~ VCC VREF~', { vmax: 30, vio: 30 }, ['uc3842', 'uc3843']],
  ['IR2104', 'IR2104 Half-Bridge Gate Driver', 'High- and low-side MOSFET driver, 600 V bootstrap', 'VCC IN~ SD~ COM LO~ VS_HS~ HO~ VB~', { vmax: 20, vio: 20 }, ['ir2104', 'half bridge driver']],
  ['IR2110', 'IR2110 High/Low-Side Gate Driver', 'Dual-channel MOSFET/IGBT driver, 500 V, 2 A', 'LO~ COM VCC<20 NC~ VS_HS~ VB~ HO~ NC~ VDD<20 HIN~ SD~ LIN~ VSS NC~', { vio: 20 }, ['ir2110', 'mosfet driver']],
  ['TC4427', 'TC4427 Dual MOSFET Driver', 'Dual non-inverting 1.5 A low-side MOSFET driver', 'NC~ IN_A~ GND IN_B~ OUT_B~ VDD OUT_A~ NC~', { vmax: 18, vio: 18 }, ['tc4427', 'tc4426']],
  ['L9110', 'L9110 Motor Driver IC', 'Single-channel H-bridge, 800 mA, 2.5–12 V', 'OA~ VCC VCC OB~ GND IA~ IB~ GND', { vmax: 12, vio: 12 }, ['l9110 ic']],
  ['L293D', 'L293D Quad Half-H Motor Driver', 'Dual H-bridge, 600 mA per channel, 4.5–36 V, with clamp diodes', 'EN12~ 1A~ 1Y~ GND GND 2Y~ 2A~ VCC2<36 EN34~ 3A~ 3Y~ GND GND 4Y~ 4A~ VCC1<7', { vio: 7 }, ['l293d', 'l293', 'h bridge ic']],
  ['ULN2003A', 'ULN2003A Darlington Array', 'Seven 500 mA, 50 V Darlington sinks with clamp diodes', 'IN1~ IN2~ IN3~ IN4~ IN5~ IN6~ IN7~ GND COM~ OUT7~ OUT6~ OUT5~ OUT4~ OUT3~ OUT2~ OUT1~', { vio: 30 }, ['uln2003', 'uln2003 ic', 'darlington array']],
  ['ULN2803A', 'ULN2803A Darlington Array', 'Eight 500 mA, 50 V Darlington sinks with clamp diodes', 'IN1~ IN2~ IN3~ IN4~ IN5~ IN6~ IN7~ IN8~ GND COM~ OUT8~ OUT7~ OUT6~ OUT5~ OUT4~ OUT3~ OUT2~ OUT1~', { vio: 30 }, ['uln2803']],
  // interface, conversion, memory
  ['MAX232', 'MAX232 RS-232 Transceiver', 'Dual RS-232 driver/receiver with charge pump, 5 V', 'C1_PLUS~ VS_PLUS~ C1_MINUS~ C2_PLUS~ C2_MINUS~ VS_MINUS~ T2OUT~ R2IN~ R2OUT~ T2IN~ T1IN~ R1OUT~ R1IN~ T1OUT~ GND VCC', { vmax: 5.5, vio: 15 }, ['max232', 'rs232 ic']],
  ['MAX485', 'MAX485 RS-485 Transceiver (DIP)', 'Half-duplex RS-485/RS-422 transceiver, 5 V', 'RO~ RE~ DE~ DI~ GND A~ B~ VCC', { vmax: 5.5, vio: 5.5 }, ['max485 chip']],
  ['MCP3008', 'MCP3008 8-Channel 10-bit ADC', 'SPI analog-to-digital converter, 8 inputs, 2.7–5.5 V', 'CH0~ CH1~ CH2~ CH3~ CH4~ CH5~ CH6~ CH7~ DGND CS~ DIN~ DOUT~ CLK~ AGND VREF~ VDD', { vmax: 5.5, vio: 5.5 }, ['mcp3008', 'spi adc']],
  ['MCP3208', 'MCP3208 8-Channel 12-bit ADC', 'SPI ADC, 8 inputs, 12-bit', 'CH0~ CH1~ CH2~ CH3~ CH4~ CH5~ CH6~ CH7~ DGND CS~ DIN~ DOUT~ CLK~ AGND VREF~ VDD', { vmax: 5.5, vio: 5.5 }, ['mcp3208']],
  ['MCP3004', 'MCP3004 4-Channel 10-bit ADC', 'SPI ADC, 4 inputs', 'CH0~ CH1~ CH2~ CH3~ NC~ NC~ DGND CS~ DIN~ DOUT~ CLK~ AGND VREF~ VDD', { vmax: 5.5, vio: 5.5 }, ['mcp3004']],
  ['MCP3002', 'MCP3002 2-Channel 10-bit ADC', 'SPI ADC, 2 inputs', 'CS~ CH0~ CH1~ VSS DIN~ DOUT~ CLK~ VDD', { vmax: 5.5, vio: 5.5 }, ['mcp3002']],
  ['MCP4921', 'MCP4921 12-bit DAC', 'Single-channel SPI digital-to-analog converter', 'VDD CS~ SCK~ SDI~ LDAC~ VREFA~ AVSS VOUTA~', { vmax: 5.5, vio: 5.5 }, ['mcp4921', 'spi dac']],
  ['MCP41010', 'MCP41010 Digital Potentiometer 10 kΩ', '256-step SPI digital potentiometer', 'CS~ SCK~ SI~ VSS PA0~ PW0~ PB0~ VDD', { vmax: 5.5, vio: 5.5 }, ['mcp41010', 'digital potentiometer']],
  ['MCP4131', 'MCP4131 Digital Potentiometer', '7-bit SPI digital potentiometer', 'CS~ SCK~ SDI_SDO~ VSS P0A~ P0W~ P0B~ VDD', { vmax: 5.5, vio: 5.5 }, ['mcp4131']],
  ['X9C103P', 'X9C103 Digital Potentiometer 10 kΩ', '100-tap up/down digital potentiometer', 'INC~ U_D~ VH~ VSS VW~ VL~ CS~ VCC', { vmax: 5.5, vio: 5.5 }, ['x9c103', 'x9c104']],
  ['ADC0804', 'ADC0804 8-bit ADC', 'Parallel-output 8-bit analog-to-digital converter', 'CS~ RD~ WR~ CLK_IN~ INTR~ VIN_PLUS~ VIN_MINUS~ AGND VREF_2~ DGND DB7~ DB6~ DB5~ DB4~ DB3~ DB2~ DB1~ DB0~ CLK_R~ VCC', { vmax: 6.5, vio: 6.5 }, ['adc0804']],
  ['MCP23017', 'MCP23017 16-bit I2C I/O Expander', '16 GPIO over I2C, 1.8–5.5 V', 'GPB0~ GPB1~ GPB2~ GPB3~ GPB4~ GPB5~ GPB6~ GPB7~ VDD VSS NC~ SCL SDA NC~ A0~ A1~ A2~ RESET~ INTB~ INTA~ GPA0~ GPA1~ GPA2~ GPA3~ GPA4~ GPA5~ GPA6~ GPA7~', { vmax: 5.5, vio: 5.5 }, ['mcp23017', 'io expander']],
  ['MCP23S17', 'MCP23S17 16-bit SPI I/O Expander', '16 GPIO over SPI', 'GPB0~ GPB1~ GPB2~ GPB3~ GPB4~ GPB5~ GPB6~ GPB7~ VDD VSS CS~ SCK~ SI~ SO~ A0~ A1~ A2~ RESET~ INTB~ INTA~ GPA0~ GPA1~ GPA2~ GPA3~ GPA4~ GPA5~ GPA6~ GPA7~', { vmax: 5.5, vio: 5.5 }, ['mcp23s17']],
  ['PCF8574P', 'PCF8574 8-bit I2C I/O Expander (DIP)', 'Quasi-bidirectional 8-bit I/O over I2C', 'A0~ A1~ A2~ P0~ P1~ P2~ P3~ VSS P4~ P5~ P6~ P7~ INT~ SCL SDA VDD', { vmax: 6, vio: 6 }, ['pcf8574 chip']],
  ['PCF8591P', 'PCF8591 I2C ADC/DAC', '4-channel 8-bit ADC and one DAC over I2C', 'AIN0~ AIN1~ AIN2~ AIN3~ A0~ A1~ A2~ VSS SDA SCL OSC~ EXT~ AGND VREF~ AOUT~ VDD', { vmax: 6, vio: 6 }, ['pcf8591 chip']],
  ['MAX7219CNG', 'MAX7219 LED Display Driver', 'Serial 8-digit 7-segment / 64-LED matrix driver', 'DIN~ DIG0~ DIG4~ GND DIG6~ DIG2~ DIG3~ DIG7~ GND DIG5~ DIG1~ LOAD~ CLK~ SEG_A~ SEG_F~ SEG_B~ SEG_G~ ISET~ V_PLUS<6 SEG_C~ SEG_E~ SEG_DP~ SEG_D~ DOUT~', { vio: 6 }, ['max7219 chip', 'max7219 ic']],
  ['DS1307', 'DS1307 Real-Time Clock (DIP)', 'I2C real-time clock with 56 bytes of RAM, needs a 32.768 kHz crystal and coin cell', 'X1~ X2~ VBAT~ GND SDA SCL SQW_OUT~ VCC', { vmax: 5.5, vio: 5.5 }, ['ds1307 chip', 'rtc chip']],
  ['24LC256', '24LC256 I2C EEPROM 256 Kbit', 'Serial EEPROM, 32 KB, I2C up to 400 kHz', 'A0~ A1~ A2~ VSS SDA SCL WP~ VCC', { vmax: 5.5, vio: 5.5 }, ['24lc256', '24c256', 'i2c eeprom', 'eeprom']],
  ['AT24C02', 'AT24C02 I2C EEPROM 2 Kbit', 'Serial EEPROM, 256 bytes', 'A0~ A1~ A2~ GND SDA SCL WP~ VCC', { vmax: 5.5, vio: 5.5 }, ['24c02', 'at24c02']],
  ['AT24C32', 'AT24C32 I2C EEPROM 32 Kbit', 'Serial EEPROM, 4 KB', 'A0~ A1~ A2~ GND SDA SCL WP~ VCC', { vmax: 5.5, vio: 5.5 }, ['24c32', 'at24c32']],
  ['AT24C512', 'AT24C512 I2C EEPROM 512 Kbit', 'Serial EEPROM, 64 KB', 'A0~ A1~ A2~ GND SDA SCL WP~ VCC', { vmax: 5.5, vio: 5.5 }, ['24c512']],
  ['25LC256', '25LC256 SPI EEPROM 256 Kbit', 'Serial SPI EEPROM, 32 KB', 'CS~ SO~ WP~ VSS SI~ SCK~ HOLD~ VCC', { vmax: 5.5, vio: 5.5 }, ['25lc256', 'spi eeprom']],
  ['93C46', '93C46 Microwire EEPROM 1 Kbit', 'Three-wire serial EEPROM', 'CS~ SK~ DI~ DO~ GND ORG~ NC~ VCC', { vmax: 5.5, vio: 5.5 }, ['93c46']],
  ['W25Q32FVDIG', 'W25Q32 SPI Flash 32 Mbit (DIP-8)', '4 MB serial NOR flash, 3.3 V', 'CS~ DO~ WP~ GND DI~ CLK~ HOLD~ VCC', { vmax: 3.6, vio: 3.6 }, ['w25q32', 'spi flash']],
  ['HT12E', 'HT12E Remote Encoder', '12-bit encoder for 433 MHz remote links', 'A0~ A1~ A2~ A3~ A4~ A5~ A6~ A7~ VSS AD8~ AD9~ AD10~ AD11~ TE~ OSC2~ OSC1~ DOUT~ VDD', { vmax: 12, vio: 12 }, ['ht12e', 'rf encoder']],
  ['HT12D', 'HT12D Remote Decoder', '12-bit decoder for 433 MHz remote links', 'A0~ A1~ A2~ A3~ A4~ A5~ A6~ A7~ VSS D8~ D9~ D10~ D11~ DIN~ OSC2~ OSC1~ VT~ VDD', { vmax: 12, vio: 12 }, ['ht12d', 'rf decoder']],
  ['74LS47', '74LS47 BCD to 7-Segment Decoder', 'Open-collector BCD decoder/driver for common-anode displays', 'B~ C~ LT~ RBO~ RBI~ D~ A~ GND SEG_E~ SEG_D~ SEG_C~ SEG_B~ SEG_A~ SEG_G~ SEG_F~ VCC', { vmax: 5.5, vio: 5.5 }, ['7447', '74ls47']],
  // microcontrollers
  ['ATmega328P-PU', 'ATmega328P Microcontroller (DIP-28)', '8-bit AVR, 32 KB flash, 2 KB SRAM, the Arduino Uno chip, 1.8–5.5 V', 'PC6_RESET~ PD0_RXD~ PD1_TXD~ PD2~ PD3~ PD4~ VCC GND PB6_XTAL1~ PB7_XTAL2~ PD5~ PD6~ PD7~ PB0~ PB1~ PB2~ PB3_MOSI~ PB4_MISO~ PB5_SCK~ AVCC AREF~ GND PC0~ PC1~ PC2~ PC3~ PC4_SDA~ PC5_SCL~', { vmax: 5.5, vio: 5.5 }, ['atmega328p', 'atmega328', 'atmega 328', 'atmega328p pu']],
  ['ATmega8A-PU', 'ATmega8A Microcontroller (DIP-28)', '8-bit AVR, 8 KB flash', 'PC6_RESET~ PD0~ PD1~ PD2~ PD3~ PD4~ VCC GND PB6~ PB7~ PD5~ PD6~ PD7~ PB0~ PB1~ PB2~ PB3~ PB4~ PB5~ AVCC AREF~ GND PC0~ PC1~ PC2~ PC3~ PC4~ PC5~', { vmax: 5.5, vio: 5.5 }, ['atmega8', 'atmega8a']],
  ['ATmega168PA-PU', 'ATmega168PA Microcontroller (DIP-28)', '8-bit AVR, 16 KB flash', 'PC6_RESET~ PD0~ PD1~ PD2~ PD3~ PD4~ VCC GND PB6~ PB7~ PD5~ PD6~ PD7~ PB0~ PB1~ PB2~ PB3~ PB4~ PB5~ AVCC AREF~ GND PC0~ PC1~ PC2~ PC3~ PC4~ PC5~', { vmax: 5.5, vio: 5.5 }, ['atmega168']],
  ['ATmega32A-PU', 'ATmega32A Microcontroller (DIP-40)', '8-bit AVR, 32 KB flash, 32 I/O', 'PB0~ PB1~ PB2~ PB3~ PB4~ PB5_MOSI~ PB6_MISO~ PB7_SCK~ RESET~ VCC GND XTAL2~ XTAL1~ PD0~ PD1~ PD2~ PD3~ PD4~ PD5~ PD6~ PD7~ PC0_SCL~ PC1_SDA~ PC2~ PC3~ PC4~ PC5~ PC6~ PC7~ AVCC GND AREF~ PA7~ PA6~ PA5~ PA4~ PA3~ PA2~ PA1~ PA0~', { vmax: 5.5, vio: 5.5, wide: true }, ['atmega32', 'atmega32a']],
  ['ATmega16A-PU', 'ATmega16A Microcontroller (DIP-40)', '8-bit AVR, 16 KB flash, 32 I/O', 'PB0~ PB1~ PB2~ PB3~ PB4~ PB5_MOSI~ PB6_MISO~ PB7_SCK~ RESET~ VCC GND XTAL2~ XTAL1~ PD0~ PD1~ PD2~ PD3~ PD4~ PD5~ PD6~ PD7~ PC0_SCL~ PC1_SDA~ PC2~ PC3~ PC4~ PC5~ PC6~ PC7~ AVCC GND AREF~ PA7~ PA6~ PA5~ PA4~ PA3~ PA2~ PA1~ PA0~', { vmax: 5.5, vio: 5.5, wide: true }, ['atmega16']],
  ['ATmega1284P-PU', 'ATmega1284P Microcontroller (DIP-40)', '8-bit AVR, 128 KB flash, 16 KB SRAM', 'PB0~ PB1~ PB2~ PB3~ PB4~ PB5_MOSI~ PB6_MISO~ PB7_SCK~ RESET~ VCC GND XTAL2~ XTAL1~ PD0~ PD1~ PD2~ PD3~ PD4~ PD5~ PD6~ PD7~ PC0_SCL~ PC1_SDA~ PC2~ PC3~ PC4~ PC5~ PC6~ PC7~ AVCC GND AREF~ PA7~ PA6~ PA5~ PA4~ PA3~ PA2~ PA1~ PA0~', { vmax: 5.5, vio: 5.5, wide: true }, ['atmega1284p', 'atmega1284']],
  ['ATtiny13A-PU', 'ATtiny13A Microcontroller (DIP-8)', '8-bit AVR, 1 KB flash, 1.8–5.5 V', 'PB5_RESET~ PB3~ PB4~ GND PB0~ PB1~ PB2~ VCC', { vmax: 5.5, vio: 5.5 }, ['attiny13', 'attiny13a']],
  ['ATtiny84A-PU', 'ATtiny84A Microcontroller (DIP-14)', '8-bit AVR, 8 KB flash, 12 I/O', 'VCC PB0~ PB1~ PB3_RESET~ PB2~ PA7~ PA6~ PA5~ PA4~ PA3~ PA2~ PA1~ PA0~ GND', { vmax: 5.5, vio: 5.5 }, ['attiny84', 'attiny84a']],
  ['ATtiny44A-PU', 'ATtiny44A Microcontroller (DIP-14)', '8-bit AVR, 4 KB flash, 12 I/O', 'VCC PB0~ PB1~ PB3_RESET~ PB2~ PA7~ PA6~ PA5~ PA4~ PA3~ PA2~ PA1~ PA0~ GND', { vmax: 5.5, vio: 5.5 }, ['attiny44']],
  ['ATtiny2313A-PU', 'ATtiny2313A Microcontroller (DIP-20)', '8-bit AVR, 2 KB flash, UART', 'PA2_RESET~ PD0_RXD~ PD1_TXD~ PA1~ PA0~ PD2~ PD3~ PD4~ PD5~ GND PD6~ PB0~ PB1~ PB2~ PB3~ PB4~ PB5~ PB6~ PB7~ VCC', { vmax: 5.5, vio: 5.5 }, ['attiny2313']],
  ['AT89S52', 'AT89S52 8051 Microcontroller (DIP-40)', '8-bit 8051-compatible MCU, 8 KB flash, ISP', 'P1_0~ P1_1~ P1_2~ P1_3~ P1_4~ P1_5~ P1_6~ P1_7~ RST~ P3_0_RXD~ P3_1_TXD~ P3_2~ P3_3~ P3_4~ P3_5~ P3_6~ P3_7~ XTAL2~ XTAL1~ GND P2_0~ P2_1~ P2_2~ P2_3~ P2_4~ P2_5~ P2_6~ P2_7~ PSEN~ ALE~ EA~ P0_7~ P0_6~ P0_5~ P0_4~ P0_3~ P0_2~ P0_1~ P0_0~ VCC', { vmax: 5.5, vio: 5.5, wide: true }, ['at89s52', '8051', '89c51', 'at89c51', '8051 microcontroller']],
  ['AT89C2051', 'AT89C2051 8051 Microcontroller (DIP-20)', '8051-compatible MCU, 2 KB flash', 'RST~ P3_0~ P3_1~ XTAL2~ XTAL1~ P3_2~ P3_3~ P3_4~ P3_5~ GND P3_7~ P1_0~ P1_1~ P1_2~ P1_3~ P1_4~ P1_5~ P1_6~ P1_7~ VCC', { vmax: 6, vio: 6 }, ['at89c2051', '89c2051']],
  ['PIC12F675', 'PIC12F675 Microcontroller (DIP-8)', '8-bit PIC with 10-bit ADC, 1 K words flash', 'VDD GP5~ GP4~ GP3_MCLR~ GP2~ GP1~ GP0~ VSS', { vmax: 5.5, vio: 5.5 }, ['pic12f675']],
  ['PIC12F683', 'PIC12F683 Microcontroller (DIP-8)', '8-bit PIC, 2 K words flash', 'VDD GP5~ GP4~ GP3_MCLR~ GP2~ GP1~ GP0~ VSS', { vmax: 5.5, vio: 5.5 }, ['pic12f683']],
  ['PIC16F84A', 'PIC16F84A Microcontroller (DIP-18)', 'Classic 8-bit PIC, 1 K words flash', 'RA2~ RA3~ RA4~ MCLR~ VSS RB0~ RB1~ RB2~ RB3~ RB4~ RB5~ RB6~ RB7~ VDD OSC2~ OSC1~ RA0~ RA1~', { vmax: 5.5, vio: 5.5 }, ['pic16f84a', 'pic16f84']],
  ['PIC16F628A', 'PIC16F628A Microcontroller (DIP-18)', '8-bit PIC with UART and comparators', 'RA2~ RA3~ RA4~ RA5_MCLR~ VSS RB0~ RB1_RX~ RB2_TX~ RB3~ RB4~ RB5~ RB6~ RB7~ VDD RA6~ RA7~ RA0~ RA1~', { vmax: 5.5, vio: 5.5 }, ['pic16f628a', 'pic16f628']],
  ['PIC16F877A', 'PIC16F877A Microcontroller (DIP-40)', '8-bit PIC, 8 K words flash, 8 ADC channels', 'MCLR~ RA0~ RA1~ RA2~ RA3~ RA4~ RA5~ RE0~ RE1~ RE2~ VDD VSS OSC1~ OSC2~ RC0~ RC1~ RC2~ RC3_SCL~ RD0~ RD1~ RD2~ RD3~ RC4_SDA~ RC5~ RC6_TX~ RC7_RX~ RD4~ RD5~ RD6~ RD7~ VSS VDD RB0~ RB1~ RB2~ RB3~ RB4~ RB5~ RB6~ RB7~', { vmax: 5.5, vio: 5.5, wide: true }, ['pic16f877a', 'pic16f877', 'pic microcontroller']],
  ['PIC18F4550', 'PIC18F4550 USB Microcontroller (DIP-40)', '8-bit PIC with full-speed USB, 32 KB flash', 'MCLR~ RA0~ RA1~ RA2~ RA3~ RA4~ RA5~ RE0~ RE1~ RE2~ VDD VSS OSC1~ OSC2~ RC0~ RC1~ RC2~ VUSB~ RD0~ RD1~ RD2~ RD3~ RC4_DM~ RC5_DP~ RC6_TX~ RC7_RX~ RD4~ RD5~ RD6~ RD7~ VSS VDD RB0_SDA~ RB1_SCL~ RB2~ RB3~ RB4~ RB5~ RB6~ RB7~', { vmax: 5.5, vio: 5.5, wide: true }, ['pic18f4550']],
];

export function registerIcs(): void {
  for (const fam of [HC, LS, HCT]) {
    for (const [num, title, pins, aliases] of LOGIC) {
      if (fam !== HC && Number(num) >= 4000) continue;
      if (fam === HCT && !['00', '04', '08', '14', '32', '86', '125', '138', '244', '245', '373', '374', '541', '573', '574', '595'].includes(num)) continue;
      const mpn = `${fam.prefix}${num}`;
      dip(`ic_${mpn}`, { name: `${mpn} ${title}`, shortName: mpn, mpn, category: 'Integrated Circuits', description: `${title}, ${fam.desc}, DIP-${pins.split(' ').length}`,
        aliases: [mpn.toLowerCase(), `${mpn.toLowerCase()}n`, `sn${mpn.toLowerCase()}n`, ...(fam === HC ? [`74${num}`, `74hc${num} ic`, ...(aliases ?? [])] : [])] }, pins, fam.o);
    }
  }
  for (const [num, title, pins, aliases] of CMOS) {
    const mpn = `CD${num}BE`;
    dip(`ic_CD${num}`, { name: `CD${num}B ${title}`, shortName: `CD${num}`, mpn, category: 'Integrated Circuits', description: `${title}, 4000-series CMOS, 3–18 V, DIP-${pins.split(' ').length}`,
      aliases: [`cd${num}`, `cd${num}b`, `cd${num}be`, `cd ${num}`, `hef${num}`, ...(aliases ?? [])] }, pins, { vmax: 18, vio: 18 });
  }
  for (const [mpn, name, desc, pins, o, aliases] of OTHER) {
    const count = pins.split(' ').length;
    dip(`ic_${mpn}`, { name, shortName: mpn.replace(/-PU$|P$|N$/, '') || mpn, mpn, category: name.includes('Microcontroller') ? 'Controllers' : 'Integrated Circuits', description: `${desc}, DIP-${count}`, aliases: [mpn.toLowerCase(), ...(aliases ?? [])] }, pins, o);
  }
}
