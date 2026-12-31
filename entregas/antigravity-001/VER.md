# Entrega 001 · Que manos y pies toquen la pared al escalar

Se ha añadido un módulo pequeño solo para el gesto `trepa` (`nosala/lab/trepa.js`, enganchado en `nosala/lab/jugadas.js`) que inclina suavemente el pecho hacia la roca y clava manos y pies en sus presas fijas durante cada agarre (pasando de flotar 12–16 cm a tocar la pared a ~0,5–1,1 cm de media y con 0,00–0,79 cm de deriva).

Lo que sigue algo flojo es que, al respetar el giro local de la muñeca para no forzarla, las puntas de los dedos de la mano izquierda oscilan entre -4,0 y +2,6 cm sobre el relieve al pasar el cuerpo por delante, y en `revisa.mjs trepa --detalle` la cadera izquierda sube de 1 % (5°) a 2 % (6°) y el tirón de 1,4 a 3,1 cm en el salto de ciclo original (`2,50 → 0,01 s`).

## Antes (`nosala/sala.html#trepar`, vista de músculos)
![Escalar una pared antes](trepa-antes.jpg)

## Ahora (`nosala/sala.html#trepar`, vista de músculos)
![Escalar una pared ahora](trepa-despues.jpg)
