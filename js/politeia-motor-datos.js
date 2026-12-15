/* AQVILA — PN1 Politeia, motor nuevo: DATOS (sin lógica). Calendario, personas, crisis, acciones, hilos y textos de crónica.
   Cada pieza de época lleva `etiqueta` (histórico | probable | licencia de juego) y `fuente`. Ver gobierno/specs/PL10-PN1.md.
   Provisional: todos los números (costes, efectos, rentas) se ajustan aquí, no en las reglas. */
(function (root) {
  'use strict';
  const SIN_CASA = 'sin casa', LJ = 'licencia de juego', INV = 'Invención del juego (nombre inventado)';

  // `antes` (solo 594): una de estas crisis llega antes que las deudas, al azar (null = ninguna); licencia de juego.
  // 12 estaciones jugadas + cierre en 479. `linea` = lo que cuenta la crónica al llegar. La estación de cada paso es licencia de juego salvo nota.
  const CALENDARIO = [
    { anio: -594, estacion: 'primavera', nombre: 'Arcontado de Solón', crisis: { tipo: 'deudas', nivel: 2 }, antes: [null, { tipo: 'hambre', nivel: 2 }, { tipo: 'revuelta', nivel: 2 }], etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 5–6; Plutarco, Solón 14–15',
      linea: 'Atenas, 594 a.C. Eres arconte y las deudas ahogan a los campesinos.' },
    { anio: -594, estacion: 'verano', nombre: 'Salamina', crisis: { tipo: 'guerra', nivel: 1 }, etiqueta: 'probable', fuente: 'Plutarco, Solón 8–10',
      linea: 'Megara sigue dueña de Salamina. La ciudad pide una decisión.' },
    { anio: -590, estacion: 'invierno', nombre: 'Tras las reformas', crisis: [{ tipo: 'guerra', nivel: 2 }, { tipo: 'guerra', nivel: 1 }, { tipo: 'hambre', nivel: 1 }, { tipo: 'peste', nivel: 2 }], etiqueta: 'probable', fuente: 'Aristóteles, Const. Aten. 13',
      linea: 'Las reformas no contentan a nadie del todo. En el puerto, cerrado por el invierno, se murmura.' },
    { anio: -561, estacion: 'verano', nombre: 'Pisístrato pide guardia', crisis: { tipo: 'revuelta', nivel: 1 }, etiqueta: 'histórico', fuente: 'Heródoto 1.59–60; Aristóteles, Const. Aten. 14',
      linea: 'Pisístrato se presenta herido ante la asamblea y pide una guardia.' },
    { anio: -546, estacion: 'otoño', nombre: 'Pisístrato, tirano', crisis: [{ tipo: 'revuelta', nivel: 1 }, { tipo: 'revuelta', nivel: 1 }, { tipo: 'deudas', nivel: 1 }, { tipo: 'hambre', nivel: 1 }], etiqueta: 'histórico', fuente: 'Heródoto 1.62–64; Aristóteles, Const. Aten. 15',
      linea: 'Pisístrato vuelve por tercera vez y la ciudad queda dividida.' },
    { anio: -514, estacion: 'verano', nombre: 'La conjura de las Panateneas', crisis: { tipo: 'revuelta', nivel: 1 }, etiqueta: 'histórico', fuente: 'Tucídides 6.54–59; Aristóteles, Const. Aten. 18',
      linea: 'En las Panateneas, Harmodio y Aristogitón matan a Hiparco.' },
    { anio: -508, estacion: 'otoño', nombre: 'Clístenes e Iságoras', crisis: [{ tipo: 'revuelta', nivel: 1 }, { tipo: 'revuelta', nivel: 1 }, { tipo: 'guerra', nivel: 1 }, { tipo: 'peste', nivel: 1 }], etiqueta: 'histórico', fuente: 'Heródoto 5.66–72; Aristóteles, Const. Aten. 20',
      linea: 'Clístenes e Iságoras se disputan la ciudad. Cleómenes de Esparta se acerca.' },
    { anio: -506, estacion: 'primavera', nombre: 'Beocios y calcidios', crisis: { tipo: 'guerra', nivel: 1 }, etiqueta: 'histórico', fuente: 'Heródoto 5.74–77',
      linea: 'Beocios y calcidios atacan a la vez. Atenas se defiende como ciudad libre.' },
    { anio: -490, estacion: 'otoño', nombre: 'Maratón', crisis: [{ tipo: 'revuelta', nivel: 2 }, { tipo: 'revuelta', nivel: 2 }, { tipo: 'guerra', nivel: 2 }, { tipo: 'hambre', nivel: 2 }], etiqueta: 'histórico', fuente: 'Heródoto 6.102–117',
      linea: 'Los persas desembarcan en Maratón.' },
    { anio: -483, estacion: 'primavera', nombre: 'La veta de plata', crisis: { tipo: 'deudas', nivel: 1 }, etiqueta: 'histórico', fuente: 'Heródoto 7.144; Aristóteles, Const. Aten. 22',
      linea: 'Aparece plata en las minas del Laurión y todos discuten qué hacer con ella.' },
    { anio: -480, estacion: 'verano', nombre: 'La flota', crisis: [{ tipo: 'revuelta', nivel: 1 }, { tipo: 'revuelta', nivel: 1 }, { tipo: 'deudas', nivel: 1 }, { tipo: 'peste', nivel: 1 }], etiqueta: 'histórico', fuente: 'Heródoto 7.139–144, 8.40–41',
      linea: 'Jerjes avanza. Temístocles pide confiar en las naves.' },
    { anio: -480, estacion: 'otoño', nombre: 'Salamina', crisis: { tipo: 'guerra', nivel: 3 }, etiqueta: 'histórico', fuente: 'Heródoto 8.56–96',
      linea: 'La ciudad está evacuada y la flota espera en Salamina.' }
  ];
  const CIERRE = { anio: -479, etiqueta: 'histórico', fuente: 'Heródoto 9.1–106 (Platea y Mícale)', linea: 'En 479 los persas se retiran. La ciudad sigue en pie.' };

  // Efecto de cada estación al cerrar: grano (cosecha en otoño, consumo mayor en invierno) y renta base. Provisional.
  const ESTACION = {
    primavera: { grano: -8, plata: 9 }, verano: { grano: -8, plata: 9 },
    otoño: { grano: 16, plata: 10, mala: 0.3, malaGrano: -24 }, invierno: { grano: -12, plata: 9 }
  };

  // Personas. `bando`: llanura | costa | montana | null. `muerteHist`: año histórico si se conoce (null: sin dato, vale el riesgo por edad).
  const PERSONAS = [
    { id: 'solon', nombre: 'Solón', nacio: -634, muerteHist: -560, casa: 'codro', bando: null, real: true, etiqueta: 'histórico', fuente: 'Plutarco, Solón 1, 32 (muere h. 560/559, poco después del golpe de Pisístrato); Diógenes Laercio 1.62 (fechas aproximadas)' },
    { id: 'focilo', nombre: 'Fócilo', nacio: -606, muerteHist: null, casa: 'codro', bando: null, real: false, etiqueta: LJ, fuente: INV + '; hijo de Solón, que no consta en las fuentes' },
    { id: 'megacles', nombre: 'Megacles', nacio: -624, muerteHist: null, casa: 'alcmeonidas', bando: 'costa', real: true, etiqueta: 'probable', fuente: 'Heródoto 1.59–61, 6.125–131 (el de 594 es probable)' },
    { id: 'licurgo', nombre: 'Licurgo', nacio: -620, muerteHist: null, casa: 'boutadas', bando: 'llanura', real: true, etiqueta: 'histórico', fuente: 'Heródoto 1.59; Aristóteles, Const. Aten. 13' },
    { id: 'pisistrato', nombre: 'Pisístrato', nacio: -600, muerteHist: -527, casa: 'pisistratidas', bando: 'montana', real: true, etiqueta: 'histórico', fuente: 'Heródoto 1.59–64; Aristóteles, Const. Aten. 14–17 (fechas discutidas)' },
    { id: 'hipias', nombre: 'Hipias', nacio: -570, muerteHist: -490, casa: 'pisistratidas', bando: 'montana', real: true, etiqueta: 'probable', fuente: 'Tucídides 6.54–59; Heródoto 5.55–65, 6.107' },
    { id: 'hiparco', nombre: 'Hiparco', nacio: -566, muerteHist: -514, casa: 'pisistratidas', bando: 'montana', real: true, etiqueta: 'histórico', fuente: 'Tucídides 6.54–59' },
    { id: 'clistenes', nombre: 'Clístenes', nacio: -565, muerteHist: null, casa: 'alcmeonidas', bando: 'costa', real: true, etiqueta: 'probable', fuente: 'Heródoto 5.66–69; Aristóteles, Const. Aten. 20–21' },
    { id: 'isagoras', nombre: 'Iságoras', nacio: -560, muerteHist: null, casa: 'boutadas', bando: 'llanura', real: true, etiqueta: 'probable', fuente: 'Heródoto 5.66–74' },
    { id: 'milciades', nombre: 'Milcíades', nacio: -550, muerteHist: -489, casa: 'filaidas', bando: 'llanura', real: true, etiqueta: 'histórico', fuente: 'Heródoto 6.103–136' },
    { id: 'aristides', nombre: 'Arístides', nacio: -530, muerteHist: -467, casa: 'aristides', bando: 'llanura', real: true, etiqueta: 'probable', fuente: 'Plutarco, Arístides 1–7 (fechas aproximadas)' },
    { id: 'temistocles', nombre: 'Temístocles', nacio: -524, muerteHist: -459, casa: 'temistocles', bando: 'costa', real: true, etiqueta: 'probable', fuente: 'Heródoto 7.143–144, 8; Plutarco, Temístocles 1–3 (fechas aproximadas)' },
    { id: 'timon', nombre: 'Timón', nacio: -620, muerteHist: null, casa: SIN_CASA, bando: 'llanura', real: false, etiqueta: LJ, fuente: INV + '; el campesino endeudado de la época' }
  ];

  // Nombres inventados para hijos y sucesores (licencia de juego). Casas nobles inventadas para sucesores del bando.
  const NOMBRES = ['Eutidemo', 'Calias', 'Eumelo', 'Lisias', 'Mnesarco', 'Nicias', 'Aristón', 'Cleóbulo', 'Dinómenes', 'Eurícrates', 'Fedón', 'Glaucón'];
  const CASAS_INV = ['Eumólpidas', 'Fíbalidas', 'Cerícidas', 'Butadas', 'Saminias'];

  // Crisis: lugar donde se atiende, coste y efecto en bandos. `a` es la salida principal; `b` la alternativa.
  // derrota: id de la derrota que nace si llega a nivel 3 sin atender (revuelta: d4 si concordia < 25, si no d3).
  const CRISIS = {
    hambre: { nombre: 'Hambre', derrota: 'd6', etiqueta: LJ, fuente: 'Heródoto 7.147; Aristóteles, Const. Aten. 16 (la escasez de grano era un riesgo real)',
      a: { lugar: 'puerto', texto: 'Comprar grano a los mercaderes del Ponto', coste: { plata: 16 }, ef: { ciudad: { grano: 25 }, bandos: { costa: 4 } } },
      b: { lugar: 'consejo', texto: 'Requisar grano de los graneros nobles', coste: {}, ef: { ciudad: { grano: 15, concordia: -2 }, bandos: { llanura: -5, montana: 5 } } } },
    deudas: { nombre: 'Deudas', derrota: 'd3', etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 2, 5–6; Plutarco, Solón 13–15',
      // PN9 (CA13): ya no «Cancelar las deudas» (era la seisáchtheia otra vez). Solón rescató con dinero a los atenienses vendidos por deudas: Const. Aten. 12.4 (Solón, fr. 36). Histórico. Números como antes (ya distintos de «Quitar las cargas» en la Costa).
      a: { lugar: 'asamblea', texto: 'Rescatar a los vendidos por deudas', coste: { plata: 5 }, ef: { ciudad: { concordia: 2 }, bandos: { montana: 8, llanura: -6 } } },
      b: { lugar: 'casas', texto: 'Pactar plazos con los acreedores', coste: { plata: 16 }, ef: { bandos: { costa: 4, montana: 2 } } } },
    guerra: { nombre: 'Guerra', derrota: 'd5', etiqueta: 'histórico', fuente: 'Heródoto 5.74–77, 6.102–117, 8.40–96',
      a: { lugar: 'consejo', texto: 'Armar la leva de los ciudadanos', coste: { plata: 11, grano: 9 }, ef: { bandos: { montana: 5, costa: -3 } } },
      b: { lugar: 'puerto', texto: 'Fletar naves de guerra', coste: { plata: 15 }, ef: { bandos: { costa: 8, montana: -2 } } } },
    revuelta: { nombre: 'Revuelta', derrota: 'd3', etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 13–14; Heródoto 1.59–60',
      a: { lugar: 'asamblea', texto: 'Escuchar a los descontentos en la asamblea', coste: { plata: 5 }, ef: { ciudad: { concordia: 3 }, bandos: { montana: 5, llanura: -4 } } },
      b: { lugar: 'ágora', texto: 'Repartir pan en el ágora', coste: { grano: 12 }, ef: { bandos: { montana: 3 } } } },
    peste: { nombre: 'Peste', derrota: 'd9', etiqueta: LJ, fuente: 'Tucídides 2.47–54 (la peste de 430 sirve de modelo; no consta en estas fechas)',
      a: { lugar: 'santuario', texto: 'Sacrificio por la ciudad en el santuario', coste: { plata: 10 }, ef: { ciudad: { piedad: 15 } } },
      b: { lugar: 'ágora', texto: 'Cerrar el mercado para frenar el contagio', coste: { plata: 7 }, ef: { ciudad: { concordia: -3, piedad: 5 } } } }
  };

  // Acciones sueltas. `req` lo comprueba el motor. `ef`: efecto sobre la ciudad y los bandos.
  const ACCIONES = [
    { id: 'gravar', lugar: 'ágora', texto: 'Gravar el comercio del ágora', coste: {}, ef: { ciudad: { plata: 12 }, bandos: { costa: -8, montana: 2 } } },
    { id: 'prestamo', lugar: 'casas', texto: 'Pedir un préstamo a una casa noble', coste: {}, ef: { ciudad: { plata: 15, concordia: -4 }, bandos: { llanura: 3 } } },
    { id: 'comerciar', lugar: 'puerto', texto: 'Comerciar grano del Ponto', coste: { plata: 8 }, ef: { ciudad: { grano: 14 } } },
    { id: 'ofrenda', lugar: 'santuario', texto: 'Hacer una ofrenda a los dioses', coste: { plata: 4 }, ef: { ciudad: { piedad: 10 } } },
    { id: 'salud', lugar: 'santuario', texto: 'Ofrenda por la salud del gobernante', coste: { plata: 5 }, req: 'enfermo', ef: { ciudad: { piedad: 3 } } },
    { id: 'discurso', lugar: 'asamblea', texto: 'Hablar ante la asamblea', coste: {}, ef: { ciudad: { concordia: 3 }, bandos: { llanura: 2, costa: 2, montana: 2 } } },
    { id: 'favor_llanura', lugar: 'casas', texto: 'Honrar a las casas de la Llanura', coste: { plata: 5 }, ef: { bandos: { llanura: 12, costa: -2, montana: -2 } } },
    { id: 'favor_costa', lugar: 'casas', texto: 'Honrar a las casas de la Costa', coste: { plata: 5 }, ef: { bandos: { costa: 12, llanura: -2, montana: -2 } } },
    { id: 'favor_montana', lugar: 'casas', texto: 'Honrar a las casas de la Montaña', coste: { plata: 5 }, ef: { bandos: { montana: 12, llanura: -2, costa: -2 } } },
    { id: 'boda', lugar: 'casas', texto: 'Concertar una boda con una casa noble', coste: { plata: 10 }, req: 'boda', ef: { bandos: {} } },
    { id: 'educar', lugar: 'casa', texto: 'Educar al heredero', coste: { plata: 4 }, req: 'educar', ef: {} },
    { id: 'presentar', lugar: 'asamblea', texto: 'Presentar al heredero en la asamblea', coste: {}, req: 'presentar', ef: {} },
    { id: 'retirar', lugar: 'casa', texto: 'Retirarte y ceder el gobierno al heredero', coste: {}, req: 'retirar', ef: {} }
  ];
  const CERRAR = { id: 'cerrar', lugar: 'casa', texto: 'Volver a casa y cerrar la estación', coste: {} };

  // Hilos (ganchos de RD11). Cada etapa sale al llegar al paso del calendario indicado. `siMuerto`: texto si la persona ya no vive.
  // PN11 (CA20): `segun` elige variante por el estado del mundo (el motor llama a VARIANTE[segun](M)); cada variante trae su texto y su `cronista`.
  const HILOS = [
    { id: 'campesino', persona: 'timon', etiqueta: LJ, fuente: INV + '; la venta de deudores fuera del Ática y su rescate: Solón fr. 36 West; Aristóteles, Const. Aten. 12.4', etapas: [
      { paso: 0, texto: 'Timón, un campesino endeudado de la Llanura, te espera a la puerta con sus hijos.' },
      // PN11: Timón vuelve a tu puerta en la primera estación tras la ley de las deudas.
      { paso: 2, segun: 'timon', variantes: {
        libre: { texto: 'Timón vuelve a tu puerta con la piedra de su linde arrancada: «Mi campo ya es mío».', cronista: 'Timón volvió a la puerta del arconte con la piedra arrancada de su campo.' },
        rescatado: { texto: 'Timón vuelve a tu puerta, flaco y rapado: lo vendieron fuera y la ciudad pagó su rescate.', cronista: 'Timón, vendido fuera por sus deudas, volvió rescatado a Atenas.' },
        perdido: { texto: 'El hijo de Timón llama a tu puerta: a su padre lo vendieron fuera y no ha vuelto.', cronista: 'A Timón lo vendieron fuera por sus deudas; su hijo esperó en vano.' } } },
      { paso: 8, texto: 'Un nieto de Timón marcha como hoplita hacia Maratón. Su familia no ha olvidado quién canceló las deudas.', siMuerto: 'Un nieto de Timón marcha como hoplita hacia Maratón. Su familia no ha olvidado quién canceló las deudas.' }] },
    { id: 'megacles', persona: 'megacles', etiqueta: 'probable', fuente: 'Heródoto 1.59–61', etapas: [
      { paso: 0, texto: 'Megacles, jefe de la Costa, te mide desde el fondo de la asamblea.' },
      { paso: 3, texto: 'Megacles se alía con Licurgo contra Pisístrato.', siMuerto: 'Los alcmeónidas, sin su viejo jefe Megacles, se alían con Licurgo contra Pisístrato.' }] },
    { id: 'pisistrato', persona: 'pisistrato', etiqueta: 'histórico', fuente: 'Plutarco, Solón 1; Heródoto 1.59–60', etapas: [
      { paso: 0, texto: 'El joven Pisístrato, pariente tuyo, escucha todo lo que dices en la asamblea.' },
      { paso: 3, texto: 'Pisístrato, ya hombre, se muestra herido y pide una guardia al pueblo.', siMuerto: 'Pisístrato ya no está: la Montaña busca un nuevo jefe y otros recuerdan su guardia.' }] },
    // PN11: el remero del Falero (inventado). De fondo: la guerra con Mégara por Salamina (Plutarco, Solón 8–10) y la batalla de 480 (Heródoto 8.83–96).
    // Dictamen: persona y familia, licencia de juego; un nieto (no un hijo) en 480, porque pasan 114 años.
    { id: 'remero', persona: 'lisis', etiqueta: LJ, fuente: INV + '; la guerra por Salamina: Plutarco, Solón 8–10; Salamina en 480: Heródoto 8.83–96', etapas: [
      { paso: 1, texto: 'Lisis, remero del Falero, afila su remo. Si zarpáis a Salamina, irá con los voluntarios.' },
      { paso: 2, segun: 'salamina', variantes: {
        ganada: { texto: 'Lisis volvió de Salamina con una cicatriz y un escudo megarense. Lo cuelga en el puerto.', cronista: 'Lisis, remero del Falero, volvió de Salamina herido y con botín.' },
        perdida: { texto: 'Lisis volvió herido de Salamina, sin botín. Las velas de Mégara siguen en la bahía.', cronista: 'Lisis, remero del Falero, volvió de Salamina herido y sin nada.' },
        quieta: { texto: 'Lisis no zarpó: rema en un mercante y mira Salamina desde lejos.', cronista: 'Lisis, remero del Falero, nunca zarpó hacia Salamina.' } } },
      { paso: 11, texto: 'Un nieto de Lisis rema en una nave de guerra frente a Salamina. Su abuelo ya conoció esa bahía.', cronista: 'Un nieto de Lisis remó en Salamina contra los persas.' }] },
    // PN11: el mercader de Egina (inventado). De fondo: Egina, rival comercial de Atenas (Heródoto 5.82–89), y la plata de Laurion para la flota (Heródoto 7.144).
    { id: 'mercader', persona: 'damon', etiqueta: LJ, fuente: INV + '; Egina contra Atenas: Heródoto 5.81–89; la plata de Laurion y la guerra con Egina: Heródoto 7.144', etapas: [
      { paso: 2, texto: 'Damón, mercader de Egina, descarga grano y vasijas en el Falero. Pide aceite a cambio.', cronista: 'Damón, mercader de Egina, traía grano y vasijas al Falero.' },
      { paso: 7, texto: 'Las naves de Egina saquean el Falero, aliadas con Tebas. El hijo de Damón ya no comercia aquí.', cronista: 'Egina se alió con Tebas y saqueó el Falero; la casa de Damón dejó de venir.' },
      { paso: 9, texto: 'La plata de Laurion pagará naves contra Egina. Los nietos de Damón venden ahora el grano más caro.', cronista: 'Con la plata de Laurion, Atenas armó naves contra Egina.' }] }
  ];
  // Variante de una etapa según el estado del mundo (licencia de juego: si lo vendieron, lo rescatan con plata ≥ 30).
  const VARIANTE = {
    timon: (M) => { const w = M.mundo || {}; return w.horoi === 'arrancados' && !w.timonVendido ? 'libre' : (M.ciudad.plata >= 30 ? 'rescatado' : 'perdido'); },
    salamina: (M) => { const s = (M.mundo || {}).salamina; return s === 'hoguera' || s === 'ateniense' ? 'ganada' : (s === 'velas_megarenses' ? 'perdida' : 'quieta'); }
  };

  // Los hilos de la gente de la calle, contados por el cronista (tercera persona). Se casan por id de hilo y número de etapa.
  const HILOS_CRONISTA = { campesino: ['Timón, un campesino endeudado de la Llanura, esperaba a la puerta del arconte con sus hijos.', null, 'Un nieto de Timón marchó como hoplita hacia Maratón.'],
    megacles: ['Megacles, jefe de la Costa, medía al arconte desde el fondo de la asamblea.', 'Megacles se alió con Licurgo contra Pisístrato.'],
    pisistrato: ['El joven Pisístrato, pariente del arconte, escuchaba todo lo que se decía en la asamblea.', 'Pisístrato, ya hombre, se mostró herido y pidió una guardia al pueblo.'],
    remero: ['Lisis, remero del Falero, quería zarpar hacia Salamina con los voluntarios.', null, null],
    mercader: [null, null, null] };
  HILOS.forEach(h => h.etapas.forEach((e, i) => { if (HILOS_CRONISTA[h.id][i]) e.cronista = HILOS_CRONISTA[h.id][i]; }));
  // Textos de crónica. Marcas {n}, {nombre}, {edad}, {tipo} las rellena el motor.
  const TEXTOS = {
    salto: 'Pasan {n} años.',
    muerte: '{nombre} muere a los {edad} años.',
    enferma: '{nombre} cae enfermo.',
    cura: '{nombre} se recupera.',
    sucesion: '{nombre} toma el gobierno de la ciudad.',
    retiro: '{nombre} cede el gobierno y se retira a su casa.',
    avisoSucesion: 'La gente pregunta quién vendrá después de ti.',
    // PN8: la crisis resuelta por una acción tuya lo dice; la que cede sola o sigue no dice «queda atrás».
    resueltaTu: { hambre: 'El hambre queda atrás: lo hiciste tú.', deudas: 'Las deudas quedan atrás: lo hiciste tú.', guerra: 'La guerra queda atrás: lo hiciste tú.', revuelta: 'La revuelta se apaga: lo hiciste tú.', peste: 'La peste queda atrás: lo hiciste tú.' },
    cedeSola: { hambre: 'Hay grano en los almacenes y el hambre cede.' },
    sigue: { hambre: 'El hambre sigue en las casas.', deudas: 'Las deudas siguen ahogando a la Montaña.', guerra: 'El enemigo sigue en la frontera.', revuelta: 'Los descontentos siguen en el ágora.', peste: 'La peste sigue en las calles.' },
    // Causa contada de cada crisis que nace o sube al empezar una estación (CA10).
    causa: { hambre: 'Llega mala cosecha y los graneros se vacían.', deudas: 'Tras un mal año, los campesinos vuelven a empeñar sus tierras.', guerra: 'Un enemigo se arma en la frontera.', revuelta: 'Los descontentos se juntan en el ágora.', peste: 'Llega una fiebre con los barcos.' },
    causaHambre: 'Los almacenes se quedan sin grano.',
    causaPeste: 'Con los dioses olvidados, llega una fiebre.',
    golpeNobles: 'Los nobles de la Llanura arman a sus criados: si no lo atiendes, darán un golpe al cerrar la estación.',
    intereses: 'Bajan los intereses, pero los mojones siguen en los campos.',
    descuido: 'La gente murmura: el arconte no sale de casa y la ciudad se queda sin nadie que decida.',
    aviso3: {
      hambre: 'El hambre es ya extrema: si no se atiende, la ciudad se despoblará.',
      deudas: 'Las deudas son insoportables: si no se atienden, un hombre fuerte tomará el poder.',
      guerra: 'El enemigo está a las puertas: si no se atiende, la ciudad será conquistada.',
      revuelta: 'La revuelta está a punto de estallar: si no se atiende, habrá golpe o guerra civil.',
      peste: 'La peste lo invade todo: si no se atiende, se hablará de castigo divino.'
    },
    derrota: {
      d1: { nombre: 'Ostracismo', texto: 'La asamblea escribe tu nombre en los óstraka y te destierra diez años. Dejas Atenas.' },
      d2: { nombre: 'Asesinato', texto: 'Un bando abandonado por completo te hace asesinar. Tu gobierno termina en sangre.' },
      d3: { nombre: 'Golpe de un tirano', texto: 'Un hombre fuerte aprovecha el desorden y toma la ciudad. Dejas de gobernar.' },
      d4: { nombre: 'Guerra civil', texto: 'Sin concordia, los bandos toman las armas y la ciudad se parte.' },
      d5: { nombre: 'Conquista', texto: 'El enemigo entra en la ciudad. Atenas deja de ser libre.' },
      d6: { nombre: 'Hambre y despoblación', texto: 'Sin grano, las familias se marchan. La ciudad se vacía.' },
      d7: { nombre: 'Bancarrota', texto: 'La ciudad no puede pagar lo que debe. Los acreedores toman el mando.' },
      d8: { nombre: 'Juicio y condena', texto: 'El tribunal te declara culpable y te impone una multa que no puedes pagar. Tu nombre cae en desgracia.' },
      d9: { nombre: 'Peste y sacrilegio', texto: 'La peste se lleva a la mitad de la gente y se te culpa de haber ofendido a los dioses.' },
      d10: { nombre: 'Desastre naval', texto: 'Otra flota se hunde y Atenas se queda sin mar. Sin naves, la ciudad no tiene defensa ni comercio.' },
      d11: { nombre: 'Casa extinguida', texto: 'No queda quien te suceda. Tu casa se extingue y otra gobernará Atenas.' }
    },
    final: { ciudad_libre: 'Llegas a 479 con la ciudad en pie y libre. Atenas recordará a quienes la gobernaron.' }
  };

  // Deriva por cierre y por salto de años. `apoyo`: hacia donde tira el apoyo de los bandos en cada salto (provisional).
  const DERIVA = { apoyo: 50, piedad: 3, concordiaMal: -8, concordiaBien: 2, descuido: 4 };
  // Segunda crisis al azar al llegar a una estación (licencia de juego): probabilidad, tipos y probabilidad de nivel 2.
  const EXTRA = { n: 3, prob: 0.9, alto: 0.8, max: 2, tipos: ['hambre', 'deudas', 'guerra', 'revuelta', 'peste'] };
  // ---- PN2 (gobierno/specs/PL10-PN2.md). Todos los números son provisionales. ----
  // Acciones nuevas sueltas; `req` lo comprueba el motor (naves, expedicion, devolver, juicio_amigos, juicio_pagar).
  ACCIONES.push(
    { id: 'naves', lugar: 'puerto', texto: 'Encargar veinte naves al astillero', coste: { plata: 15 }, etiqueta: LJ, fuente: 'Heródoto 7.144 (la flota de Temístocles); la cuenta de naves es licencia de juego', ef: { ciudad: { naves: 20 } } },
    { id: 'expedicion', lugar: 'puerto', texto: 'Mandar una expedición de saqueo por mar', coste: { plata: 5 }, req: 'expedicion', etiqueta: 'histórico', fuente: 'Heródoto 6.132–136 (la expedición de Milcíades a Paros, que acabó en juicio)', ef: {} },
    { id: 'devolver', lugar: 'casas', texto: 'Devolver un préstamo a las casas nobles', coste: { plata: 18 }, req: 'devolver', ef: {} },
    { id: 'juicio_amigos', lugar: 'ágora', texto: 'Pedir a tus amigos que hablen en tu juicio', coste: {}, req: 'juicio_amigos', etiqueta: 'histórico', fuente: 'Heródoto 6.136 (Milcíades, juzgado tras Paros)', ef: {} },
    { id: 'juicio_pagar', lugar: 'ágora', texto: 'Pagar la multa y cerrar el juicio', coste: { plata: 20 }, req: 'juicio_pagar', etiqueta: 'histórico', fuente: 'Heródoto 6.136 (la multa de cincuenta talentos)', ef: {} }
  );
  // Leyes: se votan en la asamblea (pasa si 2 de 3 bandos tienen apoyo ≥ 45). `contra`: el bando que la odia.
  const LEYES = [
    // Dilema 1 · Las deudas (POLITEIA.md): tres salidas en la Asamblea de la primavera de 594; al aprobar una, las otras dos se retiran.
    { id: 'seisactia', dilema: 'deudas', nombre: 'Quitar las cargas', accion: 'Quitar las cargas: borrar las deudas por la persona (gana la Montaña; pierden Llanura y Costa; plata −8)', pasos: [0, 1], coste: { plata: 8 }, ef: { bandos: { montana: 10, llanura: -8, costa: -6 } }, resuelveDeudas: true, contra: 'llanura', etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 6, 11.2–12; Plutarco, Solón 15–16' },
    { id: 'reparto', dilema: 'deudas', nombre: 'Repartir la tierra', accion: 'Repartir la tierra de los nobles (gana mucho la Montaña; la Llanura se arma)', pasos: [0, 1], coste: {}, ef: { ciudad: { concordia: -4 }, bandos: { montana: 18, llanura: -16, costa: -4 } }, resuelveDeudas: true, golpe: true, contra: 'llanura', etiqueta: LJ, fuente: 'Const. Aten. 11.2–12; Plutarco, Solón 16 (los pobres pedían el reparto y Solón se negó; que se apruebe es licencia de juego)' },
    { id: 'intereses', dilema: 'deudas', nombre: 'Bajar los intereses', accion: 'Bajar los intereses y no tocar la tierra (gana la Llanura; la Montaña sigue ahogada)', pasos: [0, 1], coste: {}, ef: { bandos: { llanura: 6, costa: 4, montana: -10 } }, frenaDeudas: true, contra: 'montana', etiqueta: 'probable', fuente: 'Const. Aten. 11.2–12; Plutarco, Solón 15–16 (una salida a medias que se discutió; reconstrucción razonada)' },
    { id: 'clases', nombre: 'Las cuatro clases por renta', accion: 'Proponer las cuatro clases por renta', pasos: [0, 2], coste: {}, ef: { bandos: { llanura: 4, montana: -2 } }, contra: 'montana', etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 7' },
    { id: 'heliea', nombre: 'Apelar al tribunal del pueblo', accion: 'Proponer la apelación al tribunal del pueblo', pasos: [0, 4], coste: {}, ef: { bandos: { montana: 5, llanura: -4 } }, contra: 'llanura', etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 9' },
    { id: 'tribus', nombre: 'Las diez tribus', accion: 'Proponer las diez tribus', pasos: [6, 8], coste: {}, ef: { ciudad: { concordia: 5 }, bandos: { costa: 6, llanura: -6 } }, contra: 'llanura', etiqueta: 'histórico', fuente: 'Heródoto 5.66–69; Aristóteles, Const. Aten. 21' },
    { id: 'naval', nombre: 'La plata del Laurión, a las naves', accion: 'Proponer gastar la plata del Laurión en naves', pasos: [9, 10], coste: {}, ef: { ciudad: { naves: 100 }, bandos: { costa: 8, montana: 4, llanura: -6 } }, contra: 'llanura', etiqueta: 'histórico', fuente: 'Heródoto 7.144; Aristóteles, Const. Aten. 22.7' }
  ];
  // Obras públicas (para «edad de oro»). Antes todas costaban y daban lo mismo (plata 15, piedad +5, concordia +3); PN9 (CA13) las
  // distingue por lo que eran: la fiesta une a todos; el templo de Zeus, enorme y caro, quedó a medias (Aristóteles, Política 1313b);
  // el teatro es barato y del pueblo; la fuente da agua a los barrios pobres. Números provisionales (licencia de juego).
  // PN10: lo que se ve en la ciudad cuando sale cada salida del dilema 1 (Historia 1) y lo que pasa si la Asamblea la rechaza.
  LEYES[0].mundo = { horoi: 'arrancados', rescatados: true, timonVendido: false };
  LEYES[1].mundo = { horoi: 'arrancados', lindesNuevas: true, hombresArmados: true };
  LEYES[2].mundo = { timonVendido: true, corrilloProtesta: true };
  LEYES[0].rechazo = LEYES[1].rechazo = LEYES[2].rechazo = { mundo: { timonVendido: true }, bandos: { montana: -5 } };
  const OBRA_EF = { coste: { plata: 15 }, ef: { ciudad: { piedad: 5, concordia: 3 } } };
  const OBRA_PROPIO = { panateneas: { coste: { plata: 15 }, ef: { ciudad: { piedad: 6, concordia: 6 } } },
    olimpieo: { coste: { plata: 20 }, ef: { ciudad: { piedad: 9, concordia: 1 } } },
    tragedia: { coste: { plata: 10 }, ef: { ciudad: { piedad: 2, concordia: 4 } } },
    eneacruno: { coste: { plata: 15 }, ef: { ciudad: { piedad: 3, concordia: 3 }, bandos: { montana: 4 } } } };
  const OBRAS = [
    { id: 'panateneas', nombre: 'La fiesta de las Panateneas', accion: 'Instituir la fiesta mayor de las Panateneas', lugar: 'santuario', desde: 3, etiqueta: 'probable', fuente: 'Eusebio, Crónica; escolio a Elio Arístides (tradición tardía, h. 566)' },
    { id: 'olimpieo', nombre: 'Templo de Zeus Olímpico', accion: 'Levantar el templo de Zeus Olímpico', lugar: 'ágora', desde: 4, etiqueta: 'histórico', fuente: 'Aristóteles, Política 1313b' },
    { id: 'tragedia', nombre: 'El concurso de tragedia', accion: 'Abrir el concurso de tragedia de Tespis', lugar: 'ágora', desde: 4, etiqueta: 'probable', fuente: 'Marmor Parium A43' },
    { id: 'eneacruno', nombre: 'La fuente de nueve caños', accion: 'Construir la fuente de nueve caños', lugar: 'santuario', desde: 4, etiqueta: 'probable', fuente: 'Tucídides 2.15' }
  ].map(o => Object.assign({}, OBRA_EF, OBRA_PROPIO[o.id], o));
  const RUTAS = [
    { id: 'ponto', nombre: 'La ruta del mar Negro', accion: 'Abrir la ruta del grano del mar Negro', coste: { plata: 10 }, renta: 1, ef: { ciudad: { grano: 12 } }, etiqueta: 'probable', fuente: 'Heródoto 7.147 (el grano del Ponto llegaba a Atenas); la renta es licencia de juego' },
    { id: 'egipto', nombre: 'La ruta de Náucratis', accion: 'Abrir la ruta a Náucratis, en Egipto', coste: { plata: 14 }, renta: 3, etiqueta: 'probable', fuente: 'Heródoto 2.178 (Náucratis, puerto de los griegos); la renta es licencia de juego' },
    { id: 'occidente', nombre: 'La ruta de Sicilia e Italia', accion: 'Abrir la ruta de Sicilia e Italia', coste: { plata: 6 }, renta: 2, ef: { bandos: { costa: 3 } }, etiqueta: LJ, fuente: 'Comercio con Occidente: licencia de juego' }
  ];
  // PN9 (CA13): Sigeo, plaza fuerte disputada con Mitilene (la Costa gana el paso a los Estrechos); el Quersoneso se lleva a Milcíades el Viejo
  // y a sus nobles lejos (más concordia, la Llanura pierde un jefe); Lemnos se toma con la flota (Heródoto 6.137–140). Números provisionales.
  const COLONIAS = [
    { id: 'sigeo', nombre: 'Sigeo', accion: 'Enviar colonos a Sigeo', coste: { plata: 12, grano: 10 }, desde: 2, ef: { ciudad: { concordia: 2 }, bandos: { costa: 4 } }, etiqueta: 'histórico', fuente: 'Heródoto 5.94–95' },
    { id: 'quersoneso', nombre: 'El Quersoneso', accion: 'Enviar colonos al Quersoneso', coste: { plata: 8, grano: 6 }, desde: 2, ef: { ciudad: { concordia: 5 }, bandos: { llanura: -3 } }, etiqueta: 'histórico', fuente: 'Heródoto 6.34–36 (Milcíades el Viejo)' },
    { id: 'lemnos', nombre: 'Lemnos', accion: 'Enviar colonos a Lemnos', coste: { plata: 16, grano: 10 }, desde: 2, ef: { ciudad: { naves: -5 }, bandos: { costa: 6 } }, etiqueta: 'histórico', fuente: 'Heródoto 6.137–140' }
  ];
  // PN9 (CA13): cada isla cuesta según su peso (Naxos, la mayor de las Cícladas; Sifnos, rica en plata y oro: Heródoto 3.57); números de licencia de juego.
  const ISLAS = ['ceos:Ceos:7', 'naxos:Naxos:19', 'citnos:Citnos:4', 'serifos:Serifos:10', 'sifnos:Sifnos:16', 'melos:Melos:13'].map(x => { const [id, nombre, plata] = x.split(':'); return { id, nombre, accion: 'Ganar la alianza de ' + nombre, coste: { plata: +plata }, desde: 8, naves: 50, etiqueta: 'histórico', fuente: 'Heródoto 8.46 (islas con naves en Salamina); que se alíe contigo es licencia de juego' }; });
  // «Lo que pasó de verdad» en cada paso (una línea corta y su fuente).
  const DEVERDAD = [
    ['Solón cancela las deudas y reparte a los ciudadanos en cuatro clases.', 'Aristóteles, Const. Aten. 6–7'],
    ['Atenas gana Salamina a Megara.', 'Plutarco, Solón 8–10 (probable)'],
    ['Solón se va diez años de viaje y vuelven las peleas, con años sin arconte.', 'Heródoto 1.29; Aristóteles, Const. Aten. 11, 13'],
    ['Pisístrato pide guardia y toma la acrópolis.', 'Heródoto 1.59'],
    ['Pisístrato vence en Palene y gobierna hasta su muerte, en 527.', 'Heródoto 1.62–64'],
    ['Harmodio y Aristogitón matan a Hiparco.', 'Tucídides 6.54–59'],
    ['Clístenes crea las diez tribus y Cleómenes es expulsado.', 'Heródoto 5.66–72'],
    ['Atenas vence a beocios y calcidios el mismo día.', 'Heródoto 5.77'],
    ['Maratón: los atenienses vencen a los persas con Milcíades.', 'Heródoto 6.102–117'],
    ['La plata del Laurión se gasta en naves.', 'Heródoto 7.144'],
    ['Atenas se evacúa a Trecén, Egina y Salamina.', 'Heródoto 8.40–41'],
    ['Victoria griega en Salamina.', 'Heródoto 8.83–96']
  ];
  CALENDARIO.forEach((c, i) => { c.deVerdad = { texto: DEVERDAD[i][0], fuente: DEVERDAD[i][1] }; });
  // PN12 (CA19): id de la escena 3D de la ciudad que enseña el suceso de cada estación (null: solo texto). Las fuentes, en cada estación y en DEVERDAD.
  // ley: la Asamblea vota las leyes de Solón · salamina: la bahía · anarquia: el año sin arconte (dilema 3) · guardia: Pisístrato pide guardia (dilema 6)
  // porras: Pisístrato con sus porreros en la acrópolis (Heródoto 1.59, 1.64) · maraton: los hoplitas salen por la puerta (Heródoto 6.103).
  const ESCENAS = ['ley', 'salamina', 'anarquia', 'guardia', 'porras', null, null, null, 'maraton', null, null, null];
  CALENDARIO.forEach((c, i) => { c.escena = ESCENAS[i] || null; });
  CIERRE.deVerdad = { texto: 'Los griegos vencen en Platea y en Mícale.', fuente: 'Heródoto 9' };
  Object.assign(TEXTOS, {
    guia: 'La época dura 12 estaciones, de 594 a 479 a.C. Pierdes si una crisis llega a lo más alto sin atender, si te destierran, te condenan, te matan o tu casa se queda sin sucesor. Morir de viejo no es perder.',
    juicioExpedicion: 'La expedición fracasa y los rivales te citan en el tribunal. Hay testigos en contra.',
    botin: 'La expedición vuelve con botín.',
    deroga: 'Cae la ley «{nombre}».',
    avisoD1: 'Óstraka con tu nombre en el suelo del ágora.',
    avisoD2: 'Hombres con puñal bajo el manto; tu guardia murmura.',
    avisoD7: 'Remeros sentados en el muelle sin cobrar.',
    avisoD8: 'Te citan en el tribunal; hay testigos en contra.',
    avisoD10: 'Se pierde media flota; otro desastre dejará a la ciudad sin mar.'
  });
  // ---- PN2, encargo 3: finales y tramas (PL10-PN2 §6–7; PL9-diseno §2.8). Orden = prioridad. Las condiciones viven en el motor. ----
  // `etiqueta`: la condición del final es licencia de juego; `modelo` y `fuente` son el caso histórico en que se inspira.
  const FINALES = [
    { id: 'salvador', nombre: 'El salvador', legado: 'Las naves de Salamina', modelo: 'Temístocles en Salamina', fuente: 'Heródoto 8.83–96', etiqueta: LJ,
      texto: 'Cuando los persas llegaron, las naves del arconte los esperaban en el estrecho. Atenas se salvó en el mar y su nombre pasó a los cantos.' },
    { id: 'democracia', nombre: 'El padre de la democracia', legado: 'Las diez tribus', modelo: 'Clístenes y las diez tribus', fuente: 'Heródoto 5.66–69; Aristóteles, Const. Aten. 20–21', etiqueta: LJ,
      texto: 'El arconte dio la ciudad al pueblo y repartió a los hombres en diez tribus nuevas. Desde entonces manda la asamblea y no queda sitio para un tirano.' },
    { id: 'legislador', nombre: 'El legislador', legado: 'Tus leyes, en tablas de madera', modelo: 'Solón y sus leyes', fuente: 'Aristóteles, Const. Aten. 7–12', etiqueta: LJ,
      texto: 'Sus leyes se escribieron en tablas de madera y la ciudad las respetó. Mucho después se seguía citando lo que ordenó.' },
    { id: 'hegemonia', nombre: 'La hegemonía', legado: 'Una liga de islas', modelo: 'La Liga de Delos, 478 a.C.', fuente: 'Tucídides 1.96', etiqueta: LJ,
      texto: 'Las islas del mar acudieron a él y pusieron sus naves bajo su mando. Atenas dejó de ser una ciudad para ser la cabeza de una liga.' },
    { id: 'dinastia', nombre: 'La dinastía', legado: 'Tu casa', modelo: 'Pisístrato y sus hijos', fuente: 'Heródoto 1.64; 5.55–65', etiqueta: LJ,
      texto: 'Su hijo y su nieto heredaron el gobierno sin que nadie lo discutiera. Su casa se asentó en la ciudad como un olivo viejo.' },
    { id: 'edad_oro', nombre: 'La edad de oro', legado: 'Las obras de tu tiempo', modelo: 'Pisístrato y las Panateneas; la Atenas de Pericles, después', fuente: 'Aristóteles, Const. Aten. 16; Tucídides 2.15', etiqueta: LJ,
      texto: 'Se levantaron templos, hubo teatro y vinieron sabios a hablar en el ágora. Atenas se hizo famosa por lo que construyó y por lo que pensó.' },
    { id: 'metropoli', nombre: 'La metrópoli', legado: 'Las colonias', modelo: 'Corinto y Siracusa', fuente: 'Tucídides 6.3', etiqueta: LJ,
      texto: 'Sus colonos cruzaron el mar y fundaron ciudades nuevas. En ellas se habló griego y se honró a los dioses de Atenas.' },
    { id: 'comercio', nombre: 'El señor del comercio', legado: 'Rutas al Ponto, Egipto y el oeste', modelo: 'Náucratis', fuente: 'Heródoto 2.178', etiqueta: LJ,
      texto: 'Sus barcos llegaron al mar Negro, a Egipto y a Occidente. Las bodegas del Pireo nunca habían estado tan llenas.' },
    { id: 'retiro_sabio', nombre: 'El retiro sabio', legado: 'Un retiro en paz', modelo: 'Solón y sus diez años de viaje', fuente: 'Heródoto 1.29', etiqueta: LJ,
      texto: 'Cedió el mando a tiempo y con la ciudad en paz. Se marchó a ver mundo, como se cuenta de Solón, sin que nadie lo echara.' },
    { id: 'ciudad_libre', nombre: 'La ciudad libre', legado: 'Atenas, libre', modelo: 'Platea', fuente: 'Heródoto 9', etiqueta: LJ,
      texto: 'Atenas llegó a 479 en pie y libre. Recordará a quienes la gobernaron, aunque no dé a ninguno un nombre aparte.' }
  ];
  // Las siete tramas (Booker, vía RD11). `plantilla`: la línea de la crónica; {fin} = el final o la derrota en minúsculas. La asignación a cada final es del motor.
  const TRAMA_FUENTE = 'Booker, The Seven Basic Plots (2004), vía RD11';
  const TRAMAS = [
    { id: 'tragedia', nombre: 'Tragedia', plantilla: 'Fue una tragedia: todo acabó en {fin}.' },
    { id: 'renacimiento', nombre: 'Renacimiento', plantilla: 'Fue un renacimiento: caíste y volviste a levantarte hasta ser {fin}.' },
    { id: 'monstruo', nombre: 'Vencer al monstruo', plantilla: 'Fue la lucha contra un monstruo: la amenaza era enorme, la ciudad la venció y tú fuiste {fin}.' },
    { id: 'pobre_rico', nombre: 'De pobre a rico', plantilla: 'Fue de pobre a rico: una casa con poco llegó a ser {fin}.' },
    { id: 'viaje', nombre: 'Viaje y regreso', plantilla: 'Fue un viaje y un regreso: saliste a lo desconocido y volviste como {fin}.' },
    { id: 'busqueda', nombre: 'La búsqueda', plantilla: 'Fue una búsqueda: perseguiste una meta lejana y la alcanzaste como {fin}.' },
    { id: 'comedia', nombre: 'Comedia', plantilla: 'Fue una comedia: muchos enredos y un pacto final te hicieron {fin}.' }
  ].map(t => Object.assign({ etiqueta: LJ, fuente: TRAMA_FUENTE }, t));
  // PN9 (CA4): los saltos largos con historia propia. Una línea por pantalla. «{solon}»: el motor la cambia según viva o no.
  const SALTOS = {
    // Const. Aten. 13–14; Heródoto 1.59; Hurwit, The Athenian Acropolis (1999). Histórico.
    '-590:-561': { etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 13–14; Heródoto 1.59', lineas: ['{solon}', 'Damasias quiso quedarse de arconte y lo echaron.', 'Ahora tres bandos se reparten la ciudad: la Llanura de Licurgo, la Costa de Megacles y la Montaña de Pisístrato.'] },
    // Heródoto 1.60–62 (Fie vestida de Atenea; vuelve con plata y soldados de Argos y Naxos). Histórico.
    '-561:-546': { etiqueta: 'histórico', fuente: 'Heródoto 1.60–62', lineas: ['Pisístrato tomó la acrópolis, y lo echaron dos veces.', 'Una vez volvió en un carro, con una mujer vestida de Atenea a su lado.', 'Ahora vuelve con plata y soldados de Argos y de Naxos.'] },
    // Tucídides 6.54–59; Aristóteles, Const. Aten. 16–18. Histórico.
    '-546:-514': { etiqueta: 'histórico', fuente: 'Tucídides 6.54–59; Aristóteles, Const. Aten. 16–18', lineas: ['Pisístrato gobernó hasta su muerte, en 527.', 'Sus hijos Hipias e Hiparco se quedaron con la ciudad.', 'Ahora la ciudad murmura contra los tiranos.'] }
  };
  const NUM_LETRA = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte',
    'veintiún', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve', 'treinta', 'treinta y un', 'treinta y dos', 'treinta y tres', 'treinta y cuatro', 'treinta y cinco'];
  // PN9: «Lo que te espera» tras el dilema de las deudas (Const. Aten. 2, 6, 11–12; Plutarco, Solón 15–16).
  TEXTOS.esperaDeudas = {
    seisactia: { texto: 'La Llanura no perdona las deudas borradas y querrá quitar tu ley.', salidas: ['favor_llanura', 'discurso'] },
    reparto: { texto: 'La Llanura se arma contra el reparto de la tierra. Si no la calmas, habrá golpe.', salidas: ['favor_llanura', 'atender_a:revuelta', 'discurso'] },
    intereses: { texto: 'La Montaña sigue ahogada. Con intereses bajos, las deudas vuelven a crecer.', salidas: ['favor_montana', 'atender_a:deudas'] },
    nada: { texto: 'Nadie ha tocado las deudas. Los campesinos venden a sus hijos como esclavos.', salidas: ['ley_seisactia', 'ley_reparto', 'ley_intereses'] }
  };
  // PN9: una salida más para Timón en su puerta (paso ≤ 2, una vez por estación).
  ACCIONES.push({ id: 'timon_prestar', lugar: 'puerta', texto: 'Prestarle a Timón de tu bolsa', coste: { plata: 6 }, req: 'timon', etiqueta: LJ, fuente: 'Aristóteles, Const. Aten. 2 (campesinos endeudados que pagaban la sexta parte); el préstamo de tu bolsa es licencia de juego', ef: { ciudad: { concordia: 2 }, bandos: { llanura: 3, montana: 2 } } });
  /* PN10 (CA14, CA15, CA16, CA23): votación incierta, los ocho dilemas y las marcas de mundo que lee la ciudad 3D. Spec POLITEIA, «Contenido escrito».
     Votar en la Asamblea es licencia de juego (Solón legisló con plenos poderes: Const. Aten. 5.2); la votación hace visible el conflicto. */
  const VOTO = { minApoyo: 45, minSi: 2,
    corro: { montana: 12, llanura: 9, costa: 9 },   // 30 votantes; la Montaña son los muchos pobres
    base: 3, apoyo: 0.6, postura: 1.6, topePostura: 16, ruido: 30, escala: 11,
    arg: { pobres: { montana: 20, llanura: -9, costa: -7 }, ricos: { montana: -16, llanura: 14, costa: 14 }, dioses: { todos: 3, piedad: 0.4 } },
    etiqueta: LJ, fuente: 'Aristóteles, Const. Aten. 5.2 (Solón legisló como mediador; que la Asamblea vote es licencia de juego)' };
  const ARGUMENTOS = [
    { id: 'pobres', texto: 'Hablar a los pobres', frase: 'Ningún ateniense libre debe venderse por una deuda.' },
    { id: 'ricos', texto: 'Hablar a los ricos', frase: 'Una ciudad en paz os paga más que un deudor esclavo.' },
    { id: 'dioses', texto: 'Hablar de los dioses', frase: 'La Tierra Negra está esclavizada; los dioses lo ven.' }
  ];
  // Oradores de cada ley (Historia 1). Dictamen del spec: Megacles y Licurgo, probable; Pisístrato joven a favor, licencia de juego.
  const ORADORES = { deudas: [
    { id: 'megacles', nombre: 'Megacles', bando: 'costa', postura: 'contra', frase: 'Quitar las deudas es robar a quien prestó.', etiqueta: 'probable', fuente: 'Heródoto 1.59 (jefe de la Costa h. 561); en 594, probable' },
    { id: 'licurgo', nombre: 'Licurgo', bando: 'llanura', postura: 'contra', frase: 'Si das hoy la tierra a los pobres, mañana te pedirán la ciudad.', etiqueta: 'probable', fuente: 'Heródoto 1.59 (jefe de la Llanura h. 561); en 594, probable' },
    { id: 'pisistrato', nombre: 'Pisístrato', bando: 'montana', postura: 'favor', frase: 'El hombre libre no se vende.', etiqueta: LJ, fuente: 'Plutarco, Solón 29 (pariente y amigo de Solón; nació h. 600: joven en 594, licencia de juego)' }
  ] };
  // Marcas de mundo. `estacion`: duran solo la estación en que nacen. `cuenta`: estaciones que faltan (bajan al llegar a una nueva).
  const MUNDO = { inicio: { horoi: 'en_pie', rescatados: false, timonVendido: false }, estacion: ['rescatados', 'procesion', 'fiestaPlata', 'naveSalamina', 'navesPerdidas'], cuenta: ['megaclesFuera', 'embajadores'] };
  const SENALES = { axon: { etiqueta: 'histórico', fuente: 'Plutarco, Solón 25 (las leyes de Solón, en tablas de madera giratorias: axones)' },
    estela: { etiqueta: 'probable', fuente: 'IG I³ 1 (decreto de Salamina, h. 510–500): las leyes de después se grababan en piedra' } };
  // Dilemas 2–8 (el 1 son las tres leyes de las deudas). pasos: estaciones del calendario en que se ofrecen; salida.mundo: lo que se ve.
  const DILEMAS = [
    { id: 'deudas', n: 1, nombre: 'Las deudas', leyes: ['seisactia', 'reparto', 'intereses'] },
    { id: 'salamina', n: 2, nombre: 'Salamina', pasos: [1, 1], lugar: 'puerto', etiqueta: 'probable', fuente: 'Plutarco, Solón 8–10 (la fecha, licencia de juego)', salidas: [
      { id: 'zarpar', accion: 'Salamina: romper la prohibición y zarpar (gana la Costa; riesgo de perder naves)', coste: { plata: 4 }, ef: { bandos: { costa: 8, llanura: -2 } }, riesgo: 0.35, mundo: { salamina: 'hoguera', naveSalamina: true }, mundoMal: { salamina: 'velas_megarenses', naveSalamina: true, navesPerdidas: true }, etiqueta: 'histórico' },
      { id: 'arbitraje', accion: 'Salamina: pedir a Esparta que arbitre (lento; la Costa se impacienta)', coste: { plata: 6 }, ef: { bandos: { costa: -4 } }, mundo: { salamina: 'de_nadie', embajadores: 2 }, etiqueta: 'probable' },
      { id: 'renunciar', accion: 'Salamina: renunciar a la isla (paz con Mégara; la Costa pierde; el grano sube)', coste: {}, ef: { ciudad: { grano: -10, concordia: 3 }, bandos: { costa: -8 } }, mundo: { salamina: 'megara', granoCaro: true }, etiqueta: LJ }
    ] },
    { id: 'epimenides', n: 4, nombre: 'Epiménides y la mancha de Cilón', pasos: [1, 2], lugar: 'santuario', etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 1; Plutarco, Solón 12 (en 594, licencia de juego: fue h. 596–595)', salidas: [
      { id: 'purificar', accion: 'Llamar a Epiménides de Creta a purificar la ciudad (piedad +; plata −; Megacles señalado)', coste: { plata: 8 }, ef: { ciudad: { piedad: 12 }, bandos: { costa: -4 } }, curaPeste: true, mundo: { procesion: true, santuario: 'abierto' }, etiqueta: 'histórico' },
      { id: 'desterrar', accion: 'Desterrar a los Alcmeónidas (piedad y Llanura +; la Costa se alza)', coste: {}, ef: { ciudad: { piedad: 8 }, bandos: { llanura: 6, costa: -8 } }, mundo: { megaclesFuera: 3, carrosPuerta: true }, etiqueta: 'histórico' },
      { id: 'nada', accion: 'No hacer nada con la mancha de Cilón (la peste sigue)', coste: {}, ef: { ciudad: { piedad: -6 } }, peste: 2, avisoD9: true, mundo: { santuario: 'cerrado', piras: true }, etiqueta: LJ }
    ] },
    { id: 'anarquia', n: 3, nombre: 'El año sin arconte', pasos: [2, 2], lugar: 'casa', etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 11–13; Heródoto 1.29 (los diez arcontes de h. 580, licencia de juego)', salidas: [
      { id: 'viaje', accion: 'Irte de viaje diez años (tus leyes siguen; los bandos se enconan)', coste: {}, ef: { ciudad: { concordia: -6 } }, mundo: { solonViaje: true }, etiqueta: 'histórico' },
      { id: 'tirano', accion: 'Quedarte como tirano (la Montaña aplaude; Llanura y Costa conspiran)', coste: {}, ef: { bandos: { montana: 10, llanura: -6, costa: -6 } }, avisoD2: true, mundo: { guardiaPorras: true }, etiqueta: LJ },
      { id: 'diez', accion: 'Pactar diez arcontes de todas las clases (concordia +; plata −)', coste: { plata: 6 }, ef: { ciudad: { concordia: 8 }, bandos: { llanura: -2, costa: -2, montana: -2 } }, calma: 'revuelta', mundo: { diezSillas: true }, etiqueta: LJ }
    ] },
    { id: 'grano', n: 5, nombre: 'El grano y el aceite', pasos: [2, 4], lugar: 'ágora', etiqueta: 'histórico', fuente: 'Plutarco, Solón 24 (la ley del aceite); Heródoto 5.94–95 (Sigeo, h. 600)', salidas: [
      { id: 'aceite', accion: 'Prohibir sacar grano: fuera solo se vende el aceite (hay pan; la Llanura pierde)', coste: {}, ef: { ciudad: { grano: 15 }, bandos: { llanura: -8 } }, calma: 'hambre', mundo: { anforasAceite: true }, etiqueta: 'histórico' },
      { id: 'ponto', lugar: 'puerto', accion: 'Comprar grano del mar Negro (plata −; gana la Costa)', coste: { plata: 12 }, ef: { ciudad: { grano: 25 }, bandos: { costa: 6 } }, calma: 'hambre', mundo: { barcosGrano: true }, etiqueta: 'probable' },
      { id: 'sigeo', lugar: 'puerto', accion: 'Mandar colonos a Sigeo (menos bocas; plata y grano −; concordia +)', coste: { plata: 6 }, ef: { ciudad: { grano: -5, concordia: 5 } }, mundo: { colonosSigeo: true }, etiqueta: 'histórico' }
    ] },
    { id: 'guardia', n: 6, nombre: 'La guardia de Pisístrato', pasos: [3, 3], lugar: 'asamblea', etiqueta: 'histórico', fuente: 'Heródoto 1.59; Plutarco, Solón 30', salidas: [
      { id: 'dar', accion: 'Dar la guardia a Pisístrato (gana la Montaña; aviso de golpe)', coste: {}, ef: { bandos: { montana: 10, costa: -4 } }, golpe: true, revuelta: 1, mundo: { porrasAcropolis: 50 }, etiqueta: 'histórico' },
      { id: 'negar', accion: 'Negar la guardia y denunciar el engaño (ganan Llanura y Costa; la Montaña se alza)', coste: {}, ef: { bandos: { llanura: 6, costa: 6, montana: -10 } }, revuelta: 1, mundo: { corrilloArmado: true, solonArmas: true }, etiqueta: 'histórico' },
      { id: 'vigilada', accion: 'Dar una guardia corta y vigilada por tus hombres (plata −; el riesgo baja a medias)', coste: { plata: 8 }, ef: { bandos: { montana: 4 } }, revuelta: 1, mundo: { porrasAcropolis: 50, hoplitasEnfrente: true }, etiqueta: LJ }
    ] },
    { id: 'panateneas', n: 7, nombre: 'Las Panateneas de 514', pasos: [5, 5], lugar: 'santuario', etiqueta: 'histórico', fuente: 'Tucídides 6.54–59; Heródoto 5.55', salidas: [
      { id: 'suspender', accion: 'Suspender la procesión (la piedad baja; los conjurados esperan)', coste: {}, ef: { ciudad: { piedad: -10 } }, revuelta: 1, mundo: { callesVacias: true }, etiqueta: LJ },
      { id: 'guardia', accion: 'Doblar la guardia y seguir (plata −; la conjura puede fallar o no)', coste: { plata: 8 }, ef: {}, riesgo: 0.5, revueltaMal: 2, mundo: { lanceros: true, conjura: 'fallida' }, mundoMal: { lanceros: true, conjura: 'hiparco_muerto' }, etiqueta: 'histórico' },
      { id: 'disculpa', accion: 'Deshacer la ofensa a Harmodio con una disculpa pública (Montaña +; tu casa pierde orgullo)', coste: {}, ef: { bandos: { montana: 6, llanura: -4 } }, calma: 'revuelta', mundo: { cestaHarmodio: true }, etiqueta: LJ }
    ] },
    // Dilema 8: la salida (b) es la ley «naval» (se vota); (a) y (c) se deciden aquí.
    { id: 'laurion', n: 8, nombre: 'La plata del Laurión', pasos: [9, 10], lugar: 'asamblea', ley: 'naval', etiqueta: 'histórico', fuente: 'Heródoto 7.144; Aristóteles, Const. Aten. 22.7 ((c), licencia de juego)', mundoLey: { astillero: 'lleno', remeros: true }, salidas: [
      { id: 'repartir', accion: 'Repartir la plata del Laurión: diez dracmas por ciudadano (concordia +; flota pequeña)', coste: {}, ef: { ciudad: { concordia: 8, plata: -4 }, bandos: { costa: -6 } }, mundo: { fiestaPlata: true, astillero: 'vacio' }, etiqueta: 'histórico' },
      { id: 'mitad', accion: 'La plata del Laurión, mitad y mitad: cien naves (unos y otros, a medias)', coste: {}, ef: { ciudad: { naves: 50, concordia: 2 }, bandos: { costa: 3, llanura: -3 } }, mundo: { astillero: 'medio' }, etiqueta: LJ }
    ] }
  ];
  /* PS1 (propuesta 3 del estudio de ciudad y política): dilemas con secuela. Lo que decidiste vuelve más tarde a por ti.
     si = { dilema, salidas: [...] } (o { ley }): solo sale si elegiste eso. viene = lo que te recuerda la crónica al abrirse. Mismas reglas que DILEMAS (decidir).
     No cuentan entre los ocho dilemas de la spec (salidasDilemas no los lista). Ids sin «_». */
  const SECUELAS = [
    { id: 'acreedores', nombre: 'Los acreedores arruinados', pasos: [2, 2], lugar: 'puerta', si: { ley: ['seisactia', 'reparto'] }, viene: 'Viene de tu ley de las deudas: los que prestaron lo han perdido y piden que les pagues.',
      etiqueta: 'histórico', fuente: 'Plutarco, Solón 15–16 (los ricos perdieron sus préstamos; Solón perdió 5 talentos y los «chreokópidai» se quejaron)', salidas: [
      { id: 'compensar', accion: 'Compensar a los acreedores de la plata de la ciudad (gana la Llanura; plata −10)', coste: { plata: 10 }, ef: { bandos: { llanura: 6, montana: -2 } }, mundo: { acreedoresPagados: true }, etiqueta: LJ },
      { id: 'ejemplo', accion: 'Dar ejemplo: perder tú también lo que prestaste (concordia +; tu bolsa sufre)', coste: { plata: 5 }, ef: { ciudad: { concordia: 6 }, bandos: { montana: 3 } }, mundo: { solonPierde: true }, etiqueta: 'histórico' },
      { id: 'nada', accion: 'No darles nada: la ley es la ley (la Llanura se resiente)', coste: {}, ef: { bandos: { llanura: -6, costa: -2 } }, revuelta: 1, etiqueta: LJ }
    ] },
    { id: 'megara', nombre: 'Mégara sube el grano', pasos: [3, 3], lugar: 'ágora', si: { dilema: 'salamina', salidas: ['renunciar'] }, viene: 'Viene de cuando renunciaste a Salamina: Mégara manda en la bahía y cobra el grano caro.',
      etiqueta: LJ, fuente: 'Plutarco, Solón 8 (Mégara dominaba Salamina y la bahía de Eleusis); la subida del grano, licencia de juego', salidas: [
      { id: 'pagar', accion: 'Pagar el grano caro de Mégara (plata −8; hay pan)', coste: { plata: 8 }, ef: { ciudad: { grano: 15 } }, calma: 'hambre', etiqueta: LJ },
      { id: 'reabrir', accion: 'Reabrir la guerra por Salamina (gana la Costa; riesgo de perder naves)', coste: { plata: 4 }, ef: { bandos: { costa: 6, llanura: -2 } }, riesgo: 0.4, mundo: { salamina: 'hoguera', naveSalamina: true }, mundoMal: { navesPerdidas: true }, etiqueta: LJ },
      { id: 'aguantar', accion: 'Aguantar con lo que hay (el grano baja; la Montaña pasa hambre)', coste: {}, ef: { ciudad: { grano: -8 }, bandos: { montana: -4 } }, etiqueta: LJ }
    ] },
    { id: 'vuelven', nombre: 'Los Alcmeónidas quieren volver', pasos: [3, 3], lugar: 'casa', si: { dilema: 'epimenides', salidas: ['desterrar'] }, viene: 'Viene de cuando desterraste a los Alcmeónidas: Megacles manda recado desde fuera y pide volver.',
      etiqueta: 'histórico', fuente: 'Heródoto 1.60–61; Aristóteles, Const. Aten. 13–14 (Megacles, de vuelta, jefe de la Costa h. 561)', salidas: [
      { id: 'perdonar', accion: 'Dejarles volver (la Costa vuelve contigo; la Llanura protesta)', coste: {}, ef: { bandos: { costa: 8, llanura: -4 } }, mundo: { megaclesFuera: 0 }, etiqueta: 'histórico' },
      { id: 'pacto', accion: 'Dejarles volver a cambio de un pacto de casas (te deben una; 1 plata de regalos)', coste: { plata: 1 }, ef: { bandos: { costa: 5 }, ciudad: { concordia: 2 } }, etiqueta: LJ },
      { id: 'cerrar', accion: 'Mantener el destierro (la Llanura contenta; la Costa conspira)', coste: {}, ef: { bandos: { llanura: 4, costa: -8 } }, revuelta: 1, etiqueta: LJ }
    ] },
    { id: 'acropolis', nombre: 'La guardia pide la acrópolis', pasos: [4, 4], lugar: 'asamblea', si: { dilema: 'guardia', salidas: ['dar', 'vigilada'] }, viene: 'Viene de cuando diste la guardia a Pisístrato: sus hombres con porras ya son muchos y vuelve con tropas de fuera.',
      etiqueta: 'histórico', fuente: 'Heródoto 1.59–64 (la guardia de porras toma la acrópolis; vuelve con tropas de Naxos y Eretria y gana en Palene, h. 546)', salidas: [
      { id: 'palene', accion: 'Salir a su encuentro con los hoplitas (batalla de Palene; la Llanura contigo)', coste: { plata: 6 }, ef: { bandos: { llanura: 6, montana: -8 } }, riesgo: 0.6, revueltaMal: 2, mundo: { hoplitasEnfrente: true }, mundoMal: { porrasAcropolis: 300 }, etiqueta: 'histórico' },
      { id: 'boda', accion: 'Casarlo con la hija de Megacles y repartir el poder (la Costa media; la ciudad se calma)', coste: {}, ef: { bandos: { costa: 6, montana: 4, llanura: -6 } }, calma: 'revuelta', mundo: { bodaPisistrato: true }, etiqueta: 'histórico' },
      { id: 'ceder', accion: 'Ceder la acrópolis sin pelear (la Montaña manda; tu casa pierde)', coste: {}, ef: { bandos: { montana: 10, llanura: -8, costa: -6 }, ciudad: { concordia: -4 } }, mundo: { porrasAcropolis: 300 }, etiqueta: LJ }
    ] }
  ];
  /* PS2 (propuesta 7): intrigas en las casas. Con los ratos de la estación haces política de casa en casa; cada una con su precio y su riesgo. Licencia de juego en las cifras;
     las bodas y pactos entre casas para repartirse el poder, histórico (Heródoto 1.60–61: Megacles casa a su hija con Pisístrato). */
  const INTRIGA = { favor: 5, cobrar: 10, rumor: 4, riesgo: 0.34, pillado: { concordia: -3, bandos: -2 },
    etiqueta: LJ, fuente: 'Heródoto 1.59–61 (pactos y bodas entre las casas de la Costa y la Montaña); las cifras, licencia de juego' };
  ACCIONES.push(
    { id: 'intriga_favor', lugar: 'casas', texto: 'Hacer un favor a la casa que menos te quiere (te deberá una)', coste: { plata: 6 }, req: 'intriga', mec: 'intriga_favor', etiqueta: LJ },
    { id: 'intriga_cobrar', lugar: 'casas', texto: 'Cobrar un favor que te deben', coste: {}, req: 'cobrar', mec: 'intriga_cobrar', etiqueta: LJ },
    { id: 'intriga_rumor', lugar: 'casas', texto: 'Soltar un rumor contra el bando que más te estorba (1 de 3 veces se descubre)', coste: {}, req: 'intriga', mec: 'intriga_rumor', etiqueta: LJ }
  );
  /* PS3 (propuesta 10): rasgos que nacen de lo que haces. Cada uno se gana una vez por partida, lo lleva el gobernante de ese momento y cambia cómo le votan (voto: puntos de tendencia por bando).
     por = lo que lo ganó, contado en la crónica. Licencia de juego salvo nota. */
  const RASGOS = [
    { id: 'salamina', n: 'Héroe de Salamina', por: 'zarpar a Salamina y ganarla', ef: 'La Asamblea le escucha más', voto: { llanura: 2, costa: 3, montana: 2 }, etiqueta: 'probable', fuente: 'Plutarco, Solón 8–10' },
    { id: 'deudores', n: 'Amigo de los deudores', por: 'quitar las cargas o repartir la tierra', ef: 'La Montaña le sigue; los ricos de la Llanura desconfían', voto: { montana: 3, llanura: -2 }, etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 6, 11–12' },
    { id: 'piadoso', n: 'Piadoso', por: 'hacer tres ofrendas a los dioses', ef: 'Hablar de los dioses convence más', voto: { llanura: 1, costa: 1, montana: 1 }, etiqueta: LJ, fuente: 'Invención del juego' },
    { id: 'mediador', n: 'Mediador', por: 'pactar los diez arcontes o dar ejemplo con tu bolsa', ef: 'Todos los bandos le tienen algo más de fe', voto: { llanura: 2, costa: 2, montana: 2 }, etiqueta: LJ, fuente: 'Aristóteles, Const. Aten. 13 (los diez arcontes); Plutarco, Solón 15' },
    { id: 'confiado', n: 'Confía demasiado', por: 'dar la guardia a Pisístrato', ef: 'Los suyos le ven blando; la Montaña se crece', voto: { llanura: -2, costa: -1, montana: 2 }, etiqueta: LJ, fuente: 'Plutarco, Solón 30 (Solón avisó del engaño)' },
    { id: 'intrigante', n: 'Intrigante', por: 'que se descubriera uno de tus rumores', ef: 'Nadie se fía del todo de él', voto: { llanura: -2, costa: -2, montana: -2 }, etiqueta: LJ, fuente: 'Invención del juego' }
  ];
  const DATOS = { INTRIGA, RASGOS, SECUELAS, VOTO, ARGUMENTOS, ORADORES, MUNDO, SENALES, DILEMAS, SALTOS, NUM_LETRA, FINALES, TRAMAS, EXTRA, DERIVA, CALENDARIO, CIERRE, ESTACION, PERSONAS, NOMBRES, CASAS_INV, CRISIS, ACCIONES, CERRAR, HILOS, VARIANTE, TEXTOS, LEYES, OBRAS, RUTAS, COLONIAS, ISLAS, EXPEDICION: { botin: 25, perdida: 10, prob: 0.5 }, FLOTA: { cadaNaves: 25 }, DESASTRE: { base: 0.15, pocas: 0.2, pobre: 0.2 }, OSTRACISMO: { desdePaso: 9, apoyo: 33 }, JUICIO: { prestamos: 3 }, DEROGA: { concordia: 30, prob: 0.3, probSucesion: 0.5 } };
  if (typeof module !== 'undefined' && module.exports) module.exports = DATOS; else root.POLITEIA_MOTOR_DATOS = DATOS;
})(typeof self !== 'undefined' ? self : this);
