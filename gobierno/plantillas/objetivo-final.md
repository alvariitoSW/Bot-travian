# Objetivo final · <ID> <nombre corto>

<!-- PLANTILLA «OBJETIVO FINAL ULTRA ESPECÍFICO» (PN-OBJ, 04/12/2026). Sirve para cualquier GRAN tarea del juego
     (más de 3 sesiones): Politeia, batallas, el mar, la ciudad. Parte de la plantilla SK1
     (`gobierno/plantillas/especificacion.md`, idea de spec-kit, MIT) y de la «ficha de lo que se tiene que ver» de OB1
     (`gobierno/estudios/OB1-objetivo-final-batallas.md` §5), que es lo que mejor ha funcionado.
     Las tareas pequeñas siguen con la plantilla SK1 corta.
     Copiar a `gobierno/specs/<ID>.md`, rellenar y pasar:
         node gobierno/analizar.mjs --spec gobierno/specs/<ID>.md --estricto
     Las secciones que lee el analizador (no cambiar sus títulos): «Qué verá el jugador», «Decisiones del usuario»,
     «Criterios de aceptación», «Tareas», «Convergencia». -->

<!-- ============================ EL PROMPT (lo que el vigía pega a la sesión que escribe el objetivo) ============================
Eres la sesión que escribe el OBJETIVO FINAL de <tarea grande>. No construyes nada.
1. Lee: CLAUDE.md, gobierno/OBJETIVOS.md, el estudio o diseño de la tarea, los partes y exámenes que haya,
   y busca en gobierno/BITACORA.md todas las decisiones del usuario sobre ella (palabras clave: <lista>).
2. Copia gobierno/plantillas/objetivo-final.md a gobierno/specs/<ID>.md y rellénala entera. Reglas:
   - Cada criterio es OBSERVABLE (qué se ve en una captura con nombre), MEDIBLE (una cifra: bots, juez, prueba,
     cronómetro) y EXAMINABLE (sale en la rúbrica con qué es un 6, un 8 y un 10).
   - Cada decisión del usuario se copia LITERAL, numerada (D1…), y cada una sale en al menos un criterio.
   - Escribe la experiencia minuto a minuto: 0–3 min, la primera vuelta del bucle y la primera hora.
   - Escribe los contraejemplos: qué NO vale aunque «funcione» (p. ej. texto sobre una lámina quieta).
   - El contenido (historias, dilemas, personajes, textos) se escribe DE VERDAD aquí, no «se escribirá».
     Lo de época lleva fuente y dictamen (histórico / probable / licencia de juego).
   - Presupuesto con lo MEDIDO: ≈3 M por sesión de construcción, ≈1–1,5 M por examen; tope = el doble.
   - Plan en tareas donde CADA tarea deja algo jugable y examinable en el móvil, en orden.
   - Como mucho 3 preguntas al usuario, (A)/(B) con [recomendado], cada una con imagen o enlace al lado.
3. Pasa el analizador en --estricto hasta 0 CRÍTICO. 4. Página ligera para el móvil del usuario.
================================================================================================================================ -->

**Estado**: borrador <!-- borrador → aclarada → aprobada → en obra → convergiendo → cerrada -->
**Sirve a**: <línea de gobierno/OBJETIVOS.md>
**Área**: <cerebro | musculo | batallas | combate | animacion | graficos | mapas | arte | sonido | polis | mar>
**Rama base**: <rama con lo ya construido> · **Creada**: <fecha>
**Sustituye a**: <planes o carriles que deja de lado, sin borrarlos>

## Qué verá el jugador
<!-- Una frase que quepa en el móvil. Luego la EXPERIENCIA MINUTO A MINUTO, en tres tablas cortas.
     Cada fila: minuto · qué se ve (palabras de pantalla, no de código) · qué hace el jugador · captura con nombre.
     Si una fila no se puede capturar, no es observable: reescríbela. -->
**En una frase**: …

### Los 3 primeros minutos
| Min | Qué se ve | Qué hace | Captura |
|---|---|---|---|
| 0:00 | … | … | `<ID>-01-<nombre>.jpg` |

### La primera vuelta del bucle (una estación, una batalla, un viaje: 3–6 min)
| Paso | Qué se ve | Qué hace | Captura |
|---|---|---|---|

### La primera hora (o la partida entera)
| Tramo | Qué pasa | Qué siente el jugador | Captura |
|---|---|---|---|

## Decisiones del usuario
<!-- LITERALES, con fecha y dónde se dijo (bitácora, chat, cuadro). Una por línea: «- **D1** (dd/mm, fuente): «…»».
     Lo que dijo otro (vigía, examen) y el usuario aprobó, se copia con su «sí» al lado.
     Toda D sale en algún CA («de D3») o en la columna Cumple de una tarea; si no, el analizador da CRÍTICO. -->
