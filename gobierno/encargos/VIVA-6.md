# Encargo · VIVA-6 · «La batalla viva» entra en el juego

Solo se abre si el usuario contesta (A) a la pregunta P1 de `gobierno/specs/BATALLA-VIVA.md` y VIVA-X ha pasado.
Primer mensaje de la sesión. Se pega entero, sin añadidos.

```
Eres la sesión VIVA-6 de AQVILA: la sesión de subida de «La batalla viva». Español llano. NO PREGUNTES AL USUARIO.
El usuario dijo (A) a P1: la batalla nueva entra ya en el juego, en Escaramuzas → «Muro hoplita», sin quitar nada.
Copia su «A» literal y con fecha como D nueva en gobierno/specs/BATALLA-VIVA.md (cambia D4).

LEE: CLAUDE.md (§4 y §5), de la spec «Qué verá el jugador», E12, CA28, CA30 y «Hecho quiere decir»; skills plan-socialista
(renovada) y ministerio-batallas. Mira cómo abre hoy el juego las pruebas a pie: `js/ui-escaramuza.js` (≈ líneas 218–226)
y «Bajar a pie» en `js/ui-mando.js`. Se hace igual: una entrada más, que abre `gobierno/maquetas/muro/?batalla=1`.

QUÉ TIENES QUE CONSEGUIR:
- Unir `ob-p1-muro-hoplitas` a la rama de trabajo `claude/roman-strategy-mobile-game-bx9oq2` (merge, sin forzar).
- Escaramuzas: una entrada «Muro hoplita» con su dibujo y una línea («Tu muro contra el de Argos. Tres minutos.»).
- Que funcione sin red: archivos nuevos en la caché de `sw.js` (motor, escena, sonidos, movimientos). Subir la versión.
- Licencias al día (`assets/*/LICENSE.txt`, README, menú): los movimientos de captura CMU y los sonidos.
- No se quita nada del juego. La batalla vieja sigue donde está.

PRUEBAS: `node gobierno/arte.mjs`, `node gobierno/fichas.mjs`, y **`node gobierno/jueces.mjs` completo: APTO** (45–75 min;
lánzalo una vez, en segundo plano, y mira las capturas). A mano con Playwright a 844×390: menú → Escaramuzas → «Muro
hoplita» → jugar hasta el veredicto → recargar sin red. 0 errores de consola. Captura `VIVA-12-juego.jpg` a 2×.

GASTO: presupuesto 2 M, tope 4 M. Al 45 % de contexto, parte de relevo y para.
NO TOCAS: tablero, bitácora, lista.json. Sin PR.
CIERRE: con jueces APTO, commit y push a la rama de trabajo y subida a main como las anteriores (mira el último commit
«Subir a main» y su parte). Parte gobierno/partes/<fecha>-VIVA-6.md; fila en «Convergencia»; aviso al vigía activo en 6
líneas con la versión subida y el camino en el juego. El vigía le pide al usuario la cifra del contador (CA28).
```
