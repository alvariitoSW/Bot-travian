# El cocodrilo, más natural

## Hilo
Diseñar los monstruos y animales de Nosala. Código en la rama `claude/project-thread-tae07m`; guía, `nosala/ANIMALES.md`.

## De dónde sale
- Idea del usuario: que te muerda y te zafes con un cuchillo, «como en el Far Cry». Del juego comercial no se ha copiado nada.
- **Cuerpo:** dibujo nuestro, esculpido con Meshy (cuenta de pago). Huesos y piel, hechos aquí.
- **Andar y correr:** tiempos y apoyos de Hutchinson y otros, 2019, 15 especies (doi.org/10.1038/s41598-019-55768-6).
- **Nadar:** Fish y otros, 2021, la onda crece hacia la punta de la cola (doi.org/10.1093/icb/icab021).
- **No hay grabación de un cocodrilo:** se calcula en vivo (`nosala/reptil.js`). El pecho manda; la grupa y la cola pasan por donde pasó; cada pata pisa y se queda.
- **Soldado:** actores de la CMU (mocap.cs.cmu.edu, NSF EIA-0196217; uso libre, también comercial, salvo revender los datos).

## Qué se probó y se descartó
- Movimientos fijos encadenados (el vídeo de las 07:45): se notaba el corte.
- Girarlo parado: parecía una peonza. Ahora solo gira avanzando.
- Primera vuelta en vivo: una mano se cruzaba por dentro del pecho (4,8 contra 5,3 del viejo). Corregido.

## Notas
- Usuario, sobre la versión anterior: «Está guay pero hay qu pulirlo más los movimientos del cocodrilo y q sea más natural». Sobre esta, todavía nada.
- A ciegas, dos exámenes: 6 contra 4,5 las dos veces. El listón es 7: no llega.

## Qué sigue flojo, por orden
1. Al arrastrarte, la mano de delante no se clava ni empuja a tirones.
2. En la sacudida, la pata de atrás no se abre para apoyarse.
3. No se encoge de golpe con cada cuchillada.
4. En la embestida falta una zancada entera.
5. El soldado no retrocede ni patalea con la pierna libre.
6. La espuma tapa las patas y la sangre parece confeti.

## Qué se puede cambiar
- **Fácil:** velocidad, fuerza de la sacudida, onda de la cola, cuánto se hunde, tiempos de cada gesto (tabla `GE`), color de la sangre, cámara.
- **Cuesta:** patas que empujan de verdad (hay que ligar la pata al avance del cuerpo); el pataleo del soldado (haría falta una persona grabada).
- **No:** volver a esculpirlo. Mide 4,5 m.
