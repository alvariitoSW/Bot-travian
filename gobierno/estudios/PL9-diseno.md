# PL9 · Politeia nueva · documento de diseño · versión 2 · 02/12/2026

**Manda** `gobierno/estudios/POLITEIA-objetivo-final.md` (aprobado por el usuario: «1A»; el mar con su propio
departamento: «2A»). Este documento lo desarrolla. Está ordenado igual que el objetivo: proyecto, gameplay,
jugabilidad, diseño gráfico y el mar. La versión 1 (PL9, misma fecha) queda sustituida. Lo que sirve de ella se queda.

Lo escriben dos papeles, como pidió el usuario («como un profesional, aparte de un historiador»):
- **DIS** · diseñador de videojuegos: qué hace el jugador cada minuto, ritmo, controles y cómo se lee la pantalla.
- **HIS** · historiador (skill `historia`): personas, fechas e instituciones reales, cada dato con su fuente y su dictamen.

Cuando discrepan, se dice (§9) y decide el usuario. Etiquetas: `histórico` (con fuente), `probable` (reconstrucción
razonada) y `licencia de juego` (cambiado para poder jugar, con el motivo).

Sirve a `OBJETIVOS.md`, órgano **Cerebro** («se pueden lograr los caminos del comercio y la política; descuidar a una
clase social tiene consecuencias que se ven»). Es trabajo para **después de la 1.0**, salvo que el usuario lo meta
sacando otra tarea.

---

## 0. PL9 (versión 1) frente al objetivo, punto por punto
| Punto del objetivo | PL9 v1 | Qué hace la v2 |
|---|---|---|
| Vivir la época desde dentro, andando | ✔ ciudad andable, sin botones de acción | Se queda (§3) |
| Tierra y mar, dos mitades del mundo | ◐ el mar era un minijuego de 2–4 días | **El mar es medio juego** con su departamento (§5) |
| Partidas de 30 a 60 minutos por época | ✘ decía 1 hora por vida y 3–4 horas por época | **Una época = 40–50 min**: se juegan 12 estaciones clave con saltos de años entre ellas (§2.2) |
| Decidir *dónde* ocurren las cosas | ◐ lugares sí, pero sin decir qué se decide en cada uno | Tabla de lugares y decisiones (§2.3) |
| Crisis: hambre, deudas, guerra, revuelta, peste | ◐ sueltas, sin reglas | Cada una con su señal en el mundo, su lugar y su salida (§2.4) |
| **La guerra civil se lucha y se puede ganar** | ✘ la guerra civil solo te tumbaba | **Stasis por barrios**: política, dinero o tropas (§2.5) |
| Envejecer, enfermar, morir; te sucede otro | ✔ | Se queda y se aclara cuándo es derrota y cuándo sucesión (§2.6) |
| **11 formas de perder** | ✘ solo 3 causas de caída y «no se pierde la partida» (lo contradice) | Las 11, cada una con aviso, salida y ejemplo de la época (§2.7) |
| **10 finales con crónica** | ✘ solo «lo que hizo él / lo que hiciste tú» | Los 10, cada uno con su condición, su crónica y su nota de legado (§2.8) |
| Varios jugadores, solo pensado | ✘ no estaba | §2.9 |
| Controles: tocar, mantener, arrastrar, mapa; barco con timón; ordenador | ◐ móvil sí; barco tocando islas; sin ordenador | Tabla completa (§3.1) |
| Se aprende jugando, sin manual | ◐ | La primera estación enseña los cuatro gestos (§3.3) |
| **Nítido y con detalle** | ✘ maquetas con casas de juguete y figuras de cajas | Maquetas rehechas con el arte de 0 A.D. (§8) |
| **La información en el mundo, no en cifras** | ✘ arriba: tres jarras con números y plata | Tabla «qué pasa → qué se ve» (§4.2). Arriba solo estación, año, nombre y edad |
| Misma paleta en ciudad, monte y mar | ◐ | §4.1 |
| Egeo con islas reales, estaciones, viento, víveres, tripulación, piratas, tormentas, colonias, trirremes | ◐ víveres, peces y una isla | Todo (§5) |
| Historia correcta | ◐ las láminas de PL6 pintan un Partenón en 594 a.C. | Las láminas no se usan hasta repintarlas; cada edificio lleva su año (§4.3) |

---

## 1. Proyecto
**Vives una época real de una ciudad griega, desde dentro, en la piel de quien la gobierna.** No pulsas botones para
pasar turno: estás allí. Andas por tu ciudad, hablas con la gente, subes al santuario, bajas al puerto y sales al mar.
Pasan las estaciones, envejeces y te sucede otro. Al final, la época se cierra con **una página de crónica**, como la
escribiría un historiador antiguo, que compara lo que hiciste con lo que pasó de verdad.

- **Primera época propuesta: Atenas, del 594 al 479 a.C.**, de Solón a Salamina y Platea. Es la mejor conocida, la de
  PL8, y lleva sola la historia del mar: empieza con mercantes y acaba con 200 trirremes (Heródoto 7.144).
- **Dos mitades del mundo**: la **tierra** (la ciudad en su colina y la comarca) y el **mar** (el golfo Sarónico y el
  Egeo, con islas y puertos reales).
