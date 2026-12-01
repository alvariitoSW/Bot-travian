# PL7a · Politeia con sentido: reglas del modo «Una época» (01/12/2026)

Manda: `gobierno/estudios/PL7-plan.md` §1, §4 y §6, con las respuestas del usuario (01/12, «Sí a lo recomendado»):
**1A** primera época = Atenas de Solón 594–589 · **2A** quien paga lo eliges tú (tu bolsa, un rico o el pueblo) · **3A** las
batallas se cuentan con escena y resultado según lo preparado. Todo número es **provisional** (licencia de juego) salvo los que
llevan fuente.

## Dónde
- Lógica en `js/politeia.js`, como **`POLITEIA.epoca = { nueva, acciones, jugar, pasar, resumen, firma, migra }`**. Lógica pura,
  corre en Node, estado `E` solo JSON, azar con semilla en `E.rng` (el mismo `az` de mulberry32). No se toca el modo «Un año» (P):
  sus pruebas siguen en verde tal cual.
- Datos en `js/politeia-datos.js`, como **`EPOCAS.solon`** (+ `REMEDIOS`, `TIERRAS`, `FINALES`), cada pieza con `etiqueta`
  («histórico», «probable», «licencia de juego») y `fuente`. Las casas son las de Atenas que ya hay (caballo, delfín, carnero, gallo).
- Prueba nueva: `test/politeia-epoca.test.mjs`. Sin archivos nuevos en `js/` (así no se toca `index.html` ni `sw.js`).

## El estado E (lo mínimo)
`{ v:1, modo:'epoca', epoca:'solon', rng, turno:0..9, pasos:3, plata, pueblo:0–8, concordia:0–10, bonanza:≥0,
lazos:{corinto,egina,megara,egipto,esparta}:0–6, casas:{id:{trato:−3..3, memoria:[{anio,t,s}], deseo}}, suceso:{id,fuerza,ini},
aviso, ley:false, guardia:false, rotos:0, tejos:0, batallas:[], hechos:[], cronica:[], fin:null }`
- `anio = 594 − floor(turno/2)`; `mitad = turno%2 ? 'lluvias' : 'sol'` (*medio año del sol*: primavera y verano; *de las lluvias*:
  otoño e invierno). 10 turnos = 5 años. 3 pasos por turno; «Pasar» acaba el turno aunque sobren pasos.

## El suceso de cada medio año
Cada turno trae **un** suceso: `paz` o una crisis (`deudas`, `hambre`, `peste`, `guerra`, `bandos`) con `fuerza` 2–5. La época
fija los anclas históricas y baraja el resto con la semilla (dos partidas no cuentan la misma historia):
| Turno | Suceso | Historia (etiqueta · fuente) |
|---|---|---|
| 0–1 | deudas (fuerza alta; sigue si no se ataja) | histórico · *Const. Aten.* 2, 5–6; Plutarco, *Solón* 13–15 |
| 3 ó 4 (azar) | guerra: **Salamina** contra Mégara, avisada un turno antes | probable (fecha: licencia de juego) · Plutarco, *Solón* 8–10 |
| 5 ó 6 | peste / miasma: Epiménides purifica la ciudad | probable (fecha: licencia) · Plutarco, *Solón* 12 |
| 8 ó 9 | bandos: Llanura, Costa y Monte; años sin arconte | histórico · *Const. Aten.* 13 |
| resto | paz u hambre (azar; la paz pesa más) | licencia de juego |
- La crisis **aprieta**: al pasar, la fuerza que quede sin atajar baja la concordia; si no se ataja, en el siguiente turno sube 1.
- En paz, el turno ofrece crecer (obras, fiestas, tratados, una boda o embajada con otra tierra). **Pasar en paz no da bonanza.**

## Los remedios (cartas) y quién paga
Cada turno se ofrecen **como mucho 4 cartas** (las que atajan el suceso primero, luego las de crecer) y siempre «Pasar».
Cada carta: qué da, qué cuesta y a quién molesta. Coste `c` en plata (0–3). Si `c>0`, el jugador elige **quién paga**:
- `tu`: de tu bolsa (`plata −= c`; solo si llega).
- `rico:<casa>`: una casa rica paga (liturgia; licencia de juego en 594, las liturgias son del s. V: Lisias 21). Si `c≥2`, la casa
  pierde 1 de trato y lo **apunta en su memoria** («le hiciste pagar el grano en 594»), salvo que la carta sea su **deseo** del año
  (entonces gana 1 y lo apunta como favor). Una casa con trato −3 se niega.
- `pueblo`: impuesto. Si `c≥2`, `pueblo −1` y el pueblo lo recuerda (cuenta para el ostracismo).
Remedios (provisionales): repartir grano (2; hambre 3, peste 1; pueblo +1) · obras públicas (3; deudas 1; bonanza +2 en paz, +1 en
crisis; un hito) · fiesta y sacrificio (1; peste 1, bandos 1; pueblo +1) · tratado con una tierra (1; guerra 2 si es Esparta como
árbitro —Plutarco, *Solón* 10—, hambre 1 si es Egipto; lazos +2) · leva de hoplitas (2; guerra 3; prepara la batalla; Gallo +1) ·
arbitraje entre casas (0; deudas 2, bandos 2; la casa más enfadada +2, la más contenta −1) · purificación (1; peste 3; pueblo −1) ·
banquete a una casa (1, solo `tu`; trato +1) · **tomar guardia** (0, una vez; concordia +2 ya, todas las casas −1, abre el final
«matan al tirano»; Pisístrato, Heródoto 1.59) · **proponer la ley** de la época (solo en las lluvias; la *seisáchtheia*: se vota
según trato de las casas y contento del pueblo; si sale, deudas −3 y concordia +2, Caballo −2 y lo recuerda; *Const. Aten.* 6, 10–12).

