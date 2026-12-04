# Objetivo final · <ID> <nombre corto>

<!-- PLANTILLA «OBJETIVO FINAL» v2 (PO-DIVINO, 04/12/2026; sobre la v1 de PN-OBJ). OBLIGATORIA en toda tarea grande
     (más de 3 sesiones): Politeia, batallas, mar, ciudad (usuario 04/12, «A»). Las pequeñas siguen con
     `plantillas/especificacion.md`. Copiar a `gobierno/specs/<ID>.md`, rellenar y pasar:
         node gobierno/analizar.mjs --spec gobierno/specs/<ID>.md --estricto      (0 CRÍTICO y 0 ALTO para aprobarla)
     Por qué cada pieza (lecciones de la casa → regla):
       PN6 5/10 «falta juego»          → pilares, minuto a minuto con escenas E, dilemas escritos, rúbrica con anclas
       RD11 2/10, CT1 «una basura»     → «Esto NO vale», vara de aspecto ANTES de enseñar, nada de maquetas en texto
       Muro: 9 vueltas sin 8,5         → techo honrado antes de empezar y freno por pendiente (< 0,5 por vuelta = parar)
       Sesiones al doble de lo dicho   → presupuesto con lo medido, gasto a mitad de sesión, tareas de ≤ 6 CA
       «Te dije…» perdido en el chat   → regla de lo dicho en el chat + `Palabras de la bitácora` que analizar cruza
     Ideas de fuera (solo ideas): Anthropic, «Best practices for Claude Code» (hecho y prueba antes de construir;
     revisor que no construyó y solo lee) y «Harness design for long-running apps» (contrato de entrega; el
     examinador juega en vivo y suspende por criterio; el que se juzga a sí mismo es indulgente); spec-kit (MIT:
     qué y por qué, nunca cómo; dudas marcadas, no adivinadas); Gherkin (Dado/Cuando/Entonces, una regla por
     escenario); pilares de diseño (GDC, Duskers; Unpacking); «vertical slice» acotada (GDC, Volition); escalas
     ancladas en conductas (BARS); Definition of Done (Scrum.org). Fuentes: parte PO-DIVINO. -->

<!-- ===================== EL PROMPT (el vigía lo pega a la sesión que ESCRIBE el objetivo) =====================
Eres la sesión que escribe el OBJETIVO FINAL de <tarea grande>. No construyes nada. Español llano.
1. Lee: CLAUDE.md, gobierno/OBJETIVOS.md, el diseño o estudio de la tarea, los exámenes y partes que haya, y TODA
   decisión del usuario sobre ella (grep en BITACORA.md con: <palabras>). Si algo te falta, pregunta; no adivines.
2. Copia gobierno/plantillas/objetivo-final.md a gobierno/specs/<ID>.md y rellénala entera. Las 7 reglas:
   a. QUÉ y POR QUÉ, nunca CÓMO: nada de archivos ni funciones fuera de «Lo que ya hay» y del encargo.
   b. Todo criterio es Dado / Cuando / Entonces + Cifra + Captura con nombre + Se comprueba. Una regla por criterio.
   c. Cada decisión del usuario, LITERAL y numerada (D1…), casada con ≥ 1 criterio.
   d. El contenido (escenas, dilemas, frases) se escribe AQUÍ, con fuente y dictamen. Nada de «se escribirá».
   e. Rúbrica con anclas 4/6/8/10 sacadas de exámenes de verdad.
   f. Techo honrado: si con lo que hay no se llega a la vara, dilo ya y pregunta (vara o medios).
   g. Cada tarea deja algo JUGABLE en el móvil y su examen corto; ≈3 M y ≤ 6 criterios por sesión.
3. analizar --estricto hasta 0 CRÍTICO y 0 ALTO. 4. Página ligera para el móvil con las capturas y ≤ 3 preguntas.
============================================================================================================== -->

**Plantilla**: objetivo-final v2
**Estado**: borrador <!-- borrador → aclarada → aprobada (con su «sí» literal) → en obra → convergiendo → cerrada -->
**Sirve a**: <línea de gobierno/OBJETIVOS.md>
**Área**: <cerebro | musculo | batallas | combate | animacion | graficos | mapas | arte | sonido | polis | mar>
**Rama base**: <rama con lo construido> · **Creada**: <dd/mm/aaaa> · **Prefijo de capturas**: `<PRE>`
**Palabras de la bitácora**: <4–8 palabras; analizar avisa si una decisión nueva con ellas no está copiada en D>
**Sustituye a**: <planes o carriles que deja de lado, sin borrarlos>

