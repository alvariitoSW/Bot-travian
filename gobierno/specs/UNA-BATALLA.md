# Objetivo final · UNA-BATALLA «Una sola batalla en todo el juego»

**Plantilla**: objetivo-final v2
**Estado**: borrador (el plan de `estudios/MAPA-unificacion.md` lo aprobó el usuario el 10/12, «Sí, ábrela»; el vigía la pasa a «aprobada» al meter sus tareas en el tablero como OB-P3 adelantado)
**Sirve a**: `gobierno/OBJETIVOS.md` → Corazón («Guerras, batallas y estrategia»: «hay una sola batalla, con el testudo a pie alcanzable desde el juego»). Es el OB-P3 del tablero («Una sola batalla en todo el juego», 40 M), adelantado.
**Área**: batallas (con pases a combate, animacion, graficos, arte y sonido)
**Rama base**: `ob-p1-muro-hoplitas` · **Creada**: 10/12/2026 · **Prefijo de capturas**: `UNA`
**Palabras de la bitácora**: una sola batalla, unificar, colina, Rome II, general, bajar a luchar, figuritas, vasija
**Sustituye a**: la maqueta `gobierno/maquetas/colina/` (no se sigue; se retira en UNA-5), el enlace suelto «Muro hoplita» de Escaramuzas y el paso por `gobierno/maquetas/bloque/` al bajar a pie (se retiran en UNA-5, cuando UNA-4 funcione). No borra la spec del muro ni BATALLA-VIVA: el motor `js/batalla/` y su muro siguen siendo la fuente del soldado de cerca y de la moral por motivos.
**Escrita por**: sesión «unificación, paso 1» (Opus), 10/12/2026. Capturas de hoy: `gobierno/capturas-tarea/UNA0-*.jpg`. Página comparativa para el móvil: ver «Referencias».

## Qué verá el jugador
**En una frase**: eres el general en la colina: tocas un manípulo y luego el sitio, encadenas órdenes, recolocas a los que huyen, ves por qué flaquea cada uno y, cuando quieres, bajas al hombro de su oficial sin salir de la batalla.

### Pilares
- **P1 · Una sola batalla**: Escaramuza, la batalla del mapa y cualquier página de prueba enseñan la misma escena, con los mismos soldados, la misma luz y los mismos mandos · Se nota cuando: dos capturas de entradas distintas no se distinguen salvo por el ejército · Gana a: cualquier mejora que solo exista en una maqueta aparte.
- **P2 · Mandar con un dedo**: tocar unidad, tocar destino; sin menús de Rome II · Se nota cuando: una orden cuesta dos toques y se ve su flecha en el suelo · Gana a: tener muchas órdenes y formaciones a mano.
- **P3 · El general piensa por delante**: órdenes encadenadas («cuando acabes, si resisten, apoya ese flanco») y gente a la que recolocar · Se nota cuando: se ven en el suelo los pasos pendientes de cada unidad · Gana a: la batalla rápida que se decide sola.
- **P4 · Se entiende por qué**: la moral cae por motivos que se ven escritos junto a la unidad · Se nota cuando: sin abrir nada se lee «le pillan el flanco» o «huyen los de al lado» · Gana a: las cifras exactas.
- **P5 · Del cielo al hombro sin cortes**: bajar al oficial de un manípulo es un movimiento de cámara en la misma escena, con el soldado fino del muro · Se nota cuando: al bajar no cambia el campo, la luz ni los vecinos; al subir, las bajas son las mismas · Gana a: el detalle máximo del muro a un palmo.

### Escenas (el jugador minuto a minuto)
<!-- Todas en `index.html` → Escaramuzas → «Al combate» → «Jugar en vivo» (js/ui-mando.js), salvo E12–E14. Ganchos de prueba: window.__mn
     (elegir, ordenar, salta, cuadro, bajar, apie). De pie 390×844 y tumbado 844×390. Los tiempos son de una batalla tipo con semilla 3. -->
