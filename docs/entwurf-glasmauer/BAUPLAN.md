# Glasmauer – Bauplan für jeden Agenten

Dieser Plan ist so geschrieben, dass Claude Code, Antigravity oder Codex ohne Vorwissen weiterarbeiten können.

**Zuerst lesen:** `AGENTS.md` im Repo-Root (Regeln, SEO-Leitplanken) und `ENTSCHEIDUNGEN.md` in diesem Ordner (alles, was Marc festgelegt hat). Diese Entscheidungen nicht neu verhandeln.

## Umgang mit Marc

- Deutsch, du, einfach erklärt. Immer nur eine Frage auf einmal.
- Nach jeder Stufe anhalten und Marcs Abnahme abwarten.
- Nichts veröffentlichen, nichts mergen, nichts löschen ohne sein ausdrückliches Ja.

## Stand

- [x] Stufe 1: sechs Standbilder (Ergebnisse in `stufe-1/`), von Marc abgenommen am 26.12.2026
- [x] Stufe 2: grober Scroll-Film
- [x] Stufe 3: volle Qualität und fertige Variante, von Marc abgenommen am 27.12.2026

Wer weiterarbeitet, hakt hier ab und schreibt unten ins Übergabeprotokoll.

## Szenen rechnen

Alle sechs Szenen stehen in `blender/glasmauer.py`. Eine Szene rechnen, hier Nummer 1:

```bash
SZENE=1 /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P docs/entwurf-glasmauer/blender/glasmauer.py -- 1440 810 200 "$PWD/szene1.png"
```

Die vier Werte am Ende sind Breite, Höhe, Samples und Ausgabedatei. Der Ausgabepfad muss vollständig sein.

- Nur die Grafikeinheit benutzen. Mit zugeschaltetem Prozessor und Dunst dauerte ein Testbild 95 Minuten.
- Die Zeilen `PRUEFUNG …` im Protokoll müssen stimmen: Funnel 1776/516/192/108/47, Routing 7, Profile 50.
- Zum Ausprobieren 720 × 405 mit 70 Samples nehmen, das dauert wenige Sekunden.

## Exakte Zahlen

| Szene | Zahlen | Quelle |
|---|---|---|
| LeadPilot | 1.776 → 516 → 192 → 108 → 47 | `inhalte/src/content.ts` |
| Routing | 7 Eingänge: 2 neu, 4 Dubletten, 1 manuelle Prüfung | `inhalte/src/content.ts` |
| Prospecting | 50 Profile: 14 mit 90–100 Punkten, 11 mit 75–89, 11 darunter, 14 außerhalb DACH | `inhalte/src/content.ts` |

## Stufe 2: grober Scroll-Film

1. `glasmauer.py` von sechs Einzelszenen zu einer durchgehenden Fahrt umbauen: ein Zeitwert von 0 bis 1 bestimmt Kamera, Licht und Lage aller Blöcke. Die Standbilder aus Stufe 1 sind die Haltepunkte.
2. Etwa 300 Bilder in 640 × 360 rechnen, in Blöcken, damit ein Abbruch wenig kostet. Fertige Bilder überspringen.
3. Einfache Testseite: Scrollposition wählt das Bild, gezeichnet auf ein `canvas`. Texte liegen als echtes HTML darüber.
4. Prüfen: flüssig in beide Richtungen, Texte lange genug lesbar, Sprünge aus der Leiste funktionieren.
5. Marc zeigen und Abnahme abwarten.

## Stufe 3: fertige Variante

1. Neuen Ordner `portfolio-glas/` im Repo-Root anlegen, nach README-Abschnitt „Neue Variante anlegen“. Kein eigener `public/`-Ordner.
2. Filmbilder in Full HD (Desktop) und 720 × 1280 (Handy, eigene Kamera) über Nacht rechnen. Speicherort vorher klären: `inhalte/public/` gilt für alle Varianten.
3. Szene für Szene laden. Text, Menü und Lebenslauf müssen ohne Film funktionieren. Die H1 startet nie unsichtbar.
4. Ruhige Fassung mit Standbildern: über den Schalter „Film“ und automatisch bei `prefers-reduced-motion`.
5. Case-Seiten hell. Schriften Funnel Display und Funnel Sans über Fontsource, nichts von Google laden.
6. Making-of am Ende der Startseite, aufklappbar, nur in dieser Variante. Belege liegen in diesem Ordner.
7. Prüfen: `node scripts/inhalte-sync.mjs --pruefen`, `npm run build`, Tests, Handy-Ansicht, Tastaturbedienung.
8. Marc zeigen. Veröffentlichen nur auf seinen ausdrücklichen Wunsch.

## Übergabeprotokoll

