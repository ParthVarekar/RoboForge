import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [, , source, input, output] = process.argv;
if ((source !== 'digikey-kicad' && source !== 'thingsboard-iot') || !input || !output) {
  throw new Error('Usage: import-catalog-sources <digikey-kicad|thingsboard-iot> <KiCad checkout|directory of saved IoT Hub pages> <output.json>');
}

function digikeySnapshot(checkout: string) {
  const commit = execFileSync('git', ['-C', checkout, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  if (execFileSync('git', ['-C', checkout, 'status', '--porcelain', '--', 'digikey-symbols'], { encoding: 'utf8' }).trim()) {
    throw new Error('KiCad checkout contains changes to the source symbols.');
  }
  const symbols = join(checkout, 'digikey-symbols');
  const rows = new Map<string, { manufacturer: string; mpn: string; sku: string; family: string; category: string; listingPath: string }>();
  let symbolCount = 0;
  let incomplete = 0;
  for (const sourceFile of readdirSync(symbols).filter((file) => file.endsWith('.lib')).sort()) {
    const contents = readFileSync(join(symbols, sourceFile), 'utf8');
    for (const symbol of contents.matchAll(/^DEF .+\r?\n([\s\S]*?)^ENDDEF\s*$/gm)) {
      symbolCount += 1;
      const fields = new Map(Array.from(symbol[1]!.matchAll(/^F\d+ "((?:\\.|[^"\\])*)"[^\r\n]+"([^"\r\n]+)"\s*$/gm),
        ([, value, name]) => [name, value!.replace(/\\(["\\])/g, '$1')]));
      const manufacturer = fields.get('Manufacturer');
      const mpn = fields.get('MPN');
      const sku = fields.get('Digi-Key_PN');
      const family = fields.get('Family');
      const category = fields.get('Category');
      const listingPath = fields.get('DK_Detail_Page');
      if (!(manufacturer && mpn && sku && family && category && listingPath && /^\/product-detail\/[a-z0-9/%._,+~()-]+$/i.test(listingPath))) {
        incomplete += 1;
        continue;
      }
      const key = `${manufacturer.toLowerCase()}\0${mpn.toLowerCase()}`;
      if (!rows.has(key)) rows.set(key, { manufacturer, mpn, sku, family, category, listingPath });
    }
  }
  if (!rows.size) throw new Error('No eligible DigiKey catalog records found.');
  const parts = [...rows].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([, row]) => row);
  return { commit, symbolCount, incomplete, duplicate: symbolCount - incomplete - parts.length, parts };
}

function thingsboardSnapshot(directory: string) {
  const htmlEntity: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  const text = (value: string) => value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, code: string) => {
    if (code.startsWith('#')) {
      const point = code[1]?.toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return point <= 0x10ffff ? String.fromCodePoint(point) : entity;
    }
    return htmlEntity[code] ?? entity;
  }).replace(/\s+/g, ' ').trim();
  const files = readdirSync(directory).filter((file) => /^page-\d+\.html$/.test(file)).sort();
  const parts = new Map<string, { name: string; contributor: string; path: string }>();
  let discovered = 0;
  for (const file of files) {
    const page = readFileSync(join(directory, file), 'utf8');
    const cards = [...page.matchAll(/<a\b[^>]*href="(\/iot-hub\/devices\/[a-z0-9-]+\/)"[^>]*\bdata-card-root[^>]*>([\s\S]*?)<\/a>/g)];
    if (!cards.length) throw new Error(`No device cards in ${file}.`);
    for (const [, path, card] of cards) {
      const name = card!.match(/<h2\b[^>]*\bdata-card-title[^>]*>([^<]+)<\/h2>/)?.[1];
      const contributor = card!.match(/<span\b[^>]*\bdata-card-author-name[^>]*>([^<]+)<\/span>/)?.[1];
      if (!name?.trim() || !contributor?.trim()) throw new Error(`Missing device card fields for ${path}.`);
      discovered += 1;
      parts.set(path!, { name: text(name), contributor: text(contributor), path: path! });
    }
  }
  if (!parts.size) throw new Error('No ThingsBoard device cards found.');
  return { pages: files.length, discovered, duplicate: discovered - parts.size, parts: [...parts.values()].sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0) };
}

const snapshot = source === 'digikey-kicad' ? digikeySnapshot(input) : thingsboardSnapshot(input);
writeFileSync(output, `${JSON.stringify(snapshot, null, 2)}\n`);
