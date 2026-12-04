# Objetivo final · MURO · El muro de hoplitas, de cerca (cierre del paso 1 de las batallas)

<!-- Hecha con gobierno/plantillas/objetivo-final.md v2 por la sesión OB-MURO (04/12/2026), que no construye.
     Es el paso 1 de `specs/BATALLAS.md` (OB-P1), en detalle. Lo que diga esta spec sobre el muro manda sobre
     BATALLAS.md (CA1–CA12) y sobre la ficha `gobierno/aspecto/OB-P1.md`, que siguen como historia.
     Comprobar: node gobierno/analizar.mjs --spec gobierno/specs/MURO.md --estricto -->

**Plantilla**: objetivo-final v2
**Estado**: aclarada (D10: el usuario delega «con el resto de opciones piensa las cosas tú»; queda P1 sobre su propia nota)
**Ojo (04/12 ~21:15)**: el usuario puso **6,5** y pide llegar a **su 9** con encargo definitivo → esta spec la rehace OB-MURO9 antes de construir (bitácora).
**Sirve a**: `OBJETIVOS.md`, órgano Corazón: «se puede ganar por las armas; hay una sola batalla» (OB1, paso 1)
**Área**: batallas (con combate, animacion, graficos, arte y sonido; `MINISTERIOS.md` §4d)
**Rama base**: `ob-p1-muro-hoplitas` (vuelta 9 `b8c01dc` + página v8 `4fa65a80`) · **Creada**: 04/12/2026 · **Prefijo de capturas**: `MUR`
**Palabras de la bitácora**: muro, hoplitas, OB-P1, duelo, choque, chispas, contraluz
**Sustituye a**: la «vuelta 10 corta» de `specs/BATALLAS.md` (tarea OB-P1v10) y la nota 8,5 suelta de la ficha OB-P1 como forma de cerrar.

## Diagnóstico: por qué 9 vueltas no llegaron al 8,5
<!-- Sección propia de esta spec (pedida por el usuario el 04/12). Sale de los 11 partes del muro y de los 5 exámenes. -->
Notas de los exámenes ajenos: 6,5/7,0 (v4) → 7,5/7,0 (v5) → 7,5 (v7) → 8,0/7,0 (v8) → **8,3/8,0 (v9)**. Del usuario: **0,5** (v1) y
**6** (v5). Desde la v5 **no ha podido poner nota**: la v7 se le colgaba en «Formando el muro…» y la v8 (con vídeo) aún no la ha juzgado.
Gasto del muro hasta hoy ≈ 45 M (v1–v5 27,5; v6 1,75; v7 2,3; v8 5,5; v9 2,6; página 1,2; exámenes ≈ 3).

**Lo que falló en el método (se puede arreglar):**
1. **La nota era una media de 11 cosas sin anclas.** Nadie sabía qué hacía falta para un 8,5 en cada una. Cada vuelta atacaba «lo peor» del
   último examen y el resto quedaba quieto: la cosa 3 (pies) lleva **7,0 desde la v4 porque nunca hubo vídeo** («no juzgable en foto
   fija»); la cosa 9 (luz) lleva **8,0 desde la v6 porque el contraluz nunca se encargó**. Solo esas dos quitan 0,2 a la media: con ellas,
   el techo práctico era 8,3. **Arreglo**: rúbrica en la que el 8,5 de cada apartado = sus criterios cumplidos con su captura (abajo).
2. **Los pases a otros departamentos no se hicieron nunca.** Yelmo corintio de malla (pedido a Arte desde la v5), contraluz (a Gráficos
   desde la v5), caídos hacia el hueco (a Motor desde la v9), punta de la lanza en la medida (desde la v1). El muro lo hacía un director
   solo. **Arreglo**: cada pase es ahora un criterio con su tarea y su departamento.
3. **Lo que se mueve se juzgó en fotos.** Chispas, tirón, peso del golpe, pies y sonido: «no comprobado» en cuatro exámenes. **Arreglo**:
   vídeos `.mp4` con nombre y medidas automáticas (deslizamiento de pie, parón, tirón, color de la lanza).
4. **Lo que el usuario pidió y se perdió**: «referencia al lado» y «fluido en el móvil» (D6, 01/12) no se hicieron nunca. Sus imágenes
   están en su Drive y **se pueden leer desde las sesiones** (encontradas hoy: carpeta «AQVILA · Imágenes objetivo de las batallas»).
   **Arreglo**: tiras lado a lado (fuera del repositorio) y contador de imágenes por segundo en su página.
5. **Efectos que solo existían en el parte.** Chispas de la v9: «48 puntos aditivos» en el parte; en la imagen, seis cuadraditos amarillos
   que nadie ve (`EX-OBP1e-vivo-chispas.jpg`). Lanza «roja-naranja» en el parte; dorada en la imagen. **Arreglo**: cifra medida en píxeles.
6. **Sin freno por pendiente**: la nota sube +0,3 por vuelta y nadie paró a preguntar. **Arreglo**: freno escrito (abajo).
7. **Restos sin limpiar**: el techo de cruces aún guarda deuda vieja (`c30-19`, `c30-27`) aunque las cuatro pasadas dan 0; el rótulo de
   estado dice «Tu muro: firme · Argos: firme» (lo que BT1 prohibió).

**Lo que es techo de verdad (no se arregla con más vueltas):**
- Movimientos: solo los de captura libre que ya hay (CMU) y posturas por código; sin Meshy (D4). Caras de cine, imposibles.
- Aquí solo hay dibujo por software (0,6 imágenes/s): los vídeos se graban cuadro a cuadro y la fluidez solo se mide en su móvil.
- Cuerpo a cuerpo real, los escudos se tocan: los muros «se funden» también en la realidad. La separación se gana con **luz y color**
  (contraluz, bordes de bronce, polvo entre planos), no apartando a los hombres ni bajando el aspis (no es histórico en el empuje).

## Qué verá el jugador
**En una frase**: estás en la primera fila de tu muro de hoplitas, ves venir la lanza enemiga encendida, la paras con un chispazo de
bronce, lo ves abrirse y tu golpe pesa; arriba, su muro cede y huye contra el sol bajo.

