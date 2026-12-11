import type { PartCategory } from '../partsCatalog';
import { device, dip, mech, radial, strip, type DeviceOpts } from './core';
import { mod } from './modules';

/**
 * Electromechanical parts (motors, servos, pumps, switches, batteries, connectors) and mechanical parts (chassis,
 * wheels, brackets, hardware). Sizes are typical for the named type; wired devices have their leads on the west end.
 */

type Dev = Omit<DeviceOpts, 'pins'> & { pins: string };

function dev(id: string, name: string, category: PartCategory, description: string, aliases: readonly string[], o: Dev): void {
  device(id, { name, category, description, aliases }, o);
}

function part(id: string, name: string, category: PartCategory, description: string, aliases: readonly string[], o: Parameters<typeof mech>[2]): void {
  mech(id, { name, category, description, aliases }, o);
}

const kebab = (s: string) => s.toLowerCase();

/* ------------------------------------------------------------------ motors */

function motors(): void {
  const A: PartCategory = 'Actuators';
  const dc: Array<[string, number, number, number, string]> = [
    // size, can diameter, can length (mm), typical volts, use
    ['RF-300', 24, 12, 3, 'very low noise solar / CD motor'], ['130', 20, 25, 3, 'toy and hobby motor'], ['140', 20, 27, 6, 'small hobby motor'],
    ['180', 20, 32, 6, 'hobby motor for small vehicles'], ['260', 24, 32, 6, 'RC and toy motor'], ['280', 24, 30, 6, 'RC car and fan motor'],
    ['370', 24, 30, 12, 'small appliance motor'], ['380', 28, 38, 7.2, 'RC car motor'], ['385', 28, 38, 12, 'pump and fan motor'],
    ['390', 28, 38, 12, 'cordless tool motor'], ['540', 36, 50, 7.2, '1/10 RC car brushed motor'], ['550', 36, 57, 12, 'drill and RC motor'],
    ['555', 36, 57, 24, 'high-torque bench motor'], ['775', 42, 66, 12, 'high-power tool and generator motor'], ['795', 45, 67, 24, 'high-power motor with bearings'],
    ['895', 45, 67, 24, 'high-power dual-bearing motor'],
  ];
  for (const [size, dia, len, v, use] of dc) {
    dev(`dc_motor_${size}`, `${size} Brushed DC Motor (${v} V)`, A, `${dia} mm can, ${len} mm long ${use}. Use a driver (L298N, TB6612, MOSFET) and a flyback diode; never drive from a GPIO pin directly`,
      [`${kebab(size)} motor`, `${kebab(size)} dc motor`, ...(size === '130' ? ['dc motor', 'hobby motor', 'toy motor'] : [])],
      { shape: 'cylx', w: len, h: dia, d: dia, color: '#b9bec4', accent: '#c62828', pins: `M+<${Math.round(v * 1.5)} M-~`, vmax: v * 1.5 });
  }

  for (const [rpm, shape] of [[60, 'straight'], [100, 'straight'], [150, 'straight'], [200, 'straight'], [300, 'straight'], [100, 'L-shaped'], [200, 'L-shaped'], [300, 'L-shaped']] as const) {
    dev(`bo_motor_${shape}_${rpm}`, `BO Gear Motor ${shape === 'straight' ? 'Straight' : 'L-Shaped'} ${rpm} RPM (3–12 V)`, A, `Plastic battery-operated gearmotor for 2WD and 4WD robot cars, ${rpm} RPM at 12 V, double shaft`,
      [`bo motor ${rpm} rpm`, ...(rpm === 100 && shape === 'straight' ? ['bo motor', 'bo gear motor', 'robot car motor', 'yellow gear motor'] : [])],
      { shape: 'box', w: 65, h: 22, d: 19, color: '#f9a825', pins: 'M+<12 M-~', vmax: 12 });
  }
  for (const v of [3, 6, 12] as const) {
    for (const rpm of [30, 50, 100, 200, 300, 500, 1000]) {
      dev(`n20_${v}v_${rpm}rpm`, `N20 Micro Metal Gearmotor ${v} V ${rpm} RPM`, A, `12 mm N20 gearmotor, ${rpm} RPM at ${v} V, 3 mm D shaft`,
        [`n20 ${rpm} rpm`, `n20 ${v}v ${rpm}rpm`, `n20 motor ${rpm} rpm`], { shape: 'box', w: 34, h: 10, d: 12, color: '#b9bec4', accent: '#d4af37', pins: `M+<${v * 1.3} M-~`, vmax: v * 1.3 });
    }
    dev(`n20_${v}v_encoder`, `N20 Gearmotor ${v} V with Hall Encoder`, A, `N20 gearmotor with a 7 PPR magnetic quadrature encoder for speed and position feedback; 6-wire`,
      [`n20 encoder motor ${v}v`, ...(v === 6 ? ['n20 encoder motor', 'micro encoder motor'] : [])], { shape: 'box', w: 42, h: 12, d: 12, color: '#b9bec4', accent: '#2e7d32', pins: `M1~ GND VCC<5.5 C1~ C2~ M2~`, vmax: 5.5, vio: 5.5 });
  }
  for (const rpm of [60, 130, 280, 620, 1360]) {
    dev(`jga25_370_${rpm}`, `JGA25-370 12 V ${rpm} RPM Gearmotor with Encoder`, A, `25 mm metal gearbox motor, ${rpm} RPM at 12 V, 11 PPR Hall quadrature encoder`,
      [`jga25 370 ${rpm} rpm`, ...(rpm === 280 ? ['jga25', 'jga25 370', '25mm encoder motor', 'encoder motor', 'dc motor with encoder'] : [])],
      { shape: 'cylx', w: 70, h: 25, d: 25, color: '#b9bec4', accent: '#d4af37', pins: 'M+~ M-~ GND VCC<5.5 C1~ C2~', vmax: 5.5, vio: 5.5 });
  }
  for (const rpm of [10, 19, 35, 60, 107, 170, 280, 530]) {
    dev(`jgb37_520_${rpm}`, `JGB37-520 12 V ${rpm} RPM Gearmotor with Encoder`, A, `37 mm high-torque metal gearmotor, ${rpm} RPM at 12 V, 11 PPR Hall encoder, 6 mm D shaft`,
      [`jgb37 520 ${rpm} rpm`, ...(rpm === 107 ? ['jgb37', 'jgb37 520', '37mm gear motor', 'high torque dc motor'] : [])],
      { shape: 'cylx', w: 80, h: 37, d: 37, color: '#b9bec4', accent: '#d4af37', pins: 'M+~ M-~ GND VCC<5.5 C1~ C2~', vmax: 5.5, vio: 5.5 });
  }
  for (const [name, dia, len, v, desc, aliases] of [
    ['JGY-370 Worm Gear Motor 12 V', 32, 77, 12, 'Self-locking worm-gear motor for lifts, curtains and doors', ['worm gear motor', 'jgy370']],
    ['37GB555 Gearmotor 12 V', 37, 85, 12, 'High-torque 555 motor with 37 mm gearbox', ['37gb555']],
    ['Planetary Gearmotor 36 mm 24 V', 36, 90, 24, 'Planetary gearbox motor for high torque at low speed', ['planetary gear motor']],
    ['Wiper Motor 12 V (car windshield)', 60, 110, 12, 'Very high-torque worm-gear motor for large robots and Halloween props', ['wiper motor']],
    ['775 Motor with Gearbox 24 V', 42, 120, 24, 'Geared 775 motor for heavy robots and carts', ['775 gear motor']],
    ['Coreless DC Motor 8520 (3.7 V)', 8.5, 20, 3.7, 'Coreless motor for brushed micro drones', ['8520 motor', 'coreless motor', 'micro drone motor']],
    ['Coreless DC Motor 716 (3.7 V)', 7, 16, 3.7, 'Coreless motor for tiny drones', ['716 motor']],
    ['Mini DC Gearmotor GA12-N30 6 V', 12, 30, 6, 'Small metal gearmotor', ['ga12 n30']],
    ['Synchronous Motor 220 V AC 5 RPM (TYC-50)', 50, 20, 240, 'Slow AC turntable and display motor; mains voltage, use proper insulation', ['tyc 50', 'ac synchronous motor', 'turntable motor']],
    ['Hoverboard Hub Motor 6.5" 36 V', 165, 60, 36, 'Brushless hub motor with Hall sensors; drive with a BLDC controller (ZS-X11H)', ['hub motor', 'hoverboard motor']],
  ] as const) {
    dev(`motor_${name}`, name, A, desc, aliases, { shape: 'cylx', w: len, h: dia, d: dia, color: '#b9bec4', accent: '#424242', pins: `M+<${v * 1.3} M-~`, vmax: v * 1.3 });
  }

  // Brushless outrunners
  const bl: Array<[string, number[], number, number, string]> = [
    ['0802', [19000, 22000], 10, 8, 'tiny whoop'], ['1103', [8000, 10000], 14, 10, '2-inch micro quad'], ['1104', [4500, 7500], 14, 11, '2–2.5 inch micro quad'],
    ['1404', [3800, 4600], 18, 12, '3-inch quad'], ['1507', [2700, 3800], 20, 14, '3-inch cinewhoop'], ['2204', [2300, 2600], 27, 18, '5-inch light quad'],
    ['2205', [2300, 2600], 27, 19, '5-inch quad'], ['2306', [1750, 2450], 28, 19, '5-inch freestyle quad'], ['2806.5', [1300, 1700], 33, 21, '7-inch long-range quad'],
    ['A2212', [930, 1000, 1400, 2200], 28, 28, 'F450 / S500 quad and RC plane'], ['2216', [880, 950], 28, 31, '10-inch multirotor'], ['2826', [1200, 2200], 28, 36, 'RC plane'],
    ['3536', [910, 1250], 35, 36, 'larger RC plane'], ['4114', [320, 400], 46, 28, 'heavy-lift multirotor'], ['5010', [360, 750], 56, 32, 'agricultural drone and robot'],
    ['GBM2804 Gimbal', [100], 35, 16, 'camera gimbal (hollow shaft)'],
  ];
  for (const [size, kvs, dia, h, use] of bl) {
    for (const kv of kvs) {
      dev(`bldc_${size}_${kv}kv`, `${size} ${kv}KV Brushless Motor`, A, `Brushless outrunner for a ${use}; three phase wires to an ESC`,
        [`${kebab(size)} ${kv}kv`, `${kebab(size)} motor`, ...(size === 'A2212' && kv === 1000 ? ['bldc motor', 'brushless motor', 'drone motor', 'a2212'] : [])],
        { shape: 'cyl', w: dia, h, d: dia, color: '#b0b4ba', accent: '#d32f2f', pins: 'A~ B~ C~' });
    }
  }
  dev('bldc_inrunner_3650', '3650 Brushless Inrunner Motor (3900KV, 1/10 RC car)', A, 'Sensorless inrunner for 1/10 RC cars and boats; needs a car ESC', ['3650 motor', 'rc car brushless motor'],
    { shape: 'cylx', w: 50, h: 36, d: 36, color: '#1565c0', pins: 'A~ B~ C~' });

  // Steppers
  for (const [nema, face, lens, amps] of [[8, 20, [30, 38], 0.6], [11, 28, [32, 45], 0.67], [14, 35, [28, 34], 1], [17, 42, [20, 34, 40, 48, 60], 1.7], [23, 57, [56, 76, 100], 2.8], [34, 86, [80, 118], 6]] as const) {
    for (const len of lens) {
      dev(`nema${nema}_${len}`, `NEMA ${nema} Stepper Motor ${face} x ${len} mm (${amps} A)`, A, `1.8° bipolar stepper, ${face} mm square, ${len} mm body, ${amps} A per phase; four wires A+ A− B+ B−. Drive with a stepper driver (A4988, DRV8825, TMC2209, TB6600)`,
        [`nema ${nema} ${len}mm`, `nema${nema} ${len}`, ...(nema === 17 && len === 40 ? ['nema 17', 'nema17', 'stepper motor', '17hs4401', '42 stepper'] : []), ...(nema === 23 && len === 56 ? ['nema 23', 'nema23'] : []), ...(nema === 8 && len === 38 ? ['nema 8'] : []), ...(nema === 11 && len === 32 ? ['nema 11'] : []), ...(nema === 14 && len === 34 ? ['nema 14'] : []), ...(nema === 34 && len === 80 ? ['nema 34'] : [])],
        { shape: 'box', w: len, h: face, d: face, color: '#1a1a1a', accent: '#9e9e9e', pins: 'A+~ A-~ B+~ B-~' });
    }
  }
  dev('nema17_leadscrew_t8', 'NEMA 17 Stepper with T8 Lead Screw (300 mm)', A, 'Stepper with an integrated 8 mm lead screw and brass nut for Z axes and linear stages', ['nema 17 lead screw', 'stepper lead screw', 't8 stepper'],
    { shape: 'box', w: 40, h: 42, d: 42, color: '#1a1a1a', pins: 'A+~ A-~ B+~ B-~' });
  dev('nema17_pancake', 'NEMA 17 Pancake Stepper (23 mm)', A, 'Short stepper for extruders and compact axes', ['pancake stepper'], { shape: 'box', w: 23, h: 42, d: 42, color: '#1a1a1a', pins: 'A+~ A-~ B+~ B-~' });
  dev('stepper_15byj46_micro', 'Micro Stepper 15 mm (with slider screw)', A, 'Tiny 2-phase stepper with lead screw from camera and disc drives', ['micro stepper', '15mm stepper'], { shape: 'cyl', w: 15, h: 10, d: 15, color: '#b9bec4', pins: 'A+~ A-~ B+~ B-~' });
  dev('stepper_28byj48_12v', '28BYJ-48 Stepper Motor 12 V', A, 'Unipolar geared stepper, 5 wires, 12 V version (64:1 gear)', ['28byj48 12v'], { shape: 'cyl', w: 28, h: 19, d: 28, color: '#b9bec4', accent: '#1565c0', pins: 'COM<13 A~ B~ C~ D~' });
}

/* ------------------------------------------------------------------ servos and other actuators */

