# MN5 · Portada nueva · plan (01/12/2026)

**Cambio de alcance (usuario vía vigía 5, 01/12, «2B»)**: ahora **solo la portada**. Ciudad, escaramuzas y campaña quedan para después;
lo visto de ellas va apuntado abajo, sin maqueta. Presupuesto rebajado a 1 M (tope 2 M).

Sesión MN5 (Músculo + taller de Arte). Encargo: `PROMPT-politeia-y-menus.md`, «Encargo B» con las «Correcciones del usuario (01/12)».
Esta fase es **solo plan y maquetas**: no se ha tocado el juego (`js/`, `index.html`, `css/`, `sw.js`).
Sirve a la línea de `OBJETIVOS.md` del juego que se entiende y se maneja en el móvil (menús y portada).

Visión nueva (usuario, 01/12): AQVILA es **un simulador de la vida en la Antigüedad**. La portada ofrece «Crea tu ciudad» (griega o
romana), «Vive la historia», «Batallas», «Politeia» y «Con amigos · próximamente». Subtítulo propuesto: **«Vida en la Antigüedad»**.

---

## 1. Lo que haría un diseñador de interfaces de primera (y no se pidió)

- **Un sistema de diseño de una página** (`gobierno/maquetas/mn5/comun.css`, ya escrito y usado por las tres maquetas):
  - Dos letras: **Cinzel** (títulos y botones grandes, ya está en `assets/fuentes`) y la **letra del sistema** para todo lo demás
    (se lee mejor pequeña que Georgia o Cinzel).
  - Tres colores: **noche** `#0d1117` (fondo), **oro** `#e2b65a` (lo que se toca), **papiro** `#efe3c8` (texto). Un rojo solo para avisos.
  - Medidas fijas: letra mínima **14 px** (cuerpo 16), zona de toque mínima **48 px** (la regla de «enano» es 44), margen lateral 16 px,
    separaciones 8/16/24.
  - Un juego de **17 iconos del mismo trazo** (línea de 1,75, 24 px): ciudad, rollo, espada, urna, amigos, martillo, columna, casco,
    mapa, grano, moneda, gente… Hoy conviven emojis, iconos rellenos y dibujos de bronce.
- **Inventario de pantallas** (lo que hay hoy, medido; ver §3): portada, Partida nueva, ficha de polis, campaña, ciudad y sus seis
  pestañas (Ciudad, Senado, Saber, Tropas, Mapa, Imperio), en vertical y en horizontal.
- **Lo frecuente, grande; lo raro, guardado.** En la ciudad se toca sin parar Construir, Gobierno, Ejército y Mapa: cuatro botones
  grandes con nombre. Saber, Imperio, Crónica, Opciones van en «Más».
- **Una sola forma de cerrar y de volver**: la ✕ siempre arriba a la derecha de la hoja; «Volver» siempre la flecha arriba a la izquierda.
- **La portada como portada viva**: «Continuar» con tu ciudad, el año y los habitantes; versión y novedades; % hacia la 1.0;
  el cuadro de fondo cambia según tu partida (polis griega o ciudad romana).
- **Minimalista no es vacío**: cada cosa en pantalla tiene una razón. Fuera de la portada los créditos largos (van a «Créditos»,
  la licencia CC BY-SA se sigue cumpliendo allí y en el README).

## 2. Material crudo

- **Capturas reales de hoy**: 16 capturas `gobierno/capturas-tarea/MN5-antes-{v,h}-*.jpg` (390×844 y 844×390), hechas por
  `gobierno/MN5-enanos.mjs`, no por lo que dicen los documentos.
- **Arte de los concursos guardados** (inventario completo de 13 concursos hecho por un agente lector; resumen):

