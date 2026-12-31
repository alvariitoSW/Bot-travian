# Laboratorio del soldado
Un solo sitio para ver y mejorar al protagonista. Usa el cuerpo, la ropa y los movimientos del juego sin copiarlos: si aquí cambia algo, es que ha cambiado allí.

- **Página:** `nosala/laboratorio.html` (necesita un servidor de archivos y three r188; ver el `importmap`).
- **Sin navegador:** `node nosala/lab/mide.mjs correr` da las medidas de un movimiento. `node nosala/lab/mide.mjs correr mi-propuesta.json` las compara con las de una propuesta.
- **La prueba del cuerpo:** `node nosala/lab/revisa.mjs` dice qué movimientos doblan por donde no debe un cuerpo humano y en cuáles se atraviesa algo. Con `correr --detalle`, qué falla y cuánto; con `--propuesta mi-propuesta.json`, si tu cambio lo mejora o lo empeora; con `--banco ruta/clips --haz nombre`, clips de otra carpeta; con `--exige 3`, falla si alguno pasa del 3 % de los cuadros.
- **Copia suelta para otras IA:** `node nosala/lab/aparta.mjs <carpeta nueva>` deja unos 70 archivos y 13 MB que funcionan solos, con `EMPIEZA.md`, su reparto y los encargos.
- **`METODO.md`: cómo se hace un movimiento, el listón y de dónde se puede sacar.** Leer antes de hacer uno.
- `lista.json`: los 125 gestos y cómo va cada uno (`juego`, `marcha`, `medias`, `hecho` = hecho sin meter, `falta`).
- `jugadas.js`: qué se puede ver, propuestas y medidas (sin dibujar). `anatomia.js`: los topes de cada articulación y la corrección. `escena.js`: suelo, luces y útiles. `armadura.js`: las piezas de Iso. `propuestas.json`: las que trae puestas.

## «Esto no me gusta»
Para el movimiento, deja volver hasta seis segundos atrás, señalar una parte del cuerpo y escribir. Sale una nota (`nota.js`) que se entiende sin abrir la página: gesto, segundo, parte, desde dónde se miraba, sus palabras tal cual, los cuadros de alrededor en centímetros y grados y los fallos medidos.
- `encargo`: el texto entero (menos de 32.000 caracteres). `corto`: lo mismo en menos de 2.500.
- `mesa`: cuatro papeles que opinan sin verse (cuerpos, animador, jugador y quien lleva la contraria). `cierre`: el texto para la segunda vuelta, donde se leen y sacan una sola propuesta. **Primero se habla y se planea; no se toca nada hasta que quien dirige dice que sí.**

**Una sala, un movimiento (`nosala/sala.html`):** se para, se toca una parte y se mueven ocho mandos (`lab/mandos.js`) viendo el cambio al lado de lo de ahora. Dentro de HERACLEA habla por `postMessage` (trato en `heraclea/taller/LEEME.md`). Los límites se prueban con `node test/nosala-mandos.test.mjs --todo`. El mismo movimiento se ve en tres cuerpos (`lab/estudio.js`): el soldado, un hombre en pantalón corto (MakeHuman, CC0; se hornea con `horno/cuerpo/estudio.py`) y sus huesos, el lado izquierdo en azul y el derecho en naranja. Mensajes nuevos: `{tipo:'taller-cuerpo',cuerpo:'soldado'|'cuerpo'|'huesos'}`; `{tipo:'taller-tira',movimiento,desde,hasta}`, que contesta `{tipo:'taller-tira',movimiento,cuerpo,cambio,segundos,foto}` con ocho momentos en una imagen; y `{tipo:'taller-pausa'}`, que deja de dibujar hasta el siguiente mensaje. En archivos sueltos: `empaqueta.mjs … sala`.

**Corregir con el dedo (botón «Corregir» de la sala):** se arrastra un punto del cuerpo, o se apoya una mano o un pie, y el resto acompaña (`lab/retoque.js`, sin dibujar, vale en Node; botones en `lab/corrige.js`). Los huesos no se estiran, lo apoyado no se mueve, nada se hunde y no se pasa de los topes de `anatomia.js`. Cada cambio es un dato:

```
{clase:'mueve', parte:'cadera', t:1.4, antes:.25, despues:.25, d:[derecha, arriba, delante] en cm, cuanto:1}
{clase:'apoya', parte:'mano.R', desde:1.2, hasta:1.6, antes:.2, despues:.2, cuanto:1}
```

Partes: `mano`, `pie`, `codo` y `rodilla` con `.L` o `.R`; `cadera`, `pecho`, `cabeza`. Los segundos son los del movimiento a su velocidad de siempre, aunque los mandos lo aceleren. Mensajes: entran `taller-probar {movimiento, ajustes, retoques}`, `taller-editar {si, movimiento, segundo}`, `taller-deshacer` y `taller-quitar`; sale `taller-retoques {movimiento, version, ajustes, retoques, resumen}` cada vez que la persona cambia algo, y nunca como eco de lo que manda la página. Prueba: `node test/nosala-retoque.test.mjs --todo`. Para medir una corrección sin navegador, junto a la de ahora: `node nosala/lab/retoca.mjs cambios.json`. Aún no hornea el resultado en el juego: eso se hace cuando se aprueba.