## Qué verá el jugador
**En una frase**: <la experiencia, en ≤ 30 palabras, en segunda persona: «eres…, haces…, sientes…»>

### Pilares (3–5)
<!-- Emociones o promesas, no funciones. Sirven para DECIDIR: ante una duda en obra, gana el pilar.
     Cada uno: qué es · se nota cuando (algo que se ve) · gana a (lo que se sacrifica por él). -->
- **P1 · <nombre>**: … · Se nota cuando: … · Gana a: …

### Escenas (el jugador minuto a minuto)
<!-- Cada fila es una ESCENA con ID (E1…): un momento que un examinador reproduce y captura. Las tareas dicen qué
     escenas dejan hechas; analizar exige que cada E tenga tarea. Una fila que no se puede capturar no vale. -->
| # | Cuándo | Qué se ve (palabras de pantalla) | Qué hace el jugador | Qué siente | Captura |
|---|---|---|---|---|---|
| E1 | 0:00 | … | … | … | `<PRE>-01-<nombre>.jpg` |
<!-- Tres tramos: los 3 primeros minutos · la primera vuelta del bucle (3–6 min) · la primera hora o la partida. -->

## Decisiones del usuario
<!-- LITERALES, con fecha y fuente: «- **D1** (dd/mm, bitácora|chat|cuadro): «…» → lo que obliga». Lo de otro que él
     aprobó, con su «sí» al lado. Toda D sale en algún CA («de D3»).
     REGLA DE LO DICHO EN EL CHAT: quien oiga al usuario algo sobre este objetivo (en cualquier sesión) lo copia aquí
     como D nueva ESE MISMO DÍA, con sus palabras, y lo dice en su parte; si cambia un criterio, lo marca «(cambia CAn)».
     No hace falta esperar al vigía: la spec no es el tablero. -->
- **D1** (dd/mm, bitácora): «…» → …

## Lo que ya hay
| Pieza | Estado | Por qué (examen, captura) |
|---|---|---|
<!-- ✔ se queda · ◐ se arregla · ✘ se quita (solo con «sí» del usuario). No se tira lo que funciona. -->

## Techo honrado
<!-- Antes de prometer: hasta dónde llega lo que tenemos (modelos, animaciones, render del móvil, motor) y qué riesgo
     puede romper el plan. Si el techo está por debajo de la vara, se dice AQUÍ y va a «Por aclarar».
     Cada riesgo: cómo se detecta pronto (prueba de 1 sesión) y qué se hace si sale mal. -->
| Riesgo | Techo con lo que hay | Prueba temprana | Si sale mal |
|---|---|---|---|

## Ficha de lo que se tiene que ver
<!-- 8–12 cosas en llano que cualquiera comprueba mirando las capturas. Es lo que se le enseña al usuario. -->
1. …

## Criterios de aceptación
<!-- 30–50 en una tarea grande, por bloques. Formato FIJO, en UNA línea:
     - **CA1** (de D1) · Dado <estado de partida reproducible: URL `?momento=…`, semilla, pasos> · Cuando <lo que hace
       el jugador, sin nombrar botones si no hace falta> · Entonces <lo que se VE u OYE> · Cifra: <umbral con número> ·
       Captura: `<PRE>-NN-nombre.jpg` (o «—» si lo prueba un comando) · Se comprueba: <comando | juez | examen | usuario>
     Una sola regla por criterio. «Cifra» siempre con número. Nada de «que quede bien». -->
### A · <bloque>
- **CA1** (de D1) · Dado … · Cuando … · Entonces … · Cifra: … · Captura: `<PRE>-01-….jpg` · Se comprueba: …

## Esto NO vale
<!-- Lo que pasaría las pruebas y aun así fallaría al usuario. Cada uno: descripción precisa de la imagen mala (o
     captura real de un examen: `capturas-tarea/PN6-6.jpg`) y el CA que protege. Catálogo de la casa, para copiar:
     ✘ texto sobre lámina o pantalla quieta (RD11, 2/10) ✘ manchas borrosas o «láminas vivas» (CT1) ✘ cifras e iconos
     sin leyenda (PL7) ✘ saltos de tiempo o relevos sin contar (PN6-6) ✘ lo resuelto vuelve (PN6-5) ✘ lo primero siempre
     es lo bueno (PN6) ✘ algo que solo se ve congelado y no en vivo (EX-OBP1e) ✘ mejora que solo nota quien la hizo. -->
