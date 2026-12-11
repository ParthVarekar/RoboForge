import type { ComponentKind } from '../../schema/projectSchema';
import { findComponentReferences } from '../../catalog/componentDiscovery';
import { findComponentMentions } from '../../catalog/componentMentions';
import { closestPartsFor } from '../../catalog/catalogSearch';
import { getPartSpec } from '../../catalog/partsCatalog';
import { isAutomaticPart, isPlatformPart, PLATFORM_INFO, type BuildPlan, type PlanPart, type Platform } from './plan';
import { recipeFor, recipeParts } from './recipes';

/**
 * The design chat without an AI: reads what the user wants from plain words and makes a build plan. Used when no
 * OpenRouter key is set, when the free quota is spent, when the AI's answer is not a usable plan, and in tests.
 * It also applies edits to an existing plan ("add a button", "remove the camera", "use an LCD instead of the OLED").
 */

const NUMBER_WORDS: Record<string, number> = { a: 1, an: 1, one: 1, single: 1, two: 2, both: 2, pair: 2, three: 3, four: 4 };

interface Keyword {
  kind: ComponentKind;
  words: RegExp;
  role: string;
}

const MODULES: Keyword[] = [
  { kind: 'hcsr04', words: /\b(ultra ?sonic|hc-?sr04|distance|obstacle|avoid\w*|wall|sonar|range ?finder|proximity|parking)\b/, role: 'distance ahead' },
  { kind: 'mpu6050', words: /\b(imu|gyro\w*|mpu-?6050|accel\w*|heading|tilt|orientation|compass|balanc\w*|straight line|turn by)\b/, role: 'heading and turn rate' },
  { kind: 'lcd2004_i2c', words: /\b(20 ?x ?4|2004|four.line|4.line|big(ger)? (lcd|screen|display))\b/, role: 'text screen' },
  { kind: 'lcd1602_i2c', words: /\b(16 ?x ?2|1602|lcd|character (display|screen)|two.line)\b/, role: 'text screen' },
  { kind: 'oled_ssd1306', words: /\b(oled|ssd1306|screen|display|dashboard|readout|graphics?)\b/, role: 'status screen' },
  { kind: 'esp32_cam', words: /\b(camera|cam\b|esp32-?cam|video|stream\w*|photo|picture|fpv)\b/, role: 'camera view' },
  { kind: 'led_5mm', words: /\b(leds?|lights?|lamps?|indicators?|status light|blink\w*)\b/, role: 'status light' },
  { kind: 'tactile_button', words: /\b(buttons?|push ?buttons?|switch(es)?|press|start key)\b/, role: 'start / mode button' },
];

const LABEL: Record<string, string> = {
  hcsr04: 'ultrasonic distance sensor',
  mpu6050: 'IMU (gyro)',
  oled_ssd1306: 'OLED screen',
  lcd1602_i2c: '16x2 LCD',
  lcd2004_i2c: '20x4 LCD',
  esp32_cam: 'camera',
  led_5mm: 'LED',
  tactile_button: 'button',
  vtx_antenna: 'video transmitter antenna',
  dht22: 'temperature and humidity sensor (DHT22)',
};

export function partLabel(kind: ComponentKind): string {
  return LABEL[kind] ?? getPartSpec(kind).shortName;
}

function platformOf(t: string): Platform | null {
  if (/\b(parts layout|manual layout|blank layout|without a preset)\b/.test(t)) return 'layout';
  if (/\b(drone|quad\w*|fly\w*|flight|fpv drone|multirotor|copter)\b/.test(t)) return 'drone';
  if (/\b(rover|car|robot|wheels?|drive\w*|driving|motor|follow\w*|maze|explor\w*|patrol|vehicle|mov(e|es|ing)|chassis|2wd)\b/.test(t)) return 'rover';
  if (/\b(bench|desk|station|clock|thermometer|weather|monitor\w*|meter|counter|sign|panel|gadget|stand.?alone|no (wheels|motors))\b/.test(t)) return 'bench';
  return null;
}

/** "two LEDs", "3 buttons": how many of something the sentence asks for (1 when it does not say). */
function quantityNear(t: string, index: number): number {
  const before = t.slice(Math.max(0, index - 14), index);
  const n = /(\d+|a|an|one|single|two|both|pair of|three|four)\s+(?:\w+\s+)?$/.exec(before)?.[1];
  if (!n) return 1;
  const v = /^\d+$/.test(n) ? Number(n) : (NUMBER_WORDS[n.replace(' of', '')] ?? 1);
  return Math.max(1, Math.min(4, v));
}

