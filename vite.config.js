import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import swPrecache from './scripts/sw-precache.js';

export default defineConfig({
  base: './',
  plugins: [react(), swPrecache()],
  server: { allowedHosts: true },
  preview: { allowedHosts: true },
  build: { target: 'es2020' }
});
