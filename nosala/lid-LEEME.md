# La lid: la lucha desde los ojos

Una escena corta en primera persona: duelo por la rendija del casco, mazazo, negro, despertar en el barro, la mano de un compañero, recoger las armas y segundo duelo. No pasa el juego entero a primera persona.

**Para verla.** `lid-prueba.html` es el banco (sin mandos; `C.salta('duelo')`, `av(segundos)`, `foto()`). La página suelta para jugarla se hace con `node nosala/lid-empaqueta.mjs <node_modules> <carpeta>`.

**Qué hay en cada hoja**

| Hoja | Qué lleva |
|---|---|
| `cap-lid.js` | la escena, fase a fase, y la cámara |
| `filo.js` | las reglas: distancia, aviso, golpe, guardia, aguante. Un solo `filo.js` para todo el juego |
| `lid-rival.js` | los hombres: posturas, golpes, cómo encajan y caen |
| `lid-brazos.js` | tus brazos y tus manos |
| `lid-vista.js`, `lid-ojo.js` | la cabeza; la lente, el casco y el mareo |
| `lid-hierro.js`, `lid-campo.js`, `lid-fondo.js`, `lid-salpica.js`, `lid-oye.js` | armas, playa, gente lejos, barro y sangre, sonido |

**Trampas que ya costaron tiempo**

- La muñeca se mide con el eje del antebrazo **visto desde la mano**. Medida al revés da ángulos falsos. El tope está en `dobla()` (`lid-brazos.js`).
- Si dos cuerpos se atraviesan, no se tocan las distancias de `filo.js`: el jugador deja de llegar y empieza a perder. Se aparta solo el cuerpo dibujado (`R.ap`).
- Todo material propio debe llevar `<tonemapping_fragment>`. `prepara()` lo compila todo en la carga y no debe tocar las luces, o se compila dos veces.
- Al grabar, `M.dibuja(dt, …)` tiene que recibir el tiempo real entre cuadros, o el desenfoque sale exagerado.

**Pruebas:** `test/nosala-filo.test.mjs` (reglas, con jugadores automáticos) y `test/nosala-lid.test.mjs` (la escena entera).

**Sonidos y movimientos:** de quién son, en `horno/lid/sonido/FUENTES.md` y en los créditos de la página.