function servos(): void {
  const A: PartCategory = 'Actuators';
  const servo = (id: string, name: string, desc: string, aliases: string[], w: number, h: number, d: number, vmax: number, color = '#1565c0') =>
    dev(id, name, A, `${desc}. Wires: brown/black GND, red V+, orange/yellow signal (50 Hz PWM, 500–2500 µs)`, aliases, { shape: 'box', w, h, d, color, pins: `GND V+<${vmax} SIG`, vmax, vio: 5.5 });
  servo('mg90s', 'MG90S Metal-Gear Micro Servo', '9 g-class micro servo with metal gears, 2.2 kg·cm at 6 V', ['mg90s', 'mg 90s', 'metal gear micro servo'], 23, 29, 12, 6, '#1a1a1a');
  servo('mg90d', 'MG90D Digital Metal-Gear Micro Servo', 'Digital micro servo, 2.4 kg·cm', ['mg90d'], 23, 29, 12, 6, '#1a1a1a');
  servo('sg92r', 'SG92R Carbon-Gear Micro Servo', 'Micro servo with carbon-fibre gears, 2.5 kg·cm', ['sg92r'], 23, 29, 12, 6);
  servo('es08ma', 'EMAX ES08MA II Metal Micro Servo', '12 g metal-gear servo, 2 kg·cm', ['es08ma'], 23, 25, 12, 6, '#1a1a1a');
  servo('mg92b', 'Tower Pro MG92B Metal Micro Servo', '13.8 g metal servo, 3.5 kg·cm', ['mg92b'], 23, 29, 12, 6, '#1a1a1a');
  servo('mg995', 'MG995 High-Torque Servo', 'Standard-size metal-gear servo, 9.4–11 kg·cm', ['mg995', 'mg 995'], 40, 43, 20, 7.2, '#1a1a1a');
  servo('mg946r', 'MG946R Metal-Gear Servo', 'Standard servo, 10.5–13 kg·cm', ['mg946r'], 40, 43, 20, 7.2, '#1a1a1a');
  servo('ds3225', 'DS3225 25 kg Digital Servo', 'Waterproof metal-gear servo, 25 kg·cm', ['ds3225', '25kg servo'], 40, 40, 20, 7.2, '#1a1a1a');
  servo('ds3235', 'DS3235 35 kg Coreless Servo', 'Coreless digital servo for robot arms and RC crawlers, 35 kg·cm', ['ds3235', '35kg servo'], 40, 40, 20, 7.2, '#1a1a1a');
  servo('ds51150', 'DS51150 150 kg Servo (12 V)', 'Very high torque 1/5-scale servo, 150 kg·cm at 12 V', ['ds51150', '150kg servo'], 65, 60, 30, 13);
  servo('ld27mg', 'LD-27MG 20 kg Full-Metal Servo', 'Robot-arm servo with dual ball bearings, 270°', ['ld27mg', 'ld 27mg'], 40, 40, 20, 7.4, '#1a1a1a');
  servo('td8120mg', 'TD-8120MG 20 kg Servo', 'Waterproof digital servo for RC and robotics', ['td8120mg'], 40, 40, 20, 7.2, '#1a1a1a');
  servo('futaba_s3003', 'Futaba S3003 Standard Servo', 'Classic standard RC servo, 3.2 kg·cm', ['s3003', 'futaba s3003'], 40, 36, 20, 6, '#1a1a1a');
  servo('hs311', 'Hitec HS-311 Standard Servo', 'Standard analog servo, 3.5 kg·cm', ['hs311', 'hs 311'], 40, 37, 20, 6, '#1a1a1a');
  servo('hs422', 'Hitec HS-422 Deluxe Servo', 'Standard servo with bushing, 4.1 kg·cm', ['hs422'], 40, 37, 20, 6, '#1a1a1a');
  servo('hs645mg', 'Hitec HS-645MG Metal-Gear Servo', 'High-torque metal-gear servo, 9.6 kg·cm', ['hs645mg'], 40, 38, 20, 6, '#1a1a1a');
  servo('ds04_nfc', 'DS04-NFC 360° Continuous Rotation Servo', 'Continuous-rotation servo: the pulse width sets speed and direction', ['ds04 nfc', 'continuous servo', '360 servo', 'continuous rotation servo'], 40, 38, 20, 7.2);
  servo('fs5103r', 'FEETECH FS5103R Continuous Servo', 'Standard-size continuous-rotation servo', ['fs5103r'], 40, 38, 20, 6, '#1a1a1a');
  servo('mg996r_360', 'MG996R 360° Continuous Servo', 'Metal-gear continuous-rotation servo', ['mg996r 360', 'mg996r continuous'], 40, 43, 20, 7.2, '#1a1a1a');
  servo('sg90_360', 'SG90 360° Continuous Micro Servo', 'Continuous-rotation micro servo', ['sg90 360', 'sg90 continuous'], 23, 29, 12, 6);
  servo('linear_servo_pq12', 'Micro Linear Servo 20 mm stroke (PQ12-R style)', 'Tiny linear actuator controlled like an RC servo', ['linear servo', 'micro linear actuator'], 48, 15, 21, 6, '#424242');
  servo('sub_micro_servo_37g', '3.7 g Sub-Micro Servo', 'Tiny servo for micro planes and small mechanisms', ['3.7g servo', 'sub micro servo'], 20, 18, 8, 5);

  for (const [id, name, desc, aliases, v] of [
    ['sts3215', 'Feetech STS3215 Serial Bus Servo (19 kg)', 'Magnetic-encoder bus servo with position, speed, load and temperature feedback over half-duplex TTL; daisy-chained, IDs set in software', ['sts3215', 'bus servo', 'serial servo', 'feetech sts'], 7.4],
    ['scs0009', 'Feetech SCS0009 Micro Bus Servo', 'Micro serial bus servo with feedback, half-duplex TTL', ['scs0009'], 6],
    ['lx16a', 'LewanSoul / Hiwonder LX-16A Bus Servo', '17 kg·cm serial bus servo with position feedback', ['lx16a', 'lx 16a', 'hiwonder servo'], 8.4],
    ['dynamixel_ax12a', 'ROBOTIS Dynamixel AX-12A', 'Smart actuator, 1.5 N·m, half-duplex TTL at 1 Mbps, daisy-chained', ['dynamixel', 'ax12a', 'ax 12a', 'dynamixel ax12'], 12],
    ['dynamixel_xl430', 'ROBOTIS Dynamixel XL430-W250-T', 'Smart servo with 12-bit encoder, TTL bus', ['xl430', 'dynamixel xl430'], 12],
  ] as const) {
    dev(id, name, A, desc, aliases, { shape: 'box', w: 35, h: 35, d: 24, color: '#1a1a1a', pins: `GND V+<${v * 1.15} DATA`, vmax: v * 1.15, vio: 5.5 });
  }

  for (const stroke of [50, 100, 150, 200, 300]) {
    dev(`linear_actuator_${stroke}`, `12 V Linear Actuator ${stroke} mm Stroke`, A, `DC push-pull actuator with built-in limit switches, ${stroke} mm stroke; reverse the polarity to reverse it. Drive with an H-bridge or DPDT relays`,
      [`linear actuator ${stroke}mm`, ...(stroke === 100 ? ['linear actuator', '12v linear actuator'] : [])], { shape: 'cylx', w: 120 + stroke, h: 30, d: 30, color: '#b9bec4', pins: 'M+~ M-~' });
  }
  for (const [id, name, desc, aliases, v, w, h] of [
    ['jf0530b_12v', 'JF-0530B Push-Pull Solenoid 12 V', '10 mm stroke, about 5 N', ['solenoid 12v'], 12, 30, 16],
    ['jf0826b', 'JF-0826B Push-Pull Solenoid 12 V', '10 mm stroke, about 25 N', ['jf0826b'], 12, 35, 20],
    ['jf1039', 'JF-1039 Push-Pull Solenoid 24 V', '20 mm stroke heavy solenoid', ['jf1039'], 24, 48, 26],
    ['solenoid_lock_12v', '12 V Solenoid Door Lock (tongue)', 'Electric cabinet / door lock: energise to retract the latch. Rated for short pulses', ['solenoid lock', 'door lock', 'electric lock', 'smart lock solenoid'], 12, 55, 30],
    ['maglock_180kg', '180 kg Electromagnetic Door Lock (12 V)', 'Fail-safe magnetic lock for doors: holds while powered', ['maglock', 'magnetic door lock', 'em lock'], 12, 170, 26],
    ['solenoid_valve_12_inch', '12 V Water Solenoid Valve 1/2"', 'Normally closed valve for irrigation and water dispensers, needs ~0.02 MPa pressure', ['solenoid valve', 'water valve', 'irrigation valve', '12v solenoid valve'], 12, 78, 56],
    ['solenoid_valve_14_inch', '12 V Mini Water Solenoid Valve 1/4"', 'Small normally closed valve for coffee machines, aquariums and drink dispensers', ['mini solenoid valve', 'water dispenser valve'], 12, 55, 40],
    ['air_valve_mini_5v', 'Mini Air Solenoid Valve 5 V (2-way)', 'Tiny pneumatic valve for soft robotics and blood pressure cuffs', ['air valve', 'pneumatic valve', 'mini air valve'], 5, 26, 12],
    ['air_valve_3way_12v', '3-Way Air Solenoid Valve 12 V', 'Switches air between two ports for pneumatic cylinders and grippers', ['3 way valve', 'pneumatic solenoid valve'], 12, 40, 22],
    ['motorized_ball_valve', 'Motorised Ball Valve 1/2" 12 V (CR-02)', 'Two-wire motorised valve that opens or closes fully on polarity, works at zero pressure', ['ball valve', 'motorized valve'], 12, 80, 60],
    ['rotary_solenoid_12v', 'Rotary Solenoid 12 V (25°)', 'Turns a few degrees when energised, for shutters and flippers', ['rotary solenoid'], 12, 25, 25],
  ] as const) {
    dev(`sol_${id}`, name, A, desc, aliases, { shape: 'box', w, h, d: h, color: '#b9bec4', accent: '#c62828', pins: `L+<${v * 1.2} L-~`, vmax: v * 1.2 });
  }
  for (const [id, name, desc, aliases, v, shape, w, h] of [
    ['pump_385_diaphragm', '385 Diaphragm Pump 12 V', 'Self-priming diaphragm pump, 1.5–2 L/min, can run dry briefly', ['385 pump', 'diaphragm pump', '12v water pump'], 12, 'cylx', 90, 40],
    ['pump_peristaltic', 'Peristaltic Dosing Pump 12 V', 'Precise dosing pump for liquids and chemicals (silicone tube)', ['peristaltic pump', 'dosing pump'], 12, 'cylx', 75, 32],
    ['pump_dc40_brushless', 'DC40 Brushless Water Pump 12 V', 'Quiet brushless circulation pump for water cooling and aquaponics', ['brushless water pump', 'dc40 pump', 'circulation pump'], 12, 'cyl', 40, 45],
    ['pump_air_370', '370 Air Pump 12 V', 'Mini diaphragm air pump for aquariums, inflation and cuffs', ['air pump', '370 air pump'], 12, 'cylx', 65, 27],
    ['pump_vacuum_12v', 'Mini Vacuum Pump 12 V', 'Diaphragm vacuum pump for suction grippers and pick-and-place', ['vacuum pump', 'suction pump'], 12, 'cylx', 70, 30],
    ['pump_fuel_12v', 'Inline Fuel / Liquid Transfer Pump 12 V', 'Inline liquid pump', ['transfer pump'], 12, 'cylx', 100, 40],
  ] as const) {
    dev(id, name, A, `${desc}. Drive through a MOSFET or relay with a flyback diode`, aliases, { shape, w, h, d: shape === 'cyl' ? w : h, color: '#1a1a1a', accent: '#1565c0', pins: `M+<${v * 1.2} M-~`, vmax: v * 1.2 });
  }
  for (const [model, amps] of [['TEC1-12706', 6], ['TEC1-12705', 5], ['TEC1-12710', 10], ['TEC1-12715', 15], ['TEC1-04903', 3]] as const) {
    dev(`peltier_${model}`, `${model} Peltier Thermoelectric Module`, A, `40 x 40 mm thermo-electric cooler, ${amps} A at 12 V; the hot side needs a heat sink and fan`,
      [kebab(model), ...(model === 'TEC1-12706' ? ['peltier', 'peltier module', 'thermoelectric cooler', 'tec cooler'] : [])], { shape: 'flat', w: 40, h: 4, d: 40, color: '#f5f5f5', pins: `RED<15 BLACK~`, vmax: 15 });
  }
  for (const [size, v] of [[25, 5], [30, 5], [30, 12], [40, 12], [50, 12], [60, 12], [80, 12], [92, 12], [120, 12], [120, 24]] as const) {
    dev(`fan_${size}mm_${v}v`, `${size} mm DC Cooling Fan ${v} V`, A, `${size} x ${size} mm brushless axial fan, ${v} V, 2-wire (red +, black −)`,
      [`${size}mm fan`, `${size} mm fan ${v}v`, ...(size === 40 && v === 12 ? ['12v fan', 'dc fan 12v'] : []), ...(size === 120 && v === 12 ? ['pc fan', '120mm fan'] : [])],
      { shape: 'flat', w: size, h: size > 60 ? 25 : 10, d: size, color: '#1a1a1a', pins: `+<${v * 1.15} -`, vmax: v * 1.15 });
  }
  for (const [model, w, d] of [['5015', 50, 15], ['4010', 40, 10], ['7530', 75, 30]] as const) {
    dev(`blower_${model}`, `${model} Blower Fan 12 V`, A, 'Radial blower for 3D-printer part cooling and ducted airflow', [`${model} blower`, 'blower fan'], { shape: 'flat', w, h: d, d: w, color: '#1a1a1a', pins: '+<13.8 -', vmax: 13.8 });
  }
  for (const [model, kg, dia, h] of [['P20/15', 2.5, 20, 15], ['P25/20', 5, 25, 20], ['P30/22', 10, 30, 22], ['P34/18', 30, 34, 18], ['P40/20', 25, 40, 20], ['P50/27', 50, 50, 27], ['P80/38', 100, 80, 38]] as const) {
    dev(`electromagnet_${model}`, `Electromagnet KK-${model} ${kg} kg (12 V)`, A, `Lifting electromagnet holding about ${kg} kg on flat steel; drive with a MOSFET and flyback diode`,
      [`${kg}kg electromagnet`, `kk ${model.toLowerCase()}`, ...(kg === 5 ? ['electromagnet', 'magnet lift'] : [])], { shape: 'cyl', w: dia, h, d: dia, color: '#b9bec4', pins: `L+<13.2 L-~`, vmax: 13.2 });
  }
  for (const [id, name, desc, aliases, shape, w, h] of [
    ['vibration_coin_0834', 'Coin Vibration Motor 0834 (3 V)', '8 mm flat vibration motor', ['0834 motor'], 'disc', 8, 3.4],
    ['vibration_cyl_0720', 'Cylindrical Vibration Motor 0720 (3 V)', '7 mm pager motor with eccentric weight', ['pager motor', 'eccentric motor'], 'cylx', 20, 7],
    ['vibration_lra_0832', 'LRA Haptic Actuator 0832 (2 V rms)', 'Linear resonant actuator; drive with a DRV2605', ['lra', 'linear resonant actuator'], 'disc', 8, 3.2],
  ] as const) {
    dev(id, name, A, desc, aliases, { shape, w, h, d: shape === 'disc' ? w : h, color: '#b9bec4', pins: 'RED<3.6 BLUE~', vmax: 3.6, leads: 'wires' });
  }
}

/* ------------------------------------------------------------------ sound, light and heat */

