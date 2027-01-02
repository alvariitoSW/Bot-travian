#!/bin/sh
# Prepara la página entera en una carpeta:
#   sh junta.sh [opciones] <carpeta con node_modules de three 0.188 y esbuild> <carpeta de salida> [visor] [isla3d]
# Opciones para montar un borrador aislado (máximo 3 archivos extra, compartiendo imágenes y modelos):
#   --base <rama>              Monta la versión de siempre desde esa rama (por defecto, la copia actual)
#   --borrador <rama>          Monta el borrador aislado desde esa rama
#   --borrador-dir <carpeta>   Monta el borrador desde una carpeta local (pruebas)
#   --borrador-frase <texto>   Frase corta en español de qué cambia en el borrador
#   --borrador-foto <ruta>     Foto para «Ver qué cambia» (ruta obras/... o archivo local incrustado en info.json)
set -e
ORIG_PWD=$(pwd)
SCRIPT_DIR=$(cd "$(dirname "$0")" && pwd)
REPO_ROOT=$(cd "$SCRIPT_DIR/../.." && pwd)

BASE_REF=""
BOR_REF=""
BOR_DIR=""
BOR_FRASE=""
BOR_FOTO=""

while [ $# -gt 0 ]; do
 case "$1" in
  --base) BASE_REF="$2"; shift 2 ;;
  --borrador) BOR_REF="$2"; shift 2 ;;
  --borrador-dir) BOR_DIR="$2"; shift 2 ;;
  --borrador-frase) BOR_FRASE="$2"; shift 2 ;;
  --borrador-foto) BOR_FOTO="$2"; shift 2 ;;
  --) shift; break ;;
  -*) echo "Opción desconocida: $1" >&2; exit 2 ;;
  *) break ;;
 esac
done

