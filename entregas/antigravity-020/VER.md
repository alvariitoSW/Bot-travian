# Relevo 020 · El suelo de la calle del Monte Partido (tramo u = 57..80)

**Qué ha cambiado:** En el tramo `u = 57..80` (~23 m) se han sustituido los cuadrados repetidos de `losas` por una calzada poligonal encajada a la altura real del terreno (0–2 cm a la vista, faldón enterrado 10 cm para que ningún canto flote, 5–7 formas distintas con aristas gastadas, losas partidas/hundidas/levantadas por raíz, bordillos laterales, ramales a las 5 puertas/fuente y 5 huecos hundidos con lascas), acompañada de tierra cálida con arenilla (más clara y pisada en el centro, más oscura y húmeda junto a los muros) y 248 matas de hierba curva con puntas claras y paja seca que ondean con el viento existente.

**Qué falta o queda sin probar:** Solo se ha rehecho el tramo `u = 57..80` (la plaza y el resto de la calle a partir de `u = 81` quedan intactos hasta que el dueño lo apruebe); la cámara `(464,7; 12,7; 21,3)` cae en `u = 93,2` dentro del quicio de una casa fuera del tramo, y aunque el shader usa el viento `VI`/`racha`/`t`, la verificación se ha hecho con capturas fijas (sin grabación de vídeo ni prueba de rendimiento en portátil real).

## A la altura de los ojos desde (481,2; 13,3; 31,3)

![A la altura de los ojos antes y ahora](ojo-calle-antes-y-ahora.jpg)

## Primer plano a 1 metro y vista de la fuente

![A 1 metro y fuente antes y ahora](metro-y-fuente-antes-y-ahora.jpg)

## Escena oficial `calle` (foto.mjs --juntas)

![Escena calle antes y ahora](calle-antes-y-ahora.jpg)

## Pesos medidos (`node foto.mjs --juntas calle plaza barrio`, QN=1600)

- `calle`: **1.804 mil triángulos** (−2 % respecto a `pesos.json`: 1.838.133) · 437 dibujos (base 434).
- `plaza`: **1.449 mil triángulos** (−12 % respecto a `pesos.json`: 1.644.474) · 441 dibujos (sin tocar).
- `barrio`: **1.660 mil triángulos** (−8 % respecto a `pesos.json`: 1.811.256) · 451 dibujos (sin tocar).
- `fuente`: **1.257 mil triángulos** (base 1.359 mil) · 0 errores de JS ni de shader.