### Pilares
- **P1 · El golpe se siente**: parar y golpear tienen respuesta en el cuerpo, la luz y el sonido · Se nota cuando: el examinador para sin mirar los botones y sonríe al chispazo · Gana a: la cantidad de soldados y de efectos alrededor.
- **P2 · Hombres, no muñecos**: cada hombre pisa, empuña y cae como un cuerpo con peso · Se nota cuando: en vídeo a velocidad real nada patina, salta ni atraviesa · Gana a: posturas vistosas que rompan los pies o los cruces.
- **P3 · Como su imagen 1**: sol bajo detrás de Argos, polvo dorado, bronce con borde de luz · Se nota cuando: la captura puesta al lado de su imagen 1 aguanta · Gana a: ver todos los detalles iluminados de frente.
- **P4 · Se lee sin explicar**: lo que pasa se entiende por los cuerpos y la luz, no por rótulos · Se nota cuando: quien no leyó el parte cuenta el guion de 30 s viéndolo una vez · Gana a: textos de estado, colores de videojuego y avisos.

### Escenas (el jugador minuto a minuto)
<!-- Todo en horizontal 844×390 salvo «-v» (vertical 390×844, para la página del móvil). URL de prueba de la maqueta
     `gobierno/maquetas/muro/`: `?choque30=1` (choque de 30 s), `&t=N` (congelado en el segundo N), `&vista=arriba|oficial`,
     `?momento=rojo|verde|duelo|…&vivo=1&manual=1` (duelo de cerca jugado a mano), `?silueta=1`. -->
| # | Cuándo | Qué se ve (palabras de pantalla) | Qué hace el jugador | Qué siente | Captura |
|---|---|---|---|---|---|
| E1 | Choque 0:00–0:07 (oficial y cine) | Dos muros al paso; el sol bajo y su halo detrás de Argos; cascos con borde de luz; polvo dorado | Mira | Calma tensa | `MUR-01-muros.jpg` |
| E2 | Choque 0:08–0:15 | «Escudo contra escudo»: el contacto se lee como una línea de bronce y luz entre azules y rojos | Mira o empuja | Peso | `MUR-02-contacto.jpg`, `MUR-02-contacto-v.jpg` |
| E3 | Choque 0:19 | «Caen los primeros»: dos o tres de Argos caen en el centro y se quedan | Mira | «Está pasando» | `MUR-03-caidos.jpg`, `MUR-03-caidos-v.jpg` |
| E4 | Choque 0:28 | «Se rompe y huye»: los de atrás de Argos corren; tus hombres en primer término, de espaldas | Mira | Victoria | `MUR-04-huida.jpg` |
| E5 | Choque 0:22 desde arriba | La línea de Argos se comba por su derecha; caídos entre los muros; azules y rojos sin mezclarse | Cambia a «Arriba» y vuelve | Control | `MUR-05-arriba.jpg` |
| E6 | Duelo 0:00–0:02 (oficial) | El rival arma la lanzada y su lanza se enciende roja-naranja; aro rojo en el suelo | Mantiene Escudo | Alerta | `MUR-06-rojo.jpg` |
| E7 | Duelo 0:02–0:03 | Para: chispazo de bronce en el borde del aspis, «clang»; el rival da medio paso atrás, pecho al aire | Suelta Escudo, va a Golpear | Premio | `MUR-07-parada.mp4`, `MUR-07-chispas.jpg` |
| E8 | Duelo 0:03–0:04 | Golpea: parón corto, el rival da un tirón atrás, golpe sordo | Golpea | Poder | `MUR-08-golpe.mp4` |
| E9 | Duelo, cuando cae tu hombre | Tu hombre cae; la cámara pasa al hombro del siguiente de la fila sin cortar | Sigue luchando | «Sigo dentro» | `MUR-09-relevo.mp4` |
| E10 | Marcha 0:00–0:10 (de lado, a ras de suelo) | Los pies pisan y se quedan; al pasar de andar a golpear no hay saltos | Mira | Peso de verdad | `MUR-10-marcha.mp4` |
| E11 | Su móvil | Abre la página: muro en 3D o, si falla, el vídeo; contador de imágenes por segundo si lo pide | Abre y juzga | «Por fin lo veo» | `MUR-11-pagina-v.jpg` |
| E12 | Examen | Tira: cada escena al lado de su imagen 1 o 2 (solo fuera del repositorio) | — (lo mira el examinador) | — | `MUR-12-tira-ref.jpg` (fuera del repositorio) |

## Decisiones del usuario
- **D1** (30/11, bitácora, a la v1): «se ve aún como muñecos, hay que mejorar los movimientos y hacerlos más reales… le doy un 0,5»; «Solo captura libre» → pies, peso y cruces se miden (CA12, CA14); movimientos solo de captura libre.
- **D2** (30/11, bitácora): «1A… esto sí es la 1.ª vez que veo muchos cambios a bien, así que vamos a mantener esto» (nota 6; faltan manos y lanzas que se atraviesan) → no se tira nada de lo hecho; cruces a 0 (CA14).
- **D3** (30/11, OB1 «2 A»): «El muro de hoplitas, porque estamos en Grecia» → la pieza es esta (todos los CA).
- **D4** (30/11, OB1 «6 A»): «Solo con los movimientos que ya hay […]. Techo realista: un 7 de 10 visto de cerca» → sin Meshy; techo honrado; P1 (CA22).
- **D5** (30/11, OB1 «3 A»): el mando de la maqueta 5 «vale tal cual. Es el mando final, desde arriba y desde el oficial» → CA10, CA15.
- **D6** (01/12, bitácora): «Quiero el muro de hoplitas más hondo, no más grande» (posturas clave, ritmo, silueta a 390 px, manos; referencia al lado, cruces 0 en cuatro pasadas, examen ajeno, fluido en móvil; un solo choque de 30 s) → CA8, CA11, CA14, CA19, CA21.
- **D7** (01/12, bitácora): «Llevamos mucho uso de fable. Hay que limitarlo» y, «1A 2B 3A 4A 5A», el muro sigue con Opus («que el choque cuente su guion, lanzas a la estocada, filas que empujan») → construye Opus; guion de 30 s (CA16, CA17).
- **D8** (02/12, bitácora, «1A»): vuelta 9 «solo para duelo de cerca, cámara (caídos y huida) y filas de detrás» → lo hecho se queda; CA3, CA16.
- **D9** (02/12 ~20:52, bitácora): «El 1 sigo sin valorarlo porque se me sigue quedando aquí pillada» → página que abre en su móvil, con vídeo (CA20).
- **D10** (04/12, bitácora): «No, el muro hoplitas tienes que hacer 2 cosas, 1) generar el promt perfecto para hacer la tarea con un éxito del 100% Y con el resto de opciones piensa la cosas tú con el promt perfecto» → esta spec; la nota sale de criterios (CA21).
- **D11** (04/12 ~21:00, relevo del vigía 8): «mañana quiero tener completadas las batallas y la politeia a las 8-10 de la mañana máximo» → el muro arranca en cuanto se cierre OB-MURO, no el lunes; tareas en serie, sin esperas (CA21).
- **D12** (19/11, `REF-batallas-referencias.md` §0): «construimos hasta que el [juego] sea muy parecido a aquellas referencias que os mando» → lado a lado con sus imágenes 1 y 2 (CA7, CA11).
- **D13** (18/11, bitácora): «puedo ser o el romano de la fila o el centurión de la unidad, por ejemplo si el centurión cae y le estaba controlando paso a ser otro soldado de la fila» → CA15.
- **D14** (24/11, bitácora, «5B»): no se relajan los jueces; ninguna vara de coste o de física sube su tope → CA13, CA14.
- **D15** (25/11, CLAUDE.md §7, «Sí, los seis»): nada de batalla se enseña sin examen de jugabilidad de una sesión que no lo construyó; Animación y Gráficos con juez de aspecto ≥ 8,5 → CA11, CA21.

