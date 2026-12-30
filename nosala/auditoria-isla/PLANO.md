# Nosala, la primera isla hecha a mano (v4, 30/12/2026, 16:05)

**Para construir ya.** Pedida por el usuario el 30/12 a las 14:38; a las 14:54 pidió la ciudad, las alturas, el campamento sobre ruinas, el dios de cada isla y a Aristóteles. En lo que toca a esta isla manda esta hoja. Diseño nuestro, mejorado con lo mejor de Gemini y ChatGPT: falta su sí. **[C]** comprobado por cálculo · **[S]** supuesto. Que divierta no lo sabe nadie hasta que él la ande.

## v4 (30/12, 16:05): la isla grande. MANDA donde choque con lo de abajo
**El usuario:** sí a los dos golpes (suena a madera), a la ciudad y al viento. La isla, bastante más grande; el campamento base, como una ciudad entera; el viento, que salga del jugador; que no cargue todo el rato. **15:53:** los vacíos se rellenan con cuevas, estatuas y fauna.
**Archivos: carpeta `v4/`.** `nosala-isla.js` sustituye a la v3. Pruebas: `prueba.mjs` (20 s), `ritmo.mjs`, `hueco.mjs`, `peso.mjs`. Todas sin fallos.

**Medidas [C].** 1.012 × 704 m, 50 hectáreas, 36 para cabalgar. La loma y la cala, sin mover (0,000 m). 98 casas en manzanas de 20 × 16 m. Del árbol se ve la peña y ninguna casa; del borde de la peña (337, −28), el 94 % de las casas; de la torre, el muelle. Hay que llevar la cámara al borde: la propia roca tapa. Desde la cala: ciudad 635 m, peña 410, muelle 808, prado 746, palmar 915, playa larga 1.097 (unos 6 minutos a 3,1 m/s).

**La ciudad, por barrios.** El Alto (21 casas, sobre un terraplén de 6 m, con la torre), el Mercado (26), los Alfareros (15) y el Puerto (36), más 16 huertas. Cada barrio se abre al destapar su pozo (`POZOS`, cuatro). Solo se construye en el barrio abierto; los demás siguen en ruina. **Cuánta gente cabe no está decidido:** lo dice la medida del hilo del juego (40 personas ligeras, 60 casas). La cuenta vieja de cuatro personas era para la isla de 400 m; no vale aquí y no se ha rehecho.

**Cómo se llena un hueco.** Leído: en Ghost of Tsushima, algo que llame la atención cada 30 segundos o menos, verlo, no tropezarlo. Zelda: formas grandes que guían, medianas que tapan y pequeñas que dan ritmo; y no repartir las torres por igual. The Witcher 3: llenaron el mar de interrogaciones a última hora y lo llaman error; lo bueno eran las gaviotas dando vueltas encima. The Forest: cuevas unidas por debajo y tres formas de entrar. Sons of the Forest: repetir mucho lo mismo huele a copia.
Fuentes: gist.github.com/idbrii/e39fe96279aa1670319bfa521d907399 · gamedeveloper.com «A taxonomy of weenies» · nintendolife.com 07/2022 (Witcher 3) · theforest-de.gamepedia.com/Höhle · gamesradar.com (Sons of the Forest).
**Nuestra regla:** (1) corriendo, algo nuevo que ver u oír cada 25 segundos; 30 como mucho. (2) Cada relleno dice algo o lleva a algo; si solo adorna, sobra. (3) Sin iconos en el mapa del juego. (4) Nada se copia igual dos veces. (5) Tres vacíos se respetan.
**Resultado [C]:** la tierra a más de 60 m de cualquier cosa baja del 33 % al 2 %. Del árbol a la peña se pasaban 64 segundos sin nada; ahora 32, y son dentro del vacío del que duerme. Los demás tramos, 27 o menos.

