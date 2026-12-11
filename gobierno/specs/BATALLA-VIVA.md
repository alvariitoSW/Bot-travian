# Objetivo final · BATALLA-VIVA «La batalla viva»

**Plantilla**: objetivo-final v2
**Estado**: aclarada (06/12, usuario: «1A 2 b»; el vigía la pasa a «aprobada» al meter sus tareas en el tablero)
**Sirve a**: `gobierno/OBJETIVOS.md` → Corazón («Guerras, batallas y estrategia»; «hay una sola batalla»). Es el paso 1 de `estudios/OB1-objetivo-final-batallas.md`, terminado de otra manera.
**Área**: batallas (con pases a combate, animacion, graficos y sonido)
**Rama base**: `ob-p1-muro-hoplitas` (ahí están el motor por hombres `js/batalla/` y la escena del muro) · **Creada**: 06/12/2026 · **Prefijo de capturas**: `VIVA`
**Palabras de la bitácora**: batalla viva, se sienta vivo, muro hoplita, hoplitas, VIVA
**Sustituye a**: nada del muro: su «tramo 3» de cerca se hace aquí, primero y corto (CERCA-1 y CERCA-2; usuario, «2 b»). Va **antes** de OB-P2a de `specs/BATALLAS.md`. No borra nada: la spec del muro queda como historia y sus pruebas siguen en verde.
**Escrita por**: sesión OB-VIVO con Fable 5.2, por excepción expresa del usuario (D1). Construye Opus.

## Diagnóstico: por qué va lento y por qué no se siente vivo
**Lo medido.** El muro lleva ≈ 40 M desde su spec del 04/12 (≈ 85 M contando las vueltas 1 a 9), en unas 20 sesiones. Notas: usuario 0,5 → 6 → 6,5; examen calibrado 7,6 → 8,2. Las dos últimas vueltas (7,1 M) subieron 0,6 y tres apartados no subieron nada.

**Por qué no se siente vivo** (visto en los vídeos `MUR-*` y en los dos exámenes):
1. **Es un clip, no una batalla.** 30 segundos con guion: siempre pasa lo mismo y el jugador casi no decide nada. En `MUR-13` hay 5 segundos seguidos en los que la imagen entera casi no cambia: cada hombre se mueve, pero la **línea** no avanza ni cede, nadie cae, no se abre ni se cierra ningún hueco.
2. **Se quitaron defectos; no se puso vida.** Los criterios eran «nada atraviesa», «los pies no patinan», «nadie va en coro». Todos en verde, y un muro sin fallos sigue quieto. Faltaba escribir lo que **tiene que pasar**: oleadas de empuje, caídos, gritos, respuesta a tus órdenes, un final distinto cada vez.
3. **El golpe se mide pero no se ve.** El parón (70 ms), el tirón y el «clang» existen y pasan sus pruebas, pero desde donde se juega son una docena de puntitos de 1–2 cuadros y un rival tapado por tu propio hombre.
4. **Casi no suena.** El repositorio tiene peán, cuernos, clamor, gritos, quejidos y golpes de escudo (`assets/sonido/`), y la escena usa unos pocos. En un móvil, la mitad de «vivo» entra por el oído.
5. **Se persiguió el plano malo.** Lo más caro fue el duelo de cerca (piel, yelmo, dedos), que es donde el arte libre da menos. La batalla se vive desde el hombro, a 8–12 m, y ahí lo que hay ya es bueno (`MUR-01`, `MUR-02`).

**Qué es techo de los medios** (no se arregla con más vueltas):
- De cerca, a un palmo: modelo libre de piel lisa y capturas de movimiento que no son de combate. Techo ≈ 8 del examen (≈ 7 suyo). Caras de cine y duelos coreografiados, no.
- La marcha erguida y el empuje de hombro de captura real rompían pies y cruces: dos intentos, retirados. Se quedan fuera.
- Aquí no hay tarjeta gráfica (≈ 3 imágenes por segundo): el tacto en vivo y la fluidez solo los puede juzgar él en su móvil.

**Qué es método** (se arregla ya, y es lo que cambia este objetivo):
- Pulir una maqueta aparte: nada llega al juego hasta dentro de ≈ 18 sesiones más. Él no ve avanzar las batallas porque en su juego no han cambiado.
- Sesiones de 3–4 M con criterios de milímetros; puertas de defecto que tumbaban mejoras visibles.
- Exámenes de fotos y de defectos. Se le pedía una nota de 0 a 10 sobre un vídeo, no jugar algo.
- Vara «su 9» puesta en el plano de cerca, justo donde está el techo.

## Qué verá el jugador
**En una frase**: mandas tu muro de hoplitas en una batalla de tres minutos que suena, empuja, cede, deja caídos y polvo, responde a tu voz, y puedes ganarla o perderla.

### Pilares
- **P1 · Siempre pasa algo**: la batalla es una cadena de sucesos que se ven y se oyen, no una postura mantenida · Se nota cuando: en ningún tramo de 4 s del choque la pantalla está «igual» · Gana a: la perfección de cada hombre visto a un palmo.
- **P2 · Se oye antes de verse**: peán, grito de carga, estruendo del choque, fragor, quejidos, aclamación · Se nota cuando: con los ojos cerrados se sabe en qué momento va la batalla · Gana a: los rótulos y los efectos de luz.
- **P3 · La línea respira**: el frente avanza y cede a oleadas, se comba, se abren huecos y se cierran desde atrás · Se nota cuando: desde arriba y desde el hombro se ve quién gana suelo sin leer nada · Gana a: el orden perfecto de las filas.
- **P4 · Tu voz mueve hombres**: cada orden se grita, el muro contesta y algo cambia a la vista en segundos, con su precio · Se nota cuando: jugando bien se gana y sin tocar nada se pierde · Gana a: tener muchas órdenes y botones.
- **P5 · Se juega desde el hombro**: la cámara vive a 8–12 m, dentro de la fila, donde nuestros soldados se ven bien · Se nota cuando: ninguna toma obliga a mirar una cara a un palmo · Gana a: el duelo de cerca como plano principal.

### Escenas (el jugador minuto a minuto)
<!-- Todo en horizontal 844×390. Batalla nueva: `gobierno/maquetas/muro/?batalla=1&semilla=N` (`&bot=sensato|pasivo` juega solo;
     `&diario=1` apunta cada suceso con su segundo; `&vista=arriba|hombro`; `&fps=1` contador). El choque de 30 s (`?choque30=1`)
     y el duelo (`?momento=mano&vivo=1`) siguen existiendo. Los tiempos son de una batalla tipo; cada semilla varía. -->
