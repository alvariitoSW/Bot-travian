/* AQVILA — PN1 Politeia, motor nuevo: DATOS (sin lógica). Calendario, personas, crisis, acciones, hilos y textos de crónica.
   Cada pieza de época lleva `etiqueta` (histórico | probable | licencia de juego) y `fuente`. Ver gobierno/specs/PL10-PN1.md.
   Provisional: todos los números (costes, efectos, rentas) se ajustan aquí, no en las reglas. */
(function (root) {
  'use strict';
  const SIN_CASA = 'sin casa', LJ = 'licencia de juego', INV = 'Invención del juego (nombre inventado)';

  // 12 estaciones jugadas + cierre en 479. `linea` = lo que cuenta la crónica al llegar. La estación de cada paso es licencia de juego salvo nota.
  const CALENDARIO = [
    { anio: -594, estacion: 'primavera', nombre: 'Arcontado de Solón', crisis: [{ tipo: 'deudas', nivel: 1 }, { tipo: 'deudas', nivel: 1 }, { tipo: 'hambre', nivel: 2 }, { tipo: 'revuelta', nivel: 2 }], etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 5–6; Plutarco, Solón 14–15',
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
    primavera: { grano: -8, plata: 5 }, verano: { grano: -8, plata: 5 },
    otoño: { grano: 16, plata: 6, mala: 0.3, malaGrano: -24 }, invierno: { grano: -12, plata: 5 }
  };

  // Personas. `bando`: llanura | costa | montana | null. `muerteHist`: año histórico si se conoce (null: sin dato, vale el riesgo por edad).
  const PERSONAS = [
    { id: 'solon', nombre: 'Solón', nacio: -634, muerteHist: -558, casa: 'codro', bando: null, real: true, etiqueta: 'histórico', fuente: 'Plutarco, Solón 1, 32; Diógenes Laercio 1.62 (fechas aproximadas)' },
    { id: 'focilo', nombre: 'Fócilo', nacio: -614, muerteHist: null, casa: 'codro', bando: null, real: false, etiqueta: LJ, fuente: INV + '; hijo de Solón, que no consta en las fuentes' },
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
  const NOMBRES = ['Dropides', 'Calias', 'Eumelo', 'Lisias', 'Mnesarco', 'Nicias', 'Aristón', 'Cleóbulo', 'Dinómenes', 'Eurícrates', 'Fedón', 'Glaucón'];
  const CASAS_INV = ['Eumólpidas', 'Fíbalidas', 'Cerícidas', 'Butadas', 'Saminias'];

  // Crisis: lugar donde se atiende, coste y efecto en bandos. `a` es la salida principal; `b` la alternativa.
  // derrota: id de la derrota que nace si llega a nivel 3 sin atender (revuelta: d4 si concordia < 25, si no d3).
  const CRISIS = {
    hambre: { nombre: 'Hambre', derrota: 'd6', etiqueta: LJ, fuente: 'Heródoto 7.147; Aristóteles, Const. Aten. 16 (la escasez de grano era un riesgo real)',
      a: { lugar: 'puerto', texto: 'Comprar grano a los mercaderes del Ponto', coste: { plata: 16 }, ef: { ciudad: { grano: 25 }, bandos: { costa: 4 } } },
      b: { lugar: 'consejo', texto: 'Requisar grano de los graneros nobles', coste: {}, ef: { ciudad: { grano: 15, concordia: -2 }, bandos: { llanura: -8, montana: 5 } } } },
    deudas: { nombre: 'Deudas', derrota: 'd3', etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 2, 5–6; Plutarco, Solón 13–15',
      a: { lugar: 'asamblea', texto: 'Cancelar las deudas ante la asamblea', coste: { plata: 5 }, ef: { ciudad: { concordia: 2 }, bandos: { montana: 10, llanura: -10 } } },
      b: { lugar: 'casas', texto: 'Pactar plazos con los acreedores', coste: { plata: 16 }, ef: { bandos: { costa: 4, montana: 2 } } } },
    guerra: { nombre: 'Guerra', derrota: 'd5', etiqueta: 'histórico', fuente: 'Heródoto 5.74–77, 6.102–117, 8.40–96',
      a: { lugar: 'consejo', texto: 'Armar la leva de los ciudadanos', coste: { plata: 11, grano: 9 }, ef: { bandos: { montana: 5, costa: -3 } } },
      b: { lugar: 'puerto', texto: 'Fletar naves de guerra', coste: { plata: 15 }, ef: { bandos: { costa: 8, montana: -2 } } } },
    revuelta: { nombre: 'Revuelta', derrota: 'd3', etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 13–14; Heródoto 1.59–60',
      a: { lugar: 'asamblea', texto: 'Escuchar a los descontentos en la asamblea', coste: { plata: 5 }, ef: { ciudad: { concordia: 3 }, bandos: { montana: 6, llanura: -6 } } },
      b: { lugar: 'ágora', texto: 'Repartir pan en el ágora', coste: { grano: 12 }, ef: { bandos: { montana: 3 } } } },
    peste: { nombre: 'Peste', derrota: 'd9', etiqueta: LJ, fuente: 'Tucídides 2.47–54 (la peste de 430 sirve de modelo; no consta en estas fechas)',
      a: { lugar: 'santuario', texto: 'Sacrificio por la ciudad en el santuario', coste: { plata: 10 }, ef: { ciudad: { piedad: 15 } } },
      b: { lugar: 'ágora', texto: 'Cerrar el mercado para frenar el contagio', coste: { plata: 7 }, ef: { ciudad: { concordia: -3, piedad: 5 } } } }
  };

  // Acciones sueltas. `req` lo comprueba el motor. `ef`: efecto sobre la ciudad y los bandos.
  const ACCIONES = [
    { id: 'gravar', lugar: 'ágora', texto: 'Gravar el comercio del ágora', coste: {}, ef: { ciudad: { plata: 12 }, bandos: { costa: -5, montana: 2 } } },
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
  const HILOS = [
    { id: 'campesino', persona: 'timon', etiqueta: LJ, fuente: INV, etapas: [
      { paso: 0, texto: 'Timón, un campesino endeudado de la Llanura, te espera a la puerta con sus hijos.' },
      { paso: 8, texto: 'Un nieto de Timón marcha como hoplita hacia Maratón. Su familia no ha olvidado quién canceló las deudas.', siMuerto: 'Un nieto de Timón marcha como hoplita hacia Maratón. Su familia no ha olvidado quién canceló las deudas.' }] },
    { id: 'megacles', persona: 'megacles', etiqueta: 'probable', fuente: 'Heródoto 1.59–61', etapas: [
      { paso: 0, texto: 'Megacles, jefe de la Costa, te mide desde el fondo de la asamblea.' },
      { paso: 3, texto: 'Megacles se alía con Licurgo contra Pisístrato.', siMuerto: 'Los alcmeónidas, sin su viejo jefe Megacles, se alían con Licurgo contra Pisístrato.' }] },
    { id: 'pisistrato', persona: 'pisistrato', etiqueta: 'histórico', fuente: 'Plutarco, Solón 1; Heródoto 1.59–60', etapas: [
      { paso: 0, texto: 'El joven Pisístrato, pariente tuyo, escucha todo lo que dices en la asamblea.' },
      { paso: 3, texto: 'Pisístrato, ya hombre, se muestra herido y pide una guardia al pueblo.', siMuerto: 'Pisístrato ya no está: la Montaña busca un nuevo jefe y otros recuerdan su guardia.' }] }
  ];

  // Textos de crónica. Marcas {n}, {nombre}, {edad}, {tipo} las rellena el motor.
  const TEXTOS = {
    salto: 'Pasan {n} años.',
    muerte: '{nombre} muere a los {edad} años.',
    enferma: '{nombre} cae enfermo.',
    cura: '{nombre} se recupera.',
    sucesion: '{nombre} toma el gobierno de la ciudad.',
    retiro: '{nombre} cede el gobierno y se retira a su casa.',
    avisoSucesion: 'La gente pregunta quién vendrá después de ti.',
    resuelta: 'La crisis de {tipo} queda atrás.',
    aviso3: {
      hambre: 'El hambre es ya extrema: si no se atiende, la ciudad se despoblará.',
      deudas: 'Las deudas son insoportables: si no se atienden, un hombre fuerte tomará el poder.',
      guerra: 'El enemigo está a las puertas: si no se atiende, la ciudad será conquistada.',
      revuelta: 'La revuelta está a punto de estallar: si no se atiende, habrá golpe o guerra civil.',
      peste: 'La peste lo invade todo: si no se atiende, se hablará de castigo divino.'
    },
    derrota: {
      d2: { nombre: 'Asesinato', texto: 'Un bando abandonado por completo te hace asesinar. Tu gobierno termina en sangre.' },
      d3: { nombre: 'Golpe de un tirano', texto: 'Un hombre fuerte aprovecha el desorden y toma la ciudad. Dejas de gobernar.' },
      d4: { nombre: 'Guerra civil', texto: 'Sin concordia, los bandos toman las armas y la ciudad se parte.' },
      d5: { nombre: 'Conquista', texto: 'El enemigo entra en la ciudad. Atenas deja de ser libre.' },
      d6: { nombre: 'Hambre y despoblación', texto: 'Sin grano, las familias se marchan. La ciudad se vacía.' },
      d7: { nombre: 'Bancarrota', texto: 'La ciudad no puede pagar lo que debe. Los acreedores toman el mando.' },
      d9: { nombre: 'Peste y sacrilegio', texto: 'La peste se lleva a la mitad de la gente y se te culpa de haber ofendido a los dioses.' },
      d11: { nombre: 'Casa extinguida', texto: 'No queda quien te suceda. Tu casa se extingue y otra gobernará Atenas.' }
    },
    final: { ciudad_libre: 'Llegas a 479 con la ciudad en pie y libre. Atenas recordará a quienes la gobernaron.' }
  };

  // Deriva por cierre y por salto de años. `apoyo`: hacia donde tira el apoyo de los bandos en cada salto (provisional).
  const DERIVA = { apoyo: 36, piedad: 3, concordiaMal: -8, concordiaBien: 2 };
  // Segunda crisis al azar al llegar a una estación (licencia de juego): probabilidad, tipos y probabilidad de nivel 2.
  const EXTRA = { n: 3, prob: 0.6, alto: 0.5, tipos: ['hambre', 'deudas', 'guerra', 'revuelta', 'peste'] };
  const DATOS = { EXTRA, DERIVA, CALENDARIO, CIERRE, ESTACION, PERSONAS, NOMBRES, CASAS_INV, CRISIS, ACCIONES, CERRAR, HILOS, TEXTOS };
  if (typeof module !== 'undefined' && module.exports) module.exports = DATOS; else root.POLITEIA_MOTOR_DATOS = DATOS;
})(typeof self !== 'undefined' ? self : this);