**Cuevas (`CUEVAS`, 6).** Inundada (buceando, junto a la cala) y de la marea (con el agua baja), unidas por dentro: atajo de la cala al llano sin pasar por él. La raja de la peña (de lado). El panal (con cuerda, por el acantilado). La que sopla (agachado). La cisterna de la ciudad (por el brocal), unida al muelle.
**Estatuas (`ESTATUAS`, 8).** Una sola figura sentada, de tamaño de persona, con ocho estados. `mira` es su giro: siete miran al centro de la ciudad, que aún no se ve; la octava, al mar. Quien lo note adivina la ciudad antes de subir. *Invento nuestro:* del Indo se conocen figuras sentadas pequeñas; a este tamaño, no nos consta [sin comprobar].
**Fauna (`FAUNA`).** Cada una enseña una cosa (`dice`); `oido` = se nota sin verla; `r` = a cuántos metros. Lo que está lejos es silueta o sonido. La forma y el movimiento, del hilo de las criaturas. Los burros salvajes y los tordos, sin comprobar para esa costa.
**Vacíos a propósito (`VACIOS`, 3).** El pasto del que duerme, el prado y la playa larga. Ahí no se añade nada.

**El viento sale de ti.** Quieto dos segundos: se levanta la capa, el pasto se tumba primero detrás de ti, el viento te adelanta y corre unos 15–20 m por el camino que se anda (`viento`), en una franja de metro y medio que se abre. Se repite cada seis segundos mientras sigas quieto. Dibujado en la página.

**Sin cargas.** La altura de toda la isla, metro a metro, ocupa 0,35 MB comprimida (1,6 MB en memoria); a dos metros, 0,13 MB [C]. Se lee una vez, al despertar. Encima: casas, gente y rocas por trozos, hechas delante y soltadas detrás; de lejos, silueta. Lo primero, no tirar el motor entre capítulos.

**De Antigravity (cribado, 16:03; propuesta).** (a) Una raya de conchas y sal rodea toda la isla a la altura del muelle, algo por debajo de la ciudad (6–7 m): es la orilla de entonces, y desde la torre se entiende el muelle. La leña del mar no va ahí, va en la orilla de hoy. (b) Los quince segundos: antes de la racha calla todo; al final el pasto se levanta y la ciudad se borra hasta que bajas. (c) El desagüe es camino mudo, pero recto y a la vista. (d) La sombra de la casa alta corta la plaza. (e) Una vez, él huele humo donde nunca lo hay y se va. **La sombra del árbol como reloj, no en el llano:** la copa solo ve el 26 % del llano y ninguna casa, así que su sombra tampoco llega [C]; vale desde el corro. **Decir que es ficción:** Astola no tiene agua ni árboles.
**Lo decide el usuario:** Aristóteles en Calcis, exiliado y con Alejandro ya muerto (muere en 322), en vez de en Atenas. Lo recomiendan las dos IA y el hilo de la ventanilla, y yo también. Que el cíclope pueda acabar viendo amanecer contigo, tampoco está contestado.

**Orden propuesto y coste, a ojo (falta el sí del usuario):** (1) la isla grande en gris con las ocho estatuas y el viento desde el jugador, 0,4–0,6 M; (2) gaviotas, golondrinas y alondras que callan, más una cueva, la de la marea, 0,5–0,8 M; (3) el Alto, primer barrio, sin cifra hasta que midan. Se para en cada paso si al usuario no le convence.

---
# Lo de la v3 (sigue valiendo en historia, misiones y vida)

## En tres frases
Una sola isla de 1.012 × 704 m, sin cargas entre medias. La loma del árbol y la cala de siempre están dentro **sin mover un metro** [C]; lo nuevo es lo que las une: un cauce seco, una peña que se trepa, un redil y una playa larga. No hay día 0 ni día 1: el sol sale y se pone, y vives aquí lo que quieras.
**En el llano hay una ciudad olvidada que no se ve hasta que subes.**

