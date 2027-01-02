# Entrega 039 · El primer gigante: las siete correcciones, enteras

Rama: `antigravity/gigante` (nacida de `36d8b634`, entrega 034).

## Qué cambia

### 1. Leandro · Dos rampas abiertas en la pierna (commit `522b7c5`)
- Se quitan dos de las cuatro escalas de mano del andamio (`rodilla` y `faldón`) y se dejan solo `pie` y `muslo` (además de `larga` al bajar el acantilado).
- En su lugar se construyen **dos rampas abiertas de madera** (`rampa de la rodilla` y `rampa del faldón`, 8,4 m de desarrollo, 30 peldaños de 0,18 m y huella 0,28 m, 1,44 m de ancho útil) que cruzan la pierna con vistas al mar y la piedra tallada a la vista.
- **Por qué rampas y no salto ni cesta:** el capítulo se recorre entero solo con el pulgar hacia delante (`guia.js`, ida y vuelta posible y sin castigo mortal). Una rampa abierta cambia el ritmo de la subida (alterna escala vertical y rampa panorámica), deja ver el cuerpo de piedra sin añadir botones ni esperas mecánicas y permite volver atrás en cualquier momento.
- Se recolocan las dos cuerdas vivas inferiores de `plataformas.js` para que cuelguen de los tablados nuevos sin tapar la rampa y se hace dinámico el índice final de `RUTA` en `cap-gigante.js` y `reglas.js` (junto con los hitos de altura del sol `SOL`).

### 2. Ictino · Paso obligado por el balcón de la cara con parada (commit `5198313`)
- Se retira la escalera directa de `torre 3b` a `torre 4`: el camino principal entra ahora por `entrada al balcón` hasta **`el balcón de la cara`**, donde hay un banco de madera frente al rostro del coloso.
- Al llegar por primera vez a `el balcón de la cara`, la cámara encuadra el rostro y el balcón (`PLANO.balcon`) y el soldado hace una pausa breve de contemplación (1,15 s mirando a la cara; si el jugador suelta el mando se queda mirando, y si sigue empujando retoma la marcha sin atascarse).
- Desde el balcón, el camino sale por una **escalera colgante exterior** (24 peldaños de 0,182 m, huella 0,338 m, ancho 1,44 m) y una pasarela alta que conecta con `torre 4` y `puerta de la calle` en sentido único. La proa del balcón queda como el tercer desvío explorable (`la proa del balcón de la cara`).

### 3. Revisión de 025, 036 y 034 · Interior aclarado y pulido final (commit `aca250c`)
- **Interior (034):** en `nosala/gigante/aspecto.js` se levanta la penumbra cerrada del pasadizo interior a pizarra fría legible (`#424856`–`#616C7D`, nunca negro), manteniendo intacto el sol dorado de la calle de los hombros (`hond = 0` al sol).
- **Revisión de 025/036 (Aristarco, Policleto, Apeles, Cleón, Mnesicles):**
  - La calle dorada, la vida del pueblo (humo, gallinas, cabra, cuenco girando, puerta al viento), la piedra de la pierna con juntas y musgo, la mezcla de grabaciones al trepar con cansancio y las telas con pliegues, remiendos y flecos se revisaron en capturas y se mantienen sin rehacer.
  - Al mirar las capturas nuevas aparecieron tres defectos que se corrigieron antes de cerrar: un poste de la torre que asomaba en el plano de `cara.jpg`, un apoyo izquierdo del andamio que quedaba corto sobre la arena y un umbral fijo (`o.m > 169`) en `cap-gigante.js` (`ve()`) que colocaba la escala larga a la espalda antes de llegar a recogerla.
  - También se ajustó el paso de postes de baranda y tablas para mantener la malla horneada completa por debajo de los 12 MB en tarjeta y 300.000 triángulos en talla cercana.

## Qué falla o queda por probar
- **No probado en teléfono Xiaomi físico** (solo en navegador Chromium con SwiftShader en entorno de pruebas).
- **Nota sobre `test/nosala-gigante-guia.test.mjs` (línea 7):** sin tocar ninguna prueba, ese test fija el índice antiguo `51` (`col && s.y < 6 ? 51 : ...`) pensando en los 54 puntos anteriores (ahora son 58). Se ha resuelto en `nosala/gigante/guia.js` para que localice bien el tramo final de la playa al volver; conviene actualizar esa línea del test en el futuro a `R.RUTA.length - 2` (como ya hace `cap-gigante.js`).
- En `robot.cjs` a 960×540 sobre SwiftShader, las capturas tardaban más de 30 s en la cintura; la pasada completa `SOLO=1` con los 57 puntos y los 3 desvíos se ejecutó a 640×360 sin modificar `robot.cjs` del repositorio (`fallos 0 · errores 0`).

## Comprobaciones pasadas
- `node --test test/nosala-gigante*.mjs`: **34/34 bien (0 fallos)** — incluye `piso`, `aire`, `peso` (< 12 MB VRAM y < 300k triángulos cerca), `escala` (106 comprobaciones), `guia`, `juego` y `apoyos`.
- Robot Playwright completo (`SOLO=1`, 640×360): **57/57 puntos `sí`**, `solo con W` cierra en `fin: "mar"` (`peor: 1,7 s`), los 3 desvíos llegan con el soldado en cuadro, **`fallos 0 · errores 0`**.
- Peso visual medido: máximo **304.161 triángulos** (< 350.000) y **57 dibujos** (≤ 60) en toda la vuelta; en las 9 vistas fijas, **206k–298k triángulos** y **35–48 dibujos**.
- `node gobierno/jueces.mjs --rapido`: **`VEREDICTO: APTO · 50 comprobaciones`**.

## Fotos y vídeo (antes = 034 · ahora = 039)
1. [01-pierna-y-rampas.jpg](./01-pierna-y-rampas.jpg) — La pierna y las dos rampas abiertas (antes y ahora).
2. [02-balcon-de-la-cara.jpg](./02-balcon-de-la-cara.jpg) — El balcón de la cara, la parada con banco y la subida exterior (antes y ahora).
3. [03-calle-e-interior.jpg](./03-calle-e-interior.jpg) — La calle dorada intacta y el pasadizo interior aclarado (antes y ahora).
4. [gigante-039.mp4](./gigante-039.mp4) — Vídeo corto (antes y ahora) con la subida por escala y rampa nueva, el pasadizo aclarado, la parada en el balcón de la cara con la subida exterior y la calle dorada.
