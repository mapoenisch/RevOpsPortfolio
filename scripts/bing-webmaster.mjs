#!/usr/bin/env node
// Liest Daten aus den Bing Webmaster Tools (nur lesend). Einrichtung: docs/seo-und-suchmaschinen-freigabe.md.
//
//   node scripts/bing-webmaster.mjs <befehl> [adresse] [--json]
//
// Der API-Schlüssel kommt aus dem macOS-Schlüsselbund (Dienst „bing-webmaster-api“) oder aus
// BING_WEBMASTER_API_KEY. Bing verlangt ihn als URL-Parameter, deshalb nie die Abruf-Adresse ausgeben.
import { execFileSync } from 'node:child_process';

const SEITE = process.env.BING_SITE ?? 'https://marc-poenisch.de/';
const API = process.env.BING_API ?? 'https://ssl.bing.com/webmaster/api.svc/json';
const BEFEHLE = {
  websites: ['GetUserSites', 'Bestätigte Websites im Konto'],
  verlauf: ['GetRankAndTrafficStats', 'Klicks und Impressionen pro Tag'],
  anfragen: ['GetQueryStats', 'Suchanfragen mit Klicks und Position'],
  seiten: ['GetPageStats', 'Seiten mit Klicks und Position'],
  crawling: ['GetCrawlStats', 'Abgerufene und indexierte Seiten, Fehler'],
  probleme: ['GetCrawlIssues', 'Crawling-Probleme je Adresse'],
  sitemaps: ['GetFeeds', 'Eingereichte Sitemaps'],
  adresse: ['GetUrlInfo', 'Status einer einzelnen Adresse, z. B. adresse /leadpilot'],
};

const argumente = process.argv.slice(2);
const [befehl, ziel] = argumente.filter(a => a !== '--json');
if (!Object.hasOwn(BEFEHLE, befehl ?? '') || (befehl === 'adresse' && !ziel)) {
  console.error(`Aufruf: node scripts/bing-webmaster.mjs <befehl> [adresse] [--json]\n${Object.entries(BEFEHLE).map(([n, [, text]]) => `  ${n.padEnd(10)} ${text}`).join('\n')}`);
  process.exit(1);
}

function abbruch(text) { console.error(text); process.exit(1); }

function schluessel() {
  if (process.env.BING_WEBMASTER_API_KEY) return process.env.BING_WEBMASTER_API_KEY;
  try {
    return execFileSync('security', ['find-generic-password', '-s', 'bing-webmaster-api', '-w'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    abbruch('Kein API-Schlüssel gefunden. Im Terminal ablegen (die Eingabe bleibt verdeckt):\n  security add-generic-password -U -a "$USER" -s bing-webmaster-api -w');
  }
}

// Bing liefert Zeiten als "/Date(1399100400000-0700)/".
const lesbar = (name, wert) => {
  if (name === '__type') return undefined;
  const zeit = typeof wert === 'string' && wert.match(/^\/Date\((-?\d+)(?:[+-]\d{4})?\)\/$/);
  return zeit ? (Number(zeit[1]) > 0 ? new Date(Number(zeit[1])).toISOString().slice(0, 10) : null) : wert;
};

const url = new URL(`${API}/${BEFEHLE[befehl][0]}`);
url.searchParams.set('apikey', schluessel());
if (befehl !== 'websites') url.searchParams.set('siteUrl', SEITE);
if (befehl === 'adresse') url.searchParams.set('url', new URL(ziel, SEITE).href);

let antwort;
try { antwort = await fetch(url, { signal: AbortSignal.timeout(30_000) }); } catch { abbruch('Bing ist nicht erreichbar.'); }
const text = await antwort.text();
let inhalt;
try { inhalt = JSON.parse(text, lesbar); } catch { abbruch(`Bing antwortet mit ${antwort.status} statt mit Daten.`); }
if (!antwort.ok || inhalt?.ErrorCode) abbruch(`Bing meldet einen Fehler (${antwort.status}): ${inhalt?.Message ?? 'ohne Begründung'}`);

const daten = inhalt.d;
if (argumente.includes('--json')) console.log(JSON.stringify(daten, null, 2));
else if (!daten || (Array.isArray(daten) && !daten.length)) console.log('Keine Daten. Neue Websites zeigen erste Werte nach etwa 48 Stunden.');
else console.table(daten);
