import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { ComponentKind } from '../schema/projectSchema';
import { CRCW_VARIANTS, getCrcwVariant } from '../catalog/vishayCrcw';
import { buildComponentGroup } from './componentMeshes';
import { disposeObject } from './kit/pbr';
import { createWebGlRenderer } from './webGlRenderer';

/**
 * Thumbnails for the parts list rendered from the same 3D models the bench uses (one shared offscreen renderer,
 * lit like the bench, transparent background so they sit on either theme).
 *
 * Kept off the critical path: one part is built per idle slot, its shaders compile in parallel
 * (KHR_parallel_shader_compile, via compileAsync) instead of stalling the page, and the PNG is encoded
 * asynchronously with toBlob. The renderer and its compiled programs stay alive while the list is in use,
 * so scrolling to new cards reuses them, and are released after a quiet spell.
 *
 * Finished images are also kept in Cache Storage under the current build, so a part is drawn once per
 * release: later visits and later sessions show it straight away without touching the GPU.
 */

const W = 384;
const H = 192;
const MAX_CACHE_ENTRIES = 240;
const RELEASE_AFTER_MS = 20_000;
// Unmarked resistor models only differ by package. Cache one actual render for each size.
const crcwPreviews = new Map(CRCW_VARIANTS.map(({ packageCode, kind }) => [packageCode, kind]));
const cache = new Map<ComponentKind, string>();
const waiting = new Map<ComponentKind, Array<(url: string | null) => void>>();
const queue: ComponentKind[] = [];
let renderer: THREE.WebGLRenderer | null = null;
let scene: THREE.Scene | null = null;
let camera: THREE.PerspectiveCamera | null = null;
let envTarget: THREE.WebGLRenderTarget | null = null;
let pumping = false;
let unavailable = false;
let releaseTimer = 0;

// The chunk's own URL changes whenever the models change (its hash covers what it imports), so it names
// the stored set. Development builds skip the store so model edits show up at once.
const STORE_NAME = 'roboforge-part-thumbnails';
const STORE_VERSION = import.meta.env.PROD ? new URL(import.meta.url).pathname.split('/').pop() ?? '' : '';
let store: Promise<Cache | null> | null = null;

function openStore(): Promise<Cache | null> {
  store ??= (async () => {
    if (!STORE_VERSION || typeof caches === 'undefined') return null;
    try {
      const opened = await caches.open(STORE_NAME);
      // drop images from earlier builds, out of the way of the first renders
      void opened.keys().then((keys) => Promise.all(keys
        .filter((request) => !request.url.includes(`/${STORE_VERSION}/`))
        .map((request) => opened.delete(request)))).catch(() => undefined);
      return opened;
    } catch {
      return null;
    }
  })();
  return store;
}

const storeKey = (kind: ComponentKind) => `${location.origin}/__part-thumbnails/${STORE_VERSION}/${encodeURIComponent(kind)}.png`;

async function readStored(kind: ComponentKind): Promise<Blob | null> {
  const opened = await openStore();
  if (!opened) return null;
  try {
    const response = await opened.match(storeKey(kind));
    return response ? await response.blob() : null;
  } catch {
    return null;
  }
}

function writeStored(kind: ComponentKind, image: Blob): void {
  void openStore().then((opened) => opened?.put(storeKey(kind), new Response(image, { headers: { 'content-type': 'image/png' } }))).catch(() => undefined);
}

function setup(): boolean {
  if (renderer) return true;
  if (unavailable) return false;
  try {
    renderer = createWebGlRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  } catch {
    unavailable = true;
    return false;
  }
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  envTarget = pmrem.fromScene(room, 0.035);
  room.dispose();
  pmrem.dispose();
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.62;
  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(6, 10, 7);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.5);
  fill.position.set(-8, 4, -3);
  scene.add(key, fill, new THREE.HemisphereLight(0xffffff, 0xd0d4da, 0.3));
  camera = new THREE.PerspectiveCamera(30, W / H, 0.05, 400);
  return true;
}

function release(): void {
  releaseTimer = 0;
  if (pumping) return;
  envTarget?.dispose();
  renderer?.dispose();
  renderer?.forceContextLoss();
  renderer = null;
  scene = null;
  camera = null;
  envTarget = null;
}

