import { describe, expect, it } from 'vitest';
import { diffSnapshots, normalizeSnapshot } from './supplierSnapshot';

const date = '2026-12-07';
const evidence = { url: 'https://example.invalid/document', accessedOn: date, grant: 'Synthetic test record' };
const entry = {
  sku: 'fixture-a',
  listing: 'https://robu.in/fixture-a',
  scope: 'electronics',
  price: null,
  variant: { manufacturer: 'Fixture', mpn: 'test', revision: '1', layout: 'fixture-package', manufacturerEvidence: evidence },
};
const input = { version: 1, supplier: 'robu', snapshotId: 'fixture-2026-12-07', acquiredOn: date, provenance: evidence, listings: [entry] };

describe('supplier snapshot normalization', () => {
  it('collapses repeated SKU records and keeps electrical revisions distinct', () => {
    const next = { ...entry, sku: 'fixture-b', variant: { ...entry.variant, revision: '2' } };
    const normalized = normalizeSnapshot({ ...input, listings: [next, entry, entry] });
    expect(normalized.counts).toMatchObject({ discoveredRecords: 3, uniqueSkus: 2, repeatedSkuRows: 1, candidateVariants: 2, released: 0 });
    expect(normalized.rows.map(({ sku }) => sku)).toEqual(['fixture-a', 'fixture-b']);
  });

  it('quarantines a conflicted SKU or an unidentified variant', () => {
    const conflicting = { ...entry, variant: { ...entry.variant, revision: '2' } };
    const unverified = { ...entry, sku: 'no-revision', variant: null };
    const normalized = normalizeSnapshot({ ...input, listings: [entry, conflicting, unverified] });
    expect(normalized.counts.quarantined).toBe(2);
    expect(normalized.rows.every(({ canonicalKey }) => canonicalKey === null)).toBe(true);
  });

  it('rejects foreign listing URLs, stale chronology and copied description fields', () => {
    expect(() => normalizeSnapshot({ ...input, listings: [{ ...entry, listing: 'https://example.invalid/product' }] })).toThrow('outside the declared supplier');
    expect(() => normalizeSnapshot({ ...input, listings: [{ ...entry, price: { amount: 1, currency: 'INR', observedOn: '2026-12-08' } }] })).toThrow('dated after');
    expect(() => normalizeSnapshot({ ...input, listings: [{ ...entry, description: 'Unneeded description' }] })).toThrow();
  });

  it('reports added, removed and changed SKUs from the same supplier', () => {
    const previous = normalizeSnapshot({ ...input, listings: [entry, { ...entry, sku: 'removed' }] });
    const current = normalizeSnapshot({ ...input, snapshotId: 'next', listings: [
      { ...entry, sku: 'added' },
      { ...entry, price: { amount: 1, currency: 'INR', observedOn: date } },
    ] });
    expect(diffSnapshots(previous, current)).toMatchObject({ added: ['added'], removed: ['removed'], changed: ['fixture-a'] });
  });
});