# Resolver rutas absolutas de argumentos posicionales antes de cambiar de directorio
abs_path() {
 case "$1" in
  "") echo "" ;;
  /*) echo "$1" ;;
  *) echo "$ORIG_PWD/$1" ;;
 esac
}

N_ROOT=$(abs_path "$1")
S=$(abs_path "$2")
VISOR=$(abs_path "$3")
ISLA3D=$(abs_path "$4")
[ -n "$BOR_DIR" ] && BOR_DIR=$(abs_path "$BOR_DIR")
if [ -n "$BOR_FOTO" ] && [ -f "$(abs_path "$BOR_FOTO")" ]; then
 BOR_FOTO_ABS=$(abs_path "$BOR_FOTO")
else
 BOR_FOTO_ABS=""
fi

N="$N_ROOT/node_modules"
TMP_ROOT=""
cleanup() { if [ -n "$TMP_ROOT" ]; then rm -rf "$TMP_ROOT"; fi; }
trap cleanup EXIT

extrae_rama() {
 _ref="$1"; _dest="$2"
 mkdir -p "$_dest"
 git -C "$REPO_ROOT" archive "$_ref" -- heraclea/oficina heraclea/biblioteca heraclea/obras nosala | tar -x -C "$_dest"
}

SRC_OFI="$SCRIPT_DIR"
SRC_REPO="$REPO_ROOT"
if [ -n "$BASE_REF" ]; then
 TMP_ROOT=$(mktemp -d)
 extrae_rama "$BASE_REF" "$TMP_ROOT/base"
 SRC_OFI="$TMP_ROOT/base/heraclea/oficina"
 SRC_REPO="$TMP_ROOT/base"
fi

cd "$SRC_OFI"
mkdir -p "$S/junto" "$S/nosala/datos" "$S/piedra" "$S/datos" "$S/obras"
"$N/.bin/esbuild" oficina.js --bundle --minify --format=esm --target=chrome110,edge110,firefox115,safari16 --legal-comments=inline --alias:three/addons="$N/three/examples/jsm" --alias:three="$N/three" --outfile="$S/junto/oficina.js" --log-level=warning

cp index.html estilo.css estado.json encargos.json departamentos.json "$S/"
cp datos/* "$S/datos/"
mkdir -p "$S/son"; cp son/* "$S/son/"
cp obras/* "$S/obras/"
mkdir -p "$S/obras/barco"
cp ../obras/2026-12-31-barco-del-capitan/video.mp4 ../obras/2026-12-31-barco-del-capitan/portada.jpg ../obras/debate-barco/capturas/*.jpg "$S/obras/barco/"
cp piedras/*.webp "$S/piedra/"
cp ../biblioteca/datos/greca.webp "$S/piedra/"
cp piedras/losa.webp "$S/piedra/suelo.webp"
cp piedras/revoco.webp "$S/piedra/muro.webp"
cp piedras/lisa.webp "$S/piedra/marmol.webp"

if [ -f pide.txt ]; then
 while read f; do [ -n "$f" ] && cp "$SRC_REPO/nosala/datos/$f" "$S/nosala/datos/"; done < pide.txt
else
 cp "$SRC_REPO"/nosala/datos/* "$S/nosala/datos/"
fi
if [ -n "$VISOR" ]; then mkdir -p "$S/visor"; cp "$VISOR"/index.html "$VISOR"/*.js "$S/visor/"; fi
if [ -n "$ISLA3D" ]; then mkdir -p "$S/isla3d"; cp isla3d/sitios.json "$ISLA3D"/*.glb "$S/isla3d/"; fi

# Incrustar borrador.js minificado dentro de index.html (+0 archivos en la salida)
BOR_JS="$SRC_OFI/borrador.js"
[ -f "$BOR_JS" ] || BOR_JS="$SCRIPT_DIR/borrador.js"
HAY_BOR=0
if [ -n "$BOR_REF" ] || [ -n "$BOR_DIR" ]; then
 HAY_BOR=1
 [ -n "$TMP_ROOT" ] || TMP_ROOT=$(mktemp -d)
 if [ -n "$BOR_REF" ]; then
  extrae_rama "$BOR_REF" "$TMP_ROOT/bor"
  BOR_OFI="$TMP_ROOT/bor/heraclea/oficina"
  [ -n "$BOR_FRASE" ] || BOR_FRASE=$(git -C "$REPO_ROOT" log -1 --pretty=%s "$BOR_REF" 2>/dev/null || echo "Versión nueva en pruebas.")
 else
  BOR_OFI="$BOR_DIR"
  [ -n "$BOR_FRASE" ] || BOR_FRASE="Versión nueva en pruebas (borrador aislado)."
 fi

 mkdir -p "$S/borrador"
 (cd "$BOR_OFI" && "$N/.bin/esbuild" oficina.js --bundle --minify --format=esm --target=chrome110,edge110,firefox115,safari16 --legal-comments=inline --alias:three/addons="$N/three/examples/jsm" --alias:three="$N/three" --outfile="$S/borrador/oficina.js" --log-level=warning)

 HAY_CSS=0
 if [ -f "$BOR_OFI/estilo.css" ] && ! cmp -s "$S/estilo.css" "$BOR_OFI/estilo.css"; then
  cp "$BOR_OFI/estilo.css" "$S/borrador/estilo.css"
  HAY_CSS=1
 fi

 node -e "
  const fs=require('fs'),path=require('path');
  const out=process.argv[1],frase=process.argv[2],rama=process.argv[3],css=process.argv[4]==='1',fotoArg=process.argv[5],fotoAbs=process.argv[6];
  let foto='obras/caida.jpg';
  if(fotoAbs&&fs.existsSync(fotoAbs)){
   const ext=path.extname(fotoAbs).toLowerCase();
   const mime=ext==='.png'?'image/png':ext==='.webp'?'image/webp':'image/jpeg';
   foto='data:'+mime+';base64,'+fs.readFileSync(fotoAbs).toString('base64');
  }else if(fotoArg){foto=fotoArg;}
  fs.writeFileSync(out,JSON.stringify({frase,rama:rama||'local',cuando:new Date().toISOString(),css,foto}));
 " "$S/borrador/info.json" "$BOR_FRASE" "$BOR_REF" "$HAY_CSS" "$BOR_FOTO" "$BOR_FOTO_ABS"

 BOR_ARCH=$(find "$S/borrador" -type f | wc -l | tr -d ' ')
 echo "Borrador: $BOR_ARCH / 3 archivos (${BOR_REF:-local})"
 if [ "$BOR_ARCH" -gt 3 ]; then
  echo "ERROR: el borrador usa $BOR_ARCH archivos (máximo 3)." >&2
  exit 1
 fi
fi

BOR_MIN=$("$N/.bin/esbuild" "$BOR_JS" --minify --target=chrome110,edge110,firefox115,safari16 --log-level=warning)
node -e "
 const fs=require('fs');
 const f=process.argv[1],js=process.argv[2],hay=process.argv[3]==='1';
 let h=fs.readFileSync(f,'utf8');
 if(hay)h=h.replace('<html lang=\"es\">','<html lang=\"es\" data-borrador=\"1\">');
 if(!h.includes('id=\"of-css\"'))h=h.replace('<link rel=\"stylesheet\" href=\"estilo.css\">','<link id=\"of-css\" rel=\"stylesheet\" href=\"estilo.css\">');
 const tag='<script>'+js.replace(/<\/script/gi,'<\\\\/script')+'</script>';
 if(h.includes('<script src=\"borrador.js\"></script>')){
  h=h.replace('<script src=\"borrador.js\"></script>',()=>tag);
 }else{
  h=h.replace(/<script type=\"module\">[\s\S]*?<\/script>/,()=>tag);
 }
 fs.writeFileSync(f,h);
" "$S/index.html" "$BOR_MIN" "$HAY_BOR"

du -sh "$S"
BYTES=$(du -sb "$S" | awk '{print $1}')
ARCH=$(find "$S" -type f | wc -l | tr -d ' ')
echo "Archivos: $ARCH / 512 · Tamaño: $BYTES / 268435456 B"
if [ "$BYTES" -gt 268435456 ]; then
 echo "ERROR: $BYTES bytes supera el límite de 268435456 bytes." >&2
 [ "${SIN_TOPE_512:-0}" = "1" ] || exit 1
elif [ "$BYTES" -gt 247463936 ]; then
 echo "AVISO: quedan menos de 20 MB libres ($BYTES / 268435456 B)." >&2
fi
if [ "$ARCH" -gt 512 ]; then
 echo "ERROR: $ARCH archivos supera el límite de 512. Revisa candidatos con: node prueba/comprueba-compartido.mjs --archivo" >&2
 [ "${SIN_TOPE_512:-0}" = "1" ] || exit 1
elif [ "$ARCH" -gt 470 ]; then
 echo "AVISO: $ARCH archivos, cerca del límite de 512 (quedan $((512 - ARCH))). Revisa candidatos con: node prueba/comprueba-compartido.mjs --archivo" >&2
fi
