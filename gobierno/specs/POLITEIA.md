# Objetivo final · POLITEIA · Atenas 594–479 a.C., vivida desde dentro

<!-- Hecha con gobierno/plantillas/objetivo-final.md (PN-OBJ, 04/12/2026). Comprobar:
     node gobierno/analizar.mjs --spec gobierno/specs/POLITEIA.md --estricto -->

**Estado**: borrador (propuesta para el «sí» del usuario; el vigía la pasa al tablero solo con ese «sí»)
**Sirve a**: `OBJETIVOS.md`, Cerebro / Politeia (`estudios/POLITEIA-objetivo-final.md`, aprobado 02/12 «1A»)
**Área**: polis (con mar, batallas y arte donde se dice)
**Rama base**: `pl10-motor` (PN1–PN5, 3b03617) · **Creada**: 04/12/2026 (sesión PN-OBJ)
**Sustituye a**: el Carril PN del tablero desde PN7 (PN7–PN22). PL9 v2 y el objetivo de 02/12 siguen mandando en el *qué*;
esta spec dice *cuándo está bien* y *cómo se mide*.

## Qué verá el jugador
**En una frase**: eres Solón en la Atenas del 594 a.C.; andas por la ciudad, hablas con gente real que te pide cosas
que no se pueden dar a todos, decides, y la ciudad cambia delante de ti; los años saltan y se te cuenta en el mundo;
envejeces y te sucede otro, hasta Salamina.

### Los 3 primeros minutos
| Min | Qué se ve | Qué hace | Captura |
|---|---|---|---|
| 0:00 | Portada de AQVILA → «Vive la historia» → «Atenas, 594 a.C.», de pie o tumbado, todo visible sin desplazar | Toca la tarjeta | `POL-01-entrada.jpg`, `POL-02-entrada-tumbado.jpg` |
| 0:15 | Solón (40 años, barba, manto) en el umbral de su casa, de cerca, mirando a la ciudad. Tres frases suyas: los pobres, vendidos por deudas; los ricos, con miedo; «me han elegido árbitro» | Desliza para seguir | `POL-03-intro-solon.jpg` |
| 0:40 | Cámara detrás de Solón, a la altura del hombro: el ágora con gente, humo, piedras de deuda en los campos. Arriba: «Primavera · 594 a.C. · Solón, 40 · ☀☀☀☀ 4 ratos» | Toca el suelo, anda | `POL-04-primer-paso.jpg` |
| 1:30 | Timón, el campesino, junto a su piedra de deuda. Primer plano: «Si no pago en otoño, me venden a mí y a mi hijo» | Mantiene el dedo, escucha | `POL-05-timon.jpg` |
| 2:20 | Megacles, de la Costa, en su casa: «Quitar las deudas es robarnos. Hazlo y no cuentes con mi casa» | Mantiene el dedo; ve que el problema tiene dos lados | `POL-06-megacles.jpg` |
| 3:00 | Aro dorado en la Asamblea; la línea de arriba ya dice «☀☀☀ 3 ratos» | Abre el mapa o anda | `POL-07-ratos.jpg` |

### La primera vuelta del bucle (la estación 1, 4–6 min)
| Paso | Qué se ve | Qué hace | Captura |
|---|---|---|---|
| 1 | La Asamblea en el ágora: corro de unas 30 personas, el heraldo en su piedra | Propone una de tres leyes (Dilema 1) | `POL-08-asamblea.jpg` |
| 2 | Discurso: Megacles y Licurgo hablan en contra, Pisístrato (joven) a favor; las caras reaccionan | Elige el argumento (a la Montaña, a la Costa, a los dioses) | `POL-09-debate.jpg` |
| 3 | Votación: se alzan manos por grupos; se ve cuántos y quiénes | Mira; puede perderla | `POL-10-votacion.jpg` |
| 4 | Si sale: campesinos arrancan las piedras de deuda; un barco trae a atenienses vendidos fuera; Megacles de espaldas | Anda por la ciudad cambiada | `POL-11-horoi-fuera.jpg` |
| 5 | Último rato: «Último rato: luego vuelves a casa» | Vuelve a casa | `POL-12-ultimo-rato.jpg` |
| 6 | Fin de estación EN EL MUNDO: la cámara sobrevuela lo que cambió (campos, ágora, puerto) con 2–3 líneas de cronista | «Seguir: verano» | `POL-13-fin-estacion.jpg` |

### La primera hora (la época entera, 40–60 min)
| Tramo | Qué pasa | Qué siente | Captura |
|---|---|---|---|
| Acto I · 594–590 (3 estaciones, 12–15 min) | La ley de Solón; Salamina; el año sin arconte: te vas o te quedas | «Mis decisiones cuentan y la gente se acuerda» | `POL-14-salamina.jpg`, `POL-15-anarquia.jpg` |
| Salto a 561 (1 min) | «Pasan 29 años», contado en el mundo: la ciudad crece, Solón con canas y bastón, los tres bandos en la calle | «Ha pasado una vida» | `POL-16-salto-561.jpg` |
| Acto II · 561–506 (5 estaciones, 18–25 min) | Pisístrato pide guardia; la stasis de 546 se lucha (política, dinero, tropas); Hiparco 514; Clístenes 508; relevo de gobernante | «Puedo perderlo todo y luchar para recuperarlo» | `POL-17-relevo.jpg`, `POL-18-stasis.jpg` |
| Acto III · 490–479 (4 estaciones, 15–20 min) | Maratón; la plata del Laurión; la ciudad evacuada; Salamina en el mar | «Todo lo que hice lleva aquí» | `POL-19-laurion.jpg`, `POL-20-salamina-480.jpg` |
| Final | Crónica en el mundo: cámara sobre tu Atenas de 479, título, trama, «lo que pasó de verdad», legado que queda en la portada | «Quiero probar otro camino» | `POL-21-cronica.jpg` |