function emitters(): void {
  const A: PartCategory = 'Actuators';
  for (const [ohm, watt, dia] of [[8, 0.5, 28], [8, 0.5, 36], [8, 0.5, 40], [8, 0.5, 50], [8, 1, 40], [8, 2, 40], [8, 3, 50], [4, 3, 40], [4, 3, 52], [4, 5, 66], [4, 10, 78], [8, 0.25, 20]] as const) {
    dev(`speaker_${ohm}r_${watt}w_${dia}mm`, `Speaker ${ohm} Ω ${watt} W ${dia} mm`, A, `Round loudspeaker; drive from an audio amplifier (PAM8403, MAX98357, LM386), never straight from a pin`,
      [`${dia}mm speaker`, `${ohm} ohm ${watt}w speaker`, `${ohm}ohm speaker`, ...(dia === 40 && watt === 0.5 ? ['speaker', 'small speaker', '8 ohm speaker'] : [])],
      { shape: 'disc', w: dia, h: Math.max(5, dia * 0.35), d: dia, color: '#1a1a1a', accent: '#9e9e9e', pins: 'SPK+~ SPK-~' });
  }
  dev('speaker_box_3w', 'Enclosed Mini Speaker 3 W 4 Ω (box)', A, 'Small boxed speaker with JST lead, good for MP3 and voice projects', ['enclosed speaker', 'box speaker', 'speaker box'], { shape: 'box', w: 70, h: 30, d: 31, color: '#1a1a1a', pins: 'SPK+~ SPK-~' });
  dev('speaker_2030_1w', 'Rectangular Speaker 2030 1 W 8 Ω', A, '20 x 30 mm phone-style speaker for compact gadgets', ['2030 speaker', 'rectangular speaker'], { shape: 'flat', w: 30, h: 4, d: 20, color: '#1a1a1a', pins: 'SPK+~ SPK-~' });
  dev('bone_conduction_transducer', 'Bone Conduction Transducer 8 Ω 1 W', A, 'Vibration speaker that makes surfaces into speakers', ['bone conduction', 'exciter', 'surface transducer'], { shape: 'disc', w: 25, h: 8, d: 25, color: '#b9bec4', pins: 'SPK+~ SPK-~' });

  const two = (id: string, name: string, desc: string, aliases: string[], shape: 'cyl' | 'disc' | 'dome', dia: number, h: number, pitch: number, color = '#1a1a1a') =>
    radial(id, { name, category: A, description: desc, aliases }, { shape, w: dia, h, pitch, color, pins: 'POS~ NEG~', labels: ['+', '−'], lift: 1 });
  two('buzzer_active_5v', 'Active Buzzer 5 V (12 mm)', 'Self-oscillating buzzer: just power it (about 2.3 kHz). Longer lead +', ['active buzzer', 'buzzer', '5v buzzer'], 'cyl', 12, 9.5, 7.6);
  two('buzzer_active_3v', 'Active Buzzer 3.3 V (12 mm)', 'Active buzzer for 3.3 V boards', ['3v buzzer', '3.3v buzzer'], 'cyl', 12, 9.5, 7.6);
  two('buzzer_active_12v', 'Active Buzzer 12 V (12 mm)', 'Active buzzer for 12 V alarms', ['12v buzzer'], 'cyl', 12, 9.5, 7.6);
  two('buzzer_passive_12mm', 'Passive Buzzer (12 mm magnetic)', 'Needs a tone (PWM / tone()) to make sound; plays melodies', ['passive buzzer', 'magnetic buzzer'], 'cyl', 12, 8.5, 7.6);
  two('buzzer_9mm', 'Magnetic Transducer 9 mm (passive)', 'Compact passive buzzer', ['9mm buzzer'], 'cyl', 9, 5.5, 4);
  two('siren_12v_piezo', 'Piezo Alarm Siren 12 V (95 dB)', 'Loud continuous alarm sounder for security projects', ['siren', 'alarm siren', 'alarm buzzer', 'loud buzzer'], 'cyl', 23, 15, 10);
  for (const dia of [12, 20, 27, 35, 50]) {
    two(`piezo_disc_${dia}mm`, `Piezo Disc ${dia} mm (bare element)`, 'Brass piezo element: a speaker for tones or a knock / vibration sensor (add a 1 MΩ resistor)', [`${dia}mm piezo`, ...(dia === 27 ? ['piezo disc', 'piezo element', 'knock sensor piezo'] : [])], 'disc', dia, 0.5, Math.min(10, dia * 0.4), '#d4af37');
  }
  for (const [id, name, desc, aliases, dia, h] of [
    ['mic_electret_9mm', 'Electret Microphone Capsule 9.7 x 6.7 mm', 'Two-terminal electret mic: needs a 2.2 kΩ bias resistor and an amplifier', ['electret microphone', 'electret mic', 'microphone capsule'], 9.7, 6.7],
    ['mic_electret_6mm', 'Electret Microphone Capsule 6 x 5 mm', 'Small electret capsule', ['6mm microphone'], 6, 5],
    ['mic_electret_10mm', 'Electret Microphone Capsule 10 x 6.5 mm (high sensitivity)', 'Larger electret capsule', ['10mm microphone'], 10, 6.5],
  ] as const) {
    radial(id, { name, category: 'Sensors', description: desc, aliases }, { shape: 'cyl', w: dia, h, pitch: 2.54, color: '#1a1a1a', pins: 'OUT~ GND~', labels: ['Output (+)', 'Ground (−)'], lift: 2 });
  }
  for (const [id, name, desc, aliases, v, color] of [
    ['laser_650_dot', 'Laser Module 650 nm 5 mW (red dot)', 'Class IIIa red dot laser module, 5 V; never point at eyes', ['laser module', 'red laser', 'laser diode module', 'laser pointer module'], 5, '#b9bec4'],
    ['laser_650_line', 'Laser Module 650 nm Line', 'Red line laser for scanners and levels', ['line laser'], 5, '#b9bec4'],
    ['laser_650_cross', 'Laser Module 650 nm Cross', 'Red cross-hair laser for alignment', ['cross laser'], 5, '#b9bec4'],
    ['laser_532_green', 'Laser Module 532 nm Green Dot', 'Green dot laser module, 3–5 V', ['green laser'], 5, '#212121'],
    ['laser_405_engraver', '405 nm Laser Engraver Module 5.5 W (TTL/PWM)', 'Blue diode laser head for engraving and cutting; 12 V supply with a TTL/PWM input. Needs eye protection and an enclosure', ['laser engraver', 'engraving laser', '405nm laser', 'laser cutter module'], 12, '#1a1a1a'],
  ] as const) {
    dev(id, name, A, desc, aliases, { shape: v === 12 ? 'box' : 'cylx', w: v === 12 ? 33 : 26, h: v === 12 ? 33 : 6, d: v === 12 ? 33 : 6, color, pins: v === 12 ? 'V+<13 GND PWM' : `V+<${v * 1.1} GND`, vmax: v * 1.1, vio: 5.5 });
  }
  for (const [id, name, desc, aliases, v, w, h, d, pins] of [
    ['heater_ptc_12v', 'PTC Heater 12 V 80 °C (aluminium)', 'Self-regulating ceramic heater plate for incubators and warmers', ['ptc heater', 'heater', 'heating element'], 12, 35, 6, 21, 'H1<13 H2~'],
    ['heater_pad_5v', 'USB / 5 V Heating Pad (polyimide)', 'Flexible film heater for gloves, batteries and enclosures', ['heating pad', 'flexible heater'], 5, 50, 1, 100, 'H1<5.5 H2~'],
    ['heater_cartridge_12v', 'Cartridge Heater 12 V 40 W (6 x 20 mm)', '3D-printer hot-end heater cartridge', ['cartridge heater', 'hotend heater'], 12, 20, 6, 6, 'H1<13 H2~'],
    ['heater_nichrome_coil', 'Nichrome Heating Coil 12 V', 'Resistive heating coil for hot-wire cutters and warmers', ['nichrome', 'hot wire'], 12, 40, 8, 8, 'H1<13 H2~'],
    ['heated_bed_mk2', 'MK2B Heated Bed 12/24 V (220 x 220 mm)', 'PCB heated bed for 3D printers with thermistor', ['heated bed', 'heatbed'], 12, 220, 2, 220, 'H1<26 H2~ TH1~ TH2~'],
  ] as const) {
    dev(id, name, A, desc, aliases, { shape: 'flat', w, h, d, color: '#9e9e9e', pins, vmax: v * 1.1 });
  }
  for (const [id, name, desc, aliases, v] of [
    ['ws2812b_strip_1m_60', 'WS2812B LED Strip 1 m (60 LEDs, 5 V)', 'Addressable RGB strip: 5 V, GND and DIN; up to 3.6 A at full white, inject power at both ends', ['addressable led strip', 'neopixel strip', 'ws2812b strip', 'rgb led strip'], 5],
    ['ws2815_strip_1m', 'WS2815 LED Strip 1 m (12 V, backup data)', '12 V addressable strip with a backup data line', ['ws2815', '12v addressable strip'], 12],
    ['led_strip_5050_12v', '5050 RGB LED Strip 1 m (12 V, non-addressable)', 'Common-anode analog RGB strip: drive R, G and B with MOSFETs', ['5050 strip', 'rgb strip 12v', 'analog rgb strip'], 12],
    ['led_strip_2835_white', 'White LED Strip 1 m (12 V, 2835)', 'Single-colour white strip for lighting', ['white led strip', 'led strip', 'led tape'], 12],
    ['cob_led_strip', 'COB LED Strip 1 m (12 V)', 'Dotless continuous COB strip', ['cob strip'], 12],
    ['el_wire_3m', 'EL Wire 3 m with Inverter', 'Electroluminescent wire for costumes; the inverter makes high-voltage AC', ['el wire'], 3],
  ] as const) {
    const pins = id === 'ws2812b_strip_1m_60' ? '5V<5.5 DIN GND' : id === 'ws2815_strip_1m' ? '12V<13 DIN BIN GND' : id === 'led_strip_5050_12v' ? '12V<13 R~ G~ B~' : id === 'el_wire_3m' ? 'BAT+<3.6 BAT-' : 'V+<13 V-~';
    dev(id, name, A, desc, aliases, { shape: 'flat', w: 200, h: 2, d: 10, color: '#f5f5f5', accent: '#ffd54f', pins, vmax: v * 1.1, vio: 5.5 });
  }
}

/* ------------------------------------------------------------------ batteries and supplies */

