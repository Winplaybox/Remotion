import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const publicAssets = resolve('public/assets');
const outFile = resolve('src/game/assetManifest.ts');

function collectGlbs(folder) {
  const dir = join(publicAssets, folder);
  const map = {};
  if (!existsSync(dir)) return map;
  for (const entry of readdirSync(dir)) {
    if (entry.toLowerCase().endsWith('.glb')) {
      const id = basename(entry, '.glb');
      map[id] = `./assets/${folder}/${entry}`;
    }
  }
  return map;
}

const manifest = {
  vehicles: collectGlbs('vehicles'),
  traffic: collectGlbs('traffic'),
  landmarks: collectGlbs('landmarks')
};

const content = `/**
 * Auto-updated by \`npm run assets:scan\` when Blender Draco \`.glb\` files are placed in \`public/assets/\`.
 * Only registered paths are requested at runtime, preventing 404 errors and external URL violations.
 */
export const GLB_ASSET_MANIFEST: {
  vehicles: Record<string, string>;
  traffic: Record<string, string>;
  landmarks: Record<string, string>;
} = ${JSON.stringify(manifest, null, 2)};

export function hasAnyGlbAssets(): boolean {
  return (
    Object.keys(GLB_ASSET_MANIFEST.vehicles).length > 0 ||
    Object.keys(GLB_ASSET_MANIFEST.traffic).length > 0 ||
    Object.keys(GLB_ASSET_MANIFEST.landmarks).length > 0
  );
}
`;

writeFileSync(outFile, content, 'utf8');
console.log('Updated src/game/assetManifest.ts:', manifest);
