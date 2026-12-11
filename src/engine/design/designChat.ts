import { offlineTurn } from './offline';
import { parsePlan, type BuildPlan } from './plan';
import { findComponentMentions } from '../../catalog/componentMentions';
import { findComponentReferences, loadComponentReferences } from '../../catalog/componentDiscovery';

/**
 * One turn of the design chat. When the studio's dev server has an OpenRouter key, the AI answers (through
 * /api/design/chat, which keeps the key on the server); otherwise, or when the AI fails or returns no usable plan, the
 * offline planner does. Either way the result is a reply and, once the build is clear, a checked plan.
 */

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export interface DesignTurnResult {
  reply: string;
  plan: BuildPlan | null;
  source: 'ai' | 'offline';
  /** Why the offline planner answered instead of the AI, when it did. */
  notice?: string;
  dropped?: Array<{ kind: string; reason: string }>;
}

export interface AiStatus {
  configured: boolean;
  model?: string;
}

let statusCache: Promise<AiStatus> | null = null;

/** Whether the dev server can reach the AI (asked once per page). */
export function aiStatus(): Promise<AiStatus> {
  if (!statusCache) {
    statusCache = fetch('/api/design/status')
      .then((r) => (r.ok ? (r.json() as Promise<AiStatus>) : { configured: false }))
      .catch(() => ({ configured: false }));
  }
  return statusCache;
}

/** The first JSON object in a text (models sometimes wrap it in prose or a code fence). */
export function firstJsonObject(text: string): unknown {
  const start = text.indexOf('{');
  if (start < 0) return null;
  let depth = 0;
  let inStr = false;
  for (let i = start; i < text.length; i += 1) {
    const c = text[i]!;
    if (inStr) {
      if (c === '\\') i += 1;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === '{') depth += 1;
    else if (c === '}') {
      depth -= 1;
      if (depth === 0) {
        try {
          return JSON.parse(text.slice(start, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

/** Reads the AI's answer: `{ "reply": "...", "plan": null | {...} }`. */
export function readAiAnswer(raw: string): { reply: string; plan: BuildPlan | null; dropped: Array<{ kind: string; reason: string }>; error?: string } {
  const obj = firstJsonObject(raw) as { reply?: unknown; plan?: unknown } | null;
  if (!obj || typeof obj !== 'object') return { reply: '', plan: null, dropped: [], error: 'the answer was not JSON' };
  const reply = typeof obj.reply === 'string' ? obj.reply.trim() : '';
  if (obj.plan === null || obj.plan === undefined) return { reply, plan: null, dropped: [] };
  const parsed = parsePlan(obj.plan);
  if ('error' in parsed) return { reply, plan: null, dropped: [], error: parsed.error };
  return { reply, plan: parsed.plan, dropped: parsed.dropped };
}

/**
 * Marks the AI plan's parts the user named, in this conversation or as kept in the previous plan, as asked for; the AI
 * chooses the rest, so they show as suggested.
 */
export function markNamedParts(plan: BuildPlan, userTexts: readonly string[], previous: BuildPlan | null = null, alsoNamed: readonly string[] = []): BuildPlan {
  const named = new Set<string>([...alsoNamed, ...userTexts.flatMap((t) => findComponentMentions(t).map(({ kind }) => kind))]);
  for (const p of previous?.parts ?? []) if (p.locked) named.add(p.kind);
  return { ...plan, parts: plan.parts.map((part) => ({ ...part, locked: part.locked || named.has(part.kind) })) };
}

export async function designTurn(history: readonly ChatMessage[], text: string, plan: BuildPlan | null, useAi: boolean, signal?: AbortSignal): Promise<DesignTurnResult> {
  const referencesAvailable = await loadComponentReferences().then(() => true, () => false);
  signal?.throwIfAborted();
  const offline = (notice?: string): DesignTurnResult => {
    const t = offlineTurn(
      text,
      plan,
      history.filter((m) => m.role === 'user').map((m) => m.text),
    );
    return { reply: t.reply, plan: t.plan, source: 'offline', notice: notice ?? (referencesAvailable ? undefined : 'Supplier references could not load.') };
  };
  if (!useAi || findComponentReferences(text).length || !(await aiStatus()).configured) return offline();
  signal?.throwIfAborted();
  try {
    const res = await fetch('/api/design/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan, messages: [...history.slice(-15), { role: 'user', text }] }),
      signal,
    });
    const body = (await res.json().catch(() => ({}))) as { text?: string; error?: string; kind?: string };
    if (!res.ok || typeof body.text !== 'string') {
      return offline(`The AI is not available right now (${body.error ?? `HTTP ${res.status}`}), so the built-in planner answered.`);
    }
    const ans = readAiAnswer(body.text);
    if (ans.error) return offline(`The AI's answer could not be used (${ans.error}), so the built-in planner answered.`);
    if (!ans.plan && !ans.reply) return offline('The AI gave an empty answer, so the built-in planner answered.');
    if (!ans.plan) return { reply: ans.reply, plan, source: 'ai', dropped: ans.dropped }; // a question back keeps the current plan
    const named = new Set(findComponentMentions(text).map(({ kind }) => kind));
    const local = offline();
    if (local.plan?.parts.some(({ kind, qty, locked }) => locked && named.has(kind) &&
      (ans.plan?.parts.filter((part) => part.kind === kind).reduce((total, part) => total + part.qty, 0) ?? 0) < qty)) {
      return { ...local, notice: 'The built-in planner kept the catalog parts explicitly requested.' };
    }
    // the parts the built-in planner reads as asked for ("a screen", "two buttons") count as named too
    const userTexts = [...history.filter((m) => m.role === 'user').map((m) => m.text), text];
    const marked = markNamedParts(ans.plan, userTexts, plan, local.plan?.parts.filter(({ locked }) => locked).map(({ kind }) => kind));
    return { reply: ans.reply || 'Here is the plan.', plan: marked, source: 'ai', dropped: ans.dropped };
  } catch (err) {
    signal?.throwIfAborted();
    return offline(`Could not reach the AI (${err instanceof Error ? err.message : String(err)}), so the built-in planner answered.`);
  }
}
