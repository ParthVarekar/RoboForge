import { axial, chip, device, dip, radial, to220, to3, to92 } from './core';

const DIODE_PINS = { pins: ['A', 'K'] as [string, string], labels: ['Anode', 'Cathode (band)'] as [string, string] };

function diodes(): void {
  const glass = (mpn: string, desc: string, aliases: string[] = []) => axial(`diode_${mpn}`, { name: `${mpn} ${desc}`, shortName: mpn, mpn, category: 'Semiconductors', description: desc, aliases: [mpn.toLowerCase(), ...aliases] },
    { body: 3.8, dia: 1.9, color: '#d9733a', bands: ['#111111'], ...DIODE_PINS });
  glass('1N4148', 'Fast-switching signal diode, 100 V, 200 mA, 4 ns, DO-35 glass', ['signal diode', 'switching diode', '1n4148 diode']);
  glass('1N914', 'Fast-switching signal diode, 100 V, 200 mA, DO-35 glass');
  glass('1N4448', 'Fast-switching signal diode, 100 V, 200 mA, DO-35 glass');
  glass('BAT85', 'Small-signal Schottky diode, 30 V, 200 mA, DO-35 glass');
  glass('BAT43', 'Small-signal Schottky diode, 30 V, 200 mA, DO-35 glass');
  glass('BAT46', 'Small-signal Schottky diode, 100 V, 150 mA, DO-35 glass');
  glass('1N60', 'Germanium point-contact detector diode, DO-35 glass', ['germanium diode', 'detector diode']);
  glass('1N34A', 'Germanium point-contact diode for crystal radios, DO-35 glass');
  glass('DB3', 'Bidirectional trigger DIAC, 32 V breakover, DO-35 glass', ['diac']);

  const black = (mpn: string, desc: string, size: 'do41' | 'do15' | 'do201' | 'r6', aliases: string[] = []) => {
    const [body, dia] = ({ do41: [5.2, 2.7], do15: [7.0, 3.5], do201: [9.5, 5.3], r6: [9.1, 9.1] } as const)[size];
    axial(`diode_${mpn}`, { name: `${mpn} ${desc.split(',')[0]}`, shortName: mpn, mpn, category: 'Semiconductors', description: desc, aliases: [mpn.toLowerCase(), ...aliases] },
      { body, dia, color: '#1f2023', bands: ['#cfd3d6'], ...DIODE_PINS });
  };
  for (const [mpn, v] of [['1N5400', 50], ['1N5401', 100], ['1N5402', 200], ['1N5404', 400], ['1N5406', 600], ['1N5407', 800], ['1N5408', 1000]] as const) black(mpn, `Rectifier diode, ${v} V, 3 A, DO-201AD`, 'do201', mpn === '1N5408' ? ['3a diode', '3a rectifier'] : []);
  black('6A10', 'Rectifier diode, 1000 V, 6 A, R-6', 'r6', ['6a diode']);
  black('10A10', 'Rectifier diode, 1000 V, 10 A, R-6', 'r6', ['10a diode']);
  black('P600M', 'Rectifier diode, 1000 V, 6 A, P600', 'r6');
  for (const [mpn, desc, size] of [
    ['FR107', 'Fast-recovery rectifier, 1000 V, 1 A, 500 ns, DO-41', 'do41'], ['FR207', 'Fast-recovery rectifier, 1000 V, 2 A, DO-15', 'do15'], ['FR307', 'Fast-recovery rectifier, 1000 V, 3 A, DO-201AD', 'do201'],
    ['HER108', 'High-efficiency rectifier, 1000 V, 1 A, 75 ns, DO-41', 'do41'], ['HER208', 'High-efficiency rectifier, 1000 V, 2 A, DO-15', 'do15'], ['HER308', 'High-efficiency rectifier, 1000 V, 3 A, DO-201AD', 'do201'],
    ['UF4001', 'Ultrafast rectifier, 50 V, 1 A, 50 ns, DO-41', 'do41'], ['UF4004', 'Ultrafast rectifier, 400 V, 1 A, 50 ns, DO-41', 'do41'], ['UF4007', 'Ultrafast rectifier, 1000 V, 1 A, 75 ns, DO-41', 'do41'],
    ['UF5408', 'Ultrafast rectifier, 1000 V, 3 A, DO-201AD', 'do201'], ['MUR120', 'Ultrafast rectifier, 200 V, 1 A, DO-41', 'do41'], ['MUR160', 'Ultrafast rectifier, 600 V, 1 A, DO-41', 'do41'],
    ['MUR460', 'Ultrafast rectifier, 600 V, 4 A, DO-201AD', 'do201'], ['BY399', 'Fast rectifier, 800 V, 3 A, DO-201AD', 'do201'], ['RL207', 'Rectifier, 1000 V, 2 A, DO-15', 'do15'],
    ['1N5817', 'Schottky rectifier, 20 V, 1 A, DO-41', 'do41'], ['1N5818', 'Schottky rectifier, 30 V, 1 A, DO-41', 'do41'], ['SB140', 'Schottky rectifier, 40 V, 1 A, DO-41', 'do41'],
    ['SB160', 'Schottky rectifier, 60 V, 1 A, DO-41', 'do41'], ['SR240', 'Schottky rectifier, 40 V, 2 A, DO-15', 'do15'], ['SR360', 'Schottky rectifier, 60 V, 3 A, DO-201AD', 'do201'],
    ['1N5820', 'Schottky rectifier, 20 V, 3 A, DO-201AD', 'do201'], ['1N5822', 'Schottky rectifier, 40 V, 3 A, DO-201AD', 'do201'], ['SB540', 'Schottky rectifier, 40 V, 5 A, DO-201AD', 'do201'],
    ['SB560', 'Schottky rectifier, 60 V, 5 A, DO-201AD', 'do201'], ['SR560', 'Schottky rectifier, 60 V, 5 A, DO-201AD', 'do201'], ['MBR1100', 'Schottky rectifier, 100 V, 1 A, DO-41', 'do41'],
  ] as const) black(mpn, desc, size, mpn === '1N5822' ? ['schottky diode'] : []);
  for (const [mpn, desc, l, w] of [['SS14', 'Schottky rectifier, 40 V, 1 A, SMA', 4.3, 2.6], ['SS34', 'Schottky rectifier, 40 V, 3 A, SMA', 4.3, 2.6], ['SS54', 'Schottky rectifier, 40 V, 5 A, SMC', 7, 6], ['M7', 'Rectifier, 1000 V, 1 A, SMA (SMD 1N4007)', 4.3, 2.6], ['B5819W', 'Schottky rectifier, 40 V, 1 A, SOD-123', 2.7, 1.6], ['LL4148', 'Signal diode, 100 V, MiniMELF', 3.5, 1.5]] as const) {
    chip(`diode_${mpn}`, { name: `${mpn} ${desc.split(',')[0]}`, shortName: mpn, mpn, category: 'Semiconductors', description: desc, aliases: [mpn.toLowerCase()] }, { l, w, h: 1.2, color: '#1f2023', ...DIODE_PINS });
  }
  // Zeners
  const bzx = ['2V4', '2V7', '3V0', '3V3', '3V6', '3V9', '4V3', '4V7', '5V1', '5V6', '6V2', '6V8', '7V5', '8V2', '9V1', '10', '11', '12', '13', '15', '16', '18', '20', '22', '24', '27', '30', '33', '36', '39', '43', '47'];
  for (const code of bzx) {
    const volts = code.replace('V', '.');
    axial(`zener_bzx55c${code}`, { name: `BZX55C${code} Zener Diode ${volts} V 0.5 W`, shortName: `${volts} V Zener 0.5 W`, mpn: `BZX55C${code}`, category: 'Semiconductors',
      description: `Zener diode, ${volts} V ±5%, 500 mW, DO-35 glass`, aliases: [`${volts}v zener`, `${volts} v zener diode`, `${volts}v zener diode`, `bzx55c${code.toLowerCase()}`, `bzx55 ${volts}v`] },
    { body: 3.8, dia: 1.9, color: '#d9733a', bands: ['#111111'], ...DIODE_PINS });
  }
  const n47: Array<[number, number]> = [[4728, 3.3], [4729, 3.6], [4730, 3.9], [4731, 4.3], [4732, 4.7], [4733, 5.1], [4734, 5.6], [4735, 6.2], [4736, 6.8], [4737, 7.5], [4738, 8.2], [4739, 9.1], [4740, 10], [4741, 11], [4742, 12], [4743, 13],
    [4744, 15], [4745, 16], [4746, 18], [4747, 20], [4748, 22], [4749, 24], [4750, 27], [4751, 30], [4752, 33], [4753, 36], [4754, 39], [4755, 43], [4756, 47], [4757, 51], [4758, 56], [4759, 62], [4760, 68], [4761, 75], [4762, 82], [4763, 91], [4764, 100]];
  for (const [n, v] of n47) {
    axial(`zener_1n${n}a`, { name: `1N${n}A Zener Diode ${v} V 1 W`, shortName: `${v} V Zener 1 W`, mpn: `1N${n}A`, category: 'Semiconductors', description: `Zener diode, ${v} V ±5%, 1 W, DO-41`, aliases: [`1n${n}`, `1n${n}a`, `${v}v 1w zener`] },
      { body: 5.2, dia: 2.7, color: '#1f2023', bands: ['#cfd3d6'], ...DIODE_PINS });
  }
  for (const v of [6.8, 10, 12, 15, 18, 24, 33, 36, 47, 100, 200, 400]) {
    axial(`tvs_p6ke${v}a`, { name: `P6KE${v}A TVS Diode`, shortName: `P6KE${v}A`, mpn: `P6KE${v}A`, category: 'Semiconductors', description: `Unidirectional transient-voltage suppressor, ${v} V breakdown, 600 W peak, DO-15`, aliases: [`p6ke${v}a`, `p6ke${v}`, ...(v === 18 ? ['tvs diode'] : [])] },
      { body: 7, dia: 3.5, color: '#1f2023', bands: ['#cfd3d6'], ...DIODE_PINS });
  }
  for (const v of [6.8, 12, 15, 18, 24, 33, 36, 400]) {
    axial(`tvs_1_5ke${v}a`, { name: `1.5KE${v}A TVS Diode`, shortName: `1.5KE${v}A`, mpn: `1.5KE${v}A`, category: 'Semiconductors', description: `Unidirectional transient-voltage suppressor, ${v} V breakdown, 1500 W peak, DO-201AD`, aliases: [`1.5ke${v}a`] },
      { body: 9.5, dia: 5.3, color: '#1f2023', bands: ['#cfd3d6'], ...DIODE_PINS });
  }
  for (const mpn of ['SMBJ5.0A', 'SMBJ12A', 'SMBJ24A', 'SMAJ5.0A', 'SMAJ15A']) {
    chip(`tvs_${mpn}`, { name: `${mpn} SMD TVS Diode`, shortName: mpn, mpn, category: 'Semiconductors', description: `Surface-mount unidirectional TVS diode, ${mpn.startsWith('SMB') ? '600 W, SMB' : '400 W, SMA'}`, aliases: [mpn.toLowerCase()] },
      { l: mpn.startsWith('SMB') ? 5.4 : 4.3, w: mpn.startsWith('SMB') ? 3.6 : 2.6, h: 2.1, color: '#1f2023', ...DIODE_PINS });
  }
  // bridge rectifiers
  const inline = (mpn: string, desc: string, w: number, h: number, d: number, pitch: number) => radial(`bridge_${mpn}`, { name: `${mpn} Bridge Rectifier`, shortName: mpn, mpn, category: 'Semiconductors', description: desc, aliases: [mpn.toLowerCase(), `${mpn.toLowerCase()} bridge`] },
    { shape: 'box', w, h, d, pitch, color: '#1f2023', label: mpn, lift: 1, pins: '+~ AC1~ AC2~ -~', labels: ['DC + (output)', 'AC input', 'AC input', 'DC − (output)'] });
  inline('KBP206', 'Single-phase bridge, 600 V, 2 A, in-line KBP', 14.5, 10.5, 3.6, 3.8);
  inline('KBP307', 'Single-phase bridge, 1000 V, 3 A, in-line KBP', 14.5, 10.5, 3.6, 3.8);
  inline('KBL406', 'Single-phase bridge, 600 V, 4 A, in-line KBL', 19, 15, 5.3, 5.1);
  inline('KBL410', 'Single-phase bridge, 1000 V, 4 A, in-line KBL', 19, 15, 5.3, 5.1);
  inline('GBU406', 'Single-phase bridge, 600 V, 4 A, in-line GBU', 22, 18, 3.6, 5);
  inline('GBU806', 'Single-phase bridge, 600 V, 8 A, in-line GBU', 22, 18, 3.6, 5);
  inline('GBU1006', 'Single-phase bridge, 600 V, 10 A, in-line GBU', 22, 18, 3.6, 5);
  inline('KBU810', 'Single-phase bridge, 1000 V, 8 A, in-line KBU', 23, 19, 6.8, 5);
  inline('GBJ2510', 'Single-phase bridge, 1000 V, 25 A, in-line GBJ', 30, 20, 4.6, 7.5);
  inline('2W10', 'Single-phase bridge, 1000 V, 2 A, round WOB', 9.5, 6, 9.5, 2.5);
  inline('W10M', 'Single-phase bridge, 1000 V, 1.5 A, round WOM', 9.5, 6, 9.5, 2.5);
  radial('bridge_DB107', { name: 'DB107 Bridge Rectifier', shortName: 'DB107', mpn: 'DB107', category: 'Semiconductors', description: 'Single-phase bridge, 1000 V, 1 A, DIP-4', aliases: ['db107', 'bridge rectifier', 'diode bridge'] },
    { shape: 'box', w: 8.5, h: 3.5, d: 6.5, pitch: 5, color: '#1f2023', label: 'DB107', lift: 1, pins: '+~ AC1~ AC2~ -~' });
  for (const mpn of ['KBPC1010', 'KBPC3510', 'KBPC5010']) {
    device(`bridge_${mpn}`, { name: `${mpn} Bridge Rectifier`, shortName: mpn, mpn, category: 'Semiconductors', description: `Single-phase metal-case bridge, 1000 V, ${mpn.slice(4, 6)} A, faston tabs; bolt to a heatsink`, aliases: [mpn.toLowerCase(), ...(mpn === 'KBPC3510' ? ['35a bridge rectifier'] : [])] },
      { shape: 'box', w: 28.6, h: 11, d: 28.6, color: '#2b2d30', leads: 'pads', pins: 'AC1~ +~ AC2~ -~' });
  }
}

