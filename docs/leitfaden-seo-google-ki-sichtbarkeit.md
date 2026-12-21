# Leitfaden: Websites für SEO, Google Search Console und KI-Agenten optimieren

Stand: 21. Dezember 2026

Dieser Ablauf fasst die Maßnahmen zusammen, die beim RevOpsPortfolio umgesetzt und geprüft wurden. Er ist auf andere Websites übertragbar. Die konkrete Technik hängt vom Framework, Hosting, Geschäftsmodell und der Freigabe der Inhalte ab. Die Projektdaten im letzten Abschnitt dienen als dokumentiertes Beispiel.

## 1. Ziel, Ausgangslage und Prüfgrundlage festlegen

- [ ] Produktionsdomain, Quellrepository, tatsächlich veröffentlichte Version, Hosting/CDN, Framework und verantwortliche Person ermitteln. Bei mehreren Varianten oder Umgebungen die produktive Variante identifizieren.
- [ ] Als Ziele die Auffindbarkeit für klassische Suchmaschinen, korrekte Darstellung in KI-Antworten, maschinenlesbaren Zugriff für externe KI-Agenten und gegebenenfalls echte Agenteninteraktionen festlegen.
- [ ] Alle wichtigen öffentlichen URLs, Seitentypen, Downloads und bewusst ausgeschlossenen Inhalte inventarisieren. Ausgangszustand mit Datum, URL, HTTP-Antwort und beobachtetem Verhalten belegen.
- [ ] Bestehende Google-Search-Console-Property, Sitemap, Indexierungsstatus, Leistungsmessungen, Crawler-Regeln und Zugriffsrechte prüfen. Bei einem CDN die tatsächlich ausgelieferten Antworten mit den Dateien im Repository vergleichen.
- [ ] Änderungen priorisieren und Abnahmekriterien festhalten. Zuerst Erreichbarkeit und Indexierbarkeit, danach Inhaltsqualität und Rendering, Performance und schließlich zusätzliche Agenten-Schnittstellen prüfen.

### Audit-Abfolge

| Prüfung | Rolle im Ablauf |
| --- | --- |
| `seo-audit` / SEO Optimizer | Websiteüberblick, URL-Stichprobe, technische und inhaltliche Befunde, priorisierte Maßnahmen |
| `seo-page-audit` | Jede wichtige Seite einzeln auf Indexierbarkeit, Suchintention, Titel, Beschreibung, Überschriften, interne Links und strukturierte Daten prüfen |
| `technical-seo-code-audit` | Quellcode, Routing, Serververhalten, Meta-Erzeugung, Rendering, Sitemap und Crawler-Regeln mit konkreten Fundstellen prüfen |
| `search-console-data-review` | Suchleistung, Seitenindexierung und Daten aus Search Console mit Zeitraum, Datenbasis und Auswertung nachvollziehbar prüfen |
| PageSpeed Insights / Lighthouse | Leistung auf Mobildisplay und Desktop tatsächlich messen, Core Web Vitals und Felddaten gesondert beurteilen |
| `ai-page-audit` | Prüfen, ob einzelne Seiten verständlich, faktentreu, zitierbar und maschinell lesbar sind |
| `ai-seo-audit` | KI-Sichtbarkeit als eigenen Prüfbereich bewerten. Eine spätere Prompt-Messung mit tatsächlich protokollierten Antworten vorbereiten, wenn belastbare Sichtbarkeitsdaten benötigt werden. |
| `seo-fix-plan` | Befunde in umsetzbare, priorisierte Arbeitspakete überführen. Je Paket Änderung, Zuständigkeit, Prüfweg und Abnahmekriterium angeben. |

Die Namen bezeichnen verwendete beziehungsweise passende Audit-Workflows. Gleichwertige Werkzeuge lassen sich einsetzen. Ein Prüfergebnis braucht beobachtbare Evidenz. Fehlende Daten werden als offen oder nicht verfügbar dokumentiert.

## 2. Domain, HTTPS, Weiterleitungen und HTTP-Status absichern

- [ ] Eine kanonische Hauptdomain festlegen, beispielsweise `https://example.com`.
- [ ] TLS/HTTPS, DNS und Zuordnung zum richtigen Deployment prüfen. HTTP und alternative Hosts wie `www` per dauerhafter serverseitiger Weiterleitung direkt zur Hauptadresse führen. Pfad und erforderliche Query-Parameter erhalten, Weiterleitungsketten und Schleifen vermeiden.
- [ ] Öffentlich erreichbare alternative Hosting-Domains prüfen. Je nach Architektur deaktivieren, geeignet weiterleiten oder ihre Indexierbarkeit kontrollieren. Vorschauumgebungen gegen ungewollte Veröffentlichung absichern.
- [ ] Jede öffentliche, existierende Seite muss im Direktaufruf den richtigen Inhalt mit HTTP 200 liefern. Fehlende Seiten müssen HTTP 404 liefern. Bewusst geschützte Inhalte benötigen geeignete Zugriffskontrollen.
- [ ] Bei einer SPA den serverseitigen Fallback kontrollieren. Eine erfundene URL darf nicht durch die Anwendung eine erfolgreiche Antwort mit Status 200 vortäuschen (Soft-404).
- [ ] Kanonische URLs für erreichbare Seiten im ursprünglichen HTML setzen. Canonical, interne Navigation, Sitemap und Weiterleitungen verwenden dieselbe Schreibweise. Abschließende Schrägstriche, Tracking-Parameter und gegebenenfalls Sprachversionen prüfen.