- **Se aprende jugando**: cada persona, ley y suceso es real o lleva su etiqueta. La crónica final cuenta la historia de
  verdad junto a la tuya.
- **Se entra** desde la portada de AQVILA, en «Vive la historia». Queda **aparte** de la campaña romana (280–146 a.C.)
  porque es anterior: no se cruzan las reglas.

> **DIS**: el gancho es **ser alguien en un sitio**, no gestionar cifras. Todo lo que el jugador sabe lo sabe mirando:
> el humo de las casas, el ágora llena o vacía, los barcos del puerto.
>
> **HIS**: 594–479 es el siglo en que Atenas pasa de la deuda y la tiranía a la democracia y al mar. Hay fuentes para
> casi cada año: Heródoto, Aristóteles (*Constitución de los atenienses*), Plutarco (*Solón*, *Temístocles*,
> *Arístides*) y Tucídides.

---

## 2. Gameplay (qué haces y cómo responde el mundo)

### 2.1 Los primeros 5 minutos (la primera estación)
| Minuto | Qué ves | Qué haces |
|---|---|---|
| 0:00 | Portada: el golfo Sarónico al amanecer. Atenas en su colina, Egina y Salamina en el mar | Tocas «Atenas, 594 a.C.» |
| 0:20 | Solón en el umbral de su casa, de cerca. Tres frases: «Los pobres deben tanto que los venden como esclavos. Los ricos temen perderlo todo. Ambos te han elegido árbitro» | Deslizas para seguir |
| 0:50 | La ciudad de mañana. Humo en las casas. En el ágora, gente. Megacles, de los del Caballo, con un aro dorado a sus pies | **Tocas el suelo**: Solón anda hasta allí. Un rótulo pequeño enseña el gesto una vez |
| 1:30 | Megacles, de cerca, con su bocadillo: «Hace tiempo que nadie nos invita a cenar, Solón.» | **Mantienes el dedo** sobre él y eliges una de tres frases |
| 2:30 | Junto a la fuente, un campesino con una piedra de deuda en su campo (los *horoi*) | Hablas: te cuenta su deuda. Es la crisis de esta estación |
| 3:15 | Tocas el botón del **mapa**: la ciudad desde arriba, con los lugares rotulados y un aro donde alguien te espera | Tocas «Colina del consejo»: apareces allí |
| 4:00 | La asamblea en la Pnix, en piedra y gente | Propones **la ley de esta estación**: «se cancelan las deudas» (la *seisáchtheia*) u otra de dos |
| 4:45 | Atardece. Vuelves a casa | **Se cierra la estación**. Una página: qué cambió, contado como un cronista y con imágenes (campos, gente, barcos), sin cifras |

> **DIS**: en cinco minutos el jugador ha usado los cuatro gestos, ha conocido a dos personas y ha tomado una decisión
> que cambia el mundo. No ha leído un manual.
>
> **HIS**: la cancelación de las deudas y los *horoi* son históricos (Aristóteles, *Const. Aten.* 6 y 12.4; Plutarco,
> *Solón* 15). Megacles, de los Alcmeónidas, aparece en Heródoto 1.59–61 (hacia el 560); ponerlo ya en 594 como jefe de
> casa es `probable` (Heródoto 6.125–131: su padre Alcmeón ya era rico y poderoso).

### 2.2 El bucle y el tiempo
- **Bucle corto, una estación (3–5 min)**: sales de casa, vas a 2–4 sitios, hablas, decides, vuelves a casa y lees la página.
- **El sol avanza cuando haces algo** (andar un trecho, hablar o decidir), no con un reloj. Cada estación tiene 4 o 5
  «ratos». Nadie pierde la estación por dejar el móvil en la mesa.
- **Las estaciones mandan**: primavera, asamblea y siembra; verano, mar abierto y guerra; otoño, cosecha, cuentas y
  fiestas; invierno, mar cerrado e intrigas en casa.
- **Una época son unas 12 estaciones jugadas (40–50 min)**. Entre ellas el tiempo **salta** 1 a 15 años. El salto se ve:
  una imagen de la ciudad crecida y una línea de crónica («Pasan seis años. Solón se va de viaje y vuelven las peleas»).
  Las estaciones jugadas son los momentos en que la historia de verdad se decidió.
- La partida **se guarda sola** al cerrar cada estación y al salir.

**Las estaciones de la época 594–479 (el esqueleto; tus actos lo tuercen)**
| Estación | Año | Qué está en juego | Fuente |
|---|---|---|---|
| 1 | 594 primavera | Deudas y esclavitud por deudas: la ley de Solón | *Const. Aten.* 5–12 |
| 2 | 594 verano | Salamina, disputada con Mégara (primer viaje por mar) | Plutarco, *Solón* 8–10 |
| 3 | 590 | Año sin arconte (*anarquía*); te vas o te quedas | *Const. Aten.* 13.1 |
| 4 | 561 | Pisístrato llega herido y pide guardia | Heródoto 1.59 |
| 5 | 546 | **Stasis**: Llanura, Costa y Montaña; batalla de Palene | Heródoto 1.59–64 |
| 6 | 514 | Las Panateneas: la conjura contra Hiparco | Tucídides 6.54–59 |
| 7 | 508 | Clístenes contra Iságoras y el rey espartano Cleómenes en la acrópolis | Heródoto 5.66–73 |
| 8 | 506 | Guerra con Beocia y Calcis; colonos en Eubea | Heródoto 5.77 |
| 9 | 490 | Maratón | Heródoto 6.102–117 |
| 10 | 483 | Plata del Laurión: ¿repartirla o hacer barcos? | Heródoto 7.144; *Const. Aten.* 22.7 |
| 11 | 480 verano | Las Termópilas, Artemisio y la ciudad evacuada | Heródoto 7–8 |
| 12 | 480 otoño | **Salamina** (batalla en el mar) | Heródoto 8.40–96 |
| final | 479 | Platea: se cierra la época y se escribe la crónica | Heródoto 9 |

