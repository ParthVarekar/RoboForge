import { resistanceOhms } from '../catalog/resistance';
import { getPinSpec } from '../catalog/partsCatalog';
import type { ComponentKind, StudioProject } from '../schema/projectSchema';
import { pinKey, type CircuitAnalysis } from './circuit';

export interface ResistorEdge {
  from: string;
  to: string;
  ohms: number;
}

const MAX_UNKNOWNS = 128;

/** Linear resistor solve with ideal fixed-voltage boundaries. Floating nodes have no result. */
export function solveResistiveDc(fixed: ReadonlyMap<string, number>, resistors: readonly ResistorEdge[]): Map<string, number> {
  for (const value of fixed.values()) if (!Number.isFinite(value)) throw new Error('Invalid fixed voltage.');
  const adjacent = new Map<string, Array<{ id: string; conductance: number }>>();
  const attach = (from: string, to: string, conductance: number) => {
    const neighbours = adjacent.get(from) ?? [];
    neighbours.push({ id: to, conductance });
    adjacent.set(from, neighbours);
  };
  for (const { from, to, ohms } of resistors) {
    if (!Number.isFinite(ohms) || ohms < 1 || ohms > 10_000_000) throw new Error('Unsupported resistance magnitude.');
    if (from === to) continue;
    attach(from, to, 1 / ohms);
    attach(to, from, 1 / ohms);
  }

  const reachable = new Set(fixed.keys());
  const visit = [...reachable];
  for (const node of visit) {
    for (const neighbour of adjacent.get(node) ?? []) {
      if (reachable.has(neighbour.id)) continue;
      reachable.add(neighbour.id);
      visit.push(neighbour.id);
    }
  }
  const unknown = visit.filter((node) => !fixed.has(node));
  if (unknown.length > MAX_UNKNOWNS) throw new Error('Resistive network exceeds the 128-node solve limit.');
  const indices = new Map(unknown.map((node, index) => [node, index]));
  const n = unknown.length;
  const coefficients = unknown.map((node, index) => {
    const row = Array<number>(n + 1).fill(0);
    for (const { id, conductance } of adjacent.get(node) ?? []) {
      row[index] = row[index]! + conductance;
      const neighbour = indices.get(id);
      if (neighbour === undefined) row[n] = row[n]! + conductance * fixed.get(id)!;
      else row[neighbour] = row[neighbour]! - conductance;
    }
    return row;
  });
  for (let column = 0; column < n; column += 1) {
    let pivot = column;
    for (let row = column + 1; row < n; row += 1) {
      if (Math.abs(coefficients[row]![column]!) > Math.abs(coefficients[pivot]![column]!)) pivot = row;
    }
    [coefficients[column], coefficients[pivot]] = [coefficients[pivot]!, coefficients[column]!];
    const leading = coefficients[column]!;
    const divisor = leading[column]!;
    if (Math.abs(divisor) < 1e-14) throw new Error('Resistive system is singular.');
    for (let i = column; i <= n; i += 1) leading[i] = leading[i]! / divisor;
    for (let i = 0; i < n; i += 1) {
      if (i === column) continue;
      const row = coefficients[i]!;
      const factor = row[column]!;
      for (let j = column; j <= n; j += 1) row[j] = row[j]! - factor * leading[j]!;
    }
  }
  const result = new Map(fixed);
  unknown.forEach((name, index) => result.set(name, coefficients[index]![n]!));
  return result;
}

interface NominalSupply {
  positive: string;
  return: string;
  input?: { pin: string; min: number; max: number };
}

const battery = { positive: 'BAT_POS', return: 'GND' };
const supplies: Partial<Record<ComponentKind, NominalSupply>> = {
  battery_2s: battery,
  battery_4aa: battery,
  battery_6s_lipo: battery,
  lm2596_buck: { positive: 'OUT_POS', return: 'OUT_NEG', input: { pin: 'IN_POS', min: 5.2, max: 35 } },
  esp32_devkit: { positive: '3V3', return: 'GND_L', input: { pin: 'VIN', min: 4.5, max: 5.8 } },
};

/** DC potentials for the chosen return domain. Relative potentials of isolated sources are unavailable. */
export function estimateProjectDc(
  project: Pick<StudioProject, 'components'>,
  analysis: CircuitAnalysis,
  referenceNetId: string,
): Map<string, number> {
  if (analysis.hasCriticalFault) throw new Error('Resolve critical circuit faults before estimating DC voltages.');
  if (!analysis.nets.some((net) => net.id === referenceNetId && net.isGround)) return new Map();
  const fixed = new Map([[referenceNetId, 0]]);
  const otherDomainNets = new Set<string>();
  const candidates = project.components.flatMap(({ id, kind }) => {
    const supply = supplies[kind];
    if (!supply) return [];
    const netFor = (pinId: string) => analysis.pinToNet.get(pinKey({ componentId: id, pinId }))?.id;
    const positive = netFor(supply.positive);
    const ground = netFor(supply.return);
    if (ground !== referenceNetId) {
      if (positive) otherDomainNets.add(positive);
      if (ground) otherDomainNets.add(ground);
      return [];
    }
    const voltage = getPinSpec(kind, supply.positive)?.nominalVoltage;
    if (!positive || voltage === undefined) return [];
    return [{ positive, voltage, supply, inputNet: supply.input ? netFor(supply.input.pin) : undefined }];
  });
  // Resolve ideal rails fed by a known rail in the same domain, independently of component order.
  let changed = true;
  while (changed) {
    changed = false;
    for (const { positive, voltage, supply, inputNet } of candidates) {
      if (supply.input) {
        const input = inputNet ? fixed.get(inputNet) : undefined;
        if (input === undefined || input < supply.input.min || input > supply.input.max || input <= voltage) continue;
      }
      const current = fixed.get(positive);
      if (current !== undefined) {
        if (current !== voltage) throw new Error('Conflicting ideal sources on the same net.');
        continue;
      }
      fixed.set(positive, voltage);
      changed = true;
    }
  }
  const resistors = project.components.flatMap((part) => {
    const ohms = resistanceOhms(part);
    if (ohms === undefined) return [];
    const from = analysis.pinToNet.get(pinKey({ componentId: part.id, pinId: 'A' }));
    const to = analysis.pinToNet.get(pinKey({ componentId: part.id, pinId: 'B' }));
    return from && to ? [{ from: from.id, to: to.id, ohms }] : [];
  });
  const values = solveResistiveDc(fixed, resistors);
  if ([...otherDomainNets].some((id) => values.has(id))) {
    throw new Error('This estimate cannot combine different return domains.');
  }
  return values;
}
