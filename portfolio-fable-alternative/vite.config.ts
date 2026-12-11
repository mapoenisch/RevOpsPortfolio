import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Eine Quelle für alle Varianten: keine Kopie der Medien im Variantenordner.
  publicDir: fileURLToPath(new URL('../inhalte/public', import.meta.url)),
  server: { host: '127.0.0.1', port: 4318, strictPort: true },
  preview: { host: '127.0.0.1', port: 4318, strictPort: true },
  build: { sourcemap: false, rollupOptions: { maxParallelFileOps: 64 } },
});
