# Nosala

Juego de supervivencia en una isla, 325 a. C. (nombre y punto de partida: Arriano, *Indica* 31). Etapa 1: medir el portátil y andar por la playa.

| Archivo | Qué hace |
|---|---|
| `terreno.js` | Altura de la playa y niveles de la marea. Sin pantalla |
| `mov.js` | El cuerpo: busca en minutos de actores reales el movimiento que mejor sigue y clava los pies en la arena. Sin pantalla |
| `cuerpo.js`, `gesto.js` | Esqueleto; lo que el actor no traía: mirada, respiración, peso en una pierna, inclinarse, gestos cuando no hace nada, y el peso del escudo y la espada |
| `dedos.js` | Las manos vivas: antebrazo, muñeca y dedos, con una sola fuente (ver «Manos»). Sin pantalla |
| `capa.js` | La capa: tela calculada en cada cuadro |
| `mochila.js`, `saco.js` | El zurrón: a la espalda, en el suelo junto a la capa, y su forma según lo lleno que va |
| `andar.js` | Obstáculos, agua y cámara; dice al cuerpo a qué velocidad y hacia dónde. Sin pantalla |
| `motor.js`, `texturas.js`, `datos.js` | Dibujo ligero: arena mojada, mar, cielo, soldado, figuras y hoguera |
| `bicho.js`, `pelaje.js`, `vivo.js`, `crin.js`, `salpica.js`, `monta.js`, `ave.js` | Las criaturas y los animales, y montar a caballo: ver `ANIMALES.md`. `monta-prueba.html` lo deja probar en la loma |
| `pieles.js`, `piezas.js` | Lo que se fabrica, visto de cerca: ocho pieles en un solo material, y las piezas sueltas y montadas |
| `faena.js`, `faena-reglas.js`, `pino.js`, `muesca.js`, `pecio.js`, `vuela.js`, `bulto.js` | De pie por la playa, desde sus ojos: talar el pino, arrancar lo del casco, tirar la lanza y encender la antorcha (`datos/faena.*` ya no lo carga el juego: solo lo lee la prueba) |
| `brazos-obra.js` | Los dos brazos vistos desde sus ojos, los mismos para la capa y para la faena |
| `cap-vivir.js`, `refugio.js`, `vela.js`, `brazos-pie.js`, `aguante.js` | «Vivir en la playa»: un capítulo suelto, sin final y con su propia partida. Días y noches, el refugio de tres varas, cuerda y vela, y el cuerpo, que se nota en él y no en barras |
| `cap-lid.js`, `lid-*.js`, `filo.js` | «La lucha»: un capítulo suelto, con los ojos del soldado. Todo, en `lid-LEEME.md` |
| `tapa.js` | Lo que se ve y se oye si hay que esperar: nunca negro mudo ni barra. Cada capítulo dice la suya en `capitulos.js` (`tapa`, y `mientras` si no tiene `linea`) |
| `cambio.js`, `atrezo.js` | Un solo motor para toda la partida: el sitio que viene se hace a raciones de 4 ms mientras se juega, y el que se deja se suelta. Una espera dentro de un sitio va siempre por `cede.a(...)`. También las hojas pintadas (`hojas.js`: `await pausa(x,cede)` cada pocos trazos) y el pasto. Lo que un capítulo cree y lleve dibujante propio (el viento que guía) va además en su `atrezo` |
| `nosala.js` → `pista(clave,dedo,tecla,vale)` | Cada cosa se explica una vez. `vale` dice hasta cuándo es verdad: si ya te has agachado, la frase «agacharte» se quita. Lo que echado no se puede hacer no se propone |
| `loma.js` → `vB`, `chico` | `vB`: la hierba corta, de lejos, se ensancha para que las laderas no se queden peladas. `chico`: en cualquier móvil, el suelo y las briznas llevan menos esquinas |
| `mapas.js`, `horno/sitios/hornea.mjs` | Alturas, hierba y camino de la loma y la cala, ya hechos (`datos/loma.bin`, `datos/cala.bin`). Si se tocan `isla.js`, `cala.js` o `terreno.js`, se vuelve a hornear |
| `juego.js`, `index.html` | La página: mide y, si llega, deja andar |
| `datos/` | Lo horneado: mallas aligeradas, movimientos, capa y texturas |
| `horno/` | Cómo se hornea desde las escenas de las fotos; `horno/cuerpo/`, de las capturas a `datos/mov.*`, `mov2.*`, `esp.*` y `ges.*` |
| `empaqueta.mjs` | Junta todo en una página que se puede compartir |

