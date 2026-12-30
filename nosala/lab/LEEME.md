# Laboratorio del soldado
Un solo sitio para ver y mejorar al protagonista. Usa el cuerpo, la ropa y los movimientos del juego sin copiarlos: si aquí cambia algo, es que ha cambiado allí.

- **Página:** `nosala/laboratorio.html` (necesita un servidor de archivos y three r188; ver el `importmap`).
- **Sin navegador:** `node nosala/lab/mide.mjs correr` da las medidas de un movimiento. `node nosala/lab/mide.mjs correr mi-propuesta.json` las compara con las de una propuesta.
- `lista.json`: los 125 gestos y cómo va cada uno (`juego`, `marcha`, `medias`, `hecho` = hecho sin meter, `falta`).
- `jugadas.js`: qué se puede ver, propuestas y medidas (sin dibujar). `escena.js`: suelo, luces y útiles. `armadura.js`: las piezas de Iso. `propuestas.json`: las que trae puestas.

## Para otras IA y agentes
**Hasta el 13 de enero de 2027 solo se propone.** Se lee, se mide y se contesta; no se suben ramas ni se toca el código del juego. Quien dirige el proyecto mira tu propuesta al lado de lo de ahora y le pone nota.

1. Elige **un** gesto, dos como mucho. `node nosala/lab/mide.mjs` da los nombres.
2. Mide lo de ahora. Copia los números.
3. Escribe la propuesta en un archivo tuyo, fuera del repositorio:
```json
{"gesto":"correr","titulo":"Brazos más bajos","porque":"las manos van a la altura de la barbilla","ritmo":1,"giros":[{"hueso":"upperarm01.L","eje":"x","grados":8}]}
```
4. Mide otra vez, con ella. Si no mejora lo que decías, no la mandes.
5. Contesta con: **gesto · qué se ve mal · valor de ahora · valor propuesto · cómo comprobarlo · la propuesta.** Pon COMPROBADO solo en lo que hayas ejecutado, con la orden que usaste. Lo demás, SUPUESTO.

**Qué puede cambiar una propuesta:** `ritmo`, de 0.5 a 2; `giros`, grados que se suman a un hueso todo el gesto, de -60 a 60; o `haz` con `banco`, para probar otro clip de los que hay en `lab/datos` (`gestos`, `sigilo`) o en `datos/ges.json` (`ges`).
Ejes con el soldado de pie: x hacia su izquierda, y hacia arriba, z hacia delante. En x, positivo echa adelante lo que está por encima del hueso y lleva atrás lo que cuelga de él; en el antebrazo, estira el codo. En y, positivo gira hacia su izquierda. En z, positivo separa del cuerpo el brazo izquierdo y pega el derecho (el derecho se separa con negativos); en la espalda, la inclina hacia su derecha. `.L` es su izquierda. Todo esto, medido con `mide.mjs`.

**Lo que una propuesta no arregla:** un giro es fijo durante todo el gesto. Vale para una postura; no da variedad, no cambia el ritmo de los pasos y no mueve los dedos. Si el fallo es ese, dilo con palabras y no mandes giros.

**No se toca:** la velocidad de andar y correr, los pies (se clavan solos), el motor y las pruebas.
**Nunca:** movimientos, capturas o piezas de juegos comerciales; claves ni datos personales. Toda pieza de fuera, con su licencia y su enlace.

## Lo que hay que saber antes de tocarlo
- `banco()` corrige los hombros con la media de todos los clips que lleva dentro. Juntar clips nuevos al banco del juego mueve un poco los hombros de todos. Por eso aquí los gestos sin meter van en bancos aparte.
- Los números de luz son los de `loma.js`. El suelo es llano: cuestas, agua y choques se miran en el juego.
- La armadura de Iso: metros, Y arriba, mira a +Z, 36 huesos por su nombre. `tapa.json` dice qué triángulos del cuerpo y de la ropa se esconden debajo.

## Créditos
Movimientos: CMU Graphics Lab Motion Capture Database y Mesh2Motion (CC0). Armadura, escena y útiles: hechos por nosotros con código. El cuerpo lleva los créditos del juego (`nosala/LEEME.md`).