> **DIS**: 12 estaciones de 3–5 minutos dan 40–60 minutos: lo que pide el objetivo. Si el jugador se aparta de la
> historia (no hay tiranía de Pisístrato porque la impidió), la estación 5 cambia de dueño pero no desaparece: siempre
> hay una crisis a esa altura. El esqueleto no es un guion, es un calendario de tormentas.
>
> **HIS**: las fechas de Pisístrato son discutidas (Aristóteles da cifras que no cuadran del todo, *Const. Aten.*
> 14–17). Se usa la cronología habitual (561, 556 y 546) y se dice en la crónica.

### 2.3 Dónde se decide cada cosa
Cada lugar es un sitio de la ciudad al que llegas andando o con el mapa. Las decisiones no están en menús.
| Lugar | Qué decides allí | Con quién |
|---|---|---|
| **Asamblea** (la Pnix) | Leyes, guerra o paz, ostracismo | El pueblo; votan las casas y sus seguidores |
| **Consejo** (en el ágora) | Qué llega a la asamblea, cuentas | Los Cuatrocientos, que creó Solón (*Const. Aten.* 8.4) |
| **Ágora** | Mercado, rumores, ganarte a la gente | Mercaderes, artesanos y extranjeros |
| **Casas nobles** | Pactos, bodas, préstamos y conjuras | Jefes de las casas (de noche, en sus cenas) |
| **Santuario** (la acrópolis) | Ofrendas, juramentos, la consulta a Delfos | Sacerdotes |
| **Tu casa** | Cerrar la estación, tu familia, tu heredero | Tu mujer, tus hijos y tus esclavos |
| **Puerto** (el Falero; el Pireo desde 493) | Viajes, comercio, flota y colonias | Armadores, remeros y capitanes |
| **La puerta** (al monte) | Campos, minas del Laurión y frontera | Campesinos y pastores |

> **HIS**: en 594 el puerto de Atenas es la playa del **Falero**; el Pireo se fortifica con Temístocles en el 493
> (Tucídides 1.93). La Pnix como lugar de asamblea es posterior a Clístenes (hacia el 500, por la arqueología:
> Thompson, *The Pnyx*, 1982). Antes del 508 la asamblea se reunía en el ágora: `licencia de juego` llamarla «la
> asamblea» en el mismo sitio toda la partida.

### 2.4 Las crisis
| Crisis | Cómo se ve en el mundo | Dónde se afronta | Salidas |
|---|---|---|---|
| **Hambre** | Campos secos, ágora vacía, colas en la fuente, niños flacos | Puerto (traer grano), asamblea (prohibir sacar grano) | Comprar grano por mar, repartir, colonia para los que sobran |
| **Deudas** | Piedras de deuda en los campos, gente atada en el mercado de esclavos | Asamblea, casas nobles | Cancelar deudas (pierdes a los ricos), prestar, esperar |
| **Guerra** | Hoplitas en las calles, fuegos en la frontera, barcos enemigos en el horizonte | Asamblea, puerto, batalla | Pactar, pagar, luchar en tierra (Corazón) o en el mar |
| **Revuelta** | Corrillos que se callan al pasar, pintadas, puertas cerradas | Casas, ágora | Ceder, comprar a los jefes o pasar a la stasis (§2.5) |
| **Peste o sacrilegio** | Humo de piras, cuervos, el santuario cerrado | Santuario | Purificar (Epiménides, *Const. Aten.* 1; Plutarco, *Solón* 12), desterrar al culpable |

### 2.5 La guerra civil se lucha y se puede ganar
Cuando la ciudad se parte (concordia rota o una casa que se alza), empieza la **stasis**. Se juega en el mapa de
Ática dividido en sus tres bandos reales: **Llanura** (los nobles de la tierra), **Costa** (los del mar y el comercio) y
**Montaña** (los pobres del interior). Heródoto 1.59 los llama así. Tú tienes uno; los otros dos están contra ti o
pueden pasarse.

Cada estación de stasis, en cada barrio o comarca, eliges una de tres armas:
- **Política**: hablar con el jefe del barrio, prometer una ley o una boda. Lento y barato; puede pasar al bando.
- **Dinero**: pagar mercenarios o comprar a los jefes. Rápido y caro. Pisístrato volvió con dinero del Pangeo y
  mercenarios de Argos (Heródoto 1.61–64; *Const. Aten.* 15.2).
- **Tropas**: los hoplitas de tu bando contra los del otro. Es una **batalla corta del Corazón** (motor de batallas),
  con las tropas que tengas. Palene, 546: Pisístrato atacó a mediodía mientras el otro bando comía y dormía (Heródoto 1.63).

