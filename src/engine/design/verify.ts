import { parseStudioProject } from '../../schema/projectSchema';
import { analyzeCircuit, type CircuitAnalysis } from '../circuit';
import { transpileArduinoSketch } from '../sketchTranspiler';
import type { AssembledBuild } from './assemble';
import type { BuildPlan } from './plan';

export function verifyDesign(build: AssembledBuild, plan: BuildPlan, currentAnalysis?: CircuitAnalysis): string[] {
  const problems: string[] = [];
  try {
    parseStudioProject(build.project);
  } catch (error) {
    return [error instanceof Error ? error.message : 'Project validation failed.'];
  }
  const analysis = currentAnalysis ?? analyzeCircuit(build.project);
  for (const item of analysis.diagnostics) {
    if (item.severity === 'critical' || item.severity === 'error') problems.push(item.title);
  }
  if (build.project.code.trim()) {
    const sketch = transpileArduinoSketch(build.project.code);
    if (!sketch.ok) problems.push(sketch.message);
  }
  const required = new Map<string, number>();
  for (const { kind, qty } of plan.parts) required.set(kind, (required.get(kind) ?? 0) + qty);
  for (const [kind, qty] of required) {
    const actual = build.project.components.filter((part) => part.kind === kind).length;
    if (actual < qty) problems.push(`Requested ${qty} × ${kind}, assembled ${actual}. Revise the plan to resolve this requirement.`);
  }
  return problems;
}
