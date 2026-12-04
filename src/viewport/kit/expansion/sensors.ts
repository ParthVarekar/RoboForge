import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PBR } from '../pbr';
import { MM } from '../pcb';
import { labelTexture } from '../boardArt';

/**
 * Lane C of the parts expansion (sensors and power modules); see docs/PARTS_BUILD_PLAN.md. Only lane C edits this file.
 * Packages (connectors, chips, mechanical pieces) this lane adds, in the style of `viewport/kit/packages.ts` and
 * `viewport/kit/thruhole.ts`: real datasheet sizes, `at` on the board top under the part's centre, `rot` about the
 * vertical axis.
 */

export interface PlaceAt {
  at: THREE.Vector3;
  rot?: number;
}

function makeGroup(g: THREE.Group, at: THREE.Vector3, rot = 0): THREE.Group {
  const sub = new THREE.Group();
  sub.position.copy(at);
  if (rot) sub.rotation.y = rot;
  g.add(sub);
  return sub;
}

function addBox(
  g: THREE.Group,
  wMm: number,
  hMm: number,
  dMm: number,
  mat: THREE.Material,
  xMm: number,
  yMm: number,
  zMm: number,
  rMm = 0,
): THREE.Mesh {
  const w = wMm * MM;
  const h = hMm * MM;
  const d = dMm * MM;
  const geom = rMm > 0 ? new RoundedBoxGeometry(w, h, d, 2, rMm * MM) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geom, mat);
  m.position.set(xMm * MM, yMm * MM, zMm * MM);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  return m;
}

/** 2.54 mm right-angle male header soldered into PCB holes and bent along +Z (`dir: 'S'`) or -Z (`dir: 'N'`). */
export function rightAngleHeader(
  g: THREE.Group,
  o: {
    solderPoints: ReadonlyArray<THREE.Vector3>;
    boardBottom: number;
    tipExtendMm?: number;
    dir?: 'N' | 'S' | 'E' | 'W';
    finish?: 'gold' | 'tin';
  },
): void {
  const count = o.solderPoints.length;
  if (count === 0) return;
  const dir = o.dir ?? 'S';
  const extend = o.tipExtendMm ?? 10.0;
  const bendH = 2.54;
  const pinW = 0.64;
  const pinMat = o.finish === 'tin' ? PBR.tin() : PBR.gold();
  const [dx, dz] =
    dir === 'S' ? [0, 1] : dir === 'N' ? [0, -1] : dir === 'E' ? [1, 0] : [-1, 0];
  const boardTop = o.solderPoints[0]!.y;

  // Individual solder tails, vertical riser, 90-degree knee, horizontal pin + pointed tip
  for (const pt of o.solderPoints) {
    const sub = makeGroup(g, pt, 0);
    // underside fillet + trimmed pin
    const fillet = new THREE.Mesh(
      new THREE.CylinderGeometry(pinW * 0.75 * MM, 1.1 * MM, 0.7 * MM, 12, 1, true),
      PBR.solder(),
    );
    fillet.position.y = o.boardBottom - boardTop - 0.35 * MM;
    sub.add(fillet);
    const tailDrop = (boardTop - o.boardBottom) / MM + 1.2;
    addBox(sub, pinW, tailDrop + bendH, pinW, pinMat, 0, (bendH - tailDrop) / 2, 0);

    // black PA66 spacer shifted along pin axis past the knee
    const blockOff = 3.2;
    addBox(sub, 2.48, 2.48, 2.48, PBR.headerPlastic(), dx * blockOff, bendH, dz * blockOff, 0.22);

    // horizontal shaft & conical pyramidal tip
    const shaftLen = extend - 0.6;
    const shaftMid = shaftLen / 2;
    if (dx !== 0) {
      addBox(sub, shaftLen, pinW, pinW, pinMat, dx * shaftMid, bendH, 0);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(pinW * 0.72 * MM, 0.6 * MM, 4, 1), pinMat);
      tip.rotation.z = dx > 0 ? -Math.PI / 2 : Math.PI / 2;
      tip.rotation.x = Math.PI / 4;
      tip.position.set(dx * (extend - 0.3) * MM, bendH * MM, 0);
      sub.add(tip);
    } else {
      addBox(sub, pinW, pinW, shaftLen, pinMat, 0, bendH, dz * shaftMid);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(pinW * 0.72 * MM, 0.6 * MM, 4, 1), pinMat);
      tip.rotation.x = dz > 0 ? Math.PI / 2 : -Math.PI / 2;
      tip.rotation.z = Math.PI / 4;
      tip.position.set(0, bendH * MM, dz * (extend - 0.3) * MM);
      sub.add(tip);
    }
  }
}