**Ganas** si tienes la acrópolis y dos de los tres bandos al final de una estación. **Pierdes** (derrota 4) si te
quitan la acrópolis y tu bando se queda solo. Entre medias, cada estación cambia el mapa y la ciudad lo enseña:
casas quemadas, calles vacías, gente que se va.

> **DIS**: tres armas que se cruzan. La política es barata pero lenta; el dinero, rápido pero te deja sin flota; las
> tropas son la batalla, pero cada muerto es de tu ciudad y la ciudad lo recuerda.
>
> **HIS**: la stasis ateniense fue sobre todo de golpes y destierros; batallas en campo abierto hubo pocas (Palene es la
> excepción). Por eso la batalla es una de las tres armas y no la única. La de Corcira (Tucídides 3.70–85) es más
> sangrienta y sirve para otras épocas.

### 2.6 Envejecer, enfermar, morir y quién te sucede
- Envejeces con los saltos de tiempo. A partir de los 60, cada salto puede traer una enfermedad (lo ves: andas más
  despacio, la gente pregunta por tu salud).
- **Muerte natural o te retiras: sigue la partida.** Te sucede el heredero de tu casa si lo preparaste (casarlo,
  educarlo, presentarlo en la asamblea). Si no, uno de **otra casa aliada**, y juegas con él.
- **Caída violenta o política: se acaba la partida** con su derrota (§2.7). Puedes volver al principio de la estación.
- Tu casa en la primera época: **Solón** (de la casa de Codro, *Const. Aten.* 5.3; Plutarco, *Solón* 1). Le siguen,
  según tus actos, un pariente tuyo o los jefes reales de cada momento: **Pisístrato** (pariente lejano de Solón por la
  madre; Plutarco, *Solón* 1, `probable`), **Clístenes** y **Temístocles**.

> **DIS**: así la regla es clara. Morir de viejo no es perder; que te maten o te destierren sí. Y no se vuelve a empezar
> la época entera: solo esa estación.

### 2.7 Formas de perder (11)
Cada derrota **se avisa en el mundo al menos una estación antes** y tiene salida. Nunca se pierde en dos toques. Al
perder: página de crónica de la derrota, como la escribiría un historiador antiguo, y el botón «Volver al principio de
la estación».
| # | Derrota | Te avisa (en el mundo) | Cómo se evita | En esta época | Fuente |
|---|---|---|---|---|---|
| 1 | **Ostracismo** | Óstraka con tu nombre en el suelo del ágora | Ganarte a la Costa y a la Montaña; que salga otro | Desde 487 (Hiparco, hijo de Carmo; Arístides en 482) | *Const. Aten.* 22; Plutarco, *Arístides* 7 |
| 2 | **Asesinato o conjura** | Hombres con puñal bajo el manto; tu guardia murmura | Guardia, castigar a tiempo o deshacer la ofensa | Hiparco, 514 | Tucídides 6.54–59; Heródoto 5.55 |
| 3 | **Golpe de un tirano** | Hombres armados subiendo a la acrópolis; una guardia de porras | Negar la guardia en la asamblea; tener tú la acrópolis | Cilón, h. 632; Pisístrato, 561 | Heródoto 1.59, 5.71; Tucídides 1.126 |
| 4 | **Derrota en la guerra civil** | Barrios con fuegos y bandas | Ganarla (§2.5) | Palene, 546 | Heródoto 1.62–64 |
| 5 | **Conquista o asedio** | Ejército enemigo en la frontera; refugiados en las calles | Alianzas, murallas, batalla, evacuar a tiempo | Atenas tomada por Persia, 480 | Heródoto 8.50–55 |
| 6 | **Hambre y despoblación** | Campos secos, casas cerradas, barcos que se van llenos de gente | Grano por mar, colonia, repartir | Sequía de Tera y Cirene, h. 631 (ejemplo de otra polis) | Heródoto 4.151 |
| 7 | **Bancarrota** | Remeros sentados en el muelle sin cobrar; barcos podridos en la playa | Comercio, minas, impuestos, menos flota | Plata del Laurión, 483 | Heródoto 7.144 |
| 8 | **Juicio y condena** | Te citan en el tribunal; testigos en contra | Amigos en el tribunal, devolver lo perdido | Milcíades, 489: multa de 50 talentos | Heródoto 6.136 |
| 9 | **Sacrilegio o peste** | Cuervos, malos presagios, santuario cerrado | Purificar, desterrar al culpable, Delfos | Maldición de los Alcmeónidas (por Cilón) | Heródoto 5.70–72; Tucídides 1.126 |
| 10 | **Desastre naval** | Tormenta a la vista; flota mal pagada; enemigo más grande | No zarpar con mal tiempo; escoger el estrecho | Atenas pierde cuatro naves ante Egina, h. 490 | Heródoto 6.93 |
| 11 | **Tu casa se extingue** | Tu gobernante viejo, sin heredero presentado | Casarlo, adoptar, preparar un heredero | Caso general (Pisistrátidas expulsados en 510) | Heródoto 5.65 |

