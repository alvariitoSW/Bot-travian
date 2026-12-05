# Objetivo final · MURO · El muro de hoplitas, de cerca, hasta el 9 del usuario (cierre del paso 1 de las batallas)

<!-- Rehecha con gobierno/plantillas/objetivo-final.md v2 por la sesión OB-MURO9 (05/12/2026), que no construye.
     Sobre la de OB-MURO (04/12): se queda su diagnóstico, sus 22 criterios y su contenido; cambia la meta (su nota 9,
     no el 8,5 de los exámenes), la rúbrica (en SU escala, con el 9 como puerta), el examen (calibrado con sus notas),
     el freno y el plan (dos tramos). Es el paso 1 de `specs/BATALLAS.md` (OB-P1): lo que diga esta spec del muro manda
     sobre BATALLAS.md (CA1–CA12), sobre la ficha `gobierno/aspecto/OB-P1.md` y sobre `encargos/BATALLAS-terminar.md`.
     Comprobar: node gobierno/analizar.mjs --spec gobierno/specs/MURO.md --estricto -->

**Plantilla**: objetivo-final v2
**Estado**: aclarada (D10 y D17: él delega lo técnico y fija la puerta «su 9»; P1 y P2 abiertas, no frenan la obra del tramo 1)
**Sirve a**: `OBJETIVOS.md`, órgano Corazón: «se puede ganar por las armas; hay una sola batalla» (OB1, paso 1)
**Área**: batallas (con combate, animacion, graficos, arte y sonido; `MINISTERIOS.md` §4d)
**Rama base**: `ob-p1-muro-hoplitas` (vuelta 9 `b8c01dc` + página v8 `4fa65a80`, punta `6ef5f33`) · **Creada**: 04/12/2026, rehecha 05/12/2026 · **Prefijo de capturas**: `MUR`
**Palabras de la bitácora**: muro, hoplitas, OB-P1, duelo, choque, chispas, contraluz
**Sustituye a**: la «vuelta 10 corta» de `specs/BATALLAS.md` (OB-P1v10), la nota 8,5 de la ficha OB-P1 como forma de cerrar, la
P1 de la spec del 04/12 («cierra con tu 7») y su «A» al vigía 8 (examen 8,5 + su 7).

## Diagnóstico: qué separa su 6,5 de su 9
<!-- Sección propia de esta spec (pedida el 04/12: «obj ricos finales super bien definidos»). Fuentes: bitácora, 11 partes
     del muro, 5 exámenes, críticas BT1 y REF-batallas-referencias. Lo que no consta, va a «Por aclarar» con imagen. -->

**Las notas, juntas** (la clave está en la última columna):
| Vuelta | Qué vio | Examen ajeno | Su nota | Diferencia |
|---|---|---|---|---|
| v1 (30/11) | Figuras sencillas | — | **0,5** («se ve aún como muñecos») | — |
| v5 (30/11) | Página 3D, en su móvil | 7,5 (duelo 7,0) | **6** («la 1.ª vez que veo muchos cambios a bien») | −1,5 |
| v9 (04/12) | Página v8: vídeos de respaldo del choque y del duelo (OB-P1m) | 8,3 (duelo 8,0) | **6,5** | −1,8 |

**1. Los exámenes miden en otra escala.** Entre la v5 y la v9 el examen subió +0,8 y él +0,5; y siempre puntúa 1,5–1,8 por debajo.
Un examen ajeno «≥ 9» con la vara de hoy equivaldría a un 7–7,5 suyo. **Arreglo**: el examen se **calibra** con sus notas (CA26): el
examinador puntúa primero, a ciegas, los vídeos de la v9 y tiene que dar 6–7; si da más, su vara es blanda y el examen no vale.
La rúbrica de abajo está escrita en **su** escala: el 6–6,5 es lo que hay hoy.

**2. Lo que él dice siempre es «muñeco».** v1: «se ve aún como muñecos, hay que mejorar los movimientos y hacerlos más reales» (D1).
BT1: «gráficos y animación de PS1 […] se siente un muñeco», «la vista desde arriba bien, le doy un 8, pero cuando empiezan a moverse
baja a un 4» (D18). v5: faltan «manos» y «lanzas que se atraviesan» (D2). Lo que le baja la nota es **el movimiento visto en
movimiento**, no la foto: de arriba y quieto ya dio un 8. Y lo que más se ha trabajado (cruces, guion, rótulos) es lo que menos ve.
Los exámenes, en cambio, juzgaron fotos: pies «no juzgables en foto» en cuatro exámenes, tirón y peso «no comprobados».
**Arreglo**: lo que se mueve se juzga en vídeo y en vivo (CA4, CA12, CA23, CA25), y entran criterios nuevos de lo que hace «muñeco»:
la fila sincronizada (CA23), las manos que no cierran sobre el asta (CA24) y vídeos borrosos o a saltos (CA25).

**3. Juzgó un vídeo grabado por software.** Su 6,5 es sobre los vídeos de respaldo (`OB-P1m-*.mp4`), grabados cuadro a cuadro aquí,
a 25 imágenes/s y comprimidos. Un vídeo blando hace parecer de plástico lo que en 3D no lo es tanto. **Arreglo**: vídeos nítidos (CA25)
y su página con 3D que de verdad abra en su móvil, con contador (CA19, CA20).

**4. Lo pedido y nunca hecho** (de la spec del 04/12, sigue igual): contraluz (luz en 8,0 desde la v6, nunca encargado), chispas que
solo existían en el parte, lanza dorada en vez de roja, yelmo corintio pedido a Arte desde la v5, referencia al lado y «fluido en el
móvil» (D6). Cada uno es ahora un criterio con tarea.

**5. El método** (de la spec del 04/12): nota media sin anclas; pases a otros departamentos nunca hechos; sin freno por pendiente
(+0,3 por vuelta, nueve vueltas, ≈ 45 M). **Arreglo**: rúbrica con anclas en su escala, freno escrito, dos tramos con una pregunta entre
medias.

**Lo que no sabemos** (no se inventa; va a «Por aclarar» con imagen): qué tres cosas pesaron en su 6,5 (P1) y si deja usar más captura
libre para el 9 (P2).

## Qué verá el jugador
**En una frase**: estás en la primera fila de tu muro de hoplitas; ves venir la lanza enemiga encendida, la paras con un chispazo de
bronce, tu golpe pesa, tus vecinos empujan cada uno a su ritmo, y arriba su muro cede y huye contra el sol bajo. Nada parece un muñeco.

### Pilares
- **P1 · El golpe se siente**: parar y golpear tienen respuesta en el cuerpo, la luz y el sonido · Se nota cuando: el examinador para sin mirar los botones y repite por gusto · Gana a: la cantidad de soldados y de efectos alrededor.
- **P2 · Hombres, no muñecos**: cada hombre pisa, empuña, respira y cae como un cuerpo con peso, y no a la vez que su vecino · Se nota cuando: en vídeo a velocidad real nada patina, salta, atraviesa ni se mueve en coro · Gana a: posturas vistosas, número de hombres y detalle lejano.
- **P3 · Como su imagen 1**: sol bajo detrás de Argos, polvo dorado, bronce con borde de luz · Se nota cuando: la captura puesta al lado de su imagen 1 parece de la misma familia · Gana a: ver todos los detalles iluminados de frente.
- **P4 · Se lee sin explicar**: lo que pasa se entiende por los cuerpos y la luz, no por rótulos · Se nota cuando: quien no leyó el parte cuenta el guion de 30 s viéndolo una vez · Gana a: textos de estado, colores de videojuego y avisos.

### Escenas (el jugador minuto a minuto)
<!-- Todo en horizontal 844×390 salvo «-v» (vertical 390×844). URL de prueba de la maqueta `gobierno/maquetas/muro/`:
     `?choque30=1` (choque de 30 s), `&t=N` (congelado en el segundo N), `&vista=arriba|oficial`,
     `?momento=rojo|verde|duelo|…&vivo=1&manual=1` (duelo de cerca jugado a mano), `?silueta=1`. -->
