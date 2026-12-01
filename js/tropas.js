/* AQVILA — CG9: los 12 datos de cada tropa, por pueblo y por veteranía. Solo lógica: corre en Node y en el navegador.
   Todos los NÚMEROS son licencia de juego (las fuentes dan el equipo, no las cifras). Citas y textos «lleva» según gobierno/historia/CG9-fuentes.md (cotejado = leído en el pasaje; probable = no). */
(function (root) {
  'use strict';

  /* DU0a: cada tropa sale de piezas. RAMA = cómo lucha (base de los 11 campos). PESO = cuánto hierro lleva: suma o resta
     sobre la rama (armadura, escudo, velocidad, cansancio y algo de vida). Las cifras salen de ajustar a las de CG9 (24/11);
     todas son licencia de juego. Cifras de una tropa curtida = RAMA + PESO + su retoque. */
  const RAMA = {
    espada: { acierto: 9, dano: 9, perfora: 1, carga: 4, vida: 10, armadura: 4, escudo: 8, defensa: 9, moral: 60, resistencia: 60, velocidad: 1.6 },
    lanza: { acierto: 9, dano: 9, perfora: 2, carga: 3, vida: 10, armadura: 5, escudo: 8, defensa: 13, moral: 65, resistencia: 71, velocidad: 1.5 },
    pica: { acierto: 8, dano: 9, perfora: 3, carga: 3, vida: 10, armadura: 3, escudo: 2, defensa: 15, moral: 65, resistencia: 81, velocidad: 1.4 },
    tiro: { acierto: 9, dano: 7, perfora: 2, carga: 5, vida: 10, armadura: 4, escudo: 6, defensa: 7, moral: 53, resistencia: 55, velocidad: 1.7 },
    caballeria: { acierto: 11, dano: 10, perfora: 2, carga: 14, vida: 14, armadura: 4, escudo: 5, defensa: 9, moral: 65, resistencia: 70, velocidad: 3.6 },
    elefante: { acierto: 7, dano: 11, perfora: 3, carga: 28, vida: 90, armadura: 3, escudo: 0, defensa: 1, moral: 44, resistencia: 6, velocidad: 2.3 },
    heroe: { acierto: 16, dano: 13, perfora: 2, carga: 9, vida: 20, armadura: 6, escudo: 6, defensa: 14, moral: 90, resistencia: 86, velocidad: 3.3 }
  };
  const PESO = {
    muy_ligera: { acierto: -3, dano: -4, perfora: -1, carga: -3, vida: -1, armadura: -3, escudo: -3, defensa: -1, moral: -8, resistencia: 5, velocidad: 0.3 },
    ligera: { acierto: -3, dano: -2, perfora: -1, carga: -2, vida: 0, armadura: -3, escudo: -3, defensa: -2, moral: -10, resistencia: -5, velocidad: 0.1 },
    media: { acierto: 0, dano: 0, perfora: 0, carga: 0, vida: 0, armadura: 0, escudo: 0, defensa: 0, moral: 0, resistencia: 0, velocidad: 0 },
    pesada: { acierto: 1, dano: 1, perfora: 0, carga: 1, vida: 0, armadura: 2, escudo: 0, defensa: 2, moral: 10, resistencia: 4, velocidad: -0.1 },
    muy_pesada: { acierto: 3, dano: 3, perfora: 1, carga: 0, vida: 0, armadura: 3, escudo: 0, defensa: 5, moral: 6, resistencia: 19, velocidad: -0.2 }
  };
  const NUM = ['acierto', 'dano', 'perfora', 'carga', 'vida', 'armadura', 'escudo', 'defensa', 'moral', 'resistencia', 'velocidad'];

  /* Atajo para escribir una tropa: rama, peso, calidad (nivel al reclutarla), origen, retoque; luego tiro y extras. */
  const T = (rama, peso, calidad, origen, retoque, tiro, ex) => {
    const r = { rama, peso, calidad, origen, retoque, tiro: tiro || null };
    for (const k of NUM) r[k] = Math.round((RAMA[rama][k] + PESO[peso][k] + (retoque[k] || 0)) * 10) / 10;
    return Object.assign(r, ex || {});
  };
  /* DU1: munición por arma en proporción 7 / 25 / 15 (jabalina / honda / arco), la de Rome II (estudio IR1 §3): licencia de juego.
     Vélites con 7 jabalinas: Livio 26.4 («siete jabalinas»). La jabalina pega casi como la espada (8 frente a 9): pocas y fuertes. */
  const jab = { arma: 'jabalina', alc: 30, dano: 8, perfora: 2, mun: 7 };

  const DATOS = {
    hastati: T('espada', 'media', 'curtido', 'ciudadano', {}, null, {
      arroja: { dano: 6, perfora: 7, alc: 14 },
      lleva: 'Lleva scutum, espada hispana, dos pila, casco de bronce con plumas y greba; pectoral de bronce, o cota de malla si es rico.',
      fuente: 'Polibio 6.22-23 (cotejado); 6.21 (hastati jóvenes).',
      licencia: 'Todas las cifras. La edad por línea es histórica; los grados de veteranía, no. Que el pilum atraviese escudos: probable (César, BG 1.25, fuera de época).' }),
    velites: T('tiro', 'muy_ligera', 'novato', 'ciudadano', { dano: 2, resistencia: -5 }, jab, {
      contra: { ele: 1.5 },
      lleva: 'Lleva espada, jabalinas ligeras y parma redonda de tres pies; casco sencillo, a veces con piel de lobo. Sin coraza.',
      fuente: 'Polibio 6.22 (cotejado): sin coraza.',
      licencia: 'Cifras; el bono contra elefantes (Polibio 15.12 los muestra hostigándolos) es una simplificación.' }),
    principes: T('espada', 'pesada', 'veterano', 'ciudadano', { acierto: 1, resistencia: 1 }, null, {
      arroja: { dano: 6, perfora: 8, alc: 14 },
      lleva: 'Lleva lo mismo que los hastati: scutum, espada hispana, dos pila, casco de bronce, greba y pectoral o cota de malla.',
      fuente: 'Polibio 6.23 (cotejado); 6.21 (edad intermedia).',
      licencia: 'Todas las cifras.' }),
    triarii: T('lanza', 'pesada', 'elite', 'ciudadano', { moral: 10 }, null, {
      contra: { cab: 1.5 },
      lleva: 'Lleva scutum, espada hispana y lanza larga en vez de pila; casco de bronce, greba y pectoral o cota de malla.',
      fuente: 'Polibio 6.23 (cotejado); Livio 8.8.',
      licencia: 'Cifras y el bono contra caballería (la lanza larga es histórica; el 1,5 no).' }),
    equites: T('caballeria', 'media', 'curtido', 'ciudadano', {}, null, {
      lleva: 'Lleva coraza, escudo redondo y lanza con contera, a la griega; antes iban sin coraza. Sin estribos.',
      fuente: 'Polibio 6.25 (cotejado).',
      licencia: 'Todas las cifras.' }),
    vigiles: T('espada', 'ligera', 'novato', 'ciudadano', { velocidad: -0.2 }, null, {
      lleva: 'Lleva garrote o lanza corta, escudo pequeño y casco sencillo; sin coraza. Ronda de noche y apaga fuegos.',
      fuente: 'Livio 39.14 (guardias nocturnas, 186 a.C.). Los vigiles reales son de Augusto: licencia de juego.',
      licencia: 'Toda la tropa y las cifras: es licencia de juego.' }),
    milicia: T('espada', 'ligera', 'novato', 'ciudadano', { defensa: -2, moral: -10, resistencia: -5, velocidad: -0.2 }, null, {
      lleva: 'Lleva lo que puede pagar: lanza o jabalinas, escudo de su ciudad y casco si hay dinero. Casi nunca coraza.',
      fuente: 'Sin fuente concreta (leva ciudadana): licencia de juego.',
      licencia: 'Toda la tropa y las cifras.' }),
    hoplitas: T('lanza', 'media', 'curtido', 'ciudadano', {}, null, {
      contra: { cab: 1.5 },
      lleva: 'Lleva escudo redondo grande, lanza larga y espada corta; casco de bronce y coraza de lino o de bronce.',
      fuente: 'Plutarco, Filopemén 9 (solo escudos y lanzas aqueas); Connolly 1998: probable.',
      licencia: 'Cifras; el bono contra caballería.' }),
    falange: T('pica', 'pesada', 'curtido', 'ciudadano', {}, null, {
      contra: { cab: 1.5 },
      lleva: 'Lleva sarisa de 14 codos (unos 6 m) a dos manos y escudo pequeño colgado; casco y, solo algunos, coraza ligera.',
      fuente: 'Polibio 18.29 (sarisa, cotejado); escudo y coraza: Connolly 1998, probable.',
      licencia: 'Cifras; la ventaja de formación la da el simulador.' }),
    peltastas: T('tiro', 'ligera', 'curtido', 'ciudadano', { resistencia: 5, velocidad: 0.2 }, jab, {
      lleva: 'Lleva jabalinas, espada y escudo ligero (oval o en media luna); casco sencillo y sin coraza.',
      fuente: 'Sekunda 1996; Livio 44.41 (caetrati, cotejado). El nombre es licencia de juego.',
      licencia: 'Todas las cifras.' }),
    honderos: T('tiro', 'muy_ligera', 'curtido', 'ciudadano', { acierto: -2, perfora: 2, escudo: -3 }, { arma: 'honda', alc: 60, dano: 2, perfora: 1, mun: 25 }, {
      lleva: 'Lleva tres hondas (en la cabeza, a la cintura y en la mano) y tira piedras grandes. Sin escudo ni armadura.',
      fuente: 'Diodoro 5.18; Livio 28.37 (cotejados).',
      licencia: 'Cifras de alcance, daño y munición.' }),
    libios: T('espada', 'pesada', 'curtido', 'aliado', { moral: -10, resistencia: 21 }, null, {
      lleva: 'Lleva equipo romano tomado al enemigo desde 217 a.C.: scutum, espada, casco y pectoral o cota. Antes, lanza y escudo.',
      fuente: 'Polibio 3.87, 3.114; Livio 22.46 (cotejados). Lo de «antes»: probable.',
      licencia: 'Todas las cifras.' }),
    iberos: T('espada', 'media', 'curtido', 'aliado', { acierto: 2, armadura: -2, escudo: -4 }, null, {
      arroja: { dano: 4, perfora: 6, alc: 14 },
      lleva: 'Lleva escudo largo o caetra pequeña, espada de punta y filo, jabalina toda de hierro y túnica de lino con borde púrpura.',
      fuente: 'Polibio 3.114 (cotejado); Diodoro 5.33 «espada de dos filos y puñal», 5.34 (extracto).',
      licencia: 'Cifras.' }),
    galos: T('espada', 'ligera', 'curtido', 'aliado', { acierto: 7, dano: 7, carga: 4, resistencia: -25 }, null, {
      lleva: 'Lleva espada larga que solo corta y escudo largo; calzas y capa, o desnudo como los gesatos. Casi nunca coraza.',
      fuente: 'Polibio 2.28-30 (cotejado), 2.33 (extracto), 3.114 (cotejado).',
      licencia: 'Todas las cifras, incluida la poca resistencia.' }),
    sagrada: T('espada', 'muy_pesada', 'elite', 'ciudadano', { moral: 24 }, null, {
      lleva: 'Lleva escudo redondo grande, lanza, casco y coraza: equipo caro de ciudadanos ricos de Cartago.',
      fuente: 'Diodoro 16.80 (ciudadanos ricos; el equipo no lo detalla): probable. La tropa en 280-146 es licencia.',
      licencia: 'El cuerpo en 280-146 a.C. y todas las cifras: licencia de juego.' }),
    jinetes: T('caballeria', 'ligera', 'curtido', 'aliado', { escudo: 2, velocidad: -0.3 }, null, {
      lleva: 'Lleva lanza, jabalinas o espada, escudo redondo y casco; coraza según su pueblo y su riqueza.',
      fuente: 'Ninguna concreta: licencia de juego.',
      licencia: 'Toda la tropa y las cifras.' }),
    numidas: T('caballeria', 'muy_ligera', 'curtido', 'aliado', {}, jab, {
      lleva: 'Lleva un haz de jabalinas y escudo redondo pequeño; monta sin silla ni freno. Sin armadura.',
      fuente: 'Livio 35.11 (cotejado); el escudo: Connolly 1998, probable.',
      licencia: 'Cifras.' }),
    tesalios: T('caballeria', 'pesada', 'curtido', 'aliado', { resistencia: -4 }, null, {
      lleva: 'Lleva lanza larga de caballería, espada, casco y coraza; sin escudo, a la manera macedonia.',
      fuente: 'Plutarco, Pirro 17.3 (solo la carga, cotejado); equipo: Connolly 1998, probable.',
      licencia: 'Cifras.' }),
    elefantes: T('elefante', 'muy_pesada', 'curtido', 'ciudadano', {}, null, {
      lleva: 'Lleva conductor y, a veces, torre con tiradores. Pirro, elefantes indios; Cartago, africanos más pequeños.',
      fuente: 'Plutarco, Pirro 15-17, 21; Polibio 5.84 (cotejados). La torre en Cartago, discutida.',
      licencia: 'Todas las cifras (masa, vida y carga incluidas).' }),
    general: T('heroe', 'pesada', 'elite', 'ciudadano', {}, null, {
      lleva: 'Un mismo modelo para todos los generales: caballo, coraza y escolta.',
      fuente: 'Genérica.',
      licencia: 'Toda la tropa y las cifras.' }),

    /* DU0b: tropas de la polis griega. Fuentes y dictámenes en gobierno/historia/DU0b-tropas-grecia.md. figura = tropa vieja que presta su modelo. */
    tureoforos: T('espada', 'media', 'curtido', 'ciudadano', {}, null, {
      arroja: { dano: 4, perfora: 5, alc: 14 }, figura: 'hastati', dictamen: 'probable',
      lleva: 'Lleva escudo oval (thureos), lanza, jabalinas y espada; casco y sin coraza.',
      fuente: 'Plutarco, Filopemén 9.1 (cotejado): escudo ligero y estrecho, lanzas cortas. El nombre: Sekunda 2001.',
      licencia: 'Todas las cifras.' }),
    toracitas: T('espada', 'pesada', 'veterano', 'ciudadano', {}, null, {
      arroja: { dano: 4, perfora: 5, alc: 14 }, figura: 'principes', dictamen: 'probable',
      lleva: 'Lleva lo del tureóforo y además coraza: escudo oval, lanza, jabalinas, espada y casco.',
      fuente: 'Polibio 10.29.6 (cotejado): tropa ligera con coraza y escudo (209 a.C.).',
      licencia: 'Cifras. Que la coraza sea cota de malla: licencia de juego.' }),
    escogidos: T('lanza', 'pesada', 'veterano', 'ciudadano', {}, null, {
      contra: { cab: 1.5 }, figura: 'hoplitas', dictamen: 'historico',
      lleva: 'Ciudadanos escogidos y mejor armados: escudo redondo, lanza larga, casco, coraza y grebas.',
      fuente: 'Polibio 2.65.3 y 5.91.6-7 (cotejados): 3.000 infantes escogidos aqueos. El equipo: probable.',
      licencia: 'Cifras y el bono contra caballería.' }),
    falangitas: T('pica', 'pesada', 'curtido', 'ciudadano', { moral: -5 }, null, {
      contra: { cab: 1.5 }, figura: 'falange', dictamen: 'historico',
      lleva: 'Lleva sarisa larga a dos manos, escudo pesado, casco, coraza y grebas, como la falange macedonia.',
      fuente: 'Plutarco, Filopemén 9.2 (cotejado): Filopemén arma a los aqueos con pica larga y escudo pesado. Polibio 18.29.',
      licencia: 'Cifras; algo menos de moral que la falange de un rey (milicia ciudadana).' }),
    jabalineros: T('tiro', 'muy_ligera', 'novato', 'ciudadano', { dano: 2, resistencia: -5 }, jab, {
      figura: 'velites', dictamen: 'probable',
      lleva: 'Lleva un haz de jabalinas y escudo pequeño o ninguno; sin coraza.',
      fuente: 'Polibio 10.29.5; Livio 37.41 (cotejados): tiradores de jabalina.',
      licencia: 'Cifras (las del vélite).' }),
    honderos_rodios: T('tiro', 'muy_ligera', 'curtido', 'ciudadano', { perfora: 2, escudo: -3 }, { arma: 'honda', alc: 60, dano: 2, perfora: 1, mun: 25 }, {
      figura: 'honderos', dictamen: 'licencia de juego',
      lleva: 'Lleva honda y bolsa de piedras redondas; sin escudo ni coraza. Tira lejos y con tino.',
      fuente: 'Livio 38.29 (cotejado): honderos de Egio, Patras y Dime, mejores que los baleares (189 a.C.). Rodios: Jenofonte, 401 a.C.',
      licencia: 'El nombre «rodios» (de 401 a.C.; propuesto «aqueos») y las cifras.' }),
    arqueros_cretenses: T('tiro', 'ligera', 'curtido', 'aliado', {}, { arma: 'arco', alc: 55, dano: 3, perfora: 2, mun: 15 }, {
      figura: 'honderos', dictamen: 'historico',
      lleva: 'Lleva arco, escudo pequeño y espada; sin coraza. Buenos en emboscada, flojos en el choque.',
      fuente: 'Polibio 4.8.12; Livio 37.41 (cotejados): arqueros cretenses, también a sueldo.',
      licencia: 'Cifras de alcance, daño y munición.' }),
    tarentinos: T('caballeria', 'muy_ligera', 'curtido', 'aliado', {}, jab, {
      figura: 'numidas', dictamen: 'historico',
      lleva: 'Jinete ligero con jabalinas y escudo pequeño; sin coraza. A menudo a sueldo, sea o no de Tarento.',
      fuente: 'Polibio 11.12-13 (Mantinea, 207 a.C.), 4.77.7 (cotejados). El equipo: Connolly 1998, probable.',
      licencia: 'Cifras.' }),
    jinetes_polis: T('caballeria', 'ligera', 'curtido', 'ciudadano', { escudo: 2, velocidad: -0.3 }, null, {
      figura: 'jinetes', dictamen: 'probable',
      lleva: 'Lleva lanza, escudo redondo y casco; coraza si es rico.',
      fuente: 'Polibio 2.65.3 y 5.91.6 (cotejados): 300 jinetes aqueos.',
      licencia: 'Cifras (las del jinete aliado).' }),
    estratego: T('heroe', 'pesada', 'elite', 'ciudadano', {}, null, {
      figura: 'general', dictamen: 'historico',
      lleva: 'General elegido cada año por la Liga: a caballo, con coraza y escolta.',
      fuente: 'Polibio 2.43.1-2 (cotejado): la Liga Aquea pasa a un solo estratego (255 a.C.).',
      licencia: 'Las cifras (las del general).' })
  };

  /* DU0b: la polis griega. inicio = con las que se empieza; investiga = cada investigación y las tropas que abre.
     El estratego viene con la polis (no se investiga). Pasa a D.SABER en la sesión de paso (data.js es común). */
  const GRECIA = {
    inicio: ['hoplitas', 'jabalineros', 'jinetes_polis'],
    conPolis: ['estratego'],
    investiga: {
      hondayarco: { n: 'Honda y arco', abre: ['honderos_rodios', 'arqueros_cretenses'], pide: [], fuente: 'Livio 38.29; Polibio 4.55.5, 4.61.2 (cotejados).', dictamen: 'probable' },
      tropaligera: { n: 'Tropa ligera', abre: ['peltastas'], pide: [], fuente: 'Polibio 4.64.6 (cotejado). Como investigación: licencia de juego.', dictamen: 'licencia de juego' },
      escudooval: { n: 'Escudo oval', abre: ['tureoforos'], pide: [], fuente: 'Plutarco, Filopemén 9.1 (cotejado); Sekunda 2001.', dictamen: 'probable' },
      cotamalla: { n: 'Cota de malla', abre: ['toracitas'], pide: ['escudooval'], fuente: 'Polibio 10.29.6 (cotejado): dice coraza, no malla.', dictamen: 'licencia de juego' },
      sarisa: { n: 'Sarisa', abre: ['falangitas'], pide: [], fuente: 'Plutarco, Filopemén 9.2 (cotejado).', dictamen: 'historico' },
      escogidos: { n: 'Cuerpo de escogidos', abre: ['escogidos'], pide: [], fuente: 'Polibio 2.65.3, 5.91.6 (cotejados).', dictamen: 'historico' },
      montatarentina: { n: 'Monta tarentina', abre: ['tarentinos'], pide: [], fuente: 'Polibio 11.12 (cotejado).', dictamen: 'probable' },
      alianzatesalia: { n: 'Alianza tesalia', abre: ['tesalios'], pide: [], fuente: 'Livio 33.14 (cotejado): tesalios con Macedonia.', dictamen: 'licencia de juego' },
      elefantesoriente: { n: 'Elefantes de Oriente', abre: ['elefantes'], pide: [], fuente: 'Plutarco, Pirro 15 (CG9). Ninguna polis los tuvo: de reyes.', dictamen: 'licencia de juego' }
    }
  };
  const DICTAMENES = ['historico', 'probable', 'licencia de juego', 'por cotejar'];

  /* Retoques por pueblo (suma sobre la base). Pocos y con su razón. */
  const PUEBLO = {
    roma: {},
    cartago: {
      libios: { armadura: 1, escudo: 1 },   // armas romanas tomadas (Polibio 3.87, 3.114)
      iberos: { armadura: 0 }
    },
    epiro: {
      elefantes: { moral: 5, tiro: { arma: 'arco', alc: 12, dano: 3, perfora: 1, mun: 15 } }  // torre con arqueros (Plutarco, Pirro 33; probable). Munición de arco 15 (DU1, licencia de juego)
    },
    macedonia: {
      falange: { resistencia: 5 }
    },
    galos: {
      jinetes: { carga: 3, armadura: -2 }   // jinete galo: choque, poca coraza (Polibio 2.28; probable)
    },
    iberos: {
      jinetes: { acierto: 2, velocidad: 0.4 }  // jinete íbero: ágil (Livio 28.2; probable)
    }
  };

  /* Cuatro niveles (DU0a). Suben poco: de novata a élite, +3 acierto, +3 defensa, +15 moral. Aguante = fracción de hombres
     en pie con la que rompe filas (usuario, 1/12: 30 % o menos; élite 15-20 %). Licencia de juego. */
  const VET = {
    novato:   { n: 'Novatos',   acierto: -1, defensa: -1, moral: -5,  precio: 0.9, aguante: 0.30 },
    curtido:  { n: 'Curtidos',  acierto: 0,  defensa: 0,  moral: 0,   precio: 1,   aguante: 0.26 },
    veterano: { n: 'Veteranos', acierto: 1,  defensa: 1,  moral: 5,   precio: 1.1, aguante: 0.22 },
    elite:    { n: 'Élite',     acierto: 2,  defensa: 2,  moral: 10,  precio: 1.2, aguante: 0.17 }
  };
  const NIVELES = ['novato', 'curtido', 'veterano', 'elite'];
  /* Origen: si fija aguante, manda sobre el del nivel. Mercenario: se va antes (35-40 %) y no sube de nivel. Aún no hay tropas mercenarias. */
  const ORIGEN = { ciudadano: {}, aliado: {}, mercenario: { aguante: 0.38, sube: false } };
  /* Experiencia (batallas luchadas y sobrevividas) que pide cada nivel. Licencia de juego. */
  const XP = { novato: 0, curtido: 1, veterano: 3, elite: 6 };

  /* Topes de cada campo [mín, máx] (el elefante sobrepasa carga y vida normales). */
  const TOPE = {
    acierto: [1, 20], dano: [1, 20], perfora: [0, 10], carga: [0, 35],
    vida: [1, 150], armadura: [0, 12], escudo: [0, 10], defensa: [1, 20],
    moral: [0, 100], resistencia: [0, 100], velocidad: [0.5, 5]
  };

  /* Los 12 datos para la ficha: [clave, nombre llano, explicación corta, grupo]. */
  const CAMPOS = [
    ['acierto', 'Acierto', 'cuántos golpes dan en el blanco', 'Pegar'],
    ['dano', 'Daño', 'fuerza del golpe de filo', 'Pegar'],
    ['perfora', 'Perfora', 'lo que la armadura no para', 'Pegar'],
    ['carga', 'Carga', 'fuerza del primer impacto al cargar', 'Pegar'],
    ['vida', 'Vida', 'puntos de vida por hombre', 'Aguantar'],
    ['armadura', 'Armadura', 'parte del daño que se queda en el hierro', 'Aguantar'],
    ['escudo', 'Escudo', 'protege de frente y del tiro, no de flanco', 'Aguantar'],
    ['defensa', 'Defensa', 'habilidad para parar los golpes', 'Aguantar'],
    ['moral', 'Moral', 'ánimo antes de romper filas', 'Durar'],
    ['resistencia', 'Resistencia', 'aguante al cansancio', 'Durar'],
    ['velocidad', 'Velocidad', 'metros por segundo andando', 'Durar'],
    ['tiro', 'Tiro', 'alcance, daño y munición a distancia', 'Tiro']
  ];

  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const memo = {};

  /* tropa: id de DATOS, o un objeto con sus datos (para probar tropas que aún no existen). */
  function datos(tropa, pueblo, vet) {
    if (tropa && typeof tropa === 'object') return calcula(tropa, tropa.id || 'prueba', pueblo, VET[vet] ? vet : 'curtido');
    const id = DATOS[tropa] ? tropa : 'milicia';
    const v = VET[vet] ? vet : 'curtido';
    const clave = id + '|' + (pueblo || '') + '|' + v;
    if (memo[clave]) return memo[clave];
    return (memo[clave] = calcula(DATOS[id], id, pueblo, v));
  }

  function calcula(b, id, pueblo, v) {
    const r = Object.assign({}, b);
    r.tiro = b.tiro ? Object.assign({}, b.tiro) : null;
    r.arroja = b.arroja ? Object.assign({}, b.arroja) : undefined;
    r.contra = b.contra ? Object.assign({}, b.contra) : {};
    const p = (PUEBLO[pueblo] || {})[id] || {};
    for (const k in p) {
      if (k === 'tiro') r.tiro = Object.assign(r.tiro || {}, p.tiro);
      else r[k] = r[k] + p[k];
    }
    const e = VET[v];
    r.acierto += e.acierto; r.defensa += e.defensa; r.moral += e.moral;
    for (const k in TOPE) r[k] = clamp(r[k], TOPE[k][0], TOPE[k][1]);
    r.velocidad = Math.round(r.velocidad * 10) / 10;
    if (r.arroja === undefined) delete r.arroja;
    r.id = id; r.vet = v;
    r.origen = r.origen || 'ciudadano'; r.calidad = r.calidad || 'curtido';
    const o = ORIGEN[r.origen] || {};
    r.aguante = o.aguante !== undefined ? o.aguante : VET[v].aguante;
    return r;
  }

  /* Nivel con el que se recluta en campaña. */
  function nivelInicial(tropa) {
    const b = tropa && typeof tropa === 'object' ? tropa : DATOS[tropa];
    return b && VET[b.calidad] ? b.calidad : 'curtido';
  }
  function sube(tropa) {
    const b = tropa && typeof tropa === 'object' ? tropa : DATOS[tropa];
    return (ORIGEN[(b && b.origen) || 'ciudadano'] || {}).sube !== false;
  }
  /* Tras una batalla: si luchó y le quedan hombres, gana 1 de experiencia. El nivel nunca baja. Devuelve un reg nuevo. */
  function trasBatalla(reg, res) {
    if (!reg || typeof reg !== 'object') reg = { tropa: reg };
    const tropa = reg.tropa, ini = nivelInicial(tropa);
    let xp = reg.xp || 0;
    let nivel = NIVELES.includes(reg.nivel) ? reg.nivel : ini;
    if (NIVELES.indexOf(nivel) < NIVELES.indexOf(ini)) nivel = ini;
    if (res && res.lucho && res.quedan > 0 && sube(tropa)) xp++;
    for (const k of NIVELES) if (xp >= XP[k] && NIVELES.indexOf(k) > NIVELES.indexOf(nivel)) nivel = k;
    return Object.assign({}, reg, { tropa, nivel, xp });
  }

  /* Las 4 barras de la tarjeta, entre 0 y 1. */
  function barras(tropa, pueblo, vet) {
    const d = datos(tropa, pueblo, vet);
    const ataque = (d.acierto / 20 * 0.35 + d.dano / 20 * 0.4 + d.perfora / 10 * 0.25);
    const armadura = (d.armadura / 12 * 0.45 + d.escudo / 10 * 0.25 + d.defensa / 20 * 0.3);
    return {
      ataque: clamp(ataque, 0, 1),
      armadura: clamp(armadura, 0, 1),
      vida: clamp(Math.sqrt(d.vida / 100), 0, 1),
      moral: clamp(d.moral / 100, 0, 1)
    };
  }

  /* Lo rellena el bot de precios (CG9 pieza C). */
  /* Precio de un manípulo (curtido). Medido el 2026-12-01 con test/tropas-precios.mjs: 12 semillas; por bisección, hombres que empatan contra 4 manípulos de hastati (480)
     y, para caballería y tiradores, también contra 3 hastati + 1 velites + 1 equites (media). Precio = 700 × valor por hombre × hombres del manípulo / 120, a 50; mínimo 150. */
  const PRECIO = { hastati: 700, principes: 800, triarii: 800, velites: 600, equites: 750, libios: 900, honderos: 1250, numidas: 300, elefantes: 600, iberos: 600, sagrada: 1300, falange: 1700, hoplitas: 800, peltastas: 600, tesalios: 850, galos: 600, jinetes: 400 };
  /* Precio final por pueblo (medido): el precio base por un factor (cartago 1.42, epiro 0.90, macedonia 0.95, galos 0.88, iberos 1.50) para que, con el mismo dinero, su ejército típico empate con el romano. */
  const PRECIO_PUEBLO = {
    roma: { hastati: 700, principes: 800, triarii: 800, velites: 600, equites: 750 },
    cartago: { libios: 1300, honderos: 1800, numidas: 450, elefantes: 850, iberos: 850, sagrada: 1850 },
    epiro: { falange: 1550, hoplitas: 700, peltastas: 550, tesalios: 750, elefantes: 550 },
    macedonia: { falange: 1600, peltastas: 550, tesalios: 800 },
    galos: { galos: 550, jinetes: 350 },
    iberos: { iberos: 900, honderos: 1850, jinetes: 600 }
  };
  /* Bolsas de denarios para Escaramuzas. Cuenta (CG9, 24/11): ejército típico de 16 manípulos por pueblo con estos precios:
     roma 11450, cartago 20350, epiro 15100, macedonia 18750, galos 9000, iberos 26500; media 16858 → mediana 17000 (≈16 manípulos),
     pequeña 8500 (≈8) y grande 25500 (≈24). Redondeo a 500. */
  const BOLSAS = { pequena: 8000, mediana: 16000, grande: 24000 };

  /* Precio de un manípulo de esa tropa con esa veteranía, a 50 denarios. */
  function precio(tropa, pueblo, vet) {
    const v = VET[vet] ? vet : 'curtido';
    const base = (PRECIO_PUEBLO[pueblo] && PRECIO_PUEBLO[pueblo][tropa]) || PRECIO[tropa] || 700;
    return Math.round(base * VET[v].precio / 50) * 50;
  }

  const Tropas = { DATOS, GRECIA, DICTAMENES, RAMA, PESO, PUEBLO, VET, NIVELES, ORIGEN, XP, CAMPOS, nivelInicial, trasBatalla, PRECIO, PRECIO_PUEBLO, BOLSAS, datos, barras, precio };
  root.Tropas = Tropas;
  if (typeof module !== 'undefined' && module.exports) module.exports = Tropas;
})(typeof window !== 'undefined' ? window : globalThis);
