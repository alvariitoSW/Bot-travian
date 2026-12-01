# Ficha de objetivo · Politeia: santuario, puerto, tribunal y la vasija (PL4)

Departamento de la Mesa de la Polis (skill `mesa-polis`). La lee y la comprueba `node gobierno/juez-aspecto.mjs pl4-politeia`.
La nota la pone una sesión que no construyó la tarea (el director). Cambiar las cosas de esta lista es decisión del usuario.

Nota mínima: 8,5

## Lo que se tiene que ver
Lista rehecha en PL5 (30/11) y otra vez en PL6 (1/12) por el pedido del usuario: «otro toque más vivo que no parezca tanto monigote… que se parezca más a las imágenes que te mando». Los puntos 2, 3, 4 y 12 son de PL6.
1. En una partida de polis, la barra de abajo trae un séptimo botón «Politeia» con su icono, y el texto cabe a 390 px; en una partida romana no hay botón ni hueco.
2. La ciudad es **una vista pintada** que cabe entera a 390 px sin deslizar: acrópolis con su gran templo de mármol, casas blancas de teja y cipreses, puerto y mar al atardecer; encima, los siete medallones con su nombre y «Pasar» siempre abajo.
3. Cada lugar (Consejo, Asamblea, Tribunal, Ágora, Santuario, Tu casa, Puerto) abre con **una escena pintada a pantalla completa**, realista y de cine: luz de atardecer o de noche, gente con ropa griega, piedra, madera y fuego. Se reconoce la misma ciudad al fondo (el templo en lo alto).
4. Encima de la escena, abajo, solo una franja oscura con el icono y el nombre del lugar, una frase corta y las acciones en teselas con icono y coste en iconos. La escena no parece una foto fija: algo se mueve (humo, fuego, agua, aves, la luz de la estación).
5. En el santuario, el oráculo dice su frase entre comillas, bien legible, junto a su trípode; el puerto ofrece huésped y boda con objetivos en frases llanas («Corinto, la del istmo») y su dibujo.
6. En el juicio se ven los cinco jueces dibujados, cada uno con su nombre, su piedra de color y si te mira «bien, regular o mal»; el cargo va con el escudo de la casa que acusa. Con huésped sale «Testigo».
7. En el debate, las dos casas están frente a frente con su escudo y sus piedras; lo dicho se cuenta con dibujos y se responde con tres iconos (verdad, callar, mentir).
8. La línea de cifras lleva iconos (pasos, plata, fama, discordia) y el botón «Vasija» sin tapar «Salir».
9. La vasija es un ánfora grande de figuras negras: una banda por estación y una escena distinta por cada cosa que pasó; al tocar una escena sale su frase, una sola.
10. El final del año cabe casi sin leer: emblema del resultado, lo votado con piedras y sello de sí o no, el tribunal, la vasija del año y la fila de años pasados.
11. Cada asunto aprobado aparece dibujado en la ciudad con su cinta; no tapa los medallones y los toques miden al menos 44 px.
12. Nada romano (ni legionarios ni togas ni águilas) y nada moderno a la vista (gorras, gafas, turbantes); sin monedas, sin «Senado»; la lechuza solo en Atenas; consola sin errores. El gran templo es licencia de juego (usuario, 30/11, «2B»).

## Referencias
- Especificación de la tarea: `gobierno/specs/PL4.md` (y la pantalla de partida, `gobierno/specs/PL3.md`).
- Estudio aprobado de Politeia: `gobierno/estudios/POLITEIA.md`.
- Arte propio, CC BY-SA 3.0: `assets/politeia/LICENSE.txt`. Dibujos de cerámica: `js/politeia-arte.js`.
- Lo que señaló el examen SB26 (vasija con las mismas tres figuras, exceso de texto): parte SB26 en la rama `sb26-jueces`.

## Objetivo del usuario en PL6 (30/11): escenas pintadas
«Dale otro toque más vivo que no parezca tanto monigote… que se parezca más a las imágenes que te mando».
Sus láminas no se guardan en el repositorio (CLAUDE.md §7); su ficha de ideas va en `gobierno/estudios/REF-batallas-referencias.md`. Son referencia de estilo; no entran en el juego.
Lo que enseñan: cada lugar es un cuadro realista a pantalla completa (atardecer o noche, ropa griega, mármol, estandartes, mar y acrópolis),
con la barra de cifras arriba y, abajo a la izquierda, solo el icono y el nombre del lugar. Casi nada de texto.
Decidido por el usuario: «2B» gran templo como en sus láminas (licencia de juego); «3A» la lechuza solo en Atenas; planos abiertos con mucha
ciudad en la ciudad, el Puerto y el Ágora, y planos cercanos con gente en Consejo, Asamblea, Tribunal, Santuario y Tu casa; movimiento ligero
encima; la misma ciudad en todas. Las escenas son `assets/politeia/escena-*.webp` (origen y licencia en `assets/politeia/LICENSE.txt`).
El debate, el juicio, la vasija y el final del año siguen con el aspecto de cerámica de PL5 (puntos 5 a 11).

## Captura de partida
- `gobierno/capturas-tarea/PL4-07-ciudad-hito.jpg`: la ciudad con un hito dibujado y su cinta, tras aprobar un asunto (antes de PL5).
- `gobierno/capturas-tarea/PL5-09-vasija-antes.jpg`: la vasija antes de PL5 (las mismas tres figuras en casi todas las bandas).

## Exámenes
Una fila por examen. Lo juzga una sesión que **no** construyó la tarea, mirando las capturas contra la lista y las referencias.
«Cierra: sí» quiere decir que la tarea pide darse por terminada: entonces la nota tiene que ser ≥ 8,5 o el juez da NO APTO.

| Fecha | Tarea | Quién juzga | Nota | Cierra | Capturas |
|---|---|---|---|---|---|
| 28/11/2026 | PL4 | director de la Mesa (Opus), que no construyó | 7,6 | no | gobierno/capturas-tarea/PL4-01-barra-politeia.jpg gobierno/capturas-tarea/PL4-04-juicio-jueces.jpg gobierno/capturas-tarea/PL4-05-vasija.jpg gobierno/capturas-tarea/PL4-07-ciudad-hito.jpg |
| 28/11/2026 | PL4b | director de la Mesa (Opus); hizo los arreglos de PL4b, no PL4 | 8,0 | no | gobierno/capturas-tarea/PL4-04-juicio-jueces.jpg gobierno/capturas-tarea/PL4-05-vasija.jpg gobierno/capturas-tarea/PL4-06-fin-vasija.jpg gobierno/capturas-tarea/PL4-07-ciudad-hito.jpg |
| 30/11/2026 | PL5 (1.er examen) | examinador independiente (agente `verificador`, Opus), que no construyó | 8,3 | no | gobierno/capturas-tarea/PL5-03-consejo-despues.jpg gobierno/capturas-tarea/PL5-08-juicio-despues.jpg gobierno/capturas-tarea/PL5-09-vasija-despues.jpg gobierno/capturas-tarea/PL5-10-final-despues.jpg |
| 30/11/2026 | PL5 | segundo examinador independiente (agente `verificador`, Opus), que no construyó, tras los seis arreglos | 8,6 | sí | gobierno/capturas-tarea/PL5-01-plaza-despues.jpg gobierno/capturas-tarea/PL5-06-puerto-elige-despues.jpg gobierno/capturas-tarea/PL5-07-debate-despues.jpg gobierno/capturas-tarea/PL5-08-juicio-despues.jpg gobierno/capturas-tarea/PL5-09-vasija-despues.jpg gobierno/capturas-tarea/PL5-10-final-despues.jpg |