> **HIS**: los ejemplos de Melos (416), Sicilia (413), Egospótamos (405) y la peste (430) del objetivo son
> **posteriores** a esta época; valen para la segunda época (Atenas de Pericles). Aquí se usan los de 594–479.

### 2.8 Finales (10)
Al llegar a 479, la época se cierra con **una página de crónica** escrita como la de un cronista antiguo: título,
cuatro o cinco párrafos sobre tus gobernantes, «lo que pasó de verdad» al lado, y **una nota de legado**: qué queda de ti
en la ciudad (una ley, un templo, una ruta o una colonia). La nota se guarda y se ve en la portada.
| # | Final | Condición | Modelo histórico |
|---|---|---|---|
| 1 | **El legislador** | Tus leyes siguen en pie al final (al menos 3 de 5) | Solón (*Const. Aten.* 7–12) |
| 2 | **La dinastía** | Tu casa gobierna en tres generaciones | Pisístrato e hijos (Heródoto 1.64; 5.55–65) |
| 3 | **El padre de la democracia** | La asamblea manda; tribus nuevas | Clístenes (Heródoto 5.66–69; *Const. Aten.* 20–21) |
| 4 | **La hegemonía** | Encabezas una liga de islas por mar | Liga de Delos, 478 (Tucídides 1.96) |
| 5 | **El salvador** | Ganas la gran batalla contra Persia | Temístocles en Salamina (Heródoto 8.83–96) |
| 6 | **La metrópoli** | Fundas 2 colonias al otro lado del mar | Corinto y Siracusa (Tucídides 6.3) |
| 7 | **El señor del comercio** | Tus rutas llegan a Egipto, el mar Negro y el oeste | Náucratis (Heródoto 2.178) |
| 8 | **La edad de oro** | Templos, teatro y sabios en tu ciudad | Pisístrato y las Panateneas; la Atenas de Pericles después |
| 9 | **El retiro sabio** | Te vas por tu propio pie, en paz, con la ciudad entera | Solón y sus diez años de viaje (Heródoto 1.29) |
| 10 | **La ciudad libre** | Llegas a 479 independiente | Platea (Heródoto 9) |

> **DIS**: un final por partida, el más alto que alcances, y en la crónica salen los otros que rozaste («pudiste ser
> el salvador: te faltaron 20 naves»). Eso da ganas de repetir.

### 2.9 Varios jugadores (solo pensado, para más adelante)
- Cada jugador lleva **una casa de la misma ciudad** (las cuatro casas de PL8) o **una ciudad del mismo mar** (Atenas,
  Egina, Corinto, Samos).
- **Por estaciones y a ratos**: cada uno juega su estación cuando puede; la estación se cierra cuando todos han jugado
  o pasan 24 horas. No hace falta estar a la vez: va bien en el móvil.
- La asamblea vota **con votos de verdad** y el mar es compartido: rutas, piratas y ligas.
- No se construye nada de esto ahora. Solo se deja el estado de la partida en JSON por jugador para no cerrarle la puerta.

---

## 3. Jugabilidad (cómo se maneja y cómo se siente)

### 3.1 Controles
| Dónde | Móvil (una mano, de pie) | Ordenador |
|---|---|---|
| Andar | **Tocar el suelo**: vas allí andando | W A S D o clic en el suelo |
| Hablar, entrar | **Mantener el dedo** sobre una persona o un edificio | Clic sobre ella |
| Mirar alrededor | **Arrastrar**; pellizcar para acercar | Ratón con el botón derecho; rueda para acercar |
| Saltar de sitio | Botón fijo de **mapa** (arriba a la derecha); tocas un lugar | Tecla M |
| Responder | Tocar una de las 2–3 frases del bocadillo | Clic o teclas 1, 2 y 3 |
| Barco: timón | **Deslizar** el dedo a izquierda o derecha | A y D, o flechas |
| Barco: vela | **Tocar la vela** para izarla o arriarla | Espacio |
| Barco: remos | Botón de remos (solo en naves de remo) | Mayúsculas |
| Barco: carta | El mismo botón de mapa: la carta del Egeo | Tecla M |

> **DIS**: tocar para andar deja la vista libre y se hace con una mano. La palanca virtual tapa media pantalla.
> **Alternativa**, si al usuario le gusta más: palanca a la izquierda (pregunta de la página).

### 3.2 Ritmo
Pausado, pero **cada 20–40 segundos hay algo que mirar o decidir**: alguien que te llama, una ola, un rumor. Una
estación dura de 3 a 5 minutos, y una época de 40 a 50. Se puede dejar en cualquier momento.

### 3.3 Aprender sin manual
La primera estación enseña los cuatro gestos, uno cada vez, con una mano dibujada que se va sola. La primera travesía
enseña el timón y la vela. Nada más.

### 3.4 Pantalla
- **De pie (390×844)**: arriba, una línea pequeña («Primavera · 594 a.C. · Solón, 44 años»); a la derecha, el botón de
  mapa. Abajo, el bocadillo solo cuando hablas. Nada más.
- **Tumbado (844×390)**: el mundo a lo ancho; el bocadillo, a la derecha.

---

## 4. Diseño gráfico (cómo se ve)

### 4.1 Aspecto
- La luz cálida del Mediterráneo de las láminas del usuario, **nítida y con detalle**: nada borroso, sin efectos que
  emborronen (la lección de CT1).