| # | Cuándo | Qué se ve (palabras de pantalla) | Qué hace el jugador | Qué siente | Captura |
|---|---|---|---|---|---|
| E1 | 0:00–0:10 | Plano de cine de apertura sobre los dos ejércitos; luz de tarde del concurso; hoplitas y falangitas con yelmo corintio, capa y manos cerradas sobre la lanza | Mira | «Esto es una batalla de verdad» | `UNA-01-apertura.jpg` |
| E2 | 0:10 | La cámara sube a la colina detrás de tus líneas; cada manípulo con su estandarte y una barra de moral | Toca un manípulo | Mando | `UNA-02-colina.jpg` |
| E3 | 0:12 | El manípulo elegido brilla; toca el campo: flecha en el suelo hasta el destino y la tropa echa a andar | Toca el destino | «Me obedecen» | `UNA-03-tocar-mover.jpg` |
| E4 | 0:20 | Mantiene el dedo en la flecha: aparece «Después…» con 3 opciones; elige «si resisten, apoya este flanco» y toca el flanco: segunda flecha, punteada, que sale del final de la primera | Encadena | «Lo dejo pensado» | `UNA-04-encadenar.jpg` |
| E5 | 0:45 | El choque: polvo a lo largo de la línea, estruendo; la primera orden acaba y la segunda arranca sola, con aviso «Hastati II: apoyan el flanco izquierdo» | Mira | Ver su plan cumplirse | `UNA-05-choque-plan.jpg` |
| E6 | 1:30 | Un manípulo flaquea: junto a su estandarte «Moral 34 · le pillan el flanco · cae su centurión» | Lee | Entiende el porqué | `UNA-06-moral-motivos.jpg` |
| E7 | 1:50 | Se rompe y corre hacia atrás; su estandarte cambia a «Huye»; lo toca y toca un punto detrás de los triarios: «Se rehacen allí» | Recoloca | «No está todo perdido» | `UNA-07-recolocar.jpg` |
| E8 | 2:30 | Los rehechos vuelven a la línea con moral baja y la barra subiendo despacio | Los manda de nuevo | Control | `UNA-08-rehechos.jpg` |
| E9 | Cuando quiera | Toca «Bajar» en un manípulo: la cámara baja en 1–2 s hasta el hombro de su oficial; mismos vecinos, misma luz | Baja | Vértigo | `UNA-09-bajar.jpg` |
| E10 | A pie | Desde el hombro: tu fila, el rival delante, el soldado del muro (yelmo, capa, manos); órdenes de bloque y «Golpear»/«Escudo» | Lucha | «Estoy dentro» | `UNA-10-hombro.jpg` |
| E11 | Al subir | Toca «Subir»: vuelve a la colina; la batalla grande siguió (o esperó) y las bajas de abajo son las de arriba | Sube | Continuidad | `UNA-11-subir.jpg` |
| E12 | Final | Hoja de resultado igual desde Escaramuza y desde la batalla del mapa | Lee | Cierre | `UNA-12-resultado.jpg` |
| E13 | Escaramuza → «Figuritas 1 contra 1» (UNA-6a) | Dos figuritas en una mesa, con física: chocan, se empujan, una cae | Toca para golpear y cubrirse | Juego rápido | `UNA-13-figuritas.jpg` |
| E14 | Antes de una batalla histórica (UNA-6b) | La vasija habla con voz grave; pixel art en diagonal de Alesia (muralla, galos dentro y fuera) | Escucha, salta | «Quiero jugarla» | `UNA-14-vasija.jpg` |

## Decisiones del usuario
- **D1** (10/12, chat de la sesión top): «desde aquí quiero unificar todo, centralizar todo y hacerlo bien» → una sola escena, partiendo de `ui-mando.js`, y fuera las copias (CA1, CA2, CA22, CA23).
- **D2** (10/12, chat de la sesión top): «Sí, ábrela» al mapa `estudios/MAPA-unificacion.md` → esta spec, en sesión propia, con sus seis pasos (CA1).
- **D3** (10/12, comentario en «Todas las vías»): el general en la colina es «lo perfecto», Rome II «sin tanta complejidad» → mandar con dos toques, sin menús (CA7, CA8).
- **D4** (10/12, comentario en «Todas las vías»): órdenes encadenadas («cuando acaben, si resisten, que apoyen este flanco»), recolocar a los que huyen y bajar a luchar desde un manípulo; «debe ser la batalla propia del juego, con las tropas que aguante el móvil» → CA9, CA10, CA13, CA14, CA17, CA21.
- **D5** (10/12, comentario en «Todas las vías»): figuritas con física como modo de Escaramuza, «1 contra 1», con animaciones sencillas que parezcan una batalla real → UNA-6a (CA25, CA26).
- **D6** (10/12, comentario en «Todas las vías»): vasija viva, un narrador con voz grave que cuenta batallas históricas; y pixel art en diagonal «rollo TikTok» antes de una batalla histórica (Alesia) → UNA-6b (CA27, CA28).
- **D7** (10/12, comentario en «Todas las vías»): vías técnicas, «ok a todo esto» → las contras y los motivos de moral salen de `js/batalla/` (P-ING1 y P-ING2), no se reinventan (CA15).
- **D8** (10/12, P-ING2, «Sí, las tres»): sonido en cada movimiento, contras claros, una gran decisión de general por batalla → CA16 y pase a sonido.
- **D9** (18/11, bitácora): «puedo ser o el romano de la fila o el centurión de la unidad, por ejemplo si el centurión cae y le estaba controlando paso a ser otro soldado de la fila» → CA20.
- **D10** (26/11, BT1): «la vista desde arriba bien, le doy un 8, pero cuando empiezan a moverse las tropas baja a un 4 […] se siente un muñeco» → todo se examina en movimiento (rúbrica; CA5).
- **D11** (26/11): «no puedes pedir a meshy más cosas tienes que tirar con lo que ya hay hecho y reusarlo» → el hoplita del muro se reusa tal cual; caballería y elefantes siguen con 0 A.D. hasta que haya arte libre (CA3, «Fuera»).
- **D12** (05/12, «delegado»): no se le pregunta; se decide con lo recomendado → «Por aclarar» vacío salvo lo que quita algo que él pidió.
- **D13** (28/11, «vale»): tope = el doble del presupuesto, con aviso → «Plan y presupuesto».
- **D14** (25/11, «Sí, los seis»): nada de batalla se enseña sin examen de una sesión que no lo construyó → «Hecho quiere decir» 3.