## Decisiones del usuario
- **D1** (02/12 ~21:50, bitácora): «la guerra civil no es perder: se lucha y se puede ganar».
- **D2** (02/12 ~21:50, bitácora): «busca al menos 8» formas de perder y «10 finales diferentes».
- **D3** (02/12 ~21:50, bitácora): «El mar es como otra parte del mundo, tiene que ser algo muy tocho».
- **D4** (02/12 ~21:50, bitácora): móvil, «piénsalo tú, qué es lo mejor» (tocar, mantener, mover).
- **D5** (02/12 ~21:50, bitácora): «2 A B C» → sentir: ser un personaje real, mantener la ciudad a flote y explorar.
- **D6** (02/12 ~20:40, bitácora): «que no solo sea pulsar el botón de pasar turno y perder o ganar rápidamente sin sentido […] un gobernador que va cambiando con el tiempo según se muere o según vaya pasando las estaciones».
- **D7** (02/12 ~20:45, bitácora): «hay como una introducción […] eres esta persona de esta casa […] su biografía […] que tú puedes hacer lo mismo, mejorarlo, ser peor».
- **D8** (02/12 ~20:45, bitácora): «no tengas ahí ningún botón de hacer las cosas, sino que tú te puedas mover de dos formas, o bien haya un botón que sea como el mapa […] y otro que sea tú andando normal».
- **D9** (02/12 ~21:41, bitácora, CT1): «Pero si esto es una puta basura?» → nada borroso: nítido y con detalle.
- **D10** (02/12 ~22:05, bitácora): «1A 2A 3A» → objetivo final aprobado; el mar con departamento propio.
- **D11** (03/12, bitácora, PL9b «Si a lo recomendado»): Atenas 594–479; andar tocando el suelo; si te matan o derrocan, fin con crónica y repetir la estación; primero reglas y ciudad, luego el mar.
- **D12** (03/12, bitácora, RD11 «1 A,b,c,d y más»): mundo vivo en 3D que cambia con tus leyes, personajes con cara y gestos, más juego; «nada de historias en texto y láminas quietas».
- **D13** (03/12, bitácora, RD11 «2 A» y «4a y b»): historias pequeñas y trama en la crónica, en el Carril PN, contadas en el mundo 3D; personajes reales e inventados, con etiqueta.
- **D14** (03/12, bitácora, PN0 «1A 2a» y «3A»): el Pireo en la bahía bajo la ciudad (licencia de juego); «Embarcar» junto al barco; sales tú con el timón y al volver atraca solo.
- **D15** (01/12, bitácora): guerra civil como castigo: «una facción política se independice y se haga un ejército a las puertas de tu ciudad […] gestionar política, económica y militarmente».
- **D16** (01/12, bitácora): «el fin es mantener la estabilidad en tiempos de crisis y conseguir bonanza en tiempos de paz».
- **D17** (01/12, bitácora, PL7): partidas que no sean «largas y aburridas» → una época en 30–60 min (objetivo 02/12).
- **D18** (30/11, bitácora, PL4c): «quiero menos texto y más imagen».
- **D19** (04/12, bitácora, «1A»): presupuesto realista ≈3 M por sesión; tras el examen PN6, el usuario decide si sigue el plan.
- **D20** (04/12, al pedir esta sesión): «revisa como crear el promt perfecto para definir objetivos finales ultra específicos y así poder completar de manera perfecta la tarea de politeia».
- **D21** (04/12, encargo del vigía 8 tras PN6; pregunta 2 de PN6, **pendiente de su «sí»**): las historias de la época (ley de Solón en la Asamblea, Salamina, año sin arconte) entran ya, en la primera vuelta.
- **D22** (30/11, CLAUDE.md §1): «Toda pregunta sobre cómo queda algo va con lo que hay que valorar a la vista».

## Lo que ya hay
| Pieza (rama `pl10-motor`) | Estado | Por qué |
|---|---|---|
| Motor en Node: 12 estaciones, envejecer, morir, sucesión, 11 derrotas, 10 finales, crónica, bots (`politeia-motor*.js`) | ✔ se queda · ◐ se arreglan crisis y dilemas | PN6: crisis que vuelven, lo primero siempre es lo bueno |
| Colina de Atenas en 3D, 8 lugares, tocar para andar, mapa (`politeia-ciudad.js`) | ✔ se queda · ◐ cámara de entrada | PN6-1: cámara casi cenital |
| Mantener para hablar, 8 interlocutores, primer plano con cara (`politeia-voces.js`) | ✔ se queda · ◐ más reales, frases sin repetir | PN6: 7 de 8 inventados |
| Estado en el mundo: horoi, campos secos, muelle, corrillo, aros | ✔ se queda · ◐ faltan peste, guerra, ley aprobada | PN6: «la peste no se ve» |
| Avisos en palabras, guía de 6 pasos, fin de estación, derrota y repetir | ✔ se queda · ◐ fin de estación en el mundo, palabras, erratas | PN6-4: solo texto |
| Entrada desde la elección de Politeia (`politeia-ui.js`) | ◐ se arregla | PN6-8: tumbado no se entra |
| Láminas de PL6 | ✘ no se usan en Politeia nueva (Partenón en 594; RD11 2/10) | D12, PL9 §4.3 |

## Ficha de lo que se tiene que ver
1. Entras de pie y tumbado sin desplazar nada; Solón se presenta de cerca, con su historia en tres frases.
2. La línea de arriba dice siempre estación, año, quién eres, su edad y **cuántos ratos quedan** (soles).
3. Cada persona te pide algo que **otra** no quiere: ninguna opción deja a todos contentos, y se dice quién se enfada.
4. Lo que decides **se queda hecho**: las piedras de deuda arrancadas no vuelven; la ley aprobada está a la vista en el ágora.
5. La ley de Solón se **vota** en la Asamblea: se ve el corro, las manos y el resultado; puedes perder.
6. Salamina: Solón recita su elegía en la piedra del heraldo, zarpan los barcos del Falero y vuelven (o no).
7. El año sin arconte: decides irte, quedarte o pactar, y la ciudad lo enseña.
8. Cada salto de años se cuenta **en el mundo**: la ciudad cambia, tu personaje envejece, una línea de crónica.
9. Cada relevo de gobernante tiene su escena (funeral, despedida o golpe), su cara nueva y el porqué.
10. La peste, la guerra y la hambruna se ven en la ciudad (piras, hoplitas, puestos vacíos).
11. La guerra civil se lucha por barrios con política, dinero o tropas, y se puede ganar.
12. Al final, la crónica se escribe sobre tu ciudad de 479 y el legado queda en la portada.

## Criterios de aceptación
<!-- Formato: Se ve (captura) · Cifra · Se comprueba. Capturas en gobierno/capturas-tarea/, a 2×, de pie (390×844)
     salvo las «-tumbado» (844×390). Bloques: A entender · B decidir · C historias · D mundo · E personajes ·
     F móvil · G guerra civil · H mar · I fin · J pruebas y gasto. -->
