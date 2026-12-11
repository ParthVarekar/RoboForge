import { HEADER_TIP_ABOVE_BOARD_MM, MM, PCB_T_MM } from '../boardGeometry';
import { moduleHeaderPins, modulePadTip, row, type HeaderRow, type ModuleGeom, type PadSpec } from '../moduleGeometry';
import type { PartCategory, PartSpec, PinRole, PinSpec } from '../partsCatalog';
import type { Vec3 } from '../../schema/projectSchema';

/**
 * The generated component library: thousands of common DIY and robotics parts described by compact tables
 * (`passives.ts`, `semis.ts`, `ics.ts`, `modules.ts`, `boards.ts`, `electromech.ts`) and turned into catalog parts
 * here. Every entry keeps its 3D package description (`LibGeom`) so the generic builders in
 * `viewport/parts/library.ts` draw the part with its terminals exactly on the catalog pin positions.
 *
 * These are generic models: typical package dimensions and the common pinout of the part or breakout. They are
 * wiring-only (no simulated behaviour) and carry no manufacturer source record, so the Parts panel reports their
 * provenance as pending an audit. Millimetres in the tables, centimetres in the exported positions.
 */

export type LibKind = `lib_${string}`;

export type Feature =
  | { f: 'chip'; w: number; d: number; label?: string; color?: string; x?: number; y?: number }
  | { f: 'screen'; w: number; d: number; color: string; x?: number; y?: number }
  | { f: 'can'; dia: number; h: number }
  | { f: 'dome'; dia: number }
  | { f: 'eyes'; dia: number; gap: number }
  | { f: 'relay'; n: number }
  | { f: 'heatsink'; w: number; d: number; h: number }
  | { f: 'lens'; dia: number }
  | { f: 'coil'; dia: number }
  | { f: 'blocks'; color: string; n: number; h: number }
  | { f: 'knob'; dia: number }
  | { f: 'shield'; w: number; d: number }
  | { f: 'none' };

export type LibGeom =
  | { t: 'axial'; body: number; dia: number; span: number; color: string; bands?: readonly string[]; vertical?: boolean }
  | { t: 'radial'; shape: 'can' | 'disc' | 'box' | 'drop' | 'led' | 'ledsq' | 'toroid' | 'drum' | 'crystal' | 'cyl' | 'dome'; w: number; h: number; d: number; pitch: number; lift: number; color: string; pins: number; top?: string; label?: string }
  | { t: 'chip'; l: number; w: number; h: number; term: number; color: string }
  | { t: 'dip'; pins: number; row: number; label: string; pinsAt?: readonly number[] }
  | { t: 'to92'; label: string }
  | { t: 'to220'; label: string; leads: 3 | 5; style: 'to220' | 'to126' | 'to247' }
  | { t: 'to3'; label: string }
  | { t: 'module'; g: ModuleGeom; feature: Feature; label: string }
  | { t: 'device'; shape: 'box' | 'cyl' | 'cylx' | 'disc' | 'panel' | 'flat'; w: number; h: number; d: number; color: string; accent?: string; label?: string; leads: 'wires' | 'tabs' | 'pads' }
  | { t: 'mech'; shape: 'box' | 'cyl' | 'disc' | 'ring' | 'wheel' | 'rod' | 'plate' | 'frame'; w: number; h: number; d: number; color: string }
  | { t: 'strip'; cols: number; rows: number; pitch: number; female: boolean; color: string; h: number }
  | { t: 'pot'; style: 'rotary' | 'trim' | 'slide' | 'trimtop'; w: number; h: number; d: number; color: string; gangs: number };

export interface LibEntry {
  spec: PartSpec;
  geom: LibGeom;
  aliases: readonly string[];
}

export const LIB_NOTE = 'Generic model: typical package size and the common pinout. Check the datasheet or silkscreen of your exact part.';

const r4 = (v: number) => Number(v.toFixed(4));
const entries = new Map<LibKind, LibEntry>();

export const slug = (text: string) => text.toLowerCase().replace(/[µμ]/g, 'u').replace(/[Ωω]/g, 'r').replace(/\+/g, 'p').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

