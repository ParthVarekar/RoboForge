import type React from 'react';
import {
  Box,
  Circle,
  Columns3,
  Copy,
  Cylinder,
  Flag,
  Layers,
  MousePointer2,
  Package,
  PenTool,
  RotateCw,
  Trash2,
  Trees,
  Triangle,
  Warehouse,
} from 'lucide-react';
import { ARENA_WORLD_ORDER, getArenaWorld } from '../catalog/arenaWorlds';
import type { ArenaEnvironment, ArenaObstacleKind } from '../schema/projectSchema';
import type { ArenaEditTool } from '../viewport/ArenaScene';

export interface ArenaBuilderStripProps {
  activeEnv: ArenaEnvironment;
  editTool: ArenaEditTool;
  hasSelection: boolean;
  onApplyTemplate: (env: ArenaEnvironment) => void;
  onSelectEditTool: (tool: ArenaEditTool) => void;
  onRotateSelected: () => void;
  onDuplicateSelected: () => void;
  onDeleteSelected: () => void;
}

const ELEMENT_BUTTONS: Array<{ kind: ArenaObstacleKind; label: string; icon: React.ReactElement }> = [
  { kind: 'wall', label: 'Wall', icon: <Warehouse size={14} /> },
  { kind: 'gate', label: 'Gate', icon: <Flag size={14} /> },
  { kind: 'cone', label: 'Cone', icon: <Triangle size={14} /> },
  { kind: 'box', label: 'Crate', icon: <Box size={14} /> },
  { kind: 'shelf', label: 'Racking', icon: <Layers size={14} /> },
  { kind: 'cylinder', label: 'Barrel', icon: <Cylinder size={14} /> },
  { kind: 'sphere', label: 'Rock', icon: <Circle size={14} /> },
  { kind: 'pillar', label: 'Pole', icon: <Columns3 size={14} /> },
  { kind: 'tree', label: 'Tree', icon: <Trees size={14} /> },
  { kind: 'bag', label: 'Bag', icon: <Package size={14} /> },
];

/**
 * The arena tool strip: pick the test world, draw walls, place elements, and rotate, copy or delete the selection.
 */
export function ArenaBuilderStrip({
  activeEnv,
  editTool,
  hasSelection,
  onApplyTemplate,
  onSelectEditTool,
  onRotateSelected,
  onDuplicateSelected,
  onDeleteSelected,
}: ArenaBuilderStripProps): React.ReactElement {
  return (
    <div className="cad-strip" aria-label="Arena Environment Builder">
      <label className="arena-world-picker" title={getArenaWorld(activeEnv).purpose}>
        <span>World</span>
        <select value={activeEnv} onChange={(ev) => onApplyTemplate(ev.target.value as ArenaEnvironment)}>
          {ARENA_WORLD_ORDER.map((id) => (
            <option key={id} value={id}>{getArenaWorld(id).name}</option>
          ))}
        </select>
      </label>

      <div className="cad-divider" />

      <button
        type="button"
        className={`cad-tool-btn ${editTool === 'select' ? 'active' : ''}`}
        title="Select and drag obstacles in the 3D Arena"
        onClick={() => onSelectEditTool('select')}
      >
        <MousePointer2 size={14} />
        <span>Select</span>
      </button>
      <button
        type="button"
        className={`cad-tool-btn ${editTool === 'draw_wall' ? 'active' : ''}`}
        title="Click start and end points on the floor to draw a custom wall"
        onClick={() => onSelectEditTool('draw_wall')}
      >
        <PenTool size={14} />
        <span>Draw Wall</span>
      </button>

      <div className="cad-divider" />

      {ELEMENT_BUTTONS.map((item) => (
        <button
          key={item.kind}
          type="button"
          className={`cad-tool-btn ${editTool === item.kind ? 'active' : ''}`}
          title={`Click floor in 3D Arena to place a ${item.label}`}
          onClick={() => onSelectEditTool(editTool === item.kind ? 'select' : item.kind)}
        >
          {item.icon}
          <span>{item.label}</span>
        </button>
      ))}

      <div className="cad-divider" />

      <button
        type="button"
        className="cad-tool-btn"
        disabled={!hasSelection}
        title="Rotate selected obstacle by +15 deg"
        onClick={onRotateSelected}
      >
        <RotateCw size={14} />
        <span>+15°</span>
      </button>
      <button
        type="button"
        className="cad-tool-btn"
        disabled={!hasSelection}
        title="Duplicate selected obstacle"
        onClick={onDuplicateSelected}
      >
        <Copy size={14} />
        <span>Copy</span>
      </button>
      <button
        type="button"
        className="cad-tool-btn"
        disabled={!hasSelection}
        title="Delete selected obstacle"
        onClick={onDeleteSelected}
      >
        <Trash2 size={14} />
        <span>Delete</span>
      </button>
    </div>
  );
}
