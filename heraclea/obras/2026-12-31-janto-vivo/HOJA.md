# Janto vive a lo suyo

## Hilo
Diseñar los monstruos y animales de Nosala. Código en la rama `claude/project-thread-tae07m`; guía, `nosala/ANIMALES.md`.

## De dónde sale
- Idea del usuario: que sea un personaje y se mueva como un caballo.
- **Cuerpo:** dibujo nuestro, esculpido una vez con Meshy (cuenta de pago). Huesos, pesos, piel y movimientos, hechos aquí.
- **Tiempos de las patas:** orientados con medidas publicadas de paso y trote: Rhodin 2022 (PMC9657284), Clayton y Hobbs 2019 (PMC6826507). Son caballos de doma y de silla: del galope apenas hay cifras, va a ojo. Las posturas no salen de ninguna grabación de caballo.
- **Cómo se mueve:** en vivo. Cada casco decide dónde pisa y se queda clavado; el cuerpo, el cuello y la cola van detrás del peso (`nosala/cuatro.js`).
- **Carácter:** invención nuestra (`nosala/genio.js`): pasta, te oye, viene a olerte, te sigue, juega, se aparta, te da con el morro.
- **Soldado:** actores de la CMU (mocap.cs.cmu.edu, NSF EIA-0196217; uso libre, también comercial, salvo revender los datos).

## Qué se probó y se descartó
- Gestos fijos fundidos unos con otros: era lo que lo hacía artificial. No volver ahí.
- Datos de caballos reales grabados (PFERD, doi.org/10.7910/DVN/2EXONE): existen, pero no confirmamos si su licencia permite usarlos. No se han usado.

## Notas
- Usuario, sobre la versión anterior: «Todavía no siento como un personaje a jabro, mejora las mecánicas y dal fluidez a las animaciones y que se mueva más natural como un caballo». Sobre esta, solo ha hablado de la subida (un 2, ya rehecha) y de los tirones en el ordenador.
- A ciegas: 6,3 y luego 7 (moverse como caballo, 7,5; carácter, 6,5). Después se rehicieron la caricia, el juego y el jinete, sin otro examen.

## Qué sigue flojo
- El carácter, por debajo del movimiento.
- Las palmas no se adaptan del todo a la piel al acariciarlo.
- El galope, sin medidas reales detrás.

## Qué se puede cambiar
- **Fácil:** velocidades, altura del paso, cuánto se inclina en la curva, con qué frecuencia hace cada cosa, cuánto tarda en fiarse.
- **Medio:** gestos nuevos (beber, tumbarse, revolcarse, rascarse, nadar).
- **No:** volver a esculpirlo; que hable (es una regla del personaje); dos golpes de casco seguidos: siempre son tres.
