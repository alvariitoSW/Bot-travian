# IR · «sky-islands»: una escena hecha entera con código (02/12/2026)

Pedido del usuario (02/12): «¿por qué no podemos crear código para que nos quede algo así?». Estudio de ingeniería reversa.
Propuesta: **P189** en la bitácora.

## Pregunta
¿Cómo consigue esa escena cielo, nubes, agua y hierba sin una sola imagen, y qué de eso cabe en AQVILA en un móvil?

## Fuentes y límites
- Leído: `README.md`, `notes.md` (diario de obra) y `PROMPT.md` (los encargos) del repositorio `StarKnightt/sky-islands`.
- **No leído**: el código (`index.html`). El repositorio **no declara licencia**: se toman ideas, no se copia nada.
- **No visto funcionando**: la red de la sesión bloquea la página. Todo lo que sigue es lo que cuenta su autor.
- La hizo un agente de programación (Claude Code) con tres encargos y rondas de crítica. Es una escena para mirar, no un juego.
- Medida solo en una gráfica de sobremesa (RTX 4060, 1080p, 58–91 fps). **No dice nada de móviles.**

## Observación (hechos, según el autor)
1. **Cielo**: la atmósfera se calcula una vez al cargar y se guarda en una tabla. De esa tabla salen el color del sol, la bruma
   y la luz ambiente. Por eso todo «casa» de color sin retoques a mano.
2. **Nubes**: tienen volumen, se recorren rayo a rayo. Es lo más caro: 22 ms por imagen, bajado a 14 ms con trucos
   (menos resolución y aprovechar la imagen anterior). Solo eso ya gasta casi todo el tiempo de una imagen a 60 fps.
3. **Hierba**: 950.000 briznas fijas y, cerca de la cámara, un **anillo de 300.000 matas que la sigue**. A 6–12 m las fijas se
   esconden y mandan las matas; de lejos se pinta el 40 %. Color, altura y densidad salen de los mismos «campos» del suelo
   (seco, lozano, tierra), así hierba y suelo no desentonan. El viento son bandas de racha que cruzan el prado.
4. **Agua**: pocas ondas de fórmula (bajó de seis a tres: las cortas hacían aguas raras), color según el fondo, orilla sacada de
   la profundidad. Las gotas de la cascada **no se simulan**: cada una sigue una fórmula de caída con viento. Barato.
5. **Calidad por niveles (0–3)**: empieza según la gráfica y **baja sola** si las imágenes tardan. Para recortar parejo,
   las briznas van barajadas (antes, al recortar, islas enteras se quedaban sin hierba).
6. **Método**: un crítico nuevo en cada ronda, que no construyó; apagar capas una a una para cazar fallos; comparar con fotos;
   comprobar que no se juzga con un render por software. El autor admite lo flojo: roca, tierra y la cascada («cinta con textura»).

## Por qué funciona
Una sola fuente de luz y color (la tabla del cielo) y unos mismos campos para suelo y hierba dan coherencia: nada parece pegado.
Y el detalle se pone solo donde mira la cámara.

## Traducción a AQVILA (móvil, 390 px, sin conexión)
| Idea | ¿Cabe? | Cómo quedaría | Dónde |
|---|---|---|---|
| Tabla de cielo | **Sí** (se calcula una vez) | Sol, bruma y luz ambiente de una sola tabla; amanecer, mediodía y atardecer sin fotos nuevas | `js/gfx/ground.js` (`crearCielo`), `js/gfx/campo-mando.js` |
| Nubes con volumen | **No** | Demasiado caras. Ya tenemos sombra de nubes plana (`GLSL_NUBES`); como mucho, una capa plana que se mueve | — |
| Anillo de hierba | **Con cuidado** | Unos miles de matas (no cientos de miles), solo con la cámara cerca; lejos, la textura de hoy | batalla y mapa cercano |
| Campos compartidos | **Sí** | El color de la hierba sale de los mismos pesos que ya pinta el suelo | `js/gfx/ground.js` |
| Rachas de viento | **Sí** | Bandas que cruzan hierba y estandartes a la vez | `js/gfx/estandartes.js` y hierba |
| Gotas por fórmula | **Sí** | Fuentes, acueducto, salpicaduras, polvo y chispas sin simular nada | `js/gfx/vida.js`, batalla |
| Bajar calidad sola | **Ya existe** (`js/gfx/fluidez.js`) | Añadir el barajado para recortar parejo | `js/gfx/fluidez.js` |
| Método del crítico | **Ya lo hacemos** (verificador, juez de aspecto) | Ojo: aquí juzgamos con render por software; el móvil del usuario sigue siendo el juez real | gobierno |

## Coste y riesgo (aproximado)
- Tabla de cielo con tres horas del día: maqueta ≈1,5 M; construirla ≈2 M. Riesgo: cambia el color de todo; lo decide el usuario viendo capturas.
- Anillo de hierba con rachas: maqueta ≈2 M; construir ≈3 M. Riesgo: fluidez con 1.000–2.000 soldados; hay que medirlo en el móvil.
- Gotas por fórmula: ≈1,5 M. Riesgo bajo.
- Lo que el usuario notaría si sale mal: tirones en batalla, o colores que ya aprobó cambiados.

## Versión mínima
Una maqueta con enlace para el móvil: **el mismo campo de batalla a tres horas del día** (amanecer, mediodía, atardecer) con
cielo, sol y bruma sacados de una tabla, y un anillo pequeño de hierba que se mueve con el viento. Con un contador de fluidez
en pantalla. Si en el móvil va fluido y gusta, se construye; si no, se descarta sin tocar el juego.

## Respuesta corta a la pregunta
Sí podemos escribir ese tipo de código. No podemos copiar el suyo, ni mover su cantidad de hierba y sus nubes en un móvil
con una batalla encima. Lo que sí nos llevamos: la tabla de cielo, el anillo de hierba, el viento por rachas y las gotas por fórmula.
