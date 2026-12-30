# Horno del cuerpo, la cara y la ropa
Hace el cuerpo del soldado (cara, ojos, pelo, barba, brazos, manos con dedos, piernas y pies) y la túnica que lleva debajo de la armadura. Necesita Python con numpy, scipy, Pillow, trimesh y embreex, y Blender con MPFB (MakeHuman, CC0) para el primer paso. Desde una carpeta vacía de trabajo, en este orden; `<datos>` es `nosala/datos` y `<targets>`, la carpeta `data/targets` de MPFB:

1. `clases.py` y `tunica.py`: miran el soldado viejo y dicen de qué pieza es cada triángulo (casco, coraza, grebas, piel).
2. `persona.py` (dentro de Blender): un hombre de MPFB entero. Su salida se guarda como `persona0.npz`.
3. `forma.py <targets>`: le da su cara (tabique, pómulos, bolsas, un lado distinto del otro) y el cierre de los párpados → `persona.npz`, `parpado.npy`.
4. `cuerpo.py`: lo pone en la postura de reposo del soldado, con sus 36 huesos, y escribe `cab.npz`.
5. `dedos.py`: quince huesos por mano y cuatro posturas: suelta, abierta, puño y agarrar un palo. Detrás, `vivas.py`: las de la mano viva (floja, trote, prieto, lista y tensa), que van en `nosala/dedos.js`.
6. `tela.py`: la túnica: camisa, falda, ribete y cinto.
7. `atlas.py` y `sombra.py`: el reparto de la hoja y la sombra que se hace el propio cuerpo.
8. `piel.py`, `cara.py`, `hoja.py`: color, relieve y brillo → `piel_c.webp`, `piel_n.webp` (rojo y verde, relieve; azul, brillo). `cara.py` usa `piel_mh.py` y `zonas.py` (por dónde crece el pelo).
9. `mechas.py` → `pelo.webp`, el dibujo de los mechones. `pelo.py`: planta pelo, barba, cejas y pestañas.
10. `monta.py <datos>` → `piel.json/.bin`. `hornea.py <datos>` → `ropa.json/.bin` y `pelo.webp`. Los dos usan `aligera.py` para la malla de lejos y la de sombra.

`piel_mh.py` parte de dos hojas de piel de MakeHuman, CC0: `skin_middleage_caucasian_male.jpg` y `skin_old_caucasian_male.jpg` (paquete npm `ara3d-data` 1.4.0, con la licencia en `LICENSE.txt`; la propia imagen lleva el sello de dominio público). Se guardan en la carpeta de trabajo como `mh_piel.jpg` y `mh_vieja.jpg`.

En el juego lo montan `piel.js` (cuerpo, ojos y manos), `pelo.js` (pelo y barba) y `ropa.js` (qué lleva puesto, la túnica y la lana de la capa). `banco.html` enseña solo al soldado, con las luces del día, la tarde, la noche y la antorcha.
