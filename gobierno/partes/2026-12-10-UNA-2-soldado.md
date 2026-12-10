# Parte · UNA-2 soldado fino del muro en la batalla · relevo (10/12/2026)

**Rama**: `claude/una-2-soldado` (sale de `claude/una-1-combate`, f9215eaf). **Sirve a**: spec `specs/UNA-BATALLA.md`, paso 2 del plan «motor único».

## Hecho
- `yelmo.js`, `capa.js` y `manos.js` pasan de `gobierno/maquetas/muro/` a `js/gfx/` (el muro, `audita-yelmo.mjs`, `archivos.json` y `sw.js` apuntan allí).
- `js/gfx/soldado.js`: `cargarSoldado(nombre, paleta, { equipo: true })` pone a hoplitas y falangitas (tabla `EQUIPO`):
  - **manos**: agarre medido (`agarres`) metido en una copia propia de la textura de movimientos (falanges = muñeca · K; metacarpos = muñeca);
    los niveles sin dedos, con `cierraMalla`. El falangita usa `piel_mano`; si la izquierda está en el asta, cierra sobre ella (en su reposo no lo está: cierra como en la antilabé).
  - **yelmo corintio** (solo hoplita; el falangita ya trae el suyo, de su época): medido en el nivel fino; el yelmo viejo de los niveles 0 y 1 se anula (triángulos a un punto).
  - **capa** en los niveles 0 y 1, del color de las telas del bando.
  - Yelmo y capa son hijos de la malla de la tropa y comparten `instanceMatrix`, `aCuadro` y `aVar`: quien pinta no cambia nada. `tropa.mov(i, vL, vF)` mueve la capa al andar.
- `js/ui-mando.js`: pide `{ equipo: true }` y llama `tr.mov`. Las maquetas siguen sin equipo (no lo piden). `?equipo=0` lo apaga.

## Medido
- `node test/ob-p1-manos.test.mjs` APTO (el muro sigue igual tras mover los archivos); `audita-yelmo.mjs` APTO; `test/una3-mando.test.mjs` 13 bien; `test/sw-archivos.test.mjs` OK (añadidos también `lucha.js` y `politeia-ciudad.js`, que faltaban).
- FPS en la GPU del PC (Playwright, d3d11, 1280×720): de cerca sobre los hoplitas 15,9 → 19,2; falange 20,9 → 25 (ruido; no baja). +2 a 4 llamadas de dibujo. Sin errores de consola.

## Falta
- Lo que diga el usuario al verlo.
- La capa es un paño de 9×11 puntos: de cerca se lee algo plana.
- No se ha traído el agarre del dory por el tercio de atrás (`adelantaLanza`): cambia dónde va la lanza y podría tocar el duelo de `lucha.js`.