## Lo que ya hay
| Pieza | Estado | Por qué (examen, captura) |
|---|---|---|
| Choque de 30 s con guion (`?choque30=1`): estocada por encima del hombro, caídos a los 19 s, comba, huida por detrás | ✔ se queda | EX-OBP1e: cosas 2, 6, 7 en 8,5 (`EX-OBP1e-c19.jpg`, `-c28.jpg`) |
| Cruces: 0 en cuatro pasadas (`test/ob-p1-atraviesa.test.mjs`) | ✔ se queda · ◐ bajar el techo a `{}` | EX-OBP1e; el techo aún guarda `c30-19`/`c30-27` |
| Duelo: rival «abierto» por el cuerpo, sin fantasma verde | ✔ se queda | `EX-OBP1e-m-verde.jpg` |
| Lanza del aviso | ◐ se arregla | Dorada, no roja (`EX-OBP1e-m-rojo.jpg`) |
| Chispas al parar | ◐ se arregla | Seis cuadraditos invisibles (`EX-OBP1e-vivo-chispas.jpg`) |
| Peso del golpe (parón, tirón, sonido) | ◐ sin comprobar | Nunca grabado en vídeo con sonido |
| Luz de tarde (sol a 11°, sombras largas) | ◐ se arregla | Cielo claro, sin contraluz (`EX-OBP1e-c09.jpg`) |
| Silueta en el contacto | ◐ se arregla | Mancha negra (`EX-OBP1e-sil-13.jpg`) |
| Filas de detrás (piel con volumen, grebas) | ✔ se queda | EX-OBP1e cosa 1: 8,0 |
| Yelmo de la 1.ª fila rival (cara pintada de bronce) | ◐ se arregla | Pase a Arte desde la v5, sin hacer |
| Rótulo de estado «Tu muro: firme · Argos: firme» | ✘ se quita | BT1 prohibió «firme»; P4 |
| Página v8 con vídeos de respaldo y vigilante de carga | ✔ se queda | OB-P1m; falta que él la abra |
| Vídeos `OB-P1m-choque30-{h,v}.mp4`, `OB-P1m-duelo-{h,v}.mp4` | ✔ se quedan como «antes» | OB-P1m |

## Techo honrado
| Riesgo | Techo con lo que hay | Prueba temprana | Si sale mal |
|---|---|---|---|
| Nota de conjunto 8,5 | Con los CA de abajo cumplidos, ≈ 8,6–8,8 (apartados 1, 3 y 6 hasta 8,5; los demás 9). No más de 9: caras y movimientos de cine no caben | La rúbrica aplicada a la v9 da 8,1 (EX-OBP1e: 8,3) | Si un apartado no llega con sus CA, se para y se pregunta (freno) |
| Su propia nota | OB1 (D4) aprobó «un 7 de 10 de cerca»; él dio 6 a la v5 | Su nota de la v8 en vídeo, si llega antes | P1 decide qué nota suya cierra |
| Pies (cosa 3) | Captura CMU con pies atados a la zancada: ≤ 3 cm es alcanzable; sin captura nueva, no mejor | Medida automática en OB-P1v10c, día 1 | Se baja la velocidad de marcha antes que meter movimientos nuevos |
| Contraluz y silueta | Sol bajo + halo + bordes de luz con el render de three.js del móvil | Captura de E1 al lado de su imagen 1 a mitad de OB-P1v10b | Más polvo entre planos y bronce más claro; nunca apartar a los hombres |
| Yelmo corintio de malla propio | Malla hecha por código o modelada, ≤ 600 triángulos, sin arte de fuera | `bx_audit` y `arte.mjs` el primer día de OB-P1v10c | Se queda el pintado y el apartado 1 en 8,0 (se dice) |
| Fluidez en su móvil | Sin cifras: aquí no hay GPU | Contador en su página (CA19) | Menos hombres en nivel fino (de 40 a 24) |
| Plazo (D11: «a las 8-10») | 4 sesiones en serie de ≈ 1,5–2 h + examen: no cabe en una noche con un constructor de navegador a la vez | — | Se dice al usuario; se enseña lo hecho tarea a tarea en su página |

## Ficha de lo que se tiene que ver
1. La lanza que viene se enciende roja-naranja, no dorada.
2. Al parar, un chispazo de bronce en el borde del aspis que se ve en una foto del móvil, con su «clang».
3. Al golpear, el rival se va hacia atrás de un tirón y suena el golpe; todo en vídeo.
4. Si tu hombre cae, sigues en el siguiente de la fila sin cortar.
5. El sol está bajo, detrás de Argos, como en su imagen 1; los cascos llevan un borde de luz.
6. En el contacto se ve dónde acaba tu muro y empieza el suyo, también en vertical.
7. Ningún rótulo de estado («firme»); nada cortado en vertical.
8. Los pies pisan sin patinar, en vídeo a velocidad real.
9. La 1.ª fila de Argos lleva yelmo corintio de bronce con forma, no cara pintada.
10. Nada atraviesa nada; caen, cede y huyen como hoy (eso ya vale).
11. Desde arriba, azules y rojos no se mezclan y se ve la comba.
12. Se abre en su móvil y él pone su nota.

## Criterios de aceptación
<!-- ⛩ = puerta (si falla, no pasa aunque la nota dé). Capturas a 2× (deviceScaleFactor 2), JPEG ≥ 85, en
     gobierno/capturas-tarea/; vídeos .mp4 H.264 de ≤ 15 s a 25 imágenes/s y velocidad real, con sonido si el CA lo pide.
     «Medida» = un número que saca un programa de la maqueta (`window.__muro`) o de la captura; el constructor decide cómo. -->