/** 5 mm dome LED bent horizontally off a PCB edge with two 0.5 mm leads into solder pads. */
export function horizontalLed5mm(
  g: THREE.Group,
  o: {
    padMid: THREE.Vector3;
    boardBottom: number;
    overhangMm: number;
    dir?: 'N' | 'S';
    clear?: boolean;
    tint?: number;
  },
): void {
  const dir = o.dir ?? 'N';
  const signZ = dir === 'N' ? -1 : 1;
  const sub = makeGroup(g, o.padMid, 0);
  const centerH = 3.2; // mm above boardTop
  const dropMm = (o.padMid.y - o.boardBottom) / MM + 1.0;
  // Two leads (2.54 mm spacing) going down through PCB and bending toward LED collar
  for (const sx of [-1.27, 1.27]) {
    addBox(sub, 0.5, centerH + dropMm, 0.5, PBR.tin(), sx, (centerH - dropMm) / 2, 0);
    const fillet = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42 * MM, 0.9 * MM, 0.6 * MM, 10, 1, true),
      PBR.solder(),
    );
    fillet.position.set(sx * MM, -dropMm * MM + 0.65 * MM, 0);
    sub.add(fillet);
    const run = Math.max(1.5, o.overhangMm - 6.5);
    addBox(sub, 0.5, 0.5, run, PBR.tin(), sx, centerH, signZ * (run / 2));
  }

  // Body starts near edge: brim + cylinder + hemispherical dome
  const mat = o.clear
    ? new THREE.MeshPhysicalMaterial({
        color: o.tint ?? 0xe8f3ff,
        roughness: 0.08,
        metalness: 0,
        transmission: 0.65,
        thickness: 0.4,
        ior: 1.5,
        clearcoat: 1,
      })
    : new THREE.MeshPhysicalMaterial({
        color: o.tint ?? 0x100f18,
        roughness: 0.14,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
      });

  const bodyStart = Math.max(2.0, o.overhangMm - 8.6);
  const bodyLen = 5.4;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(2.9 * MM, 2.9 * MM, 1.0 * MM, 28), mat);
  brim.rotation.x = Math.PI / 2;
  brim.position.set(0, centerH * MM, signZ * (bodyStart + 0.5) * MM);
  brim.castShadow = true;
  sub.add(brim);

  const cylBody = new THREE.Mesh(new THREE.CylinderGeometry(2.5 * MM, 2.5 * MM, bodyLen * MM, 28), mat);
  cylBody.rotation.x = Math.PI / 2;
  cylBody.position.set(0, centerH * MM, signZ * (bodyStart + 1.0 + bodyLen / 2) * MM);
  cylBody.castShadow = true;
  sub.add(cylBody);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(2.5 * MM, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    mat,
  );
  dome.rotation.x = signZ < 0 ? -Math.PI / 2 : Math.PI / 2;
  dome.position.set(0, centerH * MM, signZ * (bodyStart + 1.0 + bodyLen) * MM);
  dome.castShadow = true;
  sub.add(dome);
}

