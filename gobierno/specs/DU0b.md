# Especificación · DU0b Tropas por región y tropa única por ciudad

**Estado**: borrador (espera el «sí» del usuario a las 3 preguntas de la página; no se construye antes)
**Sirve a**: OBJETIVOS → Corazón (camino de las armas). Cumple CA5 de `DU0.md`.
**Área**: combate (tropas) + cerebro (desbloqueos en `js/data.js` y `js/game.js`, común: sesión de paso)
**Rama**: la que asigne la sesión
**Creada**: 1/12/2026 · Diseño: `gobierno/estudios/DU0b-tropas-por-region.md` · Página: https://claude.ai/artifact/6rvPwQzvmpkMAHEkh6skmG

## Qué verá el jugador
Cada ciudad recluta las tropas de su tierra. Al tomar Tarento, Capua, Mesina, Mediolano, Pela… aparece su tropa única, mejor
en una cosa y peor en otra. En Grecia, cinco investigaciones nuevas abren tropas nuevas, cada una con su figura prestada.

## Decisiones del usuario
- **D1** (1/12): «abre la de asignar tropas a las regiones según la historia y nos podemos dar alguna licencia para hacer las ciudades con tropas únicas y que alguna sea mejor en algo que otra y darle variedad al juego de estrategia para que no sea solo tener tropas de élite».
- **D2** (1/12): «que tropas habría en Grecia y así se pueden investigar para desbloquearlas como nueva mecánica».
- **D3** (1/12, «2Si»): las tropas griegas entran ya con la figura de una tropa parecida.
- **D4–D6**: respuestas a las preguntas 1–3 (pendientes).

## Criterios de aceptación
- **CA1** (D1): las 14 tropas nuevas del estudio §3–§4 están en `js/tropas.js` con rama, peso, calidad curtida, origen y, las únicas, UNA ventaja y UNA desventaja del menú de §2 · Se comprueba: `node test/tropas.test.mjs` (prueba nueva del menú)
- **CA2** (D1): cada única queda a ±10 % del precio de la tropa normal de su casilla y pierde a igual dinero contra la que la contrarresta (tarentinos contra hoplitas de frente; cretenses cuerpo a cuerpo) · Se comprueba: `node test/tropas-precios.test.mjs` y duelos nuevos en `node test/tropas-sim.test.mjs`
- **CA3** (D1): `D.CITIES` y `D.POLIS` dicen qué recluta cada región (estudio §3) y la única se recluta según la respuesta 1; la campaña con bot sigue igual de ganable · Se comprueba: `node test/sim.test.js`
- **CA4** (D2): los saberes de §4 abren su tropa (`ef.abre`; `castra` y `arquimedes` ya existen), el bien especial y «tener la ciudad» abren lo de §5, y una partida vieja carga (migrado en `G.load`) · Se comprueba: `node test/sim.test.js`
- **CA5** (D2): cada tropa y saber nuevo tiene ficha en `js/registro.js` con la fuente y el dictamen del estudio §6 · Se comprueba: `node gobierno/fichas.mjs`
- **CA6** (D3): cada tropa nueva se ve en batalla con la figura prestada del estudio §7 · Se comprueba: captura `du0b-tropas.png` a 390 px y el usuario dice Bien

## Fuera de esta tarea
Arte propio (arquero cretense: pase a Arte, P173) · árbol de investigación en pantalla (DU0c) · lusitanos y lo de §9 del estudio ·
reglas de contratar mercenarios (solo su origen, ya hecho en DU0a).

## Archivos
`js/tropas.js` (DATOS, PUEBLO, PRECIO_PUEBLO) · `js/data.js` (D.UNITS, D.CITIES reclutas, D.POLIS tropa, D.SABER nuevos,
D.ESPECIAL.abre.tropas) · `js/registro.js` · `js/game.js` (llave «tener la ciudad», G.load) · pruebas en `test/`.
**Esperar a DU1** (trabaja en `js/tropas.js`): empezar tras su subida, con `git fetch` y `git merge`.

## Por aclarar (en la página del usuario)
1. ¿La única se recluta solo en su ciudad o en todas tus ciudades al tenerla? → R: pendiente (recomendado: solo en su ciudad y las de su región).
2. ¿Sacamos el origen mercenario de la nevera para estas 4 tropas (huyen con 38 %)? → R: pendiente (recomendado: sí).
3. ¿Vale cambiar honderos rodios por aqueos y dejar los elefantes fuera de las polis? → R: pendiente (recomendado: sí).

## Plan y presupuesto
| Pieza | Quién | Modelo | M decl. |
|---|---|---|---|
| DU0b-1 Grecia: 5 tropas nuevas, 5 saberes, fichas | constructor + revisor | opus | 1,2 |
| DU0b-2 resto de regiones: 9 tropas, llave «tener la ciudad», reclutas por región | constructor + revisor | opus | 1,4 |
| Captura y examen de jugabilidad | verificador | sonnet | 0,3 |

## Tareas
| Tarea | Qué se ve al acabar | Cumple | Tamaño |
|---|---|---|---|
| DU0b-1 | Tropas de Grecia que se abren investigando | CA1, CA2, CA4, CA5 (parte Grecia) | media |
| DU0b-2 | Tropa única al tomar cada ciudad | CA1, CA2, CA3, CA4, CA5, CA6 | grande |

## Convergencia
**Tope: 5,8 M** · aviso al usuario al pasar el tope o con 3 vueltas sin subir la nota.
| Vuelta | M gastados | CA cumplidos | Qué falta |
|---|---|---|---|
| 0 (diseño) | ≈0,9 | 0/6 | todo; esperando respuestas |