Usa three.js r188 (la batalla sigue con la suya, 0.170). La página pesa unos 10 MB.

La prueba (`test/nosala.test.mjs`) medía al soldado antiguo, que arrancaba y paraba en seco en un cuarto de segundo. Un cuerpo de verdad da
el paso que le falta: ahora se mide lo que tarda en responder y cuántos metros se pasa. Lo demás se exige igual o más.

## La música
`musica.js` elige la pieza con lo que ya recibe `so.ambiente()`; `nosala.js` solo dice en qué parte estamos (`so.musica('orilla')`, `so.musica(null)` en los menús). Con `viene`, la pieza siguiente se baja jugando y se abre al cerrar el telón. Los .mp3 van en `nosala/musica/`, que no está en el repositorio: su base es de Suno y falta aclarar la licencia. Sin ellos el juego va igual, callado.

## Manos
Una sola fuente, `dedos.js`. `gesto.js` le cuenta lo que hace el cuerpo (`s.mano`: anda, corre, esprinta, agachado, frío, aliento, gesto, algo en la mano) y los
capítulos piden en `so.mano.L` y `so.mano.R`: `agarra`, `abierta`, `puno`, `nervio` (0 a 1) y `prisa`. `piel.js` solo la llama. Sin pedir nada, viven solas:
dedos desiguales que se mueven de tarde en tarde y nunca las dos manos a la vez; la mano pesa y llega tarde; puño flojo al correr, prieto al esprintar; al parar se
abren dedo a dedo; con frío o miedo, tensas y con temblor. La que agarra algo se queda firme y la otra sigue viva. La mano no se mete en la túnica.
Cuando el cuerpo ya trae puesta la muñeca (mano en la cadera, palmas en la pared), `s.mano.L.fija` y `R.fija` van a 1 y `dedos.js` no la dobla otra vez.
Los gestos que apoyan la mano o la enseñan (cadera, cinto, limpia, palma; tabla `VIDA`, en `gesto.js`) dicen un sitio del cuerpo, no ángulos, y `alcanza`
(`cuerpo.js`) lleva la mano allí: valen igual para los dos brazos. `test/nosala-manos.test.mjs` viste la malla y mide que ningún brazo entre en el tronco.
`frente` se cuenta desde la cabeza (`en:'cabeza'`) y se coloca al final, con el cuello ya girado. Al coger algo, el brazo izquierdo cuelga por delante de la
rodilla (`en:'hombro'`). `test/nosala-atraviesa.test.mjs` mide con la malla que no cruce la pierna, que ningún dedo atraviese la capa andando, que la mano
no se hunda en la falda parado y que la frente se toque. En `capa.js`, muy doblado, los brazos dejan de empujar la tela: antes se la echaban a la cabeza.
Las posturas nuevas se hornean con `horno/ropa/vivas.py`, detrás de `dedos.py`, y se pegan en `dedos.js`.

