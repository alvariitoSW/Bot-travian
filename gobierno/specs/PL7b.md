# PL7b · Politeia con sentido: la pantalla del modo «Una época» (01/12/2026)

Reglas: `PL7a.md` (`POLITEIA.epoca`). El usuario es médico, juega en un móvil de 390 px y juzga por capturas: **imágenes, poco
texto**. Se ve igual de bien de pie (390×844) y tumbado (844×390).

## Dónde
`js/politeia-ui.js` (nueva función `POLITEIA_UI.abrirEpoca(op)`; el modo «Un año» sigue igual), `js/politeia-arte.js` (iconos SVG
nuevos en el mismo estilo de cerámica: figuras negras y rojas), `css/politeia.css` (prefijo `pt-ep-`). Sin archivos nuevos y sin
tocar `ui.js`, `index.html` ni `sw.js`. Guardado: `localStorage['aqvila-politeia-epoca-v1'] = E`.

## Entrada
Al abrir Politeia (`POLITEIA_UI.abrir`) sin partida a medias, primero una **elección con dos tarjetas pintadas**: «Una época ·
Atenas de Solón, 594–589 a.C.» (grande, la primera) y «Un año suelto» (el modo de antes). Con una partida a medias, se sigue donde
estaba. Desde la época, «Salir» vuelve al juego como hoy.

## La pantalla de un medio año (de arriba abajo, de pie)
1. **Barra**: «Atenas · 594 a.C.» + **sol** (medio año del sol) o **nube con lluvia** (de las lluvias), con «turno 3 de 10» en
   cinco vasijitas (años) partidas en dos. Debajo, las **tres medidas** con icono, número y una barrita: **Concordia** (columnas
   en pie / caídas), **Bonanza** (granero), **Lazos** (barco). Más plata y pasos pequeñitos.
2. **La escena** (la ciudad pintada de PL6, `escena-ciudad.webp`) **cambia con las medidas**: humo y fuego en la plaza si la
   concordia es ≤ 3; sacos de grano y toldos si la bonanza es alta; más barcos en el puerto con los lazos; soldados/escudos en
   la muralla si hay guerra; un velo gris si hay peste.
3. **El suceso** (tarjeta sobre la escena): icono grande (deudas = cadenas, hambre = espiga vacía, peste = calavera o cuervo,
   guerra = casco y escudo, bandos = tres emblemas enfrentados, paz = rama de olivo), su nombre y la **fuerza como llamas** que se
   apagan una a una al atajarla. Una línea de historia; tocar la tarjeta abre dos frases más con su fuente.
4. **Las casas**: cuatro medallones con su emblema y una **cara** según el trato (contenta, seria, enfadada; borde verde/rojo).
   Encima, un **bocadillo** con su último recuerdo («Me hiciste pagar el grano · 594») y, si tiene deseo, el icono de la carta que
   quiere. Si una casa «tiene hombres armados», una lanza junto al medallón.
5. **Las cartas** (como mucho 4): icono grande, nombre corto, coste en plata y los iconos de lo que atajan / dan. Tocar una abre
   **«¿Quién paga?»**: tres botones grandes con dibujo — **Tu bolsa** (lingotes, «−2 plata»), **Un rico** (los emblemas de las casas
   que pueden, con «−1 trato» en rojo o «+1, es su deseo» en verde) y **El pueblo** (gente, «el pueblo se enfada»). Las cartas de
   coste 0 se juegan al tocar.
6. **«Acabar el medio año»** siempre abajo, grande.

Tumbado (844×390): escena a la izquierda (≈ 55 %), barra arriba a lo ancho, a la derecha suceso, casas y cartas.

## Entre turnos
Al acabar el medio año, una **tarjeta de resultado** con dibujo: la crisis aprieta (llamas que bajan la concordia) o se atajó
(olivo); la asamblea de las lluvias (la ley sale / no sale, con piedras de voto); el **aviso** de guerra («Mégara arma sus naves»).
**Batalla (3A)**: escena pintada (naves, hoplitas; Salamina) con «Victoria» o «Derrota» y los motivos en iconos (leva, aliados,
Gallo, suerte), dos frases de historia con fuente. Botón «Seguir».

## Finales
A pantalla completa, sobre la vasija (como la de PL4/5): la escena del final (guerra civil: hoplitas contra hoplitas en la plaza;
ostracismo/destierro: tejos con tu nombre; matan al tirano: dos con puñal; la polis cae: naves enemigas y puertas abiertas; el
legislador se marcha: barco con tu figura y las tablas de la ley; edad de oro: granero y barcos y fiesta; paz honrosa: dos manos
y Esparta como árbitro; aguantas: la ciudad en pie). Título grande, **bueno** (laurel) o **malo** (tejo roto), una frase, fuente
pequeña, las tres medidas al final, y botones «Otra partida» y «Salir».

## Capturas (las hace quien verifica; `gobierno/capturas-tarea/PL7-*.jpg`)
De pie y tumbado: un medio año de **crisis**, uno de **paz**, la elección de **quién paga** y **dos finales** (uno bueno, uno malo).
La prueba `test/politeia-ui.test.mjs` añade un recorrido de la época (abrir, elegir época, jugar una carta pagando un rico,
acabar el medio año, llegar a un final) sin errores de consola, y no cambia lo que ya comprueba del modo año.