| # | Cuándo | Qué se ve (palabras de pantalla) | Qué hace el jugador | Qué siente | Captura |
|---|---|---|---|---|---|
| E1 | 0:00–0:08 | Dos muros a 60 m, sol bajo detrás de Argos. Tu capitán grita «¡Hombro con hombro!»; el muro contesta y alza los escudos | Toca «¡Avanzad!» | Calma tensa | `VIVA-01-arenga.jpg` |
| E2 | 0:08–0:35 | Marcha al paso cantando el peán; polvo en los pies, crestas que suben y bajan; la cámara anda con ellos | Mira, elige hombro o arriba | Peso, miedo | `VIVA-02-marcha.mp4` |
| E3 | 0:35–0:45 | Últimos metros: «¡Eleleú!», el paso se aprieta, las lanzas bajan | Mantiene «¡Avanzad!» | Vértigo | `VIVA-03-carga.mp4` |
| E4 | ≈0:45 | El choque: estruendo de bronce, golpe de polvo a lo largo de toda la línea, sacudida; la primera fila recula medio paso y vuelve | Aguanta | Impacto | `VIVA-04-choque.mp4`, `VIVA-04-choque.jpg` |
| E5 | 0:45–2:00 | El empuje a oleadas: tu línea gana un paso, lo pierde; los de atrás se vencen sobre los de delante; cae uno cada pocos segundos y el de detrás tapa el hueco | Mira dónde flojea | «Está viva» | `VIVA-05-oleada.mp4` |
| E6 | Cuando quiera | Toca «¡Empujad!»: voz del capitán escrita y dicha, el muro contesta «¡Hou!», la ola va de atrás adelante y la línea gana suelo; luego jadean | Ordena | Poder con precio | `VIVA-06-orden.mp4` |
| E7 | Cuando le toca | Su hombre: lanza roja que viene, parada con chispazo en el borde del aspis y «clang», el rival se abre, golpe con parón; los vecinos se encogen | Escudo y Golpear | Premio | `VIVA-07-parada.jpg`, `VIVA-07-golpe.mp4` |
| E8 | ≈1:30–2:15 | Crisis: un lado de una de las dos líneas se comba; gritos; desde «Arriba» se ve la curva y los caídos | Sube, decide («¡Aguantad!» o «¡Empujad!»), baja | Mando | `VIVA-08-comba.jpg` |
| E9 | ≈2:15–2:50 | Se rompe: las filas de atrás de Argos giran y corren, cada uno a su paso; tus hombres alzan las lanzas y aclaman; el polvo se posa | Mira | Victoria | `VIVA-09-huida.mp4`, `VIVA-09-campo.jpg` |
| E10 | Final | «Argos huye. El campo es tuyo.» con tres cifras (caídos tuyos y suyos, suelo ganado, tiempo) y «Otra vez» | Repite | Ganas de otra | `VIVA-10-veredicto.jpg` |
| E11 | Si juega mal o no toca nada | Tu línea se comba, tus hombres pasan corriendo a tu lado: «Tu muro se ha roto» | Repite | «Fue culpa mía» | `VIVA-11-derrota.jpg` |
| E12 | En su móvil | La abre desde la página del muro y, si dice (A) en P1, desde Escaramuzas → «Muro hoplita»; contador de imágenes por segundo | Abre y juega | «Por fin está en el juego» | `VIVA-12-movil.jpg` |

## Decisiones del usuario
- **D1** (06/12, chat con el vigía 11): «No sé cómo pedírtelo ni cómo especificar mejor, ni cómo conseguir que la lucha del muro hoplita, con la base que tenemos, la mejoremos para que se sienta más vivo; quizá Fable 5.2 en alto mínimo nos puede ayudar a definir mejor el objetivo final y a ayudaros con los prompts y el plan socialista renovado con la skill» → esta spec, su rúbrica de «vivo» (CA29) y la skill renovada; «con la base que tenemos» = no se tira nada (CA17). Excepción a «sin Fable» solo para esta sesión.
- **D2** (26/11, BT1): «la vista desde arriba bien, le doy un 8, pero cuando empiezan a moverse las tropas baja a un 4 […] se siente un muñeco» → todo se juzga en movimiento y en vivo (CA9, CA12, CA14).
- **D3** (19/11, REF §0): «en vez de poner tiritas, construimos hasta que el [juego] sea muy parecido a aquellas referencias» → las referencias son batallas que suenan, empujan y dejan caídos, vistas desde el hombro y desde arriba (CA1, CA8, CA16, CA25).
- **D4** (30/11, OB1 «1 B»): no se sube nada de las batallas nuevas al juego hasta terminar el rediseño → sigue en vigor hasta que conteste P1; mientras, todo llega a su móvil por la página (CA5). Si P1 = A, VIVA-6 (CA30).
- **D5** (30/11, OB1 «3 A»): el mando de la maqueta 5 «vale tal cual. Es el mando final, desde arriba y desde el oficial» → no se inventan botoneras (CA21).
- **D6** (30/11): «Solo captura libre»; (26/11) «no puedes pedir a meshy más cosas tienes que tirar con lo que ya hay hecho y reusarlo» → vida con lo que hay: sonidos y clips del repositorio, movimiento por código en el tronco (CA14, CA15); ningún arte nuevo sin licencia libre.
- **D7** (04/12, «1a»): el muro se cierra con su nota ≥ 9 y examen ajeno ≥ 9 → P2 le propone cambiar esa vara; hasta su respuesta no se abre el tramo 3 del muro ni se le pide el 9 (CA29, CA31).
- **D8** (05/12, «delegado»): no se le pregunta; se decide con lo recomendado y se sigue; solo se pregunta si se va a pasar del doble o hay que quitar algo que pidió → P1 y P2 son las dos únicas preguntas (tocan D4 y D7); la cadena no espera (CA29).
- **D9** (18/11): «puedo ser o el romano de la fila o el centurión de la unidad, por ejemplo si el centurión cae y le estaba controlando paso a ser otro soldado de la fila» → CA22.
- **D10** (01/12): «Quiero el muro de hoplitas más hondo, no más grande» → un bloque por bando; no se añaden tropas en este objetivo (CA6).
- **D11** (24/11, «5B»): no se relajan los jueces; ninguna vara de física sube su tope → las pruebas del muro siguen en verde (CA17).
- **D12** (25/11, «Sí, los seis»): nada de batalla se enseña sin examen de una sesión que no lo construyó → examen corto en cada tarea y VIVA-X (CA29).
- **D13** (04/12, «Si a lo recomendsdo»): se itera a 1× y solo las capturas finales van a 2× → regla de gasto de cada encargo (CA5).
- **D14** (28/11, «vale»): tope = el doble del presupuesto, con aviso → «Plan y presupuesto» (CA29).
- **D15** (30/11, CLAUDE.md §1): «Toda pregunta sobre cómo queda algo va con lo que hay que valorar a la vista» → P1 y P2 van en su página con capturas (CA31).
- **D16** (06/12, a P1; al vigía: «1 A»; a OB-VIVO: «1A») → la batalla nueva entra en el juego, en Escaramuzas → «Muro hoplita», al acabar los pasos, sin quitar nada. **Cambia D4** («1 B» del 30/11) solo para esta pieza → VIVA-6 (CA30).
- **D17** (06/12, a P2; al vigía: «2 jamás, si acaso continuar con B»; a OB-VIVO: «2 b») → antes de la batalla viva, otra vuelta al plano de cerca (≈ 5 M: chispas, piel con polvo, la misma luz). **D7 sigue en pie**: su 9 de cerca no se abandona → CERCA-1 y CERCA-2 (CA13, CA24, CA32, CA33).
- **D18** (06/12, al vigía): «He visto que los cuerpos caídos, una vez en el suelo, se mueven cuando eso no debe ser así» → un caído se queda quieto donde cayó (CA34).
- **D19** (06/12, al vigía): «La lucha, el intercambio de golpes se sigue sintiendo súper artificial» → el intercambio de golpes es lo primero que se arregla, antes de alargar la batalla (CA35; también CA12 y CA13).

