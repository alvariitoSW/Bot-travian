# El protagonista nuevo: de la escultura al cuerpo con huesos

La escultura (`protagonista.glb`, hecha con Meshy a partir de dibujos hechos con Gemini) no se guarda aquí por su peso. Sale `datos/nuevo.*`, que es lo que mueven el juego y la sala de la caída (`nuevo.js`). La túnica es la de siempre: al abrir se le entalla sola (`entalla.js`). Con `?viejo` en la dirección sale el soldado de antes.

Desde una carpeta vacía de trabajo, con numpy, scipy, trimesh, Pillow y `meshoptimizer` (npm; `aligera.mjs` se copia junto a su `node_modules` y se lanza desde la carpeta de trabajo):

1. `a0.py protagonista.glb`: puntos, caras y hojas de color y relieve.
   `a0b.py` iguala después el tono de la piel: las piernas venían más tostadas que el tronco.
2. `a1.py`: encaja nuestro cuerpo de estudio, con sus huesos, dentro de la escultura.
3. `a2.py L` y `a3.py`: la mano izquierda, dedo a dedo; la derecha es su espejo.
4. `a4.py`: pasa los pesos, separa las perneras del pantalón (venían pegadas, `a4b.py` las corta y las tapa) y lleva el cuerpo al reposo de nuestro esqueleto.
5. `aligera.mjs 44000 18000`: las dos mallas, ordenador y móvil.
6. `a5.py`: escribe `nuevo.bin`, `nuevo.json` y las dos hojas.

Trampas: la escala va fija; el cuello conserva su largo, por eso la cabeza queda 4,8 cm más alta que la del soldado viejo; los nudillos son los de la escultura y viajan en `nuevo.json`; el pantalón está fundido con el cuerpo y debajo no hay piel. Prueba: `test/nosala-nuevo.test.mjs`.