/* ------------------------------------------------------------------ LEDs and optoelectronics */

const LED_COLORS: Record<string, [string, number]> = {
  red: ['#d32f2f', 2.0], green: ['#2e9d48', 2.2], blue: ['#1e63d6', 3.1], yellow: ['#f2c41c', 2.1], white: ['#f3f4f2', 3.1], 'warm white': ['#f7e8c4', 3.1],
  orange: ['#f57c16', 2.0], pink: ['#f06292', 3.1], purple: ['#8e44ad', 3.1], uv: ['#6a32c8', 3.3], ir: ['#3a3d45', 1.3],
};

function leds(): void {
  const led = (size: 3 | 5 | 8 | 10, color: string, finish: 'diffused' | 'clear') => {
    const [hex, vf] = LED_COLORS[color]!;
    const label = color === 'ir' ? 'Infrared 940 nm' : color === 'uv' ? 'UV 395 nm' : color.replace(/^\w/, (c) => c.toUpperCase());
    const id = `led_${size}mm_${color.replace(' ', '_')}_${finish}`;
    const plain = color === 'ir' ? 'ir' : color;
    radial(id, { name: `${size} mm ${label} LED (${finish})`, shortName: `${size} mm ${label} LED`, category: 'Displays',
      description: `${size} mm through-hole LED, ${label.toLowerCase()}, ${finish === 'clear' ? 'water-clear high-brightness' : 'diffused'} lens, about ${vf} V forward at 20 mA. Long lead is the anode`,
      aliases: [`${size}mm ${plain} led ${finish}`, `${plain} ${size}mm led ${finish}`, ...(finish === (color === 'red' || color === 'green' || color === 'yellow' || color === 'orange' ? 'diffused' : 'clear')
        ? [`${size}mm ${plain} led`, `${plain} ${size}mm led`, `${size} mm ${plain} led`, ...(size === 5 ? [`${plain} led`, `${plain} leds`] : [])] : []), ...(color === 'ir' ? [`${size}mm ir led`, 'ir led', 'infrared led', 'ir emitter'] : [])] },
    { shape: 'led', w: size, h: size * 1.7, d: size, pitch: 2.54, color: hex, lift: size >= 8 ? 3 : 4, pins: 'A~ K~', roles: ['led_anode', 'led_cathode'], labels: ['Anode (+, long lead)', 'Cathode (−, flat side)'] });
  };
  for (const color of ['red', 'green', 'yellow', 'orange', 'blue', 'white']) led(5, color, 'diffused');
  for (const color of ['red', 'green', 'blue', 'white', 'yellow', 'warm white', 'pink', 'purple', 'uv', 'ir', 'orange']) led(5, color, 'clear');
  for (const color of ['red', 'green', 'yellow', 'blue', 'white', 'orange']) led(3, color, 'diffused');
  for (const color of ['red', 'green', 'blue', 'white', 'ir']) led(3, color, 'clear');
  for (const color of ['red', 'green', 'blue', 'white', 'yellow']) led(10, color, 'diffused');
  led(8, 'white', 'clear');
  for (const [kind, desc, aliases] of [['flash_rgb', 'Self-flashing RGB LED with a built-in colour-cycling chip (two leads)', ['flashing rgb led', 'rainbow led']], ['flicker', 'Candle-flicker LED (two leads)', ['candle led', 'flicker led']], ['flash_red', 'Self-blinking red LED, about 1.5 Hz (two leads)', ['blinking led', 'flashing led']]] as const) {
    radial(`led_5mm_${kind}`, { name: `5 mm ${kind === 'flash_rgb' ? 'Flashing RGB' : kind === 'flicker' ? 'Candle Flicker' : 'Blinking Red'} LED`, category: 'Displays', description: desc, aliases: [...aliases] },
      { shape: 'led', w: 5, h: 8.6, d: 5, pitch: 2.54, color: kind === 'flash_red' ? '#d32f2f' : '#f3f4f2', lift: 4, pins: 'A~ K~', roles: ['led_anode', 'led_cathode'], labels: ['Anode (+)', 'Cathode (−)'] });
  }
  for (const common of ['anode', 'cathode'] as const) {
    for (const finish of ['diffused', 'clear'] as const) {
      radial(`led_rgb_5mm_c${common[0]}_${finish}`, { name: `5 mm RGB LED, Common ${common === 'anode' ? 'Anode' : 'Cathode'} (${finish})`, shortName: `RGB LED C${common[0]!.toUpperCase()}`, category: 'Displays',
        description: `Four-lead RGB LED, common ${common} (longest lead), ${finish} lens. Lead order R, common, G, B`, aliases: [`rgb led common ${common}${finish === 'diffused' ? '' : ' clear'}`, `common ${common} rgb led${finish === 'diffused' ? '' : ' clear'}`] },
      { shape: 'led', w: 5, h: 8.6, d: 5, pitch: 1.27, color: '#f3f4f2', lift: 4, pins: `R~ ${common === 'anode' ? 'COM_A' : 'COM_K'}~ G~ B~`, roles: common === 'anode' ? ['led_cathode', 'led_anode', 'led_cathode', 'led_cathode'] : ['led_anode', 'led_cathode', 'led_anode', 'led_anode'],
        labels: ['Red', `Common ${common}`, 'Green', 'Blue'] });
    }
  }
  radial('led_5mm_bicolor_rg', { name: '5 mm Bi-Colour LED Red/Green (common cathode)', shortName: 'Bi-colour LED', category: 'Displays', description: 'Three-lead red/green LED with common cathode', aliases: ['bicolor led', 'bi color led', 'red green led'] },
    { shape: 'led', w: 5, h: 8.6, d: 5, pitch: 2.54, color: '#f3f4f2', lift: 4, pins: 'R~ K~ G~', roles: ['led_anode', 'led_cathode', 'led_anode'], labels: ['Red anode', 'Common cathode', 'Green anode'] });
  for (const color of ['red', 'green', 'yellow']) {
    radial(`led_rect_2x5_${color}`, { name: `2 x 5 x 7 mm Rectangular ${color[0]!.toUpperCase()}${color.slice(1)} LED`, category: 'Displays', description: `Rectangular bar LED for panels and bar graphs, ${color}`, aliases: [`rectangular ${color} led`] },
      { shape: 'ledsq', w: 5, h: 7, d: 2, pitch: 2.54, color: LED_COLORS[color]![0], lift: 3, pins: 'A~ K~', roles: ['led_anode', 'led_cathode'], labels: ['Anode (+)', 'Cathode (−)'] });
  }
  for (const pkg of ['0603', '0805', '1206'] as const) {
    for (const color of ['red', 'green', 'blue', 'yellow', 'white', 'orange']) {
      const [l, w] = pkg === '0603' ? [1.6, 0.8] : pkg === '0805' ? [2, 1.25] : [3.2, 1.6];
      chip(`led_smd_${pkg}_${color}`, { name: `${pkg} ${color[0]!.toUpperCase()}${color.slice(1)} SMD LED`, shortName: `${pkg} ${color} LED`, category: 'Displays', description: `Surface-mount chip LED, ${pkg}, ${color}`, aliases: [`${pkg} ${color} led`, `smd ${color} led ${pkg}`] },
        { l, w, h: 0.7, color: LED_COLORS[color]![0], pins: ['A', 'K'], labels: ['Anode (+)', 'Cathode (−, marked)'], roles: ['led_anode', 'led_cathode'] });
    }
  }
  for (const [watts, colors] of [[1, ['white', 'warm white', 'red', 'green', 'blue', 'uv']], [3, ['white', 'warm white', 'red', 'green', 'blue', 'uv']]] as const) {
    for (const color of colors) {
      device(`led_star_${watts}w_${color.replace(' ', '_')}`, { name: `${watts} W High-Power ${color === 'uv' ? 'UV' : color[0]!.toUpperCase() + color.slice(1)} LED on 20 mm Star`, shortName: `${watts} W ${color} LED`, category: 'Displays',
        description: `High-power LED on a 20 mm aluminium star, ${watts} W, ${watts === 1 ? '350' : '700'} mA. Needs a constant-current driver and heatsinking`, aliases: [`${watts}w ${color} led`, `${watts} watt ${color} led`, ...(color === 'white' ? [`${watts}w led`, `${watts} watt led`, 'power led'] : [])] },
      { shape: 'disc', w: 20, h: 6, d: 20, color: '#c9cdd1', accent: LED_COLORS[color]![0], leads: 'pads', pins: 'A~ K~' });
    }
  }
  for (const watts of [10, 20, 50, 100]) {
    device(`led_cob_${watts}w`, { name: `${watts} W COB LED Chip (white)`, shortName: `${watts} W COB LED`, category: 'Displays', description: `Chip-on-board white LED, ${watts} W, about ${watts <= 20 ? 12 : 32} V forward`, aliases: [`${watts}w cob led`, `${watts}w led chip`] },
      { shape: 'flat', w: watts >= 50 ? 40 : 20, h: 3, d: watts >= 50 ? 46 : 24, color: '#c9cdd1', accent: '#f2e9a0', leads: 'pads', pins: 'POS~ NEG~' });
  }
  device('laser_diode_650nm_5mw', { name: '650 nm 5 mW Red Laser Diode Module (6 mm)', shortName: 'Red Laser Diode', category: 'Displays', description: 'Brass-barrel 5 V red dot laser diode with lens and driver, two wire leads. Class 3R: never aim at eyes', aliases: ['laser diode', 'laser', 'red laser', '650nm laser'] },
    { shape: 'cylx', w: 14, h: 6, d: 6, color: '#c9a44c', leads: 'wires', pins: 'VCC<5.5 GND' });
  for (const [mpn, desc, shape, color, pins, labels, aliases] of [
    ['BPW34', 'Silicon PIN photodiode, 7.5 mm² sensitive area, visible to near-IR', 'box', '#1f2023', 'A~ K~', ['Anode', 'Cathode'], ['photodiode', 'bpw34']],
    ['PD333-3C', '5 mm silicon PIN photodiode, 940 nm, black daylight filter', 'led', '#22252b', 'K~ A~', ['Cathode (short)', 'Anode'], ['ir photodiode', '5mm photodiode']],
    ['PT333-3C', '5 mm NPN phototransistor, water-clear lens, 940 nm peak', 'led', '#e9eef2', 'C~ E~', ['Collector (short)', 'Emitter (long)'], ['phototransistor', 'pt333']],
    ['IR333-A', '5 mm 940 nm infrared emitting diode', 'led', '#cfd8e6', 'A~ K~', ['Anode', 'Cathode'], ['ir333']],
    ['TSAL6200', '5 mm 940 nm high-power infrared emitter', 'led', '#cfd8e6', 'A~ K~', ['Anode', 'Cathode'], ['tsal6200']],
    ['L-53P3C', '5 mm infrared phototransistor', 'led', '#22252b', 'C~ E~', ['Collector', 'Emitter'], ['l53p3c']],
  ] as const) {
    radial(`opto_${mpn}`, { name: `${mpn} ${desc.split(',')[0]}`, shortName: mpn, mpn, category: 'Sensors', description: desc, aliases: [...aliases] },
      { shape, w: shape === 'box' ? 5.4 : 5, h: shape === 'box' ? 4.3 : 8.6, d: shape === 'box' ? 3.2 : 5, pitch: 2.54, color, lift: 4, pins, labels: [...labels] });
  }
  for (const [mpn, pins, labels] of [['TSOP38238', 'OUT~ GND VS<5.5', ['Output (active low)', 'GND', 'Vs 2.5–5.5 V']], ['TSOP1738', 'GND VS<5.5 OUT~', ['GND', 'Vs 5 V', 'Output (active low)']], ['TSOP4838', 'OUT~ GND VS<5.5', ['Output (active low)', 'GND', 'Vs 2.5–5.5 V']]] as const) {
    radial(`ir_rx_${mpn}`, { name: `${mpn} 38 kHz IR Receiver`, shortName: mpn, mpn, category: 'Sensors', description: 'Demodulating infrared remote-control receiver, 38 kHz carrier, 940 nm', aliases: [mpn.toLowerCase(), ...(mpn === 'TSOP38238' ? ['ir receiver', 'tsop'] : [])] },
      { shape: 'dome', w: 6, h: 7, d: 5.6, pitch: 2.54, color: '#1b1c1f', lift: 5, pins, labels: [...labels] });
  }
  radial('opto_TCRT5000', { name: 'TCRT5000 Reflective Optical Sensor (bare)', shortName: 'TCRT5000 bare', mpn: 'TCRT5000', category: 'Sensors', description: 'IR LED and phototransistor side by side in one leaded package, for line following and proximity', aliases: ['tcrt5000 bare', 'reflective optical sensor'] },
    { shape: 'box', w: 10.2, h: 7, d: 5.8, pitch: 2.54, color: '#1b1c1f', lift: 3, pins: 'C~ E~ A~ K~', labels: ['Collector (detector)', 'Emitter (detector)', 'Anode (IR LED)', 'Cathode (IR LED)'] });
  radial('opto_ITR9608', { name: 'ITR9608 Slotted Optical Interrupter (bare)', shortName: 'ITR9608', mpn: 'ITR9608', category: 'Sensors', description: 'Slotted photo-interrupter: IR LED facing a phototransistor across a 5 mm slot, for encoders and end stops', aliases: ['itr9608', 'slot sensor', 'photo interrupter', 'optical interrupter'] },
    { shape: 'box', w: 12, h: 11, d: 6, pitch: 2.54, color: '#1b1c1f', lift: 1, pins: 'A~ K~ C~ E~', labels: ['Anode (IR LED)', 'Cathode (IR LED)', 'Collector', 'Emitter'] });
  // optocouplers
  const opto = (mpn: string, desc: string, pins: string, aliases: string[] = []) => dip(`opto_${mpn}`, { name: `${mpn} ${desc.split(',')[0]}`, shortName: mpn, mpn, category: 'Semiconductors', description: desc, aliases: [mpn.toLowerCase(), ...aliases] }, pins, { vmax: 5.5, vio: 30 });
  opto('PC817', 'Phototransistor optocoupler, 5 kV isolation, CTR 50–600%, DIP-4', 'A~ K~ E~ C~', ['pc817 bare']);
  opto('EL817', 'Phototransistor optocoupler, DIP-4', 'A~ K~ E~ C~');
  opto('TLP521-1', 'Phototransistor optocoupler, DIP-4', 'A~ K~ E~ C~');
  opto('4N25', 'Phototransistor optocoupler with base pin, DIP-6', 'A~ K~ NC~ E~ C~ B~');
  opto('4N35', 'Phototransistor optocoupler with base pin, DIP-6', 'A~ K~ NC~ E~ C~ B~', ['optocoupler']);
  opto('4N26', 'Phototransistor optocoupler with base pin, DIP-6', 'A~ K~ NC~ E~ C~ B~');
  opto('MOC3021', 'Random-phase triac-output optocoupler, 400 V, DIP-6', 'A~ K~ NC~ MT1~ NC~ MT2~', ['triac optocoupler']);
  opto('MOC3041', 'Zero-cross triac-output optocoupler, 400 V, DIP-6', 'A~ K~ NC~ MT1~ NC~ MT2~');
  opto('MOC3063', 'Zero-cross triac-output optocoupler, 600 V, DIP-6', 'A~ K~ NC~ MT1~ NC~ MT2~');
  opto('6N137', 'High-speed 10 Mbit/s logic-output optocoupler, DIP-8', 'NC~ A~ K~ NC~ GND VO~ VE~ VCC');
  opto('6N136', 'High-speed transistor-output optocoupler, DIP-8', 'NC~ A~ K~ NC~ GND VO~ VB~ VCC');
  opto('TLP250', 'Optically isolated gate driver for MOSFETs and IGBTs, 1.5 A, DIP-8', 'NC~ A~ K~ NC~ GND VO~ VO~ VCC<30');
}

