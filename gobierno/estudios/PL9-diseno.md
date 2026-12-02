# PL9 · Politeia nueva: «El gobernador del momento» · documento de diseño · 02/12/2026

Sesión PL9 (diseño; no construye el juego). Sirve a `OBJETIVOS.md`, órgano **Cerebro** («se pueden lograr los caminos del
comercio y la política; descuidar a una clase social tiene consecuencias que se ven»). Es trabajo para **después de la 1.0**
salvo que el usuario lo meta sacando otra tarea.

Escrito a dos voces, como pidió el usuario («diseña como un profesional, aparte de un historiador que es creador de
videojuegos»):
- **DIS** · el diseñador de videojuegos: bucle, ritmo, interfaz de móvil, qué hace el jugador cada minuto.
- **HIS** · el historiador (skill `historia`): Grecia arcaica y clásica, personas reales, instituciones, vida diaria y mar.
Cuando no están de acuerdo, se dice y se deja la decisión al usuario (§11).

Fuentes de la visión: bitácora del 02/12, ~20:40, ~20:45, ~21:08, ~21:11 y ~21:20. Base: «Paseo por la ciudad» (PL8, rama
`pl8-politeia-paseo`) y su examen PL8d (nota 7,7). Paisaje: FF1 (Fjord Flight, MIT) y RD7 (Tíber en barca). Maquetas: §12.

---

## 0. La visión en una frase
**Eres el que gobierna tu polis en este momento de su historia: una persona real, de una casa real, con su biografía.
Andas por tu ciudad en la montaña, hablas con la gente, sales al monte a caballo y al mar en barco; las estaciones pasan,
envejeces, y cuando caes, otro toma tu sitio. Al final, la historia compara tu vida con la del personaje de verdad.**

> **DIS**: el gancho no es «gestionar»: es **ser alguien**. El jugador no pulsa «pasar turno»; vive una jornada por
> estación y la estación se acaba cuando vuelve a casa a dormir. El sistema de política de PL8 (casas, jefes, promesas,
> asamblea, jarras) se queda entero; lo que cambia es **cómo llegas a él**: andando, no por menús.
>
> **HIS**: y el personaje no es inventado. Cada polis empieza con quien la gobernó de verdad, en su año. Lo que el
> jugador aprende es el contraste: «Solón se marchó diez años de viaje; tú te quedaste y te hicieron tirano».

---

## 1. Qué haces en los primeros 5 minutos
| Minuto | Qué ves | Qué haces |
|---|---|---|
| 0:00 | Portada: un mar al amanecer y seis polis sobre una carta | Tocas una polis (Atenas, 594 a.C.) |
| 0:20 | **Intro del personaje**: lámina de Solón, su casa, su año. Tres frases de biografía. «Lo que hizo él» y una línea: «Tú puedes hacerlo igual, mejor o peor» | Deslizas para seguir (sin botón «Empezar») |
| 1:00 | La ciudad pequeña en su colina, a vista de cámara de cine (bajando del cielo, como FF1). Tu figura en la puerta de tu casa | Tocas el suelo: andas hacia allí |
| 1:30 | Primera persona en la calle: Megacles, jefe del Caballo, junto al ágora. Bocadillo con lo que quiere | Te acercas: el bocadillo se abre con 2–3 respuestas escritas como frases tuyas |
| 2:30 | El sol se ha movido. Arriba: «Primavera · año 1 · Solón, 44 años» y las tres jarras de PL8 | Andas al puerto. Un mercader de Egina pide un tratado |
| 3:30 | Tocas el medallón del **mapa**: la ciudad se ve desde arriba, con los lugares rotulados | Tocas «Santuario»: apareces allí (salto) |
| 4:30 | Atardece. Tu casa brilla | Vuelves a casa: **la estación se cierra**. Resumen de una pantalla: qué cambió y por qué |
| 5:00 | Verano. La ciudad tiene una casa más en la ladera (crece) | Sigues |

> **DIS**: cinco minutos = **una estación**. Cuatro estaciones = un año. Un gobierno dura de 3 a 15 años según cómo lo
> hagas; una partida corta (una vida) dura ≈ 1 hora; una «época» (tres o cuatro gobernadores) ≈ 3–4 horas en ratos.

---