## Movimientos
`bancoDe` (`mov.js`) junta cuatro bancos: `mov.*` (andar y girar, `cuece.py` + `lista.py`; correr, `corre.py`), `mov2.*` (parado, agachado, derrengado y
gestos de reposo; `cuece3.py` + `lista3.py`), `esp.*` (esprintar; también `corre.py`) y los gestos que se pidan de `ges.*` (`cuece2.py` + `lista2.py`).
Los guiones se lanzan desde una carpeta que tenga las capturas en `bvh/`, y en este orden: primero `cuece.py salida/`, que hace `mov.*` sin las carreras;
después `corre.py salida/`, que se las añade y hace `esp.*`.
`estilo.py` pone a todos los actores los mismos brazos sueltos y la cabeza quieta, **menos corriendo**: ahí los brazos son los del actor. Ponerle una
postura encima era lo que le hacía correr como un muñeco (abría el codo por delante, con la mano tendida). Casi todo lo corre el mismo hombre, el
sujeto 104: arranca, trota, esprinta y para; en el esprint le ayudan el 102 y el 127. A los demás solo se les acerca la media de los brazos a la
suya. Las vueltas son zancadas dobles que se muerden la cola: cinco distintas de correr, cuatro de esprintar, y otras para cuando va sin aliento;
cada una vale también en espejo.
**Ojo con el 104:** su rodilla «rebota» a 90 grados en la captura (124 sale como 56) y el pie queda del revés: parecía tener el tobillo roto cada vez
que la pierna volaba. `sana` (`lee.py`) deshace ese reflejo antes de nada. Encima, `corre.py` hace cuatro retoques: `yergue` le sube la cadera al
arrancar y al frenar (si no, parece que se sienta en el aire), `rodilla` le sube el muslo al esprintar, `topa` no le deja la pierna tiesa, y `ALTO`
pone las manos donde se ven. `test/nosala-piernas.test.mjs` vigila todo esto.
Encima, `gesto.js` pone dos cosas pequeñas: ninguna zancada sale igual que otra, y el brazo que lleva algo en la mano se balancea menos. La muñeca
suelta (la mano llega un poco después que el antebrazo) la pone solo `dedos.js`, también corriendo.
En `mov.js` (`asienta`), la rodilla no salta de lado ni se abre de golpe al cambiar de captura, y corriendo el pie que se queda atrás se levanta en vez de tirar de la cadera.
Parado, los brazos no se quedan colgando: se mecen y, cada pocos segundos, uno hace algo pequeño (se hace sombra en los ojos, la mano a la cadera, se
mira la palma, se limpia, se sacude, se toca el cinto). Es la tabla `VIDA` de `gesto.js`; casi siempre es el izquierdo, que es el que la capa deja ver.
En `mov.json` y `esp.json` un clip puede llevar dos datos más al final: `1` si ya viene con los hombros en su sitio, y cuánto se le evita (0 = nada).
Al cargar, el juego deja las clavículas como en la malla: cada actor encogía los hombros lo suyo, siempre igual.

Tipos de captura: `q` parado · `a` andar · `c` correr · `e` esprintar · `g` girar en el sitio · `s` agachado andando · `k` agachado quieto · `d` derrengado ·
`Q` gesto de reposo, solo de cintura para arriba · `G` gesto entero.

Lo que otros archivos pueden tocar en el caminante `s` (y en su cuerpo `s.c`):
- `s.cansado` (0…1) recién salido del mar, anda derrengado · `s.frio` (0…1) tirita si se queda quieto · `borde` (al crearlo) por dónde cae el mar, para mirarlo.
- `s.c.fija` (0…1) lo clava en el sitio, de rodillas · `s.c.agarra` y `s.c.apoya` = `{L,R}` (0…1), lo que hace cada mano con algo.
- `s.mano` cuenta a las manos qué hace el cuerpo (**solo para leer**); lo que un capítulo quiere de ellas se pide en `so.mano` (ver «Manos»).
- `s.muro` = contra qué se ha parado (o nada), **solo para leer**. Una pared lo para; un poste o una peña los rodea (`acaba`, en `andar.js`).

## Créditos
- El protagonista (`nuevo.js`, `datos/nuevo.*`): esculpido con Meshy (cuenta de pago) a partir de dibujos hechos con Gemini; huesos y pesos, hechos aquí. Lleva la túnica del soldado de abajo, entallada al abrir (`entalla.js`). Con `?viejo` sale el de antes.
- Soldado: hecho con Meshy, CC BY 4.0. Sus movimientos son de actores: CMU Graphics Lab Motion Capture Database
  (mocap.cs.cmu.edu; creada con fondos de la NSF, EIA-0196217), en la versión BVH de B. Hahne. Uso libre, también comercial, salvo revender
  las capturas. Sujetos 08, 09, 16, 35, 38, 69, 77, 82, 91, 102, 104, 127, 128, 137 y 143 (correr, sobre todo el 104; esprintar, 102, 104 y 127);
  parado, agachado, arrancar, derrengado y gestos de reposo, 16, 40, 62, 80, 81, 105, 136, 139 y 140. Sacudirse la arena está hecho a mano.
