# Hoja del código, las pruebas y la publicación

Manda `CLAUDE.md`. Todo en español: interfaz, comentarios y documentos. Los botones dicen lo que hacen.

## Arquitectura
- **Sistemas separados**: campaña y ciudad (`js/game.js`, `js/data.js`) y batalla (`js/simulador.js`). La batalla recibe dos ejércitos y
  devuelve bajas; no sabe de economía.
- **La lógica no toca la pantalla**: también corre en Node, para las pruebas. Lo visual está en `js/ui*.js` y `js/gfx/`.
- **Un solo motor de batalla.** **Sin dependencias** salvo three.js 0.170, copiado en `js/vendor/`.
- Guardado en `localStorage` (`aqvila-save-v1`); al añadir campos, migrarlos en `G.load`.

| Archivo | Qué hace |
|---|---|
| `js/simulador.js` | La batalla: unidades, órdenes, moral, bajas |
| `js/ui-mando.js` | La batalla en pantalla: coloca a los hombres, cámara y mando |
| `js/gfx/lucha.js` | Parejas y golpes de la primera fila |
| `js/gfx/movimientos.js`, `js/gfx/soldado.js` | Gestos y modelo del soldado |
| `js/batalla/motor.js`, `js/batalla/duelo.js`, `js/batalla/tropas.js` | Motor hombre a hombre, donde el golpe mata de verdad |
| `js/data.js`, `js/registro.js` | Datos del juego; ficha de arte y fuente histórica de cada pieza |
| `js/game.js`, `js/ui.js` | Campaña, ciudad y guardado; paneles y menús |
| `js/gfx/map3d.js`, `js/gfx/city3d.js` | Mapa y ciudad en 3D |

## Pruebas: dos clases
- **Las de reglas mandan**: `node gobierno/jueces.mjs --rapido` (unos 2 min). Si fallan, no entra.
- **Las de pantalla avisan**: `node gobierno/jueces.mjs`. En GitHub y en la nube no hay tarjeta gráfica y fallan por lentitud, así que
  ahí no bloquean. Lo que cambie la pantalla se comprueba mirando capturas a 1366×768.
  Por partes: `--parte recorrido|guerra|polis|ordenador|logica` (así las lanza GitHub, una máquina cada una). «ordenador» recorre portada,
  batallas y campaña a 1366×768 (`gobierno/juez-ordenador.mjs`).
- La fluidez solo se mide en el ordenador del usuario, sin nada pesado mientras juega. En la nube se dice «no medido».
- No se desactiva ni se afloja una prueba para que salga verde.
- Trampas: un comentario `//` en una línea larga anula el resto; en plantillas de texto, `\/` se pierde.

## Git y publicar
- De dónde nace cada rama y cuándo vuelve a `main`: punto 7 de `CLAUDE.md`. Sin PR salvo que el usuario lo pida.
- La **web pública** sale de la rama `web`, que rehace la Action con `gobierno/web.mjs` si las reglas pasan. No se edita a mano. Un archivo
  nuevo en la raíz que el juego necesite se añade ahí. Qué rama se sirve y cuándo lo decide el usuario.
- Las ramas no tocan el número de `sw.js` ni `js/novedades.js`: dejan sus frases en `gobierno/novedades/<rama>.txt`.
- El repositorio es público: lo que el usuario no quiera publicar no se sube aquí; su copia va a un sitio privado.
