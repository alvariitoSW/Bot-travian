# PL8 · Politeia rediseñada (estudio y maquetas, 02/12/2026)

Mesa de la Polis. Sirve a `OBJETIVOS.md` (órgano Cerebro: la ciudad y su política). Solo diseño: no se tocó el juego.
Por qué: el usuario (02/12) «No entiendo cómo jugar a politeia… ¿No faltan menús? Del congreso, la casa…». Eligió «Parar y rediseñar».

## 1. El juego en una frase
**Cada medio año Atenas trae un problema; tú recorres la ciudad para ganar votos y lo llevas a la asamblea: si lo aprueba,
la ciudad mejora; si no, se agrieta.**

**El fin, dicho a un jugador nuevo**: «Eres el árbitro de Atenas durante 5 años. Tu tarea: que la ciudad **no se rompa**.
Mira tres jarras: Concordia (que no haya guerra civil), Bonanza (pan y plata) y Lazos (amigos fuera). Si la concordia se vacía,
estalla la guerra civil o te destierran. Si llegas al final, tu nombre queda en la historia según cómo las dejes.»
No se gana (decisión del usuario): se **aguanta** y se deja la ciudad mejor o peor. Los 8 finales de PL7 siguen valiendo.

## 2. Qué haces cada medio año (3 cosas, más la cuenta)
1. **Ves el problema** (deudas, hambre, Mégara, peste…) y qué se vota hoy.
2. **Gastas 3 pasos** en lugares de la ciudad: una **casa** (pactar: su voto a cambio de lo que quiere), el **ágora** (el pueblo),
   el **puerto** (tratados y grano), el **santuario** (presagio, calma).
3. **Asamblea**: ves quién vota sí, no o duda; si te faltan votos, convences; y se vota.
4. **Resumen**: qué cambió en las jarras, quién te recuerda qué y qué viene el medio año siguiente.

## 3. Las tres maquetas (`gobierno/maquetas/pl8/`, `?p=mapa|asamblea|casa|resumen`)
| | A · Paseo por la ciudad | B · La mesa del arconte | C · La jornada |
|---|---|---|---|
| Idea | La ciudad pintada es el menú: tocas un lugar y entras | Todo en una pantalla: casas alrededor de una balanza de votos | El medio año es un día guiado: mañana ágora, tarde una casa, noche asamblea |
| Asamblea | Hemiciclo de 21 votos de colores; «Convencer · 1 paso» en quien duda | Balanza Sí/No que se inclina; votan las fichas | De noche, los jefes hablan; tú eliges un argumento que mueve votos |
| Casa | Ficha a pantalla: jefe, quiere, recuerda, trato, pactar | Hoja que sube sobre la mesa, con dos cartas | Conversación con el jefe y dos respuestas (tipo Reigns) |
| Resumen | Jarras con flechas y tres líneas | Crónica en papiro | Sellos sobre la ciudad pintada |
| Ventaja | Se entiende «dónde estás»; la ciudad se ve viva | Lo más rápido; nada escondido | Lo más fácil para empezar; poca lectura de números |
| Riesgo | Más toques para ir y volver | Parece más un tablero que una ciudad | Más guiado: menos libertad |

Capturas a 390×844: `gobierno/capturas-tarea/PL8-{A,B,C}-{mapa,asamblea,casa,resumen}.jpg`; tumbada: `PL8-A-asamblea-tumbado.jpg`.
Recomendación: **A** como base, con la conversación de **C** dentro de la ficha de la casa (el jefe habla con una frase y dos respuestas).

## 4. Qué se reaprovecha de PL7 y PL7h
- **Reglas** (`js/politeia.js`, `POLITEIA.epoca`): época de Solón, 10 medios años, crisis con anclas, Concordia/Bonanza/Lazos,
  memoria y deseo de cada casa, quién paga, Salamina, 8 finales, bots (demagogo 72 %, aristócrata 78 %, mercader 66 % sin final malo).
  Cambia: la ley ya no se vota sola; las «cartas» pasan a ser **acciones en lugares** (grano y tratado → puerto; fiesta y purificar →
  santuario; arbitraje → ágora; leva y pactos → casas). Los «pasos» sustituyen al límite de cartas por turno.
- **Datos** (`js/politeia-datos.js`): casas, jefes, asuntos con `pro`/`contra`/`pueblo` (ya sirven para contar votos), tierras, fuentes.
- **Dibujo** (`js/politeia-arte.js`): emblemas de casa, caras, iconos; láminas `assets/politeia/escena-*.webp`, `vineta-*.svg`, `hito-*.svg`.
- **PL7h**: los arreglos de textos y avisos (rama `pl7h-politeia-guia`) se traen tal cual; la guía de 7 pasos se rehace corta sobre la
  pantalla nueva (3 bocadillos: el fin, los pasos, la asamblea). El botón «?» se queda.
- **Se tira**: la fila fija de cartas bajo la escena y la tarjeta de crisis encima de la ciudad (la crisis pasa a la barra de abajo).

## 5. Plan de construir (tras el «sí» del usuario)
| Paso | Qué | Quién | Gasto |
|---|---|---|---|
| PL8a | Reglas: votos por casa y pueblo, pasos (3), pactos con promesa que se cumple o se rompe; acciones por lugar. Bots: tres caminos, ninguna acción > 40 % | constructor Sonnet | 0,8 M |
| PL8b | Pantalla del mapa de la ciudad y la ficha de casa (de pie y tumbado) | constructor Sonnet | 0,8 M |
| PL8c | Pantalla de la asamblea y el resumen; guía corta de 3 bocadillos | constructor Sonnet | 0,7 M |
| PL8d | Examen de jugabilidad por una sesión que no lo construyó (los 5 minutos: ¿sabe qué hacer y para qué?) | verificador | 0,4 M |
| | Director Opus | | 0,5 M |
| | **Total** | | **≈ 3,2 M (tope 6,4 M)** |

## 6. Historia (skill `historia`)
- La *seisáchtheia* la decretó Solón como arconte con poderes de árbitro (Aristóteles, *Const. Aten.* 6; Plutarco, *Solón* 15). Que la
  asamblea la **vote** es **licencia de juego** (el juego necesita una votación que se pueda ganar o perder); se dirá en su ficha.
- En 594 la asamblea se reunía en el ágora; la Pnyx como sede es de fines del s. VI (licencia de juego: se puede rotular «Asamblea»
  sin «Pnyx» si el usuario lo prefiere). Las 4 casas y sus jefes son inventados salvo Megacles (probable).
- Las láminas `escena-ciudad` y `escena-asamblea` tienen un templo tipo Partenón (posterior, 447 a.C.): ya anotado en PL7h; pendiente.

## 7. Preguntas al usuario (en la página del móvil)
1. ¿Cómo te mueves? (A) Paseo por la ciudad [recomendado] · (B) Mesa del arconte · (C) La jornada guiada.
2. En la casa, ¿hablas con su jefe (una frase y dos respuestas) (A) [recomendado] o eliges entre cartas con números (B)?
3. Pasos por medio año: (A) 3 [recomendado] · (B) 2 (más rápido, menos opciones).
4. Largo de la época: (A) 10 medios años, unos 20 minutos [recomendado] · (B) 6 medios años, unos 12 minutos.
