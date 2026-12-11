import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwind()],
  // Eine Quelle für alle Varianten: keine Kopie der Medien im Variantenordner.
  publicDir: fileURLToPath(new URL('../inhalte/public', import.meta.url)),
  server: { host: '127.0.0.1', port: 4321, strictPort: true },
  preview: { host: '127.0.0.1', port: 4321, strictPort: true },
  build: { sourcemap: false },
});
