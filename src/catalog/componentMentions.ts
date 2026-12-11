import { PARTS_CATALOG } from './partsCatalog';
import { isLibraryKind, LIBRARY_ALIASES } from './library';
import { CURATED_ALIASES } from './curatedAliases';
import type { ComponentKind } from '../schema/projectSchema';

/** µ and Ω keep their place (one character each) so match positions stay on the original text. */
const unify = (text: string): string => text.toLowerCase().replace(/[µμ]/g, 'u').replace(/[Ωω]/g, ' ');
const normalized = (text: string): string => unify(text).replace(/[^a-z0-9]+/g, ' ').trim();
const keys = new Map<string, ComponentKind | null>();
const add = (name: string, kind: ComponentKind) => {
  const key = normalized(name);
  if (key && keys.get(key) !== kind) keys.set(key, keys.has(key) ? null : kind);
};
for (const part of Object.values(PARTS_CATALOG)) {
  if (isLibraryKind(part.kind)) continue;
  add(part.kind, part.kind);
  add(part.name, part.kind);
  if (part.mpn) add(part.mpn, part.kind);
  if (part.shortName.length >= 6 && /\d|\s/.test(part.shortName)) add(part.shortName, part.kind);
}

// The generated library (catalog/library/) answers to its own ids always, and to its names, part numbers and common
// shop names only where no curated part already uses the words. Words the planner reads as automatic modules
// ("button", "screen", "camera") stay with those modules.
const RESERVED = new Set(['button', 'buttons', 'push button', 'push buttons', 'switch', 'switches', 'led', 'leds', 'light', 'lights', 'lamp', 'screen',
  'display', 'oled', 'lcd', 'camera', 'imu', 'gyro', 'ultrasonic', 'ultrasonic sensor', 'distance sensor', 'compass', 'accelerometer', 'sensor', 'module', 'motor']);
const weak = (name: string, kind: ComponentKind) => {
  const key = normalized(name);
  if (key && !keys.has(key) && !RESERVED.has(key)) keys.set(key, kind);
};
for (const part of Object.values(PARTS_CATALOG)) {
  if (!isLibraryKind(part.kind)) continue;
  keys.set(normalized(part.kind), part.kind);
  weak(part.name, part.kind);
  if (part.mpn) weak(part.mpn, part.kind);
  if (part.shortName.length >= 6 && /\d|\s/.test(part.shortName)) weak(part.shortName, part.kind);
}
for (const [alias, kind] of LIBRARY_ALIASES) weak(alias, kind as ComponentKind);

for (const [kind, names] of CURATED_ALIASES) for (const name of names) keys.set(normalized(name), kind);

const maxWords = Math.max(...[...keys.keys()].map((key) => key.split(' ').length));

export function findComponentMentions(text: string) {
  const words = Array.from(unify(text).matchAll(/[a-z0-9]+/g));
  const result: Array<{ kind: ComponentKind; start: number; end: number }> = [];
  for (let first = 0; first < words.length; first += 1) {
    const start = words[first]!.index;
    let match: { kind: ComponentKind; last: number } | undefined;
    let key = '';
    for (let last = first; last < Math.min(first + maxWords, words.length); last += 1) {
      key += (last === first ? '' : ' ') + words[last]![0];
      // "two BO motors": a plural last word also matches the singular name
      const kind = keys.get(key) ?? (/[a-z]{3}s$/.test(key) && !/(ss|us|is)$/.test(key) ? keys.get(key.slice(0, -1)) : undefined);
      if (kind) match = { kind, last };
    }
    if (match) {
      const last = words[match.last]!;
      result.push({ kind: match.kind, start, end: last.index + last[0].length });
      first = match.last;
    }
  }
  return result;
}
