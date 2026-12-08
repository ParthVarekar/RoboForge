import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type React from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Code2,
  Map as MapIcon,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import { createArenaObstacle, getArenaTemplate } from './catalog/arenaPresets';
import { getPartSpec } from './catalog/partsCatalog';
import { createPresetProject, DEFAULT_ARENA_OBSTACLES, ROOM_MAPPING_SKETCH } from './catalog/presets';
import { ArenaBuilderStrip } from './components/ArenaBuilderStrip';
import { ArenaControlsPanel } from './components/ArenaControlsPanel';
import { CadToolStrip } from './components/CadToolStrip';
import type { AssembledBuild } from './engine/design/assemble';
import { ConfirmDialog, type ConfirmRequest } from './components/ConfirmDialog';
import { InspectorPanel } from './components/InspectorPanel';
import { LogicPlotterPanel } from './components/LogicPlotterPanel';
import { MapPanel } from './components/MapPanel';
import { PanelResizer, readRightPanelWidth, saveRightPanelWidth } from './components/PanelResizer';
import { PartsPanel } from './components/PartsPanel';
import { ProjectLibraryDialog } from './components/ProjectLibraryDialog';
import { SchematicPanel } from './components/SchematicPanel';
import { SerialPanel } from './components/SerialPanel';
import { Toolbar, type StudioViewMode } from './components/Toolbar';
import {
  ArenaPhysicsEngine,
  type ArenaVehicleMode,
  type DroneFlightInput,
} from './engine/arenaPhysics';
import {
  getDefaultStartAndGoal,
  isRoomOrMazeEnvironment,
  planArenaPath,
  snapToClearPoint,
  type GoalNavOverlay,
  type Point2D,
} from './engine/goalNavigator';
import { EMPTY_ACTUATORS, resolveActuators, type ActuatorFrame } from './engine/actuators';
import { analyzeCircuit, makeWireMetric, pinKey, resolveMotorDrives, type MeasuredWireRoutes, type MotorDriveOutput } from './engine/circuit';
import { DEFAULT_BOARD_PROFILE, selectBoard } from './engine/boardProfiles';
import { estimateProjectDc } from './engine/resistiveDc';
import { DisplayBench } from './engine/displays/panels';
import { pinRefusal } from './engine/pinCapacity';
import { saveProject, type SavedProject } from './engine/projectLibrary';
import { VirtualEsp32Runtime, type SerialEntry } from './engine/runtime';
import type { SketchProblem } from './engine/sketchTranspiler';
import {
  parseStudioProject,
  parseStudioProjectFile,
  resolveArenaConfig,
  type ArenaConfig,
  type ArenaEnvironment,
  type ArenaObstacle,
  type ArenaObstacleKind,
  type ComponentInstance,
  type ComponentKind,
  type StudioProject,
  type TwinFaultConfig,
  type Vec3,
  type WireConnection,
  type WirePinRef,
} from './schema/projectSchema';
import type { ArenaEditTool } from './viewport/ArenaScene';
import type { WorkbenchTool } from './viewport/WorkbenchScene';
import { ActuatorSound } from './viewport/actuatorSound';
import { formatInr } from './engine/currency';

type RightTab = 'inspect' | 'design' | 'code' | 'serial' | 'scope' | 'map' | 'arena' | 'nets';
type CompactDock = 'canvas' | 'parts' | 'details' | 'more';
const CodePanel = lazy(() => import('./components/CodePanel').then((module) => ({ default: module.CodePanel })));
const Viewport3D = lazy(() => import('./components/Viewport3D').then((module) => ({ default: module.Viewport3D })));
const DesignPanel = lazy(() => import('./components/DesignPanel').then((module) => ({ default: module.DesignPanel })));
const ExportModal = lazy(() => import('./components/ExportModal').then((module) => ({ default: module.ExportModal })));

/** The build and sketch are kept in this browser so a reload or a closed tab never loses work. */
const SESSION_KEY = 'roboforge.studio.session.v1';
/** From this side-panel width up, the code editor's widen button shows as 'narrow'. */
const WIDE_PANEL_PX = 440;

interface SavedSession {
  presetId: string;
  project: StudioProject;
  savedAt: number;
  id?: string;
  revision?: number;
}

function loadSession(): SavedSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as { presetId?: unknown; project?: unknown; savedAt?: unknown; id?: unknown; revision?: unknown };
    return {
      presetId: typeof data.presetId === 'string' ? data.presetId : 'roboforge_rover',
      project: parseStudioProject(data.project),
      savedAt: typeof data.savedAt === 'number' ? data.savedAt : Date.now(),
      id: typeof data.id === 'string' && data.id.length <= 160 ? data.id : undefined,
      revision: typeof data.revision === 'number' && Number.isSafeInteger(data.revision) && data.revision >= 0 ? data.revision : undefined,
    };
  } catch {
    // missing, unreadable or from an older format: start from the preset
    return null;
  }
}

/** A project's content without the generated obstacle ids, to tell whether the user changed a preset. */
function projectFingerprint(p: StudioProject): string {
  return JSON.stringify({ ...p, obstacles: p.obstacles.map(({ id: _id, ...rest }) => rest) });
}

interface ProjectHistoryState {
  past: StudioProject[];
  present: StudioProject;
  future: StudioProject[];
  rejection?: string;
}

export interface AppProps {
  initialPresetId?: string;
  initialMode?: StudioViewMode;
  onOpenHome?: () => void;
}

/**
 * Root RoboForge Studio Trial application integrating the precision Light/Dark 3D CAD Workbench,
 * high-detail components, orthogonal harness wire routing & tie-points, offline Monaco IDE,
 * live 4-ch oscilloscope, 2D SLAM occupancy map, and customizable 3D Physics Arena & Environment Builder.
 */
