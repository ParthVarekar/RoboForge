import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { z } from 'zod';

const manifest = z.record(z.string(), z.object({
  file: z.string(),
  imports: z.array(z.string()).optional(),
})).parse(JSON.parse(readFileSync('dist/.vite/manifest.json', 'utf8')));
const files = new Set<string>();
const visited = new Set<string>();
function addEntry(name: string): void {
  if (visited.has(name)) return;
  visited.add(name);
  const entry = manifest[name];
  if (!entry) throw new Error(`Build manifest did not include ${name}.`);
  if (entry.file.endsWith('.js')) files.add(entry.file);
  entry.imports?.forEach(addEntry);
}
addEntry('index.html');

const initialFiles = [...files].sort().map((file) => {
  const source = readFileSync(resolve('dist', file));
  return { file, bytes: source.length, gzipBytes: gzipSync(source).length };
});
const gzipBytes = initialFiles.reduce((total, file) => total + file.gzipBytes, 0);
const limit = 250_000;
console.log(JSON.stringify({ initialFiles, gzipBytes, limit }, null, 2));
if (gzipBytes > limit) process.exitCode = 1;
