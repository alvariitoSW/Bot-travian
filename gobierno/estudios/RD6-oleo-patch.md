# RD6 · «Oil paint» de patch.gg, a fondo (02/12/2026)

**Pedido** (usuario, 02/12, literal): «Estudia esto y dale los permisos necesarios a la sesión que vas a abrir para mirar bien
esta página: https://patch.gg/blendi/oil-paint». Estudio, no construcción: nada entra en `js/`, `assets/` ni el juego.
Sirve a la línea de **arte y mundo** de `OBJETIVOS.md` (aspecto pintado de Politeia y portada), para después de la 1.0.

## Qué es
Un pintor para three.js. No es un filtro: **cada cosa de la escena es una pincelada** («dab») pegada a un punto del mundo y
orientada en una dirección del mundo, así la pintura no «baila» al mover la cámara. Cada objeto recibe tres mezclas de color
(luz, medio tono, sombra) y una dirección de trazo. El pincel son 8 marcas hechas por código; la sombra del mundo quieto se
calcula una vez; lo lejano se pinta con menos pinceladas, más grandes. Dos demostraciones: cresta nevada con aurora y bosque
de otoño, con un caminante. Su README lo dice: «It is a starting point, not a filter. You can't lay it over a finished game».

- Repositorio: `git clone https://git.patch.gg/blendi/oil-paint.git` (funciona). Commit leído: `804c65f` (Release 1.1.3, 11/11/2026).
- Código: 78 archivos. El pintor (`src/oilpaint/`) son 8 archivos, **36 KB**; con el kit de «cosas hechas» (`src/night/kit.js`)
  y `src/world/noise.js`, **56 KB (18 KB comprimido)**. El resto son las dos escenas, el caminante y Rapier (4,3 MB, física).
- Hecho para **three 0.186.1** y solo **WebGL2** (no WebGPU). Sus límites: casi todo opaco (sin cristal), ignora las texturas
  de los modelos (el color sale de las paletas), cada escena es una hora fija del día.
- Su medida: «about 4.5 ms a frame … Measured only on an RTX 4090 at 1080p». **No lo midió en móvil.** Tiene `?quality=low`.

## Licencia (de sus archivos)
- `LICENSE`: **MIT**, «Copyright (c) 2026 Patch». Obliga a **conservar ese aviso** en copias del código. Nada más.
- `LICENCE-NOTES.md`: «Code MIT. Art CC0 1.0. Checked 2026-11-11.» El pintor, las escenas y el kit: MIT, «what it draws CC0».
- El caminante (`starter-man.glb`, MakeHuman) y sus animaciones (Quaternius): **CC0**. Rapier: Apache-2.0 (no nos hace falta).
- **Ojo**: `lib/patch-block.js` es «Patch's, shipped with every block», **sin licencia libre declarada**: no se usa.
- Para AQVILA: el código MIT es compatible (three también es MIT). Pintar con él nuestros modelos de 0 A.D. o de Meshy
  (CC BY-SA 3.0) **no cambia** su licencia: el resultado sigue siendo derivado CC BY-SA y lleva el mismo crédito que hoy.

## Qué se probó
1. **La demo en vivo** (Chromium con SwiftShader, render por software) a 390×844 y 844×390. Sin errores de consola ni peticiones
   bloqueadas. **0,4–0,5 cuadros/s** por software (no dice nada del móvil). Carga ~10 s; tras 25 s ya pinta.
   Capturas: `gobierno/capturas-tarea/RD6-demo-aurora-v.jpg`, `RD6-demo-aurora-h.jpg`, `RD6-demo-bosque-h.jpg`.
   El botón «Autumn wood» no llegó a pulsarse en vertical (la página iba a 0,4 cuadros/s); en horizontal sí.
