import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import type React from 'react';
import { CheckCircle2, Circle, Plus } from 'lucide-react';
import { PART_CATEGORIES, PARTS_CATALOG, type PartSpec } from '../catalog/partsCatalog';
import { searchParts, warmSearchIndex } from '../catalog/catalogSearch';
import { getPartCapabilities } from '../catalog/partCapabilities';
import { componentReferenceCount, loadComponentReferences, referenceCategories, searchComponentReferences, type ReferenceCategory } from '../catalog/componentDiscovery';
import type { CircuitAnalysis } from '../engine/circuit';
import type { ComponentKind } from '../schema/projectSchema';
import { formatInr } from '../engine/currency';
import { LoadingState } from './ScreenFeedback';

/** Request the actual 3D render when a card scrolls into view. */
function PartThumb({ kind, alt }: { kind: ComponentKind; alt: string }): React.ReactElement {
  const [src, setSrc] = useState<string | null | undefined>();
  const image = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = image.current;
    if (!node) return;
    const onReady = (url: string | null) => setSrc(url);
    let preview: typeof import('../viewport/partPreview') | undefined;
    let request = 0;
    const observer = new IntersectionObserver(([entry]) => {
      const id = ++request;
      if (!entry?.isIntersecting) {
        preview?.cancelPartThumbnail(kind, onReady);
        return;
      }
      void import('../viewport/partPreview').then((module) => {
        if (request !== id) return;
        preview = module;
        const hit = module.requestPartThumbnail(kind, onReady);
        if (hit) setSrc(hit);
      }, () => {
        if (request === id) onReady(null);
      });
    }, { root: node.closest('.panel-scroll'), rootMargin: '100px 0px' });
    observer.observe(node);
    return () => {
      request += 1;
      observer.disconnect();
      preview?.cancelPartThumbnail(kind, onReady);
    };
  }, [kind]);
  return (
    <div ref={image} className="part-thumb">
      {src ? <img src={src} alt={alt} draggable={false} /> : src === null ? <span>3D preview unavailable</span> : <span className="part-thumb-skeleton" aria-label="Loading 3D preview" role="img" />}
    </div>
  );
}

/** Drag-and-drop type carrying a part kind from the list to the 3D bench. */
export const PART_DRAG_TYPE = 'application/x-roboforge-part';

/** Starts dragging a part card: the part kind travels with the drag, and the thumbnail is the drag image. */
function startPartDrag(ev: React.DragEvent<HTMLDivElement>, kind: ComponentKind): void {
  ev.dataTransfer.setData(PART_DRAG_TYPE, kind);
  ev.dataTransfer.effectAllowed = 'copy';
  const img = ev.currentTarget.querySelector('img');
  if (img) ev.dataTransfer.setDragImage(img, img.width / 2, img.height / 2);
}

export interface PartsPanelProps {
  analysis: CircuitAnalysis;
  onAddPart: (kind: ComponentKind) => void;
}

type LeftTab = 'parts' | 'shapes' | 'tasks';
const PARTS_PER_PAGE = 32;
const hardwareParts = Object.values(PARTS_CATALOG).filter((part) => part.category !== 'CAD Shapes');
const shapeParts = Object.values(PARTS_CATALOG).filter((part) => part.category === 'CAD Shapes');

/**
 * Left CAD sidebar with three tabs: searchable hardware Parts (with rendered 3D thumbnails,
 * SIMULATED badge, and unit pricing), structural CAD Shapes, and live Bringup Tasks.
 */