| # | Cuándo | Qué se ve (palabras de pantalla) | Qué hace el jugador | Qué siente | Captura |
|---|---|---|---|---|---|
| E1 | Choque 0:00–0:07 (oficial y cine) | Dos muros al paso; el sol bajo y su halo detrás de Argos; cascos con borde de luz; polvo dorado | Mira | Calma tensa | `MUR-01-muros.jpg` |
| E2 | Choque 0:08–0:15 | «Escudo contra escudo»: el contacto se lee como una línea de bronce y luz entre azules y rojos | Mira o empuja | Peso | `MUR-02-contacto.jpg`, `MUR-02-contacto-v.jpg` |
| E3 | Choque 0:19 | «Caen los primeros»: dos o tres de Argos caen en el centro, de formas distintas, y se quedan | Mira | «Está pasando» | `MUR-03-caidos.jpg`, `MUR-03-caidos-v.jpg` |
| E4 | Choque 0:28 | «Se rompe y huye»: los de atrás de Argos corren; tus hombres en primer término, de espaldas | Mira | Victoria | `MUR-04-huida.jpg` |
| E5 | Choque 0:22 desde arriba | La línea de Argos se comba por su derecha; caídos entre los muros; azules y rojos sin mezclarse | Cambia a «Arriba» y vuelve | Control | `MUR-05-arriba.jpg` |
| E6 | Duelo 0:00–0:02 (oficial) | El rival arma la lanzada y su lanza se enciende roja-naranja; aro rojo en el suelo | Mantiene Escudo | Alerta | `MUR-06-rojo.jpg` |
| E7 | Duelo 0:02–0:03 | Para: chispazo de bronce en el borde del aspis, «clang»; el rival da medio paso atrás, pecho al aire | Suelta Escudo, va a Golpear | Premio | `MUR-07-parada.mp4`, `MUR-07-chispas.jpg` |
| E8 | Duelo 0:03–0:04 | Golpea: parón corto, el rival da un tirón atrás, golpe sordo | Golpea | Poder | `MUR-08-golpe.mp4` |
| E9 | Duelo, cuando cae tu hombre | Tu hombre cae; la cámara pasa al hombro del siguiente de la fila sin cortar | Sigue luchando | «Sigo dentro» | `MUR-09-relevo.mp4` |
| E10 | Marcha 0:00–0:10 (de lado, a ras de suelo) | Los pies pisan y se quedan; al pasar de andar a golpear no hay saltos | Mira | Peso de verdad | `MUR-10-marcha.mp4` |
| E11 | Su móvil | Abre la página: muro en 3D o, si falla, el vídeo; contador de imágenes por segundo | Abre y juzga | «Por fin lo veo» | `MUR-11-pagina-v.jpg` |
| E12 | Examen | Tira: cada escena al lado de su imagen 1 o 2 (solo fuera del repositorio) | — (lo mira el examinador) | — | `MUR-12-tira-ref.jpg` (fuera del repositorio) |
| E13 | Choque 0:08–0:15, plano del hombro | Tus vecinos de fila empujan y golpean cada uno a su tiempo; uno se rehace, otro respira, otro hinca el pie | Empuja | «Son hombres» | `MUR-13-fila-viva.mp4` |
| E14 | Duelo, plano corto de tu mano y la del rival | Los dedos cerrados alrededor del asta; el aspis colgado del antebrazo por su abrazadera | Mira de cerca | «Lo empuña de verdad» | `MUR-14-manos.jpg` |

## Decisiones del usuario
- **D1** (30/11, bitácora, a la v1): «se ve aún como muñecos, hay que mejorar los movimientos y hacerlos más reales… le doy un 0,5»; «Solo captura libre» → pies, peso y cruces se miden (CA12, CA14); movimientos solo de captura libre (CA28).
- **D2** (30/11, bitácora): «1A… esto sí es la 1.ª vez que veo muchos cambios a bien, así que vamos a mantener esto» (nota 6; faltan manos y lanzas que se atraviesan) → no se tira nada de lo hecho; cruces a 0 (CA14); manos (CA24).
- **D3** (30/11, OB1 «2 A»): «El muro de hoplitas, porque estamos en Grecia» → la pieza es esta (todos los CA).
- **D4** (30/11, OB1 «6 A»): «Solo con los movimientos que ya hay […]. Techo realista: un 7 de 10 visto de cerca» → el tramo 1 usa solo lo que hay; usar más captura libre (tramo 2) lo decide él en P2 (CA28). Su «7» lo sustituye D17.
- **D5** (30/11, OB1 «3 A»): el mando de la maqueta 5 «vale tal cual. Es el mando final, desde arriba y desde el oficial» → CA10, CA15.
- **D6** (01/12, bitácora): «Quiero el muro de hoplitas más hondo, no más grande» (posturas clave, ritmo, silueta a 390 px, manos; referencia al lado, cruces 0 en cuatro pasadas, examen ajeno, fluido en móvil; un solo choque de 30 s) → CA8, CA11, CA14, CA19, CA24.
- **D7** (01/12, bitácora): «Llevamos mucho uso de fable. Hay que limitarlo» y, «1A 2B 3A 4A 5A», el muro sigue con Opus («que el choque cuente su guion, lanzas a la estocada, filas que empujan») → construye Opus; guion de 30 s (CA16, CA17); filas que empujan (CA23).
- **D8** (02/12, bitácora, «1A»): vuelta 9 «solo para duelo de cerca, cámara (caídos y huida) y filas de detrás» → lo hecho se queda; CA3, CA16.
- **D9** (02/12 ~20:52, bitácora): «El 1 sigo sin valorarlo porque se me sigue quedando aquí pillada» → página que abre en su móvil, con vídeo (CA20).
- **D10** (04/12, bitácora): «No, el muro hoplitas tienes que hacer 2 cosas, 1) generar el promt perfecto para hacer la tarea con un éxito del 100% Y con el resto de opciones piensa la cosas tú con el promt perfecto» → esta spec; lo técnico lo decide la sesión (CA21).
- **D11** (04/12 ~21:00, relevo del vigía 8): «mañana quiero tener completadas las batallas y la politeia a las 8-10 de la mañana máximo» → vencido el 05/12 sin muro; las tareas van en serie y sin esperas entre ellas (CA21).
- **D12** (19/11, `REF-batallas-referencias.md` §0): «construimos hasta que el [juego] sea muy parecido a aquellas referencias que os mando» → lado a lado con sus imágenes 1 y 2 (CA7, CA11).
- **D13** (18/11, bitácora): «puedo ser o el romano de la fila o el centurión de la unidad, por ejemplo si el centurión cae y le estaba controlando paso a ser otro soldado de la fila» → CA15.
- **D14** (24/11, bitácora, «5B»): no se relajan los jueces; ninguna vara de coste o de física sube su tope → CA13, CA14.
- **D15** (25/11, CLAUDE.md §7, «Sí, los seis»): nada de batalla se enseña sin examen de jugabilidad de una sesión que no lo construyó; Animación y Gráficos con juez de aspecto ≥ 8,5 → CA11, CA21.
- **D16** (04/12 ~21:15, bitácora, vigía 9): «le doy al muro un 6,5 y buscate el promt perfecto para llevarlo al 9 con los obj ricos finales super bien definidos y tiene que ser el promt definitivo» → punto de partida 6,5; meta su 9 (CA22); diagnóstico y calibración (CA26).
- **D17** (04/12 ~22:10, bitácora, vigía 9): «1a» → el muro se cierra con **su nota ≥ 9**, y antes de enseñárselo, **examen ajeno ≥ 9** → CA21 (puerta del examen), CA22 (su nota).
- **D18** (26/11, `partes/2026-11-25-BT1-criticas-usuario.md`): «la vista desde arriba bien, le doy un 8, pero cuando empiezan a moverse las tropas baja a un 4 porque empiezan los fallos, como que los gráficos y la animación son de videojuego de la ps1»; «se siente un muñeco»; «no puedes pedir a meshy más cosas tienes que tirar con lo que ya hay hecho y reusarlo» → se juzga en movimiento (CA23, CA25); sin Meshy (CA28 solo con captura libre).
- **D19** (04/12 ~23:55, bitácora, vigía 9): «Si a lo recomendsdo» → **las sesiones con navegador iteran a 1× y solo las capturas finales van a 2×** (CA25; regla de gasto en el encargo).
- **D20** (30/11, CLAUDE.md §1): «Toda pregunta sobre cómo queda algo va con lo que hay que valorar a la vista» → P1 y P2 llevan enlace e imágenes; cada entrega le llega con su página (CA20).

## Lo que ya hay
| Pieza | Estado | Por qué (examen, captura) |
|---|---|---|
| Soldado MakeHuman (CC0), 13.783 triángulos, con huesos de dedos; tres niveles de detalle | ✔ se queda | `assets/soldados/hoplita.json`; los dedos existen pero no se cierran sobre el asta (CA24) |
| Movimientos CMU (quieto, andar, correr, guardia, lanzar, golpear, cubrirse, encajar, morir…) | ✔ se quedan · ◐ pocos para el 9 | Licencia CMU en `gobierno/maquetas/muro/LICENSE.txt`; más clips solo con P2 (CA28) |
| Choque de 30 s con guion (`?choque30=1`): estocada por encima del hombro, caídos a los 19 s, comba, huida por detrás | ✔ se queda | EX-OBP1e: cosas 2, 6, 7 en 8,5 (`EX-OBP1e-c19.jpg`, `-c28.jpg`) |
| Cruces: 0 en cuatro pasadas (`test/ob-p1-atraviesa.test.mjs`) | ✔ se queda · ◐ bajar el techo a `{}` | EX-OBP1e; el techo aún guarda `c30-19`/`c30-27` |
| Duelo: rival «abierto» por el cuerpo, sin fantasma verde | ✔ se queda | `EX-OBP1e-m-verde.jpg` |
| Lanza del aviso | ◐ se arregla | Dorada, no roja (`EX-OBP1e-m-rojo.jpg`) |
| Chispas al parar (`chispas.js`) | ◐ se arregla | Seis cuadraditos invisibles (`EX-OBP1e-vivo-chispas.jpg`) |
| Peso del golpe (parón, tirón, sonido) | ◐ sin comprobar | Nunca grabado en vídeo con sonido |
| Luz de tarde (sol a 11°, sombras largas) | ◐ se arregla | Cielo claro, sin contraluz (`EX-OBP1e-c09.jpg`) |
| Silueta en el contacto | ◐ se arregla | Mancha (`EX-OBP1e-sil-13.jpg`) |
| Filas de detrás (piel con volumen, grebas) | ✔ se queda | EX-OBP1e cosa 1: 8,0 |
| Manos (`manos.js`) | ◐ se arregla | Su queja de la v5 («manos»); nunca medida |
| Yelmo de la 1.ª fila rival (cara pintada de bronce) | ◐ se arregla | Pase a Arte desde la v5, sin hacer |
| Rótulo de estado «Tu muro: firme · Argos: firme» | ✘ se quita | BT1 prohibió «firme»; P4 |
| Página v8 con vídeos de respaldo y vigilante de carga | ✔ se queda | OB-P1m; sobre ella puso su 6,5 |
| Vídeos `OB-P1m-choque30-{h,v}.mp4`, `OB-P1m-duelo-{h,v}.mp4` | ✔ se quedan como «antes» y como **vara de calibración** del examen (su 6,5) | OB-P1m; CA26 |

