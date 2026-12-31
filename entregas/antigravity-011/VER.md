# 011 · Que el Cíclope se mueva en curva

El Cíclope (y los demás animales que reproducen posturas grabadas en `nosala/bicho.js`) ya interpola en curva cúbica (Catmull-Rom, igual que `muestra` en `nosala/mov.js`) en vez de ir en línea recta entre posturas, reduciendo a menos de la mitad las sacudidas de manos y cabeza al andar y hasta un 76 % al golpear.

Todavía queda flojo que en golpes muy bruscos como `machaca` la grabación original a 24 cuadros por segundo sigue teniendo cambios fuertes de aceleración propios de la captura (aunque la sacudida baja un 46 % en manos y un 68 % en la cabeza), y falta la comprobación en un portátil o móvil real.

## Fotos

![Antes y después del Cíclope andando y golpeando, con la gráfica de sacudida en manos](ciclope-antes-despues.jpg)

![Los otros once animales que pasan por el mismo bucle de bicho.js, revisados uno a uno](otros-animales.jpg)

## Vídeo

- [Vídeo antes y después juntos: Cíclope andando y golpeando a cámara lenta (1,00 MB)](https://github.com/alvariitoSW/Bot-travian/raw/antigravity/ciclope-curva/entregas/antigravity-011/ciclope-antes-despues.mp4)
