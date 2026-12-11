import * as THREE from 'three';
import { createWebGlRenderer } from './webGlRenderer';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import { getArenaElementSpec } from '../catalog/arenaPresets';
import type { ArenaTelemetry, ArenaVehicleMode } from '../engine/arenaPhysics';
import {
  DEFAULT_ARENA_CONFIG,
  type ArenaConfig,
  type ArenaObstacle,
  type ArenaObstacleKind,
  type Vec3,
} from '../schema/projectSchema';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildArenaObstacleGroup, disposeArenaObstacleGroup } from './arenaMeshes';
import { buildArenaEnvironment, type BuiltEnvironment } from './arenaEnvironment';
import { buildArenaVehicle, type ArenaVehicleVisual } from './arenaVehicle';
import type { VehicleSnapshot } from './WorkbenchScene';

export type ArenaCameraMode = 'orbit' | 'chase' | 'top';
export type ArenaEditTool = 'select' | 'draw_wall' | ArenaObstacleKind;

export interface ArenaSceneCallbacks {
  onSelectObstacle: (id: string | null) => void;
  onMoveObstacle: (id: string, position: Vec3) => void;
  onPlaceObstacle: (kind: ArenaObstacleKind, x: number, z: number) => void;
  onDrawWall: (cx: number, cz: number, lengthM: number, rotationY: number) => void;
}

/**
 * The 3D arena: the selected test world (arenaEnvironment.ts) with its elements (arenaMeshes.ts), the vehicle as
 * built on the bench, the live range beam, the driven path and mapped scan points, element placing and dragging,
 * chase / orbit / top cameras and the ESP32-CAM picture-in-picture.
 */
const TRAIL_CAPACITY = 900;
const BEAM_CLEAR = 0x2f9e6b;
const BEAM_NEAR = 0xe0a21a;
const BEAM_CLOSE = 0xd23b2e;
export class ArenaScene {
  private readonly container: HTMLElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly fpvCamera: THREE.PerspectiveCamera;
  private readonly orbit: OrbitControls;
  private readonly transform: TransformControls;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  private readonly envRoot = new THREE.Group();
  private readonly vehicleRoot = new THREE.Group();
  private readonly obstacleRoot = new THREE.Group();
  private readonly obstacleGroups = new Map<string, THREE.Group>();

  private roverVisual!: ArenaVehicleVisual;
  private droneVisual!: ArenaVehicleVisual;
  private envTarget: THREE.WebGLRenderTarget | null = null;
  private environment: BuiltEnvironment | null = null;
  private hemiLight!: THREE.HemisphereLight;
  private sunLight!: THREE.DirectionalLight;

  private ultrasonicLine!: THREE.Line;
  private ultrasonicHitDot!: THREE.Mesh;
  private trailLine!: THREE.Line;
  private scanPoints!: THREE.Points;
  private selectionBox: THREE.BoxHelper | null = null;
  private ghostMesh: THREE.Group | null = null;
  private wallDrawStart: THREE.Vector3 | null = null;
  private wallPreviewMesh: THREE.Mesh | null = null;

  private lastPointCount = -1;
  private readonly scratch = new THREE.Vector3();
  private cameraMode: ArenaCameraMode = 'chase';
  private showCamPip = true;
  private vehicleMode: ArenaVehicleMode = 'rover';
  private arenaConfig: ArenaConfig;
  private editTool: ArenaEditTool = 'select';
  private selectedObstacleId: string | null = null;
  private isDraggingGizmo = false;
  private callbacks: ArenaSceneCallbacks;

