import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { createPresetProject } from '../../catalog/presets';
import { buildWireGroup } from '../../viewport/wireGeometry';
import { disposeObject } from '../../viewport/kit/pbr';
import { analyzeCircuit, makeWireMetric } from '../circuit';
import { bomCsv, projectBom, projectNetlist, scopeCsv } from '../projectExports';

describe('project and measurement exports', () => {
  it('measures the rendered cable centerline through both terminal positions', () => {
    const cable = buildWireGroup([[1, 0, 0], [9, 0, 0]], new Vector3(0, 0, 0), new Vector3(10, 0, 0), {
      wireId: 'cable', color: '#000', selected: false, isPower: false, isEscPhase: false,
    });
    try {
      expect(cable.userData.routedLengthMm).toBeCloseTo(100);
      expect(makeWireMetric('cable', cable.userData.routedLengthMm, 'rendered')).toMatchObject({ basis: 'rendered', routedMm: 100, cutMm: 130 });
    } finally {
      disposeObject(cable);
    }
  });

  it('keeps a custom resistor value on its own BOM row with unknown pricing', () => {
    const project = createPresetProject('roboforge_rover');
    const resistor = project.components.find(({ kind }) => kind === 'resistor_10k')!;
    resistor.parameters = { resistanceOhms: 6_800 };
    const row = projectBom(project).find(({ rfId }) => rfId.endsWith(':6800ohm'));
    expect(row).toMatchObject({ qty: 1, unitUsd: null });
    expect(projectBom(project).reduce((sum, item) => sum + item.qty, 0)).toBe(project.components.length);
    expect(bomCsv(project)).toContain('price_observed_on');
  });

  it('exports the actual project graph and timestamped scope samples', () => {
    const project = createPresetProject('roboforge_rover');
    const analysis = analyzeCircuit(project);
    const exported = JSON.parse(projectNetlist(project, analysis));
    expect(exported.wires).toHaveLength(project.wires.length);
    expect(exported.nets).toHaveLength(analysis.nets.length);
    expect(scopeCsv([{ timeMs: 42, pwm25: 180, pwm27: 0, distCm: 85, yawDeg: -12 }]).split('\n')[1]).toBe('42,180,0,85,-12');
  });
});
