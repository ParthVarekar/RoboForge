import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { createDesignHandler, readDesignConfig } from './designAi';

const mime: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
};

function writeSecurityHeaders(res: ServerResponse): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), usb=(), serial=()');
  res.setHeader('Content-Security-Policy', [
    "base-uri 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "frame-src 'none'",
    "script-src 'self' 'wasm-unsafe-eval'",
    "connect-src 'self'",
    "worker-src 'self' blob:",
    "form-action 'self'",
  ].join('; '));
}

export function createStudioServer(root: string, handleDesign = createDesignHandler({ loadConfig: () => readDesignConfig(root) })) {
  const directory = resolve(root, 'dist');
  async function serve(req: IncomingMessage, res: ServerResponse): Promise<void> {
    writeSecurityHeaders(res);
    if (await handleDesign(req, res)) return;
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end('Method not allowed.');
      return;
    }
    let path: string;
    try {
      path = decodeURIComponent(new URL(req.url ?? '/', 'http://127.0.0.1').pathname);
    } catch {
      res.writeHead(400).end('Malformed path.');
      return;
    }
    if (/[\\:]/.test(path) || path.includes('\0')) {
      res.writeHead(400).end('Malformed path.');
      return;
    }
    const file = resolve(directory, path === '/' ? 'index.html' : `.${path}`);
    const type = mime[extname(file)];
    if (!file.startsWith(`${directory}${sep}`) || !type) {
      res.writeHead(404).end('Not found.');
      return;
    }
    const entry = await stat(file).catch(() => null);
    if (!entry?.isFile()) {
      res.writeHead(404).end('Not found.');
      return;
    }
    const cacheControl = path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache';
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': entry.size, 'Cache-Control': cacheControl });
    if (req.method === 'HEAD') res.end();
    else await pipeline(createReadStream(file), res);
  }

  return createServer({ requestTimeout: 20_000, headersTimeout: 10_000 }, (req, res) => {
    void serve(req, res).catch(() => {
      if (!res.headersSent && !res.destroyed) res.writeHead(500).end('Studio could not serve this request.');
      else res.destroy();
    });
  });
}