**Las manos (`lab/palma.js`, sin dibujar, vale en Node):** las personas grabadas no traen muñeca ni dedos, así que la mano salía tiesa, en línea con el antebrazo, y se metía en el suelo. Se deduce de lo que hace el brazo: cuándo carga cada mano; la palma, plana, y clavada mientras carga; el talón de la mano se levanta cuando la muñeca pasa de 56 grados y al despegar, y las yemas son lo último; cada dedo se dobla hasta tocar; en el aire, la mano pesa, y con la muñeca hacia atrás los dedos se cierran solos. `palma({ind, brazo, anatomia}).haz(cuadros)` devuelve los mismos cuadros con `mano:{L,R}`, veinte números por mano (`tacto.js`). En la sala, botón «Manos» para verlas de cerca. Lo que se ve al abrir está en `lab/retoques/propuesta.js`. Prueba: `node test/nosala-palma.test.mjs --todo`. Aún no está en el juego.

**Dentro de otra página:** `laboratorio.html?dentro=heraclea&gesto=correr&t=1.5` en un `iframe`. Al guardar manda `postMessage({tipo:'nosala-nota',version:1,nota})`; `nota.foto` es un JPG en data URL de menos de 300 KB. La página de fuera comprueba que viene de su propio `iframe` y contesta `{tipo:'nosala-nota-recibida',id}`; si no contesta en cinco segundos, el laboratorio lo dice y deja copiar la nota.

## Para otras IA y agentes
**Hasta el 13 de enero de 2027 solo se propone.** Se lee, se mide y se contesta; no se suben ramas ni se toca el código del juego. Quien dirige el proyecto mira tu propuesta al lado de lo de ahora y le pone nota.

1. Elige **un** gesto, dos como mucho. `node nosala/lab/mide.mjs` da los nombres.
2. Mide lo de ahora. Copia los números.
3. Escribe la propuesta en un archivo tuyo, fuera del repositorio:
```json
{"gesto":"correr","titulo":"Brazos más bajos","porque":"las manos van a la altura de la barbilla","ritmo":1,"giros":[{"hueso":"upperarm01.L","eje":"x","grados":8}]}
```
4. Mide otra vez, con ella, y pásale también `revisa.mjs --propuesta`. Si no mejora lo que decías, o dobla o atraviesa más que antes, no la mandes.
5. Contesta con: **gesto · qué se ve mal · valor de ahora · valor propuesto · cómo comprobarlo · la propuesta.** Pon COMPROBADO solo en lo que hayas ejecutado, con la orden que usaste. Lo demás, SUPUESTO.

**Qué puede cambiar una propuesta:** `ritmo`, de 0.5 a 2; `giros`, grados que se suman a un hueso todo el gesto, de -60 a 60; o `haz` con `banco`, para probar otro clip de los que hay en `lab/datos` (`gestos`, `sigilo`, `reales`) o en `datos/ges.json` (`ges`).
Ejes con el soldado de pie: x hacia su izquierda, y hacia arriba, z hacia delante. En x, positivo echa adelante lo que está por encima del hueso y lleva atrás lo que cuelga de él; en el antebrazo, estira el codo. En y, positivo gira hacia su izquierda. En z, positivo separa del cuerpo el brazo izquierdo y pega el derecho (el derecho se separa con negativos); en la espalda, la inclina hacia su derecha. `.L` es su izquierda. Todo esto, medido con `mide.mjs`.

Cuando un giro fijo no basta, se rehace el movimiento con una receta: `METODO.md`, «La cocina».

**Lo que una propuesta no arregla:** un giro es fijo durante todo el gesto. Vale para una postura; no da variedad, no cambia el ritmo de los pasos y no mueve los dedos. Si el fallo es ese, dilo con palabras y no mandes giros.

**No se toca:** la velocidad de andar y correr, los pies (se clavan solos), el motor y las pruebas.
**Nunca:** movimientos, capturas o piezas de juegos comerciales; claves ni datos personales. Toda pieza de fuera, con su licencia y su enlace.

