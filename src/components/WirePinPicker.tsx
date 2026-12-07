import { useState } from 'react';
import { getPartSpec } from '../catalog/partsCatalog';
import type { ComponentInstance, WirePinRef } from '../schema/projectSchema';

const empty: WirePinRef = { componentId: '', pinId: '' };

function Pins({ name, parts, value, onChange }: {
  name: string;
  parts: ComponentInstance[];
  value: WirePinRef;
  onChange: (value: WirePinRef) => void;
}) {
  const part = parts.find(({ id }) => id === value.componentId);
  const pins = part ? getPartSpec(part.kind).pins : [];
  return (
    <fieldset className="wire-pin-fields">
      <legend>{name}</legend>
      <label>Part <select aria-label={`${name} part`} value={part?.id ?? ''} onChange={(event) => onChange({ componentId: event.target.value, pinId: '' })}>
        <option value="">Choose a part</option>
        {parts.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
      </select></label>
      <label>Pin <select aria-label={`${name} pin`} disabled={!part} value={value.pinId} onChange={(event) => onChange({ ...value, pinId: event.target.value })}>
        <option value="">Choose a pin</option>
        {pins.map(({ id, label }) => <option key={id} value={id}>{label}{label === id ? '' : ` (${id})`}</option>)}
      </select></label>
    </fieldset>
  );
}

export function WirePinPicker({ components, onConnect }: {
  components: ComponentInstance[];
  onConnect: (from: WirePinRef, to: WirePinRef) => string | null;
}) {
  const [from, setFrom] = useState(empty);
  const [to, setTo] = useState(empty);
  const [message, setMessage] = useState('');
  const parts = components.filter(({ kind }) => getPartSpec(kind).pins.length > 0);
  return (
    <details className="budget-card">
      <summary>Wire by pin</summary>
      <form onSubmit={(event) => {
        event.preventDefault();
        const error = onConnect(from, to);
        setMessage(error ?? 'Wire added.');
        if (!error) {
          setFrom(empty);
          setTo(empty);
        }
      }}>
        <Pins name="From" parts={parts} value={from} onChange={setFrom} />
        <Pins name="To" parts={parts} value={to} onChange={setTo} />
        <button type="submit" className="btn" disabled={!from.pinId || !to.pinId}>Connect pins</button>
        <p role="status">{message}</p>
      </form>
    </details>
  );
}
