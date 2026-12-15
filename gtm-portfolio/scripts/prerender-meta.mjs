#!/usr/bin/env node
// Erzeugt nach dem Vite-Build je Route eine statische HTML-Datei mit eigenem
// Titel, Beschreibung, Canonical und Open-Graph-Angaben sowie eine echte
// 404-Seite. Cloudflare Workers liefert /route.html automatisch unter /route
// aus (html_handling "auto-trailing-slash") und bei unbekannten Adressen
// 404.html mit Status 404 (not_found_handling "404-page").
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WURZEL = fileURLToPath(new URL('..', import.meta.url));
const DIST = join(WURZEL, 'dist');
const BASIS = 'https://marc-poenisch.de';

// Muss mit BESCHREIBUNGEN in src/seo.ts übereinstimmen.
const SEITEN = [
  { pfad: '/leadpilot', titel: 'LeadPilot · Projektchronik', beschreibung: 'Die LeadPilot-Projektchronik: von der Geschäftsidee über Marketing, Unternehmensdaten und Pitch bis zu Dashboard und Designsystem.' },
  { pfad: '/nachweise', titel: 'Qualifikationen · Marc Pönisch', beschreibung: 'Qualifikationen und Originalnachweise zu CRM, Vertrieb, Reporting und KI – mit Art des Nachweises und Filterung nach Thema.' },
  { pfad: '/hinweise', noindex: true, titel: 'Impressum & Hinweise · Marc Pönisch', beschreibung: 'Impressum, Datenschutz und Hinweise zu Beispieldaten, KI-Unterstützung und Nachweisen im Portfolio von Marc Pönisch.' },
  { pfad: '/cases/leadpilot', titel: 'LeadPilot · Marc Pönisch', beschreibung: 'Dashboard-CRM für ein fiktives B2B-SaaS-Unternehmen: Funnel, Lead-Übergabe, Unit Economics und Kundenbindung als Arbeitsprobe.' },
  { pfad: '/cases/lead-routing', titel: 'Anfragen sauber übergeben · Marc Pönisch', beschreibung: 'Routing-Prototyp: Anfragen prüfen, Dubletten erkennen und genau eine Folgeaufgabe vorbereiten – getestet mit n8n und HubSpot.' },
  { pfad: '/cases/ki-prospecting', titel: 'Passende Profile erkennen · Marc Pönisch', beschreibung: 'Priorisierung mit erklärbaren Regeln: 50 synthetische Profile, sechs Kriterien und ein lokaler KI-Schritt für Kontext und Kontaktentwürfe.' },
];

const roheVorlage = readFileSync(join(DIST, 'index.html'), 'utf8');

// Kontaktwege für den <noscript>-Ersatzinhalt kommen aus src/content.ts,
// damit eine geänderte Adresse automatisch auch hier landet.
const inhalt = readFileSync(join(WURZEL, 'src', 'content.ts'), 'utf8');
function profilFeld(name) {
  const treffer = inhalt.match(new RegExp(`${name}: '([^']+)'`));
  if (!treffer) throw new Error(`src/content.ts ohne profile.${name}`);
  return treffer[1];
}
const PROFIL = { email: profilFeld('email'), linkedin: profilFeld('linkedin'), github: profilFeld('github'), resume: profilFeld('resume') };