- ✘ … (protege CA…)

## Contenido escrito
<!-- Lo que el jugador lee, oye y ve pasar, ESCRITO AQUÍ. Época: «Fuente:» y «Dictamen:» (histórico / probable /
     licencia de juego, con el porqué). Un dilema: 2–3 salidas, cada una con quién gana, quién pierde y QUÉ SE VE
     después, y ninguna gratis. Frases de pantalla, tal cual. -->

## Vara de aspecto (antes de enseñar nada)
<!-- Lo mira el director, a tamaño real, ANTES de publicar una página o pedir una nota. Un «no» = no se enseña.
     Nunca se enseña una maqueta de texto o lámina de algo que será 3D: la maqueta va en el mismo medio que el juego. -->
- [ ] Capturas a 2× (deviceScaleFactor 2), JPEG ≥ 85, de pie 390×844 y, si aplica, tumbado 844×390.
- [ ] Nítidas: se leen caras, bordes y letras al 100 %; ni manchas ni bandas.
- [ ] Se entiende sin leer el parte: lo que dice la ficha se ve en la imagen.
- [ ] Nada tapado ni cortado (rótulos, botones, cabeza del personaje).
- [ ] Lo que se mueve se enseña en vivo o en vídeo corto, no en foto congelada.
- [ ] La página para su móvil abre en un Pixel 5 emulado a ruta honda en ≤ 10 s, sin `<base href>` (OB-P1m).
- [ ] Juez de aspecto ≥ 8,5 si la ficha lo pide (`node gobierno/juez-aspecto.mjs <ficha>`).

## Rúbrica del examen
<!-- Para una sesión que NO construyó, que solo lee y juega EN VIVO (no fotos sueltas). Cada ancla describe algo que se
     ve, con un ejemplo real de la casa. El examinador: (1) mira las capturas ANTES de leer el parte; (2) juega 3
     partidas (nueva, pasiva, lista), de pie y tumbado, con cronómetro; (3) apunta cada momento de duda, confusión o
     aburrimiento con su minuto; (4) da nota por apartado con la captura que la prueba, o «no lo sé» si no pudo verlo;
     (5) al final escribe qué recuerda sin mirar. Nota de conjunto = media; NO pasa si un apartado < 7 o si falla un CA
     marcado «puerta». Un 8 o más sin captura que lo pruebe no cuenta. -->
| Apartado | 4 (roto) | 6 (flojo) | 8 (vale) | 10 (lo soñado) | Prueba |
|---|---|---|---|---|---|

## Fuera de esta tarea
<!-- Lo que NO se hace y a dónde va (tarea con ID, otra spec, nevera). -->

## Por aclarar
<!-- Máximo 3: «- [POR ACLARAR] Pn: … (A) … [recomendado] · (B) … Por qué: …» con la imagen o enlace al lado.
     Al contestar: «- Aclarado Pn (dd/mm, «A»): …», y se copia como D. -->

## Plan y presupuesto
<!-- Con lo MEDIDO (no lo deseado): construcción ≈3 M por sesión (PN1–PN5: 1,85–3,9), examen ≈1–1,5 M, objetivo
     ≈1–1,5 M. Tope = el doble (regla del usuario). Freno: (1) a mitad de sesión, `node gobierno/gasto.mjs`; si va por
     encima del 60 % con menos de la mitad de los CA, se recorta y se dice; (2) al 100 % del presupuesto, parte de relevo
     o aviso; nunca se pasa el tope sin «sí» del usuario; (3) por pendiente: si una vuelta sube < 0,5 la nota, o dos
     vueltas no suben, se para y se pregunta (seguir, recortar, cambiar la vara o los medios). -->
| Tramo | Sesiones | M (medido) | Tope |
|---|---|---|---|