## Lo que ya hay
| Pieza | Estado | Por qué (examen, captura) |
|---|---|---|
| Motor por hombres `js/batalla/` (empuje por columnas, comba, duelo, moral, huida por detrás, caídos que se quedan; determinista, corre en Node) | ✔ se queda: es el corazón | Ya hace solo casi todo lo de P3; el guion de 30 s lo tapaba |
| Escena del muro: sol bajo, polvo, 64 por bando, vista de hombro y de arriba, mando de la maqueta 5 | ✔ se queda | Examen OB-P1x2: imagen 8,0, mando 8,5 (`MUR-01`, `MUR-02`) |
| Duelo: lanza roja, parada, rival abierto, parón, tirón, relevo sin corte | ✔ se queda · ◐ se hace visible desde el hombro | 10 de 10 medidos; chispazo de 1–2 cuadros, rival tapado (`OB-P1x2-duelo-vivo.jpg`) |
| Fila a destiempo, pies sin patinar, 0 cruces (`test/ob-p1-*`) | ✔ se queda, como red: no puede romperse | OB-P1x2: 8,0–8,5 |
| Guion de 30 s (`?choque30=1`) | ✔ se queda como demostración · deja de ser «la batalla» | Diagnóstico 1 |
| Sonido: `maquetas/a-pie/sonido.js` y ≈ 30 sonidos libres en `assets/sonido/` (canto, coro, cuerno, clamor, grito, herido, escudo, empuje, caída, aclamación) | ◐ se monta: hoy suenan «clang», golpe sordo y un fragor | Diagnóstico 4 |
| 27 movimientos de captura libre (CMU), incluidas dos carreras de huida | ✔ se quedan · marcha erguida y empuje de hombro, retirados | OB-P1v10g |
| Piel lisa, yelmos iguales, luz azul en marcha y huida | ◐ se arregla en CERCA-2 (CA24, CA32). OB-P1v10f ya lo intentó y el examen no lo vio: a contraluz los brazos siguen rosados | D17; OB-P1x2 |
| Página del muro (Artifact `PPPhJLeBHpetKbjzPVS1um`) con 3D en vivo y vídeos de respaldo | ✔ se queda: por ahí le llega cada tarea | `MUR-11` |
| Batalla del juego de hoy: simulador de rectángulos y «Bajar a pie» (un marco que abre una maqueta) | No se toca: OB1 «1 A» ya decidió sustituirla | `LP7b-choque-h.jpg` |

## Techo honrado
| Riesgo | Techo con lo que hay | Prueba temprana | Si sale mal |
|---|---|---|---|
| **Su 9 de cerca (CERCA-1 y CERCA-2)** | Probable: el duelo y la luz suben a ≈ 8,5 del examen; la piel, menos (modelo libre). Su 9 de cerca sigue sin estar asegurado | Examen corto calibrado al cerrar CERCA-2 (CA33) | Una sola vuelta: si sube < 0,5, se le enseña y se sigue con la batalla viva |
| **«Vivo» en su nota** | Probable: **7,5–8,5 suyo** desde el hombro y desde arriba. De cerca, a un palmo, sigue en ≈ 7 | Tras VIVA-2 ya puede jugarla y decir si va mejor (un toque, sin nota) | Si dice «igual», se para antes de VIVA-3 y se le pregunta |
| Sonido con lo que hay | Bueno: hay voces y golpes libres; la mezcla es trabajo de montaje | VIVA-1, primera hora: 30 s con los seis momentos | Menos capas y más silencio antes del choque; pase al taller de Sonido |
| Batalla libre de 2–4 min con el motor | Probable: el motor ya gana suelo, comba y rompe solo; hay que ajustar cifras | VIVA-2, primera hora: 5 semillas en Node y sus duraciones | Guion ligero que solo marca los actos; se dice |
| Vida por código en el tronco (respirar, mirar, vencerse) sin romper pies ni cruces | Bueno: no toca las piernas | VIVA-3: `ob-p1-pies` y `ob-p1-atraviesa` tras el primer cambio | Solo cabeza y escudo; dos intentos y se retira |
| Soltar el aspis al huir | No hay escudo aparte del modelo | — | Fuera de este objetivo (pase a Arte de soldados) |
| Tacto y fluidez en vivo | No se pueden medir aquí (≈ 3 imágenes/s) | Contador `?fps=1` en su móvil desde VIVA-1 | Menos hombres en nivel fino (40 → 24); se dice |
| Examinar «se siente» sin jugar fluido | El examinador ve vídeo grabado cuadro a cuadro con sonido y lee el diario de sucesos | Calibración (CA29) | La última palabra sobre el tacto es del usuario (CA31) |

## Ficha de lo que se tiene que ver
1. La batalla dura dos o tres minutos, empieza con una voz y acaba con un veredicto. Se puede perder.
2. Se oye: peán en la marcha, grito de carga, estruendo en el choque, fragor con golpes y quejidos, aclamación al final.
3. En el choque hay un golpe de polvo y una sacudida, y la primera fila recula y vuelve.
4. La línea avanza y cede a oleadas; se ve quién gana suelo, de cerca y desde arriba.
5. Cada pocos segundos pasa algo: cae uno, se cierra un hueco, llega una orden, salta una chispa.
6. Al herido se le nota y sus vecinos se encogen; el caído se queda, con su lanza al lado.
7. Tus órdenes se gritan, el muro contesta y la línea hace algo en menos de 3 s.
8. Los hombres respiran, miran y se vencen al empujar; nadie está tieso.
9. El mismo sol bajo en toda la batalla; el polvo no tapa la línea.
10. La cámara está dentro de la fila, se mueve con ella y nunca te quita el mando más de 2,5 s.
11. Cada batalla sale distinta: cede por otro lado y a otra hora.
12. Va fluida en su móvil y, si él quiere, se abre desde Escaramuzas.

## Criterios de aceptación
<!-- «Suceso visible» = caído, oleada (la línea se mueve ≥ 0,5 m en ≤ 4 s), hueco cerrado, relevo, orden con respuesta o parada
     con chispa, dentro del cuadro. El diario (`&diario=1`) los apunta con su segundo. -->
### A · Se oye y la cámara está dentro (VIVA-1)
- **CA1** (de D1, D3) · Dado el choque de 30 s (`?choque30=1`) con sonido · Cuando avanza, choca, empuja y huye · Entonces se oyen peán en la marcha, grito de carga, estruendo del choque, fragor con golpes y quejidos, y aclamación · Cifra: ≥ 6 familias de sonido distintas y ningún silencio > 1,0 s desde el segundo 8 · Captura: `VIVA-01-suena.mp4` · Se comprueba: `test/viva-suena.test.mjs` (registro de sonidos) y `ffmpeg silencedetect`
- **CA2** (de D3) · Dado ese vídeo · Cuando llega el choque · Entonces es el momento más fuerte de toda la pieza · Cifra: el segundo del choque suena ≥ 8 dB por encima de la media de la marcha, y el pico no pasa de −1 dB · Captura: `VIVA-04-choque.mp4` · Se comprueba: `ffmpeg astats` pegado en el parte
- **CA3** (de D2) · Dado el choque de 30 s · Cuando cae un hombre dentro del cuadro · Entonces suena su caída o su quejido a la vez · Cifra: 100 % de los caídos en cuadro con su sonido a ≤ 0,15 s · Captura: — · Se comprueba: `test/viva-suena.test.mjs`
- **CA4** (de D3) · Dado la vista de hombro · Cuando la fila marcha y cuando choca · Entonces la cámara anda con el paso y da una sacudida en el choque · Cifra: vaivén de 1–3 cm al paso; sacudida ≥ 6 cm que se apaga en ≤ 0,4 s; 0 en la vista de arriba · Captura: `VIVA-02-marcha.mp4` · Se comprueba: `test/viva-camara.test.mjs`
- **CA5** (de D4, D13) · Dado la página del muro en un Pixel 5 emulado · Cuando se abre y se toca la pantalla · Entonces carga, suena y enseña el contador · Cifra: ≤ 10 s de carga, 0 errores de consola, sonido tras el primer toque, 1 botón de silencio · Captura: `VIVA-12-movil.jpg` · Se comprueba: `gobierno/maquetas/muro/prueba-pagina.mjs`

