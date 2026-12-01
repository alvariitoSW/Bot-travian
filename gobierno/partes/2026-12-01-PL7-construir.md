# Parte · PL7 · Politeia con sentido · construir (01/12/2026)

Área: Mesa de la Polis (`polis`). Rama: `pl7-politeia-sentido`. Respuestas del usuario: **1A 2A 3A** (01/12). Sirve a `OBJETIVOS.md`,
órgano Cerebro, y a la visión nueva (simulador de la vida antigua). Specs: `gobierno/specs/PL7a.md` y `PL7b.md`.

## Qué queda hecho
- **PL7a · reglas** (`js/politeia.js` → `POLITEIA.epoca`; datos `EPOCAS.solon`, `REMEDIOS`, `TIERRAS`, `FINALES` en `js/politeia-datos.js`):
  Atenas de Solón 594–589, 10 turnos de medio año (sol y lluvias), 3 pasos. Cada turno, crisis o paz; anclas históricas (deudas 594,
  Salamina, miasma y Epiménides, bandos) y el resto al azar con semilla. Remedios con **quién paga** (tu bolsa, un rico, el pueblo),
  memoria y deseo de cada casa, Concordia/Bonanza/Lazos, la ley (*seisáchtheia*) en las lluvias, Salamina contada (3A) y 8 finales
  (4 malos que cortan, 3 buenos y «aguantas»). El modo «Un año» no se tocó.
- **PL7b · pantalla** (`js/politeia-ui.js`, `js/politeia-arte.js`, `css/politeia.css`): al abrir Politeia, dos tarjetas («Una época» y
  «Un año suelto»); barra con sol/lluvia, vasijitas de turnos y las tres medidas; la escena cambia con ellas (humo, sacos, barcos,
  escudos, velo de peste); tarjeta del suceso con llamas; casas con cara, recuerdo y deseo; cartas; «¿Quién paga?»; tarjeta entre turnos;
  Salamina pintada con sus motivos; finales a pantalla completa con su escena. De pie y tumbado (todo el ancho).
- **PL7e · la época de Solón**: va dentro de PL7a/PL7b (sus crisis, Salamina y los textos con fuente). No hizo falta tarea aparte.
- Página del móvil al día: https://claude.ai/artifact/PiZtw9LDncMqLccTaZwhwA («Ya se juega así», con capturas y bots).

## Bots (50 semillas, `node test/politeia-epoca.test.mjs`, TODO BIEN)
| Bot | sin final malo | finales |
|---|---|---|
| Demagogo | 72 % | paz honrosa 36, la polis cae 14 |
| Aristócrata | 78 % | legislador 31, paz honrosa 8, la polis cae 11 |
| Mercader | 66 % | paz honrosa 28, edad de oro 5, la polis cae 17 |
| Al azar | 4 % | sobre todo la polis cae y guerra civil |
| No hacer nada | 0 % | guerra civil 36, la polis cae 14 |
Carta más usada ≤ 31 %; firmas distintas 48–50 de 50; tres caminos (aristócrata: concordia y bonanza; mercader: lazos).

## Pruebas
`test/politeia-epoca.test.mjs` TODO BIEN · `test/politeia.test.mjs` 0 MAL · `test/politeia-ui.test.mjs` todo bien (100 s; recorrido de la
época a 390×844 y 844×390, sin errores de consola) · `node gobierno/jueces.mjs --rapido` APTO · `node gobierno/juez-area.mjs polis` **APTO**.
Capturas (miradas): `gobierno/capturas-tarea/PL7-{crisis,paz,quienpaga,final-bueno,final-malo}-{pie,tumbado}.jpg`, `PL7-salamina-{pie,tumbado}.jpg`.

## Provisional (licencia de juego) y desvíos de la spec
Todos los números (`EPOCAS.solon.P`, `REMEDIOS`). Desvíos del constructor, aceptados: una crisis sin atajar quita pueblo; destierro con
pueblo ≤ 2 (no ≤ 1); con guardia, las casas enfadadas conspiran más; la guerra sin atajar no resta concordia (decide la batalla); el
tratado da +1 bonanza en paz; sin boda/embajada aparte (el tratado cubre el hueco). Frágil: destierro (2 de 250) y tirano (4 de 250)
salen poco; «aguantas» casi nunca; el ajuste es muy sensible a la plata inicial.

## Pases, ideas y preguntas
- **Juez de área**: `gobierno/juez-area.mjs polis` no corre aún `test/politeia-epoca.test.mjs` (segundos). Añadirlo (común, sesión de paso).
- **MN5b (portada)**: entrada «Vive la historia → Atenas de Solón» que llame a `POLITEIA_UI.abrirEpoca()`; la portada puede enseñar
  Concordia, Bonanza y Lazos (`POLITEIA.epoca.resumen`). No toqué `ui.js`, `index.html` ni `style.css`.
- **Subida**: sin archivos nuevos en `js/`; `sw.js` no cambia. Las capturas nuevas van en `gobierno/capturas-tarea/`.
- **Historia**: revisar la frase fija de Salamina (elegía de Solón, Plutarco *Solón* 8) y las fechas movidas (Salamina, Epiménides) marcadas como licencia.
- **Examen (PL7d)**: otra sesión; cinco minutos de juego sin leer y las tres preguntas (¿qué amenaza?, ¿qué hiciste?, ¿quién pagó?).
- **Ideas**: final de pie algo vacío entre texto y medidas; tumbado, la fila de cartas va justa; marca más clara de «crisis atajada».
- **Puente con tu ciudad (PL7c)** y época de Pericles: después, como dice el plan.

## Gasto
Presupuesto 4,3 M, tope 8,6 M. Medido con `node gobierno/gasto.mjs`: ver línea final (≈ 3,5 M; director Opus ≈ 0,9 M, tres constructores ≈ 2,5 M).
Contexto: por debajo del 45 %.
