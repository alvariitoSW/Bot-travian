# La lid: la lucha desde los ojos

Una escena corta en primera persona: duelo por la rendija del casco, mazazo, negro, despertar en el barro, la mano de un compañero, recoger las armas y segundo duelo. No pasa el juego entero a primera persona.

**Para verla.** Lámina de cuadros seguidos de cualquier momento: `horno/lid/ver/foto.cjs` (ejemplos arriba del archivo); la escena entera en vídeo, `horno/lid/ver/pelicula.cjs`. `lid-prueba.html` es el banco (sin mandos; `C.salta('duelo')`, `av(segundos)`, `foto()`). La página suelta para jugarla se hace con `node nosala/lid-empaqueta.mjs <node_modules> <carpeta>`.

**La sala del muerto (`sala-guardia.html`).** Él solo, en claro, con sus 13 movimientos: se para, se pasa cuadro a cuadro, se toca una parte o se arrastra, y manda a HERACLEA el segundo, la parte y la foto (mismo trato que `sala.js`). Es el muerto del juego: lo que se cambie en `lid-muerto.js` o `lid-rival.js` se ve ahí. En archivos sueltos: `node nosala/lab/empaqueta.mjs <esbuild> <three> <carpeta> sala-guardia` (8,4 MB). `R.cero()` deja sus relojes a cero para que dos grabaciones salgan iguales; `R.retoca` corrige la postura antes de vestirla.

**En el juego.** Se abre desde la portada, en «La lucha» (`lid` en `capitulos.js`). Va aparte: ni toca la partida ni va en la fila de capítulos. Su gente, sus armas y su lente se hacen antes de entrar (`piezas()`, el atrezo). En su ficha: `muda`, sin la música del juego; `ayuda`, sus teclas en la pausa; `exige` y `suelo`, cuándo baja la nitidez y hasta dónde.

**Qué hay en cada hoja**

| Hoja | Qué lleva |
|---|---|
| `cap-lid.js` | la escena, fase a fase, y la cámara |
| `lid-cinta.js` | graba lo que hace un hombre para verlo en cualquier instante, hacia delante o atrás (lo usan `lid-lab.js` y la sala) |
| `filo.js` | las reglas: distancia, aviso, golpe, guardia, aguante. Un solo `filo.js` para todo el juego |
| `lid-rival.js` | los hombres: posturas, golpes, cómo encajan y caen |
| `lid-caida.js` | las muertes de los dos duelos: el cuerpo, su escudo y su hierro ya caídos con su peso, la herida que se abre, la mancha y lo que suena y salta al dar en el barro |
| `lid-vivo.js` | lo que hace el cuerpo mientras no pega, cómo se mete entero en el golpe y lo que tarda en rehacerse; el suyo (`vivo`) y el de tus manos (`mios`) |
| `lid-brazos.js` | tus brazos y tus manos |
| `lid-alza.js` | la mano que te levanta: el camino de tus ojos (CMU 23_01), las horas, el apretón, cómo se aparta él y lo que tira el barro |
| `lid-vista.js`, `lid-ojo.js` | la cabeza; la lente, el casco y el mareo |
| `lid-piel.js`, `lid-ropa.js`, `lid-pelo.js` | cuerpo, cara, ropa y pelo de la gente de la lucha, con sus datos `datos/lid-piel*`, `lid-ropa*` y `lid-pelo.webp`. No son los del protagonista: cada uno cambia por su lado |
| `lid-huellas.js` | el suelo que pisas: barro batido, ondas y charcos, su memoria de pisadas, cuerpos y sangre, las olas y la marea que entra al final |
| `lid-cara.js` | la cara de cerca: piel, ojos, sombra del casco, arrugas y cortes de cada uno, y cómo mueve la boca. `bocado()` hace la malla de dentro de la boca, el grueso de los labios y las pestañas, y la cose a la piel; `BOCA_V` pone la mueca de furia y mueve la lengua. Sus dos hojas, `datos/lid-cara_c` y `_n`, se hacen con `python3 nosala/horno/lid/cara.py` (7 s; con `MIRA=/tmp/x` deja además vistas para mirarlas) |
| `lid-hierro.js`, `lid-campo.js`, `lid-fondo.js`, `lid-salpica.js`, `lid-oye.js` | armas, playa, gente lejos, barro y sangre, sonido |

