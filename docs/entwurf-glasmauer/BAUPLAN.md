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
- [ ] Stufe 3: volle Qualität und fertige Variante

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