function power(): void {
  const P: PartCategory = 'Power';
  const cell = (id: string, name: string, desc: string, aliases: readonly string[], v: number, len: number, dia: number, color: string) =>
    dev(id, name, P, desc, aliases, { shape: 'cylx', w: len, h: dia, d: dia, color, pins: `BAT+>${v} BAT-`, leads: 'tabs' });
  for (const [mah, color] of [[2600, '#1565c0'], [3000, '#2e7d32'], [3500, '#6a1b9a']] as const) {
    cell(`cell_18650_${mah}`, `18650 Li-ion Cell 3.7 V ${mah} mAh`, `Rechargeable lithium-ion cell, 4.2 V full, 2.5–3.0 V empty; needs a protection circuit (BMS) and a proper charger (TP4056)`,
      [`18650 ${mah}mah`, ...(mah === 2600 ? ['18650', '18650 battery', 'li-ion cell', 'lithium ion battery', '18650 cell'] : [])], 3.7, 65, 18, color);
  }
  cell('cell_21700_5000', '21700 Li-ion Cell 3.7 V 5000 mAh', 'High-capacity lithium-ion cell', ['21700', '21700 battery'], 3.7, 70, 21, '#c62828');
  cell('cell_14500', '14500 Li-ion Cell 3.7 V 800 mAh (AA size)', 'AA-sized lithium-ion cell — 3.7 V, not 1.5 V', ['14500'], 3.7, 50, 14, '#1565c0');
  cell('cell_16340', '16340 (CR123A) Li-ion Cell 3.7 V', 'Short lithium-ion cell for flashlights and cameras', ['16340', 'cr123a'], 3.7, 34, 16, '#424242');
  cell('cell_26650', '26650 Li-ion Cell 3.7 V 5000 mAh', 'Large lithium-ion cell', ['26650'], 3.7, 65, 26, '#2e7d32');
  cell('cell_32650_lifepo4', '32650 LiFePO4 Cell 3.2 V 6000 mAh', 'Lithium iron phosphate cell: safer chemistry, 3.65 V full', ['32650', 'lifepo4', 'lifepo4 cell'], 3.2, 70, 32, '#1565c0');
  cell('cell_aa_alkaline', 'AA Alkaline Battery 1.5 V', 'Primary cell, about 2500 mAh', ['aa battery', 'aa cell', 'pencil cell', 'double a'], 1.5, 50, 14, '#424242');
  cell('cell_aa_nimh', 'AA NiMH Rechargeable 1.2 V 2000 mAh', 'Rechargeable AA', ['aa rechargeable', 'nimh aa'], 1.2, 50, 14, '#2e7d32');
  cell('cell_aaa_alkaline', 'AAA Alkaline Battery 1.5 V', 'Primary cell, about 1100 mAh', ['aaa battery', 'aaa cell', 'triple a'], 1.5, 44, 10.5, '#424242');
  cell('cell_c', 'C Alkaline Battery 1.5 V', 'Large primary cell', ['c battery', 'c cell'], 1.5, 50, 26, '#424242');
  cell('cell_d', 'D Alkaline Battery 1.5 V', 'Largest common primary cell', ['d battery', 'd cell'], 1.5, 61, 34, '#424242');
  dev('battery_9v', '9 V PP3 Battery', P, 'Rectangular 9 V battery (alkaline about 500 mAh): low current only, poor for motors', ['9v battery', 'pp3', '9 volt battery', 'hw battery'],
    { shape: 'box', w: 48, h: 17, d: 26, color: '#212121', accent: '#d4af37', pins: 'BAT+>9 BAT-', leads: 'pads' });
  for (const [code, dia, h, mah] of [['CR2032', 20, 3.2, 225], ['CR2025', 20, 2.5, 160], ['CR2016', 20, 1.6, 90], ['CR1220', 12, 2, 40], ['CR1632', 16, 3.2, 130], ['CR2450', 24, 5, 620]] as const) {
    dev(`coin_${code}`, `${code} Lithium Coin Cell 3 V`, P, `${dia} mm coin cell, about ${mah} mAh; for RTCs, remotes and tiny wearables`, [kebab(code), ...(code === 'CR2032' ? ['coin cell', 'button cell', 'coin battery'] : [])],
      { shape: 'disc', w: dia, h, d: dia, color: '#b9bec4', pins: 'BAT+>3 BAT-', leads: 'tabs' });
  }
  dev('coin_lr44', 'LR44 / AG13 Alkaline Button Cell 1.5 V', P, 'Small alkaline button cell', ['lr44', 'ag13'], { shape: 'disc', w: 11.6, h: 5.4, d: 11.6, color: '#b9bec4', pins: 'BAT+>1.5 BAT-', leads: 'tabs' });

  for (const [s, mahs] of [[1, [150, 250, 500, 1000, 2000, 3000]], [2, [1000, 2200, 5000]], [3, [1300, 5000]], [4, [1500, 5200]], [6, [1300, 5000]]] as const) {
    for (const mah of mahs) {
      const v = Number((3.7 * s).toFixed(1));
      const conn = s === 1 ? (mah <= 500 ? 'JST-PH' : 'JST-PH 2.0') : s === 2 && mah === 1000 ? 'JST' : 'XT60';
      dev(`lipo_${s}s_${mah}`, `LiPo ${s}S ${v} V ${mah} mAh (${conn})`, P, `Lithium-polymer pack, ${s} cell${s > 1 ? 's' : ''} (${(4.2 * s).toFixed(1)} V full). Charge only with a balance / LiPo charger; never puncture or over-discharge`,
        [`${s}s lipo ${mah}mah`, `${s}s ${mah}mah`, `${v}v ${mah}mah`, ...(s === 1 && mah === 1000 ? ['lipo battery', 'lipo', '3.7v lipo', 'li-po battery'] : []), ...(s === 2 && mah === 2200 ? ['2s lipo'] : []), ...(s === 4 && mah === 1500 ? ['4s lipo'] : [])],
        { shape: 'box', w: Math.round(25 + Math.sqrt(mah * s) * 1.1), h: Math.round(5 + s * 6), d: Math.round(18 + Math.sqrt(mah) * 0.5), color: '#1a1a1a', accent: '#f9a825', pins: `BAT+>${v} BAT-` });
    }
  }
  for (const [ah, v, w, h, d] of [[1.2, 12, 97, 52, 43], [4.5, 12, 90, 101, 70], [7, 12, 151, 94, 65], [4.5, 6, 70, 101, 47]] as const) {
    dev(`sla_${v}v_${ah}ah`, `Sealed Lead-Acid Battery ${v} V ${ah} Ah`, P, 'Rechargeable SLA / VRLA battery for UPS, solar and large robots; charge with a lead-acid charger', [`${v}v ${ah}ah battery`, ...(v === 12 && ah === 7 ? ['lead acid battery', 'sla battery', '12v battery'] : [])],
      { shape: 'box', w, h, d, color: '#1a1a1a', accent: '#c62828', pins: `BAT+>${v} BAT-`, leads: 'tabs' });
  }

  const holder = (id: string, name: string, desc: string, aliases: readonly string[], v: number, w: number, h: number, d: number) =>
    dev(id, name, P, desc, aliases, { shape: 'box', w, h, d, color: '#1a1a1a', pins: `V+>${v} V-` });
  for (const n of [1, 2, 3, 6, 8] as const) holder(`holder_${n}xaa`, `${n} x AA Battery Holder (${(1.5 * n).toFixed(1)} V)`, `Holder for ${n} AA cells in series with wire leads`, [`${n}xaa holder`, `${n} aa battery holder`, ...(n === 2 ? ['aa battery holder', 'battery holder'] : [])], 1.5 * n, 58, 16, 15 * n);
  for (const n of [2, 3, 4] as const) holder(`holder_${n}xaaa`, `${n} x AAA Battery Holder (${(1.5 * n).toFixed(1)} V)`, `Holder for ${n} AAA cells in series`, [`${n}xaaa holder`, `${n} aaa battery holder`], 1.5 * n, 50, 12, 11 * n);
  holder('holder_9v_snap', '9 V Battery Snap Clip with Barrel Jack', 'PP3 snap with leads and a 5.5 x 2.1 mm plug for Arduino', ['9v snap', '9v clip', 'battery snap', '9v battery clip'], 9, 30, 10, 26);
  for (const n of [1, 2, 3, 4] as const) holder(`holder_${n}x18650`, `${n} x 18650 Battery Holder (${(3.7 * n).toFixed(1)} V series)`, `Holder for ${n} 18650 cells in series with wire leads. Add a ${n}S BMS`, [`${n}x18650 holder`, `${n} 18650 holder`, ...(n === 2 ? ['18650 holder', '18650 battery holder'] : [])], Number((3.7 * n).toFixed(1)), 78, 21, 21 * n);
  holder('holder_21700', '1 x 21700 Battery Holder', 'Single 21700 cell holder with leads', ['21700 holder'], 3.7, 80, 24, 24);
  holder('holder_cr2032_switch', 'CR2032 Coin Cell Holder with Switch', 'Coin cell holder with on/off switch and leads, for wearables', ['coin cell holder', 'cr2032 holder'], 3, 30, 8, 25);
  holder('holder_23a_12v', '23A 12 V Battery Holder', 'Holder for the small 12 V remote-control battery', ['23a battery'], 12, 32, 12, 14);
  radial('holder_cr2032_pcb', { name: 'CR2032 PCB Coin Cell Holder', category: P, description: 'Through-hole coin cell holder for RTC backup', aliases: ['cr2032 pcb holder', 'coin cell socket'] }, { shape: 'disc', w: 22, h: 5, pitch: 20, color: '#1a1a1a', pins: 'BAT+>3 BAT-', roles: ['power_out', 'gnd'], lift: 0 });

  const adapter = (id: string, name: string, desc: string, aliases: readonly string[], v: number) =>
    dev(id, name, P, desc, aliases, { shape: 'box', w: 60, h: 35, d: 45, color: '#1a1a1a', pins: `V+>${v} GND`, leads: 'wires' });
  for (const [v, a] of [[5, 1], [5, 2], [5, 3], [9, 1], [9, 2], [12, 1], [12, 2], [12, 5], [24, 2], [19, 3.4]] as const) {
    adapter(`adapter_${v}v_${a}a`, `${v} V ${a} A DC Wall Adapter (5.5 x 2.1 mm)`, `Plug-in switch-mode adapter, centre-positive barrel plug`, [`${v}v ${a}a adapter`, `${v}v adapter`, `${v}v power supply`, `${v}v ${a}a power supply`, ...(v === 12 && a === 2 ? ['wall adapter', 'dc adapter', 'power adapter'] : [])], v);
  }
  adapter('usb_charger_5v_2a', 'USB Wall Charger 5 V 2 A + Cable', 'USB-A charger and cable for powering boards and LED strips', ['usb charger', 'phone charger', 'usb power supply', 'usb power'], 5);
  adapter('usb_c_pd_65w', 'USB-C PD Charger 65 W', 'Power Delivery charger: 5/9/15/20 V; pair with a PD trigger board to get 12 or 20 V', ['usb c charger', 'pd charger'], 5);
  adapter('power_bank_10000', 'USB Power Bank 10000 mAh (5 V)', 'Portable 5 V supply for robots and Raspberry Pi; some switch off at low current', ['power bank', 'powerbank'], 5);
  adapter('bench_psu_30v5a', 'Bench Power Supply 0–30 V 5 A (shown at 12 V)', 'Adjustable lab supply with current limit — set the limit before connecting a circuit', ['bench power supply', 'lab power supply', 'variable power supply'], 12);
  adapter('atx_psu', 'ATX PC Power Supply (12 V / 5 V / 3.3 V)', 'Computer PSU used as a bench supply; shown with its 12 V rail. Mains inside', ['atx power supply', 'pc power supply'], 12);
  for (const [v, w, mm] of [[5, 1, [110, 69]], [5, 2, [136, 110]], [5, 3.5, [165, 135]], [6, 1, [110, 60]], [6, 2, [136, 110]], [6, 3, [165, 135]], [12, 5, [190, 200]], [12, 10, [350, 240]], [12, 20, [420, 340]], [12, 50, [540, 530]], [12, 100, [1000, 670]], [18, 10, [350, 240]]] as const) {
    dev(`solar_${v}v_${w}w`, `Solar Panel ${v} V ${w} W`, P, `Polycrystalline/mono panel, ${mm[0]} x ${mm[1]} mm; open-circuit voltage about ${Math.round(v * 1.2)} V. Charge batteries through a solar charge controller (CN3791, MPPT)`,
      [`${v}v ${w}w solar panel`, `${w}w solar panel`, `${v}v solar panel`, ...(v === 6 && w === 2 ? ['solar panel', 'small solar panel', 'solar cell'] : []), ...(v === 12 && w === 10 ? ['12v solar panel'] : [])],
      { shape: 'panel', w: mm[0], h: 3, d: mm[1], color: '#0d47a1', accent: '#90caf9', pins: `+>${v} -`, leads: 'wires' });
  }
  dev('solar_cell_05v', 'Solar Cell 0.5 V 52 x 38 mm', P, 'Single solar cell for series strings and science kits', ['solar cell 0.5v'], { shape: 'panel', w: 52, h: 2, d: 38, color: '#0d47a1', accent: '#90caf9', pins: '+>0.5 -', leads: 'wires' });
  dev('solar_charge_controller_pwm', 'PWM Solar Charge Controller 10 A 12/24 V', P, 'Charges a 12 V lead-acid or lithium battery from a panel and switches the load; USB outputs', ['solar charge controller', 'solar controller'],
    { shape: 'box', w: 133, h: 33, d: 70, color: '#1565c0', pins: 'PV+<50 PV-~ BAT+~ BAT-~ LOAD+>12 LOAD-~', leads: 'tabs' });
  dev('inverter_12v_300w', 'Inverter 12 V DC to 230 V AC 300 W', P, 'Mains output: only with proper enclosure, fusing and care', ['inverter', 'power inverter'], { shape: 'box', w: 150, h: 60, d: 100, color: '#424242', pins: 'BAT+<15 BAT-', leads: 'tabs' });
  dev('smps_s_120_12', 'Enclosed SMPS 12 V 10 A (S-120-12)', P, 'Mains-in enclosed supply; mains wiring must be covered and fused', ['12v 10a power supply', 'smps 12v 10a', 's-120-12'], { shape: 'box', w: 199, h: 40, d: 98, color: '#b9bec4', pins: 'L~ N~ V+>12 V-', leads: 'tabs' });
}

/* ------------------------------------------------------------------ switches and input devices */