export function PartsPanel({ analysis, onAddPart }: PartsPanelProps): React.ReactElement {
  const [tab, setTab] = useState<LeftTab>('parts');
  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState<ReferenceCategory | 'All'>('All');
  const [simulatedOnly, setSimulatedOnly] = useState(false);
  const [referencesOnly, setReferencesOnly] = useState(false);
  const [referenceStatus, setReferenceStatus] = useState<'idle' | 'ready' | 'failed'>('idle');
  const [page, setPage] = useState(0);

  // the box updates on every key; the results follow at a lower priority so typing never waits on them
  const q = useDeferredValue(query.trim());
  useEffect(() => {
    const idle = window.requestIdleCallback?.(() => warmSearchIndex(), { timeout: 4000 });
    return () => { if (idle !== undefined) window.cancelIdleCallback?.(idle); };
  }, []);
  const wantsReferences = Boolean(q || referencesOnly) && !simulatedOnly;
  useEffect(() => {
    if (!wantsReferences) return;
    let active = true;
    void loadComponentReferences().then(() => { if (active) setReferenceStatus('ready'); }, () => {
      if (active) setReferenceStatus('failed');
    });
    return () => { active = false; };
  }, [wantsReferences, q]);
  const references = wantsReferences ? searchComponentReferences(q, activeCat) : [];
  // ranked search over every part (catalog/catalogSearch.ts); the catalog order when there is no query
  const search = useMemo(() => (q ? searchParts(q) : null), [q]);
  const matches = useMemo<PartSpec[]>(() => (search ? search.hits.map(({ kind }) => PARTS_CATALOG[kind]!) : hardwareParts)
    .filter((part) => !simulatedOnly || getPartCapabilities(part.kind).behavior), [search, simulatedOnly]);
  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const part of matches) counts.set(part.category, (counts.get(part.category) ?? 0) + 1);
    return counts;
  }, [matches]);
  const filteredParts = referencesOnly ? [] : matches.filter((part) => activeCat === 'All' || part.category === activeCat);
  const totalResults = filteredParts.length + references.length;
  const first = page * PARTS_PER_PAGE;
  const end = Math.min(first + PARTS_PER_PAGE, totalResults);
  const visibleParts = filteredParts.slice(first, end);
  const visibleReferences = references.slice(Math.max(0, first - filteredParts.length), Math.max(0, end - filteredParts.length));
  const categories = referencesOnly ? referenceCategories() : PART_CATEGORIES.filter((c) => c !== 'CAD Shapes');
  const resultsLabel = totalResults ? `${first + 1}–${end} of ${totalResults}` : 'No matching parts';
  const searchingSources = wantsReferences && referenceStatus === 'idle' && !filteredParts.length;

  const doneTasks = analysis.checklist.filter((t) => t.done).length;
  const totalTasks = analysis.checklist.length;

  return (
    <aside className="side-panel" aria-label="Parts library">
      <div className="tabs-bar" role="group" aria-label="Parts library panels">
        <button
          type="button"
          className={`tab-btn ${tab === 'parts' ? 'active' : ''}`}
          aria-pressed={tab === 'parts'}
          onClick={() => setTab('parts')}
        >
          Parts
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'shapes' ? 'active' : ''}`}
          aria-pressed={tab === 'shapes'}
          onClick={() => setTab('shapes')}
        >
          Shapes
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'tasks' ? 'active' : ''}`}
          aria-pressed={tab === 'tasks'}
          onClick={() => setTab('tasks')}
        >
          Tasks{' '}
          <span className={doneTasks === totalTasks ? 'pill pill-ok' : 'pill'}>
            {doneTasks}/{totalTasks}
          </span>
        </button>
      </div>

      {tab === 'parts' && (
        <div className="panel-scroll">
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            Click a component to add it, or drag it onto the 3D bench.
          </div>

          <input
            type="text"
            className="search-box"
            placeholder={`Search ${hardwareParts.length.toLocaleString('en-IN')} parts: LED, 10k, ESP32, HC-SR04`}
            aria-label="Search parts"
            value={query}
            onChange={(ev) => { setQuery(ev.target.value); setPage(0); }}
            onKeyDown={(ev) => { if (ev.key === 'Escape' && query) { ev.preventDefault(); setQuery(''); setPage(0); } }}
          />
          {search && !search.exact && !referencesOnly && filteredParts.length > 0 && (
            <div className="search-note" role="note">No part matches every word. Showing the closest parts.</div>
          )}

          <div className="tabs-bar" role="group" aria-label="Catalog view">
            <button type="button" className={`tab-btn ${!referencesOnly ? 'active' : ''}`} aria-pressed={!referencesOnly}
              onClick={() => { setReferencesOnly(false); setActiveCat('All'); setPage(0); }}>Workbench parts</button>
            <button type="button" className={`tab-btn ${referencesOnly ? 'active' : ''}`} aria-pressed={referencesOnly}
              onClick={() => { setReferencesOnly(true); setSimulatedOnly(false); setActiveCat('All'); setPage(0); }}>References</button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            <button
              type="button"
              className={`btn btn-sm ${activeCat === 'All' ? 'btn-accent' : ''}`}
              onClick={() => { setActiveCat('All'); setPage(0); }}
            >
              All {referencesOnly ? componentReferenceCount() : (q ? matches.length : hardwareParts.length)}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`btn btn-sm ${activeCat === cat ? 'btn-accent' : ''}`}
                onClick={() => { setActiveCat(cat); setPage(0); }}
              >
                {cat}
                {q && !referencesOnly && <span className="chip-count">{categoryCounts.get(cat) ?? 0}</span>}
              </button>
            ))}
          </div>

          {!referencesOnly && <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'var(--text-secondary)' }}>
            <input
              type="checkbox"
              checked={simulatedOnly}
              onChange={(ev) => { setSimulatedOnly(ev.target.checked); setPage(0); }}
            />
            Modeled behavior only
          </label>}
          {referencesOnly && <a className="part-meta" href="/licenses/digikey-kicad.md" target="_blank" rel="noreferrer">DigiKey KiCad data license</a>}
          {wantsReferences && referenceStatus === 'failed' && <div className="part-meta">Supplier references could not load. Change the search to retry.</div>}

          <div className="catalog-pagination">
            <button className="btn btn-sm" type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
            {searchingSources
              ? <LoadingState variant="inline" label="Loading references" />
              : <span role="status">{resultsLabel}</span>}
            <button className="btn btn-sm" type="button" disabled={end >= totalResults} onClick={() => setPage(page + 1)}>Next</button>
          </div>
          {visibleParts.map((part) => {
            const capabilities = getPartCapabilities(part.kind);
            return (
            <div
              key={part.kind}
              className="part-card"
              role="button"
              tabIndex={0}
              draggable
              onDragStart={(ev) => startPartDrag(ev, part.kind)}
              title="Click to add, or drag onto the bench"
              onClick={() => onAddPart(part.kind)}
              onKeyDown={(ev) => {
                if (ev.key !== 'Enter' && ev.key !== ' ') return;
                ev.preventDefault();
                if (!ev.repeat) onAddPart(part.kind);
              }}
            >
              <PartThumb kind={part.kind} alt={part.name} />
              <div className="part-card-top">
                <span>{part.name}</span>
                <Plus size={13} color="var(--accent)" />
              </div>
              <div className="part-meta">{part.description}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                <span className="pill" title={capabilities.behavior?.limit}>
                  {capabilities.label}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 600 }}>
                  {part.unitPriceUsd === null ? 'Price unknown' : formatInr(part.unitPriceUsd)} · {part.massGrams === null ? 'Mass unknown' : `${part.massGrams} g`}
                </span>
              </div>
            </div>
            );
          })}
          {visibleReferences.map((part) => (
            <article key={part.id} className="part-card">
              <div className="part-card-top">{part.name}</div>
              <span className="pill">Reference only</span>
              <div className="part-meta">{part.description}</div>
              <a className="part-meta" href={part.url} target="_blank" rel="noreferrer">{part.source}</a>
            </article>
          ))}
        </div>
      )}

      {tab === 'shapes' && (
        <div className="panel-scroll">
          <div className="budget-card">
            <div style={{ fontSize: 11, fontWeight: 700 }}>LIVE BUILD SUMMARY</div>
            <div className="budget-grid">
              <div className="metric-box">
                <div className="metric-label">{analysis.budget.unknownMassCount ? 'Known Mass' : 'Total Mass'}</div>
                <div className="metric-val">{analysis.budget.totalMassGrams} g</div>
              </div>
              <div className="metric-box">
                <div className="metric-label">{analysis.budget.unknownCostCount ? 'Known Cost Est.' : 'Est. Cost'}</div>
                <div className="metric-val">{formatInr(analysis.budget.totalCostUsd)}</div>
              </div>
              <div className="metric-box">
                <div className="metric-label">Est. Runtime</div>
                <div className="metric-val">
                  {analysis.budget.estimatedRuntimeMin !== null
                    ? `~${analysis.budget.estimatedRuntimeMin} min`
                    : analysis.budget.peakCurrentMa === null ? 'Load unknown' : '—'}
                </div>
              </div>
              <div className="metric-box">
                <div className="metric-label">{analysis.budget.unknownMassCount ? 'Known Mass CoM Offset' : 'CoM Offset'}</div>
                <div className="metric-val" style={{ fontSize: 11 }}>
                  {(analysis.budget.comCm[0] * 10).toFixed(0)}, {(analysis.budget.comCm[2] * 10).toFixed(0)} mm
                </div>
              </div>
            </div>
          </div>

          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            Add structural plates, anodized standoffs, and custom printable mounting blocks:
          </div>

          {shapeParts.map((part) => (
            <div
              key={part.kind}
              className="part-card"
              role="button"
              tabIndex={0}
              draggable
              onDragStart={(ev) => startPartDrag(ev, part.kind)}
              title="Click to add, or drag onto the bench"
              onClick={() => onAddPart(part.kind)}
              onKeyDown={(ev) => {
                if (ev.key !== 'Enter' && ev.key !== ' ') return;
                ev.preventDefault();
                if (!ev.repeat) onAddPart(part.kind);
              }}
            >
              <PartThumb kind={part.kind} alt={part.name} />
              <div className="part-card-top">
                <span>{part.name}</span>
                <Plus size={13} color="var(--accent)" />
              </div>
              <div className="part-meta">{part.description}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'tasks' && (
        <div className="panel-scroll">
          <div className="budget-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 11, fontWeight: 700 }}>BRINGUP CHECKLIST</span>
              <span className={doneTasks === totalTasks ? 'pill pill-ok' : 'pill pill-warn'}>
                {doneTasks} / {totalTasks} DONE
              </span>
            </div>
            <div className="part-meta">
              Updates live as you wire power, sensors, motor channels, and resolve circuit checks.
            </div>
          </div>

          {analysis.checklist.map((item) => (
            <div
              key={item.id}
              className="diag-card"
              style={{
                borderColor: item.done ? 'rgba(22,163,74,0.35)' : undefined,
                background: item.done ? 'rgba(22,163,74,0.06)' : undefined,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600 }}>
                {item.done ? (
                  <CheckCircle2 size={15} color="#16a34a" />
                ) : (
                  <Circle size={15} color="#94a3b8" />
                )}
                <span>{item.label}</span>
              </div>
              {!item.done && <div className="part-meta" style={{ paddingLeft: 22 }}>{item.hint}</div>}
            </div>
          ))}
        </div>
      )}
    </aside>
  );
}
