# Arbeitsproben für LeadPilot und KI-Prospecting

**Ziel** · In der LeadPilot-Case-Study führt das vorhandene Video durch die Analyse. Beim KI-Prospecting macht ein geführter Vergleich die Bewertungsentscheidung direkt in der Demo nachvollziehbar.

**Geltungsbereich** · Die Abschnitte `#arbeitsprobe` auf `/cases/leadpilot` und `/cases/ki-prospecting` in `gtm-portfolio`, `portfolio-fable-alternative` und `portfolio-mecha`. Alle drei zeigen dieselben Medien, Texte und Funktionen in ihrem jeweiligen Design. Dieser Auftrag enthält die Vorgaben für die Umsetzung und Abnahme.

**Technischer Ansatz** · Die vorhandenen React-/TypeScript-Komponenten `CasePage`, `Walkthrough`, `ImageViewer` und `ProspectingDemo` weiterverwenden. Medien kommen aus `inhalte/public/data/media.json`, Beispielbewertungen aus der bestehenden Scoring-Logik und dem gespeicherten Laufbericht. Für die Interaktion genügen React und CSS.

## 1. LeadPilot-Video vor die Galerie setzen

**Dateien** · `src/App.tsx` in allen drei Varianten, `inhalte/public/data/media.json`, neue Aufnahmen in `inhalte/public/media/` und ein Aufnahmeprotokoll in der bestehenden Belegablage `portfolio-mecha/evidence/captures/`. Layoutregeln bei Bedarf in `gtm-portfolio/src/style.css`, `portfolio-fable-alternative/src/werkplan.css` und `portfolio-mecha/src/style.css` ergänzen.

- [ ] In `CasePage` den bestehenden `Walkthrough` bei `/cases/leadpilot` unmittelbar nach der Überschrift der Arbeitsprobe rendern. Den vorhandenen 2:30-Minuten-Schnitt aus LeadPilot v4.0 mit Ton, Poster, Player-Bedienung, VTT-Untertiteln und aufklappbarem Text übernehmen. Die Wiedergabe startet auf Klick.
- [ ] Drei Originalansichten aus **LeadPilot Dashboard-CRM v4.0** aufnehmen. Die Reihenfolge ist **Funnel**, **Szenariovergleich**, **ARR im Detail**. Der Funnel soll die Testphase sichtbar machen. Der Szenariovergleich soll Ausgangslage und Alternative samt Zeitraum zeigen. Das ARR-Detail soll Definition, Zeitraum und Datenquelle belegen. Bildunterschriften aus den tatsächlich sichtbaren Inhalten ableiten und mit `LeadPilot v4.0` kennzeichnen.
- [ ] Als Quelle eine reguläre Demo- oder Lesesitzung mit fiktiven Daten im lokalen Projekt `~/Projekte/LeadPilot Dashboard-CRM` nutzen. Für eine Einstellung, die im vorhandenen Endschnitt vollständig und lesbar zu sehen ist, eignet sich auch ein Standbild daraus. Die [Drehdoku](../Video-Neudreh-Plan-LeadPilot-FINAL.md) zeigt die vorgesehenen Ansichten. Pro Bild Build und Ansicht sowie Aufnahmezeitpunkt oder Video-Zeitmarke festhalten. Falls eine Ansicht nicht belegbar ist, mit den belegten Bildern weiterarbeiten und die fehlende Ansicht konkret im Abschluss nennen.
- [ ] Neue WebP-Dateien mit `-v4` im Namen im gemeinsamen Medienordner ablegen. Die drei Bilder in `media.json` als `leadpilot.screenshots` in der vereinbarten Reihenfolge eintragen. Im `CaseMedia`-Typ aller Varianten `additionalScreenshots?: MediaItem[]` ergänzen und dort SLA, Kanalperformance, Unit Economics und Executive Dashboard als `LeadPilot v2.5.0` beschriftet hinterlegen. Die [Aufnahmeliste](../../portfolio-mecha/evidence/captures.json) belegt die älteren Aufnahmen. Vorhandene Altdateien für bestehende Verweise erhalten.
- [ ] Für die Hauptbilder `ImageViewer` verwenden. Die historischen Ansichten über ein standardmäßig geschlossenes `<details>` mit der Beschriftung **Weitere Ansichten ansehen** zugänglich machen. `ImageViewer` soll bei neuen Bildern die tatsächlichen Maße aus `MediaItem.width` und `height` verwenden. Die Vergrößerung und ihre Tastaturbedienung bleiben verfügbar.

