import { axial, chip, device, dip, pot, radial, type Common } from './core';

/* ------------------------------------------------------------------ value helpers */

const E6 = [10, 15, 22, 33, 47, 68];
const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
const E24 = [10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91];

/** Values from `start` to `end` (inclusive) for an E-series, as numbers (no floating-point dust). */
function series(base: readonly number[], start: number, end: number): number[] {
  const out: number[] = [];
  for (let exp = -3; exp <= 7; exp += 1) {
    for (const b of base) {
      const v = Number((b * 10 ** (exp - 1)).toPrecision(3));
      if (v >= start - 1e-12 && v <= end + 1e-12) out.push(v);
    }
  }
  return out;
}

const trim = (v: number) => Number(v.toPrecision(3)).toString();

/** 4700 -> "4.7k", 0.47 -> "0.47", 1e6 -> "1M". */
export function ohmText(ohms: number): string {
  if (ohms >= 1e6) return `${trim(ohms / 1e6)}M`;
  if (ohms >= 1e3) return `${trim(ohms / 1e3)}k`;
  return trim(ohms);
}
/** 4700 -> "4k7", 47 -> "47R", 0.47 -> "R47" (the code printed on parts and used in ids). */
function ohmCode(ohms: number): string {
  const text = ohmText(ohms);
  const letter = /M$/.test(text) ? 'M' : /k$/.test(text) ? 'k' : 'R';
  const num = text.replace(/[Mk]$/, '');
  return num.includes('.') ? (num.startsWith('0.') ? `${letter}${num.slice(2)}` : num.replace('.', letter)) : `${num}${letter}`;
}
const ohmLabel = (ohms: number) => `${ohmText(ohms).replace(/k$/, ' k').replace(/M$/, ' M')}${/[kM]$/.test(ohmText(ohms)) ? 'Ω' : ' Ω'}`;

/** Aliases a user might type for a resistance: "4.7k resistor", "4k7 resistor", "4700 ohm resistor". */
function ohmAliases(ohms: number, suffix = 'resistor'): string[] {
  const text = ohmText(ohms).toLowerCase();
  const code = ohmCode(ohms).toLowerCase();
  const plain = trim(ohms);
  return [...new Set([`${text} ${suffix}`, `${text} ohm ${suffix}`, `${code} ${suffix}`, `${plain} ohm ${suffix}`, `${text}ohm ${suffix}`,
    ...(/[km]$/.test(text) ? [`${text.slice(0, -1)} ${text.endsWith('k') ? 'kohm' : 'mohm'} ${suffix}`, `${text.slice(0, -1)} ${text.endsWith('k') ? 'kilo ohm' : 'mega ohm'} ${suffix}`] : [])])];
}

const BAND = ['#111111', '#7a4a1f', '#c62828', '#ef6c00', '#f9d71c', '#2e7d32', '#1565c0', '#7b1fa2', '#8a8a8a', '#f5f5f5'];
const GOLD = '#c9a43b';
const SILVER = '#bfc3c7';
/** Colour bands: 4-band (5%) or 5-band (1%). */
function bands(ohms: number, precise: boolean): string[] {
  const digits = precise ? 3 : 2;
  let exp = Math.floor(Math.log10(ohms)) - (digits - 1);
  const sig = Math.round(ohms / 10 ** exp);
  const fixed = sig >= 10 ** digits ? (exp += 1, Math.round(sig / 10)) : sig;
  const ds = fixed.toString().padStart(digits, '0').split('').map(Number);
  const mult = exp >= 0 ? BAND[exp] ?? BAND[9]! : exp === -1 ? GOLD : SILVER;
  return [...ds.map((d) => BAND[d]!), mult, precise ? BAND[1]! : GOLD];
}

/** 100e-12 -> "100 pF", 4.7e-6 -> "4.7 µF". */
export function faradText(f: number): string {
  if (f >= 1) return `${trim(f)} F`;
  if (f >= 1e-6) return `${trim(f * 1e6)} µF`;
  if (f >= 1e-9) return `${trim(f * 1e9)} nF`;
  return `${trim(f * 1e12)} pF`;
}
/** Three-digit capacitor code: 100 nF -> "104". */
function capCode(f: number): string {
  const pF = Math.round(f * 1e12 * 10) / 10;
  if (pF < 10) return `${pF}`.replace('.', 'R');
  const exp = Math.floor(Math.log10(pF)) - 1;
  return `${Math.round(pF / 10 ** exp)}${exp}`;
}
function capAliases(f: number, kind: string): string[] {
  const t = faradText(f).toLowerCase().replace('µ', 'u');
  const compact = t.replace(' ', '');
  const out = [`${compact} ${kind} capacitor`, `${t} ${kind} capacitor`];
  if (f < 1e-6 && f >= 1e-9) out.push(`${trim(f * 1e6)}uf ${kind} capacitor`);
  if (f < 1e-6) out.push(`${capCode(f)} ${kind} capacitor`);
  return out;
}

const pf = (v: number) => v * 1e-12;

/* ------------------------------------------------------------------ resistors */

