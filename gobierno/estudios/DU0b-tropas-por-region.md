# DU0b · Tropas por región y tropa única por ciudad · 1/12/2026

**Estado**: borrador de diseño. No se construye nada hasta el «sí» del usuario (preguntas al final).
**Sirve a**: OBJETIVOS → Corazón (camino de las armas). Cumple CA5 de `gobierno/specs/DU0.md`.
**Pedido** (usuario, 1/12): «asignar tropas a las regiones según la historia y nos podemos dar alguna licencia para hacer las
ciudades con tropas únicas y que alguna sea mejor en algo que otra […] para que no sea solo tener tropas de élite».

## 1. La idea en tres frases
1. Cada región recluta **su lista** de tropas (lo que de verdad usaba ese pueblo entre 280 y 146 a.C.).
2. Algunas ciudades tienen **una tropa única**: mejor en UNA cosa y peor en OTRA. No es élite: es **curtida**, cuesta como
   las de su casilla y sirve para un trabajo. Ganar pide mezclar tropas, no apilar la más cara.
3. Lo nuevo se **desbloquea** de cuatro maneras que el juego ya tiene o casi: nivel de edificio, bien especial, investigación
   (D.SABER) y, nuevo, **tener la ciudad**.

## 2. Regla de la tropa única (cómo se escribe con la base de DU0a)
- Una tropa = rama + peso + calidad + origen + **retoque** (`js/tropas.js`, función `T`). La única no inventa cifras: lleva
  **un retoque a favor y uno en contra**, del menú siguiente, y nada más.

| Tamaño fijo del retoque | A favor | En contra |
|---|---|---|
| acierto, daño, defensa, armadura, escudo, carga, perfora | +2 | −2 |
| moral | +10 | −10 |
| resistencia (cansancio) | +8 | −8 |
| velocidad | +0,2 | −0,2 |
| alcance de tiro | +15 | −15 |
| munición | +10 | −10 |
| origen mercenario (huye con 38 % en pie, no sube de nivel; regla ya hecha en DU0a) | — | cuenta como «en contra» |

- Calidad al reclutar: **curtida** (nunca élite). El precio se mide con `test/tropas-precios.mjs` como las demás; debe quedar
  a ±10 % de la tropa normal de su casilla.
- Lo que ya existe y ya es así (galos, tesalios, númidas, honderos baleares) **no se toca**: se documenta como su única.

## 3. Reparto por región y ciudad (campaña de Roma, `D.CITIES`)
Casilla = rama / peso. **Negrita** = tropa única. Lo que no está en negrita ya existe en `D.UNITS`.