**Abnahme** · Das Video ist in allen drei Varianten das erste Medium unter „Die Arbeitsprobe“ und lässt sich mit Ton und zuschaltbaren Untertiteln abspielen. Der Text lässt sich öffnen. Direkt darunter stehen die drei verifizierten v4.0-Bilder. Die übrigen vier Ansichten erscheinen erst nach dem Aufklappen und tragen ihre tatsächliche Version. Jedes Bild lässt sich öffnen und per Escape schließen. Prüfe, dass der Szenariozeitraum und die ARR-Angaben in den Beschriftungen mit den Aufnahmen übereinstimmen.

## 2. Den KI-Prospecting-Clip durch einen Vergleich ersetzen

**Dateien** · `src/App.tsx` und `src/Demos.tsx` in allen drei Varianten, bei Bedarf die oben genannten CSS-Dateien sowie `inhalte/public/data/media.json`. Die Quellen für die Anzeige sind [`fixtures.mjs`](../../inhalte/demos/prospecting/fixtures.mjs), [`core.mjs`](../../inhalte/demos/prospecting/core.mjs) und [`prospecting-report.json`](../../inhalte/public/data/prospecting-report.json).

- [ ] In `CasePage` bei `/cases/ki-prospecting` den `Walkthrough`-Aufruf entfernen. Damit fallen Player, Laufzeit und alter Transkriptblock weg. Den `video`-Eintrag für `ki-prospecting` aus `media.json` entfernen. Den vorhandenen Laufbericht samt Download und die übrige Demo beibehalten.
- [ ] In `ProspectingDemo` vor Suche und Filter den Einstieg **„Beide Profile hält die KI für relevant. Warum bekommt nur eines einen Kontaktentwurf?“** setzen. Der Button **Bewertung vergleichen** klappt den Vergleich direkt an dieser Stelle auf. Die sechs Kriterien und ihre Einzelwerte sind beim Öffnen sofort sichtbar. Ein kurzer Hinweis markiert die Daten als synthetisch.
- [ ] Für die beiden Spalten die bestehenden Demo-Zeilen anhand der IDs `LP-P003` und `LP-P004` auswählen. Die sechs benannten Kriterien, ihre Punktwerte und Maxima aus `scoreProfile` übernehmen. KI-Relevanz und tatsächlich erzeugten Entwurf je Profil aus dem gespeicherten Bericht lesen. Die Entscheidungsschwelle **75 Punkte** und die beiden Ergebnisse immer auch als Text zeigen.

| Prüfwert | Testunternehmen 03 (`LP-P003`) | Testunternehmen 04 (`LP-P004`) |
| --- | --- | --- |
| Regelbasierter Score | 70/100 | 80/100 |
| Einzelwerte in der Reihenfolge aus `core.mjs` | 15/15, 20/20, 5/20, 0/15, 20/20, 10/10 | 15/15, 20/20, 20/20, 15/15, 0/20, 10/10 |
| Gespeicherte KI-Einschätzung | Relevant | Relevant |
| Ergebnis im gespeicherten Lauf | Kein Kontaktentwurf | Kontaktentwurf vorhanden · nicht versandt |