## La anatomía
Grados desde la postura de pie con los brazos caídos, con 5 de margen. Se toma el valor más amplio de tres tablas, porque es un hombre joven y entrenado: [DVA, Australia, tabla 3.5.1](https://clik.dva.gov.au/), [estudio de los CDC, 20 a 44 años](https://archive.cdc.gov/www_cdc_gov/ncbddd/jointrom/index.html) y [Physiopedia (AAOS)](https://www.physio-pedia.com/Range_of_Motion_Normative_Values).

| Articulación | Tope |
|---|---|
| Codo | dobla de -5 a 150; el antebrazo gira 90 a cada lado; de lado, 15 * |
| Muñeca | 80 hacia la palma, 70 hacia el dorso; 20 hacia el pulgar, 30 hacia el meñique |
| Hombro | 60 hacia atrás; gira 90; cruza por delante 50 *. El giro no se cuenta con el brazo por encima de 80 * |
| Cadera ** | sube 134, va atrás 30; gira 50; abre 45, y hasta 75 * con el muslo levantado |
| Rodilla | de -5 a 150; de lado 10 *; gira 40 * |
| Tobillo | la punta baja 60 y sube 40 * con el peso encima; de lado 35 * |
| Espalda | 90 adelante, 30 atrás, 30 de lado; gira 45 * |
| Cuello | 45 adelante, atrás y de lado; gira 80 |

Lo marcado con * es criterio nuestro: no viene así en esas tablas y se puede discutir, con una fuente.
** El giro de la cadera se mide desde el eje que une las dos caderas, como manda la norma de la Sociedad Internacional de Biomecánica (Wu, 2002). La primera versión lo medía de otra forma y, con el muslo levantado y la rodilla hacia fuera, contaba como giro lo que era abrir. Cambió la cuenta, no el tope.

**Lo que se atraviesa** se mide con un molde del cuerpo, sacado de la piel y la túnica: a partir de 1,2 cm cuenta (3 entre los muslos, que se aprietan). El molde es aproximado y no lleva capa ni faldas.

**El suelo** cuenta mal si algo se hunde más de 2 cm o si nada llega a apoyarse (3 cm). No se mira al andar y correr, ni en la pared, la cornisa o el palo.

**La corrección** (`corrige`) va después de colocar los pies: baja o sube el cuerpo hasta que apoya, dobla cada articulación solo por su bisagra, busca otro sitio al codo antes de mover la mano, y si la mano no cabe la aparta. Con hacha o azada, la herramienta pasa por los dos puños. **Todavía no arregla del todo:** el giro de la cadera al arrastrarse cuerpo a tierra, al caer y al plantar; un antebrazo contra el pecho, un momento, al talar y labrar; y los muslos al esprintar, que tapa la falda. Eso pide rehacer el movimiento, no corregirlo.

**Rehechos desde personas grabadas** (banco `reales`, `nosala/horno/cuerpo/reales.py`): sentarse, ir a gatas y coger algo pesado. En la página, «Comparar» enseña a la izquierda cómo eran (ir a gatas es nuevo). En dos exámenes a ciegas ganan a lo de antes, con un 6 y un 5,5 para gatas: aún no llegan al 7. Tumbarse también se rehízo y perdió las dos veces, porque la nueva deja de vigilar; se queda la de antes, y el clip nuevo sigue en el banco como `tumba` y `alzase`.

**Si se lleva al juego:** `capa.js` aparta la tela de un escudo y una hoja que siempre cuelgan de los brazos, aunque no se vean. Con los brazos corregidos barren la capa. Aquí se le dan los giros de antes para esos dos huesos (`jugadas.js`, `fin`).

## Lo que hay que saber antes de tocarlo
- `banco()` corrige los hombros con la media de todos los clips que lleva dentro. Juntar clips nuevos al banco del juego mueve un poco los hombros de todos. Por eso aquí los gestos sin meter van en bancos aparte.
- Los números de luz son los de `loma.js`. El suelo es llano: cuestas, agua y choques se miran en el juego.
- La armadura de Iso: metros, Y arriba, mira a +Z, 36 huesos por su nombre. `tapa.json` dice qué triángulos del cuerpo y de la ropa se esconden debajo.

## Créditos
Movimientos: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu, NSF EIA-0196217) y Mesh2Motion (CC0). Armadura, escena y útiles: hechos por nosotros con código. El cuerpo lleva los créditos del juego (`nosala/LEEME.md`).

Huesos y músculos (`lab/anatomia3d.js`, `datos/anatomia.*`, `horno/cuerpo/anatomia.py`): BodyParts3D, © The Database Center for Life Science licensed under [CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/) ([Mitsuhashi y otros, 2009](https://doi.org/10.1093/nar/gkn613)), llevados a las medidas del soldado y aligerados. 263 huesos y 310 músculos. Cada músculo mide su largo entre origen e inserción en cada cuadro: si se acorta, engorda. Es geometría, no fuerza: no dice cuánto esfuerzo hace. Solo se cargan en la sala, nunca en el juego.

El protagonista nuevo (`lab/datos/nuevo.*`, `horno/cuerpo/nuevo/`): escultura hecha con Meshy (cuenta de pago) a partir de dibujos hechos con Gemini; huesos, pesos y movimientos, hechos aquí. De momento solo está en la sala de la caída.
