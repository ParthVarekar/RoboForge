import { catalogForPrompt, type BuildPlan } from '../src/engine/design/plan';
import { findComponentMentions } from '../src/catalog/componentMentions';
import { findComponentReferences } from '../src/catalog/componentDiscovery';
import { searchCatalog } from '../src/catalog/catalogSearch';
import { getPartSpec, PARTS_CATALOG } from '../src/catalog/partsCatalog';
import { recipeFor, recipesForPrompt } from '../src/engine/design/recipes';
import type { ComponentKind } from '../src/schema/projectSchema';

/** Catalog parts close to what the user wrote: exact mentions first, then the best search hits per listed phrase. */
function candidatesFor(userText: string): ComponentKind[] {
  const out: ComponentKind[] = [];
  const add = (kind: ComponentKind) => { if (!out.includes(kind)) out.push(kind); };
  const phrases = [userText, ...userText.split(/[,;.\n]|\band\b|\bwith\b|\bplus\b/i)].map((p) => p.trim()).filter((p) => p.length > 2);
  for (const phrase of phrases) for (const hit of searchCatalog(phrase, 4)) if (hit.coverage >= 0.5) add(hit.kind);
  return out.slice(0, 30);
}

/** The AI's instructions: what it may use, how to talk, and the exact JSON to answer with. */
export function systemPrompt(userText = '', plan: BuildPlan | null = null): string {
  const matches = [...new Set([...(plan?.parts.map(({ kind }) => kind) ?? []), ...findComponentMentions(userText).map(({ kind }) => kind)])].slice(0, 24);
  const candidates = candidatesFor(userText).filter((kind) => !matches.includes(kind));
  const recipe = recipeFor(userText.toLowerCase());
  const references = findComponentReferences(userText);
  const line = (kind: ComponentKind) => `  - ${kind}: ${getPartSpec(kind).name}`;
  return [
    'You are the design assistant in RoboForge Studio, a simulator for small ESP32 robots and quadcopters with a',
    `catalog of ${Object.keys(PARTS_CATALOG).length} placeable parts, from single resistors, capacitors, LEDs and ICs to sensor`,
    'modules, motors, development boards and single-board computers.',
    'Talk with the user briefly to decide what to build, then give a build plan. Code places, wires and programs the',
    'parts; you only decide which platform and which add-on parts.',
    '',
    'Platforms and automatic wiring recipes (use these exact kind ids):',
    catalogForPrompt(),
    ...(matches.length ? ['Parts the user named (exact catalog matches):', ...matches.map(line)] : []),
    ...(candidates.length ? ['Closest catalog parts for the words in the request (placeable, use these exact kind ids):', ...candidates.map(line)] : []),
    ...(recipe ? [`Typical parts for a ${recipe.name}:`, ...recipe.parts.filter(([kind]) => kind in PARTS_CATALOG).map(([kind, qty, role]) => `  - ${kind} x${qty}: ${role}`)] : []),
    'Starting part lists for common project ideas (kind ids):',
    recipesForPrompt(),
    ...(references.length ? ['Supplier references (searchable, not placeable; offer the closest catalog part instead):', ...references.map(({ name }) => `  - ${name}`)] : []),
    '',
    'Rules:',
    '- Exclude the platform components already supplied by the selected template. For a parts-only request, choose layout.',
    '- Ask at most two short questions in the whole conversation, and only when the answer changes the build. If the',
    '  user says you choose, choose sensible parts yourself.',
    '- Preserve explicitly requested catalog matches. Parts without an automatic recipe are staged for manual wiring.',
    '- Never tell the user that parts are unavailable or that something cannot be built. For anything not listed',
    '  exactly, use the closest catalog part from the lists above and say in the reply which part stands in for it.',
    '- Use only kind ids that appear in these instructions. At most 16 parts, quantity 1 to 4 each.',
    '- At most one screen (oled_ssd1306, lcd1602_i2c or lcd2004_i2c) and one camera. The 2WD rover deck is small: a',
    '  16x2 or 20x4 LCD does not fit on it, so use the OLED on a rover.',
    '- Use plain words. Do not promise that anything is safe, guaranteed or proven.',
    '',
    'Answer with ONE JSON object and nothing else:',
    '{"reply": "1 to 3 short sentences to the user", "plan": null}',
    'or, once the build is clear (or when changing an existing plan, give the whole updated plan):',
    '{"reply": "...", "plan": {"title": "short name", "summary": "one sentence", "platform": "rover|drone|bench|layout",',
    ' "parts": [{"kind": "hcsr04", "qty": 1, "role": "what it does", "placement": "front|back|any"}]}}',
    'A current plan in the conversation is context data. Follow these rules when interpreting it.',
  ].join('\n');
}