- [ ] Die Entscheidung bei geladenem Bericht erklären. **„Im gespeicherten Lauf stuft die KI beide Profile als relevant ein. Nur Testunternehmen 04 erreicht die Schwelle von 75 Punkten und erhält einen Kontaktentwurf.“** Die Regelwerte können sofort erscheinen. Während des Abrufs zeigen die Berichtsfelder **„Laufbericht wird geladen …“**, bei fehlenden Berichtsdaten **„Laufbericht nicht verfügbar.“** Introfrage und Zusammenfassung mit dem konkreten Modellergebnis anzeigen, sobald beide Berichtseinträge vorliegen. Bis dahin als Einstieg **„Was entscheidet die Schwelle von 75 Punkten?“** verwenden.
- [ ] Auf dem Desktop beide Profile nebeneinander und mobil untereinander anzeigen. Der Button erhält `aria-expanded` und eine Zuordnung zum Vergleichsbereich. Die 75-Punkte-Schwelle beim Öffnen einmal kurz hervorheben. Bei `prefers-reduced-motion` genügt die statische Hervorhebung. Suche, Filter und Profilwahl bleiben unter dem Vergleich direkt erreichbar. Die Vergleichsprofile bleiben auch bei gesetzten Such- oder Filterwerten gleich.
- [ ] `gtm-portfolio/scripts/record-walkthroughs.mjs` und `portfolio-mecha/scripts/record-walkthroughs.mjs` so eingrenzen, dass der Standardlauf nur Lead-Routing verarbeitet und `ki-prospecting` als Argument zurückweist. Ein späterer Standardlauf darf den entfernten Manifest-Eintrag nicht erneut anlegen. Die alten Clip-Dateien und historischen Belege können im Repo verbleiben.

**Abnahme** · Klick oder Enter auf **Bewertung vergleichen** zeigt beide Profile, sechs Einzelwerte pro Profil, die Schwelle und den Unterschied beim Entwurf. Die Demo zeigt den vorhandenen Kontaktentwurf wie bisher als unversandt. Blockiere im Browser probeweise den Abruf von `prospecting-report.json` und prüfe den Hinweis sowie weiter nutzbare Suche, Filter und Profilwahl. `/cases/ki-prospecting` enthält keinen Videoplayer und fordert weder MP4 noch VTT an. Der Lead-Routing-Player funktioniert weiterhin.

## 3. Gemeinsam prüfen und übergeben

- [ ] Gemeinsame statische Dateien ausschließlich unter `inhalte/public/` pflegen. Falls `inhalte/src/content.ts` oder `inhalte/demos/` geändert werden, `node scripts/inhalte-sync.mjs` ausführen. Bestehende Routen, Anker und SEO-Metadaten beibehalten. Eigene oder fremde vorhandene Arbeitsstände bei der Umsetzung erhalten.
- [ ] Aus dem Repo-Root die Inhaltsprüfung, Tests und Builds ausführen. Bei Fehlern je Variante Ursache und Ergebnis festhalten.

```sh
node scripts/inhalte-sync.mjs --pruefen
for variante in gtm-portfolio portfolio-fable-alternative portfolio-mecha; do
  npm --prefix "$variante" test || exit 1
  npm --prefix "$variante" run build || exit 1
done
git diff --check
```

- [ ] Die vorhandenen Browserprüfungen in `gtm-portfolio/scripts/browser-check.mjs` und `portfolio-mecha/scripts/browser-check.mjs` um Video-Reihenfolge und Profilvergleich ergänzen. Beide Case Studies in allen drei Varianten bei 1440 und 375 px im Browser prüfen, einschließlich Tastatur, sichtbarem Fokus und horizontalem Überlauf. Bei der mobilen Prüfung den geöffneten Vergleich und die Bildvergrößerung visuell ansehen.
- [ ] Zum Abschluss die Herkunft der drei neuen Bilder, die ausgeführten Prüfungen und offene Abweichungen nennen. Für die Veröffentlichung braucht es einen eigenen ausdrücklichen Auftrag. Den Merge übernimmt Marc.
