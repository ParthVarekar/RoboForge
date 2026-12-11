import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { ArenaObstacle } from '../schema/projectSchema';
import { getTreeBarkTexture } from './materials';

/**
 * The 3D model of each arena element. Every model fills the same footprint and height as its collider in
 * engine/arenaPhysics.ts, so what the vehicle hits is what is drawn. Materials are shared (one per colour and
 * finish), so a forest of forty trees costs a handful of materials.
 */

interface Finish {
  roughness?: number;
  metalness?: number;
  map?: THREE.Texture;
  emissive?: boolean;
  doubleSided?: boolean;
}

const materialCache = new Map<string, THREE.MeshStandardMaterial>();

function mat(color: THREE.ColorRepresentation, finish: Finish = {}, ghost = false): THREE.MeshStandardMaterial {
  const c = new THREE.Color(color);
  const key = `${c.getHexString()}|${finish.roughness ?? 0.7}|${finish.metalness ?? 0}|${finish.map?.uuid ?? ''}|${finish.emissive ? 1 : 0}|${finish.doubleSided ? 1 : 0}|${ghost ? 1 : 0}`;
  let m = materialCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color: c,
      roughness: finish.roughness ?? 0.7,
      metalness: finish.metalness ?? 0,
      map: finish.map ?? null,
      emissive: finish.emissive ? c : new THREE.Color(0),
      emissiveIntensity: finish.emissive ? 0.35 : 0,
      transparent: ghost,
      opacity: ghost ? 0.5 : 1,
      depthWrite: !ghost,
      side: finish.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
    });
    materialCache.set(key, m);
  }
  return m;
}

/** A small deterministic random sequence from the element id, so a model looks the same on every load. */
function idRandom(id: string): () => number {
  let state = 0;
  for (let i = 0; i < id.length; i += 1) state = (state * 31 + id.charCodeAt(i)) | 0;
  state = Math.abs(state) % 2147483646 || 1;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function add(group: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number, shadow: boolean): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = shadow;
  mesh.receiveShadow = shadow;
  group.add(mesh);
  return mesh;
}