## Qué hay en cada sitio
Metros por camino desde la cala y segundos corriendo a 3,1 m/s [C].
| Sitio | Lejos | Por qué vas | Qué cuesta |
|---|---|---|---|
| **La cala** | — | despiertas aquí; restos del barco cada mañana; Hori | una sola salida: la garganta |
| · el agua que gotea | 14 m | 1 odre al día | no da para dos |
| · la poza | 35 m | lapas; desde ahí brilla el casco, en las rocas de fuera | la ola barre las rocas |
| **Los dos montones de piedra** | 102 m, 33 s | el cruce: al árbol o al cauce | — |
| **El corro de piedras** | 256 m, 83 s | hoguera en alto, se ve de toda la isla | de noche te ve todo el mundo |
| **El árbol** | 337 m, 109 s | el único árbol; el arco; la vista del mar | **él duerme debajo** |
| **El pozo de otro** | 180 m, 58 s | 3 odres al día; muro a medio hacer | por el camino pasa él cada noche |
| **La peña alta** | 410 m, 132 s | trepas y ves la isla entera; Aristo | arriba no hay agua ni leña |
| **El redil** | 437 m, 141 s | cabras: leche y carne; la tranca | son suyas, y las cuenta |
| **La playa larga** | 1093 m, 353 s | 4 leños al día, cangrejos, huellas; después, caballo | sin sitio donde esconderse |
| **Los remos de pie** | 799 m, 258 s | siete tumbas y un remo tumbado | sin techo cerca |

| **La ciudad sin nombre** | 635 m, 205 s | 98 casas iguales en cuatro barrios, un pozo tapado en cada uno, una torre, un muelle seco | no existe hasta que la ves desde la peña |

## Tres alturas, una detrás de otra
**Regla para todas las islas: lo primero es siempre lo más alto. Cada altura te enseña la siguiente, y la última te cuenta qué es la isla.**
| | Cómo se sube | Qué ves | Qué cambia |
|---|---|---|---|
| **1. El árbol** (el suelo más alto, y 12 m de ramas) | en silencio: él duerme debajo | una sola cosa asoma tras la loma: la peña, con humo | puedes llamar al águila |
| **2. La peña** | con aguante, de repisa en repisa | sol de cara y nada; el árbol lejano se dobla; llega la racha; el pasto alto se tumba y el corto no: **aparece la ciudad entera.** Dura quince segundos | ya puedes entrar y hacer campamento |
| **3. La torre** | corriendo: los peldaños de barro se rompen al pisarlos | la avenida apunta a un muelle, y el muelle no tiene mar | sabes qué pasó. Se abren los secretos |
**Comprobado [C]:** desde el árbol se ve la peña y **nada** de la ciudad: la tapa la loma. Desde el borde de la peña se ve el 94 % de las casas. Desde la torre, el muelle y la playa. No hace falta trampa; lo hace el terreno.
**Si subes antes a la peña,** solo ves pasto. Aristo lleva meses arriba y jura que ahí no hay nada: nunca subió al árbol.

**La ilusión.** Antes de verla, en el llano no hay ni una piedra a la vista. Hay tres pistas: un camino que se acaba en medio de nada; una raya de conchas en la hierba, donde antes llegaba el mar; y **al ponerse el sol, sombras de casas sin casas.** Se hace con cuerpos que no se dibujan y sí dan sombra.
**Por qué se ve desde arriba.** Es real: sobre un muro enterrado la planta crece menos; sobre una zanja, más. Los arqueólogos encuentran así ciudades (Historic England). Aquí las calles son pasto alto y los muros, pasto corto. **El mismo pasto que te esconde dibuja la ciudad,** y por sus calles puedes cruzarla sin que te vean.

