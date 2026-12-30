# Horno del cuerpo, la cara y la ropa
Hace el cuerpo del soldado (cara, ojos, pelo, barba, brazos, manos con dedos, piernas y pies) y la túnica que lleva debajo de la armadura. Necesita Python con numpy, scipy, Pillow, trimesh y embreex, y Blender con MPFB (MakeHuman, CC0) para el primer paso. Desde una carpeta vacía de trabajo, en este orden; `<datos>` es `nosala/datos` y `<targets>`, la carpeta `data/targets` de MPFB:

1. `clases.py` y `tunica.py`: miran el soldado viejo y dicen de qué pieza es cada triángulo (casco, coraza, grebas, piel).
2. `persona.py` (dentro de Blender): un hombre de MPFB entero. Su salida se guarda como `persona0.npz`.
3. `rostro.py <targets>`: le pone la cara de las láminas, ya ajustada (`rostro.npz`), y el cierre de los párpados → `persona.npz`, `parpado.npy`.
4. `cuerpo.py`: lo pone en la postura de reposo del soldado, con sus 36 huesos, y escribe `cab.npz`.
5. `dedos.py`: quince huesos por mano y cuatro posturas: suelta, abierta, puño y agarrar un palo. Detrás, `vivas.py`: las de la mano viva (floja, trote, prieto, lista y tensa), que van en `nosala/dedos.js`.
6. `tela.py`: la túnica: camisa, falda, ribete y cinto.
7. `atlas.py` y `sombra.py`: el reparto de las hojas y la sombra que se hace el propio cuerpo. La cara tiene hoja propia de 1.024; el resto del cuerpo, la de 2.048.
8. `piel.py`; después, en `lamina/`, `pinta.py`, `acaba.py` y `remate.py` (la hoja de la cara, joven y curtida); y `cara.py` y `hoja.py` (cuello, escote y resto del cuerpo, con el mismo tono).
9. El pelo, en este orden: `lamina/melena.py` (el volumen que va debajo y su dibujo → `melena.npz`, `melena.png`), `lamina/peina.py` (los mechones, uno a uno → `peina.npz`), `mechas.py` (el dibujo de las hebras → `pelo.webp`) y `pelo.py` (lo planta todo, con pestañas y barba). Si `melena.py` se rehace, pasa dos veces: usa `tapa.npy`, que escribe `pelo.py`.
10. `monta.py <datos>` → `piel.json/.bin` y las hojas. `hornea.py <datos>` → `ropa.json/.bin` y `pelo.webp`. Los dos usan `aligera.py` para la malla de lejos y la de sombra.

## La carpeta `lamina/`: de tres vistas a una cara
Trabaja con dos láminas, `joven.jpg` y `curtida.jpg` (frente, tres cuartos y perfil). No están en el repositorio: se guardan con los archivos del proyecto. Rutas: `HORNO` (la carpeta de trabajo de arriba), `MPFB_TARGETS` y `LAMINA` (esta carpeta, para `cara.py`, `mechas.py` y `pelo.py`).

- `marcas.py`: busca 478 puntos de la cara en cada vista. `ajusta.py`, `resuelve.py` y `campo.py`: mueven la malla de MPFB hasta que ojos, nariz, boca, orejas y perfil caen encima, y dan las tres cámaras → `ajuste.npz`.
- `luz.py`: qué parte de la lámina es luz. `pinta.py`: proyecta las tres vistas en la hoja y las cose. `acaba.py`: quita luz y mechones, saca relieve, poro y brillo → `cara0_*` (joven) y `cara1_*` (curtida).
- `remate.py`: el último repaso, después de `acaba.py`: tono igual al de los brazos, rojo del sol, pelo corto pintado bajo el nacimiento, espalda de la oreja y ojeras más suaves en la joven. Escribe los `.webp` definitivos y `orejas.npz` (qué puntos son oreja), que usan `monta.py` y `pelo.py`.
- `nace.py`: dónde hay pelo en la lámina. Saca la mancha del pelo de las tres vistas y dice, en cualquier punto de la cabeza, a cuántos milímetros está del nacimiento. Lo usan `melena.py`, `peina.py` y `remate.py`: si se toca, se rehacen los tres.
- `peina.py`: cada mechón sigue la dirección que llevan las hebras en la foto, se curva en gancho y acaba en punta. Los 12 rizos de la frente están calcados a mano (lista `FR`). El lado que la lámina no enseña mira la otra mitad en espejo, pero corrido unos milímetros y con otro reparto. `MIRA=foto.png` dibuja los mechones encima de la lámina.
- `camaras.py` → `camaras.json`: las cámaras de la lámina, para que `banco.html` fotografíe desde el mismo sitio (`foto({cv:…, luz:'plana'})`).
- `iguala.py j|c`: compara esa foto con la lámina y corrige el color por zonas. Se repite `iguala.py`, `acaba.py`, `remate.py`, `monta.py` hasta que deja de cambiar (cuatro vueltas la joven, dos la curtida).

`piel_mh.py` parte de dos hojas de piel de MakeHuman, CC0: `skin_middleage_caucasian_male.jpg` y `skin_old_caucasian_male.jpg` (paquete npm `ara3d-data` 1.4.0, con la licencia en `LICENSE.txt`; la propia imagen lleva el sello de dominio público). Se guardan en la carpeta de trabajo como `mh_piel.jpg` y `mh_vieja.jpg`. Solo las usan brazos, piernas y manos.

En el juego lo montan `piel.js` (cuerpo, ojos y manos), `pelo.js` (pelo y barba) y `ropa.js` (qué lleva puesto, la túnica y la lana de la capa). `banco.html` enseña solo al soldado, con las luces del día, la tarde, la noche y la antorcha.

## Créditos
- Láminas de la cara generadas con Gemini a partir de una descripción; la persona no existe.
- Cuerpo y malla de la cara: MPFB / MakeHuman, CC0.
- MediaPipe Face Landmarker (Google, Apache 2.0): solo para medir las láminas; nada suyo va en el juego.