export interface Common {
  name: string;
  shortName?: string;
  category: PartCategory;
  description: string;
  mpn?: string;
  color?: string;
  aliases?: readonly string[];
  massGrams?: number | null;
}

/** Registers a part. The id becomes `lib_<id>`; a repeated id keeps the first definition. */
export function register(id: string, c: Common, pins: PinSpec[], sizeCm: Vec3, geom: LibGeom, internal?: ReadonlyArray<readonly string[]>): LibKind {
  const kind = `lib_${slug(id)}` as LibKind;
  if (entries.has(kind)) return kind;
  const spec: PartSpec = {
    kind: kind as PartSpec['kind'],
    name: c.name,
    // the name without its bracketed detail: "Upside Down Labs NPG Lite (Neuro PlayGround Lite, ESP32-C6)" -> "Upside Down Labs NPG Lite"
    shortName: c.shortName ?? (c.name.replace(/\s*\([^)]*\)/g, '').trim() || c.name),
    ...(c.mpn ? { mpn: c.mpn } : {}),
    category: c.category,
    description: `${c.description}${c.description.endsWith('.') ? '' : '.'} ${LIB_NOTE}`,
    massGrams: c.massGrams ?? null,
    unitPriceUsd: null,
    simulated: false,
    idleCurrentMa: null,
    peakCurrentMa: null,
    sizeCm: sizeCm.map(r4) as unknown as Vec3,
    defaultColor: c.color ?? '#2a2d33',
    roboforgePartId: kind,
    pins,
    ...(internal && internal.length ? { internal } : {}),
  };
  entries.set(kind, { spec, geom, aliases: (c.aliases ?? []).map((a) => a.toLowerCase()) });
  return kind;
}

export const libraryEntries = () => entries;

/* ------------------------------------------------------------------ pin tokens */

export interface PinOpts {
  /** Maximum voltage of supply inputs. */
  vmax?: number;
  /** Maximum voltage of signal pins. */
  vio?: number;
  /** Pins that are lead or pad contacts rather than header pins. */
  contact?: PinSpec['contact'];
}

const GND_RE = /^(GND|G|VSS|AGND|DGND|PGND|0V|BAT-|B-|-|GND\d|V-IN|IN-PWR)$/i;
const SUPPLY_RE = /^(VCC|VDD|VIN|V\+|VS|VBAT|BAT\+|B\+|VM|VMOT|5V|3V3|3\.3V|\+|AVCC|DVDD|AVDD|VDDIO|VCC_IN|12V|24V|PWR)$/i;

export interface ParsedPin {
  id: string;
  label: string;
  role: PinRole;
  vNom?: number;
  vMax?: number;
}

/**
 * Pin tokens: `NAME` (GND-like names become ground, supply names a supply input rated `vmax`, SDA/SCL the I2C
 * roles, everything else a signal rated `vio`), `NAME>3.3` (a supply output of 3.3 V), `NAME<12` (a supply input
 * rated 12 V), `NAME~` (a plain signal even when the name looks like a supply). `_` in a token shows as a space.
 */
export function parsePins(tokens: string, o: PinOpts = {}, dedupe = true): ParsedPin[] {
  const used = new Map<string, number>();
  return tokens.trim().split(/\s+/).filter(Boolean).map((token) => {
    let name = token;
    let role: PinRole | undefined;
    let vNom: number | undefined;
    let vMax: number | undefined;
    const out = /^(.*)>([\d.]+)$/.exec(token);
    const inp = /^(.*)<([\d.]+)$/.exec(token);
    if (out) { name = out[1]!; role = 'power_out'; vNom = Number(out[2]); vMax = vNom * 1.1; }
    else if (inp) { name = inp[1]!; role = 'power_in'; vMax = Number(inp[2]); }
    else if (token.endsWith('~')) { name = token.slice(0, -1); role = 'passive'; vMax = o.vio; }
    const label = name.replace(/_/g, ' ');
    if (!role) {
      if (GND_RE.test(name)) { role = 'gnd'; vNom = 0; }
      else if (SUPPLY_RE.test(name)) { role = 'power_in'; vMax = o.vmax ?? 5.5; }
      else if (/^SDA$/i.test(name)) { role = 'i2c_sda'; vMax = o.vio; }
      else if (/^SCL$/i.test(name)) { role = 'i2c_scl'; vMax = o.vio; }
      else { role = 'passive'; vMax = o.vio; }
    }
    let id = name.replace(/[^A-Za-z0-9_+-]+/g, '_').replace(/^_+|_+$/g, '') || 'P';
    const seen = used.get(id.toUpperCase()) ?? 0;
    used.set(id.toUpperCase(), seen + 1);
    if (seen && dedupe) id = `${id}_${seen + 1}`;
    return { id, label, role, vNom, vMax };
  });
}

