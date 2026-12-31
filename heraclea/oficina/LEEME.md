# El taller: tres mesas, tres IA
Se anda tocando el suelo; al tocar una mesa, la cámara se acerca y su pantalla enseña el trabajo de verdad. Pensado para el móvil.

- **Lo que enseña cada mesa** está en `estado.json`, y sus fotos y vídeos en `obras/`. Estados: `marcha`, `entregado`, `nota` (espera su nota), `decide`, `parado`, `fallo`. `desde` es la hora de lo último que se sabe: pasados 20 minutos, `marcha` deja de decirse como cosa de ahora. Solo hechos comprobados, sin el final de la historia ni datos personales.
- **Preparar la página:** `sh junta.sh <carpeta con three 0.188 y esbuild> <salida>`. La salida se sirve tal cual; `pide.txt` dice qué datos del juego necesita.
- **Probarla:** `node prueba/toca.cjs <salida>` la recorre con el dedo en una pantalla de 390 × 780.
- **La sala** se cuece con `python horno/oficina3d.py 24 2048 <carpeta>` y luego `aligera.mjs` y `luz.py` de `../biblioteca/horno`. Comparte con la biblioteca la piedra (`sala.js`) y los cuerpos (`gente.js`).
- **Falta:** hablar en la mesa y señalar sobre el movimiento. Sin medir en un móvil de verdad.

## Hablar en las mesas
- `mesa.js`: la charla. Se guarda en la base de datos de la página, colección `charla`: `{mesa, de, para[], haz, texto, senal?, foto?, cuando, encargo:{codex|antigravity:{estado:'recogido'|'hecho', cuando}}}`. Los encargos los recoge Claude a mano, los deja en el repositorio privado y pone aquí `encargo`.
- Claude contesta con `sample` (gasta el uso de quien abre la página). Solo habla y enseña cambios con los mandos del visor; no toca el juego.
- El movimiento en 3D es un visor aparte, en `visor/`: es el tercer dato de `junta.sh`. Mensajes `taller-…` por `postMessage`.
- Prueba: `prueba/habla.cjs <salida> [fotos]`, con respuestas de mentira.
- El equipo de cada encargo: colección `equipo` de la misma base de datos (forma en `mesa.js`). Se cambia sin volver a subir la página y se ve al momento. La mesa enseña el más reciente.
- Las tareas de ChatGPT y Antigravity están en el repositorio privado, `relevos/`.
- Una obra con muchos cambios: cada entrada de `medios` puede llevar `desde`, `hasta` (segundos del vídeo) y `cambio` `{id, titulo, antes, ahora, medido, estado, tareas}`. La mesa los enseña en lista; de cada uno se dice si gusta (colección `votos`, `<mesa>-<id>`) y se reparten las tareas (van a `charla`, con `haz` y `cambio`).
