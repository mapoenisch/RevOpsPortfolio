# RevOpsPortfolio – Regeln für Agenten

Dieses Repo enthält mehrere Designvarianten derselben Portfolio-Website (jeder Root-Ordner mit `package.json`). Details: `README.md`.

`AGENTS.md` ist ein Symlink auf diese Datei (für Codex, OpenCode, Antigravity u. a.) – Regeln nur hier ändern.

Impressum, Datenschutz und Hinweise (Seite `/hinweise`) kommen aus `inhalte/src/content.ts` (`profile`, `imprintBasis`, `legalNotes`).

## Inhalte müssen in allen Varianten identisch sein

- Gemeinsame Inhalte **nur in `inhalte/` ändern**. Statische Dateien (Lebenslauf, Nachweise, Bilder, Videos, Daten) liegen ausschließlich in `inhalte/public/` und werden von jeder Variante direkt über `publicDir` (siehe `vite.config.ts`) gelesen – niemals einen `<variante>/public/`-Ordner anlegen.
- Für `content.ts` und `demos/` nach der Änderung `node scripts/inhalte-sync.mjs` ausführen und alle Varianten gemeinsam committen. Niemals `<variante>/src/content.ts` oder `<variante>/demos/` direkt bearbeiten. Liste der gespiegelten Pfade: `GEMEINSAM` in `scripts/inhalte-sync.mjs`.
- Inhaltliche Texte, die fest in Komponenten stehen (`App.tsx`, `Demos.tsx`, `LeadPilotChronik.tsx`, `Revenue.tsx`, `Mecha.tsx` …), in **jeder** Variante gleich ändern. Besser: den Text nach `inhalte/src/content.ts` verschieben.
- Vor dem Abschluss immer `node scripts/inhalte-sync.mjs --pruefen` laufen lassen.

## Veröffentlichen

`scripts/veroeffentlichen.sh <variante>` kopiert eine Variante nach `mapoenisch/ma-poenisch-portfolio` (Ordner `gtm-portfolio/`) und öffnet einen PR. Nur auf ausdrücklichen Wunsch ausführen; den PR nicht ohne Freigabe mergen – Merge = live.

## SEO-Leitplanken (gelten für jede Änderung)

Die Seite ist unter `https://marc-poenisch.de` für Suchmaschinen freigegeben; Sitemap und Property liegen in der Google Search Console. Hintergrund: `docs/seo-und-suchmaschinen-freigabe.md`. Keine Änderung darf das stören:

1. **Adressen bleiben stabil.** Routen (`/`, `/leadpilot`, `/nachweise`, `/hinweise`, `/cases/<slug>`) nie umbenennen oder entfernen – nur Beschriftungen ändern. Keine neuen Unterseiten ohne gleichzeitige Pflege von `inhalte/public/sitemap.xml`, `src/seo.ts` (`BESCHREIBUNGEN`) und `scripts/prerender-meta.mjs` (`SEITEN`) in allen Varianten. Für interne Sprünge Anker (`#abschnitt`) nutzen.
2. **Kein noindex, Canonical bleibt.** `meta robots noindex` nur für die 404-Ansicht und – als einzige bewusste Ausnahme – für `/hinweise` (Impressum mit Wohnanschrift; nicht in der Sitemap, Anschrift zusätzlich in `<div data-nosnippet>`). Die Ausnahme steht in `OHNE_INDEX` (`src/seo.ts`) und `noindex: true` in `SEITEN`; weitere Ausnahmen nur auf Marcs Wunsch. `/hinweise` nie per `robots.txt` sperren, sonst sieht Google das noindex nicht. Canonical zeigt immer auf `https://marc-poenisch.de<pfad>`. `not_found_handling: "404-page"` in `wrangler.jsonc` nicht ändern.
3. **Meta-Angaben synchron halten.** Titel und Beschreibung stehen in `index.html`, `src/seo.ts`, im `titles`-Objekt in `App.tsx` und in `SEITEN` – immer gemeinsam und in allen Varianten ändern. Einheitliche Selbstbezeichnung: **„B2B-Vertrieb & CRM“**.
4. **Caching nur für gehashte Dateien.** Langes Caching (`immutable`) ausschließlich für `/assets/*`. HTML, `sitemap.xml`, `robots.txt` und Medien ohne Hash bleiben ohne Langzeit-Cache (`inhalte/public/_headers`).
5. **Sichtbarer Inhalt = Inhalt für Google.** `<noscript>`-Text, JSON-LD und Meta-Angaben sagen nur, was auch sichtbar auf der Seite steht. Keine privaten Daten (z. B. E-Mail) ins JSON-LD.
6. **Core Web Vitals schützen.** Die H1 und das größte Element im ersten Screen nie mit `opacity: 0` starten lassen; eingeblendete Leisten (`position: fixed`) dürfen nichts verschieben; Bilder behalten `width`/`height`.
7. **Prüfen vor dem Abschluss:** `npm run build` in jeder geänderten Variante (das Vorrender-Skript bricht bei kaputten Meta-Mustern ab). Nach dem Veröffentlichen die `curl`-Prüfungen aus der SEO-Doku laufen lassen und in der Search Console für geänderte Seiten „Live-Test“ → „Indexierung beantragen“.