## Techo honrado
<!-- Dicho antes de empezar (regla f de la plantilla). Su nota la pone él; aquí va lo que creemos, con su porqué. -->
| Riesgo | Techo con lo que hay | Prueba temprana | Si sale mal |
|---|---|---|---|
| **Su 9 con lo que hay (tramo 1)** | **Lo más probable, un 7,5–8 suyo.** Arregla todo lo que se ve mal (chispas, rojo, contraluz, manos, pies, fila en coro, vídeo nítido), pero los movimientos siguen siendo los mismos nueve clips: él puso 4 «cuando se mueven» con menos, y 6,5 con estos | Examen calibrado (CA26) al cerrar el tramo 1 | Freno: si el examen no da 9, se para y se le enseña con P2 delante |
| **Su 9 con más captura libre (tramo 2)** | Posible, no seguro: 8–9. Lucha, empuje, tropiezo y caídas de captura real dan variedad y peso; caras de cine siguen fuera | Primer clip nuevo pasado al soldado y grabado en vídeo, día 1 de OB-P1v10e | Se dice: el 9 pide caras y cuerpos de cine que el móvil y los modelos libres no dan; él decide si cierra con lo que haya |
| Escala del examinador | Hoy blanda: +1,5–1,8 sobre la suya | Calibración con los vídeos v9 (CA26) | Otro examinador; si dos fallan la calibración, el examen lo hace el director con la rúbrica y se dice |
| Pies (marcha) | Captura CMU con pies atados: ≤ 3 cm alcanzable | Medida automática en OB-P1v10c, día 1 | Bajar la velocidad de marcha antes que meter movimientos nuevos |
| Contraluz y silueta | Sol bajo + halo + bordes de luz con el render de three.js del móvil | Captura de E1 al lado de su imagen 1 a mitad de OB-P1v10b | Más polvo entre planos y bronce más claro; nunca apartar a los hombres |
| Manos cerradas | Los huesos de los dedos ya existen; cerrarlos es postura por código | Plano E14 el día 1 de OB-P1v10d | Guante de bronce o puño cerrado fijo; se dice |
| Yelmo corintio propio | Malla por código, ≤ 600 triángulos, sin arte de fuera | `bx_audit` y `arte.mjs` el día 1 de OB-P1v10d | Se queda el pintado; «El hombre de cerca» no pasa de 8 y se dice |
| Fluidez en su móvil | Sin cifras: aquí no hay GPU | Contador en su página (CA19) | Menos hombres en nivel fino (de 40 a 24) |
| Vídeo por software | 0,6 imágenes/s aquí; los vídeos se graban cuadro a cuadro: lentos, no imposibles | Primer vídeo a 30/s y 2× en OB-P1v10a | Vídeos más cortos (≤ 10 s); nunca a menos resolución |

## Ficha de lo que se tiene que ver
1. La lanza que viene se enciende roja-naranja, no dorada.
2. Al parar, un chispazo de bronce en el borde del aspis que se ve en una foto del móvil, con su «clang».
3. Al golpear, el rival se va hacia atrás de un tirón y suena el golpe; todo en vídeo.
4. Si tu hombre cae, sigues en el siguiente de la fila sin cortar.
5. El sol está bajo, detrás de Argos, como en su imagen 1; los cascos llevan un borde de luz.
6. En el contacto se ve dónde acaba tu muro y empieza el suyo, también en vertical.
7. Ningún rótulo de estado («firme»); nada cortado en vertical.
8. Los pies pisan sin patinar, en vídeo a velocidad real.
9. Los hombres de la fila no se mueven en coro: cada uno a su tiempo.
10. De cerca, los dedos rodean el asta y el aspis cuelga del antebrazo.
11. La 1.ª fila de Argos lleva yelmo corintio de bronce con forma, no cara pintada.
12. Nada atraviesa nada; caen, cede y huyen como hoy; desde arriba azules y rojos limpios.

## Criterios de aceptación
<!-- ⛩ = puerta (si falla, no pasa aunque la nota dé). Capturas finales a 2× (deviceScaleFactor 2), JPEG ≥ 85, en
     gobierno/capturas-tarea/; al iterar, a 1× (D19). Vídeos .mp4 H.264 de ≤ 15 s, 30 imágenes/s, velocidad real, con
     sonido si el CA lo pide. «Medida» = un número que saca un programa de la maqueta (`window.__muro`) o de la captura;
     el constructor decide cómo. CA1–CA22 vienen de la spec del 04/12 (CA21 y CA22 cambian a 9); CA23–CA29 son nuevos. -->
### A · El duelo se siente (OB-P1v10a)
- **CA1** ⛩ (de D8, D10) · Dado el duelo `?momento=rojo&vivo=1&manual=1` · Cuando el rival arma la lanzada · Entonces su lanza (asta y punta) brilla roja-naranja y el resto de su cuerpo conserva sus colores · Cifra: tono medio de los píxeles encendidos 0–30°, saturación ≥ 0,6, ≥ 150 píxeles a 844×390 · Captura: `MUR-06-rojo.jpg` · Se comprueba: medida automática del color sobre la captura + examen.
- **CA2** ⛩ (de D10) · Dado el duelo jugado a mano · Cuando para a tiempo con Escudo · Entonces salta un chispazo de bronce en el borde del aspis, con destello · Cifra: ≥ 12 chispas de ≥ 3 px y redondas, destello de ≥ 20 px, visibles 0,15–0,35 s (≥ 5 cuadros a 30/s), en 10 de 10 paradas · Captura: `MUR-07-chispas.jpg`, `MUR-07-parada.mp4` · Se comprueba: medida automática en el cuadro de la parada + vídeo.
- **CA3** (de D8) · Dado el duelo · Cuando para a tiempo · Entonces el rival queda abierto por el cuerpo (medio paso atrás, aspis de canto, pecho al aire) el tiempo justo para golpear · Cifra: ventana abierta 0,6–1,2 s; 0 tintes de cuerpo entero · Captura: `MUR-07-parada.mp4` · Se comprueba: medida en `__muro` + vídeo.
- **CA4** ⛩ (de D1, D10) · Dado el rival abierto · Cuando su golpe hiere · Entonces pesa: la imagen se para un instante y el rival da un tirón atrás · Cifra: parón 60–120 ms; tirón ≥ 0,2 m en ≤ 0,15 s · Captura: `MUR-08-golpe.mp4` · Se comprueba: medida en `__muro` + vídeo a velocidad real.
- **CA5** (de D1) · Dado el duelo con sonido · Cuando para y cuando hiere · Entonces suena bronce al parar y golpe sordo al herir, a la vez que la imagen · Cifra: 1 sonido por parada y por herida en 10 de 10; desfase ≤ 0,1 s · Captura: `MUR-08-golpe.mp4` (con sonido) · Se comprueba: registro de sonidos en `__muro` + vídeo con sonido.
- **CA25** ⛩ (de D18, D19) · Dado cualquier vídeo `MUR-*.mp4` que vaya a verse fuera de la sesión · Cuando se abre en un móvil · Entonces se ve nítido y a velocidad real, sin saltos · Cifra: 1688×780 (o 780×1688), 30 imágenes/s, ≥ 6 Mbit/s, 0 cuadros repetidos seguidos de más de 2, duración real ±3 % · Captura: `MUR-08-golpe.mp4` · Se comprueba: `ffprobe` sobre cada vídeo, salida pegada en el parte.