/* ------------------------------------------------------------------ transistors, thyristors */

function transistors(): void {
  const t92 = (mpn: string, desc: string, order: string, aliases: string[] = []) => to92(`q_${mpn}`, { name: `${mpn} ${desc.split(',')[0]}`, shortName: mpn, mpn, category: 'Semiconductors', description: `${desc}, TO-92. Leads ${order.split(' ').join('-')} facing the flat side`, aliases: [mpn.toLowerCase(), ...aliases] },
    order.split(' ').map((p) => `${p}~`).join(' '), { labels: order.split(' ').map((p) => ({ C: 'Collector', B: 'Base', E: 'Emitter', D: 'Drain', G: 'Gate', S: 'Source', K: 'Cathode', A: 'Anode', MT1: 'MT1', MT2: 'MT2' } as Record<string, string>)[p] ?? p) });
  for (const [mpn, d] of [['BC547', 'NPN 45 V 100 mA'], ['BC548', 'NPN 30 V 100 mA'], ['BC549', 'NPN 30 V 100 mA low noise'], ['BC550', 'NPN 45 V 100 mA low noise'], ['BC546', 'NPN 65 V 100 mA'], ['BC337', 'NPN 45 V 800 mA'], ['BC338', 'NPN 25 V 800 mA']] as const) t92(mpn, `${d} general-purpose transistor`, 'C B E', mpn === 'BC547' ? ['npn transistor'] : []);
  for (const [mpn, d] of [['BC557', 'PNP 45 V 100 mA'], ['BC558', 'PNP 30 V 100 mA'], ['BC556', 'PNP 65 V 100 mA'], ['BC327', 'PNP 45 V 800 mA'], ['BC328', 'PNP 25 V 800 mA']] as const) t92(mpn, `${d} general-purpose transistor`, 'C B E', mpn === 'BC557' ? ['pnp transistor'] : []);
  for (const [mpn, d] of [['2N3904', 'NPN 40 V 200 mA'], ['2N2222A', 'NPN 40 V 600 mA'], ['PN2222A', 'NPN 40 V 1 A'], ['2N4401', 'NPN 40 V 600 mA'], ['2N5551', 'NPN 160 V 600 mA'], ['S8050', 'NPN 25 V 500 mA'], ['S9013', 'NPN 25 V 500 mA'], ['S9014', 'NPN 45 V 100 mA'], ['S9018', 'NPN 15 V RF'], ['MPSA42', 'NPN 300 V 500 mA'], ['MPSA13', 'NPN Darlington 30 V 500 mA'], ['2N5088', 'NPN 30 V high gain']] as const) t92(mpn, `${d} transistor`, 'E B C');
  for (const [mpn, d] of [['2N3906', 'PNP 40 V 200 mA'], ['2N2907A', 'PNP 60 V 600 mA'], ['2N4403', 'PNP 40 V 600 mA'], ['2N5401', 'PNP 150 V 600 mA'], ['S8550', 'PNP 25 V 500 mA'], ['S9012', 'PNP 25 V 500 mA'], ['S9015', 'PNP 45 V 100 mA'], ['MPSA92', 'PNP 300 V 500 mA']] as const) t92(mpn, `${d} transistor`, 'E B C');
  for (const [mpn, d] of [['2SC945', 'NPN 50 V 150 mA'], ['2SC1815', 'NPN 50 V 150 mA'], ['2SA1015', 'PNP 50 V 150 mA'], ['2SA733', 'PNP 50 V 150 mA']] as const) t92(mpn, `${d} transistor`, 'E C B', [mpn.toLowerCase().replace('2s', '')]);
  t92('2N7000', 'N-channel MOSFET 60 V 200 mA, logic-level gate', 'S G D', ['small mosfet']);
  t92('BS170', 'N-channel MOSFET 60 V 500 mA', 'D G S');
  t92('BS250', 'P-channel MOSFET 45 V 230 mA', 'D G S');
  t92('J201', 'N-channel JFET 40 V, IDSS 0.2–1 mA', 'D S G', ['jfet']);
  t92('2N5457', 'N-channel JFET 25 V, IDSS 1–5 mA', 'D S G');
  t92('MPF102', 'N-channel JFET 25 V RF amplifier', 'D S G');
  t92('MCR100-6', 'Sensitive-gate SCR 400 V 0.8 A', 'K G A', ['mcr100']);
  t92('BT169D', 'Sensitive-gate SCR 400 V 0.8 A', 'K G A', ['bt169']);
  t92('Z0607', 'Sensitive-gate triac 600 V 0.8 A', 'MT1 G MT2', ['z0607ma']);

  const big = (mpn: string, desc: string, order: string, style: 'to220' | 'to126' | 'to247' = 'to220', aliases: string[] = []) => to220(`q_${mpn}`, { name: `${mpn} ${desc.split(',')[0]}`, shortName: mpn, mpn, category: 'Semiconductors', description: `${desc}, ${style.toUpperCase()}. Leads ${order.split(' ').join('-')} facing the marked side`, aliases: [mpn.toLowerCase(), ...aliases] },
    order.split(' ').map((p) => `${p}~`).join(' '), { style, labels: order.split(' ').map((p) => ({ C: 'Collector', B: 'Base', E: 'Emitter', D: 'Drain', G: 'Gate', S: 'Source', K: 'Cathode', A: 'Anode', MT1: 'MT1', MT2: 'MT2' } as Record<string, string>)[p] ?? p) });
  for (const [mpn, d] of [['TIP31C', 'NPN 100 V 3 A power transistor'], ['TIP41C', 'NPN 100 V 6 A power transistor'], ['TIP120', 'NPN Darlington 60 V 5 A'], ['TIP121', 'NPN Darlington 80 V 5 A'], ['TIP122', 'NPN Darlington 100 V 5 A'], ['MJE13005', 'NPN 400 V 4 A switching transistor'], ['MJE13007', 'NPN 400 V 8 A switching transistor'], ['D882', 'NPN 30 V 3 A transistor']] as const) big(mpn, d, 'B C E', 'to220', mpn === 'TIP120' ? ['darlington transistor'] : []);
  for (const [mpn, d] of [['TIP32C', 'PNP 100 V 3 A power transistor'], ['TIP42C', 'PNP 100 V 6 A power transistor'], ['TIP125', 'PNP Darlington 60 V 5 A'], ['TIP127', 'PNP Darlington 100 V 5 A'], ['B772', 'PNP 30 V 3 A transistor']] as const) big(mpn, d, 'B C E');
  for (const [mpn, d] of [['BD139', 'NPN 80 V 1.5 A medium-power transistor'], ['BD140', 'PNP 80 V 1.5 A medium-power transistor'], ['BD135', 'NPN 45 V 1.5 A transistor'], ['BD136', 'PNP 45 V 1.5 A transistor'], ['MJE340', 'NPN 300 V 0.5 A transistor'], ['MJE350', 'PNP 300 V 0.5 A transistor']] as const) big(mpn, d, 'E C B', 'to126');
  big('TIP3055', 'NPN 60 V 15 A power transistor', 'B C E', 'to247');
  big('TIP2955', 'PNP 60 V 15 A power transistor', 'B C E', 'to247');
  big('2SC5200', 'NPN 230 V 15 A audio power transistor', 'B C E', 'to247');
  big('2SA1943', 'PNP 230 V 15 A audio power transistor', 'B C E', 'to247');
  to3('q_2N3055', { name: '2N3055 NPN Power Transistor (TO-3)', shortName: '2N3055', mpn: '2N3055', category: 'Semiconductors', description: 'NPN 60 V 15 A 115 W power transistor in a TO-3 metal can; the case is the collector', aliases: ['2n3055'] }, 'B~ E~ C~');
  to3('q_MJ2955', { name: 'MJ2955 PNP Power Transistor (TO-3)', shortName: 'MJ2955', mpn: 'MJ2955', category: 'Semiconductors', description: 'PNP 60 V 15 A power transistor in a TO-3 metal can; the case is the collector', aliases: ['mj2955'] }, 'B~ E~ C~');
  const nfets: Array<[string, string]> = [['IRF540N', 'N-MOSFET 100 V 33 A 44 mΩ'], ['IRF530N', 'N-MOSFET 100 V 17 A'], ['IRF520N', 'N-MOSFET 100 V 9.7 A'], ['IRF510', 'N-MOSFET 100 V 5.6 A'], ['IRFZ44N', 'N-MOSFET 55 V 49 A 17.5 mΩ'],
    ['IRF3205', 'N-MOSFET 55 V 110 A 8 mΩ'], ['IRF1404', 'N-MOSFET 40 V 202 A 4 mΩ'], ['IRF1010E', 'N-MOSFET 60 V 84 A'], ['IRF2807', 'N-MOSFET 75 V 82 A'], ['IRF3710', 'N-MOSFET 100 V 57 A'], ['IRFB4110', 'N-MOSFET 100 V 180 A 3.7 mΩ'],
    ['IRF840', 'N-MOSFET 500 V 8 A'], ['IRF740', 'N-MOSFET 400 V 10 A'], ['IRF630', 'N-MOSFET 200 V 9 A'], ['IRF640N', 'N-MOSFET 200 V 18 A'], ['IRLZ34N', 'Logic-level N-MOSFET 55 V 30 A'], ['IRL540N', 'Logic-level N-MOSFET 100 V 36 A'],
    ['IRLB8721', 'Logic-level N-MOSFET 30 V 62 A 8.7 mΩ'], ['IRLB3034', 'Logic-level N-MOSFET 40 V 195 A'], ['IRL2203N', 'Logic-level N-MOSFET 30 V 116 A'], ['FQP30N06L', 'Logic-level N-MOSFET 60 V 32 A'], ['STP55NF06L', 'Logic-level N-MOSFET 60 V 55 A'],
    ['P55NF06', 'N-MOSFET 60 V 50 A'], ['STP16NF06', 'N-MOSFET 60 V 16 A'], ['IRF840B', 'N-MOSFET 500 V 8 A'], ['IRFP260N', 'N-MOSFET 200 V 50 A (TO-247)'], ['IRFP460', 'N-MOSFET 500 V 20 A (TO-247)'], ['IRFP250N', 'N-MOSFET 200 V 30 A (TO-247)']];
  for (const [mpn, d] of nfets) big(mpn, d, 'G D S', mpn.startsWith('IRFP') ? 'to247' : 'to220', mpn === 'IRF540N' ? ['n channel mosfet', 'power mosfet'] : mpn === 'IRLB8721' ? ['logic level mosfet'] : []);
  for (const [mpn, d] of [['IRF9540N', 'P-MOSFET −100 V −23 A'], ['IRF9530N', 'P-MOSFET −100 V −14 A'], ['IRF9Z34N', 'P-MOSFET −55 V −19 A'], ['IRF4905', 'P-MOSFET −55 V −74 A'], ['IRF5305', 'P-MOSFET −55 V −31 A']] as const) big(mpn, d, 'G D S', 'to220', mpn === 'IRF9540N' ? ['p channel mosfet'] : []);
  for (const [mpn, d] of [['FGA25N120', 'IGBT 1200 V 25 A'], ['FGH40N60', 'IGBT 600 V 40 A'], ['IRG4PC50W', 'IGBT 600 V 55 A'], ['IKW40N120', 'IGBT 1200 V 40 A']] as const) big(mpn, d, 'G C E', 'to247', mpn === 'FGA25N120' ? ['igbt'] : []);
  for (const [mpn, d] of [['BT136-600', 'Triac 600 V 4 A'], ['BT137-600', 'Triac 600 V 8 A'], ['BT138-600', 'Triac 600 V 12 A'], ['BT139-600', 'Triac 600 V 16 A'], ['BTA12-600', 'Insulated triac 600 V 12 A'], ['BTA16-600', 'Insulated triac 600 V 16 A'], ['BTA24-600', 'Insulated triac 600 V 25 A']] as const) big(mpn, d, 'MT1 MT2 G', 'to220', mpn === 'BT136-600' ? ['triac', 'bt136'] : [mpn.split('-')[0]!.toLowerCase()]);
  for (const [mpn, d] of [['BT151-500', 'SCR 500 V 12 A'], ['TYN612', 'SCR 600 V 12 A'], ['TYN616', 'SCR 600 V 16 A'], ['2N6509', 'SCR 800 V 25 A']] as const) big(mpn, d, 'K A G', 'to220', mpn === 'BT151-500' ? ['scr', 'thyristor', 'bt151'] : []);
  big('C106D', 'Sensitive-gate SCR 400 V 4 A', 'K A G', 'to126');
  for (const [mpn, d] of [['MBR1045', 'Dual Schottky 45 V 10 A, common cathode'], ['MBR20100CT', 'Dual Schottky 100 V 20 A, common cathode'], ['MBR3045PT', 'Dual Schottky 45 V 30 A, common cathode']] as const) {
    to220(`d_${mpn}`, { name: `${mpn} ${d.split(',')[0]}`, shortName: mpn, mpn, category: 'Semiconductors', description: `${d}, TO-220`, aliases: [mpn.toLowerCase()] }, 'A1~ K~ A2~', { labels: ['Anode 1', 'Common cathode (tab)', 'Anode 2'] });
  }
  // small SMD transistors: show the three terminals of SOT-23 as a chip with two pads plus gate is not modelled: skip
}

