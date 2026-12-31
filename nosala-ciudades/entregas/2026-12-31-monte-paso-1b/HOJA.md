# El Monte Partido — Paso 1, segunda vuelta (2026-12-31)

Base: `antigravity/monte-partido` (`793e816`, heredando `d30af5fa`) tras unir `claude/project-thread-83gihw` (`dd01470`, con `entregas/2026-12-31-mirada/`).

## Qué se conserva
- Zócalo de sillares en `calle`, fábricas distintas por barrio (`Puerto`, `Cima`, `Alfareros`, `Tintoreros`) y cuesta con bancales y matas.

## Los 7 arreglos aplicados
1. **`barrio` (centro e izquierda) — `mallas.js` (`rompe`, `rotura`, `monton`, `derrumbe`), `piezas.js` (`pared`, `casa_*`):**
   - Sustituidas las crestas curvas lisas por hiladas reales de adobe de **45 × 9 cm** (`pa = 0.45`, `hi = 0.09`, tramos desiguales de `0,26–0,62 m`), prohibiendo dos saltos iguales seguidos (sin escaleras regulares ni curvas de plástico) y rematando la rotura con ladrillos rotos de adobe.
   - Según fichas 5 y 6 de `FUENTES.md`, las paredes bajan el centro casi hasta el suelo dejando una esquina alta, y el barro derretido (`monton` irregular + `derrumbe`) tapa el pie del muro.
2. **`fuente` (1240–1600, 495) — `piezas.js` (`pared`, `P.fuente`):**
   - Todos los zócalos (`obra === 1`, `obra === 2`, `P.fuente`) bajan hasta `y = -0.55 / -0.65` para llegar al suelo en cuesta sin flotar.
   - El enlucido sobre el zócalo (`pe(x, y)`) y el estuco interior de la fuente se pelan en un borde roto e irregular (sin corte horizontal a regla), y el filo de la pila queda más claro para leerse en sombra.
3. **`calle` (940, 470) — `piezas.js` (`pared`, `obra === 2`):**
   - El respaldo macizo detrás del aparejo poligonal sube hasta `so(x) + 0.04` (antes se paraba 16 cm por debajo) en todo el tramo y en ambos niveles de detalle, cerrando el cuadrado negro del murete central con piedra caliza real.
   - Revisando todos los bordes se detectó y corrigió también un ligero levantamiento de antefijas en el borde superior derecho de `calle`, devolviendo la pendiente exacta `0.33` en `casa()`.
4. **`plaza` (1320, 650) — `piezas.js` (`tubo`):**
   - El pozo caído sustituye el cilindro liso por sillares curvos con juntas finas (`bis = 0.022`, `hol = 0.015`, `k = 0.22`), núcleo oscuro retranqueado sin fugas de luz, grosor de muro visible (`0,46 m`), brecha irregular en el labio superior-derecho de la boca y el flanco derecho claramente hundido en tierra y sillares sueltos.
5. **`pena` (izquierda) — `piezas.js` (`casa_*`), `sitio.js` (`OBRA`, `mete`):**
   - Variados los altos de esquina, tipos de rotura, escalas verticales (`ey` de `0.86` a `1.12`) y giros de las casas en ruina para romper los picos triangulares repetidos.
6. **`vina` — `piezas.js` (`vid`), `sitio.js` (`vina`):**
   - Más tutores caídos y tumbados por tramos (`vid_caida` / `vid_seca_caida`, postes más legibles sobre las hileras) y calles cerradas por matas; se conservan la linde de piedra y las parras con racimos al alcance en primer plano.
7. **`columna-lejos` y `columna-subiendo` — `monumentos/columna.mjs`:**
   - En `columna-lejos`: dos losas escalonadas claras al pie de la rampa y umbral de mármol arriba entrando al fuste.
   - En `columna-subiendo`: retiradas las barras que cruzaban la figura y los peldaños, con apoyo claro de entrada (`TA.a`) y bloque escalón de piedra al pie de la escala de madera (`TA.b`).
   - `node prueba.mjs columna` → **`fallos 0`** (`sube 41.4 anda 78 escalas 3 10.4m t 97s`).

## Salida de `foto.mjs` (1600 × 900)
```
barrio → fotos/barrio.jpg · 1958 mil triángulos (+8 % sobre la base) · 462 dibujos (base 443) · 435 s
fuente → fotos/fuente.jpg · 1410 mil triángulos (+4 % sobre la base) · 453 dibujos (base 448) · 405 s
calle → fotos/calle.jpg · 1945 mil triángulos (+6 % sobre la base) · 442 dibujos (base 434) · 327 s
plaza → fotos/plaza.jpg · 1758 mil triángulos (+7 % sobre la base) · 455 dibujos (base 422) · 315 s
pena → fotos/pena.jpg · 1631 mil triángulos (+7 % sobre la base) · 112 dibujos (base 110) · 405 s
vina → fotos/vina.jpg · 2061 mil triángulos (+3 % sobre la base) · 432 dibujos (base 418) · 506 s
columna-lejos → fotos/columna-lejos.jpg · 2060 mil triángulos (+5 % sobre la base) · 329 dibujos (base 307) · 335 s
columna-subiendo → fotos/columna-subiendo.jpg · 1592 mil triángulos (+6 % sobre la base) · 158 dibujos (base 142) · 396 s
```
Nota de peso: el ligero aumento de triángulos (+3 % a +8 % respecto a la base de partida, +2 % a +4 % respecto a la primera vuelta) procede de los dientes de adobe de 45×9 cm en `rompe()`, del respaldo completo tras el poligonal que cierra los huecos negros y de las dovelas macizas del pozo tumbado. Queda pendiente la reducción de peso del paso 2.
