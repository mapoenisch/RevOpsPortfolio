#!/usr/bin/env node
// Meldet nach dem Veröffentlichen geänderte Seiten per IndexNow (Bing, Seznam, Naver …; nicht Google).
//
//   node scripts/indexnow.mjs --warten <datei>  -> warten, bis /stand.txt live dem Inhalt der Datei entspricht,
//                                                  dann nur die geänderten Seiten melden
//   node scripts/indexnow.mjs --alle            -> alle Seiten der Sitemap melden
//   … --probe                                   -> nur anzeigen, nichts melden
//
// Läuft im Veröffentlichungs-Repo als GitHub Action (scripts/indexnow-workflow.yml), denn gemeldet
// werden darf erst, wenn Cloudflare die neue Fassung ausliefert – nicht schon beim Build.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as pause } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const BASIS = process.env.INDEXNOW_BASIS ?? 'https://marc-poenisch.de';
const ENDPUNKT = process.env.INDEXNOW_ENDPUNKT ?? 'https://api.indexnow.org/indexnow';
const TAKT = Number(process.env.INDEXNOW_TAKT_MS ?? 15_000);
const HOECHSTENS = Number(process.env.INDEXNOW_WARTEZEIT_MS ?? 15 * 60_000);
// Cloudflare verteilt eine neue Fassung nach und nach: Kurz nach dem Livegang antworten manche Standorte noch alt.
const RUHE = Number(process.env.INDEXNOW_RUHE_MS ?? 90_000);
const OEFFENTLICH = fileURLToPath(new URL('../inhalte/public', import.meta.url));

const argumente = process.argv.slice(2);
const probe = argumente.includes('--probe');
const alle = argumente.includes('--alle');
const standDatei = argumente[argumente.indexOf('--warten') + 1];
if (!alle && (!argumente.includes('--warten') || !standDatei)) {
  console.error('Aufruf: node scripts/indexnow.mjs --warten <datei> | --alle [--probe]');
  process.exit(1);
}

// Der Schlüssel ist absichtlich öffentlich: Dateiname und Inhalt sind gleich.
const schluessel = readdirSync(OEFFENTLICH)
  .filter(name => /^[a-f0-9]{32}\.txt$/.test(name)).map(name => name.slice(0, -4))
  .find(name => readFileSync(join(OEFFENTLICH, `${name}.txt`), 'utf8').trim() === name);
if (!schluessel) throw new Error('Keine IndexNow-Schlüsseldatei in inhalte/public gefunden.');

async function hole(pfad, accept = '*/*') {
  try {
    const antwort = await fetch(new URL(pfad, BASIS), { headers: { accept, 'cache-control': 'no-cache' }, signal: AbortSignal.timeout(20_000) });
    return antwort.ok ? await antwort.text() : null;
  } catch { return null; }
}

// Verglichen wird die Markdown-Fassung: Text, Meta-Angaben und strukturierte Daten, ohne Gestaltung.
// Die Prüfsummen in Asset-Namen ändern sich bei jedem Umbau und zählen nicht als Änderung.
async function aufnahme() {
  const sitemap = await hole('/sitemap.xml');
  if (!sitemap) throw new Error('Sitemap nicht erreichbar.');
  const adressen = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(t => t[1].trim());
  return new Map(await Promise.all(adressen.map(async adresse => {
    const text = await hole(new URL(adresse).pathname, 'text/markdown');
    return [adresse, text?.replace(/-[\w-]{8}(\.\w+)/g, '$1') ?? null];
  })));
}

const live = async () => (await hole(`/stand.txt?t=${Date.now()}`))?.trim();

let melden;
if (alle) {
  melden = [...(await aufnahme()).keys()];
} else {
  const erwartet = readFileSync(standDatei, 'utf8').trim();
  let vorher = await live() === erwartet ? null : await aufnahme();
  // Ging die neue Fassung während der Aufnahme live, enthält diese schon neue Inhalte und taugt nicht zum Vergleich.
  if (vorher && await live() === erwartet) vorher = null;
  if (!vorher) console.log('Neue Fassung ist schon live, Vergleich nicht möglich: alle Seiten melden.');
  else {
    const ende = Date.now() + HOECHSTENS;
    // Erst weiter, wenn die neue Fassung über die ganze Ruhezeit ohne Rückfall ausgeliefert wurde.
    for (let seit = null; ; await pause(TAKT)) {
      seit = await live() === erwartet ? seit ?? Date.now() : null;
      // Direkt nach einer erfolgreichen Prüfung beenden, nie nach einer Pause.
      if (seit !== null && Date.now() - seit >= RUHE) break;
      if (seit === null && Date.now() > ende) throw new Error('Die neue Fassung ist nicht rechtzeitig live gegangen. Nichts gemeldet.');
    }
  }
  const nachher = await aufnahme();
  melden = [...nachher.keys()].filter(a => !vorher || nachher.get(a) === null || vorher.get(a) !== nachher.get(a));
  // Entfernte Seiten ebenfalls melden, damit Suchmaschinen das 404 oder die Weiterleitung bemerken.
  if (vorher) melden.push(...[...vorher.keys()].filter(a => !nachher.has(a)));
}

if (!melden.length) { console.log('Keine inhaltlichen Änderungen, nichts zu melden.'); process.exit(0); }
console.log(`${probe ? 'Würde melden' : 'Melde'}:\n${melden.map(a => `  ${a}`).join('\n')}`);
if (probe) process.exit(0);

let schluesselDa = false;
for (let versuch = 0; versuch < 6 && !schluesselDa; versuch++) {
  if (versuch) await pause(TAKT);
  schluesselDa = (await hole(`/${schluessel}.txt?t=${Date.now()}`))?.trim() === schluessel;
}
if (!schluesselDa) throw new Error('Schlüsseldatei ist live nicht erreichbar.');
const antwort = await fetch(ENDPUNKT, {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(BASIS).host, key: schluessel, keyLocation: `${BASIS}/${schluessel}.txt`, urlList: melden }),
  signal: AbortSignal.timeout(30_000),
});
if (![200, 202].includes(antwort.status)) throw new Error(`IndexNow antwortet mit ${antwort.status}: ${(await antwort.text()).slice(0, 300)}`);
console.log(`IndexNow hat ${melden.length} Adresse(n) angenommen (${antwort.status}).`);