| Región · ciudades | Recluta | Tropa única (casilla) · mejor / peor |
|---|---|---|
| **Lacio** · Roma | hastati (espada/media), vélites (tiro/muy ligera), príncipes (espada/pesada), triarios (lanza/pesada), équites (caballería/media), milicia | La legión manipular es su seña; no lleva única. |
| **Campania** · Capua | milicia, hoplitas, jinetes | **Caballería campana** (caballería/media) · +2 acierto / −2 escudo |
| **Etruria** · Volsinii, Perusia, Clusium, Rusellae | hoplitas, milicia, peltastas | Ninguna: no hay fuente de una tropa etrusca propia en 280–146. |
| **Magna Grecia** · Tarentum, Neapolis | hoplitas, peltastas, jinetes | **Jinetes tarentinos** (caballería/muy ligera, jabalinas) · +8 resistencia / −2 carga |
| **Epiro** · Ambracia (y Tarentum con Pirro, hasta 272) | falange (pica/pesada), peltastas, tesalios (caballería/pesada) | **Elefantes de Pirro** (elefante/muy pesada) · +2 carga / −0,2 velocidad |
| **Estrecho** · Messana | milicia, hoplitas, peltastas | **Mamertinos** (espada/media, mercenario) · +2 acierto / origen mercenario |
| **Sicilia griega** · Syracusae, Agrigentum | hoplitas, peltastas, jinetes | **Tiradores de muralla** (tiro/ligera; solo Syracusae) · +15 alcance / −10 moral |
| **Galia Cisalpina** · Mediolanum | galos (espada/ligera), jinetes | **Gesatos** (espada/ligera, mercenario) · +2 carga / −2 armadura |
| **Galia griega** · Massalia | hoplitas, peltastas, milicia | Ninguna. |
| **Hispania** · Saguntum, Tarraco, Carthago Nova | íberos (espada/media), honderos, jinetes | **Celtíberos** (espada/media) · +0,2 velocidad / −2 defensa |
| **Hispania griega** · Emporion | hoplitas, peltastas, milicia | Ninguna. |
| **Púnica** · Panormus, Lilybaeum, Carales, Gades, Hadrumetum | libios (espada/pesada), íberos, honderos baleares, númidas (caballería/muy ligera) | Ya la tienen: **honderos baleares** (piedra grande, poco alcance) y **númidas** (rápidos, frágiles). |
| **África** · Carthago | lo púnico + elefantes (africanos) + ciudadanos de Cartago (espada/muy pesada, licencia) | Ya la tiene: elefantes africanos (más pequeños que los de Pirro). |
| **Macedonia** · Pella | falange, peltastas, tesalios (hasta 196) | **Escudos de bronce** (pica/pesada) · +2 defensa / −0,2 velocidad; **Tracios** (espada/media, aliado) · +2 perfora / −2 defensa |
| **Acaya** · Corinthus (tras pasar a la Liga Aquea) | hoplitas, peltastas, jinetes | **Honderos aqueos** (tiro/muy ligera) · +15 alcance / −10 munición; **Toracitas** (espada/pesada) |

## 4. Grecia de las polis (partida de polis, `D.POLIS`)
Cada polis empieza con **hoplitas, jabalineros (peltastas) y jinetes de la polis** (como el diagrama aprobado). Su tropa
propia de hoy (`D.POLIS[..].tropa`) es solo un nombre; pasa a llevar su retoque:

| Polis | Tropa propia (casilla) | Mejor / peor | Dictamen |
|---|---|---|---|
| Esparta | Espartiatas (lanza/media) | +10 moral / −0,2 velocidad | licencia (la agogé, sí; cifras, no) |
| Atenas | Peltastas tracios (tiro/ligera, mercenario) | +10 munición / origen mercenario | licencia |
| Corinto | Hoplitas corintios | sin retoque (es su ciudad de comercio) | — |
| Argos | Los Mil (lanza/pesada) | +10 moral / −0,2 velocidad | licencia (cuerpo de 418 a.C., fuera de época) |
| Tebas | Caballería beocia (caballería/ligera) | +2 carga / −2 escudo | licencia |
| Mégara | Epibatas megareos (tiro/ligera) | sin retoque | licencia |
| Mileto | Peltastas jonios (tiro/ligera) | sin retoque | licencia |
| Calcis | Hipóbotas (caballería/ligera) | +2 armadura / −0,2 velocidad | probable (clase de jinetes ricos; fuente fuera de época) |

**Se desbloquean investigando** (la rejilla del diagrama, con dos cambios):
| Investigación | Abre | Casilla |
|---|---|---|
| Honda y arco (nueva) | Arqueros cretenses (mercenario) · +2 acierto / −10 moral; Honderos aqueos | tiro/ligera; tiro/muy ligera |
| Escudo oval (nueva) | Tureóforos | espada/media |
| Coraza y cota (nueva; pide Escudo oval y el bien Hierro) | Toracitas | espada/pesada |
| Sarisa a dos manos (nueva) | Falangitas | pica/pesada |
| Campamento y disciplina (**ya existe**, `castra`) | Escogidos | lanza/pesada, veterana |
| Alianza tesalia (nueva) | Tesalios | caballería/pesada |

