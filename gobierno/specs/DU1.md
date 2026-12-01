# Especificación · DU1 Vara de duelos y munición por arma

**Estado**: aprobada
**Sirve a**: OBJETIVOS → Corazón (se puede lograr el camino de las armas; una sola batalla)
**Área**: combate
**Rama**: la que asigne la sesión
**Creada**: 1/12/2026

## Qué verá el jugador
Los vélites y peltastas tiran pocas jabalinas, pero cada una hace daño de verdad, y se quedan sin ellas pronto: ya no ganan solos a
una línea de hastati. Los honderos y arqueros duran más tirando. En la ficha de cada tropa se lee cuántos proyectiles lleva.

## Decisiones del usuario
- **D1** (1/12): «Y apruebo la P189 esa q has dicho».
- **D2** (1/12): «tiene que ser un Game y busca en internet lo que necesites para estudiar como se ha podido hacer las batallas con todas las tropas y sus diferencias tanto en armas como en movimiento como en todo para poder aplicarlo a nuestra escala de juego».

## Criterios de aceptación
- **CA1** (de D1): existe un juez de duelos con los enfrentamientos del estudio IR1 §4 y el resultado esperado de cada uno; dice cuántos casan · Se comprueba: `node test/duelos-referencia.mjs`
- **CA2** (de D2): munición por arma en proporción 7 / 25 / 15 (jabalina, honda, arco) y jabalina con daño cercano al de la espada · Se comprueba: `node test/tropas.test.mjs`
- **CA3** (de D1): vélites contra hastati (240 contra 240, 10 semillas) deja de ganar siempre; falange de frente y hoplitas contra hastati siguen como estaban · Se comprueba: `node test/duelos-referencia.mjs`
- **CA4** (de D1): los ejércitos típicos de cada pueblo siguen empatados con el romano tras el cambio (precios vueltos a medir) · Se comprueba: `node test/tropas-precios.test.mjs`

## Fuera de esta tarea
- Aguante por tropa (cuándo huye): DU2. Caballería (carga que se apaga, honderos): DU3.
- Escudo por lados, cansancio en cuatro escalones, velocidades y masa: DU4, cuando haya cifras.
- Mercenarios: nevera.

## Por aclarar

## Plan y presupuesto
| Pieza | Quién | Modelo | M decl. (esperable) |
|---|---|---|---|
| Juez de duelos y munición | constructor | opus | 0,5 (0,8) |
| Revisión del diff | revisor | opus | 0,1 (0,2) |
| Dirección y juez de área | director | opus | 0,2 (0,3) |

## Tareas
| Tarea | Qué se ve al acabar | Cumple | Tamaño |
|---|---|---|---|
| DU1 | Jabalinas pocas y fuertes; tabla de duelos con su nota | CA1, CA2, CA3, CA4 (D1, D2) | media |

## Convergencia
**Tope: 1,6 M** · aviso al usuario al pasar el tope o con 3 vueltas sin subir la nota.
| Vuelta | M gastados | CA cumplidos | Qué falta |
|---|---|---|---|
| 1 | 0 | 0/4 | todo |
| 2 | 1,4 | 4/4 | ficha que enseñe los proyectiles (pantalla, pase a Batallas); hoplitas contra hastati: aclarar IR1 |

## Referencias
`gobierno/estudios/IR1-tropas-rome2-cifras.md` (§3 proporciones, §4 duelos, §6 propuesta) · `test/tropas-precios.mjs` (cómo se monta un duelo) · `js/tropas.js`, `js/tiro.js`, `js/simulador.js`.
