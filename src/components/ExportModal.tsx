import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import type { CircuitAnalysis } from '../engine/circuit';
import { buildRoboForgeBridgeSpec } from '../engine/roboforgeExport';
import { serializeStudioProject, type StudioProject } from '../schema/projectSchema';
import { formatInr } from '../engine/currency';
import { bomCsv, projectBom, projectNetlist } from '../engine/projectExports';
import { downloadText } from './download';

export interface ExportModalProps {
  project: StudioProject;
  analysis: CircuitAnalysis;
  onClose: () => void;
}

/**
 * "Build it for real" manufacturing sheet & RoboForge export modal displaying:
 * 1) Full BOM with estimated unit/total costs & Wire Harness Cut-List (routed + cut lengths in mm)
 * 2) RoboForge Bridge Spec JSON (`simlab/` + `/rover`)
 * 3) Complete Studio Project JSON.
 */
export function ExportModal({ project, analysis, onClose }: ExportModalProps): React.ReactElement {
  const [tab, setTab] = useState<'build' | 'bridge' | 'project'>('build');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  const bomRows = projectBom(project);

  const totalWireMm = [...analysis.wireMetrics.values()].reduce((acc, m) => acc + m.cutMm, 0);

  const jsonPayload =
    tab === 'bridge'
      ? analysis.budget.unknownMassCount ? null : JSON.stringify(buildRoboForgeBridgeSpec(project, analysis), null, 2)
      : serializeStudioProject(project);

  const handleCopy = async () => {
    if (jsonPayload === null) return;
    setCopyError(false);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(jsonPayload);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      const ta = document.createElement('textarea');
      ta.value = jsonPayload;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      (dialog.current ?? document.body).appendChild(ta);
      ta.select();
      const done = document.execCommand('copy');
      ta.remove();
      if (!done) {
        setCopyError(true);
        return;
      }
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    if (jsonPayload === null) return;
    const name = tab === 'bridge' ? 'roboforge-bridge-spec.json' : `${project.name.toLowerCase().replace(/\W+/g, '_')}.studio.json`;
    downloadText(name, jsonPayload, 'application/json');
  };

  return (
    <dialog ref={dialog} className="modal-box export-dialog" aria-labelledby="project-export-title" onCancel={onClose}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '10px 14px',
            borderBottom: '1px solid var(--border)',
            fontWeight: 700,
          }}
        >
          <span id="project-export-title">Build package</span>
          <button type="button" className="btn btn-sm" onClick={onClose}>
            <X size={13} /> Close
          </button>
        </div>

        <div className="export-formats">
          <button className="btn btn-sm" type="button" onClick={() => downloadText('roboforge-bom.csv', bomCsv(project), 'text/csv')}>Download BOM CSV</button>
          <button className="btn btn-sm" type="button" onClick={() => downloadText('roboforge-netlist.json', projectNetlist(project, analysis), 'application/json')}>Download netlist</button>
          <button className="btn btn-sm" type="button" disabled={!project.code.trim()} onClick={() => downloadText('roboforge-sketch.ino', project.code, 'text/plain')}>Download sketch</button>
        </div>

        <div className="tabs-bar">
          <button
            type="button"
            className={`tab-btn ${tab === 'build' ? 'active' : ''}`}
            onClick={() => setTab('build')}
          >
            BOM &amp; Wire Cut-List
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'bridge' ? 'active' : ''}`}
            onClick={() => setTab('bridge')}
          >
            RoboForge Bridge Spec
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'project' ? 'active' : ''}`}
            onClick={() => setTab('project')}
          >
            Project JSON
          </button>
        </div>

        {tab === 'build' ? (
          <div className="panel-scroll" style={{ maxHeight: '62vh' }}>
            <div className="budget-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
              <div className="metric-box">
                <div className="metric-label">{analysis.budget.unknownMassCount ? 'Known Mass' : 'Total Mass'}</div>
                <div className="metric-val">{analysis.budget.totalMassGrams} g</div>
              </div>
              <div className="metric-box">
                <div className="metric-label">{analysis.budget.unknownCostCount ? 'Known Parts Cost Est.' : 'Est. Parts Cost'}</div>
                <div className="metric-val">{formatInr(analysis.budget.totalCostUsd)}</div>
              </div>
              <div className="metric-box">
                <div className="metric-label">Total Wire Cut</div>
                <div className="metric-val">{(totalWireMm / 1000).toFixed(2)} m</div>
              </div>
              <div className="metric-box">
                <div className="metric-label">Est. Runtime</div>
                <div className="metric-val">
                  {analysis.budget.estimatedRuntimeMin !== null
                    ? `~${analysis.budget.estimatedRuntimeMin} min`
                    : analysis.budget.peakCurrentMa === null ? 'Load unknown' : '—'}
                </div>
              </div>
            </div>

            <div style={{ fontWeight: 700, fontSize: 12, marginTop: 4 }}>
              1. Bill of Materials ({project.components.length} items)
            </div>
            <table className="bom-table">
              <thead>
                <tr>
                  <th>Part</th>
                  <th>Qty</th>
                  <th>Mass</th>
                  <th>Est. Unit</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {bomRows.map((row) => (
                  <tr key={row.rfId}>
                    <td>
                      {row.name}
                      {row.source && <div><a href={row.source.datasheet} target="_blank" rel="noreferrer">{row.source.revision} datasheet</a></div>}
                    </td>
                    <td>{row.qty}</td>
                    <td>{row.massG === null ? 'Unknown' : `${row.massG * row.qty} g`}</td>
                    <td>{row.unitUsd === null ? 'Unknown' : formatInr(row.unitUsd)}</td>
                    <td style={{ fontWeight: 600 }}>{row.unitUsd === null ? 'Unknown' : formatInr(row.unitUsd * row.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ fontWeight: 700, fontSize: 12, marginTop: 8 }}>
              2. Wire Harness Cut-List ({project.wires.length} cables, includes +30 mm strip slack)
            </div>
            <table className="bom-table">
              <thead>
                <tr>
                  <th>Color</th>
                  <th>From Pin</th>
                  <th>To Pin</th>
                  <th>Routed</th>
                  <th>Cut Length</th>
                </tr>
              </thead>
              <tbody>
                {project.wires.map((w) => {
                  const m = analysis.wireMetrics.get(w.id);
                  return (
                    <tr key={w.id}>
                      <td>
                        <span
                          style={{
                            display: 'inline-block',
                            width: 12,
                            height: 12,
                            borderRadius: 3,
                            background: w.color,
                            border: '1px solid var(--border-strong)',
                          }}
                        />
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>
                        {w.from.componentId}.{w.from.pinId}
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>
                        {w.to.componentId}.{w.to.pinId}
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{m?.routedMm ?? '—'} mm{m?.basis === 'estimate' ? ' (estimated)' : ''}</td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                        {m?.cutMm ?? 0} mm
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="part-meta" style={{ marginTop: 4 }}>
              All masses, prices, wire lengths, and runtimes are datasheet estimates from the simulated bench.
              Verify continuity and polarity on physical hardware before applying battery power.
            </div>
          </div>
        ) : (
          jsonPayload === null
            ? <p role="status">Bridge v1 requires a documented mass for every part. Project JSON and netlist exports include this build.</p>
            : <pre className="modal-pre">{jsonPayload}</pre>
        )}

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
            padding: '10px 14px',
            borderTop: '1px solid var(--border)',
          }}
        >
          {tab !== 'build' && jsonPayload !== null && (
            <>
              <button type="button" className="btn" onClick={handleCopy}>
                {copied ? <Check size={14} color="#16a34a" /> : <Copy size={14} />}
                {copied ? 'Copied' : 'Copy JSON'}
              </button>
              {copyError && <span role="alert">Clipboard unavailable. Download the JSON or select and copy the text.</span>}
              <button type="button" className="btn btn-run" onClick={handleDownload}>
                <Download size={14} /> Download JSON
              </button>
            </>
          )}
          {tab === 'build' && (
            <button type="button" className="btn btn-accent" onClick={() => setTab('bridge')}>
              View RoboForge Bridge JSON →
            </button>
          )}
        </div>
    </dialog>
  );
}