**Dos cambios a la lista del diagrama** (los decide el usuario, pregunta 3):
- **Honderos rodios → honderos aqueos**. Lo de Rodas solo está en Jenofonte (401 a.C., fuera de época). Lo de Acaya está
  en Livio 38.29 (189 a.C.): tiran más lejos y con más tino que los baleares. Mismo hueco, fuente de la época.
- **Elefantes fuera de Grecia**. Ninguna polis los tuvo en el periodo; eran de los reyes (Pirro, Seléucidas). Se quedan
  para Epiro y Cartago. Si los quiere en Grecia, entran como licencia de juego.
- **Monta tarentina** deja de ser investigación: los tarentinos son la única de Tarento (se reclutan teniendo Tarento).

## 5. Qué se tiene al empezar y qué se desbloquea (las cuatro llaves)
| Llave | Ya existe | Qué abre |
|---|---|---|
| Al empezar | sí | Roma: hastati, vélites, milicia. Polis: hoplitas, peltastas, jinetes. |
| Nivel de edificio (`req`) | sí | Cuartel 2 príncipes, 3 triarios; establo équites (sin cambios). |
| Bien especial (`D.ESPECIAL.abre.tropas`) | sí | Caballos: équites, caballería campana, tarentinos. Hierro: triarios, toracitas. |
| Investigación (`D.SABER`) | sí | `castra` → escogidos; `arquimedes` → tiradores de muralla; y las cinco nuevas de §4. |
| **Tener la ciudad** | **nuevo** | La única de esa ciudad (pregunta 1: ¿solo allí o en todas tus ciudades?). |

## 6. Fichas: fuente y dictamen
Cotejado = leído hoy (1/12) en Perseus, traducción inglesa del pasaje; o cotejado antes en `CG9-fuentes.md`. Las **cifras**
de todas las tropas son licencia de juego (las fuentes dan equipo y conducta, no números).

| Tropa | Qué dice la fuente (en llano) | Fuente | Dictamen |
|---|---|---|---|
| Caballería campana | En el asedio de 211 la caballería de Capua ganaba casi siempre; su infantería, no. Roma la venció subiendo vélites con jabalinas a la grupa. | Livio 26.4 (cotejado hoy) | histórico |
| Jinetes tarentinos | Filopemén manda delante a los «tarentinos», cada uno con dos caballos de remuda, junto a los cretenses (192). | Livio 35.28–29 (cotejado hoy); Polibio 2.24: yapigios y mesapios dan 16.000 jinetes (cotejado hoy) | histórico la remuda; probable que sean de Tarento (en 192 ya es un tipo de jinete) |
| Elefantes de Pirro | Indios, mayores que los africanos de Cartago, que les temen en Rafia. | Polibio 5.84 (cotejado en CG9); Plutarco, *Pirro* 15–17 | histórico; −velocidad, probable |
| Mamertinos | Mercenarios campanos de Agatocles que toman Mesina. Equipo osco (escudo ancho, cota, greba). | Polibio 1.7 (cotejado hoy); equipo: Livio 9.40, samnitas de 310 (cotejado hoy) | histórico la tropa; equipo probable |
| Tiradores de muralla | Arquímedes llena las troneras de la muralla de tiradores y escorpiones (213). | Polibio 8.5–7 (tramo cotejado en H1) | **licencia de juego** como tropa (no era un cuerpo) |
| Gesatos | Galos de delante, desnudos, en Telamón (225); el escudo no les cubría y las flechas los destrozaban. | Polibio 2.28–30 (cotejado en CG9); que fueran mercenarios: Polibio 2.22 | histórico; mercenario, probable (2.22 sin cotejar) |
| Celtíberos | 4.000 de escudo largo y 200 jinetes; su costumbre es escaramucear; en terreno quebrado esa ligereza no les sirvió. | Livio 28.2 (cotejado hoy); Diodoro 5.33 (extracto en CG9) | histórico |
| Escudos de bronce | Infantería macedonia de escudos de bronce en Selasia (222) y en Pidna (168). | Polibio 2.66 (cotejado hoy); Plutarco, *Emilio Paulo* 18 (cotejado hoy) | histórico; retoque licencia |
| Tracios | En Pidna avanzan primero: altos, escudos y grebas brillantes, armas de hierro pesadas al hombro. | Plutarco, *Emilio Paulo* 18 (cotejado hoy) | histórico; −defensa probable |
| Honderos aqueos | De Egio, Patras y Dime; entrenados desde niños; más alcance, tino y fuerza que los baleares (189). | Livio 38.29 (cotejado hoy) | histórico; −munición licencia |
| Toracitas | Filopemén forma «los de coraza» aparte en Mantinea (207). | Polibio 11.11 (cotejado hoy) | histórico |
| Tureóforos | Los aqueos dejan el escudo oval y la lanza ligera por el equipo pesado con Filopemén. | Plutarco, *Filopemén* 9 (cotejado en CG9) | probable |
| Falangitas (Grecia) | Cleómenes arma a 4.000 espartanos con pica a dos manos (227). | Plutarco, *Cleómenes* 11 (cotejado hoy) | histórico |
| Arqueros cretenses | Imbatibles en emboscada, golpe de noche y engaño; de frente, en línea, no aguantan. | Polibio 4.8 (cotejado hoy); 5.65, 5.79; Livio 37.40 (cotejados hoy) | histórico |
| Tesalios | En escuadrón son irresistibles; deshecha la formación, no saben pelear sueltos. | Polibio 4.8 (cotejado hoy); Plutarco, *Pirro* 17.3 (CG9) | histórico (ya en el juego) |
| Escogidos | Cuerpo escogido de ciudadanos en las polis. | Sin pasaje cotejado del periodo | probable (por cotejar antes de salir en pantalla) |

