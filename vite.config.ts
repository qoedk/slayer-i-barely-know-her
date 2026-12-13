import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import pkg from './package.json';

// BASE_PATH lets the same build serve from GitHub Pages (/slayer-i-barely-know-her/) or any folder. Default is relative.
export default defineConfig({
  base: process.env.BASE_PATH ?? './',
  plugins: [preact()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  build: { target: 'es2022', sourcemap: true },
});