- 26.12.2026, Claude Code: Sechs Szenen aufgebaut, Stufe 1 gerechnet.
- 26.12.2026, Marc: Stufe 1 abgenommen. Für den Film noch verbessern: Bild 2 Text ruhiger stellen, Bild 3 Ziele deutlicher unterscheiden, Bild 4 passende und unpassende Profile stärker trennen.
- 26.12.2026, Claude Code: Grober Scroll-Film fertig. `blender/film.py` rechnet die ganze Fahrt (301 Bilder, 960 × 540, rund 15 Minuten). Testseite: `stufe-2/index.html`, nur über einen lokalen Server öffnen (`python3 -m http.server 4330 --bind 127.0.0.1` im Hauptordner). Die Bilder in `stufe-2/bilder/` sind nicht in Git, `marken.js` enthält die Punkte für die Zahlen (`NURMARKEN=1`).
  - Geprüft in Chromium: vor- und zurückscrollen, Sprung zu Kontakt, Schalter „Film“, ruhige Fassung bei reduzierter Bewegung, Breite 390.
  - Noch offen für Stufe 3: eigener Handy-Film (die Testseite schneidet am Handy nur den Desktop-Film zu), helle Case-Seiten, Making-of, Knöpfe „Arbeitsprobe öffnen“ ohne Ziel, Safari und echtes Handy.
- 26.12.2026, Marc: Stufe 2 abgenommen (Ablauf und Tempo). Stufe 3 beginnt.
- 26.12.2026, Claude Code: Variante `portfolio-glas/` gebaut (Startseite mit Film, helle Unterseiten, ruhige Fassung, Making-of), vorerst mit den groben Bildern aus Stufe 2. Der Film in voller Qualität entsteht mit `bash docs/entwurf-glasmauer/blender/rechnen.sh` (nur am Netzteil, fortsetzbar, Stand in `stufe-3/roh.log`). Danach: verpacken wie in `portfolio-glas/README.md`, `making-of.json` mit echter Bilderzahl und Rechenzeit ergänzen, Handy-Ansicht prüfen, Marc zeigen, dann committen. Die groben Pakete nicht committen.
- 26.12.2026, Claude Code: Rechnung in voller Qualität läuft (Start 23:20). Vor dem Hochkant-Film die Handy-Kamera angepasst: Tabelle `HEBEN` in `film.py` rückt das Geschehen nach oben, damit Ziegel und Stapel nicht hinter dem Text liegen (Desktop unverändert). Seite: Text „Drei Arbeitsproben“ bleibt am Handy unter dem Film stehen, frühere Abdunklung, „Zurück“ aus einer Arbeitsprobe führt auch nach einem Leistensprung an die alte Stelle. Making-of aufgeklappt geprüft. Achtung: `film-packen.mjs` nutzt fertige AVIFs in `roh*/avif` weiter; wer Bilder neu rechnet, muss die zugehörigen AVIFs löschen.
- 27.12.2026, Claude Code: Beide Filme vollständig gerechnet (je 856 Bilder, fertig 04:07) und in `portfolio-glas/` eingebaut: quer 24,9 MB, hoch 11,5 MB, je 12 Pakete, größtes 7,2 MB. Making-of trägt 1.712 Bilder und 4,8 Stunden Rechenzeit. Quelle ist die Summe aller Zeiten in `roh.log` (17.240 s); für sechs Bilder aus einem abgebrochenen Lauf fehlt der Eintrag, eines ist doppelt gerechnet.
  - Dabei behoben: Handy, „Zahlen und Begriffe“ aufgeklappt lief über die Stapel (jetzt dunkler Hintergrund); Handy, Kontakttext am Seitenende dichter hinterlegt; „LinkedIn“ und „GitHub“ waren unter dem Mauszeiger unlesbar.
  - Geprüft in Chromium bei 1440 × 810, 1920 × 1080 und 390 × 844: keine Fehler, kein seitliches Scrollen, vor und zurück gleich, Sprünge, Schalter „Film“, reduzierte Bewegung, Making-of, Arbeitsprobe und zurück, Tastatur, 60 Bilder pro Sekunde, Textkontrast, Unterseiten. `npm run check` und Inhaltsabgleich bestanden.
  - Bekannt: Bei 1920 × 1080 streift am Ende der LeadPilot-Szene kurz ein fliegender Block den ausblendenden Text, wie im abgenommenen groben Film.
  - Offen: Safari und ein echtes Handy sind nicht getestet.