### B · Como su imagen (OB-P1v10b)
- **CA6** (de D5, D12) · Dado el choque `?choque30=1` · Cuando se mira de cerca y de cine · Entonces la pantalla solo lleva el objetivo y el rótulo del guion, sin estados de máquina · Cifra: 0 textos «firme», «entero» o parecidos; rótulo del guion en 1 línea; 0 textos cortados a 390 px · Captura: `MUR-02-contacto-v.jpg` · Se comprueba: prueba de cajas en el navegador (cada rótulo cabe en su caja) + captura.
- **CA7** ⛩ (de D12, D6) · Dado el choque, segundos 3 y 9 · Cuando se mira en horizontal · Entonces el sol bajo y su halo están detrás de Argos, dentro del plano, y los cascos y bordes de escudo de Argos llevan borde de luz · Cifra: sol a ≤ 15° de altura dentro del encuadre; cielo del lado de Argos ≥ 1,3× más claro que el lado contrario; ≥ 50 % de cascos de su 1.ª fila con borde iluminado · Captura: `MUR-01-muros.jpg` · Se comprueba: medida de luminancia sobre la captura + juez de aspecto + tira con su imagen 1.
- **CA8** ⛩ (de D6) · Dado el contacto, segundos 9 y 13 · Cuando se mira a 390 px en vertical y en horizontal · Entonces se ve dónde acaba un muro y empieza el otro, por luz, color y bronce, sin separar a los hombres · Cifra: en 7 de 8 columnas la línea de contacto se marca sin dudar; 0 hombres movidos para lograrlo (cruces y posiciones iguales que la v9) · Captura: `MUR-02-contacto.jpg`, `MUR-02-contacto-v.jpg` · Se comprueba: examen con la rejilla de 8 columnas + `test/ob-p1-muro.test.mjs`.
- **CA9** (de D7) · Dado el choque, segundos 13 y 19 · Cuando sube el polvo · Entonces separa planos y no tapa a la 1.ª fila ni a los caídos · Cifra: ≥ 70 % de la 1.ª fila de cada bando visible en `MUR-02` y 100 % de los caídos en `MUR-03` · Captura: `MUR-03-caidos.jpg` · Se comprueba: examen.
- **CA10** (de D5) · Dado el duelo y el choque · Cuando el jugador mira los botones · Entonces el mando de la maqueta 5 sigue igual: pulgar izquierdo, Escudo, Falange y Golpear a la derecha, nada en el centro · Cifra: ≤ 3 botones a la derecha; 0 elementos en el tercio central · Captura: `MUR-06-rojo.jpg` · Se comprueba: prueba de cajas + captura.
- **CA11** ⛩ (de D12, D15) · Dado las escenas E1, E2 y E6 · Cuando se ponen al lado de sus imágenes 1 y 2 (bajadas de su Drive a una carpeta temporal, nunca al repositorio) · Entonces aguantan la comparación en luz, polvo, estocada y bronce · Cifra: juez de aspecto `OB-P1` ≥ 8,5 y 3 de 3 tiras «misma familia» del examinador · Captura: `MUR-12-tira-ref.jpg` (fuera del repositorio) · Se comprueba: `node gobierno/juez-aspecto.mjs OB-P1` + examen.

### C · Hombres, no muñecos (OB-P1v10c)
- **CA12** ⛩ (de D1, D6) · Dado la marcha y el paso de andar a golpear de los 24 hombres más cercanos · Cuando se graban 10 s · Entonces los pies apoyados no patinan y la postura no salta · Cifra: deslizamiento del pie apoyado ≤ 3 cm por paso; 0 saltos de > 15 cm o > 0,15 rad entre dos cuadros · Captura: `MUR-10-marcha.mp4` · Se comprueba: medida automática nueva en `test/` + vídeo.
- **CA14** ⛩ (de D2, D6, D14) · Dado todo lo anterior · Cuando se cuentan cruces en los 7 momentos y en el choque de 30 s · Entonces nada atraviesa nada · Cifra: 0 cruces en 4 de 4 pasadas; techo `test/ob-p1-atraviesa.techo.json` = `{}` · Captura: — · Se comprueba: `node test/ob-p1-atraviesa.test.mjs` cuatro veces.
- **CA15** (de D13, D5) · Dado el duelo jugado a mano · Cuando tu hombre cae · Entonces pasas al siguiente de la fila sin cortar ni recargar · Cifra: cambio en ≤ 1 s; 0 recargas; sigues con Escudo y Golpear · Captura: `MUR-09-relevo.mp4` · Se comprueba: prueba de navegador + vídeo.
- **CA16** (de D7, D8) · Dado el choque, segundo 19 · Cuando se mira en horizontal y en vertical · Entonces se ven caer 2–3 de Argos en el centro, de formas distintas, y se quedan · Cifra: ≥ 2 caídos legibles en las dos tomas; ≥ 3 formas de caer en el choque · Captura: `MUR-03-caidos.jpg`, `MUR-03-caidos-v.jpg` · Se comprueba: examen + recuento en `__muro`.
- **CA23** ⛩ (de D7, D18) · Dado el choque, segundos 8–15, plano del hombro · Cuando se miran los 12 hombres más cercanos de los dos muros · Entonces nadie se mueve en coro con su vecino: cada uno golpea, empuja, respira y se rehace a su tiempo · Cifra: desfase entre vecinos ≥ 0,15 s en el 100 % de los pares; ≥ 3 variantes de estocada y ≥ 2 de empuje en pantalla a la vez; nadie quieto del todo > 1,5 s · Captura: `MUR-13-fila-viva.mp4` · Se comprueba: medida en `__muro` (fases y variantes por hombre) + vídeo.

### D · De cerca: manos, yelmo, huida y arriba (OB-P1v10d)
- **CA13** (de D14, D3) · Dado la 1.ª fila de Argos y los 40 más cercanos · Cuando se mira de cerca · Entonces llevan yelmo corintio de bronce con forma (carrilleras, nasal, cimera), no cara pintada · Cifra: 100 % de los cercanos; ≤ 600 triángulos por yelmo; `arte.mjs` APTO sin subir el tope · Captura: `MUR-07-chispas.jpg` · Se comprueba: `bx_audit` leído (skill `arte`) + `node gobierno/arte.mjs` + captura.
- **CA24** ⛩ (de D2, D6) · Dado el duelo y el choque, los 40 hombres más cercanos · Cuando se mira el plano corto de las manos · Entonces los dedos rodean el asta y el aspis cuelga del antebrazo por su abrazadera · Cifra: distancia palma–asta ≤ 2 cm en el 100 % de los cuadros; dedos cerrados ≥ 60° en las dos manos que empuñan; 0 astas sin mano · Captura: `MUR-14-manos.jpg` · Se comprueba: medida en `__muro` + captura a 2×.
- **CA17** (de D7) · Dado el choque, segundo 28 · Cuando se mira de cine · Entonces los de atrás de Argos corren y tus hombres salen en primer término · Cifra: ≥ 10 de tus hombres en el plano; ≥ 8 de Argos corriendo · Captura: `MUR-04-huida.jpg` · Se comprueba: recuento en `__muro` + examen.
- **CA18** (de D5) · Dado el choque, segundo 22, `&vista=arriba` · Cuando se mira desde arriba · Entonces azules y rojos no se mezclan, la línea de Argos se comba por su derecha y los caídos se ven entre los muros · Cifra: comba ≥ 2 m; 0 hombres de un color dentro del otro bloque; ≥ 3 caídos visibles · Captura: `MUR-05-arriba.jpg` · Se comprueba: medida en `__muro` + captura.

### E · Su página (OB-P1v10p)
- **CA19** (de D6) · Dado su página con `?fps=1` · Cuando él la abre en su móvil · Entonces ve en una esquina cuántas imágenes por segundo da · Cifra: contador visible y legible; el usuario dice la cifra (≥ 30 es «fluido») · Captura: `MUR-11-pagina-v.jpg` · Se comprueba: el usuario.
- **CA20** ⛩ (de D9, D20) · Dado la página del usuario (versión 9) · Cuando se abre en un Pixel 5 emulado desde una ruta honda · Entonces carga el muro y ofrece los vídeos `MUR-*.mp4` · Cifra: ≤ 10 s; 0 `<base href>`; 0 errores de consola · Captura: `MUR-11-pagina-v.jpg` · Se comprueba: Playwright con dispositivo Pixel 5.

### F · Examen calibrado y su nota (OB-P1x, OB-P1u)
- **CA26** ⛩ (de D16, D17) · Dado un examinador que no construyó y no ha leído partes · Cuando puntúa primero, con la rúbrica de abajo, los vídeos «antes» `OB-P1m-choque30-h.mp4` y `OB-P1m-duelo-h.mp4` · Entonces su nota cae en la escala del usuario · Cifra: conjunto entre 6,0 y 7,0 (el usuario dio 6,5); si da > 7,0 o < 6,0, el examen no vale y se abre otro examinador · Captura: — · Se comprueba: parte del examen, con esa nota antes de ver nada nuevo.
- **CA21** ⛩ (de D10, D11, D15, D17) · Dado el tramo cerrado y el examinador calibrado (CA26) · Cuando juega en vivo, ve los vídeos y aplica la rúbrica · Entonces pasa la puerta del 9 · Cifra: conjunto ≥ 9,0; «El duelo» y «Se mueve como un hombre» ≥ 9,0; ningún apartado < 8,5; 0 puertas ⛩ falladas · Captura: — · Se comprueba: parte del examen con nota por apartado y su captura o segundo de vídeo.
- **CA22** ⛩ (de D16, D17) · Dado el examen aprobado (CA21) · Cuando el usuario abre su página en el móvil (3D y vídeos) · Entonces pone su nota · Cifra: su nota ≥ 9 cierra el muro; < 9, freno (sección «Plan») · Captura: — · Se comprueba: el usuario; su nota y sus palabras se copian como D ese día.

### G · Más captura libre (solo con P2 = A; OB-P1v10e, OB-P1v10f)
- **CA28** (de D1, D4, D18) · Dado su «sí» en P2 · Cuando se añaden movimientos de lucha de captura real libre (CMU u otra base con licencia comprobada; nada de Meshy) · Entonces el muro los usa en el choque y el duelo · Cifra: ≥ 4 clips nuevos (empujar con el escudo, estocada alta con paso, recular herido, caer hacia delante); 100 % con ficha en `js/registro.js` y licencia en `LICENSE.txt`; `arte.mjs` APTO sin subir el tope · Captura: `MUR-13-fila-viva.mp4` (nueva toma) · Se comprueba: `node gobierno/fichas.mjs` + `node gobierno/arte.mjs` + vídeo.
- **CA29** (de D17) · Dado el examen calibrado del tramo 1 con apartados < 9 · Cuando cierra la vuelta de corrección · Entonces cada uno de esos apartados sube · Cifra: ≥ +0,5 por apartado señalado, con el mismo examinador calibrado o uno nuevo que pase CA26 · Captura: la que cite el examen · Se comprueba: segundo examen calibrado.