## 2. El bucle
**Bucle corto (una estación, 3–5 min)**: salir de casa → andar o saltar a 2–4 sitios → hablar, prometer, ver → volver
a casa → resumen.
**Bucle medio (un año)**: primavera (siembra, asamblea), verano (mar abierto, guerras), otoño (cosecha, cuentas, fiestas),
invierno (mar cerrado, intrigas en casa, frío). Cada estación **cambia qué se puede hacer**: no hay viajes por mar en
invierno; la cosecha se recoge en otoño; las guerras son de verano.
**Bucle largo (una vida)**: envejeces un año cada cuatro estaciones. A ciertas edades salta un suceso (enfermedad,
heredero, rival que crece). Caes por vejez, por asesinato, por destierro o por guerra civil. **Te sucede otro**: el
siguiente gobernador histórico si la historia sigue su curso, o el que tus actos hayan hecho subir (tu hijo, un rival,
un tirano).
**Bucle de época**: la polis crece de núcleo pequeño a ciudad; al final, la **crónica** compara tu época con la real.

> **DIS** · el tiempo: **no hay reloj que corra solo**. El sol avanza **cuando haces algo** (andar un trecho, hablar,
> mirar un sitio): unas 3–4 cosas por estación. Así nadie pierde la estación por dejar el móvil en la mesa, y el ritmo lo
> marca el jugador. Es el «tiempo por acciones» de los juegos de gestión con día, no el turno vacío.
>
> **HIS** · el año griego no empieza en enero: el ático empezaba en verano (Hecatombeón). Para el jugador, **cuatro
> estaciones** se entienden mejor; se marca como licencia de juego. Lo que sí es real y se respeta: el mar cerrado en
> invierno (Hesíodo, *Trabajos y días* 618–694, aconseja navegar solo a finales del verano), la cosecha del grano a
> comienzos del verano y la del olivo a finales de otoño, y la guerra de verano.

---

## 3. Cómo te mueves (sin botones de acción)
Dos formas, como pidió el usuario:
1. **Andando**: tocas el suelo y tu figura va hasta allí por las calles. Arrastras con un dedo para girar la cámara;
   pellizcas para acercar. Al llegar junto a una persona o un lugar, **se abre su bocadillo** (nada de botones «Hablar»).
2. **El mapa (salto)**: un medallón redondo arriba a la derecha (el único botón fijo). Abre la ciudad vista desde arriba
   con los lugares rotulados y quién te espera en cada uno; tocas uno y **apareces allí** (cuesta lo mismo que andar:
   el sol avanza un poco).

**Hablar** no es un menú de verbos: el bocadillo de la persona dice lo que quiere, y debajo salen **2–3 frases tuyas**
(«Te daré la cena que pides», «Hoy no, Megacles», «¿Y qué me das tú?»). Tocar una frase es decirla. Cada frase lleva su
coste o su efecto pequeño debajo, en palabras.

**Salir de la ciudad**: la puerta de la muralla. Andando hasta ella, se ofrece el caballo («Salir al monte a caballo»):
la cámara se abre a la comarca (granjas del Carnero, el santuario de la frontera, el lindero con Mégara). El puerto ofrece
el barco (§6).

> **DIS** · por qué «tocar para andar» y no una palanca virtual: el móvil va **de pie** y con una mano. La palanca tapa
> media pantalla y cansa. Tocar el destino es lo de los juegos de ciudad de móvil y deja libre la vista. La palanca
> queda solo para el caballo y el barco, donde moverse es el juego.
>
> **DIS** · lo que **no** se quita: el resumen de la estación y la asamblea siguen siendo pantallas (son momentos, no
> sitios). «Sin botones» quiere decir **sin botones de acción en la ciudad**, no sin ninguna pantalla.

**Pantalla de pie (390×844)**: arriba una línea (estación · año · nombre y edad · tres jarras · plata). Abajo, el
bocadillo cuando hay conversación. Nada más. **Tumbado (844×390)**: la ciudad a lo ancho, el bocadillo a la derecha.

---

## 4. Cómo se gana y cómo se pierde
- **No hay «perder la partida» al caer**. Pierdes **tu vida**, no la polis. El siguiente gobernador hereda la ciudad tal
  como la dejaste (con sus deudas, enemigos y obras). Es la regla de PL8 «destierro y vuelta» ampliada a generaciones
  (POLITEIA.md §5, ◐ «si caes, sigue tu heredero»).