const toPin = (p: ParsedPin, localPos: Vec3, extra: Partial<PinSpec> = {}): PinSpec => ({
  id: p.id, label: p.label, role: p.role, localPos: localPos.map(r4) as unknown as Vec3,
  ...(p.vNom !== undefined ? { nominalVoltage: p.vNom } : {}),
  ...(p.vMax !== undefined ? { maxVoltage: Number(p.vMax.toFixed(2)) } : {}),
  ...extra,
});

/** Supply pins sharing one name (two 3V3 or two 5V headers) are joined on the board. */
function joinSupplies(pins: readonly PinSpec[]): Array<readonly string[]> {
  const groups = new Map<string, string[]>();
  for (const pin of pins) {
    if (pin.role !== 'power_in' && pin.role !== 'power_out') continue;
    const base = pin.label.toUpperCase();
    groups.set(base, [...(groups.get(base) ?? []), pin.id]);
  }
  return [...groups.values()].filter((ids) => ids.length > 1);
}

/* ------------------------------------------------------------------ packages */

/** Two-terminal axial part lying on the bench (resistor, diode, axial inductor or capacitor). */
export function axial(id: string, c: Common, g: { body: number; dia: number; color: string; bands?: readonly string[]; lead?: number; pins?: [string, string]; labels?: [string, string]; roles?: [PinRole, PinRole] }): LibKind {
  const lead = g.lead ?? 4;
  const span = g.body + 2 * lead;
  const [a, b] = g.pins ?? ['A', 'B'];
  const [la, lb] = g.labels ?? ['Terminal A', 'Terminal B'];
  const y = g.dia / 2 * MM;
  const pins: PinSpec[] = [
    { id: a, label: la, role: g.roles?.[0] ?? 'passive', localPos: [r4(-span / 2 * MM), r4(y), 0], contact: 'lead', dir: [-1, 0, 0] },
    { id: b, label: lb, role: g.roles?.[1] ?? 'passive', localPos: [r4(span / 2 * MM), r4(y), 0], contact: 'lead', dir: [1, 0, 0] },
  ];
  return register(id, { color: g.color, ...c }, pins, [span * MM, g.dia * MM, g.dia * MM], { t: 'axial', body: g.body, dia: g.dia, span, color: g.color, bands: g.bands });
}

export interface RadialOpts {
  shape: Extract<LibGeom, { t: 'radial' }>['shape'];
  w: number; h: number; d?: number; pitch: number; color: string; top?: string; label?: string;
  pins: string; lift?: number; roles?: PinRole[]; labels?: string[];
}

/** A part standing on its leads (electrolytic, disc, LED, crystal); the pins are the lead ends on the bench. */
export function radial(id: string, c: Common, g: RadialOpts): LibKind {
  const parsed = parsePins(g.pins);
  const n = parsed.length;
  const lift = g.lift ?? 3;
  const d = g.d ?? g.w;
  const pins: PinSpec[] = parsed.map((p, i) => toPin({ ...p, role: g.roles?.[i] ?? (p.role === 'gnd' ? 'passive' : p.role), label: g.labels?.[i] ?? p.label }, [((i - (n - 1) / 2) * g.pitch) * MM, 0, 0], {
    contact: 'lead', dir: [0, -1, 0], pickScale: Math.max(0.5, Math.min(2, g.pitch * MM / 0.32)),
  }));
  const width = Math.max(g.w, (n - 1) * g.pitch + 1);
  return register(id, { color: g.color, ...c }, pins, [width * MM, (g.h + lift) * MM, d * MM],
    { t: 'radial', shape: g.shape, w: g.w, h: g.h, d, pitch: g.pitch, lift, color: g.color, pins: n, top: g.top, label: g.label });
}