| Concurso | Qué fue | Nota / ganador | ¿Llegó al juego? | Arte y licencia | Valor para portada |
|---|---|---|---|---|---|
| K (11/11) `maquetas/concurso` | Interfaz de gobierno y guerra | Cartas 73/90, General 72/90 | No (se repitió) | SVG/CSS propio | Bajo |
| K2 `concurso2` | 2.ª ronda | Ciudad 61, Legado 60 | Solo ideas | SVG/CSS + renders 0 A.D. (CC BY-SA 3.0) | Bajo |
| K6 batalla `concurso3` | Friso, Cuaderno… | Friso 34 | No | SVG/CSS | Medio (greca de friso) |
| K6b/K6c `concurso4`, K6d `concurso5` | Campaña y batalla | Sin jurado (gasto) | No | SVG/CSS | Bajo |
| «K7» `concurso6` | Fresco, Denario, Tablilla… | Sin nota | No | SVG/CSS | Medio (marcos de fresco) |
| K8 `concurso7` | Cianotipo, bronce, cerámica | Sin nota | No | SVG/CSS | Medio-bajo (paleta griega) |
| K9 `concurso8` | Ánfora, friso, vaso de caza | Sin nota | No | SVG/CSS | Medio (figuras rojas, greca) |
| K11 `maquetas/menus` | Menús | Hojas 118/150 | **Sí** (K12a/K12b) | SVG/CSS | Medio (Códice) |
| K6 (17/11) `concurso/k6` | Tropas | Bloques 25/30 | En pausa | SVG/CSS | Bajo |
| K7 (16/11) `concurso9` | Ciudades y rutas | Puerta 100/105 | Sí (K7a–e) | SVG/CSS | Bajo |
| CD0b `ciudad-nueva-concurso` | Ciudad desde arriba | Ganó 3D + suelo pintado | Sí (CD1) | Código propio | **Alto** (lámina sepia «AQVILA PLANVM») |
| GM43d `testudo-concurso` | Arte del testudo | B 84 | No (rama aparte) | 0 A.D. + Poly Haven **CC0** | Medio (cielos CC0) |
| PL6 `assets/politeia` | Escenas de Politeia | Sin examen de aspecto | Sí (v181) | **FLUX.1-schnell** (Apache-2.0) → CC BY-SA 3.0 | **Alto** (8 cuadros pintados) |

  Lo que de verdad sirve como imagen es poco: **los cuadros de PL6** (pintura cálida, ya en el juego) y la **lámina CD0b**.
  Los concursos K… son capturas con la interfaz pintada encima: valen como **idea de estilo** (friso, códice, fresco), no como fondo.
- **Galería rescatada** (`gobierno/maquetas/mn5/gal/g1…g8.webp`, miniaturas): g1 polis al atardecer (PL6), g2 ágora (PL6),
  g3 Roma desde lo alto (portada actual, render 0 A.D.), g4 lámina sepia CD0b, g5 fresco K7, g6 friso de figuras rojas K9,
  g7 menú Códice K11, g8 cielo CC0 (GM43d).
- **Láminas del usuario**: `gobierno/referencias/` no existe (se quitaron del repositorio, regla del 19/11). Se usó la ficha de ideas de PL6.
- **Lo que faltaba y se genera gratis**: un **cuadro romano pintado** a juego con los griegos (hoy lo romano solo es render 3D y
  choca). Se genera con FLUX.1-schnell en la propia máquina (sin pago); resultado y estado en el parte.

## 3. Métodos y herramientas

- **Auditoría de enanos** con Playwright: `node gobierno/MN5-enanos.mjs`. Recorre cada pantalla, mide cada texto visible encima
  (no lo tapado) y cada cosa que se toca. «Enano» = letra < 14 px o zona de toque < 44 px. Datos en `gobierno/estudios/MN5-enanos.json`.

  **Resultado de hoy (vertical, 390×844):**

  | Pantalla | Textos enanos | Botones enanos | Letra más usada |
  |---|---|---|---|
  | Portada | 7 de 14 | 0 de 4 | 12 px |
  | Partida nueva (elige polis) | 17 de 37 | 0 de 9 | 12–13 px |
  | Ficha de polis | 13 de 28 | 0 de 1 | 10–12 px |
  | Campaña | 12 de 24 | 0 de 8 | 12 px |
  | Ciudad | **14 de 14** | 1 de 12 | 9–12 px |
  | Senado | 37 de 47 | 3 de 18 | 10–13 px |
  | Saber | 21 de 34 | 0 de 8 | 12–13 px |
  | Tropas | **49 de 52** | 5 de 12 | 11–12 px |
  | Mapa | **44 de 44** | **15 de 23** | 10–12 px |
  | Imperio | 25 de 51 | 0 de 16 | 10–11 px |
  | **Total** | **239 de 345 (69 %)** | **24 de 111 (22 %)** | |

  En horizontal (844×390) la portada y sus vistas dan 47 de 89 textos enanos, 0 botones.
  Conclusión: los botones casi siempre se pueden tocar; **lo enano es la letra** (12 px es la talla más repetida del juego),
  sobre todo en Ciudad, Tropas y Mapa. El mapa tiene además 15 etiquetas de ciudad de 26 px de alto para tocar.
  Limitación: «Escaramuzas» y «Opciones» de la portada se abren con otra ruta que el recorrido no pulsó; se medirán al construir.
