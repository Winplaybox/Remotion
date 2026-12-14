/**
 * Auto-updated by `npm run assets:scan` when Blender Draco `.glb` files are placed in `public/assets/`.
 * Only registered paths are requested at runtime, preventing 404 errors and external URL violations.
 */
export const GLB_ASSET_MANIFEST: {
  vehicles: Record<string, string>;
  traffic: Record<string, string>;
  landmarks: Record<string, string>;
} = {
  "vehicles": {},
  "traffic": {},
  "landmarks": {}
};

export function hasAnyGlbAssets(): boolean {
  return (
    Object.keys(GLB_ASSET_MANIFEST.vehicles).length > 0 ||
    Object.keys(GLB_ASSET_MANIFEST.traffic).length > 0 ||
    Object.keys(GLB_ASSET_MANIFEST.landmarks).length > 0
  );
}
