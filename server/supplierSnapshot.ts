import { z } from 'zod';

const exactText = z.string().trim().min(1).max(180);
const sourceUrl = z.url().max(2_048).refine((value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}, 'Expected an HTTPS source link.');
const source = z.object({
  url: sourceUrl,
  accessedOn: z.iso.date(),
  grant: exactText,
}).strict();
const variant = z.object({
  manufacturer: exactText,
  mpn: exactText,
  revision: exactText,
  layout: exactText,
  manufacturerEvidence: source,
}).strict();
const listing = z.object({
  sku: exactText,
  listing: sourceUrl,
  scope: z.enum(['electronics', 'out-of-scope']),
  variant: variant.nullable(),
  price: z.object({ amount: z.number().nonnegative(), currency: z.enum(['INR', 'USD']), observedOn: z.iso.date() }).strict().nullable(),
}).strict();
const snapshot = z.object({
  version: z.literal(1),
  supplier: z.enum(['robu', 'silverline', 'quartz']),
  snapshotId: exactText,
  acquiredOn: z.iso.date(),
  provenance: source,
  listings: z.array(listing).max(100_000),
}).strict();

export type SupplierSnapshot = z.infer<typeof snapshot>;
type Listing = SupplierSnapshot['listings'][number];
const host = { robu: 'robu.in', silverline: 'silverlineelectronics.in', quartz: 'quartzcomponents.com' } as const;

const compare = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0;
const sellerHost = (url: string) => new URL(url).hostname.replace(/^www\./, '');
function identity(item: Listing): string | null {
  if (!item.variant) return null;
  const { manufacturer, mpn, revision, layout } = item.variant;
  return JSON.stringify([manufacturer, mpn, revision, layout].map((value) => value.normalize('NFC')));
}

export function normalizeSnapshot(raw: unknown) {
  const input = snapshot.parse(raw);
  const listings = new Map<string, Listing[]>();
  for (const item of input.listings) {
    if (sellerHost(item.listing) !== host[input.supplier]) throw new Error(`Listing for ${item.sku} is outside the declared supplier.`);
    if (item.price && item.price.observedOn > input.acquiredOn) throw new Error(`Price for ${item.sku} is dated after this snapshot.`);
    const known = listings.get(item.sku) ?? [];
    known.push(item);
    listings.set(item.sku, known);
  }
  const rows = [...listings.entries()].sort(([a], [b]) => compare(a, b)).map(([sku, items]) => {
    const [first] = items;
    if (!first) throw new Error('Empty SKU record.');
    const sameContent = items.every((item) => JSON.stringify(item) === JSON.stringify(first));
    if (!sameContent) return { sku, disposition: 'quarantined', reason: 'Conflicting supplier records for the same SKU.', canonicalKey: null, listing: null } as const;
    if (first.scope === 'out-of-scope') return { sku, disposition: 'out-of-scope', canonicalKey: null, listing: first } as const;
    const canonicalKey = identity(first);
    if (!canonicalKey) return { sku, disposition: 'quarantined', reason: 'Missing exact manufacturer variant or source.', canonicalKey, listing: first } as const;
    return { sku, disposition: 'candidate', canonicalKey, listing: first } as const;
  });
  return {
    version: input.version,
    supplier: input.supplier,
    snapshotId: input.snapshotId,
    acquiredOn: input.acquiredOn,
    provenance: input.provenance,
    counts: {
      discoveredRecords: input.listings.length,
      uniqueSkus: rows.length,
      repeatedSkuRows: input.listings.length - rows.length,
      candidateVariants: new Set(rows.flatMap((row) => row.canonicalKey ? [row.canonicalKey] : [])).size,
      quarantined: rows.filter((row) => row.disposition === 'quarantined').length,
      outOfScope: rows.filter((row) => row.disposition === 'out-of-scope').length,
      released: 0,
    },
    rows,
  };
}

export function diffSnapshots(before: ReturnType<typeof normalizeSnapshot>, after: ReturnType<typeof normalizeSnapshot>) {
  if (before.supplier !== after.supplier) throw new Error('Snapshots must represent the same supplier.');
  const previous = new Map(before.rows.map((row) => [row.sku, row]));
  const next = new Map(after.rows.map((row) => [row.sku, row]));
  return {
    from: before.snapshotId,
    to: after.snapshotId,
    added: after.rows.filter(({ sku }) => !previous.has(sku)).map(({ sku }) => sku),
    removed: before.rows.filter(({ sku }) => !next.has(sku)).map(({ sku }) => sku),
    changed: after.rows.filter((row) => previous.has(row.sku) && JSON.stringify(previous.get(row.sku)) !== JSON.stringify(row)).map(({ sku }) => sku),
  };
}