### A · Entender (qué pasa y cuánto queda)
- **CA1** (de D7) · Se ve: intro de Solón de cerca con 3 frases de su vida y su casa, `POL-03-intro-solon.jpg` · Cifra: ≤ 3 frases, ≤ 25 palabras cada una, se pasa en ≤ 20 s · Se comprueba: prueba de navegador (`politeia-ciudad.test.mjs --pol`) y captura.
- **CA2** (de D6) · Se ve: línea de arriba con estación, año, nombre, edad y soles de ratos, `POL-07-ratos.jpg` · Cifra: los soles bajan 1 por acción en el 100 % de 50 acciones probadas · Se comprueba: prueba de navegador.
- **CA3** (de D6) · Se ve: aviso «Último rato: luego vuelves a casa» antes de la última acción, `POL-12-ultimo-rato.jpg` · Cifra: 0 estaciones cerradas sin aviso previo en 20 partidas de prueba · Se comprueba: prueba de navegador.
- **CA4** (de D6, D12) · Se ve: cada salto de más de 1 año abre la escena «Pasan N años» en el mundo 3D (ciudad cambiada, personaje envejecido, 1–3 líneas), `POL-16-salto-561.jpg` · Cifra: 100 % de los saltos del calendario con escena; ≤ 3 líneas · Se comprueba: prueba de navegador recorre los 12 pasos con un bot.
- **CA5** (de D6, D13) · Se ve: escena de relevo (funeral, despedida en el muelle o golpe) con la cara nueva y «Ahora eres X, de la casa Y, Z años, porque…», `POL-17-relevo.jpg` · Cifra: 100 % de relevos con escena y porqué; 0 cambios de muñeco en silencio · Se comprueba: prueba de navegador + examen.
- **CA6** (de D18) · Se ve: ninguna cifra de nivel en pantalla («nivel 2», «(deudas, nivel 1)») · Cifra: 0 apariciones en voces, motor y ciudad · Se comprueba: prueba de texto (regex) en `test/politeia-voces.test.mjs`.
- **CA7** (de D18) · Se ve: las palabras raras se explican la primera vez («la Costa: los del mar y el comercio») · Cifra: 100 % de Costa, Llanura, Montaña, arconte, horoi con glosa a la primera; 0 erratas «a el», «de el» · Se comprueba: prueba de texto.

### B · Decidir (dilemas que duran)
- **CA8** (de D6, D16) · Se ve: cada decisión de crisis ofrece 2–3 salidas con quién gana y quién pierde dicho en palabras, `POL-08-asamblea.jpg` · Cifra: 100 % de las acciones de dilema con ≥ 1 bando o recurso que baja · Se comprueba: `node test/politeia-motor.test.mjs` (prueba de datos).
- **CA9** (de D6) · Se ve: el orden de las salidas cambia con la partida · Cifra: bot «siempre la primera» llega al final ≤ 40 %; bot listo 50–90 %; diferencia ≥ 30 puntos · Se comprueba: `node test/politeia-motor.test.mjs` (200 semillas).
- **CA10** (de D6, D16) · Se ve: una crisis resuelta no vuelve la estación siguiente; si vuelve, nace con su causa contada («llega mala cosecha») · Cifra: 0 casos de crisis atendida que renace en la estación siguiente sin causa nueva, en 200 semillas · Se comprueba: test del motor.
- **CA11** (de D6) · Se ve: como mucho 2 crisis nuevas por estación, `POL-07-ratos.jpg` · Cifra: media ≤ 1,5 crisis nuevas por estación y máximo 2 · Se comprueba: test del motor.
- **CA12** (de D16) · Se ve: el jugador pasivo recibe su primer castigo visible en la estación 1 o 2 (aviso y cambio en la ciudad) · Cifra: bot pasivo con aviso en la estación ≤ 2 en el 100 %; llega al final 0 % · Se comprueba: test del motor.
- **CA13** (de D6) · Se ve: no hay dos botones que hagan casi lo mismo (p. ej. «Cancelar las deudas» y «Quitar las cargas») · Cifra: 0 pares de acciones con los mismos efectos ± 2 · Se comprueba: test del motor (prueba de datos).
- **CA14** (de D13) · Se ve: los 8 dilemas de «Contenido escrito» están en el juego con sus salidas y sus consecuencias · Cifra: 8 de 8; cada salida con ≥ 1 cambio en el mundo · Se comprueba: test del motor + prueba de navegador.

### C · Historias de la época (en el mundo 3D)
- **CA15** (de D12, D21) · Se ve: la ley de Solón en la Asamblea: corro, oradores de las tres casas, manos alzadas y resultado, `POL-09-debate.jpg`, `POL-10-votacion.jpg` · Cifra: ≥ 20 figuras en el corro; se puede perder la votación (≥ 10 % de partidas del bot azar) · Se comprueba: prueba de navegador + test del motor.
- **CA16** (de D12) · Se ve: tras la ley, campesinos arrancando los horoi y un barco con los atenienses rescatados en el Falero, `POL-11-horoi-fuera.jpg` · Cifra: 0 horoi en los campos tras la seisactía en todas las estaciones siguientes · Se comprueba: prueba de navegador.
- **CA17** (de D12, D21) · Se ve: Salamina: Solón recita en la piedra del heraldo, gente alrededor; barcos zarpan del Falero; vuelven con el resultado, `POL-14-salamina.jpg` · Cifra: escena en verano de 594 en el 100 % de partidas que llegan; 2 resultados posibles (Salamina ateniense o megarense) visibles en la bahía · Se comprueba: prueba de navegador.
- **CA18** (de D12, D21) · Se ve: año sin arconte: el ágora sin arconte (sillón vacío del arconte, corrillos de los tres bandos) y la decisión de irte, quedarte o pactar, `POL-15-anarquia.jpg` · Cifra: 3 salidas, cada una con escena distinta (barco que zarpa, guardia de porras, diez arcontes) · Se comprueba: prueba de navegador.
- **CA19** (de D13) · Se ve: cada estación del calendario trae su suceso histórico, no solo crisis genéricas · Cifra: 12 de 12 estaciones con suceso con fuente; ≥ 6 cuentan con escena en 3D · Se comprueba: test del motor (datos con fuente) + `node gobierno/fichas.mjs`.
- **CA20** (de D13) · Se ve: gente de la calle que vuelve (Timón y su nieto, el remero, el mercader de Egina), `POL-05-timon.jpg` · Cifra: ≥ 3 hilos de ≥ 3 apariciones cada uno en una época · Se comprueba: test del motor (`apariciones`).

### D · Mundo vivo
- **CA21** (de D12) · Se ve: la peste: humo de piras y santuario cerrado, `POL-22-peste.jpg` · Cifra: aparece con la crisis en el 100 % de las pruebas; desaparece al resolverla · Se comprueba: prueba de navegador.
- **CA22** (de D12) · Se ve: la guerra: hoplitas en las calles y fuegos en la frontera, `POL-23-guerra.jpg` · Cifra: ≥ 6 hoplitas visibles · Se comprueba: prueba de navegador.
- **CA23** (de D12) · Se ve: cada ley aprobada deja una señal en el ágora (las tablas de madera de Solón, *axones*; estelas después), `POL-24-leyes.jpg` · Cifra: 1 señal por ley, 5 de 5 · Se comprueba: prueba de navegador.
- **CA24** (de D12) · Se ve: la ciudad crece tras cada salto (casas nuevas en la ladera; templo de piedra desde 566) · Cifra: ≥ 3 cambios visibles entre 594 y 561 · Se comprueba: captura comparada `POL-16-salto-561.jpg` + examen.
- **CA25** (de D9) · Se ve: nítido y con detalle, sin manchas, de pie y tumbado · Cifra: juez de aspecto ≥ 8,5 con ficha `gobierno/aspecto/politeia-ciudad.md` · Se comprueba: `node gobierno/juez-aspecto.mjs politeia-ciudad`.