### B · Una batalla de verdad (VIVA-2)
- **CA6** (de D1, D10) · Dado `?batalla=1&semilla=1…5&bot=sensato` · Cuando se juega de la arenga al veredicto · Entonces es una batalla entera con un bloque por bando · Cifra: dura 120–240 s en 5 de 5 semillas · Captura: `VIVA-10-veredicto.jpg` · Se comprueba: `test/viva-batalla.test.mjs` (Node)
- **CA7** (de D1) · Dado las mismas 5 semillas · Cuando juega el bot sensato y cuando no se toca nada · Entonces jugar bien gana y no tocar pierde · Cifra: sensato gana ≥ 4 de 5; pasivo pierde ≥ 4 de 5 · Captura: `VIVA-11-derrota.jpg` · Se comprueba: `test/viva-batalla.test.mjs`
- **CA8** (de D3) · Dado una batalla, del choque a la rotura · Cuando empujan · Entonces el frente avanza y cede a oleadas · Cifra: ≥ 6 oleadas (≥ 0,5 m en ≤ 4 s) y el sentido cambia ≥ 2 veces · Captura: `VIVA-05-oleada.mp4` · Se comprueba: `test/viva-batalla.test.mjs`
- **CA9** (de D2) · Dado el diario de una batalla (`&diario=1`) · Cuando se mira del choque a la rotura · Entonces siempre pasa algo a la vista · Cifra: ningún tramo > 4 s sin suceso visible y ≥ 4 sucesos cada 10 s de media · Captura: `VIVA-05-oleada.mp4` · Se comprueba: `test/viva-batalla.test.mjs` y examen
- **CA10** (de D1) · Dado un examinador que no leyó el parte · Cuando ve una batalla una sola vez, sin rótulos de acto · Entonces cuenta sus actos en orden (marcha, choque, empuje, crisis, huida) · Cifra: 5 de 5 actos · Captura: `VIVA-08-comba.jpg` · Se comprueba: examen
- **CA11** (de D1) · Dado las 5 semillas · Cuando se comparan sus finales · Entonces no hay dos iguales · Cifra: la rotura llega con ≥ 15 s de diferencia entre la más corta y la más larga, y la comba cae en ≥ 2 lados distintos · Captura: — · Se comprueba: `test/viva-batalla.test.mjs`

### C · El golpe llega (VIVA-3)
- **CA12** (de D2) · Dado la vista de hombro (8–12 m) · Cuando hieren a un hombre de las tres primeras columnas a la vista · Entonces recula y sus dos vecinos se encogen o giran la cabeza · Cifra: en 10 trozos de 2 s sin sonido, el examinador señala al herido en ≥ 8 · Captura: `VIVA-07-golpe.mp4` · Se comprueba: examen corto
- **CA13** (de D1) · Dado tu parada a tiempo desde el hombro · Cuando la lanza da en tu aspis · Entonces saltan chispas del borde hacia fuera, con polvo, y el rival abierto queda a la vista · Cifra: el chispazo ocupa ≥ 0,5 % de la pantalla durante ≥ 0,2 s y el rival se ve ≥ 70 % durante ≥ 0,5 s · Captura: `VIVA-07-parada.jpg` · Se comprueba: `gobierno/maquetas/muro/mide-duelo.mjs`
- **CA14** (de D2, D6) · Dado 10 s de marcha y 10 s de empuje · Cuando se mira a los hombres a ≤ 15 m · Entonces todos respiran, miran o recolocan el escudo · Cifra: cada hombre mueve cabeza o tronco ≥ 3° al menos cada 2 s, sin dos vecinos a la vez · Captura: `VIVA-05-oleada.mp4` · Se comprueba: `test/viva-vida.test.mjs`
- **CA15** (de D6) · Dado una oleada · Cuando tu muro gana suelo y cuando lo pierde · Entonces las filas de atrás se vencen hacia delante al empujar y se echan atrás al ceder · Cifra: tronco inclinado ≥ 8° al empujar y ≤ 2° al ceder · Captura: `VIVA-05-oleada.mp4` · Se comprueba: `test/viva-vida.test.mjs`
- **CA16** (de D3) · Dado una batalla entera · Cuando caen hombres · Entonces caen de formas distintas y se quedan con su lanza al lado · Cifra: ≥ 3 caídas distintas; 100 % de los caídos siguen en el suelo al final; ≥ 1 lanza suelta por cada 2 caídos · Captura: `VIVA-09-campo.jpg` · Se comprueba: `test/viva-vida.test.mjs`
- **CA17** (de D1, D11) · Dado todo lo anterior montado · Cuando se pasan las pruebas del muro · Entonces lo que ya estaba bien sigue bien · Cifra: `ob-p1-pies` APTO (0 saltos), `ob-p1-atraviesa` con 0 cruces y el techo sin subir, `ob-p1-fila` APTO · Captura: — · Se comprueba: `node gobierno/juez-area.mjs batallas`

### D · Tu voz mueve hombres (VIVA-4)
- **CA18** (de D3) · Dado una batalla · Cuando tocas una orden · Entonces sale escrita y dicha, y el muro contesta con voz y gesto, de atrás adelante · Cifra: voz a ≤ 0,3 s; respuesta completa en ≤ 1,0 s; el texto dura ≤ 2 s y no cae en el tercio central · Captura: `VIVA-06-orden.mp4` · Se comprueba: `test/viva-ordenes.test.mjs`
- **CA19** (de D1) · Dado tu muro sin agotar · Cuando ordenas «¡Empujad!» · Entonces gana suelo a la vista y luego lo paga · Cifra: ≥ 0,5 m en ≤ 5 s en ≥ 4 de 5 semillas; después, 8–15 s en los que empuja menos y se oye jadear · Captura: `VIVA-06-orden.mp4` · Se comprueba: `test/viva-ordenes.test.mjs`
- **CA20** (de D3) · Dado el arranque de la batalla · Cuando empieza · Entonces el capitán dice una frase y el muro contesta; se puede saltar tocando · Cifra: 1 frase, ≤ 4 s, de las escritas en «Contenido escrito» · Captura: `VIVA-01-arenga.jpg` · Se comprueba: examen corto
- **CA21** (de D5) · Dado la pantalla de batalla a 844×390 · Cuando se juega · Entonces el mando es el de la maqueta 5 y el centro está limpio · Cifra: ≤ 3 órdenes de bloque más Escudo y Golpear; 0 elementos fijos en el tercio central; 0 textos de estado · Captura: `VIVA-06-orden.jpg` · Se comprueba: examen corto
- **CA22** (de D9) · Dado que cae tu hombre · Cuando pasa · Entonces sigues en el siguiente de la fila sin corte y la batalla no se para · Cifra: relevo en ≤ 1,0 s, 0 cortes · Captura: `VIVA-07-golpe.mp4` · Se comprueba: `test/ob-p1-relevo.test.mjs`

### E · Deja huella (VIVA-5)
- **CA23** (de D3) · Dado la marcha y el choque · Cuando pisan y cuando chocan · Entonces hay polvo en los pies y un golpe de polvo en toda la línea, sin taparla · Cifra: polvo a la vista en ≥ 80 % del frente en el choque; la línea de contacto se ve en ≥ 70 % de su largo · Captura: `VIVA-04-choque.jpg` · Se comprueba: `gobierno/maquetas/muro/mide-luz.mjs`
- **CA24** (de D3) · Dado cinco momentos (marcha, choque, empuje, caídos, huida), de hombro y de arriba · Cuando se comparan · Entonces es la misma tarde · Cifra: sol a la misma altura ± 2° y tono medio del cielo con ≤ 12 % de diferencia entre los cinco · Captura: `VIVA-02-marcha.jpg`, `VIVA-09-huida.jpg` · Se comprueba: `gobierno/maquetas/muro/mide-luz.mjs`
- **CA25** (de D3) · Dado una batalla · Cuando llegan el choque, la crisis y la huida, y cuando pulsas «Arriba» · Entonces la cámara se recoloca sola sin corte y te devuelve el mando · Cifra: cada movimiento ≤ 1,5 s; nunca te quita el mando > 2,5 s; hombro ↔ arriba en ≤ 1,5 s seguidos · Captura: `VIVA-08-comba.mp4` · Se comprueba: `test/viva-camara.test.mjs`
- **CA26** (de D3) · Dado el final de una batalla ganada · Cuando Argos huye · Entonces los suyos corren separados y a distinto paso, los tuyos aclaman y el campo queda con sus caídos · Cifra: ≥ 2 carreras distintas; ≥ 1,5 m de media entre fugitivos; tus hombres no persiguen más de 5 m; aclamación ≥ 2 s · Captura: `VIVA-09-huida.mp4`, `VIVA-09-campo.jpg` · Se comprueba: `test/ob-p1-huida.test.mjs` ampliada
- **CA27** (de D1) · Dado el veredicto · Cuando acaba la batalla · Entonces dice quién ganó con tres cifras y deja repetir · Cifra: 3 cifras (caídos de cada bando, suelo ganado, tiempo) y 1 botón «Otra vez» que arranca en ≤ 3 s · Captura: `VIVA-10-veredicto.jpg` · Se comprueba: examen corto

