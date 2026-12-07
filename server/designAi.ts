import { readFileSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { z } from 'zod';
import { BuildPlanSchema, parsePlan } from '../src/engine/design/plan';
import { systemPrompt } from './designPrompt';

const MAX_BODY_BYTES = 32_768;
const REQUESTS_PER_MINUTE = 10;
const OPENROUTER_API = 'https://openrouter.ai/api/v1';
const messageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  text: z.string().trim().min(1).max(4_000),
}).strict();
const chatSchema = z.object({
  plan: BuildPlanSchema.nullable(),
  messages: z.array(messageSchema).min(1).max(16),
}).strict();
const responseSchema = z.object({
  choices: z.array(z.object({ message: z.object({ content: z.string().max(12_000) }) })).min(1).max(1),
});
const modelAnswerSchema = z.object({
  reply: z.string().trim().min(1).max(1_600),
  plan: BuildPlanSchema.nullable(),
}).strict();
const freeModelSchema = z.object({
  id: z.string(),
  pricing: z.object({
    prompt: z.string(),
    completion: z.string(),
    request: z.string(),
  }),
});

interface LlmConfig {
  key: string;
  model: string;
}

interface HandlerOptions {
  loadConfig: () => LlmConfig | null;
  upstream?: typeof fetch;
  timeoutMs?: number;
}

export function readDesignConfig(root: string): LlmConfig | null {
  if (process.env.ROBOFORGE_ENABLE_REMOTE_AI !== '1') return null;
  const schema = z.object({ api_key: z.string().optional(), model: z.string().optional() });
  let file: z.infer<typeof schema> = {};
  try {
    const data = readFileSync(process.env.ROBOFORGE_LLM_CONFIG ?? resolve(root, 'config/llm.json'), 'utf8');
    file = schema.parse(JSON.parse(data.replace(/^\uFEFF/, '')));
  } catch {
    // An absent or malformed optional config can still use explicit environment settings.
  }
  const key = (process.env.OPENROUTER_API_KEY ?? file.api_key ?? '').trim();
  const model = (process.env.ROBOFORGE_OPENROUTER_MODEL ?? file.model ?? '').trim();
  if (!key || !/^[\w-]+\/[\w.-]+:free$/.test(model)) return null;
  return { key, model };
}

function send(res: ServerResponse, status: number, body: unknown): void {
  if (res.destroyed || res.writableEnded) return;
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}

function fail(res: ServerResponse, status: number, kind: string, error: string): void {
  send(res, status, { kind, error });
}

async function readRequest(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    const part = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    bytes += part.byteLength;
    if (bytes > MAX_BODY_BYTES) {
      req.resume();
      throw new RangeError('Request body exceeds byte limit.');
    }
    chunks.push(part);
  }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)));
}

async function readResponse(response: Response, maximum: number): Promise<unknown> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error('Empty upstream response.');
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0;
  let text = '';
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) return JSON.parse(text + decoder.decode());
      bytes += value.byteLength;
      if (bytes > maximum) throw new Error('Upstream response exceeds byte limit.');
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
}

function checkedChat(raw: unknown) {
  const input = chatSchema.safeParse(raw);
  if (!input.success || input.data.messages.at(-1)?.role !== 'user') return null;
  if (input.data.plan === null) return input.data;
  const plan = parsePlan(input.data.plan);
  return 'error' in plan || plan.dropped.length ? null : input.data;
}

function loopbackOrigin(req: IncomingMessage): string | null {
  const host = req.headers.host;
  if (!host || !/^(?:127\.0\.0\.1|localhost|\[::1\])(?::[0-9]{1,5})?$/.test(host)) return null;
  try {
    const url = new URL(`http://${host}`);
    return Number(url.port || 80) === req.socket.localPort ? url.origin : null;
  } catch {
    return null;
  }
}

