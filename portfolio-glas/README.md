# Portfolio Marc Pönisch – Variante „Glasmauer“

Designvariante des Bewerbungsportfolios: Die Startseite ist ein 3D-Film, den man mit dem Scrollen steuert. Inhalte, Zahlen, Nachweise und Demos kommen aus dem gemeinsamen Ordner `../inhalte/` (siehe README im Repo-Root); neu ist nur die Gestaltung. Entscheidungen und Bauplan: `../docs/entwurf-glasmauer/`.

## Starten

```bash
npm install
npm run dev      # http://127.0.0.1:4320/
npm run check    # Tests und Build
```

## Aufbau

- `src/Start.tsx` – Startseite mit den sechs Szenen, echte Texte neben dem Film
- `src/film/Film.tsx` – verbindet Scrollposition und Filmbild (Tabelle `WEG`), Zahlen an den Blöcken
- `src/film/lager.ts` – lädt die Filmpakete und hält nur die nächsten Bilder entpackt
- `src/film/modus.ts` – Film oder ruhige Fassung (Schalter, reduzierte Bewegung, Datensparen, extrem hohe Bildschirme)
- `src/film/MakingOf.tsx`, `making-of.json` – aufklappbares Making-of mit den Zahlen
- `src/film/pakete/`, `standbilder/` – fertig verpackte Filmbilder, erzeugt durch `scripts/film-packen.mjs`
- `src/App.tsx` – Case-Seiten, Nachweise, Hinweise (hell und ruhig)
- `src/start.css` – Kopfleiste, Fußleiste, dunkle Startseite; `src/seiten.css` – helle Unterseiten
- `DESIGN.md` – Designsystem dieser Variante

## Film neu rechnen

```bash
bash ../docs/entwurf-glasmauer/blender/rechnen.sh
node scripts/film-packen.mjs quer ../docs/entwurf-glasmauer/stufe-3/roh 3
node scripts/film-packen.mjs hoch ../docs/entwurf-glasmauer/stufe-3/roh-hoch 3
```

Braucht Blender 5.2 und ffmpeg mit SVT-AV1. Die Rohbilder liegen nicht in Git.
