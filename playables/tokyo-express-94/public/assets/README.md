# Blender Draco `.glb` Asset Drop-In Guide

Drop Draco-compressed `.glb` models here and run `npm run assets:scan` inside `playables/tokyo-express-94/` to automatically register them in `src/game/assetManifest.ts`:

- `public/assets/vehicles/`: `shuto-gt.glb`, `mumbai-ev.glb`, `autobahn-rs.glb`, `dubai-hyper.glb`
  - Child wheel meshes named `wheel_FL`, `wheel_FR`, `wheel_RL`, `wheel_RR` rotate automatically with vehicle speed.
- `public/assets/traffic/`: `coupe.glb`, `suv.glb`, `cab.glb`, `bus.glb`, `pod.glb`, `truck.glb`
- `public/assets/landmarks/`: `mumbai-2094.glb`, `tokyo-2094.glb`, `dubai-2094.glb`

Note: `public/draco/` includes the local offline `draco_decoder.wasm` + `draco_wasm_wrapper.js` (~245 KiB total) so zero external `gstatic.com` network calls are made under YouTube Playables.