export function App({ initialPresetId, initialMode, onOpenHome }: AppProps = {}): React.ReactElement {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [restored] = useState<SavedSession | null>(() => (initialPresetId ? null : loadSession()));
  const [projectId, setProjectId] = useState(() => restored?.id ?? crypto.randomUUID());
  const projectIdRef = useRef(projectId);
  const projectRevisions = useRef(new Map([[projectId, restored?.revision ?? 0]]));
  const lastSaved = useRef<SavedProject | null>(restored?.id && restored.revision ? {
    id: restored.id, revision: restored.revision, presetId: restored.presetId,
    project: restored.project, updatedAt: restored.savedAt, deleted: false,
  } : null);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const [projectLibraryOpen, setProjectLibraryOpen] = useState(false);
  const [presetId, setPresetId] = useState(initialPresetId ?? restored?.presetId ?? 'roboforge_rover');
  const [history, setHistory] = useState<ProjectHistoryState>(() => ({
    past: [],
    present: initialPresetId
      ? createPresetProject(initialPresetId)
      : restored?.project ?? createPresetProject('roboforge_rover'),
    future: [],
  }));
  const project = history.present;

  const [mode, setMode] = useState<StudioViewMode>(initialMode ?? 'workbench');
  const [compactDock, setCompactDock] = useState<CompactDock>('canvas');
  const [tool, setTool] = useState<WorkbenchTool>('select');
  const [showMat, setShowMat] = useState(true);
  const [showCom, setShowCom] = useState(false);
  const [snapMm] = useState(1);

  const [rightTab, setRightTab] = useState<RightTab>(
    initialMode === 'arena' ? (initialPresetId === 'room_mapper' ? 'map' : 'arena') : 'inspect',
  );
  const [codeOpened, setCodeOpened] = useState(false);
  const [designOpened, setDesignOpened] = useState(false);
  useEffect(() => {
    if (rightTab === 'code') setCodeOpened(true);
    if (rightTab === 'design') setDesignOpened(true);
  }, [rightTab]);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
  const [selectedWireId, setSelectedWireId] = useState<string | null>(null);
  const [routingWireId, setRoutingWireId] = useState<string | null>(null);
  const [arenaEditTool, setArenaEditTool] = useState<ArenaEditTool>('select');
  const [selectedObstacleId, setSelectedObstacleId] = useState<string | null>(null);
  const [vehicleOverride, setVehicleOverride] = useState<ArenaVehicleMode | null>(null);
  const [cursorMm, setCursorMm] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const [isRunning, setIsRunning] = useState(false);
  const pendingRun = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [compileError, setCompileError] = useState<string | null>(null);
  const [serialLog, setSerialLog] = useState<SerialEntry[]>([]);
  const [benchDistanceCm, setBenchDistanceCm] = useState(85);
  /** The air the DHT sensors on the bench measure. */
  const [benchAir, setBenchAir] = useState({ tempC: 24, humidity: 45 });
  const [soundOn, setSoundOn] = useState(true);
  const [exportOpen, setExportOpen] = useState(false);
  const [runtimeProblem, setRuntimeProblem] = useState<SketchProblem | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(restored?.savedAt ?? null);
  const [saveError, setSaveError] = useState('');
  const [buildPlayback, setBuildPlayback] = useState<{ build: AssembledBuild; step: number; paused: boolean; before: StudioProject; done: boolean } | null>(null);
  // the side panel's width when the user has dragged it (null: the layout's default width)
  const [rightWidth, setRightWidth] = useState<number | null>(readRightPanelWidth);
  useEffect(() => saveRightPanelWidth(rightWidth), [rightWidth]);
  const codeWide = rightWidth !== null && rightWidth >= WIDE_PANEL_PX;
  const [verifyRequest, setVerifyRequest] = useState(0);
  const [confirmRequest, setConfirmRequest] = useState<ConfirmRequest | null>(null);
  const closeConfirm = useCallback(() => setConfirmRequest(null), []);

  const arenaConfig = resolveArenaConfig(project);
  const hasQuadHardware = useMemo(
    () => project.components.some((c) => c.kind === 'frame_quad_5in' || c.kind === 'fc_esc_stack'),
    [project.components],
  );
  const vehicleMode: ArenaVehicleMode = vehicleOverride ?? (hasQuadHardware ? 'drone' : 'rover');

  const analysis = useMemo(() => analyzeCircuit(project), [project]);
  const [wireRoutes, setWireRoutes] = useState<MeasuredWireRoutes | null>(null);
  const visibleAnalysis = useMemo(() => {
    if (wireRoutes?.components !== project.components || wireRoutes.wires !== project.wires) return analysis;
    const wireMetrics = new Map(analysis.wireMetrics);
    for (const [id, length] of wireRoutes.lengthsMm) wireMetrics.set(id, makeWireMetric(id, length, 'rendered'));
    return { ...analysis, wireMetrics };
  }, [analysis, project.components, project.wires, wireRoutes]);
  const analysisRef = useRef(analysis);
  analysisRef.current = analysis;
  const board = useMemo(() => selectBoard(project.components.map(({ kind }) => kind)), [project.components]);
  const boardRef = useRef(board);
  boardRef.current = board;
  const dcCache = useRef<{ analysis: typeof analysis; values: ReadonlyMap<string, number> } | null>(null);

  // the display modules on the bench: powered from the circuit, driven by the sketch, painted by the 3D view
  const displayBenchRef = useRef<DisplayBench | null>(null);
  if (!displayBenchRef.current) displayBenchRef.current = new DisplayBench();
  const displayBench = displayBenchRef.current;
  useEffect(() => {
    displayBench.sync(analysis.sensors.i2cDevices);
  }, [analysis, displayBench]);

  const modeRef = useRef(mode);
  modeRef.current = mode;

  const projectRef = useRef(project);
  projectRef.current = project;
  const presetIdRef = useRef(presetId);
  presetIdRef.current = presetId;
  const runRef = useRef<() => void>(() => undefined);

  const vehicleModeRef = useRef(vehicleMode);
  vehicleModeRef.current = vehicleMode;

  const benchDistRef = useRef(benchDistanceCm);
  benchDistRef.current = benchDistanceCm;

  const pressedButtonsRef = useRef<Set<string>>(new Set());

  const [physics] = useState(() =>
    new ArenaPhysicsEngine(analysis.budget.totalMassGrams, project.obstacles, project.faults, arenaConfig),
  );
  const physicsRef = useRef(physics);
  const [goalNavActive, setGoalNavActive] = useState(false);
  const goalNavActiveRef = useRef(false);
  goalNavActiveRef.current = goalNavActive;
  const goalNavRef = useRef<GoalNavOverlay | null>(null);
  const liveMotorsRef = useRef<MotorDriveOutput[]>([]);
  const livePinPwmRef = useRef<ReadonlyMap<number, number>>(new Map());
  const liveActuatorsRef = useRef<ActuatorFrame>(EMPTY_ACTUATORS);
  const benchAirRef = useRef(benchAir);
  benchAirRef.current = benchAir;
  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;
  const actuatorSoundRef = useRef<ActuatorSound | null>(null);
  if (!actuatorSoundRef.current) actuatorSoundRef.current = new ActuatorSound();
  useEffect(() => () => actuatorSoundRef.current?.dispose(), []);
  const manualDriveRef = useRef<{ left: number; right: number }>({ left: 0, right: 0 });
  const droneInputRef = useRef<DroneFlightInput>({ forward: 0, strafe: 0, climb: 0, yaw: 0, throttle: 0 });
  const keysDownRef = useRef<Set<string>>(new Set());

  // Pure single-state updates compatible with React 18 StrictMode
  const commitProject = useCallback((updater: (prev: StudioProject) => StudioProject) => {
    setHistory((h) => {
      const next = updater(h.present);
      try {
        parseStudioProject(next);
        return { past: [...h.past.slice(-29), h.present], present: next, future: [] };
      } catch (error) {
        return { ...h, rejection: error instanceof Error ? error.message : 'Invalid project change.' };
      }
    });
  }, []);

  const updateProjectInPlace = useCallback((updater: (prev: StudioProject) => StudioProject) => {
    setHistory((h) => {
      const next = updater(h.present);
      try {
        parseStudioProject(next);
        return { ...h, present: next, rejection: undefined };
      } catch (error) {
        return { ...h, rejection: error instanceof Error ? error.message : 'Invalid project change.' };
      }
    });
  }, []);

  const replaceProjectResetHistory = useCallback((next: StudioProject) => {
    setHistory({ past: [], present: next, future: [] });
  }, []);

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (h.past.length === 0) return h;
      const previous = h.past[h.past.length - 1]!;
      return {
        past: h.past.slice(0, -1),
        present: previous,
        future: [h.present, ...h.future.slice(0, 29)],
      };
    });
  }, []);

  const handleRedo = useCallback(() => {
    setHistory((h) => {
      if (h.future.length === 0) return h;
      const next = h.future[0]!;
      return {
        past: [...h.past.slice(-29), h.present],
        present: next,
        future: h.future.slice(1),
      };
    });
  }, []);

  const appendSerial = useCallback((entry: SerialEntry) => {
    setSerialLog((prev) => (prev.length > 250 ? [...prev.slice(-220), entry] : [...prev, entry]));
  }, []);

  const runtimeRef = useRef<VirtualEsp32Runtime | null>(null);
  if (!runtimeRef.current) {
    runtimeRef.current = new VirtualEsp32Runtime({
      boardProfile: () => boardRef.current.profile ?? DEFAULT_BOARD_PROFILE,
      readAnalogVolts: (gpio) => {
        const snapshot = analysisRef.current;
        const present = projectRef.current;
        const controller = present.components.find(({ kind }) => kind === 'esp32_devkit');
        if (!controller || !snapshot.sensors.esp32Powered) return null;
        const pin = getPartSpec(controller.kind).pins.find(({ gpioNumber }) => gpioNumber === gpio);
        const net = pin ? snapshot.pinToNet.get(pinKey({ componentId: controller.id, pinId: pin.id })) : undefined;
        const ground = snapshot.pinToNet.get(pinKey({ componentId: controller.id, pinId: 'GND_L' }));
        if (!net || !ground) return null;
        if (dcCache.current?.analysis !== snapshot) {
          try {
            dcCache.current = { analysis: snapshot, values: estimateProjectDc(present, snapshot, ground.id) };
          } catch {
            dcCache.current = { analysis: snapshot, values: new Map() };
          }
        }
        return dcCache.current.values.get(net.id) ?? null;
      },
      isEsp32Powered: () => analysisRef.current.sensors.controllerPowered,
      isMpuReady: () => analysisRef.current.sensors.mpu6050Ready,
      isOledReady: () => analysisRef.current.sensors.oledReady,
      isUltrasonicReady: (trig, echo) => {
        const s = analysisRef.current.sensors;
        if (!s.hcsr04Ready) return false;
        const trigOk = trig < 0 || s.hcsr04TrigGpio === trig;
        const echoOk = s.hcsr04EchoGpio === echo;
        return trigOk && echoOk;
      },
      readUltrasonicCm: () =>
        modeRef.current === 'arena'
          ? physicsRef.current.getTelemetry().ultrasonicCm
          : benchDistRef.current,
      readYawDeg: () => (modeRef.current === 'arena' ? physicsRef.current.getTelemetry().yawDeg : 0),
      readYawRateDegPerSec: () =>
        modeRef.current === 'arena' ? physicsRef.current.getTelemetry().yawRateDegPerSec : 0,
      zeroYaw: () => physicsRef.current.zeroGyro(),
      readExternalPinHigh: (pin) =>
        analysisRef.current.sensors.buttonPins.some(
          (b) => b.gpio === pin && pressedButtonsRef.current.has(b.componentId),
        ),
      displays: () => displayBenchRef.current,
      readDht: (pin) => {
        const dht = analysisRef.current.sensors.dhts.find((d) => d.gpio === pin && d.ready);
        return dht ? { tempC: benchAirRef.current.tempC, humidity: benchAirRef.current.humidity, type: dht.type } : null;
      },
      onSerial: appendSerial,
      onRuntimeError: (msg, line) => {
        setCompileError(line ? `Line ${line}: ${msg}` : msg);
        setRuntimeProblem(line ? { line, column: 1, message: msg, severity: 'error' } : null);
        setIsRunning(false);
      },
      onRunningChange: (running) => setIsRunning(running),
    });
  }

  useEffect(() => {
    physicsRef.current.setFaults(project.faults);
  }, [project.faults]);

  useEffect(() => {
    physicsRef.current.setArenaConfig(arenaConfig);
  }, [arenaConfig]);

  useEffect(() => {
    physicsRef.current.setVehicleMode(vehicleMode);
  }, [vehicleMode]);

  useEffect(() => {
    physicsRef.current.setObstacles(project.obstacles);
  }, [project.obstacles]);

  // Replan active Arena goal route automatically whenever obstacles or room dimensions change
  useEffect(() => {
    if (mode !== 'arena' || vehicleMode !== 'rover') return;
    const nav = goalNavRef.current;
    if (!nav) return;
    const { start } = getDefaultStartAndGoal(arenaConfig, project.obstacles);
    const goal = snapToClearPoint(nav.goal, arenaConfig, project.obstacles);
    const tel = physicsRef.current.getTelemetry();
    const path = planArenaPath([tel.x, tel.z], goal, arenaConfig, project.obstacles);
    const dist = Math.hypot(goal[0] - tel.x, goal[1] - tel.z);
    nav.start = start;
    nav.goal = goal;
    nav.path = path;
    nav.distanceToGoalM = dist;
    if (path.length < 2) {
      nav.status = 'blocked';
      setGoalNavActive(false);
    } else if (nav.status === 'blocked') {
      nav.status = 'idle';
    }
  }, [mode, vehicleMode, arenaConfig, project.obstacles]);

  useEffect(() => {
    return () => {
      if (pendingRun.current !== null) clearTimeout(pendingRun.current);
      runtimeRef.current?.stop();
    };
  }, []);

  const rememberSession = useCallback((entry: SavedProject) => {
    setSavedAt(entry.updatedAt);
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify({
        id: entry.id, revision: entry.revision, presetId: entry.presetId, project: entry.project, savedAt: entry.updatedAt,
      }));
      setSaveError('');
    } catch {
      setSaveError('Saved to Projects. This browser could not remember the open project for your next visit.');
    }
  }, []);

  const saveSession = useCallback((proj: StudioProject, pid: string) => {
    const id = projectIdRef.current;
    const pending = saveQueue.current.then(async () => {
      try {
        const previous = lastSaved.current;
        if (previous?.id === id && previous.project === proj && previous.presetId === pid) return;
        const entry = await saveProject(id, projectRevisions.current.get(id) ?? 0, pid, proj);
        projectRevisions.current.set(id, entry.revision);
        if (projectIdRef.current !== id) return;
        lastSaved.current = { ...entry, project: proj };
        rememberSession(lastSaved.current);
      } catch (error) {
        if (projectIdRef.current !== id) return;
        const detail = error instanceof Error ? error.message : 'Project storage is unavailable.';
        setSaveError(`Autosave could not finish. ${detail}`);
      }
    });
    saveQueue.current = pending;
    return pending;
  }, [rememberSession]);

  // autosave shortly after every change
  useEffect(() => {
    if (buildPlayback && !buildPlayback.done) return;
    const t = window.setTimeout(() => saveSession(project, presetId), 600);
    return () => window.clearTimeout(t);
  }, [project, presetId, projectId, saveSession, buildPlayback]);

  useEffect(() => {
    if (restored) {
      appendSerial({
        id: Date.now(),
        timeMs: 0,
        text: `Restored your last session (saved ${new Date(restored.savedAt).toLocaleString()}). Choose a preset to start fresh.`,
        level: 'info',
      });
    }
    // once, on first load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Global keyboard shortcuts: Undo/Redo, Delete (Workbench & Arena), Arena WASD+Q/E & Space E-STOP
  useEffect(() => {
    const isTypingTarget = (el: EventTarget | null): boolean => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        el.isContentEditable ||
        Boolean(el.closest('.monaco-editor'))
      );
    };

    const recomputeManualKeys = () => {
      const k = keysDownRef.current;
      let fwd = 0;
      let turn = 0;
      let climb = 0;
      if (k.has('w')) fwd += 0.85;
      if (k.has('s')) fwd -= 0.85;
      if (k.has('a')) turn += 0.75;
      if (k.has('d')) turn -= 0.75;
      if (k.has('q')) climb += 1.0;
      if (k.has('e')) climb -= 1.0;

      if (vehicleModeRef.current === 'drone') {
        droneInputRef.current = {
          forward: fwd,
          strafe: 0,
          climb,
          yaw: turn,
          throttle: Math.abs(fwd) > 0.01 || Math.abs(turn) > 0.01 || Math.abs(climb) > 0.01 ? 0.7 : 0,
        };
      } else {
        manualDriveRef.current = {
          left: Math.max(-1, Math.min(1, fwd - turn * 0.85)),
          right: Math.max(-1, Math.min(1, fwd + turn * 0.85)),
        };
      }
    };

    const onKeyDown = (ev: KeyboardEvent) => {
      // a confirm dialog owns the keyboard; the editor handles its own Ctrl+S / Ctrl+Enter
      if (ev.defaultPrevented || document.querySelector('dialog[open], [role="alertdialog"]')) return;
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 's') {
        ev.preventDefault();
        saveSession(projectRef.current, presetIdRef.current);
        setVerifyRequest((n) => n + 1);
        return;
      }
      if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter' && !isTypingTarget(ev.target)) {
        ev.preventDefault();
        runRef.current();
        return;
      }
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z' && !isTypingTarget(ev.target)) {
        ev.preventDefault();
        handleUndo();
        return;
      }
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'y' && !isTypingTarget(ev.target)) {
        ev.preventDefault();
        handleRedo();
        return;
      }
      if (isTypingTarget(ev.target)) return;

      const lower = ev.key.toLowerCase();
      if (modeRef.current === 'arena' && ['w', 'a', 's', 'd', 'q', 'e'].includes(lower)) {
        keysDownRef.current.add(lower);
        recomputeManualKeys();
      } else if (ev.key === ' ' && modeRef.current === 'arena') {
        ev.preventDefault();
        runtimeRef.current?.stop();
        setGoalNavActive(false);
        if (goalNavRef.current && goalNavRef.current.status === 'navigating') {
          goalNavRef.current.status = 'idle';
        }
        manualDriveRef.current = { left: 0, right: 0 };
        droneInputRef.current = { forward: 0, strafe: 0, climb: 0, yaw: 0, throttle: 0 };
      } else if (ev.key === 'Delete' || ev.key === 'Backspace') {
        if (modeRef.current === 'workbench') {
          if (selectedWireId) {
            commitProject((p) => ({ ...p, wires: p.wires.filter((w) => w.id !== selectedWireId) }));
            setSelectedWireId(null);
            setRoutingWireId(null);
          } else if (selectedComponentId) {
            commitProject((p) => ({
              ...p,
              components: p.components.filter((c) => c.id !== selectedComponentId),
              wires: p.wires.filter(
                (w) => w.from.componentId !== selectedComponentId && w.to.componentId !== selectedComponentId,
              ),
            }));
            setSelectedComponentId(null);
          }
        } else if (modeRef.current === 'arena' && selectedObstacleId) {
          commitProject((p) => ({
            ...p,
            obstacles: p.obstacles.filter((o) => o.id !== selectedObstacleId),
          }));
          setSelectedObstacleId(null);
        }
      }
    };

    const onKeyUp = (ev: KeyboardEvent) => {
      const lower = ev.key.toLowerCase();
      if (keysDownRef.current.has(lower)) {
        keysDownRef.current.delete(lower);
        recomputeManualKeys();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [selectedComponentId, selectedWireId, selectedObstacleId, commitProject, handleUndo, handleRedo, saveSession]);

  const handleSyncLiveFrame = useCallback(() => {
    const rt = runtimeRef.current;
    if (rt) {
      rt.recordSignalSample();
      const pwmMap = rt.getPinPwmMap();
      livePinPwmRef.current = pwmMap;
      liveMotorsRef.current = resolveMotorDrives(analysisRef.current, pwmMap);
      liveActuatorsRef.current = resolveActuators(analysisRef.current.sensors, pwmMap, rt.getServoPulses(), rt.getActiveTones());
      actuatorSoundRef.current?.update(liveActuatorsRef.current, soundOnRef.current);
    }
  }, []);

  const configureGoalNav = useCallback(
    (
      cfg: ArenaConfig,
      obs: readonly ArenaObstacle[],
      opts: { autoStart: boolean; resetPose?: boolean; customGoal?: Point2D },
    ) => {
      const { start, goal: defaultGoal } = getDefaultStartAndGoal(cfg, obs);
      if (opts.resetPose) {
        physicsRef.current.resetRover();
      }
      const tel = physicsRef.current.getTelemetry();
      const origin: Point2D = opts.resetPose ? start : [tel.x, tel.z];
      const goal = opts.customGoal ? snapToClearPoint(opts.customGoal, cfg, obs) : defaultGoal;
      const path = planArenaPath(origin, goal, cfg, obs);
      const dist = Math.hypot(goal[0] - origin[0], goal[1] - origin[1]);
      const canRun = opts.autoStart && path.length >= 2;
      goalNavRef.current = {
        start,
        goal,
        path,
        status: path.length < 2 ? 'blocked' : canRun ? 'navigating' : 'idle',
        distanceToGoalM: dist,
      };
      if (canRun) {
        runtimeRef.current?.stop();
      }
      setGoalNavActive(canRun);
    },
    [],
  );

  const stopGoalNav = useCallback(() => {
    setGoalNavActive(false);
    if (goalNavRef.current && goalNavRef.current.status === 'navigating') {
      goalNavRef.current.status = 'idle';
    }
  }, []);

  const handleGoalNavArrived = useCallback(() => {
    setGoalNavActive(false);
    const tel = physicsRef.current.getTelemetry();
    appendSerial({
      id: Date.now(),
      timeMs: 0,
      text: `Goal reached (${tel.pathLengthM.toFixed(2)} m driven, ${tel.collisions} collision${tel.collisions === 1 ? '' : 's'}). Click anywhere on the Map to set a new Goal.`,
      level: 'info',
    });
  }, [appendSerial]);

  const startSketch = useCallback(
    (codeToRun: string) => {
      stopGoalNav();
      setCompileError(null);
      setRuntimeProblem(null);
      if (board.reason) {
        setCompileError(board.reason);
        setRightTab('code');
        appendSerial({ id: Date.now(), timeMs: 0, text: board.reason, level: 'error' });
        return;
      }
      if (project.circuitProtection && analysis.hasCriticalFault) {
        const crit = analysis.diagnostics.find((d) => d.severity === 'critical');
        const msg = `Blocked by Circuit Check: ${crit?.title ?? 'Critical electrical fault'}`;
        setCompileError(msg);
        setRightTab('inspect');
        appendSerial({ id: Date.now(), timeMs: 0, text: msg, level: 'error' });
        return;
      }
      const res = runtimeRef.current?.start(codeToRun);
      if (res && !res.ok) {
        setCompileError(res.error);
        setRightTab('code');
      }
    },
    [project.circuitProtection, analysis, appendSerial, board.reason, stopGoalNav],
  );

  const handleRun = () => startSketch(project.code);
  runRef.current = handleRun;

  const handleStop = () => {
    if (pendingRun.current !== null) {
      clearTimeout(pendingRun.current);
      pendingRun.current = null;
    }
    runtimeRef.current?.stop();
    stopGoalNav();
    manualDriveRef.current = { left: 0, right: 0 };
    droneInputRef.current = { forward: 0, strafe: 0, climb: 0, yaw: 0, throttle: 0 };
  };

  const handleEstop = () => {
    handleStop();
    appendSerial({ id: Date.now(), timeMs: 0, text: 'E-STOP activated — all outputs zeroed.', level: 'error' });
  };

  /** Asks first when the current build differs from its preset, since loading replaces it. */
  const confirmReplace = (title: string, apply: () => void) => {
    if (projectFingerprint(project) === projectFingerprint(createPresetProject(presetId))) {
      apply();
      return;
    }
    setConfirmRequest({
      title,
      message: 'This replaces your current build and sketch. Your changes are not kept; use Export first if you want a copy.',
      confirmLabel: 'Replace my build',
      onConfirm: apply,
    });
  };

  const handleSelectPreset = (nextPresetId: string) => confirmReplace('Load a different preset?', () => loadPreset(nextPresetId));

  /* ---------------------------------------------------------------- Design tab: building a design on the bench */

  /** The design with its first `step` build steps done: the parts placed so far and the wires laid so far. */
  const designUpTo = (build: AssembledBuild, step: number): StudioProject => {
    const done = build.steps.slice(0, step);
    const parts = new Set(done.filter((s) => s.type === 'part').map((s) => s.id));
    const laid = new Set(done.filter((s) => s.type === 'wire').map((s) => s.id));
    return {
      ...build.project,
      components: build.project.components.filter((c) => parts.has(c.id)),
      wires: build.project.wires.filter((w) => laid.has(w.id)),
    };
  };

  const handleBuildDesign = (build: AssembledBuild) =>
    confirmReplace('Build the design on the bench?', () => {
      try {
        parseStudioProject(build.project);
      } catch (error) {
        setCompileError(error instanceof Error ? error.message : 'Invalid assembled design.');
        setRightTab('code');
        return;
      }
      handleStop();
      const before = history.present;
      setSelectedComponentId(null);
      setSelectedWireId(null);
      setRoutingWireId(null);
      setRuntimeProblem(null);
      setCompileError(null);
      setMode('workbench');
      // the steps play as in-place updates; the finished build becomes one undo step
      updateProjectInPlace(() => designUpTo(build, 0));
      setBuildPlayback({ build, step: 0, paused: false, before, done: false });
    });

  useEffect(() => {
    if (!buildPlayback || buildPlayback.paused || buildPlayback.done) return;
    const { build, step, before } = buildPlayback;
    if (step >= build.steps.length) {
      setHistory((h) => ({ past: [...h.past.slice(-29), before], present: build.project, future: [] }));
      setBuildPlayback((p) => (p ? { ...p, done: true } : p));
      const next = build.project.code.trim() ? 'Its starter sketch is in the Code tab.' : 'Use Inspect to wire the placed components.';
      appendSerial({ id: Date.now(), timeMs: 0, text: `Design built: ${build.project.name} (${build.steps.length} steps). ${next} Ctrl+Z undoes the whole build.`, level: 'info' });
      const t = window.setTimeout(() => setBuildPlayback(null), 2500);
      return () => window.clearTimeout(t);
    }
    const next = build.steps[step]!;
    const t = window.setTimeout(
      () => {
        updateProjectInPlace(() => designUpTo(build, step + 1));
        setBuildPlayback((p) => (p && p.build === build ? { ...p, step: step + 1 } : p));
      },
      next.type === 'part' ? 380 : 150,
    );
    return () => window.clearTimeout(t);
  }, [buildPlayback, updateProjectInPlace, appendSerial]);

  const loadPreset = (nextPresetId: string) => {
    handleStop();
    setBuildPlayback(null);
    beginProject();
    setRuntimeProblem(null);
    setPresetId(nextPresetId);
    const next = createPresetProject(nextPresetId);
    replaceProjectResetHistory(next);
    setSelectedComponentId(null);
    setSelectedWireId(null);
    setRoutingWireId(null);
    setSelectedObstacleId(null);
    setArenaEditTool('select');
    setVehicleOverride(null);
    setCompileError(null);
    setSerialLog([]);
    const nextCfg = resolveArenaConfig(next);
    physicsRef.current.setArenaConfig(nextCfg);
    physicsRef.current.setObstacles(next.obstacles);
    const nextIsQuad = next.components.some(
      (c) => c.kind === 'frame_quad_5in' || c.kind === 'fc_esc_stack',
    );
    if (mode === 'arena' && !nextIsQuad && isRoomOrMazeEnvironment(nextCfg.environment)) {
      configureGoalNav(nextCfg, next.obstacles, { autoStart: true, resetPose: true });
    } else {
      goalNavRef.current = null;
      setGoalNavActive(false);
      physicsRef.current.resetRover();
    }
  };

  const handleLoadAndRunRoomMapper = () => confirmReplace('Load the room mapper?', loadAndRunRoomMapper);

  const loadAndRunRoomMapper = () => {
    handleStop();
    setBuildPlayback(null);
    beginProject();
    setRuntimeProblem(null);
    setPresetId('room_mapper');
    const next = createPresetProject('room_mapper');
    next.code = ROOM_MAPPING_SKETCH;
    replaceProjectResetHistory(next);
    setSelectedComponentId(null);
    setSelectedWireId(null);
    setRoutingWireId(null);
    setSelectedObstacleId(null);
    setArenaEditTool('select');
    setVehicleOverride('rover');
    setCompileError(null);
    setSerialLog([]);
    const nextCfg = resolveArenaConfig(next);
    physicsRef.current.setVehicleMode('rover');
    physicsRef.current.setArenaConfig(nextCfg);
    physicsRef.current.setObstacles(next.obstacles);
    setMode('arena');
    setRightTab('map');
    configureGoalNav(nextCfg, next.obstacles, { autoStart: true, resetPose: true });
  };

  /** Adds a part: at `at` when it was dragged onto the bench, otherwise at the next free default spot. */
  const handleAddPart = (kind: ComponentKind, at?: Vec3) => {
    const spec = getPartSpec(kind);
    const count = project.components.filter((c) => c.kind === kind).length + 1;
    const id = `${kind}_${crypto.randomUUID()}`;
    const offset = ((project.components.length % 5) - 2) * 2.5;
    const nextComp: ComponentInstance = {
      id,
      kind,
      label: `${spec.shortName} ${count}`,
      position: at ?? [
        offset,
        kind.startsWith('cad_') || kind === 'chassis_2wd' || kind === 'dc_motor' ? 0 : 0.45,
        -2.0 + (count % 3) * 2.5,
      ],
      rotationY: 0,
      side: kind === 'dc_motor' || kind === 'brushless_2207' ? (count % 2 === 1 ? 'left' : 'right') : undefined,
    };
    commitProject((p) => ({ ...p, components: [...p.components, nextComp] }));
    setSelectedComponentId(id);
    setSelectedWireId(null);
    setRoutingWireId(null);
    setRightTab('inspect');
  };

  const handleConnectPins = (from: WirePinRef, to: WirePinRef) => {
    const endpoints = [from, to].map((endpoint) => {
      const part = project.components.find(({ id }) => id === endpoint.componentId);
      return part && getPartSpec(part.kind).pins.some(({ id }) => id === endpoint.pinId);
    });
    if (endpoints.some((exists) => !exists)) return 'Choose two existing pins.';
    const samePin = (a: WirePinRef, b: WirePinRef) => a.componentId === b.componentId && a.pinId === b.pinId;
    if (samePin(from, to)) return 'Choose two different pins.';
    if (project.wires.some((wire) => (samePin(wire.from, from) && samePin(wire.to, to)) || (samePin(wire.from, to) && samePin(wire.to, from)))) {
      return 'These pins already share a wire.';
    }
    const refusal = pinRefusal(project, from) ?? pinRefusal(project, to);
    if (refusal) return refusal;
    const id = `w_${crypto.randomUUID()}`;
    const color =
      from.pinId.includes('GND') || to.pinId.includes('GND')
        ? '#18181b'
        : from.pinId.includes('POS') || from.pinId === 'VIN' || from.pinId === 'VM' || from.pinId === '3V3'
          ? '#ef4444'
          : '#0284c7';
    commitProject((p) => ({ ...p, wires: [...p.wires, { id, from, to, color, style: 'routed' }] }));
    setSelectedWireId(id);
    setSelectedComponentId(null);
    setRightTab('inspect');
    return null;
  };

  const handleAddWireWaypoint = (wireId: string, point: Vec3) => {
    commitProject((p) => ({
      ...p,
      wires: p.wires.map((w) =>
        w.id === wireId ? { ...w, waypoints: [...(w.waypoints ?? []), point] } : w,
      ),
    }));
  };

  const handleUpdateComponent = (id: string, patch: Partial<ComponentInstance>) => {
    commitProject((p) => ({
      ...p,
      components: p.components.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
  };

  const handleDuplicateComponent = (id: string) => {
    const src = project.components.find((c) => c.id === id);
    if (!src) return;
    const copyId = `${src.kind}_${crypto.randomUUID()}`;
    const copy: ComponentInstance = {
      ...structuredClone(src),
      id: copyId,
      label: `${src.label} Copy`,
      position: [
        Number((src.position[0] + 2.5).toFixed(2)),
        src.position[1],
        Number((src.position[2] + 1.5).toFixed(2)),
      ],
    };
    commitProject((p) => ({ ...p, components: [...p.components, copy] }));
    setSelectedComponentId(copyId);
    setSelectedWireId(null);
  };

  const handleUpdateWire = (id: string, patch: Partial<WireConnection>) => {
    commitProject((p) => ({
      ...p,
      wires: p.wires.map((w) => (w.id === id ? { ...w, ...patch } : w)),
    }));
  };

  const handleDeleteSelected = () => {
    if (selectedWireId) {
      commitProject((p) => ({ ...p, wires: p.wires.filter((w) => w.id !== selectedWireId) }));
      setSelectedWireId(null);
      setRoutingWireId(null);
    } else if (selectedComponentId) {
      commitProject((p) => ({
        ...p,
        components: p.components.filter((c) => c.id !== selectedComponentId),
        wires: p.wires.filter(
          (w) => w.from.componentId !== selectedComponentId && w.to.componentId !== selectedComponentId,
        ),
      }));
      setSelectedComponentId(null);
    }
  };

  const handleImportError = (message: string) => {
    setCompileError(`Import failed: ${message}`);
    setRightTab('code');
  };

  const beginProject = (entry?: SavedProject) => {
    if (entry?.id !== projectIdRef.current) {
      void saveSession(buildPlayback && !buildPlayback.done ? buildPlayback.before : project, presetId);
    }
    const id = entry?.id ?? crypto.randomUUID();
    projectRevisions.current.set(id, entry?.revision ?? 0);
    lastSaved.current = entry ?? null;
    projectIdRef.current = id;
    setProjectId(id);
    setSavedAt(entry?.updatedAt ?? null);
    setSaveError('');
  };

  const openSavedProject = (entry: SavedProject) => {
    setProjectLibraryOpen(false);
    let restoredProject: StudioProject;
    try {
      restoredProject = parseStudioProject(entry.project);
    } catch (error) {
      handleImportError(error instanceof Error ? error.message : 'Invalid saved project.');
      return;
    }
    handleStop();
    setBuildPlayback(null);
    const opened = { ...entry, project: restoredProject };
    beginProject(opened);
    rememberSession(opened);
    setPresetId(entry.presetId);
    replaceProjectResetHistory(restoredProject);
    setRuntimeProblem(null);
    setCompileError(null);
    setSelectedComponentId(null);
    setSelectedWireId(null);
    setSelectedObstacleId(null);
    setRoutingWireId(null);
    physicsRef.current.setArenaConfig(resolveArenaConfig(restoredProject));
    physicsRef.current.resetRover();
  };

  const handleImportJson = (jsonText: string) => {
    try {
      const parsed = parseStudioProjectFile(jsonText);
      handleStop();
      setBuildPlayback(null);
      beginProject();
      setRuntimeProblem(null);
      replaceProjectResetHistory(parsed);
      setSelectedComponentId(null);
      setSelectedWireId(null);
      setRoutingWireId(null);
      setSelectedObstacleId(null);
      setCompileError(null);
      const parsedCfg = resolveArenaConfig(parsed);
      physicsRef.current.setArenaConfig(parsedCfg);
      physicsRef.current.setObstacles(parsed.obstacles);
      goalNavRef.current = null;
      setGoalNavActive(false);
      physicsRef.current.resetRover();
      appendSerial({ id: Date.now(), timeMs: 0, text: `Imported project "${parsed.name}".`, level: 'info' });
    } catch (err) {
      handleImportError(err instanceof Error ? err.message : 'Could not import the project.');
    }
  };

  // Customizable Arena & Obstacle Handlers
  const handleApplyArenaTemplate = (env: ArenaEnvironment) => {
    const tpl = getArenaTemplate(env);
    commitProject((p) => ({ ...p, arena: tpl.config, obstacles: tpl.obstacles }));
    setSelectedObstacleId(null);
    setArenaEditTool('select');
    physicsRef.current.setArenaConfig(tpl.config);
    physicsRef.current.setObstacles(tpl.obstacles);
    if (vehicleMode === 'rover' && isRoomOrMazeEnvironment(env)) {
      configureGoalNav(tpl.config, tpl.obstacles, { autoStart: true, resetPose: true });
    } else {
      goalNavRef.current = null;
      setGoalNavActive(false);
      physicsRef.current.resetRover();
    }
  };

  const handleToggleGoalNav = () => {
    if (goalNavActive) {
      stopGoalNav();
      return;
    }
    setMode('arena');
    setVehicleOverride('rover');
    physicsRef.current.setVehicleMode('rover');
    const tel = physicsRef.current.getTelemetry();
    const curGoal = goalNavRef.current?.goal;
    const atGoal = curGoal ? Math.hypot(curGoal[0] - tel.x, curGoal[1] - tel.z) <= 0.25 : false;
    configureGoalNav(arenaConfig, project.obstacles, {
      autoStart: true,
      resetPose: atGoal,
      customGoal: curGoal,
    });
  };

  const handleSetMapGoal = (goal: Point2D) => {
    setMode('arena');
    setVehicleOverride('rover');
    physicsRef.current.setVehicleMode('rover');
    configureGoalNav(arenaConfig, project.obstacles, {
      autoStart: true,
      resetPose: false,
      customGoal: goal,
    });
  };

  const handleResetRover = () => {
    const wasRunningOrArrived =
      goalNavActiveRef.current || goalNavRef.current?.status === 'arrived';
    if (mode === 'arena' && vehicleMode === 'rover' && (goalNavRef.current || isRoomOrMazeEnvironment(arenaConfig.environment))) {
      configureGoalNav(arenaConfig, project.obstacles, {
        autoStart: wasRunningOrArrived,
        resetPose: true,
        customGoal: goalNavRef.current?.goal,
      });
    } else {
      physicsRef.current.resetRover();
    }
  };

  const handleChangeArenaConfig = (nextArena: ArenaConfig) => {
    updateProjectInPlace((p) => ({ ...p, arena: nextArena }));
  };

  const handleAddObstacle = (kind: ArenaObstacleKind) => {
    const idx = project.obstacles.length + 1;
    const maxZ = Math.max(0.8, arenaConfig.lengthM * 0.32);
    const zPos = Math.max(-maxZ, 0.9 - (idx % 6) * 0.65);
    const xPos = idx % 2 === 0 ? 0.55 : -0.55;
    const obs = createArenaObstacle(kind, xPos, zPos, idx);
    commitProject((p) => ({ ...p, obstacles: [...p.obstacles, obs] }));
    setSelectedObstacleId(obs.id);
    setRightTab('arena');
  };

  const handlePlaceObstacleAt = (kind: ArenaObstacleKind, x: number, z: number) => {
    const idx = project.obstacles.length + 1;
    const obs = createArenaObstacle(kind, x, z, idx);
    commitProject((p) => ({ ...p, obstacles: [...p.obstacles, obs] }));
    setSelectedObstacleId(obs.id);
  };

  const handleDrawWall = (cx: number, cz: number, lengthM: number, rotationY: number) => {
    const idx = project.obstacles.length + 1;
    const wallH = Math.max(0.65, arenaConfig.wallHeightM || 0.85);
    const obs = createArenaObstacle('wall', cx, cz, idx, {
      size: [lengthM, wallH, 0.14],
      rotationY,
      label: `Custom Wall ${idx}`,
    });
    commitProject((p) => ({ ...p, obstacles: [...p.obstacles, obs] }));
    setSelectedObstacleId(obs.id);
  };

  const handleUpdateObstacle = (id: string, patch: Partial<ArenaObstacle>) => {
    commitProject((p) => ({
      ...p,
      obstacles: p.obstacles.map((o) => (o.id === id ? { ...o, ...patch } : o)),
    }));
  };

  const handleDuplicateObstacle = (id: string) => {
    const src = project.obstacles.find((o) => o.id === id);
    if (!src) return;
    const copy: ArenaObstacle = {
      ...structuredClone(src),
      id: `${src.kind}_${crypto.randomUUID()}`,
      label: `${src.label} Copy`,
      position: [Number((src.position[0] + 0.6).toFixed(2)), src.position[1], Number((src.position[2] + 0.4).toFixed(2))],
    };
    commitProject((p) => ({ ...p, obstacles: [...p.obstacles, copy] }));
    setSelectedObstacleId(copy.id);
  };

  const handleChangeFaults = (faults: TwinFaultConfig) => {
    updateProjectInPlace((p) => ({ ...p, faults }));
  };

  const diagCount = analysis.diagnostics.length;
  const selectionLabel =
    mode === 'arena' && selectedObstacleId
      ? `${project.obstacles.find((o) => o.id === selectedObstacleId)?.label ?? selectedObstacleId} selected`
      : selectedWireId
        ? `Wire ${selectedWireId} selected`
        : selectedComponentId
          ? `${project.components.find((c) => c.id === selectedComponentId)?.label ?? selectedComponentId} selected`
          : 'Nothing selected';

  return (
    <div className="studio-shell" data-theme={theme} data-dock={compactDock}>
      <a className="skip-link" href="#studio-workspace" onClick={(event) => {
        event.preventDefault();
        document.getElementById('studio-workspace')?.focus();
      }}>Skip to workspace</a>
      <Toolbar
        mode={mode}
        onModeChange={(nextMode) => {
          setMode(nextMode);
          setRoutingWireId(null);
          if (nextMode === 'arena') {
            if (rightTab === 'inspect') setRightTab('arena');
            if (vehicleMode === 'rover' && isRoomOrMazeEnvironment(arenaConfig.environment) && !isRunning) {
              configureGoalNav(arenaConfig, project.obstacles, {
                autoStart: true,
                resetPose: true,
                customGoal: goalNavRef.current?.goal,
              });
            }
          } else {
            stopGoalNav();
            if (rightTab === 'arena') setRightTab('inspect');
          }
        }}
        presetId={presetId}
        onSelectPreset={handleSelectPreset}
        isRunning={isRunning}
        onRun={handleRun}
        onStop={handleStop}
        onEstop={handleEstop}
        circuitProtection={project.circuitProtection}
        onToggleProtection={() => updateProjectInPlace((p) => ({ ...p, circuitProtection: !p.circuitProtection }))}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        onOpenExport={() => setExportOpen(true)}
        onOpenProjects={() => {
          void saveSession(buildPlayback && !buildPlayback.done ? buildPlayback.before : project, presetId)
            .then(() => setProjectLibraryOpen(true));
        }}
        onImportJson={handleImportJson}
        onImportError={handleImportError}
        onOpenHome={onOpenHome}
      />

      <main id="studio-workspace" tabIndex={-1} className="workspace-body" style={rightWidth !== null ? ({ '--right-w': `${rightWidth}px` } as React.CSSProperties) : undefined}>
        <PartsPanel analysis={analysis} onAddPart={(kind) => {
          handleAddPart(kind);
          setCompactDock('canvas');
        }} />

        <div className="center-column">
          {mode === 'workbench' ? (
            <CadToolStrip
              tool={tool}
              showCom={showCom}
              hasSelection={Boolean(selectedComponentId || selectedWireId)}
              hasComponentSelection={Boolean(selectedComponentId)}
              onSelectTool={(nextTool) => {
                setTool(nextTool);
                setRoutingWireId(null);
              }}
              onAddShape={(kind) => handleAddPart(kind)}
              onRotateStep={() => {
                if (!selectedComponentId) return;
                const c = project.components.find((x) => x.id === selectedComponentId);
                if (c) handleUpdateComponent(c.id, { rotationY: c.rotationY + Math.PI / 12 });
              }}
              onDuplicate={() => {
                if (selectedComponentId) handleDuplicateComponent(selectedComponentId);
              }}
              onDelete={handleDeleteSelected}
              onToggleCom={() => setShowCom((v) => !v)}
            />
          ) : (
            <ArenaBuilderStrip
              activeEnv={arenaConfig.environment}
              editTool={arenaEditTool}
              hasSelection={Boolean(selectedObstacleId)}
              onApplyTemplate={handleApplyArenaTemplate}
              onSelectEditTool={setArenaEditTool}
              onRotateSelected={() => {
                if (!selectedObstacleId) return;
                const o = project.obstacles.find((x) => x.id === selectedObstacleId);
                if (o) {
                  handleUpdateObstacle(o.id, {
                    rotationY: Number((((o.rotationY ?? 0) + Math.PI / 12)).toFixed(3)),
                  });
                }
              }}
              onDuplicateSelected={() => {
                if (selectedObstacleId) handleDuplicateObstacle(selectedObstacleId);
              }}
              onDeleteSelected={() => {
                if (!selectedObstacleId) return;
                commitProject((p) => ({
                  ...p,
                  obstacles: p.obstacles.filter((o) => o.id !== selectedObstacleId),
                }));
                setSelectedObstacleId(null);
              }}
            />
          )}

          <Suspense fallback={<div className="viewport-wrap viewport-loading" role="status">Loading the 3D view…</div>}>
            <Viewport3D
              mode={mode}
              compactDockOpen={compactDock !== 'canvas'}
              theme={theme}
              tool={tool}
              showMat={showMat}
              showCom={showCom}
              snapMm={snapMm}
              project={project}
              analysis={analysis}
              selectedComponentId={selectedComponentId}
              selectedWireId={selectedWireId}
              routingWireId={routingWireId}
              arenaEditTool={arenaEditTool}
              selectedObstacleId={selectedObstacleId}
              vehicleMode={vehicleMode}
              displays={displayBench}
              buildFx={buildPlayback !== null && !buildPlayback.done}
              physicsRef={physicsRef}
              goalNavRef={goalNavRef}
              goalNavActive={goalNavActive}
              onGoalNavArrived={handleGoalNavArrived}
              liveMotorsRef={liveMotorsRef}
              livePinPwmRef={livePinPwmRef}
              liveActuatorsRef={liveActuatorsRef}
              benchAir={benchAir}
              onBenchAirChange={setBenchAir}
              soundOn={soundOn}
              onToggleSound={() => setSoundOn((on) => !on)}
              manualDriveRef={manualDriveRef}
              droneInputRef={droneInputRef}
              benchDistanceCm={benchDistanceCm}
              onBenchDistanceChange={setBenchDistanceCm}
              onToggleMat={() => setShowMat((m) => !m)}
              onSelectComponent={(id) => {
                setSelectedComponentId(id);
                setRoutingWireId(null);
                if (id) {
                  setSelectedWireId(null);
                  setRightTab('inspect');
                }
              }}
              onSelectWire={(id) => {
                setSelectedWireId(id);
                if (!id) setRoutingWireId(null);
                if (id) {
                  setSelectedComponentId(null);
                  setRightTab('inspect');
                }
              }}
              onConnectPins={handleConnectPins}
              onAddWireWaypoint={handleAddWireWaypoint}
              onCancelWireRouting={() => setRoutingWireId(null)}
              onTransformComponent={(id, position, rotationY) =>
                handleUpdateComponent(id, { position, rotationY })
              }
              onCursorBenchMm={(x, y) => setCursorMm({ x, y })}
              onDropPart={(kind, at) => handleAddPart(kind, at)}
              onButtonPress={(cid, pressed) => {
                if (pressed) pressedButtonsRef.current.add(cid);
                else pressedButtonsRef.current.delete(cid);
              }}
              onSelectObstacle={(id) => {
                setSelectedObstacleId(id);
                if (id) setRightTab('arena');
              }}
              onMoveObstacle={(id, position) => handleUpdateObstacle(id, { position })}
              onPlaceObstacle={handlePlaceObstacleAt}
              onDrawWall={handleDrawWall}
              onCancelArenaTool={() => setArenaEditTool('select')}
              onResetRover={handleResetRover}
              onSyncLiveFrame={handleSyncLiveFrame}
              onRoutesMeasured={setWireRoutes}
            />
          </Suspense>
        </div>

        <section id="studio-project-tools" className="right-panel" aria-label="Project tools">
          <PanelResizer onResize={setRightWidth} />
          <div className="tabs-bar" role="group" aria-label="Project panels">
            <button
              type="button"
              className={`tab-btn ${rightTab === 'inspect' ? 'active' : ''}`}
              aria-pressed={rightTab === 'inspect'}
              onClick={() => setRightTab('inspect')}
            >
              <Wrench size={12} /> Inspect
              {diagCount > 0 && (
                <span className={analysis.hasCriticalFault || analysis.hasError ? 'pill pill-err' : 'pill pill-warn'}>
                  {diagCount}
                </span>
              )}
            </button>
            <button
              type="button"
              className={`tab-btn ${rightTab === 'design' ? 'active' : ''}`}
              aria-pressed={rightTab === 'design'}
              onClick={() => setRightTab('design')}
              title="Describe a build; the AI plans it and it is assembled on the bench"
            >
              <Sparkles size={12} /> Design
            </button>
            <button
              type="button"
              className={`tab-btn ${rightTab === 'code' ? 'active' : ''}`}
              aria-pressed={rightTab === 'code'}
              onClick={() => setRightTab('code')}
            >
              <Code2 size={12} /> Code
              {(runtimeProblem || compileError) && <span className="tab-dot" aria-label="the sketch has a problem" />}
            </button>
            <button
              type="button"
              className={`tab-btn ${rightTab === 'serial' ? 'active' : ''}`}
              aria-pressed={rightTab === 'serial'}
              onClick={() => setRightTab('serial')}
            >
              <Terminal size={12} /> Serial
            </button>
            <button
              type="button"
              className={`tab-btn ${rightTab === 'scope' ? 'active' : ''}`}
              aria-pressed={rightTab === 'scope'}
              onClick={() => setRightTab('scope')}
            >
              <Activity size={12} /> Scope
            </button>
            <button
              type="button"
              className={`tab-btn ${rightTab === 'map' ? 'active' : ''}`}
              aria-pressed={rightTab === 'map'}
              onClick={() => {
                setRightTab('map');
                if (mode === 'arena' && vehicleMode === 'rover' && !isRunning && !goalNavRef.current) {
                  configureGoalNav(arenaConfig, project.obstacles, {
                    autoStart: isRoomOrMazeEnvironment(arenaConfig.environment),
                    resetPose: true,
                  });
                }
              }}
            >
              <MapIcon size={12} /> Map
            </button>
            <button
              type="button"
              className={`tab-btn ${rightTab === 'arena' ? 'active' : ''}`}
              aria-pressed={rightTab === 'arena'}
              onClick={() => setRightTab('arena')}
            >
              <SlidersHorizontal size={12} /> Twin
            </button>
            <button type="button" className={`tab-btn ${rightTab === 'nets' ? 'active' : ''}`} aria-pressed={rightTab === 'nets'} onClick={() => setRightTab('nets')}>Nets</button>
          </div>

          {rightTab === 'nets' && (
            <SchematicPanel
              project={project}
              analysis={analysis}
              onSelectComponent={(id) => { setSelectedComponentId(id); setSelectedWireId(null); setRightTab('inspect'); }}
              onSelectWire={(id) => { setSelectedWireId(id); setSelectedComponentId(null); setRightTab('inspect'); }}
            />
          )}
          {(designOpened || rightTab === 'design') && (
            <div className="design-host" style={{ display: rightTab === 'design' ? 'flex' : 'none' }}>
              <Suspense fallback={<p className="panel-scroll" role="status">Loading Design…</p>}>
                <DesignPanel
                  playback={
                    buildPlayback
                      ? {
                          step: buildPlayback.step,
                          total: buildPlayback.build.steps.length,
                          label: buildPlayback.build.steps[Math.min(buildPlayback.step, buildPlayback.build.steps.length - 1)]?.label ?? '',
                          paused: buildPlayback.paused,
                        }
                      : null
                  }
                  onBuild={handleBuildDesign}
                  onPause={() => setBuildPlayback((p) => (p ? { ...p, paused: true } : p))}
                  onResume={() => setBuildPlayback((p) => (p ? { ...p, paused: false } : p))}
                  onSkip={() =>
                    setBuildPlayback((p) => {
                      if (!p) return p;
                      updateProjectInPlace(() => p.build.project);
                      return { ...p, step: p.build.steps.length, paused: false };
                    })
                  }
                />
              </Suspense>
            </div>
          )}

          {rightTab === 'inspect' && (
            <InspectorPanel
              components={project.components}
              wires={project.wires}
              analysis={visibleAnalysis}
              selectedComponentId={selectedComponentId}
              selectedWireId={selectedWireId}
              routingWireId={routingWireId}
              runtimeNotice={compileError}
              onSelectComponent={(id) => {
                setMode('workbench');
                setSelectedComponentId(id);
                setSelectedWireId(null);
                setRoutingWireId(null);
              }}
              onUpdateComponent={handleUpdateComponent}
              onDuplicateComponent={handleDuplicateComponent}
              onDeleteSelected={handleDeleteSelected}
              onUpdateWire={handleUpdateWire}
              onConnectPins={handleConnectPins}
              onToggleRouteByHand={(wid) => setRoutingWireId(wid)}
            />
          )}
          {(codeOpened || rightTab === 'code' || verifyRequest > 0) && (
          <Suspense fallback={rightTab === 'code' ? <p className="studio-loading" role="status">Loading the sketch editor…</p> : null}>
          <CodePanel
            code={project.code}
            theme={theme}
            hidden={rightTab !== 'code'}
            isRunning={isRunning}
            runtimeProblem={runtimeProblem}
            notice={compileError && !runtimeProblem && !/^Line \d+:/.test(compileError) ? compileError : null}
            savedAt={savedAt}
            wide={codeWide}
            verifyRequest={verifyRequest}
            onChangeCode={(code) => updateProjectInPlace((p) => ({ ...p, code }))}
            onRun={handleRun}
            onStop={handleStop}
            onSave={() => saveSession(project, presetId)}
            onToggleWide={() => setRightWidth((w) => (w !== null && w >= WIDE_PANEL_PX ? null : Math.round(Math.min(820, Math.max(WIDE_PANEL_PX, window.innerWidth * 0.46)))))}
            onConfirm={setConfirmRequest}
          />
          </Suspense>
          )}
          {rightTab === 'serial' && (
            <SerialPanel
              entries={serialLog}
              onClear={() => setSerialLog([])}
              onSendInput={(txt) => runtimeRef.current?.pushSerialInput(txt)}
            />
          )}
          {rightTab === 'scope' && (
            <LogicPlotterPanel
              isRunning={isRunning}
              getSamples={() => runtimeRef.current?.getSignalHistory() ?? []}
            />
          )}
          {rightTab === 'map' && (
            <MapPanel
              physicsRef={physicsRef}
              goalNavRef={goalNavRef}
              goalNavActive={goalNavActive}
              isRunning={isRunning}
              onToggleGoalNav={handleToggleGoalNav}
              onSetGoal={handleSetMapGoal}
              onClearMap={() => physicsRef.current.clearMap()}
              onResetRover={handleResetRover}
              onLoadRoomMapper={handleLoadAndRunRoomMapper}
            />
          )}
          {rightTab === 'arena' && (
            <ArenaControlsPanel
              arenaConfig={arenaConfig}
              vehicleMode={vehicleMode}
              faults={project.faults}
              obstacles={project.obstacles}
              selectedObstacleId={selectedObstacleId}
              onChangeArenaConfig={handleChangeArenaConfig}
              onApplyArenaTemplate={handleApplyArenaTemplate}
              onChangeVehicleMode={(vm) => {
                setVehicleOverride(vm);
                physicsRef.current.setVehicleMode(vm);
                if (vm === 'drone') {
                  goalNavRef.current = null;
                  setGoalNavActive(false);
                } else if (mode === 'arena' && isRoomOrMazeEnvironment(arenaConfig.environment) && !isRunning) {
                  configureGoalNav(arenaConfig, project.obstacles, { autoStart: true, resetPose: true });
                }
              }}
              onChangeFaults={handleChangeFaults}
              onAddObstacle={handleAddObstacle}
              onSelectObstacle={setSelectedObstacleId}
              onUpdateObstacle={handleUpdateObstacle}
              onDuplicateObstacle={handleDuplicateObstacle}
              onRemoveObstacle={(id) => {
                commitProject((p) => ({ ...p, obstacles: p.obstacles.filter((o) => o.id !== id) }));
                if (selectedObstacleId === id) setSelectedObstacleId(null);
              }}
              onResetObstacles={() => {
                commitProject((p) => ({ ...p, obstacles: structuredClone(DEFAULT_ARENA_OBSTACLES) }));
                setSelectedObstacleId(null);
              }}
              onClearObstacles={() => {
                commitProject((p) => ({ ...p, obstacles: [] }));
                setSelectedObstacleId(null);
              }}
              onResetRover={handleResetRover}
              onManualDrive={(left, right) => {
                manualDriveRef.current = { left, right };
              }}
              onManualDroneControl={(patch) => {
                const cur = droneInputRef.current;
                const next: DroneFlightInput = {
                  forward: patch.forward ?? cur.forward,
                  strafe: patch.strafe ?? cur.strafe,
                  climb: patch.climb ?? cur.climb,
                  yaw: patch.yaw ?? cur.yaw,
                  throttle: 0,
                };
                next.throttle =
                  Math.abs(next.forward) > 0.01 ||
                  Math.abs(next.strafe) > 0.01 ||
                  Math.abs(next.climb) > 0.01 ||
                  Math.abs(next.yaw) > 0.01
                    ? 0.72
                    : 0;
                droneInputRef.current = next;
              }}
            />
          )}
        </section>
      </main>

      <nav className="compact-nav" aria-label="Studio workspace">
        <button type="button" aria-pressed={compactDock === 'canvas' && mode === 'workbench'} onClick={() => {
          setMode('workbench');
          setRoutingWireId(null);
          setCompactDock('canvas');
        }}>Bench</button>
        <button type="button" aria-pressed={compactDock === 'parts'} onClick={() => setCompactDock((dock) => dock === 'parts' ? 'canvas' : 'parts')}>Parts</button>
        <button type="button" aria-pressed={compactDock === 'details' && rightTab === 'code'} onClick={() => {
          setRightTab('code');
          setCompactDock('details');
        }}>Code</button>
        <button type="button" aria-pressed={compactDock === 'details' && rightTab === 'inspect'} onClick={() => {
          setRightTab('inspect');
          setCompactDock('details');
        }}>Inspect</button>
        <button type="button" aria-pressed={compactDock === 'canvas' && mode === 'arena'} onClick={() => {
          setMode('arena');
          setRoutingWireId(null);
          setCompactDock('canvas');
        }}>Arena</button>
        <button type="button" aria-pressed={compactDock === 'more'} onClick={() => setCompactDock((dock) => dock === 'more' ? 'canvas' : 'more')}>More</button>
      </nav>

      {/* Bottom Precision CAD Status Bar */}
      <footer className="status-bar">
        {(history.rejection || saveError) && (
          <span role="alert">{history.rejection ?? saveError}</span>
        )}
        <div className="status-group">
          <span>Units <strong>mm</strong></span>
          <span>Snap <strong>{snapMm}</strong></span>
          <span>Turn <strong>15°</strong></span>
          <span>
            X {cursorMm.x.toFixed(1)} · Y {cursorMm.y.toFixed(1)}
          </span>
          <span>Parts <strong>{project.components.length}</strong></span>
          <span>{selectionLabel}</span>
        </div>

        <div className="status-group">
          <span>{analysis.budget.unknownMassCount ? 'Known mass' : 'Mass'} <strong>{analysis.budget.totalMassGrams} g</strong></span>
          <span>{analysis.budget.unknownCostCount ? 'Known cost est.' : 'Est.'} <strong>{formatInr(analysis.budget.totalCostUsd)}</strong></span>
          {diagCount === 0 ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--green)', fontWeight: 700 }}>
              <CheckCircle2 size={12} /> No problems
            </span>
          ) : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--amber)', fontWeight: 700 }}>
              <AlertTriangle size={12} /> {diagCount} issue{diagCount === 1 ? '' : 's'}
            </span>
          )}
        </div>
      </footer>

      {exportOpen && (
        <Suspense fallback={<p role="status">Loading the build package…</p>}>
          <ExportModal project={project} analysis={visibleAnalysis} onClose={() => setExportOpen(false)} />
        </Suspense>
      )}
      <ConfirmDialog request={confirmRequest} onClose={closeConfirm} />
      {projectLibraryOpen && (
        <ProjectLibraryDialog activeId={projectId} onOpen={openSavedProject} onClose={() => setProjectLibraryOpen(false)} />
      )}
    </div>
  );
}
