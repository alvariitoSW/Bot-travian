# AQVILA — reglas del proyecto

Juego de estrategia **para ordenador primero** (el móvil, después) ambientado en la Antigüedad, 280–146 a.C.: batallas en 3D que se
ven y se mandan, ciudad, política de Roma y de Grecia, y campaña. HTML, CSS y JavaScript sin compilación; se instala y va sin conexión.

**Esta es la única página de reglas** (usuario, 22/12: una meta, tres papeles, un vídeo, una página). Si otro documento, una skill o
un parte dice otra cosa, manda esta. `gobierno/TABLERO.md`, `BITACORA.md`, `MINISTERIOS.md`, `METODO.md`, `LEEME.md`, `OBJETIVOS.md`
y `VIGIA.md` son **archivo**: se consultan si hace falta, no se leen al empezar ni se actualizan.

## 1. La meta de ahora
**20 segundos de lucha creíble**: un manípulo contra otro, vistos de cerca (usuario, 22/12: «Sí, primero la lucha»).
Ciudad, mapa, multijugador y arte esperan. No se añade ninguna batalla ni modo nuevo hasta que a él le guste esta escena.

| Paso | Qué | Está hecho cuando |
|---|---|---|
| **1. En marcha** | Quien cae, cae de un golpe. Todo hombre de primera fila tiene rival. Sin la ola que mece el bloque | 95 de cada 100 muertes con golpe visible; primera fila sin rival, menos del 5 % del tiempo; el usuario lo ve y le gusta |
| 2 | Animaciones de ataque y defensa en pareja, por arma. Brazos y piernas por separado | En 20 s no se nota el mismo gesto repetido |
| 3 | Una sola verdad: el motor hombre a hombre (`js/batalla/motor.js`) en las zonas de choque; «Resolver» con las mismas reglas | Se ve quién va ganando sin mirar números |
| 4 | El juego del general: terreno, carga, flancos, sonido. Heraclea, Ásculo y Cinoscéfalas muy cuidadas; caballos y elefantes al sistema nuevo | El usuario pierde Heraclea, entiende por qué y quiere repetirla |
| 5 | Unirlo con la campaña y la política; piezas como mods | Una derrota cambia la política, y al revés |

## 2. Quién hace qué
- **Constructor** de la batalla: uno solo, en el PC del usuario. Nadie más edita esa carpeta a la vez, tampoco ChatGPT ni una sesión suelta.
- **Examinador**: alguien que no lo ha construido. Mide y mira el vídeo antes de que llegue al usuario.
- **Coordinador**: ordena. No abre un trabajo nuevo con otro sin unir. No dice «publicado» sin comprobar la web.
- ChatGPT/Codex trabaja en **su propia copia y su propia rama** (`AGENTS.md`), y lo suyo entra por la misma puerta.

## 3. Cómo se le enseña al usuario
- Es médico, no programador: español llano, frases cortas. Juzga por lo que ve.
- **Un vídeo corto cada dos o tres días.** Empieza ya en la acción, sin pantalla de carga, a velocidad normal y con la cámara donde se
  vea lo que se quiere juzgar. Quien lo graba mira los fotogramas antes de enviarlo. Sin vídeo, no hay avance.
- No se le pregunta lo técnico ni lo que se puede deshacer. Sí se le pregunta para quitar algo que él pidió o para cambiar la web pública.
- Se mide lo que él ve (¿a ese hombre lo ha matado alguien?), no milímetros ni notas de aspecto.

## 4. Arquitectura
- **Sistemas separados**: campaña y ciudad (`js/game.js`, `js/data.js`) y batalla (`js/simulador.js`). La batalla recibe dos ejércitos y
  devuelve bajas; no sabe de economía.
- **La lógica no toca la pantalla**: también corre en Node, para las pruebas. Lo visual está en `js/ui*.js` y `js/gfx/`.
- **Un solo motor de batalla.** Nada de maquetas ni motores nuevos aparte.
- **Sin dependencias** salvo three.js 0.170, copiado en `js/vendor/`.
- Guardado en `localStorage` (`aqvila-save-v1`); al añadir campos, migrarlos en `G.load`.

| Archivo | Qué hace |
|---|---|
| `js/simulador.js` | La batalla: unidades, órdenes, moral, bajas |
| `js/ui-mando.js` | La batalla en pantalla: coloca a los hombres, cámara y mando |
| `js/gfx/lucha.js` | Parejas y golpes de la primera fila |
| `js/gfx/movimientos.js`, `soldado.js` | Gestos y modelo del soldado |
| `js/batalla/motor.js`, `duelo.js`, `tropas.js` | Motor hombre a hombre, donde el golpe mata de verdad |
| `js/data.js`, `js/registro.js` | Datos del juego; ficha de arte y fuente histórica de cada pieza |
| `js/game.js`, `js/ui.js` | Campaña, ciudad y guardado; paneles y menús |
| `js/gfx/map3d.js`, `city3d.js` | Mapa y ciudad en 3D |

## 5. Pruebas: dos clases
- **Las de reglas mandan**: `node gobierno/jueces.mjs --rapido` (unos 2 min). Si fallan, no entra.
- **Las de pantalla avisan**: `node gobierno/jueces.mjs`. En GitHub no hay tarjeta gráfica y fallan por lentitud, así que ahí no bloquean.
  Lo que cambie la pantalla se comprueba en el PC del usuario, sin nada pesado mientras juega, y mirando las capturas.
- No se desactiva ni se afloja una prueba para que salga verde.
- Trampas: un comentario `//` en una línea larga anula el resto; en plantillas de texto, `\/` se pierde.

## 6. Git y publicar
- El juego es **`main`**. Cada rama nace de `main` y vuelve en 2 días como mucho. Máximo, 2 trabajos abiertos.
- Lo que pasa las pruebas de reglas entra solo; el usuario quita después lo que no le guste. Sin PR salvo que lo pida.
- La **web pública** sale de la rama `web`, que rehace sola la Action con `gobierno/web.mjs` si las reglas pasan. No se edita a mano.
  Archivo nuevo en la raíz que el juego necesite: añadirlo ahí.
- Las ramas no tocan el número de `sw.js` ni `js/novedades.js`: dejan sus frases en `gobierno/novedades/<rama>.txt`.
- **Nada se queda solo en un PC**: cada día se guarda copia. El repositorio es público: lo que el usuario no quiera publicar no se sube
  aquí, y su copia va a un sitio privado.
- Nunca `reset`, `clean` ni `checkout` encima de cambios sin guardar de otro.

## 7. Arte e historia
- Solo arte con licencia libre verificada y con su crédito (`assets/*/LICENSE.txt`). El de 0 A.D. es CC BY-SA 3.0: citar y compartir igual.
- Nada extraído de Rome II ni de otro juego comercial: se toman ideas. Sin imágenes nuevas de IA ni Meshy.
- Los vídeos de referencia de juegos comerciales no se guardan en el repositorio.
- Lo histórico lleva fuente; lo inventado para jugar se marca como licencia de juego.
- En la batalla normal no hay botones de duelo; eso es un modo aparte.

## 8. Redacción
Todo en español: interfaz, comentarios y documentos. Los botones dicen lo que hacen.