- **Se pierde la época** si la polis se rompe: guerra civil dos veces seguidas, ciudad tomada por un vecino, o el pueblo
  pasa hambre tres estaciones. Pantalla de final con la causa en una línea (como PL8, que el examen puntuó 9,0).
- **Se gana la época** si llegas al año final (Atenas: de 594 a 508) con la polis entera. La nota no es «ganar o perder»
  sino **la crónica**: para cada gobernador, **«Lo que hizo él / Lo que hiciste tú»** y un sello: *igual*, *mejor*, *peor*.
- **Caminos** (enlazan con la 1.0): **comercio** (rutas abiertas por mar, §6), **política** (leyes, concordia entre casas)
  y, en el juego grande, **armas** (lo manda a la batalla).

> **HIS**: el sello no juzga si fue «bueno», sino qué pasó con la polis: Solón dejó leyes y se fue; Pisístrato trajo
> calma y obras pero fue tirano. El texto final lo dice con fuente.
>
> **DIS**: y una regla de ritmo que pide el examen de PL8: **la partida mala no puede acabar en dos toques**. Con
> estaciones, una mala racha tarda al menos un año en romper la polis y se avisa antes (las jarras tiemblan).

---

## 5. La ciudad que crece en la montaña
Empiezas en **un núcleo pequeño**: la roca con el santuario arriba, unas veinte casas, el ágora de tierra, un camino al
puerto o a la playa. Cada estación, según tus obras y la bonanza, se añaden casas en la ladera; las obras públicas
(fuente, pórtico, templo, murallas) aparecen **cuando el jugador las paga y en su época**.
Los edificios salen **del city builder actual** (modelos de 0 A.D., griegos de la facción helena, CC BY-SA 3.0) colocados
en una montaña hecha con fórmulas (como FF1: sin modelos de terreno). Luz de hora dorada, bruma del color del cielo.

Lugares (los seis de POLITEIA.md §4, colocados en la ladera, de abajo arriba): **puerto · ágora · tu casa · tribunal ·
consejo · santuario**, más los **jardines** (huertos y olivos junto a la fuente) y **la puerta** (al monte).

> **HIS** · cuidado con lo que se pinta por año. En 594 en Atenas **no hay Partenón** (447–432), ni moneda ateniense
> acuñada (≈ 550–520, las «Wappenmünzen»), ni ágora de piedra con pórticos (la Estoa Real es de ≈ 550–500; la
> Poikile, ≈ 460). Arriba hay un templo arcaico de Atenea de madera y piedra, abajo un espacio abierto de tierra. La
> fuente de las Nueve Bocas (Eneacruno) es de Pisístrato. **La ciudad crece con la historia**: el jugador ve aparecer lo
> que construye él o su sucesor. Pausanias 1.14; Tucídides 2.15; Camp, *The Athenian Agora* (1986).
>
> **DIS** · por eso «crece» funciona tan bien: es la recompensa que se ve. Cada estación, algo nuevo en la ladera.

---

## 6. El viaje por mar (minijuego)
Para **abrir una ruta** de comercio o hacer **diplomacia** con otra polis, sales del puerto en barco. Pantalla propia,
con el paisaje de FF1: cielo, bruma y agua de una sola función de color, islas en el horizonte, cámara de cine.
- **Días en el mar**: cada día dura ≈ 30–40 s de juego. De noche no se navega: se **varan en una playa** o en una isla.
- **Víveres**: agua y pan (bajan cada día). **Pescar** (tocar el banco de peces que salta) repone comida o llena la bodega
  para **vender pescado** en salazón.
- **Rumbo**: tocas la isla a la que quieres ir; el barco gira hacia ella. Arrastrar el dedo a izquierda o derecha corrige
  (timón). El viento sopla de un lado: ir contra él es lento.
- **Sucesos**: calma chicha, temporal, piratas tirrenos o samios, un barco amigo, una isla con agua.
- **Al llegar**: una escena corta en el puerto de la isla con su gobernante real (Polícrates en Samos, Periandro en
  Corinto, Pítaco en Mitilene): un tratado, un regalo, una ruta. Lo que traes cambia la bonanza de tu polis.

