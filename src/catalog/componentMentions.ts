import { PARTS_CATALOG } from './partsCatalog';
import type { ComponentKind } from '../schema/projectSchema';

const normalized = (text: string): string => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const keys = new Map<string, ComponentKind | null>();
const add = (name: string, kind: ComponentKind) => {
  const key = normalized(name);
  if (key && keys.get(key) !== kind) keys.set(key, keys.has(key) ? null : kind);
};
for (const part of Object.values(PARTS_CATALOG)) {
  add(part.kind, part.kind);
  add(part.name, part.kind);
  if (part.mpn) add(part.mpn, part.kind);
  if (part.shortName.length >= 6 && /\d|\s/.test(part.shortName)) add(part.shortName, part.kind);
}

const aliases: ReadonlyArray<readonly [ComponentKind, string[]]> = [
  ['attiny85_pdip', ['attiny85', 'attiny 85', 'at tiny 85', 'attiny85-20pu']],
  ['attiny45_pdip', ['attiny45', 'attiny 45', 'at tiny 45', 'attiny45-20pu']],
  ['attiny25_pdip', ['attiny25', 'attiny 25', 'at tiny 25', 'attiny25-20pu']],
  ['attiny85_digispark', ['digispark', 'digispark attiny85', 'attiny85 digispark']],
  ['ne555p', ['ne555', '555 timer']],
  ['lm358p', ['lm358', 'lm358 op amp']],
  ['dht11', ['dht11']],
  ['dht22', ['dht22', 'humidity sensor', 'temperature sensor', 'temperature', 'humidity']],
  ['bme280', ['bme280']],
  ['gps_neo6m', ['neo-6m', 'neo6m', 'gps module', 'gps']],
  ['servo_sg90', ['sg90', 'servo', 'servos']],
  ['servo_fs90r', ['fs90r', 'continuous rotation servo']],
  ['servo_mg996r', ['mg996r']],
  ['buzzer_active', ['active buzzer', 'buzzer']],
  ['buzzer_passive', ['passive piezo', 'passive buzzer', 'pkm13epyh4000-a0']],
  ['relay_1ch', ['relay', '5v relay']],
  ['line_tcrt5000', ['tcrt5000', 'line sensor', 'line follower sensor']],
  ['ws2812_stick8', ['ws2812b', 'ws2812', 'neopixel stick', 'led strip']],
  ['tb6612fng', ['tb6612fng']],
  ['pca9685', ['pca9685', 'adafruit 815', '16 channel servo driver', '16 channel pwm driver']],
  ['rpi_pico', ['raspberry pi pico', 'rp2040 pico', 'pico']],
];
for (const [kind, names] of aliases) for (const name of names) keys.set(normalized(name), kind);

const maxWords = Math.max(...[...keys.keys()].map((key) => key.split(' ').length));

export function findComponentMentions(text: string) {
  const words = Array.from(text.toLowerCase().matchAll(/[a-z0-9]+/g));
  const result: Array<{ kind: ComponentKind; start: number; end: number }> = [];
  for (let first = 0; first < words.length; first += 1) {
    const start = words[first]!.index;
    let match: { kind: ComponentKind; last: number } | undefined;
    let key = '';
    for (let last = first; last < Math.min(first + maxWords, words.length); last += 1) {
      key += (last === first ? '' : ' ') + words[last]![0];
      const kind = keys.get(key);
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