### A · El duelo se siente (OB-P1v10a)
- **CA1** ⛩ (de D8, D10) · Dado el duelo `?momento=rojo&vivo=1&manual=1` · Cuando el rival arma la lanzada · Entonces su lanza (asta y punta) brilla roja-naranja y el resto de su cuerpo conserva sus colores · Cifra: tono medio de los píxeles encendidos 0–30°, saturación ≥ 0,6, ≥ 150 píxeles a 844×390 · Captura: `MUR-06-rojo.jpg` · Se comprueba: medida automática del color sobre la captura + examen.
- **CA2** ⛩ (de D10) · Dado el duelo jugado a mano · Cuando para a tiempo con Escudo · Entonces salta un chispazo de bronce en el borde del aspis, con destello · Cifra: ≥ 12 chispas de ≥ 3 px y redondas, destello de ≥ 20 px, visibles 0,15–0,35 s (≥ 4 cuadros a 25/s), en 10 de 10 paradas · Captura: `MUR-07-chispas.jpg`, `MUR-07-parada.mp4` · Se comprueba: medida automática en el cuadro de la parada + vídeo.
- **CA3** (de D8) · Dado el duelo · Cuando para a tiempo · Entonces el rival queda abierto por el cuerpo (medio paso atrás, aspis de canto, pecho al aire) el tiempo justo para golpear · Cifra: ventana abierta 0,6–1,2 s; 0 tintes de cuerpo entero · Captura: `MUR-07-parada.mp4` · Se comprueba: medida en `__muro` + vídeo.
- **CA4** ⛩ (de D1, D10) · Dado el rival abierto · Cuando su golpe hiere · Entonces pesa: la imagen se para un instante y el rival da un tirón atrás · Cifra: parón 60–120 ms; tirón ≥ 0,2 m en ≤ 0,15 s · Captura: `MUR-08-golpe.mp4` · Se comprueba: medida en `__muro` + vídeo a velocidad real.
- **CA5** (de D1) · Dado el duelo con sonido · Cuando para y cuando hiere · Entonces suena bronce al parar y golpe sordo al herir, a la vez que la imagen · Cifra: 1 sonido por parada y por herida en 10 de 10; desfase ≤ 0,1 s · Captura: `MUR-08-golpe.mp4` (con sonido) · Se comprueba: registro de sonidos en `__muro` + vídeo con sonido.

### B · Como su imagen (OB-P1v10b)
- **CA6** (de D5, D12) · Dado el choque `?choque30=1` · Cuando se mira de cerca y de cine · Entonces la pantalla solo lleva el objetivo y el rótulo del guion, sin estados de máquina · Cifra: 0 textos «firme», «entero» o parecidos; rótulo del guion en 1 línea; 0 textos cortados a 390 px · Captura: `MUR-02-contacto-v.jpg` · Se comprueba: prueba de cajas en el navegador (cada rótulo cabe en su caja) + captura.
- **CA7** ⛩ (de D12, D6) · Dado el choque, segundos 3 y 9 · Cuando se mira en horizontal · Entonces el sol bajo y su halo están detrás de Argos, dentro del plano, y los cascos y bordes de escudo de Argos llevan borde de luz · Cifra: sol a ≤ 15° de altura dentro del encuadre; cielo del lado de Argos ≥ 1,3× más claro que el lado contrario; ≥ 50 % de cascos de su 1.ª fila con borde iluminado · Captura: `MUR-01-muros.jpg` · Se comprueba: medida de luminancia sobre la captura + juez de aspecto + tira con su imagen 1.
- **CA8** ⛩ (de D6) · Dado el contacto, segundos 9 y 13 · Cuando se mira a 390 px en vertical y en horizontal · Entonces se ve dónde acaba un muro y empieza el otro, por luz, color y bronce, sin separar a los hombres · Cifra: en 7 de 8 columnas la línea de contacto se marca sin dudar; 0 hombres movidos para lograrlo (cruces y posiciones iguales que la v9) · Captura: `MUR-02-contacto.jpg`, `MUR-02-contacto-v.jpg` · Se comprueba: examen con la rejilla de 8 columnas + `test/ob-p1-muro.test.mjs`.
- **CA9** (de D7) · Dado el choque, segundos 13 y 19 · Cuando sube el polvo · Entonces separa planos y no tapa a la 1.ª fila ni a los caídos · Cifra: ≥ 70 % de la 1.ª fila de cada bando visible en `MUR-02` y 100 % de los caídos en `MUR-03` · Captura: `MUR-03-caidos.jpg` · Se comprueba: examen.
- **CA10** (de D5) · Dado el duelo y el choque · Cuando el jugador mira los botones · Entonces el mando de la maqueta 5 sigue igual: pulgar izquierdo, Escudo, Falange y Golpear a la derecha, nada en el centro · Cifra: ≤ 3 botones a la derecha; 0 elementos en el tercio central · Captura: `MUR-06-rojo.jpg` · Se comprueba: prueba de cajas + captura.
- **CA11** ⛩ (de D12, D15) · Dado las escenas E1, E2 y E6 · Cuando se ponen al lado de sus imágenes 1 y 2 (bajadas de su Drive a una carpeta temporal, nunca al repositorio) · Entonces aguantan la comparación en luz, polvo, estocada y bronce · Cifra: juez de aspecto `OB-P1` ≥ 8,5 y 3 de 3 tiras «aguanta» del examinador · Captura: `MUR-12-tira-ref.jpg` (fuera del repositorio) · Se comprueba: `node gobierno/juez-aspecto.mjs OB-P1` + examen.

