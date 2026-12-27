#!/bin/bash
# Rechnet beide Filme in voller Qualität. Kann jederzeit abgebrochen und neu gestartet werden:
# fertige Bilder werden übersprungen. Rechnet nur am Netzteil und pausiert auf Akku.
#   bash docs/entwurf-glasmauer/blender/rechnen.sh
cd "$(dirname "$0")/.." || exit 1
BLENDER=/Applications/Blender.app/Contents/MacOS/Blender
mkdir -p stufe-3/roh stufe-3/roh-hoch
warten() { until pmset -g batt | grep -q 'AC Power'; do echo "$(date +%H:%M) wartet auf das Netzteil"; sleep 60; done; }
teil() { # Format Bilder
  warten
  if [ "$1" = hoch ]; then HOCH=1 FEIN=3 BILDER=$2 "$BLENDER" -b --factory-startup -P blender/film.py -- 720 960 80 "$PWD/stufe-3/roh-hoch" 2>&1
  else FEIN=3 BILDER=$2 "$BLENDER" -b --factory-startup -P blender/film.py -- 1920 1080 96 "$PWD/stufe-3/roh" 2>&1; fi | grep -aE '^RENDERZEIT|Error' | sed "s|^|$(date +%H:%M) $1 $2: |"
}
lauf() { # Format Schrittweite Paketgröße
  local a b; for ((a=48; a<=900; a+=$3)); do b=$((a+$3-1)); [ $b -gt 900 ] && b=900; teil "$1" "$a-$b/$2"; done; }
# Zuerst jedes sechste Bild beider Filme (damit die Seite früh getestet werden kann), dann alles.
teil quer 45; teil hoch 45
lauf quer 6 180; lauf hoch 6 288
lauf quer 1 60; lauf hoch 1 120
teil quer 45-47; teil hoch 45-47
echo "FERTIG quer $(ls stufe-3/roh/*.png | wc -l) hoch $(ls stufe-3/roh-hoch/*.png | wc -l) von je 856"