## Esto NO vale
- ✘ Un examen que puntúa 8 o más a los vídeos «antes» de la v9: esa vara ya dio 8,3 donde el usuario dio 6,5. Sin calibrar, el 9 del examen no dice nada. (protege CA26, CA21)
- ✘ Juzgar movimiento en fotos: peso, tirón, pies, fila o sonido «no comprobados» cuatro exámenes seguidos. Sin vídeo, ese CA cuenta ✘. (CA4, CA5, CA12, CA23)
- ✘ La fila en coro: doce hombres que levantan la lanza en el mismo cuadro, como una coreografía; eso es lo que él llama «muñeco» (BT1: «cuando empiezan a moverse […] baja a un 4»). (CA23)
- ✘ Manos de garra abierta con el asta pegada a la palma, o lanzas que flotan junto a la mano (BT1: «su lanza vuela no la lleva en la mano»). (CA24)
- ✘ Vídeo blando: 844×390 recomprimido, a 25/s con cuadros repetidos, o acelerado. Así vio la v9 y dio 6,5. (CA25)
- ✘ Un efecto que solo existe en el parte: «48 chispas aditivas» que en la foto son seis cuadraditos (`EX-OBP1e-vivo-chispas.jpg`). (CA2)
- ✘ La lanza del aviso dorada, «mágica» (`EX-OBP1e-m-rojo.jpg`), o cualquier tinte de cuerpo entero, o el «fantasma verde» (EX-OBP1d). (CA1, CA3)
- ✘ Cielo azul claro de mediodía con el sol a la espalda de la cámara (`EX-OBP1e-c09.jpg`). (CA7)
- ✘ Los dos muros como una mancha en el contacto (`EX-OBP1e-sil-13.jpg`); y tampoco «arreglarlo» apartando a los hombres, estirando la 1.ª fila (probado en la v9 y quitado) o bajando el aspis en pleno empuje. (CA8)
- ✘ «Tu hombre: entero · Tu muro: firme · Argos: firme» en lo alto, o «Argos: cede ter…» cortado en vertical. (CA6)
- ✘ Polvo que tapa lo que el rótulo anuncia («Caen los primeros» sin caídos a la vista, v8). (CA9, CA16)
- ✘ Un plano de huida casi cenital en el que tus hombres no salen (`EX-OBP1e-c28.jpg`). (CA17)
- ✘ Subir un techo de cruces o de peso para que pase (D14), o dejar en el techo deuda que ya es 0. (CA13, CA14)
- ✘ Una página que en su móvil se queda en «Formando el muro…» (OB-P1m). (CA20)
- ✘ Enseñarle algo al usuario para que «ponga nota» antes de que el examen calibrado dé 9 (D17). Sí se le enseña, como pregunta, cuando salta el freno. (CA21, CA22)
- ✘ Una vuelta que arregla «lo peor del último examen» y deja los apartados que siguen en 7–8 sin trabajar. (CA12, CA7)
- ✘ Copiar sus imágenes de referencia al repositorio o a una página publicada: son de juegos comerciales. (CA11)
- ✘ Meshy, o captura «libre» sin licencia comprobada y ficha (D18). (CA28)

## Contenido escrito
### Guion del choque de 30 s (ya construido; no se cambia)
- 0–8 s: los dos muros avanzan al paso, el polvo sube. Rótulo «0:0N · Avanzan».
- 8–15 s: choque, «Escudo contra escudo»; estocadas por encima del hombro; la línea se comba por donde es débil.
- 16–23 s: «Caen los primeros»: la cámara baja por el flanco al centro de los caídos; el polvo se asienta.
- 24–30 s: «Se rompe y huye»: la huida empieza por detrás; tu muro se para y no persigue lejos.
- **Fuente**: Tucídides 5.71 y 5.73 (deriva a la derecha; no se persigue lejos); Jenofonte, *Helénicas* 4.3.19 (Coronea: escudos contra
  escudos, empujan, matan, mueren); Tirteo fr. 11 (pie junto a pie, escudo contra escudo); Hanson, *The Western Way of War* (1989).
  **Dictamen**: empuje, comba y huida por detrás, histórico; la duración de 30 s y el guion por segundos, licencia de juego.
### La fila viva
- En el choque nadie lucha en coro: unos hincan el pie y empujan con el hombro en el aspis, otros alzan la lanza por encima del hombro
  y la clavan, otros se rehacen tras un golpe; entre golpe y golpe, respiran.
- **Fuente**: Tirteo fr. 11 («pie junto a pie, escudo contra escudo, cresta con cresta»); Tucídides 5.71 (cada hombre se arrima al
  escudo del de su derecha); Hanson (1989), cap. 13–15 (el empuje y el agotamiento). **Dictamen**: probable; el reparto de gestos y
  los tiempos, licencia de juego.
### Las manos
- La mano derecha empuña el asta (dory, ≈ 2,5 m) por su punto de equilibrio; el brazo izquierdo entra en la abrazadera central del
  aspis (*porpax*) y la mano agarra la cuerda del borde (*antilabe*).
- **Fuente**: Schwartz, *Reinstating the Hoplite* (2009), cap. 2; aspis del Museo Gregoriano Etrusco (Vaticano), s. IV a.C.
  **Dictamen**: histórico.
### El duelo
- Aviso en rojo-naranja de la lanza que viene; chispa al parar bronce contra bronce; el rival «abierto».
- **Fuente**: Exequias, ánfora BM B210 (lanzada armada por encima del hombro); aspis de bronce sobre madera, 0,9 m (Schwartz 2009).
  **Dictamen**: la chispa al chocar bronce, probable (el bronce sobre bronce da chispa poca y corta: la que se ve es más grande de lo
  real, **licencia de juego** para que se lea); el color del aviso y la ventana «abierta», licencia de juego.
### Yelmo corintio
- Bronce batido de una pieza: carrilleras largas, nasal, ojos almendrados, cimera de crin opcional (blanca, negra o ninguna, como hoy).
- **Fuente**: yelmos corintios de Olimpia (s. VI–V a.C.); Snodgrass, *Early Greek Armour and Weapons* (1964). **Dictamen**: histórico.
### Frases de pantalla (tal cual)
- Arriba: «Haz huir a los hoplitas de Argos». Guion: «0:09 · Escudo contra escudo», «0:19 · Caen los primeros», «0:28 · Se rompe y huye».
- Botones: «Escudo» (debajo, pequeño, «mantén»), «Falange», «Golpear», «Arriba» / «Cerca».
- Página, al pie: «Qué cambió» en 3 líneas; enlace «▶ Ver en vídeo»; con `?fps=1`, «NN imágenes/s» en la esquina.

## Vara de aspecto (antes de enseñar nada)
- [ ] Capturas finales a 2× (deviceScaleFactor 2), JPEG ≥ 85, en horizontal 844×390 y, las «-v», en vertical 390×844. Al iterar, 1× (D19).
- [ ] Nítidas al 100 %: bronce, dedos, bordes del aspis, chispas; ni manchas ni bandas.
- [ ] Puestas al lado de sus imágenes 1 y 2 (bajadas de su Drive a la carpeta temporal de la sesión; nunca al repositorio).
- [ ] Nada tapado ni cortado (polvo, rótulos, botones) en lo que el guion anuncia.
- [ ] Duelo, pies, fila, peso y sonido en vídeo `.mp4` que pasa CA25, no en foto.
- [ ] La página abre en Pixel 5 emulado a ruta honda en ≤ 10 s, sin `<base href>`.
- [ ] `node gobierno/juez-aspecto.mjs OB-P1` ≥ 8,5.

## Rúbrica del examen
<!-- EN LA ESCALA DEL USUARIO. Para una sesión que NO construyó: (0) CALIBRA (CA26): antes de abrir nada nuevo, puntúa con esta
     tabla los vídeos «antes» OB-P1m-choque30-h.mp4 y OB-P1m-duelo-h.mp4; debe dar 6,0–7,0 (él dio 6,5); si no, para y dilo.
     (1) Mira capturas y vídeos MUR-* ANTES de leer partes; (2) juega en vivo el duelo (`?momento=rojo&vivo=1&manual=1`, 10 paradas
     y 10 golpes) y ve el choque de 30 s entero de cerca, de cine y arriba, en horizontal y vertical, y los vídeos a pantalla completa
     de un móvil emulado; (3) apunta cada duda o «muñeco» con su segundo; (4) nota por apartado con la captura o el segundo de vídeo que
     la prueba, o «no lo sé»; (5) al final escribe qué recuerda sin mirar y si lo confundiría con un juego comercial de 2015 en un móvil.
     REGLAS: todos los CA de un apartado ✔ = 8 (es el suelo, no el premio). El 9 pide lo de su columna, visto en vivo o en vídeo, y
     ningún «Esto NO vale» a la vista. Para bajar una nota hay que señalar el fallo con su segundo. Conjunto = media de los 8.
     Pasa (CA21) con conjunto ≥ 9,0, «El duelo» y «Se mueve como un hombre» ≥ 9,0, ningún apartado < 8,5 y ninguna puerta fallada.
     Un 8 o más sin captura o segundo de vídeo no cuenta. Prueba de la tabla: aplicada a la v9 en vídeo da 6,8
     (7+6+5,5+7,5+7,5+6,5+7,5+6,5)/8, cerca de su 6,5. -->