- La misma paleta en la ciudad, el monte y el mar: ocre, cal, verde oliva y azul del Egeo.
- La ciudad en su colina, con **las casas griegas, el templo, los olivos y los barcos de 0 A.D.** (CC BY-SA 3.0), como
  en las maquetas nuevas (§8).
- Personas con cara, ropa y oficio de su época. **Falta arte**: 0 A.D. trae ciudadanas y sacerdotes romanos y soldados
  atenienses, pero no griegos de a pie con manto (himation). Es un pase al taller de Arte (§7).
- Fluido en un móvil medio: pocas piezas a la vez, sombras sencillas y calidad que baja sola.

### 4.2 La información está en el mundo
Arriba solo hay estación, año, nombre y edad. Lo demás se ve:
| Qué pasa | Qué se ve |
|---|---|
| La gente está contenta | Ágora llena, música, niños jugando |
| Hay hambre | Campos secos, fuente con cola, puestos vacíos |
| Hay deudas | Piedras de deuda clavadas en los campos |
| Hay dinero | Barcos en el puerto, ánforas en los muelles, obras con andamios |
| No hay dinero | Remeros sentados sin cobrar, barcos varados y podridos |
| Una casa te odia | Sus hombres te dan la espalda; su puerta, cerrada |
| Viene la guerra | Hoplitas en las calles, fuegos en la frontera |
| La ciudad crece | Casas nuevas en la ladera tras cada salto de años |
| Peligro para ti | Óstraka en el suelo, hombres con puñal, cuervos |
| El tiempo en el mar | Color del cielo, olas, nubes de tormenta, el viento en la vela |

Se permite **un toque para saber más**: mantener el dedo sobre la cosa (los campos, el muelle) dice en una frase qué
significa. Nunca un cuadro de cifras.

### 4.3 Historia en lo que se pinta
Cada edificio lleva su **año mínimo** y no sale antes:
| Pieza | Desde | Fuente |
|---|---|---|
| Templo de Atenea de piedra en la acrópolis (pequeño, arcaico) | h. 570–560 (antes, uno más sencillo) | Hurwit, *The Athenian Acropolis* (1999) |
| Fuente de las Nueve Bocas | Pisístrato, h. 530 | Tucídides 2.15 |
| Pnix como lugar de asamblea | h. 500 | Thompson, *The Pnyx* (1982) |
| Pireo fortificado | 493 | Tucídides 1.93 |
| Trirremes atenienses | 483 | Heródoto 7.144 |
| Moneda ateniense | h. 550–520 | Kroll y Waggoner, *AJA* 88 (1984) |
| Partenón | 447 | fuera de esta época |

Las láminas `escena-ciudad.webp` y `escena-casa.webp` de PL6 pintan un templo tipo Partenón: **no se usan** hasta que se
repinten.

---

## 5. El mar (la otra mitad del mundo)

### 5.1 Qué es
El mar no es un minijuego: es **la mitad del mundo**. Se sale del puerto en barco y se navega de verdad por el golfo
Sarónico y el Egeo: tú llevas el timón y la vela, el viento y la estación mandan, y a bordo hay que cuidar el agua, el pan
y la gente.

**La carta del Egeo** (el mapa del mar), con islas y puertos reales, en tres anillos:
- **Cerca** (un día): Salamina, Egina, Mégara, Corinto (Lequeo y Cencreas), Eubea (Calcis y Eretria).
- **Medio** (2–4 días): Ceos, Andros, Naxos, **Delos**, Paros, Melos, Tera, Esciros.
- **Lejos** (5–10 días): Lesbos (Mitilene), Quíos, **Samos**, Mileto, **Rodas**, **Creta**, Chipre y Egipto (Náucratis);
  al norte, el Helesponto, camino del grano del mar Negro.

### 5.2 Estaciones y viento
- **En invierno no se navega**: el puerto está cerrado y los barcos, varados. Hesíodo, *Trabajos y días* 618–694:
  navegar en los cincuenta días después del solsticio de verano. `histórico`; cerrar «el invierno entero» es `licencia de juego`.
- **En verano sopla el viento del norte**, los etesios (Heródoto 6.140; Aristóteles, *Meteorológicos* 2.5): ir al sur es
  fácil y volver cuesta. La vela solo sirve con el viento a favor; contra él, remos o esperar.
- Se navega **de día y de costa en costa**. De noche se vara en una playa o se entra en un puerto.

### 5.3 A bordo
| Qué | Cómo se ve | Qué pasa si falta |
|---|---|---|
| **Agua** | Ánforas en cubierta que se van vaciando | Hay que parar en una isla; sin agua, la gente enferma |
| **Pan** | Sacos en la bodega | La tripulación se queja y rema peor |
| **Tripulación** | Remeros en sus bancos, contentos o callados | Si no cobra, se queda en puerto o se amotina |
| **Carga** | Ánforas de aceite y vino de ida; grano, madera o metal de vuelta | Es el dinero de la ciudad |
| **Ganancias** | La bodega llena al volver y la ciudad que lo nota (§4.2) | — |

