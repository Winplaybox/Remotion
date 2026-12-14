import * as THREE from 'three';
import type { TrafficArchetype } from '../data/worldCities';
import type { UpgradeKey, VehicleId } from '../data/vehicles';

export type CarPaintId = 'pearl' | 'crimson' | 'carbon' | 'gold' | 'cyan';

export const CAR_PAINTS: Record<CarPaintId, { label: string; hex: number }> = {
  pearl: { label: 'Pearl White', hex: 0xeaf0f8 },
  crimson: { label: 'Tokyo Red', hex: 0xc91834 },
  carbon: { label: 'Stealth Carbon', hex: 0x1d2330 },
  gold: { label: 'Champagne Gold', hex: 0xd4af37 },
  cyan: { label: 'Electric Cyan', hex: 0x00a8cc }
};

export interface PlayerCarRig {
  root: THREE.Group;
  wheels: THREE.Mesh[];
  nitroFlames: THREE.Mesh[];
  headlights: THREE.Mesh[];
  headlightSpot: THREE.SpotLight;
}

let sharedShadowTex: THREE.CanvasTexture | null = null;
function getContactShadowTexture(): THREE.CanvasTexture {
  if (sharedShadowTex) return sharedShadowTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 14, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
  grad.addColorStop(0.65, 'rgba(0, 0, 0, 0.42)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  sharedShadowTex = new THREE.CanvasTexture(c);
  return sharedShadowTex;
}

function addGroundContactShadow(parent: THREE.Group, width: number, length: number): void {
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(width, length),
    new THREE.MeshBasicMaterial({
      map: getContactShadowTexture(),
      transparent: true,
      depthWrite: false
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  parent.add(shadow);
}

function createRealisticWheel(radius: number, width: number, rimColor = 0xdbe4f0): THREE.Mesh {
  const wheel = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, width, 22),
    new THREE.MeshStandardMaterial({ color: 0x121418, roughness: 0.88, metalness: 0.08 })
  );
  wheel.rotation.z = Math.PI / 2;

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.65, radius * 0.65, width + 0.015, 12),
    new THREE.MeshStandardMaterial({ color: rimColor, roughness: 0.22, metalness: 0.9 })
  );
  wheel.add(rim);

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.26, radius * 0.26, width + 0.028, 10),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.65 })
  );
  wheel.add(hub);

  return wheel;
}

function createSculptedProfile(vehicleId: VehicleId, width: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  if (vehicleId === 'dubai-hyper') {
    shape.moveTo(-2.24, 0.18);
    shape.lineTo(-2.26, 0.34);
    shape.lineTo(-1.35, 0.52);
    shape.lineTo(-0.4, 0.92);
    shape.lineTo(0.62, 0.94);
    shape.lineTo(1.78, 0.7);
    shape.lineTo(2.18, 0.66);
    shape.lineTo(2.22, 0.24);
    shape.lineTo(-2.24, 0.18);
  } else if (vehicleId === 'mumbai-ev') {
    shape.moveTo(-2.1, 0.22);
    shape.lineTo(-2.12, 0.46);
    shape.lineTo(-1.25, 0.66);
    shape.lineTo(-0.48, 1.08);
    shape.lineTo(0.62, 1.08);
    shape.lineTo(1.66, 0.8);
    shape.lineTo(2.08, 0.68);
    shape.lineTo(2.1, 0.26);
    shape.lineTo(-2.1, 0.22);
  } else if (vehicleId === 'autobahn-rs') {
    shape.moveTo(-2.18, 0.2);
    shape.lineTo(-2.22, 0.42);
    shape.lineTo(-1.38, 0.6);
    shape.lineTo(-0.52, 1.0);
    shape.lineTo(0.45, 1.02);
    shape.lineTo(1.56, 0.74);
    shape.lineTo(2.16, 0.68);
    shape.lineTo(2.18, 0.24);
    shape.lineTo(-2.18, 0.2);
  } else {
    shape.moveTo(-2.14, 0.2);
    shape.lineTo(-2.16, 0.42);
    shape.lineTo(-1.34, 0.62);
    shape.lineTo(-0.55, 1.04);
    shape.lineTo(0.46, 1.06);
    shape.lineTo(1.58, 0.76);
    shape.lineTo(2.08, 0.68);
    shape.lineTo(2.14, 0.26);
    shape.lineTo(-2.14, 0.2);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.07,
    bevelSegments: 3
  });
  geo.center();
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a realistic automotive clearcoat 3D player car using MeshPhysicalMaterial,
 * flared fenders, rear diffuser fins, dual LED tail clusters, contact shadow, and upgrade parts.
 */