  constructor(
    container: HTMLElement,
    obstacles: ArenaObstacle[],
    arenaConfig: ArenaConfig = DEFAULT_ARENA_CONFIG,
    vehicleMode: ArenaVehicleMode = 'rover',
    callbacks?: ArenaSceneCallbacks,
  ) {
    this.container = container;
    this.arenaConfig = { ...arenaConfig };
    this.vehicleMode = vehicleMode;
    this.callbacks = callbacks ?? {
      onSelectObstacle: () => undefined,
      onMoveObstacle: () => undefined,
      onPlaceObstacle: () => undefined,
      onDrawWall: () => undefined,
    };

    this.scene = new THREE.Scene();

    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    this.camera = new THREE.PerspectiveCamera(48, w / h, 0.05, 220);
    this.camera.position.set(2.0, 2.8, 4.4);

    this.fpvCamera = new THREE.PerspectiveCamera(72, 4 / 3, 0.03, 35);
    this.fpvCamera.position.set(0, 0.135, -0.09);
    this.vehicleRoot.add(this.fpvCamera);

    this.renderer = createWebGlRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.autoClear = false;
    container.appendChild(this.renderer.domElement);

    this.orbit = new OrbitControls(this.camera, this.renderer.domElement);
    this.orbit.enableDamping = true;
    this.orbit.maxPolarAngle = Math.PI / 2 - 0.04;
    this.orbit.target.set(0, 0.2, 0.5);

    this.transform = new TransformControls(this.camera, this.renderer.domElement);
    this.transform.setSize(0.75);
    this.transform.setMode('translate');
    this.transform.showX = true;
    this.transform.showY = false;
    this.transform.showZ = true;
    this.transform.addEventListener('dragging-changed', (ev) => {
      const dragging = Boolean(ev.value);
      this.isDraggingGizmo = dragging;
      this.orbit.enabled = !dragging && this.cameraMode === 'orbit';
      if (!dragging) this.commitDraggedObstacle();
    });
    this.transform.addEventListener('objectChange', () => {
      const obj = this.transform.object;
      if (obj) {
        const hw = this.arenaConfig.widthM / 2 - 0.15;
        const hl = this.arenaConfig.lengthM / 2 - 0.15;
        obj.position.x = Math.max(-hw, Math.min(hw, Math.round(obj.position.x * 20) / 20));
        obj.position.y = 0;
        obj.position.z = Math.max(-hl, Math.min(hl, Math.round(obj.position.z * 20) / 20));
        this.selectionBox?.update();
      }
    });
    this.scene.add(this.transform.getHelper());

    this.setupLighting();
    this.buildVehicles();
    this.buildVisualHelpers();

    this.scene.add(this.envRoot);
    this.scene.add(this.vehicleRoot);
    this.scene.add(this.obstacleRoot);

    this.rebuildEnvironment();
    this.syncObstacles(obstacles);
    this.bindEvents();
  }

  /**
   * Switches between Orbit, Chase, and Top-Down camera views.
   */
  public setCameraMode(mode: ArenaCameraMode): void {
    this.cameraMode = mode;
    this.orbit.enabled = mode === 'orbit';
    if (mode === 'orbit') {
      const span = Math.max(this.arenaConfig.widthM, this.arenaConfig.lengthM);
      this.camera.position.set(span * 0.45, span * 0.55, span * 0.65);
      this.orbit.target.set(0, 0.2, 0);
      this.orbit.update();
    }
  }

  /**
   * Switches between 2WD ground rover and 5" quadcopter drone visual models.
   */
  public setVehicleMode(mode: ArenaVehicleMode): void {
    this.vehicleMode = mode;
    this.roverVisual.group.visible = mode === 'rover';
    this.droneVisual.group.visible = mode === 'drone';
    this.fpvCamera.position.set(0, mode === 'drone' ? 0.06 : 0.135, -0.09);
  }

  /**
   * Updates the Arena dimensions, environment theme, and perimeter walls dynamically.
   */
  public setArenaConfig(config: ArenaConfig): void {
    this.arenaConfig = { ...config };
    this.rebuildEnvironment();
  }

  /**
   * Sets the interactive Arena Builder tool (`select`, `draw_wall`, or an obstacle kind to place).
   */
  public setEditTool(tool: ArenaEditTool): void {
    this.editTool = tool;
    this.clearGhostAndWallPreview();
    if (tool !== 'select') {
      this.transform.detach();
      this.orbit.enableRotate = false;
      this.renderer.domElement.style.cursor = 'crosshair';
    } else {
      this.orbit.enableRotate = true;
      this.renderer.domElement.style.cursor = 'default';
      this.syncTransformAttachment();
    }
  }

  /**
   * Highlights the selected Arena obstacle and attaches the XZ drag gizmo when in Select mode.
   */
  public setSelectedObstacle(id: string | null): void {
    this.selectedObstacleId = id;
    this.syncTransformAttachment();
  }

  /**
   * Cancels any active wall-drawing stroke or ghost placement preview.
   */
  public cancelPlacement(): void {
    this.clearGhostAndWallPreview();
  }

  /**
   * Enables or disables the bottom-left ESP32-CAM First-Person Picture-in-Picture feed.
   */
  public setShowCamPip(enabled: boolean): void {
    this.showCamPip = enabled;
  }

