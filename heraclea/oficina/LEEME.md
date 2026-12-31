# El taller: cuatro mesas, tres IA
Se anda tocando el suelo; al tocar una mesa, la cámara se acerca y su pantalla enseña el trabajo de verdad. Pensado para el móvil.

- **Lo que enseña cada mesa** está en `estado.json`, y sus fotos y vídeos en `obras/`. Estados: `marcha`, `entregado`, `nota` (espera su nota), `decide`, `parado`, `fallo`. `desde` es la hora de lo último que se sabe: pasados 20 minutos, `marcha` deja de decirse como cosa de ahora. Solo hechos comprobados, sin el final de la historia ni datos personales.
- **Preparar la página:** `sh junta.sh <carpeta con three 0.188 y esbuild> <salida>`. La salida se sirve tal cual; `pide.txt` dice qué datos del juego necesita.
- **Probarla:** `node prueba/toca.cjs <salida>` la recorre con el dedo en una pantalla de 390 × 780.
- **La sala** se cuece con `python horno/oficina3d.py 24 2048 <carpeta>` y luego `aligera.mjs` y `luz.py` de `../biblioteca/horno`. Comparte con la biblioteca la piedra (`sala.js`) y los cuerpos (`gente.js`).
- **Falta:** medirlo en un móvil de verdad.
- **La isla:** `python3 isla.py <carpeta con isla.json>` pone sus fotos y su mesa en `estado.json`, y escribe el equipo para la base de datos.

## La hoja de la mesa (`mesa.js`)
Una frase y tres botones: «Me gusta», «Cambiar» y «Quién lo hace»; el resto, en «Más». Enseña una sola cosa cada vez.
- **Tocar** el vídeo o la foto lo para, deja un punto y abre «Cambiar» con opciones según `clase` de la mesa (`cuerpo` o `sitio`, listas en `IDEAS`). En las mesas con `visor`, también una parte del cuerpo en 3D. Tocar a quien está sentado abre «Quién lo hace».
- **Pedir** (`pide`): Claude parte lo pedido en tareas y elige quién las hace. Lo pequeño sale ya (`estado:'lanzado'`) y se deshace mientras nadie lo recoja; lo grande y lo que se prueba en 3D queda `propuesto` hasta «Adelante». `anulado` no se hace. Sin Claude, queda para `presidencia` y se reparte a mano.
- **El ayudante:** antes de encargar enseña «lo que he entendido», «como lo pediría un experto» y «por qué» (`tres` en la respuesta). Lo que sabe el experto de cada mesa es `oficio`, en `estado.json`. Una sola llamada por petición.
- **Afinar:** con el 3D abierto y una parte tocada salen sus mandos (`VAN`); «Que quede así» encarga los valores exactos (`ajustes`), sin pasar por Claude.
- Colecciones de la base de datos de la página: `charla` `{mesa, de, para[], haz, estado, texto, plan?:{frase, tamano, pasos:[{texto, para}]}, senal?, foto?, cambio?, a_quien?, cuando, encargo?:{<ia>:{estado:'recogido'|'hecho', cuando}}}`; `votos` `<mesa>-<id>`; `equipo` (los pasos de cada encargo; la mesa enseña el más reciente).
- Solo se recoge lo que está `lanzado`. Los encargos van al repositorio privado, `relevos/`.
- Claude contesta con `sample` (gasta el uso de quien abre la página). Solo habla, reparte y enseña cambios con los mandos del visor; no toca el juego.
- El visor en 3D va en `visor/`: tercer dato de `junta.sh`. Mensajes `taller-…` por `postMessage`.
- Cada entrada de `medios` puede llevar `cambio` `{id, titulo, antes, ahora, medido, estado, tareas}`: es lo que dice la hoja.
- Prueba: `prueba/habla.cjs <salida> [fotos]`, con respuestas de mentira.

## La sala de la caída y el directorio (31/12)
- Se anda en primera persona. `sala.js` (SALA) dice dónde está cada mesa; `horno/oficina3d.py` la dibuja y la hornea. Es estrecha a propósito: en un móvil de pie las mesas se ven desde la puerta.
- Cada mesa es alguien de `mesas[0].gente` en `estado.json`: solo gente real, con fecha y con lo que hizo. La colección `cuadernos/<id>` de la base de datos manda sobre el archivo si trae `puesto` más nuevo.
- `cuaderno.js`: al acercarte, su tablón (imagen, estado y una frase); el cuaderno, si lo pides. El mismo cuaderno sirve para los temas del directorio.
- El directorio no está en este repositorio: lleva enlaces privados. Lo hace un guion aparte y se copia a la carpeta de salida (`directorio.json` y sus fotos). Sin él, el botón no sale.
- Un encargo lanzado desde el directorio llega a `charla` con `mesa` = tema, `parte`, `comprueba`, `no_tocar` y `archivos`.
