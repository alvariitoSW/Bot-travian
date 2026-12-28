#!/usr/bin/env bash
# AQVILA — taller 3D en la nube, sin tarjeta gráfica. Deja las herramientas FUERA del repositorio: el juego no las usa.
# Uso: bash tools/taller/instala.sh [carpeta]     (por defecto /tmp/aqvila-taller; unos 1,5 GB y 2 minutos)
# Después: export TALLER=<carpeta>
set -euo pipefail
T="${1:-${TALLER:-/tmp/aqvila-taller}}"; mkdir -p "$T"; cd "$T"
[ -f package.json ] || npm init -y >/dev/null
npm i --no-fund --no-audit @gltf-transform/core@4.5.1 @gltf-transform/functions@4.5.1 @gltf-transform/extensions@4.5.1 \
  gltf-validator@2.0.0-dev.3.10 meshoptimizer@1.3.0 sharp
# Blender como módulo de Python (bpy 5.3 pide Python 3.13)
[ -x blender/bin/python ] || python3.13 -m venv blender
blender/bin/pip install -q bpy==5.3.1
blender/bin/python -c "import bpy; print('Blender', bpy.app.version_string)"
# MPFB (MakeHuman para Blender): cuerpos con esqueleto y gestos. Programa GPL-3.0, solo de taller; lo que produce es CC0
M=mpfb2; [ -d $M ] || git clone -q https://github.com/makehumancommunity/mpfb2 $M
git -C $M checkout -q 30c159e4632ce72a6c0c6ec9650987cf432608cc   # versión 2.0.18, la probada
D=$(blender/bin/python -c "import bpy; print(bpy.utils.user_resource('EXTENSIONS', path='user_default', create=True))" | tail -1)
rm -rf "$D/mpfb"; cp -r $M/src/mpfb "$D/"
echo "Listo. Ahora: export TALLER=$T"