| Apartado | 4 (roto) | 6 (flojo) | 8 (vale: CA ✔) | 9 (puerta) | 10 (lo soñado) | Prueba |
|---|---|---|---|---|---|---|
| **El hombre de cerca** (P2) | Muñecos rosados; lanzas que vuelan (v1: su 0,5) | Bronce y grebas, cara del rival pintada, manos de garra (v9: ≈ 7) | Yelmo corintio con forma; dedos cerrados en el asta (CA13, CA24) | Además, en una toma de 2 s a 2× el examinador no piensa en «modelo»: abolladuras, polvo en la piel, cada hombre distinto | Lo confundiría con una cinemática | CA13, CA24; `MUR-14`, `MUR-07-chispas` |
| **El duelo** (P1) | Tinte de cuerpo entero; no se sabe cuándo parar | Abierto por el cuerpo, lanza dorada, chispas invisibles, peso sin ver (v9: ≈ 6) | Rojo, chispazo, tirón y sonido medidos (CA1–CA5) | Además, para sin mirar botones al tercer intento y repite por gusto; 10 de 10 golpes se sienten distintos al fallo | Querría jugar solo esto un rato | CA1–CA5; `MUR-06`, `MUR-07`, `MUR-08` |
| **Se mueve como un hombre** (P2) | Saltos de postura y pies que patinan a la vista; fila en coro | Pasos limpios pero todos iguales y a la vez (v9 en vídeo: ≈ 5,5) | Pies, fila viva y relevo medidos (CA12, CA15, CA23) | Además, en 10 s de vídeo a velocidad real el examinador no apunta ningún «muñeco» | Parece captura de actores en todo plano | CA12, CA15, CA23; `MUR-10`, `MUR-13`, `MUR-09` |
| **Nada atraviesa** (P2) | Dos masas que se atraviesan (v4) | Cruces bajo techo, alguno a la vista (v5) | 0 en cuatro pasadas, techo `{}` (CA14) | Además, en los planos cortos ni un roce raro de escudo con escudo | Ni buscándolo | CA14 |
| **El choque cuenta su guion** (P4) | Nadie cae en 30 s (v7) | Caídos tapados por polvo; huida en el borde (v8) | Caídos a los 19 s, huida con tus hombres, polvo que no tapa (CA9, CA16, CA17) | Además, se ve quién cede antes de leer el rótulo | Lo contaría a otro sin haber leído nada | CA9, CA16, CA17 |
| **Como su imagen** (P3) | Franja roja, velo, cielo plano | Sol bajo y sombras largas, cielo claro, contacto en mancha (v9: ≈ 6,5) | Contraluz y contacto legible medidos (CA7, CA8, CA11) | Además, 3 de 3 tiras con su imagen 1 «misma familia» a primera vista | Se podría poner en su lugar | CA7, CA8, CA11 |
| **Mando y pantalla limpia** (P4) | Seis botones, rótulos sobre el campo (BT1) | Rótulos de estado arriba y cortados en vertical (v5) | Mando de la maqueta 5, sin «firme» (CA6, CA10) | Además, ni un texto que sobre en ningún plano | Ni se nota que hay pantalla | CA6, CA10 |
| **Desde arriba y en su móvil** (P4) | No se ve quién cede; no carga | Figuritas; vídeo blando (v9: ≈ 6,5) | Comba y caídos medidos; página que abre; vídeo nítido (CA18, CA20, CA25) | Además, el contador da ≥ 30 imágenes/s en su móvil | Como un mapa, y fluido | CA18, CA19, CA20, CA25 |

## Fuera de esta tarea
Varios bloques, mando de batalla, tropas de tiro (paso 2, `specs/BATALLAS.md` OB-P2a–f); Roma, sarisas, elefantes (paso 3);
movimientos de Meshy (D18); caras de cine; llevar el muro al juego (D1 de BATALLAS: no antes de OB-P3i); llevar la tarde a
`js/gfx/campo-mando.js` (pase a Gráficos para el paso 2).

## Por aclarar
- [POR ACLARAR] P1: En tu 6,5, ¿qué te pesó más? Elige hasta tres: (A) se mueven como muñecos, todos a la vez · (B) de cerca: manos, caras, cascos · (C) el duelo no se siente (parar y golpear) · (D) la luz y el ambiente no son los de tu imagen · (E) el vídeo se veía borroso o a saltos. Por qué: el plan ataca las cinco, pero el orden de las tareas sale de lo que digas; sin respuesta, se sigue el orden de abajo (C, E, D, A, B). Mirar: https://claude.ai/artifact/PPPhJLeBHpetKbjzPVS1um (los vídeos que puntuaste) y https://claude.ai/artifact/Ho7FhThAs1cbL9EHsx7gKj (4 fotos del examen con los fallos marcados).
- [POR ACLARAR] P2: Para tu 9, ¿dejas usar más movimientos de captura real libre (personas reales grabadas, como los que ya hay, de la base CMU; nada de Meshy)? (A) Sí, si tras el tramo 1 el examen no llega a 9: cuatro movimientos de lucha nuevos (empujar con el escudo, estocada con paso, recular herido, caer hacia delante), ≈ 6 M más [recomendado: con los nueve de hoy creemos que te quedas en 7,5–8] · (B) No: se cierra con lo que haya y se te dice la nota que da. Por qué: el 30/11 dijiste «solo con los movimientos que ya hay» y un techo de 7; ahora pides 9. Mirar: el vídeo del duelo en https://claude.ai/artifact/PPPhJLeBHpetKbjzPVS1um (esos son todos los movimientos de hoy).

## Plan y presupuesto
<!-- Medido: muro v7 2,3 M, v8 5,5 M (en 4 mitades), v9 2,6 M; página 1,2 M; examen 0,5–1 M; PN7b con navegador a 2× 9,8 M
     (por eso D19: iterar a 1×). Por eso 3 M por tarea de construcción y ≤ 6 CA cada una. -->
| Tramo | Sesiones | M (medido) | Tope |
|---|---|---|---|
| Tramo 1 · OB-P1v10a · El duelo se siente (y vídeo nítido) | 1 | 3 | 6 |
| Tramo 1 · OB-P1v10b · Como su imagen | 1 | 3 | 6 |
| Tramo 1 · OB-P1v10c · Hombres, no muñecos | 1 | 3 | 6 |
| Tramo 1 · OB-P1v10d · Manos, yelmo, huida y arriba | 1 | 3 | 6 |
| Tramo 1 · OB-P1v10p · Su página v9 | 1 | 1 | 2 |
| Tramo 1 · OB-P1x · Examen calibrado | 1 | 1,5 | 3 |
| **Total tramo 1** | **6** | **14,5** | **29** |
| Tramo 2 (solo si el examen < 9 y P2 = A) · OB-P1v10e · Movimientos nuevos de captura libre | 1 | 3 | 6 |
| Tramo 2 · OB-P1v10f · Vuelta de corrección por apartados | 1 | 3 | 6 |
| Tramo 2 · OB-P1x2 · Segundo examen calibrado | 1 | 1,5 | 3 |
| **Total con tramo 2** | **9** | **22** | **44** |
| OB-P1u · Su nota (lo hace el vigía con la página) | — | 0,2 | 0,4 |

**Frenos** (escritos antes; ninguno se salta):
1. **Gasto**: `gasto.mjs` a mitad de cada sesión; > 60 % con < la mitad de sus CA = recortar y decirlo. Al 100 %, parte de relevo; nunca pasar el tope sin «sí» del usuario.
2. **Criterio**: si un CA ⛩ sigue ✘ tras dos intentos medidos, la sesión para y pregunta; no hay tercer intento a ciegas.
3. **Examen del tramo 1**: si el examen calibrado da < 9, **se para**. El vigía le enseña al usuario la página con la tabla del examen y P2. No es «ponme nota»: es «aquí estamos, ¿tramo 2 o cerramos?».
4. **Pendiente**: en el tramo 2, si un apartado señalado sube < 0,5 (CA29), o el segundo examen sube < 0,5 de conjunto, se para y se pregunta. **No hay tramo 3** sin su «sí» con la lista de lo que falla delante.
5. **Su nota** (N = 2): si su nota en una entrega sube < 0,5 sobre la anterior (6,5 la primera vez), o dos entregas seguidas no llegan a 9, se para: se le pregunta si cierra con esa nota, cambia la vara o cambia los medios.

## Tareas
<!-- En serie (un constructor con navegador a la vez). Cada una sube su parte a su página (versión 9.a, 9.b…) solo para que el vigía
     y el examen la vean; al usuario no se le pide nota hasta el examen ≥ 9 (D17). -->
