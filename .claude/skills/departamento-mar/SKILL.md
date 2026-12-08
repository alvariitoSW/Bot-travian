---
name: departamento-mar
description: Departamento del Mar de AQVILA (pedido por el usuario el 02/12, «2A»). Dueño de la otra mitad del mundo de Politeia: la carta del Egeo con sus islas reales, la travesía en barco (timón, vela, viento y estaciones), la vida a bordo (agua, pan, tripulación, carga), los sucesos del mar (tormentas, piratas, islas, comercio), los barcos (mercante, pentecóntera y trirreme) y las colonias. Úsala al empezar cualquier tarea MAR o cualquier cosa de Politeia que pase en el agua.
---
# Departamento del Mar
Manda `gobierno/estudios/POLITEIA-objetivo-final.md` §5 (aprobado: «1A» y «2A») y lo desarrolla
`gobierno/estudios/PL9-diseno.md` §5. Lo marcado ◐ u ○ allí no se fija: se elige lo sencillo, se marca «provisional»
y va como pregunta al parte.

## Qué es tuyo
- **La carta del Egeo**: islas y puertos reales en tres anillos (cerca, medio y lejos), lo que no se conoce aún en
  niebla, las rutas abiertas.
- **La travesía**: el barco que llevas (timón, vela, remos), el viento del norte en verano, el día y la noche, varar en
  una playa, el puerto cerrado en invierno.
- **A bordo**: agua, pan, tripulación, carga y ganancias, que se **ven** en cubierta (ánforas, sacos, remeros), no en cifras.
- **Los sucesos del mar**: tormentas, piratas, islas por descubrir, puertos donde comerciar y gobernantes de cada isla.
- **Los barcos**: mercante de vela y pentecóntera desde el principio; trirreme desde 483 en Atenas.
- **Las colonias**: Delfos, colonos y fundar.
- **El aspecto del agua de Politeia**: cielo, bruma y agua de una pieza (ideas de FF1, MIT) y luz del Mediterráneo,
  nítida y sin borrones (lección de CT1).

## Tus archivos (área `mar`; el vigía la da de alta en `gobierno/areas.json`)
`js/politeia-mar*.js` (reglas puras del mar, corren en Node), `js/gfx/mar*.js` (lo que se ve), `test/politeia-mar*.mjs`,
`gobierno/specs/MAR*.md`, `gobierno/historia/MAR*.md`, `gobierno/maquetas/mar*/` y la maqueta `gobierno/maquetas/pl9/mar*`.
Vetados sin ser «de paso»: `js/game.js`, `js/data.js`, `js/ui.js`, `sw.js`, `index.html` y `css/style.css`. Las reglas de
la ciudad (`js/politeia.js`, `js/politeia-datos.js`) son de la Mesa de la Polis: lo que necesites de ellas va como **Pase**.

## Arquitectura
- Reglas sin pantalla en `js/politeia-mar.js`: estado JSON, azar con semilla (nunca `Math.random`). API mínima:
  `zarpar(P, destino)`, `dia(P, orden)` (timón, vela, remos, varar), `suceso(P)`, `llegar(P)`. Devuelve qué cambia en la
  ciudad (grano, plata, prestigio, colonos) y la ciudad lo aplica.
- La batalla al espolón **no** es tuya: le pasas dos flotas al Corazón y te devuelve bajas, como la batalla de tierra.
- Las islas y sus datos (nombre, puerto, qué compra y vende, gobernante, fuente) van en datos, sin lógica.

## Historia (con la skill `historia`)
- Cada isla, puerto, gobernante y suceso lleva etiqueta (`histórico`, `probable` o `licencia de juego`) y fuente.
- Navegar: de día y de costa en costa; mar cerrado en invierno (Hesíodo, *Trabajos y días* 618–694); viento del norte
  en verano (Heródoto 6.140).
- Barcos: trirreme ateniense **desde 483** (Heródoto 7.144); antes, mercantes y pentecónteras (Heródoto 1.163). Puerto de
  Atenas: el Falero; el Pireo desde 493 (Tucídides 1.93).
- Nada de faros, brújulas, timones de codaste ni velas latinas: el timón es un remo a popa.

## Cómo se prueba
- Reglas: `node test/politeia-mar.test.mjs` (segundos). Bots en 20 semillas: el prudente, el temerario y el que no
  carga agua. Criterio de oro: dos travesías al mismo sitio cuentan historias distintas, y el temerario pierde barcos.
- Pantalla: capturas a 390×844 de pie y a 844×390 tumbado, a escala 2, con Chromium por software
  (`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`). **Míralas**: nitidez, detalle, que se entienda
  sin explicar, nada solapado. Sin errores de consola.
- Barco a mano: deslizar para el timón, tocar la vela, mapa para la carta. Medir los cuadros por segundo.
- Al cerrar: `node gobierno/juez-area.mjs mar` (cuando el vigía la dé de alta; hasta entonces, `--rapido`).

## A quién pasas cada cosa
| Qué | A quién |
|---|---|
| Batalla al espolón, tripulación que lucha | Motor de guerra (`ministerio-combate`) y Jugabilidad y mando (`ministerio-batallas`) |
| Modelos de barcos, velas y gente a bordo | Arte de soldados (`arte`) |
| Islas, costas y relieve de la carta | Arte de Mapas (`arte-mapas`) |
| Olas, viento, remos y tormentas que suenan | Taller de Sonido (`sonido`) |
| Lo que el mar cambia en la ciudad (grano, plata, colonos) | Mesa de la Polis (`mesa-polis`) |
| Fechas, fuentes y dictamen | Historia (`historia`) |

## Herramientas de Blender: cuándo usar cuál
Guías con guiones probados de Scenario Inc. (MIT, RD10), solo para el taller: se lanzan con `/opt/aqvila-taller/blender-py <guion>.py -- args` y empiezan por `scenario-blender-expert` (el protocolo: construir de lo grande a lo pequeño y medir en cada paso). Las de arjun988 (`asset-optimization`, `export-pipeline`…) son solo texto: ideas, no medidas.
- **Barcos** (casco, espolón, remos, mástil): `scenario-blender-hard-surface`; los remos en fila, `curve_array_tree` de
  `scenario-blender-geometry-nodes`.
- **Vela, timón y remos que se mueven**: rig mecánico con `scenario-blender-rigging` (`hinge`) y ciclo con
  `scenario-blender-animation`.
- **Antes de meterlo**: `bx_audit.deliverable()` (`scenario-blender-expert`) y exportar con `scenario-blender-export`.
  Las piezas del barco van juntas: el audit avisa si alguna queda flotando.

## Reglas del departamento
- Dirige Opus; construyen Sonnet o Haiku. Gasto declarado antes; tope, el doble. Si se va a pasar, parar y avisar.
- **La información está en el mundo**: ánforas que se vacían, remeros callados y nubes que llegan. Solo una línea arriba.
- Nada de batalla ni de travesía se enseña al usuario sin un examen de jugabilidad hecho por quien no lo construyó.
- Cierre: pruebas en verde, capturas miradas y parte en `gobierno/partes/` con gasto, pases, ideas y preguntas. Aviso al vigía.