function inputs(): void {
  const I: PartCategory = 'Input';
  const c = (name: string, description: string, aliases: readonly string[]) => ({ name, category: I, description, aliases });
  for (const h of [4.3, 5, 7, 9.5, 13, 17]) {
    radial(`tact_6x6_${String(h).replace('.', '_')}`, c(`Tactile Switch 6 x 6 x ${h} mm`, 'Momentary push button. Its four legs are connected in pairs, shown as two terminals; use INPUT_PULLUP and wire to GND', [`6x6x${h} button`, `${h}mm tactile switch`, ...(h === 13 ? ['tall push button'] : [])]),
      { shape: 'box', w: 6, h, d: 6, pitch: 6.5, color: '#1a1a1a', top: '#1a1a1a', pins: 'A~ B~', lift: 0 });
  }
  radial('tact_12x12', c('Tactile Switch 12 x 12 mm with Cap', 'Large momentary button with coloured round cap; four legs in two pairs', ['12x12 button', 'big push button', 'button with cap', 'push button']), { shape: 'box', w: 12, h: 7.3, d: 12, pitch: 12.5, color: '#1a1a1a', top: '#e53935', pins: 'A~ B~', lift: 0 });
  radial('tact_2pin_6x3', c('2-Pin Tactile Switch 6 x 3.5 mm', 'Two-leg mini push button', ['2 pin button', 'mini push button']), { shape: 'box', w: 6, h: 4.3, d: 3.5, pitch: 5, color: '#1a1a1a', top: '#f5f5f5', pins: 'A~ B~', lift: 0 });
  for (const [mm, latch] of [[12, false], [16, false], [16, true], [19, false], [22, false], [22, true]] as const) {
    radial(`metal_button_${mm}mm_${latch ? 'latch' : 'mom'}`, c(`Metal Push Button ${mm} mm ${latch ? 'Latching' : 'Momentary'} (waterproof)`, `Stainless panel button, ${latch ? 'push on / push off' : 'momentary'}, NO contact shown`, [`${mm}mm metal button`, ...(mm === 16 && !latch ? ['metal button', 'waterproof button', 'panel button'] : []), ...(mm === 16 && latch ? ['latching button', 'latching switch'] : [])]),
      { shape: 'cyl', w: mm, h: 20, pitch: 5, color: '#b9bec4', pins: 'C~ NO~', labels: ['Common', 'Normally open'], lift: 0 });
  }
  radial('estop_22mm', c('Emergency Stop Mushroom Button 22 mm (NC)', 'Red latching E-stop; break the motor power or enable line through its normally closed contact', ['emergency stop', 'e-stop', 'estop', 'kill switch', 'mushroom button']), { shape: 'dome', w: 40, h: 50, pitch: 10, color: '#d32f2f', pins: 'NC1~ NC2~', lift: 0 });
  for (const [mm, color] of [[24, '#e53935'], [30, '#1e88e5']] as const) {
    radial(`arcade_button_${mm}`, c(`Arcade Push Button ${mm} mm`, 'Microswitch arcade button for game controllers and kiosks', [`${mm}mm arcade button`, ...(mm === 30 ? ['arcade button', 'game button'] : [])]), { shape: 'dome', w: mm, h: 32, pitch: 6.3, color, pins: 'COM~ NO~', lift: 0 });
  }
  radial('pbs110', c('PBS-110 Mini Push Button (7 mm panel)', 'Small panel-mount momentary push button', ['pbs 110', 'panel push button', 'mini panel button']), { shape: 'cyl', w: 10, h: 18, pitch: 5, color: '#e53935', pins: 'A~ B~', lift: 0 });
  radial('r13_507', c('R13-507 Round Push Button 16 mm', 'Panel momentary button, 3 A 250 V', ['r13 507']), { shape: 'cyl', w: 16, h: 20, pitch: 6, color: '#212121', pins: 'A~ B~', lift: 0 });
  radial('cherry_mx_switch', c('Mechanical Keyboard Switch (MX style)', 'Two-pin key switch for custom keyboards and macro pads; fit a diode per key in a matrix', ['keyboard switch', 'mx switch', 'cherry mx', 'mechanical key switch', 'macro pad key']), { shape: 'box', w: 15.6, h: 11.6, d: 15.6, pitch: 6.35, color: '#1a1a1a', top: '#e53935', pins: 'A~ B~', lift: 0 });

  const tog = (id: string, name: string, desc: string, aliases: readonly string[], pins: string, w: number, h: number, pitch: number, shape: 'box' | 'cyl' = 'box', color = '#b9bec4') =>
    radial(id, c(name, desc, aliases), { shape, w, h, d: w * 0.8, pitch, color, pins, lift: 0 });
  tog('mts101', 'MTS-101 Mini Toggle Switch SPST (on-off)', '6 mm panel toggle, 2 pins', ['mts101', 'toggle switch spst', 'toggle switch'], 'A~ B~', 13, 25, 4.7);
  tog('mts102', 'MTS-102 Mini Toggle Switch SPDT (on-on)', '6 mm panel toggle, 3 pins: common in the middle', ['mts102', 'spdt toggle', 'mini toggle switch'], 'A~ COM~ B~', 13, 25, 4.7);
  tog('mts103', 'MTS-103 Mini Toggle Switch SPDT (on-off-on)', 'Centre-off toggle for forward / off / reverse', ['mts103', 'on off on switch', 'center off toggle'], 'A~ COM~ B~', 13, 25, 4.7);
  tog('mts202', 'MTS-202 Mini Toggle Switch DPDT (on-on)', '6-pin double-pole toggle, used for polarity reversing', ['mts202', 'dpdt toggle', 'dpdt switch'], 'A1~ COM1~ B1~ A2~ COM2~ B2~', 13, 25, 2.4);
  tog('kn3c_toggle', 'Heavy Toggle Switch 15 A 250 V (KN3C)', 'Large SPST panel toggle for main power', ['kn3c', 'heavy toggle switch', 'main power switch'], 'A~ B~', 20, 40, 8);
  tog('toggle_cover_missile', 'Aircraft Toggle Switch with Safety Cover 12 V', 'Flip-cover toggle with LED for arming switches', ['missile switch', 'safety cover switch', 'arming switch'], 'GND ACC~ PWR~', 24, 50, 6, 'box', '#d32f2f');
  tog('ss12d00', 'SS12D00 Slide Switch SPDT (PCB)', 'Tiny 3-pin slide switch for power and mode selection', ['slide switch', 'ss12d00', 'spdt slide switch'], 'A~ COM~ B~', 8.6, 9, 2.54, 'box', '#1a1a1a');
  tog('ss23_dpdt_slide', 'SS-23 DPDT Slide Switch', '6-pin double-pole slide switch', ['dpdt slide switch'], 'A1~ COM1~ B1~ A2~ COM2~ B2~', 12, 10, 2, 'box', '#1a1a1a');
  tog('kcd3_lit', 'KCD3 Illuminated Rocker Switch 16 A (3-pin, 12 V lamp)', 'Lighted on/off rocker for power inlets', ['lighted rocker switch', 'kcd3', 'illuminated switch'], 'LAMP~ IN~ OUT~', 21, 30, 6, 'box', '#d32f2f');
  tog('kcd2_dpst', 'KCD2 DPST Rocker Switch (4-pin)', 'Double-pole on/off rocker', ['kcd2', 'dpst rocker'], 'A1~ B1~ A2~ B2~', 21, 28, 5, 'box', '#1a1a1a');
  tog('round_rocker', 'Round Rocker Switch 20 mm SPST', 'Round panel rocker for lamps and gadgets', ['round rocker switch'], 'A~ B~', 20, 25, 6, 'cyl', '#1a1a1a');
  tog('key_switch', 'Key Lock Switch SPST', 'On/off switch operated by a key', ['key switch', 'keylock switch'], 'A~ B~', 19, 30, 6, 'cyl', '#b9bec4');
  tog('foot_switch', 'Foot Pedal Switch (momentary)', 'Floor pedal switch for machines and page turners', ['foot switch', 'foot pedal'], 'COM~ NO~', 90, 30, 10, 'box', '#1a1a1a');
  tog('reed_switch_glass', 'Reed Switch 2 x 14 mm (normally open, glass)', 'Closes near a magnet: door / window sensors and counters. Fragile glass leads', ['reed switch', 'magnetic switch', 'door sensor reed'], 'A~ B~', 14, 2.5, 20, 'box', '#e0f7fa');
  tog('door_sensor_mc38', 'MC-38 Wired Door / Window Magnetic Sensor', 'Surface-mount reed sensor with magnet, wire leads', ['door sensor', 'window sensor', 'mc38', 'magnetic door sensor'], 'A~ B~', 27, 14, 10, 'box', '#f5f5f5');
  tog('tilt_ball_sw200d', 'SW-200D Tilt Ball Switch', 'Ball switch that closes when upright', ['tilt switch', 'ball switch', 'sw200d'], 'A~ B~', 6, 12, 2.54, 'cyl', '#b9bec4');
  tog('mercury_free_vibration_sw18010p', 'SW-18010P Vibration Spring Switch', 'Spring switch that closes momentarily on shock', ['vibration switch', 'sw18010p', 'shock switch'], 'A~ B~', 6, 13, 2.54, 'cyl', '#b9bec4');
  tog('rotary_switch_1p12t', 'Rotary Switch 1P12T (shown 4 positions)', 'Panel rotary selector; common plus first four throws shown', ['rotary switch', 'selector switch', 'mode selector'], 'COM~ T1~ T2~ T3~ T4~', 26, 30, 4, 'cyl', '#1a1a1a');
  tog('ec11_encoder', 'EC11 Rotary Encoder with Push Switch (bare)', 'Incremental quadrature encoder, 20 detents; A, C (common), B on one side and the switch on the other', ['ec11', 'bare rotary encoder', 'rotary encoder bare'], 'A~ C~ B~ SW1~ SW2~', 12, 20, 2.5, 'box', '#b9bec4');

  for (const [id, name, desc, aliases, pins, w, d] of [
    ['microswitch_kw11_lever', 'Micro Limit Switch KW11-3Z (lever)', 'Snap-action limit switch with lever: COM, NO and NC tabs; end stops and bumpers', ['limit switch', 'micro switch', 'microswitch', 'end stop switch', 'kw11', 'bumper switch'], 'COM~ NO~ NC~', 28, 10],
    ['microswitch_ss5gl', 'Mini Micro Switch SS-5GL', 'Small snap-action switch for printers and robots', ['ss5gl', 'mini limit switch'], 'COM~ NO~ NC~', 20, 6.5],
    ['microswitch_v156', 'Heavy Micro Switch V-156 15 A', 'Large snap-action switch', ['v156', 'heavy limit switch'], 'COM~ NO~ NC~', 28, 16],
  ] as const) {
    dev(id, name, I, desc, aliases, { shape: 'box', w, h: 16, d, color: '#1a1a1a', pins, leads: 'tabs' });
  }
  for (const n of [1, 2, 3, 5, 6, 8, 10, 12]) {
    dip(`dip_switch_${n}`, { name: `DIP Switch ${n}-Position`, category: I, description: `${n} slide switches in a DIP package for addresses and configuration`, aliases: [`${n} position dip switch`, `${n} way dip switch`, ...(n === 8 ? ['dip switch'] : [])], color: '#d32f2f' },
      Array.from({ length: n }, (_, i) => `S${i + 1}A~`).join(' ') + ' ' + Array.from({ length: n }, (_, i) => `S${n - i}B~`).join(' '), { label: 'ON' });
  }

  const M = (id: string, name: string, desc: string, aliases: readonly string[], o: Parameters<typeof mod>[5]) => mod(id, name, I, desc, aliases, o);
  M('keypad_3x4_membrane', '3x4 Membrane Keypad (12 keys)', 'Phone-style matrix keypad: four rows, three columns', ['3x4 keypad', '12 key keypad', 'phone keypad'], { w: 51, d: 64, color: '#1a1a1a', vio: 5.5, S: 'R1 R2 R3 R4 C1 C2 C3', feature: { f: 'blocks', color: '#1e88e5', n: 3, h: 1 }, tall: 2 });
  M('keypad_1x4_membrane', '1x4 Membrane Keypad', 'Four-key strip with a common line', ['1x4 keypad', '4 key keypad'], { w: 69, d: 20, color: '#1a1a1a', vio: 5.5, S: 'COM K1 K2 K3 K4', tall: 2 });
  M('keypad_4x4_pcb', '4x4 Matrix Keypad (PCB tactile)', 'Sixteen tactile switches in a matrix on a PCB', ['4x4 button matrix', 'keypad pcb'], { w: 64, d: 64, color: '#1565c0', vio: 5.5, S: 'R1 R2 R3 R4 C1 C2 C3 C4', feature: { f: 'blocks', color: '#1a1a1a', n: 4, h: 4 } });
  M('keypad_analog_5btn', '5-Button Analog Keypad (one wire)', 'Five buttons on a resistor ladder: read all of them on one analog pin', ['analog keypad', 'ad keypad', '5 button keypad'], { w: 60, d: 22, color: '#1565c0', vio: 5.5, vmax: 5.5, N: 'GND VCC OUT', feature: { f: 'blocks', color: '#1a1a1a', n: 5, h: 4 } });
  M('joystick_shield', 'Joystick Shield for Arduino (Funduino)', 'Uno shield with a thumb joystick on A0/A1 and seven buttons on D2–D8. Simplified to the used pins', ['joystick shield', 'funduino joystick'], { w: 53, d: 69, color: '#1a1a1a', vmax: 5.5, vio: 5.5, S: 'GND 5V A0 A1 D2 D3 D4 D5 D6 D7 D8', feature: { f: 'knob', dia: 25 }, tall: 30 });
  M('joystick_3axis', '3-Axis Joystick Module (X, Y, twist)', 'Analog joystick with rotation axis and push switch', ['3 axis joystick'], { w: 40, d: 40, color: '#1a1a1a', vmax: 5.5, vio: 5.5, S: 'GND VCC X Y Z SW', feature: { f: 'knob', dia: 20 }, tall: 35 });
  M('ps2_controller_receiver', 'PS2 Wireless Controller + Receiver', '2.4 GHz gamepad with a receiver that speaks the PS2 protocol (DATA, CMD, ATT, CLK); 3.3 V supply', ['ps2 controller', 'ps2 joystick', 'wireless gamepad', 'ps2 receiver', 'gamepad'], { w: 30, d: 36, color: '#1a1a1a', vmax: 3.6, vio: 5.5, S: 'DATA CMD MOTOR GND VCC ATT CLK ACK', feature: { f: 'chip', w: 10, d: 10 } });
  M('rf_433_remote_m4', '433 MHz 4-Button Remote + M4 Receiver', 'Key-fob remote with a 4-output decoded receiver (D0–D3, VT valid-transmission)', ['433mhz remote', 'rf remote', 'wireless remote', 'key fob remote'], { w: 30, d: 40, color: '#1565c0', vmax: 5.5, vio: 5.5, N: 'GND 5V D0 D1 D2 D3 VT', feature: { f: 'chip', w: 8, d: 8 } });
  M('flysky_fs_ia6b', 'FlySky FS-iA6B 6-Channel RC Receiver', '2.4 GHz AFHDS-2A receiver: six PWM channels, PPM and iBUS. Servo-style rows simplified to one signal each', ['fs ia6b', 'flysky receiver', 'rc receiver', 'radio receiver', 'ibus receiver'], { w: 47, d: 33, color: '#1a1a1a', vmax: 6.5, vio: 5.5, E: 'CH1 CH2 CH3 CH4 CH5 CH6 IBUS VCC GND', feature: { f: 'none' }, tall: 15 });
  M('elrs_receiver', 'ExpressLRS 2.4 GHz Receiver (CRSF)', 'Tiny long-range receiver for drones and robots; UART CRSF protocol', ['elrs', 'expresslrs', 'crsf receiver', 'elrs receiver'], { w: 12, d: 18, color: '#1a1a1a', vmax: 5.5, vio: 3.6, S: 'GND 5V TX RX', feature: { f: 'chip', w: 5, d: 5 } });
  M('frsky_xm_plus', 'FrSky XM+ SBUS Receiver', 'Micro full-range receiver with SBUS output', ['xm+', 'sbus receiver', 'frsky receiver'], { w: 12, d: 22, color: '#1a1a1a', vmax: 10, vio: 3.6, S: 'SBUS 5V GND', feature: { f: 'chip', w: 5, d: 5 } });
  part('rc_transmitter_fsi6x', 'FlySky FS-i6X 10-Channel RC Transmitter', I, 'Hand-held 2.4 GHz radio for RC cars, planes and drones; binds to an FS-iA6B receiver (no wired terminals)', ['rc transmitter', 'flysky', 'fs i6x', 'radio controller', 'rc remote'],
    { shape: 'box', w: 180, h: 190, d: 100, color: '#1a1a1a' });
  M('mouse_trackball_module', 'Mini Trackball Module (I2C)', 'Small RGB trackball for navigation, I2C', ['trackball'], { w: 25, d: 25, color: '#1a1a1a', vmax: 5.5, vio: 3.6, S: 'VCC GND SCL SDA INT', feature: { f: 'dome', dia: 10 } });
  M('nunchuk_adapter', 'Wii Nunchuk Adapter (I2C)', 'Breakout for a Nunchuk: joystick, accelerometer and two buttons over I2C', ['nunchuk', 'wii nunchuk'], { w: 15, d: 18, color: '#1565c0', vmax: 3.6, vio: 3.6, N: 'GND 3V3 SDA SCL', feature: { f: 'none' } });
}

/* ------------------------------------------------------------------ connectors */

