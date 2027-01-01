#!/bin/sh
# Prepara la página entera en una carpeta: sh junta.sh <carpeta con node_modules de three 0.188 y esbuild> <carpeta de salida> <carpeta del visor de movimientos> <carpeta con los .glb de la isla>
set -e;cd "$(dirname "$0")";N="$1/node_modules";S="$2";mkdir -p "$S/junto" "$S/nosala/datos" "$S/piedra" "$S/datos" "$S/obras"
"$N/.bin/esbuild" oficina.js --bundle --minify --format=esm --target=chrome110,edge110,firefox115,safari16 --legal-comments=inline --alias:three/addons="$N/three/examples/jsm" --alias:three="$N/three" --outfile="$S/junto/oficina.js" --log-level=warning
cp index.html estilo.css estado.json encargos.json departamentos.json "$S/";cp datos/* "$S/datos/";mkdir -p "$S/son";cp son/* "$S/son/";cp obras/* "$S/obras/";mkdir -p "$S/obras/barco";cp ../obras/2026-12-31-barco-del-capitan/video.mp4 ../obras/2026-12-31-barco-del-capitan/portada.jpg ../obras/debate-barco/capturas/*.jpg "$S/obras/barco/";cp piedras/*.webp "$S/piedra/";cp ../biblioteca/datos/greca.webp "$S/piedra/";cp piedras/losa.webp "$S/piedra/suelo.webp";cp piedras/revoco.webp "$S/piedra/muro.webp";cp piedras/lisa.webp "$S/piedra/marmol.webp"
if [ -f pide.txt ];then while read f;do [ -n "$f" ] && cp "../../nosala/datos/$f" "$S/nosala/datos/";done<pide.txt;else cp ../../nosala/datos/* "$S/nosala/datos/";fi
if [ -n "$3" ];then mkdir -p "$S/visor";cp "$3"/index.html "$3"/*.js "$S/visor/";fi
if [ -n "$4" ];then mkdir -p "$S/isla3d";cp isla3d/sitios.json "$4"/*.glb "$S/isla3d/";fi
du -sh "$S"
ARCH=$(find "$S" -type f | wc -l | tr -d ' ')
echo "Archivos: $ARCH / 512"
if [ "$ARCH" -gt 512 ];then
 echo "ERROR: $ARCH archivos supera el límite de 512. Revisa candidatos con: node prueba/comprueba-compartido.mjs --archivo" >&2
 [ "${SIN_TOPE_512:-0}" = "1" ] || exit 1
elif [ "$ARCH" -gt 470 ];then
 echo "AVISO: $ARCH archivos, cerca del límite de 512 (quedan $((512 - ARCH))). Revisa candidatos con: node prueba/comprueba-compartido.mjs --archivo" >&2
fi