### E · Personajes
- **CA26** (de D13, D5) · Se ve: en las estaciones 1–3 hablas con reales (Solón, Megacles, Licurgo, Pisístrato joven, Epiménides, Drópides) e inventados con etiqueta · Cifra: ≥ 50 % de los interlocutores con nombre son reales; etiqueta visible en el 100 % · Se comprueba: test de voces + captura.
- **CA27** (de D12) · Se ve: primer plano con cara y gesto en cada conversación, nunca de espaldas contra un muro salvo que te dé la espalda a propósito, `POL-06-megacles.jpg` · Cifra: 0 primeros planos con muro a menos de 1 m detrás · Se comprueba: prueba de navegador (cámara) + examen.
- **CA28** (de D12) · Se ve: frases que no se repiten · Cifra: ninguna frase sale más de 2 veces en una partida de 12 estaciones · Se comprueba: test de voces (bot).
- **CA29** (de D5, D7) · Se ve: tu personaje envejece: canas a los 55, bastón a los 65, anda más despacio · Cifra: 3 etapas visibles · Se comprueba: captura `POL-16-salto-561.jpg` + examen.

### F · Móvil y controles
- **CA30** (de D4, D8) · Se ve: entrar en Politeia tumbado sin desplazar, `POL-02-entrada-tumbado.jpg` · Cifra: 100 % de tarjetas dentro de 844×390 · Se comprueba: `node test/politeia-ui.test.mjs`.
- **CA31** (de D4) · Se ve: cámara de entrada detrás del hombro, personaje grande, `POL-04-primer-paso.jpg` · Cifra: el personaje mide ≥ 90 px de alto en 390×844 · Se comprueba: prueba de navegador.
- **CA32** (de D4) · Se ve: nada tapado por la línea de arriba en el mapa tumbado · Cifra: 0 rótulos del mapa que se solapan con la línea de arriba · Se comprueba: prueba de navegador (cajas).
- **CA33** (de D8) · Se ve: no hay botones de acción en pantalla; solo mapa y salir · Cifra: ≤ 2 botones fijos · Se comprueba: prueba de navegador.

### G · Guerra civil
- **CA34** (de D1, D15) · Se ve: la stasis en un mapa de Ática con Llanura, Costa y Montaña y la acrópolis, `POL-18-stasis.jpg` · Cifra: 3 bandos y 3 armas (política, dinero, tropas) por barrio · Se comprueba: prueba de navegador.
- **CA35** (de D1) · Se ve: se gana con la acrópolis y 2 de 3 bandos · Cifra: bot listo gana la stasis en el 30–70 %; el pasivo, 0 % · Se comprueba: test del motor.
- **CA36** (de D1, D15) · Se ve: las tropas son una batalla corta del motor de batallas con las tropas de tu bando, `POL-25-palene.jpg` · Cifra: 2–4 min de batalla; el resultado vuelve al motor · Se comprueba: prueba de navegador + examen.

### H · El mar
- **CA37** (de D3, D10, D14) · Se ve: «Embarcar» junto al barco del puerto; sales tú con el timón (deslizar) y la vela (tocar); al volver atraca solo, `POL-26-timon.jpg` · Cifra: zarpar y volver en ≤ 3 toques · Se comprueba: prueba de navegador (Departamento del Mar escribe su propio objetivo con esta plantilla).
- **CA38** (de D3) · Se ve: la carta del Egeo con islas reales y viento por estación; en invierno no se navega · Cifra: ≥ 6 islas reales; 0 salidas en invierno · Se comprueba: test del mar + captura `POL-27-egeo.jpg`.
- **CA39** (de D3) · Se ve: Salamina 480 se juega en el mar con trirremes · Cifra: batalla de 3–6 min; 2 resultados que cambian el final · Se comprueba: prueba de navegador + examen tras el mar.

### I · Perder, terminar y la crónica
- **CA40** (de D2, D11) · Se ve: cada derrota se avisa en el mundo una estación antes y acaba en crónica de derrota con «Repetir la estación», `POL-28-derrota.jpg` · Cifra: 11 derrotas, 100 % con aviso previo; ≥ 10 salen con bots · Se comprueba: test del motor.
- **CA41** (de D2) · Se ve: 10 finales, el más alto que alcanzas, y los que rozaste · Cifra: los 10 salen con bots con meta · Se comprueba: test del motor.
- **CA42** (de D12, D13) · Se ve: la crónica sobre tu ciudad de 479 en 3D (no lámina), con título, trama, «lo que pasó de verdad» y legado en la portada, `POL-21-cronica.jpg` · Cifra: ≤ 5 párrafos cortos; el legado se ve en la portada al volver · Se comprueba: prueba de navegador.
- **CA43** (de D17) · Se ve: una época dura 40–60 min · Cifra: estación media 3–5 min en el examen cronometrado · Se comprueba: examen.

### J · Examen y gasto
- **CA44** (de D20) · Se ve: examen por una sesión que no construyó, con la rúbrica de esta spec · Cifra: nota de conjunto ≥ 8,0 y ningún apartado < 7 · Se comprueba: examen (PN13, PN16, PN25, PN29).
- **CA45** (de D19) · Se ve: cada tarea declara ≈3 M y para al doble · Cifra: 0 tareas que pasan el tope sin «sí» del usuario · Se comprueba: `node gobierno/gasto.mjs` en cada parte.
- **CA46** (de D22) · Se ve: cada pregunta al usuario va con capturas o enlace · Cifra: 100 % de partes con preguntas llevan imagen o enlace · Se comprueba: el vigía al leer el parte.

## Esto NO vale
- ✘ Contar una historia con texto sobre una lámina o una pantalla quieta (RD11, 2/10). La escena pasa en el mundo 3D con gente moviéndose. (protege CA15–CA18, CA42)
- ✘ Un salto de años o un cambio de gobernante sin escena: «Fin del invierno, 590» → «eres Pisístrato, 561» (PN6-6). (CA4, CA5)
- ✘ Una crisis que vuelve igual la estación siguiente a resolverla (PN6-5). (CA10)
- ✘ Un dilema donde una opción es claramente la buena o «no cuesta nada». (CA8, CA9)
- ✘ La ley aprobada con un botón ante el heraldo, sin votación que se vea. (CA15)
- ✘ Manchas, cosas borrosas o «láminas vivas» (CT1). (CA25)
- ✘ Cifras e iconos sin leyenda en la línea de arriba o en los textos («nivel 2»). (CA6)
- ✘ Que la cuarta acción cierre la estación por sorpresa. (CA2, CA3)
- ✘ Un primer plano de espaldas o contra un muro borroso (PN6-9). (CA27)
- ✘ Partenón, moneda o Pnix antes de su año (PL9 §4.3). (CA19, CA24)

