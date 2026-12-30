#!/bin/sh
# Junta la página en un solo archivo: sh empaqueta.sh <carpeta con node_modules de three 0.188 y esbuild>
cd "$(dirname "$0")" && "$1/node_modules/.bin/esbuild" biblioteca.js --bundle --minify --format=esm --target=chrome110,edge110,firefox115,safari16 --legal-comments=inline --alias:three/addons="$1/node_modules/three/examples/jsm" --alias:three="$1/node_modules/three" --outfile=junto/biblioteca.js --log-level=warning && ls -la junto
