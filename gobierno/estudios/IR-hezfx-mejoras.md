# IR-hezfx · Las cinco mejoras, replanteadas «más hondo, no más grande» · 01/12/2026

Pedido del usuario (01/12): «Me gustan esas mejoras […] habría ahora que replantearlas según el prompt bueno». Se aplica a
cada mejora de `IR-hezfx.md` §3 el paso §1.7 de la skill `plan-socialista`: profesional, material en bruto, métodos, prueba
externa y encargo reescrito. Es propuesta: no entra en el tablero sin el «sí» del usuario (lo apunta el vigía).

**Cambio de fondo**: la 1 deja de ser «hacer capturas» y pasa a ser un **experimento de descarte** que decide el orden de las
demás. Así no se gastan sesiones en arreglar algo que el usuario no ve.

## 1 · Diagnóstico → experimento de descarte
- **Profesional**: no hace capturas y opina; pone una causa candidata cada vez en «arreglada» (a mano, en una copia) y mide
  cuánto sube la nota. Candidatas: codos y hombros aplastados, telas rígidas, todos moviéndose a la vez, misma silueta,
  material de plástico sin sombra de contacto, pies que resbalan.
- **Material en bruto**: fotogramas de nuestra batalla a 390 px; nuestra malla y pesos abiertos en Blender; fotos de
  recreadores con equipo de hoplita con licencia libre (Wikimedia Commons), a la misma altura en píxeles.
- **Métodos**: clip de rango de movimiento; rejilla de capturas «con y sin» cada causa; ficha de objetivo del juez de aspecto.
- **Prueba externa**: nota del juez de aspecto de **otra sesión** para cada variante; orden a ciegas de las variantes.
- **Encargo reescrito**: «Descubre, quitando de una en una las causas candidatas, cuál sube más la nota del muro de hoplitas
  a 390 px, con nota de otra sesión, y ordena las mejoras 2–5 según eso». Esfuerzo: 1 sesión. Peso: 0.

## 2 · Codos y hombros que no se aplastan
- **Profesional**: sabe que los cuaterniones duales arreglan el codo pero **hinchan el hombro**; probaría también los
  «centros de rotación optimizados» (Le y Hodgins, 2016), que se calculan una vez por vértice y luego cuestan casi lo mismo
  que hoy. Antes, mira si los huesos de giro de MakeHuman (`upperarm02`, `lowerarm02`) ya reciben movimiento.
- **Material en bruto**: nuestros pesos y los 310 fotogramas de movimientos; el volumen de codo y hombro medido en cada uno.
- **Métodos**: los dos métodos en el sombreador de `js/gfx/soldado.js`, comparados en la misma escena.
- **Prueba externa**: pérdida de volumen en codo a 90° y 140° (meta ≤ 5 %); fps con 2.000 por bando (meta: no bajar más de
  5 %); nota de otra sesión.
- **Encargo reescrito**: «Elige entre cuaterniones duales y centros de rotación el que menos volumen pierde en codo y
  hombro sin bajar más del 5 % los fps con 2.000 por bando, con las cifras y capturas a 390 px». 1–1,5 sesiones. 0 MB.

## 3 · Faldas y capas que se balancean
- **Profesional**: diseña la tela de cada pieza según su material: tiras de cuero (pteryges) rígidas y pesadas; quitón de
  lino ligero. Simula cada movimiento en bucle (tres vueltas y se queda la del medio) y vigila que no atraviese las piernas.
- **Material en bruto**: fuentes de época (cerámica pintada y relieves, en fotos con licencia libre) para el corte y el
  largo; nuestros clips de andar, correr y chocar.
- **Métodos**: tela de Blender con puntos fijos en la cintura; Dem Bones con número fijo de huesos (6–10) y 4 pesos por
  vértice; el resultado, en la textura de huesos.
- **Prueba externa**: error de Dem Bones frente a la simulación (meta < 1 cm); vértices de tela dentro de las piernas
  (meta 0); peso con `arte.mjs`; nota de otra sesión; ficha de Historia.
- **Encargo reescrito**: «Haz que el faldellín y el quitón del hoplita se muevan como cuero y lino, sin atravesar las piernas,
  con menos de 1 cm de error frente a la simulación y menos de 0,2 MB de más». 2–3 sesiones.

## 4 · Hombros con volumen al alzar la lanza
- **Profesional**: usa formas correctivas que se activan con el ángulo del hueso (deformación por pose), solo 2–3 formas,
  y solo en el nivel de detalle cercano. Parte de la anatomía real, no del ojo.
- **Material en bruto**: los deformadores de músculo y peso que ya trae MakeHuman (CC0); fotos de anatomía del hombro con el
  brazo alzado, con licencia libre.
- **Métodos**: formas en Blender con controladores por ángulo; en el sombreador, el peso de cada forma sale del ángulo del
  hueso que ya está en la textura.
- **Prueba externa**: diferencia de silueta frente a la foto de referencia a la misma pose; fps; nota de otra sesión.
- **Encargo reescrito**: «Que el hombro de los 40 más cercanos conserve su forma al alzar la lanza, con 2–3 formas sacadas de
  MakeHuman, comparado en silueta con una foto real y sin bajar fps». 2 sesiones. ≈ 0,2 MB por soldado.
- **Ojo**: solo si el experimento 1 dice que los hombros pesan en la nota.

## 5 · Un solo cuerpo para soldados y ciudadanos
- **Profesional**: escribe primero una **biblia de estilo** de una página: proporciones, piel, paleta, densidad de textura y
  qué se exagera. Luego convierte personaje a personaje.
- **Material en bruto**: el cuerpo base y los deformadores de MakeHuman (edad, peso, sexo); ropa griega de época (quitón,
  himation, peplo) en fuentes con licencia libre; los aldeanos de Meshy de hoy, como lista de qué hay que cubrir.
- **Métodos**: un solo esqueleto y el mismo sombreador que el soldado; ropa como piezas comunes; variedad con deformadores.
- **Prueba externa**: hoja con un ciudadano junto a cada soldado, juzgada por otra sesión; densidad de textura igual
  (±20 %); prueba a ciegas «¿son del mismo juego?».
- **Encargo reescrito**: «Escribe la biblia de estilo de las personas y rehaz plebeyo y plebeya sobre el cuerpo del soldado,
  hasta que otra sesión y una prueba a ciegas digan que son del mismo juego». 4–6 sesiones; empezar por dos personajes.

## Orden propuesto
1 primero (decide el resto). Después, la que más suba la nota en el experimento, entre 2, 3 y 4. La 5 va por su lado (Arte).