## Lo que ya hay
| Pieza | Estado | Por qué (examen, captura) |
|---|---|---|
| `js/ui-mando.js` + `js/simulador.js`: batalla en vivo de Escaramuza y del mapa, por manípulos | ✔ se queda: es la base | Es la única que ya está en el juego (`UNA0-juego-*`) |
| Soldados nuevos `js/gfx/soldado.js` + `assets/soldados` (tabla `NUEVO`): nueve tropas | ✔ se queda · ◐ el hoplita y el falangita toman yelmo, capa y manos del muro | `UNA0-juego-3-choque-*` frente a `UNA0-muro-3-choque-*` |
| Luz y campo del concurso (`js/gfx/campo-mando.js`) y cámara de cine (`js/gfx/cine-mando.js`) | ✔ se queda | Aprobados (concurso del testudo, A luz + B campo) |
| Mando por manípulos con botones (elegir, mover, formar) | ◐ pasa a «tocar unidad, tocar destino» | `UNA0-juego-2-mando-*` |
| «Bajar a pie» → otra página (`gobierno/maquetas/bloque/`) en una capa | ◐ se sustituye por el hombro dentro de la misma escena (UNA-4) | `UNA0-juego-5-apie-*`, `UNA0-juego-6-oficial-*` |
| Muro: yelmo corintio (`muro/yelmo.js`), capa (`muro/capa.js`), manos (`muro/manos.js`) | ✔ se reusa (se lleva a `soldado.js`) | Lo más fino de cerca (`UNA0-muro-*`); examen OB-P1x2 imagen 8,0 |
| Motor por hombres `js/batalla/` (moral con motivos P-ING1, oleadas, duelo) | ✔ se queda; lo edita ping1-moral | Se leen sus motivos y contras; no se copia |
| Maqueta `colina` (0 A.D., tres unidades por bando, toque y vista del oficial) | ✘ se retira en UNA-5 (el «sí» es D1/D2: «no hay que seguirla», MAPA §1) | Sirvió para enseñar la forma de mandar (`UNA0-colina-*`) |
| Caballería y elefantes de 0 A.D. (`assets/units`) | ✔ se quedan (D11) | Sin arte libre nuevo de jinetes |

## Techo honrado
| Riesgo | Techo con lo que hay | Prueba temprana | Si sale mal |
|---|---|---|---|
| El yelmo, la capa y las manos del muro cuestan triángulos: el muro pinta 128 hombres, la batalla ~700 figuras | El detalle fino solo en el nivel de cerca ('' de `NIVELES`); de lejos, yelmo simple y capa plana | UNA-2, primera hora: medir triángulos y llamadas con 700 figuras (`__mn.estado()`) | Yelmo y capa solo en los dos niveles más cercanos; manos cerradas en todos (cuesta 0 triángulos) |
| Bajar al hombro dentro de la escena grande: el motor del muro es por hombres y el simulador por manípulos | El manípulo bajado pasa a hombres (motor de `js/batalla/`) en un radio; el resto sigue por manípulos | UNA-4, primera sesión: un manípulo a hombres sin parar la batalla, medir ms por paso | La batalla grande espera en pausa mientras luchas (como hoy) y solo cambia la cámara: sin otra página |
| Aquí no hay tarjeta gráfica (render por software, ~1–3 imágenes/s) | La fluidez solo la juzga él en su móvil | Contador de imágenes por segundo en la escena (`&fps=1`) | Se baja el número de figuras («las tropas que aguante el móvil», D4) |
| Órdenes encadenadas en el móvil: el dedo tapa la flecha | Mantener pulsado abre «Después…»; tres opciones fijas | UNA-3b: examen de 5 órdenes encadenadas con el dedo a 390 px | Botón «Después…» junto a la unidad elegida |
| La voz grave de la vasija necesita grabación con licencia libre o síntesis | Voz sintetizada local o grabación CC0; si no hay, texto con música | UNA-6b, primera hora: 20 s de voz de prueba | Texto en pantalla con música de época (sin voz) y se le dice |

## Ficha de lo que se tiene que ver
1. Desde Escaramuza y desde el mapa sale la misma batalla: mismo campo, misma luz, mismos botones.
2. Los hoplitas y falangitas llevan yelmo corintio con cimera, capa y la mano cerrada sobre la lanza, también en la batalla grande.
3. Una orden son dos toques: manípulo y sitio. Se ve la flecha en el suelo.
4. Se pueden dejar órdenes para «después» y se ven punteadas en el suelo.
5. Junto a cada estandarte, la moral con su motivo en palabras.
6. Los que huyen se pueden tocar y mandar a rehacerse detrás.
7. «Bajar» lleva al hombro del oficial sin cambiar de página ni de luz; «Subir» vuelve con las mismas bajas.
8. Ya no existen la maqueta colina, el enlace suelto «Muro hoplita» ni la página `bloque` al bajar.
9. (Después) Escaramuza tiene «Figuritas 1 contra 1» y las batallas históricas empiezan con la vasija y el pixel art.

