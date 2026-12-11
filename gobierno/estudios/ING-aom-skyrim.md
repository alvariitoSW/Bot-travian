# ING · Qué nos enseñan Age of Mythology y Skyrim, leído en su disco (10/12/2026)
**Pregunta del usuario (10/12)**: «revisa esos juegos […] como lo que has hecho con el Rome 2: cómo son, cómo funcionan en PC, cómo están diseñados, qué ideas podemos
absorber para mejorar lo nuestro». Mismo trato limpio que Rome II: **solo leer**; nada de su arte, sonido, código, textos, nombres ni cifras exactas entra en AQVILA.
Página para el usuario, con dibujos: `MAPA-aom-skyrim.html` (Artifact «Lo que enseñan AoM y Skyrim»).

## Qué se leyó (disco externo `F:\`)
- **Age of Mythology Extended Edition** (`F:\AGE OF MITOLOGY\Age of Mythology`): reglas en XML legible (`data\protox.xml`, `techtreex.xml`, `corpsedecay.xml`,
  `combatcomparison.xml`) y los 1.208 guiones de animación (`anim\*.txt`). Solo se contó y se leyó; no se abrió ningún `.bar`, modelo ni sonido.
- **Skyrim**: solo están instalados `Skyrim - Meshes.bsa` y `Skyrim - Textures.bsa` (arte). Se leyó **solo su índice** (cuántos archivos y de qué tipo). Sus reglas
  (`Skyrim.esm`) no están en el disco: lo de su diseño sale de lo público (wikis, charlas), como pide `ingenieria-reversa`. No se montaron las `.iso` ni se ejecutó nada.

## Cifras
| | Rome II (2013) | AoM (2002) | Skyrim (2011) | AQVILA |
|---|---|---|---|---|
| Arte | ≈ 30 GB | 2,35 GB el juego entero (75.165 archivos; modelos 447 MB, texturas 215 MB) | 23.424 modelos y 18.670 texturas en los dos archivos instalados | 71 MB |
| Animación | 6.013 | **≈ 7 por soldado** (hoplita: quieto, aburrido, andar, ataque A y B, muerte, volando) · 3,3 de media por guion, mediana 2 | (no instalado) | unas decenas |
| Sonidos | 43.491 | 15.868 | (no instalado) | unos cientos |
| Reglas | 611 tablas | 932 unidades, 613 mejoras, 569 bonus de daño entre 266 unidades militares | (no instalado) | `data.js` + motor |

## Observación
1. **AoM es de nuestra escala.** Un hoplita vive con unas siete animaciones; las mejoras de armadura (cuatro niveles) **cambian el casco y la textura**, no el movimiento.
2. **El sonido va pegado al movimiento.** Cada animación lleva marcas de tiempo: pisada izquierda al 0 %, derecha al 50 %, sonido del golpe un poco antes del impacto, grito de muerte. Así no hace falta mezclar a mano.
3. **Piedra, papel y tijera.** Tres tipos de daño (corte, perforación, aplastamiento), armadura en porcentaje y bonus de daño contra clases concretas (la lanza contra caballería). Se entiende sin leer.
4. **Espectáculo barato.** 109 unidades pueden **salir volando** con una sola animación («volar») y una parábola; 116 participan en **gritos de batalla**. Los caídos se quedan unos segundos y se hunden despacio; la mancha dura más de un minuto.
5. **Decisiones grandes y escasas.** Poderes que se usan una vez por partida, y al subir de edad se elige un dios menor que cambia lo que puedes hacer. Luchar da **favor** (el hoplita deja un poco al morir): la guerra alimenta el otro recurso.
6. **Skyrim, de lejos barato.** De 23.424 archivos de modelos, unos 5.600 son versiones baratas para ver de lejos (terreno, objetos, árboles). Todo el contenido está en datos separados del motor, y por eso los aficionados han hecho más que el estudio. Lo público de su diseño: aprender usando, tambaleo al recibir un golpe fuerte, ciudades con horarios.

## Por qué funciona
AoM se hizo para un PC de 2002, más flojo que un móvil de hoy, y sigue gustando porque **se lee de un vistazo**: contras claros, golpes que suenan, momentos espectaculares contados (un hombre por los aires, un poder divino) y mejoras que se ven en el cuerpo del soldado.

## Traducción a AQVILA (ideas, por orden de valor y coste)
1. **Contras claros** en las tablas de unidades (`js/data.js`, motor de batalla): lanza contra jinete, honda contra el que no tiene escudo. Encaja con «todo en tablas» (GAP).
2. **Sonido marcado en el movimiento** (Animación + taller de Sonido): pisada, golpe, grito en su instante; muchas variantes.
3. **Mejoras que se ven**: bronce y hierro cambian yelmo y textura, no la animación (Arte de soldados).
4. **Una decisión de general por batalla**, histórica y de un solo uso: *devotio* (Decio Mus, Ásculo, 279 a.C.), «a los triarios», augurio antes del choque. Cada una con su voz y su gesto.
5. **Hombres por los aires** con la carga de los elefantes de Pirro (Heraclea, 280 a.C.): una animación «volar» y física. Después de la 1.0.
6. **Gloria por luchar** que alimenta la política (Cerebro): une los dos sistemas por números, sin que la batalla sepa de economía. Después de la 1.0.
7. **De lejos barato** (Skyrim): confirma la receta A de `MAPA-vias.html` (cerca 0 A.D., lejos figuras sencillas).

## Coste y riesgo
1–3: una sesión cada una, dentro del muro (≈ 1,5–3 M). 4: 1–2 sesiones. 5–6: después de la 1.0. Riesgo: que los contras hagan las batallas previsibles (se mide con el bot en `test/sim.test.js`).

## Versión mínima
**Sonido marcado en el movimiento** del hoplita (pisadas y golpe en su instante). Se oye enseguida y no toca reglas.

## Para el vigía
**P-ING2 · Sonido marcado, contras claros y una decisión de general** (ideas 2, 1 y 4 de arriba; 1–3 de la página).
**Aprobada por el usuario (10/12, «Sí, las tres»)**: el vigía la pasa al tablero, detrás de P-ING1 y dentro del muro (BATALLA-VIVA). Orden: primero el sonido
marcado (versión mínima), luego los contras en las tablas y por último la decisión de general (*devotio*, «a los triarios», augurio; una por batalla, con su voz).
Las ideas 4–7 (mejoras que se ven, veteranos, hombres por los aires, gloria al Senado) **no** están aprobadas: quedan para después de la 1.0.
Sirve a OBJETIVOS → Corazón.