export function buildRealisticPlayerCar(params: {
  vehicleId: VehicleId;
  paintId: CarPaintId;
  upgrades: Record<UpgradeKey, number>;
}): PlayerCarRig {
  const { vehicleId, paintId, upgrades } = params;
  const root = new THREE.Group();
  const wheels: THREE.Mesh[] = [];
  const nitroFlames: THREE.Mesh[] = [];
  const headlights: THREE.Mesh[] = [];

  const paint = CAR_PAINTS[paintId];
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: paint.hex,
    roughness: 0.2,
    metalness: 0.68,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.45
  });
  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x161922,
    roughness: 0.45,
    metalness: 0.4
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a111f,
    roughness: 0.06,
    metalness: 0.9,
    clearcoat: 1.0,
    envMapIntensity: 1.8
  });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff1e38 });
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff8e6 });
  const cyanAccentMat = new THREE.MeshBasicMaterial({ color: 0x00d9ff });

  const bodyWidth = vehicleId === 'dubai-hyper' ? 1.88 : 1.76;
  addGroundContactShadow(root, bodyWidth + 0.85, 5.1);

  const bodyMesh = new THREE.Mesh(createSculptedProfile(vehicleId, bodyWidth), paintMat);
  bodyMesh.position.set(0, 0.62, 0);
  bodyMesh.castShadow = true;
  root.add(bodyMesh);

  // Flared fender arches & greenhouse glass
  const cabinGlass = new THREE.Mesh(new THREE.BoxGeometry(bodyWidth * 0.78, 0.34, 1.72), glassMat);
  cabinGlass.position.set(0, 0.88, 0.08);
  root.add(cabinGlass);

  // Rear diffuser fins & center license plate
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(bodyWidth * 0.85, 0.14, 0.16), darkTrimMat);
  diffuser.position.set(0, 0.26, 2.12);
  root.add(diffuser);

  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.14, 0.05),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc })
  );
  plate.position.set(0, 0.44, 2.15);
  root.add(plate);

  // Visible Aero Upgrade: Front splitter & GT Wing
  const aeroLvl = upgrades.aero;
  const splitterDepth = aeroLvl >= 2 ? 0.5 : 0.32;
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(bodyWidth + 0.16, 0.08, splitterDepth), darkTrimMat);
  splitter.position.set(0, 0.23, -2.04);
  root.add(splitter);

  const wingWidth = aeroLvl >= 2 ? bodyWidth + 0.24 : bodyWidth;
  const wing = new THREE.Mesh(new THREE.BoxGeometry(wingWidth, 0.06, 0.32), darkTrimMat);
  wing.position.set(0, vehicleId === 'dubai-hyper' ? 1.02 : 1.06, 1.94);
  root.add(wing);
  if (aeroLvl >= 3) {
    const wingLip = new THREE.Mesh(new THREE.BoxGeometry(wingWidth + 0.02, 0.04, 0.06), cyanAccentMat);
    wingLip.position.set(0, 1.06, 2.09);
    root.add(wingLip);
  }
  [-0.56, 0.56].forEach((x) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.16), darkTrimMat);
    strut.position.set(x, 0.92, 1.9);
    root.add(strut);
  });

  if (upgrades.magnet >= 2) {
    [-bodyWidth * 0.54, bodyWidth * 0.54].forEach((x) => {
      const canard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.45), cyanAccentMat);
      canard.position.set(x, 0.38, -1.65);
      root.add(canard);
    });
  }

  const skirtThickness = upgrades.chassis >= 2 ? 0.14 : 0.08;
  [-bodyWidth * 0.52, bodyWidth * 0.52].forEach((x) => {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.14), paintMat);
    mirror.position.set(x, 0.82, -0.58);
    root.add(mirror);

    const skirt = new THREE.Mesh(new THREE.BoxGeometry(skirtThickness, 0.13, 2.55), darkTrimMat);
    skirt.position.set(x, 0.26, 0);
    root.add(skirt);
  });

  const exhaustCount = upgrades.engine >= 2 ? 4 : 2;
  const exhaustXs = exhaustCount === 4 ? [-0.54, -0.36, 0.36, 0.54] : [-0.42, 0.42];
  exhaustXs.forEach((ex) => {
    const pipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 0.22, 10),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.18 })
    );
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, 0.31, 2.16);
    root.add(pipe);
  });

  [-0.64, 0.64].forEach((x) => {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.11, 0.06), tailMat);
    tail.position.set(x, 0.62, 2.14);
    root.add(tail);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.06), headMat);
    head.position.set(x, 0.46, -2.15);
    root.add(head);
    headlights.push(head);
  });

  const headlightSpot = new THREE.SpotLight(0xfff4d6, 3.0, 36, Math.PI / 5, 0.6, 1.2);
  headlightSpot.position.set(0, 0.65, -2.0);
  headlightSpot.target.position.set(0, 0, -18);
  root.add(headlightSpot);
  root.add(headlightSpot.target);

  const rimColor =
    vehicleId === 'dubai-hyper'
      ? 0xe2c275
      : vehicleId === 'mumbai-ev'
        ? 0x00d9ff
        : 0xdbe4f0;

  const wheelCoords: Array<[number, number, number]> = [
    [-0.92, 0.34, -1.32],
    [0.92, 0.34, -1.32],
    [-0.94, 0.36, 1.32],
    [0.94, 0.36, 1.32]
  ];
  wheelCoords.forEach(([wx, wy, wz]) => {
    const w = createRealisticWheel(0.34, 0.24, rimColor);
    w.position.set(wx, wy, wz);
    root.add(w);
    wheels.push(w);
  });

  const flameScale = 1 + (upgrades.turbo - 1) * 0.2;
  [-0.42, 0.42].forEach((x) => {
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.12 * flameScale, 1.0 * flameScale, 8),
      new THREE.MeshBasicMaterial({ color: 0x00d9ff, transparent: true, opacity: 0.85 })
    );
    flame.rotation.x = Math.PI / 2;
    flame.position.set(x, 0.34, 2.65);
    flame.visible = false;
    root.add(flame);
    nitroFlames.push(flame);
  });

  return { root, wheels, nitroFlames, headlights, headlightSpot };
}

