import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import { Crosshair, Download, Maximize2, Play, RotateCcw, Trash2 } from 'lucide-react';
import { getArenaWorld } from '../catalog/arenaWorlds';
import type { ArenaPhysicsEngine, ArenaTelemetry, ArenaVehicleMode } from '../engine/arenaPhysics';
import type { LineSensorMount } from '../engine/arenaSensors';
import type { ArenaConfig, ArenaObstacle } from '../schema/projectSchema';

export interface MapPanelProps {
  physicsRef: React.MutableRefObject<ArenaPhysicsEngine>;
  isRunning: boolean;
  arenaConfig: ArenaConfig;
  obstacles: readonly ArenaObstacle[];
  vehicleMode: ArenaVehicleMode;
  lineSensors: readonly LineSensorMount[];
  onClearMap: () => void;
  onResetRover: () => void;
  onLoadRoomMapper: () => void;
}

type MapView = 'fit' | 'follow';
interface Layers { layout: boolean; path: boolean; scan: boolean }

interface Palette {
  bg: string;
  panel: string;
  unknown: string;
  free: [number, number, number];
  occupied: [number, number, number];
  grid: string;
  gridMajor: string;
  text: string;
  muted: string;
  accent: string;
  layout: string;
  good: string;
  warn: string;
  bad: string;
}

const FOLLOW_SPAN_M = 4;

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const rest = Math.floor(sec - m * 60);
  return `${m}:${rest < 10 ? '0' : ''}${rest}`;
}
const MAX_CANVAS_H = 520;

function readPalette(el: Element): Palette {
  const css = getComputedStyle(el);
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  const rgb = (hex: string): [number, number, number] => {
    const c = hex.replace('#', '');
    const full = c.length === 3 ? c.split('').map((x) => x + x).join('') : c.padEnd(6, '0');
    return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
  };
  const dark = el.closest('[data-theme]')?.getAttribute('data-theme') === 'dark';
  return {
    bg: v('--bg-elevated', '#f8fafc'),
    panel: v('--bg-panel', '#ffffff'),
    unknown: dark ? '#111a2c' : '#e9edf2',
    free: rgb(v('--bg-panel', '#ffffff')),
    occupied: dark ? [226, 232, 240] : [30, 36, 44],
    grid: dark ? 'rgba(148,163,184,0.10)' : 'rgba(15,23,42,0.07)',
    gridMajor: dark ? 'rgba(148,163,184,0.22)' : 'rgba(15,23,42,0.16)',
    text: v('--text-primary', '#0f172a'),
    muted: v('--text-muted', '#64748b'),
    accent: v('--accent', '#0d9488'),
    layout: dark ? 'rgba(148,163,184,0.55)' : 'rgba(71,85,105,0.55)',
    good: v('--green', '#166534'),
    warn: v('--amber', '#92400e'),
    bad: v('--red', '#dc2626'),
  };
}

/**
 * The arena map: what the vehicle's range sensor has mapped (free floor and hits on an occupancy grid), drawn
 * over the arena to scale with its real layout, the line track, checkpoints, the driven path, the live beam
 * and the vehicle. Fit shows the whole arena; Follow keeps a 4 m window on the vehicle.
 */