> **HIS** · cómo se navegaba de verdad: **cabotaje**, de cabo en cabo y de isla en isla, con la costa a la vista; de día;
> se dormía en tierra. El mercante arcaico era un barco ancho de vela cuadrada y pocos remos; la pentecóntera (50 remos)
> era de guerra y de los foceos (Heródoto 1.163). La carga típica de Atenas: **aceite** en ánforas (las «SOS», siglos
> VII–VI); de fuera venía **grano** (Mar Negro, Egipto). El pescado salado (tarichos) se comerciaba mucho. Solón viajó
> diez años tras sus leyes, a Egipto y a Chipre (Heródoto 1.29–30; Plutarco, *Solón* 25–26): el viaje es historia, no invento.
> Mar cerrado de noviembre a marzo: licencia de juego cerrarlo «en invierno», Hesíodo dice incluso menos.
>
> **DIS** · el viaje es un **premio y un riesgo**, no una obligación: dura 2–4 días (1,5–3 min), se hace una o dos veces
> por año (verano) y deja la ciudad sin ti esa estación (las casas intrigan en tu ausencia). Esa es la tensión.

---

## 7. Personajes reales por polis (intro y sucesión)
Seis polis con un gobernante real al empezar y una cadena de sucesores reales. El jugador puede seguir la cadena o
romperla. Etiquetas del Ministerio de Historia: `histórico` (con fuente), `probable` (reconstrucción razonada),
`licencia de juego` (cambiado para jugar).

| Polis | Año de inicio | Empiezas siendo | Casa | Quién le sigue en la historia | Fuente | Dictamen |
|---|---|---|---|---|---|---|
| **Atenas** | 594 | **Solón**, arconte y árbitro, 44 años aprox. | Medóntidas (linaje de Codro) | Anarquía 590 y 586; **Damasias** (582–580, no quiso dejar el cargo); **Pisístrato** (561, tres veces); **Hipias** (527–510); **Clístenes** (508) | Aristóteles, *Const. Aten.* 5–14, 20; Plutarco, *Solón*; Heródoto 1.29–30, 1.59–64, 5.66 | histórico; la edad de Solón, probable (nació ≈ 638–630) |
| **Corinto** | 627 | **Periandro**, tirano, hijo de Cípselo | Cipsélidas (antes, Baquíadas) | Psamético (Cípselo II), muerto a los 3 años (≈ 584); después, oligarquía | Heródoto 3.48–53, 5.92; Aristóteles, *Pol.* 1315b; Nicolás de Damasco F 57–60 | histórico; las fechas exactas, probable (baja cronología ≈ 600) |
| **Mégara** | 640 | **Teágenes**, tirano | (desconocida: se le da la casa del pueblo) | Caída de Teágenes; «democracia desbocada» y vuelta de los ricos (Teognis) | Aristóteles, *Pol.* 1305a; Tucídides 1.126; Pausanias 1.40.1 (su fuente) | histórico el personaje; su casa, licencia de juego |
| **Mitilene** (Lesbos) | 590 | **Pítaco**, «esimneta» elegido por el pueblo durante diez años | (padre tracio, Hirras) | Deja el cargo a los diez años; vuelven los nobles (Alceo, su enemigo) | Aristóteles, *Pol.* 1285a; Diógenes Laercio 1.74–81; Alceo, frag. | histórico; diálogos con Alceo, licencia de juego |
| **Mileto** | 600 | **Trasíbulo**, tirano | (desconocida) | Luchas civiles entre «Plutis» y «Quiromaca» (los ricos y los de las manos) | Heródoto 1.20–22, 5.92ζ; Plutarco, *Cuest. griegas* 32 | histórico; la casa, licencia de juego |
| **Samos** | 538 | **Polícrates**, tirano y señor del mar | Hijo de Éaces | Meandrio (522); Silosonte, puesto por Persia | Heródoto 3.39–60, 3.120–149 | histórico |

