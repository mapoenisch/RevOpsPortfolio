# Markdown für KI-Agenten

## Auftrag

Die sechs öffentlichen Portfolio-Seiten sollen unter ihren bestehenden Adressen auch als Markdown abrufbar sein. Dazu wird die Markdown-Auslieferung im vorhandenen Cloudflare Worker umgesetzt. Die kostenpflichtige Cloudflare-Funktion muss dafür nicht aktiviert werden.

## Umsetzung

- Alle Varianten erzeugen die Markdown-Darstellung aus dem vorgerenderten Hauptinhalt ihrer Sitemap-Seiten. Metadaten, Überschriften, Links und Arbeitsproben stammen aus demselben HTML wie die Browserdarstellung.
- Die HTML-Vorverarbeitung berücksichtigt die [Cloudflare-Dokumentation zur Markdown-Konvertierung](https://developers.cloudflare.com/workers-ai/features/markdown-conversion/how-it-works/). Sie übernimmt Open-Graph-Metadaten und das öffentliche JSON-LD, berücksichtigt das erste `base`-Element und entfernt Skripte und nicht relevante Elemente aus dem Hauptinhalt. Bilder und PDFs werden mit ihren vorhandenen Beschreibungen beziehungsweise Links eingebunden. Die automatische Bildanalyse und die Konvertierung einzelner PDF-Dateien gehören zur Dateikonvertierung von Workers AI.
- Bei einer ausdrücklichen Bevorzugung von `text/markdown` antwortet der Worker mit Markdown, bei üblichen Browseranfragen mit HTML. Markdown enthält eine kanonische URL und Angaben zum bereits eingerichteten Suchendpunkt.
- Impressum, unbekannte Seiten und statische Dateien werden über den bestehenden Asset-Dienst ausgeliefert. Die Veröffentlichung übernimmt automatisch die erforderlichen Worker-Einstellungen.

## Abnahme

- [x] Alle drei Varianten bauen und prüfen; Inhaltsabgleich erfolgreich.
- [x] Tests für Header-Aushandlung, Canonical, `HEAD`, HTML-Fallback und Konvertierung.
- [x] Open Graph, erstes `base`-Element, Agenten-Hinweis und JSON-LD am Ende des Markdown-Ausgabedokuments geprüft.
- [x] Lokaler Cloudflare Worker liefert alle sechs Sitemap-Adressen als HTML und Markdown aus. Das Impressum bleibt HTML mit noindex, unbekannte Adressen bleiben 404 und gehashte Assets behalten ihren Cache-Header.
- [x] Wrangler-Dry-Run mit Fable Alternative und der Konfiguration des Veröffentlichungs-Repos erfolgreich. Worker-Bundle rund 19 KiB komprimiert.
- [ ] Quell-PR mergen und Fable Alternative nach `mapoenisch/ma-poenisch-portfolio` veröffentlichen.
- [ ] Nach dem Deployment Live-URLs und Cloudflare-KI-Suchendpunkt prüfen.

Siehe [SEO- und Suchmaschinen-Freigabe](../seo-und-suchmaschinen-freigabe.md) für Prüfkommandos und das Workers-Anfragekontingent.
