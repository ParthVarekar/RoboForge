import * as THREE from 'three';
import { floorLinesFor, getArenaWorld, startPoseFor, type ArenaSurface, type FloorLine } from '../catalog/arenaWorlds';
import type { ArenaConfig } from '../schema/projectSchema';

/**
 * The look of each arena world: the floor surface, its markings, the perimeter, the surroundings beyond it and the
 * light. Geometry that collides is defined in engine/arenaPhysics.ts; everything here is what the camera sees,
 * except the line track's line, which is drawn from the same points the line sensors read.
 */

export interface ArenaLighting {
  background: THREE.Color;
  fog: THREE.Fog;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  sunColor: number;
  sunIntensity: number;
  sunPosition: [number, number, number];
  environmentIntensity: number;
  exposure: number;
}

export interface BuiltEnvironment {
  root: THREE.Group;
  lighting: ArenaLighting;
  dispose: () => void;
}

type Rand = () => number;

function seeded(seed: number): Rand {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

/* ------------------------------------------------------------------ surface textures (canvas, cached) */

const surfaceCache = new Map<string, THREE.CanvasTexture>();
const PX_PER_TILE = 512;

/** A tileable surface texture covering `tileM` metres. */
function surfaceTexture(surface: ArenaSurface | 'hall' | 'dirt', tileM: number): THREE.CanvasTexture {
  const key = `${surface}:${tileM}`;
  const cached = surfaceCache.get(key);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = PX_PER_TILE;
  canvas.height = PX_PER_TILE;
  const ctx = canvas.getContext('2d')!;
  const rand = seeded(surface.length * 7919 + Math.round(tileM * 100));
  const s = PX_PER_TILE;
  const pxPerM = s / tileM;
  const speckle = (count: number, colors: string[], min: number, max: number) => {
    for (let i = 0; i < count; i += 1) {
      ctx.fillStyle = colors[i % colors.length]!;
      const r = min + rand() * (max - min);
      ctx.fillRect(rand() * s, rand() * s, r, r);
    }
  };
  const gridLines = (stepM: number, color: string, width: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    for (let m = 0; m <= tileM + 1e-6; m += stepM) {
      const p = Math.round(m * pxPerM) + 0.5;
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(s, p); ctx.stroke();
    }
  };

  switch (surface) {
    case 'epoxy':
      ctx.fillStyle = '#c9ccd0';
      ctx.fillRect(0, 0, s, s);
      speckle(5200, ['rgba(255,255,255,0.18)', 'rgba(70,74,80,0.10)', 'rgba(150,154,160,0.16)'], 1, 2.4);
      gridLines(0.5, 'rgba(60,64,70,0.16)', 1.2);
      break;
    case 'vinyl_mat':
      ctx.fillStyle = '#f2f2ef';
      ctx.fillRect(0, 0, s, s);
      speckle(1800, ['rgba(0,0,0,0.025)', 'rgba(255,255,255,0.5)'], 1, 3);
      break;
    case 'concrete': {
      ctx.fillStyle = '#9a9894';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 60; i += 1) {
        const g = ctx.createRadialGradient(rand() * s, rand() * s, 0, rand() * s, rand() * s, 40 + rand() * 120);
        g.addColorStop(0, `rgba(${rand() < 0.5 ? '70,68,64' : '190,188,182'},0.10)`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
      }
      speckle(6000, ['rgba(60,58,55,0.16)', 'rgba(210,208,204,0.14)'], 0.8, 2);
      gridLines(2, 'rgba(50,48,46,0.35)', 2);
      break;
    }
    case 'asphalt':
      ctx.fillStyle = '#3d3f42';
      ctx.fillRect(0, 0, s, s);
      speckle(16000, ['rgba(0,0,0,0.22)', 'rgba(140,140,138,0.20)', 'rgba(90,90,88,0.25)'], 0.8, 2.2);
      break;
    case 'grass':
    case 'turf': {
      const base = surface === 'grass' ? '#4f6b34' : '#5b7d3a';
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 90; i += 1) {
        const x = rand() * s;
        const y = rand() * s;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 30 + rand() * 90);
        g.addColorStop(0, rand() < 0.5 ? 'rgba(96,120,58,0.35)' : 'rgba(58,82,38,0.35)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, s, s);
      }
      for (let i = 0; i < 14000; i += 1) {
        ctx.fillStyle = i % 3 === 0 ? 'rgba(120,150,72,0.35)' : i % 3 === 1 ? 'rgba(40,62,28,0.30)' : 'rgba(150,160,90,0.18)';
        ctx.fillRect(rand() * s, rand() * s, 1, 2 + rand() * 4);
      }
      break;
    }
    case 'dirt':
      ctx.fillStyle = '#7a6a52';
      ctx.fillRect(0, 0, s, s);
      speckle(9000, ['rgba(60,48,34,0.25)', 'rgba(160,146,120,0.22)'], 1, 3);
      break;
    case 'grid':
      ctx.fillStyle = '#e4e6e9';
      ctx.fillRect(0, 0, s, s);
      gridLines(0.25, 'rgba(90,96,104,0.14)', 1);
      gridLines(1, 'rgba(60,66,74,0.32)', 1.6);
      break;
    case 'hall':
    default:
      ctx.fillStyle = '#b5b8bc';
      ctx.fillRect(0, 0, s, s);
      speckle(3000, ['rgba(255,255,255,0.12)', 'rgba(60,64,70,0.08)'], 1, 2.5);
      break;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  surfaceCache.set(key, tex);
  return tex;
}

/** A plane on the floor with a surface texture tiled at its real size. */
function surfacePlane(surface: ArenaSurface | 'hall' | 'dirt', width: number, length: number, tileM: number, roughness: number, y = 0): THREE.Mesh {
  const tex = surfaceTexture(surface, tileM).clone();
  tex.needsUpdate = true;
  tex.repeat.set(width / tileM, length / tileM);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, length),
    new THREE.MeshStandardMaterial({ map: tex, roughness, metalness: 0 }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.receiveShadow = true;
  return mesh;
}

/* ------------------------------------------------------------------ markings */

const paint = (color: number, opacity = 1) =>
  new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });

