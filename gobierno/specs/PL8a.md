# PL8a · Politeia: el medio año como paseo, asamblea y resumen (reglas) + PL8b/PL8c (pantalla)

Código: reglas en `js/politeia.js` (`POLITEIA.epoca`, época `solon`: Atenas 594–589 a.C., 10 medios años); datos en
`js/politeia-datos.js` (`EPOCAS.solon`); pantalla en `js/politeia-ui.js` + `css/politeia.css`. Pruebas: `test/politeia-epoca.test.mjs`
(reglas) y `test/politeia-ui.test.mjs` (pantalla, de pie y tumbado). Guardado: `aqvila-politeia-epoca-v1`; guía: `aqvila-politeia-guia-v2`.

## Fases de un medio año (`E.fase`)
`paseo` → `asamblea` → `resumen` → (siguiente medio año: `paseo`). `pasar(E)` avanza una fase; en `asamblea` equivale a votar.
Empieza con 3 pasos (`ep.pasos`) y un asunto (`E.asunto`) según la crisis del medio año (`asuntoDe`). Los pasos que sobran del paseo
valen en la asamblea para convencer; al pasar al siguiente medio año se renuevan.

## Lugares y acciones del paseo (cada una cuesta 1 paso)
- **Puerto**: Comprar grano (`grano`), Firmar un tratado (`tratado`). **Ágora**: Encargar obras (`obras`), Pedir arbitraje (`arbitraje`),
  Tomar guardia (`guardia`). **Santuario**: Fiesta (`fiesta`), Purificar (`purificacion`, solo con peste). **Asamblea**: se vota (no se hace nada).
- **Casas** (Caballo, Delfín, Carnero, Gallo): «hablar con su jefe» = acción `casa:<id>`, una vez por casa y medio año (`E.usadas`).
- `acciones(E)` da en el paseo las acciones aunque no queden pasos, con `sinPasos: true` (la pantalla las enseña apagadas, «Sin pasos»);
  `jugar` las rechaza sin pasos. Las que cuestan plata dicen quién puede pagar (`paga`: tú, un rico, el pueblo) y los objetivos posibles.

## Conversación y promesas
`conversa(E, c)` → `{ jefe, frase, deseo, trato, promesa, respuestas }`: la frase sale de su memoria (te la guarda) o de su deseo. Dos respuestas:
- **Prometer** (si no hay promesa viva ni deseo cumplido): su casa **vota Sí hoy**. Plazo: este medio año y el siguiente (`hasta = turno + 1`).
  Cumplirla (dar lo prometido, o no hacerle pagar si era `nopagar`): **+1 trato**. Romperla (vence sin cumplir): **−2 trato** y la casa lo recuerda.
- **Banquete** (cuesta 1 plata): +1 trato. **Hoy no**: nada. Cumplir el deseo de una casa da +1 trato una vez (`cumplido`).
- `trato` va de −3 a 3; la cara del mapa es bien (≥1), serio, mal (≤−1).

## Votos: 16 + 5 = 21, mayoría 11
`votos(E)` → `{ grupos, si, no, duda, mayoria: 11, total: 21 }`. Cuatro casas con **4 votos** cada una y el pueblo con **5**. Cada grupo vota Sí/No/Duda
según el asunto (`pro` / `contra` de cada casa), su trato (±2 si le conviene o perjudica; −1 con 2 agravios) y, en el pueblo, su ánimo (0–8):
Sí si ≥6 y lo quiere. Una promesa viva fuerza el Sí de su casa. Cada grupo da su `porque` en una frase corta.

## Asamblea y convencer
`convencer:<grupo>` (1 paso): una Duda pasa a Sí; un No pasa a Duda. Solo si el grupo no es ya Sí, no se ha movido ya (`E.mueve`) y, si vota No,
tiene trato ≥ 0 (el pueblo, ánimo ≥ 2). `votar` (paso 0) cuenta los 21 votos:
- **Aprobada** (Sí ≥ 11): la crisis afloja (`leyFuerza` 2) y, si no hay crisis, +1 bonanza; las casas en contra pierden 1 trato; puede dejar un hito.
- **Rechazada**: con crisis, la concordia baja `grieta` (2) y el pueblo −1 si lo quería. Después se cierra el medio año (cuentas, promesas vencidas, final posible).

## Resumen (`resumen(E).medio`)
`{ votacion: {asunto, si, no, duda, aprobado, texto}, antes, despues, promesas, recuerdan, viene }`. `antes`/`despues` = Concordia, Bonanza, Lazos y Pueblo.
`promesas` = cumplidas/rotas de este medio año; `recuerdan` = lo último que guarda cada jefe; `viene` = una frase sobre el siguiente medio año.

## Pantalla (PL8b + PL8c)
- **Mapa** (`escena-ciudad.webp`): barra (medio año, `?`, Salir) con las 3 jarras y los pasos; 4 lugares y 4 casas como medallones (la casa muestra su
  voto previsto y su trato); tarjeta de abajo con la crisis, «Hoy se vota: … · Sí 9 de 11» y «Ir a la asamblea». Tumbado, esa tarjeta lleva un mini-hemiciclo.
- **Hoja de lugar / ficha de casa**: icono, qué da, quién paga, botón «1 paso»; la casa muestra jefe, Quiere, Recuerda, Votará, la promesa o lo que ganas al pactar.
- **Asamblea**: asunto, hemiciclo de 21 puntos (verde Sí, ocre Duda, rojo No; cada casa y el pueblo en una cuña seguida), «Sí 9 · faltan 2», cinco filas
  con «Convencer · 1 paso» (o «Sin pasos») y «Votar». Tumbado: hemiciclo a la izquierda, filas a la derecha.
- **Resumen**: sello Aprobada/Rechazada, jarras con antes → después (y el pueblo si cambió), como mucho 3 líneas, «Siguiente medio año». Antes, la batalla de
  Salamina si la hubo. Los finales (PL7) salen a pantalla completa.
- **Guía**: 3 bocadillos la primera vez (jarras, una casa, el botón de la asamblea), «Saltar»; el `?` la repite («Ver la guía otra vez»).

## API (`POLITEIA.epoca`)
`nueva({epoca, semilla})`, `acciones(E)`, `jugar(E, id, {paga, obj, resp})` (también `convencer:<g>` y `votar`), `pasar(E)`, `votos(E)`, `conversa(E, c)`,
`resumen(E)`, `migra(E)`, `fm(n)`. La pantalla solo usa esta API (`POLITEIA_UI.abrirEpoca`).

## Números provisionales (a ajustar jugando)
Pasos por medio año 3; mayoría 11 de 21; 4 votos por casa y 5 el pueblo; convencer 1 paso; promesa +1 / −2 trato; banquete 1 plata y +1 trato; ingreso 1 plata
por medio año; plata inicial 5; concordia inicial 6 y pueblo 5; `grieta` 2 y `leyFuerza` 2; oro: bonanza ≥ 6 y lazos ≥ 7. Fuentes históricas: `Const. Aten. 5–13`, Plutarco, *Solón*.
