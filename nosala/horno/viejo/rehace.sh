#!/bin/bash
# El viejo remero, de cero a datos/viejo.{bin,json} y viejo_{c,n}.webp. Semillas fijas. Tarda unos siete minutos (cuatro son la manta cayendo).
# Uso: TALLER=<taller con Blender 5.3 y MPFB> rehace.sh <carpeta cruda>
# De dónde sale: cuerpo base, formas, huesos y pesos, MPFB / MakeHuman (datos CC0). Arrugas, postura, manta, dibujo y movimientos: propios, por guion. Nada de generadores de IA.
set -e; cd "$(dirname "$0")"; P="$TALLER/blender/bin/python"; export PYTHONDONTWRITEBYTECODE=1
$P cuerpo.py "$1"; $P sienta.py "$1"; $P tela.py "$1"; $P malla.py "$1"; $P textura.py "$1"; $P craneo.py "$1"; $P mueve.py "$1"; node empaca.mjs "$1"