function resistors(): void {
  // carbon film 1/4 W 5 %: the default resistor, so the plain phrases ("10k resistor") point here
  for (const r of [...series(E24, 1, 1e7)]) {
    axial(`res_cf_0w25_${ohmCode(r)}`, { name: `${ohmLabel(r)} Carbon Film Resistor 1/4 W 5%`, shortName: `${ohmLabel(r)} 1/4 W Resistor`, category: 'Passives',
      description: `Axial carbon-film resistor, ${ohmLabel(r)} ±5%, 0.25 W at 70 °C, 250 V. 6.0 x 2.3 mm body`,
      aliases: [...ohmAliases(r), ...ohmAliases(r, 'carbon film resistor'), ...ohmAliases(r, 'quarter watt resistor')] },
    { body: 6, dia: 2.3, color: '#d9b98c', bands: bands(r, false) });
  }
  for (const r of series(E24, 1, 1e7)) {
    axial(`res_mf_0w25_${ohmCode(r)}`, { name: `${ohmLabel(r)} Metal Film Resistor 1/4 W 1%`, shortName: `${ohmLabel(r)} 1% MF Resistor`, category: 'Passives',
      description: `Axial metal-film resistor, ${ohmLabel(r)} ±1%, 50 ppm/K, 0.25 W. 6.0 x 2.3 mm body`, aliases: ohmAliases(r, 'metal film resistor') },
    { body: 6, dia: 2.3, color: '#4a7fc1', bands: bands(r, true) });
  }
  for (const r of series(E12, 1, 1e7)) {
    axial(`res_cf_0w5_${ohmCode(r)}`, { name: `${ohmLabel(r)} Carbon Film Resistor 1/2 W 5%`, shortName: `${ohmLabel(r)} 1/2 W Resistor`, category: 'Passives',
      description: `Axial carbon-film resistor, ${ohmLabel(r)} ±5%, 0.5 W. 9.0 x 3.2 mm body`, aliases: ohmAliases(r, 'half watt resistor') },
    { body: 9, dia: 3.2, color: '#d9b98c', bands: bands(r, false) });
  }
  for (const r of series(E12, 1, 1e6)) {
    axial(`res_mo_1w_${ohmCode(r)}`, { name: `${ohmLabel(r)} Metal Oxide Resistor 1 W 5%`, shortName: `${ohmLabel(r)} 1 W Resistor`, category: 'Passives',
      description: `Axial flame-proof metal-oxide resistor, ${ohmLabel(r)} ±5%, 1 W. 11 x 4.5 mm body`, aliases: ohmAliases(r, '1w resistor') },
    { body: 11, dia: 4.5, color: '#6f8fa8', bands: bands(r, false), lead: 5 });
  }
  for (const r of series(E6, 1, 1e5)) {
    axial(`res_mo_2w_${ohmCode(r)}`, { name: `${ohmLabel(r)} Metal Oxide Resistor 2 W 5%`, shortName: `${ohmLabel(r)} 2 W Resistor`, category: 'Passives',
      description: `Axial flame-proof metal-oxide resistor, ${ohmLabel(r)} ±5%, 2 W. 15 x 5 mm body`, aliases: ohmAliases(r, '2w resistor') },
    { body: 15, dia: 5, color: '#6f8fa8', bands: bands(r, false), lead: 5 });
  }
  const cement = [0.1, 0.22, 0.33, 0.47, 1, 2.2, 4.7, 10, 22, 47, 100, 220, 470, 1000, 2200, 4700, 10000];
  for (const [watts, body, dia] of [[5, 22, 9.5], [10, 48, 9.5]] as const) {
    for (const r of watts === 10 ? cement.slice(0, 13) : cement) {
      axial(`res_cement_${watts}w_${ohmCode(r)}`, { name: `${ohmLabel(r)} Cement Wirewound Resistor ${watts} W`, shortName: `${ohmLabel(r)} ${watts} W Cement Resistor`, category: 'Passives',
        description: `Ceramic-cased wirewound power resistor, ${ohmLabel(r)} ±5%, ${watts} W. ${body} x ${dia} mm body`, aliases: ohmAliases(r, `${watts}w cement resistor`) },
      { body, dia, color: '#e8e4da', lead: 6 });
    }
  }
  for (const watts of [10, 25, 50, 100] as const) {
    for (const r of [0.1, 0.5, 1, 2, 4.7, 8, 10, 22, 47, 100]) {
      const size = ({ 10: [30, 16, 15], 25: [40, 16, 27], 50: [50, 16, 29], 100: [65, 30, 48] } as const)[watts];
      device(`res_alum_${watts}w_${ohmCode(r)}`, { name: `${ohmLabel(r)} Aluminium-Housed Resistor ${watts} W`, shortName: `${ohmLabel(r)} ${watts} W Al Resistor`, category: 'Passives',
        description: `Gold aluminium-housed wirewound resistor, ${ohmLabel(r)} ±5%, ${watts} W on a heatsink. Solder tabs`, aliases: ohmAliases(r, `${watts}w aluminium resistor`) },
      { shape: 'box', w: size[0], h: size[1], d: size[2], color: '#d4ac4c', leads: 'tabs', pins: 'A~ B~' });
    }
  }
  for (const [pkg, l, w, h] of [['0402', 1, 0.5, 0.35], ['0603', 1.6, 0.8, 0.45], ['0805', 2, 1.25, 0.5], ['1206', 3.2, 1.6, 0.55], ['2512', 6.4, 3.2, 0.55]] as const) {
    const values = pkg === '0402' ? series(E24, 1, 1e7) : pkg === '2512' ? series(E6, 0.1, 1000) : series(E12, 1, 1e7);
    for (const r of values) {
      chip(`res_smd_${pkg}_${ohmCode(r)}`, { name: `${ohmLabel(r)} ${pkg} Chip Resistor`, shortName: `${pkg} ${ohmLabel(r)} SMD Resistor`, category: 'Passives',
        description: `${pkg} thick-film chip resistor, ${ohmLabel(r)} ±1%`, aliases: ohmAliases(r, `${pkg} resistor`) },
      { l, w, h, color: '#1e2023' });
    }
  }
  for (const r of [0.001, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5]) {
    chip(`res_shunt_2512_${ohmCode(r)}`, { name: `${ohmLabel(r)} 2512 Current-Sense Resistor`, shortName: `${ohmLabel(r)} Shunt 2512`, category: 'Passives',
      description: `2512 metal-strip current-sense resistor, ${ohmLabel(r)} ±1%, 2 W`, aliases: ohmAliases(r, 'shunt resistor') }, { l: 6.4, w: 3.2, h: 0.6, color: '#8f969c' });
  }
  for (const [amps, mv] of [[10, 75], [20, 75], [50, 75], [100, 75]] as const) {
    device(`shunt_${amps}a_${mv}mv`, { name: `${amps} A / ${mv} mV DC Current Shunt`, category: 'Passives', description: `Manganin current shunt for ammeters, ${amps} A gives ${mv} mV. Two load studs and two sense screws`,
      aliases: [`${amps}a shunt`, `${amps}a current shunt`] }, { shape: 'box', w: 60, h: 12, d: 16, color: '#c8a35a', leads: 'pads', pins: 'LOAD1~ SENSE1~ SENSE2~ LOAD2~' });
  }
  for (const pkg of ['axial', '0603', '0805', '1206'] as const) {
    const c: Common = { name: `0 Ω Jumper Resistor (${pkg})`, category: 'Passives', description: 'Zero-ohm link used as a jumper or option link', aliases: [`zero ohm ${pkg}`, `0 ohm ${pkg} resistor`] };
    if (pkg === 'axial') axial('res_zero_axial', c, { body: 6, dia: 2.3, color: '#d9b98c', bands: [BAND[0]!] });
    else chip(`res_zero_${pkg}`, c, { l: pkg === '0603' ? 1.6 : pkg === '0805' ? 2 : 3.2, w: pkg === '0603' ? 0.8 : pkg === '0805' ? 1.25 : 1.6, h: 0.5, color: '#1e2023' });
  }
  // resistor networks: bussed SIP, pin 1 common
  for (const r of [220, 330, 470, 1000, 4700, 10000, 47000, 100000]) {
    for (const n of [5, 6, 9, 10]) {
      radial(`rnet_sip${n}_${ohmCode(r)}`, { name: `${ohmLabel(r)} x ${n - 1} Bussed Resistor Network (SIP-${n})`, shortName: `SIP-${n} ${ohmLabel(r)} Network`, category: 'Passives',
        description: `Single-in-line thick-film network: ${n - 1} resistors of ${ohmLabel(r)} with pin 1 common`, aliases: [`${ohmText(r).toLowerCase()} resistor network`, `${ohmText(r).toLowerCase()} sip${n}`, `a${n - 1}${ohmCode(r).toLowerCase()} network`] },
      { shape: 'box', w: n * 2.54, h: 5, d: 2.2, pitch: 2.54, color: '#2f3640', top: '#f2f2f2', label: `A${ohmCode(r)}`, lift: 1, pins: ['COM', ...Array.from({ length: n - 1 }, (_, i) => `R${i + 1}`)].join(' ') });
    }
  }
}

