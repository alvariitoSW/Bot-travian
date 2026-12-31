#!/bin/sh
# Empaqueta la sala del Barco con el botón de voz sin tocar junta.sh:
#   sh junta-barco.sh <carpeta con node_modules de three 0.188 y esbuild> <carpeta de salida>
set -e
cd "$(dirname "$0")"
N="$1/node_modules"
S="$2"
mkdir -p "$S/junto" "$S/nosala/datos" "$S/piedra" "$S/datos" "$S/obras/barco"
"$N/.bin/esbuild" barco-sala.js --bundle --minify --format=esm --target=chrome110,edge110,firefox115,safari16 --legal-comments=inline --alias:three/addons="$N/three/examples/jsm" --alias:three="$N/three" --outfile="$S/junto/barco-sala.js" --log-level=warning
cp barco.html estilo.css voz.css barco.css "$S/"
cp datos/* "$S/datos/"
cp ../obras/2026-12-31-barco-del-capitan/video.mp4 ../obras/2026-12-31-barco-del-capitan/portada.jpg "$S/obras/barco/"
cp ../obras/debate-barco/capturas/*.jpg "$S/obras/barco/"
for f in suelo muro marmol madera greca; do cp "../biblioteca/datos/$f.webp" "$S/piedra/"; done
if [ -f pide.txt ]; then while read f; do cp "../../nosala/datos/$f" "$S/nosala/datos/"; done < pide.txt; fi
du -sh "$S"
