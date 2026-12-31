# Entrar andando en el Monte Partido
Se anda por la ciudad con el dedo, se toca lo que falla y sale un aviso con las palabras, el sitio exacto, la pieza y una foto.

**Cómo está hecho.** La ciudad entera pesa 1,7 millones de triángulos: un móvil no la mueve. Por eso no se aligera: el mismo motor que hace las fotos de `foto.mjs` saca, en 56 puntos del paseo, seis fotos en redondo y su relieve. El visor estira cada foto sobre su relieve y pasa de un punto al siguiente. Se ve igual que las fotos; solo se está donde hay punto (cada 4 o 5 metros), y nada se mueve.

| Paso | Orden |
|---|---|
| Plano desde arriba y alturas | `node planta.mjs` |
| Puntos y pasos entre ellos | `python3 nodos.py` (salen en `nodos.json`) |
| Fotos (unos 25 s por punto; dos a la vez van bien) | `node capta.mjs foto 0 56`, o solo los que cambian: `node capta.mjs foto 12,13,14` |
| Juntarlas e igualar las costuras | `python3 empaca.py foto visor/base` |
| Nombres de las piezas y zonas | `python3 sitio.py` (sale `visor/sitio.json`) |

**Antes y ahora.** Con la ciudad cambiada en otra carpeta: `CIUDAD=<su nosala-ciudades> node capta.mjs foto-nueva 12,13` y `python3 empaca.py foto-nueva visor/nueva`. Luego, en `VER` de `sitio.py`: `[{"id":"base","titulo":"la de antes"},{"id":"nueva","titulo":"la nueva","nodos":[12,13]}]`. Añade `"ciudad":"<su nosala-ciudades>"` para que cada pieza salga con el número que tiene en esa versión. En esos puntos aparece el botón «Ver la nueva».

**Avisos** (los de los visores de movimientos): manda `taller-mandos` al abrir y `taller-senal` al señalar, con `movimiento:"monte-partido"`, `parte`, `cuerpo` (sitio, pieza y punto en texto), `foto`, y además `x, y, z, pieza, camara`. Recibe `taller-ver` con esa `camara` (y `x, y, z`) para volver al mismo punto, `taller-quitar` y `taller-pausa`.

**Dentro de un panel bajo** (El taller): los botones encogen, lo señalado se centra solo y `taller-mandos` y `taller-senal` llevan `titulo`. Recibe también `taller-senala`, que enciende «Señalar». La primera versión de `sitio.json` es la que se abre. Para enseñar un trozo nuevo: en `VER`, `nodos` son los puntos refotografiados, `ciudad` su carpeta y `empedrado` los puntos seguidos cuyo suelo es una sola obra (así «Señalar» lo nombra); y `EMPIEZA='{"nodo":4,"yaw":2.25,"version":"suelo"}'` abre el paseo encima de lo nuevo.

**Pruebas.** Panel bajo: `DIR=. PAG=/marco-bajo.html node prueba.cjs ./prueba-bajo.cjs`. `node prueba.cjs ./prueba-andar.cjs` (con dos versiones puestas) y `DIR=. PAG=/marco.html node prueba.cjs ./prueba-marco.cjs`.

Las fotos (unos 38 MB) no están aquí: se rehacen con las órdenes de arriba.