## Qué es esta isla
**Quiénes eran.** Ni griegos ni indios: el pueblo del Indo, que llevaba unos 1.500 años desaparecido cuando pasó Alejandro. Aquí es **una ciudad de puerto**, pequeña, de 98 casas. *Real:* tuvieron puertos en esta costa (Sotka Koh, Sutkagen Dor), hoy tierra adentro; en Sotka Koh las ruinas apenas se notan a pie y desde el aire se ven las habitaciones. No se ha encontrado un palacio seguro ni se sabe quién mandaba; su escritura sigue sin leerse. **Piedra abajo y adobe arriba, no ladrillo cocido** (corrige el color de la v2). Ojo: Sutkagen Dor sí tenía ciudadela y muralla, así que «sin palacio» se dice de este sitio, no de todos. Y un hombre del usuariojandro, Aristóbulo, contó haber visto más de mil ciudades vacías porque el río había cambiado de cauce (Estrabón 15.1.19). *Ficción:* que hubiera una en Nosala.
**Qué les pasó** *(ficción sobre una causa posible).* Nadie los venció. La costa subió, el mar se retiró y los barcos dejaron de venir. Se fueron casa por casa. Uno se quedó.
**La batalla** *(ficción).* No se cuenta. En los dos extremos del muelle hay un escudo de bronce en el suelo. Al ocaso, dos sombras los levantan a la vez: cada una creyó que la otra guardaba la ciudad. Sitio para una armadura antigua (hilo de armaduras).
**Por qué pasan cosas raras.** Nosala es del Sol, y su mito es real (Arriano, Índica 31): una Nereida convertía en pez a quien llegaba, y el Sol les devolvió la forma. Aquí no a todos: **al atardecer los peces se arriman a la orilla y te miran.** Se comen. Alguno lleva un anillo. Los griegos llaman al Sol Helios y los indios, Surya; la ciudad le daba otro nombre, y se perdió.
**Lo que duele.** Epímenes se hace llamar Nadie. Aquí vivió un pueblo entero que acabó siendo Nadie de verdad.

## El campamento: solo sobre ruinas
Fuego y sueño, donde quieras. **Construir, solo en una ruina que hayas descubierto.** Las primeras noches las pasas en la cala, al abrigo del casco: aguanta, no crece.
**En la ciudad, cada persona que salvas escoge una casa.** Levantas la que ya estuvo ahí, con sus piedras y barro nuevo. Destapas el pozo y hay agua para todos: es lo especial de Nosala.
**La casa alta, o todas iguales.** Las dos salvan y las dos fallan. *Alta:* ves moverse el pasto antes de que llegue el Ciego, tapas tu lámpara y todos apagan a la vez; si esa noche no estás, miran arriba y esperan una señal que no llega. *Iguales:* cada uno tapa su fuego, estés o no; pero el más lento se queda a la vista. Se entiende la primera noche, desde el andamio, antes de clavar.
**Las calles se abren solas.** Donde anda tu gente, el pasto muere y asoma el suelo. El día 20 la ciudad se ve sin subir a nada: la habéis desenterrado viviendo.
**Cuánta gente cabe: sin decidir.** La cuenta de cuatro personas era de la isla de 400 m y no vale.

**La regla en las demás islas, y nada más por ahora:** una ruina, una altura que la descubre, **una cosa que solo hay allí y una que falta.** Tienes una casa principal, la que tú quieras, y puestos pequeños donde dejas a dos personas. Mandan lo suyo cada pocos días; si vas tú, pasa algo por el camino. Ya repartido en CINCO-ISLAS.md: El Manglar, fibra y miel; Los Huesos, hueso y leña; Crócala, tabla para el barco; La Peña, bronce.

## El dios de la isla
Sin barras ni puntos. Se nota en el cielo.
| Ofreces en Nosala | Mañana |
|---|---|
| al Sol, que es el dueño | la tarde dura un minuto más |
| a otro dios | te ayuda a medias, y el Sol se tapa: bruma, y el pozo da un odre menos |
| a nadie | nada |
Un ejemplo que tienta: a Poseidón le pides que no haya tormenta. Te lo da. Y te quedas sin sol.
Una ofrenda al día, algo que te duela dar. El efecto dura un día y se acaba.

