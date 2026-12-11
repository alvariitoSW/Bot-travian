# RD7b · Replanteo del estudio del agua, más profundo y no más grande (02/12/2026)

El usuario pidió, con una imagen de método y la skill `ingenieria-reversa`, replantear RD7. Pide un estudio más hondo,
no más ancho. Aquí van las cuatro respuestas y el encargo reescrito para una sesión nueva.

## Qué falló en RD7
Se miraron seis escenas a la vez y la skill pide una mecánica. Se construyó sin ver el original, sin fotogramas de
referencia y sin una ficha de objetivo. No se midió en el móvil del usuario. No se revisó la historia del Tíber.

## 1 · Lo que haría un profesional y no se pidió
- **Una pregunta, no seis.** «¿Cómo te lleva What the Water Keeps a donde quiere, sin carteles, y qué hace que su agua
  parezca agua en un móvil?»
- **Fijar el objetivo antes de construir.** Una ficha con 4–6 fotogramas de referencia: silueta, paleta de valores,
  movimiento, qué debe coincidir y qué no.
- **Probar la idea dentro de AQVILA** y no en un juguete aparte: llegar a Roma por el Tíber desde Ostia, con nuestro mapa
  y nuestro arte.
- **Historia.** En el s. III a.C. río arriba no se remaba: las barcazas (*naves caudicariae*) iban a la sirga, tiradas
  desde la orilla. Llegarían al puerto del Foro Boario, con el templo de Portuno y el Pons Sublicius. Pasa por la skill `historia`.
- **Criterio para parar** y presupuesto por hipótesis.

## 2 · El material más crudo
- **El juego en marcha**, no las reseñas: jugarlo en el móvil del usuario y grabarlo, o permitir su web en la red de la
  sesión. Solo se observa: no se leen sus *shaders* ni sus archivos, y nada suyo va al repositorio (regla del 19/11).
- **Las palabras del autor**: su hilo en X y lo que haya contado de cómo lo hizo.
- **Lo libre leído en origen**: el código MIT de Fjord Flight y Feather, que se puede leer y aprovechar citando al autor.
- **El mundo real**: fotos y vídeos de ríos al ocaso. Las fuentes del Tíber: Livio, Dionisio de Halicarnaso y la
  arqueología del Emporium y los Navalia.
- **Lo nuestro**: el agua actual (`js/gfx/ground.js`, `map3d.js`) y el contador de fluidez (`js/gfx/fluidez.js`) en su móvil.

## 3 · Métodos y herramientas
- **Fotogramas en momentos fijos** (original y nuestro), con Playwright y con el móvil. Paleta sacada de los fotogramas.
  Prueba de silueta: gris y desenfoque, para ver si se lee igual.
- **Agua**: término de Fresnel (refleja más cuanto más rasante se mira), cielo reflejado, normales que se deslizan,
  espuma por profundidad en la orilla y olas de Gerstner. Todo es técnica pública.
- **Guiar sin flechas**: jerarquía de luz y contraste, líneas que llevan la vista, sonido situado y encuadre. Charlas
  públicas: Journey, Firewatch.
- **Medida**: `renderer.info` (llamadas de dibujo, triángulos), contador de fluidez, `gobierno/arte.mjs` (peso, licencias)
  y `gobierno/juez-aspecto.mjs`.
- **Página lado a lado**: referencia y nuestro, en el mismo momento.

## 4 · Qué demuestra que está bien, aparte de nosotros
- **Juez de aspecto ≥ 8,5**, puesto por una sesión que no lo construyó, con la ficha de objetivo delante.
- **El móvil del usuario**: ≥ 30 imágenes por segundo sostenidas, con el contador; peso en MB.
- **Prueba de guía**: alguien que no lo hizo llega al destino sin flechas. Se mide el tiempo y los giros equivocados
  (examen de jugabilidad).
- **Dictamen histórico** con su fuente (skill `historia`).
- **Licencias limpias**: `arte.mjs` en verde y ningún archivo ajeno.

## Encargo reescrito (para una sesión nueva)
> Quiero una versión más profunda del estudio de What the Water Keeps, no una más grande. Skill `ingenieria-reversa`,
> UNA pregunta: ¿cómo lleva al jugador sin carteles y qué hace que su agua parezca agua en un móvil?
> 1. Material crudo primero: jugar el original (con su web permitida en la red, o con la grabación que te pase) y sacar
>    4–6 fotogramas en momentos fijos. Leer solo lo que el autor ha publicado. Del código libre (Fjord Flight, Feather; MIT),
>    leer el original. Nada del juego cerrado: ni código, ni *shaders*, ni archivos, ni capturas en el repositorio.
> 2. Ficha de objetivo antes de construir: qué debe coincidir (luz, paleta, movimiento, cómo guía) y qué no.
> 3. Versión mínima dentro de AQVILA, no aparte: remontar el Tíber de Ostia a Roma, fiel al s. III a.C. (barcazas a la
>    sirga, Foro Boario, Pons Sublicius), con dictamen de `historia`. Agua con Fresnel, espuma por profundidad y guía por luz y sonido.
> 4. Pruebas que no dependan de ti ni de mí: página lado a lado con la referencia, juez de aspecto ≥ 8,5 de otra sesión,
>    ≥ 30 fps en mi móvil con el contador, y una prueba de guía (llegar sin flechas, con tiempo).
> Presupuesto: declarar antes de empezar; tope, el doble. Enséñame capturas y pregúntame con botones.
