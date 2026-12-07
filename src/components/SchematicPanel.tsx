import { useMemo, useState } from 'react';
import { pinKey, type CircuitAnalysis } from '../engine/circuit';
import { estimateProjectDc } from '../engine/resistiveDc';
import type { StudioProject } from '../schema/projectSchema';

export function SchematicPanel({ project, analysis, onSelectComponent, onSelectWire }: {
  project: StudioProject;
  analysis: CircuitAnalysis;
  onSelectComponent: (id: string) => void;
  onSelectWire: (id: string) => void;
}) {
  const [selectedNet, setSelectedNet] = useState('');
  const [reference, setReference] = useState('');
  const indexed = useMemo(() => new Map(project.components.map((part) => [part.id, part])), [project.components]);
  const wiresByNet = useMemo(() => {
    const result = new Map<string, StudioProject['wires']>();
    for (const wire of project.wires) {
      const net = analysis.pinToNet.get(pinKey(wire.from));
      if (!net) continue;
      const list = result.get(net.id) ?? [];
      list.push(wire);
      result.set(net.id, list);
    }
    return result;
  }, [project.wires, analysis.pinToNet]);

  const connected = analysis.nets.filter((net) => net.pins.length > 1);
  const net = connected.find(({ id }) => id === selectedNet) ?? connected[0];
  const references = analysis.nets.filter((item) => item.isGround);
  const ground = references.find(({ id }) => id === reference) ?? references.find(({ pins }) => pins.length > 1) ?? references[0];
  const referenceNetId = ground?.id;
  const estimate = useMemo(() => {
    try {
      return { values: referenceNetId ? estimateProjectDc(project, analysis, referenceNetId) : new Map<string, number>(), error: '' };
    } catch (error) {
      return { values: new Map<string, number>(), error: error instanceof Error ? error.message : 'DC estimate unavailable.' };
    }
  }, [project, analysis, referenceNetId]);
  const potential = net ? estimate.values.get(net.id) : undefined;

  return (
    <div className="panel-scroll">
      <div className="budget-card">
        <h2>Connected nets</h2>
        {net ? (
          <label className="num-field">Net
            <select className="select-input" value={net.id} onChange={(event) => setSelectedNet(event.target.value)}>
              {connected.map(({ id, pins }) => <option key={id} value={id}>{id} · {pins.length} pins</option>)}
            </select>
          </label>
        ) : <p>Connect two pins to show a net.</p>}
        {net && (
          <>
            <ul className="net-endpoints">
              {net.pins.map((pin) => (
                <li key={pinKey(pin)}>
                  <button className="btn btn-sm" type="button" onClick={() => onSelectComponent(pin.componentId)}>
                    {indexed.get(pin.componentId)?.label} <strong>{pin.pinId}</strong>
                  </button>
                </li>
              ))}
            </ul>
            <ul className="net-endpoints" aria-label="Physical wires in selected net">
              {wiresByNet.get(net.id)?.map((wire) => (
                <li key={wire.id}><button className="btn btn-sm" type="button" onClick={() => onSelectWire(wire.id)}>
                  {wire.from.pinId} → {wire.to.pinId}
                </button></li>
              ))}
            </ul>
          </>
        )}
      </div>
      {net && (
        <div className="budget-card">
          <h2>Nominal DC voltage</h2>
          {ground && (
            <label className="num-field">Reference ground
              <select className="select-input" value={ground.id} onChange={(event) => setReference(event.target.value)}>
                {references.map(({ id }) => <option key={id} value={id}>{id}</option>)}
              </select>
            </label>
          )}
          <output>{potential === undefined ? 'Unavailable' : `${potential.toFixed(3)} V`}</output>
          <p className="part-meta">{estimate.error || 'Ideal resistors and supported rails on the selected return. Other power domains and transient effects are outside this estimate.'}</p>
        </div>
      )}
    </div>
  );
}
