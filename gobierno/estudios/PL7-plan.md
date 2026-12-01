# PL7 · Politeia con sentido · plan (01/12/2026)

Mesa de la Polis. Solo plan: **no se ha tocado el juego**. Encargo: `PROMPT-politeia-y-menus.md`, «Encargo A», con las
«Correcciones del usuario (01/12)», que mandan. Sirve a `OBJETIVOS.md`, órgano **Cerebro** («intrigas políticas… descuidar a
una clase social tiene consecuencias que se ven») y a la visión nueva: simulador de la vida en la Antigüedad.
Página para el móvil con el bucle en imágenes y las tres preguntas: ver el parte `partes/2026-12-01-PL7.md`.

## 0. Lo que hay hoy, medido (no opinado)
Jugada a 390×844 con Playwright (capturas en `gobierno/capturas/pl3/`) y 50 partidas por bot con semilla (`politeia.js` tal cual).

| Bot (50 semillas) | Acaba el año en pie | Plata al final | Fama | Lo que más usa |
|---|---|---|---|---|
| Demagogo (habla, ofrendas, convence) | 46 | 60 | 0,1 | hablar 22 %, ofrenda 22 % |
| Aristócrata (banquetes, bodas, paga) | 38 (7 desterrados) | 19 | 5,6 | **pasar 26 %** |
| Mercader (enviados, compra votos) | 25 (24 desterrados) | 21 | 1,8 | pagar, enviado, comprar 20 % |
| **No hacer nada** | **46** | **149** | **5,0** | pasar 88 % |

**Diagnóstico en tres frases.**
1. **No jugar sigue siendo lo mejor** (el mismo fallo J1 de EV6, 16/11): quien solo pulsa «Pasar» acaba igual de en pie, con más
   plata que nadie y la misma fama. Hacer cosas cuesta y casi no da.
2. **Politeia es una isla**: no lee nada de tu ciudad (grano, barrios, puerto) ni le devuelve nada. Arriba solo hay plata, fama y
   discordia. Lo que votas («Pozos públicos») no aparece en ningún sitio.
3. **Un año y se acaba**: el final dice «sigues en Atenas con tu casa en pie». No hay crisis que atravesar ni nada que dure; las casas
   no recuerdan lo que les hiciste.

Lo bueno, que se queda: las escenas pintadas (PL6), los siete lugares, el año en cuatro actos, el duelo de preguntas, el juicio, los
secretos como precio de los atajos, la vasija como crónica, partidas distintas con cada semilla (50 de 50).

## 1. Qué haría un diseñador de juegos políticos de primera (sin que se pida)
**El bucle en una frase.** *La polis atraviesa un año —de crisis o de paz—; tú decides **quién carga** con cada remedio (tú, las
casas ricas o el pueblo); se ve en la ciudad y **te lo recuerdan** el año siguiente.*
(Quieres: que la polis aguante y prospere → arriesgas: el favor de quien paga → cambia: el grano, los barrios, el puerto y lo que
cada casa piensa de ti.)

**El fin (usuario, 01/12) y cómo se mide.** No hay victoria ni derrota política. Hay **tres medidas a la vista**, siempre arriba:
- **Concordia** (estabilidad): la discordia de hoy, vuelta del derecho (0–6). Si se rompe, hay *stasis*: revuelta en la ciudad, un
  año malo, obras paradas; **la partida sigue** (la guerra civil del juicio, después de la 1.0, saldrá de aquí).
- **Bonanza**: grano guardado, obras hechas, fiestas. Crece en los años de paz si gobiernas bien.
- **Lazos**: trato con otras tierras (Corinto, Egina, Mégara, Egipto y Delfos). Traen grano en el hambre, aliados en la guerra
  y, más adelante, los **viajes en barco** a verlas (solo se deja el hueco: un lazo alto «abre la ruta»).

**Diez reglas del oficio.**
1. **Años encadenados.** El año de Politeia es un año de tu partida; la polis no se reinicia. (Pregunta 1.)
2. **Un suceso por año** que marca el tono: paz, hambre, peste, guerra o deudas. Se anuncia en primavera con un augurio y **aprieta
   cada estación que no se ataja** (la tensión sube durante el año). Pasar ya no sale gratis.
3. **Quién paga** como corazón de cada decisión: de tu bolsa (pierdes plata), de un rico (**liturgia**: gana honor, te debe o le
   debes) o del pueblo (impuesto: baja el contento de los barrios). (Pregunta 2.)
4. **Pocas acciones, con peso.** Seis remedios de ciudad (repartir grano, obras, fiesta, tratado, leva, arbitraje) más las intrigas
   que ya hay; cada estación muestra **cuatro**, no doce. Cada carta dice qué da, qué cuesta y a quién molesta.
5. **Las casas recuerdan.** Cada casa guarda una lista corta de agravios y favores con su año («Le hiciste pagar el trigo en 594»);
   se borran poco a poco. Lo dicen en voz alta en el Consejo y en el juicio.