function negated(t: string, index: number): boolean {
  return /\b(no|without|not|don'?t|dont|skip|remove|drop|except)\s+(?:a|an|the|any)?\s*(?:\w+\s+)?$/.test(t.slice(Math.max(0, index - 22), index));
}

/** Modules the words ask for, at most one screen kind (the most specific wins). */
function modulesIn(t: string): { want: PlanPart[]; unwanted: Set<ComponentKind>; genericText: string } {
  const want: PlanPart[] = [];
  const unwanted = new Set<ComponentKind>();
  const mentions = findComponentMentions(t);
  const automaticNames = new Set(MODULES.map(({ kind }) => kind));
  // Mask the exact names of other components before interpreting generic words such as "light" or "sensor".
  let genericText = t.replace(/\bnpg\s+(?:lite|light)\b|\bswitch(?=\s+to\b)/g, (name) => ' '.repeat(name.length));
  for (const { kind, start, end } of [...mentions].reverse()) {
    if (!automaticNames.has(kind)) genericText = genericText.slice(0, start) + ' '.repeat(end - start) + genericText.slice(end);
  }
  let screen = false;
  for (const k of MODULES) {
    const m = new RegExp(k.words.source, 'g').exec(genericText);
    if (!m) continue;
    if (negated(t, m.index)) {
      unwanted.add(k.kind);
      continue;
    }
    const isScreen = k.kind === 'oled_ssd1306' || k.kind === 'lcd1602_i2c' || k.kind === 'lcd2004_i2c';
    if (isScreen && screen) continue;
    if (isScreen) screen = true;
    const qty = k.kind === 'led_5mm' || k.kind === 'tactile_button' || k.kind === 'hcsr04' ? quantityNear(t, m.index) : 1;
    if (k.kind === 'hcsr04') {
      const rear = /\b(back|rear|behind|reverse)\b/.test(t);
      const ahead = /\b(front|ahead|forward)\b/.test(t);
      if (rear && ahead) {
        // "front and back distance": one sensor looking each way
        want.push({ kind: k.kind, qty: 1, role: 'distance ahead', placement: 'front', locked: true });
        want.push({ kind: k.kind, qty: 1, role: 'distance behind', placement: 'back', locked: true });
        continue;
      }
      want.push({ kind: k.kind, qty, role: rear ? 'distance behind' : k.role, placement: rear && qty === 1 ? 'back' : 'front', locked: true });
      continue;
    }
    want.push({ kind: k.kind, qty, role: k.role, placement: 'any', locked: true });
  }
  for (const { kind, start } of mentions) {
    if (negated(t, start)) unwanted.add(kind);
    else if (!unwanted.has(kind) && !want.some((part) => part.kind === kind)) {
      want.push({ kind, qty: quantityNear(t, start), role: partLabel(kind), placement: 'any', locked: true });
    }
  }
  return { want, unwanted, genericText };
}

/** Sensible add-ons when the user leaves the choice to the planner. */
const DEFAULTS: Record<Platform, PlanPart[]> = {
  rover: [
    { kind: 'hcsr04', qty: 1, role: 'distance ahead', placement: 'front', locked: false },
    { kind: 'mpu6050', qty: 1, role: 'heading and turn rate', placement: 'any', locked: false },
    { kind: 'oled_ssd1306', qty: 1, role: 'status screen', placement: 'any', locked: false },
    { kind: 'led_5mm', qty: 1, role: 'status light', placement: 'any', locked: false },
  ],
  bench: [
    { kind: 'oled_ssd1306', qty: 1, role: 'status screen', placement: 'any', locked: false },
    { kind: 'led_5mm', qty: 1, role: 'status light', placement: 'any', locked: false },
    { kind: 'tactile_button', qty: 1, role: 'mode button', placement: 'any', locked: false },
  ],
  drone: [{ kind: 'vtx_antenna', qty: 1, role: 'video link', placement: 'any', locked: false }],
  layout: [],
};

function titleFor(platform: Platform, parts: PlanPart[]): string {
  const names = parts.slice(0, 3).map((p) => partLabel(p.kind));
  const base = PLATFORM_INFO[platform].name;
  return names.length ? `${base[0]!.toUpperCase()}${base.slice(1)} with ${names.join(', ')}`.slice(0, 80) : `${base[0]!.toUpperCase()}${base.slice(1)}`;
}

function referencesFor(text: string): string {
  const matches = findComponentReferences(text);
  const listed = matches.slice(0, 8).map(({ name }) => ` ${name} has a catalog reference under Parts. Its workbench model is pending.`).join('');
  return matches.length > 8 ? `${listed} ${matches.length - 8} more matches are searchable under References.` : listed;
}

function manualNote(platform: Platform, parts: readonly PlanPart[]): string {
  const manual = parts.filter(({ kind }) => !isAutomaticPart(platform, kind));
  return manual.length ? ` ${manual.map(({ kind }) => partLabel(kind)).join(', ')} will be staged for manual wiring and setup.` : '';
}

export interface OfflineAnswer {
  reply: string;
  plan: BuildPlan | null;
}

/**
 * One turn of the design chat without an AI. With no plan yet it makes one (or asks what kind of build it is);
 * with a plan it applies the edit the words describe.
 */
export function offlineTurn(text: string, current: BuildPlan | null, history: readonly string[] = []): OfflineAnswer {
  const t = text.toLowerCase();
  const all = [...history, text].join(' ').toLowerCase();
  const letAi = /\b(you (pick|choose|decide)|up to you|your choice|whatever|surprise me|anything)\b/.test(t);

  if (current) {
    // an edit to the plan: switch platform, add, remove or swap modules
    const nextPlatform = platformOf(t);
    const platform = nextPlatform && /\b(instead|make it|turn it into|change (it )?to|switch to)\b/.test(t) ? nextPlatform : current.platform;
    const { want, unwanted } = modulesIn(t);
    let parts = current.parts.filter((p) => !unwanted.has(p.kind)).map((part) => ({ ...part }));
    const swapToScreen = want.find((p) => p.kind === 'oled_ssd1306' || p.kind === 'lcd1602_i2c' || p.kind === 'lcd2004_i2c');
    if (swapToScreen) parts = parts.filter((p) => !['oled_ssd1306', 'lcd1602_i2c', 'lcd2004_i2c'].includes(p.kind));
    for (const w of want) {
      const have = parts.find((p) => p.kind === w.kind);
      if (have) {
        if (/\b(\d+|two|three|four|both|pair)\b/.test(t)) have.qty = w.qty;
        have.locked = true;
      } else parts.push(w);
    }
    parts = parts.filter((p) => !isPlatformPart(platform, p.kind));
    if (!want.length && !unwanted.size && /\b(add|include|put|attach|use|with|plus|also)\b/.test(t)) {
      for (const kind of closestPartsFor(withoutNegated(t.replace(/\b(add|include|put|attach|use|also|please|can you|could you)\b/g, ' ')), 4)) {
        if (!isPlatformPart(platform, kind) && !parts.some((p) => p.kind === kind)) {
          const part: PlanPart = { kind, qty: 1, role: partLabel(kind), placement: 'any', locked: true };
          want.push(part);
          parts.push(part);
        }
      }
    }
    const changed = platform !== current.platform || want.length > 0 || unwanted.size > 0;
    if (!changed) {
      return { reply: referencesFor(t).trim() || 'Name a component to add, remove or swap, or build the current plan.', plan: current };
    }
    parts = parts.slice(0, 16);
    if (platform === 'layout' && parts.length === 0) {
      return { reply: 'Which components should the parts layout include?', plan: null };
    }
    const plan: BuildPlan = { ...current, platform, parts, title: titleFor(platform, parts) };
    const said: string[] = [];
    if (platform !== current.platform) said.push(`switched to a ${PLATFORM_INFO[platform].name}`);
    for (const w of want) said.push(`added ${w.qty > 1 ? `${w.qty} ` : ''}${partLabel(w.kind)}${w.qty > 1 ? 's' : ''}`);
    for (const u of unwanted) said.push(`removed the ${partLabel(u)}`);
    return { reply: `Plan updated. ${said.join(', ')}.${manualNote(platform, parts)}${referencesFor(t)}`, plan };
  }

  const { want, unwanted, genericText } = modulesIn(all);
  const platform = platformOf(all);
  const references = referencesFor(all);
  // a project idea in the words the named parts leave over ("a plant watering system with an ESP32")
  // (only when the request leaves the parts open: one named part at most besides what the platform brings)
  const idea = platform === 'layout' ? null : recipeFor(genericText);
  const recipe = idea && want.filter((p) => !isPlatformPart(idea.platform, p.kind)).length <= 1 ? idea : null;
  // things named that are not exact catalog names: the closest catalog part for each listed phrase that the named
  // parts, the automatic modules, the platform and the project idea leave over ("a Teensy synth with a 6.35 mm jack")
  const closest = closestPartsFor(withoutNegated(leftover(genericText, recipe?.words)))
    .filter((kind) => !unwanted.has(kind) && !want.some((p) => p.kind === kind));
  if (!want.length && !recipe && !closest.length && references) return { reply: `${references.trim()} Name any other components you want staged on the workbench.`, plan: null };
  if (platform === 'layout' && want.length === 0 && closest.length === 0) return { reply: 'Which components should the parts layout include?', plan: null };
  if (!platform && !letAi && !want.length && !recipe && !closest.length) {
    return {
      reply: 'What should it do? You can name the components for a parts layout or start with a rover, quadcopter, or powered bench project.',
      plan: null,
    };
  }
  const chosen: Platform = recipe ? (platform === 'drone' ? 'drone' : recipe.platform) : platform ?? (want.length || closest.length ? 'layout' : 'rover');
  let parts = want.filter((p) => !isPlatformPart(chosen, p.kind) && !unwanted.has(p.kind));
  for (const kind of closest) if (!isPlatformPart(chosen, kind)) parts.push({ kind, qty: 1, role: partLabel(kind), placement: 'any', locked: true });
  if (recipe) {
    for (const p of recipeParts(recipe)) if (!unwanted.has(p.kind) && !isPlatformPart(chosen, p.kind) && !parts.some((q) => q.kind === p.kind)) parts.push(p);
  }
  if (parts.length === 0 || letAi) {
    for (const d of DEFAULTS[chosen]) if (!unwanted.has(d.kind) && !parts.some((p) => p.kind === d.kind)) parts.push({ ...d });
  }
  parts = parts.slice(0, 12);
  const plan: BuildPlan = {
    title: recipe ? `${recipe.name[0]!.toUpperCase()}${recipe.name.slice(1)}`.slice(0, 80) : titleFor(chosen, parts),
    summary: text.trim().slice(0, 400),
    platform: chosen,
    parts,
  };
  const listed = parts.map((p) => `${p.qty > 1 ? `${p.qty} x ` : ''}${partLabel(p.kind)}${p.kind === 'hcsr04' && p.placement === 'back' ? ' (rear)' : ''}`).join(', ');
  const basis = recipe ? ` These are the usual parts for a ${recipe.name}; add, remove or swap any of them.` : closest.length ? ' These are the closest catalog parts to what you named; ask for an exact model to swap one.' : '';
  return {
    reply: `Here is a ${PLATFORM_INFO[chosen].name} with ${listed || 'the platform components'}.${basis}${manualNote(chosen, parts)}${references} Review the blueprint before building.`,
    plan,
  };
}

const PLATFORM_WORDS = /\b(drone|quad\w*|fly\w*|flight|multirotor|copter|rover|car|robot\w*|wheels?|vehicle|chassis|2wd|4wd|bench|desk|station|gadget|project|system|kit|build)\b/g;

/** The words no named part, automatic module, platform or project idea has claimed. */
function leftover(text: string, recipeWords?: RegExp): string {
  // a phrase an automatic module or the project idea answers ("a 7 inch display") is taken as a whole
  const claimed = [...MODULES.map((k) => k.words), ...(recipeWords ? [recipeWords] : [])];
  return text.split(/[,;.\n]|\band\b|\bwith\b|\bplus\b|\busing\b/)
    .filter((phrase) => !claimed.some((re) => re.test(phrase)))
    .map((phrase) => phrase.replace(PLATFORM_WORDS, ' '))
    .join(', ');
}

/** The request without its negated phrases ("no camera", "without a screen"), for the closest-part search. */
function withoutNegated(text: string): string {
  return text.replace(/\b(no|without|not|don'?t|dont|skip|remove|drop|except)\b[^,;.]*/g, ' ');
}
