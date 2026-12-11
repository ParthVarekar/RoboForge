import type { ComponentKind } from '../schema/projectSchema';
import { isLibraryKind, libraryAliasesFor } from './library';
import { PARTS_CATALOG } from './partsCatalog';

/**
 * Ranked free-text search over every placeable catalog part (names, part numbers, shop names, aliases, category and
 * description), used by the design chat to find the closest part for whatever the user names. Rare words count more
 * than common ones (inverse document frequency), so "soil moisture sensor" ranks the soil sensors above every other
 * sensor.
 */

const STOP = new Set(('a an and the with for of to in on at by from or my me i we you it its is are be am was build make made making create '
  + 'want wants need needs using use uses used like that this these those which what can could would should please some any project projects '
  + 'system device thing things something parts part layout simple small big large new into out up down own also then than just one two three '
  + 'four five six eight ten kit set lot help let lets get got have has do does how will so all more most other our your their them they he she '
  + 'add adding put place plus via based type types work works working only each every very good best cheap easy home diy').split(' '));

/** Words that name a whole class of parts; a phrase needs something more specific to pick one part. */
const GENERIC = new Set(('sensor module board motor display screen light led button switch controller driver cool nice fun awesome smart '
  + 'robot robotic machine gadget component electronic electronics circuit stuff item piece unit small tiny mini big power wire cable').split(' '));

const stem = (word: string) => (word.length > 3 && word.endsWith('s') && !/(ss|us|is|os)$/.test(word) ? word.slice(0, -1) : word);

export function searchTokens(text: string): string[] {
  const words = text.toLowerCase().replace(/[µμ]/g, 'u').replace(/[Ωω]/g, ' ohm ').match(/[a-z0-9]+/g) ?? [];
  return words.filter((w) => !STOP.has(w)).map(stem);
}

interface Index {
  postings: Map<string, Map<number, number>>;
  kinds: ComponentKind[];
  curated: boolean[];
  nameLength: number[];
}

let index: Index | null = null;

function buildIndex(): Index {
  const postings = new Map<string, Map<number, number>>();
  const kinds: ComponentKind[] = [];
  const curated: boolean[] = [];
  const nameLength: number[] = [];
  const put = (doc: number, text: string, weight: number) => {
    for (const token of new Set(searchTokens(text))) {
      const list = postings.get(token) ?? new Map<number, number>();
      list.set(doc, Math.max(list.get(doc) ?? 0, weight));
      postings.set(token, list);
    }
  };
  for (const spec of Object.values(PARTS_CATALOG)) {
    if (spec.category === 'CAD Shapes') continue;
    const doc = kinds.length;
    kinds.push(spec.kind);
    curated.push(!isLibraryKind(spec.kind));
    nameLength.push(spec.name.length);
    put(doc, spec.description, 0.35);
    put(doc, spec.category, 0.5);
    put(doc, `${spec.name} ${spec.shortName} ${spec.mpn ?? ''} ${spec.kind.replace(/_/g, ' ')}`, 1);
    for (const alias of libraryAliasesFor(spec.kind)) put(doc, alias, 1);
  }
  return { postings, kinds, curated, nameLength };
}

export interface CatalogHit {
  kind: ComponentKind;
  score: number;
  /** Share of the query's words the part matched in its name, number or aliases. */
  coverage: number;
}

/** The best matching parts for a phrase, best first. */
export function searchCatalog(query: string, limit = 10): CatalogHit[] {
  index ??= buildIndex();
  const { postings, kinds, curated, nameLength } = index;
  const terms = [...new Set(searchTokens(query))];
  if (!terms.length) return [];
  const scores = new Map<number, { score: number; strong: number }>();
  for (const term of terms) {
    const list = postings.get(term);
    if (!list) continue;
    const idf = Math.log(1 + kinds.length / list.size);
    for (const [doc, weight] of list) {
      const entry = scores.get(doc) ?? { score: 0, strong: 0 };
      entry.score += idf * weight;
      if (weight >= 1) entry.strong += 1;
      scores.set(doc, entry);
    }
  }
  return [...scores].map(([doc, { score, strong }]) => ({ doc, score: score + (curated[doc] ? 0.3 : 0) - nameLength[doc]! / 400, coverage: strong / terms.length }))
    .sort((a, b) => b.score - a.score || b.coverage - a.coverage)
    .slice(0, limit)
    .map(({ doc, score, coverage }) => ({ kind: kinds[doc]!, score: Number(score.toFixed(3)), coverage }));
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
    const best = searchCatalog(phrase, 1)[0];
    // something specific: at least half the phrase's words in the part's own name, and not only a common word
    if (!best || best.coverage < 0.5 || best.score < 3) continue;
    if (!out.includes(best.kind)) out.push(best.kind);
    if (out.length >= limit) break;
  }
  return out;
}