## Contenido escrito
<!-- Escrito para usarlo tal cual. Etiquetas: histórico (con fuente) · probable (reconstrucción razonada) ·
     licencia de juego (cambiado para poder jugar, con el porqué). Repasado con la skill `historia`. -->

### Historia 1 · La ley de Solón, votada en la Asamblea (primavera de 594)
- **Escena**: el ágora a media mañana. El heraldo sube a su piedra y llama. Unas 30 personas en corro: campesinos de la
  Montaña con el manto gastado, nobles de la Llanura con criados, mercaderes de la Costa. Solón propone (Dilema 1).
  Hablan tres: **Megacles** (Costa): «Quitar las deudas es robar a quien prestó». **Licurgo** (Llanura): «Si das hoy la
  tierra a los pobres, mañana te pedirán la ciudad». **Pisístrato** (joven, Montaña): «El hombre libre no se vende».
  Solón elige su argumento (a los pobres, a los ricos o a los dioses). Se alzan las manos por grupos; se cuentan.
- **Si sale**: los campesinos arrancan los horoi en los campos (la cámara pasa por ellos); al Falero llega un barco con
  atenienses comprados de vuelta; en el ágora se levantan las tablas de madera de las leyes (*axones*).
- **Si no sale**: los horoi siguen; la Montaña te da la espalda; Timón aparece atado camino del muelle.
- **Lo que pasó**: Solón, arconte en 594/3, abolió las deudas que tenían por prenda la persona (*seisáchtheia*) y
  prohibió esclavizar por deudas; en sus versos presume de haber arrancado «los mojones clavados por doquier» y de haber
  traído de vuelta a los vendidos fuera.
- **Fuente**: Aristóteles, *Const. Aten.* 5–6 y 12.4 (fr. 36 West de Solón); Plutarco, *Solón* 15–16 y 25 (axones).
- **Dictamen**: la ley, los horoi y los rescatados, **histórico**. Que la Asamblea la **vote** es **licencia de juego**:
  Solón legisló con plenos poderes como mediador y arconte (*Const. Aten.* 5.2); la votación hace visible el conflicto.
  Asamblea en el ágora y no en la Pnix: **histórico** para 594 (la Pnix es de h. 500). Los tres oradores juntos en 594:
  **probable** para Megacles y Licurgo (sus casas ya pesaban; Heródoto 1.59 los nombra jefes hacia 561); Pisístrato joven
  a favor de los pobres, **licencia de juego** (nació h. 600; Plutarco, *Solón* 29, lo hace pariente y amigo de Solón).

### Historia 2 · La guerra por Salamina (verano de 594)
- **Escena**: una ley prohíbe, bajo pena de muerte, volver a proponer la guerra por Salamina. Solón, con gorro de viaje y
  fingiéndose loco, sube a la piedra del heraldo y recita su elegía «Salamina». La gente se arremolina (Dilema 2). Si
  se arma la expedición, el jugador ve zarpar las naves del Falero con voluntarios; al cerrar el rato vuelven: con la
  isla ganada se ve una hoguera de victoria en Salamina, al otro lado de la bahía; si no, velas megarenses en la bahía
  y el puerto con menos barcos.
- **Lo que pasó**: tras muchas derrotas ante Mégara, Atenas había prohibido hablar de Salamina. Solón fingió locura,
  recitó su elegía en el ágora desde la piedra del heraldo, la ley se derogó y él dirigió la expedición. Plutarco da dos
  versiones de la toma (el engaño del cabo Colias y el desembarco con 500 voluntarios). Más tarde, Esparta arbitró y dio
  la isla a Atenas.
- **Fuente**: Plutarco, *Solón* 8–10; Solón fr. 1–3 West; Heródoto 1.59 (Pisístrato en la guerra con Mégara).
- **Dictamen**: la prohibición, la locura fingida y la elegía, **histórico** (con la reserva de que solo lo cuenta
  Plutarco: **probable**). La **fecha** (verano de 594, tras la ley) es **licencia de juego**: Plutarco la pone antes del
  arcontado. La piedra del heraldo, **histórico** (*Solón* 8.2).

### Historia 3 · El año sin arconte (590)
- **Escena**: «Pasan cuatro años» (salto contado). En el ágora, el sillón del arconte está vacío; los tres bandos en
  corrillos que se callan al pasar Solón. Los mercaderes cierran. La Montaña te ofrece la tiranía; la Llanura, nada que
  cambie tus leyes; un barco espera en el Falero (Dilema 3).
- **Lo que pasó**: Solón, harto de que le pidieran cambiar sus leyes, se fue diez años de viaje (Egipto, Chipre). Al
  quinto año de su arcontado no se eligió arconte por la discordia, y otra vez cinco años después. Después Damasias se
  quedó en el cargo dos años y dos meses y lo echaron a la fuerza; entonces se eligieron diez arcontes repartidos entre
  nobles, campesinos y artesanos. Solón había rechazado ser tirano: lo dejó escrito en sus versos.
- **Fuente**: *Const. Aten.* 11.1 y 13.1–2; Heródoto 1.29; Plutarco, *Solón* 14 y 25–26; Solón fr. 32–33 West.
- **Dictamen**: la anarquía de 590 y la de 586, Damasias y los diez arcontes, **histórico**. Ofrecer la tiranía,
  **histórico** (*Solón* 14). Los diez arcontes como salida ya en 590, **licencia de juego** (fueron h. 580).

### Historia 4 · Cómo se cuentan los saltos y los relevos
- **Salto corto (2–6 años)**: la cámara sube sobre la ciudad 4 s; una línea («Pasan cuatro años. Las tablas de tus
  leyes siguen en el ágora; los bandos, también»); baja a tu casa por la mañana. Tu personaje, un poco mayor.
- **Salto largo (594/590 → 561, 29 años)**: 10–15 s. La ciudad crece delante: casas nuevas en la ladera, el templo de
  piedra en la acrópolis (desde h. 566, con las Panateneas mayores). Tres líneas, una por pantalla: «Solón volvió de su
  viaje»; «Damasias quiso quedarse de arconte y lo echaron»; «Ahora tres bandos se reparten la ciudad: la Llanura de
  Licurgo, la Costa de Megacles y la Montaña de Pisístrato». Baja a Solón, 73 años, con canas y bastón, a su puerta.
  **Fuente**: *Const. Aten.* 13–14; Heródoto 1.59; Hurwit, *The Athenian Acropolis* (1999). **Dictamen**: histórico;
  la fecha del templo, probable.