/** A two-terminal surface-mount chip (resistor, capacitor, inductor, LED, fuse). */
export function chip(id: string, c: Common, g: { l: number; w: number; h: number; color: string; term?: number; pins?: [string, string]; labels?: [string, string]; roles?: [PinRole, PinRole] }): LibKind {
  const term = g.term ?? Math.min(0.5, g.l * 0.2);
  const x = (g.l - term) * MM / 2;
  const [a, b] = g.pins ?? ['A', 'B'];
  const [la, lb] = g.labels ?? ['Terminal A', 'Terminal B'];
  const pins: PinSpec[] = [a, b].map((pid, i) => ({ id: pid, label: i ? lb : la, role: g.roles?.[i] ?? 'passive', contact: 'lead' as const,
    localPos: [r4((i ? 1 : -1) * x), r4(g.h * MM), 0] as Vec3, pickScale: Math.max(0.3, x / 0.16) }));
  return register(id, { color: g.color, ...c }, pins, [g.l * MM, g.h * MM, g.w * MM], { t: 'chip', l: g.l, w: g.w, h: g.h, term, color: g.color });
}

/** Through-hole DIP pin position (pin 1 north-west, counter-clockwise seen from above). */
export function dipPinPosition(index: number, pins: number, rowMm: number): Vec3 {
  const per = pins / 2;
  const west = index < per;
  const k = west ? index : pins - 1 - index;
  return [r4((west ? -1 : 1) * rowMm * MM / 2), 0, r4((k - (per - 1) / 2) * 2.54 * MM)];
}

/**
 * A DIP integrated circuit. `pins` lists every pin in datasheet order. `pinsAt` places fewer leads on a larger DIP
 * footprint (an oscillator can on DIP-8 positions 1, 4, 5 and 8), given as 1-based positions.
 */
export function dip(id: string, c: Common, pinTokens: string, o: PinOpts & { wide?: boolean; label?: string; footprint?: number; pinsAt?: readonly number[] } = {}): LibKind {
  const parsed = parsePins(pinTokens, o);
  const footprint = o.footprint ?? parsed.length;
  if (footprint % 2) throw new Error(`${id}: odd DIP pin count`);
  const rowMm = o.wide ? 15.24 : 7.62;
  const positions = o.pinsAt ?? parsed.map((_, i) => i + 1);
  const pins = parsed.map((p, i) => toPin(p, dipPinPosition(positions[i]! - 1, footprint, rowMm), { contact: 'lead', dir: [0, -1, 0] }));
  const length = footprint / 2 * 2.54 + 1;
  return register(id, { color: '#232427', ...c }, pins, [(rowMm + 0.6) * MM, 4.4 * MM, length * MM],
    { t: 'dip', pins: footprint, row: rowMm, label: o.label ?? c.shortName ?? c.name, pinsAt: o.pinsAt });
}

/** A TO-92 part; pins listed left to right looking at the flat face. */
export function to92(id: string, c: Common, pinTokens: string, o: PinOpts & { label?: string; labels?: string[] } = {}): LibKind {
  const parsed = parsePins(pinTokens, o);
  if (parsed.length !== 3) throw new Error(`${id}: TO-92 needs three pins`);
  const pins = parsed.map((p, i) => toPin({ ...p, label: o.labels?.[i] ?? p.label }, [(1 - i) * 1.27 * MM, 0, 0.1 * MM], { contact: 'lead', dir: [0, -1, 0], pickScale: 0.45 }));
  return register(id, { color: '#1d1e21', ...c }, pins, [5.2 * MM, 7.6 * MM, 4.2 * MM], { t: 'to92', label: o.label ?? c.shortName ?? c.name });
}

