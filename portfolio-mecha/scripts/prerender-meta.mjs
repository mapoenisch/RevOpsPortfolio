#!/usr/bin/env node
// Erzeugt nach dem Vite-Build je Route eine statische HTML-Datei mit dem
// vorgerenderten Seiteninhalt (src/entry-server.tsx), eigenem Titel,
// Beschreibung, Canonical und Open-Graph-Angaben sowie eine echte 404-Seite.
// Cloudflare Workers liefert /route.html automatisch unter /route aus
// (html_handling "auto-trailing-slash") und bei unbekannten Adressen 404.html
// mit Status 404 (not_found_handling "404-page").
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const WURZEL = fileURLToPath(new URL('..', import.meta.url));
const DIST = join(WURZEL, 'dist');
const BASIS = 'https://marc-poenisch.de';

// Muss mit BESCHREIBUNGEN in src/seo.ts übereinstimmen.
// krume: Name der Seite in der BreadcrumbList; muss so sichtbar auf der Seite stehen.
const SEITEN = [
  { pfad: '/leadpilot', krume: 'Projektchronik', titel: 'LeadPilot-Projektchronik: von der Idee zum CRM · Marc Pönisch', beschreibung: 'Die LeadPilot-Projektchronik: von der Geschäftsidee über Marketing, Unternehmensdaten und Pitch bis zu Dashboard und Designsystem.' },
  { pfad: '/nachweise', krume: 'Nachweise', titel: 'Nachweise zu CRM, Vertrieb und KI · Marc Pönisch', beschreibung: 'Qualifikationen und Originalnachweise zu CRM, Vertrieb, Reporting und KI – mit Art des Nachweises und Filterung nach Thema.' },
  { pfad: '/hinweise', krume: 'Impressum', titel: 'Impressum & Hinweise · Marc Pönisch', beschreibung: 'Impressum, Datenschutz und Hinweise zu Beispieldaten, KI-Unterstützung und Nachweisen im Portfolio von Marc Pönisch.' },
  { pfad: '/cases/leadpilot', krume: 'LeadPilot', titel: 'LeadPilot: CRM-Dashboard und Funnel-Analyse · Marc Pönisch', beschreibung: 'Dashboard-CRM für ein fiktives B2B-SaaS-Unternehmen: Funnel, Lead-Übergabe, Unit Economics und Kundenbindung als Arbeitsprobe.' },
  { pfad: '/cases/lead-routing', krume: 'Lead-Routing', titel: 'Lead-Routing mit n8n und HubSpot · Marc Pönisch', beschreibung: 'Routing-Prototyp: Anfragen prüfen, Dubletten erkennen und genau eine Folgeaufgabe vorbereiten – getestet mit n8n und HubSpot.' },
  { pfad: '/cases/ki-prospecting', krume: 'KI-Prospecting', titel: 'KI-Prospecting mit erklärbaren Regeln · Marc Pönisch', beschreibung: 'Priorisierung mit erklärbaren Regeln: 50 synthetische Profile, sechs Kriterien und ein lokaler KI-Schritt für Kontext und Kontaktentwürfe.' },
];

// Die App einmal für Node bauen, damit jede Route als HTML gerendert werden kann.
const SSR = join(WURZEL, '.cache', 'prerender');
await build({
  root: WURZEL,
  logLevel: 'warn',
  build: { ssr: 'src/entry-server.tsx', outDir: SSR, emptyOutDir: true, copyPublicDir: false },
});
const { rendere } = await import(pathToFileURL(join(SSR, 'entry-server.js')).href);
rmSync(SSR, { recursive: true, force: true });

// Nur öffentlich ausgelieferte Daten verwenden, aus derselben Build-Ausgabe wie das HTML.
function leseDaten(dateiname) {
  const datei = join(DIST, 'data', dateiname);
  return existsSync(datei) ? JSON.parse(readFileSync(datei, 'utf8')) : undefined;
}
const media = leseDaten('media.json');
const prospectReport = leseDaten('prospecting-report.json');