### G · De cerca y el intercambio de golpes, primero (CERCA-1, CERCA-2; usuario «2 b»)
- **CA32** (de D17) · Dado el plano corto del duelo y el de la fila, a 2× y a contraluz · Cuando se mira a tu hombre, a sus vecinos y al rival abierto · Entonces la piel tiene sombra y polvo, y los yelmos no son iguales · Cifra: 0 brazos o caras de rosa liso en 3 capturas; ≥ 3 yelmos distintos (tono, abolladura o cimera) entre los 6 hombres más cercanos · Captura: `VIVA-13-de-cerca.jpg`, `VIVA-13-rival-abierto.jpg` · Se comprueba: examen corto con la rúbrica de `specs/MURO.md` («El hombre de cerca»)
- **CA33** (de D7, D17) · Dado un examinador que no construyó, calibrado (6,0–7,0 con `OB-P1m-duelo-h.mp4`) · Cuando examina «El duelo», «El hombre de cerca» y «Como su imagen» con la rúbrica del muro · Entonces los tres suben · Cifra: cada uno ≥ 8,5 (hoy 8,0); si alguno sube < 0,5, no hay otra vuelta de cerca: se le enseña y se le cuenta · Captura: `VIVA-13-*.jpg` · Se comprueba: examen corto al cerrar CERCA-2
- **CA34** (de D18) · Dado una batalla o el choque de 30 s · Cuando un hombre cae y deja de moverse · Entonces se queda quieto donde cayó hasta el final · Cifra: 0 cm de deriva y 0 cambios de postura tras 1 s en el suelo, en el 100 % de los caídos, aunque los vivos pasen por encima · Captura: `VIVA-13-caidos-quietos.jpg` · Se comprueba: `test/viva-golpes.test.mjs` (Node, sobre el motor) y vídeo antes y después
- **CA35** (de D19) · Dado 20 s de lucha en la primera fila, de hombro y de cerca · Cuando dos hombres se cruzan golpes · Entonces se lee la intención: uno amaga o busca el hueco, el otro para, recula o encaja con el cuerpo y se recompone, y no van a compás · Cifra: tiempos entre golpes con variación ≥ 35 %; ≥ 3 respuestas distintas a la vista; en 10 trozos de 3 s sin sonido el examinador dice quién ataca y quién defiende en ≥ 8; «El duelo» sube ≥ 0,5 sobre su «antes» · Captura: `VIVA-13-intercambio.mp4` · Se comprueba: `test/viva-golpes.test.mjs` y examen corto calibrado, antes y después

### F · Examen, su móvil y su palabra (VIVA-X, VIVA-6, VIVA-U)
- **CA28** (de D4) · Dado su móvil con el contador (`&fps=1`) · Cuando juega el empuje · Entonces va fluida · Cifra: ≥ 30 imágenes por segundo · Captura: `VIVA-12-movil.jpg` · Se comprueba: usuario (lee la cifra); aquí no se puede medir
- **CA29** (de D7, D8, D12, D14) ⛩ · Dado una sesión que no construyó · Cuando calibra y examina con la rúbrica de abajo · Entonces su vara vale y la batalla pasa · Cifra: calibración 5,0–6,5 con `OB-P1m-choque30-h.mp4`; conjunto ≥ 8,0 y ningún apartado < 7 · Captura: `VIVA-X-*.jpg` · Se comprueba: examen de puerta (VIVA-X)
- **CA30** (de D4) · Dado el juego en `main`, si P1 = A · Cuando abre Escaramuzas → «Muro hoplita» · Entonces juega esta batalla, también sin red · Cifra: 1 entrada nueva; jueces completos APTO; 0 cosas quitadas del juego · Captura: `VIVA-12-juego.jpg` · Se comprueba: `node gobierno/jueces.mjs` (sesión de subida)
- **CA31** (de D7, D15) · Dado la batalla en su móvil · Cuando la juega · Entonces dice si se siente viva · Cifra: su nota ≥ 8, o sube ≥ 0,5 sobre su 6,5; si no, se para y se le pregunta · Captura: su página · Se comprueba: usuario (lo recoge el vigía, VIVA-U)

## Esto NO vale
- ✘ Un clip que siempre acaba igual, o una batalla que no se puede perder (protege CA6, CA7, CA11).
- ✘ Cinco segundos en los que la pantalla está «igual»: cada hombre se menea pero la línea no se mueve (`MUR-13-fila-viva.mp4` s 0–5; protege CA8, CA9).
- ✘ Un efecto que pasa su prueba y no se ve desde el hombro: chispas de 1–2 cuadros, parón que no se nota (`OB-P1x2-parada-chispas.jpg`; protege CA12, CA13).
- ✘ Un bucle de ruido de fondo igual de principio a fin, o gritos que no casan con lo que se ve (protege CA1, CA2, CA3).
- ✘ Órdenes que solo cambian un número: sin voz, sin gesto, sin suelo ganado (protege CA18, CA19).
- ✘ Rótulos que cuentan lo que los cuerpos no cuentan: «Escudo contra escudo», «firme» (protege CA10, CA21).
- ✘ Polvo, sacudida o cámara de cine que tapan la línea, marean o te quitan el mando (protege CA4, CA23, CA25).
- ✘ Seguir puliendo el plano de cerca más allá de CERCA-1 y CERCA-2, en vez de la batalla (protege CA12, CA29, CA33).
- ✘ Un arreglo de piel o de yelmo que solo se ve con luz de frente y desaparece a contraluz, como en OB-P1v10f (protege CA32).
- ✘ Romper pies o cruces por meter un movimiento nuevo: dos intentos y se retira (protege CA17).
- ✘ Enseñarlo en vídeo cuando puede jugarlo, o pedirle una nota de 0 a 10 a cada vuelta (protege CA5, CA31).
- ✘ Golpes a compás, como un metrónomo, o que el golpeado no hace nada con el cuerpo (protege CA35).
- ✘ Un caído que resbala, gira o cambia de postura en el suelo (protege CA34).
- ✘ Una mejora que solo nota quien la hizo (protege CA29).