## Criterios de aceptación
### A · Una sola entrada (UNA-2 y UNA-5)
- **CA1** (de D1, D2) · Dado una partida nueva y Escaramuzas · Cuando se entra a «Jugar en vivo» por Escaramuza y, en otra partida, se ataca una ciudad del mapa en vivo · Entonces las dos abren la misma pantalla (`window.__mn`) con el mismo campo y la misma luz · Cifra: 2 de 2 entradas con `__mn.lista` y el mismo módulo de campo · Captura: `UNA-01-apertura.jpg` · Se comprueba: `node gobierno/juez-guerra.mjs` + examen.
- **CA2** (de D1) · Dado el juego entero · Cuando se buscan enlaces a `maquetas/colina`, `maquetas/bloque` y «Muro hoplita» desde `index.html` y `js/` · Entonces no queda ninguno · Cifra: 0 enlaces · Captura: — · Se comprueba: `rg` en el parte.
### B · El hoplita del muro en el juego (UNA-2)
- **CA3** (de D11) · Dado Escaramuza con hoplitas (rival griego) · Cuando la cámara se acerca a 6 m de un hoplita · Entonces lleva yelmo corintio con carrilleras y cimera, capa a la espalda y la mano cerrada sobre el asta · Cifra: 3 de 3 piezas visibles en el nivel de cerca · Captura: `UNA-20-hoplita-cerca.jpg` · Se comprueba: examen.
- **CA4** (de D4) · Dado la batalla con ~700 figuras · Cuando están todas en pantalla en el choque · Entonces el coste no se dispara · Cifra: triángulos ≤ 1,1 × los de hoy y llamadas ≤ hoy + 6 · Captura: — · Se comprueba: `__mn.estado()` antes/después en el parte.
- **CA5** (de D10) · Dado el choque en movimiento · Cuando se mira de 10 s de vídeo a 844×390 · Entonces el yelmo no flota ni se despega y la capa no atraviesa el escudo · Cifra: 0 fotogramas con yelmo separado > 2 cm · Captura: `UNA-21-hoplita-marcha.mp4` · Se comprueba: `muro/audita-yelmo.mjs` adaptado + examen.
- **CA6** (de D1) · Dado el falangita · Cuando se mira a 6 m · Entonces lleva el mismo yelmo y manos (con su sarisa) · Cifra: 2 de 2 piezas · Captura: `UNA-22-falangita.jpg` · Se comprueba: examen.
### C · La colina de Rome II (UNA-3a, 3b, 3c)
- **CA7** (de D3) · Dado la batalla en pausa · Cuando se toca un manípulo propio y luego un punto del campo · Entonces el manípulo va allí y se ve la flecha en el suelo · Cifra: 2 toques, flecha visible en ≤ 0,3 s · Captura: `UNA-03-tocar-mover.jpg` · Se comprueba: juez (toque CDP) + examen.
- **CA8** (de D3) · Dado un manípulo elegido · Cuando se toca un manípulo enemigo · Entonces la orden es atacarlo (flecha roja hasta él) · Cifra: 2 toques · Captura: `UNA-23-atacar.jpg` · Se comprueba: juez.
- **CA9** (de D4) · Dado una orden en curso · Cuando se añade «Después…» → «si resisten, apoya este flanco» y se toca el flanco · Entonces queda una segunda flecha punteada desde el final de la primera · Cifra: hasta 3 órdenes en cola por unidad · Captura: `UNA-04-encadenar.jpg` · Se comprueba: juez + examen.
- **CA10** (de D4) · Dado una cola de dos órdenes · Cuando la primera acaba (llega o el rival huye) · Entonces la segunda arranca sola y sale el aviso con el nombre de la unidad · Cifra: arranca en ≤ 2 s de juego · Captura: `UNA-05-choque-plan.jpg` · Se comprueba: `__mn.salta` + juez.
- **CA11** (de D4) · Dado una condición «si resisten» · Cuando la unidad está rota o en duda al acabar la primera · Entonces la segunda no arranca y el aviso dice por qué · Cifra: 0 arranques con moral < umbral · Captura: `UNA-24-condicion.jpg` · Se comprueba: prueba en Node del simulador.
- **CA12** (de D3) · Dado la pantalla de 390 px · Cuando se encadenan 5 órdenes con el dedo · Entonces ningún botón tapa la flecha ni la unidad elegida · Cifra: 0 solapes · Captura: `UNA-25-cola-390.jpg` · Se comprueba: examen.
- **CA13** (de D4) · Dado un manípulo propio que huye · Cuando se toca y luego un punto a su espalda · Entonces corre allí y se rehace en ≤ 20 s si no le persiguen · Cifra: ≥ 1 de cada 2 rehechos con semilla 3 · Captura: `UNA-07-recolocar.jpg` · Se comprueba: juez.
- **CA14** (de D4) · Dado un manípulo rehecho · Cuando vuelve a la línea · Entonces su moral parte baja y sube despacio, a la vista · Cifra: moral inicial ≤ 50 % · Captura: `UNA-08-rehechos.jpg` · Se comprueba: `__mn.S` en el parte.
- **CA15** (de D7) · Dado un manípulo que pierde moral · Cuando cae por debajo del 60 % · Entonces junto a su estandarte se lee su motivo principal con las palabras de P-ING1 («le pillan el flanco», «cae el de al lado», «huyen los suyos cerca», «cansancio», «bajas») · Cifra: motivo escrito en ≥ 90 % de las caídas · Captura: `UNA-06-moral-motivos.jpg` · Se comprueba: juez + examen.
- **CA16** (de D8) · Dado la batalla · Cuando se ordena, chocan o huye uno · Entonces suena (voz de orden, estruendo, grito) · Cifra: 3 de 3 sucesos con sonido · Captura: `UNA-26-sonido.mp4` · Se comprueba: examen con sonido.
### D · Del cielo al hombro (UNA-4)
- **CA17** (de D4) · Dado un manípulo elegido · Cuando se toca «Bajar» · Entonces la cámara baja hasta el hombro de su oficial sin abrir otra página ni capa · Cifra: 0 iframes; llega en ≤ 2 s · Captura: `UNA-09-bajar.jpg` · Se comprueba: juez (`document.querySelectorAll('iframe').length`).
- **CA18** (de D1) · Dado la vista de hombro · Cuando se compara con la de colina · Entonces el campo, la luz y los vecinos son los mismos · Cifra: 2 de 2 capturas con el mismo cielo, suelo y luz; 0 cambios de página · Captura: `UNA-10-hombro.jpg` · Se comprueba: examen.
- **CA19** (de D4) · Dado la vista de hombro · Cuando se lucha 30 s y se sube · Entonces las bajas de abajo son las de arriba · Cifra: diferencia 0 hombres · Captura: `UNA-11-subir.jpg` · Se comprueba: juez.
- **CA20** (de D9) · Dado que manejas al oficial · Cuando cae · Entonces pasas al siguiente de la fila sin cortar · Cifra: relevo en ≤ 1 s · Captura: `UNA-27-relevo.jpg` · Se comprueba: juez.
- **CA21** (de D4) · Dado la vista de hombro en el móvil · Cuando se mira el contador · Entonces va fluido · Cifra: ≥ 30 imágenes/s en su móvil (lo dice él) · Captura: `UNA-28-movil.jpg` · Se comprueba: usuario.
### E · Retirar lo duplicado (UNA-5)
- **CA22** (de D1) · Dado el repositorio · Cuando se abre `gobierno/maquetas/colina/` · Entonces dice «Retirada: ahora está en el juego» con enlace a Escaramuzas · Cifra: 1 página de aviso · Captura: `UNA-29-colina-retirada.jpg` · Se comprueba: examen.
- **CA23** (de D1) · Dado Escaramuzas → «Pruebas rápidas» · Cuando se busca «Muro hoplita» · Entonces no está; el muro se ve dentro de la batalla con hoplitas · Cifra: 0 botones · Captura: `UNA-30-escaramuzas.jpg` · Se comprueba: juez.
- **CA24** (de D1) · Dado todo lo anterior · Cuando se pasa `node gobierno/jueces.mjs` · Entonces APTO · Cifra: 0 fallos · Captura: — · Se comprueba: jueces.
### F · Después (UNA-6a y UNA-6b)
- **CA25** (de D5) · Dado Escaramuzas · Cuando se toca «Figuritas 1 contra 1» · Entonces dos figuritas en una mesa luchan con física (empujón, caída) · Cifra: ≥ 3 golpes que mueven al rival en 30 s · Captura: `UNA-13-figuritas.jpg` · Se comprueba: examen.
- **CA26** (de D5) · Dado las figuritas · Cuando una cae · Entonces se queda en la mesa y sale «Gana …» con «Otra» · Cifra: fin en ≤ 90 s · Captura: `UNA-31-figuritas-fin.jpg` · Se comprueba: juez.
- **CA27** (de D6) · Dado una batalla histórica (Alesia) · Cuando se elige · Entonces habla la vasija, con voz grave o, si no hay voz libre, texto y música · Cifra: ≤ 45 s, saltable con un toque · Captura: `UNA-14-vasija.jpg` · Se comprueba: examen con sonido.
- **CA28** (de D6) · Dado la narración · Cuando avanza · Entonces se ve pixel art en diagonal de la muralla y los galos dentro y fuera, con fuente histórica · Cifra: ≥ 3 cuadros · Captura: `UNA-32-alesia.jpg` · Se comprueba: examen + skill `historia`.