Weitere Informationen: [Google – Weiterleitungen](https://developers.google.com/search/docs/crawling-indexing/301-redirects), [JavaScript-SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics).

## 3. Crawling, Sitemap und Indexierungsregeln prüfen

- [ ] Öffentlich zu indexierende Seiten in einer XML-Sitemap mit vollständigen kanonischen HTTPS-URLs aufführen. Nur tatsächliche, indexierbare 200-Seiten aufnehmen. Prüfung der Sitemap gegen das Routing automatisieren, sofern die Architektur es zulässt.
- [ ] `robots.txt` an der Domainwurzel ausliefern und auf die Sitemap verweisen. Erlaubnis für wichtige Suchcrawler und benötigte Ressourcen (CSS, JavaScript, Medien) prüfen.
- [ ] Einen unbeabsichtigten Ausschluss durch `noindex`, `nofollow`, `X-Robots-Tag`, Staging-Konfiguration, Firewall oder Bot-Schutz beseitigen. Bewusste Ausschlüsse ausdrücklich festhalten.
- [ ] Für öffentlich erreichbare Seiten, die aus dem Google-Index herausgehalten werden sollen, etwa rechtliche Hinweise mit personenbezogenen Daten, eine begründete `noindex`-Regel verwenden und aus der Sitemap entfernen. Crawling erlauben, damit Google die Regel lesen kann. `data-nosnippet` kann geeignete Textbereiche von Google-Snippets ausschließen.
- [ ] Tatsächlich vertrauliche Informationen durch Zugangskontrolle oder Entfernung schützen. `noindex`, `robots.txt` und `data-nosnippet` sind keine Zugriffssperren.
- [ ] Für KI-Suche zusätzlich klären, welche Seiten und Bereiche in einen KI-Suchindex gelangen dürfen. Eine Google-Ausschlussregel allein schützt diese Bereiche nicht automatisch in anderen Systemen.

Quelle: [Google – Indexierung mit noindex verhindern](https://developers.google.com/search/docs/crawling-indexing/block-indexing).

## 4. Seiteninhalte, Metadaten und strukturierte Daten verbessern

- [ ] Für die wichtigen Seiten passende Suchintentionen und Suchbegriffe aus vorhandenen Leistungsdaten, Nutzerfragen und gegebenenfalls einer Keyword-Recherche bestimmen. Relevante Konkurrenten oder Suchergebnisse als zusätzliche Vergleichsgrundlage heranziehen, falls echte Wettbewerbsdaten vorliegen.
- [ ] Jede indexierbare Seite erhält einen eindeutigen, sachlichen Seitentitel und eine konkrete Meta-Beschreibung. Titel und Beschreibung passen zu Suchintention, sichtbarem Inhalt und Identität des Anbieters.
- [ ] Eine klar erkennbare Hauptüberschrift und eine nachvollziehbare Überschriftenhierarchie verwenden. Die wichtigsten Informationen unmittelbar verständlich machen, ohne unnötige Wiederholungen oder Keyword-Häufungen.
- [ ] Interne Links mit aussagekräftigem Linktext und echten `href`-Attributen bereitstellen. Wichtige Seiten, Leistungsbeschreibungen, Belege und Downloads müssen auffindbar sein.
- [ ] Aussagen mit konkreten Ergebnissen, nachvollziehbaren Quellen, Angaben zum eigenen Beitrag und realistischen Grenzen belegen. Beispiele, Simulationen und tatsächlich gemessene Ergebnisse kenntlich machen.
- [ ] Medien mit passenden Alt-Texten, Bildunterschriften und vorhandenen Video-Untertiteln versehen. Dekorative Bilder erhalten geeignete leere Alt-Texte. Aussagekräftige Inhalte dürfen nicht ausschließlich im Bild oder Video liegen.
- [ ] Open Graph und gegebenenfalls Twitter-/X-Karten mit Titel, Beschreibung, kanonischer URL, absoluter Bild-URL, Größe und Bildbeschreibung pflegen. Die Link-Vorschau prüfen.
- [ ] Passende öffentliche strukturierte Daten als gültiges JSON-LD hinterlegen, beispielsweise `Person`, `Organization`, `Article` oder passende Produkttypen. Angaben entsprechen dem tatsächlichen Inhalt. Private Kontaktdaten oder Anschriften aus strukturierten Daten heraushalten, wenn sie nicht für diese Veröffentlichung vorgesehen sind.
- [ ] Metadaten für direkte Unterseitenaufrufe und interne Navigation synchron erzeugen. Einen Datenbestand für gemeinsame Inhalte verwenden, wenn mehrere Website-Varianten existieren.

## 5. Inhalt bereits im ausgelieferten HTML verfügbar machen

Bei JavaScript-Frameworks zunächst HTML ohne JavaScript aus dem HTTP-Abruf prüfen und mit der gerenderten Seite vergleichen.

- [ ] Für jede öffentliche Route den vollständigen relevanten HTML-Hauptinhalt serverseitig rendern oder beim Build vorrendern (SSR/SSG/Prerendering).
- [ ] Daten, die bisher erst durch einen Browser-`fetch` geladen werden, soweit öffentlich und relevant bereits für das initiale Rendern bereitstellen. Dazu gehören Arbeitsproben, Texte, KPIs, Quellen, Bildbeschreibungen, Video-Links und vorhandene Ergebnisberichte.
- [ ] Die Browser-Anwendung mit identischen Anfangsdaten übernehmen lassen (Hydration). Direkte Aufrufe, Reloads, JavaScript-freie Ausgabe und Navigation auf Abweichungen prüfen.
- [ ] Browserabhängige APIs nur in geeigneten Client-Phasen nutzen. Interaktive Funktionen nach dem Laden erhalten und den statischen Hauptinhalt unabhängig davon ausliefern.
- [ ] Einen sinnvollen `noscript`-Hinweis mit Navigation bereitstellen, wenn Interaktionen JavaScript benötigen. Sichtbarer Inhalt, Metadaten, JSON-LD und Markdown müssen dieselben belegbaren Aussagen enthalten.

Ziel ist, dass Google sowie Agenten ohne vollständige JavaScript-Ausführung den Hauptinhalt aus dem HTTP-HTML erfassen können. [Google – JavaScript-SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics).

## 6. Core Web Vitals und technische Performance messen

- [ ] Vor Änderungen repräsentative öffentliche Routen auf Mobile und Desktop mit PageSpeed Insights/Lighthouse messen. Ergebnis, Zeitpunkt, Testbedingungen und URL dokumentieren. Nach Änderungen unter vergleichbaren Bedingungen erneut messen.
- [ ] Den Feldbericht (Chrome UX Report/CrUX bzw. Search Console) getrennt prüfen. Gute Core-Web-Vitals-Zielwerte im Feld am 75. Perzentil sind LCP ≤ 2,5 s, INP ≤ 200 ms und CLS ≤ 0,1. Mobile und Desktop getrennt betrachten.
- [ ] Lighthouse-Labortests auswerten. Ein Performance-Score von 100 ist ein Laborergebnis. Fehlen Felddaten wegen geringer Nutzung, kann noch kein bestandener Feldstatus festgestellt werden. Total Blocking Time (TBT) kann im Labor Hinweise auf Interaktionsprobleme liefern, ersetzt INP im Feld aber nicht.
- [ ] Hauptüberschrift und größtes sichtbares Ladeelement sofort sichtbar machen. Animationen, die den ersten Inhalt unsichtbar starten lassen, auf LCP-Auswirkungen prüfen.
- [ ] Bildabmessungen (`width`, `height` beziehungsweise stabiles Seitenverhältnis) für Layoutstabilität hinterlegen. Relevante Bilder früh laden, Bilder unterhalb des sichtbaren Bereichs gezielt nachladen. Videos mit passendem Poster, Untertiteln und geeigneter Ladepolitik einsetzen.
- [ ] Verschiebungen durch einblendende Leisten, Fonts, Bilder oder dynamische Inhalte vermeiden. Interaktionen und Navigation auch auf schmalen Viewports testen.
- [ ] Statische Dateien mit eindeutigem Inhalts-Hash langfristig cachen, sofern der Dateiname sich bei Änderungen ändert. HTML, Sitemap, robots.txt, öffentliche Such-/Discovery-Daten und nicht versionierte Medien mit geeigneter kurzer Cache-Dauer oder Revalidierung ausliefern. CDN- und Browser-Header prüfen.

Quellen: [Web Vitals](https://web.dev/articles/vitals), [PageSpeed Insights](https://pagespeed.web.dev/).

## 7. Google Search Console einrichten, prüfen und auswerten

- [ ] Passende Domain- oder URL-Präfix-Property verifizieren. Bereits vorhandene Property verwenden und die richtige Domain sowie die benötigten Berechtigungen prüfen.
- [ ] Kanonische XML-Sitemap über den Sitemap-Bericht einreichen. Abrufstatus, erkannte URLs und Fehler prüfen.
- [ ] Unter Seitenindexierung die Gründe für ein- und ausgeschlossene URLs prüfen. Gewollte Ausschlüsse dokumentieren, unerwartete Fehler einem konkreten URL-Muster zuordnen.
- [ ] Für wichtige Seiten die URL-Prüfung verwenden: zuletzt gecrawlter Stand, von Google gewählte und deklarierte Canonical, Indexierbarkeit, Crawling und gerendertes HTML kontrollieren. Mit dem Live-Test den aktuell ausgelieferten Stand prüfen.
- [ ] Neue oder inhaltlich wesentlich geänderte öffentliche Seiten nach erfolgreicher Live-Prüfung gezielt zur Indexierung einreichen. Ausschlussseiten und 404-Seiten nicht einreichen. Unveränderte Seiten nicht mehrfach hintereinander beantragen, um eine vermeintliche Beschleunigung zu erreichen.
- [ ] Im Leistungsbericht Klicks, Impressionen, CTR (Klicks/Impressionen), durchschnittliche Position, Suchanfragen, Zielseiten und Geräte für geeignete Zeiträume vergleichen. Datenmenge, Filter, Saisonalität und noch unvollständige Tage berücksichtigen.
- [ ] Bei ausreichender Datenbasis Chancen anhand relevanter Suchanfragen mit vielen Impressionen und geringer CTR, Seiten mit Sichtbarkeitsrückgang, Suchintentionen mit mehreren konkurrierenden eigenen URLs und Seiten mit Indexierungsproblemen erkennen. Ergebnisse durch die zugehörigen Seiten prüfen.
- [ ] Bei kleinen Mengen noch keine belastbaren Trends oder Rankingwirkungen behaupten. Messdatum, Datenbasis, bekannte Grenzen und nächsten Vergleichszeitpunkt notieren.

Die Google-Suchindexierung unterscheidet sich von einem erfolgreichen Live-Test, einer angenommenen Indexierungsanfrage und einem erfolgreichen Cloudflare-KI-Suchindex. [Google – erneutes Crawlen anfragen](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl), [Search Console](https://search.google.com/search-console/about).

## 8. KI-Lesbarkeit, Bot-Zugriff und Trainingsrichtlinie

- [ ] Den Inhalt anhand typischer Fragen der Zielgruppe überprüfen. Können Agenten verlässliche Fakten, Quellen, Ergebnisse und Grenzen einer Seite erkennen? Wichtige Behauptungen sollten durch unmittelbaren Kontext oder Belege verständlich sein.
- [ ] Regeln für Google-Suche, KI-Suchcrawler, nutzergesteuerte Abrufe und KI-Training getrennt betrachten. Die Eigentümerentscheidung zur Nutzung der Inhalte, vorhandene `robots.txt`, CDN-Einstellungen wie AI Crawl Control, Content Signals und WAF-Regeln abgleichen.
- [ ] Crawler-Freigaben anhand aktueller Anbieter-Dokumentation und eigener HTTP-/Log-Evidenz prüfen. Bot-Schutz kann unterschiedliche Clients unterschiedlich behandeln. Tatsächliche Google-Erreichbarkeit in der Search Console prüfen.
- [ ] Für KI-Suchdienste vorgesehene öffentliche Daten gezielt freigeben. Änderungen der Trainingsfreigabe nur auf Grundlage einer bewussten Entscheidung des Rechteinhabers durchführen.
- [ ] Optional eine `llms.txt` an der Domainwurzel anbieten. Sie enthält eine kurze Beschreibung und gruppierte, absolute Links auf wichtige öffentlich zugängliche Seiten und gegebenenfalls Markdown-Ressourcen. Konsistent mit Sitemap und Inhaltsfreigabe halten.

Die KI-Standards richten sich an Agenten und externe Systeme. Google Search benötigt laut seiner aktuellen Dokumentation keine besonderen KI-Textdateien oder Markup-Erweiterungen, um Inhalte in seinen generativen Suchfunktionen zu berücksichtigen. [Google – generative Suchfunktionen](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).

## 9. Einen KI-Suchendpunkt bereitstellen (bei öffentlich durchsuchbaren Inhalten)

Für umfangreiche, fachliche oder belegreiche Inhalte kann ein eigener Suchendpunkt gezielte Recherche erleichtern. Bei Cloudflare beispielsweise den Dienst **Search for Agents** nutzen.

- [ ] Hostingoptionen und Kostenkontingente prüfen. Bestehende öffentliche Suche oder einen vorhandenen Suchindex wiederverwenden, wenn geeignet.
- [ ] Den korrekten Hostnamen als Quelle festlegen und den Index auf die öffentlichen Sitemap-URLs beschränken. Rechtsseiten, private Bereiche, Testumgebungen und sonstige Ausschlüsse ausdrücklich konfigurieren.
- [ ] Wenn unterstützt nur den relevanten Hauptinhalt (zum Beispiel `main#inhalt`) extrahieren, damit Navigation, Fußzeile und technische Daten den Index nicht verwässern.
- [ ] Suchlogik passend zur Sprache und Zielgruppe konfigurieren. Ein OR-Modus kann bei Stichwort- und natürlichsprachlichen Mehrwortanfragen helfen. Relevanz anhand konkreter Fragen testen.
- [ ] Nach Änderungen eine erneute Indexierung beziehungsweise Synchronisierung auslösen, veraltete oder unzulässige Indexeinträge entfernen und bei Bedarf den Suchcache leeren. Anzahl und URLs des Indexes mit der Freigabeliste abgleichen.
- [ ] Den öffentlichen Endpunkt prüfen, etwa `GET /.well-known/search?q=...`. Antworten sollen passende, überprüfbare Quell-URLs enthalten. Testanfragen zu freigegebenen Themen und zu ausgeschlossenen Inhalten ausführen.
- [ ] Den Endpunkt für Agenten auffindbar machen. Cloudflare setzt zum Beispiel `agent:instructions`, `agent:endpoint`, `agent:method` und `agent:documentation` in den HTML-Metadaten. Bei eigener Markdown-Ausgabe dieselben zutreffenden Angaben in die YAML-Frontmatter übernehmen.

Quelle: [Cloudflare Search for Agents](https://developers.cloudflare.com/ai-search/how-to/search-for-agents/).

## 10. Markdown-Ausgabe für KI-Agenten bereitstellen

Bei öffentlichen Inhaltsseiten können Agenten die Seite als kompaktere Markdown-Darstellung abrufen. Je nach Architektur eine Hosting-Funktion oder eine eigene Umsetzung im Build und in der HTTP-Auslieferung wählen.

- [ ] Markdown im Build aus dem tatsächlich vorgerenderten HTML der freigegebenen URLs erzeugen. Einen HTML-Parser und geeigneten HTML-zu-Markdown-Konverter einsetzen. Die HTML-Routenliste mit der Sitemap abgleichen.
- [ ] Relevante Inhalte per Hauptinhalts-Selektor übernehmen. Skripte, Styles, Navigation außerhalb des Hauptinhalts, versteckte UI-Elemente, private Bereiche und `data-nosnippet`-Inhalte aus der Konvertierung ausschließen.
- [ ] Überschriften, Absätze, Listen, Tabellen, Links, Alt-Texte, Bildbeschreibungen und vorhandene Medien-/Nachweislinks erhalten. Kontext und Lesbarkeit bei Layout-Labels prüfen.
- [ ] Titel, Beschreibung, kanonische URL und Open-Graph-Vorschaubild in YAML-Frontmatter übernehmen und abweichende Open-Graph-Titel und -Beschreibungen ebenfalls abbilden. Bei vorhandenem Suchendpunkt vollständige Agenten-Discovery-Angaben ergänzen.
- [ ] Relative Links anhand des ersten gültigen `base`-Elements, andernfalls anhand der kanonischen Seiten-URL auflösen. Das öffentliche JSON-LD aus dem HTML am Ende als JSON-Codeblock ausgeben.
- [ ] Über HTTP-Inhaltsaushandlung (`Accept: text/markdown`) dieselbe kanonische URL in Markdown bedienen. Bevorzugte Formate anhand der Accept-Gewichte berücksichtigen, normales HTML als Standard liefern. `GET` und `HEAD` korrekt behandeln.
- [ ] Markdown mit `Content-Type: text/markdown; charset=utf-8`, `Vary: Accept`, geeignetem Cache-Header und einem HTTP-Canonical ausliefern. Auch HTML-Antworten derselben URLs mit `Vary: Accept` versehen. Vorhandene Header erhalten.
- [ ] Nur freigegebene Dokumentrouten durch die zusätzliche Verarbeitung führen. Assets, bestehende Suchendpunkte, Rechtsseiten, unbekannte Routen und echte 404-Antworten weiterhin über ihre vorgesehenen Auslieferungspfade behandeln.
- [ ] Build, HTTP-Antworten und Markdown-Inhalte überprüfen, einschließlich konkurrierender Accept-Gewichte, Ablehnung von Markdown (`q=0`), HEAD und HTML-Fallback. Cache-Verhalten nach alternierenden HTML-/Markdown-Abrufen beobachten.

Der selbst implementierte Weg kann eine kostenpflichtige Hosting-Konvertierung ersetzen, nutzt aber die Anfrage- und Build-Kontingente der vorhandenen Infrastruktur. Separate Datei-zu-Markdown-Konvertierung von Bildern/PDFs oder eine KI-gestützte Bildanalyse sind zusätzliche Aufgaben. [Cloudflare – HTML-/Dateikonvertierung](https://developers.cloudflare.com/workers-ai/features/markdown-conversion/how-it-works/), [Cloudflare – Static-Assets-Kontingente](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/).

## 11. Weitere Standards für Agenten-Erkennung und Interaktion

Die folgenden vier Maßnahmen ergänzen das bisherige Verfahren. Sie sind nach Bedarf umzusetzen. Die Bewertung bezieht sich auf öffentlich lesbare Informationsseiten mit einem vorhandenen Suchendpunkt. Auf andere Websites ist sie entsprechend anzupassen.

| Funktion | Bewertung | Nutzen |
| --- | --- | --- |
| API Catalog | 🟢 Sinnvoll | Macht vorhandene öffentliche APIs, beispielsweise `/.well-known/search`, standardisiert auffindbar. |
| Link Headers | 🟢 Sinnvoll | Verweist in HTTP-Antworten direkt auf den API-Katalog und weitere öffentliche Ressourcen. |
| WebMCP | 🟡 Optional | Ermöglicht Browser-Agenten die Nutzung bestehender Website-Funktionen, beispielsweise Arbeitsproben zu suchen oder Nachweise zu filtern. |
| Skills Index | 🟡 Optional | Ermöglicht Agenten, konkrete Recherche-Anleitungen für die Website zu entdecken und abzurufen. |

- [ ] **API Catalog:** Unter `/.well-known/api-catalog` einen echten API-Katalog nach RFC 9727 mit `application/linkset+json` bereitstellen. Den tatsächlichen API-Endpunkt und eine aktuelle maschinenlesbare Beschreibung (beispielsweise OpenAPI) verlinken. Nur vorhandene Funktionen, Methoden, Parameter, Antwortformate und Authentifizierungsanforderungen beschreiben. [RFC 9727](https://www.rfc-editor.org/rfc/rfc9727.html).
- [ ] **Link Headers:** Öffentliche Dokumentantworten über RFC 8288 mit dem Katalog (`rel="api-catalog"`) und gegebenenfalls der API-Beschreibung (`rel="service-desc"`) verknüpfen. Vorhandene Canonical-, Cache- und `Vary`-Header erhalten. GET/HEAD und HTML/Markdown überprüfen. [RFC 8288](https://www.rfc-editor.org/rfc/rfc8288.html).
- [ ] **WebMCP:** Vorhandene Client-Funktionen als klar beschriebene, wohldefinierte Tools mit validierten Eingaben und strukturierten Antworten anbieten. Bei Websites mit öffentlicher Suche eignen sich lesende Tools. Browser-Unterstützung erkennen und normale Bedienung ohne WebMCP erhalten. Die aktuelle Browser-API und ihren experimentellen Status prüfen. [Chrome – WebMCP](https://developer.chrome.com/docs/ai/webmcp/).
- [ ] **Skills Index:** `/.well-known/agent-skills/index.json` und mindestens einen tatsächlich nutzbaren Skill mit `SKILL.md` anbieten. Aktuelle Discovery-Spezifikation verwenden, Inhalte und Linkziele prüfen, die geforderten SHA-256-Digests aus den tatsächlichen Dateien erzeugen und GET/HEAD testen. [Agent Skills Discovery RFC](https://github.com/cloudflare/agent-skills-discovery-rfc), [Agent Skills](https://agentskills.io/specification).

Weitere Agenten-Standards nach Geschäftsmodell auswählen. Ein niedriger Wert in einem Agent-Readiness-Scanner kann bedeuten, dass ein Dienst für das Geschäftsmodell schlicht nicht relevant ist. Der Wert misst die Protokoll-Unterstützung. Google-Rankings oder KI-Zitationen erfordern eine eigene Messung. [Cloudflare Agent Readiness](https://developers.cloudflare.com/agent-readiness/).

## 12. Umsetzen, prüfen, veröffentlichen und live abnehmen

- [ ] Die Änderungen im Quellrepository auf einen konsistenten Stand bringen. Bei mehreren Varianten gemeinsame Inhaltspflege und Synchronisierung beachten, Tests und Builds für jede betroffene Variante ausführen.
- [ ] Quellcode und Auslieferung getrennt prüfen. Automatisierte Tests, Build, Browser-Checks, Git-Diff sowie relevante Security-/CI-Prüfungen durchführen. Für Hosting mit Worker zusätzlich einen lokalen HTTP-Test und einen Deployment-Dry-Run durchführen.
- [ ] Einen nachvollziehbaren Commit und PR mit Auftrag, Änderungen, Testergebnissen und offenen Punkten erstellen. Produktionsfreigabe entsprechend den Repository-Regeln einholen. Bei getrennten Quell- und Veröffentlichungs-Repositories den gemergten Quellstand über den vorgesehenen Veröffentlichungsprozess übertragen.
- [ ] Nach Produktionsdeployment sicherstellen, dass die erwartete Version ausgerollt wurde. Ein gemergter PR oder erfolgreicher Preview-Build allein belegt noch keine Live-Auslieferung.
- [ ] Auf der öffentlichen Domain nochmals alle Sitemap-URLs, HTTP/HTTPS- und www-Weiterleitungen, Canonicals, Meta-Angaben, robots.txt, Sitemap, 404, bewusst ausgeschlossene Seiten, Caching, HTML- und Markdown-Antworten sowie Such-/Discovery-Endpunkte prüfen.
- [ ] Bei Änderungen, die Rendering, Indexierbarkeit oder sichtbaren Inhalt betreffen, Google-Live-Test und gegebenenfalls Indexierungsanfrage für die wirklich geänderten Seiten durchführen. KI-Suchindex gesondert synchronisieren und prüfen, wenn sich seine Quellen geändert haben.
- [ ] Leistungsberichte und Feldwerte in geeigneten Abständen vergleichen. KI-Zitations- und Antwort-Sichtbarkeit nur anhand eigener tatsächlich protokollierter Such-/Prompt-Ergebnisse oder geeigneter Exporte auswerten. Keine Ranking- oder Zitationswirkung allein aus der technischen Abnahme ableiten.

### Wiederverwendbare HTTP-Prüfkommandos

Beispiel mit einer existierenden URL `https://example.com/arbeitsprobe`. Die Domain und Routen an das eigene Projekt anpassen. Für die Sitemap alle enthaltenen URLs prüfen, nicht nur das Beispiel.

```sh
curl -sS -I 'http://www.example.com/arbeitsprobe?utm_source=check'
curl -sS -I 'https://example.com/arbeitsprobe'
curl -sS -I 'https://example.com/robots.txt'
curl -sS -I 'https://example.com/sitemap.xml'
curl -sS -I 'https://example.com/definitiv-nicht-vorhanden'
curl -sS -I -H 'Accept: text/html' 'https://example.com/arbeitsprobe'
curl -sS -I -H 'Accept: text/markdown' 'https://example.com/arbeitsprobe'
curl -sS -H 'Accept: text/markdown' 'https://example.com/arbeitsprobe'
curl -sS --get --data-urlencode 'q=passende Suchfrage' 'https://example.com/.well-known/search'
curl -sS -I -H 'Accept: application/linkset+json' 'https://example.com/.well-known/api-catalog'
curl -sS -I 'https://example.com/.well-known/agent-skills/index.json'
```

Neben Status und Content-Type die Antwortinhalte kontrollieren. Canonical und noindex in HTML stehen möglicherweise im Dokument und sind nicht allein mit HEAD sichtbar. Bei einem blockierten HTTP-Client Ursache und User-Agent prüfen, bevor eine allgemeine Nicht-Erreichbarkeit festgestellt wird.

## 13. Dokumentiertes Beispiel RevOpsPortfolio

Umgesetzt und geprüft bis 21.12.2026 auf `https://marc-poenisch.de`.

| Bereich | Ergebnis |
| --- | --- |
| Domain und Weiterleitung | Die Hauptadresse ist HTTPS ohne www. HTTP mit und ohne www sowie HTTPS mit www leiten in einem 301-Schritt auf die Hauptadresse weiter. Pfad und Query bleiben erhalten. Alternative Worker- und öffentliche Preview-Adressen wurden deaktiviert. |
| Indexierbarkeit | Der ursprünglich globale Suchmaschinen-Ausschluss wurde entfernt. Sechs öffentliche Seiten stehen in der Sitemap und liefern HTTP 200. `/hinweise` bleibt erreichbar, mit `noindex` und `data-nosnippet` am geschützten Textbereich. Erfundenen Pfaden wird eine echte 404 mit noindex ausgeliefert. |
| Metadaten | Eindeutige Titel, Meta-Beschreibungen und Canonicals für die öffentlichen Seiten. Open Graph, Social-Vorschaubild und `Person`-JSON-LD ergänzt. Selbstbezeichnung und Arbeitsproben-Überschriften wurden präzisiert. Canonical bei abschließendem Schrägstrich korrigiert. |
| Rendering | Texte aller Routen vorgerendert. Medien-Daten und gespeicherter KI-Prospecting-Laufbericht in die vorgerenderten Seiten eingebunden. Der Browser übernimmt dieselben Anfangsdaten. Die Arbeitsproben sind direkt im HTML lesbar. |
| Medien/Caching | Bildabmessungen der LeadPilot-Chronik ergänzt, Medien und responsive Darstellung geprüft. Versionierte Build-Assets langfristig gecacht. HTML und nicht versionierte Dateien revalidieren. |
| Core Web Vitals | Startseite, LeadPilot-Chronik und KI-Prospecting erreichten am 21.12.2026 jeweils 100 Punkte für Leistung in PageSpeed Insights auf Mobile und Desktop. Es lagen zu diesem Zeitpunkt keine ausreichenden CrUX-Felddaten vor. Browserprüfungen in schmalen und breiten Ansichten bestanden. |
| Search Console | Property und Sitemap vorhanden, öffentliche URLs geprüft und am 21.12.2026 nach den Inhalts-/Rendering-Korrekturen zur Indexierung eingereicht. Nach reiner Markdown-Ergänzung keine weiteren gleichlautenden Indexierungsanträge gestellt, da HTML-Inhalt und kanonische URLs unverändert blieben. Die Einreichung bestätigt keine Aufnahme in den Google-Index. |
| KI-Suchindex | Cloudflare Search for Agents aktiviert und auf genau die sechs öffentlichen Sitemap-Seiten sowie `main#inhalt` begrenzt. `/hinweise` und `/hinweise/**` ausdrücklich ausgeschlossen, alter Eintrag entfernt, Suchcache geleert, OR-Suche eingerichtet. Suchanfragen zu CRM, LeadPilot, Lead-Routing, KI-Prospecting und Nachweisen lieferten relevante Quell-URLs. Die Impressum-Anfrage lieferte keine Impressum-Quelle. |
| Markdown | Eigene Build-Konvertierung einschließlich Agenten-Frontmatter, Metadaten, absoluten Links, Open Graph und öffentlichem JSON-LD implementiert. Worker liefert auf den sechs URLs HTML oder Markdown nach `Accept`. `Vary`, Canonical, HEAD, Caching und Ausschlüsse geprüft. |
| Veröffentlichung | Alle drei Designvarianten (`gtm-portfolio`, `portfolio-fable-alternative`, `portfolio-mecha`) synchronisiert, gebaut und getestet. Quelle und Produktionsvariante Fable Alternative separat veröffentlicht. GitHub-Prüfungen und Cloudflare-Build erfolgreich. Die Live-HTTP-Prüfung nach dem Markdown-Deployment bestätigte alle sechs HTML-/Markdown-Antworten, Sonderseiten, Sitemap, robots.txt und KI-Suchendpunkt. |

Öffentliche Inhaltsrouten: `/`, `/leadpilot`, `/nachweise`, `/cases/leadpilot`, `/cases/lead-routing`, `/cases/ki-prospecting`.

Projektbelege: [SEO-Freigabe](seo-und-suchmaschinen-freigabe.md), [SEO- und KI-Suche](auftraege/2026-12-21-seo-ki-suche.md), [Markdown für Agenten](auftraege/2026-12-21-markdown-fuer-agenten.md), [Quell-PR #17](https://github.com/mapoenisch/RevOpsPortfolio/pull/17), [Quell-PR #18](https://github.com/mapoenisch/RevOpsPortfolio/pull/18), [Veröffentlichungs-PR #13](https://github.com/mapoenisch/ma-poenisch-portfolio/pull/13), [Veröffentlichungs-PR #14](https://github.com/mapoenisch/ma-poenisch-portfolio/pull/14). Die beiden Veröffentlichungs-PRs wurden gemergt.

### Ausgelassen, optional oder noch offen

| Maßnahme | Stand / Grund |
| --- | --- |
| API Catalog und Link Headers für API-Discovery | Noch offen. Der Suchendpunkt funktioniert. `/.well-known/api-catalog` lieferte 404, HTML enthielt keinen Discovery-Link-Header. Der Markdown-Canonical-Header war bereits vorhanden. |
| WebMCP und Skills Index | Noch offen. Beide sind als zusätzliche Agenten-Integrationen sinnvoll, wenn reale Portfolio-Funktionen bzw. Recherche-Anweisungen veröffentlicht werden. |
| `llms.txt` | Noch offen, öffentlicher Abruf lieferte 404. Sinnvolle optionale Leseübersicht für externe KI-Systeme, kein Google-Rankinghebel. |
| Cloudflare-eigene kostenpflichtige Markdown-Konvertierung | Ausgelassen. Die eigene HTML-zu-Markdown-Konvertierung im Build/Worker erfüllt den Abruf der öffentlichen Seiten. Native Zusatzfunktionen wie eine gesonderte Token-Zählung wurden nicht nachgebildet. |
| KI-Bildanalyse und vollständige PDF-zu-Markdown-Dateikonvertierung | Ausgelassen. Bilder, Videos und PDF-Nachweise sind in den Seiten dargestellt bzw. verlinkt. Eine separate KI-Dateikonvertierung wäre ein eigener Auftrag. |
| Änderung der KI-Trainingsrichtlinie | Ausgelassen. Vorhandene Richtlinie wurde beibehalten. Eine neue Trainingsfreigabe oder -einschränkung bedarf einer bewussten Entscheidung. |
| Erneute Google-Indexierungsanträge nach der reinen Markdown-Ergänzung | Ausgelassen. Vorherige Anträge waren bereits gestellt, Google erhält weiterhin dieselbe inhaltliche HTML-Fassung. |
| Core-Web-Vitals-Feldnachweis | Offen, da zum Messzeitpunkt zu wenige CrUX-Felddaten vorlagen. Die gemessenen Laborergebnisse sind dokumentiert. |
| Belastbare externe AI-Zitations-, Prompt-Panel- und längerfristige GSC-Trendanalyse | Für den technischen Abschluss nicht als quantifizierte Ergebnisverbesserung belegt. Bei vorhandenen Exporten oder protokollierten KI-Antworten einen eigenen Messzyklus starten (`ai-citation-data`, `ai-visibility-report`, `ai-answer-gap`). |
| Umfassende Keyword-/Wettbewerbs-, Backlink- oder Offsite-AI-Kampagnen | Für den bisherigen technischen Abschluss nicht als gesonderte ausgeführte Maßnahmen dokumentiert. Bei größerer Zielgruppe und ausreichenden Daten als eigenen Inhalts- und Sichtbarkeitsauftrag prüfen. |
| Mehrsprachige hreflang-Integration und spezielle Shop-/Local-Business-Schemata | Im einsprachigen persönlichen Portfolio ohne Shop war kein solcher Ausbau erforderlich. Bei mehrsprachigen Websites bzw. entsprechendem Geschäftsmodell separat prüfen. |
| Auth.md, OAuth Discovery, OAuth Protected Resource | Ausgelassen, da das öffentliche Portfolio keinen entsprechenden Login- oder geschützten API-Bereich anbietet. |
| A2A Agent Card, DNS-AID, MCP Server Card und Web Bot Auth für eigene ausgehende Agenten | Ausgelassen, da kein öffentlicher eigener A2A-Agent, MCP-Server oder ausgehender Website-Bot betrieben wird. Bei späterer Einführung eines realen Dienstes neu bewerten. |
| Handelfunktionen ACP, AP2, MPP, UCP und x402 | Ausgelassen, da das Portfolio keine Produktbestellung, keinen Checkout und keine maschinelle Bezahlung anbietet. |

Die vier ausgewählten Folgefunktionen sind im [projektspezifischen Umsetzungsauftrag](auftraege/2026-12-21-agenten-discovery-webmcp.md) konkret beschrieben.
