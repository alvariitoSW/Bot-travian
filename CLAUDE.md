# AQVILA — reglas del proyecto

Juego de estrategia para **móvil y offline** ambientado en Roma (280–146 a.C.): gestión de ciudades y campaña en un
mapa, más batallas tácticas en 3D que se pueden ver y dirigir. Es una PWA: HTML, CSS y JavaScript sin compilación.

Este archivo son las reglas vigentes, cortas a propósito. Lo pendiente vive en `gobierno/TABLERO.md` (tareas
aprobadas, por carriles) y `gobierno/BITACORA.md` (decisiones del usuario, lo que espera algo suyo y el encargo de la
próxima sesión). **Una sesión, una tarea**: al terminar se apunta en el tablero y se cierra.
Cómo se trabaja cada sesión: §7 (gobierno).

## 1. Cómo trabaja el usuario
- Es médico, no programador: explícale en lenguaje llano y enséñale **capturas**; juzga por lo que ve.
- Juega en el móvil: piensa en 390 px de ancho (y en horizontal para las batallas).
- Referencias de lo que quiere: batallas y mapa «tipo Total War», ciudad y economía «tipo Travian/Ikariam».
  Se toman **ideas**, nunca su código ni su arte.
- **Delegado (usuario, 05/12)**: no se le pregunta. Cada sesión decide con la opción recomendada, la apunta en su parte y sigue. Solo se le pregunta si una tarea va a pasar del doble de su presupuesto o si hay que quitar algo que él pidió.
- Lo que se le enseña va con capturas o un enlace que se abra en el móvil (usuario, 30/11).

## 2. Arquitectura (no reabrir sin preguntar)
- **Dos sistemas separados**: campaña/ciudad (`js/game.js`, `js/data.js`) y guerra (`js/battle.js`). La batalla recibe
  dos ejércitos y devuelve bajas; no sabe nada de economía.
- **La lógica no toca la pantalla**: `data.js`, `game.js` y `battle.js` corren también en Node (pruebas).
  Todo lo visual está en `js/ui.js` y `js/gfx/`.
- **Sin dependencias en ejecución** salvo three.js 0.170, copiado en `js/vendor/` para funcionar sin conexión.
- **Arte**: modelos, animaciones y texturas vienen del juego libre 0 A.D. (Wildfire Games, **CC BY-SA 3.0**), convertidos
  con `tools/`. Obliga a citar al autor y compartir ese arte con la misma licencia (`assets/*/LICENSE.txt`, README y menú).
  Arte nuevo: solo con licencia libre verificada y su crédito. Nada extraído de juegos comerciales.
- Guardado en `localStorage` (`aqvila-save-v1`); al añadir campos, migrarlos en `G.load`.

## 3. Mapa del código
| Archivo | Qué hace |
|---|---|
| `js/data.js` | Edificios, unidades, facciones, ciudades, rutas, hechos históricos |
| `js/registro.js` | Una ficha por pieza de `data.js`: arte (modelo, licencia) y fuente histórica con su dictamen. Sin números; casa por id. Juez: `node gobierno/fichas.mjs` |
| `js/game.js` | Economía, población, mercado, puerto, colas, marchas, IA enemiga, eventos, guardado |
| `js/battle.js` | Simulación de la batalla clásica (regimientos, moral, flanqueo). Aún da el carácter del rival y los planes de la maniobra; la batalla jugada es `js/guerra.js` |
| `js/gfx/units.js` | Unidades reales: animación horneada en textura de huesos, retratos |
| `js/gfx/statics.js`, `ground.js` | Edificios, barcos, árboles; suelo con texturas y agua |
| `js/gfx/map3d.js`, `city3d.js` | Mapa y ciudad en 3D. La batalla la pinta `js/ui-guerra.js` |
| `js/gfx/models.js` | Figuras sencillas de reserva si no cargan los modelos reales |
| `js/ui.js` | Paneles, modales, bucle principal |
| `tools/` | Conversión de arte de 0 A.D. (ver README) |