export function buildArenaObstacleGroup(obs: ArenaObstacle, isGhost = false): THREE.Group {
  const [sx, sy, sz] = obs.size;
  const group = new THREE.Group();
  group.position.set(obs.position[0], obs.position[1], obs.position[2]);
  group.rotation.y = obs.rotationY ?? 0;
  const shadow = !isGhost;
  const m = (color: THREE.ColorRepresentation, finish?: Finish) => mat(color, finish, isGhost);
  const rand = idRandom(obs.id);

  switch (obs.kind) {
    case 'tree': {
      const broadleaf = /^(oak|birch|maple|broadleaf)/i.test(obs.label);
      const trunkR = Math.max(0.1, sx * 0.12);
      const trunkH = sy * (broadleaf ? 0.5 : 0.42);
      add(group, new THREE.CylinderGeometry(trunkR * 0.7, trunkR * 1.15, trunkH, 10), m(0xffffff, { map: getTreeBarkTexture(), roughness: 0.95 }), 0, trunkH / 2, 0, shadow);
      const base = new THREE.Color(obs.color);
      if (broadleaf) {
        // a rounded crown of overlapping clumps
        const crownR = sx * 0.5;
        const centreY = sy * 0.66;
        for (let i = 0; i < 6; i += 1) {
          const a = rand() * Math.PI * 2;
          const r = i === 0 ? 0 : crownR * (0.35 + rand() * 0.25);
          const size = crownR * (i === 0 ? 0.78 : 0.5 + rand() * 0.18);
          const tone = base.clone().offsetHSL((rand() - 0.5) * 0.03, 0, (rand() - 0.5) * 0.06);
          const clump = add(group, new THREE.IcosahedronGeometry(size, 1), m(tone, { roughness: 0.92 }), Math.cos(a) * r, centreY + (rand() - 0.3) * crownR * 0.5, Math.sin(a) * r, shadow);
          clump.scale.y = 0.85;
        }
      } else {
        // a conifer: stacked, slightly offset tiers narrowing to the top
        const tiers = 5;
        for (let i = 0; i < tiers; i += 1) {
          const t = i / (tiers - 1);
          const r = sx * (0.5 - t * 0.36);
          const h = sy * (0.3 - t * 0.08);
          const y = sy * (0.36 + t * 0.5);
          const tone = base.clone().offsetHSL(0, 0, t * 0.05 + (rand() - 0.5) * 0.03);
          const cone = add(group, new THREE.ConeGeometry(r, h, 12), m(tone, { roughness: 0.9 }), (rand() - 0.5) * 0.04, y, (rand() - 0.5) * 0.04, shadow);
          cone.rotation.y = rand() * Math.PI;
        }
      }
      break;
    }

    case 'gate': {
      // a racing gate: padded posts and top bar in the gate colour on weighted black feet
      const postW = Math.max(0.12, Math.min(0.24, sx * 0.1));
      const depth = Math.max(0.12, sz);
      const halfSpan = Math.max(0.3, sx / 2 - postW / 2);
      const pad = m(obs.color, { roughness: 0.55 });
      const dark = m(0x1c1f24, { roughness: 0.6, metalness: 0.2 });
      for (const side of [-1, 1]) {
        add(group, new RoundedBoxGeometry(postW, sy - postW, depth, 2, postW * 0.25), pad, side * halfSpan, (sy - postW) / 2, 0, shadow);
        add(group, new THREE.BoxGeometry(postW * 2.2, 0.05, depth * 3), dark, side * halfSpan, 0.025, 0, shadow);
      }
      add(group, new RoundedBoxGeometry(sx, postW, depth, 2, postW * 0.25), pad, 0, sy - postW / 2, 0, shadow);
      // a dark band across the bar's face, as on race gates
      add(group, new THREE.BoxGeometry(sx * 0.6, postW * 0.36, depth + 0.006), dark, 0, sy - postW / 2, 0, false);
      break;
    }

    case 'wall': {
      add(group, new THREE.BoxGeometry(sx, sy, sz), m(obs.color, { roughness: 0.82 }), 0, sy / 2, 0, shadow);
      add(group, new THREE.BoxGeometry(sx + 0.006, Math.min(0.06, sy * 0.2), sz + 0.006), m(0x5b6068, { roughness: 0.6 }), 0, Math.min(0.03, sy * 0.1), 0, false);
      break;
    }

    case 'box': {
      // a taped cardboard crate
      add(group, new RoundedBoxGeometry(sx, sy, sz, 2, Math.min(sx, sy, sz) * 0.04), m(obs.color, { roughness: 0.88 }), 0, sy / 2, 0, shadow);
      add(group, new THREE.BoxGeometry(sx * 0.18, 0.004, sz + 0.004), m(0xd8c9a8, { roughness: 0.5 }), 0, sy + 0.001, 0, false);
      add(group, new THREE.BoxGeometry(sx * 0.18, sy * 0.3, sz + 0.004), m(0xd8c9a8, { roughness: 0.5 }), 0, sy * 0.85, 0, false);
      break;
    }

    case 'shelf': {
      // pallet racking: uprights at the corners, beams at each level, stock on the shelves
      const upright = m(obs.color, { roughness: 0.5, metalness: 0.35 });
      const beam = m(0xe0761f, { roughness: 0.5, metalness: 0.25 });
      const levels = Math.max(2, Math.round(sy / 0.6));
      const u = 0.06;
      for (const ux of [-sx / 2 + u / 2, sx / 2 - u / 2]) {
        for (const uz of [-sz / 2 + u / 2, sz / 2 - u / 2]) add(group, new THREE.BoxGeometry(u, sy, u), upright, ux, sy / 2, uz, shadow);
      }
      for (let i = 1; i <= levels; i += 1) {
        const y = (sy / levels) * i - 0.03;
        for (const bz of [-sz / 2 + u / 2, sz / 2 - u / 2]) add(group, new THREE.BoxGeometry(sx, 0.06, 0.05), beam, 0, y, bz, shadow);
        add(group, new THREE.BoxGeometry(sx - 0.04, 0.02, sz - 0.04), m(0x9ea3a8, { roughness: 0.7 }), 0, y + 0.02, 0, shadow);
      }
      for (let i = 0; i < levels; i += 1) {
        const y = (sy / levels) * i + (i === 0 ? 0.02 : 0.03);
        const room = sy / levels - 0.12;
        const along = sx > sz;
        const count = Math.max(1, Math.floor((along ? sx : sz) / 0.55));
        for (let k = 0; k < count; k += 1) {
          if (rand() < 0.22) continue;
          const h = room * (0.55 + rand() * 0.4);
          const off = -((along ? sx : sz) / 2) + (k + 0.5) * ((along ? sx : sz) / count);
          const bw = (along ? sx / count : sx) * 0.82;
          const bd = (along ? sz : sz / count) * 0.82;
          add(group, new THREE.BoxGeometry(bw, h, bd), m(0xb88a5a, { roughness: 0.9 }), along ? off : 0, y + h / 2, along ? 0 : off, shadow);
        }
      }
      break;
    }

    case 'cylinder': {
      // a steel drum with rolled hoops
      const r = Math.max(0.1, sx * 0.5);
      const paintMat = m(obs.color, { roughness: 0.45, metalness: 0.4 });
      add(group, new THREE.CylinderGeometry(r, r, sy, 28), paintMat, 0, sy / 2, 0, shadow);
      for (const t of [0.33, 0.66]) {
        const hoop = add(group, new THREE.TorusGeometry(r * 1.005, 0.012, 6, 28), paintMat, 0, sy * t, 0, false);
        hoop.rotation.x = Math.PI / 2;
      }
      add(group, new THREE.CylinderGeometry(r * 0.97, r * 0.97, 0.01, 28), m(0x2a2d31, { roughness: 0.6, metalness: 0.4 }), 0, sy + 0.004, 0, false);
      break;
    }

    case 'sphere': {
      // a rock: a lumpy, flattened stone that fills the collider's footprint
      const geo = new THREE.IcosahedronGeometry(0.5, 2);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const v = new THREE.Vector3();
      const bumps = new Map<string, number>();
      for (let i = 0; i < pos.count; i += 1) {
        v.fromBufferAttribute(pos, i);
        const key = `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`;
        let k = bumps.get(key);
        if (k === undefined) {
          k = 0.86 + rand() * 0.24;
          bumps.set(key, k);
        }
        v.multiplyScalar(k);
        if (v.y < -0.2) v.y = -0.2 + (v.y + 0.2) * 0.3;
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      geo.computeVertexNormals();
      const rock = add(group, geo, m(obs.color, { roughness: 0.95 }), 0, sy * 0.42, 0, shadow);
      rock.scale.set(sx, sy, sz);
      rock.rotation.y = rand() * Math.PI;
      break;
    }

    case 'pillar': {
      // a marker pole with a pennant
      const r = Math.max(0.03, sx * 0.5);
      add(group, new THREE.CylinderGeometry(r, r, sy, 14), m(obs.color, { roughness: 0.5 }), 0, sy / 2, 0, shadow);
      add(group, new THREE.CylinderGeometry(r * 1.1, r * 1.1, sy * 0.08, 14), m(0xf26b1d, { roughness: 0.5 }), 0, sy * 0.8, 0, false);
      add(group, new THREE.CylinderGeometry(r * 3, r * 3.4, 0.04, 16), m(0x2a2d31, { roughness: 0.7 }), 0, 0.02, 0, shadow);
      add(group, new THREE.PlaneGeometry(0.34, 0.22), m(0xf26b1d, { roughness: 0.6, doubleSided: true }), r + 0.17, sy - 0.14, 0, false);
      break;
    }

    case 'cone': {
      // a traffic cone with a square base and two reflective bands
      const base = Math.max(sx, sz);
      add(group, new RoundedBoxGeometry(base * 1.1, 0.03, base * 1.1, 2, 0.01), m(0x1c1f24, { roughness: 0.8 }), 0, 0.015, 0, shadow);
      add(group, new THREE.CylinderGeometry(base * 0.08, base * 0.42, sy - 0.03, 24, 1, true), m(obs.color, { roughness: 0.5 }), 0, 0.03 + (sy - 0.03) / 2, 0, shadow);
      for (const [t, w] of [[0.42, 0.1], [0.66, 0.08]] as const) {
        const rTop = base * (0.42 - (t + w / 2) * 0.34);
        const rBottom = base * (0.42 - (t - w / 2) * 0.34);
        add(group, new THREE.CylinderGeometry(rTop * 1.01, rBottom * 1.01, sy * w, 24, 1, true), m(0xf2f2ef, { roughness: 0.3 }), 0, 0.03 + (sy - 0.03) * t, 0, false);
      }
      break;
    }

    case 'bag': {
      // a soft target bag with a grab handle
      add(group, new RoundedBoxGeometry(sx, sy, sz, 3, Math.min(sx, sy, sz) * 0.25), m(obs.color, { roughness: 0.95 }), 0, sy / 2, 0, shadow);
      const handle = add(group, new THREE.TorusGeometry(Math.min(0.05, sx * 0.18), 0.01, 6, 14, Math.PI), m(0x1c1f24, { roughness: 0.7 }), 0, sy - 0.005, 0, false);
      handle.rotation.y = Math.PI / 2;
      break;
    }

    case 'ramp': {
      // a steel plate ramp, tilted as its collider is
      const plate = add(group, new THREE.BoxGeometry(sx, sy, sz), m(obs.color, { roughness: 0.45, metalness: 0.55 }), 0, sy / 2, 0, shadow);
      plate.rotation.x = 0.18;
      break;
    }

    default: {
      add(group, new THREE.BoxGeometry(sx, sy, sz), m(obs.color), 0, sy / 2, 0, shadow);
    }
  }

  if (!isGhost) {
    group.userData = { pickType: 'obstacle', obstacleId: obs.id };
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) obj.userData = { pickType: 'obstacle', obstacleId: obs.id };
    });
  }
  return group;
}

/** Frees an element's geometry (materials are shared and stay cached). */
export function disposeArenaObstacleGroup(group: THREE.Object3D): void {
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) mesh.geometry.dispose();
  });
}