## Contenido escrito
Frases de pantalla, tal cual. Las citas las repasa la skill `historia` en VIVA-4 antes de enseñarlas.
| Momento | Se lee y se oye | Fuente | Dictamen |
|---|---|---|---|
| Arenga (E1) | «¡Hombro con hombro! ¡Tu escudo guarda al de tu izquierda!» | Tucídides 5.71.1: cada hombre se arrima al escudo del de su derecha, y así la línea deriva a la derecha | Probable: la frase es nuestra; la idea, atestiguada (VIVA-4: cuadra; el escudo propio cubre al de la izquierda) |
| Respuesta del muro | Un grito seco y los escudos arriba | — | Licencia de juego |
| Marcha (E2) | Peán cantado; sin texto | Jenofonte, Anábasis 1.8.17 (cantan el peán al avanzar); Tucídides 5.70 (los espartanos marchan despacio, al son de flautas, para no romper la fila) | Histórico (VIVA-4: 5.70 habla de flautas, no de peán; se cita para el paso, no para el canto) |
| Carga (E3) | «¡Eleleú!» | Jenofonte, Anábasis 1.8.18 (el grito a Enialio) | Histórico |
| Órdenes | «¡Avanzad!» · «¡Empujad!» · «¡Aguantad!» | El empuje de escudos (*ōthismos aspidōn*): Tucídides 4.96.2 (Delio, 424 a.C.) | Probable: cómo era el empuje se discute; las voces son nuestras (VIVA-4: cita comprobada) |
| Respuesta a la orden | «¡Hou!» | — | Licencia de juego |
| Tras «¡Empujad!» | Jadeos; sin texto | — | Licencia de juego (el precio de la orden) |
| Victoria (E10) | «Argos huye. El campo es tuyo.» y, debajo, «Aquí se alzará el trofeo.» | El trofeo se levantaba donde el enemigo giró (*tropé*) | Histórico |
| Derrota (E11) | «Tu muro se ha roto.» | — | — |
| Cifras del veredicto | «Caídos: 7 tuyos, 19 de Argos · Suelo ganado: 11 m · 2:41» | — | Licencia de juego |

Los seis momentos del sonido: (1) calma con viento y bronce suelto; (2) peán y pasos; (3) grito de carga; (4) estruendo del choque, el más fuerte; (5) fragor: golpes de escudo, esfuerzo, quejidos y caídas atados a lo que se ve, con olas que suben en cada oleada; (6) aclamación de un bando y pasos que se alejan.

## Vara de aspecto (antes de enseñar nada)
- [ ] Lo que se mueve o suena se enseña en vivo o en vídeo corto **con sonido**, no en foto.
- [ ] Capturas finales a 2× (JPEG ≥ 85), tumbado 844×390; los vídeos a 1688×780, 30/s, ≤ 10 s.
- [ ] Todo se ve desde el hombro o desde arriba; ninguna toma a menos de 3 m de una cara.
- [ ] Nada tapado ni cortado; ningún texto de estado; el centro limpio.
- [ ] La página abre en un Pixel 5 emulado en ≤ 10 s, sin errores, y suena al primer toque.
- [ ] El director la ha visto entera una vez, de principio a fin, antes de publicarla.

## Rúbrica del examen
<!-- EN LA ESCALA DEL USUARIO. La hace una sesión que NO construyó. (0) CALIBRA: antes de abrir nada nuevo puntúa con esta tabla
     `OB-P1m-choque30-h.mp4` (él le dio 6,5 de conjunto); como esta tabla solo mira la vida, debe salir entre 5,0 y 6,5; si da más,
     su vara es blanda: lo dice y no examina. Cuando el usuario ponga nota a una entrega VIVA, esa pasa a ser la pieza de calibración.
     (1) Ve una batalla entera con sonido, sin leer partes, y escribe qué pasó. (2) Ve tres semillas más, de hombro y de arriba, y
     lee sus diarios. (3) Apunta cada tramo «igual» o «muerto» con su segundo. (4) Nota por apartado con el segundo de vídeo que la
     prueba, o «no lo sé». (5) Escribe qué recuerda sin mirar y si jugaría otra.
     Todos los CA de un apartado ✔ = 8. Para bajar una nota hay que señalar el segundo. Un 8 o más sin prueba no cuenta.
     Pasa (CA29) con conjunto ≥ 8,0 y ningún apartado < 7. -->
| Apartado | 4 (roto) | 6 (flojo: lo de hoy) | 8 (vale: sus CA ✔) | 10 (lo soñado) | Prueba |
|---|---|---|---|---|---|
| **El golpe llega** (reacción) | No se sabe a quién han dado | Parón y tirón medidos pero invisibles desde el hombro; chispas de 1–2 cuadros (`OB-P1x2-parada-chispas`) | Se señala al herido sin sonido; chispazo y rival abierto a la vista (CA12, CA13) | Te encoges tú al verlo | `VIVA-07-*` |
| **La línea respira** (empuje) | Dos filas quietas frente a frente | Cada hombre se mueve pero la línea no; se comba por guion (`MUR-13`, `MUR-05`) | Oleadas, huecos que se cierran, troncos que se vencen (CA8, CA15) | Se ve venir quién va a ceder | `VIVA-05`, `VIVA-08` |
| **Se oye la batalla** (gritos) | Muda o con un ruido fijo | «Clang», golpe sordo y un fragor de fondo | Seis momentos, el choque el más fuerte, cada caído con su voz (CA1–CA3) | Con los ojos cerrados la cuentas entera | `VIVA-01-suena` |
| **Deja huella** (polvo, caídos) | Campo limpio al acabar | Polvo dorado en el contacto; caídos que se quedan; luz que cambia entre planos | Polvo en pies y choque, lanzas en el suelo, misma tarde (CA16, CA23, CA24, CA26) | El campo final cuenta la batalla | `VIVA-09-campo` |
| **La cámara está dentro** | Fija, o marea | Hombro y arriba correctos; salto al cambiar de rival (`MUR-08` s 1,95) | Anda con la fila, sacude en el choque, se recoloca sin corte (CA4, CA25) | Parece rodada por alguien de la fila | `VIVA-02`, `VIVA-08` |
| **Tiene ritmo** | Todo a la vez o nada | 30 s con cinco rótulos; siempre igual | Cinco actos que se cuentan sin rótulos; nunca 4 s vacíos; cada batalla distinta (CA6, CA9–CA11) | Quieres ver cómo acaba | diario, `VIVA-10` |
| **Tú cuentas** (mando) | Los botones no hacen nada visible | Escudo y Golpear funcionan; las órdenes de bloque apenas se notan | Orden con voz, respuesta y suelo ganado; se gana y se pierde (CA7, CA18–CA22) | Sabes por qué perdiste | `VIVA-06`, `VIVA-11` |
| **Hombres y móvil** | Muñecos; a saltos | Fila a destiempo y pies bien, pero tiesos entre golpe y golpe | Respiran y miran; pruebas del muro en verde; página que carga (CA5, CA14, CA17) | ≥ 30 imágenes/s en su móvil y nadie tieso | `VIVA-12`, contador |

## Fuera de esta tarea
- Del plano de cerca, lo que pase de CERCA-1 y CERCA-2: una sola vuelta (D17). Dedos, caras y cuerpos de cine, no.
- Marcha erguida y empuje de hombro de captura real: retirados tras dos intentos (OB-P1v10g). Pase abierto a Animación, sin fecha.
- Soltar el aspis al huir: pide un escudo aparte del modelo → Arte de soldados, después.
- Varios bloques por bando, tropas de tiro, testudo, sarisas: OB-P2 y OB-P3 de `specs/BATALLAS.md`, que heredan esta rúbrica.
- Quitar la batalla vieja del juego: OB-P3g. Aquí no se quita nada.
- Música: taller de Sonido, aparte.

## Por aclarar
- Aclarado P1 (06/12, «1A»): la batalla nueva entra ya en el juego, en Escaramuzas → «Muro hoplita», al acabar los pasos, sin quitar nada (D16).
- Aclarado P2 (06/12, «2 b»): antes, otra vuelta al plano de cerca, ≈ 5 M: chispas, piel con polvo, la misma luz (D17).

## Plan y presupuesto
Con lo medido (muro: 1,8–3,9 M por sesión de construir; examen 1,0–1,45 M). Tope = el doble. Una sesión a la vez: el límite semanal está en aviso hasta el lunes 07/12 14:00 UTC.
| Tramo | Sesiones | M (medido) | Tope |
|---|---|---|---|
| CERCA-1 · El intercambio de golpes, de cerca | 1 | 3 | 6 |
| CERCA-2 · Piel, yelmos y la misma tarde | 1 | 2,5 | 5 |
| VIVA-1 · Se oye y la cámara está dentro | 1 | 2,5 | 5 |
| VIVA-2 · Una batalla de verdad | 1 | 3 | 6 |
| VIVA-3 · El golpe llega | 1 | 2,5 | 5 |
| VIVA-4 · Tu voz mueve hombres | 1 | 2,5 | 5 |
| VIVA-5 · Deja huella | 1 | 2,5 | 5 |
| VIVA-X · Examen de puerta calibrado | 1 | 1,5 | 3 |
| VIVA-6 · Entra en el juego (D16) | 1 | 2 | 4 |
| **Total** | **9** | **22** | **44** |