## 4. Cómo probar (obligatorio antes de dar algo por hecho)
- **Un solo comando: `node gobierno/jueces.mjs`**. Pasa la lógica, recorre el juego en un navegador a 390×844 y deja capturas
  e informe en `gobierno/capturas/`. Debe decir APTO. Solo lo pasa la sesión de subida; las demás, el juez de su área.
- **Memoria (JZ1)**: cada prueba guarda en `gobierno/jueces-cache.json` (va en el commit) la huella de los archivos que lee al dar
  APTO; si no cambió ninguno, no se repite. La lógica corre a la vez que el navegador y `sim.test.js` reparte sus campañas entre
  los núcleos. `--todo` repite todo (subida final de la 1.0); `--seguido`, en serie; `--rapido`, solo la lógica; `SIM_HILOS=1`, sim en serie.
- `node test/sim.test.js` — batallas, campaña completa con un bot, economía.
- A mano, para lo que el recorrido no cubre: servir con `python3 -m http.server` y conducir con Playwright a 390×844 (Chromium con
  `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`); esperar ~10 s a que carguen los modelos.
  Comprobar sin errores de consola: nueva partida, construir, reclutar, atacar una ciudad, dirigir la batalla, recargar
  sin red. **Mirar las capturas**: muchos fallos solo se ven (etiquetas, escala, colores).
- Trampas conocidas: un comentario `//` en una línea larga anula el resto; en plantillas de texto, `\/` se pierde;
  los contenedores de etiquetas usan `overflow: clip` (si no, el navegador los desplaza al tocar).
- Rendimiento en móvil real: el usuario lo probó el 13/11 y va fluido (aquí solo hay render por software; no está medido en cifras).

## 5. Git
- Rama de trabajo: `claude/roman-strategy-mobile-game-bx9oq2` (desde ella se publica el juego), salvo que la sesión
  asigne otra. Solo se sube una tarea terminada y con los jueces en APTO: lo que se sube, se publica.
- No crear PR salvo que el usuario lo pida.
- **Publicar** (usuario, 15/12): el juego es `main`. Lo que pasa todas las pruebas entra solo, sin esperar su «sí»; él quita
  después lo que no le guste. Máx. 2 trabajos abiertos; cada rama nace de `main` y vuelve en ≤ 2 días.
  Las ramas **no** tocan el número de caché de `sw.js` ni `js/novedades.js`: dejan sus frases en `gobierno/novedades/<rama>.txt`
  y `gobierno/publicar.mjs` (lo corre sola la Action «Pruebas y publicar» al llegar a main) pone número y novedades.
  Las pruebas pasan solas en GitHub Actions con cada subida (`.github/workflows/pruebas.yml`); el vigía diario
  (`vigia.yml`) avisa en la incidencia «Vigía diario» de ramas paradas, pruebas en rojo o más de 2 trabajos abiertos.

## 6. Redacción
Todo en español (interfaz, comentarios, documentos). Frases cortas. Los botones dicen lo que hacen.

## 7. Gobierno (cómo se trabaja cada sesión)
Guía de una página: `gobierno/LEEME.md`. Lo esencial:
- **Empezar**: skill `plan-socialista`. Aplica los pedidos del cuadro de mando, elige UNA tarea y la reparte según su
  tamaño: pequeña, el director solo; media o grande, agentes `constructor`, `verificador` y `revisor`.
- **Cerrar**: jueces APTO, mirar las capturas, tablero y bitácora al día, parte en `gobierno/partes/`, cuadro
  publicado, commit y push.
- **El usuario pide o decide algo**: skill `bitacora`. Nada entra al tablero sin su aprobación.
- **Arte**: skill `arte` y `node gobierno/arte.mjs` (peso, triángulos, licencias). Presupuesto en `gobierno/arte.json`.
- **Historia**: skill `historia`. Todo contenido de época lleva fuente y dictamen histórico; lo cambiado para poder
  jugar se marca como licencia de juego.
- **Vídeos y capturas de referencia que enseña el usuario** (usuario, 19/11): no se guardan en el repositorio (son de juegos
  comerciales y todo lo del repositorio se publica con el juego). Quien los reciba escribe su ficha de ideas en
  `gobierno/estudios/REF-batallas-referencias.md` antes de cerrar; quien diseñe batallas la lee primero y no le pide que repita.
