# El taller: tres mesas, tres IA
Se anda tocando el suelo; al tocar una mesa, la cámara se acerca y su pantalla enseña el trabajo de verdad. Pensado para el móvil.

- **Lo que enseña cada mesa** está en `estado.json`, y sus fotos y vídeos en `obras/`. Estados: `marcha`, `entregado`, `nota` (espera su nota), `decide`, `parado`, `fallo`. `desde` es la hora de lo último que se sabe: pasados 20 minutos, `marcha` deja de decirse como cosa de ahora. Solo hechos comprobados, sin el final de la historia ni datos personales.
- **Preparar la página:** `sh junta.sh <carpeta con three 0.188 y esbuild> <salida>`. La salida se sirve tal cual; `pide.txt` dice qué datos del juego necesita.
- **Probarla:** `node prueba/toca.cjs <salida>` la recorre con el dedo en una pantalla de 390 × 780.
- **La sala** se cuece con `python horno/oficina3d.py 24 2048 <carpeta>` y luego `aligera.mjs` y `luz.py` de `../biblioteca/horno`. Comparte con la biblioteca la piedra (`sala.js`) y los cuerpos (`gente.js`).
- **Falta:** hablar en la mesa y señalar sobre el movimiento. Sin medir en un móvil de verdad.