**Frenos**:
1. **Gasto**: `gasto.mjs` a mitad; > 60 % con menos de la mitad de sus CA = recortar y decirlo. Nunca pasar el tope sin su «sí».
2. **Dos intentos**: lo que no sale tras dos intentos medidos se retira y se apunta; la tarea cierra con lo demás.
3. **Primera mirada** (tras VIVA-2): el vigía le enseña la batalla jugable en dos líneas. No espera respuesta. Si él dice que no va mejor, se para antes de VIVA-3.
4. **Arreglos**: examen corto < 7 en un apartado de la tarea → un arreglo de ≤ 1,5 M y reexamen. Uno solo.
5. **Pendiente**: si VIVA-X no llega a 8,0, una vuelta corta a los dos apartados más bajos (≤ 3 M) y reexamen. Si sube < 0,5, no hay otra: se le enseña y se le pregunta.

## Tareas
<!-- En orden. Cada una acaba publicando una versión nueva de la página del muro: la abre en su móvil ese mismo día. -->
| Tarea | Qué se puede jugar al acabar | Escenas | Cumple | Capturas | M |
|---|---|---|---|---|---|
| CERCA-1 | El intercambio de golpes con intención y ritmo irregular; chispazo que se ve y rival abierto a la vista; los caídos se quedan quietos | E7 | CA13, CA34, CA35 (D7, D17, D18, D19) | `VIVA-07`, `VIVA-13` | 3 |
| CERCA-2 | El mismo muro de cerca con piel curtida y yelmos distintos, y la misma tarde en marcha, choque, caídos y huida | E7, E9 | CA24, CA32, CA33 (D7, D17) | `VIVA-02`, `VIVA-09`, `VIVA-13` | 2,5 |
| VIVA-1 | El choque de 30 s que ya conoce, ahora **con toda la batalla en los oídos** y la cámara andando con la fila; en su móvil ese día | E2, E3, E4, E12 | CA1, CA2, CA3, CA4, CA5 (D1, D3, D4, D13) | `VIVA-01`, `VIVA-02`, `VIVA-04`, `VIVA-12` | 2,5 |
| VIVA-2 | Una batalla entera de 2–4 min: avanzas, chocas, empujas a oleadas, ganas o pierdes, y «Otra vez» sale distinta | E5, E8, E10, E11 | CA6, CA7, CA8, CA9, CA10, CA11 (D1, D2, D10) | `VIVA-05`, `VIVA-08`, `VIVA-10`, `VIVA-11` | 3 |
| VIVA-3 | La misma batalla en la que se nota cada golpe: herido que recula, vecinos que se encogen, chispazo que se ve, hombres que respiran | E7 | CA12, CA14, CA15, CA16, CA17 (D2, D6, D11) | `VIVA-07`, `VIVA-05`, `VIVA-09` | 2,5 |
| VIVA-4 | Mandas con voz: arenga, tres órdenes que el muro contesta y cumple, con su precio | E1, E6 | CA18, CA19, CA20, CA21, CA22 (D3, D5, D9) | `VIVA-01`, `VIVA-06`, `VIVA-07` | 2,5 |
| VIVA-5 | La batalla deja huella: polvo, cámara que se recoloca sola, huida y campo final | E9 | CA23, CA25, CA26, CA27 (D3) | `VIVA-04`, `VIVA-08`, `VIVA-09`, `VIVA-10` | 2,5 |
| VIVA-X | Examen de puerta: otra sesión calibra y examina la batalla entera | E1–E12 | CA29 (D7, D8, D12, D14) | todas | 1,5 |
| VIVA-6 | Escaramuzas → «Muro hoplita» en el juego de su móvil, también sin red | E12 | CA28, CA30 (D4, D16) | `VIVA-12` | 2 |
| VIVA-U | Su palabra: el vigía le enseña la página y recoge si se siente viva | E12 | CA31 (D7, D15) | su página | 0,2 |

## Hecho quiere decir
1. Sus CA ✔, cada uno con su captura nombrada o la salida del comando pegada en el parte.
2. Sus escenas se juegan de punta a punta a 844×390, sin errores de consola, y se abren directas por URL.
3. Examen corto por un agente que no construyó (≤ 0,3 M) con los apartados de la rúbrica que toca la tarea; calibra antes.
4. Vara de aspecto con sus seis síes. `node gobierno/juez-area.mjs batallas` APTO, con las pruebas `ob-p1-*` en verde.
5. **Página del muro publicada con la versión nueva** y su enlace en el parte: él la abre en su móvil ese día.
6. Gasto medido en el parte; fila en «Convergencia»; lo que él haya dicho, copiado como D.

## Encargo para cada sesión constructora
Los encargos completos, listos para pegar como primer mensaje, están en `gobierno/encargos/CERCA-1.md`, `CERCA-2.md`, `VIVA-1.md` … `VIVA-6.md` y `VIVA-X.md`. Todos siguen este molde:
```
Eres la sesión <VIVA-n> de AQVILA (batallas). Español llano; el usuario es médico y juzga por lo que ve y oye en el móvil.
NO PREGUNTES AL USUARIO (norma «delegado»): decide con lo recomendado, apúntalo en tu parte y sigue.
OBJETIVO: gobierno/specs/BATALLA-VIVA.md. Lee SOLO: «Diagnóstico», «Qué verá el jugador», tus escenas <E…>, tus criterios
<CA…>, los «Esto NO vale» que los protegen, «Contenido escrito», «Vara de aspecto», «Hecho quiere decir» y tu fila de «Tareas».
Más CLAUDE.md y las skills plan-socialista (renovada) y ministerio-batallas. Lo demás es de otras sesiones.
AL ACABAR SE PUEDE JUGAR: <frase de la columna «Qué se puede jugar»>.
CÓMO: tú decides el cómo. Vivo antes que perfecto; dos intentos y se retira; se itera a 1× y en trozos de ≤ 10 s.
PRUEBAS: <las de tus CA>; examen corto por un agente que no construyó; juez de área al cerrar, una vez.
GASTO: presupuesto <N> M, tope <2N> M. gasto.mjs a mitad. Al 45 % de contexto, parte de relevo y para.
NO TOCAS: tablero, bitácora, lista.json, main, la batalla vieja del juego. Sin PR.
CIERRE: «Hecho quiere decir» entero; página del muro publicada; parte; commit y push a ob-p1-muro-hoplitas; aviso al vigía.
```

