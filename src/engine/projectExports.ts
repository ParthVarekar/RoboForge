import { getPartSpec, type PartSpec } from '../catalog/partsCatalog';
import { canEditResistance, nominalResistance } from '../catalog/resistance';
import type { CircuitAnalysis } from './circuit';
import type { SignalSample } from './runtime';
import type { StudioProject } from '../schema/projectSchema';

function csvText(text: string): string {
  const literal = /^[=+\-@\t\r]/.test(text.trimStart()) ? `'${text}` : text;
  return `"${literal.replaceAll('"', '""')}"`;
}

export function projectBom(project: Pick<StudioProject, 'components'>) {
  const counts = new Map<string, { name: string; qty: number; massG: number | null; unitUsd: number | null; rfId: string; source: PartSpec['variantSource'] }>();
  for (const part of project.components) {
    const spec = getPartSpec(part.kind);
    const custom = canEditResistance(part.kind) ? part.parameters?.resistanceOhms : undefined;
    const variant = custom !== undefined && custom !== nominalResistance(part.kind) ? custom : undefined;
    const id = variant === undefined ? spec.roboforgePartId : `${spec.roboforgePartId}:${variant}ohm`;
    const existing = counts.get(id);
    if (existing) existing.qty += 1;
    else counts.set(id, {
      name: variant === undefined ? spec.name : `Resistor · ${variant.toLocaleString('en-US')} Ω · ${spec.shortName} footprint`,
      qty: 1,
      massG: spec.massGrams,
      unitUsd: variant === undefined ? spec.unitPriceUsd : null,
      source: variant === undefined ? spec.variantSource : undefined,
      rfId: id,
    });
  }
  return [...counts.values()];
}

export function bomCsv(project: Pick<StudioProject, 'components'>): string {
  const headers = 'part,quantity,variant_id,unit_mass_g,catalog_unit_estimate_usd,price_observed_on,revision,datasheet';
  return [headers, ...projectBom(project).map(({ name, qty, massG, unitUsd, rfId, source }) =>
    [csvText(name), qty, csvText(rfId), massG, unitUsd?.toFixed(2) ?? '', '', csvText(source?.revision ?? ''), csvText(source?.datasheet ?? '')].join(','))].join('\n') + '\n';
}

export function projectNetlist(project: StudioProject, analysis: CircuitAnalysis): string {
  return JSON.stringify({
    schema: 'roboforge-netlist/v1',
    projectName: project.name,
    components: project.components.map(({ id, kind, label, parameters }) => ({ id, kind, label, parameters })),
    nets: analysis.nets.map(({ id, pins }) => ({ id, endpoints: pins.map(({ componentId, pinId }) => ({ componentId, pinId })) })),
    wires: project.wires.map(({ id, from, to }) => ({ id, from, to, measurement: analysis.wireMetrics.get(id) })),
    diagnostics: analysis.diagnostics.map(({ id, severity, title, componentIds }) => ({ id, severity, title, componentIds })),
    limits: 'Logical connectivity and available route estimates. Board placement and sketch stay in the Studio project export.',
  }, null, 2) + '\n';
}

export function scopeCsv(samples: readonly SignalSample[]): string {
  return ['time_ms,pwm_gpio25,pwm_gpio27,ultrasonic_cm,yaw_degrees', ...samples.map((sample) =>
    [sample.timeMs, sample.pwm25, sample.pwm27, sample.distCm, sample.yawDeg].join(','))].join('\n') + '\n';
}