  /**
   * Rebuilds all 3D obstacle, wall, tree, gate, and shape meshes to match the current project list.
   */
  public syncObstacles(obstacles: ArenaObstacle[]): void {
    this.transform.detach();
    if (this.selectionBox) {
      this.scene.remove(this.selectionBox);
      this.selectionBox = null;
    }
    while (this.obstacleRoot.children.length > 0) {
      const c = this.obstacleRoot.children[0];
      if (!c) break;
      this.obstacleRoot.remove(c);
      disposeArenaObstacleGroup(c);
    }
    this.obstacleGroups.clear();

    for (const obs of obstacles) {
      const group = buildArenaObstacleGroup(obs, false);
      this.obstacleGroups.set(obs.id, group);
      this.obstacleRoot.add(group);
    }
    this.syncTransformAttachment();
  }

  /**
   * Synchronizes vehicle pose, wheels/propellers, LED glow, ultrasonic beam, path ribbon, and SLAM cloud, then renders.
   */
  public render(
    dt: number,
    pose: { position: Vec3; quaternion: [number, number, number, number] },
    telemetry: ArenaTelemetry,
    statusLedPwm: number,
    mappedPoints?: ReadonlyArray<[number, number]>,
  ): void {
    this.vehicleRoot.position.set(pose.position[0], pose.position[1], pose.position[2]);
    this.vehicleRoot.quaternion.set(
      pose.quaternion[0],
      pose.quaternion[1],
      pose.quaternion[2],
      pose.quaternion[3],
    );

    if (this.vehicleMode === 'rover') {
      for (const w of this.roverVisual.leftWheels) w.rotation.x -= telemetry.leftWheelCmd * dt * 12;
      for (const w of this.roverVisual.rightWheels) w.rotation.x -= telemetry.rightWheelCmd * dt * 12;
      for (const m of this.roverVisual.leds) m.emissiveIntensity = 0.15 + (statusLedPwm / 255) * 2.4;
    } else {
      const spin = (0.18 + telemetry.propThrottle * 1.6) * dt * 44;
      this.droneVisual.props.forEach((p, idx) => {
        p.rotation.y += idx % 2 === 0 ? spin : -spin;
      });
      for (const m of this.droneVisual.leds) m.emissiveIntensity = 0.4 + telemetry.propThrottle * 1.8;
    }

    this.updateUltrasonicVisual(telemetry);
    this.updateTrailVisual(telemetry.trail);
    if (mappedPoints) {
      this.updateMappedPoints(mappedPoints);
    }
    this.updateCamera();

    const w = this.container.clientWidth;
    const h = this.container.clientHeight;

    // 1. Main arena pass
    this.renderer.setScissorTest(false);
    this.renderer.setViewport(0, 0, w, h);
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);