function connectors(): void {
  const K: PartCategory = 'Connectors';
  const c = (name: string, description: string, aliases: readonly string[]) => ({ name, category: K, description, aliases });
  for (let n = 1; n <= 40; n += 1) {
    strip(`header_male_1x${n}`, c(`Male Pin Header 1x${n} (2.54 mm)`, 'Straight breakaway header strip', [`1x${n} male header`, `${n} pin header`, ...(n === 40 ? ['male header', 'pin header', 'berg strip', 'header pins'] : [])]), { cols: n });
  }
  for (let n = 2; n <= 20; n += 1) strip(`header_male_2x${n}`, c(`Male Pin Header 2x${n} (2.54 mm)`, 'Double-row straight header', [`2x${n} male header`, `2x${n} header`]), { cols: n, rows: 2 });
  for (let n = 1; n <= 20; n += 1) {
    strip(`header_female_1x${n}`, c(`Female Header 1x${n} (2.54 mm)`, 'Socket strip for plugging modules and jumpers', [`1x${n} female header`, `${n} pin female header`, ...(n === 20 ? ['female header', 'socket strip'] : [])]), { cols: n, female: true });
  }
  for (const n of [3, 5, 6, 8, 10, 20]) strip(`header_female_2x${n}`, c(`Female Header 2x${n} (2.54 mm)`, 'Double-row socket', [`2x${n} female header`]), { cols: n, rows: 2, female: true });
  strip('header_rpi_2x20_female', c('2x20 Female Header (Raspberry Pi HAT)', 'Stacking header for Pi HATs', ['pi hat header', '40 pin header', 'gpio header']), { cols: 20, rows: 2, female: true, h: 8.5 });
  strip('header_long_stacking_1x8', c('Stacking Header 1x8 (long pins)', 'Arduino shield stacking header', ['stacking header']), { cols: 8, female: true, h: 8.5 });

  const jst: Array<[string, number, number[], string, readonly string[]]> = [
    ['JST-XH', 2.5, [2, 3, 4, 5, 6, 7, 8], '#f5f5f5', ['xh connector', 'balance connector']], ['JST-PH', 2.0, [2, 3, 4, 5, 6], '#f5f5f5', ['ph connector', 'ph2.0']],
    ['JST-SH', 1.0, [2, 3, 4, 5, 6], '#f5f5f5', ['sh connector']], ['JST-ZH', 1.5, [2, 3, 4, 5, 6], '#f5f5f5', ['zh connector', 'zh1.5']],
    ['JST-GH', 1.25, [2, 3, 4, 5, 6, 8], '#f5f5f5', ['gh connector', 'pixhawk connector']], ['Molex PicoBlade', 1.25, [2, 3, 4, 5, 6], '#f5f5f5', ['picoblade', 'molex 1.25']],
    ['Molex KK 254', 2.54, [2, 3, 4, 5, 6], '#f5f5f5', ['kk connector', 'molex kk']], ['Dupont Housing', 2.54, [1, 2, 3, 4, 5, 6, 8, 10], '#1a1a1a', ['dupont connector', 'dupont housing', 'jumper housing']],
  ];
  for (const [family, pitch, counts, color, aliases] of jst) {
    for (const n of counts) {
      strip(`${family}_${n}p`, c(`${family} ${n}-Pin Header (${pitch} mm)`, `${family} wire-to-board connector, PCB header side`, [`${kebab(family)} ${n} pin`, `${kebab(family)} ${n}p`, ...(n === 2 ? [kebab(family), ...aliases] : [])]), { cols: n, pitch, color, h: pitch * 2.4 });
    }
  }
  strip('qwiic_stemma_qt', c('Qwiic / STEMMA QT 4-Pin Connector (JST-SH)', 'Solderless I2C connector: GND, 3.3 V, SDA, SCL', ['qwiic', 'stemma qt', 'stemma', 'qwiic connector']), { cols: 4, pitch: 1, color: '#f5f5f5', h: 3, names: 'GND 3V3 SDA SCL' });
  strip('grove_4pin', c('Grove 4-Pin Connector (2.0 mm)', 'Seeed Grove connector: signal, signal, VCC, GND', ['grove', 'grove connector']), { cols: 4, pitch: 2, color: '#f5f5f5', h: 5, names: 'SIG1 SIG2 VCC GND' });
  for (const [p, mm] of [[3, 5.08], [2, 3.5], [3, 3.5], [4, 3.5], [2, 7.5], [4, 5.08]] as const) {
    strip(`screw_terminal_${p}p_${String(mm).replace('.', '_')}`, c(`Screw Terminal Block ${p}-Pin ${mm} mm (KF301 / DG301)`, 'PCB screw terminal for power and motor wires', [`${p} pin screw terminal`, `${p}p terminal block`, ...(p === 3 && mm === 5.08 ? ['3 pin terminal block'] : [])]),
      { cols: p, pitch: mm, female: true, color: '#1565c0', h: 10 });
  }
  strip('barrier_strip_6', c('Barrier Terminal Strip 6-Way (TB-1506)', 'Screw barrier strip for joining power wires', ['barrier strip', 'terminal strip']), { cols: 6, pitch: 9.5, female: true, color: '#1a1a1a', h: 15 });
  strip('wago_221_3', c('Lever Wire Connector 3-Way (WAGO 221-413 style)', 'Tool-free splice for joining three wires', ['wago', 'lever connector', 'wire nut']), { cols: 3, pitch: 6, female: true, color: '#f5f5f5', h: 8 });
  strip('wago_221_5', c('Lever Wire Connector 5-Way', 'Tool-free splice for five wires', ['wago 5']), { cols: 5, pitch: 6, female: true, color: '#f5f5f5', h: 8 });

  for (const [id, name, desc, aliases, names, pitch, color, h] of [
    ['xt30', 'XT30 Connector Pair', '15 A battery connector for small drones', ['xt30'], 'POS NEG', 5, '#f9a825', 8],
    ['xt60', 'XT60 Connector Pair', '60 A battery connector, standard on RC LiPos', ['xt60', 'battery connector'], 'POS NEG', 7.2, '#f9a825', 10],
    ['xt90', 'XT90 Connector Pair', '90 A connector for large packs', ['xt90'], 'POS NEG', 10.9, '#f9a825', 14],
    ['ec5', 'EC5 Connector Pair', '120 A connector for large RC packs', ['ec5'], 'POS NEG', 10, '#1565c0', 14],
    ['deans_t', 'Deans T-Plug Pair', 'Ultra T-plug for RC batteries', ['deans', 't plug', 't-plug'], 'POS NEG', 7, '#c62828', 10],
    ['jst_rcy', 'JST-RCY (BEC) 2-Pin Connector', 'Small red 2-pin power connector', ['jst rcy', 'bec connector', 'jst red connector'], 'POS NEG', 2.5, '#c62828', 6],
    ['mr30', 'MR30 3-Pin Motor Connector', 'Amass 3-pin brushless motor connector', ['mr30'], 'A B C', 4, '#f9a825', 8],
    ['bullet_35', '3.5 mm Bullet Connector Set (3 pairs)', 'Gold bullets for motor-to-ESC wires', ['bullet connector', '3.5mm bullet'], 'A B C', 6, '#d4af37', 10],
    ['anderson_pp45', 'Anderson Powerpole 45 A Pair', 'Genderless DC power connector', ['anderson', 'powerpole'], 'POS NEG', 8, '#c62828', 12],
    ['banana_jack_pair', '4 mm Banana Jack / Binding Post Pair', 'Panel binding posts for power supplies and meters', ['banana jack', 'binding post', 'banana plug'], 'RED BLACK', 19, '#c62828', 25],
    ['dc_jack_5521', 'DC Barrel Jack 5.5 x 2.1 mm (PCB, DC-005)', 'Centre-positive power jack: PIN (+), SLEEVE (−), SW (switch)', ['dc jack', 'barrel jack', 'dc power jack', '5.5x2.1 jack', 'dc005'], 'PIN SLEEVE SW', 4.7, '#1a1a1a', 11],
    ['dc_jack_pigtail_f', 'DC Barrel Female Pigtail with Screw Terminal', 'Adapter from a 5.5 x 2.1 mm plug to bare wires', ['dc female connector', 'barrel jack adapter'], 'POS NEG', 5, '#1a1a1a', 12],
    ['dc_plug_pigtail_m', 'DC Barrel Male Plug Pigtail (5.5 x 2.1 mm)', 'Male plug with leads to power a board from a supply', ['dc male plug', 'barrel plug'], 'POS NEG', 5, '#1a1a1a', 12],
    ['audio_jack_35_pj307', '3.5 mm Stereo Audio Jack (PJ-307, PCB)', 'Headphone jack: tip (L), ring (R), sleeve (GND)', ['audio jack', '3.5mm jack', 'headphone jack', 'aux jack'], 'TIP RING GND', 3.5, '#1a1a1a', 6],
    ['audio_jack_635', '6.35 mm (1/4") Mono Jack', 'Guitar / instrument jack: tip and sleeve', ['6.35mm jack', 'guitar jack', 'quarter inch jack'], 'TIP GND', 7, '#b9bec4', 15],
    ['rca_jack', 'RCA Jack (PCB)', 'Phono connector for audio and composite video', ['rca jack', 'rca connector', 'phono jack'], 'SIG GND', 5, '#d32f2f', 12],
    ['bnc_jack', 'BNC Jack (PCB)', '50 Ω coax connector for scopes and RF', ['bnc', 'bnc connector'], 'SIG GND', 5, '#b9bec4', 12],
    ['sma_jack', 'SMA Female Edge Connector', 'RF antenna connector for LoRa, GPS and Wi-Fi modules', ['sma', 'sma connector', 'antenna connector'], 'SIG GND', 4, '#d4af37', 8],
    ['rj45_jack', 'RJ45 Ethernet Jack (8P8C, PCB)', 'Network or RS-485 / CAN cabling jack', ['rj45', 'ethernet jack', 'rj45 connector'], '1 2 3 4 5 6 7 8', 1.27, '#b9bec4', 13],
    ['rj11_jack', 'RJ11 / RJ12 Jack (6P6C)', 'Telephone-style modular jack', ['rj11', 'rj12'], '1 2 3 4 5 6', 1.27, '#b9bec4', 11],
    ['usb_a_female_pcb', 'USB-A Female Connector (PCB)', 'USB-A socket: VBUS, D−, D+, GND', ['usb a female', 'usb socket'], 'VBUS D- D+ GND', 2.5, '#b9bec4', 7],
    ['usb_c_6pin', 'USB-C 6-Pin Power Socket', 'Power-only USB-C socket with CC resistor pins', ['usb c socket', 'usb c power connector', 'type c connector'], 'GND VBUS CC1 CC2 VBUS GND', 1.5, '#b9bec4', 3.5],
    ['micro_usb_female_pcb', 'Micro-USB Female Connector', 'Micro-B socket: VBUS, D−, D+, ID, GND', ['micro usb socket', 'micro usb connector'], 'VBUS D- D+ ID GND', 0.65, '#b9bec4', 3],
    ['gx12_4', 'GX12 4-Pin Aviation Connector', 'Round panel connector for sensors and steppers', ['gx12', 'aviation connector'], '1 2 3 4', 3, '#b9bec4', 18],
    ['gx16_4', 'GX16 4-Pin Aviation Connector', 'Larger round panel connector', ['gx16'], '1 2 3 4', 4, '#b9bec4', 22],
    ['m12_sensor_4', 'M12 4-Pin Sensor Connector', 'Industrial sensor connector', ['m12 connector'], '1 2 3 4', 3, '#1a1a1a', 20],
    ['iec_c14_inlet', 'IEC C14 Mains Inlet with Fuse and Switch', 'Panel mains inlet: line, neutral and earth. Mains — enclose and fuse it', ['iec inlet', 'mains inlet', 'power inlet', 'c14'], 'L N PE', 8, '#1a1a1a', 25],
    ['servo_extension_3p', 'Servo Extension Lead 3-Pin (30 cm)', 'Male-female servo extension: GND, V+, signal', ['servo extension', 'servo cable', 'servo lead'], 'GND VPLUS SIG', 2.54, '#1a1a1a', 8],
    ['alligator_leads', 'Alligator Clip Test Leads (pair)', 'Crocodile clips for quick tests', ['alligator clips', 'crocodile clips', 'test leads'], 'RED BLACK', 6, '#c62828', 6],
  ] as const) {
    strip(`conn_${id}`, c(name, desc, aliases), { cols: names.split(' ').length, pitch, color, h, names });
  }
  strip('conn_db9_female', c('DB9 Female Connector (PCB)', 'RS-232 serial connector, pins 1–9', ['db9', 'db9 connector', 'serial port', 'rs232 connector']), { cols: 5, rows: 2, pitch: 2.77, color: '#b9bec4', h: 12, names: '1 2 3 4 5 6 7 8 9 SHIELD' });
  for (const [rows, cols] of [[2, 3], [2, 5], [2, 7], [2, 8], [2, 10], [2, 13], [2, 20]] as const) {
    strip(`idc_box_${rows}x${cols}`, c(`IDC Box Header ${rows}x${cols} (${rows * cols}-pin)`, 'Shrouded header for ribbon cables (ISP, JTAG, displays)', [`${rows * cols} pin idc`, `idc ${rows * cols}`, ...(cols === 3 ? ['isp header', 'icsp header'] : []), ...(cols === 5 ? ['idc connector', 'box header'] : [])]),
      { cols, rows, color: '#1a1a1a', h: 9 });
  }
  for (const n of [8, 14, 16, 18, 20, 24, 28, 40]) {
    dip(`ic_socket_${n}`, { name: `IC Socket DIP-${n}${n >= 40 ? ' (600 mil)' : ''}`, category: K, description: 'Turned-pin or dual-wipe socket so the chip can be removed', aliases: [`${n} pin ic socket`, `dip ${n} socket`, ...(n === 28 ? ['ic socket', 'dip socket'] : [])], color: '#1a1a1a' },
      Array.from({ length: n }, (_, i) => `${i + 1}~`).join(' '), { wide: n >= 40, label: '' });
  }
  dip('zif_socket_28', { name: 'ZIF Socket 28-Pin (narrow/wide)', category: K, description: 'Zero-insertion-force socket for chip programmers', aliases: ['zif socket', 'zif'], color: '#1565c0' }, Array.from({ length: 28 }, (_, i) => `${i + 1}~`).join(' '), { label: 'ZIF' });
}

/* ------------------------------------------------------------------ prototyping and mechanical */