| Tarea | Qué se puede jugar al acabar | Escenas | Cumple | Capturas | M |
|---|---|---|---|---|---|
| OB-P1v10a | El duelo de cerca con lanza roja, chispazo que se ve, tirón y sonido, en vídeo nítido | E6, E7, E8 | CA1, CA2, CA3, CA4, CA5, CA25 (D1, D8, D10, D18, D19) | `MUR-06-rojo.jpg`, `MUR-07-chispas.jpg`, `MUR-07-parada.mp4`, `MUR-08-golpe.mp4` | 3 |
| OB-P1v10b | El choque de 30 s a contraluz, con el contacto legible y la pantalla limpia | E1, E2, E12 | CA6, CA7, CA8, CA9, CA10, CA11 (D5, D6, D7, D12, D15) | `MUR-01-muros.jpg`, `MUR-02-contacto.jpg`, `MUR-02-contacto-v.jpg`, `MUR-03-caidos.jpg`, `MUR-12-tira-ref.jpg` | 3 |
| OB-P1v10c | Marcha sin patinar, fila que no va en coro, 0 cruces con techo vacío, relevo al caer | E3, E9, E10, E13 | CA12, CA14, CA15, CA16, CA23 (D1, D2, D6, D7, D13, D14, D18) | `MUR-10-marcha.mp4`, `MUR-13-fila-viva.mp4`, `MUR-09-relevo.mp4`, `MUR-03-caidos-v.jpg` | 3 |
| OB-P1v10d | Manos que empuñan, yelmos corintios, huida con tus hombres y vista de arriba limpia | E4, E5, E14 | CA13, CA24, CA17, CA18 (D2, D3, D5, D6, D7, D14) | `MUR-14-manos.jpg`, `MUR-04-huida.jpg`, `MUR-05-arriba.jpg` | 3 |
| OB-P1v10p | Su página v9 con el 3D, los vídeos `MUR-*` y el contador | E11 | CA19, CA20 (D6, D9, D20) | `MUR-11-pagina-v.jpg` | 1 |
| OB-P1x | Examen calibrado en vivo y en vídeo; puerta del 9 | E1–E14 | CA26, CA21 (D10, D11, D15, D16, D17) | todas las `MUR-*` | 1,5 |
| OB-P1u | Su nota en el móvil (solo con OB-P1x ≥ 9) | E11 | CA22 (D16, D17, D20) | — | 0,2 |
| OB-P1v10e | (Tramo 2) El choque y el duelo con 4 movimientos nuevos de captura libre | E7, E8, E13 | CA28 (D1, D4, D18) | `MUR-13-fila-viva.mp4` (nueva toma) | 3 |
| OB-P1v10f | (Tramo 2) Los apartados del examen por debajo de 9, subidos | según el examen | CA29 (D17) | las que cite el examen | 3 |
| OB-P1x2 | (Tramo 2) Segundo examen calibrado; si ≥ 9, OB-P1u | E1–E14 | CA26, CA21, CA29 (D17) | todas las `MUR-*` | 1,5 |

## Hecho quiere decir
1. Sus CA ✔, cada uno con su captura o vídeo `MUR-*` nombrado o la salida del comando pegada en el parte.
2. Sus escenas se abren directas con su URL de prueba, en horizontal y vertical, sin errores de consola.
3. Examen corto de sus escenas por el agente `verificador` (que no construyó), con vídeo de lo que se mueve (≤ 0,3 M).
4. Vara de aspecto con sus siete síes. `node test/ob-p1-muro.test.mjs` y `node test/ob-p1-atraviesa.test.mjs` BIEN;
   `node gobierno/juez-area.mjs batallas` APTO; `node gobierno/arte.mjs` APTO; ningún techo sube (D14).
5. La página al día (`gobierno/maquetas/muro/publica.mjs`, sin `<base href>`), con un «Qué cambió» de 3 líneas y sus `MUR-*.mp4`.
6. Lo nuevo que dijo el usuario, copiado como D ese día. Gasto medido en el parte, fila en «Convergencia», aviso al vigía.

## Reglas de toda sesión del muro
<!-- Lo común a todos los encargos de abajo. Cada encargo dice «lee las Reglas»: no se repiten. -->
- **Lee SOLO** de esta spec: «Diagnóstico», «Qué verá el jugador» (frase, pilares y tus escenas), tus CA, los «Esto NO vale» que los
  protegen, «Contenido escrito» que te toque, «Vara de aspecto», «Rúbrica», «Hecho quiere decir», estas reglas y tu fila de «Tareas».
  Más `CLAUDE.md` y las skills de tu área. Lo demás es de otras sesiones: no lo construyas. No le pidas al usuario que repita nada.
- **Rama**: `ob-p1-muro-hoplitas`, desde su punta (`git pull` antes de empezar: la tarea anterior acaba de subir). Sin PR; `main` no se toca.
- **Cómo**: tú decides el cómo. Diriges (Opus) con un constructor con navegador a la vez; encargos de ≤ 30 pasos. Cada cifra se MIDE
  con un programa (`window.__muro` o sobre la captura), no a ojo; lo que se mueve va en vídeo que pasa CA25 (`graba-respaldo.mjs`
  graba cuadro a cuadro). Si un criterio choca con lo que ves, no lo cambies: pregúntalo en el parte.
- **Referencia al lado**: sus imágenes 1 y 2 están en su Google Drive, carpeta «AQVILA · Imágenes objetivo de las batallas (BT1,
  26-11-2026)» (ids `1o-wxLTocteouZR1Sx_2wprFyhj7Hds-y` y `14qIx9RDM14MQJ0051Cg4LQ_1QwTfID06`). Solo a tu carpeta temporal; nunca al
  repositorio ni a una página publicada.
- **Pruebas**: `node test/ob-p1-muro.test.mjs`; `node test/ob-p1-atraviesa.test.mjs` (techo que solo baja); `node gobierno/juez-aspecto.mjs OB-P1`;
  `node gobierno/arte.mjs`; al final `node gobierno/juez-area.mjs batallas`. Iteras a 1×; solo las capturas finales a 2× (D19).
- **Gasto**: presupuesto y tope de tu fila (tope = el doble). `node gobierno/gasto.mjs` a mitad; > 60 % con < la mitad de tus CA:
  recorta y dilo. Un CA ⛩ ✘ tras dos intentos medidos: para y pregunta. Al acercarte al 45 % de contexto: parte de relevo y para.
- **No tocas**: Politeia, tablero, bitácora, `lista.json`, `areas.json`, `main`; `js/ui.js`, `js/game.js`, `js/data.js`, `sw.js`,
  `index.html` (`js/registro.js` solo en OB-P1v10e, para las fichas de los clips). Nada del muro entra al juego. No abres sesiones.
- **Al usuario no se le pide nota** hasta que el examen calibrado dé ≥ 9 (D17).
- **Cierre**: «Hecho quiere decir» entero; parte `gobierno/partes/<fecha>-<TAREA>.md` (CA ✔/✘ con su captura o medida, nota del
  examen corto por apartado, gasto, ≤ 2 preguntas (A)/(B) con imagen); fila en «Convergencia»; commit y push a `ob-p1-muro-hoplitas`;
  aviso al vigía 10 (`session_01QiKC39aBtyzLm6FLtU7vN8`) con `send_message`.