function encode(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

async function renderOne(kind: ComponentKind): Promise<Blob | null> {
  if (!setup() || !renderer || !scene || !camera) return null;
  const view = { renderer, scene, camera };
  const handle = buildComponentGroup({ id: `thumb_${kind}`, kind, label: kind, position: [0, 0, 0], rotationY: -0.5 });
  const g = handle.group;
  // the thumbnail shows the part alone: no contact shadow, selection ring or pin targets
  const strip: THREE.Object3D[] = [];
  g.traverse((o) => {
    if (o.userData.noFrame || o.userData.pickType === 'pin') strip.push(o);
  });
  for (const o of strip) {
    o.parent?.remove(o);
    disposeObject(o);
  }
  view.scene.add(g);
  try {
    const box = new THREE.Box3().setFromObject(g);
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const dir = new THREE.Vector3(0.62, 0.58, 0.9).normalize();
    const fitH = sphere.radius / Math.sin(THREE.MathUtils.degToRad(view.camera.fov / 2));
    const fitW = fitH / Math.min(1, view.camera.aspect);
    const dist = Math.max(fitH, fitW * 0.5) * 0.92;
    view.camera.position.copy(sphere.center).addScaledVector(dir, dist);
    view.camera.near = Math.max(0.01, dist - sphere.radius * 2);
    view.camera.far = dist + sphere.radius * 2;
    view.camera.updateProjectionMatrix();
    view.camera.lookAt(sphere.center);
    // new materials compile in the GPU process while the page keeps running
    await view.renderer.compileAsync(g, view.camera, view.scene);
    if (renderer !== view.renderer) return null;
    view.renderer.render(view.scene, view.camera);
    return await encode(view.renderer.domElement);
  } finally {
    view.scene.remove(g);
    disposeObject(g);
  }
}

function remember(kind: ComponentKind, url: string): void {
  cache.set(kind, url);
  if (cache.size <= MAX_CACHE_ENTRIES) return;
  const oldest = cache.entries().next();
  if (oldest.done) return;
  cache.delete(oldest.value[0]);
  // cards already showing the old image keep their decoded copy; give them time before freeing it
  const stale = oldest.value[1];
  window.setTimeout(() => URL.revokeObjectURL(stale), 60_000);
}

function deliver(kind: ComponentKind, image: Blob | null): void {
  const url = image ? URL.createObjectURL(image) : null;
  if (url) remember(kind, url);
  for (const cb of waiting.get(kind) ?? []) cb(url);
  waiting.delete(kind);
}

/** A part's first request: use the stored image when there is one, otherwise queue a render. */
async function lookUp(kind: ComponentKind): Promise<void> {
  const stored = await readStored(kind);
  if (!waiting.has(kind)) return;
  if (stored) {
    deliver(kind, stored);
    return;
  }
  if (!queue.includes(kind)) queue.push(kind);
  pump();
}

function pump(): void {
  if (releaseTimer) {
    window.clearTimeout(releaseTimer);
    releaseTimer = 0;
  }
  if (pumping) return;
  pumping = true;
  const step = async () => {
    const kind = queue.shift();
    if (!kind) {
      pumping = false;
      releaseTimer = window.setTimeout(release, RELEASE_AFTER_MS);
      return;
    }
    let image: Blob | null = null;
    try {
      image = await renderOne(kind);
    } catch {
      image = null;
    }
    if (image) writeStored(kind, image);
    deliver(kind, image);
    schedule(() => void step());
  };
  schedule(() => void step());
}

function schedule(fn: () => void): void {
  const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  if (ric) ric(fn, { timeout: 400 });
  else window.setTimeout(fn, 16);
}

/** Cached render of a part, or null until it is ready (`onReady` is called once it is). */
export function requestPartThumbnail(kind: ComponentKind, onReady: (url: string | null) => void): string | null {
  kind = previewKind(kind);
  const hit = cache.get(kind);
  if (hit) {
    cache.delete(kind);
    cache.set(kind, hit);
    return hit;
  }
  if (unavailable) {
    onReady(null);
    return null;
  }
  const list = waiting.get(kind);
  if (list) list.push(onReady);
  else {
    waiting.set(kind, [onReady]);
    void lookUp(kind);
  }
  return null;
}

/** Drops a pending callback (component unmounted before its thumbnail was ready). */
export function cancelPartThumbnail(kind: ComponentKind, onReady: (url: string | null) => void): void {
  kind = previewKind(kind);
  const list = waiting.get(kind);
  if (!list) return;
  const i = list.indexOf(onReady);
  if (i >= 0) list.splice(i, 1);
  if (!list.length) {
    waiting.delete(kind);
    const pending = queue.indexOf(kind);
    if (pending !== -1) queue.splice(pending, 1);
  }
}

function previewKind(kind: ComponentKind): ComponentKind {
  const variant = getCrcwVariant(kind);
  return variant ? crcwPreviews.get(variant.packageCode) ?? kind : kind;
}