**Lo que es licencia de juego, en una lista** (el usuario la acepta, pero que sepa cuál es): todas las cifras; los tiradores
de muralla como tropa; las tropas propias de Esparta, Atenas, Argos, Tebas y Mégara con su retoque; la −munición de los
aqueos; Carthago con «ciudadanos» (ya lo era); que la partida de polis empiece en 800 a.C. (`D.ANIO_POLIS`) con tropas de
280–146 (ya lo era; se avisa al vigía).

## 7. Figuras (su «2Si»: entran ya con figura prestada)
caballería campana ← équites · tarentinos ← númidas · elefantes de Pirro ← elefantes · mamertinos ← hastati ·
tiradores ← peltastas · gesatos ← galos (variante desnuda) · celtíberos ← íberos · escudos de bronce ← falange ·
tracios ← peltastas · aqueos ← honderos · toracitas ← principes · tureóforos ← hoplitas · cretenses ← peltastas
(**no hay arquero**: tiran como jabalineros hasta que Arte haga el arco; pase a Arte).

## 8. Dictamen histórico
**APTO CON NOTAS.** Sin anacronismos de equipo (nada imperial, ni estribos, ni cohortes). Notas: rodios cambiados por aqueos
(época); elefantes fuera de las polis; escogidos y las tropas propias de las polis, por cotejar o licencia. Fuentes leídas
hoy en Perseus: Livio 9.40, 26.4, 28.2, 35.28–29, 37.40, 38.29; Polibio 1.7, 1.9, 2.24, 2.66, 4.8, 5.65, 5.79, 11.11, 15.11;
Plutarco, *Cleómenes* 11 y *Emilio Paulo* 18; Estrabón 3.3.6; Jenofonte, *Anábasis* 3.3.16.

## 9. Después (no entra ahora)
Lusitanos (Estrabón 3.3.6: emboscadas, ligeros; no hay ciudad lusitana en el mapa) · vélites a la grupa como invención
romana (Livio 26.4) · veteranos de Aníbal (Polibio 15.11) · arquero con su figura (Arte).
