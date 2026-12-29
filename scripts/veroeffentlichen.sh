#!/usr/bin/env bash
# Kopiert eine Portfolio-Variante in das Veröffentlichungs-Repo ma-poenisch-portfolio
# und öffnet dort einen Pull Request. Erst das Mergen des PRs macht sie live (Cloudflare).
#
#   scripts/veroeffentlichen.sh <variante>
#   z. B. scripts/veroeffentlichen.sh portfolio-mecha
#
# Im Ziel-Repo liegt die Website immer im Ordner gtm-portfolio/, weil Cloudflare
# von dort baut (wrangler.jsonc). Welche Variante gerade live ist, steht in
# gtm-portfolio/VARIANTE.txt.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
VARIANTE="${1:-}"
ZIEL_REPO="mapoenisch/ma-poenisch-portfolio"
ZIEL_ORDNER="gtm-portfolio"
KLON="$ROOT/.veroeffentlichen/ma-poenisch-portfolio"

if [[ -z "$VARIANTE" || ! -f "$ROOT/$VARIANTE/package.json" ]]; then
  echo "Aufruf: scripts/veroeffentlichen.sh <variante>"
  echo "Verfügbare Varianten:"
  for d in "$ROOT"/*/; do n="$(basename "$d")"; [[ "$n" != inhalte && -f "$d/package.json" ]] && echo "  - $n"; done
  exit 1
fi

echo "› Inhalte prüfen"
node "$ROOT/scripts/inhalte-sync.mjs" --pruefen

if [[ -n "$(git -C "$ROOT" status --porcelain -- "$VARIANTE" inhalte scripts wrangler.jsonc)" ]]; then
  echo "✗ Veröffentlichung enthält nicht committete Änderungen. Erst committen, dann veröffentlichen."
  exit 1
fi
QUELL_COMMIT="$(git -C "$ROOT" rev-parse --short HEAD)"

echo "› $VARIANTE bauen und testen"
(cd "$ROOT/$VARIANTE" && npm ci --silent && npm test && npm run build)

echo "› Veröffentlichungs-Repo holen"
if [[ -d "$KLON/.git" ]]; then
  git -C "$KLON" fetch -q origin
  git -C "$KLON" checkout -q main
  git -C "$KLON" reset -q --hard origin/main
else
  mkdir -p "$(dirname "$KLON")"
  gh repo clone "$ZIEL_REPO" "$KLON" -- -q
fi

BRANCH="variante/$VARIANTE-$(date +%Y%m%d-%H%M)"
git -C "$KLON" checkout -q -b "$BRANCH"

echo "› $VARIANTE nach $ZIEL_ORDNER/ kopieren"
# --delete-excluded: Ausschlüsse gelten nur für die Quelle; Reste alter Varianten im Ziel werden entfernt.
rsync -a --delete --delete-excluded \
  --include .env.example --exclude node_modules --exclude dist --exclude .cache --exclude .env --exclude '.env.*' \
  --exclude .DS_Store --exclude 'evidence/private' --exclude 'evidence/browser' \
  --exclude 'video/quellen' --exclude 'video/parts' --exclude 'video/export' --exclude 'video/master' \
  --exclude 'demos/hubspot' --exclude cap-projekte \
  "$ROOT/$VARIANTE/" "$KLON/$ZIEL_ORDNER/"
# Die statischen Medien liegen nur noch in inhalte/public; die Variante liest sie
# zur Build-Zeit über publicDir aus ../inhalte/public. Also mit ins Ziel-Repo kopieren.
rsync -a --delete --exclude .DS_Store "$ROOT/inhalte/public/" "$KLON/inhalte/public/"
node "$ROOT/scripts/worker-config-sync.mjs" "$KLON/wrangler.jsonc" "$ROOT/$VARIANTE"
printf '%s\nQuelle: RevOpsPortfolio@%s\n' "$VARIANTE" "$QUELL_COMMIT" > "$KLON/$ZIEL_ORDNER/VARIANTE.txt"
# IndexNow: Die Action im Ziel-Repo wartet nach dem Merge, bis /stand.txt live ist,
# und meldet dann die geänderten Seiten (siehe scripts/indexnow.mjs).
printf '%s@%s\n' "$VARIANTE" "$QUELL_COMMIT" > "$KLON/inhalte/public/stand.txt"
mkdir -p "$KLON/scripts" "$KLON/.github/workflows"
cp "$ROOT/scripts/indexnow.mjs" "$KLON/scripts/indexnow.mjs"
cp "$ROOT/scripts/indexnow-workflow.yml" "$KLON/.github/workflows/indexnow.yml"

git -C "$KLON" add -A
if git -C "$KLON" diff --cached --quiet; then
  echo "✓ Keine Änderungen – $VARIANTE ist bereits genau so veröffentlicht."
  exit 0
fi
git -C "$KLON" commit -q -m "Portfolio-Variante $VARIANTE veröffentlichen (RevOpsPortfolio@$QUELL_COMMIT)"
git -C "$KLON" push -q -u origin "$BRANCH"

gh pr create -R "$ZIEL_REPO" --base main --head "$BRANCH" \
  --title "Variante $VARIANTE veröffentlichen" \
  --body "Kopiert die Variante \`$VARIANTE\` aus RevOpsPortfolio@$QUELL_COMMIT nach \`$ZIEL_ORDNER/\`. Nach dem Merge baut Cloudflare die Seite neu; danach meldet die Action \`indexnow.yml\` geänderte Seiten."
echo "✓ PR erstellt. Merge = live."
