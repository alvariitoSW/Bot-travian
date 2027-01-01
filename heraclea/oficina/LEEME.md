# El taller: el edificio de HERACLEA
Se empieza viendo el edificio desde el mar: al tocarlo se baja a la plaza (el barco y los puestos de ChatGPT y Antigravity), de ahí al vestíbulo, con una puerta por tema, y a dos salas, la caída y la isla. Se anda tocando el suelo; al tocar una mesa, la cámara se acerca y su pantalla enseña el trabajo de verdad. Pensado para el móvil.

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
- Se anda en primera persona. `sala.js` (SALAS, PUESTOS, PUERTAS) dice dónde está cada mesa y cada puerta; `horno/oficina3d.py` la dibuja y la hornea. Es estrecha a propósito: en un móvil de pie las mesas se ven desde la puerta.
- Cada mesa es alguien de `mesas[0].gente` en `estado.json`: solo gente real, con fecha y con lo que hizo. La colección `cuadernos/<id>` de la base de datos manda sobre el archivo si trae `puesto` más nuevo.
- `cuaderno.js`: al acercarte, su tablón (imagen, estado y una frase); el cuaderno, si lo pides. El mismo cuaderno sirve para los temas del directorio.
- El directorio no está en este repositorio: lleva enlaces privados. Lo hace un guion aparte y se copia a la carpeta de salida (`directorio.json` y sus fotos). Sin él, el botón no sale.
- Un encargo lanzado desde el directorio llega a `charla` con `mesa` = tema, `parte`, `comprueba`, `no_tocar` y `archivos`.

## La fachada, la isla y el barco (31/12)
- `horno/oficina3d.py` hornea el vestíbulo y las salas, y `horno/fachada.py` la plaza y la fachada (`fuera.glb`; su luz, con `horno/fuera.py`).
- `maqueta.js`: un sitio de la isla en 3D sobre la mesa; al tocarlo dice qué parte es. Los modelos no están aquí: cuarto dato de `junta.sh`.
- `muestra.json`: las fotos de las tres ciudades que salen primero en la sala de la isla. `isla.py` las junta con lo demás; después, `node barco.mjs` pone la mesa del barco.
- **Quién lo hace:** al pedir, se elige Antigravity, ChatGPT o «Elige tú» (`elegido` en `charla`). En la isla y el barco va por delante Antigravity.
- `voz.js` y `barco-datos.js` son de Antigravity (rama `antigravity/barco-voz`). El botón de hablar no sale si solo se puede grabar sonido.
- Pruebas por mitades: `toca.cjs <salida> 1` y `2`.

## El tablón «Encargos» (`encargos.js`)
Qué tiene cada IA, cómo va, y lo último que ha cambiado en El taller. Los datos, en `encargos.json` (público: sin palabras del usuario). Si la página tiene base de datos, manda el documento `tablero/encargos`, que se cambia sin volver a poner la página. Estados: `cola` (con `turno`), `hace`, `entregado`, `puesto`, `vuelta`, `nota`, `frase`.

## Varios fallos, ejemplo y comparar
- `mesa.js`: «Otro fallo» guarda lo marcado y sigue; sale un solo pedido con `fallos:[{texto,senal,foto,cambio}]` (seis como mucho). «Ejemplo» adjunta una foto o un vídeo: del vídeo se guardan ocho fotos, en `ejemplo`. Nunca pasa al repositorio.
- `compara.js`: si el pedido tiene `camino.ver` (un archivo de `obras/`), su tablilla enseña lo que señaló al lado de lo nuevo. En el paso 5 pide «Así», «Casi» o «No, como estaba». Lo que no vale vuelve al paso 1 con lo que falta en `camino.vueltas`.
- Al entregar: `camino.segs` dice en qué segundo del vídeo nuevo está cada fallo; `camino.antes`, el archivo de antes si no había foto.
- Prueba: `node prueba/varios.cjs <carpeta> [fotos]`.

## El guía
`guia.js`: «Pregúntame» busca salas, trabajadores, páginas, pedidos y lo que espera al usuario, sin gastar uso de Claude. Solo pregunta a Claude si no es buscar o no hay nada. Lo que aún no tiene sala está en `SIN`: quitarlo de ahí cuando la tenga. Prueba: `node prueba/guia.cjs <carpeta> [fotos]`.
Una mesa con `visor` y `entra` saca un botón para entrar andando; lo señalado dentro guarda la cámara, para volver al mismo punto.

## Informes de las entregas

«Tus pedidos» ofrece el informe más reciente y su historial. Cada ficha se enlaza por el identificador de su relevo. Se aceptan las formas codex-123, codex/123 y chatgpt/123. El enlace interno #informe=codex-123 abre esa ficha si el alojamiento transmite el fragmento al documento. En un iframe que no lo transmita se entra por «Tus pedidos». La vista no escribe en la base de datos ni llama a un modelo.

La oficina normal funciona sin informes. Solo en la edición privada, después de junta.sh y fuera de cualquier repositorio, ejecutar `python3 prepara-informes.py SALIDA CARPETA_DEL_INFORME [OTRA_CARPETA ...]`. Seleccionar solo entregas revisadas para mostrar al usuario. Nunca distribuir esa salida en una web pública. Cada carpeta se llama como el id y contiene informe.json y sus medios. El script reúne varios informes en obras/informes.json y copia solo los medios indicados en obras/informes/ID/. Preparar cada edición desde una salida limpia.