### G · Cómo se trabaja (todas las tareas)
- **CA29** (de D12, D13) · Dado una tarea de esta spec · Cuando se cierra · Entonces su parte trae el gasto medido con `gasto.mjs` y cada duda resuelta con la opción recomendada, sin preguntas al usuario salvo pasar del doble o quitar algo que él pidió · Cifra: gasto ≤ 2 × presupuesto; 0 preguntas fuera de esos dos casos · Captura: — · Se comprueba: parte + `node gobierno/gasto.mjs`.
- **CA30** (de D14, D10) · Dado una tarea que cambia la batalla · Cuando se va a enseñar al usuario · Entonces la ha examinado en vivo una sesión que no la construyó, con la rúbrica · Cifra: 1 examen ajeno por tarea, ningún apartado < 7 · Captura: las de su fila · Se comprueba: parte del examen.

## Esto NO vale
- ✘ Otra maqueta aparte «para probar»: todo se hace en `ui-mando.js` y se ve en Escaramuza (protege CA1, CA22). Lección: colina, la cuarta copia (MAPA §1).
- ✘ El hoplita fino solo en la página del muro o solo de cerca en una foto congelada; en la batalla grande sigue el de antes (protege CA3, CA5).
- ✘ «Bajar» que abre otra página o una capa con otro cielo, otro suelo u otra luz (protege CA17, CA18). Hoy: `UNA0-juego-5-apie-h.jpg`.
- ✘ Órdenes encadenadas que solo existen en un menú y no se ven en el suelo (protege CA9).
- ✘ Moral con un número sin motivo, o un motivo en inglés o en jerga («flank_penalty») (protege CA15).
- ✘ Los soldados viejos de 0 A.D. en infantería (lo de `UNA0-colina-*`) (protege CA3).
- ✘ Algo que solo se ve parado y no en vivo (EX-OBP1e) o una mejora que solo nota quien la hizo (protege CA5, CA16 y CA30).

