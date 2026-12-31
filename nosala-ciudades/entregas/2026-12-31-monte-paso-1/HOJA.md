# El Monte Partido · Paso 1 (31/12/2026)

## Cambios
1. **Muros sin escalones** (`mallas.js`, `piezas.js`): `rompe()` pasa a rampa erosionada con bisel; `rotura()` usa brechas, rampas y esquinas en pie; borde de `monton()` a -24 cm.
2. **Fábrica por barrio** (`sitio.js`, `piezas.js`): `OBRA` separa `Cima` (sillar), `Puerto` (poligonal) y `Alfareros`/`Tintoreros` (adobe y mampostería).
3. **Cuesta izquierda** (`sitio.js`, `luz.js`): más bancales, muretes, rocas enterradas (`dy:-.26`) y matas en `v>22,-18<u<58`; terreno en caliza cálida y verde seco.
4. **Pozo caído** (`piezas.js`): `tubo_a/b/c` como cilindro continuo de sillares curvos, sin escamas ni rendijas.
5. **Olivar sin naranja** (`luz.js`, `planta.js`, `trae.py`): el albedo de ladera y tierra seca cubre `(495,-43)` multiplicado por `luz`.

## Descartado y qué sigue flojo
- Desaturar `o` con canal azul volvió gris el suelo soleado; se cambió a albedo por `luz`.
- Ampliar `cuestas()` a `u=68` metió muretes en el prado de `pena.jpg`; se acotó a la cuesta izquierda.
- Sigue flojo: tras el murete del `olivar` aún asoma una banda de tierra seca; en `columna-*` sube +4 % (bajo el tope de +5 %) por las matas de la cuesta.

## Salida de `foto.mjs` y `prueba.mjs` (`fallos 0`)
```text
plaza → fotos/plaza.jpg · 1685 mil triángulos (+2 % sobre la base) · 458 dibujos (base 422) · 469 s
calle → fotos/calle.jpg · 1848 mil triángulos (+1 % sobre la base) · 443 dibujos (base 434) · 350 s
barrio → fotos/barrio.jpg · 1855 mil triángulos (+2 % sobre la base) · 462 dibujos (base 443) · 466 s
olivar → fotos/olivar.jpg · 2026 mil triángulos (+1 % sobre la base) · 401 dibujos (base 398) · 557 s
pena → fotos/pena.jpg · 1555 mil triángulos (+2 % sobre la base) · 110 dibujos (base 110) · 303 s
fuente → fotos/fuente.jpg · 1346 mil triángulos (-1 % sobre la base) · 454 dibujos (base 448) · 381 s
vina → fotos/vina.jpg · 2036 mil triángulos (+2 % sobre la base) · 431 dibujos (base 418) · 486 s
aire → fotos/aire.jpg · 1594 mil triángulos (+1 % sobre la base) · 371 dibujos (base 372) · 290 s
plaza-soldado → fotos/plaza-soldado.jpg · 1736 mil triángulos (+2 % sobre la base) · 453 dibujos (base 418) · 388 s
columna-lejos → fotos/columna-lejos.jpg · 1980 mil triángulos (+1 % sobre la base) · 326 dibujos (base 307) · 573 s
columna-pie → fotos/columna-pie.jpg · 1576 mil triángulos (+4 % sobre la base) · 128 dibujos (base 107) · 291 s
columna-subiendo → fotos/columna-subiendo.jpg · 1561 mil triángulos (+4 % sobre la base) · 153 dibujos (base 142) · 356 s
columna-arriba → fotos/columna-arriba.jpg · 2008 mil triángulos (+4 % sobre la base) · 168 dibujos (base 155) · 446 s
```
