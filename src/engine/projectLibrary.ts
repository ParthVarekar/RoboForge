import { parseStudioProject, type StudioProject } from '../schema/projectSchema';

export interface SavedProject {
  id: string;
  presetId: string;
  project: StudioProject;
  updatedAt: number;
  revision: number;
  deleted: boolean;
}

const STORE = 'projects';
const CONFLICT = 'This project was changed in another tab. Reopen it from Projects before saving again.';

function getResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Project storage request failed.'));
  });
}

function openLibrary(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('roboforge-projects', 1);
    let blocked = false;
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' });
    request.onblocked = () => {
      blocked = true;
      reject(new Error('Project storage is open in another version of Studio.'));
    };
    request.onerror = () => reject(request.error ?? new Error('Could not open project storage.'));
    request.onsuccess = () => {
      const db = request.result;
      if (blocked) {
        db.close();
        return;
      }
      db.onversionchange = () => db.close();
      resolve(db);
    };
  });
}

async function transact<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => Promise<T>): Promise<T> {
  const db = await openLibrary();
  try {
    const transaction = db.transaction(STORE, mode);
    const done = new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error ?? new Error('Project storage transaction ended early.'));
    });
    // Observe transaction failure even if the individual request rejects first.
    const [result, commit] = await Promise.allSettled([work(transaction.objectStore(STORE)), done]);
    if (result.status === 'rejected') throw result.reason;
    if (commit.status === 'rejected') throw commit.reason;
    return result.value;
  } finally {
    db.close();
  }
}

export async function listSavedProjects(): Promise<SavedProject[]> {
  const rows: SavedProject[] = await transact('readonly', (store) => getResult(store.getAll()));
  return rows.sort((a, b) => b.updatedAt - a.updatedAt);
}

export function saveProject(id: string, revision: number, presetId: string, project: StudioProject): Promise<SavedProject> {
  const validated = parseStudioProject(project);
  return transact('readwrite', async (store) => {
    const current: SavedProject | undefined = await getResult(store.get(id));
    if ((current?.revision ?? 0) !== revision || current?.deleted) throw new Error(CONFLICT);
    const entry: SavedProject = { id, revision: revision + 1, presetId, project: validated, updatedAt: Date.now(), deleted: false };
    await getResult(store.put(entry));
    return entry;
  });
}

export function updateLibraryProject(entry: SavedProject, changes: { name: string } | { deleted: boolean }): Promise<SavedProject> {
  const project = 'name' in changes ? parseStudioProject({ ...entry.project, name: changes.name }) : entry.project;
  return transact('readwrite', async (store) => {
    const current: SavedProject | undefined = await getResult(store.get(entry.id));
    if (current?.revision !== entry.revision) throw new Error(CONFLICT);
    const updated = { ...current, ...('deleted' in changes ? changes : {}), project, revision: current.revision + 1, updatedAt: Date.now() };
    await getResult(store.put(updated));
    return updated;
  });
}