### C · Hombres, no muñecos (OB-P1v10c)
- **CA12** ⛩ (de D1, D6) · Dado la marcha y el paso de andar a golpear de los 24 hombres más cercanos · Cuando se graban 10 s · Entonces los pies apoyados no patinan y la postura no salta · Cifra: deslizamiento del pie apoyado ≤ 3 cm por paso; 0 saltos de > 15 cm o > 0,15 rad entre dos cuadros · Captura: `MUR-10-marcha.mp4` · Se comprueba: medida automática nueva en `test/` + vídeo.
- **CA13** (de D14, D3) · Dado la 1.ª fila de Argos y los 40 más cercanos · Cuando se mira de cerca · Entonces llevan yelmo corintio de bronce con forma (carrilleras, nasal, cimera), no cara pintada · Cifra: 100 % de los cercanos; ≤ 600 triángulos por yelmo; `arte.mjs` APTO sin subir el tope · Captura: `MUR-07-chispas.jpg` · Se comprueba: `bx_audit` leído (skill `arte`) + `node gobierno/arte.mjs` + captura.
- **CA14** ⛩ (de D2, D6, D14) · Dado todo lo anterior · Cuando se cuentan cruces en los 7 momentos y en el choque de 30 s · Entonces nada atraviesa nada · Cifra: 0 cruces en 4 de 4 pasadas; techo `test/ob-p1-atraviesa.techo.json` = `{}` · Captura: — · Se comprueba: `node test/ob-p1-atraviesa.test.mjs` cuatro veces.
- **CA15** (de D13, D5) · Dado el duelo jugado a mano · Cuando tu hombre cae · Entonces pasas al siguiente de la fila sin cortar ni recargar · Cifra: cambio en ≤ 1 s; 0 recargas; sigues con Escudo y Golpear · Captura: `MUR-09-relevo.mp4` · Se comprueba: prueba de navegador + vídeo.
- **CA16** (de D7, D8) · Dado el choque, segundo 19 · Cuando se mira en horizontal y en vertical · Entonces se ven caer 2–3 de Argos en el centro, de formas distintas, y se quedan · Cifra: ≥ 2 caídos legibles en las dos tomas; ≥ 3 formas de caer en el choque · Captura: `MUR-03-caidos.jpg`, `MUR-03-caidos-v.jpg` · Se comprueba: examen + recuento en `__muro`.

### D · Arriba, huida y entrega (OB-P1v10d)
- **CA17** (de D7) · Dado el choque, segundo 28 · Cuando se mira de cine · Entonces los de atrás de Argos corren y tus hombres salen en primer término · Cifra: ≥ 10 de tus hombres en el plano; ≥ 8 de Argos corriendo · Captura: `MUR-04-huida.jpg` · Se comprueba: recuento en `__muro` + examen.
- **CA18** (de D5) · Dado el choque, segundo 22, `&vista=arriba` · Cuando se mira desde arriba · Entonces azules y rojos no se mezclan, la línea de Argos se comba por su derecha y los caídos se ven entre los muros · Cifra: comba ≥ 2 m; 0 hombres de un color dentro del otro bloque; ≥ 3 caídos visibles · Captura: `MUR-05-arriba.jpg` · Se comprueba: medida en `__muro` + captura.
- **CA19** (de D6) · Dado su página con `?fps=1` · Cuando él la abre en su móvil · Entonces ve en una esquina cuántas imágenes por segundo da · Cifra: contador visible y legible; el usuario dice la cifra (≥ 30 es «fluido») · Captura: `MUR-11-pagina-v.jpg` · Se comprueba: el usuario.
- **CA20** ⛩ (de D9) · Dado la página del usuario (versión 9) · Cuando se abre en un Pixel 5 emulado desde una ruta honda · Entonces carga el muro y ofrece los vídeos `MUR-*.mp4` · Cifra: ≤ 10 s; 0 `<base href>`; 0 errores de consola · Captura: `MUR-11-pagina-v.jpg` · Se comprueba: Playwright con dispositivo Pixel 5.

### E · Examen y su nota (OB-P1x)
- **CA21** ⛩ (de D10, D15, D11) · Dado OB-P1v10a–d cerradas · Cuando una sesión que no construyó juega en vivo, ve los vídeos y aplica la rúbrica de abajo · Entonces pasa · Cifra: conjunto ≥ 8,5; duelo ≥ 8,5; ningún apartado < 8; 0 puertas falladas · Captura: — · Se comprueba: parte del examen con nota por apartado y su captura.
- **CA22** (de D4, D9) · Dado el examen aprobado · Cuando el usuario ve la página en su móvil · Entonces pone su nota · Cifra: su nota apuntada en la spec; cierra según P1 · Captura: — · Se comprueba: el usuario.

## Esto NO vale
- ✘ Un efecto que solo existe en el parte: «48 chispas aditivas» que en la foto son seis cuadraditos (`EX-OBP1e-vivo-chispas.jpg`). (protege CA2)
- ✘ La lanza del aviso dorada, «mágica» (`EX-OBP1e-m-rojo.jpg`), o cualquier tinte de cuerpo entero, o el «fantasma verde» (EX-OBP1d). (CA1, CA3)
- ✘ Juzgar peso, tirón, pies o sonido en fotos congeladas: «no comprobado» cuatro exámenes seguidos. Sin vídeo, ese CA cuenta ✘. (CA4, CA5, CA12)
- ✘ Cielo azul claro de mediodía con el sol a la espalda de la cámara (`EX-OBP1e-c09.jpg`). (CA7)
- ✘ Los dos muros como una mancha en el contacto (`EX-OBP1e-sil-13.jpg`); y tampoco «arreglarlo» apartando a los hombres, estirando la 1.ª fila (probado en la v9 y quitado: falsea la estatura) o bajando el aspis en pleno empuje. (CA8)
- ✘ «Tu hombre: entero · Tu muro: firme · Argos: firme» en lo alto, o «Argos: cede ter…» cortado en vertical. (CA6)
- ✘ Polvo que tapa lo que el rótulo anuncia («Caen los primeros» sin caídos a la vista, v8). (CA9, CA16)
- ✘ Un plano de huida casi cenital en el que tus hombres no salen (`EX-OBP1e-c28.jpg`). (CA17)
- ✘ Subir un techo de cruces o de peso para que pase (D14), o dejar en el techo deuda que ya es 0. (CA13, CA14)
- ✘ Una página que en su móvil se queda en «Formando el muro…» (OB-P1m). (CA20)
- ✘ Una vuelta que arregla «lo peor del último examen» y no toca los apartados que siguen en 7–8 sin trabajar (cosas 3 y 9, v4–v9). (CA12, CA7)
- ✘ Copiar sus imágenes de referencia al repositorio o a una página publicada: son de juegos comerciales. (CA11)

## Contenido escrito
### Guion del choque de 30 s (ya construido; no se cambia)
- 0–8 s: los dos muros avanzan al paso, el polvo sube. Rótulo «0:0N · Avanzan».
- 8–15 s: choque, «Escudo contra escudo»; estocadas por encima del hombro; la línea se comba por donde es débil.
- 16–23 s: «Caen los primeros»: la cámara baja por el flanco al centro de los caídos; el polvo se asienta.
- 24–30 s: «Se rompe y huye»: la huida empieza por detrás; tu muro se para y no persigue lejos.
- **Fuente**: Tucídides 5.71 y 5.73 (deriva a la derecha; no se persigue lejos); Jenofonte, *Helénicas* 4.3.19 (Coronea: escudos contra
  escudos, empujan, matan, mueren); Tirteo fr. 11 (pie junto a pie, escudo contra escudo); Hanson, *The Western Way of War* (1989).
  **Dictamen**: empuje, comba y huida por detrás, histórico; la duración de 30 s y el guion por segundos, licencia de juego.
