# Gestaltung im Mecha-Stil

Dieses Repository übernimmt die Mecha-Version aus dem Commit `2f4ca31` des RevOpsPortfolios.

Start: `npm run dev` · http://127.0.0.1:4321/

Build: `npm run build` · Ausgabe in `dist/`

Inhalte kommen aus dem gemeinsamen Ordner `../inhalte/` (dort ändern, dann `node scripts/inhalte-sync.mjs` im Repo-Root). Die neue gemeinsame Gestaltung steht in `src/Mecha.tsx` und `src/mecha.css`. Die App-Anbindung steht in `src/App.tsx` und `src/main.tsx`.

Projektüberblick und Quellen: [MECHA-UMSETZUNG.md im ursprünglichen Repository](https://github.com/mapoenisch/RevOpsPortfolio/blob/2f4ca312f0cfc39c38758d03dbbee20d4dca3f1c/MECHA-UMSETZUNG.md).

Das interaktive mp.-Logo besteht aus einem fein unterteilten schwarzen Oberflächengitter mit blauem Punkt: Vorder- und Rückseiten mit ausgespartem p-Innenraum, umlaufenden Tiefenlinien und gleichmäßig verteilten Querstreben. Es enthält keine gefüllten Flächen. Vorschau: `evidence/mp-surface-grid.png`. Mausreaktion und Produktions-Build sind geprüft.

Prüfung: `npm run check` und `npm run test:browser`.