- **D1** (dd/mm, bitácora): «…»

## Lo que ya hay
<!-- Lo construido que se QUEDA (no se tira lo que funciona), lo que se ARREGLA y lo que SE QUITA (esto último solo
     con «sí» del usuario). Tabla: pieza · estado (✔ se queda / ◐ se arregla / ✘ se quita) · por qué (examen, captura). -->
| Pieza | Estado | Por qué |
|---|---|---|

## Ficha de lo que se tiene que ver
<!-- Estilo OB1: 8–12 cosas, en llano, que cualquiera comprueba mirando las capturas. Es lo que se le enseña al usuario. -->
1. …

## Criterios de aceptación
<!-- 30–50 en una tarea grande, agrupados por bloques. Formato FIJO, en UNA línea:
     - **CA1** (de D1) · Se ve: <qué, en qué captura `<ID>-NN-nombre.jpg`> · Cifra: <umbral medible> · Se comprueba: <comando / juez / examen / usuario>
     «Cifra» siempre con número: % de bots, segundos, píxeles, nº de casos, nota. Nada de «que quede bien». -->
- **CA1** (de D1) · Se ve: … · Cifra: … · Se comprueba: …

## Esto NO vale
<!-- Contraejemplos: cosas que pasarían las pruebas y aun así fallan al usuario. Cada uno dice qué CA protege.
     Ejemplos de la casa: texto sobre lámina quieta (RD11, 2/10); manchas borrosas (CT1); cifras e iconos sin leyenda
     (PL7); saltos de tiempo sin contar (PN6); crisis que vuelven tras resolverlas (PN6); «lo primero siempre es lo bueno». -->
- ✘ … (protege CA…)

## Contenido escrito
<!-- Lo que el jugador lee y oye, ESCRITO AQUÍ: escenas, dilemas, personajes, frases. Cada pieza de época con
     «Fuente:» y «Dictamen:» (histórico / probable / licencia de juego + por qué). Un dilema tiene 2–3 salidas,
     cada una con quién gana, quién pierde y QUÉ SE VE en el mundo después. -->

## Rúbrica del examen
<!-- La usa una sesión que NO construyó. Vara de conjunto: 8,0. Cada apartado con qué es un 6, un 8 y un 10, y qué
     capturas o cifras lo prueban. El examen se cronometra (minutos por vuelta del bucle) y juega de pie y tumbado. -->
| Apartado | 6 (flojo) | 8 (vale) | 10 (lo que soñamos) | Prueba |
|---|---|---|---|---|

## Fuera de esta tarea
<!-- Lo que NO se hace y a dónde va (tarea con ID, otra spec, nevera). -->

## Por aclarar
<!-- Máximo 3, cada una (A)/(B) con [recomendado], «Por qué» y la imagen o el enlace que hay que mirar. -->

## Plan y presupuesto
<!-- Con lo MEDIDO, no con lo deseado: construcción ≈3 M por sesión (PN1–PN5 dieron 1,85–3,9), examen ≈1–1,5 M,
     estudio ≈1–1,5 M. Tope = el doble; se avisa al usuario al pasarlo. Total y esperable. -->
| Tramo | Sesiones | M (medido) | Tope |
|---|---|---|---|

## Tareas
<!-- En ORDEN. Cada tarea deja algo JUGABLE en el móvil y EXAMINABLE (sus capturas). Una tarea que solo deja
     «base para la siguiente» no vale: se junta con la siguiente. Cada CA en al menos una fila.
     Columnas: Tarea (ID) · Qué se puede jugar al acabar · Cumple (CA y D) · Capturas · Tamaño y M. -->
| Tarea | Qué se puede jugar al acabar | Cumple | Capturas | M |
|---|---|---|---|---|

## Convergencia
**Tope: N M** · aviso al usuario al pasar el tope o con 3 vueltas sin subir la nota.
| Vuelta | M gastados | CA cumplidos | Nota examen | Qué falta |
|---|---|---|---|---|
| 0 | 0 | 0/N | — | todo |

## Lista del vigía antes de abrir una sesión
<!-- Cinco síes. Si alguno es «no», la sesión no se abre: se arregla la spec. -->
- [ ] La spec pasa `analizar.mjs --spec … --estricto` con 0 CRÍTICO.
- [ ] La tarea que se abre nombra sus CA y sus capturas, y deja algo jugable al acabar.
- [ ] El encargo copia la «Ficha», los contraejemplos que le tocan y los apartados de la rúbrica que sube.
- [ ] Presupuesto con lo medido (≈3 M construcción) y tope escrito; el usuario dio su «sí» si pasa de 3.
- [ ] El contenido que necesita (escenas, frases, dilemas) ya está escrito en «Contenido escrito», no se inventa en obra.

## Referencias