- 27.12.2026, Marc: Stufe 3 abgenommen. Veröffentlichen nur auf seinen ausdrücklichen Wunsch.
- 27.12.2026, Claude Code: Film vom Scrollrad entkoppelt, weil er beim Nachfassen stehen blieb und danach zu schnell lief. Er läuft jetzt mit Schwung und Höchsttempo nach (`TEMPO`, `ABSTAND`, `RUHE`, `AUSLAUF` in `portfolio-glas/src/film/Film.tsx`). **Offen:** Marc will das Scrollgefühl später noch nacharbeiten. Bisher nur mit nachgestelltem Scrollrad gemessen.
- 28.12.2026, Claude Code: Nach Marcs Rückmeldung feste Haltepunkte (`HALTE` in `Film.tsx`): „Drei Arbeitsproben“ und die fünf Funnel-Zustände 1.776, 516, 192, 108, 47. Dazwischen bleibt der Film nicht stehen, eine Scrollbewegung führt genau zum nächsten. Der Flug zu den 1.776 Leads läuft langsamer (`TEMPO_FLUG`). Geprüft in Chrome mit Rad, Tastatur, Menü und nachgestelltem Wischen; Trackpad, Safari und echtes Handy offen.
- 28.12.2026, Claude Code: Haltepunkte nach Marcs zweiter Rückmeldung neu gebaut. „Drei Arbeitsproben“ ist kein Haltepunkt mehr: Die Überschrift läuft mit dem Film durchs Bild (`DURCHLAUF`), beim schnellen Scrollen schneller, aber immer lesbar. Die fertige Mauer mit den 1.776 Leads steht erst zusammen mit dem Text zum CRM-Dashboard. Im Funnel führt kurzes Scrollen zum nächsten Zustand, langes oder kräftiges über mehrere (`WEITER_AB`, `WEITER_JE`); fest sind nur 1.776 und 47. Eine Umkehr wirkt sofort. `TEMPO_FLUG` entfällt. Der Name in der Kopfleiste führt wieder nach oben. Geprüft in Chrome mit nachgestelltem Rad, Schwung, Tastatur, Menü und Wischen; echtes Trackpad, Safari und echtes Handy offen.
- 28.12.2026, Claude Code: Funnel ruhiger, weil er Marc zu schnell sprang. Eine Stufe dauert rund 0,9 statt 0,5 Sekunden (`TEMPO_FUNNEL`), alle vier zusammen 2,5 bis 3 Sekunden. Ein normaler Wisch (rund 1.000 Pixel mit Schwung) führt nur noch eine Stufe weiter, mehrere erst ab 1.300 Pixeln (`WEITER_AB`, `WEITER_JE`). Scrollen während der Anfahrt zählt nicht mehr für Stufen nach den 1.776 Leads.
- 28.12.2026, Claude Code: „Drei Arbeitsproben“ bleibt nach Marcs Klarstellung in der Bildmitte stehen, sobald man aufhört zu scrollen (`mitte`, `auslaufen`, `nachsehen` in `Film.tsx`). Beim Weiterscrollen läuft die Überschrift ohne Halt durch. Restschwung des Trackpads zählt als aufgehört. Die nächste Bewegung führt zum CRM-Dashboard oder zurück zum Einstieg. Geprüft in Chrome mit nachgestelltem Trackpad-Takt, Tastatur, Menü und Wischen; echtes Trackpad, Safari und echtes Handy offen.
- 29.12.2026, Claude Code: Demo und „Über mich“ sind nach Marcs Vorgabe Haltepunkte (`orte`, `ziehen` in `Film.tsx`). Zwischen KI-Szene, Demo und „Über mich“ bleibt die Seite nie stehen, eine Bewegung führt in beide Richtungen bis zum nächsten Haltepunkt (`TEMPO_ZUG`). Ist die Demo höher als das Fenster, hält sie auch an ihrem unteren Ende. Die Menüpunkte landen genau auf den Haltepunkten (`scroll-margin-top`). Geprüft in Chrome in sechs Größen mit nachgestelltem Rad, Trackpad-Takt, Tastatur, Menü und Wischen; echtes Trackpad, Safari und echtes Handy offen.
- 29.12.2026, Claude Code: Szenentexte stehen fest im Bild und laufen am Ende ihrer Szene überall mit demselben Höchsttempo hinaus und beim Zurückscrollen wieder herein (`TEMPO_TEXT`, `austritt` in `Film.tsx`). Vorher flogen sie so schnell mit wie gescrollt wurde. Der Weg zwischen Demo und „Über mich“ nutzt dasselbe Tempo (`TEMPO_ZUG` entfällt). Funnel: Ein langer Wisch ab rund 1.300 Pixeln führt von 1.776 bis 47 (`WEITER_AB` 900, `WEITER_JE` 200), eine sehr sanfte Bewegung reicht für eine Stufe. Auch der Fließtext ab „Über mich“ bis zum Seitenende folgt Rad und Trackpad höchstens mit diesem Tempo (`laufZiel`, `VORLAUF`); Wischen am Handy und Tastatur bleiben dort normal. Echtes Trackpad, Safari und echtes Handy offen.
