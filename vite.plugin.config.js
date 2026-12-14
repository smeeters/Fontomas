import { defineConfig } from 'vite';

// Code sandbox (src/plugin.js) : script autonome, sans import/export (format iife).
export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'docs',
    emptyOutDir: false,
    lib: { entry: 'src/plugin.js', formats: ['iife'], name: 'FontomasPlugin', fileName: () => 'plugin.js' },
  },
});