**El muerto de guardia: el hueco para la primera pelea (31/12)**

La lucha es ahora el combate del juego. La primera pelea es un solo muerto, de noche, en esta misma playa: `cap-guardia.js`. Es el motor de `cap-lid.js` con otro guion, y se rellena por hojas sueltas para que varios trabajen a la vez sin pisarse:

| Qué | Hoja que se toca | Se prueba con |
|---|---|---|
| cómo se tiene y se mueve en guardia | `lid-vivo.js` | `test/nosala-lid.test.mjs` y `nosala-guardia.test.mjs` |
| quién es: cara, piel, ropa rota, postura cansada | `lid-muerto.js` | `nosala-guardia.test.mjs` |
| la luz, el cielo y la niebla de noche | `lid-noche.js` | `nosala-guardia.test.mjs` |
| la cámara de fuera y tu soldado visto por detrás | `lid-fuera.js`; la crea sola `cap-guardia.js` (contrato arriba de ese archivo). `ctx.fuera=null`: todo desde los ojos | `nosala-guardia.test.mjs` |
| qué pasa y cuándo | `cap-guardia.js` | `nosala-guardia.test.mjs` |

Para verla: `lid-prueba.html?que=guardia`, o `node nosala/horno/lid/ver/foto.cjs http://localhost:8180 salida 1280 720 '7&que=guardia' "limpia();C.salta('duelo');av(1.3);return foto()"`. Fases: `armas`, `acecho`, `duelo`, `fuera` (y `cae`, si te tumba). No está en la portada; dentro del juego se entra con `NOSALA.va('guardia',{sin:1})`.

Cómo va la cámara de fuera: empiezas 4,3 m por detrás de las armas; el escudo se coge al pasar y pasa solo al brazo izquierdo, después la espada. Al verte él, la cámara entra en tus ojos: el cuerpo se deshace a puntos antes de que lo atraviese y los brazos suben desde abajo. Cuando cae, sale por detrás y da media vuelta hasta dejaros a los dos a contraluz. El tamaño y el ritmo de cada cosa, en `LLEGA`, `HO` y `encuadra`.