- **Mirar fuera**: skills `ingenieria-reversa` (una mecánica de otro juego) y `radar` (arte libre, técnica, historia).
  Ideas sí; código y arte de juegos comerciales, nunca.
- **Contexto** (usuario, 30/11): ninguna conversación pasa del **45–50 % de contexto**. Al acercarse, la sesión deja un parte de relevo (estado, archivos, qué falta, gasto) y se cierra; sigue otra sesión nueva desde ese parte. Vale también para el vigía.
- **Gasto** (usuario 28/11, «vale»): cada tarea declara su presupuesto antes de empezar; su **tope es el doble**. Si va a pasarse, para y avisa al usuario, que decide si sigue. Se mide con `node gobierno/gasto.mjs` y se apunta en el parte. El director no construye.
  **Sin Fable** (usuario, 18/11: «hay que dejar de usar Fable 5.2»): dirige, diseña y construye **Opus**. Excepción (usuario, 25/11, «Fable diseña y construye»): AM1 y AM2 del mapa vivo, con gasto medido. La skill
  `ahorro` revisa los partes y propone recortes.
- **Objetivos finales** (usuario, 18/11): `gobierno/OBJETIVOS.md` manda sobre el tablero. Léela al empezar y di a qué línea
  sirve tu tarea; si no sirve a ninguna, no se hace. Lo empezado se termina; nada entra sin sacar otra.
- **Meta: la 1.0** (usuario, 17/11). Solo se trabaja en el Carril V del tablero, en orden. Nada nuevo entra; lo nuevo
  va a «Después de la 1.0» en la bitácora, o entra sacando otra. Sin concursos ni estudios hasta la 1.0.
- **Ministerios por área** (usuario, 23/11: mapa «A» y reglas para todas las sesiones; `gobierno/MINISTERIOS.md`): Cerebro
  (ramas Ciudades y Política), Corazón (Batallas y **Combate**: motor de lucha, físicas y soldados, usuario 24/11), Músculo
  (con el **Departamento de Arte de Mapas**: mapa vivo, Grecia y sus polis, recursos en el mapa, usuario 25/11), taller de Arte y **taller de Sonido** (director de sonido para todo
  el juego, usuario 23/11). Cada sesión carga la guía de su área
  (`ministerio-batallas`, `ministerio-combate`, `ministerio-cerebro`, `ministerio-musculo`, `arte-mapas`, `arte`, `sonido`), toca solo sus archivos (`gobierno/areas.json`),
  cierra con `node gobierno/juez-area.mjs <área>` y deja pases, ideas y preguntas en su parte. Tablero y bitácora: solo el
  vigía. Jueces completos: una vez, en la sesión de subida. Gasto: tope = el doble del presupuesto declarado, con aviso al usuario.
- **Seis departamentos de batalla** (usuario, 25/11, «Sí, los seis»; `MINISTERIOS.md` §4d): Jugabilidad y mando (`ministerio-batallas`),
  Motor de guerra (`ministerio-combate`), Animación (`ministerio-animacion`), Gráficos (`ministerio-graficos`), Arte de soldados (`arte`)
  y Sonido (`sonido`). Animación y Gráficos: juez de aspecto (`gobierno/juez-aspecto.mjs`, nota ≥ 8,5 y ficha de objetivo). Nada de batalla
  se enseña al usuario sin **examen de jugabilidad** de una sesión que no lo construyó.
- **Objetivos finales** (usuario, 04/12): toda tarea grande se define antes con `gobierno/plantillas/objetivo-final.md` (escenas, criterios Dado/Cuando/Entonces con captura, «Esto NO vale», rúbrica 4/6/8/10) en `gobierno/specs/<ID>.md`; la sesión recibe el bloque «Encargo» de su spec.
- **Cuadro de mando** (Artifact para el móvil del usuario): dirección en `gobierno/cuadro.json`; skill `cuadro-de-mando`.
