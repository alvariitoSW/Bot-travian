/* AQVILA — novedades de cada versión, para el menú principal («Versión v… · Novedades»).
   La primera entrada es la versión que se publica: su número es el de la caché de sw.js
   (lo vigila test/novedades.test.mjs). Frases cortas y en llano, de 3 a 6 por versión. */
(function (root) {
  'use strict';
  const NOVEDADES = [
    { v: 258, fecha: '02/01/2027', cosas: [
      'El protagonista es nuevo: la cara, el pelo, el cuerpo y las manos del soldado que elegiste, en todas las partes de Nosala donde se le ve.',
      'La túnica se le ciñe a la cintura y la capa le cae desde los hombros.'] },
    { v: 257, fecha: '02/01/2027', cosas: [
      'En «Vivir en la playa» puedes talar pinos con el hacha, llevar los troncos en brazos y levantar una cabaña de seis piezas.',
      'En la cabaña se entra, y la cámara se acerca sin meterse en tu cabeza ni en la pared.'] },
    { v: 256, fecha: '02/01/2027', cosas: [
      '«El muerto de guardia» ya tiene sitio en el menú, detrás de «La lucha». Está en obra: le faltan la historia y la armadura.',
      'Al acabar de coger la espada y el escudo, la imagen ya no da un fogonazo.'] },
    { v: 255, fecha: '02/01/2027', cosas: [
      'El muerto de guardia pelea de verdad: se cubre, contesta y a media pelea se enfurece y pega más seguido.',
      'Sin barras en pantalla: al cansarte se te bajan los brazos y te falta el aire; malherido, oyes tu corazón.',
      'Cuando le rompes la guardia al final, lo rematas desde tus propios ojos.'] },
    { v: 254, fecha: '01/01/2027', cosas: [
      'Nosala: la ropa y las piernas se mojan hasta donde llega el agua, y el agua se abre a tu paso.',
      'Nosala: con un cuero y cuerda te haces un zurrón que se lleva a la espalda y donde cabe mucho más.',
      'Nosala: el Cíclope se mueve sin tirones y el cocodrilo te arrastra con más peso.',
      'Nosala: diez avisos más cortos y más claros.'] },
    { v: 253, fecha: '31/12/2026', cosas: [
      'Barco grande: se entiende quien se salva, rocas macizas y el que arde se hunde despacio.',
      'La muñeca dobla en la articulación y no en el hueso.'] },
    { v: 252, fecha: '31/12/2026', cosas: [
      'Nosala: el principio nuevo. Llevas el timón de un barco grande de noche, con las luces de la flota que se van apagando.'] },
    { v: 251, fecha: '31/12/2026', cosas: [
      'La falda del muerto, rota sin trozos sueltos en el aire.',
      'Nosala · Acompañar los apoyos en guardia con el tronco, la espada y el escudo.',
      'Muerto de guardia.'] },
    { v: 250, fecha: '31/12/2026', cosas: [
      'La sala del muerto de guardia, para corregirlo cuadro a cuadro.',
      'La espera del muerto de guardia, de noche y no de amanecer.'] },
    { v: 249, fecha: '31/12/2026', cosas: [
      'Nosala empieza ahora despertando en la orilla: el principio viejo, el de la tormenta en el barco, ya no sale hasta que se pueda jugar el nuevo.',
      'En la lucha, en el móvil, te cubres con solo posar el dedo; si lo levantas enseguida, golpeas.'] },
    { v: 248, fecha: '31/12/2026', cosas: [
      'Nosala, el muerto de guardia: la cámara de fuera, con tu soldado visto por detrás.'] },
    { v: 247, fecha: '31/12/2026', cosas: [
      'Las manos se apoyan de verdad en las caídas, y botón «Manos» en la sala.',
      'En la pelea, el escudo sube al posar el dedo; levantado enseguida, golpea.',
      'El muerto de guardia, el hueco de la primera pelea con la lid.',
      'Retoca.mjs para de medir cuando acaba el movimiento.'] },
    { v: 246, fecha: '31/12/2026', cosas: [
      'Nosala: portada nueva; cada sitio de la isla es una foto a pantalla completa, se pasa con el dedo y se entra tocando su nombre',
      'Nosala: sitio nuevo, «Del pozo a la peña»: lleva una tinaja de agua a la cima siguiendo los trapos rojos; si corres, se cae'] },
    { v: 245, fecha: '31/12/2026', cosas: [
      'Nosala, la lucha: al recoger las armas, el brazo entra por la abrazadera del escudo y la mano cierra el cordón; y tu manga ya no se rompe al hundir la espada.',
      'Nosala, la lucha: el enemigo carga el golpe desde la cadera y no resbala; el de la maza se estira antes de pegarte.',
      'Nosala, la lucha: los que caen lo hacen con su peso, y cada cosa llega al barro a su hora.',
      'Nosala, la lucha: caras con parpadeo, cortes y barro; el compañero mueve la boca con lo que dice.',
      'Nosala, la lucha: el barro guarda pisadas y sangre, y al acabar sube la marea.'] },
    { v: 244, fecha: '31/12/2026', cosas: [
      'La hoja de relevo de la caída y el ejemplo, donde las otras IA los lean.'] },
    { v: 243, fecha: '31/12/2026', cosas: [
      'Nosala: de noche, junto al acantilado, la ola que rompe tapa tus pasos.'] },
    { v: 242, fecha: '31/12/2026', cosas: [
      'Si dejas de beber a medias, la vista vuelve sin saltos.'] },
    { v: 241, fecha: '31/12/2026', cosas: [
      'La sala enseña huesos y músculos de verdad, con el músculo que se acorta y se hincha.'] },
    { v: 240, fecha: '31/12/2026', cosas: [
      'La sala enseña el movimiento en un cuerpo de estudio y en sus huesos.',
      'El hombro sube con el brazo y el antebrazo se retuerce repartido.',
      'La sala suelta: cambiar de movimiento y mover los mandos sin HERACLEA.',
      'La sala de un movimiento, con ocho mandos probados en sus límites.'] },
    { v: 239, fecha: '31/12/2026', cosas: [
      'Nosala: si te pegan y no te matan, ruedas con el golpe y sales de pie; antes te quedabas tendido',
      'Nosala: todos los movimientos del soldado van más suaves, sin sacudidas entre paso y paso'] },
    { v: 238, fecha: '31/12/2026', cosas: [
      'Nosala: arrastrar el dedo hacia abajo ya es mirar; para agacharte, un tirón corto y rápido',
      'Nosala: de noche, si te arrepientes de tirar la piedra, vuelve con el dedo a donde empezó y baja el brazo sin gastarla',
      'Nosala: lo que coges va bien agarrado en la mano, y si empujas mientras bebes lo dejas al momento',
      'Nosala: al levantarte del suelo, el cuerpo apoya las manos, sube y gira como una persona',
      'Nosala: Janto, el caballo, y el cocodrilo ya se pueden probar desde la portada; van aparte y no tocan tu partida'] },
    { v: 237, fecha: '31/12/2026', cosas: [
      'Nosala: una escena nueva para pelear con tus propios ojos, por la rendija del casco. Un duelo, un mazazo, despertar en el barro y otro duelo.',
      'Nosala: el rival avisa antes de pegar, encaja tus golpes y se cansa. Clic para golpear, botón derecho para cubrirte y C para apartarte.',
      'Nosala: la lucha se abre desde la portada, en «La lucha», y va aparte: no cambia nada de tu partida.'] },
    { v: 236, fecha: '31/12/2026', cosas: [
      'Nosala: mirar con el dedo ya no te agacha, y la vista responde desde el primer instante',
      'Nosala: lo que tocas mientras andas ya no se pierde; va a por ello, y si empujas para irte, lo deja al momento',
      'Nosala: la cámara se pone sola detrás de ti y ya no se mete en las rocas',
      'Nosala: al coger algo la mano llega de verdad, y anda, se agacha, se para y tira con más peso',
      'Nosala: el fuego no se pisa, el agua y las rocas contestan si las tocas, y el tronco caído se pasa por encima'] },
    { v: 235, fecha: '31/12/2026', cosas: [
      'Nosala: los pies doblan los dedos al andar, y en las curvas el cuerpo se echa hacia dentro',
      'Nosala: si estás cogiendo algo y echas a andar, lo deja o se lo guarda por el camino; ya no te quedas clavado',
      'Nosala: los ruidos y la música suenan en el mismo sitio y en el mismo tono; el viento canta y las olas rompen a compás',
      'Nosala: al despertar la cámara ya no se atasca con el cofre, y al comer se le ve la cara',
      'Las manos trabajan juntas al fabricar: cada una coge lo que tiene de su lado, una sujeta y la otra ata, y la que no trabaja descansa cerca.',
      'El soldado aprende con la práctica: los primeros nudos los tantea y se le escapa la cuerda; cuando ha hecho unos cuantos va suelto y rápido. Con las manos heladas vuelve a ir torpe.'] },
    { v: 234, fecha: '30/12/2026', cosas: [
      'Nosala: ya no hay barras de carga; de un capítulo a otro solo hay un fundido, y si hay que esperar ves y oyes la isla, nunca una pantalla negra',
      'Nosala: hojas nuevas, con su nervio, su borde mordido y la luz al trasluz; y hierba de briznas finas con espigas',
      'Nosala: hay manchas de pasto alto donde esconderte; se abren a tu paso y dejan surco',
      'Nosala: puedes tumbarte y arrastrarte (desliza dos veces hacia abajo, o la tecla C dos veces); quieto en el pasto, casi no se te oye',
      'Nosala: si te paras dos segundos de día, el viento sopla hacia donde toca ir',
      'Nosala: la música pasa de un capítulo a otro sin quedarse muda en medio'] },
    { v: 233, fecha: '30/12/2026', cosas: [
      '«Esto no me gusta», con señalar, escribir y una mesa de cuatro opiniones.'] },
    { v: 232, fecha: '30/12/2026', cosas: [
      'Movimientos desde personas grabadas, el método y encargos para otras IA.'] },
    { v: 231, fecha: '30/12/2026', cosas: [
      'Vídeos de Nosala: tráiler «Más mundo» ligero, fotos y lista para HERACLEA.',
      'Tráiler «Más mundo»: voces improvisadas y montaje final.',
      'Tráiler «Más mundo»: rodaje, vasijas, música y montaje.',
      'Tráiler de Nosala: voces con drama, elegidas por emoción medida.',
      'Tráiler de Nosala: voces de España actuadas, con reparto.',
      'Tráiler y Babilonia de Nosala: voces en español de España con acento griego.'] },
    { v: 230, fecha: '30/12/2026', cosas: [
      'La caída no se toca, los pies se posan al sentarse y los dos van a la par.',
      'Suelo, capa y tirones tras el examen de la anatomía.',
      'Anatomía, choques, prueba del cuerpo y copia suelta para otras IA.',
      'Laboratorio del soldado: comparar de cerca, noche más clara y nada que lo tape.',
      'Laboratorio del soldado.'] },
    { v: 229, fecha: '30/12/2026', cosas: [
      'Nosala: el juego ya sabe qué música toca en cada parte: camino de día, cueva de noche, hoguera junto al fuego, y silencio cuando algo te acecha.'] },
    { v: 228, fecha: '30/12/2026', cosas: [
      'Nosala: la partida ya no se pierde. «Ir a un momento» no toca lo guardado, al ganar la noche se sigue por el alba, y lo que coges se guarda al momento, también si se corta la imagen o sales mientras carga.',
      'Nosala: agacharte mientras corres te frena y te agacha, aunque te falte el aliento.',
      'Nosala: en la loma, el último palo es para el fuego: ya no puedes quedarte sin leña y sin salida.'] },
    { v: 227, fecha: '30/12/2026', cosas: [
      'Nosala: el soldado tiene cuerpo nuevo. Cara con barba, brazos con venas, manos con dedos y pies descalzos; sale del mar mojado y se seca al sol, y de noche agarra de verdad la antorcha y el arco. La armadura ya se pone y se quita por piezas.',
      'Nosala: los pasos son grabaciones de verdad y cambian con el suelo: arena, arena mojada, tierra, camino, hierba, roca, madera, agua y barro. Van de fondo; de noche suben si el cíclope está cerca para oírte.',
      'Nosala: se puede esprintar, a fondo con el pulgar o con Espacio. Dura nueve segundos y se oye de lejos.',
      'Nosala: la noche de tormenta. Sale cuando el mar te devuelve a la isla; cuando truena, él no te oye.',
      'Nosala: lo que sirve brilla un momento en el suelo cuando te paras, y dos dibujos pequeños recuerdan cómo agacharse y cómo abrir la capa.',
      'Nosala: al ver al cíclope dormido se entiende qué es, cuándo despierta y a qué le tiene miedo.'] },
    { v: 226, fecha: '30/12/2026', cosas: [
      'Nosala: las voces habladas quedan apagadas hasta tener unas que suenen a español de España. Todo lo que se dice sale escrito, y el cíclope resuella y gruñe.',
      'Nosala: el camino, la hierba, la corteza, la roca y la arena tienen detalle de cerca, y los móviles con fuerza dibujan más nítido.',
      'Nosala: el cíclope se tapa la cara, se arranca las flechas y las puedes recoger; herido, se aparta y te acecha callado. Los golpes levantan polvo y hierba, y ya no os atravesáis.',
      'Nosala: de noche la hierba ya no brilla más que el gigante, en la playa la arena devuelve luz a quien está de espaldas al sol, y las esquinas de la pantalla se oscurecen menos.',
      'Nosala: al correr y al andar se alternan varios movimientos en vez de repetir siempre el mismo, y de rodillas se respira.',
      'Nosala: en la loma ya no te pierdes. Un trapo rojo grande marca dónde hacer el fuego; si lo dejas atrás o llevas un rato parado, el juego te dice qué toca. Y si llegas al árbol de día, la colina respira.'] },
    { v: 225, fecha: '30/12/2026', cosas: [
      'Nosala ya se juega de principio a fin: el naufragio, la playa, el viejo del fuego, la noche del cíclope y la balsa al amanecer.',
      'Se maneja sin un solo botón, en móvil y en ordenador, y la partida se guarda sola.'] },
    { v: 224, fecha: '29/12/2026', cosas: [
      'El soldado de Nosala se mueve con movimientos de actores de verdad: anda, corre, gira, frena y espera como una persona, sin patinar.',
      'La capa es tela que cuelga y ondea, y el escudo y la espada pesan.'] },
    { v: 223, fecha: '29/12/2026', cosas: [
      'Nosala, el juego nuevo, da su primer paso: una página que mide si tu portátil puede con la isla.',
      'Si puede, ya se anda por la playa mientras la marea tapa y destapa el barco roto.'] },
    { v: 222, fecha: '28/12/2026', cosas: [
      'Construir Roma funciona sin conexión desde la primera vez, sin tener que jugarla antes con red.',
      'Construir Roma se juega también en el móvil: la ciudad a la vista, un panel cada vez y todo con el dedo.'] },
    { v: 221, fecha: '28/12/2026', cosas: [
      'La portada tiene un solo juego y un solo botón: Construir Roma. Los demás están guardados, enteros, en un enlace de la portada.',
      'Construir Roma ya tiene principio, meta y final: cinco años, cuatro cosas que cumplir y un censo que las mira.',
      'Los barrios piden cosas: puedes prometerlas o decir que no, y se acuerdan de lo que contestes.',
      'La ciudad ya no tiene guerra: ni tributos, ni ataques, ni Senado.'] },
    { v: 220, fecha: '25/12/2026', cosas: [
      'Campaña nueva: Alejandro Magno, su vida entera de Pela a la India, en nueve capítulos.',
      'Decides por él en más de cuarenta momentos; después ves lo que hizo de verdad y quién lo cuenta.',
      'Seis batallas: Queronea, Gránico, Isos, Gaugamela, las Puertas Persas y el Hidaspes. Puedes mandarlas en 3D o dejar que Ptolomeo las cuente.',
      'Mapa del viaje, retratos de su gente y el parte de sus heridas.',
      'Los persas y los indios de Alejandro ya no parecen griegos: tiara y calzones de colores, turbantes, jinetes con capa y elefantes de guerra indios.',
      'La campaña de Alejandro tiene 25 láminas nuevas, y las palabras y nombres difíciles se explican al pasar el ratón.'] },
    { v: 219, fecha: '25/12/2026', cosas: [
      'Las 17 decisiones y las 10 grandes obras de la campaña larga ya tienen su fuente comprobada; se han corregido varios textos, y donde queda duda se dice.'] },
    { v: 218, fecha: '25/12/2026', cosas: [
      'Tres monumentos nuevos que se ven crecer por fases al llegar a Urbe: el Circo Máximo y la Columna de Duilio en Roma, y un teatro de piedra en las ciudades griegas',
      'En la ciudad de ordenador ya puedes tomar las decisiones de Roma y empezar o parar sus grandes obras'] },
    { v: 217, fecha: '25/12/2026', cosas: [
      'Entre el 240 y el 150 a.C. Roma tiene 17 decisiones de verdad: los cautivos de Cannas, los piratas de Teuta, la peste…',
      'Cada decisión te cuenta después lo que hizo Roma en realidad, con su fuente.',
      'Diez grandes obras para gastar lo que sobra: el Circo Flaminio, el puerto del Tíber, la vía Emilia y otras.'] },
    { v: 216, fecha: '25/12/2026', cosas: [
      'La Curia sube los impuestos, el Comicio alegra al pueblo, el Astillero abarata las obras y el Faro mejora el comercio. Antes no daban nada.',
      'El rango de la ciudad sale de los vecinos que viven en ella, y llegar a Urbe cuesta más.',
      'El granero y el almacén se pueden poner también fuera de las murallas, junto a una calle.'] },
    { v: 215, fecha: '25/12/2026', cosas: [
      'En el móvil, al salir al mapa del Mediterráneo la vista se queda quieta y ya no tira hacia Italia.'] },
    { v: 214, fecha: '25/12/2026', cosas: [
      'Partida corta: el Senado no firma la paz con el rival que hay que vencer y conserva la paga con la que se midió.',
      'Prueba en ordenador: termina de dibujar la batalla antes de tocar o hacer la foto.'] },
    { v: 213, fecha: '25/12/2026', cosas: [
      'En el Senado, el botón «Votar» ya se ve entero en la pantalla del ordenador.',
      'En el móvil, los paneles de la batalla ya no se montan unos encima de otros.'] },
    { v: 212, fecha: '25/12/2026', cosas: [
      'Las casas griegas y las murallas ya no se ven arrugadas de lejos.'] },
    { v: 211, fecha: '25/12/2026', cosas: [
      'El Senado ya no repite las mismas leyes toda la partida: trae cada una en su año, y si no hay nada que votar puedes proponerla tú.',
      'Hay trece leyes nuevas con su fuente, de la moneda de plata a la Ley Opia y el fin del tributo.',
      'La paz que firma el Senado se cumple: durante tres años esa facción no hace incursiones contra ti.',
      'Puedes pedir permiso para la guerra contra cualquier vecino, y antes de atacar se avisa si no lo tienes.',
      'La hoja de la estación pone primero lo grave, sin avisos repetidos, y la tecla Esc cierra las cartas.',
      'En ordenador los menús son más anchos, la barra lleva nombres y los carteles se leen bien.'] },
    { v: 210, fecha: '25/12/2026', cosas: [
      'Los barrios ya reciben el agua, la comida y los demás servicios que construyes. Antes no les llegaba nada y acababan todos en revuelta.',
      'Ciudad en ordenador: ya se puede mejorar, cambiar de sitio y derribar edificios, levantar la muralla y poner impuestos, fiestas y edictos.',
      'Ciudad en ordenador: cada barrio dice qué le falta y te lleva al mejor sitio para ponerlo.',
      'Ciudad en ordenador: al pasar la estación ves qué ha entrado, qué ha salido y qué ha pasado.',
      'Ciudad en ordenador: el primer ataque enemigo ya no deja la partida parada.',
      'El acueducto da agua a las casas, y los jardines y parques alegran la ciudad.'] },
    { v: 209, fecha: '25/12/2026', cosas: [
      'El mapa se maneja con ratón y teclado: el suelo sigue a la mano, la rueda acerca hacia donde apuntas, y las flechas o W A S D mueven la vista.',
      'El minimapa sale abierto abajo a la derecha: pincha o arrastra en él para ir a cualquier sitio, también de Italia a Grecia.',
      'En Italia y Grecia de cerca se ven la guarnición de cada ciudad, con quién estás en guerra y los sitios donde fundar colonias.',
      'Al salir de una ciudad, el mapa vuelve a como lo dejaste.',
      'Al acercar deprisa con la rueda sobre Roma ya no caes dentro de la ciudad sin querer.'] },
    { v: 208, fecha: '25/12/2026', cosas: [
      'En el ordenador, la escena y la decisión de cada crisis se ven juntas, sin tener que bajar.'] },
    { v: 207, fecha: '25/12/2026', cosas: [
      'La guerra civil, que en Roma no llegó hasta el 88 a.C., deja su sitio a siete crisis de la época: las tierras de Flaminio, los barcos hundidos, el juicio de los Escipiones, las Bacanales, la secesión de la plebe, los aliados y las provincias.',
      'Cada crisis cuenta qué pasa, te da un año de aviso, te hace elegir y te dice lo que pasó de verdad.',
      'Las partidas guardadas con una guerra civil a medias siguen y se resuelven igual.',
      'Esparta empieza como cuatro aldeas; en el 795 a.C. llegan las leyes de Licurgo, y con ellas la agogé y la moneda de hierro.'] },
    { v: 206, fecha: '15/12/2026', cosas: [
      'Roma tiene política nueva: bandos en el Senado, edictos, Fama, Familia y aviso de guerra civil.',
      'El Senado y el Foro se ven de otra manera, con salas pintadas y losas de mármol y hierro.',
      'Atenas trae dilemas e intrigas en cada turno.',
      'La ciudad tiene pantalla para el ordenador: patios con oficio, rangos con fiesta y un dios patrón.',
      'El mapa entra en Grecia y en Italia con detalle al acercarte, y tiene un minimapa común.',
      'En Ojos del oficial notas los golpes que te dan.'] },
    { v: 203, fecha: '15/12/2026', cosas: [
      'Batalla nueva para el ordenador: eliges tropas arrastrando el ratón y mandas con el botón derecho.',
      'Los soldados de a pie se mueven de otra manera: corren, cargan, golpean, paran y empujan con el escudo.',
      'La carga va a la carrera y el testudo cierra los escudos en tejas.',
      'Antes de una batalla haces tu plan en la pizarra del general, y tus tropas salen colocadas así.',
      'Hay campos con río, y la hierba se aplasta por donde pasan las tropas.',
      'Puedes pasar tu partida a otro aparato con un código.'] },
    { v: 183, fecha: '01/12/2026', cosas: [
      'Politeia tiene un modo nuevo, «Una época»: gobiernas la Atenas de Solón durante 10 medios años.',
      'Cada turno llega una crisis o un tiempo de paz: eliges el remedio y quién lo paga.',
      'La Concordia, la Bonanza y los Lazos de tu polis se ven en la ciudad pintada.',
      'Hay 8 finales distintos, buenos y malos.',
      'La pantalla de carga dice ahora «Vida en la Antigüedad».'] },
    { v: 182, fecha: '01/12/2026', cosas: [
      'Portada nueva: AQVILA · Vida en la Antigüedad.',
      'Arriba, «Continuar» y «Crea tu ciudad»; debajo, «Vive la historia» con Batallas y Politeia.',
      'Una barra te dice cuánto falta para la versión 1.0.',
      'Al pie tienes la versión, las novedades, las opciones y los créditos.',
      'El fondo de la portada cambia según tu partida.'] },
    { v: 181, fecha: '01/12/2026', cosas: [
      'La ciudad griega ya no tiene manchas verdes junto a las casas y el ágora.',
      'En una polis, el barrio contento se marca ahora en ocre, y la leyenda de barrios enseña ese color.',
      'Los árboles de la polis son de verde oliva seco, como en pleno verano.'] },
    { v: 180, fecha: '01/12/2026', cosas: [
      'Con una polis, la barra trae «Politeia» en lugar del Senado, y el mercado cambia los contratos del Senado por «Emporio y aduanas».',
      'Cada lugar de Politeia es ahora una escena pintada a pantalla completa: el Consejo, tu casa, el tribunal, el santuario, el puerto y más.',
      'En el santuario consultas al oráculo de Delfos; en el puerto acoges a un huésped o concertas una boda; en el tribunal ves a tus cinco jueces.',
      'Cada año queda pintado en un ánfora, y lo que apruebas se dibuja en la ciudad: tócalo y te cuenta qué es.',
      'La ciudad griega en 3D se ve con luz de tarde, su suelo de polis y un gran templo desde el principio.',
      'Las naves griegas llevan ahora vela cuadrada.'] },
    { v: 179, fecha: '28/11/2026', cosas: [
      'Con una polis, la ficha del ágora trae «La política de la polis»: la Atenas de Solón pintada de pie, con sus siete lugares.',
      'Tocas un lugar, sube un pergamino con lo que puedes hacer, y «Pasar» siempre a mano hasta el final del año.'] },
    { v: 178, fecha: '25/11/2026', cosas: [
      'Calcis tiene veta de hierro: sus Minas de Eubea ya lo producen.',
      'Con una polis, la primera lección te enseña a comprar hierro en el mercado para tus hoplitas.',
      'En Partida nueva, la ficha de tu polis dice qué te da su bien especial.',
      'Si cae tu polis, la crónica dice su nombre y no «Roma».'] },
    { v: 177, fecha: '25/11/2026', cosas: [
      'Cada una de las 8 polis tiene su bien especial: Corinto su cerámica, Tebas sus anguilas, Mileto su lana fina y Calcis su bronce.'] },
    { v: 176, fecha: '25/11/2026', cosas: [
      'Con una polis, tus rivales son ahora las otras polis griegas, cada una en su sitio del mapa.',
      'La pestaña Mapa abre de lejos y ves las 8 polis de golpe; las que no caben junto a su sitio salen unidas con una línea.',
      'La hoja de tu polis dice su lujo y qué te da, en vez de «Bien: Sal».',
      'Las casas de la aldea del arranque se ven a su tamaño, ya no más pequeñas que un árbol.',
      'El botón «Marchas» se lee bien y «Población al tope» es un aviso en ámbar, no una alarma.'] },
    { v: 175, fecha: '25/11/2026', cosas: [
      'Las polis de costa tienen mar: al norte del río se extiende el agua hasta el horizonte.',
      'El ágora de tu polis es ahora el bouleuterion griego, no el foro romano.',
      'El arranque se ve más claro: la cámara se acerca a la aldea y la lección ya no tapa las casas.',
      'Los aldeanos son ahora los personajes de Meshy, con cara, y ya no hay muñecos de bloque.',
      'Con una polis, la pestaña Mapa es el mapa vivo de Grecia y solo se gana por las armas: todas las ciudades o el 90 % del territorio.',
      'Si hay una versión nueva del juego, un aviso abajo te deja actualizar con un toque.'] },
    { v: 174, fecha: '25/11/2026', cosas: [
      'Tu polis empieza pequeña: el ágora, unas pocas casas y entre 100 y 200 personas, en el año 800 a.C.',
      'Cada partida nueva sale una comarca distinta: el terreno, el sitio del ágora y los bosques cambian.',
      'En la ficha del ágora ves tu comarca: su agua, su puerto y los recursos que tienes cerca.'] },
    { v: 173, fecha: '25/11/2026', cosas: [
      'En Partida nueva eliges entre 8 polis griegas: Atenas, Esparta, Corinto, Argos, Tebas, Mégara, Mileto y Calcis.',
      'Cada una tiene su rasgo, su edificio propio, su tropa y su lujo; la ciudad y el bando llevan su nombre.',
      'De momento tu polis se juega sobre el mapa de Italia; su comarca en Grecia llega en la próxima versión.'] },
    { v: 172, fecha: '25/11/2026', cosas: [
      'El tiempo ya no corre solo: pasa por estaciones cuando pulsas «Pasar estación».',
      'Al empezar cada estación ves la hoja: lo que has recogido, lo que se ha acabado y lo que ha pasado.',
      'Obras y tropas se pagan enteras al ordenarlas y tardan una o dos estaciones.',
      'Todo lo guardado en el almacén se puede gastar; lo que no cabe se pierde.',
      'En Partida nueva puedes ver ya el mapa de Grecia.'] },
    { v: 171, fecha: '25/11/2026', cosas: [
      'Limpieza: fuera las escenas viejas del testudo y la falange a pie; el juego pesa menos y se ve igual.'] },
    { v: 170, fecha: '25/11/2026', cosas: [
      'Escaramuza nueva: Ásculo, 279 a.C. Está en Escaramuzas, «Pruebas rápidas».',
      'Eliges bando: ser Pirro, con su falange, o ser Roma, con tres manípulos que forman el testudo.',
      'Mandas varios cuerpos a la vez: toca su ficha y dibuja su frente, o el de todos.',
      'El botón de pausa para el tiempo y te deja dar órdenes con calma.',
      'Honderos, arqueros y vélites: tocas un rival para marcarlo y disparan salvas que vuelan de verdad.'] },
    { v: 169, fecha: '25/11/2026', cosas: [
      'La batalla de la campaña es ya la misma que la de Escaramuzas: jugar en vivo, batalla rápida o resolver.',
      'Si cierras el juego a mitad de batalla, al volver la retomas donde la dejaste.',
      'Tus heridos vuelven a filas mes a mes en la ciudad; los del vencido pasan a esclavos o se venden.',
      'La cámara sigue sola al choque, el campo es más verde y los caballos ya no salen negros.',
      'La falange a pie tiene su propia explicación al empezar.'] },
    { v: 168, fecha: '24/11/2026', cosas: [
      'Cada tropa tiene sus datos y tres grados de veteranía; en la batalla verás sanos, heridos y muertos.',
      'Falange a pie nueva: baja las sarisas a tiempo, cierra los huecos y aguanta el empuje; si se parten, siguen con el muñón.',
      'Othismos: cuando las dos falanges chocan, empuja a compás y mira la barra para no ceder.',
      'Rivales nuevos para la falange: ya no son tu reflejo, nadie atraviesa a nadie, los elefantes aguantan y rompen picas, y llegan hasta 144 enemigos.',
      'Muro de escudos y orden abierto en el abanico del estandarte: muro contra lo que viene de frente, abierto para pasar.',
      'Tácticas de la época en la batalla dirigida: los triarios se alzan, la falange cae por el flanco, el que queda rodeado sufre y la furia gala se agota.'] },
    { v: 167, fecha: '24/11/2026', cosas: [
      'Caminos de victoria afinados: el del comercio se gana con la renta del año, que crece con tus ciudades.',
      'La ciudad pide casas en barrios ricos según cuántas ciudades tengas; la política, planes del Senado bien hechos.',
      'Las rutas no se cierran en una guerra: quedan paradas y vuelven con la paz.',
      'El vino que compras da lujo a tus barrios. En la partida corta, las armas piden tomar Tarento.'] },
    { v: 165, fecha: '24/11/2026', cosas: [
      'Se gana con tres de cuatro caminos: armas, comercio, política y ciudad. Míralos en Imperio, «Tus caminos».',
      'Tomar Cartago ya no acaba la partida y no hay límite de años.',
      '«Este año» en Imperio: a dónde va tu dinero y el tributo de guerra de cada primavera.',
      'Gobernador: enciéndelo en la ficha de una ciudad y él la cuida cada estación.',
      'Clases sociales con personajes en 3D, calles que trazas con el dedo, termas y acueducto nuevos y menús de papiro y bronce.',
      'Batalla rápida: al entrar en combate eliges jugarla, mirarla por rondas o resolverla.'] },
    { v: 162, fecha: '24/11/2026', cosas: [
      'La ciudad ocupa casi toda la pantalla: una tira fina arriba (toca para ver todo) y las pestañas abajo.',
      '«Construir» es un botón redondo; los ministros están dentro del Senado.',
      'Economía nueva: tus ciudades producen aceite, vino, verdura y lana, además del grano.',
      'Agricultura en «Construir»: eliges el campo y el juego te avisa si el suelo no vale; la ciencia abre olivar y viña.',
      'Mercado nuevo: precios que suben y bajan, rutas, viajes, aduanas y contratos del Senado.',
      'En las batallas: fragor de golpes, caídas y pila que se clavan.'] },
    { v: 160, fecha: '24/11/2026', cosas: [
      'Banda sonora de época en menú, ciudad, mapa y batalla.',
      'Gritos reales en la batalla y arenga del general antes de empezar.',
      'Los oficiales de Cartago, galos e iberos hablan con su voz.'] },
    { v: 159, fecha: '24/11/2026', cosas: [
      'Arreglo: sin conexión la ciudad y la falange vuelven a cargar.'] },
    { v: 157, fecha: '24/11/2026', cosas: [
      'Ciudad viva por barrios: cada barrio tiene sus necesidades (agua, comida, limpieza…).',
      'Si descuidas un barrio, se queja, se tapia y puede haber revuelta.',
      'Toca un barrio para ver su ficha y lo que le falta.'] },
    { v: 154, fecha: '23/11/2026', cosas: [
      'La ciudad se ve desde arriba, como un plano.',
      'Botones de Construir, Ministros y plan del Senado.'] }
  ];
  /* AVANCE: lo escribe gobierno/avance.mjs desde gobierno/lista.json y el tablero; no tocar a mano */
  const AVANCE = {"hecho":100,"total":18,"hechas":18,"medias":0,"faltan":0,"pendientes":[]};
  /* FIN AVANCE */
  NOVEDADES.avance = AVANCE;
  root.NOVEDADES = NOVEDADES;
  if (typeof module !== 'undefined' && module.exports) module.exports = NOVEDADES;
})(typeof window !== 'undefined' ? window : globalThis);