## Contenido escrito
**Frases de pantalla (tal cual):**
- Al tocar una unidad propia: «<Nombre>: toca dónde ir» · al mantener: «Después…» con «Cuando acabes, ve allí», «Si resisten, apoya este flanco», «Si flaquean, retírate aquí».
- Aviso al arrancar una orden encadenada: «<Nombre>: apoyan el flanco izquierdo» / «… derecho» / «… vuelven atrás».
- Motivos de moral (los de P-ING1, `js/batalla/`): «le pillan el flanco», «cae el de al lado», «huyen los suyos cerca», «cansancio», «muchas bajas», «cae su centurión».
- Huida: estandarte «Huye»; al recolocar: «Se rehacen allí»; al volver: «<Nombre> vuelven a la línea».
- Bajar/Subir: botones «Bajar» y «Subir». Relevo: «Cae el oficial: sigues con el de al lado».
- Figuritas: «Gana Roma» / «Gana Cartago» · «Otra».
**Vasija, Alesia (UNA-6b)**: «Año 52 antes de Cristo. César encierra a Vercingétorix en Alesia con una muralla de once millas. Y detrás levanta otra, mirando hacia fuera, porque llega toda la Galia a salvarlo. Los romanos, entre dos murallas. Tú mandas en la de fuera.» Fuente: César, *De bello Gallico* VII, 68–89. Dictamen: histórico (las dos líneas de asedio; la cifra de millas es de César). Nota: Alesia (52 a.C.) cae fuera de la época del juego (280–146 a.C.); el usuario la pidió como ejemplo; para la primera narración se propone también Cannas (216 a.C., Polibio III, 107–117; histórico).

## Vara de aspecto (antes de enseñar nada)
- [ ] Capturas a 2× (deviceScaleFactor 2), JPEG ≥ 85, de pie 390×844 y tumbado 844×390.
- [ ] Nítidas: se leen caras, bordes y letras al 100 %; ni manchas ni bandas.
- [ ] Se entiende sin leer el parte: lo que dice la ficha se ve en la imagen.
- [ ] Nada tapado ni cortado (rótulos, botones, cabeza del personaje).
- [ ] Lo que se mueve se enseña en vivo o en vídeo corto, no en foto congelada.
- [ ] La página para su móvil abre en un Pixel 5 emulado a ruta honda en ≤ 10 s, sin `<base href>` (OB-P1m).
- [ ] Juez de aspecto ≥ 8,5 en UNA-2 y UNA-4 (`node gobierno/juez-aspecto.mjs <ficha>`).

## Rúbrica del examen
| Apartado | 4 (roto) | 6 (flojo) | 8 (vale) | 10 (lo soñado) | Prueba |
|---|---|---|---|---|---|
| Una sola batalla | Escaramuza y mapa se ven distintos o abren otra página | Igual, pero queda un enlace suelto a una maqueta | Igual desde las dos entradas, sin maquetas | Además, la batalla histórica y las figuritas usan la misma escena | CA1, CA2, CA23 |
| El soldado | Muñecos de 0 A.D. en infantería (`UNA0-colina-*`) | Soldado nuevo sin yelmo ni capa (`UNA0-juego-3-choque-*`) | Hoplita del muro en la batalla grande, de cerca y en marcha | Además, a 6 m se lee el bronce y la crin, sin flotar | CA3–CA6 |
| Mandar | Botones y menús para mover | Dos toques, pero sin flecha | Dos toques con flecha y cola visible | Un plan de 3 órdenes se cumple solo y se entiende | CA7–CA12 |
| Moral y huida | Solo barras | Barra con número | Motivo escrito y huidos recolocables | Se lee la batalla sin tocar nada: quién flaquea y por qué | CA13–CA15 |
| Bajar al oficial | Abre otra página | Misma página, otro campo o luz (`UNA0-juego-5-apie-*`) | Misma escena, mismas bajas al subir | Bajar y subir sin pausa ni corte, relevo al caer | CA17–CA20 |
| Vida | Pantalla quieta 4 s en el choque | Se mueve, pero en silencio | Suena y se mueve en cada suceso | «Está viva» sin que se lo digan | CA16, BATALLA-VIVA P1 |

