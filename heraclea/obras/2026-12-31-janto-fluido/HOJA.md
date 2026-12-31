# Janto, sin tirones en ordenador

## Hilo
Diseñar los monstruos y animales de Nosala. Código en la rama `claude/project-thread-tae07m`; guía, `nosala/ANIMALES.md`.

## De dónde sale
- Queja del usuario en su ordenador (abajo). El movimiento es el del vídeo «Janto vive a lo suyo»; aquí solo cambia lo que cuesta.
- **Medido** con un perfil en un navegador en la nube, no en su portátil.
- **Cuerpo:** dibujo nuestro, esculpido una vez con Meshy (cuenta de pago). Huesos, pesos, piel y movimientos, hechos aquí.

## Qué se encontró
- La crin y la cola son 216 cuerdas de 9 nudos con peso y viento (`nosala/crin.js`). Hacían hasta 6 pasos de cálculo, más cuanto más lento iba el cuadro: un aparato justo se hundía solo.
- Ahora, 3 pasos como mucho y cuentas más baratas. A 20 imágenes por segundo, el cálculo de cada cuadro baja de 15,5 a 4,7 milésimas en nuestra máquina.
- La página suelta no bajaba la calidad sola. Ahora usa el regulador del juego (`fuerza.js`).

## Qué se probó y se descartó
- Culpar solo a la tarjeta gráfica: el procesador también se atascaba, y en eso el portátil va peor.
- Cambiar el aspecto de la crin: no hizo falta; la vieja y la nueva se ven iguales.

## Notas
- Usuario, antes del arreglo: «janto en el ordenador se ve muy poco fluido, y va a tirones, no se or que en el movil me funciona mejor». Después, todavía nada.
- Examen a ciegas: no se ha hecho.
- En un móvil, después del arreglo: casi siempre de 80 a 115 imágenes por segundo, con bajones a 38.

## Qué sigue flojo
- **Falta medirlo en el portátil.** Puede que allí haya que quitar más.
- Con todo al máximo, la escena pasa de 530.000 triángulos: casi 400.000 son hierba y unos 60.000, crin.
- No sé de qué son los bajones del móvil.

## Qué se puede cambiar
- **Fácil:** menos hierba, menos pelo, menos resolución en tarjetas flojas, sombra más simple.
- **Cuesta:** calcular la crin en la tarjeta gráfica en vez de en el procesador.
- **No:** quitar el tope de 3 pasos, o vuelven los tirones.