/* ------------------------------------------------------------------ potentiometers, thermistors, protection */

function variable(): void {
  const rotaryValues = [500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 250000, 500000, 1e6];
  for (const r of rotaryValues) {
    for (const taper of ['B', 'A'] as const) {
      pot(`pot_16mm_${taper}${ohmCode(r)}`, { name: `${ohmLabel(r)} Rotary Potentiometer 16 mm (${taper === 'B' ? 'linear' : 'log'})`, shortName: `${taper}${ohmText(r)} Pot 16 mm`, category: 'Input',
        description: `16 mm carbon-track rotary potentiometer, ${taper}${ohmText(r)} (${taper === 'B' ? 'linear' : 'audio log'} taper), 6 mm shaft, three PCB legs`,
        aliases: [`${taper.toLowerCase()}${ohmText(r).toLowerCase()} potentiometer`, `${taper.toLowerCase()}${ohmText(r).toLowerCase()} pot`, ...(taper === 'B' ? [`${ohmText(r).toLowerCase()} potentiometer`, `${ohmText(r).toLowerCase()} pot`] : [`${ohmText(r).toLowerCase()} log potentiometer`])] },
      { style: 'rotary', w: 16, h: 9, d: 16, color: '#3b5f8a' });
    }
  }
  for (const r of [10000, 50000, 100000]) {
    pot(`pot_dual_${ohmCode(r)}`, { name: `${ohmLabel(r)} Dual-Gang Stereo Potentiometer`, shortName: `${ohmText(r)} Dual Pot`, category: 'Input', description: `16 mm dual-gang (stereo) linear potentiometer, ${ohmLabel(r)} per gang`, aliases: [`${ohmText(r).toLowerCase()} dual potentiometer`, `${ohmText(r).toLowerCase()} stereo pot`] },
      { style: 'rotary', w: 16, h: 9, d: 16, color: '#3b5f8a', gangs: 2 });
  }
  for (const r of [1000, 5000, 10000, 50000, 100000]) {
    pot(`pot_rv09_${ohmCode(r)}`, { name: `${ohmLabel(r)} RV09 Vertical Potentiometer 9 mm`, shortName: `${ohmText(r)} Pot 9 mm`, category: 'Input', description: `9 mm breadboard-friendly rotary potentiometer, ${ohmLabel(r)} linear`, aliases: [`${ohmText(r).toLowerCase()} mini potentiometer`, `rv09 ${ohmText(r).toLowerCase()}`] },
      { style: 'rotary', w: 9.8, h: 6.8, d: 10, color: '#2d63b0', pitch: 2.5 });
  }
  for (const r of [1000, 5000, 10000, 100000]) {
    pot(`pot_3590s_${ohmCode(r)}`, { name: `${ohmLabel(r)} 3590S 10-Turn Precision Potentiometer`, shortName: `3590S ${ohmText(r)}`, category: 'Input', description: `Wirewound 10-turn precision potentiometer, ${ohmLabel(r)}`, aliases: [`3590s ${ohmText(r).toLowerCase()}`, `${ohmText(r).toLowerCase()} multiturn potentiometer`] },
      { style: 'rotary', w: 22, h: 20, d: 22, color: '#2b2b2f' });
  }
  const trims = [100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1e6];
  for (const r of trims) {
    pot(`trim_3296w_${ohmCode(r)}`, { name: `${ohmLabel(r)} 3296W Multi-Turn Trimmer`, shortName: `3296W ${ohmText(r)}`, category: 'Input', description: `25-turn cermet trimmer, top adjust, ${ohmLabel(r)} (code ${capCode(r * 1e-12)})`, aliases: [`3296w ${ohmText(r).toLowerCase()}`, `${ohmText(r).toLowerCase()} trimmer`, `${ohmText(r).toLowerCase()} preset`, `3296 ${capCode(r * 1e-12)}`] },
      { style: 'trim', w: 9.5, h: 10, d: 4.8, color: '#2f5fb3' });
    pot(`trim_3362p_${ohmCode(r)}`, { name: `${ohmLabel(r)} 3362P Single-Turn Trimmer`, shortName: `3362P ${ohmText(r)}`, category: 'Input', description: `6.6 mm single-turn cermet trimmer, ${ohmLabel(r)}`, aliases: [`3362p ${ohmText(r).toLowerCase()}`, `${ohmText(r).toLowerCase()} single turn trimmer`] },
      { style: 'trimtop', w: 6.8, h: 5, d: 7, color: '#2f5fb3' });
  }
  for (const r of [10000, 50000, 100000]) {
    pot(`slide_pot_${ohmCode(r)}`, { name: `${ohmLabel(r)} Slide Potentiometer 60 mm`, shortName: `Slide Pot ${ohmText(r)}`, category: 'Input', description: `60 mm travel linear slide potentiometer, ${ohmLabel(r)}`, aliases: [`${ohmText(r).toLowerCase()} slide potentiometer`, 'slide pot', 'fader'] },
      { style: 'slide', w: 88, h: 9, d: 9, color: '#2b2b2f' });
  }
  for (const r of [1000, 2000, 3300, 4700, 5000, 10000, 20000, 47000, 50000, 100000]) {
    radial(`ntc_mf52_${ohmCode(r)}`, { name: `${ohmLabel(r)} NTC Thermistor MF52 (B 3950)`, shortName: `NTC ${ohmText(r)}`, category: 'Sensors',
      description: `Epoxy-bead NTC thermistor, ${ohmLabel(r)} at 25 °C, B = 3950 K`, aliases: [`${ohmText(r).toLowerCase()} ntc`, `${ohmText(r).toLowerCase()} thermistor`, `ntc ${ohmText(r).toLowerCase()} thermistor`, ...(r === 10000 ? ['thermistor', 'ntc thermistor'] : [])] },
    { shape: 'drop', w: 3, h: 4, d: 2.5, pitch: 2.54, color: '#1c1c1e', lift: 6, pins: 'A B' });
  }
  for (const code of ['5D-9', '10D-9', '5D-11', '8D-11', '10D-13', '5D-15', '5D-20']) {
    const dia = Number(code.split('-')[1]);
    radial(`ntc_power_${code}`, { name: `NTC Inrush Limiter ${code}`, category: 'Passives', description: `Power NTC thermistor, ${code.split('D')[0]} Ω cold, ${dia} mm disc, limits switch-on inrush current`, aliases: [`ntc ${code.toLowerCase()}`, `${code.toLowerCase()} thermistor`] },
      { shape: 'disc', w: dia, h: dia, d: 4, pitch: 5, color: '#1c1c1e', lift: 4, pins: 'A B' });
  }
  for (const amps of [0.1, 0.2, 0.3, 0.5, 0.75, 1.1, 1.6, 2.5, 3, 5]) {
    radial(`polyfuse_${trim(amps)}a`, { name: `${trim(amps)} A Resettable PTC Fuse (Polyfuse)`, shortName: `PTC Fuse ${trim(amps)} A`, category: 'Power',
      description: `Radial resettable PTC fuse, ${trim(amps)} A hold current, 16 V`, aliases: [`${trim(amps)}a polyfuse`, `${trim(amps)}a ptc fuse`, `${trim(amps)}a resettable fuse`] },
    { shape: 'disc', w: 6 + amps * 1.5, h: 8 + amps, d: 3, pitch: 5, color: '#d8b322', lift: 4, pins: 'A B' });
  }
  for (const code of ['05D470K', '07D201K', '07D471K', '10D221K', '10D271K', '10D391K', '10D471K', '10D561K', '10D681K', '14D391K', '14D471K', '14D561K', '14D681K', '14D821K', '20D471K', '20D681K']) {
    const dia = Number(code.slice(0, 2));
    const volts = Number(code.slice(3, 5)) * 10 ** Number(code[5]);
    radial(`mov_${code}`, { name: `Varistor (MOV) ${code}`, category: 'Passives', description: `Metal-oxide varistor, ${volts} V at 1 mA, ${dia} mm disc, surge protection`, aliases: [code.toLowerCase(), `${code.toLowerCase()} varistor`, ...(code === '14D471K' ? ['varistor', 'mov'] : [])] },
      { shape: 'disc', w: dia + 2, h: dia + 2, d: 4.5, pitch: dia >= 14 ? 7.5 : 5, color: '#1d4f91', lift: 4, pins: 'A B' });
  }
  for (const code of ['GL5506', 'GL5516', 'GL5528', 'GL5537-1', 'GL5539', 'GL5549', 'GL12528', 'GL20528']) {
    const big = code.startsWith('GL12') ? 12 : code.startsWith('GL20') ? 20 : 5;
    radial(`ldr_${code}`, { name: `${code} Photoresistor (LDR)`, category: 'Sensors', description: `${big} mm cadmium-sulfide light-dependent resistor; resistance falls with light`, aliases: [code.toLowerCase(), `${code.toLowerCase()} ldr`, ...(code === 'GL5528' ? ['ldr', 'photoresistor', 'light dependent resistor'] : [])] },
      { shape: 'disc', w: big, h: big, d: 2.2, pitch: big >= 12 ? 7.5 : 3.4, color: '#c84d2b', top: '#d7c39a', lift: 5, pins: 'A B' });
  }
  for (const amps of [0.25, 0.5, 1, 2, 3, 5, 10, 15]) {
    axial(`fuse_glass_5x20_${trim(amps)}a`, { name: `${trim(amps)} A Glass Fuse 5 x 20 mm`, shortName: `Fuse ${trim(amps)} A 5x20`, category: 'Power', description: `Fast-acting glass cartridge fuse, ${trim(amps)} A, 250 V, 5 x 20 mm; shown with axial leads`, aliases: [`${trim(amps)}a fuse`, `${trim(amps)}a glass fuse`, ...(amps === 1 ? ['fuse', 'glass fuse'] : [])] },
      { body: 20, dia: 5, color: '#cfd8dc', lead: 4 });
  }
  for (const amps of [5, 7.5, 10, 15, 20, 30]) {
    radial(`fuse_blade_${trim(amps)}a`, { name: `${trim(amps)} A Blade Fuse (ATO)`, shortName: `Blade Fuse ${trim(amps)} A`, category: 'Power', description: `Automotive ATO/ATC blade fuse, ${trim(amps)} A, 32 V`, aliases: [`${trim(amps)}a blade fuse`, ...(amps === 10 ? ['blade fuse', 'car fuse'] : [])] },
      { shape: 'box', w: 19, h: 18.5, d: 5, pitch: 10, color: ({ 5: '#d9a441', 7.5: '#7a4a1f', 10: '#c62828', 15: '#1565c0', 20: '#f9d71c', 30: '#2e7d32' } as Record<number, string>)[amps] ?? '#888', lift: 0.5, pins: 'A B' });
  }
  for (const volts of [90, 230, 600]) {
    radial(`gdt_${volts}v`, { name: `${volts} V Gas Discharge Tube`, category: 'Passives', description: `Two-electrode gas discharge tube surge arrester, ${volts} V DC spark-over`, aliases: [`${volts}v gdt`, 'gas discharge tube'] },
      { shape: 'cyl', w: 8, h: 6, d: 8, pitch: 5, color: '#cfd8dc', lift: 3, pins: 'A B' });
  }
}

