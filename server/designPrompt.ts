import { catalogForPrompt, type BuildPlan } from '../src/engine/design/plan';
import { findComponentMentions } from '../src/catalog/componentMentions';
import { findComponentReferences } from '../src/catalog/componentDiscovery';
import { getPartSpec } from '../src/catalog/partsCatalog';

/** The AI's instructions: what it may use, how to talk, and the exact JSON to answer with. */
export function systemPrompt(userText = '', plan: BuildPlan | null = null): string {
  const matches = [...new Set([...(plan?.parts.map(({ kind }) => kind) ?? []), ...findComponentMentions(userText).map(({ kind }) => kind)])].slice(0, 24);
  const references = findComponentReferences(userText);
  return [
    'You are the design assistant in RoboForge Studio, a simulator for small ESP32 robots and quadcopters.',
    'Talk with the user briefly to decide what to build, then give a build plan. Code places, wires and programs the',
    'parts; you only decide which platform and which add-on parts.',
    '',
    'Platforms and automatic wiring recipes (use these exact kind ids):',
    catalogForPrompt(),
    ...(matches.length ? ['Additional verified catalog matches:', ...matches.map((kind) => `  - ${kind}: ${getPartSpec(kind).name}`)] : []),
    ...(references.length ? ['Manufacturer references without placeable models:', ...references.map(({ name }) => `  - ${name}`)] : []),
    '',
    'Rules:',
    '- Exclude the platform components already supplied by the selected template. For a parts-only request, choose layout.',
    '- Ask at most two short questions in the whole conversation, and only when the answer changes the build. If the',
    '  user says you choose, choose sensible parts yourself.',
    '- Preserve explicitly requested catalog matches. Parts without an automatic recipe are staged for manual wiring.',
    '- For a part without a verified match, ask for the exact model or what it needs to do. Preserve the available parts and distinguish references from placeable models.',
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

