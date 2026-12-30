# Horno de la ropa
Quita la coraza, las grebas, el casco y la capa al soldado y le pone debajo una túnica rota, las piernas y la cabeza. Necesita Python con numpy, scipy y Pillow. Desde una carpeta vacía de trabajo:

`python3 …/clases.py && python3 …/tunica.py && python3 …/hornea.py <nosala/datos>`

1. `clases.py`: mira la textura y separa metal, rojo y claro. 2. `ropa.py`: con eso, los huesos y la altura, dice de qué pieza es cada triángulo. 3. `tunica.py`: alisa y encoge el torso de la coraza, corta escote y sisas, hace la falda por anillos y las mangas como tubos, y saca las piernas de debajo de las grebas. 4. `hornea.py`: `datos/ropa.json` y `ropa.bin`. En el juego lo monta `ropa.js`.
