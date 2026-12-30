# La música dentro de Nosala
1. En tu árbol (sale de main d34111f): `git apply --3way musica.patch`. Toca sonido.js, empaqueta.mjs, .gitignore y jueces.mjs; añade nosala/musica.js y test/nosala-musica.test.mjs. Copia además la carpeta `musica/` a `nosala/musica/`.
2. En nosala.js, al empezar cada parte: `so?.musica?.('tormenta' | 'orilla' | 'tarde' | 'noche' | 'alba')`. En los menús y al salir: `so?.musica?.(null)`. Con el motor único vale igual: decirle otro nombre basta.
3. Momento de dioses (el mar te devuelve): `so?.musica?.('alba', {dios: 1})`, y `{dios: 0}` al acabar. Lo demás lo lee solo de `ambiente()`.
4. Los .mp3 NO van al repositorio público (ya están en .gitignore): empaqueta.mjs los copia a `musica/` y hay que subirlos con la página. Si faltan, el juego va igual, sin música.
