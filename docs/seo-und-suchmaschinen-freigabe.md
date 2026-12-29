# SEO, Suchmaschinen-Freigabe und Hauptadresse

Stand: 21. Dezember 2026

## Entscheidung

- **Hauptadresse:** `https://marc-poenisch.de`
- Der Suchmaschinen-Ausschluss (`noindex, nofollow`) entfällt. Die Seite darf in die Suche.
- `http://`, `www.` und die `workers.dev`-Adresse sollen dauerhaft (301) auf die Hauptadresse umziehen.

Am 15.12.2026 lieferten alle vier Adressen dieselbe Seite mit Status 200, ohne Weiterleitung. Ohne noindex würde Google dieselben Inhalte unter mehreren Adressen finden und selbst entscheiden müssen, welche die Hauptadresse ist.

## Was im Code umgesetzt ist

| Datei | Wirkung |
| --- | --- |
| `<variante>/index.html` | kein noindex mehr; Canonical, Open-Graph- und Twitter-Angaben für die Startseite |
| `<variante>/src/seo.ts` | aktualisiert Titel, Beschreibung, Canonical und og:-Angaben bei jeder Navigation; unbekannte Adressen bekommen noindex |
| `<variante>/scripts/prerender-meta.mjs` | erzeugt nach dem Build je Route eine HTML-Datei (`leadpilot.html`, `cases/leadpilot.html`, …) mit vorgerendertem Seiteninhalt und eigenem Meta-Satz sowie `404.html` |
| `<variante>/src/entry-server.tsx` | rendert eine Route beim Build als HTML einschließlich der verfügbaren öffentlichen Arbeitsproben; `src/main.tsx` übernimmt dieses HTML mit den gleichen Anfangsdaten (`hydrateRoot`) |
| `inhalte/public/robots.txt` | erlaubt alle Crawler und verweist auf die Sitemap |
| `inhalte/public/sitemap.xml` | alle öffentlichen Seiten der Hauptadresse |
| `inhalte/public/images/og-image.png` | Vorschaukarte 1200 × 630 für geteilte Links; erzeugt mit `gtm-portfolio/scripts/create-og-image.mjs` |
| `inhalte/public/_headers` | langes Caching (`immutable`) nur für `/assets/*`; HTML, Sitemap, robots.txt bleiben `must-revalidate` |
| `<variante>/index.html` → JSON-LD | strukturierte Daten `ProfilePage` mit `Person` (Name, Ort, LinkedIn, GitHub) – keine E-Mail. `scripts/prerender-meta.mjs` macht daraus auf allen Unterseiten `BreadcrumbList` + `Person`; der Name (`krume` in `SEITEN`) muss sichtbar auf der Seite stehen, sonst bricht der Build ab |
| `scripts/prerender-meta.mjs` → `<noscript>` | Hinweis ohne JavaScript mit Links zu allen Seiten und Kontaktwegen aus `content.ts` |
| `wrangler.jsonc` | `not_found_handling: "404-page"` statt `single-page-application`; `workers_dev` und `preview_urls` aus |
| `inhalte/worker/` | gemeinsame Markdown-Konvertierung und HTTP-Auslieferung der sechs Sitemap-Seiten, gespiegelt in alle Varianten |
| `scripts/worker-config-sync.mjs` | übernimmt Worker-Einstiegspunkt, Asset-Binding und Markdown-Routen in das Veröffentlichungs-Repo |

Warum die Route-Dateien: Cloudflare Workers liefert bei `html_handling: "auto-trailing-slash"` die Datei `leadpilot.html` automatisch unter `/leadpilot` aus. Unbekannte Adressen bekommen dadurch erst mit `not_found_handling: "404-page"` die echte `404.html` mit Status 404 – vorher lieferte jede erfundene Adresse die App mit Status 200.

Nach jeder inhaltlichen Änderung an Routen oder Beschreibungen: `src/seo.ts` und die Tabelle `SEITEN` in `scripts/prerender-meta.mjs` gemeinsam pflegen.