Otra pelea con el mismo motor: `ctx.hombres` (hasta cuatro, por su sitio), `ctx.gente:false` (sin batalla al fondo) y `ctx.guion(K)`. A cualquier hombre se le puede dar `pinta` (color y rotos) y `postura` (cómo se tiene) sin tocar `lid-rival.js`. La luz es un objeto: `campo({luz})`, y lo que no se ponga se queda como al alba.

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
- **Una mano más ambiciosa, probada y descartada (31/12):** cogerse por la muñeca con los veinte dedos cerrados por contacto (`lid-mano.js`, `prensa.mjs`, en el commit e2e49d69). A ciegas perdió, 4,5 contra 6: al llegar, las manos se cruzaban; cogidas, eran un nudo de dedos que no se sabía de quién eran y tapaban la cara; y la manga se abría en el hombro. Medir que los dedos tocan no basta: desde tus ojos tiene que leerse qué mano es de cada uno.
- Tu manga va entera con el hueso del brazo (`lid-brazos.js`, los `ai`/`aw` de `tipo`). En la gente de la lucha eso mismo abría un agujero negro en el hombro: no se ha puesto.
- Al coger el escudo (`sujeta`, `lid-brazos.js`) el orden es antebrazo por la abrazadera, dedos en el cordón y solo entonces sube. `coge` acaba 3,15 s después de agacharte (`cap-lid.js`): si se alarga la subida de la vista (`A.agacha`), hay que alargarlo.
- Al enlazar dos gestos de actor, el cuerpo de debajo (`mov.js`) trae su propia inercia desde «de pie» y se suma a la mezcla (`fz`): la cabeza se hundía dos palmos. En `tiende` se quita con `c.coloca` y `c.f=g.ini`; a los demás gestos quizá les convenga lo mismo.
- La espada se despega a 1,30 s de agacharte: `despega` (`lid-brazos.js`, contado desde que cierras el puño a 1,0) y `A.barro` (`lid-alza.js`) van a la vez.
- Al irse, el compañero pasa por tu derecha con el escudo por fuera. Por delante te tapaba la vista y pisaba tu escudo.
- Si la muñeca del enemigo hace gancho o la hoja no apunta a donde se le pide, casi siempre es el **codo** (`p` de la postura): mal puesto, obliga al antebrazo a pasar de su tope (76° hacia fuera, 93° hacia dentro). A mano no sale. Se busca con `horno/lid/brazo/busca.cjs` y se mete con `pon.py`, que escribe el bloque `BRAZO` de `lid-rival.js`. Después se mira: el buscador no sabe si el gesto es bonito ni si se ve desde tus ojos.
- Si paras un golpe de arriba, la hoja muerde el canto de tu escudo (`canto_`, `cap-lid.js`) y de ahí salen las chispas. Sin eso se paraba en el aire.
- Los consejos en pantalla se van en cuanto se hace lo que piden (`AV`, `cap-lid.js`).
- Cuando el compañero vuelve la cabeza, la mirada da la vuelta a su alrededor. En línea recta le pasa por el pecho y agacha la cara.
- El suelo guarda lo que le pasa (`lid-huellas.js`). Las pisadas salen de donde el pie se posa de verdad (`M.rastro`), no de por dónde anda el hombre. **Donde ya se ha pisado no se amontonan huellas: se bate el barro (`batido`) y encima queda una sola.** Muchos contornos juntos, con su reborde, parecían gusanos o plástico derretido. La sangre llega con cada gota que cae (`M.mancha`), y lo que está echado en el barro pide su hueco (`M.cama`), o el barro lo tapa.
- La losa de barro (`pisadoH`) no lleva ninguna pisada entera: se repite cada tres metros y se notaría. Si se tuerce el mapa (`tuerce`) más de la cuenta, los terrones se estiran y parecen peinados.
- La memoria del suelo son dos hojas: lo que pasó (`tP`) y, sacada de ella al estampar y solo en ese trozo, su pendiente, su sombra y su hueco (`tD`). El suelo las lee una vez cada una; antes leía cuatro.
- El que cae se marca hueso a hueso cuando llega al suelo y se para (`yace`, `lid-huellas.js`): borra las ondas, empuja el barro a los lados y oscurece el contacto. No hace falta decírselo.
- La marea del final va con `M.marea(segundos)` (−1, ninguna) y la lleva `calma`. Sus horas están en `MA_`: tiene que estar entrando a los 7 s, cuando él dice «Sube la marea», y verse a tus pies a los 9.
- El espejo es solo para el agua. La arena mojada, con brillo ancho y apagado (`ro`): con brillo de espejo, a contraluz todo era el mismo dorado.
- Algas y chinas, a más de once metros, son menos que un punto y parpadean en rayitas: se hunden poco a poco (`lid-cosas`, `lid-campo.js`).
- Los errores de los dibujantes solo se ven con `&pruebas=1` en la dirección.
- La cara se pinta en un **cilindro** alrededor del cuello (ángulo y altura en reposo), no en la foto de la piel. Si se cambia la malla de la cara hay que volver a pasar `cara.py`, y mirar que ojos, boca y nariz siguen en su sitio (las medidas están en milímetros desde los ojos).
- Dos hombres llevan la hoja en espejo (`OJOS[n].lado`, `lid-cara.js`): si no, los cuatro tendrían el mismo barro. Los cortes no van en la hoja: son de cada uno (`CORTES`), en milímetros. Las arrugas de la frente tampoco: salen con el gesto (`rasg_.z`, de −1,7 rabia a +2 susto).
- El párpado, al cerrar, lee la hoja donde está **ahora**, no donde estaba en reposo: por eso la piel del párpado está pintada encima del ojo. Cierra del todo solo con `par` a 1; el guion de `cara_` lo deja ahí un instante.
- Dentro de la boca, la luz rasante lo pone todo blanco (dientes, lengua, labio por dentro). Casi todo su brillo está quitado a mano (`vBo>1.5`, `lid-rival.js`).
- `aB` dice qué es cada punto de la cabeza: de 0 a 1 piel; 2 y 3, dientes; de 4 a 5, el hueco; de 6 a 7, la lengua; desde 8, las pestañas.
- La furia (`fu_`) no tiene mando propio: sale sola cuando grita con el ceño por debajo de 0. Con dolor o susto, el ceño sube y la boca se abre sin enseñar los dientes.
- El sudor va en gotas y poco más. Con un velo de brillo por toda la frente, la piel se ponía gris, como maquillada.
- El pelo se suaviza con las muestras del lienzo (`MUE`, `lid-pelo.js`), no con las de la pantalla. En el nivel 0 no hay muestras y vuelve a ir a puntos.
- El compañero mueve la boca con la frase que se le pasa: `RA.habla(segundos, fuerza, texto)`. Si no se le pasa texto, usa `FRASES` (`lid-cara.js`) por orden, que es lo que hace el laboratorio.

