# Marc Pönisch – Bewerbungsportfolio (alle Varianten)

Bewerbungswebsite für Sales Operations und Revenue Operations mit drei Arbeitsproben, Projektchronik und Nachweisen. Dieses Repo enthält **alle Designvarianten** der Website. Inhalte sind in allen Varianten identisch, nur die Gestaltung unterscheidet sich.

## Varianten

| Ordner | Design | Lokal starten |
|---|---|---|
| [`gtm-portfolio/`](gtm-portfolio/README.md) | Hauptversion (aktuell live) | `npm run dev` → http://127.0.0.1:4317/ |
| [`portfolio-mecha/`](portfolio-mecha/MECHA-README.md) | Mecha-Stil mit 3D-Logo | `npm run dev` → http://127.0.0.1:4321/ |
| [`portfolio-fable-alternative/`](portfolio-fable-alternative/README.md) | „Werkplan“ (Bauplan-Optik) | `npm run dev` → http://127.0.0.1:4318/ |
| [`portfolio-glas/`](portfolio-glas/README.md) | „Glasmauer“ (3D-Film, der dem Scrollen folgt) | `npm run dev` → http://127.0.0.1:4320/ |

Jede Variante ist eigenständig (eigene `package.json`, einmal `npm install` im Ordner).

## Inhalte: eine Quelle für alle

Alle gemeinsamen Inhalte liegen in **`inhalte/`**:

- `inhalte/src/content.ts` – Texte und Zahlen
- `inhalte/public/` – Lebenslauf, Nachweise, Bilder, Videos, Daten, `robots.txt`, `sitemap.xml`
- `inhalte/demos/` – Routing- und Prospecting-Demo

`inhalte/public/` existiert nur **einmal**: Jede Variante liest die statischen Dateien über `publicDir` in ihrer `vite.config.ts` direkt aus `inhalte/public` (es gibt bewusst keinen `<variante>/public`-Ordner mehr). `content.ts` und `demos/` werden dagegen in die Varianten gespiegelt.

**Ablauf bei einer Inhaltsänderung:**

```bash
# 1. Änderung in inhalte/ machen, dann content.ts und demos/ verteilen:
node scripts/inhalte-sync.mjs
# 2. Prüfen, ob alles identisch ist (läuft auch automatisch in GitHub):
node scripts/inhalte-sync.mjs --pruefen
```

Nie direkt in `<variante>/src/content.ts` oder `<variante>/demos/…` ändern – der nächste Sync überschreibt das, und die Prüfung in GitHub schlägt fehl. Statische Dateien (Medien, Nachweise, PDFs) immer direkt in `inhalte/public/` ändern; sie werden nicht kopiert.

Texte, die noch fest in Komponenten stehen (z. B. `Demos.tsx`, `App.tsx`), werden nicht automatisch gespiegelt. Wer dort Inhalt ändert, ändert ihn in allen Varianten.

## Variante veröffentlichen

Live geht die Seite über das Repo `ma-poenisch-portfolio` (Cloudflare baut dort aus `gtm-portfolio/`).

```bash
scripts/veroeffentlichen.sh portfolio-mecha
```

Das Skript prüft die Inhalte, testet und baut die Variante, kopiert sie in `ma-poenisch-portfolio/gtm-portfolio/` und öffnet dort einen Pull Request. **Erst der Merge macht sie live.** Welche Variante live ist, steht dort in `gtm-portfolio/VARIANTE.txt`.

## Neue Variante anlegen

1. Ordner im Repo-Root anlegen (z. B. Kopie einer bestehenden Variante), mit eigener `package.json`.
2. `node scripts/inhalte-sync.mjs` – die Variante wird automatisch erkannt.
3. In `.github/workflows/portfolio.yml` unter `varianten` → `matrix.variante` eintragen.

## Weitere Ordner

- `Ursprung/` – Kursunterlagen (Task Sheets), Quelle für Inhalte der Projektchronik
- `docs/` – lose Notizen außerhalb der Website; SEO, Hauptadresse und Weiterleitungen: `docs/seo-und-suchmaschinen-freigabe.md`
