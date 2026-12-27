import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { workspaceDeps } from './scripts/workspace-deps';
export default defineConfig({ base: './', plugins: [react(), tailwindcss()], optimizeDeps: { esbuildOptions: { plugins: [workspaceDeps()], logLimit: 3 } }, test: { environment: 'jsdom', globals: true, exclude: ['tests/**', 'node_modules/**', 'dist/**'] } });