- **Relevo de gobernante**: escena propia según la causa. **Muerte natural**: cortejo con el cuerpo en el lecho, mujeres
  con lamento, y el heredero de pie junto a él; **retiro**: barco que se aleja del muelle; **golpe**: hombres con porras
  en la acrópolis. Luego primer plano de la cara nueva: «Ahora eres Fócilo, hijo de Solón, 46 años. Tu padre murió en
  paz; los bandos te miran» (o el jefe aliado, con su porqué).
  **Fuente** del cortejo: vasos funerarios áticos (*prothesis*), Boardman, *Athenian Black Figure Vases* (1974).
  **Dictamen**: probable. Fócilo es **inventado** (licencia de juego, ya en el motor).
- **Solón en 561**: Solón, viejo, se opuso a la guardia de Pisístrato y puso sus armas a la puerta de su casa
  («he defendido la patria cuanto pude»). Plutarco, *Solón* 30; *Const. Aten.* 14.2. **Histórico**. Ver «Por aclarar» 3.

### Los dilemas (8)
<!-- Cada salida: quién gana · quién pierde · qué se ve en la ciudad después. Los efectos exactos los pone el motor
     (datos con fuente), pero el signo y lo que se ve están decididos aquí. -->
**Dilema 1 · Las deudas** (primavera de 594, Asamblea; Timón y Megacles te lo plantean antes)
- (a) **Quitar las cargas** (seisactía): gana la Montaña; pierde la Llanura y la Costa (los acreedores); plata −. Se ve:
  horoi arrancados, barco de rescatados, *axones* en el ágora; Megacles de espaldas una estación.
- (b) **Repartir la tierra** (lo que pedían los pobres): gana mucho la Montaña; la Llanura se arma. Se ve: campos con
  lindes nuevas y, al cerrar, hombres armados en las casas nobles (aviso de golpe 3).
- (c) **Bajar los intereses y no tocar la tierra**: gana la Llanura; la Montaña sigue ahogada. Se ve: horoi siguen;
  Timón y su hijo, camino del muelle para ser vendidos; corrillo de protesta.
- **Pasó**: (a). Solón se negó a repartir la tierra (*Const. Aten.* 11.2–12; Plutarco, *Solón* 16). **Histórico**.

**Dilema 2 · Salamina** (verano de 594, ágora y puerto)
- (a) **Romper la prohibición y zarpar**: gana la Costa; riesgo de perder naves y hombres. Se ve: naves que salen y
  vuelven; hoguera en Salamina o velas megarenses.
- (b) **Pedir a Esparta que arbitre**: lento (se resuelve dos estaciones después); la Costa se impacienta; plata −.
  Se ve: embajadores en el muelle; la isla, con bandera de nadie.
- (c) **Renunciar a Salamina**: paz con Mégara; la Costa pierde; el grano por mar sube de precio. Se ve: velas
  megarenses en la bahía, puestos con menos grano.
- **Pasó**: (a) y, más tarde, (b) (Plutarco, *Solón* 8–10). **Histórico/probable**; fecha, licencia de juego.

**Dilema 3 · El año sin arconte** (590, tu casa y el muelle)
- (a) **Irte de viaje diez años**: tus leyes siguen; los bandos se enconan sin ti. Se ve: barco que zarpa con Solón;
  al volver, la ciudad más partida. Abre el final «retiro sabio».
- (b) **Quedarte como tirano**: la Montaña te aplaude; la Llanura y la Costa conspiran. Se ve: guardia de porras en tu
  puerta; aviso de asesinato (derrota 2). Abre «la dinastía».
- (c) **Pactar diez arcontes** (nobles, campesinos y artesanos): concordia +; nadie del todo contento; plata −. Se ve:
  diez sillas en el ágora; los corrillos se deshacen.
- **Pasó**: (a), y la anarquía siguió (*Const. Aten.* 11–13; Heródoto 1.29). (c) es licencia de juego (h. 580).

**Dilema 4 · Epiménides y la mancha de Cilón** (otoño de 594, santuario; peste o malos presagios)
- (a) **Llamar a Epiménides de Creta a purificar**: piedad +; plata −; los Alcmeónidas (Megacles) quedan señalados. Se
  ve: procesión con ovejas blancas y negras; el santuario se abre.
- (b) **Desterrar a los Alcmeónidas**: piedad + y Llanura +; la Costa se alza. Se ve: carros que salen por la puerta;
  Megacles desaparece de su casa unas estaciones.
- (c) **No hacer nada**: la peste sigue. Se ve: humo de piras y cuervos; santuario cerrado (aviso de derrota 9).
- **Pasó**: hubo juicio y destierro de los Alcmeónidas y purificación de Epiménides (*Const. Aten.* 1; Plutarco,
  *Solón* 12). **Histórico**; ponerlo en 594 es **licencia de juego** (fue h. 596–595).

**Dilema 5 · El grano y el aceite** (otoño, ágora o puerto; con hambre)
- (a) **Prohibir sacar grano; solo se vende fuera el aceite**: hay pan; la Llanura (que exportaba) pierde. Se ve:
  ánforas de aceite en el muelle, puestos de grano llenos.
- (b) **Comprar grano del mar Negro**: plata −; la Costa gana. Se ve: barcos de grano en el Falero.
- (c) **Mandar colonos a Sigeo**: menos bocas; plata y grano −; concordia +. Se ve: familias embarcando.
- **Pasó**: (a), ley de Solón (Plutarco, *Solón* 24). Sigeo, h. 600 (Heródoto 5.94–95). **Histórico**.

**Dilema 6 · La guardia de Pisístrato** (561, Asamblea)
- (a) **Darle la guardia**: la Montaña gana; aviso inmediato de golpe (derrota 3). Se ve: 50 hombres con porras en la
  acrópolis.
- (b) **Negarla y denunciar el engaño** (las heridas se las hizo él): la Llanura y la Costa ganan; la Montaña se alza.
  Se ve: corrillo armado en la Montaña; Solón con sus armas a la puerta.
- (c) **Darla, pero corta y vigilada por tus hombres**: plata −; el riesgo baja a medias. Se ve: porras y tus hoplitas
  enfrente.
- **Pasó**: la Asamblea se la dio, Solón se opuso y Pisístrato tomó la acrópolis (Heródoto 1.59; Plutarco, *Solón* 30).
  **Histórico**.

**Dilema 7 · Las Panateneas de 514** (santuario y calle de la procesión; aviso de conjura)
- (a) **Suspender la procesión**: la piedad baja; los conjurados esperan otra ocasión. Se ve: calles vacías.
- (b) **Doblar la guardia y seguir**: plata −; la conjura puede fallar o no. Se ve: lanceros en la vía.
- (c) **Deshacer la ofensa a Harmodio** (disculpa pública a su hermana): Montaña +; tu casa pierde orgullo. Se ve: la
  hermana de Harmodio con la cesta en la procesión.
