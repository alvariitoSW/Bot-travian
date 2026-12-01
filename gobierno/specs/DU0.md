# Especificación · DU0 Base de tropas por piezas

**Estado**: borrador
**Sirve a**: OBJETIVOS → Corazón (camino de las armas; una sola batalla)
**Área**: combate
**Rama**: la que asigne la sesión
**Creada**: 1/12/2026

## Qué verá el jugador
En la ficha de cada tropa se lee qué es («Lancero pesado, veterano») en vez de solo su nombre. Las tropas suben de nivel luchando y
mejoran poco: sobre todo aguantan más antes de huir. En Grecia hay tropas nuevas que se desbloquean investigando.

## Decisiones del usuario
- **D1** (1/12): «antes de nada habría que definir las tropas no por el nombre sino por el tipo rollo infantería muy ligera, ligera, media, pesada muy pesada, héroes. Y así con cada tipo de tropa […] hacer la base para todas las tropas del juego».
- **D2** (1/12): «Las tropas deberían huir con 30% o menos y depende de las tropas por ejemplo mercenarios que aún no están pero se pueden meter pues se vayan con un 35-40. Que la infantería o tropas de elite con 15-20% la media 20-30% algo así aprox».
- **D3** (1/12): «que luego en el juego según las tropas avancen de nivel pues suban sus stats un poquito para que no se chete mucho y poder mejorar eso de morir más tarde».
- **D4** (1/12): «si, me gusta, aplícalo a ver cómo quedaría en este juego y que tropas habría en Grecia y así se pueden investigar para desbloquearlas como nueva mecánica».

## Criterios de aceptación
- **CA1** (de D1): cada tropa de `js/tropas.js` declara rama, peso, calidad y origen, y sus cifras salen de esas piezas más un retoque pequeño por pueblo; las 20 actuales quedan en la casilla del diagrama · Se comprueba: `node test/tropas.test.mjs`
- **CA2** (de D1): con la base nueva, los ejércitos típicos siguen empatados (precios vueltos a medir) y la campaña con bot se gana igual · Se comprueba: `node test/tropas-precios.test.mjs` y `node test/sim.test.js`
- **CA3** (de D2, D3): cuatro niveles (novata, curtida, veterana, élite); de novata a élite, no más de un 15 % de fuerza; el aguante baja del 30 % al 17 % de hombres en pie; el origen mercenario queda previsto con 35–40 % · Se comprueba: `node test/tropas.test.mjs`
- **CA4** (de D3): una tropa que lucha y sobrevive sube de nivel y se guarda en la partida (migrado en `G.load`) · Se comprueba: `node test/sim.test.js`
- **CA5** (de D4): lista de tropas griegas con su casilla, su investigación y su fuente histórica con dictamen · Se comprueba: `node gobierno/fichas.mjs`
- **CA6** (de D1, D4): la ficha de tropa enseña rama, peso y nivel a 390 px · Se comprueba: captura `du0-ficha.png` y el usuario dice Bien

## Fuera de esta tarea
- Munición, aguante en el simulador y caballería: DU1 a DU3, después de esta.
- Arte de las tropas griegas nuevas (P173) y mercenarios como tropa: nevera.
- Árbol de investigación en pantalla: DU0c.

## Por aclarar
- [POR ACLARAR] ¿Los porcentajes de D2 son hombres que quedan en pie? (A) Sí, los que quedan [recomendado]; (B) No, son bajas. Por qué: del revés, la élite huiría la primera.
- [POR ACLARAR] ¿Las tropas griegas nuevas entran ya con el modelo de una tropa parecida, o esperan a tener su arte? (A) Entran ya con figura prestada [recomendado]; (B) Esperan al arte. Por qué: sin arte nuevo, tureóforos y hoplitas se verían iguales.

## Plan y presupuesto
| Pieza | Quién | Modelo | M decl. (esperable) |
|---|---|---|---|
| DU0a base por piezas y niveles | constructor + revisor | opus | 1,2 (2,0) |
| DU0b tropas de Grecia e investigación (datos y fuentes) | constructor + historia | opus | 1,0 (1,6) |
| DU0c ficha y árbol en pantalla | constructor + verificador | opus | 1,0 (1,6) |

## Tareas
| Tarea | Qué se ve al acabar | Cumple | Tamaño |
|---|---|---|---|
| DU0a | Tropas definidas por piezas; niveles que suben poco | CA1, CA2, CA3, CA4 (D1, D2, D3) | grande |
| DU0b | Tropas griegas con su investigación y su fuente | CA5 (D4) | media |
| DU0c | Ficha con rama, peso y nivel | CA6 (D1, D4) | media |

## Convergencia
**Tope: 6,4 M** · aviso al usuario al pasar el tope o con 3 vueltas sin subir la nota.
| Vuelta | M gastados | CA cumplidos | Qué falta |
|---|---|---|---|
| 1 | 0 | 0/6 | todo |

## Referencias
Diagrama aprobado por el usuario («si, me gusta»): https://claude.ai/artifact/Tyc4cyWkeJZDWHKSfekbRw · `gobierno/estudios/IR1-tropas-rome2-cifras.md` ·
`js/tropas.js` (DATOS, PUEBLO, VET: ya hay tres grados) · `js/data.js` (D.SABER: investigaciones) · `gobierno/specs/DU1.md`.