function mechanical(): void {
  const X: PartCategory = 'Mechanical';
  const F: PartCategory = 'Drone / Frame';
  for (const [id, name, desc, aliases, w, d, color] of [
    ['breadboard_170', 'Mini Breadboard 170 Points', 'Tiny breadboard for small circuits and shields', ['mini breadboard', '170 breadboard'], 47, 35, '#f5f5f5'],
    ['breadboard_1660', 'Breadboard 1660 Points (2 x 830 on base)', 'Large breadboard with binding posts', ['large breadboard'], 175, 115, '#f5f5f5'],
    ['perfboard_5x7', 'Perfboard 5 x 7 cm (double-sided)', 'Prototype PCB with plated through-holes on 2.54 mm', ['perfboard', 'pcb prototype board', 'zero pcb', 'dot pcb', 'general purpose pcb'], 70, 50, '#2e7d32'],
    ['perfboard_7x9', 'Perfboard 7 x 9 cm', 'Prototype PCB', ['7x9 perfboard'], 90, 70, '#2e7d32'],
    ['perfboard_9x15', 'Perfboard 9 x 15 cm', 'Large prototype PCB', ['9x15 perfboard'], 150, 90, '#2e7d32'],
    ['stripboard_10x24', 'Stripboard / Veroboard 10 x 24 cm', 'Copper-strip prototype board', ['stripboard', 'veroboard'], 240, 100, '#a1887f'],
    ['breadboard_pcb_half', 'Solderable Breadboard (half-size PCB)', 'PCB with a breadboard layout for making a circuit permanent', ['solderable breadboard', 'perma proto'], 82, 55, '#f9a825'],
  ] as const) {
    part(id, name, X, desc, aliases, { shape: 'plate', w, h: 9, d, color });
  }

  for (const [id, name, desc, aliases, dia, wd, color] of [
    ['wheel_tt_65', 'TT Motor Wheel 65 mm (yellow hub)', 'Rubber-tyre wheel for TT / BO gearmotors', ['tt wheel', '65mm wheel', 'robot wheel', 'yellow wheel', 'bo wheel'], 65, 26, '#1a1a1a'],
    ['wheel_n20_43', 'N20 Wheel 43 mm (3 mm D hub)', 'Small rubber wheel for N20 motors', ['n20 wheel', '43mm wheel'], 43, 19, '#1a1a1a'],
    ['wheel_n20_34', 'N20 Wheel 34 mm', 'Small wheel for micro robots', ['34mm wheel'], 34, 7, '#1a1a1a'],
    ['wheel_85', 'Rubber Wheel 85 mm (6 mm hub)', 'Wheel for 25 mm and 37 mm gearmotors', ['85mm wheel'], 85, 38, '#1a1a1a'],
    ['wheel_100', 'Rubber Wheel 100 mm (hex hub)', 'Large wheel for heavier robots', ['100mm wheel', 'big robot wheel'], 100, 40, '#1a1a1a'],
    ['wheel_150_pneumatic', 'Pneumatic Wheel 150 mm', 'Air-filled tyre for outdoor robots and carts', ['pneumatic wheel', 'outdoor wheel'], 150, 50, '#1a1a1a'],
    ['omni_48', 'Omni Wheel 48 mm', 'Small omnidirectional wheel', ['omni wheel', 'omniwheel'], 48, 20, '#9e9e9e'],
    ['omni_58', 'Omni Wheel 58 mm (double)', 'Omni wheel for 3-wheel holonomic robots', ['58mm omni wheel'], 58, 25, '#9e9e9e'],
    ['omni_100', 'Omni Wheel 100 mm (aluminium)', 'Large omni wheel', ['100mm omni wheel'], 100, 30, '#9e9e9e'],
    ['mecanum_80', 'Mecanum Wheel 80 mm (set of 4)', 'Mecanum wheels for 37 mm motors', ['80mm mecanum'], 80, 40, '#f9a825'],
    ['mecanum_100', 'Mecanum Wheel 100 mm (set of 4)', 'Heavy-duty mecanum wheels', ['100mm mecanum'], 100, 45, '#9e9e9e'],
    ['rc_tyre_110', '1/10 RC Car Wheel and Tyre 110 mm', 'Off-road tyre on 12 mm hex hub', ['rc wheel', 'rc tyre', 'rc car wheel'], 110, 45, '#1a1a1a'],
  ] as const) {
    part(id, name, X, desc, aliases, { shape: 'wheel', w: dia, h: dia, d: wd, color });
  }
  for (const [id, name, desc, aliases, w, h, d, color, shape] of [
    ['caster_ball_cy15', 'Ball Caster CY-15A (metal ball)', 'Third-wheel ball caster for 2WD robots', ['ball caster', 'caster wheel', 'castor', 'support wheel', 'cy15a'], 25, 20, 25, '#b9bec4', 'cyl'],
    ['caster_ball_1in', 'Ball Caster 1 inch (plastic)', 'Low-friction ball caster', ['1 inch caster'], 30, 25, 30, '#1a1a1a', 'cyl'],
    ['caster_swivel_50', 'Swivel Caster Wheel 50 mm', 'Swivelling caster for carts', ['swivel caster', 'caster 2 inch'], 50, 70, 50, '#1a1a1a', 'cyl'],
    ['track_kit_rubber', 'Rubber Track Kit for Tank Chassis', 'Pair of rubber tracks with drive and idler wheels', ['tank track', 'rubber track', 'crawler track'], 200, 50, 40, '#1a1a1a', 'box'],
    ['chassis_2wd_acrylic', '2WD Smart Car Chassis Kit (acrylic)', 'Acrylic deck with two TT motors, wheels, caster and 4xAA holder', ['2wd chassis', 'robot car chassis', 'smart car chassis', '2wd car kit', 'robot chassis'], 210, 5, 140, '#e0f2f1', 'plate'],
    ['chassis_4wd_acrylic', '4WD Smart Car Chassis Kit (two decks)', 'Two acrylic decks with four TT motors and wheels', ['4wd chassis', '4wd car kit', '4wd robot chassis'], 255, 60, 150, '#e0f2f1', 'frame'],
    ['chassis_4wd_aluminium', '4WD Aluminium Robot Chassis (37 mm motors)', 'Metal chassis for heavier robots and payloads', ['aluminium chassis', 'metal robot chassis'], 280, 70, 200, '#b9bec4', 'frame'],
    ['chassis_tank', 'Tank Chassis with Tracks (metal)', 'Tracked chassis with two gearmotors for rough terrain', ['tank chassis', 'tracked chassis', 'crawler chassis'], 260, 90, 200, '#424242', 'frame'],
    ['chassis_mecanum_4wd', '4WD Mecanum Robot Chassis', 'Aluminium chassis with mecanum wheels and encoder motors', ['mecanum chassis', 'omnidirectional chassis'], 300, 80, 250, '#1565c0', 'frame'],
    ['chassis_round_3layer', 'Round 3-Layer Robot Chassis', 'Circular decks for line followers and obstacle avoiders', ['round chassis', 'circular chassis'], 170, 70, 170, '#1a1a1a', 'frame'],
    ['chassis_balancing', 'Two-Wheel Self-Balancing Robot Frame', 'Tall frame for an inverted-pendulum robot', ['balancing robot', 'self balancing robot chassis'], 120, 200, 80, '#1a1a1a', 'frame'],
    ['chassis_line_follower', 'Line Follower Robot Chassis (PCB style)', 'Low flat chassis with sensor mount at the front', ['line follower chassis', 'line follower kit'], 150, 4, 110, '#1a1a1a', 'plate'],
    ['robot_arm_4dof_acrylic', '4-DOF Desktop Robot Arm Kit (acrylic, SG90)', 'Small arm with base, shoulder, elbow and gripper for four micro servos', ['robot arm', 'robotic arm', '4 dof arm', 'robot arm kit', 'mearm'], 120, 200, 120, '#ff7043', 'frame'],
    ['robot_arm_6dof_metal', '6-DOF Metal Robot Arm Kit (MG996R)', 'Aluminium arm frame for six standard servos with claw', ['6 dof arm', '6dof robot arm', 'metal robot arm'], 150, 400, 150, '#b9bec4', 'frame'],
    ['gripper_claw_mg996', 'Robot Gripper Claw (standard servo)', 'Metal parallel gripper for MG996R-size servos', ['gripper', 'robot claw', 'claw', 'robot gripper'], 108, 40, 60, '#b9bec4', 'frame'],
    ['gripper_claw_sg90', 'Mini Gripper Claw (SG90)', 'Acrylic claw for micro servos', ['mini gripper', 'small claw'], 70, 20, 40, '#1a1a1a', 'frame'],
    ['hexapod_frame', 'Hexapod Robot Frame (18 servos)', 'Six-leg walker frame for 18 servos', ['hexapod', 'spider robot', 'six leg robot'], 300, 100, 300, '#1a1a1a', 'frame'],
    ['quadruped_frame', 'Quadruped Robot Dog Frame (12 servos)', 'Four-leg walker frame', ['robot dog', 'quadruped', 'spider robot 4 legs'], 250, 150, 150, '#1a1a1a', 'frame'],
    ['humanoid_frame_17dof', 'Humanoid Robot Frame 17-DOF', 'Biped humanoid aluminium frame for standard servos', ['humanoid robot', 'biped robot'], 180, 400, 100, '#b9bec4', 'frame'],
    ['otto_biped_body', 'Biped Walker Body (4 servos, Otto-style)', 'Printable small biped with four SG90 servos and an ultrasonic face', ['biped walker', 'dancing robot'], 70, 110, 60, '#90caf9', 'frame'],
    ['servo_bracket_u', 'Servo U-Bracket (standard servo, aluminium)', 'Multi-purpose servo bracket for arm and leg joints', ['servo bracket', 'u bracket', 'servo mount'], 57, 45, 25, '#b9bec4', 'frame'],
    ['servo_bracket_l', 'Servo L-Bracket (aluminium)', 'L-shaped bracket for servo joints', ['l bracket'], 40, 40, 25, '#b9bec4', 'frame'],
    ['servo_horn_metal_25t', 'Metal Servo Horn 25T (round disc)', 'Aluminium horn for MG996R / DS3218', ['servo horn', 'servo disc'], 25, 5, 25, '#1565c0', 'disc'],
    ['mount_tt_motor', 'TT Motor Mount Bracket (pair)', 'Holds TT motors to a deck', ['tt motor bracket', 'motor mount'], 30, 25, 10, '#1a1a1a', 'box'],
    ['mount_n20', 'N20 Motor Bracket', 'Clamp mount for N20 motors', ['n20 bracket'], 18, 14, 12, '#b9bec4', 'box'],
    ['mount_37mm_motor', '37 mm Gearmotor L-Bracket', 'Steel L-bracket for 37 mm gearmotors', ['37mm motor bracket'], 50, 50, 40, '#424242', 'box'],
    ['mount_nema17', 'NEMA 17 L-Bracket', 'Steel motor mount for NEMA 17 steppers', ['nema 17 bracket', 'stepper bracket'], 50, 50, 42, '#424242', 'box'],
    ['mount_hcsr04', 'HC-SR04 Ultrasonic Sensor Holder', 'Bracket that holds an HC-SR04 on a servo or deck', ['ultrasonic holder', 'hc sr04 mount'], 50, 25, 20, '#1a1a1a', 'box'],
    ['coupler_rigid_5x8', 'Rigid Shaft Coupler 5 x 8 mm', 'Joins a stepper shaft to a lead screw', ['shaft coupler', 'coupler', 'rigid coupler'], 25, 14, 14, '#b9bec4', 'rod'],
    ['coupler_flex_5x8', 'Flexible Shaft Coupler 5 x 8 mm', 'Spiral coupler that absorbs misalignment', ['flexible coupler', 'flexible coupling'], 25, 19, 19, '#b9bec4', 'rod'],
    ['hub_mounting_6mm', 'Wheel Mounting Hub 6 mm (aluminium)', 'Fixes a wheel to a 6 mm D shaft', ['wheel hub', 'mounting hub', 'shaft hub'], 18, 18, 18, '#b9bec4', 'cyl'],
    ['leadscrew_t8_300', 'T8 Lead Screw 300 mm with Brass Nut', 'Trapezoidal screw (8 mm lead) for linear motion', ['lead screw', 't8 lead screw', 'leadscrew'], 300, 8, 8, '#b9bec4', 'rod'],
    ['linear_rod_8_300', 'Linear Rod 8 mm x 300 mm (chromed)', 'Hardened guide rod for linear bearings', ['linear rod', 'guide rod', 'smooth rod', '8mm rod'], 300, 8, 8, '#e0e0e0', 'rod'],
    ['lm8uu', 'LM8UU Linear Bearing', 'Ball bushing for 8 mm rods', ['lm8uu', 'linear bearing'], 24, 15, 15, '#b9bec4', 'cyl'],
    ['scs8uu', 'SCS8UU Linear Bearing Block', 'Housed linear bearing', ['scs8uu', 'linear bearing block'], 30, 18, 34, '#b9bec4', 'box'],
    ['sk8_support', 'SK8 Rod Support (pair)', 'End support for 8 mm rods', ['sk8', 'rod support'], 42, 33, 14, '#b9bec4', 'box'],
    ['kp08_pillow', 'KP08 Pillow Block Bearing 8 mm', 'Bearing block for lead screw ends', ['kp08', 'pillow block'], 55, 28, 13, '#b9bec4', 'box'],
    ['bearing_608zz', '608ZZ Ball Bearing (8 x 22 x 7)', 'Skateboard bearing for shafts and idlers', ['608zz', 'bearing', 'ball bearing', '608 bearing'], 22, 7, 22, '#b9bec4', 'ring'],
    ['bearing_625zz', '625ZZ Ball Bearing (5 x 16 x 5)', 'Small bearing for 5 mm shafts', ['625zz'], 16, 5, 16, '#b9bec4', 'ring'],
    ['bearing_688zz', '688ZZ Ball Bearing (8 x 16 x 5)', 'Thin bearing', ['688zz'], 16, 5, 16, '#b9bec4', 'ring'],
    ['bearing_6001', '6001ZZ Ball Bearing (12 x 28 x 8)', 'Bearing for 12 mm shafts', ['6001 bearing'], 28, 8, 28, '#b9bec4', 'ring'],
    ['lazy_susan_bearing', 'Lazy Susan Turntable Bearing 100 mm', 'Flat turntable bearing for rotating bases', ['turntable bearing', 'lazy susan', 'rotating base'], 100, 8, 100, '#b9bec4', 'ring'],
    ['gt2_belt_1m', 'GT2 Timing Belt 6 mm (1 m)', 'Open belt for 3D printers and plotters', ['gt2 belt', 'timing belt', 'belt'], 1000, 1.5, 6, '#1a1a1a', 'plate'],
    ['gt2_pulley_20t', 'GT2 Pulley 20 Teeth 5 mm Bore', 'Aluminium belt pulley for NEMA 17', ['gt2 pulley', 'timing pulley', '20t pulley'], 16, 16, 16, '#b9bec4', 'cyl'],
    ['gt2_idler_20t', 'GT2 Idler Pulley 20T (with bearings)', 'Toothless idler for belt return', ['idler pulley', 'gt2 idler'], 18, 9, 18, '#b9bec4', 'cyl'],
    ['spur_gear_set', 'Spur Gear Set (module 1, plastic)', 'Assorted spur gears for gearboxes', ['spur gear', 'gears', 'gear set'], 40, 6, 40, '#f5f5f5', 'disc'],
    ['rack_pinion', 'Rack and Pinion Set (module 1, 150 mm)', 'Converts rotation into linear motion (servo drawer, steering)', ['rack and pinion', 'gear rack'], 150, 10, 15, '#f5f5f5', 'plate'],
    ['worm_gear_set', 'Worm and Worm Wheel Set', 'High-ratio right-angle gear pair', ['worm gear'], 30, 20, 30, '#d4af37', 'disc'],
    ['spring_assortment', 'Compression Spring Assortment', 'Small springs for mechanisms', ['spring', 'springs'], 30, 10, 10, '#b9bec4', 'rod'],
    ['extrusion_2020_300', 'Aluminium Extrusion 2020 x 300 mm (V-slot)', '20 x 20 mm T-slot profile for frames and gantries', ['2020 extrusion', 'v slot', 'aluminium profile', 't slot extrusion', 'aluminum extrusion'], 300, 20, 20, '#b9bec4', 'rod'],
    ['extrusion_2040_500', 'Aluminium Extrusion 2040 x 500 mm', '20 x 40 mm profile for stiff frames', ['2040 extrusion'], 500, 20, 40, '#b9bec4', 'rod'],
    ['extrusion_3030_500', 'Aluminium Extrusion 3030 x 500 mm', '30 x 30 mm profile', ['3030 extrusion'], 500, 30, 30, '#b9bec4', 'rod'],
    ['corner_bracket_2020', '2020 Corner Bracket (L, with T-nuts)', 'Joins extrusions at 90°', ['corner bracket', 'angle bracket'], 20, 20, 20, '#b9bec4', 'box'],
    ['vslot_wheel', 'V-Slot Wheel Kit (bearing wheel)', 'Rolling wheel that rides inside V-slot extrusion', ['v wheel', 'vslot wheel'], 24, 11, 24, '#1a1a1a', 'wheel'],
    ['standoff_m3_brass_10', 'M3 Brass Standoff 10 mm (pack)', 'Hex spacer to mount PCBs', ['m3 standoff', 'standoff', 'spacer', 'pcb spacer', 'brass standoff'], 5.5, 10, 5.5, '#d4af37', 'cyl'],
    ['standoff_m25_nylon', 'M2.5 Nylon Standoff Kit (Raspberry Pi)', 'Nylon spacers for Pi and small boards', ['m2.5 standoff', 'nylon standoff'], 5, 11, 5, '#f5f5f5', 'cyl'],
    ['screw_m3_kit', 'M3 Screw and Nut Assortment', 'Socket head screws 6–20 mm with nuts', ['m3 screw', 'screws', 'nuts and bolts', 'screw kit', 'm3 bolts'], 20, 3, 3, '#424242', 'rod'],
    ['screw_m2_kit', 'M2 Screw and Nut Assortment', 'Small screws for micro servos and modules', ['m2 screw'], 10, 2, 2, '#424242', 'rod'],
    ['heat_insert_m3', 'M3 Heat-Set Threaded Insert (brass)', 'Melt into 3D prints for strong threads', ['heat insert', 'threaded insert'], 5, 5.7, 5, '#d4af37', 'cyl'],
    ['magnet_neo_10x2', 'Neodymium Magnet 10 x 2 mm (disc)', 'Strong magnet for reed / Hall sensors and latches', ['neodymium magnet', 'magnet', 'n52 magnet', 'disc magnet'], 10, 2, 10, '#b9bec4', 'disc'],
    ['magnet_neo_ring', 'Neodymium Ring Magnet 20 x 10 x 5 mm', 'Ring magnet with centre hole', ['ring magnet'], 20, 5, 20, '#b9bec4', 'ring'],
    ['heatsink_to220', 'TO-220 Heat Sink (aluminium, clip)', 'Bolt-on heat sink for regulators and MOSFETs', ['to220 heatsink', 'heat sink', 'heatsink'], 15, 20, 10, '#1a1a1a', 'box'],
    ['heatsink_40x40', 'Aluminium Heat Sink 40 x 40 x 11 mm', 'Finned heat sink for Peltiers and power stages', ['40mm heatsink'], 40, 11, 40, '#b9bec4', 'box'],
    ['heatsink_rpi_kit', 'Raspberry Pi Heat Sink Set', 'Stick-on heat sinks for the SoC, RAM and USB chip', ['pi heatsink'], 15, 8, 15, '#b9bec4', 'box'],
    ['thermal_pad', 'Thermal Pad 100 x 100 x 1 mm', 'Silicone thermal interface pad', ['thermal pad', 'thermal paste'], 100, 1, 100, '#90caf9', 'plate'],
    ['acrylic_sheet_a4', 'Acrylic Sheet A4 3 mm', 'Clear sheet for laser-cut parts and covers', ['acrylic sheet', 'perspex'], 297, 3, 210, '#e0f7fa', 'plate'],
    ['mdf_sheet_a4', 'MDF / Plywood Sheet A4 3 mm', 'Laser-cuttable board', ['plywood', 'mdf sheet'], 297, 3, 210, '#d7ccc8', 'plate'],
    ['carbon_plate_200', 'Carbon Fibre Plate 200 x 150 x 2 mm', 'Stiff light sheet for frames', ['carbon fiber sheet', 'carbon plate'], 200, 2, 150, '#212121', 'plate'],
    ['din_rail_35', 'DIN Rail 35 mm (300 mm)', 'Mounting rail for modules in control boxes', ['din rail'], 300, 7.5, 35, '#b9bec4', 'plate'],
  ] as const) {
    part(id, name, X, desc, aliases, { shape, w, h, d, color });
  }

  for (const [w, d, h, desc, aliases] of [
    [100, 60, 25, 'Small ABS project box with lid', ['project box', 'enclosure', 'abs box', 'electronics box', 'small enclosure']],
    [125, 80, 32, 'ABS project box', ['125x80 box']], [150, 100, 50, 'ABS project box', ['150x100 box']],
    [200, 120, 75, 'ABS project box for larger builds', ['200x120 box', 'large enclosure']],
    [83, 58, 33, 'IP65 waterproof junction box for outdoor sensors', ['waterproof box', 'ip65 box', 'junction box', 'outdoor enclosure']],
    [158, 90, 60, 'IP65 waterproof junction box', ['ip65 enclosure large']],
  ] as const) {
    part(`enclosure_${w}x${d}x${h}`, `${w.toString()} x ${d} x ${h} mm ${desc.includes('IP65') ? 'IP65 Enclosure' : 'Project Box'}`, X, desc, aliases, { shape: 'box', w, h, d, color: desc.includes('IP65') ? '#9e9e9e' : '#1a1a1a' });
  }
  // wiring supplies: on the bench every connection is drawn as a wire, these are for the bill of materials
  for (const [ends, slug] of [['Male-Male', 'mm'], ['Male-Female', 'mf'], ['Female-Female', 'ff']] as const) {
    for (const cm of [10, 20, 30]) {
      part(`jumper_wires_${slug}_${cm}cm`, `Dupont Jumper Wires ${ends} ${cm} cm (40 pcs)`, X, `Ribbon of 40 pre-crimped ${ends.toLowerCase()} jumper wires, 2.54 mm Dupont ends, for breadboards and headers`,
        [`${ends.toLowerCase().replace('-', ' ')} jumper wires`, `${slug} jumper wires`, 'jumper wires', 'jumper wire', 'dupont wires', 'dupont cables', 'breadboard wires'], { shape: 'box', w: 60, h: 4, d: 30, color: '#8e44ad' });
    }
  }
  part('jumper_wire_kit_140', 'Solid-Core Breadboard Jumper Wire Kit (140 pcs)', X, 'Pre-cut and bent 22 AWG solid jumpers in 14 lengths, for flat breadboard wiring', ['jumper wire kit', 'breadboard jumper kit', 'solid core jumpers'], { shape: 'box', w: 80, h: 18, d: 50, color: '#ecf0f1' });
  for (const awg of [22, 24, 26, 28]) part(`hookup_wire_${awg}awg`, `Hook-up Wire ${awg} AWG Stranded (6 colours)`, X, `Spools of ${awg} AWG stranded PVC hook-up wire for soldered connections`, [`${awg} awg wire`, 'hookup wire', 'hook up wire', 'stranded wire'], { shape: 'cyl', w: 50, h: 30, d: 50, color: '#c0392b' });
  part('silicone_wire_18awg', 'Silicone Wire 18 AWG (red + black)', X, 'Flexible high-strand silicone wire for battery and motor leads', ['silicone wire', '18 awg wire', 'battery wire'], { shape: 'cyl', w: 50, h: 30, d: 50, color: '#e74c3c' });
  part('heat_shrink_kit', 'Heat-Shrink Tubing Kit (2:1, assorted)', X, 'Assorted 2:1 heat-shrink sleeves for insulating solder joints', ['heat shrink', 'heat shrink tubing', 'heatshrink'], { shape: 'box', w: 90, h: 20, d: 60, color: '#2c3e50' });
  part('case_rpi', 'Raspberry Pi Case (with fan)', X, 'Case for Pi 4 / Pi 5 with a fan mount', ['raspberry pi case', 'pi case'], { shape: 'box', w: 94, h: 30, d: 65, color: '#d32f2f' });
  part('case_arduino_uno', 'Arduino Uno Case (ABS)', X, 'Clear or black case for an Uno', ['arduino case', 'uno case'], { shape: 'box', w: 75, h: 20, d: 58, color: '#e0f7fa' });

  for (const [id, name, desc, aliases, w, h, d, shape] of [
    ['frame_f450', 'F450 Quadcopter Frame (450 mm)', 'Glass-fibre arms and PCB centre plate with power distribution', ['f450', 'f450 frame', 'quadcopter frame', 'drone frame'], 450, 55, 450, 'frame'],
    ['frame_s500', 'S500 Quadcopter Frame (500 mm, with landing gear)', 'Frame with carbon landing gear for camera drones', ['s500', 's500 frame'], 500, 170, 500, 'frame'],
    ['frame_q250', 'Q250 / ZMR250 Racing Frame (250 mm)', 'Carbon racing quad frame', ['q250', 'zmr250', '250 frame', 'racing drone frame'], 250, 40, 250, 'frame'],
    ['frame_3inch', '3-Inch Carbon Quad Frame (140 mm)', 'Compact freestyle frame', ['3 inch frame'], 140, 30, 140, 'frame'],
    ['frame_7inch', '7-Inch Long-Range Quad Frame (315 mm)', 'Long-range carbon frame', ['7 inch frame', 'long range frame'], 315, 40, 315, 'frame'],
    ['frame_whoop_65', 'Tiny Whoop Frame 65 mm', 'Ducted micro-drone frame', ['tiny whoop', 'whoop frame'], 65, 20, 65, 'frame'],
    ['frame_hexa_f550', 'F550 Hexacopter Frame', 'Six-arm frame for heavier payloads', ['f550', 'hexacopter frame'], 550, 55, 550, 'frame'],
    ['frame_rc_plane_foam', 'Foam RC Plane Airframe (1 m wingspan)', 'EPP / foam-board trainer airframe', ['rc plane', 'airplane frame', 'fixed wing'], 1000, 120, 800, 'frame'],
    ['frame_rc_boat_hull', 'RC Boat Hull 50 cm', 'Hull for a brushless or brushed RC boat', ['rc boat', 'boat hull'], 500, 80, 150, 'box'],
    ['landing_gear', 'Drone Landing Gear (set)', 'Tall landing legs for camera clearance', ['landing gear'], 200, 150, 200, 'frame'],
    ['pdb_drone', 'Drone Power Distribution Board (with 5 V/12 V BEC)', 'Splits battery power to four ESCs', ['pdb', 'power distribution board'], 50, 5, 50, 'plate'],
    ['fpv_camera_mount', 'FPV Camera Mount (TPU)', 'Angle mount for a micro FPV camera', ['camera mount fpv'], 25, 20, 20, 'box'],
    ['gimbal_2axis', '2-Axis Camera Gimbal Frame', 'Brushless gimbal frame for action cameras', ['gimbal', 'camera gimbal'], 90, 100, 80, 'frame'],
  ] as const) {
    part(id, name, F, desc, aliases, { shape, w, h, d, color: shape === 'box' ? '#f5f5f5' : '#212121' });
  }
  for (const [code, dia, blades, desc] of [['31mm', 31, 4, 'tiny whoop'], ['40mm', 40, 3, '2-inch'], ['3018', 76, 3, '3-inch'], ['4024', 102, 3, '4-inch'], ['5045', 127, 3, '5-inch freestyle'], ['5143', 130, 3, '5-inch racing'], ['6045', 152, 2, '6-inch'], ['7040', 178, 3, '7-inch long-range'], ['8045', 203, 2, 'F450 quad'], ['1045', 254, 2, 'F450 / S500 quad'], ['1147', 279, 2, 'heavier quad'], ['1238', 305, 2, 'heavy-lift multirotor']] as const) {
    part(`prop_${code}`, `Propeller ${code} ${blades}-Blade (pair, CW + CCW)`, F, `${dia} mm prop for a ${desc}; use one CW and one CCW per diagonal`, [`${code} propeller`, `${code} prop`, ...(code === '1045' ? ['propeller', 'drone propeller', 'props'] : [])], { shape: 'disc', w: dia, h: 6, d: dia, color: '#212121' });
  }
}

