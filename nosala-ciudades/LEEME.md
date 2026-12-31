# Las tres ciudades de Nosala: base para seguir

Tres ciudades antiguas de una isla, 325 a.C. Al dueño del proyecto le gustan (un 7,25) y quiere pulirlas. **Esta carpeta es la base común: se abre y se fotografía sin el resto del juego.** No va a `main` ni toca `nosala/`.

| Ciudad | Estilo | Cómo está |
|---|---|---|
| El Monte Partido | Griega, y el campamento del jugador | Casas, plaza, olivar, viña y columna de 46 m. **Es la primera** |
| La Hoja de Agua | India | Ciudad, canales, arrozales y puerta de agua de 45 m |
| Las Cinco Familias | Griega, de mármol | Solo el mausoleo, de 45 m. Las casas son de prueba; faltan muralla y campos |

## Verlas
Node 18 o más y Playwright con Chromium.
```
cd nosala-ciudades
node foto.mjs                       lista las 26 escenas
node foto.mjs --juntas plaza calle  hace fotos/plaza.jpg y fotos/plaza-antes-y-ahora.jpg
ANCHO=640 ALTO=360 QN=800 node foto.mjs plaza      borrador, un minuto
node foto.mjs --abre plaza          la abre en el navegador
```
Cada foto dice cuántos triángulos y dibujos lleva, comparados con la base. En `antes/` están las fotos de partida. No las cambies. (31/12: el dueño eligió la ciudad de la segunda vuelta de Antigravity con la columna de antes, con su barandilla; `antes/` ya es esa. 31/12, 23:33: aprobó el suelo nuevo de 23 metros de calle, `u` 57 a 80, y pidió pulirlo antes de seguir; `antes/calle`, `fuente` y `plaza` ya lo llevan. Se hace en `griego/calzada.js`. `pesos.json` sigue siendo el de la primera base: el tope de peso no sube.)

## Dónde se toca (todo cuelga de `base/nosala/osc/ideas/`)
**`griego/` · El Monte Partido.** Tras cambiar algo: `cd` a la carpeta y `node haz.mjs` (5 segundos). Rehace `bin/i_grk.bin` y `puestas.json`.
- `mallas.js`: roturas, derrumbes, frontones. `piezas.js`: casas y fuente, 76 piezas.
- `sitio.js`: dónde va cada pieza y el color de cada barrio (`BARRIO`, `SIGLO`).
- `forma.js`: terreno y viña. `luz.js`: materiales. `casas.json`: las 207 casas.
- `node cam.mjs …` escribe una cámara nueva para `escenas.json`.

**`indio/` · La Hoja de Agua.** `node hornea.mjs ./piezas.js <pieza>`, `node plantas.mjs`, `node lejos.mjs`, y al final `python3 _monta_haz.py && node haz.mjs`. `haz.mjs` se arma solo: se edita `_a.js`, `_b.js` y `_c.js`. Colores: `TON` y `BL` en `_a.js`. `hojas.py` pide las fotos originales de Poly Haven, que no van aquí.

**`monumentos/` · Los tres altos.** `node haz.mjs columna|torana|mausoleo` esculpe. `node prueba.mjs columna` anda la subida y tiene que decir «fallos 0». Si cambias `griego/luz.js` o `indio/monta.js`, pasa después `python3 trae.py`: `grk.js`, `grk_hierba.js` e `ind.js` son copias suyas.

**No se toca:** `base/npm`, `base/nosala/*.js`, `base/nosala/datos`, `antes/`, `pesos.json`.

## Reglas de arte
- Lo que manda sobre lo antiguo está en `HISTORIA.md`: medidas, orden de caída y los diez errores.
- Primero la silueta: se reconoce a 160 píxeles de ancho. Dos tercios de superficie tranquila y un tercio trabajada.
- Rojo vivo solo en la capa del soldado. Sin negro puro. Ningún ojo que brille.
- De día, precioso. Ruina de siglos, no escombro reciente.
- Nada extraído de juegos comerciales. Solo arte libre, con su crédito.

## Peso
El juego admite 350.000 triángulos y 60 dibujos **en total** por imagen. Hoy cada foto lleva entre 0,8 y 2 millones, isla incluida. Nada nuevo puede pesar más que la base, salvo que se diga y se explique.

## Lo que se sabe que está flojo
**Monte.** Las roturas largas parecen escaleras o almenas. De los barrios solo se distingue el azul. La cuesta de la izquierda queda lisa y mostaza; junto a la torre la tierra hace pliegues de cortina. El pozo caído parece tener escamas. Mancha naranja en el olivar. Solo se ha mirado al ocaso.
**Hoja.** De lejos el agua brilla poco y el centro queda pardo y apretado. La hiedra lejana hace manchas. Los hilos de agua, de cerca, son rectos.
**Monumentos.** De una punta a otra de la isla se ven pequeños.
**Todas.** No se puede andar por ellas ni chocan. No se han medido en un portátil.

## Dónde irían
`plano/` tiene el mapa y las medidas. El Monte cabe en la isla de hoy. Las otras dos piden alargarla al norte, y **eso no está aprobado**. Aviso: la puerta de agua se movió después del plano a (1334,28; 277,74).

## Créditos
Texturas: Poly Haven, CC0 (`base/nosala/osc/ideas/indio/CREDITOS.txt`; en la griega, rock_boulder_dry, broken_wall, clay_block_wall y rough_plaster_broken). Motor: three.js y meshoptimizer, MIT. Movimientos del soldado: The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217. Lo demás es código propio.