### El duelo
- Aviso en rojo-naranja de la lanza que viene; chispa al parar bronce contra bronce; el rival «abierto».
- **Fuente**: Exequias, ánfora BM B210 (lanzada armada por encima del hombro); aspis de bronce sobre madera, 0,9 m (Schwartz,
  *Reinstating the Hoplite*, 2009). **Dictamen**: la chispa al chocar bronce, probable (el bronce sobre bronce da chispa poca y corta:
  la que se ve es más grande de lo real, **licencia de juego** para que se lea); el color del aviso y la ventana «abierta», licencia de juego.
### Yelmo corintio
- Bronce batido de una pieza: carrilleras largas, nasal, ojos almendrados, cimera de crin opcional (blanca, negra o ninguna, como hoy).
- **Fuente**: yelmos corintios de Olimpia (s. VI–V a.C.); Snodgrass, *Early Greek Armour and Weapons* (1964). **Dictamen**: histórico.
### Frases de pantalla (tal cual)
- Arriba: «Haz huir a los hoplitas de Argos». Guion: «0:09 · Escudo contra escudo», «0:19 · Caen los primeros», «0:28 · Se rompe y huye».
- Botones: «Escudo» (debajo, pequeño, «mantén»), «Falange», «Golpear», «Arriba» / «Cerca».

## Vara de aspecto (antes de enseñar nada)
- [ ] Capturas a 2× (deviceScaleFactor 2), JPEG ≥ 85, en horizontal 844×390 y, las «-v», en vertical 390×844.
- [ ] Nítidas al 100 %: bronce, bordes del aspis, chispas; ni manchas ni bandas.
- [ ] Puestas al lado de sus imágenes 1 y 2 (bajadas de su Drive a la carpeta temporal de la sesión; nunca al repositorio).
- [ ] Nada tapado ni cortado (polvo, rótulos, botones) en lo que el guion anuncia.
- [ ] Duelo, pies, peso y sonido en vídeo `.mp4` de ≤ 15 s a velocidad real, no en foto.
- [ ] La página abre en Pixel 5 emulado a ruta honda en ≤ 10 s, sin `<base href>`.
- [ ] `node gobierno/juez-aspecto.mjs OB-P1` ≥ 8,5.

## Rúbrica del examen
<!-- Para una sesión que NO construyó: (1) mira capturas y vídeos MUR-* ANTES de leer partes; (2) juega en vivo el duelo
     (`?momento=rojo&vivo=1&manual=1`, 10 paradas y 10 golpes) y ve el choque de 30 s entero de cerca, de cine y arriba, en
     horizontal y vertical; (3) apunta cada duda con su segundo; (4) nota por apartado con la captura o vídeo que la prueba, o
     «no lo sé»; (5) al final escribe qué recuerda sin mirar.
     REGLA DEL 8,5 (lo que faltaba en 9 vueltas): un apartado con TODOS sus CA ✔ (con su captura o vídeo) y ninguno de sus «Esto NO
     vale» a la vista vale 8,5. Para bajarlo hay que señalar un «Esto NO vale» o un CA ✘ con su captura y segundo. Para subirlo a 9–10,
     lo de la columna 10. Conjunto = media de los 8 apartados. Pasa con conjunto ≥ 8,5, «El duelo» ≥ 8,5, ningún apartado < 8 y
     ninguna puerta ⛩ fallada. Un 8 o más sin captura no cuenta. Prueba previa: la rúbrica aplicada a la v9 da 8,1 (8,0+8,0+7,0+8,5+8,5+8,0+8,5+8,0)/8; EX-OBP1e dio 8,3. -->
| Apartado | 4 (roto) | 6 (flojo) | 8 (vale) | 10 (lo soñado) | Prueba |
|---|---|---|---|---|---|
| **El hombre de cerca** (P2) | Muñecos rosados; lanzas que vuelan (v1, 0,5 del usuario) | Bronce delante, masa rosada e igual detrás (v4–v5) | Filas de detrás con volumen y grebas; cara del rival pintada de bronce (v9: 8,0) | Yelmo corintio con forma, cada hombre distinto; el examinador no piensa en «modelos» | CA13; `MUR-07-chispas.jpg` |
| **El duelo** (P1) | Tinte de cuerpo entero; no se sabe cuándo parar (v4: 6,5) | Fantasma verde; parar no da premio (v5–v8: 7,0) | Abierto por el cuerpo; lanza dorada; chispas invisibles; peso sin ver (v9: 8,0) | Para sin mirar botones; chispazo y tirón le hacen repetir | CA1–CA5; `MUR-06`, `MUR-07`, `MUR-08` |
| **Se mueve como un hombre** (P2) | Saltos de postura y pies que patinan a la vista | «No juzgable en foto» (v4–v9: 7,0) | Vídeo sin patinar; relevo al caer | A velocidad real parece captura de un actor | CA12, CA15; `MUR-10`, `MUR-09` |
| **Nada atraviesa** (P2) | Dos masas que se atraviesan (v4) | Cruces medidos bajo techo, alguno a la vista (v5: 7,5) | 1 cruce medido, ninguno visible (v8: 8,0) | 0 en cuatro pasadas y techo `{}`; ni de cerca se ve nada | CA14 |
| **El choque cuenta su guion** (P4) | Nadie cae en 30 s (v7) | Caídos tapados por polvo; huida en el borde (v8) | Caídos a los 19 s, huida por detrás (v9: 8,5) | Se ve quién cede antes del rótulo; tus hombres en la huida | CA9, CA16, CA17 |
| **Como su imagen** (P3) | Franja roja, velo, cielo plano | Luz de mediodía, cielo azul (v4–v5: 7,5) | Sol bajo y sombras largas, cielo claro; contacto en mancha (v9: 8,0) | Al lado de su imagen 1 parece de la misma familia | CA7, CA8, CA11 |
| **Mando y pantalla limpia** (P4) | Seis botones, rótulos sobre el campo (BT1) | Rótulos de estado arriba y cortados en vertical (v5) | Mando de la maqueta 5, nada en el centro (v4–v9: 8,5) | Sin un solo texto que sobre | CA6, CA10 |
| **Desde arriba** (P4) | No se ve quién cede | Figuritas; quién cede solo por el texto (v4: 7,0) | Se ve la comba desde el s. 22 (v8–v9: 8,0) | Azul y rojo limpios, caídos y comba como en un mapa | CA18; `MUR-05-arriba.jpg` |

