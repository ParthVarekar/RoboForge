import type { PartSpec } from '../partsCatalog';
import { registerBoards } from './boards';
import { libraryEntries, type LibGeom, type LibKind } from './core';
import { registerElectromech } from './electromech';
import { registerIcs } from './ics';
import { registerModules } from './modules';
import { registerPassives } from './passives';
import { registerSemis } from './semis';

export type { LibGeom, LibKind } from './core';
export { LIB_NOTE } from './core';

/**
 * The generated component library (see core.ts). Registration runs once when this module loads; the registration
 * order decides which definition wins when two tables use the same id.
 */
registerPassives();
registerSemis();
registerIcs();
registerModules();
registerBoards();
registerElectromech();

const ENTRIES = libraryEntries();

export const LIBRARY_KINDS: LibKind[] = [...ENTRIES.keys()];

export function isLibraryKind(kind: string): kind is LibKind {
  return ENTRIES.has(kind as LibKind);
}

export function libraryCatalog(): Record<LibKind, PartSpec> {
  const out = {} as Record<LibKind, PartSpec>;
  for (const [kind, entry] of ENTRIES) out[kind] = entry.spec;
  return out;
}

export function getLibraryGeom(kind: string): LibGeom | undefined {
  return ENTRIES.get(kind as LibKind)?.geom;
}

/** Extra search phrases per part (common names, shop names, alternative part numbers), lower case. */
export const LIBRARY_ALIASES: ReadonlyArray<readonly [string, LibKind]> = [...ENTRIES].flatMap(([kind, entry]) => entry.aliases.map((alias) => [alias, kind] as const));

export function libraryAliasesFor(kind: string): readonly string[] {
  return ENTRIES.get(kind as LibKind)?.aliases ?? [];
}
