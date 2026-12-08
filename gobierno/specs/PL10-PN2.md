# PN2 (PL10 parte II) · Las 11 derrotas, los 10 finales, la crónica y los arreglos de PL8d

Manda `estudios/POLITEIA-objetivo-final.md`; desarrolla `estudios/PL9-diseno.md` v2 §2.6–2.8 y `estudios/RD11-historias.md`
§3.2. Parte del motor de PN1 (`specs/PL10-PN1.md`): mismas reglas de estado (solo JSON, azar con semilla, sin pantalla).
Todos los números son **provisionales** y viven en `js/politeia-motor-datos.js`. Lo de época lleva `etiqueta` y `fuente`.

## 1. Estado nuevo (se añade a M; `nueva` lo crea; `v: 2`)
- `ciudad.naves` (empieza 20; licencia de juego) — la flota.
- `leyes`: `{ idLey: 'en_pie' | 'derogada' }` (solo las aprobadas). `obras[]`, `rutas[]`, `colonias[]`, `islas[]`: ids hechos.
- `prestamos` (préstamos sin devolver), `juicio` (`null | { desde: paso, causa }`), `ostraka` (`null | paso del aviso`),
  `naufragio` (`null | paso del primer desastre`), `d10` (bool: segundo desastre, se pierde al cerrar).
- `linaje[]`: `{ id, nombre, casa, desde: anio, hasta: anio|null, como: 'inicio'|'heredero'|'bando'|'retiro' }`.
- `logros`: `{ salamina: bool, retiroSabio: bool, crisisVencidas: n, nivel3Vencidas: n }`.
- `avisos`: `{ idDerrota: paso }` — cuándo se avisó por primera vez cada derrota (para la prueba «nunca en dos toques»).
- `libro[]` (solo la estación en curso) y `libroPrev[]` (la estación cerrada): ver §5.

## 2. Acciones nuevas (en `ACCIONES` o `LEYES`/`OBRAS`… de datos; el puerto sigue cerrado en invierno)
| id | lugar | coste | cuándo | efecto |
|---|---|---|---|---|
| `ley_<id>` | asamblea | según ley | dentro de su ventana de pasos, no aprobada | votación (§3) |
| `obra_<id>` | ágora o santuario | plata 15 | desde su paso; una vez | piedad +5, concordia +3; cuenta para «edad de oro» |
| `ruta_<id>` | puerto | plata 10 | una vez cada una | renta +2 de plata en cada cierre |
| `colonia_<id>` | puerto | plata 12, grano 10 | desde paso 2; una vez | grano +0; concordia +2 (salen los sin tierra) |
| `isla_<id>` | puerto | plata 10 | desde paso 8 y naves ≥ 50 | aliada; cuenta para «hegemonía» |
| `naves` | puerto | plata 15 | siempre (salvo invierno) | naves +20 |
| `expedicion` | puerto | plata 5 | verano u otoño, naves ≥ 20 | 50 %: botín plata +25; 50 %: naves −10 y **juicio** (causa «expedición») |
| `devolver` | casas | plata 18 | prestamos ≥ 1 | prestamos −1 |
| `juicio_amigos` | ágora | — | juicio activo y (algún bando ≥ 55 o ley `heliea` en pie) | juicio resuelto |
| `juicio_pagar` | ágora | plata 20 | juicio activo | juicio resuelto y prestamos = 0 |
`prestamo` (ya existe) suma 1 a `prestamos`. Mantener la flota: en cada cierre, plata −`floor(naves/25)`.