## Fuera de esta tarea
Varios bloques, mando de batalla, tropas de tiro (paso 2, `specs/BATALLAS.md` OB-P2a–f); Roma, sarisas, elefantes (paso 3);
movimientos nuevos de captura o de Meshy (D4); caras de cine; llevar el muro al juego (D1 de BATALLAS: no antes de OB-P3i);
llevar la tarde a `js/gfx/campo-mando.js` (pase a Gráficos para el paso 2).

## Por aclarar
- [POR ACLARAR] P1: Cuando el muro pase sus criterios y el examen ajeno dé ≥ 8,5, ¿qué nota tuya lo cierra? (A) La que pongas viendo
  los vídeos y el 3D en tu móvil, si es 7 o más: es el techo «de cerca» que aprobaste en OB1, y se pasa al paso 2 [recomendado] ·
  (B) Solo con tu 8,5; si das menos, otra vuelta con lo que digas. Por qué: es la única puerta que no depende de una medida; con (B)
  puede haber más vueltas. Mirar: https://claude.ai/artifact/PPPhJLeBHpetKbjzPVS1um (vídeos «antes») y la página de OB-MURO: https://claude.ai/artifact/Ho7FhThAs1cbL9EHsx7gKj

## Plan y presupuesto
<!-- Medido: construcción del muro v7 2,3 M, v8 5,5 M (en 4 mitades), v9 2,6 M (director + 3 constructores); examen 0,5–1 M;
     página 1,2 M. Por eso 3 M por tarea y ≤ 5 CA cada una. -->
| Tramo | Sesiones | M (medido) | Tope |
|---|---|---|---|
| OB-P1v10a · El duelo se siente | 1 | 3 | 6 |
| OB-P1v10b · Como su imagen | 1 | 3 | 6 |
| OB-P1v10c · Hombres, no muñecos | 1 | 3 | 6 |
| OB-P1v10d · Arriba, huida y página | 1 | 2 | 4 |
| OB-P1x · Examen ajeno | 1 | 1 | 2 |
| **Total** | **5** | **12** | **24** |
Frenos: (1) `gasto.mjs` a mitad de cada sesión; > 60 % con < la mitad de sus CA = recortar y decirlo. (2) Al 100 % del presupuesto,
parte de relevo o aviso; nunca pasar el tope sin «sí» del usuario. (3) **Por criterios**: si al cerrar una tarea un CA ⛩ suyo sigue ✘
tras dos intentos con medida, se para y se pregunta (no se da otra vuelta a ciegas). (4) Si el examen OB-P1x no llega a 8,5, no hay
vuelta 11 sin el «sí» del usuario con la lista de CA ✘ delante.

## Tareas
<!-- En serie (un constructor con navegador a la vez, regla de la casa). Cada una deja su parte visible en la página del
     usuario (versión 9.a, 9.b…), así él ve el avance tarea a tarea aunque no esté todo. -->
| Tarea | Qué se puede jugar al acabar | Escenas | Cumple | Capturas | M |
|---|---|---|---|---|---|
| OB-P1v10a | El duelo de cerca con lanza roja, chispazo que se ve, tirón y sonido | E6, E7, E8 | CA1, CA2, CA3, CA4, CA5 (D1, D8, D10) | `MUR-06-rojo.jpg`, `MUR-07-chispas.jpg`, `MUR-07-parada.mp4`, `MUR-08-golpe.mp4` | 3 |
| OB-P1v10b | El choque de 30 s a contraluz, con el contacto legible y la pantalla limpia | E1, E2, E12 | CA6, CA7, CA8, CA9, CA10, CA11 (D5, D6, D7, D12, D15) | `MUR-01-muros.jpg`, `MUR-02-contacto.jpg`, `MUR-02-contacto-v.jpg`, `MUR-03-caidos.jpg`, `MUR-12-tira-ref.jpg` | 3 |
| OB-P1v10c | Marcha sin patinar, yelmos corintios, 0 cruces con techo vacío, relevo al caer | E3, E9, E10 | CA12, CA13, CA14, CA15, CA16 (D1, D2, D3, D13, D14) | `MUR-10-marcha.mp4`, `MUR-09-relevo.mp4`, `MUR-03-caidos-v.jpg` | 3 |
| OB-P1v10d | Huida con tus hombres en el plano, vista de arriba limpia y su página v9 con vídeos y contador | E4, E5, E11 | CA17, CA18, CA19, CA20 (D5, D6, D7, D9) | `MUR-04-huida.jpg`, `MUR-05-arriba.jpg`, `MUR-11-pagina-v.jpg` | 2 |
| OB-P1x | Examen ajeno en vivo y en vídeo con la rúbrica; luego su nota en el móvil | E1–E12 | CA21, CA22 (D4, D9, D10, D11, D15) | todas las `MUR-*` | 1 |

## Hecho quiere decir
1. Sus CA ✔, cada uno con su captura o vídeo `MUR-*` nombrado o la salida del comando pegada en el parte.
2. Sus escenas se abren directas con su URL de prueba, en horizontal y vertical, sin errores de consola.
3. Examen corto de sus escenas por el agente `verificador` (que no construyó), con vídeo de lo que se mueve (≤ 0,3 M).
4. Vara de aspecto con sus siete síes. `node test/ob-p1-muro.test.mjs` y `node test/ob-p1-atraviesa.test.mjs` BIEN;
   `node gobierno/juez-area.mjs batallas` APTO; `node gobierno/arte.mjs` APTO; ningún techo sube (D14).
5. La página del usuario al día (`gobierno/maquetas/muro/publica.mjs`, sin `<base href>`), con un «Qué cambió» de 3 líneas y sus `MUR-*.mp4`.
6. Lo nuevo que dijo el usuario, copiado como D ese día. Gasto medido en el parte, fila en «Convergencia», aviso al vigía.

