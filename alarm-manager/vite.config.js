import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build`            -> dist/            (deploy to any static host)
// `npm run build:standalone` -> dist-standalone/ (one self-contained index.html you can open or share)
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'standalone' ? [viteSingleFile()] : [])],
  server: { port: 5173 },
  build: { outDir: mode === 'standalone' ? 'dist-standalone' : 'dist', chunkSizeWarningLimit: 900 },
}));