/** A TO-220 (or TO-126, TO-247) part standing upright; pins left to right looking at the marked face. */
export function to220(id: string, c: Common, pinTokens: string, o: PinOpts & { label?: string; labels?: string[]; style?: 'to220' | 'to126' | 'to247' } = {}): LibKind {
  const parsed = parsePins(pinTokens, o);
  const n = parsed.length;
  if (n !== 3 && n !== 5) throw new Error(`${id}: TO-220 needs three or five pins`);
  const style = o.style ?? 'to220';
  const pitch = n === 5 ? 1.7 : style === 'to247' ? 5.45 : style === 'to126' ? 2.28 : 2.54;
  const pins = parsed.map((p, i) => toPin({ ...p, label: o.labels?.[i] ?? p.label }, [((n - 1) / 2 - i) * pitch * MM, 0, 0], { contact: 'lead', dir: [0, -1, 0], pickScale: 0.7 }));
  const size: Vec3 = style === 'to247' ? [16 * MM, 25 * MM, 5 * MM] : style === 'to126' ? [8 * MM, 15 * MM, 3 * MM] : [10.2 * MM, 19 * MM, 4.6 * MM];
  return register(id, { color: '#1d1e21', ...c }, pins, size, { t: 'to220', label: o.label ?? c.shortName ?? c.name, leads: n as 3 | 5, style });
}

/** TO-3 metal can: base and emitter pins, the case is the collector (or output). */
export function to3(id: string, c: Common, pinTokens: string, o: PinOpts & { label?: string } = {}): LibKind {
  const [a, b, kase] = parsePins(pinTokens, o);
  if (!a || !b || !kase) throw new Error(`${id}: TO-3 needs three pins`);
  const pins = [toPin(a, [-0.55, 0, 0.27], { contact: 'lead', dir: [0, -1, 0], pickScale: 0.6 }), toPin(b, [-0.55, 0, -0.27], { contact: 'lead', dir: [0, -1, 0], pickScale: 0.6 }),
    toPin({ ...kase, label: `${kase.label} (case)` }, [1.6, 0.15, 0], { contact: 'lead', pickScale: 0.8 })];
  return register(id, { color: '#b9bcc0', ...c }, pins, [3.9, 0.9, 2.6], { t: 'to3', label: o.label ?? c.shortName ?? c.name });
}

export interface ModuleOpts extends PinOpts {
  w: number;
  d: number;
  color: string;
  /** Header rows by edge, in pin order (west to east on N/S edges, north to south on W/E edges). */
  N?: string; S?: string; W?: string; E?: string;
  /** Solder pads (contact 'lead') along an edge: [edge, tokens]. */
  pads?: ReadonlyArray<readonly ['N' | 'S' | 'W' | 'E', string]>;
  /** Female socket rows instead of male pins. */
  female?: boolean;
  feature?: Feature;
  label?: string;
  /** Extra height of the tallest part on the board (mm), for the footprint. */
  tall?: number;
  /** Rows at explicit board positions: [tokens, x, y, axis]. */
  rows?: ReadonlyArray<readonly [string, number, number, 'x' | 'y']>;
}

const EDGE = 1.6;