## Encargo para cada sesión constructora
```
Eres la sesión <OB-P1v10a|b|c|d> de AQVILA (batallas). Español llano: el usuario es médico, juega la batalla en horizontal en el
móvil y juzga por lo que ve.
OBJETIVO: gobierno/specs/MURO.md. Lee SOLO: «Diagnóstico», «Qué verá el jugador» (frase, pilares y tus escenas <E…>), tus criterios
<CA…>, los «Esto NO vale» que los protegen, «Contenido escrito», «Vara de aspecto», «Rúbrica» (regla del 8,5), «Hecho quiere decir»
y tu fila de «Tareas». Más CLAUDE.md y los partes de la rama que cite tu fila si los necesitas. No le pidas al usuario que repita nada.
Skills: ministerio-batallas y las del departamento que toques (ministerio-combate, ministerio-animacion, ministerio-graficos,
arte con bx_audit obligatorio para el yelmo, sonido, historia para cualquier texto de época).
RAMA: ob-p1-muro-hoplitas, desde su punta (git pull antes de empezar: la tarea anterior acaba de subir).
AL ACABAR SE PUEDE JUGAR: <columna «Qué se puede jugar» de tu fila>.
CÓMO: tú decides el cómo; el qué y el porqué están en la spec. Diriges (Opus) con un constructor a la vez con navegador; encargos
de ≤ 30 pasos. Cada cifra de tus CA se MIDE con un programa (window.__muro o sobre la captura), no a ojo, y lo que se mueve va
en vídeo .mp4 a velocidad real (graba-respaldo.mjs ya graba cuadro a cuadro). Si un criterio choca con lo que ves, no lo cambies:
pregúntalo en el parte. Si el usuario te dice algo nuevo, cópialo como D en la spec ese día.
REFERENCIA AL LADO: sus imágenes 1 y 2 están en su Google Drive, carpeta «AQVILA · Imágenes objetivo de las batallas (BT1,
26-11-2026)» (ids 1o-wxLTocteouZR1Sx_2wprFyhj7Hds-y y 14qIx9RDM14MQJ0051Cg4LQ_1QwTfID06). Bájalas solo a tu carpeta temporal; nunca
al repositorio ni a una página publicada (son de un juego comercial).
PRUEBAS: node test/ob-p1-muro.test.mjs; node test/ob-p1-atraviesa.test.mjs (techo que solo baja); node gobierno/juez-aspecto.mjs
OB-P1; node gobierno/arte.mjs; capturas MUR-NN a 2× y vídeos ≤ 15 s en gobierno/capturas-tarea/; examen corto del verificador
en vivo; node gobierno/juez-area.mjs batallas al final.
GASTO: presupuesto <3|2> M, tope el doble. gasto.mjs a mitad; si llevas > 60 % con < la mitad de tus CA, recorta y dilo. Si un CA
⛩ sigue ✘ tras dos intentos medidos, para y pregunta. Al acercarte al 45 % de contexto, parte de relevo y para.
NO TOCAS: Politeia, tablero, bitácora, lista.json, areas.json, main; js/ui.js, js/game.js, js/data.js, js/registro.js, sw.js,
index.html. Nada del muro entra al juego (D1 de BATALLAS). Sin PR. No abres sesiones.
CIERRE: «Hecho quiere decir» entero; página del usuario al día; parte gobierno/partes/<fecha>-<TAREA>.md (CA ✔/✘ con su captura o
medida, nota del examen corto por apartado de la rúbrica, gasto, ≤ 2 preguntas (A)/(B) con imagen); fila en «Convergencia» de
MURO.md; commit y push a ob-p1-muro-hoplitas; aviso al vigía 8 (session_01QiKC38mVzvLP4U6YLws1Hr) con send_message.
```
Para **OB-P1x** (examen) se usa el mismo bloque cambiando «CÓMO» por: «No construyes ni arreglas nada. Aplicas la «Rúbrica del
examen» al pie de la letra (regla del 8,5), juegas en vivo y miras los vídeos antes de leer partes; das nota por apartado con su
captura; dices qué recuerdas sin mirar. Presupuesto 1 M, tope 2.»

## Convergencia
**Tope: 24 M** · aviso al usuario al pasar el tope de una tarea, si un CA ⛩ queda ✘ tras dos intentos o si el examen no llega a 8,5.
| Vuelta | M gastados | CA cumplidos | Nota examen | Qué falta |
|---|---|---|---|---|
| 0 (v1–v9, antes de esta spec) | ≈ 45 (no cuenta contra este tope) | 3/22 (CA3, CA10, CA20 a medias: página v8 sin ver por él) | 8,3 · duelo 8,0 (EX-OBP1e) | todo lo de abajo de «Lo que ya hay» con ◐ |

## Lista del vigía antes de abrir una sesión
- [ ] `node gobierno/analizar.mjs --spec gobierno/specs/MURO.md --estricto`: 0 CRÍTICO y 0 ALTO.
- [ ] Spec aclarada (D10); P1 contestada o, si no, se sigue y P1 solo decide el cierre.
- [ ] La tarea nombra sus escenas, sus CA (≤ 6) y sus capturas `MUR-*`, y deja algo visible en su página.
- [ ] El encargo es el bloque de arriba, relleno, sin añadidos que cambien el qué.
- [ ] La tarea anterior está subida a `ob-p1-muro-hoplitas` (van en serie).
- [ ] Presupuesto y tope escritos; la tarea anterior no dejó un ⛩ ✘ sin preguntar.
- [ ] Nadie más toca a la vez `gobierno/maquetas/muro/`, `js/batalla/` ni `test/ob-p1-*`.

## Referencias
- Rama `ob-p1-muro-hoplitas`: partes `2026-11-30-OB-P1*.md`, `2026-12-01-OB-P1v6-relevo.md`, `-v7.md`, `-v8.md`, `2026-12-02-OB-P1v9.md`,
  `-OB-P1m.md`, exámenes `2026-11-30-OB-P1-examen*.md`, `2026-12-02-EX-OBP1d.md`, `-EX-OBP1e.md`; ficha `gobierno/aspecto/OB-P1.md`;
  plan de fuentes `gobierno/estudios/OB-P1v7-plan.md`; capturas `gobierno/capturas-tarea/EX-OBP1e-*.jpg` y vídeos `OB-P1m-*.mp4`.
- `gobierno/specs/BATALLAS.md` (paso 1 → aquí), `gobierno/estudios/OB1-objetivo-final-batallas.md`, `gobierno/estudios/REF-batallas-referencias.md`.
- Sus imágenes objetivo: Google Drive, carpeta «AQVILA · Imágenes objetivo de las batallas (BT1, 26-11-2026)» (no se copian).
- Página «antes»: https://claude.ai/artifact/PPPhJLeBHpetKbjzPVS1um (versión 8).
