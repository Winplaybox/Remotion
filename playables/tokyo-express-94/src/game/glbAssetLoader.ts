import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

export interface LoadedGlbVehicle {
  root: THREE.Group;
  wheels: THREE.Mesh[];
}

let sharedLoader: GLTFLoader | null = null;
const templateCache = new Map<string, THREE.Group>();

function getLoader(): GLTFLoader {
  if (sharedLoader) return sharedLoader;
  const draco = new DRACOLoader();
  // Strictly relative offline path inside YouTube Playables bundle (no external gstatic URL)
  draco.setDecoderPath('./draco/');
  draco.setDecoderConfig({ type: 'wasm' });

  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);
  sharedLoader = loader;
  return loader;
}

export async function loadGlbVehicleRig(relativeUrl: string): Promise<LoadedGlbVehicle> {
  let template = templateCache.get(relativeUrl);
  if (!template) {
    const gltf = await getLoader().loadAsync(relativeUrl);
    template = gltf.scene;
    templateCache.set(relativeUrl, template);
  }

  const root = template.clone(true);
  const wheels: THREE.Mesh[] = [];
  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh && /^wheel_(FL|FR|RL|RR)/i.test(obj.name)) {
      wheels.push(obj as THREE.Mesh);
    }
  });

  return { root, wheels };
}

export async function loadGlbProp(relativeUrl: string): Promise<THREE.Group> {
  let template = templateCache.get(relativeUrl);
  if (!template) {
    const gltf = await getLoader().loadAsync(relativeUrl);
    template = gltf.scene;
    templateCache.set(relativeUrl, template);
  }
  return template.clone(true);
}
