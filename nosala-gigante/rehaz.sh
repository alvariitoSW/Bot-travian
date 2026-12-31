#!/bin/bash
# Rehace el gigante entero desde sus piezas (unos 5 minutos): bash rehaz.sh
# Solo el camino y el suelo, sin luz (3 segundos): bash rehaz.sh solo
set -e; AQUI="$(cd "$(dirname "$0")" && pwd)"; OSC="$AQUI/taller/nosala/osc"; export JUEGO="$AQUI/nosala/"
cd "$OSC"
if [ "$1" = solo ]; then node ideas/gigante_uno/cocer.mjs solo; exit; fi
node hornea.mjs ./ideas/gigante_uno/piezas_g1.js todo
node ideas/gigante_uno/cocer.mjs
cd "$AQUI"; node nosala/horno/gigante/empaca.mjs "$OSC"; node nosala/horno/gigante/aire.mjs