- **Maquetas** (HTML a 390 px, `gobierno/maquetas/mn5/`), medidas con `node gobierno/MN5-maquetas.mjs`:
  - **A · Cuadro vivo** (`A-portada-cuadro.html`): un cuadro grande de tu ciudad, «Continuar» encima, «Crea tu ciudad» con dos
    fotos (Polis griega · Ciudad romana), tres losas (Vive la historia, Batallas, Politeia) y «Con amigos · próximamente».
  - **B · Dos mundos** (`B-portada-dos-mundos.html`): la pantalla partida, Grecia a un lado y Roma al otro; tocas un lado para crear
    tu ciudad; debajo una lista sobria.
  - (Ciudad y Batallas se esbozaron antes del cambio de alcance y se retiraron; quedan para después.)
  - **Resultado: 0 textos enanos y 0 botones enanos en las dos portadas** (la portada de hoy: 49 de 103 textos enanos en vertical, 47 de 89 en horizontal; 0 botones).
- **Juez de aspecto** (`gobierno/juez-aspecto.mjs`) con ficha de objetivo: se usará en la fase de construir sobre las pantallas rehechas.

## 4. Qué demostrará que está bien (sin que lo juzgue quien lo hizo)

1. `MN5-enanos.mjs` da **0 enanos** en la portada y sus vistas, en vertical y horizontal.
2. **Capturas antes/después** de cada pantalla, una al lado de otra.
3. **Examen de una sesión que no lo construyó**, con el juez de aspecto: nota ≥ 8,5.
4. Jueces completos en APTO (una sola pasada, en la sesión de subida).
5. **El usuario elige** maqueta en su móvil (tres preguntas abajo).

## Tres preguntas al usuario

1. **Portada.** (A) «Cuadro vivo»: un cuadro grande con tu ciudad y botones en losas **(recomendada: todo cabe en una pantalla y
   el fondo puede ser tu propia ciudad)**. (B) «Dos mundos»: pantalla partida Grecia | Roma y una lista debajo.
2. **Subtítulo.** (A) «Vida en la Antigüedad» **(recomendada: corto y dice qué es)**. (B) «Crea tu ciudad, vive la historia».
3. **Cuadro de fondo.** (A) El de tu partida: polis si juegas polis, Roma si juegas Roma; sin partida, alternan **(recomendada)**.
   (B) Siempre el mismo cuadro.

## Para después (visto, sin maqueta)
- Ciudad: 14 de 14 textos enanos; propuesta en estudio: barra de cinco botones grandes (Construir, Gobierno, Ejército, Mapa, Más).
- Tropas 49/52, Senado 37/47, Mapa 44/44 textos y 15/23 botones enanos (etiquetas de 26 px de alto).
- Escaramuzas y campaña: una pantalla con carrusel de batallas, tamaño y dificultad en botones de 48 px.

## Después del «sí» (fase de construir, otra sesión)

- Portada nueva en `js/portada.js` + `css/portada.css` (y `index.html` si hace falta, como sesión «de paso»).
- Créditos largos a su pantalla; la licencia CC BY-SA 3.0 sigue citada.
- Cuadro romano pintado a `assets/laminas/` con su `LICENSE.txt` y lista sin conexión en `sw.js`.
