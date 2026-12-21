# Auftrag: API Catalog, Link Headers, WebMCP und Skills Index für das RevOpsPortfolio

Stand: 21. Dezember 2026 · Auftrag zur Umsetzung durch einen Entwicklungsagenten

## Ziel

Erweitere `https://marc-poenisch.de` um vier tatsächlich nutzbare Agenten-Integrationen. Externe Agenten sollen den vorhandenen öffentlichen Suchendpunkt entdecken, Browser-Agenten die Arbeitsproben und Nachweise gezielt recherchieren und kompatible Agenten eine geprüfte Recherche-Anleitung herunterladen können. Die Funktionen sind als Ergänzung zur bereits veröffentlichten SEO- und Markdown-Implementierung umzusetzen.

| Funktion | Bewertung | Projektbezogener Nutzen |
| --- | --- | --- |
| API Catalog | 🟢 Sinnvoll | Macht den vorhandenen Suchendpunkt `/.well-known/search` standardisiert auffindbar. |
| Link Headers | 🟢 Sinnvoll | Verweist aus den HTTP-Antworten auf den API-Katalog und weitere öffentliche Ressourcen. |
| WebMCP | 🟡 Optional für allgemeine Websites, Bestandteil dieses Auftrags | Ermöglicht Browser-Agenten das gezielte Durchsuchen der Arbeitsproben und Nachweise. Dient als zusätzliche demonstrierbare technische Arbeitsprobe. |
| Skills Index | 🟡 Optional für allgemeine Websites, Bestandteil dieses Auftrags | Gibt externen Agenten eine brauchbare Anleitung zur Recherche und Quellenprüfung im Portfolio. |

## Ausgangslage (vor der Umsetzung erneut prüfen)