## Fuera de esta tarea
- Arte nuevo de caballería y elefantes (siguen con 0 A.D.; D11). Va al taller de Arte si aparece arte libre.
- Cambiar el motor del muro (`js/batalla/`): lo lleva ping1-moral (P-ING1, P-ING2). Aquí solo se lee y se usa.
- Asedios, barcos y batallas de miles con cartón plano.
- La gran decisión de general (devotio, augurio, «a los triarios») de P-ING2: va por su sesión; esta spec solo deja el hueco del botón.

## Por aclarar
<!-- D12: delegado. Solo se pregunta si se quita algo que él pidió. -->
- Aclarado P1 (10/12, decisión de la sesión, recomendado): la colina, el enlace «Muro hoplita» y `bloque` se retiran solo cuando UNA-3 y UNA-4 den lo mismo en el juego (MAPA §4.5). No se quita nada antes.

## Plan y presupuesto
<!-- Con lo medido: construcción ≈ 3 M por sesión (PN1–PN5: 1,85–3,9), examen ≈ 1–1,5 M, objetivo ≈ 1–1,5 M. Tope = el doble. -->
| Tramo | Sesiones | M (medido) | Tope |
|---|---|---|---|
| UNA-1 · Mirarla y spec (esta sesión) | 1 | 1,5 | 3 |
| UNA-2 · El hoplita del muro en `soldado.js` (2a yelmo y manos · 2b capa y falangita) | 2 (examen dentro) | 7 | 14 |
| UNA-3 · La colina en `ui-mando.js` (3a tocar y mover · 3b órdenes encadenadas · 3c huidos y moral con motivos) | 3 (examen dentro) | 10,5 | 21 |
| UNA-4 · El hombro del oficial dentro de la batalla (4a bajar y subir · 4b relevo y móvil) | 2 (examen dentro) | 7 | 14 |
| UNA-5 · Retirar duplicados y jueces completos | 1 | 2,5 | 5 |
| **OB-P3 (pasos 1–5)** | **9** | **28,5** | **57** (dentro de los 40/80 del tablero) |
| UNA-6a · Figuritas 1 contra 1 (6a1 la mesa y el golpe · 6a2 caída y fin) | 2 | 7 | 14 |
| UNA-6b · Vasija y pixel art, Alesia o Cannas (6b1 la vasija · 6b2 el pixel art) | 2 | 7,5 | 15 |
| **Total con el paso 6** | **13** | **43** | **86** |

## Tareas
| Tarea | Qué se puede jugar al acabar | Escenas | Cumple | Capturas | M |
|---|---|---|---|---|---|
| UNA-1 | Nada nuevo: capturas de hoy y comparativa | — | D1, D2, CA29 | `UNA0-*` | 1,5 |
| UNA-2a | Escaramuza contra griegos: los hoplitas llevan el yelmo corintio y la mano cerrada del muro | E1 | CA3, CA4, CA5, CA30 | `UNA-01`, `UNA-20`, `UNA-21` | 3,5 |
| UNA-2b | Los hoplitas llevan capa; los falangitas, yelmo y manos con su sarisa | E1 | CA5, CA6, CA29 | `UNA-22` | 3,5 |
| UNA-3a | Mandar con dos toques y flecha en el suelo | E2, E3 | CA7, CA8, CA12, CA16, CA30 | `UNA-02`, `UNA-03`, `UNA-23`, `UNA-25`, `UNA-26` | 3,5 |
| UNA-3b | Encadenar órdenes y verlas cumplirse | E4, E5 | CA9, CA10, CA11, CA30 | `UNA-04`, `UNA-05`, `UNA-24` | 3,5 |
| UNA-3c | Motivos de moral a la vista y recolocar huidos | E6, E7, E8 | CA13, CA14, CA15, CA30 | `UNA-06`, `UNA-07`, `UNA-08` | 3,5 |
| UNA-4a | Bajar al hombro y subir sin salir de la batalla, con las mismas bajas | E9, E10, E11 | CA17, CA18, CA19, CA30 | `UNA-09`, `UNA-10`, `UNA-11` | 3,5 |
| UNA-4b | Si cae tu oficial sigues con el de al lado; fluido en su móvil | E10 | CA20, CA21, CA29 | `UNA-27`, `UNA-28` | 3,5 |
| UNA-5 | El juego sin copias: una sola batalla | E12 | CA1, CA2, CA22, CA23, CA24 | `UNA-12`, `UNA-29`, `UNA-30` | 2,5 |
| UNA-6a1 | Escaramuza → Figuritas 1 contra 1: dos figuritas en la mesa se golpean y se empujan | E13 | CA25, CA30 | `UNA-13` | 3,5 |
| UNA-6a2 | La figurita que cae se queda; «Gana …» y «Otra» | E13 | CA26, CA29 | `UNA-31` | 3,5 |
| UNA-6b1 | Alesia (o Cannas) empieza con la vasija que narra | E14 | CA27, CA30 | `UNA-14` | 3,5 |
| UNA-6b2 | La narración enseña el pixel art en diagonal de la batalla | E14 | CA28, CA29 | `UNA-32` | 4 |