### 5.4 Lo que pasa en el mar
- **Tormentas**: el cielo se oscurece y el mar se levanta. Decides: buscar playa, aguantar o tirar carga. La flota persa
  perdió cientos de barcos en el Athos (492) y en Eubea (480): Heródoto 6.44 y 7.188–191.
- **Piratas**: velas en el horizonte. Huir, pagar o luchar al espolón. Polícrates de Samos vivía también del saqueo
  (Heródoto 3.39); Tucídides 1.5 lo cuenta como algo normal antes.
- **Islas por descubrir**: la carta empieza con la niebla de lo que no conoces; al llegar se aclara.
- **Puertos donde comerciar**: cada isla compra y vende cosas distintas (aceite ateniense, vino de Quíos, cerámica de
  Corinto, grano de Egipto y del mar Negro).
- **Colonias**: llevas colonos en barco; antes consultas a Delfos. Tera fundó Cirene tras siete años de sequía y un
  oráculo (Heródoto 4.150–158). Atenas puso colonos en Calcis (Heródoto 5.77) y en Salamina.
- **Diplomacia**: en cada puerto, su gobernante real (Polícrates en Samos, Periandro en Corinto, Pítaco en Mitilene).

### 5.5 Los barcos (y cuándo aparecen)
| Barco | Para qué | Desde | Fuente |
|---|---|---|---|
| **Mercante de vela** (ancho, vela cuadrada) | Comercio y colonos | Siempre | `probable`: Casson, *Ships and Seamanship in the Ancient World* (1971) |
| **Pentecóntera** (50 remeros) | Guerra, viajes largos y piratas | Siempre | Heródoto 1.163 (los foceos) |
| **Trirreme** (170 remeros, 200 a bordo) | Flota de guerra y batalla al espolón | Atenas: **483**, con la plata del Laurión | Heródoto 7.144; Tucídides 1.13–14 |

**Batalla al espolón** (con el Corazón, motor de batallas): embestir al enemigo, romperle los remos o pasar entre su
línea (*diekplous*: Heródoto 6.12, Lade 494). La tripulación entrenada gana. Es la estación 12 (Salamina).

> **DIS**: el mar tiene su bucle propio de 3–5 minutos: zarpar, leer el viento, decidir en la tormenta o ante el
> pirata, llegar y comerciar. Igual que la ciudad: un sitio donde estar, no un menú de rutas.
>
> **HIS**: antes del 483 Atenas no tiene una flota de verdad: en la guerra con Egina pidió 20 naves prestadas a Corinto
> (Heródoto 6.89). El jugador vive ese cambio: de pedir barcos a tener 200. Es la mejor lección de la época.

### 5.6 El Departamento del Mar
Lo pidió el usuario («2A»). Su guía: `.claude/skills/departamento-mar/SKILL.md`. Es dueño de la carta del Egeo, la
travesía, la vida a bordo, los sucesos del mar, los barcos y la colonización. La batalla al espolón la hace con
Combate (motor) y Jugabilidad y mando; el arte de barcos e islas, con Arte y Arte de Mapas; la historia, con `historia`.

---

## 6. Personajes reales (primera época)
| Persona | Papel en el juego | Fechas | Fuente | Dictamen |
|---|---|---|---|---|
| **Solón** | Primer gobernante (tú) | arconte 594; n. h. 638–630 | *Const. Aten.* 5–12; Plutarco, *Solón*; Heródoto 1.29–30 | histórico; la edad, probable |
| **Megacles** (Alcmeónida) | Jefe de la Costa; aliado o rival | activo h. 560–545 | Heródoto 1.59–61, 6.125–131 | histórico; en 594, probable |
| **Licurgo** (no el espartano) | Jefe de la Llanura | h. 560 | Heródoto 1.59 | histórico |
| **Pisístrato** | Jefe de la Montaña; tirano o sucesor | 561–527 | Heródoto 1.59–64; *Const. Aten.* 14–17 | histórico; fechas discutidas |
| **Hipias** e **Hiparco** | Hijos de Pisístrato | 527–510; Hiparco muere en 514 | Tucídides 6.54–59; Heródoto 5.55–65 | histórico |
| **Harmodio** y **Aristogitón** | La conjura de 514 | 514 | Tucídides 6.54–59 | histórico |
| **Iságoras** | Rival de Clístenes | 508 | Heródoto 5.66–74 | histórico |
| **Cleómenes I** | Rey de Esparta en la acrópolis | 508 | Heródoto 5.72 | histórico |
| **Clístenes** | Sucesor posible; la democracia | 508 | Heródoto 5.66–69; *Const. Aten.* 20–21 | histórico |
| **Milcíades** | Maratón; juicio | 490–489 | Heródoto 6.103–136 | histórico |
| **Temístocles** | Flota y Salamina | 493–480 | Heródoto 7.143–144, 8; Plutarco, *Temístocles* | histórico |
| **Arístides** | Rival; ostracizado en 482 | 490–479 | Plutarco, *Arístides* 7 | histórico |
| **Polícrates** | Señor de Samos (en el mar) | h. 538–522 | Heródoto 3.39–60 | histórico |
| **Periandro** | Tirano de Corinto (en el mar) | h. 627–587 | Heródoto 3.48–53, 5.92 | histórico; fechas, probable |
| **Pítaco** | Gobernante de Mitilene (en el mar) | h. 590–580 | Aristóteles, *Política* 1285a | histórico |
| Gente de la calle (campesino endeudado, remero, mercader de Egina) | Crisis y pistas | — | Tipos de la época | licencia de juego (nombres inventados) |