**Leyes** (5). Una ley aprobada queda `en_pie`. Efecto en bandos al aprobar; `contra` = bando que la odia.
| id | nombre | pasos | coste | efecto | contra | etiqueta · fuente |
|---|---|---|---|---|---|---|
| `seisactia` | Quitar las cargas (las deudas por la persona) | 0–1 | plata 5 | montaña +8, llanura −8; baja 1 nivel la crisis de deudas | llanura | histórico · *Const. Aten.* 6; Plutarco, *Solón* 15 |
| `clases` | Las cuatro clases por renta | 0–2 | — | llanura +4, montaña −2 | montaña | histórico · *Const. Aten.* 7 |
| `heliea` | Apelar al tribunal del pueblo | 0–4 | — | montaña +5 | llanura | histórico · *Const. Aten.* 9 |
| `tribus` | Las diez tribus | 6–8 | — | costa +6, llanura −6, concordia +5 | llanura | histórico · Heródoto 5.66–69; *Const. Aten.* 21 |
| `naval` | La plata del Laurión, a las naves | 9–10 | — | naves +100, costa +8, montaña +4, llanura −6 | llanura | histórico · Heródoto 7.144; *Const. Aten.* 22.7 |

**Obras** (4, para «edad de oro»): `panateneas` (desde paso 3; probable; la fiesta mayor, h. 566, por tradición tardía:
Eusebio, *Crónica*, y escolio a Elio Arístides), `olimpieo` (templo de Zeus Olímpico, desde paso 4; histórico; Aristóteles,
*Política* 1313b), `tragedia` (concurso de tragedia de Tespis, desde paso 4; probable; *Marmor Parium* A43),
`eneacruno` (fuente de nueve caños, desde paso 4; probable; Tucídides 2.15).
**Rutas** (3): `ponto` (mar Negro, grano), `egipto` (Náucratis; Heródoto 2.178), `occidente` (Sicilia e Italia) —
probable / licencia de juego. **Colonias** (3, reales de la época): `sigeo` (Heródoto 5.94–95), `quersoneso` (Milcíades el
Viejo; Heródoto 6.34–36), `lemnos` (Heródoto 6.137–140). **Islas** (6, las que mandaron naves a Salamina; Heródoto
8.46): `ceos`, `naxos`, `citnos`, `serifos`, `sifnos`, `melos`. Que una isla «se alíe contigo» es licencia de juego.

## 3. Reglas nuevas
- **Votar una ley**: pasa si al menos 2 de los 3 bandos tienen apoyo ≥ 45. La crónica dice el voto de verdad:
  «La asamblea aprueba X (Sí: Llanura y Costa; No: Montaña)» o «La asamblea rechaza X (…)». Si se rechaza, se puede
  volver a intentar (gasta otro rato). El coste se paga solo si pasa.
- **Leyes que caen**: al cerrar, si concordia < 30, la ley en pie que más odia el bando más fuerte se deroga con prob.
  0,3. Al llegar al gobierno alguien de otra casa por su bando (sucesión 2), deroga con prob. 0,5 una ley cuyo `contra`
  sea su bando. Cada derogación deja línea de crónica.
- **Rutas** dan renta en cada cierre (+2 cada una).

## 4. Derrotas (11) — todas avisan al menos una estación antes (`M.avisos[id]` y línea de crónica `tipo:'aviso'`)
Las de PN1 se quedan (2, 3, 4, 5, 6, 7, 9, 11). Se añaden **avisos** a dos que no los tenían:
- d2: cuando un bando baja de 10 por primera vez (`bajo[b] === 1`): «Hombres con puñal bajo el manto; tu guardia murmura».
- d7: cuando la plata queda negativa en un cierre (`negativos === 1`): «Remeros sentados en el muelle sin cobrar».
Nuevas:
- **d1 Ostracismo** (desde 487 a.C., es decir pasos ≥ 9; *Const. Aten.* 22.3–4; Plutarco, *Arístides* 7): al cerrar, si
  2 o más bandos tienen apoyo < 35: si ya había `ostraka` de un paso anterior → derrota d1; si no, `ostraka = paso` y aviso
  «Óstraka con tu nombre en el suelo del ágora». Si no se cumple la condición, `ostraka = null`.
- **d8 Juicio y condena** (Milcíades, 489: multa de 50 talentos; Heródoto 6.136): nace un juicio por expedición
  fallida o al cerrar con `prestamos ≥ 3` (aviso «Te citan en el tribunal; hay testigos en contra»). Al cerrar en un paso
  posterior a `juicio.desde` con el juicio aún abierto → derrota d8. Salida: `juicio_amigos` o `juicio_pagar`.