/** A breakout, module or development board: a PCB with upright header pins and solder pads. */
export function module(id: string, c: Common, o: ModuleOpts): LibKind {
  const rows: HeaderRow[] = [];
  const pads: PadSpec[] = [];
  const parsedAll: ParsedPin[] = [];
  const taken = new Set<string>();
  const unique = (p: ParsedPin): ParsedPin => {
    let id = p.id;
    for (let k = 2; taken.has(id.toUpperCase()); k += 1) id = `${p.id}_${k}`;
    taken.add(id.toUpperCase());
    return id === p.id ? p : { ...p, id };
  };
  let w = o.w;
  let d = o.d;
  const edgeRows = (['N', 'S', 'W', 'E'] as const).filter((e) => o[e]).map((e) => [e, parsePins(o[e]!, o, false).map(unique)] as const);
  const padRows = (o.pads ?? []).map(([e, tokens]) => [e, parsePins(tokens, o, false).map(unique)] as const);
  for (const [e, list] of [...edgeRows, ...padRows]) {
    const span = (list.length - 1) * 2.54 + 2 * EDGE + 1;
    if (e === 'N' || e === 'S') w = Math.max(w, span); else d = Math.max(d, span);
  }
  if (edgeRows.some(([e]) => e === 'W' || e === 'E') && edgeRows.some(([e]) => e === 'N' || e === 'S')) { w = Math.max(w, 10); d = Math.max(d, 10); }
  for (const [e, list] of edgeRows) {
    const n = list.length;
    const ids = list.map((p) => p.id);
    const silk = list.map((p) => p.label.length > 6 ? p.label.slice(0, 6) : p.label);
    const extra = { silk, ...(o.female ? { female: true } : {}) };
    if (e === 'N') rows.push(row(ids, w / 2 - (n - 1) * 1.27, EDGE, 'x', { ...extra, silkSide: 's' }));
    if (e === 'S') rows.push(row(ids, w / 2 - (n - 1) * 1.27, d - EDGE, 'x', { ...extra, silkSide: 'n' }));
    if (e === 'W') rows.push(row(ids, EDGE, d / 2 - (n - 1) * 1.27, 'y', { ...extra, silkSide: 'e' }));
    if (e === 'E') rows.push(row(ids, w - EDGE, d / 2 - (n - 1) * 1.27, 'y', { ...extra, silkSide: 'w' }));
    parsedAll.push(...list);
  }
  for (const [tokens, x, y, axis] of o.rows ?? []) {
    const list = parsePins(tokens, o, false).map(unique);
    rows.push(row(list.map((p) => p.id), x, y, axis, { silk: list.map((p) => p.label.slice(0, 6)), ...(o.female ? { female: true } : {}) }));
    parsedAll.push(...list);
  }
  for (const [e, list] of padRows) {
    const n = list.length;
    list.forEach((p, i) => {
      const along = (i - (n - 1) / 2) * 2.54;
      const at = e === 'N' ? { x: w / 2 + along, y: EDGE + 0.4 } : e === 'S' ? { x: w / 2 + along, y: d - EDGE - 0.4 }
        : e === 'W' ? { x: EDGE + 0.4, y: d / 2 + along } : { x: w - EDGE - 0.4, y: d / 2 + along };
      pads.push({ id: p.id, ...at, silk: p.label.slice(0, 5) });
    });
    parsedAll.push(...list);
  }
  const g: ModuleGeom = { key: `lib-${slug(id)}`, wMm: w, dMm: d, boardBottomMm: 1.8, mask: o.color, rows, pads, cornerMm: 1 };
  const byId = new Map(parsedAll.map((p) => [p.id, p]));
  const pins: PinSpec[] = [];
  for (const h of moduleHeaderPins(g)) {
    const p = byId.get(h.id)!;
    const tip: Vec3 = [(h.x - w / 2) * MM, (g.boardBottomMm + PCB_T_MM + HEADER_TIP_ABOVE_BOARD_MM) * MM, (h.y - d / 2) * MM];
    pins.push(toPin(p, tip, h.row.female ? { contact: 'socket' } : {}));
  }
  for (const pad of pads) pins.push(toPin(byId.get(pad.id)!, modulePadTip(g, pad.id) as Vec3, { contact: 'lead', pickScale: 0.8 }));
  const height = (g.boardBottomMm + PCB_T_MM + Math.max(HEADER_TIP_ABOVE_BOARD_MM, o.tall ?? 3)) * MM;
  return register(id, { color: o.color, ...c }, pins, [w * MM, height, d * MM],
    { t: 'module', g, feature: o.feature ?? { f: 'chip', w: Math.min(8, w * 0.4), d: Math.min(8, d * 0.4) }, label: o.label ?? c.shortName ?? c.name }, joinSupplies(pins));
}

export interface DeviceOpts extends PinOpts {
  shape: Extract<LibGeom, { t: 'device' }>['shape'];
  w: number; h: number; d: number; color: string; accent?: string; label?: string;
  pins: string;
  leads?: 'wires' | 'tabs' | 'pads';
}

/**
 * A device with wire leads or solder tabs on its west end (motor, battery, pump, speaker, panel). Wire leads end
 * 12 mm out from the body; tabs sit on the body's west face; pads on its top.
 */
