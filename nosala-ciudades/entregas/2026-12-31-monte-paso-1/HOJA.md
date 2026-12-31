# El Monte Partido — Paso 1 (2026-12-31)

## Qué cambió
- **Muros rotos (`mallas.js`, `piezas.js`):** `rompe()` sigue rampas continuas con bisel suave y montón redondo al pie, sin escalones.
- **Barrios (`sitio.js`, `piezas.js`, `luz.js`):** `mete()` separa fábricas (`Puerto` poligonal, `Cima` sillar, `Alfareros` adobe, `Tintoreros` mixto con estuco azul en parches) y sube zócalos de piedra.
- **Cuesta izquierda (`sitio.js`, `luz.js`):** bancales, rocas y matas; shader de estratos calizos en vez de mostaza liso.
- **Pozo caído (`piezas.js`):** cilindro macizo cerrado con interior oscuro y dovelas a ras, sin escamas ni rendijas.
- **Olivar (`planta.js`, `piezas.js`, `luz.js`, `sitio.js`):** más hierba hasta el bancal, tierra caliza en `terraza_rota`, matas en el borde y corrección oliva tras el murete.
- **Viña (`piezas.js`, `sitio.js`, `planta.js`, `luz.js`):** tutores tumbados por tramos (`vid_caida`, `vid_seca_caida`), calles con matas, linde y parra cercana vivas.
- **Columna (`columna.mjs`):** marco de puerta y losa de arranque en rampa (`columna-lejos`); barandilla abierta en andamio (`columna-subiendo`). `prueba.mjs columna`: `fallos 0`.

## Descartado y flojo
- **Descartado:** desaturación inicial del olivar (blanqueaba el borde) y matas dentro de `semilla(8)` (movían un olivo ante cámara).
- **Flojo:** peso total (0 % a +5 %, paso 2) y algún trazo fino en el salto de `loma7.js` (motor sin tocar).

## Salida de `foto.mjs`
```
plaza → fotos/plaza.jpg · 1709 mil triángulos (+4 % sobre la base) · 455 dibujos (base 422) · 306 s
calle → fotos/calle.jpg · 1866 mil triángulos (+2 % sobre la base) · 443 dibujos (base 434) · 408 s
barrio → fotos/barrio.jpg · 1874 mil triángulos (+3 % sobre la base) · 464 dibujos (base 443) · 508 s
olivar → fotos/olivar.jpg · 2041 mil triángulos (+2 % sobre la base) · 405 dibujos (base 398) · 319 s
vina → fotos/vina.jpg · 2029 mil triángulos (+2 % sobre la base) · 432 dibujos (base 418) · 410 s
pena → fotos/pena.jpg · 1571 mil triángulos (+3 % sobre la base) · 112 dibujos (base 110) · 496 s
fuente → fotos/fuente.jpg · 1365 mil triángulos (0 % sobre la base) · 453 dibujos (base 448) · 285 s
aire → fotos/aire.jpg · 1611 mil triángulos (+3 % sobre la base) · 373 dibujos (base 372) · 353 s
plaza-soldado → fotos/plaza-soldado.jpg · 1764 mil triángulos (+3 % sobre la base) · 451 dibujos (base 418) · 442 s
columna-lejos → fotos/columna-lejos.jpg · 1997 mil triángulos (+2 % sobre la base) · 326 dibujos (base 307) · 327 s
columna-subiendo → fotos/columna-subiendo.jpg · 1573 mil triángulos (+5 % sobre la base) · 155 dibujos (base 142) · 379 s
columna-pie → fotos/columna-pie.jpg · 1575 mil triángulos (+4 % sobre la base) · 128 dibujos (base 107) · 397 s
columna-arriba → fotos/columna-arriba.jpg · 1998 mil triángulos (+3 % sobre la base) · 172 dibujos (base 155) · 475 s
```