- Obligatorios en el JSON son id (codex, antigravity o claude, guion y tres cifras), fecha ISO con zona, titulo, resumen en primera persona, estado y detalle en texto llano. Para secciones en el detalle, usar títulos con ## y párrafos separados por una línea vacía.
- Opcionales son pendiente, pregunta, video (mp4 o webm), medidas (filas de tres textos para el concepto, antes y después) y pares (lista de objetos con instante, texto, antes y despues). Cada foto se indica por su nombre local jpg, webp o png. Nombres de medios en minúsculas sin rutas ni espacios. Sin enlaces ni datos personales.
- Probar con `node prueba/informes.cjs SALIDA` y `node prueba/pedidos.cjs SALIDA`. La primera usa el primer informe incorporado o un caso ficticio si no hay índice.

## Las plantas (31/12)

- `plantas.js`: alturas de fuera (`altura`), por dónde se pasa (`tapa`), la puerta de cada departamento (`DEP`) y lo que se añade a la fachada: escaleras de los lados, alfombra, puertas y rellanos. Para dar puerta a otro tema: una línea en `DEP`.
- Las salas están debajo de las terrazas, con las mismas x y z. `LU.enAlto()` dice si estás arriba; al saltar a otro sitio hay que poner `LU.fija(true|false)`. Una ruta que pueda subir se pide con `LU.porLasPlantas(true)` justo antes.
- Se sale de una sala a la puerta de su planta. La barra de abajo solo existe con `?barra`, para las pruebas viejas.
- Prueba: `node prueba/plantas.cjs <carpeta> [fotos]`.

## El director de un departamento (31/12/2026)
`director.js` pinta el cuaderno y el tablero de quien tenga `departamento` en `estado.json` (hoy, Pericles, de Movimientos). Lee `departamentos.json` (contrato, partes, vuelta por el cuerpo, acuerdo) y `encargos.json`; calcula lo siguiente y los atascos. No llama a Claude. Lo que decide el usuario va a `tablero/dir-<departamento>`; la vuelta sale como un solo pedido en `charla`. Para otro departamento: otra entrada en `departamentos.json` y esa línea en la ficha de su director. Si una parte cambia de estado, se cambia ahí. Prueba: `node prueba/director.cjs <salida>`.

## El vigía, Presidencia y la escalera de en medio (31/12/2026)
- `cartero.js`: al mandar un pedido se avisa a Claude con el conector de quien mira (`fire_trigger`), y él escribe el encargo a quien toca. Qué tarea se avisa está en `tablero/vigia`. El aviso va sin texto: con texto, Claude lo rechaza. Quien despierta mira todos los pedidos sin repartir. Si no sale, el pedido queda guardado y la ficha dice por qué.
- `pedidos.js`: la pantalla de la sala es una pared de cinco columnas que se toca; un pedido se abre en la pantalla grande de su sala con la ficha al lado (`#enc.lado`).
- `escalera.js`: del vestíbulo a Presidencia. Prueba de todo: `prueba/vigia.cjs`.

## «Para ti ahora» y decir qué tal desde el informe (31/12/2026, de Antigravity; juntado por Claude)
- `pedidos.js`: arriba de «Tus pedidos», una línea por cada cosa que espera algo del usuario (decir quién, «Adelante» o mirar lo entregado). Es la misma lista, no otra: lo que sale ahí no se repite debajo.
- `informes.js`: cada entrega se ve en su informe. Las fotos se comparan con cortinilla, y al tocar la de ahora se pone una chincheta. Al pie, «Así está bien» o «Pedir este cambio», escrito o hablado (`voz.js`), con el punto y el segundo. El cambio sale solo a la misma IA (`TR.juicio`, en `traer.js`).
- `compara.js`: cortinilla para parejas de fotos, y «Marcar segundo» y «Hablar» en «Casi».
- No se trajo la lectura en directo de `VER.md` (dentro de Claude una página no puede abrir GitHub) ni «Al buzón» (el usuario no quiere ver GitHub). Quien entrega sigue dejando su `VER.md`: de ahí sale el informe.
- **Recibido, empezado y terminado** (1/1/2027): cada encargo lleva esas tres horas (`recibido`, `empezado`, `terminado`). Las saca `relevos/al-dia.mjs` del repositorio privado, de lo que cada IA deja escrito. El taller se pone al día solo, una vez por hora como mucho, con la página a la vista, si alguien tiene algo entre manos y solo después de que un toque del usuario haya salido bien (`solo` en `cartero.js`; prueba, `prueba/solo.mjs`). El motivo del último fallo queda en `tablero/salida`; al abrir, `tablero/aviso` dice si aquí puede salir.
- `solo` en un pedido (`codex`, `antigravity` o `claude`): lo ha reservado el usuario para esa IA. No se ofrece a otra, ni en pausa.
- La página admite 512 archivos y va llena: antes de añadir uno, junta o quita otro.
- Prueba: `node prueba/bandeja.cjs <salida> [fotos]`.

## Pegar lo que contestó otra IA
Cada tema tiene «Lo que te han contestado» (`respuestas.js`): el usuario pega la respuesta, toca de quién es y se guarda en `tablero/resp-<tema>`. El cartero la lleva a `respuestas/<tema>.md` del repositorio privado y le pone `recogida`. Prueba: `node prueba/respuestas.cjs <carpeta>`.

## Pantalla completa
`grande.js` abre cualquier vídeo o foto en grande. Un vídeo muy ancho (antes y ahora pegados) se parte por la mitad: de pie, uno encima del otro; tumbado, al lado. Prueba: `node prueba/grande.cjs <carpeta>`.
