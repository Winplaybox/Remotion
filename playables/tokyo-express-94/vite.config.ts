import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

function stripThreeShaderComments(): Plugin {
  return {
    name: 'strip-three-shader-comments',
    transform(code, id) {
      if (!id.replace(/\\/g, '/').includes('node_modules/three/src/renderers/')) {
        return null;
      }
      // Strip URL citation strings inside Three.js renderer/shader comment blocks without breaking template literals
      return code.replace(/https?:\/\/[^\s"'`)<>]+/g, 'local-shader-ref');
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [stripThreeShaderComments()],
  resolve: {
    alias: [
      {
        find: /^three$/,
        replacement: resolve(__dirname, 'node_modules/three/src/Three.js')
      }
    ]
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        // Keep every JS chunk well under YouTube Playables' ideal 512 KiB per-file threshold
        manualChunks(id) {
          if (id.includes('node_modules/three/examples/jsm')) {
            return 'vendor-three-fx';
          }
          if (id.includes('node_modules/three/src/renderers')) {
            return 'vendor-three-render';
          }
          if (id.includes('node_modules/three')) {
            return 'vendor-three-core';
          }
          return undefined;
        }
      }
    }
  }
});