## Was nur in Cloudflare passiert (Marc)

1. **http → https:** Zone `marc-poenisch.de` → SSL/TLS → Edge Certificates → „Always Use HTTPS“ einschalten.
2. **www → Hauptadresse:** Rules → Redirect Rules → neue Regel: wenn Hostname gleich `www.marc-poenisch.de`, dann Ziel `https://marc-poenisch.de` (dynamisch, Pfad und Query übernehmen), Status 301.
3. **workers.dev abschalten:** Worker `ma-poenisch-portfolio` → Settings → Domains & Routes → `workers.dev`-Adresse deaktivieren (oder Weiterleitung dorthin einrichten). Entspricht `workers_dev: false` in `wrangler.jsonc`.
4. **404-Verhalten im Veröffentlichungs-Repo:** `ma-poenisch-portfolio/wrangler.jsonc` muss `not_found_handling: "404-page"` enthalten. Das Veröffentlichen-Skript übernimmt die für Markdown erforderlichen Worker-Felder und erhält das vorhandene 404-Verhalten.
5. **Search Console:** Property für `https://marc-poenisch.de` anlegen, `https://marc-poenisch.de/sitemap.xml` einreichen und unter URL-Prüfung kontrollieren, was Google rendert.

Verbindliche Regeln für künftige Änderungen: Abschnitt „SEO-Leitplanken“ in `CLAUDE.md`.

## Prüfen

```sh
curl -sI http://marc-poenisch.de | head -3      # 301 auf https://marc-poenisch.de/
curl -sI https://www.marc-poenisch.de | head -3 # 301 auf https://marc-poenisch.de/
curl -s -o /dev/null -w '%{http_code}\n' https://marc-poenisch.de/robots.txt   # 200
curl -s -o /dev/null -w '%{http_code}\n' https://marc-poenisch.de/sitemap.xml  # 200
curl -s -o /dev/null -w '%{http_code}\n' https://marc-poenisch.de/gibtsnicht-xyz # 404
curl -sI -H 'Accept: text/markdown' https://marc-poenisch.de/cases/ki-prospecting # 200, text/markdown
curl -sI -H 'Accept: text/html' https://marc-poenisch.de/cases/ki-prospecting # 200, text/html
curl -sI -H 'Accept: text/markdown' https://marc-poenisch.de/hinweise # 200, text/html
```

Lokal lässt sich das Routing mit `npx wrangler dev` im Wurzelordner nachbauen (liefert `/leadpilot` als eigene Seite, unbekannte Adressen als 404).

## Markdown für KI-Agenten

Der Build erzeugt aus `main#inhalt` der sechs vorgerenderten HTML-Seiten Markdown mit Titel, Beschreibung, Open-Graph-Vorschaubild, kanonischer URL, absoluten Links und Angaben zum bestehenden KI-Suchendpunkt. Abweichende Open-Graph-Titel und -Beschreibungen werden zusätzlich übernommen. Bei der Auflösung relativer Links gilt das erste `base`-Element, ersatzweise die kanonische URL. Das öffentliche JSON-LD wird als JSON-Codeblock am Ende angefügt. Der Worker liefert Markdown bei `Accept: text/markdown` unter derselben Adresse aus. Für normale Browser und Suchcrawler ist HTML die Standardantwort. Beide Darstellungen verwenden auf den sechs Routen `Vary: Accept`; Markdown hat zusätzlich einen HTTP-Canonical und `max-age=0, must-revalidate`.

Die Markdown-Routen müssen mit der Sitemap übereinstimmen; `assets.run_worker_first` in `wrangler.jsonc` enthält zusätzlich den API-Katalog `/.well-known/api-catalog`. Impressum und unbekannte URLs werden ausschließlich als statisches HTML ausgeliefert. Dateien unter `/assets/` werden weiterhin direkt vom Asset-Dienst ausgeliefert. Der Worker verbraucht für Aufrufe der sechs Dokumentrouten und des API-Katalogs das vorhandene Workers-Anfragekontingent. Die kostenpflichtige Cloudflare-Funktion Markdown for Agents wird dafür nicht benötigt. [Cloudflare-Dokumentation zu Anfragekontingenten](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/).

