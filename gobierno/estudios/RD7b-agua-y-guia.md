# RD7b · Cómo guía What the Water Keeps sin flechas y por qué su agua parece agua (02/12/2026)

Skill `ingenieria-reversa`. **Una pregunta**: ¿cómo lleva al jugador sin carteles y qué hace que su agua parezca agua en un móvil?
Sirve a `OBJETIVOS.md`, Músculo: «aspecto cuidado y coherente; fluido en el móvil».

## Material crudo (y qué no se usó)
- **El original jugado** 16 min en Playwright (vertical 390×844 y horizontal), solo mirando: sin leer código, *shaders*, archivos ni red.
  Seis fotogramas en momentos fijos, con paleta medida y prueba de silueta (gris + desenfoque). Quedan fuera del repositorio
  (regla del 19/11), en el *scratchpad* de la sesión. A 1–2 img/s (render por software) solo se llegó a 2 de sus 8 lugares.
- **El autor** (Kevin Ngo): solo dos mensajes en X del 9/11 («Claude Fable 5.2 made this game demo… a boat ride through 8
  dreamlike worlds»). No ha publicado nada técnico. Lo de «suelta y te lleva la corriente» es de su propia pantalla de inicio.
- **Código libre leído en origen**: Fjord Flight (Prasenjit Nayak, MIT; agua en `src/lib/water.js`, `src/fjord/water.js`,
  cielo en `src/lib/atmosphere.js`) y Feather (Theo Tillberg, codevember-2026 día 12, MIT; `12/src/post.ts`).
- **Historia**: dictamen `gobierno/historia/tiber-ostia-roma.md`.

## Lo observado: cómo guía
1. **No es «sin carteles»**: hay ayuda de teclas que se va sola, el nombre del lugar al llegar y **un solo encargo de una línea**
   («sigue los farolillos hasta el arco de luces»). La frase solo nombra lo que ya se ve. Ni flechas, ni mapa, ni marcador.
2. **Lo más claro es la meta**: sol tras el puente, la fila de farolillos, el arco. La prueba de silueta lo confirma en 4 de 6 fotogramas.
3. **La proa es una cuña oscura** que apunta siempre al centro y al horizonte; el ojo la sigue.
4. **Camino de luces**: una fila diagonal de farolillos que se pierde hacia el fondo.
5. **Cauce encajado** (juncos, vallas, telas): se puede girar, pero hay poco sitio donde perderse. La vida va a los lados y deja el centro libre.
6. **Ayuda solo al desviarte** («gira con A D» cuando chocas). El cambio de lugar es un fundido a niebla y otra paleta.

## Lo observado: por qué el agua parece agua
1. **Una sola paleta**: el agua es el cielo un punto más oscuro, nunca un azul aparte.
2. **Lejos se funde con el cielo** (brillo 142 frente a 176) y casi sin contraste; **cerca es más oscura y con textura**. Es lo que hace el término de Fresnel.
3. **Reflejos estirados en vertical y rotos** bajo el sol y cada luz.
4. **Cosas sobre el agua** que dan escala: nenúfares, juncos que asoman.
5. **Se ve poca agua cerca**: la barca tapa el tercio bajo y esconde los defectos de cerca.
6. Bruma en el horizonte. **Sin espuma ni estela** en ningún fotograma.

## Cómo se hace en código libre (reescrito a WebGL, con crédito MIT)
Fresnel de Schlick (F0 = 0,02); la **misma función de cielo** para bóveda, bruma y reflejo; normales de 2–3 capas de ruido que se
deslizan, apagando las finas a lo lejos con `fwidth` (quita el «centelleo» en pantallas pequeñas); camino de brillos con dos lóbulos y
ruido de centelleo; orilla sin costura con transparencia por profundidad; viñeta (Feather). Sin espejo: duplicaría el coste.

## Traducción a AQVILA
Versión mínima: `tiber.html` (página del propio juego, con nuestro three.js y nuestro contador de fluidez): remontar el Tíber
de Ostia a Roma al ocaso. Lo que guía: lo más claro y cálido es Roma; hogueras de los sirgadores en fila por la orilla buena;
la cuerda de la sirga apunta hacia delante; brazos muertos más oscuros y fríos. Una sola frase de encargo, como el original.
Ficha de objetivo: `gobierno/aspecto/rd7b-tiber.md`.
