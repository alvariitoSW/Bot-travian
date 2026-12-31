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
| `lid-caida.js` | las muertes de los dos duelos: el cuerpo, su escudo y su hierro ya caídos con su peso, la herida que se abre, la mancha y lo que suena y salta al dar en el barro |
| `lid-brazos.js` | tus brazos y tus manos |
| `lid-alza.js` | la mano que te levanta: el camino de tus ojos (CMU 23_01), las horas, el apretón, cómo se aparta él y lo que tira el barro |
| `lid-vista.js`, `lid-ojo.js` | la cabeza; la lente, el casco y el mareo |
| `lid-piel.js`, `lid-ropa.js`, `lid-pelo.js` | cuerpo, cara, ropa y pelo de la gente de la lucha, con sus datos `datos/lid-piel*`, `lid-ropa*` y `lid-pelo.webp`. No son los del protagonista: cada uno cambia por su lado |
| `lid-huellas.js` | el suelo que pisas: zonas de barro, ondas y charcos, su memoria de pisadas y sangre, y las olas |
| `lid-cara.js` | la cara de cerca: piel, ojos, dientes, sombra del casco y cómo mueve la boca. Sus dos hojas, `datos/lid-cara_c` y `_n`, se hacen con `python3 nosala/horno/lid/cara.py` (7 s; con `MIRA=/tmp/x` deja además vistas para mirarlas) |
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
- Los dos enemigos mueren con `muere_1` (de rodillas y sobre un costado) y `muere_2` (de espaldas, una rodilla en alto). `muere_3` (de bruces) está hecha y solo sale en el banco. Las `cae_a/b/c` y sus ritmos (`RIT`) siguen para el de la maza y los del fondo.
- Las muertes se cuecen: `horno/lid/caida.py` da el camino y `peso.c` deja caer cuerpo, escudo y hierro en la misma cuenta. Cada una lleva una `semilla`. **Si se toca una postura o una fuerza, la semilla vieja ya no vale**: se buscan otras con `busca.py muere_1 480` (un par de minutos), se miran las mejores y se vuelve a cocer. Una nota de 0 no basta: hay que verla.
- El tronco vestido es más ancho que las bolas con que choca: una caída sin choques podía dejar el canto del escudo asomando por dentro de la falda. `busca.py` lo cuenta aparte (`atraviesa`).
- El escudo del que muere empieza **abierto a su izquierda y casi de canto**. Con él delante no se ve entrar la hoja, y tu brazo lo atravesaba. `horno/lid/brazo.json` es el camino de tu brazo grabado del juego con tres semillas: `busca.py` tira las caídas en que lo toca. Si cambia la estocada (`filo.js` o `lid-brazos.js`) hay que grabarlo otra vez.
- Cada hombre cae de **dos maneras** (`muere_1`/`muere_1b`, `muere_2`/`muere_2b`). Sale una u otra según el sitio donde cae: misma partida, misma caída. `R.ca.otra=0|1` la fuerza en las pruebas. En `muere_2b` el escudo sigue en el brazo; en las demás se suelta (`suelta`).
- El hierro suelto no empuja al cuerpo: su caída se busca aparte (`busca.py muere_2 300 hierro` → `hierro_sem`), sin perder la del cuerpo.
- En `peso.c`, lo que pasa una sola vez se guarda en una marca. Comparar `t` con `t-h` fallaba por redondeo y al segundo hombre el hierro se le quedaba pegado a la pierna.
- La falda del que cae la coloca `conPosa` (`lid-caida.js`), en el sombreador de puntos: de rodillas se posa en el muslo levantado; tumbado, en los muslos y el barro. `pos_.w` va de 0 a 1 de rodillas y de 1 a 2 tumbado. La luz se recalcula con la tela puesta: con la de antes brillaba rosa a contraluz. La sombra sigue siendo la de la falda sin posar.
- Al caer él, tú te vences (`W.alto`) y en el segundo duelo das medio paso (`duelo2`, `cap-lid.js`), ya sin rival: las distancias del duelo no cambian.
- La hoja no entra en nadie (`roza()`), menos en la última estocada: `ST.clava` pone la punta en la herida de `MUERTE` (`lid-caida.js`) y `hunde()` la mete y la saca.
- El ala del casco beocio llevaba el cuero de dentro por toda la cara de abajo: tumbado, la cara parecía metida en una capucha. El cuero se queda en la copa (`co` en `hace()`, `lid-rival.js`).
- `lid-caida.js` la carga también la prueba, con un three.js de mentira: no puede traer hojas que toquen `T.ShaderChunk` al cargarse. Por eso el ruido le llega como argumento.
- La mancha de sangre a contraluz se vuelve un espejo blanco si brilla como el agua: lleva el reflejo rebajado.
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
- El suelo guarda lo que le pasa (`lid-huellas.js`). Las pisadas salen de donde el pie se posa de verdad (`M.rastro`), no de por dónde anda el hombre; donde ya está muy pisado no se marca más, o salen costillas. La sangre llega con cada gota que cae (`M.mancha`), y lo que está echado en el barro pide su hueco (`M.cama`), o el barro lo tapa.
- Los errores de los dibujantes solo se ven con `&pruebas=1` en la dirección.
- La cara se pinta en un **cilindro** alrededor del cuello (ángulo y altura en reposo), no en la foto de la piel. Si se cambia la malla de la cara hay que volver a pasar `cara.py`, y mirar que ojos, boca y nariz siguen en su sitio (las medidas están en milímetros desde los ojos).
- Dos hombres llevan la hoja en espejo (`OJOS[n].lado`, `lid-cara.js`): si no, los cuatro tendrían el mismo corte en el mismo pómulo.
- El sudor va en gotas y poco más. Con un velo de brillo por toda la frente, la piel se ponía gris, como maquillada.
- El pelo se suaviza con las muestras del lienzo (`MUE`, `lid-pelo.js`), no con las de la pantalla. En el nivel 0 no hay muestras y vuelve a ir a puntos.
- El compañero mueve la boca con la frase que se le pasa: `RA.habla(segundos, fuerza, texto)`. Si no se le pasa texto, usa `FRASES` (`lid-cara.js`) por orden, que es lo que hace el laboratorio.

