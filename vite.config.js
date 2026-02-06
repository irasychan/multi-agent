import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: 'web',
  plugins: [react()],
  resolve: {
    alias: {
      '@engine': path.join(__dirname, 'src', 'game.js'),
    },
  },
  optimizeDeps: {
    include: ['@engine'],
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    commonjsOptions: {
      include: [/src\//, /node_modules/],
    },
  },
});