- Andar en curva: los mismos actores que andan recto (CMU 16_47, 16_58 y 35_01), con el camino doblado (`horno/cuerpo/curvas.py`).
- El hombro acompaña al brazo que sube (`escapula`, en `cuerpo.js`): lo hace `mov.js` en todos los movimientos y la mano no se mueve de su sitio. Los pesos del antebrazo se reparten con `horno/cuerpo/antebrazo.py`; se pasa después de `horno/ropa/monta.py`.
- Figuras de la noche: andar, CMU; reposo, Quaternius, CC0.
- Tumbarse y arrastrarse (`datos/sigilo`): movimientos base de Mesh2Motion, CC0.
- Hojas, hierba, pasto alto y el soplo del viento que guía: pintados y calculados aquí.
- Escondido (andar, girar y quieto): sujeto 77 de la CMU (77_15 y 77_31 a 77_34). Se cuece con `horno/cuerpo/andares.py`, que también devuelve a los brazos del andar los codos de su actor; se pasa el último, encima de mov.* y mov2.*.
- Coger, tirar, sentarse, caer y levantarse: actores de la CMU (sentarse 114_16 y 82_05; levantarse 139_18; el de antes se queda como «levantaantes»). Un golpe que no mata: `ruedaat` si viene de frente (90_18 y 128_10 al revés), `rueda` si viene por la espalda (128_10); si mata, `cae` o `caef`. El golpe va encima de la toma con `golpazo` (gestos2.py): primero el tronco, luego la cabeza, luego los brazos.
- Entre dos cuadros de la grabación el cuerpo va en curva (`muestra`, en mov.js). Con rectas, la sacudida de manos y pies era de 1,4 a 2 veces la de la persona.
- Coger del suelo (137_27), coger lo que cuelga (144_25), tirar parado (124_01) y pasar un tronco (143_16): también CMU. Se añaden a ges.* con `horno/cuerpo/gestos2.py`, sin rehacer lo demás. Tirar andando usa el gesto de antes, `tiraanda`. Para pasar el tronco corriendo, el mismo `pasa` a más ritmo.
- El cíclope y la mantícora: hechos aquí (`horno/ciclope`, `horno/manticora`). Parten del cuerpo y la cabeza humanos de MPFB /
  MakeHuman, CC0. El andar del cíclope lleva encima el de un actor corpulento (CMU 17_08) y el tanteo, el de la 77_28.
- El que llama (cuatro tipos) y el jabalí de Calidón: hechos con Meshy, CC BY 4.0. Cabra, gacela, jabalí, lobo, vaca, oveja y cuervo: Fur Loop y Quaternius, CC0. Cocodrilo y Janto (el caballo): Meshy, cuenta de pago (`ANIMALES.md`).
- **Cuerpo del soldado** (`piel_*`, `ropa.*`): hecho en `horno/ropa` a partir de MPFB y de dos hojas de piel de MakeHuman, CC0 (`skin_middleage_caucasian_male`, `skin_old_caucasian_male`).
- **Cara y pelo del soldado** (`cara0_*`, `cara1_*`, `pelo.webp`): láminas de la cara generadas con Gemini a partir de una descripción; la persona no existe. La malla es la de MPFB, CC0, ajustada a esas láminas.
- Gacelas, íbices y cuervos de la isla: Fur Loop (github.com/offbyone1/fur-loop), CC0, sobre mallas de Quaternius, CC0; aligerados aquí (`horno/isla/fauna.mjs`). El coloso, la cabeza, la
  puerta y las acacias: propios.