- **Pasó**: Harmodio y Aristogitón mataron a Hiparco en la procesión (Tucídides 6.54–59; Heródoto 5.55). **Histórico**.

**Dilema 8 · La plata del Laurión** (483, Asamblea)
- (a) **Repartirla: diez dracmas por ciudadano**: concordia + ahora; flota pequeña en 480. Se ve: fiesta en el ágora.
- (b) **Hacer 200 trirremes**: la Costa y los remeros ganan; la Llanura (hoplitas) recela. Se ve: cascos en grada en el
  Pireo, remeros entrenando.
- (c) **Mitad y mitad**: 100 naves. Se ve: la mitad del astillero lleno.
- **Pasó**: (b), por Temístocles (Heródoto 7.144; *Const. Aten.* 22.7). **Histórico**; (c) licencia de juego.

## Rúbrica del examen
<!-- La pasa una sesión que no construyó, de pie y tumbado, cronometrando, con 2 partidas: una «jugador nuevo» y una
     «pasiva». Vara: 8,0 de conjunto, ningún apartado < 7. Cada nota con sus capturas. -->
| Apartado | 6 (flojo) | 8 (vale) | 10 (lo que soñamos) | Prueba |
|---|---|---|---|---|
| **Entender** | Sabe dónde ir, pero no cuántos ratos quedan ni por qué cambió el año | Siempre sabe estación, ratos, quién es y por qué saltó el tiempo; ninguna palabra sin explicar | Lo entiende sin leer: la ciudad y las caras le cuentan qué pasó | CA1–CA7; `POL-07`, `POL-12`, `POL-16`, `POL-17` |
| **Decidir** | Hay elección, pero una salida es claramente la buena | Cada decisión duele a alguien y se ve a quién; lo resuelto no vuelve | Duda de verdad en ≥ 3 dilemas y recuerda una decisión 3 estaciones después | CA8–CA14; bots |
| **Historias** | Salen nombres y fechas reales, contados en texto | La ley de Solón, Salamina y el año sin arconte pasan en el mundo 3D con gente | Aprende la historia sin darse cuenta y quiere saber qué pasó de verdad | CA15–CA20; `POL-08`–`POL-15` |
| **Mundo vivo** | La ciudad cambia con 2–3 cosas (horoi, campos) | Peste, guerra, ley y salto de años se ven; nítido | La ciudad de 561 se siente distinta a la de 594 sin que nadie lo diga | CA21–CA25; juez de aspecto |
| **Personajes** | Caras nítidas, pero casi todo con el heraldo | Mitad reales, frases que no se repiten, gestos; tu personaje envejece | Odia a Megacles o le cae bien Timón | CA26–CA29 |
| **Móvil** | Se juega de pie; tumbado hay cosas fuera | De pie y tumbado, todo cabe; cámara cerca; con una mano | Ni piensa en los controles | CA30–CA33 |
| **Ganas de seguir** | Termina la estación por obligación | Quiere ver la siguiente estación (estación media 3–5 min) | Al acabar quiere repetir con otro camino | CA43; cronómetro; pregunta final del examinador |

## Fuera de esta tarea
- Varios jugadores (PL9 §2.9): solo pensado; nada se construye.
- Otras épocas (Pericles, Corcira, Siracusa): después de la primera época entera.
- El detalle del mar (barco, a bordo, carta, sucesos, flota): lo escribe el **Departamento del Mar** con esta misma
  plantilla antes de PN17 (`gobierno/specs/MAR.md`); aquí solo van CA37–CA39 como frontera.
- La batalla de Palene por dentro: es del motor de batallas (OB1); aquí solo que se entre, dure 2–4 min y devuelva el resultado.
- PN21 (láminas de PL6 repintadas): sin uso en la Politeia nueva (D12); queda en el tablero tal como está hasta que el usuario diga.
- Roma: tarjetas e historias de partida, después de la 1.0 (RD11 «3A»).

## Por aclarar
- [POR ACLARAR] P1: ¿Este plan sustituye al Carril PN desde PN7? (A) Sí: primero la «vuelta A» (arreglos e historias de las estaciones 1–4, 6 sesiones ≈18 M y examen) y no se sigue hasta que el examen dé ≥ 8 [recomendado] · (B) Solo los arreglos (PN7–PN9, ≈8 M) y examen; las historias después. Por qué: PN6 dio 5/10 por falta de juego, no de técnica; sin historias, el examen volverá a dar «ganas 4».
- [POR ACLARAR] P2: ¿La plantilla «objetivo final» es obligatoria para toda tarea grande (más de 3 sesiones) antes de construir? (A) Sí, también para el mar y las batallas [recomendado] · (B) Solo para Politeia, de prueba. Por qué: cuesta ≈1,5 M por objetivo y ahorra vueltas de 3 M.
- [POR ACLARAR] P3: En 561, ¿a quién llevas? (A) Sigues con Solón, viejo (73), que se opone a la guardia de Pisístrato como de verdad; luego te sucede tu hijo [recomendado] · (B) Como ahora: pasas al jefe del bando que más te apoya (p. ej. Pisístrato), contado con su escena. Por qué: (A) es lo histórico (Plutarco, *Solón* 30) y arregla el «cambio en silencio» de PN6.

## Plan y presupuesto
<!-- Medido en PN1–PN5: 1,85 · 3,40 · 2,7 · 3,9 · 3,7 M → ≈3 M por sesión de construcción. Examen PN6: 1,4 M. -->
| Tramo | Sesiones | M (medido) | Tope |
|---|---|---|---|
| Vuelta A · arreglos e historias, estaciones 1–4 (PN7–PN12) + examen (PN13) | 6 + 1 | 18 + 1,5 = 19,5 | 39 |
| Vuelta B · guerra civil (PN14–PN15) + examen (PN16) | 2 + 1 | 6 + 1,5 = 7,5 | 15 |
| Vuelta C · el mar (PN17–PN24, según `specs/MAR.md`) + examen (PN25) | 8 + 1 | 24 + 1,5 = 25,5 | 51 |
| Vuelta D · crónica, arte, examen final (PN26–PN29) | 3 + 1 | 9 + 2 = 11 | 22 |
| **Total desde PN7** | **23** | **≈63 M** | — |
Ya gastado PN1–PN6: ≈16,5 M. Cada examen es una puerta: si no llega a 8, se pregunta al usuario antes de la vuelta siguiente.

