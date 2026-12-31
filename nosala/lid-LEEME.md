# La lid: la lucha desde los ojos

Una escena corta en primera persona: duelo por la rendija del casco, mazazo, negro, despertar en el barro, la mano de un compañero, recoger las armas y segundo duelo. No pasa el juego entero a primera persona.

**Para verla.** `lid-prueba.html` es el banco (sin mandos; `C.salta('duelo')`, `av(segundos)`, `foto()`). La página suelta para jugarla se hace con `node nosala/lid-empaqueta.mjs <node_modules> <carpeta>`.

**En el juego.** Se abre desde la portada, en «La lucha» (`lid` en `capitulos.js`). Va aparte: ni toca la partida ni va en la fila de capítulos. Su gente, sus armas y su lente se hacen antes de entrar (`piezas()`, el atrezo). En su ficha: `muda`, sin la música del juego; `ayuda`, sus teclas en la pausa; `exige` y `suelo`, cuándo baja la nitidez y hasta dónde.

**Qué hay en cada hoja**

| Hoja | Qué lleva |
|---|---|
| `cap-lid.js` | la escena, fase a fase, y la cámara |
| `filo.js` | las reglas: distancia, aviso, golpe, guardia, aguante. Un solo `filo.js` para todo el juego |
| `lid-rival.js` | los hombres: posturas, golpes, cómo encajan y caen |
| `lid-brazos.js` | tus brazos y tus manos |
| `lid-alza.js` | la mano que te levanta: el camino de tus ojos (CMU 23_01), las horas, el apretón, cómo se aparta él y lo que tira el barro |
| `lid-vista.js`, `lid-ojo.js` | la cabeza; la lente, el casco y el mareo |
| `lid-piel.js`, `lid-ropa.js`, `lid-pelo.js` | cuerpo, cara, ropa y pelo de la gente de la lucha, con sus datos `datos/lid-piel*`, `lid-ropa*` y `lid-pelo.webp`. No son los del protagonista: cada uno cambia por su lado |
| `lid-hierro.js`, `lid-campo.js`, `lid-fondo.js`, `lid-salpica.js`, `lid-oye.js` | armas, playa, gente lejos, barro y sangre, sonido |

**Trampas que ya costaron tiempo**

