import type { ComponentKind } from '../schema/projectSchema';
import { curatedAliasesFor } from './curatedAliases';
import { isLibraryKind, libraryAliasesFor } from './library';
import { PARTS_CATALOG } from './partsCatalog';

/**
 * The catalog search engine, shared by the Parts panel and the design chat.
 *
 * Every part is indexed by field: its name and part number count most, shop names (aliases) nearly as much, the
 * category a little and the description least, so "LED" finds LEDs before a servo whose description says "stalled".
 * Words are matched whole, by prefix while typing ("esp" finds ESP32), through a small synonym table ("cap" finds
 * capacitors), within part numbers ("328p" finds the ATmega328P) and, when nothing else matches, with one or two typos.
 * Values are read the way they are written on parts and in shops: "10k", "4k7", "4.7 kΩ", "100uF" and "100 µF" all
 * match. Rare words weigh more than common ones (inverse document frequency).
 */

/* ------------------------------------------------------------------ text */

const STOP = new Set(('a an and the with for of to in on at by from or my me i we you it its is are be am was build make made making create '
  + 'want wants need needs using use uses used like that this these those which what can could would should please some any project projects '
  + 'system device thing things something parts part layout lay simple new into out up down own also then than just one two three '
  + 'four five six seven eight nine ten couple pair few '
  + 'kit lot help let lets get got have has do does how will so all more most other our your their them they he she '
  + 'add adding put place plus via based work works working only each every very good best cheap easy home diy').split(' '));

/** Words that name a whole class of parts; a phrase needs something more specific to pick one part. */
const GENERIC = new Set(('sensor module board motor display screen light led button switch controller driver cool nice fun awesome smart '
  + 'robot robotic machine gadget component electronic electronics circuit stuff item piece unit small tiny mini big power wire cable '
  // words that describe how a named part comes, not a part of their own ("a bare ATtiny 85", "a loose NE555")
  + 'bare loose raw standalone single spare extra new').split(' '));

/** Query word -> other words that mean the same part (each a single index word). */
const SYNONYMS: Record<string, readonly string[]> = {
  res: ['resistor'], resistance: ['resistor'], ohm: ['resistor'],
  cap: ['capacitor'], condenser: ['capacitor'], electrolytic: ['electrolytic', 'capacitor'],
  pot: ['potentiometer', 'trimmer'], trimpot: ['trimmer', 'potentiometer'], preset: ['trimmer'], rheostat: ['potentiometer'],
  fet: ['mosfet'], bjt: ['transistor'], triac: ['triac'], scr: ['thyristor'],
  mcu: ['microcontroller', 'controller'], microcontroller: ['mcu', 'controller'], uc: ['microcontroller'],
  bt: ['bluetooth'], ble: ['bluetooth'], wifi: ['wi', 'wireless'], wireless: ['wifi', 'radio'],
  lipo: ['lipo', 'polymer'], liion: ['18650', 'lithium'], lithium: ['liion', 'lipo'], cell: ['battery'], batt: ['battery'],
  screen: ['display', 'lcd', 'oled'], display: ['screen', 'lcd', 'oled'], monitor: ['display'],
  temp: ['temperature'], temperature: ['temp', 'thermistor', 'thermometer'], thermometer: ['temperature'],
  ir: ['infrared'], infrared: ['ir'], gyro: ['gyroscope', 'imu'], gyroscope: ['gyro', 'imu'], imu: ['gyro', 'accelerometer'],
  accel: ['accelerometer'], accelerometer: ['imu', 'accel'], compass: ['magnetometer'], magnetometer: ['compass'],
  mic: ['microphone'], microphone: ['mic'], speaker: ['loudspeaker'], loudspeaker: ['speaker'], beeper: ['buzzer'], buzzer: ['beeper', 'piezo'],
  pushbutton: ['button', 'tactile'], tact: ['tactile'], tactile: ['button'], button: ['pushbutton', 'tactile'],
  regulator: ['ldo', 'vreg'], ldo: ['regulator'], vreg: ['regulator'], psu: ['supply', 'smps', 'adapter'], smps: ['supply', 'psu'],
  bldc: ['brushless'], brushless: ['bldc'], stepper: ['nema', 'step'], nema: ['stepper'],
  cam: ['camera'], camera: ['cam'], gps: ['gnss'], gnss: ['gps'], rfid: ['nfc'], nfc: ['rfid'],
  rpi: ['raspberry'], raspi: ['raspberry'], pi: ['raspberry'], jumper: ['dupont'], dupont: ['jumper'],
  xtal: ['crystal'], crystal: ['xtal', 'oscillator'], osc: ['oscillator'], opamp: ['amplifier'], amp: ['amplifier'], amplifier: ['amp'],
  inch: ['in'], in: ['inch'], rgb: ['rgb', 'neopixel', 'ws2812'], neopixel: ['ws2812', 'rgb'], ws2812b: ['ws2812'],
  motion: ['pir'], distance: ['ultrasonic', 'tof', 'lidar'], tof: ['lidar', 'distance'], lidar: ['tof'],
  wheel: ['wheel', 'tyre', 'tire'], tire: ['wheel'], tyre: ['wheel'], frame: ['chassis'], chassis: ['frame'],
};