    // 2. ESP32-CAM / FPV First-Person PiP pass (bottom-left inset)
    if (this.showCamPip && w > 420 && h > 280) {
      const pipW = Math.min(220, Math.floor(w * 0.27));
      const pipH = Math.floor(pipW * 0.72);
      const pad = 14;
      this.renderer.setScissorTest(true);
      this.renderer.setScissor(pad, pad, pipW, pipH);
      this.renderer.setViewport(pad, pad, pipW, pipH);
      this.renderer.clearDepth();
      this.ultrasonicLine.visible = false;
      this.renderer.render(this.scene, this.fpvCamera);
      this.ultrasonicLine.visible = true;
      this.renderer.setScissorTest(false);
    }
  }

  /**
   * Resizes the WebGL canvas when the container dimensions change.
   */
  public resize(): void {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  /**
   * Disposes listeners, gizmo, controls, and WebGL resources cleanly.
   */
  public dispose(): void {
    this.unbindEvents();
    this.transform.dispose();
    this.orbit.dispose();
    this.envTarget?.dispose();
    this.environment?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }

  private setupLighting(): void {
    // the same soft studio reflections as the bench, so metal, solder mask and plastics read the same here
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.envTarget = pmrem.fromScene(room, 0.035);
    room.dispose();
    this.scene.environment = this.envTarget.texture;
    this.scene.environmentIntensity = 0.45;
    pmrem.dispose();

    this.hemiLight = new THREE.HemisphereLight(0xffffff, 0x9a9da2, 0.8);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffffff, 1.5);
    this.sunLight.position.set(8, 14, 10);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight, this.sunLight.target);
  }

  /**
   * Shows the vehicles as they look on the bench: the user's own build when it is a rover or a quad (from
   * `WorkbenchScene.snapshotModel`), otherwise the bench's ready-made rover and quad.
   */
  public setVehicleModel(snapshot: VehicleSnapshot | null): void {
    this.buildVehicles(snapshot);
  }

  private buildVehicles(snapshot: VehicleSnapshot | null = null): void {
    if (this.roverVisual) this.vehicleRoot.remove(this.roverVisual.group);
    if (this.droneVisual) this.vehicleRoot.remove(this.droneVisual.group);
    this.roverVisual = buildArenaVehicle('rover', snapshot);
    this.droneVisual = buildArenaVehicle('drone', snapshot);
    this.roverVisual.group.visible = this.vehicleMode === 'rover';
    this.droneVisual.group.visible = this.vehicleMode === 'drone';
    this.vehicleRoot.add(this.roverVisual.group, this.droneVisual.group);
  }

  private rebuildEnvironment(): void {
    if (this.environment) {
      this.envRoot.remove(this.environment.root);
      this.environment.dispose();
    }
    this.environment = buildArenaEnvironment(this.arenaConfig);
    this.envRoot.add(this.environment.root);

    const light = this.environment.lighting;
    this.scene.background = light.background;
    this.scene.fog = light.fog;
    this.scene.environmentIntensity = light.environmentIntensity;
    this.renderer.toneMappingExposure = light.exposure;
    this.hemiLight.color.setHex(light.hemiSky);
    this.hemiLight.groundColor.setHex(light.hemiGround);
    this.hemiLight.intensity = light.hemiIntensity;
    this.sunLight.color.setHex(light.sunColor);
    this.sunLight.intensity = light.sunIntensity;

    // the shadow frustum covers the arena and no more, so shadows stay sharp in small worlds
    const { widthM, lengthM } = this.arenaConfig;
    const half = Math.max(widthM, lengthM) * 0.62 + 1;
    const [sx, sy, sz] = light.sunPosition;
    const reach = Math.max(1, half / 8);
    this.sunLight.position.set(sx * reach, sy * reach, sz * reach);
    this.sunLight.target.position.set(0, 0, 0);
    const cam = this.sunLight.shadow.camera;
    cam.left = -half;
    cam.right = half;
    cam.top = half;
    cam.bottom = -half;
    cam.near = 0.5;
    cam.far = Math.hypot(sx, sy, sz) * reach + half * 2;
    cam.updateProjectionMatrix();
    this.sunLight.shadow.mapSize.set(half > 9 ? 4096 : 2048, half > 9 ? 4096 : 2048);
    this.sunLight.shadow.map?.dispose();
    this.sunLight.shadow.map = null;
  }

  private buildVisualHelpers(): void {
    // the beam, trail and scan cloud keep one buffer each and update it in place every frame
    const beamGeo = new THREE.BufferGeometry();
    beamGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
    this.ultrasonicLine = new THREE.Line(
      beamGeo,
      new THREE.LineBasicMaterial({ color: BEAM_CLEAR, transparent: true, opacity: 0.9, depthWrite: false }),
    );
    this.ultrasonicLine.frustumCulled = false;
    this.scene.add(this.ultrasonicLine);

    this.ultrasonicHitDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 12, 12),
      new THREE.MeshBasicMaterial({ color: BEAM_CLEAR }),
    );
    this.ultrasonicHitDot.visible = false;
    this.scene.add(this.ultrasonicHitDot);

    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL_CAPACITY * 3), 3));
    trailGeo.setDrawRange(0, 0);
    this.trailLine = new THREE.Line(
      trailGeo,
      new THREE.LineBasicMaterial({ color: 0x1f6fb2, transparent: true, opacity: 0.9, depthWrite: false }),
    );
    this.trailLine.frustumCulled = false;
    this.scene.add(this.trailLine);

    this.scanPoints = new THREE.Points(
      new THREE.BufferGeometry(),
      new THREE.PointsMaterial({ color: 0xf26b1d, size: 0.05, sizeAttenuation: true }),
    );
    this.scene.add(this.scanPoints);
  }

  private syncTransformAttachment(): void {
    if (this.selectionBox) {
      this.scene.remove(this.selectionBox);
      this.selectionBox = null;
    }
    if (this.editTool === 'select' && this.selectedObstacleId) {
      const grp = this.obstacleGroups.get(this.selectedObstacleId);
      if (grp) {
        this.transform.attach(grp);
        this.selectionBox = new THREE.BoxHelper(grp, 0x1f6fb2);
        this.scene.add(this.selectionBox);
        return;
      }
    }
    this.transform.detach();
  }

  private commitDraggedObstacle(): void {
    const obj = this.transform.object;
    if (!obj || !this.selectedObstacleId) return;
    this.callbacks.onMoveObstacle(this.selectedObstacleId, [
      Number(obj.position.x.toFixed(2)),
      0,
      Number(obj.position.z.toFixed(2)),
    ]);
  }

  private clearGhostAndWallPreview(): void {
    this.wallDrawStart = null;
    if (this.ghostMesh) {
      this.scene.remove(this.ghostMesh);
      this.ghostMesh = null;
    }
    if (this.wallPreviewMesh) {
      this.scene.remove(this.wallPreviewMesh);
      this.wallPreviewMesh = null;
    }
  }

  private updatePointer(ev: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private raycastFloor(ev: PointerEvent): THREE.Vector3 | null {
    this.updatePointer(ev);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const pt = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(this.floorPlane, pt)) return null;
    const hw = this.arenaConfig.widthM / 2 - 0.1;
    const hl = this.arenaConfig.lengthM / 2 - 0.1;
    pt.x = Math.max(-hw, Math.min(hw, Math.round(pt.x * 10) / 10));
    pt.y = 0;
    pt.z = Math.max(-hl, Math.min(hl, Math.round(pt.z * 10) / 10));
    return pt;
  }

  private handlePointerMove = (ev: PointerEvent): void => {
    if (this.isDraggingGizmo || this.editTool === 'select') return;
    const pt = this.raycastFloor(ev);
    if (!pt) return;

    if (this.editTool === 'draw_wall') {
      if (this.wallDrawStart) {
        const dx = pt.x - this.wallDrawStart.x;
        const dz = pt.z - this.wallDrawStart.z;
        const len = Math.max(0.3, Math.hypot(dx, dz));
        const rotY = -Math.atan2(dz, dx);
        const h = Math.max(0.65, this.arenaConfig.wallHeightM || 0.85);
        if (!this.wallPreviewMesh) {
          this.wallPreviewMesh = new THREE.Mesh(
            new THREE.BoxGeometry(1, h, 0.14),
            new THREE.MeshBasicMaterial({ color: 0x1f6fb2, transparent: true, opacity: 0.45 }),
          );
          this.scene.add(this.wallPreviewMesh);
        }
        this.wallPreviewMesh.scale.set(len, 1, 1);
        this.wallPreviewMesh.position.set(
          (this.wallDrawStart.x + pt.x) / 2,
          h / 2,
          (this.wallDrawStart.z + pt.z) / 2,
        );
        this.wallPreviewMesh.rotation.y = rotY;
      }
      return;
    }

    // Live translucent ghost preview for placing any element (tree, gate, wall, box, cone...)
    if (!this.ghostMesh) {
      const spec = getArenaElementSpec(this.editTool);
      this.ghostMesh = buildArenaObstacleGroup(
        {
          id: '__ghost__',
          kind: this.editTool,
          label: spec.label,
          position: [pt.x, 0, pt.z],
          size: [...spec.defaultSize],
          color: spec.defaultColor,
          rotationY: 0,
        },
        true,
      );
      this.scene.add(this.ghostMesh);
    } else {
      this.ghostMesh.position.set(pt.x, 0, pt.z);
    }
  };

  private handlePointerDown = (ev: PointerEvent): void => {
    if (ev.button !== 0 || this.isDraggingGizmo) return;

    // 1. Draw Wall (2-click start -> end)
    if (this.editTool === 'draw_wall') {
      const pt = this.raycastFloor(ev);
      if (!pt) return;
      if (!this.wallDrawStart) {
        this.wallDrawStart = pt.clone();
      } else {
        const dx = pt.x - this.wallDrawStart.x;
        const dz = pt.z - this.wallDrawStart.z;
        const len = Math.max(0.35, Number(Math.hypot(dx, dz).toFixed(2)));
        const rotY = Number((-Math.atan2(dz, dx)).toFixed(3));
        const cx = Number(((this.wallDrawStart.x + pt.x) / 2).toFixed(2));
        const cz = Number(((this.wallDrawStart.z + pt.z) / 2).toFixed(2));
        this.clearGhostAndWallPreview();
        this.callbacks.onDrawWall(cx, cz, len, rotY);
      }
      return;
    }

    // 2. Click-to-place any Arena Element
    if (this.editTool !== 'select') {
      const pt = this.raycastFloor(ev);
      if (!pt) return;
      this.callbacks.onPlaceObstacle(this.editTool, pt.x, pt.z);
      return;
    }

    // 3. Select obstacle in Arena
    this.updatePointer(ev);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.obstacleRoot.children, true);
    if (hits[0]) {
      const oid = String(hits[0].object.userData.obstacleId ?? '');
      this.callbacks.onSelectObstacle(oid || null);
      return;
    }
    this.callbacks.onSelectObstacle(null);
  };

  private bindEvents(): void {
    this.renderer.domElement.addEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
  }

  private unbindEvents(): void {
    this.renderer.domElement.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
  }

  private updateUltrasonicVisual(tel: ArenaTelemetry): void {
    const [ox, oy, oz] = tel.rayOrigin;
    let ex: number;
    let ey: number;
    let ez: number;
    if (tel.rayHit) {
      [ex, ey, ez] = tel.rayHit;
      this.ultrasonicHitDot.position.set(ex, ey, ez);
      this.ultrasonicHitDot.visible = true;
    } else {
      this.scratch.set(0, 0, -2.5).applyQuaternion(this.vehicleRoot.quaternion);
      ex = ox + this.scratch.x;
      ey = oy;
      ez = oz + this.scratch.z;
      this.ultrasonicHitDot.visible = false;
    }
    const color = tel.ultrasonicCm === null || tel.ultrasonicCm > 45 ? BEAM_CLEAR : tel.ultrasonicCm > 20 ? BEAM_NEAR : BEAM_CLOSE;
    (this.ultrasonicLine.material as THREE.LineBasicMaterial).color.setHex(color);
    (this.ultrasonicHitDot.material as THREE.MeshBasicMaterial).color.setHex(color);
    const attr = this.ultrasonicLine.geometry.getAttribute('position') as THREE.BufferAttribute;
    attr.setXYZ(0, ox, oy, oz);
    attr.setXYZ(1, ex, ey, ez);
    attr.needsUpdate = true;
  }

  private updateTrailVisual(trail: Array<[number, number]>): void {
    const geo = this.trailLine.geometry;
    const attr = geo.getAttribute('position') as THREE.BufferAttribute;
    const count = Math.min(TRAIL_CAPACITY, trail.length);
    const first = trail.length - count;
    for (let i = 0; i < count; i += 1) {
      const p = trail[first + i]!;
      attr.setXYZ(i, p[0], 0.012, p[1]);
    }
    attr.needsUpdate = count > 0;
    geo.setDrawRange(0, count < 2 ? 0 : count);
  }

  private updateMappedPoints(points: ReadonlyArray<[number, number]>): void {
    if (points.length === this.lastPointCount) return;
    this.lastPointCount = points.length;
    this.scanPoints.geometry.dispose();
    if (points.length === 0) {
      this.scanPoints.geometry = new THREE.BufferGeometry();
      return;
    }
    const positions = new Float32Array(points.length * 3);
    points.forEach(([x, z], i) => {
      positions[i * 3] = x;
      positions[i * 3 + 1] = 0.08;
      positions[i * 3 + 2] = z;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.scanPoints.geometry = geo;
  }

  private updateCamera(): void {
    const pos = this.vehicleRoot.position;
    if (this.cameraMode === 'chase') {
      // close enough to see the build itself (it is real size: a 22 cm rover, a 25 cm quad), looking a little ahead
      const distBack = this.vehicleMode === 'drone' ? 0.8 : 0.55;
      const liftY = this.vehicleMode === 'drone' ? 0.45 : 0.32;
      const yawOnly = new THREE.Euler(0, new THREE.Euler().setFromQuaternion(this.vehicleRoot.quaternion, 'YXZ').y, 0);
      const behind = new THREE.Vector3(0, liftY, distBack).applyEuler(yawOnly);
      const desired = pos.clone().add(behind);
      this.camera.position.lerp(desired, 0.09);
      const ahead = new THREE.Vector3(0, 0.03, -0.35).applyEuler(yawOnly).add(pos);
      this.camera.lookAt(ahead);
    } else if (this.cameraMode === 'top') {
      // straight down over the whole arena, framed to fit the view
      const fovV = THREE.MathUtils.degToRad(this.camera.fov);
      const fitL = (this.arenaConfig.lengthM * 1.08) / 2 / Math.tan(fovV / 2);
      const fitW = (this.arenaConfig.widthM * 1.08) / 2 / Math.tan(fovV / 2) / Math.max(0.2, this.camera.aspect);
      const desired = this.scratch.set(0, Math.max(fitL, fitW), 0.001);
      this.camera.position.lerp(desired, 0.12);
      this.camera.lookAt(0, 0, 0);
    } else {
      this.orbit.update();
    }
  }
}