- El ropero se guarda en `M.armario`. Todo lo que vista a alguien en la lucha recibe `suyo`, no `M`; si no, el protagonista sale de la lucha con esta ropa puesta.
- La lucha se dibuja en un lienzo (`O.lienzo`), no en la pantalla: `cambio.js` prepara sus dibujantes para ese lienzo y guarda el aire (los trozos de niebla de three.js) de cada sitio.
- La muñeca se mide con el eje del antebrazo **visto desde la mano**. Medida al revés da ángulos falsos. El tope está en `dobla()` (`lid-brazos.js`).
- Si dos cuerpos se atraviesan, no se tocan las distancias de `filo.js`: el jugador deja de llegar y empieza a perder. Se aparta solo el cuerpo dibujado (`R.ap`).
- Todo material propio debe llevar `<tonemapping_fragment>`. `prepara()` lo compila todo en la carga y no debe tocar las luces, o se compila dos veces.
- Al grabar, `M.dibuja(dt, …)` tiene que recibir el tiempo real entre cuadros, o el desenfoque sale exagerado.
- Al morir, el gesto grabado se acaba antes de que la espalda llegue al suelo. Lo termina `yace()` (`lid-rival.js`).
- Los rumbos crecen hacia tu **izquierda**: `h+1` es a la izquierda, `h-1` a la derecha.
- Un golpe con `sino:'hiere'` ya se está viendo dar: tiene que dar, aunque el otro se aparte un palmo (`filo.js`).
- El apretón de manos (`AM`, `lid-brazos.js`) se buscó midiendo el contacto dedo a dedo. Si cambia la mano de uno de los dos, hay que medirlo otra vez.
- La hoja no se hunde en el cuerpo: `roza()` la lleva por encima. Con el puño muy pegado al pecho, la hoja te cruza los ojos.
- En `ante(delante, lado, …)` el lado **positivo es tu derecha** y el negativo, tu izquierda.
- El primer enemigo cae sentado (`cae_b`) y el segundo de espaldas (`cae_a`). Los ritmos de cada caída están en `RIT`; no son intercambiables.
- `lleva()` pone una mano en un sitio del cuerpo con dos huesos. Hay que girar también el brazo sobre su eje, o la corrección de codos lo deshace.
- Al acabar una fase con guion hay que dejar al hombre donde se le veía (`RA.D`), o salta de sitio.
- La luz de una cara depende de lo lejos que está de tus ojos (`R.cam_`), no de a quién mira.
- Un golpe dado sin aliento vale 0 en `filo.js`. En la lid se veía sangrar y no hacía nada: con `corta` puesto, todo corte vale al menos medio, y al quinto cae (`G.cor`, `cap-lid.js`).
- La postura de la mano en un golpe se decide para el **impacto** (`mejor()`) y la mano viaja hacia ella (`viaja()`). Buscarla cuadro a cuadro dejaba el tercer golpe con la hoja mirando al cielo, desviada hasta 120 grados. Las dos búsquedas van en cuadros distintos, para no dar un tirón.
- En un golpe, el brazo va estirado y la hoja cruzada (unos 40 grados respecto al antebrazo). Apuntar la hoja de frente al otro obliga a quebrar la muñeca.
- La mano del enemigo (`D.derecha`, `lid-rival.js`): cuando la hoja se pone en línea con el antebrazo, el giro de la mano deja de estar definido y saltaba media vuelta en un cuadro. Ahora el antebrazo tuerce con su prisa (`b.tw`) y dentro de lo que da, y `D.cede` hace que la hoja siga a la mano y no al revés.
- Al coger algo del suelo, la mano tiene que llegar de verdad. Si la espada está a 1,2 m de los ojos y el brazo da 0,56, la espada parece crecer al cogerla. Hay que bajar la cámara y dar un paso (`coge`, `cap-lid.js`), no estirar el brazo.
- Cómo encaja cada corte está en `ENC` (`lid-rival.js`), por golpe tuyo; el segundo igual seguido usa `o`. Con un solo gesto para todos parecía una reverencia.
- `R.mira(sitio)` se queda puesto. Al cambiar de escena hay que quitarlo (`R.mira(null)`), o el cuerpo entero se tuerce hacia el sitio viejo.
- La maza llena la vista un solo cuadro, el de antes del blanco. Depende del `.040` de `lle` (`cap-lid.js`): con más llega corta, con menos pasa de largo.
- **La mano que te levanta va toda con un reloj, `s`, el del gesto `tiende`**: lo que hace él está en `horno/lid/escenas.py`, y tus ojos (`OJO`) y las horas (`HORA`), en `lid-alza.js`. Si cambia uno, se cambia el otro y **se vuelve a cocer**: el horno lee `OJO` para poner las dos muñecas en la recta de hombro a hombro. Su mano ya no se pega a la cámara: por eso parecía un ascensor.
- El apretón (`AM`, `lid-brazos.js`) está medido con las muñecas cruzadas así. `suyo.gi` gira tu mano sobre su muñeca según de dónde venga tu brazo, y `R.ase` tuerce la suya hacia la tuya; `ST.tenso` estira el brazo.
- Al enlazar dos gestos de actor, el cuerpo de debajo (`mov.js`) trae su propia inercia desde «de pie» y se suma a la mezcla (`fz`): la cabeza se hundía dos palmos. En `tiende` se quita con `c.coloca` y `c.f=g.ini`; a los demás gestos quizá les convenga lo mismo.
- La espada se despega a 1,30 s de agacharte: `despega` (`lid-brazos.js`, contado desde que cierras el puño a 1,0) y `A.barro` (`lid-alza.js`) van a la vez.
- Al irse, el compañero pasa por tu derecha con el escudo por fuera. Por delante te tapaba la vista y pisaba tu escudo.
- Si la muñeca del enemigo hace gancho o la hoja no apunta a donde se le pide, casi siempre es el **codo** (`p` de la postura): mal puesto, obliga al antebrazo a pasar de su tope (76° hacia fuera, 93° hacia dentro). A mano no sale. Se busca con `horno/lid/brazo/busca.cjs` y se mete con `pon.py`, que escribe el bloque `BRAZO` de `lid-rival.js`. Después se mira: el buscador no sabe si el gesto es bonito ni si se ve desde tus ojos.
- Si paras un golpe de arriba, la hoja muerde el canto de tu escudo (`canto_`, `cap-lid.js`) y de ahí salen las chispas. Sin eso se paraba en el aire.
- Los consejos en pantalla se van en cuanto se hace lo que piden (`AV`, `cap-lid.js`).
- Cuando el compañero vuelve la cabeza, la mirada da la vuelta a su alrededor. En línea recta le pasa por el pecho y agacha la cara.

**Pruebas:** `test/nosala-filo.test.mjs` (reglas, con jugadores automáticos) y `test/nosala-lid.test.mjs` (la escena entera).

**Sonidos y movimientos:** de quién son, en `horno/lid/sonido/FUENTES.md` y en los créditos de la página.

## Verla por piezas: `lid-lab.js`
Para el laboratorio, HERACLEA o una prueba. No es otra lucha: graba a los mismos hombres y al mismo guion mientras se mueven, y luego los pone en el segundo que se quiera, hacia delante o hacia atrás.
- `MOVIMIENTOS`: 39, con nombre, quién lo hace, cuánto dura, cuándo da el golpe y si se ve desde tus ojos.
- `await suelto(M,'tajo')` → `{dura, golpe, bucle, pon(t), quita(), ojo(t), centro(t), gente}`. No toca la cámara ni las luces de fuera. Uno cada vez. La primera llamada tarda (carga a los cuatro hombres); cada grabación, menos de medio segundo.
- `await escena(lienzo,{desde,di,voz})` → la lucha entera, jugable en ese lienzo, con `pausa`, `cuadro(n)`, `ritmo(k)` y `va(fase)`. Sin sonido.
- Fotos de todos: `node nosala/horno/lid/tiras.cjs http://127.0.0.1:8180/nosala/ carpeta todos 6`.
- **Trampas.** El motor del laboratorio no tiene `M.alt`: se da por llano. `M.soldado()` cuelga al hombre de la escena de verdad y no de un grupo: hay que moverlo. Quien use a estos hombres con otra cámara tiene que darles la suya en `M.cam` (el compañero mira dónde está para tender la mano).
