// Übernimmt die Worker-Einstiegspunkte und Routen aus dem Quellprojekt,
// ohne Name, Deployment-Umgebung oder sonstige Einstellungen im Ziel zu ändern.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MARKDOWN_ROUTES } from '../inhalte/worker/routes.mjs';

const [ziel, variante] = process.argv.slice(2);
const require = createRequire(join(variante, 'package.json'));
const ts = require('typescript');

function lesen(datei) {
  const ergebnis = ts.parseConfigFileTextToJson(datei, readFileSync(datei, 'utf8'));
  if (ergebnis.error) throw new Error(`Ungültige Wrangler-Konfiguration: ${datei}`);
  return ergebnis.config;
}

const quelle = lesen(fileURLToPath(new URL('../wrangler.jsonc', import.meta.url)));
if (JSON.stringify(quelle.assets.run_worker_first) !== JSON.stringify(MARKDOWN_ROUTES)) {
  throw new Error('Wrangler- und Markdown-Routen stimmen nicht überein.');
}
const config = lesen(ziel);
config.main = quelle.main;
config.assets.binding = quelle.assets.binding;
config.assets.run_worker_first = quelle.assets.run_worker_first;
writeFileSync(ziel, `${JSON.stringify(config, null, 2)}\n`);
