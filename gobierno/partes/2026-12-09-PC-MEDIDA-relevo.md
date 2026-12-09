# PC-MEDIDA — parte de relevo y encargo (09/12)

## Estado
- El encargo se lanzó tres veces el 09/12 y las tres arrancó **en la nube**: sin tarjeta gráfica ni pantalla (no hay
  `/dev/dri` ni `DISPLAY`; el navegador dibuja con SwiftShader). Las tres se pararon en el paso 1. **No se midió ni grabó nada.**
- En el ordenador del usuario (Windows) **no había copia del repositorio**: por eso la app decía «Esa carpeta no es un clon».
  El repositorio es público: se clona sin entrar en GitHub.
- No se tocó código del juego, tablero ni bitácora. Gasto: mínimo (solo conversación para arrancar la sesión local).
- Falta: todo el encargo de abajo. Lo hace la primera sesión que corra **en el ordenador del usuario**.

## Encargo
Eres una sesión de AQVILA que corre **en el ordenador del usuario** (con tarjeta gráfica). Español llano y frases cortas:
el usuario es médico, no programador, y juzga por lo que ve. No le preguntes salvo lo imprescindible (norma «delegado» de
`CLAUDE.md`). **No le pidas que escriba órdenes en una terminal: no sabe; hazlas tú.** Norma de `CLAUDE.md` §7: sin Fable;
dirige Opus. Si no corres con Opus, dilo en una línea antes de gastar.

### Por qué existe esta tarea
Hasta ahora todo se probó en la nube, sin tarjeta gráfica: el juego iba a unas 3 imágenes por segundo. Por eso nadie pudo
juzgar el tacto del duelo, ni medir la fluidez, y los vídeos se grababan cuadro a cuadro (lento y caro). En este ordenador
eso ya se puede hacer. **Esta sesión mide y graba; no construye ni arregla código del juego.**

### Prepara
1. Mira qué hay instalado: `git`, `node`, Python, Playwright o Chrome, `ffmpeg`. Lo que falte, instálalo tú (en Windows,
   `winget`) o usa lo que haya (`python -m http.server` o `npx http-server`; el Chrome del usuario si no hay Chromium de
   Playwright). Si sale una ventana pidiendo permiso, dile al usuario en una línea que la acepte.
2. `git fetch origin ob-p1-muro-hoplitas claude/roman-strategy-mobile-game-bx9oq2` y trabaja sobre la punta de
   `ob-p1-muro-hoplitas` (ahí están el motor por hombres `js/batalla/` y la escena `gobierno/maquetas/muro/`).
3. Lee solo: `CLAUDE.md`; de `gobierno/specs/BATALLA-VIVA.md` (si no está en tu rama, tráela de la rama de trabajo)
   «Diagnóstico», «Qué verá el jugador», «Criterios de aceptación» y «Rúbrica del examen»; y el último parte
   `gobierno/partes/*VIVA*` o `*CERCA*` que haya, para saber qué está construido hoy.

### Qué tienes que hacer
1. **Comprueba que hay tarjeta gráfica de verdad**: sirve el repo y abre `gobierno/maquetas/muro/?choque30=1&fps=1` con
   Playwright en un Chromium **con cabeza y sin swiftshader** (o en el Chrome del usuario). Apunta qué tarjeta usa
   (`WEBGL_debug_renderer_info`). Si sale render por software (SwiftShader, llvmpipe), dilo y para.
2. **Mide la fluidez** (imágenes por segundo, media y peor segundo) a 844×390 y a 390×844 en: el choque de 30 s
   (`?choque30=1`), el duelo (`?momento=mano&vivo=1`) y, si ya existe, la batalla nueva (`?batalla=1&semilla=3`). De hombro
   y de arriba. Es el primer dato real de fluidez del proyecto (CA28 pide ≥ 30 en su móvil; el ordenador es otra máquina, dilo).
3. **Graba a velocidad real, con sonido**, vídeos cortos (≤ 15 s, 1688×780 o lo que dé la pantalla): choque, duelo jugado
   pulsando Escudo y Golpear, marcha, huida, y la batalla nueva si existe. Guárdalos en `gobierno/capturas-tarea/PC-*.mp4`.
4. **Juega el duelo a mano** 2 minutos (o con el piloto si no hay quien pulse) y contesta lo que los exámenes no pudieron:
   ¿se para a tiempo sin mirar los botones?, ¿pulsar pronto se nota distinto?, ¿el intercambio de golpes va a compás?,
   ¿los caídos se mueven en el suelo? Con el segundo de vídeo que lo prueba.
5. **Mide cuánto tardan aquí las pruebas**: `node gobierno/juez-area.mjs batallas --rapido` y
   `node gobierno/juez-area.mjs batallas` (en la nube: 48 s y 13–25 min). Solo medir; si algo falla, apúntalo, no lo arregles.
6. Si el móvil del usuario está conectado por USB con la depuración activada, mide también allí la fluidez (Chrome remoto).
   Si no, dilo en una línea y sigue.

### Si el usuario te enseña Rome II (u otro juego comercial)
Vale como **referencia para mirar**: clips o capturas suyas de cómo se ve y suena un choque de hoplitas, puestos al lado de
los nuestros. Escribe la ficha de ideas en `gobierno/estudios/REF-batallas-referencias.md` (qué se ve, qué idea se toma, qué
no se promete). **No se guardan en el repositorio** y **nunca se extraen de sus archivos modelos, animaciones, texturas,
sonidos ni código**: lo prohíbe `CLAUDE.md` §2 y §7. Ideas sí; su arte y su código, no.

### Gasto y límites
Presupuesto 1,5 M, tope 3 M (`node gobierno/gasto.mjs` a mitad). No tocas: código del juego, tablero, bitácora, `main`. Sin PR.

### Cierre
Parte `gobierno/partes/<fecha>-PC-MEDIDA.md`: tarjeta gráfica, tabla de imágenes por segundo, tiempos de las pruebas, lo
visto en el duelo en vivo con sus segundos, lista de vídeos, y qué cambia para las sesiones siguientes (por ejemplo: «los
exámenes de batalla, desde ahora, en este ordenador»). Commit y push a `ob-p1-muro-hoplitas`. Al usuario: tres líneas en
llano y los vídeos, con la ruta de la carpeta donde están.