- **d10 Desastre naval** (Atenas pierde cuatro naves ante Egina, h. 490; Heródoto 6.93): cuando se atiende una guerra
  con la salida `b` (naves) hay riesgo de desastre: `0,15 + 0,2·(naves < 20·nivel) + 0,2·(plata < 0)`; con naves < 10
  la salida `b` no se ofrece. Desastre: naves a la mitad, la crisis no baja. El primero da aviso («Se pierde media
  flota; otro desastre dejará a la ciudad sin mar») y `naufragio = paso`. Otro desastre en un paso posterior → `d10 = true`
  y derrota d10 al cerrar esa estación. `naufragio` se borra si las naves vuelven a 40 o más.
- Orden al cerrar: crisis nivel 3 → d2 → d1 → d8 → d10 → d7 (la primera que toque).
- Nunca se pierde en la estación en que aparece la amenaza (regla de PN1).

## 5. Arreglos del examen PL8d, traducidos al motor
1. **El resumen dice la verdad (libro).** Cada `jugar` y cada `cerrar` apunta en `M.libro` una línea
   `{ que, texto, cambios: { grano, plata, concordia, piedad, naves, llanura, costa, montana } }` con **lo que cambió de
   verdad** (diferencia antes→después, solo claves ≠ 0). Al cerrar, `libroPrev = libro` y `libro = []`. Prueba: en los
   bots, para cada llamada, los cambios del libro = la diferencia real del estado.
2. **Toda amenaza tiene salida.** `amenazas(M)` → `[{ derrota, texto, cuando: 'al cerrar'|'pronto', salidas: [idAccion] }]`
   para crisis de nivel ≥ 2, ostraka, juicio, naufragio, plata < 0, bando < 10 y gobernante ≥ 60 sin heredero. Prueba:
   en cada estado de los bots, cada amenaza tiene al menos una salida que está en `acciones(M)` (o una acción gratis que da
   plata: `gravar`/`prestamo`).
3. **Lo que tienes, a la vista.** `resumen(M)` añade `plata`, `naves`, `estacionN` (1–12) y `de: 12`, `amenazas`,
   `leyes`, y `guia`: «La época dura 12 estaciones, de 594 a 479 a.C. Pierdes si una crisis llega a lo más alto sin
   atender, si te destierran, te condenan, te matan o tu casa se queda sin sucesor. Morir de viejo no es perder.»

## 6. Finales (10) — al llegar a 479 se elige **el más alto** que cumples, en este orden
| # | id | condición | progreso para «rozado» | legado |
|---|---|---|---|---|
| 5 | `salvador` | `logros.salamina` (la guerra de Salamina, paso 11, atendida con naves y naves ≥ 100 en ese momento, sin desastre) | naves/100 | «Las naves de Salamina» |
| 3 | `democracia` | ley `tribus` en pie y concordia ≥ 50 | (tribus?0,5:0)+concordia/100 | «Las diez tribus» |
| 1 | `legislador` | ≥ 3 leyes en pie | leyes/3 | «Tus leyes, en tablas de madera» |
| 4 | `hegemonia` | ≥ 3 islas | islas/3 | «Una liga de islas» |
| 2 | `dinastia` | los 3 últimos del linaje, de la misma casa | iguales/3 | «Tu casa» |
| 8 | `edad_oro` | ≥ 3 obras | obras/3 | la obra primera |
| 6 | `metropoli` | ≥ 2 colonias | colonias/2 | las colonias |
| 7 | `comercio` | 3 rutas | rutas/3 | «Rutas al Ponto, Egipto y el oeste» |
| 9 | `retiro_sabio` | `logros.retiroSabio` (te retiraste con concordia ≥ 60, todos los bandos ≥ 40 y sin crisis ≥ 2) | — | «Un retiro en paz» |
| 10 | `ciudad_libre` | llegar | — | «Atenas, libre» |
**Rozados**: los no cumplidos con progreso ≥ 0,5, cada uno con su falta: «Pudiste ser el salvador: te faltaron 30 naves.»
`M.fin = { clase: 'final', id, nombre, texto, anio, legado, rozados: [{ id, nombre, falta }] }`.