6. **Cada casa quiere algo concreto** cada año (el Carnero, que perdonen deudas; el Delfín, puerto abierto; el Caballo, que no le
   toquen la tierra; el Gallo, gloria en la guerra). Dárselo es más fácil que comprarla.
7. **Doble sentido con tu ciudad.** Lo que entra: meses de grano, barrios descontentos, si hay guerra. Lo que sale: grano repartido,
   una obra o un hito, contento por clase, una revuelta. (Pregunta 3.)
8. **Se ve de un vistazo.** Concordia, bonanza y lazos en la barra de arriba de Politeia y en la portada (para MN5); la escena pintada
   cambia con ellas: humo y gente gritando en la plaza si hay discordia, graneros llenos y toldos en la bonanza, más barcos con los lazos.
9. **Paz no es aburrimiento.** En los años de paz el juego te ofrece crecer: fiestas, obras, tratados, una boda con otra polis. Es donde
   se gana la bonanza que te salvará en la siguiente crisis.
10. **Enseña historia sin sermón.** Cada suceso cuenta en dos frases lo que pasó de verdad (con fuente) y qué hizo la polis real.

## 2. Material crudo
**Fuentes antiguas (leídas para sacar mecánicas, no adornos).**
| Fuente | Qué da al juego |
|---|---|
| Aristóteles, *Const. Aten.* 2 y 5–12 (Solón, la *seisáchtheia*) | La crisis de las deudas como suceso; el «quién paga» (el árbitro que no contenta a nadie: 11–12, Solón se marcha diez años) |
| *Const. Aten.* 13 | Tres bandos por comarca: **Llanura, Costa y Monte** = nuestras casas Caballo, Delfín y Carnero (histórico) |
| *Const. Aten.* 16; Heródoto 1.59–64 | Pisístrato presta a los campesinos y hay paz y bonanza: **la bonanza también compra concordia** |
| Aristóteles, *Política* V | Por qué cae un régimen: soberbia, afán de ganancia, deshonra, miedo, crecimiento desigual de una parte: cinco causas = cinco formas de subir la discordia |
| Plutarco, *Solón* 14–25 y 26 | Leyes del aceite, del grano y de los entierros (ya son asuntos); Solón **viaja a Egipto**: semilla de los viajes en barco |
| Plutarco, *Pericles* 12 | Las obras públicas dan trabajo a todos: obras = bonanza y calma |
| Tucídides III 70–85 (*stasis* de Corcira) | Cómo se rompe una polis: las palabras cambian de sentido, la venganza encadena. Modelo de la «polis rota» y de la memoria de las casas |
| Tucídides II 47–54 (peste de Atenas, 430) | El suceso «peste»: deja de importar la ley y el rito; licencia de juego si sale en 594 |
| Heródoto 1.30 | Solón visita a Creso: el viaje como premio de los lazos |
| Liturgias (Demóstenes, *Contra Midias*; Lisias 21) | Los ricos pagan coros y naves a cambio de honor: la mecánica de «paga un rico». Son del s. V–IV: **licencia de juego** en 594 |

**Arqueología.** *Óstraka* del Ágora (unos 11 000; un lote de 190 con el nombre de Temístocles escrito por pocas manos: el voto se
fabricaba). *Kleroterion* (sorteo de jurados, s. IV). La Pnyx (la asamblea al aire libre). Graneros y fuentes públicas (fuente
Eneacruno, época de Pisístrato). Uso: arte y textos de los momentos grandes; cada pieza con su fecha y su etiqueta.

**Ideas de otros juegos (skill `ingenieria-reversa`; solo ideas).**
- *Frostpunk*: una crisis que aprieta y leyes que eligen a quién sacrificar; «esperanza» y «descontento» como dos medidas. → el suceso con reloj y el «quién paga».
- *Reigns*: cada carta mueve dos medidas a la vez y los extremos matan. → cada remedio sube una medida y baja otra.
- *Suzerain*: los personajes recuerdan y las consecuencias llegan tarde. → la memoria de las casas.
- *Democracy*: cada medida pesa distinto en cada grupo y se ve la red de causas. → la carta dice a quién molesta.
- *Crusader Kings*: opinión con motivos que caducan; favores como moneda. → agravios con año que se borran.
- *Tropico*: facciones con deseos concretos y un almanaque. → el deseo anual de cada casa.

## 3. Métodos y herramientas
1. **El mapa del bucle en una página** (en la página del móvil: antes y después).
2. **Prototipo de papel de cada acción** (abajo). Números provisionales; los que vengan de fuentes, con fuente; el resto,
   **licencia de juego**.
3. **Tres bots con estilo** (demagogo, aristócrata, mercader) y uno que no hace nada, **50 partidas de seis años** con semilla, en
   `test/politeia.test.mjs` (se amplía la prueba que ya hay).
4. **Prueba de los cinco minutos**: una sesión que no lo construyó juega un año sin leer nada; responde «¿qué amenaza a la polis?,
   ¿qué hiciste?, ¿quién pagó?». Si falla una, se rehace la pantalla, no se añade texto.
