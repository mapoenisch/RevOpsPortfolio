import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Lädt die Schriften des ersten Bildschirms vor (Überschrift: Funnel Display 500,
// Fließtext: Funnel Sans 400), damit der Text nicht erst nach dem CSS nachlädt.
function schriftenVorladen(muster: RegExp[]): Plugin {
  return {
    name: 'schriften-vorladen',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        return Object.keys(ctx.bundle ?? {})
          .filter(datei => muster.some(m => m.test(datei)))
          .map(datei => ({ tag: 'link', attrs: { rel: 'preload', href: `/${datei}`, as: 'font', type: 'font/woff2', crossorigin: true }, injectTo: 'head' as const }));
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), schriftenVorladen([/funnel-display-latin-500-normal-[\w-]+\.woff2$/, /funnel-sans-latin-400-normal-[\w-]+\.woff2$/])],
  // Eine Quelle für alle Varianten: keine Kopie der Medien im Variantenordner.
  publicDir: fileURLToPath(new URL('../inhalte/public', import.meta.url)),
  server: { host: '127.0.0.1', port: 4320, strictPort: true },
  preview: { host: '127.0.0.1', port: 4320, strictPort: true },
  build: { sourcemap: false, rollupOptions: { maxParallelFileOps: 64 } },
});