> **HIS**: Atenas es la que mejor se conoce y la que ya usa PL8 (Solón, 594, las cuatro casas). Es la primera.
> Mitilene y Samos son **islas**: perfectas para el viaje por mar como destino. Corinto y Mégara son vecinas de
> Atenas (Salamina). Todas están en el mundo griego antiguo de los que habla `OBJETIVOS.md` («un mundo antiguo, griego y
> romano»); van **antes** del 280 a.C. de la campaña romana, como el Politeia de PL8.
>
> **DIS**: la intro de cada polis es **una lámina pintada fija y nítida** (las `assets/politeia/escena-*.webp` de PL6, CC BY-SA;
> o un óleo del estudio RD6c, «solo lo quieto»). Si se le da vida, solo capas pequeñas encima (luz de farol, humo) que no la
> emborronen: el usuario rechazó la «lámina viva» de CT1 por borrosa (vigía 7, 02/12). Tres frases de
> biografía, «lo que hizo él» en una línea y la frase del usuario: «Tú puedes hacerlo igual, mejor o peor». Se desliza.
> Las casas de PL8 (Caballo, Delfín, Carnero, Gallo, Lechuza) se quedan para Atenas: son el reparto de la política.
> Megacles sigue siendo `probable` (Alcmeónida, Heródoto 6.125).

**Cómo cae y cómo le sucede otro**
| Causa | Cuándo | Quién sucede |
|---|---|---|
| Vejez | De 60 años en adelante, cada año más probable | Tu heredero (si lo preparaste) o el siguiente histórico |
| Destierro | Si la concordia cae y una casa enemiga tiene la mayoría | El jefe de esa casa |
| Asesinato | Si tienes tres casas enemigas y no hay guardia | Quien lo mandó, o la anarquía |
| Guerra civil | Concordia a 0 dos estaciones | Un tirano (si alguno tiene hombres) o la anarquía un año |
| Marcharte | Puedes irte tú (como Solón) cuando las leyes estén hechas | El siguiente histórico; la crónica lo premia |

> **HIS**: «anarquía» es literal en Atenas: años sin arconte (590/589 y 586/585, *Const. Aten.* 13.1). Sirve de
> estación vacía con la ciudad en tensión.

---

## 8. Qué se reaprovecha de «Paseo por la ciudad» (PL8)
| De PL8 | Se queda | Cambia |
|---|---|---|
| `js/politeia.js` (reglas puras en Node: casas, jefes, promesas, asamblea, jarras, finales) | **Casi todo**. Es el motor | «Medio año» pasa a «estación»; «3 pasos» pasa al sol que avanza; se añaden edad, sucesión y crónica |
| `js/politeia-datos.js` (casas de Atenas, personas, asuntos con fuente) | Todo | Más polis y sus sucesores (§7) |
| Jefe que habla, qué quiere, qué recuerda, promesa con plazo (examen 8,5) | Sí | Pasa a bocadillo en la calle |
| Asamblea con hemiciclo de 21 votos (examen 8,5) | Sí, como pantalla-momento | Se llega andando a la colina del consejo |
| Finales a toda pantalla con la causa (examen 9,0) | Sí | Final de cada vida y final de la época |
| Mapa con lugares rotulados (examen 8,5) | Sí: es el **mapa de salto** | De pintura a vista desde arriba de la ciudad 3D |
| Resumen del medio año (examen **6,0**) | Sí, **arreglado**: que diga la verdad, cifras que cuadren, cada promesa en su línea | Resumen de estación |
| Promesas imposibles (fallo del examen) | — | Solo se puede prometer lo que existe esa estación |
| Plata escondida (fallo del examen) | — | Plata arriba siempre |

Los tres arreglos del examen PL8d se hacen **antes** de montar nada nuevo: son baratos y el motor los necesita.

---

## 9. Controles de móvil (resumen)
| Gesto | Qué hace |
|---|---|
| Tocar el suelo | Andar hasta allí |
| Tocar una persona o un lugar | Andar hasta él; al llegar se abre su bocadillo |
| Tocar una frase del bocadillo | Decirla |
| Arrastrar un dedo | Girar la cámara alrededor de ti |
| Pellizcar | Acercar o alejar |
| Medallón del mapa | Ver la ciudad desde arriba; tocar un lugar = aparecer allí |
| Tu casa (al atardecer) | Cerrar la estación |
| Puerta de la muralla / muelle | Caballo al monte / barco |
| En el barco: tocar una isla · arrastrar | Rumbo · timón |
| En el barco: tocar los peces | Pescar |

---

## 10. Riesgos
1. **Rendimiento**: una ciudad 3D andable con modelos de 0 A.D. en la montaña pesa. Remedio: pocos edificios
   (núcleo pequeño al empezar), sin sombras en tiempo real (sombra de montes horneada de FF1), calidad que baja sola
   (como RD7). **Hay que medirlo en el móvil del usuario** con la maqueta B antes de construir.