- Das Quellrepository ist [mapoenisch/RevOpsPortfolio](https://github.com/mapoenisch/RevOpsPortfolio). Lokaler Projektordner enthält `AGENTS.md`/`CLAUDE.md` mit verbindlichen Inhalts-, SEO- und Veröffentlichungsregeln.
- Das Veröffentlichungsrepository ist [mapoenisch/ma-poenisch-portfolio](https://github.com/mapoenisch/ma-poenisch-portfolio). Fable Alternative wird dort als `gtm-portfolio/` gebaut und über Cloudflare Worker `portfolio` ausgeliefert.
- Im Quellrepository liegen die Designvarianten `gtm-portfolio`, `portfolio-fable-alternative` und `portfolio-mecha`. Gemeinsame Inhalte liegen in `inhalte/`. `scripts/inhalte-sync.mjs` spiegelt definierte gemeinsame Pfade in alle Varianten. Alle nutzen direkt `inhalte/public/`.
- Gemergter Ausgangsstand aus Quell-PR [#18](https://github.com/mapoenisch/RevOpsPortfolio/pull/18), Commit `bc9afda`, und veröffentlicht über [Veröffentlichungs-PR #14](https://github.com/mapoenisch/ma-poenisch-portfolio/pull/14). Neuere Änderungen vor Beginn prüfen und berücksichtigen.
- Cloudflare Search for Agents ist bereits eingerichtet. `GET https://marc-poenisch.de/.well-known/search?q=CRM` lieferte HTTP 200 mit `text/markdown` und relevanten Portfolio-Quellen. HTML-Antworten enthalten `agent:*`-Metadaten. Markdown-Antworten enthalten entsprechende YAML-Frontmatter und öffentliches JSON-LD.
- Die öffentlichen Inhaltsrouten sind `/`, `/leadpilot`, `/nachweise`, `/cases/leadpilot`, `/cases/lead-routing` und `/cases/ki-prospecting`. Sie liefern alternativ HTML und Markdown unter derselben kanonischen URL. Die Routenliste befindet sich in `inhalte/worker/routes.mjs` und stimmt mit `inhalte/public/sitemap.xml` überein.
- `/hinweise` liefert HTML mit noindex und ist aus Sitemap, Markdown-Generierung und KI-Suchindex ausgeschlossen. Alle Daten, die ausschließlich zu dieser Seite, `data-nosnippet` oder zur internen Projektarbeit gehören, bleiben außerhalb der neuen Recherchefunktionen. Unbekannte Seiten liefern HTTP 404.
- Bei der letzten Live-Prüfung lieferte `/.well-known/api-catalog` HTTP 404. Die HTML-Startseite hatte `Vary: Accept`, aber keinen API-Discovery-Link-Header. Markdown enthielt bereits den HTTP-Canonical. Ein WebMCP-Modul und der Skills Index sind im gegenwärtigen Quellstand nicht vorhanden.

Bestandsdokumentation: [Leitfaden](../leitfaden-seo-google-ki-sichtbarkeit.md), [SEO-Freigabe](../seo-und-suchmaschinen-freigabe.md), [SEO und KI-Suche](2026-12-21-seo-ki-suche.md), [Markdown für Agenten](2026-12-21-markdown-fuer-agenten.md).

## Arbeitspaket 1 – API Catalog

**Priorität hoch, Voraussetzung für Arbeitspaket 2.**

### Umsetzung

1. Prüfe den tatsächlichen öffentlichen Cloudflare-Suchendpunkt `GET /.well-known/search` mit gültigem `q` und mindestens einer fehlenden oder ungültigen Suchanfrage. Dokumentiere beobachtetes Verhalten, Content-Type und die für Clients relevanten Statusfälle. Die vorhandene Suche wird weiterverwendet.
2. Veröffentliche einen API-Katalog unter der registrierten URI `/.well-known/api-catalog` gemäß [RFC 9727](https://www.rfc-editor.org/rfc/rfc9727.html) im Linkset-Format `application/linkset+json`. Das JSON enthält einen Eintrag mit dem Anker der tatsächlichen Suche (`https://marc-poenisch.de/.well-known/search`) und einen Link `service-desc` zu ihrer maschinenlesbaren Beschreibung.
3. Lege eine OpenAPI-Beschreibung (beispielsweise `/.well-known/portfolio-search.openapi.json`) an. Sie beschreibt die öffentliche, lesende GET-Suche mit dem Parameter `q`, der kanonischen Domain als Server, Markdown als Erfolgsantwort, den beobachteten Fehlerfällen und Beispielanfragen. Authentifizierung nur entsprechend tatsächlichem Verhalten modellieren. Die Markdown-Antwort enthält Suchtreffer bzw. Quellen, keine von der Suche generierte KI-Antwort. Die Beschreibung darf keine lokalen Demo-APIs als öffentliche Produktionsdienste darstellen.
4. Nutze nach Möglichkeit gemeinsame statische Ressourcen in `inhalte/public/.well-known/` und passende HTTP-Header. Prüfe, dass Dateien mit `.well-known`-Pfaden tatsächlich im Vite-Build landen und Cloudflare die extensionlose Katalog-URL exakt und mit korrektem MIME-Typ ausliefert. Falls notwendig, implementiere den Katalog als gezielte Worker-Route. Die Suche `/.well-known/search` bleibt beim vorhandenen Cloudflare-Dienst. Verwende die vorhandene Infrastruktur und vermeide einen separaten Suchdienst.

**Abnahme**

- [ ] `GET /.well-known/api-catalog` mit `Accept: application/linkset+json` liefert HTTP 200 und ein valides Linkset mit entsprechendem Content-Type.
- [ ] Die API-Beschreibung liefert HTTP 200, ist gültiges OpenAPI-JSON und beschreibt den tatsächlich erreichbaren Suchendpunkt korrekt. Mindestens drei belegte Beispielanfragen ergeben passende Treffer/Quellen.
- [ ] `HEAD` gibt die gleichen relevanten Header ohne Body zurück. Unbekannte Discovery-Pfade führen weiterhin zu HTTP 404.

Referenzen: [RFC 9727](https://www.rfc-editor.org/rfc/rfc9727.html), [OpenAPI-Spezifikation](https://spec.openapis.org/oas/latest.html), [Cloudflare Search for Agents](https://developers.cloudflare.com/ai-search/how-to/search-for-agents/).

## Arbeitspaket 2 – Link Headers

**Priorität hoch.**

### Umsetzung

- Ergänze die HTTP-`Link`-Header der sechs öffentlichen Dokumentrouten für HTML und Markdown, jeweils bei GET und HEAD. Benutze den bestehenden Handler in `inhalte/worker/handler.mjs` beziehungsweise eine passende gemeinsame Konfiguration.
- Verwende den standardisierten `api-catalog`-Link mit dem tatsächlichen Katalog als Ziel und dem passenden Typ. Beispiel (die Zeilen stehen für Link-Werte, die als ein oder mehrere Header zurückgegeben werden können):

```http
Link: <https://marc-poenisch.de/.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"
Link: <https://marc-poenisch.de/.well-known/portfolio-search.openapi.json>; rel="service-desc"; type="application/json"
```

- Erhalte insbesondere den bereits vorhandenen Markdown-Canonical (`rel="canonical"`) und alle sonstigen relevanten Header. Ergänze die Link-Werte so, dass bestehende Werte erhalten bleiben. Die Header müssen auf tatsächlich erreichbare Ressourcen zeigen. Verwende Link-Relationen gemäß ihrer Spezifikation.
- Prüfe HTML-/Markdown-Inhaltsaushandlung, HTML-Canonicals, `Vary: Accept`, Cache-Regeln, Statuscodes und den direkten Zugriff auf die Suche. Statische Assets behalten den aktuellen Auslieferungspfad und Cache-Header. Nur zusätzliche Discovery-Pfade gezielt routen, falls technisch notwendig.

**Abnahme**

- [ ] Alle sechs kanonischen Dokument-URLs senden sowohl bei HTML- als auch bei Markdown-Anfrage den `api-catalog`-Link und die optionale in diesem Auftrag angelegte API-Beschreibung. GET und HEAD geprüft.
- [ ] Markdown enthält unverändert seinen HTTP-Canonical. HTML-Canonical, Content-Type, `Vary: Accept` und Caching bleiben korrekt.
- [ ] Über die Kette HTTP-Link → Katalog → Beschreibung → GET-Suche lässt sich die Suche vollständig entdecken und erfolgreich nutzen. Die bestehenden Agenten-Metadaten funktionieren weiterhin.

Referenzen: [RFC 8288 – Web Linking](https://www.rfc-editor.org/rfc/rfc8288.html), [RFC 9727](https://www.rfc-editor.org/rfc/rfc9727.html).

## Arbeitspaket 3 – WebMCP

**Potenzial als eigenständige Arbeitsprobe. Umfang bewusst auf öffentliche Lese-/Filterfunktionen begrenzen.**

### Umsetzung

- Erstelle eine gemeinsame, kleine WebMCP-Integration, beispielsweise `inhalte/src/webmcp.ts` bzw. einen passenden Hook. Ergänze bei Bedarf `GEMEINSAM` in `scripts/inhalte-sync.mjs`. Binde die Registrierung minimal in allen drei Varianten an geeigneter Stelle im Client ein.
- Lies vor der Umsetzung die aktuelle [Chrome-Dokumentation zur Imperative API](https://developer.chrome.com/docs/ai/webmcp/imperative-api). Nutze nur die tatsächlich verfügbare native Browser-Schnittstelle `document.modelContext` mit Laufzeitprüfung. WebMCP ist eine experimentelle beziehungsweise sich entwickelnde Browser-Funktion. Die Webseite muss auf Browsern ohne native Unterstützung unverändert funktionieren und keine Fehler verursachen.
- Zwei praktische Tools sollen abrufbar sein. Die genauen Namen unten dienen als stabiler Vorschlag. Definiere die Eingaben als JSON Schema, prüfe sie zur Laufzeit und verwende vorhandene öffentliche Daten und Filterlogik aus `cases` und `certificates` in `inhalte/src/content.ts`.

| Tool | Eingabe | Öffentliche Rückgabe |
| --- | --- | --- |
| `list_portfolio_cases` | Optionaler Suchbegriff, bei Bedarf Auswahl eines vorhandenen Themen-/Projektmerkmals | Passende Arbeitsproben mit Titel, Kurzbeschreibung, Status, relevanten Werkzeugen und absolutem kanonischem Case-Link. Bei einer detailbezogenen Anfrage belegbare öffentliche Ergebnisse und Grenzen zurückgeben, wenn für das Tool vorgesehen. |
| `list_portfolio_certificates` | Optionales vorhandenes Thema und/oder Suchbegriff | Passende Nachweise mit Titel, Aussteller, Nachweisart, Thema, vorhandenem Datum bzw. Gültigkeit sowie Link zur Nachweisübersicht oder zum vorhandenen öffentlichen Originalnachweis. |

- Die Die Tools müssen anhand der Eingaben tatsächlich filtern und über die native Schnittstelle registriert werden. Nutze die bestehenden Datenstrukturen und Filter, statt Inhalte zu duplizieren. Leere Ergebnislisten und ungültige Eingaben verständlich zurückgeben. Die vorhandenen UI-Filter bleiben normal nutzbar.
- Registriere die Tools als lesend (`readOnlyHint`, soweit die verwendete Browser-Version unterstützt), ohne externe CRM-, E-Mail-, Zahlungsvorgänge oder schreibende Aktionen. Ergebnisse enthalten explizit nur öffentliche Felder. Keinesfalls das vollständige `profile`-Objekt, Wohnanschrift, nicht für die Auslieferung vorgesehene Daten, Zugangsdaten oder interne Projektdateien zurückgeben. Die Tools sind auf den freigegebenen öffentlichen Portfolio-Routen verfügbar, nicht auf `/hinweise` oder 404-Seiten.
- Achte auf den React-Lebenszyklus: Registrierung nach Browserstart/Hydration, keine doppelte Registrierung beim Routenwechsel oder bei Strict Mode, Abmeldung über den von der aktuellen Spezifikation unterstützten Mechanismus (zurzeit `AbortSignal`) und Behandlung fehlender API bzw. abgelehnter Registrierung. Nicht auf `document` beim SSR-Rendern zugreifen.
- Prüfe die für den produktiven Browserstand notwendige Verfügbarkeit der WebMCP-Funktion (zum Beispiel Test-Flag oder Origin Trial). Ein eventuell erforderlicher Origin-Trial-Schritt ist gesondert nachvollziehbar zu dokumentieren. Lokale Funktionsprüfung darf mit einer unterstützenden Browser-Version erfolgen. Die öffentliche Verfügbarkeit mit dem unterstützten Browser separat prüfen.

**Abnahme**

- [ ] Die beiden Tools erscheinen in einem Browser mit aktivem WebMCP (beispielsweise mit Testfunktion/DevTools). Mindestens eine reale Tool-Ausführung pro Tool und Filter liefert richtige, nachvollziehbare öffentliche Inhalte. Teste leere und ungültige Eingaben sowie Routenwechsel.
- [ ] In einem Browser ohne WebMCP und bei deaktiviertem JavaScript bleiben HTML-Inhalte, Navigation, bisherige Demos und SEO-Auslieferung erhalten. Kein Fehler in SSR, Hydration oder Browser-Konsole.
- [ ] Auf der Rechtsseite und 404-Seite sind die neuen Tools nicht registriert. Sensible Felder fehlen in sämtlichen Tool-Ergebnissen. Die Tools lösen keine externen Aktionen aus.
- [ ] Funktionsverfügbarkeit und ggf. Origin-Trial-Abhängigkeit sind im Abnahmebericht genannt. Ein Test mit einem Stub allein gilt als Logiktest, nicht als Nachweis der nativen Browser-Unterstützung.

Referenzen: [Chrome – WebMCP](https://developer.chrome.com/docs/ai/webmcp/), [Imperative API](https://developer.chrome.com/docs/ai/webmcp/imperative-api).

## Arbeitspaket 4 – Agent Skills Discovery Index

**Priorität für gezielte, wiederholbare Recherche durch kompatible Agenten.**

### Umsetzung

- Publiziere einen Skill `portfolio-recherche` als gemeinsame öffentliche Markdown-Datei, zum Beispiel `inhalte/public/.well-known/agent-skills/portfolio-recherche/SKILL.md`. Der Skill soll einer lesenden Recherche dienen, etwa bei der Frage, welche Arbeitsproben, belegt dokumentierten CRM-Fähigkeiten oder Nachweise das Portfolio enthält.
- Schreibe eine gültige Agent-Skill-Frontmatter mit `name: portfolio-recherche` und einer prägnanten `description`. Die Anweisungen sollen konkret erklären, wie das Portfolio über die vorhandene KI-Suche und die kanonischen öffentlichen Seiten recherchiert wird. Sie sollen das Nutzen und Zitieren zutreffender URLs, die Unterscheidung zwischen Zertifizierungsarten, belegten Ergebnissen, Simulationen und Grenzen der Arbeitsproben vermitteln. Gemeldete Fähigkeiten nur aus der öffentlichen Website ableiten. Keine Zugangsdaten, personenbezogenen Ausschlüsse, ausführbaren Befehle oder fremde unbestätigte Behauptungen einbetten.
- Erzeuge den Discovery-Index unter `/.well-known/agent-skills/index.json` nach dem [Agent Skills Discovery RFC](https://github.com/cloudflare/agent-skills-discovery-rfc). Der aktuelle Entwurf v0.2.0 verwendet die Schema-URI `https://schemas.agentskills.io/discovery/0.2.0/schema.json`, ein `skills`-Array und je Eintrag `name`, `type`, `description`, `url` und `digest`. Überprüfe vor dem Coding, ob diese Version noch aktuell ist. Für diesen einzelnen Skill ist `type: "skill-md"` geeignet.
- Berechne `digest` automatisiert als `sha256:` gefolgt vom vollständigen klein geschriebenen SHA-256-Hexwert der tatsächlich veröffentlichten SKILL.md-Rohbytes. Der Build soll den Index deterministisch erzeugen oder den Hash gegen die tatsächlich ausgelieferte Datei prüfen, damit eine Skill-Änderung keinen veralteten Digest hinterlässt. Verwende den bereits bestehenden Build-/Synchronisationsweg und halte die Dateien über alle Varianten konsistent.
- Die öffentliche `index.json` liefert `application/json`, `SKILL.md` liefert `text/markdown` oder `text/plain`. Prüfe, dass die `.well-known`-Dateien im Cloudflare-Asset-Deployment tatsächlich ausgeliefert werden, und verwende revalidierbares Caching für die nicht gehashten Dateien.

**Abnahme**

- [ ] Der Index ist über die exakte Discovery-URL per GET und HEAD erreichbar und validiert gegen das verwendete Schema. Er verweist auf mindestens den geforderten Skill, dessen URL erreichbar ist.
- [ ] Aus den heruntergeladenen Skill-Rohbytes berechneter SHA-256 stimmt mit dem Index überein. Nach einer Änderung des Skills wird der Digest entsprechend aktualisiert oder ein fehlerhafter Build verhindert.
- [ ] Der Skill ist ein gültiges `SKILL.md` und ermöglicht nachweislich eine Recherche zu einem Case und einem Nachweis mit passenden Quell-URLs. Sein Inhalt bleibt sachlich und auf öffentlich freigegebene Daten beschränkt.

Referenzen: [Agent Skills Discovery RFC](https://github.com/cloudflare/agent-skills-discovery-rfc/blob/main/README.md), [Agent Skills Specification](https://agentskills.io/specification).

## Zusammenspiel und Regressionstests

Die vier Funktionen sind gemeinsam abzuliefern. Halte die bestehende SEO- und Markdown-Auslieferung funktionsfähig. Beachte die `AGENTS.md` bzw. `CLAUDE.md` des Projekts, insbesondere folgende Punkte:

- Gemeinsame Inhalte und nach Bedarf neue gemeinsame Module in `inhalte/` pflegen. Neue Spiegelpfade in `GEMEINSAM` aufnehmen. Statische Dateien in `inhalte/public/` ablegen, keine Varianten-`public/`-Ordner anlegen. Nach Änderungen `node scripts/inhalte-sync.mjs` und `node scripts/inhalte-sync.mjs --pruefen` ausführen.
- Die sechs Inhalts-URLs, Sitemap, Canonicals, HTML-SEO-Metadaten und die bestehenden Such- und Markdown-Mechanismen erhalten. Discovery-Artefakte sind technische Ressourcen, keine zusätzlichen Portfolio-Inhaltsseiten für die Sitemap. Keine weiteren Seiten, Änderungen der Gestaltung oder der Crawler-/Trainingsrichtlinie in diesen Auftrag hineinziehen.
- Worker-Route, Asset-Binding und Konfiguration nur soweit erforderlich anpassen. Falls `scripts/worker-config-sync.mjs` oder die Veröffentlichungskonfiguration erweitert wird, bestehende Ziel-Worker-Identität und `not_found_handling: "404-page"`, `workers_dev: false`, `preview_urls: false` erhalten. Der Build-/Dry-Run im Zielrepository muss funktionieren.
- Keine ungefragten Agenten-Logins, OAuth-Ressourcen, A2A-, MCP-Server- oder Handelssysteme hinzufügen. `llms.txt` bleibt ein gesondertes optionales Arbeitspaket. Dieser Auftrag enthält genau die vier benannten Funktionen.
- Die Tests zum Markdown-Worker beibehalten, gezielt um Header, Discovery, JSON-/Digest-Validierung und WebMCP-Logik ergänzen. Gemeinsame Tests synchronisieren. Keine neue kostenpflichtige Cloudflare-Funktion voraussetzen, wenn die vorhandene Infrastruktur die Aufgabe erfüllen kann.

### Mindestprüfung lokal und nach Veröffentlichung

```sh
node scripts/inhalte-sync.mjs --pruefen
(cd gtm-portfolio && npm run check)
(cd portfolio-fable-alternative && npm run check)
(cd portfolio-mecha && npm run check)
```

Zusätzlich lokales Wrangler-Routing und Wrangler-Dry-Run prüfen. Für die HTTP-Tests zuerst die lokale Adresse verwenden. Nach tatsächlichem Deployment dieselben Tests mit `https://marc-poenisch.de` wiederholen. Die echte Cloudflare-KI-Suche nur live prüfen, da sie als Zonendienst im lokalen Worker nicht zwangsläufig vorhanden ist.

| Prüfung | Erwartung |
| --- | --- |
| `/` und fünf öffentliche Unterseiten, `Accept: text/html` | HTTP 200, korrektes HTML und Canonical, `Vary: Accept`, Link zum API-Katalog |
| Dieselben URLs, `Accept: text/markdown` | HTTP 200, Markdown mit Metadaten/JSON-LD, `Vary: Accept`, HTTP-Canonical und Discovery-Link |
| Dieselben URLs, HEAD | Header der zutreffenden Darstellung, kein Body |
| `/.well-known/api-catalog` | HTTP 200, `application/linkset+json`, valider Katalog |
| `/.well-known/portfolio-search.openapi.json` | HTTP 200, gültiges OpenAPI, getestete GET-Suche |
| `/.well-known/agent-skills/index.json` | HTTP 200, gültiges Discovery-JSON |
| `/.well-known/agent-skills/portfolio-recherche/SKILL.md` | HTTP 200, Markdown/Text, identischer Digest |
| `/.well-known/search?q=KI-Prospecting` (live) | HTTP 200, Markdown mit passender kanonischer Quelle |
| `/hinweise` bei HTML/Markdown-Wunsch | HTTP 200 HTML, noindex, keine WebMCP-Werkzeuge oder Inhalte in den neuen Recherchefunktionen |
| Beliebiger unbekannter Pfad | HTTP 404, kein erfolgreicher HTML- oder Discovery-Fallback |
| Gehashte `/assets/*`-Datei | Unveränderliches Cache-Verhalten wie bisher |
| WebMCP-fähiger Browser | Reale Aufrufe beider Tools, Treffer und Links korrekt, keine doppelte Registrierung |
| Browser ohne WebMCP | Normale Navigation und Filter, keine neuen Fehler |

Prüfe außerdem alle angelegten URLs aus echten `Link`-Headern bzw. Index-Dateien, die Digest-Berechnung und die Weiterleitungen der Hauptdomain. Cloudflare Agent Readiness kann als zusätzliche Diagnose dienen. Ein Scanner-Haken allein ersetzt die Funktionsprüfung nicht.

## Übergabe und Veröffentlichung

- Dokumentiere die vier Umsetzungsergebnisse mit konkreten Dateien, aufgerufenen Endpunkten, Prüfbefehlen, Ergebnis und gegebenenfalls verbliebenen Einschränkungen (insbesondere Browser-Origin-Trial).
- Committe die vollständige Implementierung einschließlich gemeinsamer Variantenänderungen im Quellrepository auf einem Branch `codex/...`. Deutsche Commit-Nachricht `typ(bereich): Beschreibung` und deutschen Draft-PR mit Link zu diesem Auftrag verwenden. Prüfe die GitHub-Checks. Merge und Freigabe erfolgen ausschließlich durch Marc.
- Ist die Veröffentlichung von Marc beauftragt und der Quell-PR gemergt, übertrage die aktuelle Fable Alternative über den bestehenden Veröffentlichungsablauf in `mapoenisch/ma-poenisch-portfolio` und erstelle den zugehörigen Veröffentlichungs-PR. Den erfolgreich gebauten Worker nach Marcs Merge auf der Produktionsdomain gegen die obige Prüftabelle verifizieren.
- Bei unverändertem sichtbarem HTML und unveränderten kanonischen URLs sind aus diesem reinen Agenten-Discovery-Umbau keine erneuten pauschalen Indexierungsanträge erforderlich. Bei tatsächlichen Änderungen an HTML-Inhalt oder Indexierbarkeit die betroffenen Google-URLs entsprechend den SEO-Leitplanken behandeln. Nach erfolgreicher Abnahme den Stand in der Auftragsdokumentation festhalten.