## Las casas recuerdan y quieren
- `memoria`: hasta 4 entradas `{anio, t, s:+1|−1}`; cada año nuevo se borra la más vieja de más de 2 años. Las que quedan pesan:
  una casa con 2+ agravios vota contra la ley y, si su trato es ≤ −2, «tiene hombres armados» (cuenta para la guerra civil).
- `deseo`: una carta por año, de su lista (Carnero: arbitraje, grano, ley · Delfín: tratado, obras · Caballo: banquete, que no le
  hagan pagar · Gallo: leva, fiesta). Cumplirlo: trato +1 y favor en memoria. El trato vuelve 0,5 hacia 0 cada año.

## Las tres medidas (siempre arriba)
**Concordia** 0–10 (empieza 6) · **Bonanza** (grano guardado, obras, fiestas; crece en paz) · **Lazos** (suma de tierras; un lazo
≥ 4 «abre la ruta» en barco: solo se marca, `E.rutas`, no se juega).
Al pasar cada turno: concordia −= fuerza sin atajar; −1 si pueblo ≤ 2; −0,5 por casa con trato ≤ −2; +1 en paz o crisis atajada.
Si llega a 0: **stasis** (`rotos++`, concordia 3, bonanza −3, la partida sigue).

## Batallas (3A)
La guerra se avisa un turno antes (`E.aviso`). Al pasar el turno de guerra se resuelve: base + 2 por leva + 1 si un lazo ≥ 3
(aliados) + 1 si Gallo trato ≥ 1 + poca suerte (0–1) contra la fuerza del rival. Gana: concordia +1, bonanza +1, fama al Gallo;
pierde: concordia −2. Se guarda en `E.batallas` `{id:'salamina', anio, gana, por:[motivos]}` con el texto de lo que pasó
(Solón y su poema, Plutarco *Solón* 8). Hueco para el motor: `E.batallas[i].ejercitos` (dos ejércitos) — cuando exista, el mismo
aviso abrirá la batalla jugable y su resultado vuelve aquí.

## Finales (`E.fin = {id, bueno:bool, texto, fuente}`)
Malos (cortan la partida): **guerra civil** (segunda stasis con una casa armada; Tucídides III 81–84) · **ostracismo/destierro**
(pueblo ≤ 1 en dos asambleas de lluvias seguidas: en 594 no existe aún el ostracismo, es destierro por licencia de juego;
*Const. Aten.* 22) · **matan al tirano** (con guardia y dos casas a −3; Tucídides VI 54–59) · **la polis cae** (pierdes la guerra con
concordia ≤ 3 tras la batalla; Tucídides III 27–50, como modelo).
Al acabar los 10 turnos: **el legislador se marcha** (concordia ≥ 7 y ley aprobada; *Const. Aten.* 11, Heródoto 1.29) · **edad de
oro** (bonanza y lazos altos) · **paz honrosa** (guerra acabada con tratado de Esparta como árbitro; Plutarco, *Solón* 10) ·
**aguantas la época** (normal). Gana el primero que se cumpla en ese orden.

## API
`nueva({epoca:'solon', semilla})` · `acciones(E)` → `[{id, nombre, coste, paga:['tu','rico:caballo',…,'pueblo'], objetivos?, da, molesta}]`
· `jugar(E, id, {paga, obj})` → frase de la crónica · `pasar(E)` → cierra el turno (aprieta, batalla, asamblea, finales, siguiente suceso)
· `resumen(E)` → lo que pinta la pantalla (medidas, suceso con su historia, casas con su última memoria y deseo, aviso, fin)
· `firma(E)` → cadena con sucesos, quién pagó y cómo acabó cada año · `migra(E)`.

## Metas (la prueba las exige; 50 semillas × la época entera)
Bots: **demagogo** (fiesta, grano, arbitraje; hace pagar a los ricos), **aristócrata** (leva, obras, banquete, ley; hace pagar al
pueblo), **mercader** (tratado, obras, grano; paga él), **pasivo** (solo pasa) y **torpe** (cartas al azar, paga al azar).
1. Cada estilo llega a un final **no malo** en el **60–85 %** de las semillas (jugar bien no gana siempre).
2. Pasivo: final no malo **< 10 %**. Torpe: por debajo del peor estilo.
3. **Ninguna carta > 40 %** de las jugadas de ningún bot (sin contar «Pasar»).
4. **≥ 40 de 50 firmas distintas** por bot.
5. **Tres caminos**: los tres estilos no son el mejor en la misma medida (concordia, bonanza, lazos): al menos dos medidas distintas.
6. Los finales malos salen todos al menos una vez en las 250 partidas; los buenos, al menos dos de los tres.
7. `E` sobrevive a `JSON.parse(JSON.stringify(E))` en cualquier turno y sigue igual (misma firma).
8. Cada suceso, remedio, batalla y final tiene `etiqueta` y `fuente`.