function esc(text) {
  return text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function ersetze(html, muster, ersatz) {
  if (!muster.test(html)) throw new Error(`dist/index.html ohne erwartetes Muster: ${muster}`);
  return html.replace(muster, ersatz);
}

// Ersatzinhalt für Besucher und Crawler ohne JavaScript. Er nennt nur, was
// auch sichtbar auf der Seite steht (siehe SEO-Leitplanken in CLAUDE.md).
function ersatzinhalt({ titel, beschreibung }) {
  const links = [
    ['/', 'Startseite'],
    ...SEITEN.map(s => [s.pfad, s.titel.replace(/ · Marc Pönisch$/, '')]),
    [PROFIL.resume, 'Lebenslauf als PDF'],
    [`mailto:${PROFIL.email}`, `E-Mail: ${PROFIL.email}`],
    [PROFIL.linkedin, 'LinkedIn'],
    [PROFIL.github, 'GitHub'],
  ];
  return `<noscript><div style="max-width:42rem;margin:2rem auto;padding:0 1rem;font-family:system-ui,sans-serif;line-height:1.5">`
    + `<h1>${esc(titel)}</h1><p>${esc(beschreibung)}</p>`
    + `<p>Die interaktiven Inhalte dieser Seite brauchen JavaScript. Ohne JavaScript erreichen Sie Marc Pönisch so:</p>`
    + `<ul>${links.map(([href, text]) => `<li><a href="${esc(href)}">${esc(text)}</a></li>`).join('')}</ul></div></noscript>`;
}

function mitMeta(html, { titel, beschreibung, url, noindex = false }) {
  html = ersetze(html, /<noscript>[\s\S]*?<\/noscript>/, ersatzinhalt({ titel, beschreibung }));
  html = ersetze(html, /<title>[^<]*<\/title>/, `<title>${esc(titel)}</title>`);
  html = ersetze(html, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(beschreibung)}" />`);
  html = ersetze(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${esc(url)}" />`);
  html = ersetze(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${esc(url)}" />`);
  html = ersetze(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${esc(titel)}" />`);
  html = ersetze(html, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${esc(beschreibung)}" />`);
  // Impressum mit Wohnanschrift: erreichbar, aber nicht im Suchindex (SEO-Leitplanke 2).
  if (noindex) html = html.replace('</head>', '    <meta name="robots" content="noindex" />\n  </head>');
  return html;
}

// Entitäten in einem Durchlauf auflösen. Verkettete replaceAll-Aufrufe würden
// z. B. aus "&amp;quot;" am Ende ein Anführungszeichen machen (CodeQL js/double-escaping).
const ENTITAETEN = { amp: '&', quot: '"', lt: '<', gt: '>' };
function entschaerfen(text) {
  return text.replace(/&(amp|quot|lt|gt);/g, (_, name) => ENTITAETEN[name]);
}

// Startseite: Titel und Beschreibung stehen bereits in index.html.
function auslesen(muster) {
  const treffer = roheVorlage.match(muster);
  if (!treffer) throw new Error(`dist/index.html ohne erwartetes Muster: ${muster}`);
  return entschaerfen(treffer[1]);
}
const vorlage = roheVorlage.replace(/<noscript>[\s\S]*?<\/noscript>/, ersatzinhalt({
  titel: auslesen(/<title>([^<]*)<\/title>/),
  beschreibung: auslesen(/<meta name="description" content="([^"]*)"/),
}));
writeFileSync(join(DIST, 'index.html'), vorlage);
console.log('geschrieben: dist/index.html (Ersatzinhalt)');

for (const seite of SEITEN) {
  const datei = join(DIST, `${seite.pfad.slice(1)}.html`);
  mkdirSync(dirname(datei), { recursive: true });
  writeFileSync(datei, mitMeta(vorlage, { ...seite, url: `${BASIS}${seite.pfad}` }));
  console.log(`geschrieben: dist/${seite.pfad.slice(1)}.html`);
}

// 404: gleiche App, aber ohne Canonical und mit noindex.
const nichtGefunden = mitMeta(vorlage, {
  titel: 'Seite nicht gefunden · Marc Pönisch',
  beschreibung: 'Diese Seite gibt es in diesem Portfolio nicht.',
  url: `${BASIS}/`,
})
  .replace(/\s*<link rel="canonical"[^>]*\/?>/, '')
  .replace('</head>', '    <meta name="robots" content="noindex" />\n  </head>');
writeFileSync(join(DIST, '404.html'), nichtGefunden);
console.log('geschrieben: dist/404.html');