## Aristóteles, el que cuenta
**No está en la isla: está en Atenas** (*real:* desde 335 a.C.). Le llega un relato sin firma, de alguien que se llama Nadie, y lo lee en voz alta. Lo que juegas es lo que él está leyendo. Es creíble: se le atribuye haber reunido las leyes de 158 ciudades. Esta sería la que falta.
**Su herida:** Calístenes, su pariente y discípulo, cayó con la conjura de los pajes. Poco a poco entiende que quien escribe es el paje que habló. Al final tiene que decidir si termina de leer. **No contarlo en el tráiler.**
**Reglas:** habla solo en las alturas y en la hoguera. Dos frases como mucho. Nunca dice qué hacer. A veces no se cree lo que lee.
- *El árbol:* «Quien sube a lo más alto cree que ya lo ha visto todo. Solo ha visto adónde tiene que ir.»
- *La peña:* «Reuní las leyes de ciento cincuenta y ocho ciudades. En todas había una casa más grande que las demás. En esta, no.»
- *La torre:* «La vuelta la hizo andando.»
- *La hoguera, con el Ciego lejos:* «Dejé escrito que quien vive sin ciudad es una bestia o un dios. No pensé en alguien que cuenta cabras a oscuras.»
- *Si levantas la casa alta:* «Ya hay una casa más alta. Ahora se parece a las mías.»
La frase de la bestia o el dios es suya (*Política*, libro I); las demás son nuestras.

## Vivir
Al día gastas 1 odre, 1 comida y 2 leños. El mar repone la leña cada mañana; si hay tormenta, no, y al día siguiente trae más.
**Comprobado solo en la isla vieja de 400 m, sin repetir en esta:** un robot torpe vive 60 días en los cinco sitios que probé, 200 partidas en cada uno. Solo, siempre o casi (99–100 %). Lo básico ocupa de 3 a 5 minutos de un día de 12 [S]; el resto es para ti.
**Lo que descubrí:** con dos o tres personas la casa se hunde si el que rescatas no trae nada. Regla: **cada rescatado da de comer a uno.** Con ella, y andando a la velocidad de verdad, aguantan cuatro en el pozo (99 %) y en la ciudad (95 %); tres en la cala y la peña (91 %). En el corro, no: es puesto de guardia.

## Pasto alto
Manchas puestas a mano y otras sueltas en el llano: el 19 % de la isla. Entre sitios, fuera de la playa larga, nunca hay más de 70 m sin escondite cerca [C].
**La regla: el pasto te esconde de los ojos y te delata al oído.**
| | Quien ve (cabras, y luego muertos y hombres) | Él, que es ciego |
|---|---|---|
| Agachado o tumbado en pasto alto | no te ve | te oye si te mueves; quieto, no |
| Por el camino de tierra | te ve | casi no te oye |
Sopla una racha y el pasto suena entero: es tu momento para moverte.

## Qué suelo pisas
`pisa(x,z)` devuelve: arena, mojada, agua, tierra, piedras, hierba, hierba_alta o roca. Para los pasos, que es lo que más le molesta al usuario.

## El viento que guía
**Te quedas quieto dos segundos y sopla hacia donde vas.** Sin botón y sin flecha: hojas, pasto y polvo van por el camino que se puede andar, no en línea recta. Probado con 300 salidas al azar: llegan todas [C].
**Adónde lleva:** si tienes sed, al agua. Si no, a la misión que hayas tocado en tus cosas. Si no hay, al sitio más cercano sin ver. De noche no guía. Es solo dibujo y sonido: no cambia lo que él oye.

## Encontrar las cosas
Nada suelto en mitad de la hierba. **Todo objeto está al pie de algo que se ve de lejos:** un palo de pie, un trapo, un remo, una roca, unas gaviotas que se levantan. A 12 m, un brillo corto. Lo que ya cogiste deja su hueco.