5. **Una captura por remedio** con su efecto en la ciudad (pintada y, si se une, la de construir).

**Prototipo de papel (provisional).**
| Remedio | Coste (quién paga) | Ataja | Da | Riesgo |
|---|---|---|---|---|
| Repartir grano | 2 | hambre, peste | concordia | el granero baja; si paga el Caballo, te lo recuerda |
| Obras públicas | 3 | deudas | bonanza (doble en paz), un hito en la ciudad | caras; si paga el pueblo, barrio descontento |
| Fiesta y sacrificio | 1 | peste | contento del pueblo | la piadosa del Santuario quiere la suya |
| Tratado con otra tierra | 1 | guerra, hambre (si es Egipto) | lazos | la casa del puerto (Delfín) celosa |
| Leva de hoplitas | 2 | guerra | gloria al Gallo | la tropa en campaña no vota en otoño |
| Arbitraje entre casas | 0 | deudas | trato con la casa más enfadada | la otra casa se siente vendida |
| Cuarentena (peste) | 1 | peste | — | baja el contento |

**Prueba pequeña que ya se ha hecho** (prototipo de papel en código, `números de juguete`, 50 semillas × 6 años): mide la forma, no el ajuste.

| | Crisis aguantadas | Bonanza media | Acción más usada |
|---|---|---|---|
| **(A) eliges quién paga** · demagogo / aristócrata / mercader | 99 % / 98 % / 100 % | 16 / 20 / 17 | obras 25–30 % |
| **(B) pagas tú siempre** · los mismos | 98 % / 91 % / 90 % | 2 / 2 / 2 | **pasar 30 %** (se acaba la plata) |
| No hacer nada (A o B) | 4 % | 0 | pasar 100 % |

Lectura: con el reloj de la crisis, **no hacer nada por fin pierde**; los tres estilos llegan por caminos distintos (el mercader saca
más lazos, el aristócrata más bonanza); **sin «quién paga», la bonanza se hunde y se vuelve a pasar turno**. Las crisis del juguete
son demasiado fáciles (98 %): el ajuste de verdad apunta a 70–85 %. Guiones: `gobierno/estudios/pl7/bots.cjs` (bots sobre el juego de hoy) y `juguete.cjs` (el prototipo); se ejecutan con `node`.

## 4. Qué demostrará que está bien (sin que lo juzgue quien lo hizo)
1. **Bots, 50 semillas × 6 años**: cada uno de los tres estilos aguanta **≥ 70 %** de las crisis; no hacer nada, **≤ 25 %**; la
   bonanza en paz de los estilos es **≥ 3 veces** la del pasivo; **ninguna acción > 40 %** del total de ningún bot; **≥ 40 de 50**
   historias distintas (firma: sucesos, quién pagó, cómo acabó cada año).
2. **Tres caminos**: cada estilo es el mejor en una medida distinta (concordia, bonanza o lazos).
3. **Una captura por remedio** con su efecto visible (barra de arriba y escena).
4. **Prueba de los cinco minutos** y **examen de una sesión que no lo construyó** (las tres preguntas de arriba bien respondidas).
5. **El usuario en su móvil**: «apetece otro año».

## 5. Cómo se construiría (tras su «sí»; estimación)
| Tarea | Qué se ve | Gasto |
|---|---|---|
| PL7a · Reglas | Sucesos con reloj, quién paga, memoria de casas, años encadenados, tres medidas; bots y metas del §4 en verde (solo Node) | ≈ 1,5 M |
| PL7b · Pantalla | Barra con concordia, bonanza y lazos; cartas de remedio con «quién paga»; augurio de primavera; la escena cambia con las medidas | ≈ 1,5 M |
| PL7c · Puente con la ciudad (si 3A) | Pase a Cerebro: grano, barrios y guerra entran; grano, hito y contento salen (`js/game.js`, sesión de paso) | ≈ 1 M |
| PL7d · Examen | Cinco minutos y examen por otra sesión; capturas; móvil del usuario | ≈ 0,4 M |
Lo que **no** se hace ahora: más lugares, más casas, regímenes nuevos, guerra civil (después de la 1.0), viajes en barco (solo el hueco).

## 6. Las tres preguntas (la página del móvil las enseña con imagen)
1. **¿Cómo pasa el tiempo?** (A, recomendada) Años encadenados: la polis sigue y las casas recuerdan. · (B) Un año suelto cada vez, como hoy.
2. **¿Quién paga los remedios?** (A, recomendada) Eliges tú: tu bolsa, un rico o el pueblo; quien paga se acuerda. · (B) Pagas siempre tú.
3. **¿Se une con la ciudad que construyes?** (A, recomendada) Sí: el grano, los barrios y la guerra de tu ciudad entran en Politeia y lo
   que decides vuelve a ella. · (B) No: Politeia sigue con su ciudad pintada aparte.