export function device(id: string, c: Common, o: DeviceOpts): LibKind {
  const parsed = parsePins(o.pins, o);
  const leads = o.leads ?? 'wires';
  const n = parsed.length;
  const spacing = Math.min(3, Math.max(1.2, (o.d - 2) / Math.max(1, n)));
  const y = leads === 'pads' ? o.h * MM : Math.min(o.h / 2, 3) * MM;
  const x = leads === 'wires' ? (-o.w / 2 - 12) * MM : leads === 'tabs' ? (-o.w / 2 - 1.5) * MM : (-o.w / 2 + 3) * MM;
  const pins = parsed.map((p, i) => toPin(p, [x, y, (i - (n - 1) / 2) * spacing * MM], { contact: 'lead', dir: leads === 'pads' ? [0, 1, 0] : [-1, 0, 0], pickScale: 0.8 }));
  const lead = leads === 'wires' ? 12 : leads === 'tabs' ? 1.5 : 0;
  return register(id, { color: o.color, ...c }, pins, [(o.w + 2 * lead) * MM, o.h * MM, Math.max(o.d, (n - 1) * spacing + 1) * MM],
    { t: 'device', shape: o.shape, w: o.w, h: o.h, d: o.d, color: o.color, accent: o.accent, label: o.label, leads }, joinSupplies(pins));
}

/** A mechanical part with no electrical terminals. */
export function mech(id: string, c: Common, o: { shape: Extract<LibGeom, { t: 'mech' }>['shape']; w: number; h: number; d: number; color: string }): LibKind {
  return register(id, { color: o.color, ...c }, [], [o.w * MM, o.h * MM, o.d * MM], { t: 'mech', ...o });
}

/** A connector strip: pin header, socket strip, JST housing or screw terminal, pins on top. */
export function strip(id: string, c: Common, o: { cols: number; rows?: number; pitch?: number; female?: boolean; color?: string; h?: number; names?: string }): LibKind {
  const rows = o.rows ?? 1;
  const pitch = o.pitch ?? 2.54;
  const h = o.h ?? (o.female ? 8.5 : 2.5);
  const names = o.names ? parsePins(o.names) : null;
  const pins: PinSpec[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let k = 0; k < o.cols; k += 1) {
      const n = r * o.cols + k;
      const p = names?.[n] ?? { id: rows > 1 ? `P${n + 1}` : `${k + 1}`, label: `Pin ${n + 1}`, role: 'passive' as PinRole };
      const tipY = o.female ? h : h + 6;
      pins.push(toPin({ ...p, role: p.role === 'gnd' ? 'gnd' : 'passive' }, [(k - (o.cols - 1) / 2) * pitch * MM, tipY * MM, (r - (rows - 1) / 2) * pitch * MM],
        { ...(o.female ? { contact: 'socket' as const } : {}), pickScale: Math.min(1, pitch / 2.54) }));
    }
  }
  return register(id, { color: o.color ?? '#141416', ...c }, pins, [(o.cols * pitch + 0.6) * MM, (o.female ? h : h + 6) * MM, (rows * pitch + 0.6) * MM],
    { t: 'strip', cols: o.cols, rows, pitch, female: !!o.female, color: o.color ?? '#141416', h });
}

/** A potentiometer, trimmer or slide pot; pins 1, wiper, 3 per gang. */
export function pot(id: string, c: Common, o: { style: Extract<LibGeom, { t: 'pot' }>['style']; w: number; h: number; d: number; color: string; gangs?: number; pitch?: number }): LibKind {
  const gangs = o.gangs ?? 1;
  const pitch = o.pitch ?? (o.style === 'rotary' ? 5 : 2.54);
  const pins: PinSpec[] = [];
  for (let g = 0; g < gangs; g += 1) {
    ['1', 'W', '3'].forEach((name, i) => {
      const id = gangs > 1 ? `${String.fromCharCode(65 + g)}${name}` : name === 'W' ? 'WIPER' : `END${name}`;
      const label = `${gangs > 1 ? `Gang ${String.fromCharCode(65 + g)} ` : ''}${name === 'W' ? 'Wiper' : `End ${name}`}`;
      pins.push({ id, label, role: 'passive', contact: 'lead', dir: [0, -1, 0], pickScale: 0.7,
        localPos: [r4((i - 1) * pitch * MM), 0, r4(((o.style === 'rotary' ? o.d / 2 + 1 : 0) + g * 2.5) * MM)] });
    });
  }
  return register(id, { color: o.color, ...c }, pins, [Math.max(o.w, 2 * pitch + 1) * MM, o.h * MM, (o.d + 2 + gangs * 2.5) * MM], { t: 'pot', style: o.style, w: o.w, h: o.h, d: o.d, color: o.color, gangs });
}