/** LGA optical ToF sensor package (e.g. VL53L1X) with molded dark body and emitter/collector windows. */
export function lgaOpticalSensor(
  g: THREE.Group,
  p: PlaceAt & { wMm: number; dMm: number; hMm: number; windowTint?: number },
): void {
  const sub = makeGroup(g, p.at, p.rot);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.42, metalness: 0.05 });
  addBox(sub, p.wMm, p.hMm, p.dMm, bodyMat, 0, p.hMm / 2, 0, 0.14);

  // Thin darker top cap with recessed rectangular apertures + Kapton/amber IR windows
  const capMat = new THREE.MeshStandardMaterial({ color: 0x101116, roughness: 0.35, metalness: 0.08 });
  addBox(sub, p.wMm * 0.92, 0.12, p.dMm * 0.92, capMat, 0, p.hMm + 0.04, 0, 0.05);

  const winMat = new THREE.MeshPhysicalMaterial({
    color: p.windowTint ?? 0xc98a18,
    roughness: 0.25,
    metalness: 0.12,
    clearcoat: 0.7,
  });
  // Two apertures along the long axis (like VL53L1X TX/RX windows)
  const vertical = p.dMm >= p.wMm;
  const winW = vertical ? p.wMm * 0.44 : p.wMm * 0.26;
  const winD = vertical ? p.dMm * 0.25 : p.dMm * 0.44;
  for (const s of [-1, 1]) {
    const off = s * (vertical ? p.dMm * 0.21 : p.wMm * 0.21);
    addBox(
      sub,
      winW,
      0.08,
      winD,
      winMat,
      vertical ? 0 : off,
      p.hMm + 0.11,
      vertical ? off : 0,
    );
  }
  // LGA gold perimeter pads under body
  for (const s of [-1, 1]) {
    addBox(sub, 0.16, 0.24, p.dMm * 0.72, PBR.gold(), s * (p.wMm / 2 + 0.02), 0.12, 0);
  }
}

/** 32.768 kHz cylindrical watch crystal soldered flat on the board. */
export function cylCrystal32k(g: THREE.Group, p: PlaceAt & { dMm?: number; lenMm?: number }): void {
  const sub = makeGroup(g, p.at, p.rot);
  const d = p.dMm ?? 2.0;
  const len = p.lenMm ?? 6.0;
  const cylMesh = new THREE.Mesh(
    new THREE.CylinderGeometry((d / 2) * MM, (d / 2) * MM, len * MM, 20),
    PBR.aluminiumBrushed(),
  );
  cylMesh.rotation.z = Math.PI / 2;
  cylMesh.position.y = (d / 2 + 0.05) * MM;
  cylMesh.castShadow = true;
  sub.add(cylMesh);
  // Two leads exiting left end onto board pads
  for (const sz of [-0.45, 0.45]) {
    addBox(sub, 1.4, 0.3, 0.3, PBR.tin(), -len / 2 - 0.7, 0.35, sz);
  }
}

/** Compact SOD-323 switching diode (1N4148 style, black epoxy with cathode silver band). */
export function diodeSod323(g: THREE.Group, p: PlaceAt): void {
  const sub = makeGroup(g, p.at, p.rot);
  const body = new THREE.MeshStandardMaterial({ color: 0x1a1b1f, roughness: 0.4 });
  addBox(sub, 1.7, 0.9, 1.25, body, 0, 0.45, 0, 0.08);
  addBox(sub, 0.35, 0.93, 1.27, PBR.tin(), 0.52, 0.45, 0, 0.03);
  for (const sx of [-1, 1]) {
    addBox(sub, 0.45, 0.3, 0.35, PBR.tin(), sx * 1.05, 0.15, 0);
  }
}
export function tantalumCap(
  g: THREE.Group,
  p: PlaceAt & { wMm?: number; dMm?: number; hMm?: number; marking?: string },
): void {
  const sub = makeGroup(g, p.at, p.rot);
  const w = p.wMm ?? 3.2;
  const d = p.dMm ?? 1.6;
  const h = p.hMm ?? 1.6;
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xdca024, roughness: 0.38, metalness: 0.05 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x7c5012, roughness: 0.45, metalness: 0.05 });
  addBox(sub, w, h, d, bodyMat, 0, h / 2, 0, 0.16);
  // Cathode/anode band on +X side
  addBox(sub, w * 0.22, h + 0.04, d + 0.02, stripeMat, w * 0.32, h / 2, 0, 0.05);
  for (const sx of [-1, 1]) {
    addBox(sub, 0.45, h * 0.45, d * 0.65, PBR.tin(), sx * (w / 2 + 0.08), h * 0.22, 0);
  }
  if (p.marking) {
    const tex = labelTexture([p.marking], { wPx: 192, hPx: 96, color: 'rgba(80,45,10,0.92)' });
    const decal = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 0.62 * MM, d * 0.7 * MM),
      new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false }),
    );
    decal.rotation.x = -Math.PI / 2;
    decal.position.set(-0.2 * MM, (h + 0.03) * MM, 0);
    sub.add(decal);
  }
}