/** A flat strip of paint following a polyline. */
function ribbon(points: ReadonlyArray<readonly [number, number]>, width: number, closed: boolean, material: THREE.Material, y = 0.003): THREE.Mesh {
  const n = points.length;
  const pos: number[] = [];
  const idx: number[] = [];
  const count = closed ? n + 1 : n;
  for (let i = 0; i < count; i += 1) {
    const p = points[i % n]!;
    const prev = points[closed ? (i - 1 + n) % n : Math.max(0, i - 1)]!;
    const next = points[closed ? (i + 1) % n : Math.min(n - 1, i + 1)]!;
    let dx = next[0] - prev[0];
    let dz = next[1] - prev[1];
    const len = Math.hypot(dx, dz) || 1;
    dx /= len;
    dz /= len;
    const nx = -dz * (width / 2);
    const nz = dx * (width / 2);
    pos.push(p[0] + nx, y, p[1] + nz, p[0] - nx, y, p[1] - nz);
    if (i > 0) {
      const a = (i - 1) * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.renderOrder = 1;
  return mesh;
}

function rectOutline(cx: number, cz: number, w: number, l: number, lineW: number, material: THREE.Material, y = 0.003): THREE.Mesh {
  const hw = w / 2;
  const hl = l / 2;
  return ribbon([[cx - hw, cz - hl], [cx + hw, cz - hl], [cx + hw, cz + hl], [cx - hw, cz + hl]], lineW, true, material, y);
}

/** A floor decal from a small canvas drawing (start box, landing pad). */
function decal(width: number, length: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void): THREE.Mesh {
  const canvas = document.createElement('canvas');
  const ppm = 256;
  canvas.width = Math.round(width * ppm);
  canvas.height = Math.round(length * ppm);
  const ctx = canvas.getContext('2d')!;
  draw(ctx, canvas.width, canvas.height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, length),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.004;
  mesh.renderOrder = 2;
  return mesh;
}

function startBox(color: string): THREE.Mesh {
  return decal(0.36, 0.44, (ctx, w, h) => {
    const lw = Math.round(w * 0.05);
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.strokeRect(lw / 2, lw / 2, w - lw, h - lw);
    // an arrow showing the start heading (-Z, up the map)
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(w / 2, h * 0.2);
    ctx.lineTo(w * 0.66, h * 0.38);
    ctx.lineTo(w * 0.34, h * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.font = `600 ${Math.round(h * 0.11)}px Inter, Segoe UI, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('START', w / 2, h * 0.78);
  });
}

function landingPad(): THREE.Mesh {
  return decal(1.4, 1.4, (ctx, w) => {
    const c = w / 2;
    ctx.fillStyle = 'rgba(30,32,36,0.92)';
    ctx.beginPath(); ctx.arc(c, c, c * 0.98, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f2f2ef';
    ctx.lineWidth = w * 0.025;
    ctx.beginPath(); ctx.arc(c, c, c * 0.84, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#f2f2ef';
    const bw = w * 0.07;
    ctx.fillRect(c - w * 0.2, c - w * 0.24, bw, w * 0.48);
    ctx.fillRect(c + w * 0.2 - bw, c - w * 0.24, bw, w * 0.48);
    ctx.fillRect(c - w * 0.2, c - bw / 2, w * 0.4, bw);
  });
}

/* ------------------------------------------------------------------ perimeter */

function perimeter(config: ArenaConfig, material: THREE.Material, trim?: { material: THREE.Material; height: number }): THREE.Group {
  const group = new THREE.Group();
  const { widthM: w, lengthM: l, wallHeightM: h } = config;
  const t = 0.1;
  const specs: Array<[number, number, number, number]> = [
    [0, -l / 2 - t / 2, w + 2 * t, t],
    [0, l / 2 + t / 2, w + 2 * t, t],
    [-w / 2 - t / 2, 0, t, l],
    [w / 2 + t / 2, 0, t, l],
  ];
  for (const [x, z, sx, sz] of specs) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(sx, h, sz), material);
    wall.position.set(x, h / 2, z);
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);
    if (trim) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(sx + 0.004, Math.min(trim.height, h), sz + 0.004), trim.material);
      band.position.set(x, Math.min(trim.height, h) / 2, z);
      group.add(band);
    }
  }
  return group;
}

/** Hazard stripes for the warehouse walls' base band. */
function hazardMaterial(): THREE.MeshStandardMaterial {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#e8b21c';
  ctx.fillRect(0, 0, 256, 32);
  ctx.fillStyle = '#1d1f22';
  for (let x = -32; x < 256 + 32; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 32); ctx.lineTo(x + 16, 32); ctx.lineTo(x + 32, 0); ctx.lineTo(x + 16, 0);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(12, 1);
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 });
}

/* ------------------------------------------------------------------ surroundings */

/** A soft sky: deep blue overhead fading to a pale horizon. */
function skyDome(top: number, horizon: number): THREE.Mesh {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { top: { value: new THREE.Color(top) }, horizon: { value: new THREE.Color(horizon) } },
    vertexShader: 'varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 horizon; varying vec3 vDir; void main() { float t = pow(clamp(vDir.y, 0.0, 1.0), 0.55); gl_FragColor = vec4(mix(horizon, top, t), 1.0); }',
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(95, 32, 16), material);
  dome.renderOrder = -1;
  return dome;
}

/** A tree line beyond the arena edge (instanced, no collision), so outdoor worlds don't end in a void. */
function treeLine(config: ArenaConfig, density: number, rand: Rand): THREE.Group {
  const group = new THREE.Group();
  const spots: Array<[number, number, number]> = [];
  const hw = config.widthM / 2;
  const hl = config.lengthM / 2;
  for (let i = 0; i < 400 && spots.length < density; i += 1) {
    const angle = rand() * Math.PI * 2;
    const radius = Math.max(hw, hl) + 3 + rand() * 22;
    const x = Math.cos(angle) * radius * (hw / Math.max(hw, hl) * 0.4 + 0.6);
    const z = Math.sin(angle) * radius * (hl / Math.max(hw, hl) * 0.4 + 0.6);
    if (Math.abs(x) < hw + 2.5 && Math.abs(z) < hl + 2.5) continue;
    spots.push([x, z, 4 + rand() * 4]);
  }
  const trunks = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.12, 0.2, 1, 6),
    new THREE.MeshStandardMaterial({ color: 0x4a3a2c, roughness: 0.95 }),
    spots.length,
  );
  const crowns = new THREE.InstancedMesh(
    new THREE.ConeGeometry(1, 1, 8),
    new THREE.MeshStandardMaterial({ color: 0x2c4a32, roughness: 0.92 }),
    spots.length,
  );
  const m = new THREE.Matrix4();
  const tint = new THREE.Color();
  spots.forEach(([x, z, h], i) => {
    m.compose(new THREE.Vector3(x, h * 0.15, z), new THREE.Quaternion(), new THREE.Vector3(1, h * 0.3, 1));
    trunks.setMatrixAt(i, m);
    m.compose(new THREE.Vector3(x, h * 0.62, z), new THREE.Quaternion(), new THREE.Vector3(h * 0.26, h * 0.8, h * 0.26));
    crowns.setMatrixAt(i, m);
    crowns.setColorAt(i, tint.setHSL(0.36 + (rand() - 0.5) * 0.04, 0.3, 0.2 + rand() * 0.06));
  });
  trunks.castShadow = false;
  crowns.castShadow = false;
  group.add(trunks, crowns);
  return group;
}

/** A neutral hall around an indoor arena: a wider floor and distant walls, so the arena sits in a room. */
function hall(config: ArenaConfig, wallColor: number): THREE.Group {
  const group = new THREE.Group();
  const span = Math.max(config.widthM, config.lengthM);
  const size = span + 16;
  group.add(surfacePlane('hall', size, size, 4, 0.9, -0.004));
  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.95 });
  const h = 4.5;
  for (const [x, z, ry] of [[0, -size / 2, 0], [0, size / 2, Math.PI], [-size / 2, 0, Math.PI / 2], [size / 2, 0, -Math.PI / 2]] as const) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(size, h), wallMat);
    wall.position.set(x, h / 2, z);
    wall.rotation.y = ry;
    group.add(wall);
  }
  return group;
}

/* ------------------------------------------------------------------ worlds */

const INDOOR_LIGHT: ArenaLighting = {
  background: new THREE.Color(0xd9dcdf),
  fog: new THREE.Fog(0xd9dcdf, 18, 60),
  hemiSky: 0xffffff,
  hemiGround: 0x9a9da2,
  hemiIntensity: 0.85,
  sunColor: 0xffffff,
  sunIntensity: 1.5,
  sunPosition: [3, 12, 5],
  environmentIntensity: 0.5,
  exposure: 1.0,
};

function outdoorLight(config: ArenaConfig): ArenaLighting {
  const span = Math.max(config.widthM, config.lengthM);
  return {
    background: new THREE.Color(0xdbe5ee),
    fog: new THREE.Fog(0xdbe5ee, span * 1.4, 90),
    hemiSky: 0xcfe0f2,
    hemiGround: 0x4d5a36,
    hemiIntensity: 0.7,
    sunColor: 0xfff2dc,
    sunIntensity: 2.4,
    sunPosition: [10, 16, 6],
    environmentIntensity: 0.4,
    exposure: 1.0,
  };
}

export function buildArenaEnvironment(config: ArenaConfig): BuiltEnvironment {
  const root = new THREE.Group();
  const world = getArenaWorld(config.environment);
  const { widthM: w, lengthM: l } = config;
  const rand = seeded(4_211);
  const lighting = world.outdoor ? outdoorLight(config) : { ...INDOOR_LIGHT, fog: INDOOR_LIGHT.fog.clone(), background: INDOOR_LIGHT.background.clone() };
  const start = startPoseFor(config);
  const white = paint(0xf2f2ef);

  switch (config.environment) {
    case 'indoor_lab':
      root.add(hall(config, 0xe4e6e9));
      root.add(surfacePlane('epoxy', w, l, 2, 0.55));
      root.add(rectOutline(0, 0, w - 0.3, l - 0.3, 0.05, paint(0xe2b11f)));
      break;
    case 'line_track': {
      root.add(hall(config, 0xe4e6e9));
      root.add(surfacePlane('vinyl_mat', w, l, 2, 0.8));
      for (const line of floorLinesFor(config)) root.add(trackLine(line));
      break;
    }
    case 'warehouse_maze':
      root.add(hall(config, 0xcfd1d4));
      root.add(surfacePlane('concrete', w, l, 4, 0.82));
      root.add(rectOutline(0, 0, w - 0.5, l - 0.5, 0.08, paint(0xe2b11f)));
      break;
    case 'obstacle_course':
      root.add(skyDome(0x7ea7d4, 0xdbe5ee));
      root.add(surfacePlane('grass', w + 60, l + 60, 6, 0.95, -0.01));
      root.add(surfacePlane('asphalt', w + 2, l + 2, 3, 0.9, -0.002));
      root.add(rectOutline(0, 0, w - 0.25, l - 0.25, 0.08, white));
      root.add(treeLine(config, 70, rand));
      break;
    case 'forest_park':
      root.add(skyDome(0x7ea7d4, 0xdbe5ee));
      root.add(surfacePlane('grass', w + 70, l + 70, 6, 0.96, -0.002));
      // a worn path up the clear corridor
      root.add(dirtPath(l));
      root.add(treeLine(config, 160, rand));
      break;
    case 'drone_course':
      root.add(skyDome(0x7ea7d4, 0xdbe5ee));
      root.add(surfacePlane('turf', w + 70, l + 70, 6, 0.96, -0.004));
      root.add(mownStripes(w, l));
      root.add(rectOutline(0, 0, w, l, 0.1, white));
      root.add(treeLine(config, 110, rand));
      break;
    case 'sandbox_open':
    default:
      root.add(hall(config, 0xe4e6e9));
      root.add(surfacePlane('grid', w, l, 4, 0.7));
      break;
  }

  // the start mark: a landing pad where drones take off, a start box elsewhere
  if (config.environment === 'drone_course' || config.environment === 'forest_park') {
    const pad = landingPad();
    pad.position.set(start.x, 0.004, start.z);
    root.add(pad);
  } else {
    const box = startBox(config.environment === 'obstacle_course' ? '#f2f2ef' : config.environment === 'line_track' ? '#1f6fb2' : '#2b2f35');
    box.position.set(start.x, 0.004, start.z);
    root.add(box);
  }

  if (config.enclosed && config.wallHeightM > 0.02) {
    switch (config.environment) {
      case 'warehouse_maze':
        root.add(perimeter(config, new THREE.MeshStandardMaterial({ color: 0xb9bcc0, roughness: 0.92 }), { material: hazardMaterial(), height: 0.18 }));
        break;
      case 'obstacle_course':
        root.add(perimeter(config, new THREE.MeshStandardMaterial({ color: 0xd9dadc, roughness: 0.85 }), { material: new THREE.MeshStandardMaterial({ color: 0xc23b2e, roughness: 0.7 }), height: 0.07 }));
        break;
      case 'line_track':
        root.add(perimeter(config, new THREE.MeshStandardMaterial({ color: 0x2b2e33, roughness: 0.9 })));
        break;
      default:
        root.add(perimeter(config, new THREE.MeshStandardMaterial({ color: 0xf0f1f3, roughness: 0.8 }), { material: new THREE.MeshStandardMaterial({ color: 0x5b6068, roughness: 0.6 }), height: 0.06 }));
    }
  } else if (world.outdoor) {
    // corner poles mark an open field's edge
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xf2f2ef, roughness: 0.6 });
    const flagMat = new THREE.MeshStandardMaterial({ color: 0xf26b1d, roughness: 0.6, side: THREE.DoubleSide });
    for (const [x, z] of [[-w / 2, -l / 2], [w / 2, -l / 2], [-w / 2, l / 2], [w / 2, l / 2]] as const) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 8), poleMat);
      pole.position.set(x, 0.7, z);
      pole.castShadow = true;
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), flagMat);
      flag.position.set(x + 0.16, 1.28, z);
      root.add(pole, flag);
    }
  }

  return {
    root,
    lighting,
    dispose: () => {
      root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of materials) {
          const map = (mat as THREE.MeshStandardMaterial).map;
          // shared cached textures stay; per-plane clones and decals go
          if (map && ![...surfaceCache.values()].includes(map as THREE.CanvasTexture)) map.dispose();
          mat.dispose();
        }
      });
    },
  };
}

function trackLine(line: FloorLine): THREE.Mesh {
  return ribbon(line.points, line.widthM, line.closed, new THREE.MeshStandardMaterial({
    color: 0x111214,
    roughness: 0.6,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  }));
}

function dirtPath(length: number): THREE.Mesh {
  const path = surfacePlane('dirt', 1.6, length, 3, 0.95, 0.001);
  (path.material as THREE.MeshStandardMaterial).transparent = true;
  (path.material as THREE.MeshStandardMaterial).opacity = 0.75;
  (path.material as THREE.MeshStandardMaterial).polygonOffset = true;
  (path.material as THREE.MeshStandardMaterial).polygonOffsetFactor = -1;
  return path;
}

/** Alternating mown bands across the airfield. */
function mownStripes(width: number, length: number): THREE.Group {
  const group = new THREE.Group();
  const band = 2;
  const material = paint(0xffffff, 0.06);
  for (let x = -width / 2; x < width / 2; x += band * 2) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(band, width / 2 - x), length), material);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(x + band / 2, 0.002, 0);
    group.add(stripe);
  }
  return group;
}
