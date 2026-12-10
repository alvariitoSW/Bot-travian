# Parte · UNA-3 «Mandar como en la colina» (carril B del motor único)

**Sesión**: hilo del proyecto «Mandar tropas como en la colina» (Opus), 10/12/2026 · **Rama**: `claude/una-3-mando`, desde `ob-p1-muro-hoplitas` daec175.
**Sirve a**: OBJETIVOS → Corazón («una sola batalla»); spec `gobierno/specs/UNA-BATALLA.md`, escenas E2–E8, CA7–CA15.
**Archivos**: `js/simulador.js`, `js/ui-mando.js` (entrada, flechas, rótulos, menú; sin tocar `movimiento()` ni `pintarFiguras()`), `test/una3-mando.test.mjs`, `test/una3-pantalla.mjs`.

## Qué hay
- **3a · Tocar y tocar** (CA7, CA8): tocas un manípulo tuyo («Hastati I: toca dónde ir») y luego el campo: marchan allí. Tocas un enemigo: cargan. Volver a tocar el elegido lo suelta. Arrastrar sigue valiendo.
  Flechas en el suelo que se quedan mientras dura la orden: dorada marchar, roja cargar, verde rehacerse, azul pálida retirada. De lejos, más gruesas.
- **3b · Después…** (CA9–CA11): botón «Después…» en la ficha o dedo quieto medio segundo. Tres opciones fijas: «Cuando acabes, ve allí», «Si resisten, apoya este flanco», «Si flaquean, retírate aquí». Luego un toque en el campo o en un enemigo. Hasta 3 por manípulo; se ven punteadas, cada una desde el final de la anterior. Arranca sola al acabar la anterior (≤ 2 s) y lo dice: «Hastati I: apoyan el flanco izquierdo». «Si resisten» no arranca si dudan y dice por qué. «Si flaquean» queda armada y salta en cuanto dudan, aunque luchen. Una orden nueva borra lo pendiente.
- **3c · Moral y huidos** (CA13–CA15): bajo el estandarte, «Moral 53 · muchas bajas» al bajar del 60 % (motivos: le pillan el flanco, cae el de al lado, huyen los suyos cerca, cansancio, muchas bajas, el rival empuja más, les llueven proyectiles). Los que huyen dicen «Huye · tócalos»; los tocas, tocas un sitio y corren allí («Se rehacen allí», flecha verde). Si nadie les persigue 6 s, se rehacen: vuelven en duda con moral 40, techo 85 y suben despacio («Rehechos · moral 43»). Al mandarlos: «Hastati I vuelven a la línea».

## Decisiones (delegado, la recomendada)
- Motivos: la tabla del simulador copia las palabras de P-ING1 (`js/batalla/viva.js` es un módulo ES y el simulador corre en Node con `require`). «Cae su centurión» no existe a la escala del manípulo: queda para UNA-4.
- La moral cuenta igual que antes: solo se apunta de dónde sale (mismas sumas, mismo orden). Las 22 pruebas del simulador dan lo mismo.
- CA13 «se rehace en ≤ 20 s»: se mide desde que llegan al sitio (6 s); la carrera depende de la distancia.
- Estilos de UNA-3 dentro de `ui-mando.js` (no se toca `css/mando.css`).

## Pruebas
- `node test/una3-mando.test.mjs` → 13 bien. `node test/simulador.test.mjs` → 22 bien. `node test/es2-mando.test.mjs` → 9 bien.
- `node gobierno/juez-area.mjs batallas --rapido` → APTO (26 pruebas).
- `node test/una3-pantalla.mjs` → APTO a 390×844 y 844×390, sin errores de consola. Capturas `gobierno/capturas-tarea/UNA-03…08-{v,h}.jpg`.

## Falta (pases)
- **Unir con el carril A** (combate y hoplita del muro, en el PC). Sin choques esperados: A toca `soldado.js`, `lucha.js`, `movimiento()` y `pintarFiguras()`; B no.
- **Examen ajeno** (CA30, D14) antes de enseñarlo como terminado. CA12 (5 órdenes sin solapes) y CA16 (sonido) sin medir aquí.
- Sonido de la orden encadenada y del rehacerse: pase a `sonido` (los sucesos nuevos son `encadena`, `cola-no`, `rehecho`, `vuelven`).

## Gasto
Una sesión, aproximado ~3 M (presupuesto UNA-3: 10,5 M, tope 21). `gasto.mjs` no se pasó en la nube.