## Encargo para cada sesión constructora
<!-- El vigía copia el bloque de la tarea que abre, entero. Nada más. -->
```
Eres la sesión OB-P1v10a de AQVILA (batallas). Español llano: el usuario es médico, juega la batalla en horizontal en el móvil y
juzga por lo que ve. OBJETIVO: gobierno/specs/MURO.md. Lee sus «Reglas de toda sesión del muro» y cúmplelas.
TUS ESCENAS: E6, E7, E8. TUS CRITERIOS: CA1, CA2, CA3, CA4, CA5, CA25. CONTENIDO: «El duelo».
SKILLS: ministerio-batallas, ministerio-combate, ministerio-graficos, sonido.
AL ACABAR SE PUEDE JUGAR: el duelo de cerca con lanza roja, chispazo que se ve, tirón y sonido, en vídeo nítido.
PRESUPUESTO: 3 M, tope 6 M. Lo primero: graba un vídeo de prueba que pase CA25 (los demás vídeos de la spec dependen de él).
CIERRE: el de las Reglas.
```
```
Eres la sesión OB-P1v10b de AQVILA (batallas). Español llano: el usuario es médico, juega la batalla en horizontal en el móvil y
juzga por lo que ve. OBJETIVO: gobierno/specs/MURO.md. Lee sus «Reglas de toda sesión del muro» y cúmplelas.
TUS ESCENAS: E1, E2, E12. TUS CRITERIOS: CA6, CA7, CA8, CA9, CA10, CA11. CONTENIDO: «Guion del choque», «Frases de pantalla».
SKILLS: ministerio-batallas, ministerio-graficos.
AL ACABAR SE PUEDE JUGAR: el choque de 30 s a contraluz, con el contacto legible y la pantalla limpia.
PRESUPUESTO: 3 M, tope 6 M. A mitad, pon E1 al lado de su imagen 1 (carpeta temporal) antes de seguir.
CIERRE: el de las Reglas.
```
```
Eres la sesión OB-P1v10c de AQVILA (batallas). Español llano: el usuario es médico, juega la batalla en horizontal en el móvil y
juzga por lo que ve. OBJETIVO: gobierno/specs/MURO.md. Lee sus «Reglas de toda sesión del muro» y cúmplelas.
TUS ESCENAS: E3, E9, E10, E13. TUS CRITERIOS: CA12, CA14, CA15, CA16, CA23. CONTENIDO: «La fila viva».
SKILLS: ministerio-batallas, ministerio-animacion, ministerio-combate.
AL ACABAR SE PUEDE JUGAR: marcha sin patinar, fila que no va en coro, 0 cruces con techo vacío, relevo al caer.
PRESUPUESTO: 3 M, tope 6 M. Solo con los movimientos que ya hay (D4): desfase, mezcla y variantes por código.
CIERRE: el de las Reglas.
```
```
Eres la sesión OB-P1v10d de AQVILA (batallas). Español llano: el usuario es médico, juega la batalla en horizontal en el móvil y
juzga por lo que ve. OBJETIVO: gobierno/specs/MURO.md. Lee sus «Reglas de toda sesión del muro» y cúmplelas.
TUS ESCENAS: E4, E5, E14. TUS CRITERIOS: CA13, CA24, CA17, CA18. CONTENIDO: «Las manos», «Yelmo corintio».
SKILLS: ministerio-batallas, ministerio-animacion, arte (bx_audit obligatorio para el yelmo), historia.
AL ACABAR SE PUEDE JUGAR: manos que empuñan, yelmos corintios, huida con tus hombres y vista de arriba limpia.
PRESUPUESTO: 3 M, tope 6 M. El yelmo, hecho por código, sin arte de fuera; licencia y crédito en el LICENSE.txt del muro.
CIERRE: el de las Reglas.
```
```
Eres la sesión OB-P1v10p de AQVILA (batallas). Español llano: el usuario es médico y juzga por lo que ve en el móvil.
OBJETIVO: gobierno/specs/MURO.md. Lee sus «Reglas de toda sesión del muro» y cúmplelas.
TUS ESCENAS: E11. TUS CRITERIOS: CA19, CA20. CONTENIDO: «Frases de pantalla» (página).
SKILLS: ministerio-batallas.
AL ACABAR SE PUEDE JUGAR: su página v9 (https://claude.ai/artifact/PPPhJLeBHpetKbjzPVS1um) con el 3D, los vídeos MUR-* y el contador.
PRESUPUESTO: 1 M, tope 2 M. Publica con gobierno/maquetas/muro/publica.mjs; NO le pidas nota: eso va tras el examen (D17).
CIERRE: el de las Reglas.
```
```
Eres la sesión OB-P1x de AQVILA (batallas): el EXAMEN del muro. No construyes ni arreglas nada. Español llano.
OBJETIVO: gobierno/specs/MURO.md. Lee SOLO «Rúbrica del examen», «Esto NO vale», «Ficha de lo que se tiene que ver», las escenas
E1–E14 y CA21 y CA26. NO leas partes ni el diagnóstico hasta haber puesto todas las notas.
PASO 0 (CA26): sin mirar nada nuevo, puntúa con la rúbrica los vídeos «antes» gobierno/capturas-tarea/OB-P1m-choque30-h.mp4 y
OB-P1m-duelo-h.mp4 (rama ob-p1-muro-hoplitas). Si tu conjunto no cae entre 6,0 y 7,0, para y avisa: tu vara no vale.
PASO 1: aplica la rúbrica al pie de la letra a las MUR-* y en vivo (gobierno/maquetas/muro/, duelo 10 paradas y 10 golpes, choque de
30 s de cerca, de cine y arriba, de pie y tumbado). Nota por apartado con su captura o segundo de vídeo; «no lo sé» si no lo viste.
Qué recuerdas sin mirar. Veredicto: pasa la puerta del 9 (CA21) o no, y qué apartados no llegan, con su segundo.
PRESUPUESTO: 1,5 M, tope 3 M. Parte gobierno/partes/<fecha>-OB-P1x.md; commit y push a ob-p1-muro-hoplitas; aviso al vigía 10
(session_01QiKC39aBtyzLm6FLtU7vN8). Si no pasa: el vigía aplica el freno 3 (no se le pide nota al usuario; se le pregunta P2).
```
```
Eres la sesión OB-P1v10e de AQVILA (batallas). SOLO si el usuario dijo «A» a P2 de gobierno/specs/MURO.md. Español llano.
OBJETIVO: gobierno/specs/MURO.md. Lee sus «Reglas de toda sesión del muro» y cúmplelas.
TUS ESCENAS: E7, E8, E13. TUS CRITERIOS: CA28. CONTENIDO: «La fila viva», «El duelo».
SKILLS: ministerio-animacion, arte (licencias, tools/mocap_cmu.py), historia.
AL ACABAR SE PUEDE JUGAR: el choque y el duelo con 4 movimientos nuevos de captura libre (empujar con el escudo, estocada con paso,
recular herido, caer hacia delante). Nada de Meshy. Ficha de cada clip en js/registro.js y licencia en el LICENSE.txt del muro.
PRESUPUESTO: 3 M, tope 6 M. CIERRE: el de las Reglas.
```
```
Eres la sesión OB-P1v10f de AQVILA (batallas). Español llano. OBJETIVO: gobierno/specs/MURO.md. Lee sus «Reglas de toda sesión del
muro» y el parte del examen OB-P1x (gobierno/partes/*-OB-P1x.md).
TUS CRITERIOS: CA29 y los CA de los apartados que el examen dejó por debajo de 9 (cita cada uno con su segundo).
AL ACABAR SE PUEDE JUGAR: los mismos planos que el examen señaló, ya arreglados, en vídeo que pasa CA25.
PRESUPUESTO: 3 M, tope 6 M. Ataca TODOS los apartados < 9, no solo el peor. CIERRE: el de las Reglas; luego el vigía abre
OB-P1x2 con el bloque de OB-P1x (cambia el nombre y añade CA29).
```

## Convergencia
**Tope: 29 M el tramo 1; 44 M con el tramo 2** · aviso al usuario al pasar el tope de una tarea, si un CA ⛩ queda ✘ tras dos intentos,
si el examen calibrado no llega a 9 o si su nota sube < 0,5.
| Vuelta | M gastados | CA cumplidos | Nota examen | Qué falta |
|---|---|---|---|---|
| 0 (v1–v9, antes de esta spec) | ≈ 45 (no cuenta contra este tope) | 3/28 (CA3, CA10, CA20 a medias) | 8,3 con la vara vieja; ≈ 6,8 con esta rúbrica · **su nota 6,5** | todo lo de «Lo que ya hay» con ◐ y los CA nuevos |
| OB-P1v10a (05/12) | 6,07 (tope 6) | +6: CA1, CA2, CA3, CA4, CA5, CA25 | examen corto 7,5 antes del arreglo de cámara | B, C, D, página v9, examen calibrado |
| OB-P1v10b (05/12) | 4,06 (tope 6) | +5: CA6, CA7, CA8, CA9, CA10 · CA11 ✘ (2/3 tiras; freno 2, pregunta P3) | examen corto: «Como su imagen» 7,5, «Mando y pantalla limpia» 8 | CA11 (P3), C, D, página v9, examen calibrado |
| OB-P1v10c (05/12) | ≈ 5,0 (tope 6) | +3: CA14, CA15, CA23 · CA12 ✘ (freno, P4) · CA16 ✘ en vertical | examen corto: «Se mueve como un hombre» 6, «Nada atraviesa» 7,5, «Guion» 6,5 | CA12 (P4), CA16 v, salto de tu hombre, D, página v9, examen calibrado |
| OB-P1v10d (05/12, relevo por gasto) | ≈ 5,9 (tope 6) | +1: CA13 · CA24 ◐ (manos ✔, aspis en el antebrazo ✘, 1 intento) · CA17, CA18 sin empezar | sin examen corto (gasto) | CA24 aspis (P5), CA17, CA18, MUR-14-manos otra toma, D, página v9, examen calibrado |

## Lista del vigía antes de abrir una sesión
- [ ] `node gobierno/analizar.mjs --spec gobierno/specs/MURO.md --estricto`: 0 CRÍTICO y 0 ALTO.
- [ ] Spec aclarada (D10, D17). P1 contestada o, si no, orden por defecto; P2 solo hace falta antes de OB-P1v10e.
- [ ] La tarea nombra sus escenas, sus CA (≤ 6) y sus capturas `MUR-*`.
- [ ] El encargo es el bloque de arriba, entero, sin añadidos que cambien el qué.
- [ ] La tarea anterior está subida a `ob-p1-muro-hoplitas` (van en serie).
- [ ] Presupuesto y tope escritos; la tarea anterior no dejó un ⛩ ✘ sin preguntar; ningún freno saltado.
- [ ] Nadie más toca a la vez `gobierno/maquetas/muro/`, `js/batalla/` ni `test/ob-p1-*`.

## Referencias
- Rama `ob-p1-muro-hoplitas`: partes `2026-11-30-OB-P1*.md`, `2026-12-01-OB-P1v6-relevo.md`, `-v7.md`, `-v8.md`, `2026-12-02-OB-P1v9.md`,
  `-OB-P1m.md`, exámenes `2026-11-30-OB-P1-examen*.md`, `2026-12-02-EX-OBP1d.md`, `-EX-OBP1e.md`; ficha `gobierno/aspecto/OB-P1.md`;
  capturas `gobierno/capturas-tarea/EX-OBP1e-*.jpg` y vídeos `OB-P1m-*.mp4` (vara de calibración).
- `gobierno/partes/2026-11-25-BT1-criticas-usuario.md` (sus palabras: «PS1», «muñeco», «sin Meshy»); `gobierno/partes/2026-12-04-OB-MURO.md`.
- `gobierno/specs/BATALLAS.md` (paso 1 → aquí), `gobierno/estudios/OB1-objetivo-final-batallas.md`, `gobierno/estudios/REF-batallas-referencias.md` (imágenes 1–3 de la falange, BT1).
- Sus imágenes objetivo: Google Drive, carpeta «AQVILA · Imágenes objetivo de las batallas (BT1, 26-11-2026)» (no se copian).
- Página «antes» (lo que puntuó con 6,5): https://claude.ai/artifact/PPPhJLeBHpetKbjzPVS1um (versión 8). Página de la spec del 04/12: https://claude.ai/artifact/Ho7FhThAs1cbL9EHsx7gKj.
