# RevOpsPortfolio – Regeln für Agenten

Dieses Repo enthält mehrere Designvarianten derselben Portfolio-Website (jeder Root-Ordner mit `package.json`). Details: `README.md`.

## Inhalte müssen in allen Varianten identisch sein

- Gemeinsame Inhalte (Texte/Zahlen in `content.ts`, Lebenslauf, Nachweise, Bilder, Videos, Daten, Demos) **nur in `inhalte/` ändern**, danach `node scripts/inhalte-sync.mjs` ausführen und alle Varianten gemeinsam committen.
- Niemals `<variante>/src/content.ts` oder gespiegelte Ordner unter `<variante>/public/` bzw. `<variante>/demos/` direkt bearbeiten. Liste der gespiegelten Pfade: `GEMEINSAM` in `scripts/inhalte-sync.mjs`.
- Inhaltliche Texte, die fest in Komponenten stehen (`App.tsx`, `Demos.tsx`, `LeadPilotChronik.tsx`, `Revenue.tsx`, `Mecha.tsx` …), in **jeder** Variante gleich ändern. Besser: den Text nach `inhalte/src/content.ts` verschieben.
- Vor dem Abschluss immer `node scripts/inhalte-sync.mjs --pruefen` laufen lassen.

## Veröffentlichen

`scripts/veroeffentlichen.sh <variante>` kopiert eine Variante nach `mapoenisch/ma-poenisch-portfolio` (Ordner `gtm-portfolio/`) und öffnet einen PR. Nur auf ausdrücklichen Wunsch ausführen; den PR nicht ohne Freigabe mergen – Merge = live.
