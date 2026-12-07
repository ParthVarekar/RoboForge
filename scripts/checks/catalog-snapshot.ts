import { readFileSync, statSync } from 'node:fs';
import { diffSnapshots, normalizeSnapshot } from '../../server/supplierSnapshot';

function readSnapshot(path: string) {
  if (statSync(path).size > 32 * 1024 * 1024) throw new Error('Snapshot exceeds the 32 MiB file limit.');
  return normalizeSnapshot(JSON.parse(readFileSync(path, 'utf8')));
}

const [, , command, input, other] = process.argv;
if (!input || !['normalize', 'validate', 'report', 'diff'].includes(command ?? '') || (command === 'diff' && !other)) {
  throw new Error('Usage: catalog-snapshot <normalize|validate|report|diff> <snapshot.json> [later-snapshot.json]');
}

const normalized = readSnapshot(input);
const result = command === 'diff' ? diffSnapshots(normalized, readSnapshot(other!))
  : command === 'report' ? normalized.counts
    : command === 'validate' ? { supplier: normalized.supplier, snapshotId: normalized.snapshotId, ...normalized.counts }
      : normalized;
console.log(JSON.stringify(result, null, 2));