2. **Con nuestra three 0.170** (`js/vendor/`): **funciona**. Página suelta (`gobierno/estudios/rd6/prueba-templo-oleo.html`;
   necesita al lado `src/oilpaint/`, `src/night/kit.js` y `src/world/noise.js` del repositorio clonado, y los dos `.glb`).
   - Escena: el templo y el bouleuterion griegos de Meshy (`assets/edificios-griegos/`) sobre un suelo de tierra y hierba.
   - Cada cara del modelo toma el color medio de su textura, agrupado en 24 paletas; el kit pone la «base» y encima pinceladas
     verticales. **101.496 pinceladas**; carga en 0,7 s; ~300 ms por cuadro por software (3 cuadros/s).
   - **Un tropiezo con 0.170**: la sombra que sigue al caminante tiene que dibujarse una vez antes del primer cuadro; si no, el
     navegador rechaza el dibujo («Mismatch between texture format and sampler type») y la pantalla sale vacía. Se arregla
     llamando a `createShade(...).update(...)` una vez. Quedan avisos de ese tipo al dibujar la sombra la primera vez (inofensivos).
   - Antes/después: `gobierno/capturas-tarea/RD6-templo-antes-despues-v.jpg` y `-h.jpg`. Se lee como pintado; los colores
     salen apagados y la sombra del pórtico demasiado azul: es una prueba de una hora, sin paletas hechas a mano.
3. **Página para el móvil del usuario**, con la prueba en vivo y un contador de cuadros/s: https://claude.ai/artifact/XxpsexxTHCzRk9daQKYu18
   (los `.glb` van en base64 dentro de `.json` porque el visor no sirve `.glb`).

## Juicio para AQVILA
| Sitio | Veredicto | Por qué |
|---|---|---|
| **Láminas fijas** (fondos de Politeia, portada, `assets/laminas/`) | **Sí, después de la 1.0** | Se pinta una vez en el taller (Playwright, a 2×) y se guarda en webp. Cero gasto en el móvil. Es lo que más se parece a las escenas pintadas de `REF-politeia-arte.md` |
| Ciudad en vivo | Quizá, si la prueba va fluida en su móvil | Cada edificio necesita paletas hechas a mano; 50–100 mil pinceladas por vista; mucho «sobredibujo» (capas encima de capas), que es lo que más cuesta a la tarjeta de un móvil |
| Mapa de campaña | No ahora | Grande; el suelo habría que rehacerlo con su `groundRings` (alturas y mapa de terrenos propios) |
| Batalla | No | 1.000–2.000 soldados × cientos de pinceladas cada uno, cada cuadro movidas a mano en JavaScript (`pinDabs.update`) |

- **Encaje con 0 A.D.**: choca si se mezclan. Una escena entera pintada sí funciona (lámina o Politeia); un edificio pintado
  junto a soldados con textura, no.
- **Peso**: 18 KB comprimido; ridículo. El coste es de dibujo, no de descarga.
- **Móvil**: sin medir. Por eso la página lleva la prueba en vivo con el contador.

## Plan (si el usuario dice A1)
1. **Pincel de taller** (después de la 1.0, ≈ 0,8 M): `tools/oleo/` con el pintor (MIT, aviso incluido) y una página de taller
   que pinte una escena nuestra (ágora, puerto, ciudad griega) a 2× y la guarde en webp. Paletas hechas a mano por material.
2. **Una lámina de prueba** (≈ 0,4 M): repintar una de las escenas de Politeia; el usuario compara con la actual. Arte nuestro
   derivado de CC BY-SA: hereda la licencia y su crédito.
3. **Solo si el usuario lo pide y su móvil da ≥ 30 cuadros/s en la prueba** (≈ 1,5 M): un fondo vivo en un lugar de Politeia.

## Preguntas
- **(A)** ¿Para qué lo queremos? **A1 [recomendado]**: pincel de taller para láminas fijas, después de la 1.0. A2: ciudad o
  Politeia en vivo, si la prueba en su móvil va fluida. A3: nada.
- **(B)** ¿Cuántos cuadros/s da la prueba en su móvil, en «Antes» y en «Al óleo»? **[recomendado]** probarlo ahora: decide
  entre A1 y A2.

## Red
Todo lo necesario estaba abierto: `patch.gg`, `cdn.patch.gg`, `git.patch.gg`, `01a1c846540d77d9862c2911c05bbae2-production.patchusercontent.com`.
Ninguna petición bloqueada en la demo.