- Luz del amanecer: «dawn», Poly Haven, CC0. three.js: MIT. meshoptimizer: MIT.
- Barco, choza, hoguera, rocas, arena y mar: propios.
- Ruidos de fabricar (`ruidos-obra.js`, `datos/obra.*`): tomas CC0 1.0 de Freesound, por la colección FSD50K (CC BY 4.0: Fonseca, Favory, Pons,
  Font y Serra). Autor (número en freesound.org/s/): fotoshop (93346), SoundCollectah (109359), romulofs (127555), lucaslara (154465), FrogPrince79 (172625), corkscr3w (183453), dragdark (202271), Ownederd (208689), natenaterson (223373), Electroviolence (234548), hnhnh (244926), ani_music (244976), ani_music (244977), jemburyturner (273466), memuse (280205), jorgepotter (335181), Adam_N (346694), simonjeffery13 (349847), Bini_trns (354095), Bini_trns (354097), Bini_trns (354099), Bini_trns (354104), northern87 (369981), ldezem (386222), ldezem (386223), ldezem (386224), ldezem (386226), ldezem (386385), TylerAM (389665), meggiepie (389692), Pipe98x (409608), 29chaza (418274), LittleRainySeasons (418860), PrdiChlp (426954).
  «resbala» es calculado. Sonido a sonido, con lo añadido el 30/12 por la noche: `CREDITOS-SONIDOS.md`.
- Talar, tirar la lanza, martillear y plantar (`datos/faena.*`): gestos de Mesh2Motion, CC0 1.0, recortados y pasados a este cuerpo en `horno/faena`.
- Pieles de lo que se fabrica (`datos/pz_*.webp`): fotos de ambientCG (ambientcg.com), CC0 1.0: Bark002, Wood011, Rope001, Fabric061, Fabric036,
  Leather028, Leather033C, Metal017 y Metal058C, retocadas en `horno/piezas`. La piedra, el hueso y todas las formas (`piezas.js`): propios.

## El motor del cuerpo: lo que hay que saber para usarlo (mov.js)
- **Dedos del pie.** Los calcula el motor en cada pie (`s.pies[i].de`, radianes). No son una articulación más: siguen siendo 21, y los bancos no cambian.
- **Cortar un gesto.** `c.corta(mueve)` en cada cuadro, antes de `paso`. Si se corta, devuelve `{nom, hecho}`: con `hecho` falso, el objeto ni se ha cogido ni se ha tirado. Los tiempos, en `CORTA`.
- **Un gesto encima del paso.** `c.encima('tira', {zona:'alto', pie:'L'})`: el brazo y el tronco a lo suyo y las piernas siguen andando. `zona` es `D`, `I` o `alto`. Mientras dura, `c.enc.q` no es nulo.
- **Inclinarse en la curva.** Solo, andando; los de correr ya vienen inclinados.

## La isla entera (`?pruebas&cap=isla`)
Se entra con `&hora=amanecer|manana|tarde|luna`; con `&gris`, la isla de bultos, casas y gente.
- **Suelo y trozos:** `mundo.js` abre la copia gruesa y los trozos finos de 128 m; `trozo.js` los lee, `suelo.js` los dibuja y `pradera.js` pone la hierba.
- **Plano:** `isla-nosala.js` (v5) y, encima, `isla-mas.js` (caminos que serpentean, puertas, palmeras). Quien toca una altura, un camino o el pasto vuelve a hornear: `node nosala/horno/isla/hornea.mjs` (un minuto) y, si cambia el suelo bajo las estatuas, `llena.mjs`.
- **Aspecto:** `isla-bella.js` junta las piezas en orden; `aspecto.js` pone luz, aire, suelo y hierba. Una pieza nueva es un archivo con `pon(cx)` que se añade a la lista de `isla-bella.js` y devuelve `{paso, hora, ciudad, alza}`, lo que use.
- **Se siembra al cargar:** `alt()` solo es exacta donde el trozo fino está abierto. Los del tramo se abren antes (`TRAMO`, en `isla-bella.js`); si plantas fuera, añade tu sitio ahí.
- **En los dibujos no se lee `tN` ni `tC` a pelo:** `terr`, `verN`, `verC`, `leeN` y `leeC`. La sombra del sol, `tS` con `uvS(P)`.
- **La ciudad** va además entera y fina en `isla.bin` (`ruf`, `calles`): desde la peña queda fuera de la ventana fina.
- **Para saltar lejos** en una prueba: `await NOSALA.M.lleva(x,z)` antes de colocar al soldado; si no, se ve unos segundos la copia gruesa.
