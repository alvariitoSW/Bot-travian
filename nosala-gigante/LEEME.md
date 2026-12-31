# El primer gigante: carpeta suelta para seguir

Un gigante de piedra de 50 m con un pueblo encima. Se sube desde la playa por la pierna, se cruza el pueblo y se baja por el brazo. **Esta carpeta se juega, se fotografía y se rehace sin el resto del juego.** No va a `main` ni toca `nosala/`: lo que se apruebe se une después.

## Verlo
Node 18 o más y Playwright con Chromium.
```
cd nosala-gigante
node foto.mjs                 lista las nueve vistas
node foto.mjs calle telas     fotos/calle.jpg y fotos/calle-antes-y-ahora.jpg
node foto.mjs --abre          deja el juego en un servidor, para andarlo
```
Cada foto dice triángulos y dibujos, comparados con `pesos.json`. En `antes/` están las de partida. No las cambies.

## Dónde se toca
**Los volúmenes y la luz:** `taller/nosala/osc/ideas/gigante_uno/`. Después, `bash rehaz.sh` (unos 5 minutos; sin cambios sale idéntico). Solo camino y suelo, sin luz: `bash rehaz.sh solo` (3 segundos).
- `arte.js`: menaje, plantas, ropa y las seis escenas mudas. Lo que va dentro de `adorno()` ni se pisa ni estorba.
- `camino.js`: por dónde se anda, andamio, puntales, toldos. `cocer.mjs`: casas, calles y la luz (`ALTO`: el sol de la calle).
- `piezas.js`, `piezas_g1.js`: el cuerpo esculpido. `NOTAS.md`: quién hace qué.

**Lo que se mueve y el color:** `nosala/gigante/`. `aspecto.js`, materiales y sol; `bandada.js`, las aves (un buen modelo para otros animales); `escala.js`, cómo trepa; `planos.js`, las tomas de cámara.
**Movimientos de escala:** `nosala/horno/escala/cuece.mjs` y `cmu.py`; en su cabecera pone cómo se cuece otra toma.
**No se toca:** `npm/`, `antes/`, `pesos.json`, `test/`, y de `nosala/` nada fuera de `gigante/`, `horno/` y `datos/gigante-*` y `escala.*`.

## Comprobar
```
node --test test/nosala-gigante*.mjs
NODE_PATH=<donde esté playwright> node nosala/gigante/robot.cjs fotos npm      sube, cruza y baja solo: «fallos 0»
```

## Peso
Tope del juego: 350.000 triángulos y 60 dibujos por imagen. Hoy, entre 220.000 y 306.000.

## Créditos
Soldado: Meshy, CC BY 4.0. Movimiento: The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. Mesh2Motion, CC0. Texturas: Poly Haven y ambientCG, CC0. three.js y meshoptimizer, MIT. La lista entera, en `CREDITOS.md`.
