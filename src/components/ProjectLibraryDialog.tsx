import { useEffect, useRef, useState } from 'react';
import { listSavedProjects, saveProject, updateLibraryProject, type SavedProject } from '../engine/projectLibrary';

interface Props {
  activeId: string;
  onClose: () => void;
  onOpen: (entry: SavedProject) => void;
}

export function ProjectLibraryDialog({ activeId, onClose, onOpen }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [rows, setRows] = useState<SavedProject[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);
  const [renaming, setRenaming] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    let current = true;
    void listSavedProjects().then((entries) => { if (current) setRows(entries); }, () => {
      if (current) setError('Project storage is unavailable in this browser.');
    }).finally(() => { if (current) setBusy(false); });
    return () => {
      current = false;
      el?.close();
    };
  }, []);

  async function change(action: () => Promise<SavedProject>): Promise<void> {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const entry = await action();
      setRows((previous) => [entry, ...previous.filter(({ id }) => id !== entry.id)]);
      setRenaming(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The project could not be updated.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="modal-box project-library" aria-labelledby="project-library-title" onCancel={onClose}>
      <header className="modal-header">
        <h2 id="project-library-title">Projects in this browser</h2>
        <button type="button" className="btn" onClick={onClose}>Close</button>
      </header>
      {error && <p role="alert">{error}</p>}
      {busy && <p role="status">Reading project storage…</p>}
      {!busy && !error && !rows.length && <p>No projects have been saved yet.</p>}
      <ul className="project-library-list">
        {rows.map((row) => (
          <li key={row.id}>
            {renaming?.id === row.id ? (
              <form onSubmit={(event) => {
                event.preventDefault();
                if (renaming.name.trim()) void change(() => updateLibraryProject(row, { name: renaming.name.trim() }));
              }}>
                <label>Project name <input value={renaming.name} maxLength={250} onChange={(event) => setRenaming({ ...renaming, name: event.target.value })} /></label>
                <button className="btn" disabled={busy}>Save name</button>
                <button className="btn" type="button" onClick={() => setRenaming(null)}>Cancel</button>
              </form>
            ) : (
              <>
                <strong>{row.project.name}</strong> <span>{new Date(row.updatedAt).toLocaleString()}</span>
                <div className="project-library-actions">
                  {row.deleted ? (
                    <button className="btn" type="button" disabled={busy} onClick={() => void change(() => updateLibraryProject(row, { deleted: false }))}>Restore</button>
                  ) : (
                    <>
                      <button className="btn" type="button" disabled={busy} onClick={() => onOpen(row)}>Open</button>
                      {row.id !== activeId && (
                        <>
                          <button className="btn" type="button" disabled={busy} onClick={() => setRenaming({ id: row.id, name: row.project.name })}>Rename</button>
                          <button className="btn" type="button" disabled={busy} onClick={() => void change(() => updateLibraryProject(row, { deleted: true }))}>Move to trash</button>
                        </>
                      )}
                      <button className="btn" type="button" disabled={busy} onClick={() => void change(() => saveProject(
                        crypto.randomUUID(), 0, row.presetId, { ...row.project, name: `${row.project.name.slice(0, 245)} copy` },
                      ))}>Duplicate</button>
                    </>
                  )}
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </dialog>
  );
}
