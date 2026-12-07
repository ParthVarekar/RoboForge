import { describe, expect, it } from 'vitest';
import { createPresetProject, STUDIO_PRESETS } from '../../catalog/presets';
import { MAX_PROJECT_FILE_BYTES, parseStudioProject, parseStudioProjectFile, resolveArenaConfig, serializeStudioProject } from '../../schema/projectSchema';

describe('project file validation', () => {
  it.each(STUDIO_PRESETS.map(({ id }) => id))('round trips the v1 preset %s', (id) => {
    const preset = createPresetProject(id);
    expect(parseStudioProjectFile(serializeStudioProject(preset))).toEqual(preset);
  });

  it('rejects duplicate node IDs and missing or unknown wire endpoints', () => {
    const project = createPresetProject('display_lab');
    const part = project.components[0]!;
    const wire = project.wires[0]!;
    expect(() => parseStudioProject({ ...project, components: [...project.components, part] })).toThrow('Duplicate component ID');
    expect(() => parseStudioProject({ ...project, wires: [{ ...wire, from: { ...wire.from, componentId: 'missing' } }] })).toThrow('missing component');
    expect(() => parseStudioProject({ ...project, wires: [{ ...wire, from: { ...wire.from, pinId: 'unknown' } }] })).toThrow('unknown pin');
  });

  it('rejects self wires, reversed duplicates and a second jumper on a header', () => {
    const project = createPresetProject('display_lab');
    const wire = project.wires.find(({ to }) => to.componentId === 'esp32_1')!;
    const self = { ...wire, to: wire.from };
    const reversed = { ...wire, id: 'reversed', from: wire.to, to: wire.from };
    const shared = { ...wire, id: 'shared', from: { componentId: 'sp_sda', pinId: 'J' } };
    expect(() => parseStudioProject({ ...project, wires: [self] })).toThrow('connects a pin to itself');
    expect(() => parseStudioProject({ ...project, wires: [wire, reversed] })).toThrow('duplicates another connection');
    expect(() => parseStudioProject({ ...project, wires: [wire, shared] })).toThrow('jumper capacity');
  });

  it('checks finite transforms, arena bounds, invalid keys, malformed JSON and UTF-8 byte limits', () => {
    const project = createPresetProject('display_lab');
    const part = project.components[0]!;
    expect(() => parseStudioProject({ ...project, components: [{ ...part, position: [Infinity, 0, 0] }] })).toThrow('components.0.position.0');
    expect(() => parseStudioProject({ ...project, arena: { ...resolveArenaConfig(project), widthM: 99 } })).toThrow('arena.widthM');
    expect(() => parseStudioProjectFile('{"__proto__":{}}')).toThrow('invalid object key');
    expect(() => parseStudioProjectFile('{')).toThrow('malformed JSON');
    expect(() => parseStudioProjectFile('é'.repeat(MAX_PROJECT_FILE_BYTES / 2 + 1))).toThrow('file limit');
  });
});
