# PN1 (PL10 parte I) · Motor de la Politeia nueva: tiempo, vida, sucesión y crisis

Manda `estudios/POLITEIA-objetivo-final.md`; desarrolla `estudios/PL9-diseno.md` v2 (§2.2, §2.4, §2.6, §2.7, §6, §7).
Lógica pura (Node), sin pantalla. Las 11 derrotas completas, los 10 finales y la crónica bonita son **PN2**; aquí solo
las derrotas que nacen del tiempo, la vida y las crisis, y un final mínimo («llegas a 479»).

## Archivos (área `polis`)
- `js/politeia-motor-datos.js` — datos sin lógica: calendario de la época, personas reales e inventadas, crisis, acciones,
  hilos (sucesos encadenados). Cada pieza de época con `etiqueta` (`histórico` | `probable` | `licencia de juego`) y `fuente`.
- `js/politeia-motor.js` — reglas. Patrón UMD como `js/politeia.js` (`module.exports` en Node, `root.POLITEIA_MOTOR` en navegador).
- `test/politeia-motor.test.mjs` — bots que juegan épocas enteras. Lo lanza `test/politeia-epoca.test.mjs` al final
  (el juez del área solo corre ese; pase al vigía para añadirlo a `areas.json`).
- El motor viejo (`js/politeia.js`) no se toca: sigue sirviendo a la pantalla actual hasta PN3.

## Estado M (solo JSON; azar con semilla en `M.rng`, mulberry32; nunca `Math.random`)
`{ v, rng, epoca, paso, anio, estacion, ratos, ciudad, bandos, personas, gobernante, casa, crisis, hilos, cronica, fin, foto, cuenta }`
- `paso`: índice en el calendario (0..11 jugadas; 12 = cierre de época). `anio` negativo (a.C.). `estacion` de
  `primavera | verano | otoño | invierno`. `ratos`: lo que queda de la estación (empieza en 4).
- `ciudad`: `grano`, `plata`, `concordia`, `piedad` (0–100 salvo plata ≥ cualquier entero).
- `bandos`: `llanura`, `costa`, `montana` → `{ apoyo 0–100, jefe: idPersona|null }`.
- `personas[]`: `{ id, nombre, nacio, murio (null si vive), casa, bando, real, etiqueta, fuente, enfermo, preparado
  (0–3: casado, educado, presentado), apariciones }`. Las reales tienen además `muerteHist` (año).
- `gobernante`: id; `casa`: id de tu casa (empieza `codro`, Solón).
- `crisis[]`: `{ tipo, nivel 1–3, aviso, desde }`. Tipos: `hambre`, `deudas`, `guerra`, `revuelta`, `peste`.
- `hilos[]`: `{ id, paso, espera }` (ganchos de RD11). `cronica[]`: `{ anio, estacion, tipo, texto, quien }`.
- `fin`: `null | { clase: 'derrota'|'final', id, texto, anio }`. `foto`: el estado al empezar la estación (texto JSON,
  sin la propia foto) para «Volver al principio de la estación».

## API
`nueva({semilla})`, `acciones(M)`, `jugar(M, id)`, `cerrar(M)`, `repetir(M)`, `resumen(M)`, `firma(M)`, `edad(M, idPersona)`.
- `acciones` → `[{ id, lugar, texto, coste }]` posibles ahora. Nunca vacía mientras no haya `fin` (siempre está
  «Volver a casa y cerrar la estación»). Lugares: asamblea, consejo, ágora, casas, santuario, casa, puerto, puerta.
- `jugar` gasta 1 rato; con 0 ratos cierra sola. `cerrar` resuelve la estación y salta al siguiente paso del calendario.

## Reglas
**Tiempo.** 12 estaciones jugadas (tabla de PL9 §2.2: 594 pri, 594 ver, 590, 561, 546, 514, 508, 506, 490, 483, 480 ver,
480 oto) y cierre en 479. Entre una y otra **salta** el tiempo los años del calendario; cada salto deja una línea de crónica.
Estación manda: verano y otoño se navega; en invierno el puerto está cerrado (Hesíodo, *Trabajos* 618–694). Otoño cosecha
(+grano); invierno consume más grano.

**Envejecer y enfermar.** Riesgo por año saltado (al menos 1 por estación): a partir de 60 años, enfermar
`0,03 + 0,012·(edad−60)`; enfermo, morir `0,12 + 0,01·(edad−60)`; sano cualquiera edad, morir `0,004`. Peste activa
dobla los riesgos. Santuario («ofrenda por la salud») cura con probabilidad. Las personas reales que no gobiernas mueren
en su `muerteHist` (licencia de juego: la historia sigue su curso si tú no la tuerces). El real que gobiernas no muere en su `muerteHist`, sino por las reglas de edad (licencia de juego: tus actos tuercen la historia).

