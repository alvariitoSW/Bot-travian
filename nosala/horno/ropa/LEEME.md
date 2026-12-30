# Horno del cuerpo y la ropa
Hace el cuerpo del soldado (brazos, manos con dedos, piernas, pies, cara, pelo y barba) y la túnica que lleva debajo de la armadura. Necesita Python con numpy, scipy y Pillow, y Blender con MPFB (MakeHuman, CC0) para el primer paso. Desde una carpeta vacía de trabajo, en este orden; al final, `<datos>` es `nosala/datos`:

1. `clases.py` y `tunica.py`: miran el soldado viejo y dicen de qué pieza es cada triángulo (casco, coraza, grebas, piel). De `tunica.py` solo se usan esas listas.
2. `persona.py` (dentro de Blender): un hombre de MPFB entero → `persona.npz`.
3. `cuerpo.py`: lo pone en la postura de reposo del soldado, con sus 36 huesos.
4. `dedos.py`: quince huesos por mano y cuatro posturas: suelta, abierta, puño y agarrar un palo.
5. `tela.py`: corta la túnica sobre ese cuerpo: camisa, falda, ribete y cinto. `pelo.py`: pelo, barba, cejas y ojos.
6. `atlas.py`, `piel.py`, `cara.py`, `hoja.py`: la hoja de color y relieve de la piel (`piel_c.webp`, `piel_n.webp`).
7. `hornea.py <datos>` → `ropa.json/.bin`. `monta.py <datos>` → `piel.json/.bin` y las dos hojas.

`cuerpo.py` escribe también `cab.npz`, que leen `atlas.py`, `pelo.py` y `cara.py`: si se toca el nacimiento del pelo, cambia en los tres. En el juego lo montan `ropa.js` (qué lleva puesto) y `piel.js` (el cuerpo y las manos).