2. **«Sin botones» que se vuelve confuso**: si el jugador no sabe adónde ir, se aburre. Remedio: quien te espera
   **brilla** en la calle y en el mapa; la guía de 3 bocadillos de PL8 (examen: «se lee sin ayuda»).
3. **Tiempo lento = partida larga en el móvil**: guardar al cerrar cada estación y al salir; cada estación se juega
   en 3–5 min.
4. **Alcance**: tres juegos en uno (ciudad andable, caballo, barco). Remedio: por tandas; el caballo al final.
5. **Arte**: las láminas de la intro necesitan pintura con licencia libre (estudio RD6c); los edificios, 0 A.D.
6. **Historia**: que la ciudad pinte lo que no existía (Partenón en 594). Remedio: cada edificio con su año mínimo.
   **Ya pasa en las láminas**: `escena-ciudad.webp` y `escena-casa.webp` (PL6), que usa la maqueta A, pintan un templo
   tipo Partenón sobre la acrópolis en 594 a.C. (HIS: NO APTO para el juego; vale para la maqueta). Antes de PL9b hay
   que repintarlas con un templo arcaico pequeño (y sin columnata de mármol en la casa).
7. **La 1.0**: esto no está en el Carril V. Construirlo antes de la 1.0 exige que el usuario saque otra tarea.

---

## 11. Donde el diseñador y el historiador no están de acuerdo
| Punto | DIS | HIS | Lo decide el usuario |
|---|---|---|---|
| Duración de un gobierno | Corta (3–15 años, 1 h por vida) para que la sucesión se vea pronto | Solón gobernó un año; Pisístrato, 30 años en tres veces. Que dure lo que diga la historia, con atajos | Pregunta 2 |
| Polis del principio | Una sola, Atenas, muy bien hecha | Dos: Atenas y una isla (Mitilene), para que el barco tenga destino real desde el inicio | Pregunta 4 |
| Moverse | Tocar para andar (una mano, de pie) | — (sin objeción) | Pregunta 1 |
| Cómo pasa el tiempo | Por acciones (el sol avanza al hacer cosas) | Por estaciones con su calendario de faenas | Los dos a la vez: ya está en §2 |

---

## 12. Maquetas (fuera del juego, `gobierno/maquetas/pl9/`)
| Maqueta | Qué enseña | Capturas |
|---|---|---|
| **A · Intro del personaje** (`intro.html`) | Seis polis; lámina de Solón con biografía, «lo que hizo él», «tú puedes hacerlo igual, mejor o peor»; deslizar para empezar | `PL9-A-*.jpg` |
| **B · Ciudad en la montaña** (`ciudad.html`) | Núcleo pequeño en una colina sobre el mar; tocar para andar; persona que te espera con bocadillo; medallón del mapa con salto; sol que avanza; puerta al monte | `PL9-B-*.jpg` |
| **C · Viaje por mar** (`barco.html`) | Cielo, bruma y agua de una pieza (idea FF1); islas en el horizonte; días, víveres, peces, rumbo tocando una isla | `PL9-C-*.jpg` |

Todo con formas sencillas hechas en código y nuestro three.js 0.170; sin arte nuevo ni de terceros.

---

## 13. Tamaño en sesiones (estimación; construyen Sonnet, dirige Opus)
| Tanda | Qué | Gasto |
|---|---|---|
| PL9a | Los 3 arreglos de PL8d + motor por estaciones, edad, sucesión y crónica (Node, con bots) | ≈ 1,5 M |
| PL9b | Intro del personaje (Atenas) y final de vida «él / tú» | ≈ 0,8 M |
| PL9c | Ciudad andable en la montaña (núcleo pequeño, 0 A.D., tocar para andar, bocadillos, mapa de salto) | ≈ 3 M |
| PL9d | La ciudad crece por estaciones y obras, con su año mínimo | ≈ 1 M |
| PL9e | Viaje por mar (una ruta: Atenas → Egina → Samos o Mitilene) | ≈ 2 M |
| PL9f | Caballo al monte (comarca pequeña) | ≈ 1 M |
| Exámenes | Uno por tanda jugable (b, c, e), por quien no construyó | ≈ 1,5 M |
| **Total** | | **≈ 10–11 M**, en 9–10 sesiones |

Orden recomendado: a → b → c (y examen) → e → d → f.
