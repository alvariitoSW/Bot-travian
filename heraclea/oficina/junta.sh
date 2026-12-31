#!/bin/sh
# Prepara la página entera en una carpeta: sh junta.sh <carpeta con node_modules de three 0.188 y esbuild> <carpeta de salida>
set -e;cd "$(dirname "$0")";N="$1/node_modules";S="$2";mkdir -p "$S/junto" "$S/nosala/datos" "$S/piedra" "$S/datos" "$S/obras"
"$N/.bin/esbuild" oficina.js --bundle --minify --format=esm --target=chrome110,edge110,firefox115,safari16 --legal-comments=inline --alias:three/addons="$N/three/examples/jsm" --alias:three="$N/three" --outfile="$S/junto/oficina.js" --log-level=warning
cp index.html estilo.css estado.json "$S/";cp datos/* "$S/datos/";cp obras/* "$S/obras/";for f in suelo muro marmol madera greca;do cp "../biblioteca/datos/$f.webp" "$S/piedra/";done
if [ -f pide.txt ];then while read f;do cp "../../nosala/datos/$f" "$S/nosala/datos/";done<pide.txt;else cp ../../nosala/datos/* "$S/nosala/datos/";fi
du -sh "$S"
