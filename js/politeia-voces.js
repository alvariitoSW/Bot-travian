/* AQVILA · Politeia PN4: las voces de la ciudad. Datos puros, sin lógica (corre en Node y en el navegador).
   Un interlocutor por lugar de Atenas, 594 a.C.: nombre, papel, etiqueta (histórico | probable | licencia de juego), fuente y frases cortas (≤ 12 palabras).
   `saludo`: lo que dice al llegar Solón, según el estado de la polis. `reaccion`: lo que dice tras decidir.
   Sin Partenón ni moneda en 594. Ver gobierno/historia/PN4-personajes.md. */
(function (root) {
  'use strict';
  const LJ = 'licencia de juego';
  const LUGARES = {
    asamblea: { nombre: 'Heraldo de la asamblea', papel: 'pregonero que abre la asamblea', etiqueta: LJ, real: false,
      fuente: 'Invención del juego (nombre inventado); la asamblea reunida en el ágora antes de 508 es licencia de juego (PL9-diseno §2.3)',
      saludo: {
        epoca: ['Hoy hablan muchos. Escucha antes de proponer.', 'La colina se llena desde el alba, arconte.', 'El pueblo recuerda lo que prometes aquí.', 'Que hable quien tenga algo que decir.'],
        defecto: ['El pueblo espera tu palabra, arconte.', 'La asamblea está reunida. ¿Qué propones?'],
        hambre: ['El pueblo tiene hambre y no calla.', 'Piden pan, arconte, antes que discursos.'],
        deudas: ['Los deudores llenan la colina. Quieren oírte.', 'Hay campesinos que ya no tienen tierra.'],
        contento: ['La asamblea está en paz. Aprovéchala.', 'Hoy se te escucha con buen ánimo.'],
        invierno: ['Hace frío, pero la asamblea no se vacía.'],
        frio: ['Los de la Costa murmuran. Cuidado, arconte.'],
        fin: ['Tu tiempo ha pasado, arconte. Que Atenas te recuerde.']
      },
      reaccion: { aprobado: ['¡Aprobado! Que el pregón la proclame.', 'La ley pasa. El pueblo aplaude.'], rechazado: ['No ha pasado. Faltan votos.', 'La asamblea la rechaza, arconte.'],
        gracias: ['Así se hará, arconte.', 'Se pregonará hoy mismo.'], ahoraNo: ['Cuando quieras, arconte.'], cerrar: ['Hasta la próxima asamblea.'] } },
    consejo: { nombre: 'Consejero de los Cuatrocientos', papel: 'miembro del Consejo que prepara los asuntos', etiqueta: LJ, real: false,
      fuente: 'Aristóteles, Const. Aten. 8.4 (el Consejo de los Cuatrocientos, atribuido a Solón); el consejero es inventado',
      saludo: {
        epoca: ['Los asuntos se amontonan sobre la mesa.', 'El Consejo pide orden antes que prisas.', 'Hay cuentas que revisar, arconte.', 'Los consejeros discuten. Necesitan tu juicio.'],
        defecto: ['El Consejo ha estudiado los asuntos de hoy.', 'Tenemos asuntos que decidir, arconte.'],
        hambre: ['Los graneros bajan. El Consejo está inquieto.', 'Sin grano no hay orden, arconte.'],
        deudas: ['Las deudas amenazan a media ciudad.', 'Los acreedores presionan al Consejo cada día.'],
        contento: ['La ciudad está tranquila. El Consejo, también.'],
        invierno: ['El invierno frena todo, menos las deudas.'],
        frio: ['Hay consejeros que ya no te apoyan.'],
        fin: ['El Consejo agradece tus servicios, arconte.']
      },
      reaccion: { aprobado: ['Queda decidido.', 'El Consejo lo anotará.'], rechazado: ['No hay mayoría, arconte.'], gracias: ['Lo ejecutaremos, arconte.', 'Así consta en el acta.'], ahoraNo: ['El Consejo espera.'], cerrar: ['Descansa, arconte.'] } },
    agora: { nombre: 'Mercader del ágora', papel: 'comerciante de un puesto', etiqueta: LJ, real: false,
      fuente: 'Invención del juego (nombre inventado); el mercado del ágora es tipo de época',
      saludo: {
        epoca: ['Aceite del Ática, el mejor del mundo.', 'Hoy han llegado ánforas de Corinto.', 'Los precios suben y la gente regatea.', 'Aquí se sabe todo antes que en el Consejo.'],
        defecto: ['Buen día, arconte. Hoy se vende bien.', 'Pasa, mira. El género es de primera.'],
        hambre: ['No queda grano. Los puestos están vacíos.', 'Sin pan no hay mercado, arconte.'],
        deudas: ['Nadie compra: todos deben a alguien.'],
        contento: ['El ágora bulle, arconte. Da gusto.'],
        invierno: ['Con el puerto cerrado, todo sube de precio.'],
        frio: ['Los mercaderes de la Costa están descontentos.'],
        fin: ['Atenas te recordará, arconte.']
      },
      reaccion: { aprobado: ['Bien visto, arconte.'], rechazado: ['Una pena, arconte.'], gracias: ['Trato hecho, arconte.', 'El mercado te lo agradece.'], ahoraNo: ['Aquí estaré, arconte.'], cerrar: ['Buenas noches, arconte.'] } },
    nobles: { nombre: 'Megacles', conNombre: true, papel: 'alcmeónida, cabeza de las casas de la Costa', etiqueta: 'probable', real: true,
      fuente: 'Heródoto 1.59–61 (los alcmeónidas y la Costa); en 594 su presencia es probable, no segura',
      primera: 'Quitar las deudas es robarnos. Hazlo y no cuentes con mi casa.',   // PN7·E5 (spec POLITEIA, Historia 1: «Quitar las deudas es robar a quien prestó»)
      saludo: {
        epoca: ['Mi casa tiene memoria larga, Solón.', 'Los caballos de mi casa son los mejores.', 'Un banquete arregla más que una asamblea.', 'No olvidamos quién nos honra y quién no.'],
        defecto: ['Hace tiempo que nadie nos invita a cenar.', 'Los nobles te observamos, Solón.'],
        hambre: ['Mis graneros no son los de la ciudad, Solón.', 'El hambre te cuesta apoyos entre nosotros.'],
        deudas: ['Nuestros deudores deben a Atenas, no a ti.', 'Cancelar deudas nos cuesta caro, Solón.'],
        contento: ['La ciudad prospera. Quizá sigas teniendo amigos.'],
        invierno: ['Nada llega por mar en invierno. Paciencia.'],
        frio: ['Ya no eres bienvenido en esta casa.', 'Habla con otros, Solón. Aquí no.'],
        fin: ['Los alcmeónidas recordarán lo que hiciste.']
      },
      reaccion: { aprobado: ['Los del Caballo lo recordarán.'], rechazado: ['No esperes mucho de nosotros.'], gracias: ['Los alcmeónidas no olvidan favores.', 'Está bien. Te debemos una.'], frio: ['Lo tomaremos en cuenta. Quizá.'], ahoraNo: ['Como quieras, Solón.'], cerrar: ['Vuelve cuando quieras.'] } },
    santuario: { nombre: 'Sacerdote de Atenea', papel: 'sacerdote del santuario de la colina', etiqueta: LJ, real: false,
      fuente: 'Invención del juego (nombre inventado); el culto a Atenea en la colina es probable (Heródoto 5.77)',
      saludo: {
        epoca: ['El fuego del altar no se apaga.', 'Los presagios de hoy son confusos, arconte.', 'Las ofrendas escasean. La diosa lo nota.', 'Atenea quiere orden en su ciudad.'],
        defecto: ['Que la diosa te guarde, Solón.', 'Atenea vela por la ciudad, arconte.'],
        hambre: ['Los dioses ven el hambre. Ofréceles algo.'],
        deudas: ['La diosa no ampara a quien arruina a otros.'],
        contento: ['La diosa sonríe a Atenas hoy.'],
        invierno: ['El invierno es tiempo de rezar y esperar.'],
        frio: ['Hasta los dioses oyen quejas contra ti.'],
        fin: ['Que Atenea te acompañe en el último camino.']
      },
      reaccion: { aprobado: ['La diosa lo ha visto.'], rechazado: ['Los dioses callan, arconte.'], gracias: ['Se hará la ofrenda, arconte.', 'Que Atenea te lo premie.'], ahoraNo: ['Que los dioses te acompañen.'], cerrar: ['Que descanses bajo su mirada.'] } },
    casa: { nombre: 'Tu esposa', papel: 'la mujer de tu casa', etiqueta: LJ, real: false,
      fuente: 'Invención del juego: la esposa de Solón no consta en las fuentes; sin nombre propio',
      saludo: {
        epoca: ['Los niños preguntan cuándo cenarás con ellos.', 'El vino está aguado. Corren tiempos duros.', 'Te he guardado pan y queso.', 'Hablas en sueños de la asamblea.'],
        defecto: ['Estás cansado. ¿Cerramos el día?', 'Bienvenido a casa, Solón.'],
        hambre: ['En la despensa queda poco. Piensa en ello.'],
        deudas: ['Hasta aquí llegan las quejas de los deudores.'],
        contento: ['Me alegra verte tranquilo, Solón.'],
        invierno: ['Hace frío. Siéntate junto al fuego.'],
        frio: ['Hay familias que ya no nos saludan.'],
        fin: ['Siempre estaré a tu lado, Solón.']
      },
      reaccion: { aprobado: ['Bien hecho, Solón.'], rechazado: ['Otra vez será, Solón.'], gracias: ['Confío en ti, Solón.', 'Haz lo que creas justo.'], ahoraNo: ['Aquí te espero.'], cerrar: ['Descansa. Mañana será otro día.'] } },
    puerto: { nombre: 'Armador del Falero', papel: 'dueño de naves del puerto antiguo', etiqueta: LJ, real: false,
      fuente: 'Invención del juego (nombre inventado); el Falero como puerto de Atenas antes del Pireo: Heródoto 6.116',
      saludo: {
        epoca: ['Los remeros piden su paga, arconte.', 'Viene un barco de Egina. Mal augurio.', 'El viento cambia. Hay que aprovecharlo.', 'Las redes vuelven medio vacías.'],
        defecto: ['Las naves esperan órdenes, arconte.', 'El mar da y quita, arconte.'],
        hambre: ['Hay grano en el Ponto, si hay plata.', 'Traeré pan si me das naves.'],
        deudas: ['Hasta los marineros deben al prestamista.'],
        contento: ['Buen viento y buen comercio, arconte.'],
        invierno: ['Con el mar cerrado, las naves duermen.'],
        frio: ['La Costa ya no te tiene por amigo.'],
        fin: ['Buen viento, arconte. Siempre.']
      },
      reaccion: { aprobado: ['Zarparemos en cuanto amaine.'], rechazado: ['Sin esa ley, nada cambia.'], gracias: ['Trato hecho, arconte.', 'Las naves estarán listas.'], ahoraNo: ['Aquí estaremos.'], cerrar: ['Buen descanso, arconte.'] } },
    puerta: { nombre: 'Timón', conNombre: true, papel: 'campesino endeudado de la Llanura; paga la sexta parte de su cosecha', etiqueta: LJ, real: false,
      fuente: 'Aristóteles, Const. Aten. 2 (los hectémoros y las deudas: si no pagaban, los vendían con sus hijos); Timón es inventado (politeia-motor-datos.js)',
      primera: 'Si no pago en otoño, me venden a mí y a mi hijo.',   // PN7·E4
      saludo: {
        epoca: ['Mi mujer cose a la luz del fuego.', 'El buey está viejo, como yo.', 'Los niños van al campo antes del alba.', 'La sexta parte se la lleva el amo.'],
        defecto: ['Arconte, mi tierra tiene piedras de deuda.', 'Pago la sexta parte y aún debo.'],
        hambre: ['Mis hijos llevan días sin pan.', 'La cosecha fue mala. Ayúdanos, arconte.'],
        deudas: ['Me han quitado el campo. Ayúdame, Solón.', 'Los acreedores pueden hacerme esclavo, arconte.'],
        contento: ['Algo ha mejorado, arconte. Gracias.'],
        invierno: ['El campo duerme. Nosotros, no.'],
        frio: ['Se dice que ya no mandas, arconte.'],
        fin: ['Que los dioses te paguen, Solón.']
      },
      reaccion: { aprobado: ['Que los dioses te bendigan.'], rechazado: ['Seguiremos esperando, arconte.'], gracias: ['Gracias, arconte.'], ahoraNo: ['Que los dioses te acompañen.'], cerrar: ['Vuelve pronto.'] } }
  };
  /* PN5: frases que casan con la decisión. `propone`: lo que dice el personaje cuando esa acción es la primera que ofrece;
     `tras`: su reacción al elegirla. La clave es el id exacto, o su prefijo (`atender_a:hambre`, `atender_a`, `ley_`, `ruta_`...).
     `orden`: ids que van primero en sus respuestas. Las leyes usan además `reaccion.aprobado/rechazado`. */
  const ESTAS = {
    asamblea: {
      orden: ['ley_seisactia', 'ley_reparto', 'ley_intereses'],   // PN8: el dilema 1 (las tres leyes) va primero
      propone: { discurso: 'El pueblo espera tu palabra, arconte.', presentar: 'Que el pueblo conozca a tu heredero, arconte.',
        'atender_a:deudas': 'Los deudores piden que canceles lo que deben.', 'atender_a:revuelta': 'Los descontentos quieren hablar. Escúchalos, arconte.',
        ley_: 'Si hay ley que proponer, la asamblea la votará.' },
      tras: { discurso: ['Tus palabras han corrido por la colina.'], presentar: ['El pueblo ya sabe quién te sucederá.'],
        'atender_a:deudas': ['¡Las deudas caen! El pueblo te aclama.'], 'atender_a:revuelta': ['Los oíste. Hoy se calman, arconte.'] } },
    consejo: {
      propone: { 'atender_b:hambre': 'Los graneros nobles están llenos. Podríamos requisarlos.', 'atender_a:guerra': 'Hay que armar a los ciudadanos, arconte.' },
      tras: { 'atender_b:hambre': ['Se requisará el grano. Los nobles protestarán.'], 'atender_a:guerra': ['La leva queda convocada, arconte.'] } },
    agora: {
      propone: { gravar: 'Un impuesto sobre los puestos, arconte... duele, pero llena el tesoro.', 'atender_b:revuelta': 'El pueblo calla si come. Reparte pan, arconte.',
        'atender_b:peste': 'Si cierras el mercado, el contagio se frena.', obra_: 'El ágora podría tener una obra digna, arconte.',
        juicio_amigos: 'Tus amigos hablarían por ti ante los jueces.', juicio_pagar: 'Paga la multa y el juicio se cierra.' },
      tras: { gravar: ['Pagaremos, arconte. Pero no nos hará gracia.'], 'atender_b:revuelta': ['El pan ha calmado la plaza.'], 'atender_b:peste': ['Cerramos los puestos. Sin ventas, pero sanos.'],
        obra_: ['La obra dará lustre al ágora.'], juicio_amigos: ['Tus amigos han hablado bien.'], juicio_pagar: ['Multa pagada. El asunto queda cerrado.'] } },
    nobles: {
      orden: ['intriga_cobrar', 'favor_costa', 'intriga_rumor', 'intriga_favor', 'prestamo', 'favor_llanura', 'favor_montana'],   // PS2: las intrigas, en casa de Megacles
      propone: { favor_costa: 'Honra a las casas de la Costa, Solón. Lo recordaremos.', favor_llanura: '¿Honrar a los de Licurgo? La Costa lo verá.',
        favor_montana: '¿Honrar a la Montaña? Los míos tomarán nota, Solón.', prestamo: 'Una casa podría prestarte plata. A su precio, Solón.',
        boda: 'Una boda uniría casas. Hablemos, Solón.', devolver: 'Las casas esperan que devuelvas lo prestado, Solón.',
        'atender_b:deudas': 'Pacta plazos con nosotros y las deudas se aliviarán.',
        intriga_favor: 'Un favor a quien no te quiere compra su memoria, Solón. Cuesta plata.', intriga_cobrar: 'Hay quien te debe una. Es buen momento para cobrarla.',
        intriga_rumor: 'Un rumor bien soltado vale más que un discurso. Si se descubre, pagarás caro.' },
      tras: { favor_costa: ['Los alcmeónidas no olvidan favores.', 'Está bien. Te debemos una.'], favor_llanura: ['Licurgo estará contento. Nosotros, no tanto.'],
        favor_montana: ['Honras a los pobres. Veremos cuánto dura.'], prestamo: ['Toma la plata. Y recuerda de quién viene.'],
        boda: ['Que la boda sea larga y las casas, amigas.'], devolver: ['Cuentas claras. Eso lo respetamos.'], 'atender_b:deudas': ['Plazos pactados. Los acreedores respiran.'],
        intriga_favor: ['Lo apuntaremos. Esa casa te debe una.'], intriga_cobrar: ['Deuda saldada. Te apoyan esta vez.'], intriga_rumor: ['Ya corre por el ágora. Veremos quién cae.'] } },
    santuario: {
      propone: { ofrenda: 'Una ofrenda, arconte, y la diosa te mirará bien.', salud: 'Ofrece por tu salud, Solón. Se te nota cansado.',
        'atender_a:peste': 'La peste pide un sacrificio por la ciudad.', obra_: 'Atenea merece fiestas y obras, arconte.' },
      tras: { ofrenda: ['La diosa ha visto tu ofrenda.'], salud: ['Que Atenea te devuelva las fuerzas.'], 'atender_a:peste': ['El humo sube. Que la diosa aparte el mal.'], obra_: ['Atenea recibirá su fiesta. Bien hecho.'] } },
    casa: {
      propone: { educar: 'Tu heredero debe aprender de ti, Solón.', retirar: '¿Y si dejaras el gobierno a tu heredero?', cerrar: 'Estás cansado. ¿Cerramos el día?' },
      tras: { educar: ['El muchacho aprende. Se parece a ti.'], retirar: ['Descansarás al fin, Solón.'] } },
    puerto: {
      propone: { comerciar: 'Hay grano del Ponto, si hay plata, arconte.', naves: 'Veinte naves harían de Atenas una potencia.', expedicion: 'Una incursión por mar puede dar botín. O naufragio.',
        'atender_a:hambre': 'Traeré pan del Ponto, arconte. Dame plata.', 'atender_b:guerra': 'Las naves de guerra zarparán si las pagas.',
        ruta_: 'Una ruta nueva traería renta fija, arconte.', colonia_: 'Colonos y naves: así crece una polis.', isla_: 'Hay islas que se ganarían con naves, arconte.' },
      tras: { comerciar: ['El grano llegará con la primera nave.'], naves: ['El astillero trabajará día y noche.'], expedicion: ['Zarpamos al alba. Que los dioses ayuden.'],
        'atender_a:hambre': ['El grano viene en camino, arconte.'], 'atender_b:guerra': ['Las naves de guerra están listas.'], ruta_: ['La ruta queda abierta. Buen viento.'],
        colonia_: ['Los colonos zarpan. Atenas crece.'], isla_: ['Las naves parten hacia la isla.'] } },
    /* PN7c: Timón no tiene acciones propias en el motor; en su puerta se ofrece la de la Asamblea que atiende la crisis (o ponerse de parte de la Montaña) */
    puerta: { propone: {}, tras: { atender_: ['¿De verdad, arconte? Allí estaré, con mi hijo.'], favor_montana: ['Por fin alguien mira a los de la Montaña.'] } }
  };
  for (const k in ESTAS) Object.assign(LUGARES[k], ESTAS[k]);
  /* Qué lugar de la ciudad atiende cada `lugar` del motor (los demás coinciden). */
  const LUGAR_MOTOR = { 'ágora': 'agora', casas: 'nobles' };
  /* PN9 (CA7): glosario de palabras raras. `formas`: cómo sale en el texto (con mayúscula para los bandos, para no glosar «la costa» del mar).
     `glosar(texto, vistas)`: función pura; añade «(glosa)» tras la PRIMERA aparición en la partida de cada palabra. `vistas` es un Set
     de claves que guarda la pantalla (se modifica: se añaden las glosadas). Las siguientes veces el texto sale tal cual. */
  const GLOSARIO = {
    costa: { formas: ['Costa'], glosa: 'los del mar y el comercio' },
    llanura: { formas: ['Llanura'], glosa: 'los nobles de las tierras buenas' },
    montana: { formas: ['Montaña'], glosa: 'los pastores y campesinos pobres' },
    arconte: { formas: ['arconte', 'arcontes', 'Arconte'], glosa: 'el que gobierna la ciudad ese año' },
    horoi: { formas: ['horoi'], glosa: 'piedras que marcaban la tierra empeñada' },
    heraldo: { formas: ['heraldo', 'Heraldo'], glosa: 'el pregonero' },
    ostraka: { formas: ['óstraka', 'ostracismo'], glosa: 'tejas con un nombre: el más votado se va diez años' },
    stasis: { formas: ['stasis'], glosa: 'la pelea entre bandos' },
    eupatridas: { formas: ['eupátridas'], glosa: 'los nobles de buena cuna' },
    seisactia: { formas: ['seisáchtheia'], glosa: 'quitar las cargas: borrar las deudas' },
    hoplita: { formas: ['hoplita', 'hoplitas'], glosa: 'soldado de a pie con escudo y lanza' },
    acropolis: { formas: ['acrópolis'], glosa: 'la colina de los templos' },
    agora: { formas: ['ágora'], glosa: 'la plaza del mercado y de las reuniones' },
    tirano: { formas: ['tirano', 'tiranos', 'tiranía'], glosa: 'el que manda solo, sin que lo elija nadie' },
    ponto: { formas: ['Ponto'], glosa: 'el mar Negro' },
    naucratis: { formas: ['Náucratis'], glosa: 'puerto griego en Egipto' },
    laurion: { formas: ['Laurión'], glosa: 'las minas de plata de Atenas' },
    alcmeonidas: { formas: ['alcmeónidas', 'Alcmeónidas'], glosa: 'la casa noble de Megacles' },
    metropoli: { formas: ['metrópoli'], glosa: 'la ciudad madre de sus colonias' },
    hegemonia: { formas: ['hegemonía'], glosa: 'mandar sobre las demás ciudades' },
    panateneas: { formas: ['Panateneas'], glosa: 'la gran fiesta de Atenea' },
    quersoneso: { formas: ['Quersoneso'], glosa: 'la península de los Estrechos' },
    sigeo: { formas: ['Sigeo'], glosa: 'puerto junto a Troya, a la entrada de los Estrechos' },
    talento: { formas: ['talento', 'talentos'], glosa: 'un gran peso de plata' },
    palene: { formas: ['Palene'], glosa: 'aldea cerca de Atenas' },
    trecen: { formas: ['Trecén'], glosa: 'ciudad al otro lado del golfo' },
    micale: { formas: ['Mícale'], glosa: 'monte en la costa de Asia' },
    egina: { formas: ['Egina'], glosa: 'isla vecina y rival' },
    eretria: { formas: ['Eretria'], glosa: 'ciudad de la isla de Eubea' },
    megara: { formas: ['Megara'], glosa: 'la ciudad vecina del oeste' },
    platea: { formas: ['Platea'], glosa: 'ciudad de Beocia' },
    paros: { formas: ['Paros'], glosa: 'isla de las Cícladas' }
  };
  const _L = '[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]';
  const _RE = {};
  for (const k in GLOSARIO) _RE[k] = new RegExp('(^|[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ])(' + GLOSARIO[k].formas.join('|') + ')(?!' + _L + ')');
  function glosar(texto, vistas) {
    if (!texto) return texto;
    let t = String(texto); const v = vistas || new Set();
    const hall = [];
    for (const k in GLOSARIO) { if (v.has(k)) continue; const m = _RE[k].exec(t); if (m) hall.push({ k, i: m.index + m[1].length, f: m[2] }); }
    hall.sort((a, b) => b.i - a.i);
    for (const h of hall) { const fin = h.i + h.f.length; t = t.slice(0, fin) + ' (' + GLOSARIO[h.k].glosa + ')' + t.slice(fin); v.add(h.k); }
    return t;
  }
  /* PN9 (examen): las voces dependen de la época. Pasado el dilema de las deudas (paso > 2 o después de 590 a.C.) nadie vuelve a hablar
     de deudas: se quitan esas frases y, si el personaje tiene `tarde`, se usa su presentación y sus saludos de esa época. */
  const TARDE = {
    nobles: { primera: 'Pisístrato pide guardia. Quien tiene guardia, quiere ser tirano.',   // Heródoto 1.59: Megacles, jefe de la Costa, rival de Pisístrato (histórico)
      saludo: { defecto: ['La Costa no se arrodillará ante Pisístrato.', 'Pisístrato tiene garrotes a su lado. Vigílalo, Solón.'] } },
    puerta: { primera: 'Mi campo ya es mío. Ahora temo otra guerra.',   // Timón (inventado): tras la seisáchtheia ya no debe
      saludo: { defecto: ['Mi campo ya es libre, arconte.', 'Pago lo mío y nadie me vende.'] } }
  };
  /* PN11 (CA20): Timón vuelve a tu puerta en la estación tras la ley de las deudas (inventado, licencia de juego).
     Libre: la seisactía arrancó su mojón. Rescatado: lo vendieron fuera y volvió (Solón fr. 36 West). Perdido: habla su hijo. */
  const VUELVE = {
    libre: { frase: 'Mi campo ya es mío, arconte. Mira: la piedra de la linde.' },
    rescatado: { frase: 'Me vendieron lejos, arconte. Atenas me ha traído de vuelta.', saludo: ['Vuelvo a mi campo. Aún tiemblo.', 'Allí fuera hablan otra lengua, arconte.'] },
    perdido: { nombre: 'Hijo de Timón', frase: 'A mi padre lo vendieron fuera. Nadie lo ha traído.', saludo: ['Trabajo el campo que era de mi padre, para otro.', 'Si vuelve mi padre, que encuentre la puerta abierta.'] }
  };
  // Lee la vuelta de Timón del resumen (M.timon) o del estado del motor (M.hilos). null si no vuelve esta estación.
  function vueltaTimon(M) {
    if (!M) return null;
    if (M.timon !== undefined) return M.timon && M.timon.vuelve ? M.timon.estado : null;
    const h = (M.hilos || []).find((x) => x.id === 'campesino'), t = h && h.vuelta;
    return t && t.paso === M.paso ? t.estado : null;
  }
  const tarde = (M) => !!M && ((M.paso | 0) > 2 || (M.anio != null && M.anio > -590));
  const sinDeudas = (l) => (l || []).filter((f) => !/deud/i.test(f));
  /* PN10 (CA26): gente real con nombre que ocupa un lugar en sus estaciones (pasos del motor). Dictamen en cada ficha. */
  const PERSONAJES = [
    { id: 'licurgo', lugar: 'consejo', pasos: [0, 2], nombre: 'Licurgo', papel: 'jefe de los nobles de la Llanura', real: true, etiqueta: 'probable',
      fuente: 'Heródoto 1.59; Aristóteles, Const. Aten. 13 (jefe de la Llanura h. 561; en 594, probable)',
      primera: 'Si das hoy la tierra a los pobres, mañana te pedirán la ciudad.',
      saludo: { defecto: ['La Llanura da el grano. Recuérdalo, Solón.', 'Mis campos alimentan a esta ciudad.'], deudas: ['Quien pidió prestado, que pague. Así fue siempre.'],
        epoca: ['Los nobles de la Llanura no queremos sorpresas.', 'Escucho al Consejo. Luego decido yo.'], hambre: ['Mis graneros están cerrados por prudencia, no por maldad.'] } },
    { id: 'epimenides', lugar: 'santuario', pasos: [1, 2], nombre: 'Epiménides', papel: 'sabio de Creta llamado a purificar la ciudad', real: true, etiqueta: 'histórico',
      fuente: 'Aristóteles, Const. Aten. 1; Plutarco, Solón 12 (vino h. 596–595; en 594, licencia de juego)',
      primera: 'La sangre de Cilón mancha esta ciudad. Hay que lavarla.',
      saludo: { defecto: ['Ovejas blancas y negras: que pasten libres.', 'Donde se tumben, allí se alza el altar.'], epoca: ['Los dioses no olvidan a los que mataron en el altar.', 'Vengo de Creta. Vuestra peste huele desde el mar.'] } },
    { id: 'dropides', lugar: 'casa', pasos: [0, 2], nombre: 'Drópides', papel: 'tu pariente y amigo, de visita en casa', real: true, etiqueta: 'probable',
      fuente: 'Platón, Timeo 20e y Cármides 157e (pariente y amigo de Solón); Diógenes Laercio 3.1',
      primera: 'Hermano, todos te miran. No te pongas de ningún lado.',
      saludo: { defecto: ['Escribe tus leyes en verso. Así se recuerdan.', 'Come algo, Solón. La ciudad puede esperar.'], epoca: ['Nuestra casa viene de Codro. No la deshonres.', 'Dicen en el ágora que eres justo. Sigue así.'] } }
  ];
  function personajeDe(id, M) { const p = M ? (M.paso | 0) : -1; return PERSONAJES.find(x => x.lugar === id && p >= x.pasos[0] && p <= x.pasos[1]) || null; }
  /* PN10 (CA28): qué tono toca según la polis y qué frase dice cada uno, sin repetir (la menos dicha; `dichas`: Map frase → veces, lo guarda la pantalla). */
  function claveDe(M) {
    if (!M) return 'defecto';
    if (M.fin) return 'fin';
    if (M.estacion === 'invierno') return 'invierno';
    const cr = (M.crisis || []).map(c => c.tipo);
    if (cr.includes('hambre')) return 'hambre';
    if (cr.includes('deudas')) return 'deudas';
    if (M.ciudad && M.ciudad.concordia >= 70) return 'contento';
    return 'defecto';
  }
  function fraseDe(id, M, dichas) {
    const v = vozDe(id, M), d = dichas || new Map(); if (!v) return null;
    const clave = claveDe(M), sal = v.saludo || {};
    let f = null;
    if (v.vuelve && !d.has(v.vuelve)) f = v.vuelve;
    else if (v.primera && !d.has('primera:' + v.nombre)) { d.set('primera:' + v.nombre, 1); f = v.primera; }
    else {
      const cand = [...new Set([].concat(sal[clave] || [], sal.defecto || [], sal.epoca || []))];
      for (const c of cand) if (f === null || (d.get(c) || 0) < (d.get(f) || 0)) f = c;
    }
    if (f != null) d.set(f, (d.get(f) || 0) + 1);
    return { lugar: id, nombre: v.nombre, real: !!v.real, conNombre: !!v.conNombre, etiqueta: v.etiqueta, fuente: v.fuente, frase: f };
  }
  function vozDe(id, M) {
    const pj = personajeDe(id, M); if (pj && LUGARES[id]) return Object.assign({}, LUGARES[id], { nombre: pj.nombre, papel: pj.papel, real: true, conNombre: true, etiqueta: pj.etiqueta, fuente: pj.fuente, primera: pj.primera, saludo: Object.assign({ defecto: pj.saludo.defecto }, pj.saludo), personaje: pj.id });
    const v0 = LUGARES[id], vt = id === 'puerta' ? vueltaTimon(M) : null;
    if (vt && v0) { const w = vozTarde(id, v0, M, true), x = VUELVE[vt], sal = x.saludo ? Object.assign({}, w.saludo, { defecto: x.saludo, epoca: x.saludo }) : w.saludo; return Object.assign({}, w, { nombre: x.nombre || w.nombre, primera: x.saludo ? null : w.primera, saludo: sal, vuelve: x.frase, estadoTimon: vt }); }
    return vozTarde(id, v0, M);
  }
  function vozTarde(id, v, M, ya) {
    if (!v || !(ya || tarde(M))) return v;
    const t = TARDE[id] || {}, saludo = {};
    for (const k in v.saludo) { const l = k === 'deudas' ? [] : sinDeudas(v.saludo[k]); if (l.length) saludo[k] = l; }
    for (const k in t.saludo || {}) saludo[k] = t.saludo[k].concat(saludo[k] && k !== 'defecto' ? saludo[k] : []);
    if (!saludo.defecto) saludo.defecto = ['Buen día, arconte.'];
    saludo.deudas = saludo.defecto;
    const primera = t.primera || (v.primera && !/deud/i.test(v.primera) ? v.primera : null);
    return Object.assign({}, v, { saludo, primera, tarde: true });
  }
  /* PN12c (Dilema 6): en la Asamblea de 561 habla Pisístrato, herido, y pide guardia. Heródoto 1.59 (se hiere a sí mismo y pide guardia
     al pueblo); Plutarco, Solón 30 (enseña sus heridas y pide cincuenta hombres con porras). Histórico; la frase, resumida para el juego */
  const PISISTRATO = { nombre: 'Pisístrato', real: true, etiqueta: 'histórico', fuente: 'Heródoto 1.59; Plutarco, Solón 30',
    frase: 'Mirad mis heridas: me atacaron por defender al pueblo. Dadme unos hombres con porras que me guarden.' };
  const VOCES = { PISISTRATO, VUELVE, vueltaTimon, PERSONAJES, personajeDe, claveDe, fraseDe, LUGARES, LUGAR_MOTOR, GLOSARIO, glosar, vozDe, TARDE };
  if (typeof module !== 'undefined' && module.exports) module.exports = VOCES; else root.POLITEIA_VOCES = VOCES;
})(typeof self !== 'undefined' ? self : this);
