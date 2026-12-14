import { defineConfig } from 'vite';
export default defineConfig({
  build: {
    outDir: 'runtime-dist', emptyOutDir: true, minify: 'esbuild', target: 'es2020',
    lib: { entry: 'src/runtime/index.ts', name: 'RedpollRuntime', formats: ['iife'], fileName: () => 'runtime.js' }
  }
});