## Tareas
| Tarea | Qué se puede jugar al acabar | Cumple | Capturas | M |
|---|---|---|---|---|
| PN7 | Reglas que duran: dilemas 1–5 con salidas que duelen, crisis que no vuelven, pasivo castigado pronto, sin botones dobles ni cifras | CA6, CA8, CA9, CA10, CA11, CA12, CA13 (D6, D16, D18) | bots en el parte; `POL-07` | 3 |
| PN8 | El tiempo se entiende: ratos con soles y último rato; escena de salto corto y largo; escena de relevo; fin de estación en el mundo; personaje que envejece | CA2, CA3, CA4, CA5, CA29 (D6, D7) | `POL-07`, `POL-12`, `POL-13`, `POL-16`, `POL-17` | 3 |
| PN9 | Móvil y primeros minutos: entrar tumbado, intro de Solón, cámara de hombro, mapa tumbado, palabras glosadas, primeros planos sin muro | CA1, CA7, CA27, CA30, CA31, CA32, CA33 (D4, D8) | `POL-01`–`POL-06` | 3 |
| PN10 | La ley de Solón en la Asamblea: debate, votación, horoi arrancados, rescatados, axones; Epiménides (dilema 4) | CA14, CA15, CA16, CA23, CA26, CA28 (D12, D13, D21) | `POL-08`–`POL-11`, `POL-24` | 3 |
| PN11 | Salamina 594: la elegía en la piedra del heraldo y la expedición desde el Falero; la peste y la guerra se ven | CA17, CA21, CA22 (D12, D21) | `POL-14`, `POL-22`, `POL-23` | 3 |
| PN12 | El año sin arconte y el salto a 561: tres salidas, ciudad que crece, Solón viejo y la guardia de Pisístrato (dilema 6); sucesos de las 12 estaciones con fuente; gente que vuelve | CA18, CA19, CA20, CA24, CA25 (D9, D12, D13) | `POL-15`, `POL-16` | 3 |
| PN13 | Examen de la vuelta A (estaciones 1–4, de pie y tumbado, otra sesión) con la rúbrica | CA43, CA44, CA46 (D17, D20, D22) | las de PN7–PN12 | 1,5 |
| PN14 | Stasis por barrios: mapa de Ática, tres bandos, política y dinero; se gana con la acrópolis y dos bandos; las Panateneas de 514 (dilema 7) | CA34, CA35 (D1, D15) | `POL-18` | 3 |
| PN15 | Stasis con tropas: Palene, batalla corta del motor de batallas | CA36 (D1, D15) | `POL-25` | 3 |
| PN16 | Examen tras la guerra civil (otra sesión) | CA44, CA45 (D19) | — | 1,5 |
| PN17 | Mar I: Embarcar, timón y vela, volver y atracar (según `specs/MAR.md`) | CA37 (D3, D10, D14) | `POL-26` | 3 |
| PN18 | Mar II: a bordo (agua, pan, tripulación, carga); Salamina y Egina | CA37 (D3) | — | 3 |
| PN19 | Mar III: carta del Egeo, islas reales, viento y estaciones, comercio | CA38 (D3) | `POL-27` | 3 |
| PN20 | Mar IV: piratas, tormentas, islas por descubrir | CA38 (D3) | — | 3 |
| PN21 | Mar V: la plata del Laurión y la flota de trirremes (dilema 8) | CA14, CA38 (D3) | `POL-19` | 3 |
| PN22 | Mar VI: batalla al espolón (con Combate) | CA39 (D3) | — | 3 |
| PN23 | Mar VII: Salamina, 480 a.C. | CA39 (D3) | `POL-20` | 3 |
| PN24 | Mar VIII: colonias (Delfos, colonos, fundar) | CA41 (D2) | — | 3 |
| PN25 | Examen tras el mar (otra sesión) | CA44 (D20) | — | 1,5 |
| PN26 | Crónica en el mundo 3D, finales y derrotas con su escena, legado en la portada | CA40, CA41, CA42 (D2, D11) | `POL-21`, `POL-28` | 3 |
| PN27 | Arte: griegos con manto (himation), mercante griego, árboles de ez-tree | CA25, CA26 (D9) | juez de aspecto | 3 |
| PN28 | Pulido de toda la época: frases, ritmo (estación 3–5 min), juez de aspecto ≥ 8,5 | CA25, CA28, CA43 (D9, D17) | todas | 3 |
| PN29 | Examen final de la época (40–60 min, en móvil, otra sesión) | CA43, CA44, CA45, CA46 (D17, D19, D20, D22) | todas | 2 |

**De los IDs viejos a los nuevos** (para el vigía): PN7 stasis → PN14 · PN8 stasis con tropas → PN15 · PN9 examen → PN16 ·
PN10–PN17 mar → PN17–PN24 · PN18 examen → PN25 · PN19 crónica → PN26 · PN20 y PN21b arte → PN27 · PN21c historias → repartida
en PN7, PN10–PN12 y PN14 · PN22 examen final → PN29 · PN21 láminas → fuera (ver arriba).

## Convergencia
**Tope: 126 M** (≈63 M × 2) en total; cada tarea, tope 6 M (3 × 2). Aviso al usuario al pasar el tope de una tarea, con
3 vueltas sin subir la nota, o si un examen de puerta (PN13, PN16, PN25) no llega a 8.
| Vuelta | M gastados | CA cumplidos | Nota examen | Qué falta |
|---|---|---|---|---|
| 0 (PN1–PN6) | 16,5 | 9/46 (CA10 parcial; CA12, CA40, CA41 en motor; CA16, CA20, CA26 en parte) | 5,0 (PN6) | todo lo de la vuelta A |

## Lista del vigía antes de abrir una sesión
- [ ] `node gobierno/analizar.mjs --spec gobierno/specs/POLITEIA.md --estricto` con 0 CRÍTICO.
- [ ] La tarea que se abre nombra sus CA y sus capturas `POL-NN`, y deja algo jugable al acabar.
- [ ] El encargo copia la «Ficha», los «Esto NO vale» que le tocan, su contenido escrito y los apartados de la rúbrica.
- [ ] Presupuesto ≈3 M y tope 6 M escritos; el usuario dio su «sí» al plan (P1).
- [ ] Lo que necesita de otras áreas (motor de batallas, mar, arte) está pedido como pase con fecha.

## Referencias
- `gobierno/estudios/POLITEIA-objetivo-final.md` (02/12) y `gobierno/estudios/PL9-diseno.md` v2 (calendario §2.2, lugares §2.3, derrotas §2.7, finales §2.8).
- `gobierno/estudios/RD11-historias.md` (tramas, gente de la calle), `gobierno/estudios/OB1-objetivo-final-batallas.md` (ficha).
- Partes PN1–PN6 (`gobierno/partes/2026-12-04-PN*.md`); capturas `gobierno/capturas-tarea/PN6-*.jpg`.
- Especificaciones de obra: `gobierno/specs/PL10-PN1.md`, `PL10-PN2.md`. Plantilla: `gobierno/plantillas/objetivo-final.md`.