function mitInhalt(html, pfad) {
  const data = {
    prospectReport: pfad === '/cases/ki-prospecting' ? prospectReport : undefined,
  };
  const inhalt = rendere(pfad, data);
  if (!inhalt.includes('<h1')) throw new Error(`Vorgerenderter Inhalt ohne <h1>: ${pfad}`);
  if (!html.includes('<div id="root"></div>')) throw new Error('dist/index.html ohne leeres <div id="root">');

  // Vorhandene Arbeitsproben müssen bereits im HTML erscheinen.
  const caseMedia = pfad.startsWith('/cases/') ? media?.[pfad.slice('/cases/'.length)] : undefined;
  for (const datei of [caseMedia?.diagram?.src, caseMedia?.video?.src]) {
    if (datei && !inhalt.includes(`src="${esc(datei)}"`)) {
      throw new Error(`Vorgerenderte Arbeitsprobe fehlt: ${pfad} (${datei})`);
    }
  }
  if (data.prospectReport?.status === 'local-ai-verified' && !inhalt.includes('Lokaler Modelllauf dokumentiert')) {
    throw new Error('Vorgerenderter KI-Modelllauf fehlt');
  }

  // Browser und Server erhalten identische Anfangsdaten. Das Escape verhindert,
  // dass ein Textwert mit </script> den inerten JSON-Block beenden kann.
  const json = JSON.stringify(data).replaceAll('<', '\\u003c');
  const bootstrap = json === '{}' ? '' : `<script id="portfolio-initial-data" type="application/json">${json}</script>`;
  return html.replace('<div id="root"></div>', () => `<div id="root">${inhalt}</div>${bootstrap}`);
}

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

// Hinweis für Besucher ohne JavaScript. Der Seiteninhalt selbst steht schon im
// HTML; ohne JavaScript fehlen nur Demos, Galerien und das mobile Menü.
function ersatzinhalt() {
  const links = [
    ['/', 'Startseite'],
    ...SEITEN.map(s => [s.pfad, s.titel.replace(/ · Marc Pönisch$/, '')]),
    [PROFIL.resume, 'Lebenslauf als PDF'],
    [`mailto:${PROFIL.email}`, `E-Mail: ${PROFIL.email}`],
    [PROFIL.linkedin, 'LinkedIn'],
    [PROFIL.github, 'GitHub'],
  ];
  return `<noscript><div style="max-width:42rem;margin:2rem auto;padding:0 1rem;font-family:system-ui,sans-serif;line-height:1.5">`
    + `<p>Die Demos, Bildergalerien und das mobile Menü brauchen JavaScript. Alle Seiten und Kontaktwege:</p>`
    + `<ul>${links.map(([href, text]) => `<li><a href="${esc(href)}">${esc(text)}</a></li>`).join('')}</ul></div></noscript>`;
}

function mitMeta(html, { titel, beschreibung, url }) {
  html = ersetze(html, /<title>[^<]*<\/title>/, `<title>${esc(titel)}</title>`);
  html = ersetze(html, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(beschreibung)}" />`);
  html = ersetze(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${esc(url)}" />`);
  html = ersetze(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${esc(url)}" />`);
  html = ersetze(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${esc(titel)}" />`);
  html = ersetze(html, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${esc(beschreibung)}" />`);
  return html;
}

// index.html beschreibt die Startseite als ProfilePage. Unterseiten sind keine Profilseite:
// Sie nennen die Person und ihren Platz in der Website (die 404-Seite nur die Person).
const JSON_LD = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/;
function mitDaten(html, seite) {
  const { '@context': kontext, mainEntity: person } = JSON.parse(html.match(JSON_LD)?.[1] ?? '{}');
  if (person?.['@type'] !== 'Person') throw new Error('dist/index.html ohne ProfilePage mit Person');
  const krumen = seite.krume && {
    '@type': 'BreadcrumbList',
    itemListElement: [['Startseite', `${BASIS}/`], [seite.krume, `${BASIS}${seite.pfad}`]]
      .map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
  };
  const daten = krumen ? { '@context': kontext, '@graph': [krumen, person] } : { '@context': kontext, ...person };
  const json = JSON.stringify(daten).replaceAll('<', '\\u003c');
  return html.replace(JSON_LD, () => `<script type="application/ld+json">${json}</script>`);
}

function pruefeKrume(html, { pfad, krume }) {
  const sichtbar = html.slice(html.indexOf('<main')).split('</main>')[0].replace(/<[^>]*>/g, ' ');
  if (krume && !sichtbar.includes(krume)) throw new Error(`Name der BreadcrumbList nicht sichtbar: ${pfad} (${krume})`);
}

// Startseite: Titel und Beschreibung stehen bereits in index.html.
const vorlage = ersetze(roheVorlage, /<noscript>[\s\S]*?<\/noscript>/, ersatzinhalt());
writeFileSync(join(DIST, 'index.html'), mitInhalt(vorlage, '/'));
console.log('geschrieben: dist/index.html');

for (const seite of SEITEN) {
  const datei = join(DIST, `${seite.pfad.slice(1)}.html`);
  mkdirSync(dirname(datei), { recursive: true });
  const html = mitInhalt(mitDaten(mitMeta(vorlage, { ...seite, url: `${BASIS}${seite.pfad}` }), seite), seite.pfad);
  pruefeKrume(html, seite);
  writeFileSync(datei, html);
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
writeFileSync(join(DIST, '404.html'), mitInhalt(mitDaten(nichtGefunden, {}), '/404'));
console.log('geschrieben: dist/404.html');