## El que duerme
Duerme bajo el único árbol porque de una de las raíces que cuelgan le cortaron la estaca del ojo. Está cortada limpia, a la altura de un hombre. Duerme con la mano puesta en el corte, esperando a que Nadie vuelva por otra.
**De día no se levanta** si no haces ruido a su lado. **De noche va siempre a lo mismo:** corro, pozo, redil. Cuenta las cabras con la mano y **a cada una le deja una palmada blanca, de sal.** De un vistazo sabes cuántas le faltan: es tu reloj.
**La última es una vieja.** Llega siempre tarde y él la espera con la palma tendida. Una noche no llega, y un animal tan grande tiene miedo. Si se la acercas, termina la cuenta y vuelve a rondar: no se amansa. Pero ya sabes qué quiere.
**Si falta una cabra, esa noche no vuelve: busca.**

## El corazón de la isla: dos golpes
Hori remaba en un banco y su hermano en otro, sin verse. Para saber que seguía ahí, Hori daba **dos golpes en la madera. El hermano contestaba con uno.**
1. Entablillas a Hori. Prueba la tablilla con los nudillos: toc, toc. Puedes contestar o seguir vendando. Si contestas, te mira por primera vez: **«Él tardaba más.»**
2. De noche vuelve a llamar. Tú no te has movido, y **alguien contesta desde la playa. Bastante después.**
3. Encuentras el casco, lo entierras y levantas su remo. Esa noche Hori llama y no contesta nadie.
4. Semanas después vuelves tarde de la playa larga y das dos golpes. **Hori contesta, y tarda lo que tardaba su hermano.**
Sin sonido también se entiende: cada golpe hace temblar el agua del cuenco. Cuesta un gesto, un ruido y una frase. **Se prueba lo primero.** Si el usuario mira hacia la playa esperando la respuesta, la isla tiene corazón.
**El hermano** es egipcio, como Hori: lo llaman el Gato. Sustituye a Céix, que es nombre griego.

## Seis misiones cortas
Se empiezan por donde sea y en el orden que sea. Ninguna caduca. **Cada una se juega de otra manera** (el usuario, 14:48). **Si caes o derramas, nunca vuelves al principio.** Las alturas se suben sin deber nada a nadie.
1. **El vivo. Se cuida.** Hori: sed y un brazo roto. Tú sujetas la tablilla y él aprieta el nudo con los dientes. Si aprieta de más, la mano se le pone blanca y aflojas. *Te da:* pesca cada día, te avisa de noche, y los dos golpes.
2. **Una piedra por día. Se trepa.** Junto al pozo hay una fila larguísima de piedras y nadie. Al ocaso sale humo de la peña. Aristo lleva meses arriba y no se cree que seas de verdad: quiere agua. El cuenco se inclina con la cuesta; si lo viertes, exprimes la capa mojada y una gota basta. **Moja un dedo, te toca la frente y nota que estás caliente.** *Te da:* baja, levanta el muro y pone lazos. *Duele:* el primer día sigue poniendo su piedra.
3. **El octavo remo. Se salta.** Siete remos de pie y uno tumbado. Un casco brilla en las rocas de fuera. La ola se retira y enseña dónde pisar. A la vuelta llevas el casco contra el pecho; si caes, flota contigo. Lo entierras y levantas el remo. *Si no lo haces,* no viene a castigarte: viene a contestar.
4. **La tranca. Te escondes.** El redil se cierra con la estaca: encaja con el corte de la raíz. Alzas un extremo mientras balan; si la sueltas, suena. Tú decides: **se la quitas**, **se la dejas en la mano** (la toca entera, despacio, y no hace ningún ruido), **lo llevas al acantilado**, o **pasas por cabra**: agachado en la fila, te palpa la espalda, le sale una de más y empieza la cuenta otra vez. Media noche regalada.
5. **El peldaño que falta. Se corre.** La torre por dentro. Los escalones agrietados aguantan un segundo; tres descansillos. Arriba hay una caracola grande metida en un hueco. **Si la soplas, de la casa cerrada sale la sombra de un hombre y baja corriendo al muelle a recibir un barco.** No hay barco. No hay mar. Vuelve andando. *Precio:* el Ciego también la oye. Puedes volver a soplarla, sabiendo a quién vas a hacer correr.
6. **La casa cerrada. Se averigua.** Miras por tres rendijas del barro: un banco contra la puerta; el cuenco del albañil; surcos de dedos **por dentro**. Y al fondo, otro sitio preparado junto al suyo. Lo sabes todo antes de abrir, y entonces decides. *Si abres:* un banco seco para el primer enfermo. *Si la dejas:* tu gente respeta esa puerta, y alguien deja fuera su cuenco al volver de pescar.