Las cuatro casas de PL8 (Caballo, Delfín, Carnero y Lechuza) siguen siendo el reparto de la política, cruzadas con los
tres bandos de Heródoto (§2.5). En PL8 Megacles es el jefe del Caballo; aquí se queda así y el Caballo pasa a ser la casa
de la Costa, como dice Heródoto 1.59 (`licencia de juego`: el nombre de la casa es nuestro).

---

## 7. Tamaño en sesiones y orden de construcción
Dirige Opus; construye Sonnet. Una sesión de unos 1,5 M de gasto, salvo que se diga.
| Orden | Tanda | Qué | Sesiones |
|---|---|---|---|
| 1 | **PL10 · motor** (Node, con bots) | Estaciones, ratos, saltos de años, las 11 derrotas, los 10 finales, la crónica; los 3 arreglos del examen PL8d | 2 |
| 2 | **PL11 · ciudad andable** | La colina de la maqueta nueva, tocar para andar, mantener para hablar, mapa para saltar, bocadillos, la información en el mundo | 3 |
| 3 | Examen de jugabilidad (quien no la construyó) | Estaciones 1–3 jugadas en el móvil | 1 |
| 4 | **PL12 · stasis** | Ática en tres bandos; política, dinero y tropas; batalla corta con el Corazón | 2 |
| 5 | **MAR1 · travesía** (Departamento del Mar) | Barco con timón y vela, viento, día y noche, a bordo, Salamina y Egina | 2 |
| 6 | **MAR2 · carta del Egeo** | Islas reales, puertos, comercio, piratas y tormentas | 2 |
| 7 | **MAR3 · flota y espolón** (con Combate) | Trirremes desde 483, batalla de Salamina | 3 |
| 8 | **MAR4 · colonias** | Delfos, colonos y fundar | 1 |
| 9 | **PL13 · crónica y finales a toda pantalla** | Las páginas de crónica y la nota de legado en la portada | 1 |
| 10 | Arte (pase) | Griegos con manto (himation) y las láminas repintadas sin Partenón | 2 |
| 11 | Examen final de la época | Partida entera, 40–50 min, en el móvil | 1 |
| **Total** | | | **≈ 20 sesiones, ≈ 30 M** |

Varios jugadores: no entra. Se piensa cuando la época de un jugador esté terminada.

---

## 8. Maquetas (fuera del juego, `gobierno/maquetas/pl9/`)
Rehechas con el arte de 0 A.D. del juego (casas y templo griegos, olivos, cipreses, barcos y personas), sin borrones:
| Maqueta | Qué enseña | Capturas |
|---|---|---|
| **La ciudad andable** (`polis.html`) | Atenas en su colina sobre el Falero, en 594: casas en terrazas, templo arcaico pequeño, ágora de tierra con puestos, humo, campos verdes y secos, mercantes en la playa. Tocar para andar, mantener para hablar con Megacles, mapa para saltar | `PL9b-polis-*.jpg` |
| **Un trozo de mar** (`mar.html`) | De Salamina a Egina con el mercante: timón, vela, viento del norte, ánforas de agua en cubierta, y una **decisión a bordo**: se acerca una tormenta | `PL9b-mar-*.jpg` |

Las maquetas de PL9 v1 (`intro.html`, `ciudad.html`, `barco.html`) quedan como estaban, para comparar.

---

## 9. Donde el diseñador y el historiador no están de acuerdo
| Punto | DIS | HIS | Propuesta |
|---|---|---|---|
| Duración de una época | 40–50 min: 12 estaciones con saltos | Que se vean los años, no solo los momentos famosos | Saltos con imagen de la ciudad crecida y una línea de crónica (§2.2) |
| Trirremes | Desde el principio: lucen | En Atenas, no antes de 483 | Mercante y pentecóntera al principio; la trirreme es el premio de la estación 10 |
| Guerra civil | Batalla siempre: es lo emocionante | En Atenas fue de golpes y destierros, poca batalla | Tres armas: política, dinero y tropas (§2.5) |
| Al caer por política | Volver a la estación, sin castigo | La caída es parte de la historia | Se acaba la partida con su crónica; puedes volver al principio de la estación (pregunta 3) |
| Personas | Con caras y ropas ricas ya | Los romanos de 0 A.D. llevan ropa romana | Se usan ya en las maquetas y se marca; el arte griego es un pase (§4.1) |

---

## 10. Dictamen histórico
**APTO CON NOTAS.** Fechas, personas y sucesos de 594–479 con fuente antigua (§2.2, §2.7, §6). Anacronismos que se evitan:
Partenón, trirremes antes de 483, Pireo antes de 493, Pnix antes de h. 500 y moneda antes de h. 550. Licencias de
juego: cuatro estaciones (el año ático empezaba en verano), el invierno entero sin navegar, la asamblea en el mismo
lugar toda la época, los nombres de la gente de la calle y Megacles como jefe ya en 594. Avisos: las láminas de PL6, NO
APTAS hasta que se repinten; las figuras de 0 A.D. visten a la romana (provisional).
