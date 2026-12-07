import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDesignHandler } from './designAi';
import { createStudioServer } from './studioServer';

const shutdown: Array<() => Promise<void>> = [];
afterEach(async () => {
  for (const clean of shutdown.splice(0).reverse()) await clean();
});

async function runServer(upstream?: typeof fetch, timeoutMs?: number) {
  const root = await mkdtemp(join(tmpdir(), 'roboforge-server-'));
  shutdown.push(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, 'dist'));
  await writeFile(join(root, 'dist', 'index.html'), '<!doctype html><title>Studio fixture</title>');
  await mkdir(join(root, 'dist', 'licenses'));
  await writeFile(join(root, 'dist', 'licenses', 'sample.md'), '# License fixture');
  const handler = createDesignHandler({
    loadConfig: () => upstream ? { key: 'fixture-credential', model: 'fixture/model:free' } : null,
    upstream,
    timeoutMs,
  });
  const server = createStudioServer(root, handler);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  shutdown.push(() => new Promise<void>((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
    server.closeAllConnections();
  }));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Fixture HTTP server failed to start.');
  return `http://127.0.0.1:${address.port}`;
}

const post = (origin: string, body: string, from = origin) => fetch(`${origin}/api/design/chat`, {
  method: 'POST', headers: { Origin: from, 'Content-Type': 'application/json' }, body,
});
const conversation = { plan: null, messages: [{ role: 'user', text: 'Build an LED demo.' }] };
const freeModelList = () => Response.json({ data: [{ id: 'fixture/model:free', pricing: { prompt: '0', completion: '0', request: '0' } }] });

describe('production Studio HTTP boundary', () => {
  it('serves the local build and accurately reports the offline path', async () => {
    const base = await runServer();
    const root = await fetch(base);
    expect(root.status).toBe(200);
    expect(root.headers.get('content-security-policy')).toContain("connect-src 'self'");
    expect(await root.text()).toContain('Studio fixture');
    const license = await fetch(`${base}/licenses/sample.md`);
    expect(license.status).toBe(200);
    expect(license.headers.get('content-type')).toBe('text/plain; charset=utf-8');
    expect(await license.text()).toBe('# License fixture');
    expect(await fetch(`${base}/api/design/status`).then((r) => r.json())).toEqual({ configured: false });
    const offline = await post(base, JSON.stringify(conversation));
    expect(offline.status).toBe(503);
    expect(await offline.json()).toMatchObject({ kind: 'no_key' });
    expect((await fetch(`${base}/api/design/unknown`)).status).toBe(404);
  });

  it('rejects invalid origin, role, JSON, client system field and oversized bodies before provider access', async () => {
    const upstream = vi.fn<typeof fetch>();
    const base = await runServer(upstream);
    expect((await post(base, JSON.stringify(conversation), 'https://example.invalid')).status).toBe(403);
    expect((await post(base, '{')).status).toBe(400);
    expect((await post(base, JSON.stringify({ ...conversation, system: 'unexpected' }))).status).toBe(400);
    expect((await post(base, JSON.stringify({ plan: null, messages: [{ role: 'system', text: 'unexpected' }] }))).status).toBe(400);
    expect((await post(base, '€'.repeat(11_000))).status).toBe(413);
    expect(upstream).not.toHaveBeenCalled();
  });

  it('sends the server prompt to the fixed, zero-price provider and validates the output', async () => {
    const upstream = vi.fn<typeof fetch>()
      .mockImplementationOnce(async () => freeModelList())
      .mockResolvedValueOnce(Response.json({ choices: [{ message: { content: JSON.stringify({ reply: 'Choose a board.', plan: null }) } }] }));
    const base = await runServer(upstream);
    const response = await post(base, JSON.stringify(conversation));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ model: 'fixture/model:free', text: expect.stringContaining('Choose a board.') });
    const [url, init] = upstream.mock.calls[1]!;
    expect(url).toBe('https://openrouter.ai/api/v1/chat/completions');
    expect(JSON.parse(String(init?.body))).toMatchObject({
      messages: [{ role: 'system', content: expect.stringContaining('RoboForge Studio') }, { role: 'user', content: conversation.messages[0]!.text }],
      provider: { allow_fallbacks: false, max_price: { prompt: 0, completion: 0, request: 0 } },
    });
  });

  it('rejects a nonzero price and withholds upstream error details', async () => {
    const upstream = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ data: [{ id: 'fixture/model:free', pricing: { prompt: '0', completion: '1', request: '0' } }] }))
      .mockImplementationOnce(async () => freeModelList())
      .mockResolvedValueOnce(new Response('untrusted upstream details', { status: 429 }));
    const base = await runServer(upstream);
    expect((await post(base, JSON.stringify(conversation))).status).toBe(502);
    expect(upstream).toHaveBeenCalledTimes(1);
    const error = await post(base, JSON.stringify(conversation));
    expect(await error.json()).toEqual({ kind: 'rate_limit', error: 'The design provider could not answer.' });
  });

  it('cancels a stalled upstream request at the deadline', async () => {
    const upstream = vi.fn<typeof fetch>((_url, init) => new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(init.signal?.reason), { once: true });
    }));
    const base = await runServer(upstream, 200);
    const response = await post(base, JSON.stringify(conversation));
    expect(response.status).toBe(504);
    expect(upstream.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
  });
});
