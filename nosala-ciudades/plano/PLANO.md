# Dónde van las tres ciudades (31/12/2026)
**Elegida la salida B: isla más grande, hacia el norte.** Ver `mapa.jpg` (bonito) y `vistas.jpg` (cuatro miradas, maqueta de cálculo). Datos: `plano.json`. Terreno: `alza(x,z,y)` en `plano.js`.

## Las dos salidas, con números
| | A · en la isla de hoy | B · isla más grande |
|---|---|---|
| ¿Caben a tamaño real? | No | Sí, las tres enteras |
| Tamaño máximo con 100 m entre bordes | 55 % respetando prado y playa; 70 % gastándolos | 100 % |
| Con solo 60 m entre bordes | 65 % · 80 % | – |
| Casas que quedarían | menos de un tercio · la mitad (no se puede encoger una puerta) | todas |
| Separación entre bordes | 100 m, justa | 457, 548 y 223 m |
| Tierra | 50 ha | 93 ha |
| Descarga de la isla | 1,21 MB | 1,75 MB [horneada de verdad en una copia] |
| Memoria | 9–10 MB | 11–13,5 MB |
| Hornear | 45 s | 61 s |

## Ciudades [norte, este]
| | Centro | Giro | Suelo | Por qué ahí |
|---|---|---|---|---|
| El Monte Partido | 549, 101 | 0 | 3,0 ha | No se mueve. Es la que se descubre desde la peña |
| La Hoja de Agua | 1252, 224 | 0 | 3,9 ha | Sin girar, el sol del amanecer sigue entrando por el ojo. La punta mira a la bahía |
| Las Cinco Familias | 1308, −268 | −50° | 9,1 ha | Su muelle seco da a una ría que se llenó de arena: por eso no hay mar |

Escala 1 en las tres. `mundo(k,x,z)` y `local(k,x,z)` pasan del boceto a la isla y al revés.

## Monumentos (45 m)
| | Sitio | Base → punta | Desde qué parte de la isla se ve algo | Antes de saber qué es parece… |
|---|---|---|---|---|
| Columna | 496, 135 | 20 → 65 | 76 % | un palo en una loma con un pájaro gordo posado |
| Puerta de agua | 1348, 293 | 18 → 63 | 71 % | una puerta sin pared, de pie al otro lado del mar |
| Mausoleo | 1301, −263 | 9 → 54 | 69 % | un monte blanco demasiado recto |

La cadena: **garganta** (asoman 14 m de columna) → **pozo** (42 m) → **peña** (entera, con la ciudad) → **lo alto de la columna**: se ven los otros dos → **playa larga**: la puerta, al otro lado del agua → **lo alto de la puerta**: el mausoleo entero → **lo alto del mausoleo**: la esfinge, y se cierra la vuelta. Desde el árbol no se ve ni la columna ni una casa del Monte.

## Alrededores
Monte: olivar en terrazas, viña con muretes, era, lagar, colmenas y camino de tumbas hasta las siete que ya existían. Hoja: dos arrozales, palmeral, baniano, estanque escalonado, alberca seca y hornos de ladrillo. Familias: cebada partida en cinco, tres torres, cantera en el único cerro y un camino con tambores caídos. En total, 9 ha. El porqué de cada uno está en `plano.json`.

## Caminos
Vuelta entera: peña → Monte → tumbas → palmeral → Hoja → vega → Familias → barra → prado → Monte. Unos 2 km fuera de las ciudades. La barra es arena a 0,2–0,4 m: con marea alta se tapa. Todo lo nuevo se alcanza andando desde la cala [horno].

## Vacíos
El pasto, el prado y la playa larga: el suelo no cambia ni un centímetro. **Lo que sí cambia:** la playa ya no mira a mar abierto, sino a una bahía de 110–190 m. Vacíos nuevos: la vega (galopar) y la bahía.

## Lo que hay que saber antes de construir
1. **Encender las ciudades desde el principio estropea la sorpresa:** desde el pozo ya se ven 72 de las 208 casas del Monte. Propuesta: la columna se ve siempre; las casas, dormidas hasta la peña, como ahora.
2. **Desde la peña asoman ya, muy pálidos, los otros dos monumentos;** desde el árbol, 24 m del mausoleo. Propuesta: bruma cerrada a partir de unos 700 m hasta subir a la columna, y ahí se abre.
3. **La puerta puede parecer japonesa** (un torii). Para que sea india: pilares gruesos con capitel, tres vigas juntas y curvas, rizos grandes en las puntas y piezas entre viga y viga.
4. Del depósito al pie de la puerta el agua cae solo 7 m. Con una poza más honda, 12.
5. La columna quita 3 casas y el mausoleo, 2 de la plaza. La puerta sustituye al muro del ojo.
6. En el juego hay que tocar: `hornea.mjs` (X0,Z0,NX,NZ → −128, −640, 14, 9), `isla-bella.js` (el cuadro fijo de 1.024 m no llega al norte) y la cámara (`motor.js` corta a 900 m; hay 1.070 de la peña a la puerta).

## Sin hacer
Nada probado en el juego ni en el portátil, ni fotografiado en el taller. El camino por dentro de la Hoja y del Monte es el de cada boceto. La cuesta de la cantera llega a 0,43. El coste es solo del terreno: las ciudades van aparte.

## Rehacer (desde esta carpeta)
`node _t/todo.mjs` → `python3 _t/campos.py` → `python3 _t/ver.py` → `python3 _t/guarda.py` → `python3 mapa.py` → `python3 _t/v2.py` → `node comprueba.mjs`. La salida A: `python3 _t/salidaA.py`.