export function buildRealisticTraffic(
  archetype: TrafficArchetype
): { root: THREE.Group; wheels: THREE.Mesh[]; length: number } {
  const root = new THREE.Group();
  const wheels: THREE.Mesh[] = [];

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0e1524,
    roughness: 0.08,
    metalness: 0.9,
    clearcoat: 1.0
  });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff2238 });
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff2cc });

  if (archetype === 'truck') {
    addGroundContactShadow(root, 2.9, 8.4);
    const cabMat = new THREE.MeshPhysicalMaterial({ color: 0x1e3a8a, roughness: 0.32, metalness: 0.5, clearcoat: 0.6 });
    const trailerMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65, metalness: 0.2 });

    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.1, 2.2), cabMat);
    cab.position.set(0, 1.32, -2.5);
    root.add(cab);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.72, 0.1), glassMat);
    windshield.position.set(0, 1.72, -3.6);
    root.add(windshield);

    const trailer = new THREE.Mesh(new THREE.BoxGeometry(2.22, 2.55, 5.4), trailerMat);
    trailer.position.set(0, 1.65, 1.3);
    root.add(trailer);

    [-0.82, 0.82].forEach((x) => {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.08), tailMat);
      tail.position.set(x, 0.68, 4.02);
      root.add(tail);
    });

    [-1.06, 1.06].forEach((x) => {
      [-2.5, 0.6, 2.8].forEach((z) => {
        const w = createRealisticWheel(0.44, 0.28);
        w.position.set(x, 0.44, z);
        root.add(w);
        wheels.push(w);
      });
    });

    return { root, wheels, length: 7.6 };
  }

  if (archetype === 'suv') {
    addGroundContactShadow(root, 2.6, 5.2);
    const suvColors = [0x1e293b, 0x374151, 0x475569, 0x0f172a];
    const suvMat = new THREE.MeshPhysicalMaterial({
      color: suvColors[Math.floor(Math.random() * suvColors.length)] ?? 0x334155,
      roughness: 0.25,
      metalness: 0.65,
      clearcoat: 0.9
    });

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.78, 4.4), suvMat);
    body.position.y = 0.68;
    root.add(body);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.62, 2.65), suvMat);
    cabin.position.set(0, 1.36, 0.25);
    root.add(cabin);

    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.44, 2.45), glassMat);
    glass.position.set(0, 1.34, 0.25);
    root.add(glass);

    [-0.68, 0.68].forEach((x) => {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.08), tailMat);
      tail.position.set(x, 0.76, 2.22);
      root.add(tail);
    });

    [-0.96, 0.96].forEach((x) => {
      [-1.38, 1.38].forEach((z) => {
        const w = createRealisticWheel(0.38, 0.25);
        w.position.set(x, 0.38, z);
        root.add(w);
        wheels.push(w);
      });
    });

    return { root, wheels, length: 4.5 };
  }

  if (archetype === 'bus') {
    addGroundContactShadow(root, 2.8, 7.2);
    const busMat = new THREE.MeshPhysicalMaterial({ color: 0xb91c1c, roughness: 0.3, metalness: 0.35, clearcoat: 0.7 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.15, 2.25, 6.4), busMat);
    body.position.y = 1.44;
    root.add(body);

    const upperGlass = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.56, 5.9), glassMat);
    upperGlass.position.y = 2.04;
    root.add(upperGlass);

    const lowerGlass = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.52, 5.7), glassMat);
    lowerGlass.position.y = 1.18;
    root.add(lowerGlass);

    [-0.78, 0.78].forEach((x) => {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.08), tailMat);
      tail.position.set(x, 0.72, 3.22);
      root.add(tail);
    });

    [-1.04, 1.04].forEach((x) => {
      [-2.0, 2.0].forEach((z) => {
        const w = createRealisticWheel(0.42, 0.28);
        w.position.set(x, 0.42, z);
        root.add(w);
        wheels.push(w);
      });
    });

    return { root, wheels, length: 6.4 };
  }

  if (archetype === 'pod') {
    addGroundContactShadow(root, 1.9, 3.0);
    const lowerMat = new THREE.MeshPhysicalMaterial({ color: 0x15803d, roughness: 0.35, metalness: 0.3, clearcoat: 0.6 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.5, metalness: 0.15 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.6, 2.35), lowerMat);
    base.position.y = 0.54;
    root.add(base);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.66, 1.85), canopyMat);
    roof.position.set(0, 1.15, 0.14);
    root.add(roof);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.5, 0.1), glassMat);
    windshield.position.set(0, 1.1, -0.8);
    root.add(windshield);

    [-0.45, 0.45].forEach((x) => {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.08), tailMat);
      tail.position.set(x, 0.56, 1.2);
      root.add(tail);
    });

    const fw = createRealisticWheel(0.28, 0.18);
    fw.position.set(0, 0.28, -0.92);
    root.add(fw);
    wheels.push(fw);

    [-0.7, 0.7].forEach((x) => {
      const rw = createRealisticWheel(0.28, 0.18);
      rw.position.set(x, 0.28, 0.85);
      root.add(rw);
      wheels.push(rw);
    });

    return { root, wheels, length: 2.4 };
  }

  addGroundContactShadow(root, 2.4, 4.9);
  const sedanColors = [0x94a3b8, 0x334155, 0x1e3a8a, 0xdbeafe, 0x475569];
  const bodyColor =
    archetype === 'cab'
      ? 0xeab308
      : archetype === 'hypercar'
        ? 0x1e293b
        : sedanColors[Math.floor(Math.random() * sedanColors.length)] ?? 0x64748b;

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: bodyColor,
    roughness: 0.22,
    metalness: 0.68,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.35
  });

  const body = new THREE.Mesh(createSculptedProfile('shuto-gt', 1.72), paintMat);
  body.position.set(0, 0.6, 0);
  root.add(body);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.34, 1.65), glassMat);
  cabin.position.set(0, 0.88, 0.06);
  root.add(cabin);

  if (archetype === 'cab') {
    const taxiSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.15, 0.2),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    taxiSign.position.set(0, 1.18, -0.05);
    root.add(taxiSign);
  }

  [-0.62, 0.62].forEach((x) => {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.08), tailMat);
    tail.position.set(x, 0.6, 2.1);
    root.add(tail);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.08), headMat);
    head.position.set(x, 0.46, -2.1);
    root.add(head);
  });

  [-0.9, 0.9].forEach((x) => {
    [-1.26, 1.26].forEach((z) => {
      const w = createRealisticWheel(0.32, 0.22);
      w.position.set(x, 0.32, z);
      root.add(w);
      wheels.push(w);
    });
  });

  return { root, wheels, length: 4.1 };
}