/* ------------------------------------------------------------------ outdoor sensors with cable leads */

function outdoorSensors(): void {
  const S: PartCategory = 'Sensors';
  dev('anemometer_pulse', 'Cup Anemometer (wind speed, reed pulse output)', S, 'Three-cup wind speed sensor: a reed switch closes once or twice per turn; count pulses with a pull-up input (about 2.4 km/h per pulse per second)',
    ['anemometer', 'wind speed sensor', 'wind sensor'], { shape: 'cyl', w: 60, h: 90, d: 60, color: '#f5f5f5', pins: 'SIG~ GND' });
  dev('wind_vane', 'Wind Vane (direction, resistor network)', S, 'Wind direction sensor: a resistor network gives 8 or 16 analog levels; read with a divider on an analog pin',
    ['wind vane', 'wind direction sensor'], { shape: 'cyl', w: 40, h: 110, d: 40, color: '#f5f5f5', pins: 'SIG~ GND' });
  dev('rain_gauge_bucket', 'Tipping-Bucket Rain Gauge', S, 'Each tip (about 0.28 mm of rain) closes a reed switch once', ['rain gauge', 'tipping bucket'],
    { shape: 'cyl', w: 110, h: 120, d: 110, color: '#f5f5f5', pins: 'SIG~ GND' });
  dev('water_flow_yfs201_inline', 'YF-S201 Water Flow Sensor 1/2" (Hall)', S, 'Hall-effect turbine flow meter, about 7.5 pulses per second per L/min; 5–18 V supply', ['water flow sensor', 'flow meter', 'yf-s201'],
    { shape: 'cylx', w: 62, h: 35, d: 35, color: '#1a1a1a', pins: 'VCC<18 GND SIG', vmax: 18, vio: 5.5 });
  dev('ds18b20_probe_long', 'DS18B20 Waterproof Probe 3 m Cable', S, 'Stainless 1-Wire temperature probe on a long cable; add a 4.7 kΩ pull-up on DATA', ['long temperature probe'],
    { shape: 'cylx', w: 50, h: 6, d: 6, color: '#b9bec4', pins: 'VDD<5.5 DATA GND', vmax: 5.5, vio: 5.5 });
  dev('ntc_probe_10k', 'NTC 10 kΩ Waterproof Probe', S, 'Epoxy / stainless 10 kΩ B3950 thermistor on a cable; use a 10 kΩ divider', ['ntc probe', 'thermistor probe'],
    { shape: 'cylx', w: 30, h: 5, d: 5, color: '#b9bec4', pins: 'T1~ T2~' });
  dev('thermocouple_k', 'K-Type Thermocouple Probe', S, 'High-temperature probe (to about 400–1000 °C); read with a MAX6675 or MAX31855', ['thermocouple', 'k type thermocouple'],
    { shape: 'cylx', w: 60, h: 5, d: 5, color: '#b9bec4', pins: 'TC+~ TC-~' });
  dev('capacitive_proximity_lj12a3', 'LJ12A3-4-Z/BX Inductive Proximity Sensor (NPN, 6–36 V)', S, 'Detects metal within 4 mm; NPN open-collector output needs a pull-up and level shifting', ['inductive sensor', 'proximity sensor', 'lj12a3', 'metal detector sensor'],
    { shape: 'cylx', w: 60, h: 12, d: 12, color: '#b9bec4', pins: 'BROWN<36 BLUE~ BLACK~', vmax: 36 });
}

export function registerElectromech(): void {
  outdoorSensors();
  motors();
  servos();
  emitters();
  power();
  inputs();
  connectors();
  mechanical();
}