## Tareas
<!-- En ORDEN de rebanadas: la 1.ª deja los primeros minutos JUGABLES de punta a punta y con el aspecto final, aunque
     sean pocos; las siguientes ensanchan. Nada de capas que solo sirven «para la siguiente». ≤ 6 CA por sesión.
     Columnas: Tarea · Qué se puede jugar al acabar · Escenas · Cumple (CA y D) · Capturas · M. -->
| Tarea | Qué se puede jugar al acabar | Escenas | Cumple | Capturas | M |
|---|---|---|---|---|---|

## Hecho quiere decir
<!-- La «definición de hecho» común de TODA tarea de esta spec; no se negocia (los CA sí, con el usuario). -->
1. Sus CA ✔, cada uno con su captura nombrada o la salida del comando pegada en el parte.
2. Sus escenas E se juegan de punta a punta en el móvil (390×844 y, si aplica, 844×390), sin errores de consola,
   y cada una se abre directa (enlace o semilla) para el examinador.
3. Examen corto de sus escenas por un agente que no construyó (≤ 0,3 M), con la rúbrica de arriba.
4. Vara de aspecto con sus seis síes. `node gobierno/juez-area.mjs <área>` APTO.
5. Lo nuevo que dijo el usuario, copiado en «Decisiones». Gasto medido en el parte, fila en «Convergencia».

## Encargo para cada sesión constructora
<!-- El vigía copia este bloque, cambia lo de <>, y lo pega como primer mensaje. Nada más. -->
```
Eres la sesión <TAREA> de AQVILA (<área>). Español llano; el usuario es médico y juzga por lo que ve en el móvil.
OBJETIVO: gobierno/specs/<ID>.md. Lee SOLO: «Qué verá el jugador», tus escenas <E…>, tus criterios <CA…>, los «Esto
NO vale» que los protegen, el contenido escrito <…>, «Vara de aspecto», «Hecho quiere decir» y tu fila de «Tareas».
Más CLAUDE.md y la skill de tu área (<skill>). Lo demás de la spec es de otras sesiones: no lo construyas.
AL ACABAR SE PUEDE JUGAR: <frase de la columna «Qué se puede jugar»>.
CÓMO: tú decides el cómo; el qué y el porqué están en la spec. Si un criterio choca con lo que ves, no lo cambies:
apúntalo en tu parte como pregunta. Si el usuario te dice algo nuevo, cópialo como D en la spec ese día.
PRUEBAS: <comandos>; capturas <PRE-NN…> a 2× en gobierno/capturas-tarea/; examen corto por un agente que no construyó.
GASTO: presupuesto <N> M, tope <2N> M. gasto.mjs a mitad; si a mitad llevas > 60 % con < la mitad de los CA, recorta y
dilo. Al acercarte al 45 % de contexto, parte de relevo y para.
NO TOCAS: tablero, bitácora, lista.json, areas.json, main; archivos de otras áreas (<lista>). Sin PR.
CIERRE: «Hecho quiere decir» entero; parte gobierno/partes/<fecha>-<TAREA>.md (CA ✔/✘ con su captura, nota del examen
corto, gasto, preguntas (A)/(B) con imagen); fila en «Convergencia» de la spec; commit y push a <rama>; aviso al vigía.
```

## Convergencia
**Tope: N M** · aviso al usuario al pasar el tope, si una vuelta sube < 0,5 o si un examen de puerta no llega a la vara.
| Vuelta | M gastados | CA cumplidos | Nota examen | Qué falta |
|---|---|---|---|---|
| 0 | 0 | 0/N | — | todo |

## Lista del vigía antes de abrir una sesión
<!-- Siete síes. Un «no» = la sesión no se abre: se arregla la spec. -->
- [ ] `analizar.mjs --spec … --estricto`: 0 CRÍTICO y 0 ALTO.
- [ ] La spec está «aprobada» con el «sí» literal del usuario copiado en Decisiones.
- [ ] La tarea nombra sus escenas, sus CA (≤ 6) y sus capturas, y deja algo jugable al acabar.
- [ ] El encargo es el bloque de arriba, relleno, sin añadidos que cambien el qué.
- [ ] El contenido que necesita ya está en «Contenido escrito».
- [ ] Presupuesto con lo medido y tope escrito; la vuelta anterior subió ≥ 0,5 (o el usuario dijo seguir).
- [ ] Lo que necesita de otras áreas está pedido como pase con fecha, y nadie más toca sus archivos.

## Referencias