/** "4k7" -> "4.7k", "2r2" -> "2.2" (resistor code), "1m5" -> "1.5m". */
const valueCodes = (text: string) => text.replace(/\b(\d+)([kmr])(\d+)\b/g, (_m, a: string, unit: string, b: string) => `${a}.${b}${unit === 'r' ? '' : unit}`);

const unify = (text: string) => valueCodes(text.toLowerCase()
  .replace(/[µμ]/g, 'u').replace(/[Ωω]/g, 'ohm').replace(/(\d)\s*(?:″|"|-inch\b|inch\b)/g, '$1 inch').replace(/°/g, ' '));

const UNIT = /^(?:p|n|u|m|k|meg|g|r)?(?:ohm|f|h|v|w|a|hz|mah|ah|mm|cm|rpm|kv|in|inch|g|kg)?$/;
const NUMBER = /^\d+(?:\.\d+)?$/;
const stem = (word: string) => (word.length > 3 && word.endsWith('s') && !/(ss|us|is|os)$/.test(word) && !/\d/.test(word) ? word.slice(0, -1) : word);

/** The words of a text, with joined values ("10 kΩ" -> 10, kohm, 10kohm, 10k) and joined part numbers ("HC-SR04" -> hcsr04). */
function words(text: string, forIndex: boolean): string[] {
  const t = unify(text);
  const raw = t.match(/\d+(?:\.\d+)?[a-z]*|[a-z0-9]+/g) ?? [];
  const out: string[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const w = raw[i]!;
    const next = raw[i + 1];
    if (NUMBER.test(w) && next && next.length <= 4 && UNIT.test(next)) {
      // the index keeps both forms; a query reads "10 k" as the one value 10k
      if (forIndex) out.push(w, w + next);
      else {
        out.push(w + next);
        i += 1;
      }
    } else out.push(w);
  }
  for (const joined of t.match(/[a-z0-9]+(?:[-/.][a-z0-9]+)+/g) ?? []) if (/[a-z]/.test(joined) && /\d|[a-z]-[a-z]/.test(joined)) out.push(joined.replace(/[-/.]/g, ''));
  const all = out.flatMap((w) => (w.endsWith('ohm') && w.length > 3 && /\d/.test(w) ? [w, w.slice(0, -3)] : [w]));
  return (forIndex ? all : all.filter((w) => !STOP.has(w))).map(stem);
}

/** A query's words, in order, without filler words. */
export function searchTokens(text: string): string[] {
  return [...new Set(words(text, false))];
}

const compact = (text: string) => unify(text).replace(/[^a-z0-9.]/g, '');

/* ------------------------------------------------------------------ index */

interface Doc {
  kind: ComponentKind;
  curated: boolean;
  nameLength: number;
  /** name, short name, part number and kind, without spaces: for part-number fragments and exact matches */
  ids: string[];
  name: string;
  /** a mount, bracket, case or holder for another part */
  accessory: boolean;
}

interface Index {
  docs: Doc[];
  /** word -> part -> best field weight */
  postings: Map<string, Map<number, number>>;
  /** sorted index words, for prefix and typo matching */
  vocabulary: string[];
}

const ACCESSORY = / (mount|mounting|bracket|holder|case|enclosure|housing|cover|gimbal|stand|clip|adapter|spacer|standoff)s? /;

const FIELD = { name: 1, id: 1, alias: 0.85, category: 0.5, description: 0.2 } as const;
const STRONG = 0.85;

let index: Index | null = null;

function buildIndex(): Index {
  const postings = new Map<string, Map<number, number>>();
  const docs: Doc[] = [];
  const put = (doc: number, text: string, weight: number) => {
    for (const word of new Set(words(text, true))) {
      const list = postings.get(word) ?? new Map<number, number>();
      if ((list.get(doc) ?? 0) < weight) list.set(doc, weight);
      postings.set(word, list);
    }
  };
  for (const spec of Object.values(PARTS_CATALOG)) {
    if (spec.category === 'CAD Shapes') continue;
    const doc = docs.length;
    const aliases = [...libraryAliasesFor(spec.kind), ...curatedAliasesFor(spec.kind)];
    const kindWords = spec.kind.replace(/^lib_/, '').replace(/_/g, ' ');
    docs.push({
      kind: spec.kind,
      curated: !isLibraryKind(spec.kind),
      nameLength: spec.name.length,
      ids: [spec.name, spec.shortName, spec.mpn ?? '', kindWords, ...aliases].map(compact).filter(Boolean),
      name: ` ${words(spec.name, true).join(' ')} `,
      accessory: ACCESSORY.test(` ${words(spec.name, true).join(' ')} `),
    });
    put(doc, spec.description, FIELD.description);
    put(doc, spec.category, FIELD.category);
    for (const alias of aliases) put(doc, alias, FIELD.alias);
    put(doc, `${spec.mpn ?? ''} ${kindWords}`, FIELD.id);
    put(doc, `${spec.name} ${spec.shortName}`, FIELD.name);
  }
  return { docs, postings, vocabulary: [...postings.keys()].sort() };
}

const searchIndex = () => (index ??= buildIndex());

/** Builds the search index ahead of the first query (call when the page is idle). */
export function warmSearchIndex(): void {
  searchIndex();
}

/** Edit distance up to `max` (Levenshtein), or max + 1 when farther. */
function withinEdits(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j += 1) {
      const v = Math.min(prev[j]! + 1, row[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
      row.push(v);
      best = Math.min(best, v);
    }
    if (best > max) return false;
    prev = row;
  }
  return prev[b.length]! <= max;
}

/** Every index word a query word may stand for, with how good a match it is (1 = the word itself). */
function expand(term: string, { postings, vocabulary }: Index): Array<[word: string, quality: number]> {
  const found = new Map<string, number>();
  const take = (word: string, quality: number) => { if (postings.has(word) && (found.get(word) ?? 0) < quality) found.set(word, quality); };
  take(term, 1);
  for (const alt of SYNONYMS[term] ?? []) take(stem(alt), 0.85);
  // prefix while typing: "esp" -> esp32, "capac" -> capacitor; never a bare number ("10" is not "100")
  if (term.length >= 2 && !NUMBER.test(term)) {
    let lo = 0;
    let hi = vocabulary.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (vocabulary[mid]! < term) lo = mid + 1;
      else hi = mid;
    }
    for (let i = lo; i < vocabulary.length && vocabulary[i]!.startsWith(term); i += 1) {
      const word = vocabulary[i]!;
      if (word !== term) take(word, 0.55 + 0.3 * (term.length / word.length));
    }
  }
  // a typo, only when nothing else matched: "resistr", "capasitor", "ultrasonc"
  if (!found.size && term.length >= 4 && !/\d/.test(term)) {
    const max = term.length >= 8 ? 2 : 1;
    for (const word of vocabulary) if (!/\d/.test(word) && word.length >= 3 && withinEdits(term, word, max)) take(word, 0.6);
  }
  return [...found];
}

/* ------------------------------------------------------------------ search */

export interface CatalogHit {
  kind: ComponentKind;
  score: number;
  /** Share of the query's words the part matched in its name, number or aliases. */
  coverage: number;
  /** Share of the query's words the part matched anywhere (including category and description). */
  matched: number;
}

function score(query: string): CatalogHit[] {
  const idx = searchIndex();
  const { docs, postings } = idx;
  const terms = searchTokens(query);
  if (!terms.length) return [];
  const n = docs.length;
  const perDoc = new Map<number, { total: number; strong: number; any: number }>();
  for (const term of terms) {
    const best = new Map<number, { value: number; strong: boolean }>();
    const add = (doc: number, value: number, strong: boolean) => {
      const was = best.get(doc);
      if (!was || was.value < value) best.set(doc, { value, strong: strong || Boolean(was?.strong) });
      else if (strong) was.strong = true;
    };
    const expanded = expand(term, idx);
    // a prefix, synonym or typo match weighs no more than the whole group it stands for: "led" matching the rare word
    // "ledkey" is still a match for "led", not for a rare word
    const group = Math.log(1 + n / Math.min(n, expanded.reduce((sum, [word]) => sum + postings.get(word)!.size, 0)));
    for (const [word, quality] of expanded) {
      const list = postings.get(word)!;
      const idf = quality === 1 ? Math.log(1 + n / list.size) : Math.min(group, Math.log(1 + n / list.size));
      for (const [doc, weight] of list) add(doc, quality * weight * idf, weight >= STRONG && quality >= 0.85);
    }
    // a fragment of a part number: "328p" in ATmega328P-PU, "2222" in PN2222A
    if (term.length >= 3 && /\d/.test(term) && /[a-z]|\d{4}/.test(term)) {
      for (let doc = 0; doc < n; doc += 1) if (docs[doc]!.ids.some((id) => id.includes(term))) add(doc, 0.6 * Math.log(1 + n / 20), true);
    }
    for (const [doc, { value, strong }] of best) {
      const entry = perDoc.get(doc) ?? { total: 0, strong: 0, any: 0 };
      entry.total += value;
      entry.any += 1;
      if (strong) entry.strong += 1;
      perDoc.set(doc, entry);
    }
  }
  const whole = compact(query);
  const asksAccessory = terms.some((term) => ACCESSORY.test(` ${term} `));
  const phrase = ` ${terms.join(' ')} `;
  return [...perDoc].map(([doc, { total, strong, any }]) => {
    const d = docs[doc]!;
    let s = total;
    if (strong === terms.length) s += 2; // every word in the name, number or shop names
    if (d.ids.includes(whole)) s += 5; // the exact name or part number
    else if (terms.length > 1 && d.name.includes(phrase)) s += 1.5; // the words in this order in the name
    if (d.name.startsWith(` ${terms[0]} `)) s += 0.5;
    if (d.curated) s += 0.6; // hand-built parts with pictures and behavior first among equals
    if (d.accessory && !asksAccessory) s -= 1.5; // "camera" means a camera before a camera mount
    s -= d.nameLength / 150;
    return { kind: d.kind, score: Number(s.toFixed(3)), coverage: strong / terms.length, matched: any / terms.length };
  });
}

const byScore = (a: CatalogHit, b: CatalogHit) => b.score - a.score || b.coverage - a.coverage;

/** The best matching parts for a phrase, best first (parts matching any of its words). */
export function searchCatalog(query: string, limit = 10): CatalogHit[] {
  return score(query).sort((a, b) => b.matched - a.matched || byScore(a, b)).slice(0, limit);
}

export interface PartSearchResult {
  hits: CatalogHit[];
  /** false when no part matched every word and the hits are the closest parts instead */
  exact: boolean;
}

/** The Parts panel search: parts matching every word of the query, best first; else the parts matching the most words. */
export function searchParts(query: string): PartSearchResult {
  const hits = score(query);
  const all = hits.filter((hit) => hit.matched === 1).sort(byScore);
  if (all.length || !hits.length) return { hits: all, exact: true };
  const most = Math.max(...hits.map((hit) => hit.matched));
  return { hits: hits.filter((hit) => hit.matched === most).sort(byScore), exact: false };
}

/**
 * Splits a request into the things it lists ("a soil sensor, a pump and a relay") and finds the closest part for each
 * one that names something specific enough. Returns one kind per phrase, in order, without repeats.
 */
export function closestPartsFor(text: string, limit = 8): ComponentKind[] {
  const phrases = text.toLowerCase().split(/[,;.\n]|\band\b|\bwith\b|\bplus\b|\busing\b|\bor\b|&|\+/).map((p) => p.trim()).filter(Boolean);
  const out: ComponentKind[] = [];
  for (const phrase of phrases) {
    // a phrase of only generic words ("some sensors", "a cool motor") names nothing specific
    if (!searchTokens(phrase).some((token) => !GENERIC.has(token))) continue;
    const best = searchParts(phrase).hits[0];
    // something specific: at least half the phrase's words in the part's own name, and not only a common word
    if (!best || best.coverage < 0.5 || best.score < 3) continue;
    if (!out.includes(best.kind)) out.push(best.kind);
    if (out.length >= limit) break;
  }
  return out;
}