/* ------------------------------------------------------------------ regulators, references, TO-92 sensors */

function regulators(): void {
  const reg = (mpn: string, desc: string, order: string, vin: number, vout: number | null, style: 'to220' | 'to92', aliases: string[]) => {
    const tokens = order.split(' ').map((p) => p === 'IN' ? `VIN<${vin}` : p === 'OUT' ? (vout !== null && vout > 0 ? `VOUT>${vout}` : 'VOUT~') : p === 'GND' ? 'GND' : `${p}~`).join(' ');
    const labels = order.split(' ').map((p) => ({ IN: 'Input', OUT: 'Output', GND: 'Ground', ADJ: 'Adjust', 'ADJ/GND': 'Adjust / Ground' } as Record<string, string>)[p] ?? p);
    const c = { name: `${mpn} ${desc.split(',')[0]}`, shortName: mpn, mpn, category: 'Power' as const, description: `${desc}, ${style.toUpperCase()}. Pins ${order.split(' ').join('-')}`, aliases: [mpn.toLowerCase(), ...aliases] };
    if (style === 'to220') to220(`reg_${mpn}`, c, tokens, { labels });
    else to92(`reg_${mpn}`, c, tokens, { labels });
  };
  for (const v of [5, 6, 8, 9, 10, 12, 15, 18, 24]) {
    const two = v.toString().padStart(2, '0');
    // the LM7805 is a curated catalog part already
    if (v !== 5) reg(`L78${two}CV`, `${v} V 1.5 A positive linear regulator, input up to ${v >= 18 ? 40 : 35} V`, 'IN GND OUT', v >= 18 ? 40 : 35, v, 'to220', [`78${two}`, `lm78${two}`, `${v}v regulator`, `7${8}${two} regulator`]);
    reg(`L79${two}CV`, `−${v} V 1.5 A negative linear regulator`, 'GND IN OUT', 35, null, 'to220', [`79${two}`, `lm79${two}`, `-${v}v regulator`]);
  }
  for (const v of ['05', '06', '08', '09', '12', '15']) reg(`78L${v}`, `${Number(v)} V 100 mA positive linear regulator`, 'OUT GND IN', 30, Number(v), 'to92', [`78l${v}`, `${Number(v)}v 100ma regulator`]);
  reg('78L33', '3.3 V 100 mA positive linear regulator', 'OUT GND IN', 30, 3.3, 'to92', []);
  reg('79L05', '−5 V 100 mA negative linear regulator', 'GND IN OUT', 30, null, 'to92', []);
  reg('LM317T', 'Adjustable positive regulator 1.25–37 V, 1.5 A', 'ADJ OUT IN', 40, null, 'to220', ['lm317', 'adjustable regulator', 'variable regulator']);
  reg('LM337T', 'Adjustable negative regulator −1.25 to −37 V, 1.5 A', 'ADJ IN OUT', 40, null, 'to220', ['lm337']);
  reg('LM350T', 'Adjustable positive regulator 1.2–33 V, 3 A', 'ADJ OUT IN', 35, null, 'to220', ['lm350']);
  reg('LM338T', 'Adjustable positive regulator 1.2–32 V, 5 A', 'ADJ OUT IN', 35, null, 'to220', ['lm338']);
  reg('LM317LZ', 'Adjustable positive regulator 1.2–37 V, 100 mA', 'ADJ OUT IN', 40, null, 'to92', ['lm317l']);
  for (const [mpn, v] of [['LD1117V33', 3.3], ['LD1117V50', 5], ['LD1117V18', 1.8], ['LM1117T-3.3', 3.3], ['LM1117T-5.0', 5], ['LM1084IT-3.3', 3.3], ['LM1084IT-5.0', 5]] as const) reg(mpn, `${v} V low-dropout regulator, ${mpn.startsWith('LM1084') ? '5 A' : '800 mA'}`, 'GND OUT IN', 15, v, 'to220', [`${v}v ldo`]);
  reg('LD1117V', 'Adjustable low-dropout regulator, 800 mA', 'ADJ OUT IN', 15, null, 'to220', ['ld1117 adj']);
  reg('LM2940CT-5.0', '5 V 1 A automotive low-dropout regulator', 'IN GND OUT', 26, 5, 'to220', ['lm2940']);
  reg('L4940V5', '5 V 1.5 A very low-dropout regulator', 'IN GND OUT', 17, 5, 'to220', ['l4940']);
  reg('LM2937ET-3.3', '3.3 V 500 mA low-dropout regulator', 'IN GND OUT', 26, 3.3, 'to220', ['lm2937']);
  reg('LP2950CZ-3.3', '3.3 V 100 mA micropower low-dropout regulator', 'OUT GND IN', 30, 3.3, 'to92', ['lp2950 3.3']);
  reg('LP2950CZ-5.0', '5 V 100 mA micropower low-dropout regulator', 'OUT GND IN', 30, 5, 'to92', ['lp2950']);
  reg('MCP1700-3302E', '3.3 V 250 mA low-quiescent LDO', 'GND IN OUT', 6, 3.3, 'to92', ['mcp1700', 'mcp1700 3.3']);
  reg('MCP1702-5002E', '5 V 250 mA low-quiescent LDO', 'GND IN OUT', 13.2, 5, 'to92', ['mcp1702']);
  for (const [mpn, v] of [['HT7333', 3.3], ['HT7350', 5], ['HT7530', 3], ['HT7550', 5], ['HT7136', 3.6]] as const) reg(mpn, `${v} V low-quiescent LDO, 100–250 mA`, 'GND IN OUT', mpn.startsWith('HT75') ? 24 : 12, v, 'to92', [`${mpn.toLowerCase()} ldo`]);
  to92('ref_TL431', { name: 'TL431 Adjustable Shunt Reference', shortName: 'TL431', mpn: 'TL431', category: 'Power', description: 'Programmable shunt voltage reference, 2.495–36 V, TO-92. Pins REF-A-K facing the flat side', aliases: ['tl431', 'voltage reference', 'shunt regulator'] }, 'REF~ ANODE~ CATHODE~');
  to92('ref_LM336Z-2.5', { name: 'LM336Z-2.5 2.5 V Reference Diode', shortName: 'LM336-2.5', mpn: 'LM336Z-2.5', category: 'Power', description: 'Precision 2.5 V shunt reference with trim pin, TO-92', aliases: ['lm336'] }, 'ADJ~ PLUS~ MINUS~');
  to92('ref_LM385Z-1.2', { name: 'LM385Z-1.2 Micropower Reference', shortName: 'LM385-1.2', mpn: 'LM385Z-1.2', category: 'Power', description: '1.235 V micropower shunt voltage reference, TO-92', aliases: ['lm385'] }, 'NC~ PLUS~ MINUS~');
  for (const [mpn, vin] of [['LM2575T-5.0', 40], ['LM2576T-5.0', 40], ['LM2576T-ADJ', 40], ['LM2596T-5.0', 40], ['LM2596T-ADJ', 40], ['LM2575T-ADJ', 40]] as const) {
    to220(`reg_${mpn}`, { name: `${mpn} Step-Down Switching Regulator`, shortName: mpn, mpn, category: 'Power', description: `Simple switcher buck regulator, ${mpn.startsWith('LM2575') ? '1 A' : '3 A'}, ${mpn.endsWith('ADJ') ? 'adjustable output' : '5 V output'}, TO-220-5`, aliases: [mpn.toLowerCase(), mpn.toLowerCase().split('t-')[0]!] },
      `VIN<${vin} OUTPUT~ GND FEEDBACK~ ON_OFF~`);
  }
  for (const [mpn, d] of [['TDA2030A', '18 W audio power amplifier, ±22 V'], ['TDA2050', '32 W audio power amplifier, ±25 V'], ['LM1875T', '20 W audio power amplifier, ±30 V']] as const) {
    to220(`ic_${mpn}`, { name: `${mpn} Audio Amplifier IC`, shortName: mpn, mpn, category: 'Integrated Circuits', description: `${d}, Pentawatt (TO-220-5)`, aliases: [mpn.toLowerCase(), mpn.toLowerCase().replace(/a$/, '')] },
      'IN_PLUS~ IN_MINUS~ VS_MINUS~ OUT~ VS_PLUS~', { labels: ['Non-inverting input', 'Inverting input', '−Vs', 'Output', '+Vs'] });
  }
  // temperature and hall sensors in TO-92
  to92('sens_LM35DZ', { name: 'LM35DZ Precision Temperature Sensor', shortName: 'LM35', mpn: 'LM35DZ', category: 'Sensors', description: 'Analog Celsius temperature sensor, 10 mV/°C, 0–100 °C, 4–30 V supply. Pins +VS, VOUT, GND facing the flat side', aliases: ['lm35', 'lm35dz', 'temperature ic', 'analog temperature sensor'] }, 'VS<30 VOUT~ GND', { vio: 6 });
  to92('sens_TMP36', { name: 'TMP36 Analog Temperature Sensor', shortName: 'TMP36', mpn: 'TMP36GT9Z', category: 'Sensors', description: 'Low-voltage analog temperature sensor, 10 mV/°C with 500 mV offset, 2.7–5.5 V', aliases: ['tmp36'] }, 'VS<5.5 VOUT~ GND', { vio: 5.5 });
  to92('sens_LM335Z', { name: 'LM335Z Kelvin Temperature Sensor', shortName: 'LM335', mpn: 'LM335Z', category: 'Sensors', description: 'Zener-type temperature sensor, 10 mV/K, TO-92', aliases: ['lm335'] }, 'ADJ~ PLUS~ MINUS~');
  to92('sens_DS18B20_TO92', { name: 'DS18B20 1-Wire Digital Temperature Sensor (TO-92 chip)', shortName: 'DS18B20 chip', mpn: 'DS18B20', category: 'Sensors', description: 'Bare 1-Wire digital thermometer, −55 to 125 °C, ±0.5 °C. Needs a 4.7 kΩ pull-up on DQ', aliases: ['ds18b20 chip', 'ds18b20 to92'] }, 'GND DQ~ VDD<5.5', { vio: 5.5 });
  to92('sens_SS49E', { name: 'SS49E Linear Hall-Effect Sensor', shortName: 'SS49E', mpn: 'SS49E', category: 'Sensors', description: 'Ratiometric linear Hall sensor, analog output about 1.4 mV/G', aliases: ['ss49e', '49e', 'linear hall sensor'] }, 'VCC<6.5 GND VOUT~', { vio: 6.5 });
  to92('sens_US1881', { name: 'US1881 Latching Hall-Effect Sensor', shortName: 'US1881', mpn: 'US1881', category: 'Sensors', description: 'Bipolar latching Hall switch, open-drain output, 3.5–24 V', aliases: ['us1881', 'latching hall sensor'] }, 'VDD<24 GND OUT~', { vio: 24 });
  to92('sens_A3144_bare', { name: 'A3144 Unipolar Hall Switch (bare)', shortName: 'A3144 bare', mpn: 'A3144', category: 'Sensors', description: 'Unipolar Hall-effect switch, open-collector output, 4.5–24 V', aliases: ['a3144 bare', 'hall switch'] }, 'VCC<24 GND OUT~', { vio: 24 });
  to92('sens_TLE4905', { name: 'TLE4905L Unipolar Hall Switch', shortName: 'TLE4905', mpn: 'TLE4905L', category: 'Sensors', description: 'Unipolar Hall switch with open-collector output', aliases: ['tle4905'] }, 'VS<24 GND Q~', { vio: 24 });
}

export function registerSemis(): void {
  diodes();
  leds();
  transistors();
  regulators();
}
