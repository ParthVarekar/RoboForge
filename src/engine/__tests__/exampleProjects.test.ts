import { describe, expect, it } from 'vitest';
import { EXAMPLE_PROJECTS } from '../../catalog/exampleProjects';
import { getPartSpec, PARTS_CATALOG } from '../../catalog/partsCatalog';
import { createPresetProject, STUDIO_PRESETS } from '../../catalog/presets';
import { parseStudioProject } from '../../schema/projectSchema';
import { assemble } from '../design/assemble';
import { offlineTurn } from '../design/offline';
import { verifyDesign } from '../design/verify';

describe('example projects (homepage and empty workspace)', () => {
  it.each(EXAMPLE_PROJECTS.map((example) => [example.title, example] as const))('%s plans a build with every part wired', (_title, example) => {
    const { plan } = offlineTurn(example.prompt, null);
    expect(plan, example.prompt).not.toBeNull();
    expect(plan!.platform).not.toBe('layout');
    const build = assemble(plan!);
    expect(verifyDesign(build, plan!)).toEqual([]);
    // only parts without pins (a frame, a chassis) may be left without wires
    const wired = new Set(build.project.wires.flatMap((w) => [w.from.componentId, w.to.componentId]));
    const unwired = build.project.components.filter((c) => !wired.has(c.id) && getPartSpec(c.kind).pins.length > 0).map((c) => c.kind);
    expect(unwired, example.prompt).toEqual([]);
    expect(build.notes.join(' ')).not.toMatch(/staged/i);
    expect(build.project.code.trim().length).toBeGreaterThan(0);
  });

  it('has unique ids and prompts', () => {
    expect(new Set(EXAMPLE_PROJECTS.map((e) => e.id)).size).toBe(EXAMPLE_PROJECTS.length);
    expect(new Set(EXAMPLE_PROJECTS.map((e) => e.prompt)).size).toBe(EXAMPLE_PROJECTS.length);
  });

  it('backs the homepage claim of over 6,600 parts', () => {
    expect(Object.keys(PARTS_CATALOG).length).toBeGreaterThan(6600);
  });
});

describe('empty workspace', () => {
  it('is a valid project with nothing on the bench and no sketch', () => {
    const project = parseStudioProject(createPresetProject('empty'));
    expect(project.components).toEqual([]);
    expect(project.wires).toEqual([]);
    expect(project.code).toBe('');
  });

  it('is what an unknown preset id opens', () => {
    expect(STUDIO_PRESETS[0]!.id).toBe('empty');
    expect(createPresetProject('no_such_preset').components).toEqual([]);
  });
});