export function createDesignHandler({ loadConfig, upstream = fetch, timeoutMs = 15_000 }: HandlerOptions) {
  let requests = 0;
  let windowStart = 0;
  let active = 0;
  let freeModel: { id: string; until: number } | null = null;

  return async function handleDesign(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
    const route = req.url?.split('?', 1)[0];
    if (route !== '/api/design/status' && route !== '/api/design/chat') return false;
    const status = route === '/api/design/status';
    const expectedMethod = status ? 'GET' : 'POST';
    if (req.method !== expectedMethod) {
      res.setHeader('Allow', expectedMethod);
      fail(res, 405, 'method', 'Method not allowed.');
      return true;
    }
    const origin = loopbackOrigin(req);
    if (!origin || (req.headers.origin && req.headers.origin !== origin)
      || (!status && (req.headers.origin !== origin || req.headers['sec-fetch-site'] === 'cross-site'))) {
      fail(res, 403, 'origin', 'Request must come from this loopback Studio.');
      return true;
    }
    const config = loadConfig();
    if (status) {
      send(res, 200, config ? { configured: true, model: config.model } : { configured: false });
      return true;
    }
    if (!config) {
      fail(res, 503, 'no_key', 'Remote design is disabled. The offline planner is available.');
      return true;
    }
    if (req.headers['content-type']?.split(';')[0]?.trim().toLowerCase() !== 'application/json') {
      fail(res, 415, 'content_type', 'Send an application/json request.');
      return true;
    }
    if (Number(req.headers['content-length']) > MAX_BODY_BYTES) {
      req.resume();
      fail(res, 413, 'too_large', 'Design request exceeds the byte limit.');
      return true;
    }

    const now = Date.now();
    if (now - windowStart >= 60_000) {
      windowStart = now;
      requests = 0;
    }
    if (requests >= REQUESTS_PER_MINUTE || active >= 2) {
      res.setHeader('Retry-After', String(Math.max(1, Math.ceil((windowStart + 60_000 - now) / 1_000))));
      fail(res, 429, 'rate_limit', 'The local design request limit has been reached.');
      return true;
    }
    requests += 1;
    active += 1;
    const cancel = new AbortController();
    const onClose = () => cancel.abort();
    res.once('close', onClose);
    const timeout = setTimeout(() => {
      cancel.abort();
      if (!res.destroyed && !res.headersSent) {
        res.setHeader('Connection', 'close');
        fail(res, 504, 'timeout', 'The design request timed out.');
      }
      req.resume();
    }, timeoutMs);
    try {
      let input: ReturnType<typeof checkedChat>;
      try {
        input = checkedChat(await readRequest(req));
      } catch (error) {
        fail(res, error instanceof RangeError ? 413 : 400, 'bad_request', 'Invalid or oversized design request.');
        return true;
      }
      if (!input) {
        fail(res, 400, 'bad_request', 'Invalid design conversation or plan.');
        return true;
      }
      if (cancel.signal.aborted) return true;
      if (freeModel?.id !== config.model || freeModel.until <= now) {
        const models = await upstream(`${OPENROUTER_API}/models`, { signal: cancel.signal, redirect: 'error' });
        if (!models.ok) {
          await models.body?.cancel();
          fail(res, 502, 'model_unavailable', 'The provider model registry is unavailable.');
          return true;
        }
        const modelList = z.object({ data: z.array(z.unknown()).max(2_000) }).parse(await readResponse(models, 4 * 1024 * 1024));
        const candidate = modelList.data.map((data) => freeModelSchema.safeParse(data)).find((item) =>
          item.success && item.data.id === config.model && Object.values(item.data.pricing).every((price) => /^0+(?:\.0+)?$/.test(price)));
        if (!candidate) {
          fail(res, 502, 'model_unavailable', 'Zero-price model availability could not be confirmed.');
          return true;
        }
        freeModel = { id: config.model, until: now + 60_000 };
      }
      const response = await upstream(`${OPENROUTER_API}/chat/completions`, {
        method: 'POST',
        signal: cancel.signal,
        redirect: 'error',
        headers: { Authorization: `Bearer ${config.key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: config.model,
          messages: [
            { role: 'system', content: systemPrompt(input.messages.filter(({ role }) => role === 'user').map(({ text }) => text).join('\n'), input.plan) },
            ...(input.plan ? [{ role: 'user', content: `Current plan data: ${JSON.stringify(input.plan)}` }] : []),
            ...input.messages.map(({ role, text }) => ({ role, content: text })),
          ],
          provider: { allow_fallbacks: false, max_price: { prompt: 0, completion: 0, request: 0 } },
          response_format: { type: 'json_object' },
          max_tokens: 1_200,
          temperature: 0.3,
        }),
      });
      if (!response.ok) {
        await response.body?.cancel();
        fail(res, 502, response.status === 429 ? 'rate_limit' : 'unavailable', 'The design provider could not answer.');
        return true;
      }
      const parsed = responseSchema.parse(await readResponse(response, 65_536));
      const answer = modelAnswerSchema.parse(JSON.parse(parsed.choices[0]!.message.content));
      const plan = answer.plan && parsePlan(answer.plan);
      if (plan && ('error' in plan || plan.dropped.length)) {
        fail(res, 502, 'bad_response', 'The provider returned an unsupported design.');
        return true;
      }
      send(res, 200, { text: JSON.stringify(answer), model: config.model });
    } catch {
      if (!cancel.signal.aborted) fail(res, 502, 'unavailable', 'The provider response could not be used.');
    } finally {
      clearTimeout(timeout);
      res.off('close', onClose);
      active -= 1;
    }
    return true;
  };
}

export function designAi(): Plugin {
  let root = process.cwd();
  return {
    name: 'roboforge-design-ai',
    configResolved(config) {
      root = config.root;
    },
    configureServer(server) {
      const handler = createDesignHandler({ loadConfig: () => readDesignConfig(root) });
      server.middlewares.use((req, res, next) => {
        void handler(req, res).then((handled) => { if (!handled) next(); }, next);
      });
    },
  };
}