/* ------------------------------------------------------------------ capacitors */

/** Typical aluminium-electrolytic can (diameter, height mm) for a capacitance-voltage product. */
function canFor(cv: number, volts: number): [number, number] {
  const table: Array<[number, number, number]> = [[50, 4, 7], [120, 5, 11], [330, 6.3, 11], [800, 8, 11.5], [1600, 10, 12.5], [3300, 10, 20], [5000, 12.5, 20], [8000, 12.5, 25], [12000, 16, 25], [20000, 16, 32], [35000, 18, 35], [60000, 22, 40], [100000, 25, 45], [Infinity, 30, 50]];
  const [, d, h] = table.find(([max]) => cv * (volts >= 160 ? 2.5 : 1) <= max)!;
  return [d, h];
}
const pitchFor = (d: number) => d <= 4 ? 1.5 : d <= 5 ? 2 : d <= 6.3 ? 2.5 : d <= 8 ? 3.5 : d <= 13 ? 5 : d <= 18 ? 7.5 : 10;

function capacitors(): void {
  const discValues = [1, 2.2, 3.3, 4.7, 5.6, 6.8, 8.2, 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82, 100, 120, 150, 180, 220, 270, 330, 390, 470, 560, 680, 820,
    1000, 1500, 2200, 3300, 4700, 6800, 10000, 15000, 22000, 33000, 47000, 68000, 100000, 220000, 470000];
  for (const v of discValues) {
    const f = pf(v);
    radial(`cap_disc_${capCode(f)}`, { name: `${faradText(f)} Ceramic Disc Capacitor 50 V (${capCode(f)})`, shortName: `${faradText(f)} Disc Cap`, category: 'Passives',
      description: `Ceramic disc capacitor, ${faradText(f)}, marked ${capCode(f)}, 50 V, 5 mm lead pitch`, aliases: [...capAliases(f, 'ceramic'), ...capAliases(f, 'disc'), `${capCode(f)} capacitor`] },
    { shape: 'disc', w: v >= 100000 ? 7 : 5, h: v >= 100000 ? 7 : 5, d: 2.5, pitch: v >= 100000 ? 5 : 2.54, color: '#c9832e', label: capCode(f), lift: 4, pins: 'A B' });
  }
  for (const [v, kv] of [[100, 1], [470, 1], [1000, 1], [2200, 1], [4700, 1], [10000, 1], [1000, 2], [2200, 2], [4700, 2], [1000, 3], [2200, 3], [10000, 3]] as const) {
    const f = pf(v);
    radial(`cap_hv_disc_${capCode(f)}_${kv}kv`, { name: `${faradText(f)} High-Voltage Ceramic Capacitor ${kv} kV`, shortName: `${faradText(f)} ${kv} kV Disc`, category: 'Passives',
      description: `High-voltage ceramic disc capacitor, ${faradText(f)}, ${kv} kV DC`, aliases: [`${capCode(f)} ${kv}kv capacitor`, `${faradText(f).toLowerCase().replace(' ', '')} ${kv}kv capacitor`] },
    { shape: 'disc', w: 8 + kv * 2, h: 8 + kv * 2, d: 4, pitch: 7.5, color: '#1d4f91', lift: 4, pins: 'A B' });
  }
  for (const v of [10, 22, 47, 100, 220, 470, 1000, 2200, 4700, 10000, 22000, 47000, 100000, 220000, 470000, 1e6, 2.2e6, 4.7e6, 1e7]) {
    const f = pf(v);
    radial(`cap_mlcc_tht_${capCode(f)}`, { name: `${faradText(f)} Multilayer Ceramic Capacitor (through-hole)`, shortName: `${faradText(f)} MLCC`, category: 'Passives',
      description: `Epoxy-dipped multilayer ceramic capacitor, ${faradText(f)} X7R/C0G, 50 V, 2.54 mm pitch`, aliases: [...capAliases(f, 'mlcc'), ...capAliases(f, 'monolithic'), `${capCode(f)} mlcc`] },
    { shape: 'drop', w: 4, h: 4.5, d: 2.5, pitch: 2.54, color: '#2b67b5', lift: 3, pins: 'A B' });
  }
  const smdValues = [1, 10, 22, 47, 100, 220, 470, 1000, 2200, 4700, 10000, 22000, 47000, 100000, 220000, 470000, 1e6, 2.2e6, 4.7e6, 1e7, 2.2e7, 4.7e7, 1e8];
  for (const [pkg, l, w, h, maxPf] of [['0402', 1, 0.5, 0.5, 1e6], ['0603', 1.6, 0.8, 0.8, 1e7], ['0805', 2, 1.25, 1.25, 2.2e7], ['1206', 3.2, 1.6, 1.6, 1e8], ['1210', 3.2, 2.5, 2.5, 1e8]] as const) {
    for (const v of smdValues.filter((x) => x <= maxPf)) {
      const f = pf(v);
      chip(`cap_smd_${pkg}_${capCode(f)}`, { name: `${faradText(f)} ${pkg} MLCC`, shortName: `${pkg} ${faradText(f)} Cap`, category: 'Passives',
        description: `${pkg} multilayer ceramic chip capacitor, ${faradText(f)}, ${v <= 1000 ? 'C0G' : 'X7R/X5R'}`, aliases: [`${faradText(f).toLowerCase().replace(' ', '').replace('µ', 'u')} ${pkg} capacitor`, `${capCode(f)} ${pkg}`] },
      { l, w, h: Math.min(h, 1.25), color: '#b58a5c' });
    }
  }
  const eValues = [0.1, 0.22, 0.47, 1, 2.2, 3.3, 4.7, 10, 22, 33, 47, 100, 220, 330, 470, 680, 1000, 1500, 2200, 3300, 4700, 6800, 10000];
  const eVolts = [6.3, 10, 16, 25, 35, 50, 63, 100, 160, 200, 250, 400, 450];
  const defaultVolts = (uf: number) => uf <= 4.7 ? 50 : uf <= 100 ? 25 : uf <= 2200 ? 25 : 16;
  for (const uf of eValues) {
    for (const volts of eVolts) {
      const cv = uf * volts;
      if (cv > 100000 || cv < 2 || (volts <= 10 && uf < 10) || (volts >= 100 && uf > 1000) || (volts >= 250 && uf > 330) || (volts >= 160 && uf < 1) || (uf >= 4700 && volts > 63)) continue;
      const [d, h] = canFor(cv, volts);
      const ufText = trim(uf);
      radial(`cap_elec_${ufText}uf_${trim(volts)}v`, { name: `${ufText} µF ${trim(volts)} V Electrolytic Capacitor`, shortName: `${ufText} µF ${trim(volts)} V Elec Cap`, category: 'Passives',
        description: `Radial aluminium electrolytic capacitor, ${ufText} µF ±20%, ${trim(volts)} V, 105 °C. Polarised. ${d} x ${h} mm can`,
        aliases: [`${ufText}uf ${trim(volts)}v capacitor`, `${ufText}uf ${trim(volts)}v electrolytic`, `${ufText} uf ${trim(volts)} v capacitor`, `${ufText}uf ${trim(volts)}v`,
          ...(volts === defaultVolts(uf) ? [`${ufText}uf capacitor`, `${ufText}uf electrolytic capacitor`, `${ufText} uf capacitor`, `${ufText} microfarad capacitor`, `${ufText}uf electrolytic`] : [])] },
      { shape: 'can', w: d, h, d, pitch: pitchFor(d), color: volts >= 160 ? '#1a3e72' : '#1f2326', top: '#c7ccd1', lift: 2.5, pins: 'POS NEG', roles: ['cap_pos', 'cap_neg'], labels: ['Positive (+)', 'Negative (−, striped side)'] });
    }
  }
  for (const [uf, volts] of [[1, 50], [4.7, 50], [10, 16], [10, 25], [22, 16], [47, 16], [47, 25], [100, 16], [100, 25], [100, 35], [220, 16], [220, 25], [330, 16], [470, 16], [470, 25], [1000, 16]] as const) {
    const [d, h] = canFor(uf * volts, volts);
    chip(`cap_elec_smd_${trim(uf)}uf_${volts}v`, { name: `${trim(uf)} µF ${volts} V SMD Electrolytic Capacitor`, shortName: `${trim(uf)} µF ${volts} V V-chip`, category: 'Passives',
      description: `Surface-mount (V-chip) aluminium electrolytic capacitor, ${trim(uf)} µF, ${volts} V. Polarised`, aliases: [`${trim(uf)}uf ${volts}v smd capacitor`] },
    { l: d + 0.3, w: d + 0.3, h: Math.min(h, 10), color: '#c9ced3', pins: ['POS', 'NEG'], labels: ['Positive (+)', 'Negative (−)'], roles: ['cap_pos', 'cap_neg'] });
  }
  for (const uf of [1, 2.2, 4.7, 10, 22, 47, 100]) {
    const [d, h] = canFor(uf * 50, 50);
    radial(`cap_np_${trim(uf)}uf_50v`, { name: `${trim(uf)} µF 50 V Bipolar (Non-Polar) Electrolytic`, shortName: `${trim(uf)} µF NP Cap`, category: 'Passives',
      description: `Non-polarised (bipolar) electrolytic capacitor for audio crossovers and coupling, ${trim(uf)} µF, 50 V`, aliases: [`${trim(uf)}uf non polar capacitor`, `${trim(uf)}uf bipolar capacitor`, `${trim(uf)}uf np capacitor`] },
    { shape: 'can', w: d, h, d, pitch: pitchFor(d), color: '#2a6b3a', top: '#c7ccd1', lift: 2.5, pins: 'A B' });
  }
  for (const [uf, volts, d, h] of [[2200, 400, 35, 50], [4700, 400, 35, 80], [10000, 63, 35, 50], [22000, 50, 35, 60], [47000, 35, 40, 80], [1000, 450, 30, 45]] as const) {
    radial(`cap_snapin_${uf}uf_${volts}v`, { name: `${uf} µF ${volts} V Snap-In Electrolytic Capacitor`, shortName: `${uf} µF ${volts} V Snap-In`, category: 'Passives',
      description: `Large snap-in aluminium electrolytic for power supplies and inverters, ${uf} µF, ${volts} V. ${d} x ${h} mm. Polarised`, aliases: [`${uf}uf ${volts}v capacitor`, `${uf}uf ${volts}v snap in`] },
    { shape: 'can', w: d, h, d, pitch: 10, color: '#1a3e72', top: '#9aa1a8', lift: 4, pins: 'POS NEG', roles: ['cap_pos', 'cap_neg'], labels: ['Positive (+)', 'Negative (−)'] });
  }
  for (const uf of [0.1, 0.22, 0.47, 1, 2.2, 4.7, 10, 22, 47, 100]) {
    for (const volts of [6.3, 10, 16, 25, 35]) {
      if (uf * volts > 1000 || uf * volts < 3) continue;
      radial(`cap_tant_${trim(uf)}uf_${trim(volts)}v`, { name: `${trim(uf)} µF ${trim(volts)} V Tantalum Bead Capacitor`, shortName: `${trim(uf)} µF ${trim(volts)} V Tantalum`, category: 'Passives',
        description: `Epoxy-dipped solid tantalum capacitor, ${trim(uf)} µF ±10%, ${trim(volts)} V. Polarised (+ marked)`, aliases: [`${trim(uf)}uf ${trim(volts)}v tantalum`, `${trim(uf)}uf tantalum capacitor`] },
      { shape: 'drop', w: 5, h: 7, d: 3.5, pitch: 2.54, color: '#d6a23c', lift: 3, pins: 'POS NEG', roles: ['cap_pos', 'cap_neg'], labels: ['Positive (+)', 'Negative (−)'] });
    }
  }
  for (const [uf, volts, cas, l, w, h] of [[1, 16, 'A', 3.2, 1.6, 1.6], [4.7, 10, 'A', 3.2, 1.6, 1.6], [10, 10, 'A', 3.2, 1.6, 1.6], [10, 25, 'B', 3.5, 2.8, 1.9], [22, 16, 'B', 3.5, 2.8, 1.9], [47, 10, 'B', 3.5, 2.8, 1.9], [47, 16, 'C', 6, 3.2, 2.6], [100, 10, 'C', 6, 3.2, 2.6], [100, 16, 'D', 7.3, 4.3, 2.9], [220, 10, 'D', 7.3, 4.3, 2.9], [330, 6.3, 'D', 7.3, 4.3, 2.9]] as const) {
    chip(`cap_tant_smd_${trim(uf)}uf_${trim(volts)}v_${cas}`, { name: `${trim(uf)} µF ${trim(volts)} V SMD Tantalum (Case ${cas})`, shortName: `${trim(uf)} µF Tantalum ${cas}`, category: 'Passives',
      description: `Moulded surface-mount tantalum capacitor, case ${cas}, ${trim(uf)} µF, ${trim(volts)} V. Polarised`, aliases: [`${trim(uf)}uf ${trim(volts)}v smd tantalum`] },
    { l, w, h, color: '#d6a23c', pins: ['POS', 'NEG'], labels: ['Positive (+, band)', 'Negative (−)'], roles: ['cap_pos', 'cap_neg'] });
  }
  const filmValues = [1000, 1500, 2200, 3300, 4700, 6800, 10000, 15000, 22000, 33000, 47000, 68000, 100000, 150000, 220000, 330000, 470000, 680000, 1e6];
  for (const v of filmValues) {
    const f = pf(v);
    radial(`cap_polyester_${capCode(f)}`, { name: `${faradText(f)} Polyester Film Capacitor 100 V (2A${capCode(f)}J)`, shortName: `${faradText(f)} Polyester`, category: 'Passives',
      description: `Green dipped polyester (Mylar) film capacitor, ${faradText(f)} ±5%, 100 V, marked 2A${capCode(f)}J`, aliases: [...capAliases(f, 'polyester'), ...capAliases(f, 'mylar'), ...capAliases(f, 'film'), `2a${capCode(f)}j`] },
    { shape: 'drop', w: 7, h: 8, d: 3.5, pitch: 5, color: '#2e6d38', lift: 3, pins: 'A B' });
  }
  for (const v of [1000, 10000, 47000, 100000, 220000, 470000, 1e6, 2.2e6, 4.7e6, 1e7]) {
    for (const volts of [63, 100, 250, 400, 630]) {
      if ((volts >= 400 && v > 1e6) || (volts >= 250 && v > 4.7e6) || (volts <= 100 && v < 10000)) continue;
      const f = pf(v);
      const size = v >= 4.7e6 ? [26.5, 21, 14] : v >= 1e6 ? [18, 15, 9] : v >= 220000 ? [13, 12, 6] : [7.2, 8, 3.5];
      radial(`cap_mkt_${capCode(f)}_${volts}v`, { name: `${faradText(f)} ${volts} V MKT Box Film Capacitor`, shortName: `${faradText(f)} ${volts} V MKT`, category: 'Passives',
        description: `Metallised polyester box capacitor, ${faradText(f)} ±10%, ${volts} V DC`, aliases: [`${faradText(f).toLowerCase().replace(' ', '').replace('µ', 'u')} ${volts}v film capacitor`, `${faradText(f).toLowerCase().replace(' ', '').replace('µ', 'u')} ${volts}v mkt`] },
      { shape: 'box', w: size[0]!, h: size[1]!, d: size[2]!, pitch: size[0]! - 2.5, color: '#b23b2b', label: faradText(f), lift: 1, pins: 'A B' });
    }
  }
  for (const v of [1000, 4700, 10000, 47000, 100000, 220000, 470000, 1e6]) {
    const f = pf(v);
    radial(`cap_cbb21_${capCode(f)}`, { name: `${faradText(f)} CBB21 Polypropylene Capacitor 630 V`, shortName: `${faradText(f)} CBB21`, category: 'Passives',
      description: `Metallised polypropylene film capacitor, ${faradText(f)}, 630 V DC, low loss`, aliases: [`cbb21 ${capCode(f)}`, ...capAliases(f, 'polypropylene')] },
    { shape: 'drop', w: 10, h: 12, d: 5, pitch: 10, color: '#c9a646', lift: 3, pins: 'A B' });
  }
  for (const v of [10000, 22000, 47000, 100000, 220000, 330000, 470000, 680000, 1e6, 2.2e6]) {
    const f = pf(v);
    radial(`cap_x2_${capCode(f)}`, { name: `${faradText(f)} X2 Safety Capacitor 275 V AC`, shortName: `${faradText(f)} X2`, category: 'Passives',
      description: `Class X2 mains-rated polypropylene capacitor, ${faradText(f)}, 275 V AC, for across-the-line filtering`, aliases: [`${faradText(f).toLowerCase().replace(' ', '').replace('µ', 'u')} x2 capacitor`, `x2 ${capCode(f)}`] },
    { shape: 'box', w: v >= 1e6 ? 26 : 18, h: v >= 1e6 ? 19 : 12, d: v >= 1e6 ? 10 : 6, pitch: v >= 1e6 ? 22.5 : 15, color: '#e0c33a', lift: 1, pins: 'A B' });
  }
  for (const v of [1000, 2200, 4700]) {
    const f = pf(v);
    radial(`cap_y2_${capCode(f)}`, { name: `${faradText(f)} Y2 Safety Ceramic Capacitor`, shortName: `${faradText(f)} Y2`, category: 'Passives', description: `Class Y2 ceramic safety capacitor, ${faradText(f)}, 300 V AC, line-to-earth`, aliases: [`y2 ${capCode(f)}`, `${capCode(f)} y2 capacitor`] },
      { shape: 'disc', w: 10, h: 10, d: 5, pitch: 7.5, color: '#2a5da8', lift: 4, pins: 'A B' });
  }
  for (const uf of [1.5, 2, 2.5, 4, 6, 10, 20, 40]) {
    device(`cap_motor_run_${trim(uf)}uf`, { name: `${trim(uf)} µF 450 V AC Motor-Run Capacitor (CBB61)`, shortName: `${trim(uf)} µF Fan Capacitor`, category: 'Passives',
      description: `Polypropylene motor-run capacitor for fans and pumps, ${trim(uf)} µF, 450 V AC, flying leads`, aliases: [`${trim(uf)}uf fan capacitor`, `${trim(uf)}uf motor capacitor`, `cbb61 ${trim(uf)}uf`] },
    { shape: 'box', w: uf >= 10 ? 58 : 38, h: uf >= 10 ? 36 : 28, d: uf >= 10 ? 30 : 17, color: '#2a2b2e', leads: 'wires', pins: 'A~ B~' });
  }
  for (const [farad, volts, d, h] of [[0.1, 5.5, 11.5, 4.5], [0.22, 5.5, 11.5, 4.5], [0.47, 5.5, 13.5, 6], [1, 5.5, 21.5, 7.5], [1, 2.7, 8, 13], [3.3, 2.7, 8, 20], [10, 2.7, 10, 30], [22, 2.7, 12.5, 35], [50, 2.7, 18, 40], [100, 2.7, 22, 45], [350, 2.7, 35, 61], [500, 2.7, 35, 68]] as const) {
    radial(`supercap_${trim(farad)}f_${volts}v`, { name: `${trim(farad)} F ${volts} V Supercapacitor`, shortName: `${trim(farad)} F ${volts} V Supercap`, category: 'Power',
      description: `Electric double-layer capacitor, ${trim(farad)} F, ${volts} V, for backup power and energy buffering. Polarised`, aliases: [`${trim(farad)}f supercapacitor`, `${trim(farad)}f ${volts}v supercap`, `${trim(farad)} farad capacitor`, ...(farad === 1 && volts === 5.5 ? ['supercapacitor', 'supercap', 'ultracapacitor'] : [])] },
    { shape: volts === 5.5 ? 'disc' : 'can', w: d, h, d: volts === 5.5 ? h : d, pitch: Math.min(10, d * 0.4), color: volts === 5.5 ? '#bfc4c9' : '#1f4e8c', top: '#c7ccd1', lift: 2.5, pins: 'POS NEG', roles: ['cap_pos', 'cap_neg'], labels: ['Positive (+)', 'Negative (−)'] });
  }
  for (const [lo, hi, color] of [[2, 6, '#3a8f3a'], [5, 30, '#c62828'], [10, 60, '#1565c0'], [20, 100, '#f9a825']] as const) {
    radial(`cap_trimmer_${lo}_${hi}pf`, { name: `${lo}–${hi} pF Ceramic Trimmer Capacitor`, shortName: `Trimmer Cap ${lo}-${hi} pF`, category: 'Passives', description: `6 mm ceramic trimmer capacitor, adjustable ${lo}–${hi} pF`, aliases: [`${hi}pf trimmer capacitor`, ...(hi === 30 ? ['trimmer capacitor', 'variable capacitor'] : [])] },
      { shape: 'cyl', w: 6, h: 3.5, d: 6, pitch: 5, color, lift: 1, pins: 'A B' });
  }
  radial('cap_polyvaricon_2gang', { name: 'Polyvaricon Tuning Capacitor (2-gang AM/FM)', shortName: 'Tuning Capacitor', category: 'Passives', description: 'Dual-gang polyvaricon variable capacitor for radio tuning, about 20–270 pF per gang', aliases: ['polyvaricon', 'tuning capacitor', 'gang capacitor'] },
    { shape: 'box', w: 20, h: 11, d: 20, pitch: 5, color: '#e9e9e9', lift: 1, pins: 'G1~ COM~ G2~' });
}

