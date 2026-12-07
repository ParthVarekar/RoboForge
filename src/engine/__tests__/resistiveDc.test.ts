import { describe, expect, it } from 'vitest';
import { createPresetProject } from '../../catalog/presets';
import { analyzeCircuit, pinKey } from '../circuit';
import { estimateProjectDc, solveResistiveDc } from '../resistiveDc';

describe('resistive DC estimates', () => {
  it('matches the voltage divider ratio and Kirchhoff current balance', () => {
    const fixed = new Map([['supply', 5], ['ground', 0]]);
    const result = solveResistiveDc(fixed, [
      { from: 'supply', to: 'sense', ohms: 10_000 },
      { from: 'sense', to: 'ground', ohms: 20_000 },
      { from: 'sense', to: 'ground', ohms: 20_000 },
    ]);
    expect(result.get('sense')).toBeCloseTo(2.5, 10);
    expect((5 - result.get('sense')!) / 10_000).toBeCloseTo(result.get('sense')! / 10_000, 12);
  });

  it('keeps floating nets unavailable and rejects invalid resistance', () => {
    const fixed = new Map([['ground', 0]]);
    expect(solveResistiveDc(fixed, [{ from: 'unpowered-a', to: 'unpowered-b', ohms: 1_000 }]).has('unpowered-a')).toBe(false);
    expect(() => solveResistiveDc(fixed, [{ from: 'a', to: 'b', ohms: 0 }])).toThrow('Unsupported resistance');
  });

  it('checks the actual ECHO divider values without changing stable part IDs', () => {
    const project = createPresetProject('roboforge_rover');
    const echoDividerIds = project.wires.filter(({ from, to }) => from.pinId === 'ECHO' || to.pinId === 'ECHO')
      .flatMap(({ from, to }) => [from.componentId, to.componentId]);
    const series = project.components.find((part) => part.kind === 'resistor_10k' && echoDividerIds.includes(part.id));
    expect(series).toBeDefined();
    expect(analyzeCircuit(project).diagnostics.some(({ id }) => id.startsWith('us-divider-high-'))).toBe(false);
    series!.parameters = { resistanceOhms: 1_000 };
    expect(analyzeCircuit(project).diagnostics.some(({ id }) => id.startsWith('us-divider-high-'))).toBe(true);
  });

  it('keeps separate battery returns isolated from the ESP32 ADC reference', () => {
    const project = createPresetProject('actuator_lab');
    project.components.push({ id: 'isolated', label: 'Isolated AA pack', kind: 'battery_4aa', position: [15, 0, 0], rotationY: 0 });
    const analysis = analyzeCircuit(project);
    const node = (componentId: string, pinId: string) => analysis.pinToNet.get(pinKey({ componentId, pinId }))!.id;
    const espReturn = node('esp32_1', 'GND_L');
    const aaReturn = node('isolated', 'GND');
    const active = estimateProjectDc(project, analysis, espReturn);
    expect(active.get(node('bat_1', 'BAT_POS'))).toBeCloseTo(7.4);
    expect(active.get(node('buck_1', 'OUT_POS'))).toBeCloseTo(5.2);
    expect(active.get(node('esp32_1', '3V3'))).toBeCloseTo(3.3);
    expect(active.get(node('isolated', 'BAT_POS'))).toBeUndefined();
    expect(active.get(aaReturn)).toBeUndefined();

    const isolated = estimateProjectDc(project, analysis, aaReturn);
    expect(isolated.get(node('isolated', 'BAT_POS'))).toBeCloseTo(4.8);
    expect(isolated.get(node('esp32_1', '3V3'))).toBeUndefined();

    const pullUp = project.wires.find(({ id }) => id === 'a23')!;
    pullUp.to = { componentId: 'isolated', pinId: 'BAT_POS' };
    const combined = analyzeCircuit(project);
    const combinedReturn = combined.pinToNet.get(pinKey({ componentId: 'esp32_1', pinId: 'GND_L' }))!.id;
    expect(() => estimateProjectDc(project, combined, combinedReturn)).toThrow('different return domains');
  });

  it('gets neither buck nor MCU rails from a converter with no input', () => {
    const project = createPresetProject('actuator_lab');
    project.wires = project.wires.filter(({ id }) => id !== 'a1');
    const analysis = analyzeCircuit(project);
    const node = (componentId: string, pinId: string) => analysis.pinToNet.get(pinKey({ componentId, pinId }))!.id;
    const estimates = estimateProjectDc(project, analysis, node('esp32_1', 'GND_L'));
    expect(estimates.get(node('buck_1', 'OUT_POS'))).toBeUndefined();
    expect(estimates.get(node('esp32_1', '3V3'))).toBeUndefined();
  });
});