**Pruebas:** `test/nosala-filo.test.mjs` (reglas, con jugadores automáticos) y `test/nosala-lid.test.mjs` (la escena entera).

**Sonidos y movimientos:** de quién son, en `horno/lid/sonido/FUENTES.md` y en los créditos de la página.

## Verla por piezas: `lid-lab.js`
Para el laboratorio, HERACLEA o una prueba. No es otra lucha: graba a los mismos hombres y al mismo guion mientras se mueven, y luego los pone en el segundo que se quiera, hacia delante o hacia atrás.
- `MOVIMIENTOS`: 39, con nombre, quién lo hace, cuánto dura, cuándo da el golpe y si se ve desde tus ojos.
- `await suelto(M,'tajo')` → `{dura, golpe, bucle, pon(t), quita(), ojo(t), centro(t), gente}`. No toca la cámara ni las luces de fuera. Uno cada vez. La primera llamada tarda (carga a los cuatro hombres); cada grabación, menos de medio segundo.
- `await escena(lienzo,{desde,di,voz})` → la lucha entera, jugable en ese lienzo, con `pausa`, `cuadro(n)`, `ritmo(k)` y `va(fase)`. Sin sonido.
- Fotos de todos: `node nosala/horno/lid/tiras.cjs http://127.0.0.1:8180/nosala/ carpeta todos 6`.
- **Trampas.** El motor del laboratorio no tiene `M.alt`: se da por llano. `M.soldado()` cuelga al hombre de la escena de verdad y no de un grupo: hay que moverlo. Quien use a estos hombres con otra cámara tiene que darles la suya en `M.cam` (el compañero mira dónde está para tender la mano).