## El cuerpo vivo: `lid-vivo.js`
Es una capa que suma sobre la postura de 32 números de `lid-rival.js` y sobre `base` de `lid-brazos.js`. **No decide nada**: cuándo pega, desde dónde y cuándo da es de `filo.js`.
- El vaivén de la espera son trozos de gente grabada, no senos: CMU 02_07 (esgrima, pies plantados), 13_17 y 14_01 (boxeo). Los cuece `horno/lid/vivo.py` (`CAPTURAS=carpeta python3 nosala/horno/lid/vivo.py`) y escribe el bloque VIVO, 12 por segundo.
- El carácter está en `GENIO`: `pesado` (el primero), `nervioso` (el segundo), `quieto` (el compañero).
- Un amago (`hombro`) no levanta la mano ni la echa atrás, no resopla y se corta si empieza el golpe de verdad. Así no se confunde con el aviso.
- **La mano, en el golpe, no se toca** (`M0`): el cuerpo se lo ponen debajo. Con el vaivén sumado también a la mano, daba a un palmo de su sitio.
- **`sujeta`**: si la cadera se aleja de un pie clavado, frena la cadera. Sin eso, el pie de atrás resbalaba hasta 18 cm al entrar. Y lo que ha frenado se suelta poco a poco: de golpe, la cabeza daba un salto de 27 cm.
- **`resto`**: el golpe se puede cortar en un cuadro (tu escudo). Lo que el cuerpo llevaba puesto se deshace solo; si se quita de una vez, se ve un tirón.
- Tus manos: todo cabe en tres dedos. Si se sube, mirar que la hoja no pase por delante de su cara.

**Pruebas:** `test/nosala-filo.test.mjs` (reglas, con jugadores automáticos) y `test/nosala-lid.test.mjs` (la escena entera).

**Sonidos y movimientos:** de quién son, en `horno/lid/sonido/FUENTES.md` y en los créditos de la página.

## Verla por piezas: `lid-lab.js`
Para el laboratorio, HERACLEA o una prueba. No es otra lucha: graba a los mismos hombres y al mismo guion mientras se mueven, y luego los pone en el segundo que se quiera, hacia delante o hacia atrás.
- `MOVIMIENTOS`: 39, con nombre, quién lo hace, cuánto dura, cuándo da el golpe y si se ve desde tus ojos.
- `await suelto(M,'tajo')` → `{dura, golpe, bucle, pon(t), quita(), ojo(t), centro(t), gente}`. No toca la cámara ni las luces de fuera. Uno cada vez. La primera llamada tarda (carga a los cuatro hombres); cada grabación, menos de medio segundo.
- `await escena(lienzo,{desde,di,voz})` → la lucha entera, jugable en ese lienzo, con `pausa`, `cuadro(n)`, `ritmo(k)` y `va(fase)`. Sin sonido.
- Fotos de todos: `node nosala/horno/lid/tiras.cjs http://127.0.0.1:8180/nosala/ carpeta todos 6`.
- **Trampas.** El motor del laboratorio no tiene `M.alt`: se da por llano. `M.soldado()` cuelga al hombre de la escena de verdad y no de un grupo: hay que moverlo. Quien use a estos hombres con otra cámara tiene que darles la suya en `M.cam` (el compañero mira dónde está para tender la mano).
