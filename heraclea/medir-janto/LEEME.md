# Medir a Janto en el portátil del usuario
Servir esta carpeta por http en local y abrir, de una en una, con la ventana visible y sin tocar nada (unos dos minutos cada una):
1. `index.html?mide` — como queda ahora.
2. `antes.html?mide` — con la crin de antes (la que ve el usuario en su página).
3. `index.html?mide&c=.5` — con el campo del móvil.
4. `antes.html?h=720&c=.85` con un toque en «Entrar» y a caballo: no hace falta, solo si algo no cuadra.

Acaba cuando pone «Terminado.» arriba a la izquierda. El resultado está en `window.MEDIDA` (y en pantalla): tarjeta, ventana, dpr y, por caso, ips medias, peor 1 %, ms de cuentas, ms de mandar a la tarjeta, ms de tarjeta (si el navegador lo da), tirones de más de 50 ms con su segundo, líneas, hierba, miles de triángulos y llamadas. El primer caso es sin Janto. Dejar los JSON en `resultados/`.
