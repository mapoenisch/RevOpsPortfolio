# CodeQL-Meldungen zu Medienpfaden in allen Varianten

## Auftrag

Die CodeQL-Meldungen [#9](https://github.com/mapoenisch/RevOpsPortfolio/security/code-scanning/9) bis [#17](https://github.com/mapoenisch/RevOpsPortfolio/security/code-scanning/17) für `js/xss-through-dom` im Quellrepository prüfen und die gemeinsame Ursache beheben.

Alle neun Meldungen markieren dynamische `src`-Attribute in Arbeitsproben-Karten und Bilddialogen. Die ursprüngliche Implementierung übernahm Medienpfade aus einem JSON-Block im DOM. Im kontrollierten Test ließ sich darüber ein fremder Pfad in die Anwendungsdaten einschleusen. Eine Ausführung fremden JavaScripts wurde nicht nachgewiesen.

## Umsetzung und Abnahme

- Medienmanifest direkt aus `inhalte/public/data/media.json` in den Build einbinden. Die HTML-Vorrenderung und der Browser verwenden dieselben statischen Daten.
- Lokale Medienpfade unter `/media/` für alle Bilder, Diagramme und Videoressourcen prüfen. Der DOM-JSON-Block enthält nur noch den vorhandenen Laufbericht, sofern die Route diesen benötigt.
- Gemeinsame Änderungen und Sicherheitstests in alle Varianten spiegeln. Keine Routenänderung.
- Inhaltsabgleich und `npm run check` für alle drei Varianten bestanden. 148 Tests erfolgreich, acht plattformspezifische Tests übersprungen.
- Browserprüfung aller Varianten bestanden: Aufruf, Navigation, Bilddialog, manipuliertes DOM-JSON, Laufbericht und Konsole.
- Ausstehend: CodeQL-Analyse des PRs und Bestätigung der Meldungszustände nach dem Merge durch Marc.