**Sucesión.** Muere tu gobernante (o se retira, acción en casa con heredero listo): sigue la partida.
1. Heredero de tu casa con `preparado ≥ 2` y edad ≥ 20 → gobierna.
2. Si no, el jefe del bando que más te apoya (apoyo ≥ 50) → gobierna, y tu casa pasa a ser la suya. Primero los reales
   vivos de esa fecha (Pisístrato, Clístenes, Temístocles…), si no un inventado con etiqueta.
3. Si no hay → **derrota 11, tu casa se extingue**. Aviso: una estación antes, si el gobernante tiene ≥ 60 y nadie
   preparado, línea de crónica «la gente pregunta quién vendrá después».
Hijos: acción «Concertar una boda» (casas nobles) da un hijo inventado (nace ese año) y `preparado` 1; «Educar al
heredero» (casa) +1; «Presentar al heredero en la asamblea» (asamblea, edad ≥ 18) +1.

**Crisis.** Cada paso del calendario trae su crisis (594 deudas; Salamina guerra; 590 revuelta; 561 revuelta; 546
revuelta nivel 2; 514 revuelta; 508 guerra; 506 guerra; 490 guerra; 483 deudas o plata; 480 guerra nivel 2; 480 otoño
guerra nivel 3). Además, al cerrar: hambre si grano < 25; peste con baja probabilidad si piedad < 30.
Sin atender, la crisis sube un nivel al cerrar. **Nivel 3 sin resolver al cerrar = derrota** (aviso: al llegar a nivel 3
la crónica dice qué pasará). Derrotas: hambre → 6 hambre y despoblación; deudas → 3 golpe de un tirano; revuelta → 4
guerra civil si concordia < 25, si no 3 golpe; guerra → 5 conquista; peste → 9 sacrilegio o peste. Nunca se pierde en
la misma estación en que la crisis aparece por primera vez.
Atender una crisis (acción en su lugar, cuesta plata, grano o apoyo de un bando) baja 1 nivel; a nivel 0 se resuelve.
Plata < 0 al cerrar dos veces seguidas → derrota 7 bancarrota.

**Bandos y concordia.** Cada decisión gusta a uno y disgusta a otro (cancelar deudas: Montaña +, Llanura −). Concordia
baja si dos bandos están por debajo de 30. Asesinato (derrota 2): un bando con apoyo < 10 durante dos cierres.

**Final mínimo.** Llegar al cierre de 479 sin derrota → `fin = { clase:'final', id:'ciudad_libre' }` (PL9 §2.8 n.º 10).

**Repetir.** Tras derrota, `repetir(M)` devuelve el estado de la foto (misma estación) con el azar avanzado, para que no
salga lo mismo idéntico.

**Ganchos de historia (RD11).** `hilos`: 3 de ejemplo — el campesino endeudado inventado que vuelve (594 → hoplita en
490), Megacles rival que vuelve (594 → 561), el pariente Pisístrato (594 joven → 561). Cada paso: condición, línea
de crónica con `quien`, `apariciones++`. Se cuentan en el 3D en PN4/PN21c; aquí solo el motor.

## Bots y metas (`test/politeia-motor.test.mjs`, 200 semillas cada uno)
- **pasivo** (cierra cada estación sin hacer nada): **0 %** llega al final.
- **azar** (acción al azar, con su propio rng): **< 15 %** llega al final.
- **listo** (atiende la crisis de mayor nivel, prepara heredero, cuida al bando más bajo): entre **50 % y 85 %** llega al final
  sin repetir; con hasta 3 repeticiones por estación, **≥ 90 %**.
- Ninguna derrota pasa del **70 %** del total de derrotas del pasivo, del azar ni del listo; al menos **5 tipos** de derrota
  distintos entre los tres bots.
- Extinción (d11): le pasa al listo alguna vez, **< 10 %**.
- El listo pasa por una crisis de nivel 3 en **≥ 30 %** de partidas (sustos).
- Ningún bucle muerto: toda partida acaba en ≤ 200 llamadas; `acciones` nunca vacía sin `fin`.
- Cada gobernante muere o se retira al menos una vez en ≥ 95 % de las épocas completas (115 años).
- Mismo estado con misma semilla (`firma`); dos semillas cuentan crónicas distintas (criterio de oro).
- `JSON.parse(JSON.stringify(M))` sigue jugando igual a mitad de estación.
- Imprime una tabla: % final, derrotas por tipo, muertes y sucesiones por partida, estaciones medias, repeticiones, sustos.

Reglas añadidas en PN1-ajuste: cada paso del calendario elige su crisis entre varias (la histórica pesa doble); hasta 3 crisis
extra al azar por estación (`EXTRA`); mala cosecha al azar en otoño (`ESTACION.otoño.mala`); la deriva sale de `DERIVA`.

Todos los números son **provisionales** (se ajustan en datos, no las metas).
