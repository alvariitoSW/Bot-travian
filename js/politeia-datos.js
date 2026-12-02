/* AQVILA — PL1/PL2 Politeia: datos del año político (sin lógica). Atenas, 594 a.C.
   Etiquetas: «histórico», «probable», «licencia de juego». Fuentes en cada pieza. Ver gobierno/specs/PL1.md y PL2.md.
   PROVISIONAL (PL2): todos los costes y pesos del duelo (DUELO), la probabilidad de enterarse de un secreto, el reparto de
   veredictos (JUICIO), los cinco jueces por sorteo, las dos personas de tu casa y su labia, y el coste de espiar y de orador. */
(function (root) {
  'use strict';
  const FUENTE_COMARCAS = 'Heródoto 1.59; Aristóteles, Const. Aten. 13 (las tres comarcas son históricas, de algo después)';
  const DATOS = {
    ESTACIONES: ['primavera', 'verano', 'otoño', 'invierno'],
    ACTOS: ['La agenda', 'Las intrigas', 'El debate', 'Las cuentas'],
    CARACTERES: ['ambicioso', 'astuto', 'piadoso', 'rico'],
    // Coste de cada acción del jugador (además de 1 paso). «favor» = 1 punto de trato con la casa a la que se lo pides.
    COSTES: {
      hablar: { fama: 1 }, favor: { favor: 1 }, pagar: { plata: 30 },
      banquete: { plata: 25 }, rumor: { fama: 1 }, enviado: { fama: 1 }, ofrenda: { plata: 20 },
      discurso: { fama: 1 }, convencer: { plata: 20 }, comprar: { plata: 40 },
      pagar_jueces: { plata: 30 }, espiar: { plata: 15 }, orador: { plata: 15 }, preguntar: { plata: 5 }, contraatacar: { plata: 15 },
      // verdad, callar, mentir y negar no cuestan plata ni fama al darlas: su precio está en lo que provocan (ver DUELO y JUICIO)
      verdad: {}, callar: {}, mentir: {}, negar: {},
      dar_cuentas: { fama: 1 }, ceder_cargo: { fama: 1 }, ostracismo: { fama: 1 },
      oraculo: { plata: 10 }, inclinar: { plata: 30 }, huesped: { fama: 1 }, boda: { plata: 30 }, testigo: {}
    },
    ACCIONES: {
      hablar: 'Hablar en el Consejo', favor: 'Pedir un favor', pagar: 'Pagar apoyo',
      banquete: 'Dar un banquete', rumor: 'Soltar un rumor', enviado: 'Mandar un enviado al puerto', ofrenda: 'Hacer una ofrenda en el santuario',
      discurso: 'Dar un discurso', convencer: 'Convencer a una casa', comprar: 'Comprar piedras de voto',
      pagar_jueces: 'Pagar a los jueces', dar_cuentas: 'Dar cuentas', ceder_cargo: 'Ceder el cargo', ostracismo: 'Pedir el ostracismo',
      espiar: 'Espiar a una casa', orador: 'Subir a un orador de tu casa', preguntar: 'Hacer una pregunta', verdad: 'Decir la verdad', callar: 'Callar', mentir: 'Mentir',
      negar: 'Negar los cargos', contraatacar: 'Contraatacar con un secreto del acusador',
      oraculo: 'Consultar el oráculo', inclinar: 'Hacer un regalo al oráculo', huesped: 'Acoger a un huésped', boda: 'Concertar una boda', testigo: 'Llamar a tu huésped como testigo'
    },
    LUGARES: { hablar: 'Consejo', favor: 'Consejo', pagar: 'Consejo', banquete: 'casa', rumor: 'ágora', enviado: 'puerto', ofrenda: 'santuario',
      discurso: 'asamblea', convencer: 'asamblea', comprar: 'asamblea', pagar_jueces: 'tribunal', dar_cuentas: 'tribunal', ceder_cargo: 'tribunal', ostracismo: 'ágora',
      espiar: 'ágora', orador: 'asamblea', preguntar: 'asamblea', verdad: 'asamblea', callar: 'asamblea', mentir: 'asamblea', negar: 'tribunal', contraatacar: 'tribunal',
      oraculo: 'santuario', inclinar: 'santuario', huesped: 'puerto', boda: 'puerto', testigo: 'tribunal' },
    // Acciones que no son de la época tal cual
    // Duelo de preguntas (otoño). Efecto visto desde quien RESPONDE: fama (suya), mio (piedras suyas), suyo (piedras del que pregunta).
    // «pr» = el que pregunta tiene prueba (un secreto o grieta que sabe); «aire» = pregunta sin prueba. «sale» = el secreto sale a la luz.
    DUELO: {
      pr: { verdad: { fama: -1, mio: 0, suyo: 2, sale: true }, callar: { fama: 0, mio: -1, suyo: 0, sale: false }, mentir: { fama: -2, mio: -3, suyo: 1, sale: true } },
      aire: { verdad: { fama: 0, mio: 0, suyo: -1 }, callar: { fama: 0, mio: -1, suyo: 0 }, mentir: { fama: 0, mio: 1, suyo: 0 } },
      // Cómo responde un rival según su carácter: [verdad, callar, mentir]. Con prueba en contra, mentir pesa la mitad.
      pesos: { ambicioso: [0.2, 0.3, 0.5], astuto: [0.1, 0.5, 0.4], piadoso: [0.5, 0.3, 0.2], rico: [0.2, 0.5, 0.3] },
      sinOrador: -1, enterarse: 0.35, enterarseAstuto: 0.65, espiar: 0.65, espiarAstuto: 0.4
    },
    // Tribunal (invierno). La Heliea y la apelación de Solón son históricas; los cinco jueces por sorteo con inclinación, no.
    JUICIO: {
      jueces: 5, nombres: ['Eurímaco', 'Pantacles', 'Nicóstrato', 'Estesíleo', 'Filónides', 'Calias', 'Dexíleo', 'Ctesipo'],
      base: 0.3, porCargo: 0.08, porFuera: 0.12, inclinacion: 0.3, negar: 0.15, negarFuera: 0.05, cuentas: 0.06,
      multa: 40, acusa: { astuto: 0.9, ambicioso: 0.6, piadoso: 0.4, rico: 0.4 },
      etiqueta: 'licencia de juego',
      fuente: 'Heliea y apelación al pueblo: Arist., Const. Aten. 9 (de Solón). Jueces sorteados con inclinación, multa y destierro por sentencia: licencia de juego'
    },
    // PL4 · Santuario. El oráculo es el de Delfos (Solón lo consultó: Plut., Solón 14); mandar a consultarlo desde el santuario de la ciudad es licencia de juego.
    // PROVISIONAL (PL4): 50 % de pista, el texto de cada frase, el regalo (+2 de ventaja y un secreto) y los costes.
    ORACULO: {
      prob: 0.5, etiqueta: 'licencia de juego',
      fuente: 'Oráculo de Delfos: Plutarco, Solón 14 (Solón lo consulta). Que se «mande consultar» desde el santuario de la ciudad: licencia de juego',
      pista: {
        caballo: 'Una sombra vieja duerme bajo el techo del Caballo, y los dioses no la han olvidado.',
        delfin: 'Quien navega con deuda ajena paga cuando menos lo espera.',
        carnero: 'En la casa del monte, la que sabe leer manda más que el que firma.',
        gallo: 'El juramento atado con sangre pesa más que la lanza que lo hizo.'
      },
      sinPista: ['El dios habla de lluvias y de cosechas, y de lo demás calla.', 'Dice: «Mira a tus pies antes de mirar a lo lejos». Nada más.', 'La sacerdotisa murmura palabras que nadie entiende y te despide.']
    },
    // PL4 · Puerto. Huéspedes (proxenía, ya hacia el 600 a.C.: epitafio de Ménecrates, Corcira → «probable»). Polis vecinas en 594 a.C.
    // PROVISIONAL (PL4): el efecto de cada huésped (plata, ventaja, saber) y a quién enfada.
    HUESPED: { etiqueta: 'probable', fuente: 'Proxenía hacia 600 a.C.: epitafio de Ménecrates, Corcira (Tod, GHI 1, siglo VII–VI). Aquí, un huésped por año: licencia de juego' },
    VECINAS: {
      corinto: { nombre: 'Corinto', frase: 'Corinto, la del istmo', efecto: { plata: 30, trato: { delfin: -1 } }, texto: 'Un mercader de Corinto te trae plata y negocios. Al Delfín no le gusta tener un competidor en la costa.',
        etiqueta: 'histórico', fuente: 'Corinto bajo el tirano Periandro (hacia 627–585 a.C.): Heródoto 5.92; Aristóteles, Política 1313a' },
      egina: { nombre: 'Egina', frase: 'Egina, la rival del mar', efecto: { ventaja: 1, trato: { caballo: -1 } }, texto: 'Un hombre de Egina cuenta en tu mesa lo que se dice de Atenas, y la plaza te escucha más. A la casa del Caballo no le hace gracia.',
        etiqueta: 'probable', fuente: 'Egina, potencia naval rival de Atenas (Heródoto 5.82–89, la enemistad es algo posterior); aquí, licencia de juego en 594' },
      megara: { nombre: 'Mégara', frase: 'Mégara, en guerra por Salamina', efecto: { aprende: true, trato: { gallo: -1 } }, texto: 'Un megarense, entre dos guerras, te cuenta cosas de tus rivales. Los hoplitas del Gallo lo miran con rabia.',
        etiqueta: 'histórico', fuente: 'Guerra por Salamina entre Atenas y Mégara: Plutarco, Solón 8–10; Heródoto 1.59' }
    },
    BODA: { etiqueta: 'probable', fuente: 'Bodas entre casas nobles como alianza: Heródoto 6.126–131 (la boda de Agarista, algo posterior); aquí, licencia de juego en 594' },
    TESTIGO: { etiqueta: 'licencia de juego', fuente: 'Un huésped (próxenos) como testigo ante los jueces: licencia de juego; los testigos en juicio, Arist., Const. Aten. 9' },
    // PL4 · Hitos: lo que queda dibujado en la ciudad cuando se aprueba un asunto. «cinta» = el nombre corto de la cinta. Se unen a cada asunto más abajo.
    HITOS: {
      deudas: { cinta: 'Piedras arrancadas', texto: 'Se arrancan las piedras de hipoteca (horoi) de los campos: la tierra vuelve a ser libre.', etiqueta: 'histórico', fuente: 'Solón, fr. 36; Aristóteles, Const. Aten. 12' },
      esclavitud: { cinta: 'Vuelven a casa', texto: 'Vuelven a Atenas los que habían sido vendidos fuera por deudas.', etiqueta: 'histórico', fuente: 'Solón, fr. 36; Aristóteles, Const. Aten. 6' },
      salamina: { cinta: 'Salamina', texto: 'Una columna recuerda la isla de Salamina, recuperada a Mégara.', etiqueta: 'licencia de juego', fuente: 'Plutarco, Solón 8–10: Solón la recupera antes de su arcontado; aquí se levanta en 594' },
      aceite: { cinta: 'Jarras de aceite', texto: 'En el muelle se alinean las jarras de aceite: es lo único que se puede vender fuera.', etiqueta: 'histórico', fuente: 'Plutarco, Solón 24' },
      pozos: { cinta: 'Pozo público', texto: 'Se abre un pozo público: nadie tiene que comprar agua.', etiqueta: 'histórico', fuente: 'Plutarco, Solón 23' },
      censo: { cinta: 'Cuatro clases', texto: 'Una tabla pinta las cuatro clases de ciudadanos, según lo que da su tierra.', etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 7' },
      apelacion: { cinta: 'Tribunal del pueblo', texto: 'Cualquiera puede apelar ante el tribunal del pueblo: se levanta un banco para los jueces.', etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 9' },
      entierros: { cinta: 'Entierros sobrios', texto: 'Una tumba sencilla marca la nueva ley contra el lujo en los entierros.', etiqueta: 'histórico', fuente: 'Plutarco, Solón 21' }
    },
    HISTORIA: { ostracismo: { etiqueta: 'licencia de juego', fuente: 'Lo introduce Clístenes hacia 508 a.C. (Arist., Const. Aten. 22); aquí, adelantado para poder jugar' } },
    polis: {
      atenas: {
        nombre: 'Atenas', anio: -594, etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 5–12 (Solón, arconte en 594/3)',
        // influencia = votos; plata y fama de partida (la semilla varía ±20 % plata e influencia)
        casas: [
          { id: 'caballo', nombre: 'Caballo', emblema: 'Caballo', comarca: 'Llanura', lema: 'La tierra recuerda', grieta: 'una maldición vieja sobre la casa',
            influencia: 4, plata: 110, fama: 4, etiqueta: 'licencia de juego', fuente: 'Inspirada en la maldición de los Alcmeónidas por Cilón (Plutarco, Solón 12; Heródoto 5.71). ' + FUENTE_COMARCAS },
          { id: 'delfin', nombre: 'Delfín', emblema: 'Delfín', comarca: 'Costa', lema: 'El mar no pregunta apellidos', grieta: 'una deuda con acreedores de fuera',
            influencia: 3, plata: 140, fama: 2, etiqueta: 'licencia de juego', fuente: 'Casa de mercaderes de la costa. ' + FUENTE_COMARCAS },
          { id: 'carnero', nombre: 'Carnero', emblema: 'Carnero', comarca: 'Monte', lema: 'Somos más', grieta: 'su jefe no sabe leer, pero su hija sí',
            influencia: 3, plata: 60, fama: 2, etiqueta: 'licencia de juego', fuente: 'Casa de pobres del monte. ' + FUENTE_COMARCAS },
          { id: 'gallo', nombre: 'Gallo', emblema: 'Gallo', comarca: 'Llanura', lema: 'Primero en la fila', grieta: 'un juramento de sangre que no puede romper',
            influencia: 3, plata: 80, fama: 3, etiqueta: 'licencia de juego', fuente: 'Casa de hoplitas. Los hoplitas como clase: Arist., Const. Aten. 7.' },
          { id: 'tuya', nombre: 'Lechuza', emblema: 'Lechuza', comarca: 'Ciudad', lema: 'Ver de noche', grieta: 'tus propios atajos',
            influencia: 3, plata: 120, fama: 4, etiqueta: 'licencia de juego', fuente: 'La casa del jugador.' }
        ],
        personas: [
          { id: 'megacles', nombre: 'Megacles', casa: 'caballo', etiqueta: 'probable', fuente: 'Nombre repetido en la familia alcmeónida (Heródoto 6.125)' },
          { id: 'timonax', nombre: 'Timónax', casa: 'caballo', etiqueta: 'licencia de juego', fuente: 'Inventado' },
          { id: 'hiponico', nombre: 'Hipónico', casa: 'delfin', etiqueta: 'licencia de juego', fuente: 'Inventado' },
          { id: 'nausicrates', nombre: 'Nausícrates', casa: 'delfin', etiqueta: 'licencia de juego', fuente: 'Inventado' },
          { id: 'lico', nombre: 'Lico', casa: 'carnero', etiqueta: 'licencia de juego', fuente: 'Inventado: jefe de la casa' },
          { id: 'clito', nombre: 'Clito', casa: 'carnero', etiqueta: 'licencia de juego', fuente: 'Inventada: la hija que sí sabe leer' },
          { id: 'ariston', nombre: 'Aristón', casa: 'gallo', etiqueta: 'licencia de juego', fuente: 'Inventado' },
          { id: 'eufemo', nombre: 'Eufemo', casa: 'tuya', labia: 2, etiqueta: 'licencia de juego', fuente: 'Inventado: el hijo joven de tu casa, de buena lengua' },
          { id: 'pisandro', nombre: 'Pisandro', casa: 'tuya', labia: 1, etiqueta: 'licencia de juego', fuente: 'Inventado: el tío viejo de tu casa, voz cansada' },
          { id: 'solon', nombre: 'Solón', casa: null, etiqueta: 'histórico', fuente: 'Arconte en 594/3 y árbitro: Aristóteles, Const. Aten. 5–12; Plutarco, Solón' }
        ],
        // pro / contra: casas a favor o en contra. pueblo: lo que quiere el pueblo. Cada resultado perjudica al menos a una casa.
        asuntos: [
          { id: 'deudas', nombre: 'Perdonar las deudas', pista: 3, pro: ['carnero', 'gallo'], contra: ['caballo', 'delfin'], pueblo: 'si',
            efectos: { si: { fama: 1, discordia: -1, trato: { carnero: 1 }, perjudica: ['caballo'] }, no: { discordia: 1, trato: { carnero: -1 }, perjudica: ['carnero'] } },
            etiqueta: 'histórico', fuente: 'Seisáchtheia: Aristóteles, Const. Aten. 6; Plutarco, Solón 15' },
          { id: 'esclavitud', nombre: 'Prohibir la esclavitud por deudas', pista: 3, pro: ['carnero', 'gallo'], contra: ['caballo'], pueblo: 'si',
            efectos: { si: { fama: 1, trato: { carnero: 1, gallo: 1 }, perjudica: ['caballo'] }, no: { discordia: 1, perjudica: ['carnero'] } },
            etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 6; Plutarco, Solón 15' },
          { id: 'salamina', nombre: 'Recuperar Salamina de Mégara', pista: 3, pro: ['gallo', 'caballo'], contra: ['delfin'], pueblo: 'si',
            efectos: { si: { plata: -20, fama: 2, trato: { gallo: 1 }, perjudica: ['delfin'] }, no: { fama: -1, trato: { gallo: -1 }, perjudica: ['gallo'] } },
            etiqueta: 'licencia de juego', fuente: 'Plutarco, Solón 8–10: Solón la recupera antes de su arcontado; aquí se juega en 594' },
          { id: 'aceite', nombre: 'Solo se exporta aceite', pista: 3, pro: ['caballo'], contra: ['delfin', 'carnero'], pueblo: 'no',
            efectos: { si: { plata: 20, trato: { caballo: 1 }, perjudica: ['delfin'] }, no: { trato: { delfin: 1 }, perjudica: ['caballo'] } },
            etiqueta: 'histórico', fuente: 'Plutarco, Solón 24' },
          { id: 'pozos', nombre: 'Pozos públicos y reparto de agua', pista: 3, pro: ['carnero', 'gallo'], contra: ['caballo'], pueblo: 'si',
            efectos: { si: { fama: 1, trato: { carnero: 1 }, perjudica: ['caballo'] }, no: { discordia: 1, perjudica: ['carnero'] } },
            etiqueta: 'histórico', fuente: 'Plutarco, Solón 23' },
          { id: 'censo', nombre: 'Clases por cosecha (censo)', pista: 3, pro: ['caballo', 'delfin'], contra: ['carnero'], pueblo: 'no',
            efectos: { si: { plata: 20, trato: { delfin: 1 }, perjudica: ['carnero'] }, no: { discordia: 1, trato: { carnero: 1 }, perjudica: ['caballo'] } },
            etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 7' },
          { id: 'apelacion', nombre: 'Apelar al tribunal del pueblo', pista: 3, pro: ['carnero', 'delfin'], contra: ['caballo'], pueblo: 'si',
            efectos: { si: { fama: 1, discordia: -1, trato: { carnero: 1 }, perjudica: ['caballo'] }, no: { trato: { caballo: 1 }, perjudica: ['carnero'] } },
            etiqueta: 'histórico', fuente: 'Aristóteles, Const. Aten. 9' },
          { id: 'entierros', nombre: 'Ley contra el lujo en los entierros', pista: 3, pro: ['carnero', 'gallo'], contra: ['caballo', 'delfin'], pueblo: 'si',
            efectos: { si: { plata: -10, fama: 1, trato: { carnero: 1 }, perjudica: ['caballo'] }, no: { plata: 10, perjudica: ['carnero'] } },
            etiqueta: 'histórico', fuente: 'Plutarco, Solón 21' }
        ]
      }
    }
  };
  // ---- PL7a · modo «Una época»: Atenas de Solón, 594–589 a.C. Todo número es PROVISIONAL (licencia de juego) salvo los que llevan fuente. ----
  const LJ = 'licencia de juego';
  DATOS.TIERRAS = [
    { id: 'corinto', nombre: 'Corinto', etiqueta: 'histórico', fuente: 'Ciudad vecina y rival comercial de Atenas; Heródoto 5.92' },
    { id: 'egina', nombre: 'Egina', etiqueta: 'histórico', fuente: 'Isla rival marítima de Atenas; Heródoto 5.81–89' },
    { id: 'megara', nombre: 'Mégara', etiqueta: 'histórico', fuente: 'Disputa Salamina con Atenas; Plutarco, Solón 8–10' },
    { id: 'egipto', nombre: 'Egipto', etiqueta: 'probable', fuente: 'Solón viaja a Egipto y compra grano en el exterior; Heródoto 1.30; Plutarco, Solón 2, 26' },
    { id: 'esparta', nombre: 'Esparta', etiqueta: 'probable', fuente: 'Esparta como árbitro de Salamina: Plutarco, Solón 10' }
  ];
  // Remedios. c = coste en plata (0–3). crisis = cuánta fuerza quita a cada crisis. Resto de campos: efectos que lee politeia.js.
  DATOS.REMEDIOS = {
    grano: { nombre: 'Repartir grano', c: 2, crisis: { hambre: 3, peste: 1, deudas: 1 }, bonPaz: 1, pueblo: 1, da: 'El pueblo come y se calma', molesta: 'a nadie', etiqueta: LJ, fuente: 'Solón compra grano fuera: Plutarco, Solón 22 (prohibe exportar todo salvo aceite)' },
    obras: { nombre: 'Obras públicas', c: 3, crisis: { deudas: 1 }, bonPaz: 2, bonCrisis: 1, hito: true, da: 'Trabajo para los pobres y un edificio para la ciudad', molesta: 'a quien las paga', etiqueta: LJ, fuente: 'Obras públicas del s. VI (fuente de Teágenes en Mégara, Pisístrato en Atenas): Pausanias 1.40; Const. Aten. 16' },
    fiesta: { nombre: 'Fiesta y sacrificio', c: 1, crisis: { peste: 1, bandos: 1 }, pueblo: 1, bonPaz: 1, da: 'Los dioses y el pueblo, contentos', molesta: 'a nadie', etiqueta: 'probable', fuente: 'Fiestas cívicas atenienses: Plutarco, Solón 21; las Panateneas son de 566, por licencia de juego aquí' },
    tratado: { nombre: 'Tratado con una tierra', c: 1, crisis: { guerra: 2, hambre: 1 }, lazos: 2, bonPaz: 1, da: 'Un lazo con otra tierra', molesta: 'a sus rivales', etiqueta: 'probable', fuente: 'Esparta de árbitro: Plutarco, Solón 10; Egipto y el grano: Heródoto 1.30' },
    leva: { nombre: 'Leva de hoplitas', c: 2, crisis: { guerra: 3 }, battle: 2, gallo: 1, una: true, da: 'Hombres armados para Salamina', molesta: 'al campo, que pierde brazos', etiqueta: 'probable', fuente: 'Ejército cívico de hoplitas: Plutarco, Solón 8–9' },
    arbitraje: { nombre: 'Arbitraje entre casas', c: 0, crisis: { deudas: 2, bandos: 2 }, casas: true, da: 'Una casa gana y otra cede', molesta: 'a la casa más contenta', etiqueta: 'histórico', fuente: 'Solón de árbitro y reconciliador: Const. Aten. 5; Plutarco, Solón 14' },
    purificacion: { nombre: 'Purificación', c: 1, crisis: { peste: 3 }, pueblo: -1, da: 'Epiménides limpia la ciudad del miasma', molesta: 'al pueblo, que paga los ritos', etiqueta: 'probable', fuente: 'Epiménides de Creta purifica Atenas: Plutarco, Solón 12; Const. Aten. 1 (fecha: licencia)' },
    banquete: { nombre: 'Banquete a una casa', c: 1, soloTu: true, tratoObj: 1, da: 'Una casa te debe una cena', molesta: 'a las demás, que miran', etiqueta: LJ, fuente: 'Banquetes (sisitia/symposion) como política aristocrática; Plutarco, Solón 7' },
    guardia: { nombre: 'Tomar guardia', c: 0, una: true, concordia: 2, tratoTodas: -1, da: 'Hombres armados a tu lado: orden hoy, rencor mañana', molesta: 'a todas las casas', etiqueta: 'histórico', fuente: 'Pisístrato pide guardia en 561: Heródoto 1.59; Const. Aten. 14 (aquí adelantado: licencia)' },
    ley: { nombre: 'Proponer la ley de Solón', c: 0, soloLluvias: true, deudas: 3, concordia: 2, caballo: -2, da: 'La seisáchtheia: sacudir las cargas', molesta: 'a los acreedores (Caballo)', etiqueta: 'histórico', fuente: 'Const. Aten. 6, 10–12; Plutarco, Solón 15–16' }
  };
  // Sucesos: crisis o paz. Cada uno trae su historia.
  DATOS.EPOCAS = {
    solon: {
      id: 'solon', nombre: 'Atenas de Solón', desde: 594, hasta: 589, turnos: 10, pasos: 3, etiqueta: 'histórico', fuente: 'Const. Aten. 5–13; Plutarco, Solón',
      sucesos: {
        paz: { g: 'm', apreto: '', crece: '', nombre: 'Un respiro', texto: 'La ciudad respira. Es tiempo de crecer.', etiqueta: LJ, fuente: 'Pausa entre crisis: licencia de juego' },
        deudas: { g: 'f', pl: true, apreto: 'Las deudas apretaron', crece: 'las deudas crecieran', nombre: 'Las deudas', texto: 'Los pobres venden a sus hijos y sus campos por deudas.', etiqueta: 'histórico', fuente: 'Const. Aten. 2, 5–6; Plutarco, Solón 13–15' },
        hambre: { g: 'f', apreto: 'La mala cosecha apretó', crece: 'el hambre creciera', nombre: 'Mala cosecha', texto: 'El grano no llega y el pan sube.', etiqueta: LJ, fuente: 'Atica pobre en trigo: Plutarco, Solón 22 (fecha: licencia)' },
        guerra: { g: 'f', apreto: 'Salamina apretó', crece: 'la guerra creciera', nombre: 'Salamina', texto: 'Mégara tiene la isla de Salamina. Hay que recuperarla.', etiqueta: 'probable', fuente: 'Plutarco, Solón 8–10 (fecha: licencia de juego)' },
        peste: { g: 'm', apreto: 'El miasma apretó', crece: 'el miasma creciera', nombre: 'El miasma', texto: 'La ciudad está manchada. Epiménides de Creta puede purificarla.', etiqueta: 'probable', fuente: 'Plutarco, Solón 12 (fecha: licencia de juego)' },
        bandos: { g: 'm', pl: true, apreto: 'Los tres bandos apretaron', crece: 'los bandos crecieran', nombre: 'Los tres bandos', texto: 'Llanura, Costa y Monte se disputan la ciudad. Sin arconte.', etiqueta: 'histórico', fuente: 'Const. Aten. 13' }
      },
      batallas: { salamina: { nombre: 'Salamina', rival: 7, etiqueta: 'probable', fuente: 'Plutarco, Solón 8–10. Solón y su poema; Pisístrato o Solón, según la fuente; fecha: licencia de juego',
        textoGana: 'Salamina es ateniense. Solón recita su poema y los hoplitas cruzan de noche.', textoPierde: 'Mégara resiste en Salamina. Atenas vuelve herida y dividida.' } },
      casas: { caballo: { deseos: ['banquete', 'nopagar'], rica: true }, delfin: { deseos: ['tratado', 'obras'], rica: true }, carnero: { deseos: ['arbitraje', 'grano', 'ley'], rica: false }, gallo: { deseos: ['leva', 'fiesta'], rica: true } },
      // PL8a: qué se vota en la asamblea de cada medio año (un asunto de polis.atenas.asuntos); en paz, uno de la lista
      asuntoDe: { deudas: 'deudas', hambre: 'pozos', guerra: 'salamina', peste: 'entierros', bandos: 'apelacion', paz: ['esclavitud', 'aceite', 'censo'] },
      // PL8a: conversaciones con el jefe de cada casa (frases cortas, ≤ 70 caracteres). Licencia de juego: los jefes son inventados salvo Megacles (probable).
      dialogo: {
        etiqueta: LJ, fuente: 'Diálogos inventados para jugar; las casas y sus jefes: ver polis.atenas.personas',
        jefes: { caballo: 'Megacles', delfin: 'Hipónico', carnero: 'Lico', gallo: 'Aristón' },
        pide: { banquete: 'Hace tiempo que nadie nos invita a cenar.', nopagar: 'Que no nos toquen más la bolsa este año.', tratado: 'Sin amigos en otros puertos, mis barcos se pudren.',
          obras: 'Mis muelles necesitan obras. ¿Las harás?', arbitraje: 'Tengo un pleito viejo. Un juez justo me vendría bien.', grano: 'En el monte no hay pan. Que llegue grano.',
          ley: 'Queremos una ley que nos saque de la deuda.', leva: 'Si hay guerra, que se arme a los hoplitas.', fiesta: 'Un sacrificio y una fiesta, y mis hombres cantan.' },
        prometo: { banquete: 'Prometo una cena en tu casa.', nopagar: 'Prometo no hacerte pagar.', tratado: 'Prometo un tratado con otro puerto.', obras: 'Prometo obras en tu muelle.',
          arbitraje: 'Prometo juzgar tu pleito.', grano: 'Prometo grano para el monte.', ley: 'Prometo apoyar la ley de las deudas.', leva: 'Prometo armar a los hoplitas.', fiesta: 'Prometo una fiesta con sacrificio.' },
        recuerda: { rota: 'Me prometiste y no cumpliste. Lo recuerdo.', mal: 'No olvido lo que nos hiciste. Habla poco.', bien: 'Cumpliste lo dicho. Eso se agradece.', prometido: 'lo prometido es deuda' },
        banquete: 'Brindemos: una cena a mi costa (1 plata).', hoyNo: 'Hoy no. Otro día hablamos.'
      },
      // números provisionales (licencia de juego)
      P: { leyFuerza: 2, leyConcordia: 0, grieta: 2, plata0: 5, ingreso: 1, leyVotos: 4, destierroPueblo: 2, concordia0: 6, pueblo0: 5, bonanzaOro: 6, lazosOro: 7, rivalGuerra: 7, baseBatalla: 2 }
    }
  };
  DATOS.FINALES = {
    guerra_civil: { nombre: 'Guerra civil', malo: true, texto: 'Las casas se matan en las calles. Atenas arde por dentro.', etiqueta: 'probable', fuente: 'Tucídides 3.81–84 (Corcira), como modelo de stasis' },
    destierro: { nombre: 'Destierro', malo: true, texto: 'El pueblo se vuelve contra ti y te manda al exilio.', etiqueta: LJ, fuente: 'El ostracismo es de ~488: Const. Aten. 22. En 594 es destierro, licencia de juego' },
    tirano: { nombre: 'Matan al tirano', malo: true, texto: 'Tomaste guardia y las casas te cercaron. Un puñal acaba contigo.', etiqueta: 'probable', fuente: 'Tucídides 6.54–59 (Hiparco y los tiranicidas); Heródoto 1.59' },
    polis_cae: { nombre: 'La polis cae', malo: true, texto: 'Perdida la guerra y rota la concordia, Mégara y el hambre se llevan la ciudad.', etiqueta: 'probable', fuente: 'Tucídides 3.27–50 (la suerte de Mitilene), como modelo' },
    legislador: { nombre: 'El legislador se marcha', bueno: true, texto: 'Con la ley dada, te marchas diez años: que la ciudad la pruebe sin ti.', etiqueta: 'histórico', fuente: 'Const. Aten. 11; Heródoto 1.29' },
    oro: { nombre: 'Edad de oro', bueno: true, texto: 'Bonanza y amigos en todos los puertos: Atenas brilla.', etiqueta: LJ, fuente: 'Licencia de juego (la prosperidad se asocia a Solón: Plutarco, Solón 22–24)' },
    paz_honrosa: { nombre: 'Paz honrosa', bueno: true, texto: 'Esparta fue árbitro y la guerra acabó sin deshonra.', etiqueta: 'probable', fuente: 'Plutarco, Solón 10 (arbitraje de Esparta)' },
    aguantas: { nombre: 'Aguantas la época', texto: 'Cinco años duros; la ciudad sigue en pie.', etiqueta: LJ, fuente: 'Final neutro: licencia de juego' }
  };
  for (const pl of Object.keys(DATOS.polis)) for (const a of DATOS.polis[pl].asuntos) if (DATOS.HITOS[a.id]) a.hito = DATOS.HITOS[a.id];
  if (typeof module !== 'undefined') module.exports = DATOS; else root.POLITEIA_DATOS = DATOS;
})(typeof self !== 'undefined' ? self : globalThis);