## Un día que pasa una sola vez
**El barco que grita nombres.** Un amanecer, un barco de treinta remos da la vuelta a la isla sin acercarse, gritando nombres. *Real:* Arriano cuenta que en Nosala se perdió un barco de tripulación egipcia, y que otro la rodeó llamando al timonel. Nadie contestó (Índica 31).
Llama a Hori. Llama al Gato. **A ti no te llama nadie, y tú pediste llamarte así.** ¿Enciendes la hoguera, o te callas? Si contestas, se acercan y Hori puede irse: pierdes su casa y su pesca, o se queda por ti. Si te callas, él lo ha oído. *Hace falta el sí del usuario: toca la historia.*

**Secretos sueltos en la ciudad:** un desagüe por el que se sale a gatas hasta el cauce; un sello con un animal de un solo cuerno (*real*); una anilla de amarre a 146 m del agua.

**Las noches de hoguera** y sus cinco historias en el cielo: HOGUERAS.md. Una abre otra salida para el Ciego.

## Qué entra primero
0. **Los dos golpes,** en la cala de siempre: Hori, la tablilla y diez segundos de silencio.
1. La isla andable con los sonidos de cada suelo, el pasto, el viento, agua, comida, leña y fuego. Misiones 1 y 3.
2. El árbol y la peña (trepar), Aristo, y **la ciudad que aparece**. Misión 2 y la primera casa.
3. Su ruta de noche, la palmada blanca y el redil. Misión 4. La torre y la casa cerrada. Misiones 5 y 6.
4. Después: el barco que grita y Janto en la playa larga. Hay 36 hectáreas para cabalgar [C].

**Si pesa demasiado:** avisar antes de cortar.

## Para quien construye
`nosala-isla.js` lleva los mismos ejes que `isla.js`; la cala va corrida [95, 262]. Da `crudo` (altura), `pasto`, `pisa`, `camino`, `viento(x,z,sitio)`, `SITIOS`, `CAMINOS`, `PASTO`. **La ciudad:** `VISTA.ciudad=true` la enciende; `CASAS` (98), `MUROS`, `muro(x,z)`, `ruina(x,z)` (metros que asoman), `TORRE`, `POZOS`, `MUELLE`, `TAPIADA`. El pasto cambia solo al encenderla. Las casas tienen puerta; la tapiada, no. Sin three; solo usa `terreno.js`, `isla.js` y `cala.js`. `node prueba.mjs` comprueba la isla; `node alcance.mjs`, que se llega a pie a cada cosa. `vivir.mjs` es de la isla vieja. `crudo` es lento (unas tres millonésimas de segundo por punto): hornéalo una vez. Las rocas de fuera ya existen: son los `PILARES` de `cala.js`; faltan cuatro o cinco piedras bajas hasta ellas. Falta: el mar en las dos costas, las rocas de adorno y juntar los dos sistemas de dibujo de la loma y la cala, que hoy se cargan por separado.


