# El primer gigante, para andarlo
**Rehacer todo:** `bash rehaz.sh` en la carpeta de arriba (unos 5 min). Solo la ruta y el suelo, sin luz: `bash rehaz.sh solo` (3 s). Escribe en el juego `gigante/ruta.js` y `datos/gigante-piso.bin`.
**Quién hace qué:** `camino.js`, el recorrido y la obra que se pisa (números y dibujo juntos) · `piezas_g1.js`, cuerpo con dos plazas y pasadizo, casa, soportal, forro · `escribe.js`, de las mallas al suelo, a la ruta y a los avisos (puntos sin suelo, palos en medio, si se ve El Ojo) · `ruta-cabeza.js`, la parte a mano de ruta.js (marea, cala, empuje).
**Mallas (`bin/i_g1_*`, lista en `obra.js`):** C el primero de cerca · CL de lejos · F los demás de cerca · FL los demás de lejos. Todo ya en coordenadas del mundo.
**Si se toca algo que se pisa:** `bash rehaz.sh solo` y luego las pruebas de `test/`.
**Lo de cerca:** `arte.js` (carpintería, menaje, plantas y las seis escenas mudas; la historia va contada en su cabecera). Lo que va dentro de `adorno()` ni se pisa ni estorba; lo demás es bulto y cambia el suelo. Las losas con el ojo llevan el color [1.12,1,.88], que `empaca.mjs` no adelgaza. La cocción quita lo que no se ve; junto al camino mira desde 3 m, no desde 12, o se come el pasadizo.
**La calle del hombro** se cuece con el sol más alto que el de verdad (`ALTO` en cocer.mjs): si no, los tejados la dejan entera en sombra.
