#!/usr/bin/env node
// Hält die Inhalte aller Portfolio-Varianten identisch.
//
// Einzige Quelle für Inhalte ist der Ordner `inhalte/`. Dieses Skript spiegelt ihn
// in jede Variante (jeder Ordner im Repo-Root mit eigener package.json).
//
//   node scripts/inhalte-sync.mjs           -> Inhalte in alle Varianten kopieren
//   node scripts/inhalte-sync.mjs --pruefen -> nur prüfen, Exit-Code 1 bei Abweichung
//
// Gespiegelte Pfade werden exakt übernommen: Dateien, die in `inhalte/` fehlen,
// werden in der Variante gelöscht. Alles andere (Design, Komponenten, Fonts,
// Favicon) bleibt Sache der jeweiligen Variante.

import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const QUELLE = join(ROOT, 'inhalte');

// Was gemeinsam ist. Neue gemeinsame Inhalte hier eintragen.
// Achtung: public/ steht bewusst NICHT hier – jede Variante liest die statischen
// Dateien über `publicDir` direkt aus inhalte/public (siehe vite.config.ts).
export const GEMEINSAM = [
  'src/content.ts',
  'src/prerender-data.ts',
  'src/leadpilot-image-sizes.ts',
  'src/webmcp.ts',
  'src/webmcp-tools.mjs',
  'demos/prospecting',
  'demos/routing',
  'worker',
  'tests/markdown.test.mjs',
  'tests/agent-discovery.test.mjs',
  'tests/webmcp.test.mjs',
  'tests/media-security.test.mjs',
];

const IGNORIERT = new Set(['.DS_Store', 'node_modules']);

export function varianten() {
  return readdirSync(ROOT, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('.') && e.name !== 'inhalte')
    .filter((e) => existsSync(join(ROOT, e.name, 'package.json')))
    .map((e) => e.name)
    .sort();
}

function dateien(pfad) {
  if (!existsSync(pfad)) return [];
  if (statSync(pfad).isFile()) return [''];
  const out = [];
  const lauf = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (IGNORIERT.has(e.name)) continue;
      const voll = join(dir, e.name);
      if (e.isDirectory()) lauf(voll);
      else out.push(relative(pfad, voll));
    }
  };
  lauf(pfad);
  return out.sort();
}

function abweichungen(variante) {
  const fehler = [];
  for (const teil of GEMEINSAM) {
    const soll = join(QUELLE, teil);
    const ist = join(ROOT, variante, teil);
    const sollListe = dateien(soll);
    const istListe = new Set(dateien(ist));
    for (const datei of sollListe) {
      const a = join(soll, datei);
      const b = join(ist, datei);
      if (!istListe.has(datei)) fehler.push(`fehlt:        ${join(variante, teil, datei)}`);
      else if (!readFileSync(a).equals(readFileSync(b))) fehler.push(`abweichend:   ${join(variante, teil, datei)}`);
      istListe.delete(datei);
    }
    for (const datei of istListe) fehler.push(`überzählig:   ${join(variante, teil, datei)}`);
  }
  return fehler;
}

function spiegeln(variante) {
  for (const teil of GEMEINSAM) {
    const ziel = join(ROOT, variante, teil);
    rmSync(ziel, { recursive: true, force: true });
    cpSync(join(QUELLE, teil), ziel, {
      recursive: true,
      filter: (src) => !IGNORIERT.has(src.split('/').pop()),
    });
  }
}

const nurPruefen = process.argv.includes('--pruefen');
const liste = varianten();
let gesamt = 0;

for (const teil of GEMEINSAM) {
  if (!existsSync(join(QUELLE, teil))) {
    console.error(`Quelle fehlt: inhalte/${teil}`);
    process.exit(2);
  }
}

for (const v of liste) {
  if (!nurPruefen) spiegeln(v);
  const fehler = abweichungen(v);
  gesamt += fehler.length;
  console.log(`${fehler.length ? '✗' : '✓'} ${v}`);
  for (const f of fehler.slice(0, 20)) console.log(`    ${f}`);
  if (fehler.length > 20) console.log(`    … und ${fehler.length - 20} weitere`);
}

if (gesamt) {
  console.error(`\n${gesamt} Abweichung(en). Inhalte nur in inhalte/ ändern, dann: node scripts/inhalte-sync.mjs`);
  process.exit(1);
}
console.log(`\nAlle ${liste.length} Varianten haben identische Inhalte.`);