## Hecho quiere decir
1. Sus CA ✔, cada uno con su captura nombrada o la salida del comando pegada en el parte.
2. Sus escenas E se juegan de punta a punta en el móvil (390×844 y 844×390), sin errores de consola, y cada una se abre directa (enlace o semilla) para el examinador.
3. Examen corto de sus escenas por un agente que no construyó (≤ 0,3 M), con la rúbrica de arriba.
4. Vara de aspecto con sus seis síes. `node gobierno/juez-area.mjs batallas` APTO.
5. Lo nuevo que dijo el usuario, copiado en «Decisiones». Gasto medido en el parte, fila en «Convergencia».

## Encargo para cada sesión constructora
```
Eres la sesión <TAREA> de AQVILA (batallas). Español llano; el usuario es médico y juzga por lo que ve en el móvil.
OBJETIVO: gobierno/specs/UNA-BATALLA.md. Lee SOLO: «Qué verá el jugador», tus escenas <E…>, tus criterios <CA…>, los «Esto
NO vale» que los protegen, el contenido escrito, «Vara de aspecto», «Hecho quiere decir» y tu fila de «Tareas».
Más CLAUDE.md y la skill ministerio-batallas (y arte en UNA-2, ministerio-combate en UNA-4). Lo demás de la spec es de otras sesiones.
AL ACABAR SE PUEDE JUGAR: <frase de la columna «Qué se puede jugar»>.
CÓMO: tú decides el cómo; parte SIEMPRE de js/ui-mando.js; ninguna maqueta nueva. js/batalla/ se lee, no se edita sin pase a combate.
PRUEBAS: node gobierno/juez-area.mjs batallas; capturas <UNA-NN…> a 2× en gobierno/capturas-tarea/; examen corto por un agente que no construyó.
GASTO: presupuesto <N> M, tope <2N> M. gasto.mjs a mitad; si a mitad llevas > 60 % con < la mitad de los CA, recorta y dilo. Al 45 % de contexto, parte de relevo.
NO TOCAS: tablero, bitácora, lista.json, areas.json, main; js/batalla/ (lo lleva combate). Sin PR.
CIERRE: «Hecho quiere decir» entero; parte gobierno/partes/<fecha>-<TAREA>.md; fila en «Convergencia»; commit y push a ob-p1-muro-hoplitas; aviso al vigía.
```

## Convergencia
**Tope: 86 M** (57 M para los pasos 1–5) · aviso al usuario al pasar el tope, si una vuelta sube < 0,5 o si un examen de puerta no llega a la vara.
| Vuelta | M gastados | CA cumplidos | Nota examen | Qué falta |
|---|---|---|---|---|
| 0 | 2,41 (UNA-1; presupuesto 1,5, tope 3: capturas repetidas por render por software) | 0/30 | — | todo; capturas de partida `UNA0-*` |

## Lista del vigía antes de abrir una sesión
- [ ] `analizar.mjs --spec gobierno/specs/UNA-BATALLA.md --estricto`: 0 CRÍTICO y 0 ALTO.
- [ ] La spec está «aprobada» con el «sí» literal del usuario copiado en Decisiones (D2).
- [ ] La tarea nombra sus escenas, sus CA (≤ 6) y sus capturas, y deja algo jugable al acabar.
- [ ] El encargo es el bloque de arriba, relleno, sin añadidos que cambien el qué.
- [ ] El contenido que necesita ya está en «Contenido escrito».
- [ ] Presupuesto con lo medido y tope escrito; la vuelta anterior subió ≥ 0,5 (o el usuario dijo seguir).
- [ ] UNA-2 y UNA-4 tocan lo que lleva ping1-moral (`js/batalla/`, `maquetas/muro/`): pase a combate con fecha antes de abrirlas.

## Referencias
- Plan aprobado: `gobierno/estudios/MAPA-unificacion.md` (10/12).
- Capturas de partida (10/12): `gobierno/capturas-tarea/UNA0-juego-*`, `UNA0-muro-*`, `UNA0-colina-*`.
- Página comparativa para el móvil («Tres batallas, una sola», 10/12): https://claude.ai/artifact/H5yyEMxpjgKWt7BPGsbgjm
- Motor y moral por motivos: `js/batalla/` y `gobierno/estudios/ING-aom-skyrim.md` (P-ING1, P-ING2).
- Specs vecinas: `specs/BATALLA-VIVA.md`, `specs/MURO.md`, `specs/OB-P1.md`.