export function MapPanel({
  physicsRef,
  isRunning,
  arenaConfig,
  obstacles,
  vehicleMode,
  lineSensors,
  onClearMap,
  onResetRover,
  onLoadRoomMapper,
}: MapPanelProps): React.ReactElement {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [stats, setStats] = useState<ArenaTelemetry>(() => physicsRef.current.getTelemetry());
  const [readings, setReadings] = useState<number[]>([]);
  const [view, setView] = useState<MapView>('fit');
  const [layers, setLayers] = useState<Layers>({ layout: true, path: true, scan: true });
  const [size, setSize] = useState({ w: 320, h: 400 });

  // the latest props, read by the draw loop without restarting it
  const live = useRef({ arenaConfig, obstacles, view, layers, lineSensors });
  live.current = { arenaConfig, obstacles, view, layers, lineSensors };

  // fit the canvas to the panel width, keeping the arena's proportions
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const fit = () => {
      const width = Math.max(200, Math.floor(frame.clientWidth));
      const aspect = view === 'follow' ? 1 : arenaConfig.lengthM / arenaConfig.widthM;
      const height = Math.min(MAX_CANVAS_H, Math.round(width * aspect));
      setSize({ w: width, h: Math.max(180, height) });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(frame);
    return () => ro.disconnect();
  }, [arenaConfig.widthM, arenaConfig.lengthM, view]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(size.w * dpr);
    canvas.height = Math.round(size.h * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const gridCanvas = document.createElement('canvas');
    let gridImage: ImageData | null = null;
    let palette = readPalette(canvas);
    let lastPaletteMs = 0;
    let lastTextMs = 0;
    let rafId = 0;

    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);
      if (document.hidden) return;
      if (now - lastPaletteMs > 1000) {
        palette = readPalette(canvas);
        lastPaletteMs = now;
      }
      const engine = physicsRef.current;
      const grid = engine.getOccupancyGrid();
      const tel = engine.getTelemetry();
      const { arenaConfig: cfg, obstacles: obs, view: mode, layers: show, lineSensors: sensors } = live.current;
      const W = size.w;
      const H = size.h;
      const halfW = cfg.widthM / 2;
      const halfL = cfg.lengthM / 2;

      // world → canvas: x to the right, -Z up
      const pad = 10;
      let scale: number;
      let cx: number;
      let cz: number;
      if (mode === 'follow') {
        scale = (Math.min(W, H) - pad * 2) / FOLLOW_SPAN_M;
        cx = tel.x;
        cz = tel.z;
      } else {
        scale = Math.min((W - pad * 2) / cfg.widthM, (H - pad * 2) / cfg.lengthM);
        cx = 0;
        cz = 0;
      }
      const px = (x: number) => W / 2 + (x - cx) * scale;
      const pz = (z: number) => H / 2 + (z - cz) * scale;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, W, H);

      // unexplored arena floor
      ctx.fillStyle = palette.unknown;
      ctx.fillRect(px(-halfW), pz(-halfL), cfg.widthM * scale, cfg.lengthM * scale);

      // the occupancy grid, one pixel per cell, scaled up without smoothing
      if (show.scan) {
        if (gridCanvas.width !== grid.cols || gridCanvas.height !== grid.rows || !gridImage) {
          gridCanvas.width = grid.cols;
          gridCanvas.height = grid.rows;
          gridImage = new ImageData(grid.cols, grid.rows);
        }
        const data = gridImage.data;
        const [fr, fg, fb] = palette.free;
        const [or, og, ob] = palette.occupied;
        for (let i = 0; i < grid.cells.length; i += 1) {
          const v = grid.cells[i];
          const o = i * 4;
          if (v === 1) {
            data[o] = fr; data[o + 1] = fg; data[o + 2] = fb; data[o + 3] = 255;
          } else if (v === 2) {
            data[o] = or; data[o + 1] = og; data[o + 2] = ob; data[o + 3] = 255;
          } else {
            data[o + 3] = 0;
          }
        }
        gridCanvas.getContext('2d')!.putImageData(gridImage, 0, 0);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(gridCanvas, px(-grid.halfW), pz(-grid.halfL), grid.cols * grid.cellSizeM * scale, grid.rows * grid.cellSizeM * scale);
      }

      // metre grid, major every 5 m (every metre in small arenas)
      const major = Math.max(cfg.widthM, cfg.lengthM) > 12 ? 5 : 1;
      ctx.lineWidth = 1;
      for (let x = Math.ceil(-halfW); x <= halfW; x += 1) {
        ctx.strokeStyle = x % major === 0 ? palette.gridMajor : palette.grid;
        ctx.beginPath(); ctx.moveTo(Math.round(px(x)) + 0.5, pz(-halfL)); ctx.lineTo(Math.round(px(x)) + 0.5, pz(halfL)); ctx.stroke();
      }
      for (let z = Math.ceil(-halfL); z <= halfL; z += 1) {
        ctx.strokeStyle = z % major === 0 ? palette.gridMajor : palette.grid;
        ctx.beginPath(); ctx.moveTo(px(-halfW), Math.round(pz(z)) + 0.5); ctx.lineTo(px(halfW), Math.round(pz(z)) + 0.5); ctx.stroke();
      }

      // the arena boundary
      ctx.strokeStyle = palette.text;
      ctx.lineWidth = cfg.enclosed && cfg.wallHeightM > 0.02 ? 2 : 1;
      ctx.setLineDash(cfg.enclosed && cfg.wallHeightM > 0.02 ? [] : [5, 4]);
      ctx.strokeRect(px(-halfW), pz(-halfL), cfg.widthM * scale, cfg.lengthM * scale);
      ctx.setLineDash([]);

      // the line track
      for (const line of engine.getFloorLines()) {
        ctx.strokeStyle = palette.text;
        ctx.lineWidth = Math.max(1.5, line.widthM * scale);
        ctx.lineJoin = 'round';
        ctx.beginPath();
        line.points.forEach(([x, z], i) => (i === 0 ? ctx.moveTo(px(x), pz(z)) : ctx.lineTo(px(x), pz(z))));
        if (line.closed) ctx.closePath();
        ctx.stroke();
      }

      // the real layout, outlined, and the checkpoints
      const passed = engine.getPassedCheckpointIds();
      for (const o of obs) {
        const [sx, , sz] = o.size;
        const rot = o.rotationY ?? 0;
        ctx.save();
        ctx.translate(px(o.position[0]), pz(o.position[2]));
        ctx.rotate(-rot);
        if (o.kind === 'gate') {
          const post = Math.max(0.12, Math.min(0.24, sx * 0.1));
          const done = passed.has(o.id);
          ctx.strokeStyle = done ? palette.good : palette.accent;
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          ctx.beginPath(); ctx.moveTo((-sx / 2 + post) * scale, 0); ctx.lineTo((sx / 2 - post) * scale, 0); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = done ? palette.good : palette.accent;
          for (const side of [-1, 1]) ctx.fillRect((side * (sx / 2 - post / 2) - post / 2) * scale, -(post / 2) * scale, post * scale, post * scale);
        } else if (show.layout) {
          ctx.strokeStyle = o.kind === 'bag' && passed.has(o.id) ? palette.good : palette.layout;
          ctx.lineWidth = 1.25;
          if (o.kind === 'tree' || o.kind === 'cylinder' || o.kind === 'pillar' || o.kind === 'sphere' || o.kind === 'cone') {
            const r = (o.kind === 'tree' ? Math.max(0.35, sx * 0.36) : Math.max(sx, sz) / 2) * scale;
            ctx.beginPath(); ctx.arc(0, 0, Math.max(1.5, r), 0, Math.PI * 2); ctx.stroke();
          } else {
            ctx.strokeRect((-sx / 2) * scale, (-sz / 2) * scale, sx * scale, sz * scale);
          }
        }
        ctx.restore();
      }

      // the path driven
      if (show.path && tel.trail.length > 1) {
        ctx.strokeStyle = palette.accent;
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        tel.trail.forEach(([x, z], i) => (i === 0 ? ctx.moveTo(px(x), pz(z)) : ctx.lineTo(px(x), pz(z))));
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // the range beam
      if (tel.rayHit) {
        const cm = tel.ultrasonicCm ?? 999;
        ctx.strokeStyle = cm < 20 ? palette.bad : cm < 45 ? palette.warn : palette.good;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(px(tel.rayOrigin[0]), pz(tel.rayOrigin[2])); ctx.lineTo(px(tel.rayHit[0]), pz(tel.rayHit[2])); ctx.stroke();
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath(); ctx.arc(px(tel.rayHit[0]), pz(tel.rayHit[2]), 3, 0, Math.PI * 2); ctx.fill();
      }

      // the vehicle at real size (never smaller than a readable marker), pointing where it faces
      const heading = (-tel.yawDeg * Math.PI) / 180;
      const bodyW = Math.max(10, (vehicleMode === 'drone' ? 0.25 : 0.17) * scale);
      const bodyL = Math.max(13, (vehicleMode === 'drone' ? 0.25 : 0.21) * scale);
      ctx.save();
      ctx.translate(px(tel.x), pz(tel.z));
      ctx.rotate(heading);
      ctx.fillStyle = palette.accent;
      ctx.strokeStyle = palette.panel;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -bodyL / 2);
      ctx.lineTo(bodyW / 2, bodyL / 2);
      ctx.lineTo(0, bodyL * 0.28);
      ctx.lineTo(-bodyW / 2, bodyL / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // line sensors as dots under the vehicle
      for (const s of sensors) {
        ctx.fillStyle = palette.warn;
        ctx.beginPath(); ctx.arc(s.rightM * scale, -s.forwardM * scale, 2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // scale bar on a small backing, so it reads over the boundary and grid
      const barM = scale > 60 ? 0.5 : scale > 25 ? 1 : 5;
      const barPx = barM * scale;
      ctx.font = '500 10px Inter, Segoe UI, sans-serif';
      const label = `${barM} m`;
      const labelW = ctx.measureText(label).width;
      ctx.fillStyle = palette.panel;
      ctx.globalAlpha = 0.9;
      ctx.fillRect(6, H - 26, barPx + labelW + 20, 20);
      ctx.globalAlpha = 1;
      ctx.fillStyle = palette.text;
      ctx.fillRect(12, H - 14, barPx, 2);
      ctx.fillRect(12, H - 18, 1.5, 6);
      ctx.fillRect(12 + barPx - 1.5, H - 18, 1.5, 6);
      ctx.fillText(label, 18 + barPx, H - 11);

      if (now - lastTextMs > 150) {
        lastTextMs = now;
        setStats(tel);
        setReadings(sensors.map((s) => engine.readFloorReflectance(s.rightM, s.forwardM)));
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [physicsRef, size, vehicleMode]);

  const exportPng = () => {
    canvasRef.current?.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `arena-map-${arenaConfig.environment}.png`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
    }, 'image/png');
  };

  const world = getArenaWorld(arenaConfig.environment);
  const hasLines = arenaConfig.environment === 'line_track';
  const toggle = (key: keyof Layers) => setLayers((l) => ({ ...l, [key]: !l[key] }));

  return (
    <div className="panel-scroll map-panel">
      <header className="map-head">
        <div>
          <h2 className="map-title">Map</h2>
          <p className="map-sub">{world.name} · {arenaConfig.widthM.toFixed(1)} × {arenaConfig.lengthM.toFixed(1)} m</p>
        </div>
        <span className={isRunning ? 'pill pill-ok' : 'pill'}>{isRunning ? 'Mapping' : 'Idle'}</span>
      </header>

      <dl className="map-stats">
        <div><dt>Explored</dt><dd>{stats.exploredPercent}%</dd></div>
        {stats.checkpointsTotal > 0 ? (
          <div><dt>Checkpoints</dt><dd className={stats.bagsPassed === stats.checkpointsTotal ? 'is-good' : ''}>{stats.bagsPassed} / {stats.checkpointsTotal}</dd></div>
        ) : (
          <div><dt>Scan points</dt><dd>{stats.mappedHitCount}</dd></div>
        )}
        <div><dt>Contacts</dt><dd className={stats.collisions > 0 ? 'is-bad' : ''}>{stats.collisions}</dd></div>
        <div><dt>Distance</dt><dd>{stats.pathLengthM.toFixed(1)} m</dd></div>
        <div><dt>Range</dt><dd className={stats.ultrasonicCm === null ? 'is-muted' : ''}>{stats.ultrasonicCm !== null ? `${stats.ultrasonicCm.toFixed(0)} cm` : 'No echo'}</dd></div>
        <div><dt>Time</dt><dd>{formatTime(stats.elapsedSec)}</dd></div>
      </dl>

      <div className="map-toolbar" role="toolbar" aria-label="Map view">
        <div className="map-seg" role="group" aria-label="Framing">
          <button type="button" aria-pressed={view === 'fit'} onClick={() => setView('fit')}><Maximize2 size={12} /> Fit</button>
          <button type="button" aria-pressed={view === 'follow'} onClick={() => setView('follow')}><Crosshair size={12} /> Follow</button>
        </div>
        <div className="map-seg" role="group" aria-label="Layers">
          <button type="button" aria-pressed={layers.layout} onClick={() => toggle('layout')}>Layout</button>
          <button type="button" aria-pressed={layers.scan} onClick={() => toggle('scan')}>Scan</button>
          <button type="button" aria-pressed={layers.path} onClick={() => toggle('path')}>Path</button>
        </div>
        <button type="button" className="map-icon-btn" title="Save the map as a PNG" aria-label="Save the map as a PNG" onClick={exportPng}><Download size={13} /></button>
      </div>

      <div ref={frameRef} className="map-frame">
        <canvas
          ref={canvasRef}
          style={{ width: size.w, height: size.h }}
          role="img"
          aria-label={`Map of the ${world.name}: ${stats.exploredPercent}% explored, ${stats.collisions} contacts`}
        />
      </div>

      <ul className="map-legend" aria-label="Legend">
        <li><span className="sw sw-free" />Free</li>
        <li><span className="sw sw-occ" />Scanned hit</li>
        <li><span className="sw sw-unknown" />Unexplored</li>
        <li><span className="sw sw-path" />Path</li>
        <li><span className="sw sw-gate" />Checkpoint</li>
      </ul>

      {(hasLines || lineSensors.length > 0) && (
        <section className="map-section" aria-label="Line sensors">
          <h3>Line sensors</h3>
          {lineSensors.length === 0 ? (
            <p className="map-note">Add a TCRT5000 to the build, wire DO or AO to the ESP32 and power it, to follow this line.</p>
          ) : (
            <ul className="line-readings">
              {lineSensors.map((s, i) => {
                const r = readings[i] ?? 1;
                const onLine = r < 0.5;
                return (
                  <li key={s.componentId}>
                    <span className="line-name">{s.label}</span>
                    <span className="line-bar" aria-hidden="true"><span style={{ width: `${Math.round((1 - r) * 100)}%` }} /></span>
                    <span className={`line-state${onLine ? ' on' : ''}`}>{!s.powered ? 'No power' : onLine ? 'Line' : 'Floor'}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      <section className="map-section" aria-label="Map actions">
        <div className="map-actions">
          <button type="button" className="btn btn-sm btn-accent" onClick={onLoadRoomMapper}><Play size={12} /> Run room mapper</button>
          <button type="button" className="btn btn-sm" onClick={onClearMap}><Trash2 size={12} /> Clear map</button>
          <button type="button" className="btn btn-sm" onClick={onResetRover}><RotateCcw size={12} /> Reset vehicle</button>
        </div>
        <p className="map-note">The map builds only from what the range sensor sees, as on the real robot. Layout shows where things really are.</p>
      </section>
    </div>
  );
}