## 7. Crónica de la época (`cronica(M)` → objeto; solo texto, la pantalla es de PN19)
`{ titulo, clase: 'final'|'derrota', id, trama: { id, nombre, linea }, parrafos: [4–5 cadenas], deVerdad: [{ anio, texto,
fuente }], legado, rozados, personajes: [{ nombre, real, etiqueta, fuente, apariciones }] }`.
- **Título**: «Crónica de Atenas, 594–479 a.C.» o, si es derrota, «Crónica de Atenas, 594–{año} a.C.».
- **Párrafos** (estilo de cronista antiguo, frases cortas, tercera persona): (1) quién empezó y cómo estaba la ciudad;
  (2) quiénes gobernaron, en orden, con años y cómo llegó cada uno (del `linaje`); (3) leyes, obras, rutas, colonias y
  crisis vencidas; (4) la gente de la calle de los hilos (Timón y su nieto…) y quién murió; (5) el final o la derrota y el
  legado. Todo sale de los hechos de la partida: dos partidas distintas dan crónicas distintas.
- **Trama** (Booker, vía RD11 §3.2; asignación = licencia de juego): derrota → `tragedia`; final tras repetir alguna
  estación → `renacimiento`; `salvador` → `vencer al monstruo`; `dinastia` → `de pobre a rico`; `legislador` y
  `retiro_sabio` → `viaje y regreso`; `hegemonia`, `metropoli`, `comercio`, `edad_oro` → `la búsqueda`; `democracia` →
  `comedia` (enredos que acaban en pacto); `ciudad_libre` → `vencer al monstruo` si venciste alguna crisis de nivel 3,
  si no `viaje y regreso`. `linea`: una frase que la nombra («Fue una tragedia: …»).
- **Lo que pasó de verdad** (`deVerdad`): una línea por paso jugado (hasta donde llegaste), de `CALENDARIO[i].deVerdad`:
  0 Solón cancela las deudas y reparte a los ciudadanos en cuatro clases (*Const. Aten.* 6–7) · 1 Atenas gana Salamina a
  Megara (Plutarco, *Solón* 8–10; probable) · 2 Solón se va diez años de viaje y vuelven las peleas, con años sin arconte
  (Heródoto 1.29; *Const. Aten.* 11, 13) · 3 Pisístrato pide guardia y toma la acrópolis (Heródoto 1.59) · 4 vence en
  Palene y gobierna hasta su muerte en 527 (Heródoto 1.62–64) · 5 Harmodio y Aristogitón matan a Hiparco (Tucídides
  6.54–59) · 6 Clístenes crea las diez tribus; Cleómenes, expulsado (Heródoto 5.66–72) · 7 Atenas vence a beocios y
  calcidios el mismo día (Heródoto 5.77) · 8 Maratón, con Milcíades (Heródoto 6.102–117) · 9 la plata del Laurión, a las
  naves (Heródoto 7.144) · 10 Atenas se evacúa a Trecén, Egina y Salamina (Heródoto 8.40–41) · 11 victoria en Salamina
  (Heródoto 8.83–96) · cierre: Platea y Mícale (Heródoto 9).
- **Personajes**: todos los que salieron en la crónica (`apariciones > 0` o en el linaje), con etiqueta: los inventados
  dicen «licencia de juego».

## 8. Bots (200 semillas cada uno; `test/politeia-motor.test.mjs`)
pasivo, azar, listo (de PN1, que aprende las acciones nuevas solo lo justo) y **listo con meta** (uno por final: persigue
su final cuando no hay crisis urgente). Metas: ningún bucle muerto; misma semilla, misma partida; pasivo 0 % de finales;
azar < 15 %; listo 50–85 %; listo con repeticiones ≥ 90 %; **cada una de las 11 derrotas y cada uno de los 10 finales salen
al menos una vez** entre todos los bots; ≥ 95 % de derrotas avisadas antes (`avisos` de un paso anterior; se excusa d11 por
muerte súbita); libro que cuadra; toda amenaza con salida; dos semillas, dos crónicas distintas.