## IndexNow (Bing und weitere, nicht Google)

Nach dem Merge im Veröffentlichungs-Repo läuft dort die Action `indexnow.yml`. Sie wartet, bis Cloudflare die neue Fassung 90 Sekunden lang ohne Rückfall ausliefert (`/stand.txt`; die Verteilung auf die Standorte läuft nach und nach), vergleicht die Markdown-Fassung aller Sitemap-Seiten mit dem Stand davor und meldet nur geänderte und entfernte Adressen. Geht die Fassung nicht binnen 15 Minuten live, schlägt die Action fehl und meldet nichts. Alle Seiten auf einmal: Action von Hand starten („Run workflow“).

- Skript und Action liegen in `scripts/indexnow.mjs` und `scripts/indexnow-workflow.yml`; `veroeffentlichen.sh` kopiert beide mit. Nur hier ändern.
- Der Schlüssel ist die Datei `inhalte/public/<32 Zeichen>.txt`. Er ist absichtlich öffentlich und darf nicht gelöscht werden.
- Cloudflare Crawler Hints reicht nicht, weil vor den Seiten eine Worker-Route liegt.

## Bing Webmaster Tools abfragen

`node scripts/bing-webmaster.mjs` liest Daten aus den Bing Webmaster Tools (nur lesend): Websites, Suchanfragen, Seiten, Crawling, Sitemaps und den Status einzelner Adressen. Der API-Schlüssel liegt im macOS-Schlüsselbund, nie im Repo oder im Chat.

1. Auf <https://www.bing.com/webmasters> anmelden und `marc-poenisch.de` hinzufügen (Import aus der Google Search Console möglich).
2. Einstellungen → API-Zugriff → API-Schlüssel erzeugen.
3. Schlüssel ablegen; das Terminal fragt verdeckt danach: `security add-generic-password -U -a "$USER" -s bing-webmaster-api -w`
4. Prüfen: `node scripts/bing-webmaster.mjs websites`

Der Schlüssel gilt für alle Websites des Kontos. Bei Verdacht auf Missbrauch in den Bing Webmaster Tools löschen und neu erzeugen. IndexNow-Eingang und „AI Performance“ liest das Skript nicht aus, dafür die Weboberfläche nutzen.

## Grenzen

- Seit dem 19.12.2026 steht der Text jeder Seite schon im ausgelieferten HTML. Seit dem 21.12.2026 verwendet der Build auch `data/media.json` für die Arbeitsproben und `data/prospecting-report.json` für die KI-Prospecting-Seite. Diagramme, Screenshots, Video-Player und vorhandene Laufberichte erscheinen bereits im HTML. Die Browser-App übernimmt die gleichen Anfangsdaten. Interaktionen benötigen weiterhin JavaScript. Komponenten dürfen beim Rendern nicht auf `window` oder `document` zugreifen, nur in Effekten und Klick-Handlern. Ob Google den Inhalt sauber liest, zeigt die URL-Prüfung in der Search Console.
- Die 404-Ansicht bleibt absichtlich auf noindex.
- `/hinweise` (Impressum mit Wohnanschrift) ist seit dem 29.12.2026 auf Marcs Wunsch ohne noindex und kann in der Suche erscheinen. Die Anschrift steht in `<div data-nosnippet>` und soll deshalb nicht im Suchtreffer-Text auftauchen; auf der Seite selbst bleibt sie lesbar. Die Seite steht nicht in der Sitemap und hat keine Markdown-Fassung; IndexNow meldet sie nicht.
- Am 21.12.2026 erreichten Startseite, LeadPilot-Chronik und KI-Prospecting in PageSpeed Insights mobil und am Computer jeweils 100 Punkte für Leistung. Die Messungen sind Labortests. Felddaten zu den Core Web Vitals waren zu diesem Zeitpunkt noch nicht verfügbar.
