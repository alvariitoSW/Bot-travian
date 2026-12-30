# Gestos nuevos del soldado (30/12/2026)

`gestos.json` + `gestos.bin`: 17 gestos, 71,6 s, 30 cuadros por segundo, 397 KB. Mismo formato que `mov.json/bin`, con los 21 huesos, sus nombres, su orden y su postura de reposo tal como están en d0d37e39. Van aparte: no tocan el banco actual. Base: Mesh2Motion (CC0, github.com/Mesh2Motion/mesh2motion-app), rehecho para este cuerpo: manos en la herramienta, pies clavados, peso y tiempos. Créditos en el juego: basta «Movimientos base: Mesh2Motion (CC0)».

| Gesto | Qué es | Claves |
|---|---|---|
| pie0 | 4 cuadros de pie | va el primero: un clip que empieza en el cuadro 0 no arranca en el visor |
| agarra → trepa → alza | coger la pared, trepar (se repite), subir encima | cada vuelta de trepa sube 1,041 m; alza baja su cero 1,94 m |
| cuelga | colgado del borde, con balanceo y cambio de mano | se repite |
| palo | trepar por un tronco o mástil | se repite |
| coge2, cogepeso, mesa | recoger del suelo, algo pesado, de una mesa | `golpe`: cuando la mano toca; `lleva`: desde y hasta cuándo lo carga |
| tala | hacha a dos manos contra un tronco | `golpes` 1,31 · 3,01 · 4,71 s |
| labra | azada | `golpes` 1,56 · 3,66 · 5,76 s |
| martilla | clavar una estaca sujetándola con la izquierda | `golpes` 1,25 · 2,46 · 3,81 s |
| planta | levantar un palo y clavarlo en su hoyo | `lleva`, `golpes` 4,28 · 4,93 s |
| ata | atar dos maderos, de rodillas | `golpes` (tirones) 4,78 · 5,58 s |
| siembra | echar semilla en la tierra | `golpe` 1,93 s |
| cuerda | tirar de una soga | se repite |
| jabalina | lanzar | `golpe`: sale de la mano |

## Campos
- `ini`, `n`: primer cuadro y cuántos. `fin`: duración. `sost`/`vuelta`: trozo que se repite, en segundos.
- `apoyo`: base64, un byte por cuadro. Bits 1, 2, 4, 8 = mano izquierda, mano derecha, pie izquierdo, pie derecho apoyados.
- `puno`: base64, dos bytes por cuadro (izquierda, derecha), de 0 abierta a 255 cerrada. Los dedos los pone el juego.
- `fijo`: `[[cuál, desde, hasta, x, y, z]…]`, dónde queda quieta cada mano o pie, en metros desde el cero del gesto.
- `y`: altura del cuerpo por cuadro en los gestos de pared. `sube`: lo que gana cada vuelta. `suelo_y`: el suelo respecto al cero. `roca`: distancia a la pared.
- `util`: la herramienta. `largo` del mango, `mano` que manda, `punta` en el golpe; `cruce` en ata; `hoyo` en planta.
- `queda`: 1 si al acabar se mantiene el último cuadro (cogepeso termina de pie con el peso en brazos).
- La cadera va en las siete columnas auxiliares, como en el banco actual, con velocidad cero: el gesto no desplaza al personaje.

Empiezan y acaban de pie (o en la pared, los de trepar).

## Comprobado y sin comprobar
- Medido: manos y pies clavados con menos de 1 cm de error casi siempre. Excepciones: la izquierda de martilla, 3,5 cm un instante; las manos de trepa, 3,5 cm.
- Visto en el visor con la luz y el soldado del juego, y revisado por otro. **No probado dentro del juego**, ni sobre cuestas ni con escudo.
- La cadena agarra → trepa → alza está pensada para una pared vertical con borde.
- Nadar en superficie ya existe en `tormenta.js`; no se ha rehecho.

## Taller
`taller/pule.py` los rehace: `HORNO=…/nosala/horno/cuerpo python3 pule.py abiertos sal/gestos`. `ve.html` es el visor (cómo cargar el banco aparte y encadenar gestos está en `M.sigue` y `M.cadena`; las herramientas de ejemplo, en `M.atrezo`). `film.cjs` graba. Sonidos: `tools/taller/sonidos/`.
