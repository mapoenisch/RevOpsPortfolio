// Verpackt die in Blender gerechneten Einzelbilder für die Website.
//
//   node scripts/film-packen.mjs <quer|hoch> <Bilderordner> <Bilder je Filmschritt>
//
// Aus jedem Bild wird ein AVIF. Danach landen die Bilder abschnittsweise in Paketen:
// "a" enthält jedes sechste Bild (kommt zuerst, damit das Scrollen sofort geht),
// "b" den Rest. So lädt der Browser rund zwölf Dateien statt vieler Hundert.
//
// Aufbau eines Pakets: 4 Byte Länge (little endian), JSON [[Bild, Bytes], …], Bilddaten.
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const starte = promisify(execFile);
const [art, quelle, feinText] = process.argv.slice(2);
const fein = Number(feinText);
if (!['quer', 'hoch'].includes(art) || !quelle || !fein) { console.error('Aufruf: film-packen.mjs <quer|hoch> <Bilderordner> <Bilder je Filmschritt>'); process.exit(1); }

const FILM = fileURLToPath(new URL('../src/film/', import.meta.url));
const ZIEL = join(FILM, 'pakete');
const ZWISCHEN = join(quelle, 'avif');
const START = 15; const ENDE = 300;
const GRENZEN = [15, 56, 136, 200, 250, 280, 301]; // Szenen in Filmschritten
const GUETE = art === 'quer' ? '32' : '34';

mkdirSync(ZIEL, { recursive: true }); mkdirSync(ZWISCHEN, { recursive: true });
const bilder = readdirSync(quelle).filter(n => /^f\d{4}\.(png|jpg)$/.test(n)).sort()
  .map(n => ({ datei: join(quelle, n), nr: Number(n.slice(1, 5)) }))
  .filter(b => b.nr >= START * fein && b.nr <= ENDE * fein);
const soll = (ENDE - START) * fein + 1;
if (bilder.length !== soll) console.warn(`Achtung: ${bilder.length} von ${soll} Bildern vorhanden.`);

const avif = nr => join(ZWISCHEN, `f${String(nr).padStart(4, '0')}.avif`);
const offen = bilder.filter(b => !existsSync(avif(b.nr)));
await Promise.all(Array.from({ length: Math.max(2, Math.floor(availableParallelism() / 2)) }, async () => {
  for (let b = offen.pop(); b; b = offen.pop()) {
    await starte('ffmpeg', ['-v', 'error', '-y', '-i', b.datei, '-frames:v', '1', '-c:v', 'libsvtav1', '-crf', GUETE, '-preset', '6', '-pix_fmt', 'yuv420p10le', '-svtav1-params', 'avif=1', avif(b.nr)]);
  }
}));

for (const alt of readdirSync(ZIEL)) if (alt.startsWith(`${art}-`)) rmSync(join(ZIEL, alt));
let summe = 0;
for (let s = 0; s < GRENZEN.length - 1; s++) {
  const szene = bilder.filter(b => b.nr >= GRENZEN[s] * fein && b.nr < GRENZEN[s + 1] * fein);
  for (const [teil, wahl] of [['a', b => b.nr % 6 === 0], ['b', b => b.nr % 6 !== 0]]) {
    const daten = szene.filter(wahl).map(b => ({ nr: b.nr, bytes: readFileSync(avif(b.nr)) }));
    const kopf = Buffer.from(JSON.stringify(daten.map(d => [d.nr, d.bytes.length])));
    const laenge = Buffer.alloc(4); laenge.writeUInt32LE(kopf.length);
    const paket = Buffer.concat([laenge, kopf, ...daten.map(d => d.bytes)]);
    writeFileSync(join(ZIEL, `${art}-${s}-${teil}.bin`), paket); summe += paket.length;
  }
}
// Standbilder für Vorschau und ruhige Fassung
const STAND = join(FILM, 'standbilder'); mkdirSync(STAND, { recursive: true });
for (const schritt of [15, 50, 131, 190, 239, 262, 300]) {
  const b = bilder.reduce((x, y) => Math.abs(y.nr - schritt * fein) < Math.abs(x.nr - schritt * fein) ? y : x);
  writeFileSync(join(STAND, `${art}-${schritt}.avif`), readFileSync(avif(b.nr)));
}
const planDatei = join(FILM, 'film.json');
const plan = existsSync(planDatei) ? JSON.parse(readFileSync(planDatei, 'utf8')) : { start: START, ende: ENDE, grenzen: GRENZEN };
plan[art] = { fein };
writeFileSync(planDatei, `${JSON.stringify(plan, null, 2)}\n`);
console.log(`${art}: ${bilder.length} Bilder, ${(summe / 1e6).toFixed(1)} MB in ${(GRENZEN.length - 1) * 2} Paketen`);