/* ------------------------------------------------------------------ inductors, crystals */

function inductive(): void {
  const uh = [1, 1.5, 2.2, 3.3, 4.7, 6.8, 10, 15, 22, 33, 47, 68, 100, 150, 220, 330, 470, 680, 1000, 2200, 4700, 10000];
  const uhText = (v: number) => v >= 1000 ? `${trim(v / 1000)} mH` : `${trim(v)} µH`;
  const uhAlias = (v: number) => v >= 1000 ? `${trim(v / 1000)}mh` : `${trim(v)}uh`;
  for (const v of uh) {
    const ohms = v; // colour code reads in µH like ohms
    axial(`ind_axial_${uhAlias(v)}`, { name: `${uhText(v)} Axial Inductor (colour-ring)`, shortName: `${uhText(v)} Inductor`, category: 'Passives',
      description: `Colour-coded axial RF choke / inductor, ${uhText(v)} ±10%`, aliases: [`${uhAlias(v)} inductor`, `${uhAlias(v)} choke`, `${uhAlias(v)} axial inductor`] },
    { body: 9, dia: 3.5, color: '#4f8a4a', bands: bands(ohms, false) });
  }
  for (const v of [10, 22, 33, 47, 68, 100, 150, 220, 330, 470, 1000]) {
    radial(`ind_radial_${uhAlias(v)}`, { name: `${uhText(v)} Radial Drum Power Inductor`, shortName: `${uhText(v)} Power Inductor`, category: 'Passives',
      description: `Radial ferrite drum-core power inductor, ${uhText(v)}, for DC-DC converters`, aliases: [`${uhAlias(v)} power inductor`, `${uhAlias(v)} radial inductor`] },
    { shape: 'drum', w: 8, h: 10, d: 8, pitch: 5, color: '#2b2b2b', top: '#b87333', lift: 1, pins: 'A B' });
    radial(`ind_toroid_${uhAlias(v)}`, { name: `${uhText(v)} Toroidal Power Inductor`, shortName: `${uhText(v)} Toroid`, category: 'Passives',
      description: `Enamelled copper wound on a powdered-iron toroid, ${uhText(v)}, 3 A class`, aliases: [`${uhAlias(v)} toroid`, `${uhAlias(v)} toroidal inductor`] },
    { shape: 'toroid', w: 16, h: 16, d: 8, pitch: 10, color: '#d2c690', lift: 0.5, pins: 'A B' });
  }
  for (const [size, l, h] of [['CD54', 5.8, 4.5], ['CDRH104R', 10, 4]] as const) {
    for (const v of [2.2, 4.7, 10, 22, 33, 47, 68, 100, 220]) {
      chip(`ind_${size}_${uhAlias(v)}`, { name: `${uhText(v)} ${size} SMD Power Inductor`, shortName: `${size} ${uhText(v)}`, category: 'Passives', description: `Surface-mount wire-wound power inductor, ${size}, ${uhText(v)}`, aliases: [`${uhAlias(v)} smd inductor`, `${size.toLowerCase()} ${uhAlias(v)}`] },
        { l, w: l, h, color: '#2b2b2b', term: 1.2 });
    }
  }
  for (const [pkg, l, w] of [['0603', 1.6, 0.8], ['0805', 2, 1.25], ['1206', 3.2, 1.6]] as const) {
    for (const v of [1, 2.2, 4.7, 10, 22]) {
      chip(`ind_smd_${pkg}_${uhAlias(v)}`, { name: `${uhText(v)} ${pkg} Multilayer Inductor`, shortName: `${pkg} ${uhText(v)} Inductor`, category: 'Passives', description: `${pkg} multilayer chip inductor, ${uhText(v)}`, aliases: [`${uhAlias(v)} ${pkg} inductor`] },
        { l, w, h: w, color: '#4a4d50' });
    }
  }
  for (const mh of [1, 5, 10, 20]) {
    radial(`cm_choke_${mh}mh`, { name: `${mh} mH Common-Mode Choke`, category: 'Passives', description: `Toroidal common-mode choke, ${mh} mH, 4 pins, EMI filtering for mains and motor supplies`, aliases: [`${mh}mh common mode choke`, ...(mh === 10 ? ['common mode choke', 'emi choke'] : [])] },
      { shape: 'toroid', w: 18, h: 18, d: 10, pitch: 5, color: '#2f2f2f', lift: 0.5, pins: '1~ 2~ 3~ 4~' });
  }
  for (const [pkg, ohms] of [['0603', 600], ['0805', 600], ['0805', 1000], ['1206', 600]] as const) {
    chip(`ferrite_bead_${pkg}_${ohms}r`, { name: `${ohms} Ω @ 100 MHz Ferrite Bead (${pkg})`, shortName: `Ferrite Bead ${pkg}`, category: 'Passives', description: `Chip ferrite bead, ${ohms} Ω at 100 MHz, for supply filtering`, aliases: [`ferrite bead ${pkg}`] }, { l: pkg === '0603' ? 1.6 : pkg === '0805' ? 2 : 3.2, w: 1, h: 0.8, color: '#3d3f42' });
  }
  axial('ferrite_bead_axial', { name: 'Axial Ferrite Bead', category: 'Passives', description: 'Ferrite bead threaded on a wire for HF suppression', aliases: ['ferrite bead', 'ferrite'] }, { body: 3.5, dia: 3.5, color: '#3d3f42' });

  const crystals: Array<[number, string]> = [[1, '1.000'], [2, '2.000'], [3.579545, '3.579545'], [4, '4.000'], [4.9152, '4.9152'], [6, '6.000'], [7.3728, '7.3728'], [8, '8.000'], [10, '10.000'], [11.0592, '11.0592'],
    [12, '12.000'], [13.56, '13.560'], [14.7456, '14.7456'], [16, '16.000'], [18.432, '18.432'], [20, '20.000'], [24, '24.000'], [25, '25.000'], [26, '26.000'], [27, '27.000'], [32, '32.000'], [40, '40.000']];
  for (const [mhz, text] of crystals) {
    const t = trim(mhz);
    radial(`xtal_hc49s_${t}mhz`, { name: `${t} MHz Crystal HC-49/S`, shortName: `${t} MHz Crystal`, category: 'Passives', description: `Quartz crystal, ${text} MHz, HC-49/S low-profile can, 20 pF load`, aliases: [`${t}mhz crystal`, `${t} mhz crystal`, `${t}mhz xtal`, `${t}mhz quartz`, `crystal ${t}mhz`] },
      { shape: 'crystal', w: 11, h: 3.5, d: 4.6, pitch: 4.88, color: '#c4c9ce', label: text, lift: 0.5, pins: 'X1~ X2~' });
  }
  radial('xtal_32768', { name: '32.768 kHz Watch Crystal', shortName: '32.768 kHz Crystal', category: 'Passives', description: 'Tuning-fork watch crystal, 32.768 kHz, 2 x 6 mm can, for RTCs', aliases: ['32.768khz crystal', '32768 crystal', '32khz crystal', 'watch crystal', 'rtc crystal'] },
    { shape: 'cyl', w: 2, h: 6, d: 2, pitch: 0.7, color: '#c4c9ce', lift: 2, pins: 'X1~ X2~' });
  for (const mhz of [4, 8, 16]) {
    radial(`resonator_${mhz}mhz`, { name: `${mhz} MHz Ceramic Resonator (3-pin)`, shortName: `${mhz} MHz Resonator`, category: 'Passives', description: `Ceramic resonator with built-in load capacitors, ${mhz} MHz; centre pin to ground`, aliases: [`${mhz}mhz resonator`, `${mhz} mhz ceramic resonator`] },
      { shape: 'box', w: 8, h: 6, d: 3.5, pitch: 2.5, color: '#2a6bd1', lift: 1, pins: 'X1~ GND~ X2~' });
  }
  for (const mhz of [1, 4, 8, 10, 12, 14.7456, 16, 20, 24, 25, 32, 40, 50, 100]) {
    const t = trim(mhz);
    dip(`osc_dip8_${t}mhz`, { name: `${t} MHz Crystal Oscillator (DIP-8 can)`, shortName: `${t} MHz Oscillator`, category: 'Passives', description: `5 V HCMOS crystal clock oscillator, ${t} MHz, half-size DIP-8 metal can`, aliases: [`${t}mhz oscillator`, `${t} mhz clock oscillator`, `${t}mhz crystal oscillator`] },
      'EN~ GND OUT~ VCC', { footprint: 8, pinsAt: [1, 4, 5, 8], vmax: 5.5, vio: 5.5, label: `${t}MHz` });
  }
}

export function registerPassives(): void {
  resistors();
  variable();
  capacitors();
  inductive();
}
