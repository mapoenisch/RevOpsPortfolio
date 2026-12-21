# SEO und KI-Suche für marc-poenisch.de

## Ziel

Die sechs öffentlichen Portfolio-Seiten sind für Google und KI-Suchdienste zugänglich. Arbeitsproben, Medien und dokumentierte Projektergebnisse werden bereits im initialen HTML ausgeliefert.

## Umsetzung

- Alle drei Designvarianten verwenden beim Vorrendern die öffentlichen Mediendaten und auf der KI-Prospecting-Seite den gespeicherten Laufbericht. Der Browser übernimmt dieselben Anfangsdaten.
- Bildabmessungen der LeadPilot-Chronik sind hinterlegt. Startseiten-Metadaten und Hauptüberschriften der Arbeitsproben wurden präzisiert. Canonicals berücksichtigen abschließende Schrägstriche.
- Der Cloudflare-Dienst Search for Agents indexiert die öffentliche Sitemap und extrahiert den Hauptinhalt (`main#inhalt`). `/hinweise` und `/hinweise/**` bleiben ausdrücklich außerhalb dieses Indexes. Die Stichwortsuche nutzt den OR-Modus, um auch natürliche, mehrteilige Suchanfragen zu unterstützen.
- Die Freigaben für Suchcrawler und KI-Suchdienste sowie die vorhandene Trainingsrichtlinie bleiben erhalten. [SEO- und Suchmaschinen-Freigabe](../seo-und-suchmaschinen-freigabe.md) beschreibt die verbindlichen Regeln.

## Abnahme vor Veröffentlichung

- [x] Alle drei Varianten gebaut und geprüft; Inhaltsabgleich erfolgreich.
- [x] Browserprüfungen für direkt ausgelieferte Seiten, Navigation, Hydration, Medien und Canonicals bei schmalen und breiten Viewports bestanden.
- [x] Cloudflare-KI-Suchindex enthält genau die sechs Sitemap-Seiten. `/hinweise` wurde entfernt und der Suchcache geleert.
- [x] Der öffentliche KI-Suchendpunkt liefert bei Testanfragen zu den Arbeitsproben und Nachweisen passende Quellen. Eine Anfrage zum Impressum liefert keine Quellen.
- [ ] Quell-PR mergen und Fable Alternative über `mapoenisch/ma-poenisch-portfolio` veröffentlichen.
- [ ] Nach dem Deployment Live-Status, Metadaten, vorgerenderte Arbeitsproben, Suchendpunkt und Search Console prüfen.