## Convergencia
**Tope: 44 M** · aviso al usuario al pasar el tope de una tarea, si VIVA-X no llega a 8,0 tras su vuelta corta, o si su palabra tras VIVA-2 es «igual».
| Vuelta | M gastados | CA cumplidos | Nota examen | Qué falta |
|---|---|---|---|---|
| 0 (muro v1–v10g, antes de esta spec; no cuenta contra este tope) | 0 | 2/35 (CA17 y CA22 ya en verde) | 8,2 con la rúbrica del muro; con esta, sin examinar (se espera 5,0–6,5) · **su nota 6,5** | todo |
| OB-VIVO (esta spec, encargos, skill y página) | 0 | — | — | no construye; su gasto (≈ 2 M de 3) está en su parte |
| VIVA-1 (sonido en seis momentos, cámara de hombro con paso y sacudida, silencio, caídos quietos; página v12) | ≈ 4,0 | 7/35 (CA1–CA5 ✔, más CA17 y CA22) | examen corto: «Se oye» 7, «Cámara» 7 (calibración 4,5: el vídeo de calibración no tiene sonido); se puede enseñar: sí | calma y peán poco distintos del fragor (pase a Sonido); VIVA-2 |
| CERCA-1 (amago, tanteo, ritmo irregular y cinco respuestas en el duelo jugable; chispazo con destello; rival abierto a la vista; pronto/tarde suenan distinto; página v13) | 5,2 | 8/35 (CA34 ✔; CA13 y CA35 a medias) | examen corto: «El duelo» 6,5 → 7,5; «El golpe llega» 5,5 → 7,0 (calibración 6,5 y 5,5, válida); se puede enseñar: no | lo vivo solo en el duelo (atraviesa mide cuadros fijos: pase a Combate); piloto a compás, asta roja plana, chispa en la cara del aspis → CERCA-2/VIVA-3 |
| CERCA-2 (lanza roja con punta; chispa desde el canto; piloto irregular; la misma tarde en marcha, choque, caídos y huida; piel parda a contraluz; tres bronces de yelmo; 1.ª fila con coraza; página v14 con «De cerca») | 3,1 | CA24 ✔; CA32 ✔ (con reservas); CA33 ✘ | examen corto: «El duelo» 7,5 → 8,0; «El hombre de cerca» 8,0 → 8,0; «Como su imagen» 8,0 → 8,0 (calibración 6,7, válida); se puede enseñar: sí, por poco | dos apartados suben < 0,5: no hay otra vuelta de cerca; el techo de cerca del arte libre está en ≈ 8 |
| VIVA-2 (batalla entera sin guion de 2–3 min: oleadas, tres órdenes con voz, Argos con su ritmo, crisis que avisa, veredicto y «Otra vez»; bots y diario; página v15 con «Jugar la batalla») | 6,0 | CA6, CA7, CA8, CA9, CA11 ✔; CA10 ◐ (3–4 de 5) | examen corto: «La línea respira» 6,5 → 7,0; «Tiene ritmo» 6,5 → 7,5; «Tú cuentas» 6,5 → 7,0 (calibración 5,3, válida); se puede enseñar: sí, como primera versión | la crisis no se lee en pantalla; comba que deshace el muro en una semilla; nadie ha visto una batalla entera con sonido → VIVA-3/5 y VIVA-X |
| VIVA-3 (hombres que respiran, miran y recolocan el escudo; filas que se vencen al empujar y se echan atrás al ceder; herido que se dobla y vecinos que se encogen; crisis que mira atrás; lanzas tendidas junto a los caídos; página v16) | ≈ 4,4 | CA14, CA15, CA16, CA17 ✔; CA12 ✘ (prueba ciega 2/9) | examen corto: «El golpe llega» 6,5; «Hombres y móvil» 7,0 (calibración 6,0, válida); se puede enseñar: no como golpe vivo; sin arreglo (no cabía en el tope) | el herido no se lee desde el hombro → arreglo corto o VIVA-4; comba de la semilla 1; lanzas del suelo poco visibles |
| VIVA-4 (arenga con voz; tres órdenes dichas, contestadas en ola y con efecto; «¡Empujad!» con 10 s de jadeo; causa de la derrota; arreglo del herido −32° y medio paso atrás; comba de la semilla 1 a 4,3 m; página v17) | 4,8 | CA18, CA19, CA20, CA21 ✔; CA22 ✔ con reserva; CA12 ✘ retirado (ciega 2/10, segundo intento) | examen corto: «Tú cuentas» 7; «Se oye» 6,5 solo por volumen (calibración de mando 5,5, válida); se puede enseñar: sí, con reservas | el herido no se lee por la postura (pase a Animación/Gráficos); «¡Empujad!» poco visible desde el hombro; nadie ha oído las voces nuevas → VIVA-5 y VIVA-X |
| VIVA-5 (golpe de polvo en la línea; cámara que se recoloca sola en choque y huida y pasa hombro↔arriba sin corte; huida en abanico a distinto paso y aclamación; veredicto; página v18) | 4,5 | CA23, CA25 (recortado: sin crisis), CA26, CA27 ✔; polvo de marcha retirado | examen corto: «Deja huella» 7,0; «La cámara está dentro» 7,0 (calibración 6,0/5,0, válida); se puede enseñar: sí, con reserva | nadie ha oído la aclamación; polvo de marcha (pase a Gráficos); «Arriba» cambia la batalla (B.tu.auto) → VIVA-X |
| VIVA-X (examen de puerta: semilla 3 entera con sonido, 1, 5 arriba y 2 pasiva; diarios; pruebas; sonido medido) | ≈ 1,9 | sin cambio (examen); CA10 4/5; CA12 ✘ | golpe 6,5 · línea 6,5 · se oye 7,0 · huella 7,5 · cámara 7,0 · ritmo 6,5 · tú cuentas 7,0 · hombres 7,5 → **6,9** (calibración 5,4, válida); **no pasa**; se puede enseñar: no como aprobado | de hombro no se ve ganar suelo; marcha casi muda (s3 12–34) y lucha igual 105 s; crisis ni se ve ni se oye → vuelta corta a «La línea respira» y «Tiene ritmo»; «Arriba» cambia cifras, no ganador (11/11) |
| VIVA-7 (vuelta corta: marcha con peán y aulós, sin silencios; lucha en tramos calma–presión–crisis–remate; crisis que se ve y suena; «Arriba» enfoca y no lucha por ti; página v19) | 5,4 | sin CA nuevos; suelo de hombro ✘ (retirado) | golpe 7 · línea 6,5 · se oye 7 · huella 6 · cámara 7 · ritmo 6,5 · tú cuentas 7 · hombres 7 → **6,75** (calibración 5,6, válida); **baja 0,15: no pasa**; aviso al usuario | casi sin caídos con el ritmo nuevo (huella 7,5 → 6); suelo ganado invisible de hombro; crisis que no se distingue con ojos cerrados → cambiar de enfoque (lección 9) |

## Lista del vigía antes de abrir una sesión
- [ ] `node gobierno/analizar.mjs --spec gobierno/specs/BATALLA-VIVA.md --estricto`: 0 CRÍTICO y 0 ALTO.
- [ ] La anterior de la cadena cerró con su examen corto ≥ 7 en sus apartados, o ya hizo su único arreglo.
- [ ] El encargo es el archivo `gobierno/encargos/VIVA-n.md`, entero, sin añadidos.
- [ ] Una sola sesión de batalla a la vez en `ob-p1-muro-hoplitas`.
- [ ] Orden: VIVA-1 (ya abierta el 06/12) → CERCA-1 → CERCA-2 → VIVA-2 … VIVA-5 → VIVA-X → VIVA-6. Tras CERCA-2, dos líneas al usuario con la página del muro. Sin pregunta.
- [ ] Tras VIVA-2: dos líneas al usuario con el enlace de la página («ya es una batalla; ábrela»). Sin pregunta.
- [ ] Presupuesto y tope escritos; el total gastado no pasa de 44 M.

## Referencias
- `gobierno/partes/2026-12-06-OB-P1x.md` y `-OB-P1x2.md` (exámenes calibrados 7,6 y 8,2), `-OB-P1v10f.md`, `-OB-P1v10g.md` (rama `ob-p1-muro-hoplitas`).
- `gobierno/specs/MURO.md` (rama `ob-p1-muro-hoplitas`), `gobierno/specs/BATALLAS.md`, `gobierno/estudios/OB1-objetivo-final-batallas.md`.
- `gobierno/estudios/REF-batallas-referencias.md` (lo que el usuario enseñó: batallas vistas desde arriba casi siempre, zambullida al hombro, voces escritas y dichas, caídos que se quedan, polvo y sol bajo).
- `gobierno/partes/2026-12-06-OB-VIVO.md` (parte de esta sesión) · página para el usuario: ver el parte.
