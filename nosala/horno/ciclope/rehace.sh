#!/bin/bash
# El cíclope «el Ciego», de cero a datos/ciclope.{bin,json} y ciclope_{c,n}.webp. Semillas fijas. Tarda unos cinco minutos. Con DATOS=<carpeta> lo deja allí y no toca el juego.
# Uso: TALLER=<taller con Blender 5.3 y MPFB> rehace.sh <carpeta cruda> <carpeta con 17_08.bvh, 77_28.bvh y 140_06.bvh>
# Los .bvh: github.com/una-dinosauria/cmu-mocap, data/017/17_08.bvh, data/077/77_28.bvh, data/140/140_06.bvh
# La hoja y el vídeo piden el servidor del 8140 y Playwright: python3 hoja.py hoja.jpg · node pelicula.cjs mueve.mp4 <carpeta de cuadros>
# De dónde sale: cuerpo base, formas, huesos y pesos, MPFB / MakeHuman (datos CC0). Andar, tantear y esperar llevan debajo a tres actores de la CMU Graphics
# Lab Motion Capture Database (mocap.cs.cmu.edu; NSF EIA-0196217), en la versión BVH de B. Hahne: uso libre, también comercial, salvo revender las capturas.
# Barro, pelo, vellones, cuernos, tocón, conchas, dibujo y el resto de los movimientos: propios, por guion. Nada de generadores de IA.
set -e; cd "$(dirname "$0")"; P="$TALLER/blender/bin/python"; export PYTHONDONTWRITEBYTECODE=1
$P cuerpo.py "$1"; $P baja.py "$1"; $P malla.py "$1"; $P textura.py "$1"; $P mueve.py "$1" "$2"; node empaca.mjs "$1"; $P sal.py ../../datos/ciclope_c.webp
