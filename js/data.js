/* AQVILA — datos del juego: edificios, unidades, facciones, ciudades y hechos históricos */
(function (root) {
  const D = {};
  D.START_YEAR = 280; // a.C.
  D.ANIO_POLIS = 800; // a.C. PN3: año en que empieza la partida de polis (licencia de juego; si el usuario dice otro, se cambia solo esta línea)
  D.TURNO_MESES = 3; // una estación = un turno
  /* CE3-A1: el tiempo se cuenta en estaciones (3 meses). Una obra dura 1 estación si sube a nivel 1-2 y 2 si sube a 3-5 (índice = nivel de destino).
     Un lote de reclutas dura 1 estación, sea del tamaño que sea. Los bonos que antes acortaban obras e instrucción ahora las abaratan. Licencia de juego. */
  D.ESTACION = 3; D.OBRA_ESTACIONES = [0, 1, 1, 2, 2, 2]; D.OBRA_ESTACIONES_MAX = 2;
  D.ESTACIONES = ['Primavera', 'Verano', 'Otoño', 'Invierno']; // el año empieza en Ianuarius (invierno): ver G.estacion
  D.END_YEAR = 146;   // a.C. — destrucción histórica de Cartago

  /* CE2: cuatro recursos guardados. Los hombres (👥) no se guardan: son los reclutas libres de tus ciudades (G.hombres).
     Claves viejas (partidas de antes): oro → denarios; madera y piedra → materiales (se suman). Las traduce D.costeNuevo y G.migrarRecursos. */
  D.RES = ['grano', 'denarios', 'materiales', 'hierro'];
  D.POP_ICON = '👥';
  D.RES_ICON = { grano: '🌾', denarios: '🪙', materiales: '🧱', hierro: '⚒️' };
  D.RES_NOM = { grano: 'Grano', denarios: 'Denarios', materiales: 'Materiales', hierro: 'Hierro' };
  D.RES_VIEJOS = ['madera', 'piedra', 'oro'];
  /* Traducción mecánica de un coste viejo (madera, piedra, hierro, grano, oro) al nuevo. tipo:
     - 'obra' (edificios, obras y piezas de ciudad, aldeas, muralla, grandes obras): materiales = madera + piedra + hierro; denarios = oro + grano × 0,5.
     - 'tropa': hierro y grano los de antes; denarios = oro + madera × 0,5.
     - 'saber' (forja y saberes): hierro el de antes; materiales = madera + piedra; denarios = oro.
     Idempotente: un coste que ya trae materiales o denarios, o que no trae claves viejas, se copia tal cual. Licencia de juego (CE2). */
  D.costeNuevo = function (o, tipo) {
    if (!o || typeof o !== 'object') return o;
    const viejo = 'madera' in o || 'piedra' in o || 'oro' in o, nuevo = 'materiales' in o || 'denarios' in o;
    if (nuevo || !viejo) { if (!nuevo && tipo === 'obra' && ('hierro' in o || 'grano' in o)) { /* obra con solo hierro o grano: también se traduce */ } else return Object.assign({}, o); }
    const g = k => +o[k] || 0, n = {};
    if (tipo === 'tropa') { if (g('grano')) n.grano = g('grano'); if (g('hierro')) n.hierro = g('hierro'); n.denarios = Math.round(g('oro') + g('madera') * 0.5); }
    else if (tipo === 'saber') { if (g('hierro')) n.hierro = g('hierro'); n.materiales = g('madera') + g('piedra'); n.denarios = g('oro'); }
    else { n.materiales = g('madera') + g('piedra') + g('hierro'); n.denarios = Math.round(g('oro') + g('grano') * 0.5); }
    for (const k in n) if (!n[k]) delete n[k];
    return n;
  };
  // una cantidad suelta de recursos viejos (caja, almacén, botín...): se suman sin cambiar de valor (madera + piedra → materiales; oro → denarios)
  D.recursosNuevos = function (o) {
    if (!o || typeof o !== 'object') return o; const n = {};
    for (const k in o) { const v = +o[k] || 0, d = k === 'oro' ? 'denarios' : (k === 'madera' || k === 'piedra') ? 'materiales' : k; n[d] = (n[d] || 0) + v; }
    return n;
  };
  /* CE2: vetas de hierro. Solo en Etruria (ciudades de origen etrusco) y en Hispania. La mina solo se abre o sube aquí; una mina vieja fuera
     sigue al VETA_POBRE de su rendimiento. Fuentes: Diodoro 5.13 (hierro de Etalia/Elba, frente a Populonia), Livio 28.45 (Populonia da hierro a
     Escipión en 205 a.C.); Estrabón 3.2.8-10 (minas de Hispania). Qué ciudad tiene veta: licencia de juego. */
  D.VETAS_HIERRO = ['volsinii', 'perusia', 'clusium', 'rusellae', 'emporion', 'saguntum', 'carthagonova', 'tarraco', 'gades'];
  D.VETA_POBRE = 0.25;
  /* PN3e: en la partida de polis, Calcis tiene veta de hierro (sus «Minas de Eubea» producen). Vale para tu polis si es Calcis (ciudad 'roma')
     y para la Calcis rival (que se puede conquistar). Fuente: Estrabón 10.1.9 (cobre y hierro de Calcis, en Eubea). Que solo Calcis la tenga: licencia de juego. */
  D.VETAS_HIERRO_GR = ['calcis'];
  D.hayVeta = cid => D.VETAS_HIERRO.indexOf(cid) >= 0 || (!!D.polis && !!D.POLIS && !!D.POLIS[D.polis] && D.VETAS_HIERRO_GR.indexOf(cid === 'roma' ? D.polis : cid) >= 0 && (cid === 'roma' || !!(D.CITIES[cid] && D.CITIES[cid].griega)));
  /* CE2: bienes por región. Cada ciudad tuya con bien (D.CITIES[id].esp) guarda BIEN_MES unidades al mes en s.bienes[esp], hasta BIEN_TOPE.
     Los ciudadanos ricos consumen LUJO_POR_CIU bienes de lujo (D.LUJO) al mes cada uno. Se venden por denarios a precio fijo (CE4 traerá precios
     por ciudad); lo que sobra, a BIEN_SOBRA del precio. El hierro de calidad no se guarda como bien: sus ciudades ya tienen veta. Cifras: licencia de juego. */
  D.BIENES = { sal: { precio: 4 }, vino: { precio: 6 }, caballos: { precio: 8 }, pieles: { precio: 5 }, plata: { precio: 10 }, marmol: { precio: 7 }, purpura: { precio: 12 }, maderanaval: { precio: 6 } };
  D.SOBRA_MUL = 0.5;   // CE2: «Vender lo que sobra» paga la mitad del cambio del mercado (licencia de juego)
  D.HIERRO_COMPRA = 0.6;   // CE2: el hierro comprado en el mercado rinde un 60 % del cambio (escasea fuera de Etruria e Hispania; licencia de juego)
  D.CAP_MUL = { materiales: 2 };   // CE2: el almacén guarda el doble de materiales (antes eran dos recursos, madera y piedra; licencia de juego)
  D.MAT_MUL = 0.8;   // CE2: multiplica los materiales de aserradero, cantera y aldeas (ajuste con el bot; licencia de juego)
  D.BIENES_AGRO = { aceite: { precio: 5, n: 'Aceite', i: '🫒' }, verdura: { precio: 2, n: 'Verdura', i: '🥬' }, lana: { precio: 4, n: 'Lana', i: '🐑' } };   // CDe3-F2a: se guardan en s.bienes junto a los de D.BIENES (el vino ya está allí), pero no son bienes especiales de ciudad. Precios de referencia: licencia de juego
  D.BIEN_MES = 4; D.BIEN_TOPE = 60; D.LUJO_POR_CIU = 0.02; D.BIEN_SOBRA = 0.5;
  D.MONTHS = ['Ianuarius', 'Februarius', 'Martius', 'Aprilis', 'Maius', 'Iunius', 'Quintilis', 'Sextilis', 'September', 'October', 'November', 'December'];

  D.BUILD = {
    aserradero: { n: 'Aserradero', fam: 'produccion', i: '🪓', prod: 'materiales', cost: { materiales: 100, denarios: 10 }, time: 1.5, d: 'Da materiales: madera.' },
    cantera: { n: 'Cantera', fam: 'produccion', i: '⛏️', prod: 'materiales', cost: { materiales: 100, denarios: 10 }, time: 1.5, d: 'Da materiales: piedra.' },
    mina: { n: 'Mina de hierro', fam: 'produccion', i: '⚒️', prod: 'hierro', cost: { materiales: 105, denarios: 13 }, time: 1.5, d: 'Produce hierro.' },
    granja: { n: 'Granja', fam: 'produccion', i: '🌾', prod: 'grano', cost: { materiales: 100, denarios: 5 }, time: 1.5, d: 'Produce grano. Las tropas lo consumen.' },
    viviendas: { n: 'Ínsulas', fam: 'viviendas', i: '🏘️', solar: 1, cost: { materiales: 120, denarios: 15 }, time: 1.8, d: 'Viviendas: aumentan la población máxima. La población paga impuestos y de ella salen los reclutas.' },
    foro: { n: 'Foro', fam: 'principales', i: '🏛️', solar: 1, prod: 'denarios', cost: { materiales: 210, denarios: 20 }, time: 2.5, d: 'Recauda denarios, acelera las obras un 4 % por nivel y permite más población.' },
    almacen: { n: 'Almacén', fam: 'principales', i: '🏺', solar: 1, cost: { materiales: 160, denarios: 10 }, time: 2, d: 'Aumenta la capacidad de almacenamiento.' },
    mercado: { n: 'Mercado', fam: 'principales', i: '⚖️', solar: 1, cost: { materiales: 180, denarios: 55 }, time: 2.5, d: 'Permite cambiar unos recursos por otros. Cada nivel mejora el cambio, y da +2 de felicidad y +20 de población máxima.' },
    puerto: { n: 'Puerto', fam: 'puerto', i: '⚓', solar: 1, cost: { materiales: 270, denarios: 75 }, time: 3, sea: true, d: 'Necesario para embarcar ejércitos por rutas marítimas. Da ingresos por comercio y acorta las travesías.' },
    cuartel: { n: 'Cuartel', fam: 'militar', i: '⚔️', solar: 1, cost: { materiales: 220, denarios: 20 }, time: 2.5, d: 'Recluta infantería. Nv 3: Príncipes. Nv 5: Triarios.' },
    establo: { n: 'Establo', fam: 'militar', i: '🐎', solar: 1, cost: { materiales: 250, denarios: 35 }, time: 3, d: 'Recluta caballería (Équites).' },
    muralla: { n: 'Muralla', fam: 'militar', i: '🧱', cost: { materiales: 190, denarios: 10 }, time: 3, d: '+10 % de defensa por nivel y más guardia urbana al defender.' },
    herreria: { n: 'Herrería', fam: 'militar', i: '🔨', solar: 1, cost: { materiales: 220, denarios: 45 }, time: 2.5, d: 'Forja mejoras de armas y armaduras para todo el ejército. Cada mejora no puede pasar del nivel de la herrería.' },
    escuela: { n: 'Escuela', fam: 'principales', i: '📜', solar: 1, cost: { materiales: 170, denarios: 80 }, time: 3, d: 'Aquí estudian los sabios: aceleran las investigaciones y cobran paga.' },
    templo: { n: 'Templo', fam: 'politica', i: '🔥', solar: 1, cost: { materiales: 210, denarios: 80 }, time: 3, d: 'Un templo a un dios por ciudad (Marte, Ceres o Neptuno). Por nivel: +4 de felicidad, +10 de población máxima, +10 % de experiencia del héroe, calma antes a una ciudad conquistada y el don de su dios.' },
    /* CDe3-F2a: familia Agricultura. No son edificios de c.b: se plantan en el suelo (G.plantarCampo, G.mejorarParcela) y viven en s.agro. Costes y tiempos: licencia de juego. */
    agri_trigo: { n: 'Campo de trigo', fam: 'agricultura', i: '🌾', agro: 1, campo: 'trigo', cost: { materiales: 60, denarios: 10 }, time: 1, d: 'Cereal del pan. Pide llano y tierra honda; en ladera seca no se ara.' },
    agri_olivar: { n: 'Olivar', fam: 'agricultura', i: '🫒', agro: 1, campo: 'olivar', cost: { materiales: 80, denarios: 60 }, time: 1, d: 'Olivos en hilera: dan aceite. Aguantan la ladera seca y se pudren con el pie en agua.' },
    agri_vina: { n: 'Viña', fam: 'agricultura', i: '🍇', agro: 1, campo: 'vina', cost: { materiales: 80, denarios: 60 }, time: 1, d: 'Vides en espaldera: dan vino. Piden sol de cara al sur.' },
    agri_huerto: { n: 'Huerto', fam: 'agricultura', i: '🥬', agro: 1, campo: 'huerto', cost: { materiales: 50, denarios: 20 }, time: 1, d: 'Verdura todo el año. Necesita agua cerca; la verdura se pasa pronto.' },
    agri_pasto: { n: 'Pasto', fam: 'agricultura', i: '🐑', agro: 1, campo: 'pasto', cost: { materiales: 40, denarios: 20 }, time: 1, d: 'Prado para ovejas: da lana. Sirve donde nada más crece.' },
    agri_estercolero: { n: 'Estercolero', fam: 'agricultura', i: '🪣', agro: 1, mejora: 'estercolero', campo: 'trigo', cost: { materiales: 40, denarios: 120 }, time: 1, d: 'El trigo rinde un 20 % más (un 35 % con pasto vecino).' },
    agri_era: { n: 'Era empedrada', fam: 'agricultura', i: '🪨', agro: 1, mejora: 'era', campo: 'trigo', cost: { materiales: 60, denarios: 150 }, time: 1, d: 'El trigo rinde un 15 % más.' },
    agri_almazara: { n: 'Almazara y prensa', fam: 'agricultura', i: '🛢️', agro: 1, mejora: 'almazara', campo: 'olivar', cost: { materiales: 100, denarios: 250 }, time: 1, d: 'Sin ella el aceite rinde la mitad.' },
    agri_lagar: { n: 'Lagar', fam: 'agricultura', i: '🍷', agro: 1, mejora: 'lagar', campo: 'vina', cost: { materiales: 100, denarios: 250 }, time: 1, d: 'Sin él el vino rinde la mitad.' },
    agri_bodega: { n: 'Bodega de dolias', fam: 'agricultura', i: '🏺', agro: 1, mejora: 'bodega', campo: 'vina', cost: { materiales: 80, denarios: 200 }, time: 1, d: 'El vino se guarda sin perderse y vale más.' },
    agri_noria: { n: 'Noria o riego', fam: 'agricultura', i: '⚙️', agro: 1, mejora: 'noria', campo: 'huerto', cost: { materiales: 70, denarios: 180 }, time: 1, d: 'El huerto rinde un 30 % más y se da bien en llano y tierra baja.' },
    agri_redil: { n: 'Redil', fam: 'agricultura', i: '🐏', agro: 1, mejora: 'redil', campo: 'pasto', cost: { materiales: 40, denarios: 100 }, time: 1, d: 'Lana un 25 % mayor y estiércol para el trigo vecino.' },
    agri_villa: { n: 'Villa', fam: 'agricultura', i: '🏛️', agro: 1, villa: 1, cost: { materiales: 200, denarios: 400 }, time: 1, d: 'Casa de campo con capataz: todos los campos de la ciudad rinden un 10 % más.' }
  };
  /* CD1b: familias del menú «Construir» (CD0 §2). Licencia de juego: es una agrupación para el jugador. */
  /* CDe1/CDe2: las necesidades de barrio (js/necesidades.js) tienen consecuencia (dureza «Duro»): gente que se va, votos y favor, y la revuelta deja sin impuestos
     a las casas de ese barrio hasta que se calma. Se ven y se remedian en la ficha del barrio (CD5b). Licencia de juego. */
  D.NEC_CASTIGOS = true;
  D.NEC_PERDIDA = 0.003;   // CDe2: parte de los vecinos del barrio que se va por estación (una vez por barrio) con hambre, fiebres o abandono. Antes 1,5 %; medido con el bot de campaña (larga y corta) y el investigador
  D.FAMILIAS = [['principales', 'Principales'], ['infra', 'Infraestructura'], ['politica', 'Política y culto'], ['militar', 'Militar'], ['produccion', 'Producción'], ['viviendas', 'Viviendas'], ['puerto', 'Puerto'], ['agricultura', 'Agricultura']];
  D.FAMILIA_PIEZA = { fuente: 'infra', granero: 'principales', taller: 'produccion', salinas: 'produccion', zanja: 'infra', dique: 'infra', compitum: 'viviendas' };   // piezas de ciudad.js sin edificio de D.BUILD
  /* CDe1-C: las diez obras que eran «Pronto» ya se construyen: viven en EDIF de ciudad.js y su familia está en D.FAMILIA_PIEZA.
     Vacío a propósito: ciudad-menu.js lo recorre y tolera que no haya fichas. Acueducto: Aqua Appia, 312 a.C. (Frontino 1.5). Cloaca: Cloaca Máxima (Livio 1.38).
     Médico: primer médico griego en Roma, 219 a.C. (Plinio 29.12). Baños, jardín y parque: licencia de juego. */
  D.OBRAS_PRONTO = {};
  /* CDe1-C: las diez obras de ciudad nuevas (sus números viven en EDIF de js/ciudad.js) y su familia en el menú. Nombre visible: «Baños», nunca «termas»
     (balneae, ya en Plauto; las grandes termas son de Agripa, 25 a.C.). El id interno termas se queda: lo traduce js/necesidades.js. */
  D.OBRAS = {
    termas: { n: 'Baños', fam: 'infra' }, acueducto: { n: 'Acueducto', fam: 'infra' }, cloaca: { n: 'Cloaca', fam: 'infra' }, medico: { n: 'Médico', fam: 'infra' },
    jardin: { n: 'Jardín', fam: 'infra' }, parque: { n: 'Parque', fam: 'infra' }, curia: { n: 'Curia', fam: 'politica' }, comicio: { n: 'Comicio', fam: 'politica' },
    astillero: { n: 'Astillero', fam: 'puerto' }, faro: { n: 'Faro', fam: 'puerto' },
    circo: { n: 'Circo Máximo', fam: 'politica' }, teatro: { n: 'Teatro de piedra', fam: 'politica' }, columna: { n: 'Columna de Duilio', fam: 'politica' }
  };
  for (const id in D.OBRAS) D.FAMILIA_PIEZA[id] = D.OBRAS[id].fam;
  /* CDe1-C: reglas y cargos de la ciudad nueva que tienen ficha de historia en registro.js (ministros, necesidades, revuelta, plan del Senado). */
  D.SISTEMAS = {
    ministros: { n: 'Ministros' }, censor: { n: 'Censor' }, edil: { n: 'Edil' }, cuestor: { n: 'Cuestor' }, pontifice: { n: 'Pontífice' }, legado: { n: 'Legado' },
    publicanos: { n: 'Publicano de minas' }, necesidades: { n: 'Necesidades del barrio' }, revuelta: { n: 'Revuelta de la plebe' }, planSenado: { n: 'Plan del Senado' },
    caminos: { n: 'Caminos de victoria' }, princeps: { n: 'Príncipe del Senado' }, esteAno: { n: 'Este año (cuentas y tributo)' }, gobernador: { n: 'Gobernador' }, personajes: { n: 'Personajes de las clases sociales' }, estandartes: { n: 'Estandartes de la batalla' }, tacticas: { n: 'Tácticas de la época en la batalla' }   // CDe4, UN2 (pase de TH1)
  };
  /* Templos (F5): cada ciudad puede dedicar su templo a un dios. Los dones son por nivel de templo. Licencia de juego:
     los romanos no «elegían» un dios por ciudad, pero Marte, Ceres y Neptuno eran divinidades reales de Roma (Livio 2.41 para el templo de Ceres, 493 a.C.; Marte, Campo de Marte; Neptuno, Circo Flaminio). Dones inventados. */
  D.DIOSES = {
    marte: { n: 'Marte', i: '🔥', d: '+3 de moral de la guarnición al defender, por nivel.', mor: 3 },
    ceres: { n: 'Ceres', i: '🌾', d: '+8 % de grano de esa ciudad, por nivel.', grano: 0.08 },
    neptuno: { n: 'Neptuno', i: '🔱', d: 'Solo con mar: viajes por mar un 4 % más rápidos y +2 denarios por nivel de puerto.', sea: true, mar: 0.04, oroPuerto: 2 },
    vesta: { n: 'Vesta', i: '🕯️', d: 'Guarda el fuego del hogar: más ánimo de la plebe (+2 por nivel).', ple: 2 }
  };
  /* CI-G1 (Age of Mythology): favor del dios patrón (0-100). Lo llenan los templos y las fiestas; se gasta en un don de un solo uso. Licencia de juego */
  D.FAVOR_DIOS = { tope: 100, porTemplo: 3, porRango: 1, coste: 60, fiesta: 25, fiestaDen: 60, fiestaPueblo: 4,
    don: { ceres: { n: 'Cosecha de Ceres', d: '+200 de grano ahora' }, neptuno: { n: 'Río en calma', d: 'La próxima crecida no se lleva nada (un año)' },
      marte: { n: 'Escudo de Marte', d: '+10 de moral de la guarnición durante un año' }, vesta: { n: 'Fuego de Vesta', d: 'El próximo incendio se apaga solo (un año)' } } };
  // ciudad conquistada: meses de inquietud (producción reducida; con felicidad baja se rebela). El templo la calma INQ_TEMPLO meses extra por nivel
  // Licencia de juego (cifra mía, no histórica): en 216 Capua se pasa a Aníbal si no tiene al menos esta cantidad de hombres propios
  D.CAPUA_LEALTAD = { hombres: 150 };
  D.INQ_MESES = 8; D.INQ_TEMPLO = 0.35; D.INQ_REBELION = 40; D.INQ_PROD = 0.4;
  /* Saqueo (B7): atacar sin conquistar. Botín = SAQUEO_BASE x riqueza de la ciudad, +5 % por nivel de almacén y -8 % por nivel de muralla;
     una ciudad ya saqueada hace menos de SAQUEO_MESES da solo SAQUEO_REPETIDO. Licencia de juego en las cifras (la praeda era real: Polibio 10.17 y Livio 26.47 en Cartago Nova).
     Si te saquean a ti, cada almacén esconde ESCONDITE de cada recurso y de lo demás se llevan SAQUEO_ROBO. */
  D.SAQUEO_BASE = 90; D.SAQUEO_REPETIDO = 0.4; D.SAQUEO_MESES = 6; D.ESCONDITE = 120; D.SAQUEO_ROBO = 0.2; D.SAQUEO_IA = 0.5;
  /* ES20 (usuario 25/11): una sola reserva. Lo recogido entra en el almacén al cerrar cada mes interno, hasta su tope (lo que no cabe se pierde),
     y TODO lo guardado se puede gastar: ya no hay «cuarto del almacén» (CUARTO_ALMACEN = 1 deja el campo viejo sin efecto). */
  D.CUARTO_ALMACEN = 1; D.AVISO_CIERRE = 0.75;
  /* ES20: estaciones que tarda un lote de reclutas: tiempo de instrucción de D.UNITS × LOTE_FACTOR meses, en estaciones (mínimo 1, tope 2).
     Hastati, vélites y príncipes, 1 estación; triarios y équites, 2. La milicia y las levas no tienen tiempo: 1. Licencia de juego. */
  D.LOTE_FACTOR = 40; D.LOTE_ESTACIONES_MAX = 2;
  /* CE3-A2: cinco niveles, topados por el Foro. Subir al nivel L cuesta coste base x L (NIVEL_COSTE[L]); lo que añade cada nivel va con lo que costó,
     así la producción total sigue 1, 3, 6, 10, 15 (NIVEL_PROD). PROD_NIVEL1 = 14: el nivel 1 rinde lo mismo que antes de CE3 (G.rate(1) era 14), así un
     nivel se paga con lo que produce en unas 3 estaciones, como antes; con 8 estaciones (primer intento, PROD_NIVEL1 = 6) el bot ya no ganaba. Cada nivel
     sube coste y producción en la misma proporción (L), así que todos se pagan igual. Licencia de juego. Una pieza de ciudad vale NIVEL_PIEZA[mejora] niveles (mejora 0..3). */
  D.MAX_LVL = 5; D.NIVEL_COSTE = [0, 1, 2, 3, 4, 5]; D.NIVEL_PROD = [0, 1, 3, 6, 10, 15]; D.PROD_NIVEL1 = 14; D.NIVEL_PIEZA = [1, 2, 3, 4];
  /* CN10: edificios que no existían entre 280 y 146 a.C. Ya no están en D.BUILD; solo guardamos su coste base para devolverlo al cargar una partida vieja (G.migrarRetirados). */
  D.RETIRADOS = {
    acueducto: { materiales: 300, denarios: 85 },
    termas: { materiales: 280, denarios: 110 },
    anfiteatro: { materiales: 370, denarios: 140 }
  };
  // mejoras de la herrería: globales, nivel 0 a FORJA_MAX, +5 % por nivel. Coste y tiempo base (nivel 0), crecen x1.5 y x1.4 por nivel
  /* Impuestos: denarios x mult, felicidad +/- f. Edificios que suben la felicidad: puntos por nivel (D.FELICIDAD_EDIF). */
  D.IMPUESTOS = { bajo: { n: 'Impuestos bajos', mult: 0.7, f: 15 }, normal: { n: 'Impuestos normales', mult: 1, f: 0 }, alto: { n: 'Impuestos altos', mult: 1.4, f: -25 } };
  /* CN13a: fiestas del Foro y del Templo. Licencia de juego en todas las cifras y en el reparto «una ofrenda al mes»; lo real: los ludi eran fiestas públicas pagadas
     por magistrados y las ofrendas a los dioses (supplicationes, ver sacrum) las ordenaba el Senado (Livio 22.9-10; fichas 'ofrenda' y 'juegos' de registro.js).
     coste = max(min, mult x ingreso bruto mensual del foro y los impuestos): sigue a la economía. dura = meses de efecto; reposo = meses hasta repetir; fel = felicidad mientras dura;
     pueblo = favor del pueblo al celebrarla; inq = meses de inquietud que calma en una ciudad conquistada; dios = multiplica el don del dios del templo mientras dura.
     La ofrenda se paga con lo que el arca iba a perder por el tope (o con grano); los juegos, con denarios. */
  D.FIESTAS = {
    ofrenda: { n: 'Ofrenda al templo', i: '🏺', mult: 2, min: 60, dura: 3, reposo: 3, fel: 4, pueblo: 2, inq: 0, dios: 2, pago: 'arca', templo: true, d: 'Duplica durante una estación el don del dios del templo.' },
    juegos: { n: 'Juegos públicos', i: '🎭', mult: 4, min: 150, dura: 3, reposo: 6, fel: 10, pueblo: 5, inq: 4, dios: 1, pago: 'denarios', templo: false, d: 'Calman al pueblo y a una ciudad conquistada.' }
  };
  /* CN16a: la leva del Foro (dilectus). Los aldeanos libres se alistan como milicia a cambio de grano y denarios; sin cola ni reloj, solo cuando el jugador pulsa. n = soldados por pulsación; tope = parte de la población libre que puede estar bajo armas por leva (el resto sigue en el campo). Licencia de juego: el coste es de equilibrio, no sale de las fuentes. */
  D.LEVA = { unidad: 'milicia', n: 10, grano: 6, denarios: 4, tope: 0.35, d: 'Alista aldeanos como milicia.' };
  /* CN16b: cerrar el ejército en la ciudad. Todo es licencia de juego en las cifras (equilibrio, no fuentes); fichas en registro.js (puertas, evocati, triumphus).
     PUERTAS: con muralla, el jugador cierra las puertas de una ciudad. def = multiplica la defensa de la guarnición al defenderla; comercio = multiplica el denarios del foro y del puerto
     de esa ciudad; viaje = multiplica la duración de las marchas propias que salen o entran en ella. Se guarda en c.puertas (true = cerradas).
     VETERANOS: cada batalla que libra la tropa de una ciudad suma 1 a c.vetB. Con c.vetB >= batallas se pueden licenciar hasta n soldados (no la milicia):
     vuelven a la población, traen grano (por hombre) y suben el favor del pueblo. Cada licencia gasta «batallas» del contador.
     TRIUNFO: una victoria con al menos «bajas» enemigas y «ratio» veces más bajas enemigas que propias, o una ciudad conquistada, ofrece UN triunfo durante «plazo» meses.
     Cuesta denarios; da favor del pueblo y felicidad en todas tus ciudades durante «dura» meses. */
  D.PUERTAS = { def: 1.15, comercio: 0.8, viaje: 1.25 };
  D.VETERANOS = { batallas: 3, n: 20, grano: 4, pueblo: 2 };
  D.TRIUNFO = { bajas: 200, ratio: 3, denarios: 250, pueblo: 8, fel: 6, dura: 6, plazo: 12 };
  D.LEVA_FICHAS = {
    dilectus: { n: 'Leva (dilectus)', i: '⚔️', d: 'Los ciudadanos libres se alistan como soldados cuando el Senado lo manda.' },
    campo_marte: { n: 'Campo de Marte', i: '🏟️', d: 'Explanada junto a la puerta donde la tropa se forma y se instruye.' },
    puertas: { n: 'Cerrar puertas', i: '🚪', d: 'La ciudad cierra sus puertas ante el enemigo: resiste mejor, pero el comercio y las marchas se frenan.' },
    evocati: { n: 'Veteranos licenciados', i: '🎖️', d: 'Soldados curtidos en varias campañas que dejan las armas y se asientan como colonos.' },
    triumphus: { n: 'Triunfo', i: '🎺', d: 'Desfile del general vencedor por Roma, que el Senado concede tras una gran victoria.' }
  };
  /* Remedios contra los sucesos de la ciudad (CN13b): solo nombre y texto. Reglas y cifras viven en ciudad.js (EDIF.dique, techarBarrio); aquí van para que tengan ficha histórica. */
  D.REMEDIOS = {
    dique: { n: 'Dique contra la crecida', i: '🌊', d: 'Un dique en la orilla guarda de la crecida las casas de su alrededor.' },
    tejas: { n: 'Techos de teja', i: '🏠', d: 'Un barrio techado con tejas no se incendia de casa en casa.' },
    cubos: { n: 'Cubos contra el fuego', i: '🪣', d: 'Cuando prende un incendio, mandas cubos: cada casa en llamas se salva según lo cerca que esté el agua (fuente o río).' }
  };
  /* Racionar el grano (CN13a): gasta menos y el pueblo lo nota. Es la ración de la ciudad (c.rac); no es el «hambre» del invierno (E.hambre) ni la de G.tick (grano agotado). */
  /* CP2 (propuesta 11, licencia de juego): un edicto por ciudad, que da algo y cuesta algo. f = felicidad; grano, comercio e imp multiplican cosecha, comercio e impuestos;
     come multiplica lo que come la ciudad; acto = lo que cuenta para el Senado al proclamarlo (G.senadoActo). Se cambia como mucho cada EDICTO_PAUSA meses. */
  D.EDICTOS = {
    pan: { n: 'Pan para la plebe', i: '🍞', f: 5, come: 1.15, acto: 'grano', d: 'La plebe come más barato: +5 de felicidad, pero la ciudad gasta un 15 % más de grano.' },
    diezmo: { n: 'Diezmo del grano', i: '🌾', f: -4, grano: 1.12, d: 'Se cobra en grano: +12 % de cosecha, −4 de felicidad.' },
    feria: { n: 'Feria franca', i: '⚖️', comercio: 1.25, imp: 0.85, d: 'Mercado sin tasas: +25 % de comercio, −15 % de impuestos.' },
    // RC1-H: paga denarios cada mes; al cerrar la estación, el bando más enfadado de la sala recibe humor. Concordia como culto y templo (Camilo, 367 a.C.): Ovidio, Fastos 1.641–644; Plutarco, Camilo 42. Cifras: licencia de juego.
    concordia: { n: 'Concordia', i: '🕊️', paga: 25, humor: 3, d: 'Regalos y banquetes: cuesta 25 denarios al mes y cada estación calma al bando más enfadado del Senado (+3).' }
  };
  D.EDICTO_PAUSA = 12;
  /* RC1-A (licencia de juego): Fama de Roma. Puntos = ciudades tuyas + victorias de toda la partida. Cada nivel deja tener más tribunos (trib, sobre el tope de siempre)
     y más edictos a la vez (edictos), pero la paga de las tropas sube (paga) y cada estación todos los bandos pierden humor (humor): cuanto más grande es Roma, más quiere cada familia.
     La idea de que la expansión enriquece a unos pocos y tensa la República, histórica (Salustio, Yugurta 41; Apiano, Guerras civiles 1.7); niveles y cifras, invención del juego. */
  /* RC1-F (propuesta 5), con historia de la época desde el 25/12 (H1): crisis de la República con aviso. Solo puede estallar con fama >= fama, cuando un bando tiene >= esc de la sala
     y su humor es <= humor. Nunca en los primeros proteccion meses ni en los proteccion meses tras otra. aviso = meses entre el aviso y el estallido.
     Final: los bandos de secesion se llevan hasta ciudades ciudades (vuelven a sus dueños de antes); con los demás, dejan las armas desercion de tus tropas y eliges pactar (ceder) o aplastar (no ceder).
     Las cifras son licencia de juego. Entre 280 y 146 a.C. Roma no tuvo guerra civil: la de Sila es de 88 a.C. Qué crisis trae cada bando, en D.CRISIS. */
  D.CIVIL = { fama: 4, esc: 0.35, humor: 30, aviso: 12, proteccion: 120, secesion: ['pro', 'ita'], ciudades: 2, desercion: 0.3,
    pactar: { denarios: 300, humor: 55 }, aplastar: { desercion: 0.15, humor: 15, otros: 4 } };
  /* H1: la crisis de cada bando (clave de D.BANDOS), sacada de una de verdad. n = título; la = con artículo, para la Crónica; amenaza y estalla siguen a «Los <familia>»;
     aviso = qué está pasando; va = sigue a «<N> soldados»; pactar y aplastar = las dos salidas; real = lo que pasó de verdad.
     Licencia de juego: el año en que salta, que la encabece esa familia y sus cifras. Fuentes y dictamen, en js/registro.js (crisis). */
  D.CRISIS = {
    ter: { n: 'El pleito de la tierra', la: 'el pleito de la tierra', amenaza: 'amenazan con parar la leva', estalla: 'sacan a su gente de las legiones',
      aviso: 'Un tribuno quiere repartir tierra pública entre los pobres. Los grandes propietarios no piensan soltarla, y los Fabios hablan por ellos.', va: 'vuelven a los campos de sus patronos',
      pactar: { n: 'Dejarles la tierra', d: 'No habrá reparto.' }, aplastar: { n: 'Repartirla', d: 'Lotes para los pobres.' },
      real: 'En 232 a.C. el tribuno Cayo Flaminio repartió la tierra quitada a los galos, con el Senado en contra. Cuentan que su propio padre lo bajó de la tribuna.' },
    mer: { n: 'Los barcos hundidos', la: 'el fraude de los barcos', amenaza: 'amenazan con cortar los suministros', estalla: 'cortan los suministros',
      aviso: 'Unos contratistas hunden barcos viejos y casi vacíos, y cobran al Estado como si fueran llenos. Dos tribunos quieren juzgarlos. Los Emilios los protegen.', va: 'se marchan: no llega el pan ni la paga',
      pactar: { n: 'Tapar el asunto', d: 'Pagas sus barcos y callas.' }, aplastar: { n: 'Juzgarlos', d: 'Al destierro o a la cárcel.' },
      real: 'En 212 a.C. los publicanos de Marco Postumio de Pirgos reventaron la votación de su juicio. Él huyó al destierro, y muchos de los suyos acabaron allí o en la cárcel.' },
    mil: { n: 'El juicio de los Escipiones', la: 'el juicio de los Escipiones', amenaza: 'amenazan con irse con sus veteranos', estalla: 'se van, y sus veteranos con ellos',
      aviso: 'Les piden cuentas por el dinero de la guerra. Uno de ellos ha roto los libros delante de todo el Senado y ha tirado los trozos al suelo.', va: 'siguen a su antiguo general',
      pactar: { n: 'Archivar el juicio', d: 'Nadie vuelve a pedir cuentas.' }, aplastar: { n: 'Condenarlos', d: 'La fama no libra de la ley.' },
      real: 'Entre 187 y 184 a.C. acusaron a Escipión, el vencedor de Aníbal. El día del juicio era el aniversario de Zama: se fue al Capitolio, y la gente lo siguió. Luego se retiró de Roma para siempre.' },
    sac: { n: 'Las Bacanales', la: 'las Bacanales', amenaza: 'exigen acabar con los ritos secretos', estalla: 'te culpan del desorden',
      aviso: 'De noche, junto al Tíber, miles de personas se juran secreto en los ritos de Baco. Los Valerios dicen que eso ofende a los dioses de Roma, y te culpan a ti.', va: 'huyen: habían jurado en los ritos',
      pactar: { n: 'Perseguir los ritos', d: 'Pagas a los delatores.' }, aplastar: { n: 'Tolerarlos', d: 'Muchos no vuelven a filas.' },
      real: 'En 186 a.C. el Senado persiguió las Bacanales. Livio habla de más de 7.000 personas, y de más ejecutados que presos. Después dejó el rito solo con permiso y para cinco personas como mucho.' },
    ita: { n: 'Los aliados dicen basta', la: 'la rebelión de los aliados', amenaza: 'avisan: los aliados se van', estalla: 'pierden la paciencia, y los aliados se van',
      aviso: 'Demasiadas levas. Las ciudades de Italia dicen que ya no les quedan hombres ni dinero, y los Fulvios hablan por ellas en la Curia.',
      real: 'En 209 a.C. doce de las treinta colonias latinas se negaron a dar más hombres y dinero. Antes, en 241, la ciudad de Falerios se rebeló y perdió la mitad de su tierra.' },
    pro: { n: 'Las provincias se levantan', la: 'la rebelión de las provincias', amenaza: 'avisan: las provincias se van', estalla: 'no las sujetan, y las provincias se levantan',
      aviso: 'Fuera de Italia se quejan de los impuestos y del grano que se les quita. Los Claudios, sus patronos, te avisan: así no aguantan.',
      real: 'En 215 a.C. se rebeló Cerdeña, harta del tributo y del grano que le sacaban. La encabezó Hampsícora, un rico de la isla. Su hijo murió en la batalla, y él se mató esa noche.' },
    pue: { n: 'La secesión de la plebe', la: 'la secesión de la plebe', amenaza: 'y la plebe amenazan con irse de Roma', estalla: 'y la plebe se van al Janículo',
      aviso: 'Las deudas ahogan a la plebe. En las tabernas se habla de cruzar el río, subir al Janículo y dejar Roma vacía.', va: 'cruzan el río con sus familias',
      pactar: { n: 'Ceder', d: 'Alivias sus deudas y aceptas su ley.' }, aplastar: { n: 'No ceder', d: 'Que baje el que tenga hambre.' },
      real: 'Hacia 287 a.C. la plebe se fue al Janículo por las deudas. Volvió con el dictador Quinto Hortensio: desde entonces, lo que votaba la plebe obligaba a todos los romanos.' }
  };
  /* DÉCADAS (25/12): lo que se decide en Roma entre 240 y 151 a.C., para que esos años no pasen vacíos y el dinero sirva. Una cada vez, en su año.
     Las lleva js/game.js (G.epoca…) y se guardan en s.epoca. anios = [desde, hasta]; plazo en estaciones (D.EPOCA.plazo): si no decides, sale la opción `sin` (siempre gratis).
     efecto de cada opción: paga / gana = parte de tu tesoro (con un mínimo, D.EPOCA.piso); pueblo, senado = favor; humor = { bando: puntos }; hombres = { tropa: n } que llegan a la capital;
     bajas = parte de tus soldados; gente = parte de tus vecinos; renta = [parte de lo pagado por estación, estaciones]; obra = gran obra que empieza; niega = esa obra no se vuelve a ofrecer; min = precio mínimo. El suceso es de la fuente; las cifras y las salidas, licencia de juego. */
  D.EPOCA = { desde: 240, plazo: 4, espera: 4, piso: 100, obraParte: 0.6, obraGuardado: 0.06, obraPiso: 25 };
  D.DECISIONES = {};
  [
    { id: 'teatro-andronico', anios: [240, 236], n: 'La primera obra de teatro', texto: 'Livio Andrónico, un griego de Tarento, quiere estrenar en los juegos una obra con argumento, en latín. Nadie ha visto nada igual en Roma.', sin: 1,
      op: [{ n: 'Pagar unos juegos grandes', efecto: { paga: 0.15, pueblo: 8, humor: { pue: 6 } } }, { n: 'Un tablado y basta', efecto: { pueblo: 1 } }],
      real: 'En 240 a.C. Livio Andrónico estrenó en Roma la primera obra en latín. Los romanos contaban desde ese año la historia de su literatura.', fuente: 'Cicerón, Bruto 72–73', dictamen: 'historico' },
    { id: 'cerdena', anios: [238, 234], n: 'Cerdeña, sin dueño', texto: 'Cartago lucha contra sus propios mercenarios, a los que no pagó. Los que se han alzado en Cerdeña ofrecen la isla a Roma. Hay un tratado de paz firmado.', sin: 1,
      op: [{ n: 'Aceptar y exigir dinero', efecto: { gana: 0.2, senado: -6, humor: { mil: 6, mer: 4 } } }, { n: 'Respetar el tratado', efecto: { senado: 4, humor: { mil: -4, sac: 4 } } }],
      real: 'En 238 a.C. Roma se quedó con Cerdeña y exigió a Cartago 1.200 talentos más. Polibio lo llama una injusticia, y una de las causas de la guerra de Aníbal.', fuente: 'Polibio 1.88, 3.10 y 3.28', dictamen: 'historico' },
    { id: 'jano', anios: [235, 231], n: 'Las puertas de Jano', texto: 'El templo de Jano solo se cierra cuando Roma está en paz con todos. No se cierra desde tiempos del rey Numa. El cónsul Tito Manlio pregunta si ha llegado el día.', sin: 1,
      op: [{ n: 'Cerrarlas con una gran fiesta', efecto: { paga: 0.1, pueblo: 6, humor: { sac: 8, mil: -5 } } }, { n: 'Dejarlas abiertas', efecto: { humor: { mil: 3 } } }],
      real: 'El cónsul Tito Manlio las cerró en 235 a.C. Varrón dice que se abrieron ese mismo año. No volvieron a cerrarse hasta Augusto, dos siglos después.', fuente: 'Varrón, La lengua latina 5.165; Livio 1.19', dictamen: 'historico' },
    { id: 'teuta', anios: [230, 226], n: 'Los piratas de la reina Teuta', texto: 'Barcos ilirios asaltan a los mercaderes itálicos. Roma envió dos embajadores a quejarse ante la reina Teuta. Uno ha muerto asesinado a la vuelta.', sin: 1,
      op: [{ n: 'Mandar la flota', efecto: { paga: 0.25, renta: [0.1, 16], humor: { mer: 10, mil: 5 } } }, { n: 'Que cada cual cuide su barco', efecto: { humor: { mer: -8 }, pueblo: -2 } }],
      real: 'En 229 a.C. Roma mandó 200 barcos. Teuta se rindió al año siguiente y aceptó pagar tributo.', fuente: 'Polibio 2.8 y 2.11–12', dictamen: 'historico' },
    { id: 'circo-flaminio', anios: [220, 217], n: 'Un circo para la plebe', texto: 'El censor Cayo Flaminio quiere un circo nuevo junto al Campo de Marte, en los prados Flaminios. Los nobles, que no lo tragan, tuercen el gesto.', sin: 1,
      op: [{ n: 'Levantar el circo', efecto: { obra: 'circo', humor: { pue: 8, ter: -4 } } }, { n: 'No hace falta otro gasto', efecto: { humor: { pue: -4, ter: 3 } } }],
      real: 'Flaminio fue censor en 220 a.C. y dejó el circo y la vía Flaminia, que aún hoy sale de Roma hacia el norte. Hoy se cree que el circo era más una plaza que un estadio con gradas.', fuente: 'Livio, Períocas 20; Varrón, La lengua latina 5.154; Wiseman, «The Circus Flaminius» (1974)', dictamen: 'historico' },
    { id: 'cautivos', anios: [216, 214], n: 'Los cautivos de Cannas', texto: 'Aníbal ofrece devolver a los romanos que capturó en el campamento, a cambio de un rescate. Sus familias llenan el Foro y lloran a las puertas del Senado.', sin: 1,
      op: [{ n: 'Pagar el rescate', efecto: { paga: 0.35, min: 600, pueblo: 8, senado: -6, hombres: { hastati: 120, principes: 60 }, humor: { mil: -5 } } }, { n: 'Roma no compra soldados', efecto: { pueblo: -4, senado: 6, humor: { mil: 5 } } }],
      real: 'El Senado se negó. Eran ocho mil, según Polibio, y pedían tres minas por cada uno. Quería que sus soldados supieran que solo quedaba vencer o morir.', fuente: 'Polibio 6.58; Livio 22.58–61', dictamen: 'historico' },
    { id: 'magna-mater', anios: [205, 201], n: 'La piedra negra de Asia', texto: 'Los libros sagrados dicen que el invasor se irá de Italia si llega a Roma la Madre de los dioses. Es una piedra negra, y la guardan en Pesinunte, en Asia.', sin: 1,
      op: [{ n: 'Traerla y darle un templo', efecto: { paga: 0.1, obra: 'magnamater', pueblo: 4, humor: { sac: 10 } } }, { n: 'Ya hay bastantes dioses', efecto: { pueblo: -2, humor: { sac: -8, ter: 3 } } }],
      real: 'La piedra llegó en 204 a.C. Escipión Nasica y las matronas fueron a Ostia a recibirla. El templo del Palatino se dedicó en 191.', fuente: 'Livio 29.10–14 y 36.36; lo del color, Arnobio 7.49', dictamen: 'historico' },
    { id: 'deuda-guerra', anios: [200, 197], n: 'Lo que Roma debe a los suyos', texto: 'En lo peor de la guerra, muchos prestaron su oro al Estado. Toca devolver el último plazo, y otra guerra pide dinero. Los acreedores están en la puerta.', sin: 1,
      op: [{ n: 'Pagar en moneda', efecto: { paga: 0.3, senado: 6, humor: { mer: 10, pue: 4 } } }, { n: 'Pagar con tierra pública', efecto: { humor: { mer: 2, ter: 4, pue: -5 } } }],
      real: 'En 200 a.C. el Senado les dio a elegir tierras públicas a menos de cincuenta millas de Roma, casi sin renta.', fuente: 'Livio 31.13', dictamen: 'historico' },
    { id: 'griegos-libres', anios: [196, 194], n: 'La libertad de los griegos', texto: 'Filipo está vencido. En los juegos del Istmo, miles de griegos esperan oír qué hará Roma con sus ciudades.', sin: 1,
      op: [{ n: 'Libres, y las legiones a casa', efecto: { gana: 0.1, senado: 5, humor: { mil: -6, pro: 6 } } }, { n: 'Dejar guarniciones', efecto: { humor: { mil: 6, pro: -6 }, senado: -2 } }],
      real: 'Flaminino hizo leer en 196 a.C. que los griegos eran libres. El grito fue tal, cuenta Plutarco, que cayeron unos cuervos que volaban por encima.', fuente: 'Polibio 18.46; Livio 33.32–33; Plutarco, Flaminino 10', dictamen: 'historico' },
    { id: 'emporio', anios: [193, 189], n: 'Un puerto a la medida de Roma', texto: 'El grano, el vino y la madera se amontonan en la orilla del Tíber. Dos ediles, Emilio Lépido y Emilio Paulo, proponen un muelle y un pórtico fuera de la puerta Trigémina.', sin: 1,
      op: [{ n: 'Construir el muelle', efecto: { obra: 'emporio', humor: { mer: 10 } } }, { n: 'La orilla sirve', efecto: { humor: { mer: -6 } } }],
      real: 'Los ediles de 193 a.C. hicieron el pórtico y el muelle. En 174 los censores empedraron la explanada. Fue el puerto fluvial de Roma durante siglos.', fuente: 'Livio 35.10 y 41.27', dictamen: 'historico' },
    { id: 'botin-asia', anios: [187, 184], n: 'El oro de Asia', texto: 'Las legiones de Manlio Vulsón vuelven de Asia cargadas de oro, camas de bronce y cocineros. Durante la guerra, el pueblo adelantó dinero al Estado.', sin: 1,
      op: [{ n: 'Devolver al pueblo lo que puso', efecto: { paga: 0.3, pueblo: 12, humor: { pue: 10, ita: 3 } } }, { n: 'Guardarlo en el tesoro', efecto: { gana: 0.1, pueblo: -5, humor: { pue: -6 } } }],
      real: 'En 187 a.C. el Senado mandó devolver el tributo con el dinero de ese triunfo. Livio cree que con aquel ejército entró el lujo en Roma.', fuente: 'Livio 39.6–7', dictamen: 'historico' },
    { id: 'censura-caton', anios: [184, 181], n: 'La censura de Catón', texto: 'Catón es censor y no perdona a nadie. Quiere limpiar las cloacas, hacer otras nuevas, y que paguen caro los vestidos, las joyas y los carruajes.', sin: 2,
      op: [{ n: 'Cloacas nuevas', efecto: { obra: 'cloacas', pueblo: 3, humor: { pue: 4 } } }, { n: 'Cargar el lujo', efecto: { gana: 0.15, pueblo: 2, senado: -8, humor: { mer: -6 } } }, { n: 'Pedirle calma', efecto: { senado: 2, pueblo: -2 } }],
      real: 'Catón hizo las dos cosas en 184 a.C. También sacó a siete hombres del Senado, y levantó la basílica Porcia.', fuente: 'Livio 39.42–44; Plutarco, Catón el Viejo 17–19', dictamen: 'historico' },
    { id: 'puente-emilio', anios: [179, 176], n: 'Un puente con pilares de piedra', texto: 'En Roma, el Tíber se cruza sobre madera. El censor Fulvio Nobilior quiere hincar pilares de piedra en el río.', sin: 1,
      op: [{ n: 'Hacer el puente', efecto: { obra: 'puente', humor: { mer: 6, ita: 4 } } }, { n: 'La madera aguanta', efecto: { humor: { mer: -3 } } }],
      real: 'Los pilares son de 179 a.C.; los arcos llegaron en 142. De ese puente, rehecho muchas veces, queda un arco en medio del río. Los romanos lo llaman Ponte Rotto, el puente roto.', fuente: 'Livio 40.51', dictamen: 'historico' },
    { id: 'peste', anios: [174, 171], n: 'La peste', texto: 'El año pasado murieron los bueyes. Ahora mueren las personas, y pocos pasan del séptimo día. No hay bastantes manos para enterrar a tantos.', sin: 1,
      op: [{ n: 'Pagar entierros, agua y pan', efecto: { paga: 0.25, gente: -0.02, pueblo: 8, humor: { pue: 6, sac: 4 } } }, { n: 'Rezar y esperar', efecto: { gente: -0.08, pueblo: -4, humor: { sac: 2 } } }],
      real: 'Livio cuenta que en 174 a.C. los cuerpos de los esclavos quedaban sin enterrar en las calles. A los cónsules les costó mucho completar la leva.', fuente: 'Livio 41.21', dictamen: 'historico' },
    { id: 'filosofos', anios: [155, 153], n: 'Tres filósofos en Roma', texto: 'Atenas manda de embajadores a tres filósofos. Un día Carnéades defiende la justicia, y al siguiente la ataca igual de bien. Los jóvenes no hablan de otra cosa.', sin: 1,
      op: [{ n: 'Abrir escuelas griegas', efecto: { paga: 0.15, pueblo: 3, senado: -4, humor: { pro: 6, ter: -5 } } }, { n: 'Despacharlos pronto, como pide Catón', efecto: { senado: 3, humor: { ter: 4, pro: -4 } } }],
      real: 'En 155 a.C. Catón pidió al Senado que resolviera su asunto cuanto antes, y que se volvieran a sus escuelas. Los dos discursos sobre la justicia los cuentan autores muy posteriores, y hoy se duda de ellos.', fuente: 'Plutarco, Catón el Viejo 22; los discursos, Lactancio, Instituciones divinas 5.14–15', dictamen: 'historico' },
    { id: 'teatro-piedra', anios: [154, 152], n: 'El teatro de piedra', texto: 'Los censores están levantando el primer teatro de piedra de Roma. Escipión Nasica dice que sentarse a ver comedias ablanda a la gente, y pide derribarlo.', sin: 1,
      op: [{ n: 'Terminarlo', efecto: { obra: 'teatro', pueblo: 6, senado: -6, humor: { pue: 8, sac: -4 } } }, { n: 'Derribarlo', efecto: { niega: 1, pueblo: -5, senado: 6, humor: { ter: 3 } } }],
      real: 'Se derribó casi acabado, hacia 151 a.C. Durante un tiempo los juegos se vieron de pie, y Roma no tuvo teatro de piedra hasta el de Pompeyo, en 55 a.C.', fuente: 'Livio, Períocas 48', dictamen: 'historico' },
    { id: 'leva-hispania', anios: [151, 149], n: 'Nadie quiere ir a Hispania', texto: 'De Hispania llegan noticias de emboscadas sin fin. Los jóvenes no se alistan, y los tribunos han metido en la cárcel a los cónsules por hacer la leva sin excepciones.', sin: 2,
      op: [{ n: 'Pagar bien a los voluntarios', efecto: { paga: 0.25, min: 600, hombres: { hastati: 150, equites: 30 }, humor: { mil: 8 } } }, { n: 'Leva por la fuerza', efecto: { hombres: { hastati: 120 }, pueblo: -8, humor: { pue: -8 } } }, { n: 'Dar la razón a los tribunos', efecto: { pueblo: 4, senado: -4, humor: { mil: -6, pue: 5 } } }],
      real: 'En 151 a.C. los tribunos encarcelaron a los dos cónsules. Entonces Escipión Emiliano, con unos 34 años, se ofreció a ir, y a otros les dio vergüenza quedarse.', fuente: 'Livio, Períocas 48; Polibio 35.4', dictamen: 'historico' }
  ].forEach(d => { D.DECISIONES[d.id] = d; });
  /* Grandes obras: se pagan solas, estación a estación, en denarios y materiales: lo mayor entre D.EPOCA.obraParte de lo que entra y D.EPOCA.obraGuardado de lo guardado. Una cada vez. Si se rechazan, se pueden empezar más tarde.
     est = estaciones; bono = lo que da para siempre (los mismos campos que los saberes: fel suma; el resto multiplica); da = cómo se cuenta. Que des esos beneficios es licencia de juego. */
  D.GRANDES_OBRAS = {
    circo: { n: 'Circo Flaminio', y: 220, est: 20, bono: { fel: 3 }, da: '+3 de ánimo en todas tus ciudades', fuente: 'Livio, Períocas 20', dictamen: 'historico' },
    magnamater: { n: 'Templo de la Gran Madre', y: 204, est: 20, bono: { fel: 2 }, da: '+2 de ánimo en todas tus ciudades', fuente: 'Livio 36.36: contratado en 204, dedicado en 191', dictamen: 'historico' },
    emporio: { n: 'Emporio del Tíber', y: 193, est: 24, bono: { oroCom: 1.1 }, da: '+10 % de dinero del comercio', fuente: 'Livio 35.10', dictamen: 'historico' },
    cloacas: { n: 'Cloacas nuevas', y: 184, est: 20, bono: { crece: 1.15 }, da: 'tus ciudades crecen un 15 % más deprisa', fuente: 'Livio 39.44', dictamen: 'historico' },
    puente: { n: 'Puente Emilio', y: 179, est: 24, bono: { impuestos: 1.05 }, da: '+5 % de impuestos', fuente: 'Livio 40.51: pilares en 179, arcos en 142', dictamen: 'historico' },
    teatro: { n: 'Teatro de piedra', y: 154, est: 16, bono: { fel: 3 }, da: '+3 de ánimo en todas tus ciudades', fuente: 'Livio, Períocas 48', dictamen: 'historico' },
    honor: { n: 'Templo de Honor y Virtud', y: 205, est: 16, bono: { instr: 0.9 }, da: 'tus tropas se instruyen un 10 % antes', fuente: 'Livio 27.25 y 29.11: Marcelo lo prometió en 222 y su hijo lo dedicó en 205', dictamen: 'historico' },
    viaemilia: { n: 'Vía Emilia', y: 187, est: 24, bono: { grano: 1.05 }, da: '+5 % de grano', fuente: 'Livio 39.2', dictamen: 'historico' },
    basilica: { n: 'Basílica Emilia', y: 179, est: 20, bono: { oroCom: 1.05 }, da: '+5 % de dinero del comercio', fuente: 'Livio 40.51; el nombre, Varrón, La lengua latina 6.4', dictamen: 'historico' },
    portico: { n: 'Pórtico de Octavio', y: 167, est: 16, bono: { fel: 2 }, da: '+2 de ánimo en todas tus ciudades', fuente: 'Plinio, Historia natural 34.13; Veleyo 2.1. Octavio celebró su triunfo naval en 167; el año exacto de la obra no se sabe', dictamen: 'probable' }
  };
  D.FAMA = [
    { n: 'Ciudad del Lacio', desde: 0, trib: 0, edictos: 2, paga: 1, humor: 0 },
    { n: 'Cabeza del Lacio', desde: 5, trib: 0, edictos: 3, paga: 1, humor: 0 },   // el primer paso solo da
    { n: 'Señora de Italia', desde: 9, trib: 1, edictos: 4, paga: 1.06, humor: -1 },
    { n: 'Potencia del mar', desde: 14, trib: 1, edictos: 5, paga: 1.1, humor: -1 },
    { n: 'Rival de los reyes', desde: 20, trib: 2, edictos: 7, paga: 1.15, humor: -2 },
    { n: 'Dueña del Mediterráneo', desde: 27, trib: 3, edictos: 9, paga: 1.2, humor: -2 }
  ];
  D.RACION = { normal: { n: 'Ración normal', grano: 1, f: 0, d: 'Come todo el mundo.' }, escasa: { n: 'Ración escasa', grano: 0.7, f: -8, d: 'Un 30 % menos de grano; el pueblo se queja.' } };
  /* El arca del foro cuenta lo que el tope del almacén va a hacer perder. valor = denarios que vale cada unidad (mercado); umbrales = fracción del tope (en denarios) para los niveles 1 a 4. */
  D.ARCA = { valor: { materiales: 0.55, hierro: 0.8, grano: 0.5, denarios: 1 }, umbrales: [0.02, 0.1, 0.25, 0.5], pide: 3 };
  D.FELICIDAD_BASE = 55;   // + 5 del municipio (tipo por defecto) = 60, como antes de I4
  D.VERDE = { jardin: 1, parque: 2, tope: 6 };   // felicidad que da cada jardín y cada parque, con tope por ciudad (antes no daban nada). Licencia de juego
  /* Lo que dan la Curia, el Comicio, el Astillero y el Faro: recién hechos y con 1, 2 y 3 mejoras. Uno por ciudad. Licencia de juego, elegida el 25/12/2026 (fácil de cambiar aquí). */
  D.CIVICAS = { curia: [0.06, 0.08, 0.10, 0.12],      // impuestos: el consejo lleva el censo de la ciudad
    comicio: [4, 5, 6, 7],                            // felicidad: el pueblo vota en su plaza
    astillero: [0.06, 0.08, 0.10, 0.12],              // las obras de la ciudad cuestan menos: sus carpinteros de ribera trabajan también en tierra
    faro: [0.10, 0.15, 0.20, 0.25],                 // comercio de la ciudad: entran más barcos
    circo: [2, 3, 4, 6], teatro: [2, 3, 4, 6], columna: [2] };   // monumentos: felicidad, según las fases acabadas
  D.MONUMENTO_RANGO = 4;   // rango de la ciudad (0 aldea … 4 Urbe) que abre los monumentos. Con 99 no se abre ninguno
  D.RESERVA_OBRAS = 120;   // materiales que el fondo de los vecinos nunca toca: son para las obras del jugador. Licencia de juego
  D.FELICIDAD_MIN_CRECER = 40;
  D.FELICIDAD_EDIF = { templo: 4, mercado: 2 };   // CN10: sin termas ni anfiteatro (no existían antes del 146 a.C.), su felicidad pasa al templo y al mercado
  D.FORO_CASAS = 15;   // CN2b: el foro de una ciudad con ciudad nueva sube 1 nivel por cada 15 casas (más 1 por barrio extra). CE3: era 25; con el Foro topando los edificios, Roma se quedaba en Foro 3 (61 casas) toda la partida y el bot agresivo no ganaba nunca. Con 15, Foro 5 hacia las 60 casas. Licencia de juego
  D.HUECOS_OBRA = [0, 1, 2, 3, 3, 4];   // Q4b/CE3: obras a la vez por ciudad según el nivel del foro (índice = nivel 1..5; el mismo número que daba el foro viejo 2L, máximo 4 como antes); el foro no tiene mejoras, su nivel es c.b.foro (casas y barrios)
  D.POP_EDIF = { viviendas: 130, foro: 30, mercado: 20, templo: 10 };   // población máxima por nivel de cada edificio (CN10: mercado y templo reparten lo que daban acueducto y termas)
  /* Barrios (P67). Licencia de juego: la idea de que un barrio crece al cubrir servicios viene de Caesar III (estudio R1); los niveles,
     los servicios y todos los números son nuestros. Aldea no pide nada. D.LUJO: claves de D.ESPECIAL que cuentan como bien de lujo. */
  D.BARRIO = [
    null,
    { n: 'Aldea', pop: 1, imp: 1, pide: [] },
    { n: 'Villa', pop: 1.25, imp: 1, pide: ['grano', 'agua'] },
    { n: 'Ciudad', pop: 1.5, imp: 1, pide: ['grano', 'agua', 'templo'] },
    { n: 'Urbs', pop: 1.8, imp: 1.15, pide: ['grano', 'agua', 'templo', 'mercado', 'lujo'] }
  ];
  D.BARRIO_RETRASO = 3;   // meses con déficit antes de bajar un nivel
  D.LUJO = ['vino', 'aceite', 'lana', 'purpura', 'plata'];   // CI-A1 (Anno, 11/12): el aceite y la lana del campo también son lujo de los ricos
  D.LUJO_IMP = 1.25;   // CI-A1: con lujo servido, los ciudadanos pagan un 25 % más de impuesto (licencia de juego)
  /* Clases (Q6). Licencia de juego: tres clases por ciudad (ciudadanos, plebeyos, esclavos) con su ánimo; todos los números son nuestros.
     c.pop es el total; plebeyos = pop - ciu - esc. */
  D.CLASES = {
    escConquista: 0.25,        // parte de la población de una ciudad conquistada que pasa a esclavos
    escRenta: 0,               // denarios/mes por esclavo (0 hasta que Villa esclavista lo cambie)
    escTrabajo: 0.3,           // cada esclavo trabaja 1,3 veces
    impCiu: 2.5,               // impuestos por ciudadano (plebeyo 1, esclavo 0)
    escAnimo: 0.15, escAnimoTope: 15,   // ánimo que pierden los plebeyos por cada punto de % de esclavos (con tope)
    bajo: 30, inquietud: 25, inquietudFel: 8,   // por debajo de 'bajo' la clase rinde la mitad; esclavos por debajo de 'inquietud': -8 de felicidad
    manumision: 55, manumisionTasa: 0.05,       // con este ánimo de esclavos, esta parte se libera cada mes
    ciudadaniaLote: 10, ciudadaniaCoste: 60, ciudadaniaBarrio: 2, ciudadaniaMax: 0.4,
    caraBuena: 60, caraMedia: 35
  };
  D.BARRIO_SERV = { grano: 'Grano', agua: 'Agua', templo: 'Templo', mercado: 'Mercado', lujo: 'Lujo' };
  // mano de obra y mantenimiento (I3): puestos = base + por nivel de aserradero/cantera/mina/granja; la producción de recursos se multiplica por pop/puestos (con suelo)
  D.PUESTOS_BASE = 20; D.PUESTOS_NIVEL = 12; D.MANO_MIN = 0.25;
  D.MANT_EDIF = 0.15; D.MANT_TROPA = 0.35;   // denarios/mes por nivel de edificio no productivo y por punto de «up» de tropa (stipendium)
  /* Solares (I4): los edificios urbanos (solar: 1 en D.BUILD) ocupan uno cuando su nivel es 1 o más; campos y muralla, no.
     Cada ciudad tiene los suyos: D.CITIES[id].solares o 7 + riqueza/2 (nunca más de SOLARES_MAX: ninguna ciudad lo tiene todo). */
  D.SOLARES_BASE = 7; D.SOLARES_MAX = 11;
  /* Tipos de ciudad (licencia de juego): uno por ciudad propia. Los números son multiplicadores que lee game.js.
     rec = producción de materiales, hierro y grano; fel = felicidad; instr = velocidad de instrucción; paga = coste de la paga de la guarnición;
     oroCom = denarios de foro y puerto; mercado = mejora del cambio; viajeMar = tiempo de los viajes por mar; oroPuerto = denarios por nivel de puerto;
     forjaCoste / forjaTiempo = mejoras de la herrería encargadas desde la ciudad. */
  D.TIPO_CAMBIO = 250;
  D.TIPOS = {
    municipio: { n: 'Municipio', i: '🏛️', d: 'Hace de todo: +5 de felicidad.', fel: 5 },
    agraria: { n: 'Colonia agraria', i: '🌾', d: '+25 % de materiales, hierro y grano.', rec: 1.25, afin: 'ca' },
    militar: { n: 'Colonia militar', i: '⚔️', d: 'Instrucción un 25 % más rápida y la paga de su guarnición cuesta un 25 % menos.', instr: 0.8, paga: 0.75, afin: 'gu' },
    emporio: { n: 'Emporio', i: '⚖️', d: '+50 % de los denarios de foro, puerto y rutas. Con mercado, cambias recursos a mejor precio. Una ruta comercial más.', oroCom: 1.5, mercado: 0.05, rutas: 1, afin: 'of' },
    naval: { n: 'Base naval', i: '⚓', d: 'Solo en ciudades con mar: viajes por mar un 25 % más rápidos y +3 denarios por nivel de puerto.', mar: true, viajeMar: 0.75, oroPuerto: 3, afin: 'ma' },
    saber: { n: 'Ciudad de artesanos', i: '🔨', d: 'Las mejoras de la herrería y las investigaciones encargadas desde aquí cuestan y tardan un 25 % menos.', forjaCoste: 0.75, forjaTiempo: 0.75, invCoste: 0.75, invTiempo: 0.75 }
  };
  /* Investigación (I5). Licencia de juego: el árbol de «saberes» (4 ramas, 3 edades) es invención; las fuentes de cada saber son las de gobierno/estudios/P93-ciencia.md §3.
     Los PRECIOS Y MESES SON FIJOS (nada depende de la producción); solo los recorta D.SABER.tope × G.cap(). Aquí solo hay datos: las reglas las lee game.js (G.inv*).
     rama: ca campo, of oficios, gu guerra, ma mar. req: gramática de G.invReq. ef: datos que leen G.invMul/G.invSum y los ganchos de economía. eureka: ciudad que acelera ×4/3. */
  D.SABER = {
    tiempoMul: 1, tope: 0.8,
    techos: { grano: 1.08, crece: 1.20, impuestos: 1.12, oroCom: 1.25, rutaRenta: 1.20, viajeTierra: 3, viajeMar: 6, obra: 0.85, paga: 0.85, instr: 0.90, mor: 3, atk: 1.05, defMuro: 0.15 },
    final: { grano: 1.30, crece: 1.25, impuestos: 1.20, oroCom: 1.40, rutaRenta: 1.40, viajeMin: 3, obra: 0.75, paga: 0.70, instr: 0.78 },
    edadNombres: ['Roma itálica', 'Roma sale al mar', 'Aníbal', 'Roma y los reinos griegos'],
    copia: 0.5, copiaBatalla: 0.15, copiaBajasMin: 60,
    /* Sabios de la Escuela (I5b). Todo número de las reglas está aquí. dotFrac: fracción del aforo; aforo = aforoNivel × nivel de la Escuela;
       calNivel: calidad por nivel; rinde/pagaBase por clase (ple plebeyo, ciu ciudadano, esc maestro esclavo); pagaEdad por edad; paga = base × edad × (1 + S/pagaDiv). */
    dotFrac: [0, 1 / 3, 2 / 3, 1], aforoNivel: 10, calNivel: { 1: 1, 3: 1, 6: 1.1, 10: 1.2 }, rinde: { ple: 1, ciu: 1.6, esc: 1.3 }, pagaBase: { ple: 0.20, ciu: 0.45, esc: 0.10 },
    pagaEdad: [1, 1.25, 1.5, 1.75], pagaDiv: 50, alta: 6, topePob: 0.15, animoMin: 30, velK: 2.4, velR0: 60, velMax: 3, afinMul: 1.25, artesanosMul: 1.12
  };
  const invC = (materiales, denarios, hierro) => ({ grano: 0, denarios, materiales, hierro: hierro || 0 });   // CE2: materiales = madera + piedra de antes, denarios = denarios, hierro el de antes; el grano ya no se pide
  const inv = (id, n, i, rama, edad, req, excl, cost, time, ef, eureka, fuente, dictamen) => { const o = { id, n, i, rama, edad, req, excl, cost, time, ef, fuente, dictamen }; if (eureka) o.eureka = eureka; return o; };
  const IV = [
    inv('griego', 'Preceptores griegos', '📜', 'of', 1, [{ b: ['foro', 1] }], [], invC(90, 50, 10), 12, { abre: 'escuela' }, 0, 'Suetonio, De grammaticis 1; Cicerón, Bruto 72: Livio Andronico, griego de Tarento, enseña hacia 272 a.C. La Escuela como edificio es licencia de juego.', 'probable'),
    inv('apio', 'Obras de Apio Claudio', '🛣️', 'of', 1, [{ b: ['foro', 1] }], [], invC(230, 60, 20), 20, { viajeTierra: { resta: 3, sobre: 3 }, popCap: 1.05, senado: 0.9 }, 0, 'Livio 9.29; Frontino, De aquaeductu 4-6: Vía Apia y Aqua Appia (312 a.C.). RC1-G: el mismo Apio, orador que torció al Senado contra la paz de Pirro (Plutarco, Pirro 18–19), abarata los tratos del Senado. Cifras: licencia de juego.', 'probable'),
    inv('castra', 'Campamento y disciplina', '⛺', 'gu', 1, [{ b: ['cuartel', 1] }], [], invC(120, 50, 110), 16, { mor: 3, paga: 0.95 }, 0, 'Polibio 6.27-39: campamento, castigos y premios.', 'probable'),
    inv('quinque', 'Quinquerreme copiada', '⚓', 'ma', 2, [{ edad: 2 }, { b: ['puerto', 1] }], [], invC(320, 110, 90), 24, { viajeMar: { resta: 3, sobre: 3 } }, 'tarentum', 'Polibio 1.20: Roma copia una nave cartaginesa varada (260 a.C.); Tarento y otros aliados prestan naves (1.20.14). Cifra: licencia de juego.', 'historico'),
    inv('corvus', 'Corvus', '🪝', 'ma', 2, [{ edad: 2 }, { inv: ['quinque'] }], ['remeros'], invC(250, 130, 200), 28, { atkMar: 1.05 }, 0, 'Polibio 1.22: pasarela de abordaje (cotejado en H1). Cifra: licencia de juego.', 'historico'),
    inv('remeros', 'Remeros adiestrados en seco', '🚣', 'ma', 2, [{ edad: 2 }, { inv: ['quinque'] }], ['corvus'], invC(220, 120, 40), 28, { viajeMar: { resta: 3, sobre: 6 } }, 0, 'Polibio 1.21: remeros adiestrados en bancos sobre la arena. Cifra: licencia de juego.', 'historico'),
    inv('fasti', 'Fasti y ley escrita', '⚖️', 'of', 2, [{ edad: 2 }, { b: ['escuela', 1] }], [], invC(140, 130, 10), 24, { inqMeses: 0.6, inqProd: 0.6, peticionNo: 0.75 }, 0, 'Livio 9.46: Cneo Flavio publica el derecho y el calendario (304 a.C.). RC1-G: con la ley a la vista, una petición fallida enfada menos (licencia de juego).', 'probable'),
    inv('vina', 'Viña y olivar', '🍇', 'ca', 2, [{ edad: 2 }, { b: ['granja', 2] }], ['trigo'], invC(260, 130, 20), 28, { oroCom: 1.25, impuestos: 1.08 }, 'agrigentum', 'Catón, De agri cultura 1.7: la viña, primera en rendimiento. Cifras: licencia de juego.', 'probable'),
    inv('trigo', 'Trigo y diezmo de Sicilia', '🌾', 'ca', 2, [{ edad: 2 }, { b: ['granja', 2] }], ['vina'], invC(180, 110, 20), 28, { grano: 1.05, crece: 1.06 }, 0, 'Cicerón, Verrinas 3: lex Hieronica, el diezmo de Hierón que Roma conserva.', 'probable'),
    inv('pilum', 'Pilum y manípulo', '🗡️', 'gu', 2, [{ edad: 2 }, { b: ['cuartel', 2] }], [], invC(120, 140, 200), 26, { atk: 1.03 }, 0, 'Polibio 6.23.9-11 (dentro del tramo 6.21-23 ya cotejado). Cifra: licencia de juego.', 'historico'),
    inv('latif', 'Villa esclavista', '⛓️', 'ca', 3, [{ edad: 3 }, { b: ['granja', 3] }], ['colon'], invC(340, 270, 160), 44, { cl: { escConquista: 0.60, escRenta: 0.20, escAnimo: 0.25, escAnimoTope: 20, manumisionTasa: 0, inquietud: 35 } }, 0, 'Catón, De agri cultura 2.7 y 56-59; la crisis del pequeño campesino es tesis moderna (Toynbee). Cifras: licencia de juego.', 'probable'),
    inv('colon', 'Colonos y asignaciones', '🏡', 'ca', 3, [{ edad: 3 }, { barrio: 2 }], ['latif'], invC(380, 250, 80), 44, { cl: { ciudadaniaCoste: 30, ciudadaniaMax: 0.55, impCiu: 2.9, escConquista: 0.10 }, instr: 0.94 }, 0, 'Polibio 2.21: ley de Flaminio, ager Gallicus (232 a.C.).', 'probable'),
    inv('sambuca', 'Sambuca y arietes', '🪜', 'gu', 3, [{ edad: 3 }, { b: ['puerto', 1] }, { b: ['cuartel', 2] }], ['arquimedes'], invC(420, 290, 260), 44, { brecha: 1 }, 0, 'Polibio 8.4-6 (dentro del tramo 8.5-8 cotejado): Marcelo y las sambucas sobre barcos en Siracusa.', 'historico'),
    inv('arquimedes', 'Máquinas de Arquímedes', '🔭', 'gu', 3, [{ edad: 3 }, { b: ['muralla', 2] }, { o: [{ tiene: ['syracusae'] }, { ciudades: 6 }] }], ['sambuca'], invC(460, 320, 300), 48, { defMuro: 0.025 }, 'syracusae', 'Polibio 8.5-8; Plutarco, Marcelo 15-17 (cotejados). Cifra: licencia de juego.', 'historico'),
    inv('astilleros', 'Astilleros de ribera', '🏗️', 'ma', 3, [{ edad: 3 }, { b: ['puerto', 2] }], ['derrota'], invC(620, 190, 140), 40, { sinBien: 'puerto' }, ['panormus', 'lilybaeum'], 'Polibio 1.20-21: la flota se levanta desde cero. Que sustituya al bien especial: licencia de juego.', 'historico'),
    inv('derrota', 'Derrota mercante', '🧭', 'ma', 3, [{ edad: 3 }, { b: ['mercado', 2] }, { b: ['puerto', 1] }], ['astilleros'], invC(620, 190, 140), 40, { rutas: 1, rutaRenta: 1.15 }, 0, 'Polibio 3.22-25: tratados de comercio Roma-Cartago (ya citado en D.RUTA). Cifras: licencia de juego.', 'historico'),
    inv('medicina', 'Cirujanos griegos', '⚕️', 'of', 3, [{ edad: 3 }, { b: ['escuela', 1] }, { o: [{ y: 219 }, { ciudades: 5 }] }], [], invC(160, 290, 80), 38, { crece: 1.10, herida: -12, fel: -2, favor: { senado: -3, pueblo: 3 } }, 0, 'Plinio, NH 29.12-14: Arcágato, primer médico griego, 219 a.C.; apodado «verdugo»; Catón desconfiaba. Cifras: licencia de juego.', 'probable'),
    inv('magon', 'Tratado de Magón', '📚', 'ca', 4, [{ edad: 4 }, { o: [{ fac: 'cartago' }, { ciudades: 7 }] }], [], invC(500, 430, 70), 68, { grano: 1.03, crece: 1.04, hambre: 0.5 }, 'carthago', 'Plinio, NH 18.22-23 (y Varrón, RR 1.1.10): el Senado manda traducir los 28 libros de Magón tras 146 a.C.', 'probable'),
    inv('perseo', 'Biblioteca del rey Perseo', '🏛️', 'of', 4, [{ edad: 4 }, { b: ['escuela', 2] }, { o: [{ tiene: ['pella'] }, { ciudades: 7 }] }], [], invC(280, 440, 20), 58, { pts: 2, fel: 2 }, 'pella', 'Plutarco, Emilio Paulo 28; Polibio 31.23-25: los libros de Perseo pasan a los hijos de Paulo, entre ellos Escipión Emiliano (168 a.C.).', 'probable'),
    inv('acoger', 'Acoger a los filósofos', '🤝', 'of', 4, [{ edad: 4 }, { b: ['escuela', 2] }], ['expulsar'], invC(80, 360, 10), 38, { impuestos: 1.08, crece: 1.04, pts: 1, fel: -2, favor: { senado: -4, pueblo: 3 }, senado: 0.85 }, 0, 'Plutarco, Catón 22; Gelio 6.14: embajada de Carnéades (155 a.C.). RC1-G: la retórica griega abarata convencer al Senado (licencia de juego).', 'probable'),
    inv('expulsar', 'Expulsar a los filósofos', '🚪', 'of', 4, [{ edad: 4 }, { b: ['escuela', 1] }], ['acoger'], invC(120, 250, 60), 28, { fel: 4, crece: 0.96, favor: { senado: 4, pueblo: -2 } }, 0, 'Suetonio, De rhetoribus 1; Gelio 15.11: expulsión de 161 a.C.', 'probable'),
    inv('hormigon', 'Opus caementicium', '🧱', 'of', 4, [{ edad: 4 }, { b: ['escuela', 1] }], [], invC(580, 300, 60), 48, { obra: 0.88 }, 0, 'Livio 35.10: Pórtico Emilio (193 a.C.), primeros usos del hormigón. Cifra: licencia de juego.', 'probable')
  ];
  D.INVEST = {}; IV.forEach(x => { D.INVEST[x.id] = x; });
  const edad = (id, n, e, req, cost, time, fuente) => ({ id, n, edad: e, req, cost, time, fuente, dictamen: 'licencia de juego' });
  D.EDADES = {
    E2: edad('E2', 'Roma sale al mar', 2, [{ saberes: 2 }, { b: ['foro', 1] }, { ciudades: 2 }], invC(300, 100, 60), 24, 'Polibio 1.5-6 (periodización de 264 a 219 a.C.). La división en edades es licencia de juego.'),
    E3: edad('E3', 'Aníbal', 3, [{ edad: 2 }, { saberes: 5 }, { ramas: 3 }, { ciudades: 3 }, { b: ['mercado', 2] }, { barrio: 2 }], invC(600, 240, 150), 38, 'Hechos de D.EVENTS (218-201 a.C.). La división en edades es licencia de juego.'),
    E4: edad('E4', 'Roma y los reinos griegos', 4, [{ edad: 3 }, { saberes: 9 }, { ramas: 4 }, { ciudades: 5 }, { b: ['templo', 2] }, { barrio: 2 }], invC(1000, 480, 300), 58, 'Polibio 1.1-3 (200-146 a.C.). La división en edades es licencia de juego.')
  };
  /* Bien especial por ciudad (B1). Licencia de juego: el mecanismo «tener acceso abre niveles y tropas» es invención.
     No se almacena: Roma «tiene acceso» a un bien si posee alguna ciudad que lo da (D.CITIES[id].esp), vea G.especiales.
     abre.edificios: pasar del nivel D.ESP_NIVEL en esos edificios pide el bien; abre.tropas: esas tropas piden el bien.
     bono: se aplica una vez al tener acceso (no se acumula por tener dos ciudades). Lo lee game.js con G.bonoMul y G.bonoSum. */
  /* CE3: los requisitos de nivel de edificio de saberes y edades ({ b: [edificio, L] }) están en la escala de cinco niveles: ceil(L viejo / 2). */
  D.ESP_NIVEL = 3;   // CE3: era 6 con diez niveles; con cinco, la mitad redondeada hacia arriba (como G.migrarNiveles)
  /* Rutas comerciales (B2). Licencia de juego: el mecanismo es invención; el trasfondo (los tratados de Roma y Cartago
     regulaban dónde comerciar, Polibio 3.22-25; Hierón II aliado de Roma desde 263, Polibio 1.16) es histórico.
     Renta mensual = (RUTA_BASE + mercado de a + mercado de b si es propia, o RUTA_W por estrella de la ciudad ajena) × 1,5 por mar × oroCom del tipo.
     Máximo de rutas por ciudad: 1 + mercado/3 (+ D.TIPOS[..].rutas). */
  D.RUTA_COSTE = 100; D.RUTA_BASE = 4; D.RUTA_W = 1; D.RUTA_MAR = 1.5; D.RUTA_POR_MERCADO = 3;
  D.ESPECIAL = {
    sal: { n: 'Sal', i: '🧂', d: '+10 % de crecimiento de población.', abre: {}, bono: { crece: 1.1 } },
    vino: { n: 'Vino', i: '🍷', d: '+5 de felicidad en tus ciudades.', abre: {}, bono: { fel: 5 } },
    caballos: { n: 'Caballos', i: '🐎', d: 'Abre los Équites y el establo desde el nivel 7. Instrucción un 10 % más rápida.', abre: { edificios: ['establo'], tropas: ['equites'] }, bono: { instr: 0.9 } },
    hierro: { n: 'Hierro de calidad', i: '⚒️', d: 'Abre los Triarios, y cuartel y herrería desde el nivel 7. Mejoras de la herrería un 10 % más baratas.', abre: { edificios: ['cuartel', 'herreria'], tropas: ['triarii'] }, bono: { forjaCoste: 0.9 } },
    plata: { n: 'Plata', i: '⚪', d: '+10 % de denarios de impuestos.', abre: {}, bono: { impuestos: 1.1 } },
    marmol: { n: 'Mármol', i: '🏛️', d: 'Abre foro y templo desde el nivel 7. Obras un 5 % más rápidas.', abre: { edificios: ['foro', 'templo'] }, bono: { obra: 0.95 } },
    purpura: { n: 'Púrpura', i: '🟣', d: '+10 % de los denarios de foro y puerto.', abre: {}, bono: { oroCom: 1.1 } },
    maderanaval: { n: 'Madera naval', i: '🌲', d: 'Abre el puerto desde el nivel 7. Viajes por mar un 10 % más rápidos.', abre: { edificios: ['puerto'] }, bono: { viajeMar: 0.9 } },
    pieles: { n: 'Pieles', i: '🦌', d: 'La paga de las guarniciones cuesta un 10 % menos.', abre: {}, bono: { paga: 0.9 } }
  };
  /* PN3d: bienes especiales de las polis que no tenían uno de Italia (Corinto, Tebas, Mileto y Calcis). Solo existen en partida de polis:
     al fijar D.polis se meten en D.ESPECIAL y al quitarla salen, para que la campaña de Roma no los pida ni los liste. Fuentes en js/registro.js
     (fichas especialGr). Los efectos son licencia de juego, del tamaño de los de arriba. Las reglas del lujo por comercio o conquista son de AM3. */
  D.ESPECIAL_GR = {
    ceramica: { n: 'Cerámica fina', i: '🏺', d: 'Obras un 10 % más rápidas (tejas y vasos de los alfares).', abre: {}, bono: { obra: 0.9 } },
    anguilas: { n: 'Manjares del lago', i: '🐟', d: '+3 de felicidad en tus ciudades.', abre: {}, bono: { fel: 3 } },
    lanafina: { n: 'Lana fina', i: '🧶', d: '+10 % de los denarios de foro y puerto.', abre: {}, bono: { oroCom: 1.1 } },
    bronce: { n: 'Bronce', i: '🛡️', d: 'Instrucción un 10 % más rápida (armas de bronce a mano).', abre: {}, bono: { instr: 0.9 } }
  };
  D.FORJA_MAX = 5; D.FORJA_BONO = 0.05;
  D.FORJA = {
    armas: { n: 'Armas', i: '🗡️', ef: 'ataque', cost: { hierro: 120, materiales: 40, denarios: 50 }, time: 3 },
    armaduras: { n: 'Armaduras', i: '🛡️', ef: 'defensa', cost: { hierro: 140, materiales: 40, denarios: 50 }, time: 3 }
  };

  // cls: inf, spear (anti-caballería), rng (a distancia), cav, ele, gen
  /* Historia (11/12): descripciones con detalle de época. Polibio 6.21–25 (vélites, hastati, príncipes, triarios, équites); Livio 8.8 (triarios). */
  D.UNITS = {
    // --- Roma ---
    hastati: { n: 'Hastati', g: '⚔', cls: 'inf', atk: 9, def: 9, spd: 32, mor: 60, up: 0.15, time: 0.05, cost: { grano: 15, hierro: 20, denarios: 12 }, req: { cuartel: 1 }, d: 'Los más jóvenes de la legión pesada. Escudo largo, espada corta y dos pila. Chocan los primeros; si ceden, se retiran entre los príncipes.' },
    velites: { n: 'Vélites', g: '➶', cls: 'rng', atk: 4, ratk: 7, def: 4, spd: 40, mor: 45, range: 170, up: 0.1, time: 0.04, cost: { grano: 10, hierro: 8, denarios: 10 }, req: { cuartel: 1 }, d: 'Los más jóvenes y los más pobres. Rodela, jabalinas y, a veces, una piel de lobo sobre el casco para que su centurión los vea. No aguantan el cuerpo a cuerpo.' },
    principes: { n: 'Príncipes', g: '⚔', cls: 'inf', atk: 12, def: 11, spd: 30, mor: 70, up: 0.2, time: 0.07, cost: { grano: 20, hierro: 35, denarios: 18 }, req: { cuartel: 2 }, d: 'Hombres en lo mejor de la edad, en la segunda línea. Quien puede pagarla lleva cota de malla; los demás, una placa de bronce sobre el pecho.' },   // CE3: cuartel 2 (era 3 de 10: ceil(3/2), traducción a cinco niveles)
    triarii: { n: 'Triarios', g: '↟', cls: 'spear', atk: 11, def: 15, spd: 28, mor: 85, up: 0.25, time: 0.09, cost: { grano: 25, hierro: 40, denarios: 27 }, req: { cuartel: 3 }, d: 'Los veteranos, de rodillas tras las otras líneas y con la lanza clavada en el suelo. «Res ad triarios venit»: el asunto ha llegado a los triarios. Frenan a la caballería.' },   // CE3: cuartel 3 (era 5 de 10: ceil(5/2), traducción a cinco niveles)
    equites: { n: 'Équites', g: '♞', cls: 'cav', atk: 14, def: 9, spd: 70, mor: 65, up: 0.4, time: 0.1, cost: { grano: 45, hierro: 30, denarios: 28 }, req: { establo: 1 }, d: 'Hijos de familias ricas que pagan su propio caballo. Antes iban sin coraza y con lanzas que se partían al primer golpe; ahora copian el equipo de los griegos. Buenos por los flancos.' },
    vigiles: { n: 'Guardia urbana', lic: 'En la República no hubo un cuerpo con ese nombre; de noche vigilaban unos triunviros (Livio 9.46)', g: '⚔', cls: 'inf', atk: 6, def: 7, spd: 30, mor: 50, up: 0 },
    // --- otros pueblos ---
    milicia: { n: 'Milicia', lic: 'Leva genérica, no es una tropa concreta de las fuentes', g: '⚔', cls: 'inf', atk: 5, def: 5, spd: 30, mor: 40, up: 0.1 },
    hoplitas: { n: 'Hoplitas', g: '↟', cls: 'spear', atk: 8, def: 12, spd: 27, mor: 65, up: 0.2, time: 0.06, cost: { grano: 18, hierro: 24, denarios: 14 }, req: { cuartel: 1 }, griega: true, d: 'Ciudadanos que pagan su escudo redondo y su lanza, y forman hombro con hombro. En este siglo, muchos luchan ya a sueldo de reyes.' },
    falange: { n: 'Falange', g: '↟', cls: 'spear', atk: 11, def: 14, spd: 22, mor: 75, up: 0.25 },
    peltastas: { n: 'Peltastas', g: '➶', cls: 'rng', atk: 4, ratk: 7, def: 4, spd: 40, mor: 45, range: 170, up: 0.1, time: 0.04, cost: { grano: 10, hierro: 8, denarios: 10 }, req: { cuartel: 1 }, griega: true, d: 'Escudo ligero de media luna y un puñado de jabalinas. Llegan, tiran y se van antes de que la falange pueda darse la vuelta.' },
    honderos: { n: 'Honderos baleares', g: '➶', cls: 'rng', atk: 3, ratk: 8, def: 3, spd: 40, mor: 45, range: 200, up: 0.1 },
    libios: { n: 'Infantería libia', g: '⚔', cls: 'inf', atk: 9, def: 9, spd: 30, mor: 60, up: 0.15 },
    iberos: { n: 'Guerreros íberos', g: '⚔', cls: 'inf', atk: 11, def: 8, spd: 33, mor: 60, up: 0.15 },
    galos: { n: 'Guerreros galos', g: '⚔', cls: 'inf', atk: 13, def: 6, spd: 34, mor: 45, up: 0.15 },
    sagrada: { n: 'Ciudadanos de Cartago', g: '⚔', cls: 'inf', atk: 13, def: 14, spd: 28, mor: 90, up: 0.3 },
    jinetes: { n: 'Jinetes', lic: 'Caballería genérica que sirve a varias facciones', g: '♞', cls: 'cav', atk: 12, def: 8, spd: 70, mor: 60, up: 0.4, time: 0.1, cost: { grano: 45, hierro: 30, denarios: 28 }, req: { establo: 1 }, griega: true, d: 'Hijos de los que tienen tierras y pueden mantener un caballo. Pocos y orgullosos; sirven para los flancos y para perseguir.' },
    numidas: { n: 'Caballería númida', g: '♞', cls: 'cav', atk: 11, def: 7, spd: 82, mor: 60, up: 0.35 },
    tesalios: { n: 'Caballería tesalia', g: '♞', cls: 'cav', atk: 15, def: 10, spd: 72, mor: 75, up: 0.4 },
    elefantes: { n: 'Elefantes de guerra', g: '🐘', cls: 'ele', atk: 13, def: 9, spd: 42, mor: 50, hp: 8, mass: 4, up: 2 },
    general: { n: 'General', lic: 'Un mismo modelo y valores para todos los generales', g: '★', cls: 'gen', atk: 17, def: 16, spd: 68, mor: 100, hp: 3, up: 0 }
  };

  /* CDe1-A: paga de cada tropa por estación (3 meses), igual que MIN.pagaTropa: grano = up × 3, denarios = up × 3 × MANT_TROPA.
     Es un dato derivado para la pantalla: el cobro ya se hace cada mes en game.js (grano: up por hombre; denarios: up × MANT_TROPA). Licencia de juego. */
  for (const k in D.UNITS) { const up = D.UNITS[k].up || 0; D.UNITS[k].paga = { grano: Math.round(up * 3 * 100) / 100, denarios: Math.round(up * 3 * D.MANT_TROPA * 100) / 100 }; }

  D.FACTIONS = {
    roma: { n: 'Roma', col: '#b3261e' },
    cartago: { n: 'Cartago', col: '#7b3fa8', raid: true, from: 264 },
    epiro: { n: 'Epiro', col: '#1f8a9e', raid: true, from: 279 },
    macedonia: { n: 'Macedonia', col: '#2a56b0', raid: true, from: 214 },
    aquea: { n: 'Liga Aquea', art: 'la', col: '#2f8f5a' },
    siracusa: { n: 'Siracusa', col: '#d08a1c' },
    galos: { n: 'Galos ínsubres', art: 'los', col: '#4f7a2a', raid: true, from: 270 },
    etruscos: { n: 'Etruscos', art: 'los', col: '#8a5a2b' },
    campanos: { n: 'Campanos', art: 'los', col: '#a8873f' },   // ya sin ciudades iniciales: solo para partidas guardadas antiguas
    mamertinos: { n: 'Mamertinos', art: 'los', col: '#c25e8a' },
    akragas: { n: 'Akragas', col: '#d4c43a' },
    iberos: { n: 'Íberos', art: 'los', col: '#a04a2a' },
    griegos: { n: 'Colonos griegos', art: 'los', col: '#3aa0a0' }
  };

  // w = riqueza (1-5), wl = muralla, g = guarnición inicial
  // CG4c (licencia de juego): las guarniciones púnicas (g, post.cartago, en228) cuentan cabezas al precio del simulador. Cada tropa cartaginesa
  // × 700 / su precio en js/tropas.js (PRECIO_PUEBLO.cartago: libios 1150, honderos 1600, sagrada 1850, íberos 1000, elefantes 850; los númidas, más
  // baratos, se quedan), a 10. Antes eran cabezas de la batalla vieja (un libio ≈ un hastati); en el simulador un libio vale 1,6 hastati.
  // Cartago misma conserva su guarnición: es la plaza final y cae con el desarme de 149 a.C. (CG10, G.DESARME en game.js).
  D.CITIES = {
    roma: { n: 'Roma', lon: 12.5, lat: 41.9, f: 'roma', esp: 'sal', tipo: 'municipio', solares: 10, w: 3, wl: 1, g: { hastati: 80, velites: 40 }, h: 'La ciudad de las siete colinas. En 280 a.C. domina el Lacio y mira hacia el sur de Italia.' },
    volsinii: { n: 'Volsinii', lon: 12.112, lat: 42.718, f: 'etruscos', esp: 'hierro', tipo: 'militar', w: 2, wl: 1, g: { hoplitas: 60, milicia: 50, peltastas: 20 }, h: 'Última gran ciudad etrusca independiente. Roma la tomó en 264 a.C.' },
    capua: { n: 'Capua', lon: 14.255, lat: 41.083, f: 'roma', esp: 'caballos', tipo: 'agraria', w: 3, wl: 1, g: { hoplitas: 30, milicia: 30 }, post: { cartago: { hoplitas: 60, milicia: 60, jinetes: 30, libios: 40 } }, h: 'La ciudad más rica de Campania, aliada de Roma desde 338 a.C. (Livio 8.14). Se pasó a Aníbal tras Cannas (216 a.C.) y Roma la recuperó en 211 a.C.' },
    tarentum: { n: 'Tarentum', lon: 17.2, lat: 40.6, f: 'epiro', esp: 'caballos', tipo: 'naval', w: 3, wl: 2, g: { falange: 120, hoplitas: 80, peltastas: 50, tesalios: 40, elefantes: 6 }, gen: { n: 'Pirro de Epiro', mando: 4, disc: 3, until: 272 }, h: 'Colonia espartana que llamó en su ayuda al rey Pirro. Cayó ante Roma en 272 a.C.' },
    mediolanum: { n: 'Mediolanum', lon: 9.2, lat: 45.4, f: 'galos', esp: 'pieles', tipo: 'militar', w: 2, wl: 0, g: { galos: 260, jinetes: 40 }, h: 'Capital de los galos ínsubres. Tomada por Marcelo y Escipión Calvo en 222 a.C.' },
    messana: { n: 'Messana', lon: 15.55, lat: 38.3, f: 'mamertinos', esp: 'vino', tipo: 'naval', w: 2, wl: 1, g: { milicia: 60, hoplitas: 60, peltastas: 30 }, h: 'Ocupada por los mamertinos, mercenarios campanos de Agatocles (Polibio 1.7-8). Su petición de auxilio desató la Primera Guerra Púnica (264 a.C.).' },
    syracusae: { n: 'Syracusae', lon: 15.287, lat: 37.075, f: 'siracusa', esp: 'marmol', tipo: 'emporio', w: 4, wl: 4, g: { hoplitas: 180, peltastas: 80, jinetes: 40 }, h: 'La mayor ciudad griega de Occidente. Defendida por las máquinas de Arquímedes, cayó ante Marcelo en 212 a.C.' },
    agrigentum: { n: 'Agrigentum', lon: 13.585, lat: 37.305, f: 'akragas', esp: 'vino', tipo: 'agraria', w: 3, wl: 2, g: { hoplitas: 120, peltastas: 60, jinetes: 30 }, post: { cartago: { libios: 90, iberos: 40, honderos: 20, numidas: 30 } }, h: 'Ciudad griega e independiente en 280 a.C. Cartago la hizo su base en 262 a.C. y Roma la tomó ese mismo año (Polibio 1.17-19).' },
    // V10a (licencia de juego): las guarniciones cartaginesas (g) van ×5. Con las de antes el bot tomaba Cartago 10 de 10 veces hacia el 250 a.C., antes de Aníbal; ahora 7 de 10, entre 199 y 147 a.C. Se suben todas a la vez para que la escaramuza contra Cartago (G.escaramuza, misma mezcla) no cambie.
    panormus: { n: 'Panormus', lon: 13.35, lat: 38.2, f: 'cartago', esp: 'sal', tipo: 'emporio', w: 3, wl: 2, g: { libios: 490, honderos: 110, numidas: 200, elefantes: 21 }, h: 'Puerto púnico. En 250 a.C. Metelo capturó aquí los elefantes de Asdrúbal.' },
    lilybaeum: { n: 'Lilybaeum', lon: 12.3, lat: 37.75, f: 'cartago', esp: 'sal', tipo: 'militar', w: 3, wl: 4, g: { libios: 610, iberos: 280, honderos: 110, numidas: 200 }, h: 'Fortaleza cartaginesa que resistió nueve años de asedio romano (250–241 a.C.).' },
    carales: { n: 'Carales', lon: 9.1, lat: 39.25, f: 'cartago', esp: 'sal', w: 2, wl: 1, g: { libios: 300, honderos: 90, milicia: 200 }, h: 'Puerto púnico de Cerdeña. Roma se anexionó la isla en 238 a.C.' },
    emporion: { n: 'Emporion', lon: 3.1, lat: 42.15, f: 'griegos', esp: 'vino', tipo: 'emporio', w: 2, wl: 1, g: { hoplitas: 70, peltastas: 30, milicia: 30 }, h: 'Colonia focense. Aquí desembarcó Cneo Escipión en 218 a.C. para iniciar la conquista de Hispania.' },
    saguntum: { n: 'Saguntum', lon: -0.3, lat: 39.7, f: 'iberos', esp: 'hierro', tipo: 'militar', w: 2, wl: 2, g: { iberos: 180, honderos: 40, jinetes: 20 }, h: 'Su asedio por Aníbal en 219 a.C. fue el casus belli de la Segunda Guerra Púnica.' },
    carthagonova: { n: 'Carthago Nova', antes: { n: 'Poblado íbero', hasta: 228 }, lon: -1.0, lat: 37.6, f: 'iberos', esp: 'plata', w: 1, wl: 1, g: { iberos: 60, honderos: 20, jinetes: 8 }, en228: { w: 4, wl: 3, g: { libios: 130, iberos: 110, honderos: 30, numidas: 60, elefantes: 7 } }, h: 'En 280 a.C. era un poblado íbero junto a la bahía (probable; su tamaño es licencia de juego). Hacia 228 a.C. Asdrúbal fundó aquí Carthago Nova, capital bárcida de Hispania y sus minas de plata. Escipión la tomó por sorpresa en 209 a.C.' },
    ambracia: { n: 'Ambracia', lon: 20.9, lat: 39.2, f: 'epiro', esp: 'pieles', w: 2, wl: 2, g: { falange: 140, peltastas: 60, tesalios: 40 }, h: 'Capital del rey Pirro de Epiro. Saqueada por Roma en 189 a.C.' },
    pella: { n: 'Pella', lon: 22.5, lat: 40.8, f: 'macedonia', esp: 'marmol', tipo: 'militar', w: 4, wl: 3, g: { falange: 320, peltastas: 100, tesalios: 100 }, h: 'Capital de Macedonia, cuna de Alejandro. El reino cayó tras Pidna (168 a.C.).' },
    corinthus: { n: 'Corinthus', lon: 22.9, lat: 37.9, f: 'macedonia', esp: 'marmol', tipo: 'emporio', w: 4, wl: 3, g: { falange: 200, peltastas: 100, tesalios: 50 }, post: { aquea: { hoplitas: 300, peltastas: 100, jinetes: 50 } }, h: 'Con guarnición macedonia (probable ya en 280 a.C.). Arato la liberó hacia 243 a.C. y entró en la Liga Aquea (Polibio 2.43). Arrasada por Lucio Mumio en 146 a.C., el mismo año que Cartago.' },
    carthago: { n: 'Carthago', lon: 10.3, lat: 36.85, f: 'cartago', esp: 'purpura', tipo: 'emporio', w: 5, wl: 6, g: { sagrada: 1500, libios: 2000, iberos: 750, honderos: 600, numidas: 600, elefantes: 100 }, gen: { n: 'Asdrúbal el Beotarca', mando: 3, disc: 4, from: 149, until: 0 }, h: 'La gran rival de Roma. Escipión Emiliano la destruyó en 146 a.C.' },
    // --- J4a: ciudades nuevas por región (fuentes y dictamen en js/registro.js). Etruria (H11c: Livio 28.45), Campania, Galia, Hispania y África ---
    perusia: { n: 'Perusia', lon: 12.39, lat: 43.11, f: 'etruscos', esp: 'maderanaval', tipo: 'militar', w: 2, wl: 2, g: { hoplitas: 50, milicia: 50, peltastas: 20 }, h: 'Ciudad etrusca en lo alto de un monte. Livio cuenta que en 205 a.C. ofreció abeto para las naves de Escipión (28.45).' },
    clusium: { n: 'Clusium', lon: 11.95, lat: 43.02, f: 'etruscos', esp: 'maderanaval', w: 2, wl: 1, g: { hoplitas: 40, milicia: 50, peltastas: 20 }, h: 'Ciudad etrusca de la que se contaba que Porsenna fue rey. En 205 a.C. dio abeto para las naves de Escipión (Livio 28.45).' },
    rusellae: { n: 'Rusellae', lon: 11.15, lat: 42.76, f: 'etruscos', esp: 'maderanaval', w: 1, wl: 1, g: { hoplitas: 30, milicia: 40, peltastas: 10 }, h: 'Ciudad etrusca cercana a la costa. Roma la tomó hacia 294 a.C. y en 205 dio abeto para las naves de Escipión (Livio 28.45).' },
    neapolis: { n: 'Neapolis', lon: 14.25, lat: 40.85, f: 'griegos', esp: 'sal', tipo: 'naval', w: 3, wl: 2, g: { hoplitas: 60, milicia: 60, peltastas: 20 }, h: 'Colonia griega de la bahía de Campania, aliada de Roma desde 326 a.C. con un pacto igual para ambas (Livio 8.26). Aportaba naves a Roma.' },
    massalia: { n: 'Massalia', lon: 5.37, lat: 43.3, f: 'griegos', esp: 'vino', tipo: 'emporio', w: 3, wl: 3, g: { hoplitas: 100, peltastas: 40, milicia: 60 }, h: 'Colonia focense de la costa gala, fiel aliada de Roma (Polibio 3.95). Dio informes a Roma sobre el avance de Aníbal.' },
    tarraco: { n: 'Tarraco', lon: 1.25, lat: 41.12, f: 'iberos', esp: 'vino', w: 1, wl: 1, g: { iberos: 60, honderos: 20, jinetes: 10 }, h: 'Puerto de la costa ibera. En 218 a.C. Cneo Escipión lo hizo base de Roma en Hispania (Livio 21.61).' },
    gades: { n: 'Gades', lon: -6.29, lat: 36.53, f: 'cartago', esp: 'sal', tipo: 'emporio', w: 3, wl: 2, g: { libios: 300, iberos: 280, honderos: 90, numidas: 100 }, h: 'Colonia fenicia en el extremo occidental. Fue base de Cartago hasta que se rindió a Roma en 206 a.C. (Livio 28.37).' },
    hadrumetum: { n: 'Hadrumetum', lon: 10.64, lat: 35.83, f: 'cartago', esp: 'sal', tipo: 'naval', w: 2, wl: 2, g: { libios: 300, honderos: 70, numidas: 200 }, h: 'Segundo puerto de Cartago en África. Aníbal desembarcó aquí al volver de Italia en 203 a.C. (Livio 30.25).' }
  };

  /* Nombre según la fecha. `n` es el NOMBRE ACTUAL de la ciudad: en las ciudades con `antes` es un getter que mira D.anio
     (año a.C. en curso; game.js lo fija en newGame, cargar y tick). En 280 a.C. Carthago Nova se llama «Poblado íbero»:
     nombre genérico y licencia de juego (las fuentes no dan ninguno). Pasado el año `hasta` (al llegar a él ya cuenta) se ve el nombre final. */
  D.anio = D.START_YEAR;
  const NOMBRE_FINAL = {};
  D.nombreCiudad = (id, anio) => { const c = D.CITIES[id]; return c.antes && anio > c.antes.hasta ? c.antes.n : (NOMBRE_FINAL[id] !== undefined ? NOMBRE_FINAL[id] : c.n); };
  Object.keys(D.CITIES).forEach(id => { const c = D.CITIES[id]; if (!c.antes) return; NOMBRE_FINAL[id] = c.n; Object.defineProperty(c, 'n', { enumerable: true, configurable: true, get() { return D.nombreCiudad(id, D.anio); } }); });

  /* PN2: las 8 polis griegas que se pueden elegir en «Partida nueva». Cada una cambia el nombre de la ciudad y del bando del jugador,
     su rasgo (un bono pequeño), un edificio propio (existe en D.BUILD; empieza un nivel más alto), una tropa propia y la leva inicial.
     Colores, lujo y su origen: los de js/gfx/mapa-grecia-datos.js (una prueba comprueba que coinciden). Fuentes en js/registro.js.
     TODOS LOS NÚMEROS (bonos, leva) SON LICENCIA DE JUEGO: no vienen de las fuentes. bono usa las claves de G.bonoMul (productos) y G.bonoSum (fel, suma).
     tropa.id es una unidad griega de D.UNITS (hoplitas, peltastas o jinetes); tropa.n es el nombre local que ve el jugador. */
  /* H6 (25/12): Esparta no nace con la agogé. La partida de polis empieza en 800 a.C.; hasta D.LEYES_LICURGO es una ciudad de cuatro aldeas, y las leyes de Licurgo
     traen la agogé y la moneda de hierro (D.HECHOS_POLIS). El año es licencia de juego: los antiguos no se ponían de acuerdo (Plutarco, Licurgo 1). D.POLIS.esparta mira el año en curso (D.anio),
     así que no hay nada que guardar. En la portada (sin polis abierta) se ve como empieza. */
  D.LEYES_LICURGO = 795;
  const ESP_ANTES = { lema: 'Cuatro aldeas sin muralla junto al Eurotas',
    rasgo: { n: 'Cuatro aldeas en armas', d: 'Instruir tropas es un 8 % más rápido. En ' + D.LEYES_LICURGO + ' a.C. llegan las leyes de Licurgo: la agogé y la moneda de hierro.', bono: { instr: 0.92 } },
    edificio: { id: 'cuartel', n: 'Casa de guerreros', d: 'Donde se juntan los hombres de las aldeas para la guerra. Con las leyes de Licurgo será la agogé.' },
    tropa: { id: 'hoplitas', n: 'Guerreros de las aldeas', d: 'Hombres de las cuatro aldeas, con lanza y escudo. Con las leyes de Licurgo serán los espartiatas.' } };
  const ESP_LEYES = { lema: 'Soldados desde niños; moneda de hierro',
    rasgo: { n: 'La agogé', d: 'Instruir tropas es un 15 % más rápido y el comercio da un 10 % menos de oro (moneda de hierro).', bono: { instr: 0.85, oroCom: 0.90 } },
    edificio: { id: 'cuartel', n: 'Agogé', d: 'La educación militar de los jóvenes espartanos.' },
    tropa: { id: 'hoplitas', n: 'Espartiatas', d: 'Ciudadanos-soldado de Esparta, la mejor infantería pesada.' } };
  const ESP = () => (D.polis && D.anio <= D.LEYES_LICURGO ? ESP_LEYES : ESP_ANTES);
  /* Hechos propios de una polis (los de D.EVENTS son de la campaña de Roma y no saltan aquí). y = año a.C.; mismo aspecto que un hecho. s.evP guarda los que ya salieron. */
  D.HECHOS_POLIS = { esparta: [
    { y: D.LEYES_LICURGO, t: 'Las leyes de Licurgo', x: 'Licurgo vuelve de sus viajes y cambia Esparta de arriba abajo. Los hombres cenan juntos, en mesas de quince. El oro y la plata se prohíben: la moneda será de hierro, pesada y fea. Y a los siete años cada niño deja su casa para criarse con los demás. A eso lo llamarán la agogé.\n\nEn el juego: tus tropas se instruyen un 15 % más rápido y tus soldados son ya espartiatas, pero el comercio da un 10 % menos.',
      fuente: 'Plutarco, Licurgo 1, 9, 12 y 16', dictamen: 'probable', lic: 'El año es licencia de juego: unos antiguos ponen a Licurgo en 776 a.C. y otros mucho antes. Muchos historiadores dudan de que existiera y creen que estas costumbres nacieron más tarde y poco a poco' },
    { y: 743, t: 'La guerra de Mesenia', x: 'Al otro lado del monte Taigeto está Mesenia, con la mejor tierra del Peloponeso. Esparta la quiere. La guerra durará veinte años, hasta que caiga la fortaleza del monte Itome. Los mesenios que se queden trabajarán su propia tierra para sus nuevos amos: serán ilotas.',
      fuente: 'Pausanias 4.5–4.13', dictamen: 'probable', lic: 'Fechas de Pausanias (743–724 a.C.), que escribe nueve siglos después; la arqueología la pone hacia 730–710' },
    { y: 706, t: 'Los hijos sin padre fundan Tarento', x: 'En los años de guerra nacieron en Esparta muchos niños a los que nadie quiso reconocer. Los llaman partenias, «hijos de doncellas». No les dan tierra ni voto. Falanto los embarca hacia Italia, y allí fundan Taras: la Tarento que un día llamará a Pirro contra Roma.',
      fuente: 'Estrabón 6.3.2–3; Eusebio (706 a.C.)', dictamen: 'probable' },
    { y: 669, t: 'Derrota en Hisias', x: 'Los de Argos esperan a los espartanos en Hisias y los vencen. En el camino quedan las tumbas comunes de los argivos. Esparta tardará en olvidarlo.',
      fuente: 'Pausanias 2.24.7', dictamen: 'probable', lic: 'Solo la cuenta Pausanias; algunos historiadores dudan de que ocurriera' }
  ] };
  D.POLIS = {
    atenas: { n: 'Atenas', color: '#2f5fa8', sello: 'ΑΘΕ', lema: 'Plata del Laurion y la flota del Pireo', lujo: 'plata', lujoN: 'Plata', lujoDe: 'minas del Laurion',
      rasgo: { n: 'Plata del Laurion', d: 'Los impuestos rinden un 10 % más.', bono: { impuestos: 1.10 } },
      edificio: { id: 'puerto', n: 'El Pireo', d: 'Puerto de guerra y comercio de Atenas.' },
      tropa: { id: 'peltastas', n: 'Peltastas tracios', d: 'Tropa ligera con jabalinas, contratada en el norte.' },
      heroe: 'Polemarco de Atenas', leva: { hoplitas: 25, peltastas: 25 } },
    esparta: { n: 'Esparta', color: '#a8262b', sello: 'Λ', get lema() { return ESP().lema; }, lujo: 'purpura', lujoN: 'Púrpura', lujoDe: 'caracolas de Laconia y Citera',
      get rasgo() { return ESP().rasgo; }, get edificio() { return ESP().edificio; }, get tropa() { return ESP().tropa; },
      heroe: 'Polemarco de Esparta', leva: { hoplitas: 50, peltastas: 8 } },
    corinto: { n: 'Corinto', color: '#b7791f', sello: 'Ϙ', lema: 'Ciudad de dos mares y del díolkos', lujo: 'ceramica', lujoN: 'Cerámica fina', lujoDe: 'vasos corintios',
      rasgo: { n: 'Ciudad de dos mares', d: 'El comercio da un 15 % más de oro.', bono: { oroCom: 1.15 } },
      edificio: { id: 'mercado', n: 'Díolkos', d: 'Camino de piedra para arrastrar barcos por el istmo.' },
      tropa: { id: 'hoplitas', n: 'Hoplitas corintios', d: 'Infantería pesada de la ciudad rica del istmo.' },
      heroe: 'Polemarco de Corinto', leva: { hoplitas: 35, peltastas: 15 } },
    argos: { n: 'Argos', color: '#5d7a2c', sello: 'ΑΡ', lema: 'El Hereo y la llanura de caballos', lujo: 'caballos', lujoN: 'Caballos', lujoDe: 'la llanura «criadora de caballos»',
      rasgo: { n: 'El Hereo', d: 'La gente está más contenta: +3 de felicidad.', bono: { fel: 3 } },
      edificio: { id: 'templo', n: 'Hereo', d: 'El gran santuario de Hera, entre Argos y Micenas.' },
      tropa: { id: 'hoplitas', n: 'Los Mil', d: 'Cuerpo escogido de infantería pesada de Argos.' },
      heroe: 'Polemarco de Argos', leva: { hoplitas: 40, peltastas: 10 } },
    tebas: { n: 'Tebas', color: '#7a4a9a', sello: 'ΘΕ', lema: 'Llanura de Beocia y caballería', lujo: 'anguilas', lujoN: 'Manjares del lago', lujoDe: 'anguilas del lago Copais',
      rasgo: { n: 'Llanura de Beocia', d: 'La población crece un 10 % más deprisa.', bono: { crece: 1.10 } },
      edificio: { id: 'granja', n: 'Llanura beocia', d: 'Campos de cereal de la llanura de Beocia.' },
      tropa: { id: 'jinetes', n: 'Caballería beocia', d: 'Jinetes de la llanura, famosos en toda Grecia.' },
      heroe: 'Polemarco de Tebas', leva: { hoplitas: 25, jinetes: 12, peltastas: 8 } },
    megara: { n: 'Mégara', color: '#3d8c8c', sello: 'ΜΕ', lema: 'Madre de colonias y viajes por mar', lujo: 'sal', lujoN: 'Sal', lujoDe: 'salinas de la costa',
      rasgo: { n: 'Madre de colonias', d: 'Los viajes por mar tardan un 10 % menos.', bono: { viajeMar: 0.90 } },
      edificio: { id: 'puerto', n: 'Nisea', d: 'Puerto de Mégara en el golfo Sarónico.' },
      tropa: { id: 'peltastas', n: 'Epibatas megareos', d: 'Soldados de a bordo, ligeros y de mucho mar.' },
      heroe: 'Polemarco de Mégara', leva: { hoplitas: 20, peltastas: 30 } },
    mileto: { n: 'Mileto', color: '#c4577a', sello: 'ΜΙ', lema: 'Calles en damero y lana fina', lujo: 'lana', bien: 'lanafina', lujoN: 'Lana fina', lujoDe: 'lana milesia',
      rasgo: { n: 'Calles en damero', d: 'Las obras cuestan un 8 % menos (el plano de Hipódamo).', bono: { obra: 0.92 } },
      edificio: { id: 'mercado', n: 'Ágora de Mileto', d: 'Plaza de mercado en una ciudad trazada a cordel.' },
      tropa: { id: 'peltastas', n: 'Peltastas jonios', d: 'Tropa ligera de las ciudades de Jonia.' },
      heroe: 'Polemarco de Mileto', leva: { hoplitas: 25, peltastas: 25 } },
    calcis: { n: 'Calcis', color: '#8c6a3d', sello: 'ΧΑ', lema: 'Bronce y hierro de Eubea', lujo: 'bronce', lujoN: 'Bronce', lujoDe: 'talleres de bronce',
      rasgo: { n: 'Bronce de Eubea', d: 'Las mejoras de armas y armaduras cuestan un 15 % menos.', bono: { forjaCoste: 0.85 } },
      edificio: { id: 'mina', n: 'Minas de Eubea', d: 'Minas de cobre y hierro de la isla.' },
      tropa: { id: 'jinetes', n: 'Hipóbotas', d: 'Los grandes terratenientes de Calcis, a caballo.' },
      heroe: 'Polemarco de Calcis', leva: { hoplitas: 30, jinetes: 10, peltastas: 10 } }
  };
  /* PN3: almacén al empezar una partida de polis (unas materias básicas; licencia de juego) */
  D.POLIS_RES = { grano: 250, denarios: 250, materiales: 400, hierro: 150 };   // PN3b: 250 (antes 400) para que el trigo del primer invierno quepa en el almacén (Tebas, con dos granjas, también) y no salga nada en rojo
  D.POLIS_ORDEN = ['atenas', 'esparta', 'corinto', 'argos', 'tebas', 'megara', 'mileto', 'calcis'];
  /* Con polis elegida (D.polis = id; lo fijan G.newGame y G.load) la ciudad y el bando del jugador llevan su nombre. Sin polis, «Roma» como siempre. */
  { let pv = null; Object.defineProperty(D, 'polis', { enumerable: true, configurable: true, get() { return pv; },
      set(v) { pv = v; const on = !!(v && D.POLIS[v]); for (const k in D.ESPECIAL_GR) { if (on) D.ESPECIAL[k] = D.ESPECIAL_GR[k]; else delete D.ESPECIAL[k]; } } }); }   // PN3d: los bienes griegos, solo con polis
  D.polis = null;
  /* PN3d: el bien especial de cada polis (clave de D.ESPECIAL): su lujo, salvo Mileto, cuya «lana» ya es un bien de la agricultura (D.BIENES_AGRO) */
  D.bienPolis = id => { const f = D.POLIS[id]; return f ? (f.bien || f.lujo) : undefined; };
  { const pn = (f, p) => D.polis && D.POLIS[D.polis] ? D.POLIS[D.polis][p] : f;
    Object.defineProperty(D.CITIES.roma, 'n', { enumerable: true, configurable: true, get() { return pn('Roma', 'n'); } });
    Object.defineProperty(D.FACTIONS.roma, 'n', { enumerable: true, configurable: true, get() { return pn('Roma', 'n'); } });
    { const h0 = D.CITIES.roma.h; Object.defineProperty(D.CITIES.roma, 'h', { enumerable: true, configurable: true, get() { return D.polis && D.POLIS[D.polis] ? D.POLIS[D.polis].lema + '.' : h0; } }); }   // AM4: la hoja de tu polis no habla de las siete colinas
    Object.defineProperty(D.FACTIONS.roma, 'col', { enumerable: true, configurable: true, get() { return pn('#b3261e', 'color'); } });
    /* PN3: en partida de polis el foro se llama «Ágora» (mismo edificio, mismas reglas) */
    Object.defineProperty(D.BUILD.foro, 'n', { enumerable: true, configurable: true, get() { return D.polis && D.POLIS[D.polis] ? 'Ágora' : 'Foro'; } });
    Object.defineProperty(D.LEVA_FICHAS.campo_marte, 'n', { enumerable: true, configurable: true, get() { return D.polis && D.POLIS[D.polis] ? 'Campo de armas' : 'Campo de Marte'; } }); }

  /* PN3c: rivales griegas en la partida de polis (en vez de las ciudades de Italia). Solo existen mientras hay abierta una partida de polis
     nueva (s.region 'grecia'); D.ponPolis las mete y las quita, como las colonias. La campaña de Roma no las ve nunca.
     Sitio (lon, lat): el de js/gfx/mapa-grecia-datos.js (fuente: gobierno/historia/AM2-mapa-grecia.md), con el mismo id: el mapa de Grecia
     las pinta en su sitio. Licencia de juego: guarnición = 3 × la leva de su ficha D.POLIS; riqueza (w), muralla (wl) y caminos, de juego.
     Esparta sin muralla (no la tuvo hasta época helenística: Pausanias 7.8.5). Su bien especial es su lujo (PN3d: las 8 tienen uno; D.bienPolis). */
  D.POLIS_GR = {
    atenas: { lon: 23.73, lat: 37.98, tipo: 'naval', w: 3, wl: 1, costa: true },
    esparta: { lon: 22.43, lat: 37.07, tipo: 'militar', w: 3, wl: 0, costa: false },
    corinto: { lon: 22.88, lat: 37.905, tipo: 'emporio', w: 3, wl: 1, costa: true },
    argos: { lon: 22.72, lat: 37.63, tipo: 'agraria', w: 2, wl: 1, costa: true },
    tebas: { lon: 23.32, lat: 38.32, tipo: 'agraria', w: 2, wl: 1, costa: false },
    megara: { lon: 23.34, lat: 38.0, tipo: 'naval', w: 2, wl: 1, costa: true },
    mileto: { lon: 27.28, lat: 37.53, tipo: 'naval', w: 3, wl: 1, costa: true },
    calcis: { lon: 23.6, lat: 38.46, tipo: 'naval', w: 2, wl: 1, costa: true }
  };
  D.POLIS_CAMINOS = [['megara', 'corinto'], ['corinto', 'argos'], ['argos', 'esparta'], ['megara', 'atenas'], ['megara', 'tebas'], ['atenas', 'tebas'], ['tebas', 'calcis'], ['atenas', 'mileto', 1], ['calcis', 'mileto', 1]];
  D.polisGr = false;   // true: la partida abierta es de polis con rivales griegas (tu polis está en Grecia, no en el sitio de Roma)
  D.ponPolis = function (p, griegas) {
    for (const id of Object.keys(D.CITIES)) if (D.CITIES[id].griega) delete D.CITIES[id];
    for (const id of Object.keys(D.FACTIONS)) if (D.FACTIONS[id].griega) delete D.FACTIONS[id];
    for (let i = D.EDGES.length - 1; i >= 0; i--) if (!D.CITIES[D.EDGES[i][0]] || !D.CITIES[D.EDGES[i][1]] || D.EDGES[i].griega) D.EDGES.splice(i, 1);
    delete D.REGIONES.grecia; D.polisGr = false;
    if (!p || !griegas || !D.POLIS[p]) return false;
    const otras = D.POLIS_ORDEN.filter(id => id !== p);
    for (const id of otras) {
      const f = D.POLIS[id], q = D.POLIS_GR[id], g = {};
      for (const k in f.leva) g[k] = f.leva[k] * 3;
      D.CITIES[id] = { n: f.n, lon: q.lon, lat: q.lat, f: id, esp: D.bienPolis(id), tipo: q.tipo, w: q.w, wl: q.wl, g, sea: q.costa, griega: true, get h() { return f.lema + '.'; } };   // PN3d: el lujo va en su línea «Lujo: …» de la hoja, como en tu polis
      D.FACTIONS[id] = { n: f.n, col: f.color, raid: true, from: 280, griega: true };
    }
    for (const e of D.POLIS_CAMINOS) { const a = e[0] === p ? 'roma' : e[0], b = e[1] === p ? 'roma' : e[1], r = [a, b, !!e[2]]; r.griega = true; D.EDGES.push(r); }
    D.REGIONES.grecia = { n: 'Grecia', ciudades: ['roma'].concat(otras), hechos: [], capitalRival: null, hasta: D.REGIONES.italia.hasta,
      final: { gana: 'Dominas Grecia en {anio} a.C.', agota: 'Ha pasado el plazo de la partida y Grecia no es tuya.' },
      camara: { lon: D.POLIS_GR[p].lon, lat: D.POLIS_GR[p].lat, zoom: 3.2 } };
    D.polisGr = true; return true;
  };
  /* tu polis, en su sitio de Grecia (solo con rivales griegas: las partidas de polis anteriores siguen en el sitio de Roma) */
  for (const k of ['lon', 'lat']) { const v0 = D.CITIES.roma[k]; Object.defineProperty(D.CITIES.roma, k, { enumerable: true, configurable: true, get() { return D.polisGr && D.POLIS_GR[D.polis] ? D.POLIS_GR[D.polis][k] : v0; } }); }
  /* el bien especial de tu polis es su lujo (PN3d: las 8 tienen uno; antes salía «Sal», el de Roma) */
  { const e0 = D.CITIES.roma.esp; Object.defineProperty(D.CITIES.roma, 'esp', { enumerable: true, configurable: true, get() { return D.polis && D.POLIS[D.polis] ? D.bienPolis(D.polis) : e0; } }); }

  // [a, b, marítima]
  D.EDGES = [
    ['roma', 'volsinii'], ['roma', 'capua'], ['roma', 'carales', 1], ['roma', 'emporion', 1],
    ['volsinii', 'mediolanum'], ['mediolanum', 'emporion'],
    ['capua', 'tarentum'], ['capua', 'messana'], ['tarentum', 'messana', 1], ['tarentum', 'ambracia', 1],
    ['messana', 'syracusae'], ['messana', 'panormus'], ['syracusae', 'agrigentum'], ['agrigentum', 'lilybaeum'], ['panormus', 'lilybaeum'],
    ['lilybaeum', 'carthago', 1], ['carales', 'carthago', 1], ['carales', 'emporion', 1],
    ['emporion', 'saguntum'], ['saguntum', 'carthagonova'], ['carthagonova', 'carthago', 1],
    ['ambracia', 'pella'], ['ambracia', 'corinthus'], ['pella', 'corinthus'],
    // J4a: rutas nuevas, AL FINAL para no cambiar el número de los caminos 1 a 16 (sus sitios van por número)
    ['volsinii', 'perusia'], ['volsinii', 'clusium'], ['volsinii', 'rusellae'], ['capua', 'neapolis'],
    ['emporion', 'tarraco'], ['tarraco', 'saguntum'], ['carthago', 'hadrumetum'],
    ['roma', 'massalia', 1], ['emporion', 'massalia', 1], ['carthagonova', 'gades', 1], ['neapolis', 'messana', 1], ['hadrumetum', 'lilybaeum', 1]
  ];

  for (const e of D.EDGES) if (e[2]) { D.CITIES[e[0]].sea = true; D.CITIES[e[1]].sea = true; }   // ciudades con salida al mar

  /* ---------- GM15b: sitios de los caminos de tierra (gobierno/historia/sitios-de-los-caminos.md, ficha GM15a) ----------
     Camino c = el c-ésimo trayecto de TIERRA de D.EDGES (1 a 16); su punto 0 es la ciudad e[0] y el 1, la e[1].
     Cada sitio: [camino, altura (0 a 1 en el camino), rasgo, id, nombre, trigal?]. Rasgo: rio | loma | bosque | llano. «Trigal» es una variante de llano
     (cuenta como llano para el terreno; esconde como el bosque cuando se escriba esa regla). La altura es la proyección del sitio sobre la recta del camino:
     licencia de juego (los caminos del juego son rectas entre ciudades). Cada sitio tiene su ficha en js/registro.js; las citas no cotejadas NO salen en pantalla. */
  const SITIOS_FILAS = [
    [1, 0.10, 'rio', 'tiber', 'Tíber'], [1, 0.40, 'llano', 'vadimon', 'Lago Vadimón'], [1, 0.50, 'bosque', 'ciminio', 'Bosque Ciminio'],
    [2, 0.25, 'loma', 'albanos', 'Montes Albanos'], [2, 0.55, 'rio', 'liris', 'Río Liris'], [2, 0.85, 'loma', 'massico', 'Monte Massico'],
    [3, 0.10, 'loma', 'trasimeno', 'Lago Trasimeno'], [3, 0.30, 'rio', 'arno', 'Valle del Arno'], [3, 0.85, 'rio', 'trebia', 'Río Trebia'],
    [4, 0.05, 'rio', 'ticino', 'Río Ticino'], [4, 0.35, 'loma', 'alpes', 'Alpes'], [4, 0.70, 'rio', 'rodano', 'Río Ródano'],
    [5, 0.15, 'loma', 'benevento', 'Beneventum'], [5, 0.35, 'rio', 'ausculum', 'Ausculum'], [5, 0.85, 'rio', 'siris', 'Río Siris', 1],
    [6, 0.20, 'rio', 'silaro', 'Río Silaro'], [6, 0.60, 'bosque', 'sila', 'Selva de la Sila'], [6, 0.85, 'loma', 'aspromonte', 'Aspromonte'],
    [7, 0.10, 'llano', 'longano', 'Llano del Longano', 1], [7, 0.60, 'rio', 'simeto', 'Río Símeto', 1], [7, 0.95, 'rio', 'anapo', 'Río Anapo'],
    [8, 0.30, 'bosque', 'nebrodi', 'Montes Nebrodi'], [8, 0.65, 'rio', 'himera', 'Río Himera'], [8, 0.95, 'llano', 'panormus', 'Llano de Panormus'],
    [9, 0.25, 'loma', 'hibleos', 'Montes Hibleos'], [9, 0.55, 'rio', 'gela', 'Río Gela', 1], [9, 0.85, 'rio', 'salso', 'Río Salso'],
    [10, 0.05, 'loma', 'toro', 'Colina Toro'], [10, 0.35, 'rio', 'halico', 'Río Hálico'], [10, 0.95, 'llano', 'lilybaeum', 'Llano de Lilybaeum'],
    [11, 0.05, 'loma', 'hercte', 'Monte Hercte'], [11, 0.55, 'loma', 'erice', 'Monte Érice'], [11, 0.80, 'llano', 'drepana', 'Llanos de Drepana'],
    [12, 0.50, 'loma', 'tarraco', 'Tarraco y Cissa'], [12, 0.70, 'rio', 'ebro', 'Río Ebro'], [12, 0.90, 'llano', 'valencia', 'Llano de Valencia'],
    [13, 0.20, 'rio', 'sucro', 'Río Sucro'], [13, 0.70, 'llano', 'esparto', 'Campo del Esparto'], [13, 0.85, 'rio', 'tader', 'Río Tader'],
    [14, 0.15, 'rio', 'aous', 'Río Aous'], [14, 0.55, 'loma', 'cinoscefalas14', 'Cinoscéfalas'], [14, 0.75, 'rio', 'tempe14', 'Valle de Tempe'],
    [15, 0.45, 'loma', 'termopilas15', 'Termópilas'], [15, 0.65, 'loma', 'parnaso', 'Parnaso'], [15, 0.85, 'llano', 'beocia', 'Llanura de Beocia', 1],
    [16, 0.30, 'rio', 'tempe16', 'Valle de Tempe'], [16, 0.50, 'loma', 'cinoscefalas16', 'Cinoscéfalas'], [16, 0.70, 'loma', 'termopilas16', 'Termópilas']
  ];
  D.CAMINOS = D.EDGES.filter(e => !e[2]);   // camino c = D.CAMINOS[c - 1]
  D.SITIOS = {};
  SITIOS_FILAS.forEach(r => { D.SITIOS[r[3]] = { c: r[0], p: r[1], r: r[2], n: r[4], trigal: !!r[5] }; });
  D.RASGOS = { rio: 'río', loma: 'loma', bosque: 'bosque', llano: 'llano' };
  D.HORAS = { amanecer: 'Amanecer', mediodia: 'Mediodía', atardecer: 'Atardecer', noche: 'Noche' };
  /* Toparse y apostarse. Licencia de juego en todas las cifras.
     radio: lo lejos (en fracción del camino) que puede estar un sitio del punto del encuentro para mandar; si no hay, llano.
     retraso: meses que pierde el ganador. descubre: probabilidad de que el enemigo descubra a un ejército apostado (con buena caballería / sin ella).
     apostar: meses que aguanta un ejército apostado (3 días). cab: fracción de caballería que cuenta como «buena caballería».
     rioCruza: en un sitio de río, si el enemigo tiene menos de esta parte de tu fuerza, no fuerza el paso: no hay batalla y cada uno vuelve. */
  D.CAMPO = { radio: 0.15, retraso: 0.25, descubre: { conCab: 0.7, sinCab: 0.3 }, apostar: 0.1, cab: 0.15, niebla: 0.5, rioCruza: 0.6, apostables: ['bosque', 'loma'] };
  // rasgo del sitio → el terreno de batalla y la zona de maniobra que el juego YA sabe dibujar (llano: sin zona propia, sale por semilla)
  D.TERRENO_CAMPO = { rio: 'rio', loma: 'colina', bosque: 'bosque', llano: 'llano' };
  D.ZONA_CAMPO = { rio: 'rio', loma: 'cerro', bosque: 'bosque' };
  // el camino de tierra entre dos ciudades: { c, sentido } (sentido 1 si a es el extremo 0), o null si es mar o no hay ruta
  D.caminoDe = (a, b) => { for (let i = 0; i < D.CAMINOS.length; i++) { const e = D.CAMINOS[i]; if (e[0] === a && e[1] === b) return { c: i + 1, sentido: 1 }; if (e[0] === b && e[1] === a) return { c: i + 1, sentido: -1 }; } return null; };
  D.sitiosDe = c => Object.keys(D.SITIOS).filter(id => D.SITIOS[id].c === c).map(id => Object.assign({ id: id }, D.SITIOS[id])).sort((x, y) => x.p - y.p);
  D.sitioCerca = (c, punto) => { let m = null, dm = D.CAMPO.radio + 1e-9; for (const s of D.sitiosDe(c)) { const d = Math.abs(s.p - punto); if (d <= dm) { dm = d; m = s; } } return m; };

  /* ---------- Pueblos (J3): satélites productivos de cada capital. Cifras = licencia de juego ----------
     Cada ciudad de D.CITIES es la capital de su territorio (gobierna, recluta y comercia). Sus pueblos PRODUCEN.
     prod: factor sobre G.rate(nivel) por recurso · pop: población máxima extra por nivel · cost: coste base del nivel 1 · time: meses del nivel 1.
     D.CITIES[id].pueblos = tipos de sus huecos (el índice es el hueco). Los niveles nunca se guardan aquí: viven en la partida (c.pueblos). */
  D.PUEBLO_MAX = 5; D.PUEBLO_COSTE_NIVEL = 1.5; D.PUEBLO_TIEMPO_NIVEL = 1.35;
  D.PUEBLO_TIPOS = {
    lenadores: { n: 'Leñadores', i: '🪓', d: 'Aldea de leñadores: da materiales (madera).', cat: 'recursos', prod: { materiales: 0.5 }, pop: 0, cost: { materiales: 100, denarios: 20 }, time: 2, mar: false },
    canteros: { n: 'Canteros', i: '⛏️', d: 'Aldea de canteros: da materiales (piedra).', cat: 'recursos', prod: { materiales: 0.5 }, pop: 0, cost: { materiales: 100, denarios: 20 }, time: 2, mar: false },
    mineros: { n: 'Mineros', i: '⚒️', d: 'Aldea minera: aporta hierro.', cat: 'recursos', prod: { hierro: 0.5 }, pop: 0, cost: { materiales: 100, denarios: 20 }, time: 2, mar: false },
    pescadores: { n: 'Pescadores', i: '🐟', d: 'Puerto pesquero: aporta grano y algo de denarios. Solo en ciudades de costa.', cat: 'pesca', prod: { grano: 0.4, denarios: 0.15 }, pop: 0, cost: { materiales: 100, denarios: 35 }, time: 2, mar: true },
    agricolas: { n: 'Agrícolas', i: '🌾', d: 'Villas y aldeas de labradores: dan más grano y alojan más gente.', cat: 'agro', prod: { grano: 0.5 }, pop: 12, cost: { materiales: 80, denarios: 30 }, time: 2, mar: false }
  };
  // Huecos por sitio: explícitos en Italia y Sicilia; el resto, por riqueza (w) y mar. Todas las ciudades tienen entre 2 y 4.
  const PUEBLOS_FIJOS = {
    roma: ['agricolas', 'agricolas', 'lenadores'], volsinii: ['mineros', 'agricolas'], capua: ['agricolas', 'agricolas', 'lenadores'],
    tarentum: ['pescadores', 'agricolas', 'pescadores'], mediolanum: ['agricolas', 'lenadores', 'agricolas'], messana: ['pescadores', 'agricolas'],
    syracusae: ['agricolas', 'canteros', 'agricolas', 'lenadores']
  };
  const PUEBLOS_CICLO = ['agricolas', 'lenadores', 'canteros', 'mineros'];
  for (const id in D.CITIES) {
    const c = D.CITIES[id]; if (PUEBLOS_FIJOS[id]) { c.pueblos = PUEBLOS_FIJOS[id]; continue; }
    const n = Math.max(2, Math.min(4, c.w <= 2 ? 2 : c.w === 3 ? 3 : 4)), l = [];
    for (let i = 0; i < n; i++) l.push(c.sea && i % 2 === 0 ? 'pescadores' : PUEBLOS_CICLO[(i + id.length) % PUEBLOS_CICLO.length]);
    c.pueblos = l;
  }

  // Proyección lon/lat -> mundo
  D.WORLD = { w: 1600, h: 800 };
  D.proj = function (lon, lat) { return [(lon + 7) * 50, (47 - lat) * 64]; };

  // Costas aproximadas (lon, lat)
  D.LAND = [
    // Europa: Iberia, Galia, Italia, Balcanes, Grecia
    [[-7, 47], [-7, 37.2], [-6.3, 36.6], [-5.6, 36.0], [-4.4, 36.7], [-2.2, 36.7], [-1.6, 37.4], [-0.7, 37.6], [-0.1, 38.5], [0.2, 38.8], [-0.3, 39.5], [0.9, 41.0], [2.2, 41.4], [3.2, 41.9], [3.1, 42.5],
      [3.0, 43.2], [4.0, 43.5], [5.4, 43.2], [6.6, 43.1], [7.5, 43.7], [8.9, 44.4], [10.1, 44.0], [10.5, 42.9], [11.1, 42.4], [12.2, 41.75], [13.0, 41.25], [14.0, 40.8], [14.9, 40.2], [15.7, 40.0], [16.1, 39.0], [15.65, 38.0],
      [16.1, 37.9], [16.6, 38.4], [17.1, 39.0], [16.5, 39.7], [16.9, 40.4], [17.3, 40.45], [18.0, 39.95], [18.4, 39.8], [18.5, 40.2], [18.0, 40.7], [17.0, 41.1], [16.0, 41.5], [16.2, 41.9], [15.3, 41.9], [14.7, 42.2], [13.9, 43.0], [13.5, 43.6], [12.6, 44.0], [12.3, 44.8], [12.4, 45.4], [13.6, 45.7],
      [13.6, 45.0], [14.3, 45.3], [15.2, 44.2], [16.4, 43.5], [17.6, 42.9], [18.5, 42.4], [19.4, 41.8], [19.4, 40.9], [19.5, 40.3], [20.2, 39.6], [20.7, 39.0], [21.1, 38.4], [21.3, 37.8], [21.6, 36.9], [22.4, 36.5], [23.1, 36.5], [23.1, 37.4], [23.5, 37.9], [24.0, 37.7], [24.0, 38.3], [23.0, 39.4], [22.6, 40.4], [23.0, 40.4], [23.6, 40.0], [24.0, 40.5], [25, 40.9], [25, 47]],
    // África
    [[-7, 34.5], [-7, 35.5], [-5.9, 35.8], [-5.3, 35.9], [-3.0, 35.3], [-1.0, 35.2], [0, 35.9], [1.3, 36.5], [3.0, 36.8], [5.1, 36.8], [7.0, 37.0], [8.8, 37.0], [9.8, 37.3], [10.3, 37.0], [11.1, 37.0], [10.6, 36.4], [10.6, 35.6], [11.1, 35.2], [10.7, 34.5]],
    // Sicilia
    [[12.4, 37.8], [13.3, 38.2], [15.6, 38.3], [15.1, 37.4], [15.3, 37.0], [15.1, 36.7], [14.4, 36.8], [13.5, 37.3], [12.6, 37.6]],
    // Cerdeña
    [[8.2, 40.9], [9.2, 41.2], [9.8, 40.5], [9.6, 39.2], [9.1, 39.0], [8.4, 39.0], [8.4, 40.3]],
    // Córcega
    [[9.4, 43.0], [9.5, 42.0], [9.2, 41.4], [8.6, 41.9], [8.6, 42.6]],
    // Mallorca
    [[2.4, 39.6], [3.1, 39.9], [3.4, 39.6], [3.0, 39.3]]
  ];
  D.LABELS = [['HISPANIA', -3.5, 40.5], ['GALLIA', 3, 45.5], ['ITALIA', 13.2, 42.9], ['AFRICA', 5, 35.6], ['GRAECIA', 21.6, 38.9], ['MACEDONIA', 22, 41.6], ['ILLYRICVM', 17.5, 44.2], ['MARE NOSTRVM', 6, 38.6], ['SICILIA', 14.2, 37.7]];
  /* C9 · Monumentos del mapa de campaña: solo se ven, no cambian el juego. Se dibujan por código en js/gfx/map3d.js, muy agrandados
     (licencia de juego). Ficha con fuente y dictamen en js/registro.js (tipo monumento) y gobierno/historia/C9-egipto.md. */
  D.MONUMENTOS = {
    giza: { n: 'Pirámides de Giza', lon: 31.13, lat: 29.98 },
    faro: { n: 'Faro de Alejandría', lon: 29.885, lat: 31.214 }
  };
  /* C10 · Adornos de carta en el mar del mapa de campaña: nombres latinos de los mares, rosa de los vientos, barcos y criaturas.
     Solo se ven; se dibujan por código en js/gfx/map3d.js (un lienzo, una sola malla). clase: mar, rosa, barco o bestia.
     t: alto de letra o tamaño en unidades del mapa · rot: giro en grados (horario) · izq: barco o bestia mirando a la izquierda.
     Ficha con fuente y dictamen en js/registro.js (tipo adorno) y gobierno/historia/C10-mares.md. */
  D.ADORNOS = {
    internum: { n: 'Mare Internum', clase: 'mar', lon: 15.0, lat: 34.6, t: 2.4 },
    tyrrhenum: { n: 'Mare Tyrrhenum', clase: 'mar', lon: 11.9, lat: 40.1, t: 2.1 },
    hadriaticum: { n: 'Mare Hadriaticum', clase: 'mar', lon: 14.9, lat: 43.35, t: 1.4, rot: 38 },
    ionium: { n: 'Mare Ionium', clase: 'mar', lon: 18.7, lat: 37.7, t: 1.96 },
    aegaeum: { n: 'Mare Aegaeum', clase: 'mar', lon: 25.0, lat: 39.35, t: 1.19 },
    libycum: { n: 'Mare Libycum', clase: 'mar', lon: 24.6, lat: 34, t: 1.68 },
    aegyptium: { n: 'Mare Aegyptium', clase: 'mar', lon: 30.6, lat: 33, t: 1.68 },
    sardoum: { n: 'Mare Sardoum', clase: 'mar', lon: 6.5, lat: 39.6, t: 1.54 },
    balearicum: { n: 'Mare Balearicum', clase: 'mar', lon: 2.4, lat: 37.9, t: 1.4 },
    ligusticum: { n: 'Mare Ligusticum', clase: 'mar', lon: 8.2, lat: 43.55, t: 1.05 },
    pontus: { n: 'Pontus Euxinus', clase: 'mar', lon: 33.0, lat: 43.4, t: 1.96 },
    oceanus: { n: 'Oceanus', clase: 'mar', lon: -5.6, lat: 45.2, t: 2.52 },
    rosa: { n: 'Rosa de los vientos', clase: 'rosa', lon: 20.5, lat: 33.85, t: 10 },
    navis1: { n: 'Galera', clase: 'barco', lon: 13.0, lat: 39.15, t: 4.2 },
    navis2: { n: 'Galera', clase: 'barco', lon: 10.3, lat: 38.55, t: 3.8, izq: 1 },
    navis3: { n: 'Galera', clase: 'barco', lon: 0.8, lat: 37.35, t: 4.0 },
    navis4: { n: 'Galera', clase: 'barco', lon: 27.6, lat: 34.2, t: 4.0, izq: 1 },
    navis5: { n: 'Galera', clase: 'barco', lon: 19.4, lat: 36.6, t: 3.8 },
    ketos1: { n: 'Ceto', clase: 'bestia', lon: 16.6, lat: 36.35, t: 6 },
    ketos2: { n: 'Ceto', clase: 'bestia', lon: 33.0, lat: 33.8, t: 5.5, izq: 1 },
    delphini: { n: 'Delfines', clase: 'bestia', lon: 10.7, lat: 41.2, t: 4.5 },
    physeter: { n: 'Físeter', clase: 'bestia', lon: -7.0, lat: 46.4, t: 6, izq: 1 }
  };
  /* C11 · Pueblos y tribus del mapa de campaña, en las tierras sin ciudad del juego: solo se ven, no cambian el juego.
     n: nombre en español · la: nombre latino (va en la cinta) · gente: familia (da el color y la forma del poblado en js/gfx/map3d.js)
     · casa: redonda (cabañas de paja), castro (cabañas de piedra con muro), ibera (casas cuadradas con muro), mapalia (chozas alargadas
     de los númidas). El sitio es aproximado y puesto a ojo (licencia de juego). Ficha con fuente y dictamen en js/registro.js (tipo
     tribu) y gobierno/historia/C11-pueblos.md. */
  D.TRIBUS = {
    lusitani: { n: 'Lusitanos', la: 'Lusitani', gente: 'castreno', casa: 'castro', lon: -7.4, lat: 39.6 },
    callaeci: { n: 'Galaicos', la: 'Callaeci', gente: 'castreno', casa: 'castro', lon: -7.8, lat: 42.6 },
    cantabri: { n: 'Cántabros', la: 'Cantabri', gente: 'castreno', casa: 'castro', lon: -4.2, lat: 43.0 },
    vaccaei: { n: 'Vacceos', la: 'Vaccaei', gente: 'celtibero', casa: 'castro', lon: -4.7, lat: 41.8 },
    celtiberi: { n: 'Celtíberos', la: 'Celtiberi', gente: 'celtibero', casa: 'castro', lon: -2.4, lat: 41.4 },
    carpetani: { n: 'Carpetanos', la: 'Carpetani', gente: 'celtibero', casa: 'castro', lon: -3.4, lat: 39.8 },
    oretani: { n: 'Oretanos', la: 'Oretani', gente: 'ibero', casa: 'ibera', lon: -3.2, lat: 38.6 },
    turdetani: { n: 'Turdetanos', la: 'Turdetani', gente: 'ibero', casa: 'ibera', lon: -5.4, lat: 37.6 },
    contestani: { n: 'Contestanos', la: 'Contestani', gente: 'ibero', casa: 'ibera', lon: -0.8, lat: 38.6 },
    ilergetes: { n: 'Ilergetes', la: 'Ilergetes', gente: 'ibero', casa: 'ibera', lon: 0.7, lat: 41.9 },
    aquitani: { n: 'Aquitanos', la: 'Aquitani', gente: 'celta', casa: 'redonda', lon: -0.3, lat: 43.9 },
    volcae: { n: 'Volcas', la: 'Volcae', gente: 'celta', casa: 'redonda', lon: 2.3, lat: 43.7 },
    arverni: { n: 'Arvernos', la: 'Arverni', gente: 'celta', casa: 'redonda', lon: 3.0, lat: 45.6 },
    aedui: { n: 'Eduos', la: 'Aedui', gente: 'celta', casa: 'redonda', lon: 4.1, lat: 46.9 },
    belgae: { n: 'Belgas', la: 'Belgae', gente: 'celta', casa: 'redonda', lon: 3.0, lat: 49.8 },
    allobroges: { n: 'Alóbroges', la: 'Allobroges', gente: 'celta', casa: 'redonda', lon: 5.4, lat: 45.4 },
    taurini: { n: 'Taurinos', la: 'Taurini', gente: 'ligur', casa: 'redonda', lon: 7.6, lat: 45.0 },
    ligures: { n: 'Ligures', la: 'Ligures', gente: 'ligur', casa: 'castro', lon: 8.5, lat: 44.35 },
    cenomani: { n: 'Cenomanos', la: 'Cenomani', gente: 'celta', casa: 'redonda', lon: 10.9, lat: 45.35 },
    boii: { n: 'Boyos', la: 'Boii', gente: 'celta', casa: 'redonda', lon: 10.6, lat: 44.4 },
    veneti: { n: 'Vénetos', la: 'Veneti', gente: 'italico', casa: 'redonda', lon: 11.9, lat: 45.7 },
    samnites: { n: 'Samnitas', la: 'Samnites', gente: 'italico', casa: 'castro', lon: 14.85, lat: 41.95 },
    lucani: { n: 'Lucanos', la: 'Lucani', gente: 'italico', casa: 'castro', lon: 15.9, lat: 40.45 },
    bruttii: { n: 'Brucios', la: 'Bruttii', gente: 'italico', casa: 'castro', lon: 16.4, lat: 39.3 },
    dalmatae: { n: 'Dálmatas', la: 'Dalmatae', gente: 'ilirio', casa: 'castro', lon: 16.9, lat: 43.7 },
    ardiaei: { n: 'Ilirios ardieos', la: 'Ardiaei', gente: 'ilirio', casa: 'redonda', lon: 19.6, lat: 42.75 },
    dardani: { n: 'Dárdanos', la: 'Dardani', gente: 'ilirio', casa: 'redonda', lon: 21.3, lat: 42.5 },
    scordisci: { n: 'Escordiscos', la: 'Scordisci', gente: 'celta', casa: 'redonda', lon: 21.0, lat: 44.3 },
    odrysae: { n: 'Tracios odrisios', la: 'Odrysae', gente: 'tracio', casa: 'redonda', lon: 25.6, lat: 42.3 },
    getae: { n: 'Getas', la: 'Getae', gente: 'tracio', casa: 'redonda', lon: 26.0, lat: 44.6 },
    paphlagones: { n: 'Paflagonios', la: 'Paphlagones', gente: 'anatolio', casa: 'ibera', lon: 33.6, lat: 41.3 },
    galatae: { n: 'Gálatas', la: 'Galatae', gente: 'celta', casa: 'redonda', lon: 32.9, lat: 39.7 },
    pisidae: { n: 'Pisidios', la: 'Pisidae', gente: 'anatolio', casa: 'castro', lon: 30.7, lat: 37.3 },
    mauri: { n: 'Mauros', la: 'Mauri', gente: 'libio', casa: 'mapalia', lon: -5.2, lat: 34.4 },
    masaesyli: { n: 'Masesilos', la: 'Masaesyli', gente: 'libio', casa: 'mapalia', lon: 0.5, lat: 35.2 },
    massyli: { n: 'Masilos', la: 'Massyli', gente: 'libio', casa: 'mapalia', lon: 7.3, lat: 36.0 },
    gaetuli: { n: 'Gétulos', la: 'Gaetuli', gente: 'libio', casa: 'mapalia', lon: 5.0, lat: 33.3 },
    libyes: { n: 'Libios', la: 'Libyes', gente: 'libio', casa: 'mapalia', lon: 9.6, lat: 35.2 },
    nasamones: { n: 'Nasamones', la: 'Nasamones', gente: 'libio', casa: 'mapalia', lon: 17.8, lat: 29.9 }
  };
  /* C12 · Calzadas, puertos y rutas de mar del mapa de campaña. SOLO SE VEN: no cambian D.EDGES, las marchas ni las rutas de comercio.
     Se dibujan por código en js/gfx/map3d.js como en una carta antigua (tinta roja para las calzadas, trazos para el mar, ancla en los puertos).
     Calzadas: p = puntos [lon, lat] por las ciudades de paso (a ojo, sobre el mapa moderno); los extremos van a la ciudad del juego.
     anio: año (a.C.) en que se hizo; la calzada se ve pálida mientras la partida no llega a ese año. hacia: fecha aproximada.
     Sin anio: camino anterior a 280 a.C. sin fecha en las fuentes. et: punto donde va el nombre.
     Puertos: lon/lat del ancla (en el agua, junto al puerto); ciudad: si coincide con una ciudad del juego no se repite el nombre.
     Rutas de mar: p = puntos [lon, lat] por el agua; el trazado es a ojo (licencia de juego). Fichas en js/registro.js (tipos calzada,
     puerto, rumbo) y gobierno/historia/C12-calzadas.md. */
  D.CALZADAS = {
    appia: { n: 'Vía Apia', la: 'Via Appia', anio: 312, et: 6, p: [[12.5, 41.9], [12.66, 41.72], [12.98, 41.47], [13.25, 41.29], [13.43, 41.36], [13.61, 41.26], [13.77, 41.24], [13.88, 41.17], [14.25, 41.08], [14.5, 40.95]] },
    appiaB: { n: 'Vía Apia hasta Brundisium', la: 'Via Appia', anio: 244, hacia: true, et: 4, p: [[14.5, 40.95], [14.64, 41.06], [14.78, 41.13], [15.0, 41.05], [15.81, 40.96], [16.42, 40.82], [17.2, 40.6], [17.64, 40.5], [17.94, 40.64]] },
    latina: { n: 'Vía Latina', la: 'Via Latina', et: 7, p: [[12.5, 41.9], [12.7, 41.8], [13.15, 41.74], [13.25, 41.69], [13.35, 41.64], [13.53, 41.55], [13.69, 41.49], [13.83, 41.49], [14.06, 41.25], [14.14, 41.21], [14.5, 40.95]] },
    valeria: { n: 'Vía Valeria', la: 'Via Valeria', anio: 307, hacia: true, et: 5, p: [[12.5, 41.9], [12.8, 41.96], [12.94, 42.03], [13.09, 42.1], [13.41, 42.08], [13.6, 42.05], [13.84, 42.12]] },
    salaria: { n: 'Vía Salaria', la: 'Via Salaria', et: 4, p: [[12.5, 41.9], [12.65, 42.1], [12.86, 42.4], [13.07, 42.47], [13.58, 42.85], [13.88, 42.9]] },
    flaminia: { n: 'Vía Flaminia', la: 'Via Flaminia', anio: 220, et: 7, p: [[12.5, 41.9], [12.47, 42.41], [12.52, 42.52], [12.56, 42.64], [12.62, 42.93], [12.7, 43.0], [12.8, 43.11], [12.72, 43.32], [12.65, 43.55], [12.87, 43.69], [13.02, 43.84], [12.91, 43.91], [12.57, 44.06]] },
    aurelia: { n: 'Vía Aurelia', la: 'Via Aurelia', anio: 241, hacia: true, et: 4, p: [[12.5, 41.9], [12.3, 41.9], [12.15, 41.95], [11.99, 42.01], [11.8, 42.09], [11.71, 42.22], [11.29, 42.41]] },
    aemilia: { n: 'Vía Emilia', la: 'Via Aemilia', anio: 187, et: 5, p: [[12.57, 44.06], [12.24, 44.14], [12.04, 44.22], [11.88, 44.29], [11.71, 44.35], [11.34, 44.49], [10.93, 44.65], [10.63, 44.7], [10.33, 44.8], [10.06, 44.87], [9.69, 45.05]] },
    postumia: { n: 'Vía Postumia', la: 'Via Postumia', anio: 148, et: 7, p: [[8.93, 44.41], [8.88, 44.65], [8.86, 44.9], [9.01, 45.0], [9.69, 45.05], [10.02, 45.13], [10.38, 45.12], [10.99, 45.44], [11.55, 45.55], [12.49, 45.78], [12.84, 45.75], [13.37, 45.77]] }
  };
  D.PUERTOS = {
    ostia: { n: 'Ostia', la: 'Ostia', lon: 12.2, lat: 41.72 },
    puteoli: { n: 'Putéolos', la: 'Puteoli', lon: 14.03, lat: 40.68 },
    brundisium: { n: 'Brundisium', la: 'Brundisium', lon: 18.05, lat: 40.7 },
    tarentum: { n: 'Tarento', la: 'Tarentum', ciudad: 'tarentum', lon: 17.12, lat: 40.36 },
    syracusae: { n: 'Siracusa', la: 'Syracusae', ciudad: 'syracusae', lon: 15.51, lat: 36.95 },
    messana: { n: 'Mesana', la: 'Messana', ciudad: 'messana', lon: 15.44, lat: 38.51 },
    lilybaeum: { n: 'Lilibeo', la: 'Lilybaeum', ciudad: 'lilybaeum', lon: 12.1, lat: 37.8 },
    carthago: { n: 'Cartago', la: 'Carthago', ciudad: 'carthago', lon: 10.55, lat: 37.08 },
    utica: { n: 'Útica', la: 'Utica', lon: 10.35, lat: 37.12 },
    gades: { n: 'Gades', la: 'Gades', ciudad: 'gades', lon: -6.48, lat: 36.45 },
    carthagonova: { n: 'Cartago Nova', la: 'Carthago Nova', ciudad: 'carthagonova', lon: -0.98, lat: 37.36 },
    emporion: { n: 'Ampurias', la: 'Emporiae', ciudad: 'emporion', lon: 3.38, lat: 42.0 },
    massalia: { n: 'Marsella', la: 'Massalia', ciudad: 'massalia', lon: 5.2, lat: 43.1 },
    dyrrachium: { n: 'Dirraquio', la: 'Dyrrachium', lon: 19.3, lat: 41.3 },
    piraeus: { n: 'El Pireo', la: 'Piraeus', lon: 23.55, lat: 37.85 },
    rhodus: { n: 'Rodas', la: 'Rhodus', lon: 28.3, lat: 36.5 },
    alexandria: { n: 'Alejandría', la: 'Alexandria', lon: 29.75, lat: 31.4 }
  };
  D.RUMBOS = {
    tyrrhenus: { n: 'De Ostia a Putéolos', p: [[12.2, 41.72], [12.55, 41.32], [13.3, 41.05], [13.75, 40.65], [14.03, 40.68]] },
    frumentarius: { n: 'Del grano de Sicilia', p: [[14.03, 40.68], [14.2, 40.5], [14.9, 39.8], [15.45, 38.75], [15.62, 38.15], [15.65, 37.7], [15.51, 36.95]] },
    libycus: { n: 'De Lilibeo a Cartago', p: [[12.1, 37.8], [11.7, 37.55], [11.1, 37.3], [10.6, 37.3], [10.55, 37.08]] },
    punicus: { n: 'De Cartago a Gades', p: [[10.55, 37.08], [10.6, 37.3], [9.6, 37.5], [7.0, 37.3], [4.0, 37.0], [1.0, 36.6], [-2.0, 36.2], [-4.6, 36.15], [-5.5, 35.95], [-6.1, 35.95], [-6.5, 36.2], [-6.48, 36.45]] },
    ibericus: { n: 'De Massalia a Cartago Nova', p: [[5.2, 43.1], [4.4, 42.95], [3.45, 42.45], [3.38, 42.0], [3.5, 41.95], [3.3, 41.7], [2.6, 41.25], [1.3, 40.75], [0.6, 39.9], [0.55, 38.7], [-0.3, 37.6], [-0.5, 37.35], [-0.98, 37.36]] },
    gallicus: { n: 'De Ostia a Massalia', p: [[12.2, 41.72], [11.4, 42.15], [10.2, 42.55], [9.75, 43.25], [8.4, 43.55], [7.0, 43.35], [6.1, 42.95], [5.4, 42.95], [5.2, 43.1]] },
    hadriaticus: { n: 'De Brundisium a Dirraquio', p: [[18.05, 40.7], [18.7, 40.95], [19.3, 41.3]] },
    ionius: { n: 'De Siracusa al Pireo', p: [[15.51, 36.95], [17.5, 36.9], [20.5, 36.6], [22.6, 36.0], [23.4, 36.15], [23.75, 36.95], [23.55, 37.85]] },
    aegyptius: { n: 'Del Pireo a Alejandría por Rodas', p: [[23.55, 37.85], [23.7, 37.6], [24.2, 37.45], [24.5, 37.0], [25.4, 36.5], [26.5, 36.3], [27.7, 36.3], [28.3, 36.5], [28.8, 34.5], [29.75, 31.4]] }
  };
  /* C13 · Vida en el mapa: ganado, humo de los poblados, mercantes por las rutas de mar y carros por las calzadas. Solo se ve
     (js/gfx/map3d.js, dibujado por código); no toca la economía. Ficha en js/registro.js (tipo vida). */
  D.VIDA = {
    ovis: { n: 'Ovejas', la: 'Oves' },
    capra: { n: 'Cabras', la: 'Caprae' },
    bos: { n: 'Bueyes', la: 'Boves' },
    fumus: { n: 'Humo de los hogares', la: 'Fumus' },
    oneraria: { n: 'Barco mercante', la: 'Navis oneraria' },
    plaustrum: { n: 'Carro de bueyes', la: 'Plaustrum' }
  };

  // Hechos históricos. fx: clave interpretada por game.js (o varias separadas por comas, en ese orden). k: clave opcional para distinguir dos hechos del mismo año (id de ficha «<año>-<k>»)
  // H13b, licencia de juego: Roma empieza con más tropas para la llegada temprana de Pirro (no es un dato histórico)
  D.LEVA_CURTIDO_MESES = 6;   // N15b: una leva sigue siendo bisoña este tiempo tras salir del cuartel
  D.LEVA_INICIAL = { hastati: 30, velites: 20 };
  D.EVENTS = [
    { y: 280, k: 'fundacion', t: 'Consulado de Levino y Coruncanio', x: 'Año del consulado de Publio Valerio Levino y Tiberio Coruncanio: 280 a.C. para nosotros. Roma manda en el centro de Italia, y nada más allá. En el mar mandan los barcos de Cartago; en el sur, las ciudades griegas; al norte, los galos esperan. Y un barco de Tarento trae la noticia: el rey Pirro de Epiro ha desembarcado con 25.000 hombres y veinte elefantes.\n\nEn el juego: tu tarea es hacer grande a Roma. Se gana con tres de cuatro caminos: las armas, el comercio, la política y la ciudad; míralos en Imperio, «Tus caminos». Si Roma cae, todo está perdido.' },
    { y: 280, k: 'pirro', t: 'Pirro marcha sobre Roma', x: 'Levino ha perdido en Heraclea. Sus hombres cuentan que los caballos se espantaron al ver unas bestias grises, grandes como casas, que nadie sabe nombrar; las llaman «bueyes lucanos». Pirro sube hacia el norte hasta unos 300 estadios de Roma, unos 55 km según Plutarco (hasta Anagnia, según Apiano), y luego vuelve a Campania. Al año siguiente vencerá otra vez en Ásculo, y dirá: «otra victoria así y estoy perdido».\n\nEn el juego: un ejército epirota marcha contra tus tierras, y detrás vienen refuerzos. Prepara las defensas.', lic: 'Que el ejército de Pirro ataque tus ciudades, sus dos oleadas, sus tamaños, los plazos de llegada y las levas extra con que empiezas son regla de juego, no historia', fx: 'pirro' },
    { y: 275, t: 'Benevento', x: 'Pirro intenta sorprender de noche al cónsul Manio Curio Dentato junto a Benevento, pero sus hombres se pierden en el bosque. Al amanecer, los romanos hacen retroceder a los elefantes contra sus propias filas. El rey se rinde con Italia y vuelve al Epiro con 8.000 infantes y 500 jinetes, según Plutarco.\n\nEn el juego: la guerra contra Pirro ha terminado.' },
    { y: 272, t: 'La caída de Tarento', x: 'Tarento, la ciudad que llamó a Pirro, abre sus puertas a Roma. Diez años antes sus ciudadanos se rieron de un embajador romano y le mancharon la toga. Ahora toda la Italia peninsular obedece a Roma.\n\nEn el juego: el ejército de Pirro sale de tu mapa.' , lic: 'Que el ejército de Pirro se retire de tu mapa es regla de juego, no historia', fx: 'pirroSeVa'},
    { y: 264, t: 'Primera Guerra Púnica', x: 'Los mamertinos, mercenarios que se adueñaron de Messana, piden auxilio a Roma: Siracusa y Cartago los aprietan. En el Senado muchos dudan. El pueblo vota que sí. Por primera vez, legiones romanas cruzan el mar: empieza una guerra de 23 años por Sicilia.\n\nEn el juego: desde ahora las guarniciones cartaginesas atacarán tus ciudades vecinas.', lic: 'Año aproximado: Agrigentum pasa a Cartago hacia 262; los ataques púnicos son regla de juego', fx: 'agrigentoPunica' },
    { y: 260, t: 'La batalla de Milas', x: 'Roma no sabe de barcos. Copia una nave púnica varada en la costa y entrena a sus remeros en bancos puestos en la arena. Alguien —Polibio no dice quién— inventa el corvus, un puente con un pico de hierro que se clava en la cubierta enemiga. En Milas, los soldados del cónsul Duilio cruzan por él y la batalla en el mar se vuelve una pelea a pie.\n\nEn el juego: tus travesías por mar son un 30 % más rápidas.', lic: 'La mejora de travesías un 30 % más rápidas es regla de juego, no historia', fx: 'corvus' },
    { y: 243, t: 'Arato libera Corinto', x: 'De noche, Arato de Sición sube con unos pocos por las rocas del Acrocorinto y sorprende a la guarnición de Antígono Gónatas. Al amanecer, Corinto ya no es macedonia y entra en la Liga Aquea, que pasa a ser la mayor potencia de Grecia (Polibio 2.43; Plutarco, Arato 18-24).\n\nEn el juego: Corinto cambia de manos en tu mapa.', lic: 'El cambio de manos de Corinto en tu mapa es regla de juego', fx: 'aratoCorinto' },
    { y: 241, t: 'Las islas Egadas', x: 'Frente a las islas Egadas, la flota cargada de grano que Cartago manda a Sicilia se encuentra con los barcos de Lutacio Cátulo, ligeros y bien entrenados. Cartago pide la paz, sale de Sicilia y paga 3.200 talentos de plata.\n\nEn el juego: si tienes ciudades en Sicilia, recibes una indemnización.', lic: 'La indemnización en recursos es regla de juego, no historia', fx: 'egadas' },
    { y: 228, t: 'Asdrúbal funda Carthago Nova', x: 'Asdrúbal, yerno de Amílcar Barca, funda en la costa sureste de Iberia una ciudad con el nombre de la capital africana: Carthago Nova (Polibio 2.13; Diodoro 25.12). Las fuentes no dan el año; «hacia 228 a.C.» es la fecha de los historiadores modernos. Desde allí, la plata de las minas íberas pagará los ejércitos de Cartago.\n\nEn el juego: si la ciudad ya es tuya, Asdrúbal funda su base en otro punto de la costa.', lic: 'El año 228 es aproximado; el poblado íbero previo y su tamaño son licencia de juego', fx: 'fundaCarthagoNova' },
    { y: 225, t: 'La invasión gala: Telamón', x: 'Ínsubres, boyos y gesatas, estos últimos desnudos en primera fila según Polibio, cruzan los Apeninos: 70.000 guerreros. En Roma nadie ha olvidado el saqueo de los galos de 390 a.C. Se llama a las armas a toda Italia. En Telamón, los galos quedan atrapados entre dos ejércitos consulares.\n\nEn el juego: una horda gala baja hacia tus ciudades.', lic: 'Los galos atacan antes de 225 en el juego; el ataque a tus ciudades es regla de juego', fx: 'telamon' },
    { y: 218, t: 'Aníbal cruza los Alpes', x: 'Aníbal ha tomado Sagunto. Ahora cruza los Pirineos, el Ródano y los Alpes, con nieve y con elefantes, y baja a Italia con muchos menos hombres de los que salieron con él. Aun así vence en el Tesino y en el Trebia.\n\nEn el juego: Aníbal ataca tus ciudades.', lic: 'El ataque de Aníbal a tus ciudades es regla de juego, no historia', fx: 'anibal1' },
    { y: 217, t: 'Trasimeno', x: 'Una mañana de niebla, junto al lago Trasimeno, el ejército del cónsul Flaminio entra en un camino estrecho entre el agua y los cerros. Aníbal lo está esperando arriba. Flaminio muere con su ejército. Caen 15.000 romanos, según Polibio y según Livio; Aníbal pierde 1.500 hombres según Polibio, 2.500 según Livio.\n\nEn el juego: Capua vacila. Guarnécela con al menos 150 hombres antes de que acabe el año; si no, se pasará a Aníbal.', lic: 'El plazo y el umbral de 150 hombres para que Capua resista son regla de juego, no historia' },
    { y: 216, t: 'El desastre de Cannas', x: 'En Cannas, un día de agosto, el centro de Aníbal cede poco a poco y las legiones avanzan hacia dentro. Cuando se dan cuenta, están rodeadas. Mueren unos 70.000 romanos según Polibio, 48.200 según Livio: la peor derrota de la República. Varias ciudades se pasan al enemigo. Roma no pide la paz.\n\nEn el juego: Capua se pasa al enemigo si no la guarneciste, y un segundo ejército de Aníbal marcha contra ti.', lic: 'La caída de Capua en 216 es histórica (Livio 23.2-7); el umbral de 150 hombres y la guarnición cartaginesa son regla de juego, igual que el segundo ejército de Aníbal contra ti', fx: 'capuaSePasa,anibal2' },
    { y: 214, t: 'Filipo V de Macedonia', x: 'Filipo V de Macedonia ha firmado un pacto con Aníbal. Sus barcos aparecen en la costa de Iliria: empieza la Primera Guerra Macedónica.\n\nEn el juego: desde ahora Macedonia ataca las ciudades romanas vecinas.', lic: 'Que Macedonia ataque tus ciudades vecinas es regla de juego, no historia' },
    { y: 212, t: 'Arquímedes y Siracusa', x: 'Marcelo lleva más de dos años ante Siracusa. Las máquinas de Arquímedes levantan sus barcos con garras de hierro y los dejan caer; sus soldados huyen en cuanto ven asomar una cuerda por la muralla. Al fin la ciudad cae. Un soldado mata al sabio. Livio solo dice que murió absorto en sus figuras; la frase «no molestes a mis círculos» la añadieron autores posteriores.' },
    { y: 209, t: 'Escipión toma Carthago Nova', x: 'Publio Cornelio Escipión tiene 26 años. Unos pescadores le han contado que, al bajar la marea, la laguna de Carthago Nova se puede vadear. Cuando baja la marea, manda a sus hombres por el agua hasta la muralla que nadie vigila. Toma en un solo día la capital púnica de Hispania.\n\nEn el juego: su ejemplo inspira a tu general, que gana un punto de habilidad.', lic: 'El punto de habilidad para tu general es regla de juego, no historia', fx: 'escipion' },
    { y: 207, t: 'El Metauro', x: 'El cónsul Claudio Nerón deja su campamento con los fuegos encendidos para engañar a Aníbal y sube hacia el norte a marchas forzadas, de día y de noche. Junto a Livio Salinátor vence en el Metauro a Asdrúbal Barca, que muere en la batalla. Mueren unos 10.000 cartagineses según Polibio, 56.000 según Livio. Días después, Nerón hace lanzar la cabeza de Asdrúbal ante el campamento de su hermano.' },
    { y: 206, t: 'Ilipa', x: 'En Ilipa, Escipión cambia el orden de siempre: pone a sus mejores tropas en las alas y a los aliados íberos en el centro, y además ataca de madrugada, con los cartagineses sin desayunar. Vence a Asdrúbal, hijo de Giscón, y a Magón. Los cartagineses tenían 70.000 infantes según Polibio, unos 50.000 según Livio.\n\nEn el juego: Cartago pierde Hispania.' },
    { y: 202, t: 'Zama', x: 'Zama, en África. Los ochenta elefantes de Aníbal cargan primero. Escipión ha dejado calles entre sus manípulos; las trompetas los asustan y pasan de largo por los huecos. Al final, la caballería númida de Masinisa vuelve y cae sobre la espalda de los veteranos de Aníbal.\n\nEn el juego: el rey Masinisa te envía jinetes númidas a Roma.', lic: 'Los jinetes númidas como regalo son regla de juego, no historia', fx: 'masinisa' },
    { y: 197, t: 'Cinoscéfalas', x: 'Llega un jinete de Tesalia cubierto de barro. Hubo niebla en las colinas de Cinoscéfalas. La falange de Filipo bajó la cuesta y se deshizo en el terreno roto. Un tribuno, del que nadie recuerda el nombre, cogió veinte manípulos por su cuenta y la atacó por la espalda (Polibio 18.26).\n\nEn el juego: tus tropas aprenden la lección y ganan un 10 % de ataque para siempre.', lic: 'El +10 % de ataque permanente es regla de juego, no historia', fx: 'flex' },
    { y: 190, t: 'Magnesia', x: 'En Magnesia, el rey Antíoco III de Siria lleva carros con cuchillas, elefantes y camellos con arqueros. El cónsul Lucio Cornelio Escipión y el rey Eumenes de Pérgamo le vencen; el hermano del cónsul, el Africano, está enfermo y no lo ve. Antíoco pierde unos 50.000 hombres según Livio y según Apiano; los romanos, poco más de 300 según Livio.' },
    { y: 168, t: 'Pidna', x: 'Pidna. Emilio Paulo, que ha visto muchas batallas, dirá después que nunca vio nada tan terrible como la falange de Perseo avanzando con las picas bajadas. Aun así la deshace. El último rey de Macedonia acaba cautivo en Roma, y el reino de Alejandro Magno deja de existir.' },
    { y: 149, t: 'Carthago delenda est', x: 'Catón el Viejo termina cada voto, hable de lo que hable, con la misma frase: «Opino que Cartago debe ser destruida», según Plutarco. Más tarde se resumirá en «Carthago delenda est». Roma declara la Tercera Guerra Púnica. Para aplacarla, Cartago entrega sus armas: 200.000 armaduras y 2.000 catapultas, según Apiano. Las murallas siguen en pie.\n\nEn el juego: su guarnición queda en dos de cada cinco hombres y tienes tres años. Escipión Emiliano arrasó Cartago en 146 a.C. ¿Lo lograrás tú?', lic: 'El plazo de tres años y la guarnición reducida a dos quintos son regla de juego, no historia', fx: 'desarme' },
    { y: 146, t: 'Corinto y Cartago', x: 'Dos ciudades caen el mismo año. En el Istmo, el cónsul Lucio Mumio vence a la Liga Aquea, y Corinto es saqueada y quemada. En África, Escipión Emiliano lucha seis días casa por casa hasta la Birsa; 50.000 personas se rinden, según Apiano. Cartago había durado 700 años, según Apiano. Polibio, que estaba a su lado, cuenta que Escipión lloró al verla arder.' },
  ];

  /* I5 (historia, 11/12): rumores del Foro. Un año antes de cada hecho (ev = año del hecho), una línea en la Crónica que lo anuncia sin parecer un aviso.
     Idea tomada de los rumores de taberna de Skyrim, a nuestro modo. Cada rumor lleva su fuente; la forma de rumor es licencia de juego. */
  D.RUMORES = [
    { ev: 275, x: 'Pirro ha vuelto de Sicilia más pobre y con menos amigos.', fuente: 'Plutarco, Pirro 23–24' },
    { ev: 264, x: 'Unos marineros de Regio cuentan que en Messana mandan unos mercenarios campanos que se llaman hijos de Marte.', fuente: 'Polibio 1.7–8 (los mamertinos)' },
    { ev: 260, x: 'Dicen que el Senado quiere copiar tabla por tabla un barco cartaginés varado en la costa.', fuente: 'Polibio 1.20' },
    { ev: 241, x: 'Dicen que Cartago ya no tiene con qué pagar remeros y que sus barcos salen cargados de grano, no de soldados.', fuente: 'Polibio 1.59–60' },
    { ev: 225, x: 'Los que vuelven del Po cuentan que los galos han llamado a los gesatas, guerreros de más allá de los Alpes que luchan por paga.', fuente: 'Polibio 2.22' },
    { ev: 218, x: 'Llega de Hispania la noticia: Sagunto, amiga de Roma, lleva meses sitiada por un joven Barca.', fuente: 'Polibio 3.17; Livio 21.6–15' },
    { ev: 216, x: 'El pueblo está harto de Fabio y de tanto esperar. Quiere un cónsul que ataque.', fuente: 'Livio 22.25–26 y 22.34–35' },
    { ev: 214, x: 'Dicen que la flota ha cogido a unos embajadores macedonios que volvían del campamento de Aníbal.', fuente: 'Livio 23.34' },
    { ev: 212, x: 'Los soldados que vuelven de Sicilia hablan de un viejo de Siracusa cuyas máquinas levantan barcos.', fuente: 'Plutarco, Marcelo 14–17' },
    { ev: 209, x: 'Nadie quería ir a Hispania. El pueblo ha elegido a un Escipión de 24 años.', fuente: 'Livio 26.18' },
    { ev: 202, x: 'Aníbal ha sido llamado a África. Dicen que dejó Italia maldiciendo y mirando atrás.', fuente: 'Livio 30.20' },
    { ev: 197, x: 'El nuevo cónsul, Tito Quincio Flaminino, no tiene ni treinta años y habla griego como un griego.', fuente: 'Plutarco, Flaminino 2 y 5' },
    { ev: 168, x: 'Dicen que el rey Perseo guarda su oro y no quiere pagar a los aliados que le ofrecen tropas.', fuente: 'Livio 44.26–27', dictamen: 'probable' },
    { ev: 149, x: 'Catón ha enseñado en la Curia unos higos frescos: «se cogieron en Cartago hace tres días».', fuente: 'Plutarco, Catón el Viejo 27' },
    { ev: 146, x: 'El pueblo ha hecho cónsul a Escipión Emiliano aunque no tiene la edad.', fuente: 'Apiano, Líbica 112' }
  ];

  /* I3 (historia, 11/12): los Ligustinos, una familia de soldados que vuelve a lo largo de la partida (idea de Skyrim y de nuestro Timón de Atenas).
     Espurio Ligustino es real: sabino de la tribu Crustumina, con una yugada de tierra y una choza, se alista en 200 a.C., sirve 22 años y en 171 a.C.
     habla ante el pueblo (Livio 42.34). Su abuelo Numerio es inventado (licencia de juego), para que la familia esté desde 280. */
  D.LIGUSTINO = {
    alta: 'Entre tus soldados hay un sabino flaco de la tribu Crustumina, Numerio Ligustino. Tiene una yugada de tierra, una choza y ganas de volver a verlas.',
    victoria: 'Numerio Ligustino ha vuelto con una cicatriz en la ceja y el primer botín de su vida. Lo enseña en la taberna a quien quiera mirar.',
    muerte: 'Numerio Ligustino no ha vuelto. Su mujer pregunta por él en tu puerta, con el niño en brazos.',
    centurion: 'Numerio Ligustino ya es centurión. Grita más que nadie y no deja que sus hombres beban antes de la marcha.',
    nieto: 'Hoy se alista Espurio Ligustino, nieto de Numerio. Tiene la misma choza y la misma yugada de tierra que su abuelo.',
    nietoHuerfano: 'Hoy se alista Espurio Ligustino, nieto de aquel Numerio que no volvió. Su abuela le ha dado el viejo escudo de la familia.',
    nietoSolo: 'Hoy se alista Espurio Ligustino, un sabino de la tribu Crustumina. Tiene una yugada de tierra, una choza y una mujer que es su prima.',
    discurso: 'Espurio Ligustino, viejo ya, habla ante el pueblo: veintidós años de servicio, cuatro veces primer centurión, seis hijos. «Mientras pueda llevar armas, no pediré la licencia.»',
    fuente: 'Livio 42.34 (Espurio Ligustino); Numerio y las escenas de antes de 200 a.C., licencia de juego',
    centurionAnios: 4, nietoAnio: 200, discursoAnio: 171
  };

  /* Regiones (I6). Una región es una ficha de datos: nombra ciudades de D.CITIES por id (no las duplica) y los hechos de D.EVENTS
     por año (`hechos`: lista de años; null = todos). ciudades null = todas. Roma está siempre en toda región. La partida se monta
     solo con esas ciudades y las rutas de D.EDGES con ambos extremos dentro. `final.gana` / `final.agota` son los textos de fin
     de partida ({anio} = año de la caída). `hasta`: al pasar ese año a.C. sin ganar, se pierde. `camara`: encuadre inicial del mapa (zoom: 1 = distancia base de cámara, mayor = más lejos).
     Licencia de juego en Italia: Tarentum sigue de Epiro en 280 (cayó en 272), Volsinii cae en 264 (aquí sigue etrusca), Mediolanum
     es gala (Roma la tomó en 222) y Messana/Syracusae entran como vecinas del sur; la fecha de corte es de jugabilidad. */
  D.REGIONES = {
    mediterraneo: {
      n: 'Mediterráneo', ciudades: null, hechos: null, capitalRival: 'carthago', hasta: D.END_YEAR,
      final: { gana: 'Cartago ha caído en {anio} a.C. Sus muros son arrasados y Roma es dueña del Mediterráneo: Mare Nostrum.', agota: 'El año 146 a.C. ha terminado y Cartago sigue en pie. La historia recordará a otro.' },
      camara: { lon: 12.5, lat: 41.9, zoom: 1 }
    },
    italia: {
      n: 'Italia', ciudades: ['roma', 'capua', 'volsinii', 'mediolanum', 'tarentum', 'messana', 'syracusae'],
      hechos: [280, 275, 272, 264, 225], capitalRival: 'tarentum', hasta: 230,
      final: { gana: 'Tarento ha caído en {anio} a.C. Toda la Italia peninsular reconoce a Roma: el Sur ya no tiene rey.', agota: 'Ha pasado el año 230 a.C. y Tarento sigue libre. Roma no domina la península.' },
      camara: { lon: 13.4, lat: 40.2, zoom: 3.2 }
    }
  };
  /* Modos de partida (I8). Un modo es una ficha de datos: TODO número suyo vive aquí y es licencia de juego (se lee solo con G.modo()).
     campana = la campaña histórica de siempre (sin factores; la partida guarda modo null). corta = «Partida corta»: una sola región, un solo rival,
     tres edades y 2-4 horas de juego. `factores` (1 = como la campaña): obra y instr multiplican el tiempo de obras y de instrucción, costes el de
     edificios, tropas y piezas, saber el del estudio, refuerzos el ritmo con que el rival repone su guarnición y guarnicion el tope de esa guarnición.
     `inicio.<variante>.factores` pisa los de arriba. rival: solo esa facción refuerza y ataca (turnoIA). hasta: año a.C. tope (se pierde al pasarlo).
     duracion: la partida se mide en turnos (3 meses). segReloj = 3 meses a 4 s/mes en x1 = 12 s; segDecision = estimación de lo que tarda el jugador en
     decidir cada turno (licencia de juego, sin medir en móvil); segPorTurno = suma. Objetivo: de horasMin a horasMax. `inicio.fundar.sitio` es un id de D.COLONIAS. */
  D.MODOS = {
    campana: { id: 'campana', n: 'Campaña histórica', resumen: 'Roma contra el mundo, de 280 a 146 a.C., sin límite de horas.' },
    corta: {
      id: 'corta', n: 'Partida corta', region: 'italia', edades: 3, rival: 'epiro', capitalRival: 'tarentum', hasta: 232,
      factores: { obra: 1, instr: 1, costes: 0.6, saber: 1, refuerzos: 1, guarnicion: 2 },   // CE2: costes 0,6 (antes 1): con los denarios como cuello de botella, la corta no daba para ganar a tiempo (medido con test/economia.js; licencia de juego)
      duracion: { horasMin: 2, horasMax: 4, segReloj: 12, segDecision: 60, segPorTurno: 72 },
      inicio: {
        enPie: { n: 'Roma y Capua en pie', d: 'Empiezas con Roma y Capua ya construidas, como en la campaña de Italia.', factores: { obra: 1.3, instr: 1.6, guarnicion: 4 } },   // con dos ciudades hechas el bot llega antes: se compensa con tropas más lentas y un Tarento más fuerte (V10a: guarnición 3 → 4; el bot ganaba 10 de 10, ahora 7 de 10)
        fundar: { n: 'Fundar de la nada', d: 'Empiezas sin ciudad: funda tu primera colonia y de ella saldrá todo.', sitio: 'beneventum', factores: { saber: 0.7 } }   // V10a: estudios un 30 % más cortos al fundar (edad III del bot en 4 de 10 → 7 de 10)
      },
      final: {
        gana: 'Tarento ha caído en {anio} a.C. Toda la Italia peninsular reconoce tu poder: el Sur ya no tiene rey.',
        pierde: 'Tu capital ha caído en {anio} a.C. ante {rival}. Vae victis.',
        agota: 'Ha pasado el año {hasta} a.C. y Tarento sigue libre. No has dominado la península a tiempo.'
      }
    }
  };
  D.regionCiudades = (id, conColonias) => { const r = D.REGIONES[id]; return r && r.ciudades ? r.ciudades.filter(c => D.CITIES[c]).concat(conColonias ? Object.keys(D.CITIES).filter(c => D.CITIES[c].colonia) : []) : Object.keys(D.CITIES); };   // las colonias fundadas (D.CITIES[c].colonia) cuentan solo si conColonias (partida corta); la campaña de Italia queda como antes
  D.regionEdges = (id, conColonias) => { const l = D.regionCiudades(id, conColonias); return D.EDGES.filter(e => l.indexOf(e[0]) >= 0 && l.indexOf(e[1]) >= 0); };

  /* Zonas del mapa (C6, escalones). Agrupan las ciudades de D.CITIES por id para los nombres grandes de Mare Nostrum.
     Cada ciudad está en una sola zona. Los límites son agrupación de juego, no fronteras de la época. */
  D.ZONAS = {
    italia: { n: 'Italia', capital: 'roma', ciudades: ['roma', 'capua', 'neapolis', 'tarentum', 'mediolanum'] },
    etruria: { n: 'Etruria', capital: 'volsinii', ciudades: ['volsinii', 'perusia', 'clusium', 'rusellae'] },
    sicilia: { n: 'Sicilia', capital: 'syracusae', ciudades: ['messana', 'syracusae', 'agrigentum', 'panormus', 'lilybaeum'] },
    sardinia: { n: 'Sardinia', capital: 'carales', ciudades: ['carales'] },
    gallia: { n: 'Gallia', capital: 'massalia', ciudades: ['massalia'] },
    hispania: { n: 'Hispania', capital: 'carthagonova', ciudades: ['emporion', 'tarraco', 'saguntum', 'carthagonova', 'gades'] },
    graecia: { n: 'Graecia', capital: 'corinthus', ciudades: ['ambracia', 'pella', 'corinthus'] },
    africa: { n: 'Africa', capital: 'carthago', ciudades: ['carthago', 'hadrumetum'] }
  };
  D.zonaDe = id => Object.keys(D.ZONAS).find(z => D.ZONAS[z].ciudades.indexOf(id) >= 0) || null;

  /* Senado (Q7). Dos barras de favor, de 0 a 100: la del Senado se mueve con las misiones y con cerrar el mes en rojo;
     la del pueblo tiende al ánimo medio de tus ciudades (inercia por mes). Con el Senado por debajo de «bajo» se niegan
     tratados con ciudades ajenas y la quinta leva en cola. Licencia de juego: las barras y todas las cifras (los hechos
     que inspiran las misiones están en sus fichas). Las condiciones son datos sobre piezas y niveles reales de D.BUILD
     (no sobre viviendas ni foro, que son derivados). tipo de cond: lo define G.MISION_TIPOS en game.js. */
  /* CN14-B: dificultad de la CIUDAD (sucesos). No es Fácil/Normal/Difícil, que son del enemigo en la batalla. «Normal» = las cifras de siempre.
     crecida.ruina = meses que tarda en rehacerse lo anegado · incendio = prob. mensual por barrio y máx. casas que arden ·
     hambre.meses = meses de invierno con hambre (0: ninguno · 3: dic-feb · 1: solo diciembre) · aviso = meses de antelación con que se anuncia el riesgo. */
  D.DIFICULTAD = {
    tranquila: { nombre: 'Tranquila', crecida: { ruina: 1 }, incendio: { prob: 0.01, max: 1 }, hambre: { meses: 0 }, aviso: 8, consejo: 4 },
    normal: { nombre: 'Normal', crecida: { ruina: 5 }, incendio: { prob: 0.09, max: 3 }, hambre: { meses: 3 }, aviso: 5, consejo: 3 },
    dura: { nombre: 'Dura', crecida: { ruina: 9 }, incendio: { prob: 0.19, max: 5 }, hambre: { meses: 6 }, aviso: 3, consejo: 2 } };
  D.DEUDA = { desBase: 0.02, desMes: 0.03, desMax: 0.12 };   // I3b: deserción mensual con paga atrasada = base + desMes por mes de paga debido, con tope
  D.PAN_RESERVA = 6;   // meses de comida guardada con los que una ciudad no nota un mes sin cosecha (licencia de juego)
  D.SENADO = {
    favorIni: 50, min: 0, max: 100, bajo: 25,
    inercia: 0.12,         // el pueblo se acerca esa fracción al ánimo medio cada mes
    oroRojo: -2,           // favor del Senado por cada mes que cierra con obras o levas detenidas por falta de denarios
    premio: 12, castigo: -10,   // favor del Senado por defecto al cumplir o fallar una misión
    pausa: 3,              // meses entre una misión y la siguiente
    ventana: 20,           // años que una misión sigue disponible desde su fecha
    levaMax: 4,            // con poco favor no se admite una leva más si ya hay tantas en cola
    // Senado nuevo (SN1): sala de votos con tres bandos. sala:false = comportamiento idéntico a Q7. Cifras: licencia de juego (gobierno/estudios/senado-nuevo.md)
    sala: true, escanos: 30, mayoria: 16, minimo: 4, vetoPueblo: 35, juegos: { denarios: 120, pueblo: 8 }, pagoVoto: 30,
    romper: -15, cumplir: 5, pagar: 2, cambiar: -3, sinPermiso: -10, postura: 4, duracion: 4, dura: { guerra: 12, paz: 12, ciudadania: 40 }, espera: 12, proponer: -1,   // dura = estaciones que dura una ley de ese tipo (si no, duracion); espera = estaciones que el Senado tarda en volver a traer una ley que cayó; proponer = favor que cuesta llevar tú una ley cuando no se vota nada. duracion = estaciones que dura un permiso, una promesa o un efecto
    // CE6 (licencia de juego): escaños = población / porHab, entre totalMin y totalMax; tu familia 2 + 3 %; mínimo por bando max(2, 6 %); resto 60 % por provincias y 40 % por pesos
    porHab: 20, totalMin: 30, totalMax: 300, familiaBase: 2, familiaPct: 0.03, minimoPct: 0.06, minimoAbs: 2, provPct: 0.6,
    entrada: { templos: 2, italia: 4, fuera: 1, plebe: 1500 },   // umbrales de entrada de sac, ita, pro y pue
    acto: { mas: 2, menos: -1, tope: 4 }, peticion: { si: 4, no: -4 },   // acto.tope = lo más que un bando gana por tus actos en una estación
    // a quién contenta cada acto (sus rivales pierden la mitad)
    actos: { granja: 'ter', almacen: 'ter', mercado: 'mer', puerto: 'mer', ruta: 'mer', cuartel: 'mil', herreria: 'mil', establo: 'mil', leva: 'mil', victoria: 'mil', templo: 'sac', tomadaFuera: 'pro', tomadaItalia: 'ita', ciudadania: 'ita', juegos: 'pue', grano: 'pue' },
    // postura por tipo de ley para los bandos nuevos (si la ley no trae la suya); en 'ley' el Pueblo sigue a chips.ple
    posturaTipo: { guerra: { sac: 0, ita: -1, pro: 1, pue: -1 }, paz: { sac: 1, ita: 1, pro: -1, pue: 1 }, leva: { sac: 0, ita: -2, pro: 0, pue: -1 }, obra: { sac: 1, ita: 0, pro: 0, pue: 1 }, ciudadania: { sac: -1, ita: 2, pro: 1, pue: -1 }, ley: { sac: 0, ita: 0, pro: 0 } },
    // lo que pide cada bando: dos peticiones; cada estación toca una, por el número de turno
    // CP1 (licencia de juego): al cerrar cada estación cada bando mira la ciudad y su humor se mueve d. rutas = rutas abiertas que contentan a los mercaderes; tropas = hombres por ciudad bajo los que se quejan los militares; felAlta y felBaja = felicidad media de la plebe
    gloria: { esc: 1, max: 3 },
    // RC1-C (licencia de juego): poder que rinde. desde = parte de los escaños que tiene tu familia; saber e imp multiplican, mor suma puntos de moral en batalla
    // apoyos = escaños de tu familia + los de los bandos con humor >= aliado; si los bandos con humor <= enemigo suman media sala, tu casa queda acorralada
    poder: { aliado: 60, enemigo: 30, tramos: [{ id: 'acorralada', n: 'Casa acorralada', saber: 0.95, imp: 0.95, mor: -2 }, { id: 'voz', n: 'Casa con voz', saber: 1, imp: 1, mor: 0, neutro: true },
      { id: 'fuerte', desde: 0.4, n: 'Casa fuerte', saber: 1.03, imp: 1.03, mor: 1 }, { id: 'dominante', desde: 0.6, n: 'Casa dominante', saber: 1.05, imp: 1.05, mor: 2 }] },   // CP4: escaños más para tu familia por cada victoria del último año (tope de victorias que cuentan)
    mirada: { d: 2, rutas: 2, tropas: 200, felAlta: 60, felBaja: 35, reserva: 6 },   // reserva = meses de comida guardados que cuentan como «grano de sobra»
    mania: { d: 2, arcas: 1500, arcasBajas: 100, recelo: 400 },   // RC1-B: fuerza de la manía al cerrar la estación; arcas = denarios que la contentan; recelo = hombres por ciudad que la asustan
    pide: { ter: ['sinLeva', 'granja'], mer: ['rutaMercado', 'denarios'], mil: ['leva', 'guarnicion'], sac: ['templo', 'paz'], ita: ['sinLevaItalia', 'ciudadania'], pro: ['victoriaFuera', 'guarnicion'], pue: ['grano', 'juegos'] }
  };
  /* CE6: Senado de familias, siete bandos. Todas las cifras son licencia de juego (gobierno/estudios/CE6-encargo.md).
     fam = familia que lo encabeza; entra = condición en texto llano; trato = lo que ofrece por sus dudosos; rival = bandos que pierden cuando este gana. */
  /* RC1-B (licencia de juego): manías. Al empezar, cada bando recibe una al azar además de sus gustos fijos (D.BANDOS[b].gusta); se mira al cerrar cada estación.
     n = cómo se lee en «Les gusta» / «No soportan»; no = bandos a los que no toca (ya lo miran por su cuenta o no tendría sentido).
     Las cifras y el reparto son invención del juego; la idea de que cada familia del Senado tenía sus intereses y sus fobias, histórica (Polibio 6.13–17; Livio passim). */
  D.MANIAS = {
    sobra: { n: 'que sobre el grano', no: ['ter'] }, impuestos: { n: 'odian los impuestos altos', no: ['pue'] }, rutas: { n: 'que haya rutas abiertas', no: ['mer'] },
    patria: { n: 'odian ver enemigos marchando contra tus ciudades' }, gloria: { n: 'las victorias', no: ['mil'] }, piedad: { n: 'los templos', no: ['sac'] },
    obras: { n: 'ver obras nuevas cada estación' }, arcas: { n: 'unas arcas llenas' }, recelo: { n: 'temen un ejército demasiado grande', no: ['mil', 'pro'] },
    juegos: { n: 'los juegos en el Foro', no: ['pue'] }, paz: { n: 'la paz', no: ['mil', 'pro'] }
  };
  /* Historia (11/12): cada bando tiene un jefe con nombre real de hacia 280 a.C. (jefe: n, cargo, una frase y su fuente). Las frases son licencia de juego.
     Los aliados itálicos no tenían escaños: el bando «ita» son los senadores que hablan por ellos. Los senadores no podían comerciar a lo grande (Livio 21.63): «mer» habla por los publicanos. */
  D.BANDOS = {
    ter: { n: 'Terratenientes', fam: 'Fabios', col: '#8FAE5A', entra: 'Desde el principio', trato: 'sinLeva', gusta: 'grano de sobra, granjas, pocas levas', rival: ['mer'], peso: 'grano por estación / 30 + niveles de granja', jefe: { n: 'Quinto Fabio Máximo Gurges', cargo: 'cónsul en 292 y 276 a.C.', dice: 'Cada leva me quita brazos en la siega. Roma come de mis campos, no de tus desfiles.', fuente: 'Fastos consulares; Livio, Periocha 11', dictamen: 'probable' } },
    mer: { n: 'Mercaderes', fam: 'Emilios', col: '#5AA6C4', entra: 'Desde el principio', trato: 'pago', gusta: 'rutas, mercados y puertos', rival: ['ter'], peso: 'mercado y puerto x 3 + rutas x 5 + denarios de rutas / 20', jefe: { n: 'Quinto Emilio Papo', cargo: 'cónsul en 282 y 278 a.C.', dice: 'Un senador no comercia, ya lo sé. Pero los publicanos me prestan, y yo hablo por ellos en la Curia. Ábreles rutas.', fuente: 'Fastos consulares; Livio 21.63 (los senadores, fuera del gran comercio desde 218)', dictamen: 'probable' } },
    mil: { n: 'Militares', fam: 'Escipiones', col: '#D0443A', entra: 'Desde el principio', trato: 'guarnicion', gusta: 'victorias, cuarteles y levas', rival: ['pue'], peso: 'hombres en armas / 100 + cuartel x 2 + victorias del año x 3', jefe: { n: 'Lucio Cornelio Escipión Barbato', cargo: 'cónsul en 298 a.C.', dice: 'Yo tomé Taurasia y Cisauna en el Samnio. ¿Cuándo fue tu último triunfo?', fuente: 'Elogio de su sarcófago (CIL I² 7); Livio 10.11–14', dictamen: 'probable' } },
    sac: { n: 'Sacerdotes', fam: 'Valerios', col: '#C9A24A', entra: 'Entran con 2 niveles de templo entre tus ciudades', trato: 'pago', gusta: 'templos y paz', rival: ['pro'], peso: 'niveles de templo x 3', jefe: { n: 'Marco Valerio Corvo', cargo: 'seis veces cónsul; casi cien años', dice: 'Cuando era joven, un cuervo se posó en mi yelmo mientras luchaba con un galo. Los dioses hablan. Tú no escuchas.', fuente: 'Livio 7.26; Cicerón, Sobre la vejez 60 (vivió cien años)', dictamen: 'probable' } },
    ita: { n: 'Patronos de los aliados', fam: 'Fulvios', col: '#9B7BC4', entra: 'Entran con 4 ciudades tuyas en Italia', trato: 'sinLevaItalia', gusta: 'ciudadanía y pocas levas en Italia', rival: ['pro'], peso: 'ciudades itálicas x 2', jefe: { n: 'Marco Fulvio Flaco', cargo: 'su familia viene de Túsculo', dice: 'Mis abuelos eran de Túsculo, aliados antes que romanos. Los aliados ponen la sangre. Que alguien hable por ellos en la Curia.', fuente: 'Cicerón, En defensa de Plancio 20 (los Fulvios, de Túsculo); cónsul en 264 a.C.', dictamen: 'probable' } },
    pro: { n: 'Provinciales', fam: 'Claudios', col: '#D98A3D', entra: 'Entran con tu primera ciudad fuera de Italia', trato: 'guarnicion', gusta: 'conquistas fuera de Italia', rival: ['ita', 'sac'], peso: 'ciudades fuera de Italia x 3', jefe: { n: 'Apio Claudio el Ciego', cargo: 'censor en 312 a.C.; el de la Vía Apia', dice: 'Ciego y viejo, me hice llevar a la Curia para que nadie firmara la paz con Pirro. Roma no negocia mientras haya un rey en Italia.', fuente: 'Plutarco, Pirro 18–19; Livio 9.29', dictamen: 'historico' } },
    pue: { n: 'Pueblo', fam: 'Sempronios', col: '#B5654E', entra: 'Entran con 1500 plebeyos entre tus ciudades', trato: 'pago', gusta: 'pan barato, impuestos bajos y juegos', rival: ['mil'], peso: 'plebe / 300', jefe: { n: 'Publio Sempronio Sofo', cargo: 'cónsul en 304 a.C.; de los primeros pontífices plebeyos', dice: 'Fui de los primeros plebeyos en ser pontífice. Ahora pido pan barato para los míos.', fuente: 'Livio 9.33–34 y 10.9', dictamen: 'probable' } }
  };
  D.BANDOS_ORDEN = ['ter', 'mer', 'mil', 'sac', 'ita', 'pro', 'pue'];
  // CE6: provincias y su bando afín. italia = cuenta como Italia (Itálicos, levas en Italia). Colonias: la provincia de la ciudad propia más cercana. Licencia de juego.
  D.PROVINCIAS = {
    lacio: { n: 'Lacio', afin: 'ter', italia: true, ciudades: ['roma'] },
    campania: { n: 'Campania', afin: 'mer', italia: true, ciudades: ['capua', 'neapolis'] },
    etruria: { n: 'Etruria', afin: 'sac', italia: true, ciudades: ['volsinii', 'perusia', 'clusium', 'rusellae'] },
    magnagrecia: { n: 'Magna Grecia', afin: 'ita', italia: true, ciudades: ['tarentum'] },
    cisalpina: { n: 'Galia Cisalpina', afin: 'mil', italia: true, ciudades: ['mediolanum'] },
    sicilia: { n: 'Sicilia', afin: 'pro', italia: false, ciudades: ['messana', 'syracusae', 'agrigentum', 'panormus', 'lilybaeum'] },
    cerdena: { n: 'Cerdeña', afin: 'pro', italia: false, ciudades: ['carales'] },
    hispania: { n: 'Hispania', afin: 'mil', italia: false, ciudades: ['emporion', 'saguntum', 'carthagonova', 'tarraco', 'gades'] },
    grecia: { n: 'Grecia', afin: 'mer', italia: false, ciudades: ['ambracia', 'pella', 'corinthus'] },
    galia: { n: 'Galia', afin: 'mer', italia: false, ciudades: ['massalia'] },
    africa: { n: 'África', afin: 'mil', italia: false, ciudades: ['carthago', 'hadrumetum'] }
  };
  // desde: año (a.C.) en que el Senado puede encargarla; plazo en meses; las cifras son licencia de juego
  /* Sitios de colonias (CN5-A). Aún no son ciudades: el jugador manda colonos y funda. Mismo sistema lon/lat que D.CITIES.
     anio = a.C. positivo; tipo: 'latina' | 'ciudadanos' | 'maritima'; colonos = cifra histórica (cotejo en registro.js y en gobierno/historia/fundacion-de-colonias.md).
     Posiciones aproximadas: las de Beneventum, Cremona y Aesernia se desplazan unas décimas de grado para no pisar Capua, Placentia ni el camino (licencia de juego). */
  D.COLONIAS = {
    cosa: { id: 'cosa', terreno: 'costa', n: 'Cosa', lon: 11.3, lat: 42.4, anio: 273, tipo: 'latina', colonos: 4000, h: 'Colonia latina sobre una loma junto a la costa etrusca: recinto de piedra, foro abajo y templos arriba.' },
    ariminum: { id: 'ariminum', terreno: 'costa', n: 'Ariminum', lon: 12.6, lat: 44.05, anio: 268, tipo: 'latina', colonos: 6000, h: 'Colonia latina en el Adriático, puerta de la llanura del Po.' },
    beneventum: { id: 'beneventum', terreno: 'terrazas', n: 'Beneventum', lon: 14.95, lat: 41.2, anio: 268, tipo: 'latina', colonos: 2500, h: 'Colonia latina en el Samnio, donde Pirro fue vencido en 275. Vigila los pasos del interior.' },
    brundisium: { id: 'brundisium', terreno: 'costa', n: 'Brundisium', lon: 17.9, lat: 40.65, anio: 244, tipo: 'latina', colonos: 6000, h: 'Colonia latina en el talón de Italia, el mejor puerto hacia Grecia.' },
    placentia: { id: 'placentia', terreno: 'llanura', n: 'Placentia', lon: 9.7, lat: 45.0, anio: 218, tipo: 'latina', colonos: 6000, h: 'Colonia latina junto al Po, frente a los galos, fundada al empezar la guerra con Aníbal.' },
    cremona: { id: 'cremona', terreno: 'pantano', n: 'Cremona', lon: 10.25, lat: 45.1, anio: 218, tipo: 'latina', colonos: 6000, h: 'Colonia latina en la orilla norte del Po, gemela de Placentia.' },
    bononia: { id: 'bononia', terreno: 'llanura', n: 'Bononia', lon: 11.35, lat: 44.5, anio: 189, tipo: 'latina', colonos: 3000, h: 'Colonia latina en la vía hacia Mutina, sobre una antigua ciudad de los galos boyos.' },
    aesernia: { id: 'aesernia', terreno: 'terrazas', n: 'Aesernia', lon: 14.2, lat: 41.6, anio: 263, tipo: 'latina', colonos: 2500, h: 'Colonia latina en las montañas del Samnio, pensada para sujetar a los samnitas.' }
  };

  /* Terrenos de colonia (CN19-A). Cada uno es un conjunto de reglas sobre el mismo relieve de la ciudad (js/ciudad.js, E.terreno). 'rio' es el de siempre.
     La geografía real de cada sitio es histórica (costa tirrena y adriática, marisma del Po, llanura emiliana, Samnio); las cifras de D.TERRENO_REGLAS son licencia de juego.
     Las dos piezas nuevas (salinas, zanja) tienen su ficha en D.PIEZAS_TERRENO. */
  D.TERRENOS = {
    rio: { n: 'Valle del río', d: 'El sitio de siempre: un río con vega fértil y lomas. La crecida de primavera se lleva la ribera baja.' },
    costa: { n: 'Costa', d: 'Mar a la vista. Se abren las salinas: dan denarios, pero la sal estropea las granjas vecinas.' },
    pantano: { n: 'Pantano', d: 'Tierra baja y encharcada: la crecida llega más lejos. Una zanja de desagüe protege las casas cercanas. Drenar o convivir.' },
    terrazas: { n: 'Terrazas de ladera', d: 'Se puede fundar en pendientes más fuertes, y las granjas rinden más en la ladera; las casas cuestan más obra.' },
    llanura: { n: 'Llanura abierta', d: 'Mucho sitio para crecer, pero sin defensa natural: la muralla sale más barata.' }
  };
  D.TERRENO_REGLAS = {
    rio: {},
    costa: { salinasDrio: 200, salinasRadio: 70, salinasOro: 4, granjaProd: -1, granjaFam: -0.5 },
    pantano: { inundDrio: 200, inundAlt: 3, notaFundar: -2, bajaAlt: 4, zanjaRadio: 60, zanjaRuina: 0.4 },
    terrazas: { pendMax: 0.34, notaFundar: 1, pendNota: 0.08, granjaPendMin: 0.06, granjaProd: 1, casaPend: 0.1, casaRuina: 1 },
    llanura: { notaLlano: 1, desLlano: 14, notaDefensa: -2, murallaCoste: 0.75, surcoMul: 1.25 }
  };
  D.PIEZAS_TERRENO = {
    salinas: { n: 'Salinas', d: 'Estanques para sacar sal del mar. Solo en la costa. Dan algo de denarios; la sal estropea las granjas cercanas.' },
    zanja: { n: 'Zanja de desagüe', d: 'Canal para sacar el agua del pantano. Solo en el pantano. Las casas cercanas sufren menos con la crecida.' }
  };
  D.terrenoDe = id => (D.COLONIAS[id] && D.COLONIAS[id].terreno) || 'rio';

  D.MISIONES = {};   // por id (el registro casa por id); el orden de las claves es el orden del Senado
  [
    { id: 'levas-heraclea', n: 'Nuevas levas tras Heraclea', desde: 280, plazo: 12, cond: { tipo: 'tropas', n: 300 },
      texto: 'Pirro ha vencido en Heraclea. El Senado manda alistar nuevas legiones: reúne 300 hombres en armas.',
      premio: { denarios: 80, favorSenado: 12, favorPueblo: -3 }, castigo: { favorSenado: -10, favorPueblo: 3 },
      fuente: 'Plutarco, Pirro 17; Eutropio 2.11', dictamen: 'historico' },
    { id: 'presidio-regio', n: 'Presidio de la costa', desde: 279, plazo: 18, cond: { tipo: 'tropas_en', ciudad: 'capua', n: 100 },
      texto: 'Una guarnición romana ha de sostener la Campania. Mantén 100 hombres en Capua.',
      premio: { denarios: 60, favorSenado: 10 }, castigo: { favorSenado: -10 },
      fuente: 'Polibio 1.7; Livio, Períocas 12', dictamen: 'probable' },
    { id: 'colonias-latinas', n: 'Colonias latinas', desde: 273, plazo: 30, cond: { tipo: 'ciudades', n: 3 },
      texto: 'Roma asienta colonos en tierras conquistadas (Paestum, Cosa, Ariminum). Ten 3 ciudades propias.',
      premio: { denarios: 120, favorSenado: 15, favorPueblo: 8 }, castigo: { favorSenado: -8, favorPueblo: -5 },
      fuente: 'Livio, Períocas 14 y 15; Veleyo Patérculo 1.14', dictamen: 'historico' },
    { id: 'fundar-colonia', n: 'Una colonia para Roma', desde: 268, plazo: 30, cond: { tipo: 'colonia', n: 1 },
      texto: 'El Senado manda asentar colonos en tierras conquistadas. Envía colonos y funda una colonia.',
      premio: { denarios: 100, favorSenado: 12, favorPueblo: 8 }, castigo: { favorSenado: -8, favorPueblo: -5 },
      fuente: 'Veleyo Patérculo 1.14; Livio, Períocas 15 y 19', dictamen: 'historico' },
    { id: 'flota-260', n: 'Una flota para Roma', desde: 262, plazo: 14, cond: { tipo: 'edificio', b: 'puerto', n: 3 },
      texto: 'Roma no tiene flota contra Cartago. Levanta un puerto de nivel 3 (la flota de Mylae se botó en 260).',
      premio: { denarios: 150, favorSenado: 15, favorPueblo: 5 }, castigo: { favorSenado: -12, favorPueblo: -4 },
      fuente: 'Polibio 1.20 y 1.23', dictamen: 'historico' },
    { id: 'grano-sicilia', n: 'Grano de Sicilia', desde: 241, plazo: 24, cond: { tipo: 'rutas', n: 2 },
      texto: 'Sicilia alimenta a Roma con su diezmo de grano. Abre 2 rutas comerciales.',
      premio: { denarios: 100, favorSenado: 10, favorPueblo: 8 }, castigo: { favorSenado: -6, favorPueblo: -6 },
      fuente: 'Cicerón, Verrinas 3.12 (ley de Hierón); Polibio 1.16', dictamen: 'historico' },
    { id: 'templo-ver-sacrum', n: 'Voto de templos', desde: 217, plazo: 14, cond: { tipo: 'edificio', b: 'templo', n: 2, ciudad: 'roma' },
      texto: 'Tras el desastre del Trasimeno el Senado vota templos y ofrendas. Templo de nivel 2 en Roma.',
      premio: { favorSenado: 10, favorPueblo: 12 }, castigo: { favorSenado: -8, favorPueblo: -8 },
      fuente: 'Livio 22.9 y 22.10', dictamen: 'historico' },
    { id: 'almacen-grano', n: 'Graneros para la guerra', desde: 217, plazo: 16, cond: { tipo: 'edificio', b: 'almacen', n: 4, ciudad: 'roma' },
      texto: 'Hierón de Siracusa envía trigo y cebada. Almacén de nivel 4 en Roma para guardarlos.',
      premio: { denarios: 90, favorSenado: 10 }, castigo: { favorSenado: -8 },
      fuente: 'Livio 22.37', dictamen: 'historico' },
    { id: 'muralla-roma', n: 'Defensas de Roma', desde: 216, plazo: 12, cond: { tipo: 'edificio', b: 'muralla', n: 4, ciudad: 'roma' },
      texto: 'Aníbal está en Italia. Muralla de nivel 4 en Roma.',
      premio: { favorSenado: 12, favorPueblo: 6 }, castigo: { favorSenado: -12, favorPueblo: -6 },
      fuente: 'Livio 22.8 y 22.55', dictamen: 'probable' },
    { id: 'armas-canas', n: 'Armas tras Cannas', desde: 216, plazo: 14, cond: { tipo: 'edificio', b: 'herreria', n: 3 },
      texto: 'Tras Cannas faltan armas. Levanta una herrería de nivel 3 en cualquiera de tus ciudades.',
      premio: { denarios: 100, favorSenado: 12 }, castigo: { favorSenado: -10 },
      fuente: 'Livio 22.57 y 23.14', dictamen: 'probable' },
    { id: 'tributo-zama', n: 'Tributo de Cartago', desde: 202, plazo: 18, cond: { tipo: 'denarios', n: 600 },
      texto: 'Cartago pagará una indemnización tras Zama. Ten 600 denarios en las arcas.',
      premio: { denarios: 150, favorSenado: 12, favorPueblo: 5 }, castigo: { favorSenado: -6 },
      fuente: 'Polibio 15.18; Livio 30.37', dictamen: 'historico' },
    { id: 'levas-macedonia', n: 'Legiones para Macedonia', desde: 200, plazo: 20, cond: { tipo: 'edificio', b: 'cuartel', n: 5, ciudad: 'roma' },
      texto: 'El Senado declara la guerra a Filipo V. Cuartel de nivel 5 en Roma para instruir legiones.',
      premio: { denarios: 120, favorSenado: 12, favorPueblo: -4 }, castigo: { favorSenado: -8, favorPueblo: 3 },
      fuente: 'Livio 31.6 a 31.8; Polibio 6.19 a 6.21', dictamen: 'historico' }
  ].forEach(m => { D.MISIONES[m.id] = m; });
  /* Leyes del Senado nuevo (SN1). Texto y fuente: gobierno/estudios/senado-leyes.md. postura = {ter,mer,mil} de -2 a +2; chips = efecto en el pueblo por clase;
     efecto = lo que ocurre si sale (lo lee G.senadoEfecto). Las 11 misiones de Q7 son además propuestas de tipo «obra» (las arma G.leyDe).
     anios = [primero, último] a.C. en que el Senado la trae por su cuenta (cada una sale una sola vez; las guerras y las paces, cuando toca). Tú puedes
     proponerla después aunque su año haya pasado. tras = ley que tiene que haber salido antes. cuando = 'enemigo': solo con un ejército enemigo en camino.
     Las guerras y paces con las demás facciones no están aquí: las arma G.leyDe('guerra:<facción>' o 'paz:<facción>'). */
  D.LEYES = {}; D.LEYES_ORDEN = [];
  [
    { id: 'guerra-cartago', anios: [264, 241], tipo: 'guerra', n: 'Guerra a Cartago', texto: 'Roma entra en guerra con Cartago por Sicilia. Tus legiones cruzan al mar.', h: 'En 264 a.C. los mamertinos de Mesina piden ayuda a Roma; el Senado la acepta y empieza la primera guerra púnica.', fuente: 'Polibio, Historias 1.10–11', dictamen: 'historico', postura: { ter: -1, mer: -1, mil: 2 }, efecto: { permiso: 'cartago' }, chips: { ple: -3 } },
    { id: 'guerra-tarento', anios: [282, 272], tipo: 'guerra', n: 'Guerra a Tarento', texto: 'Tarento ataca naves romanas. Roma declara la guerra y reúne a sus aliados.', h: 'En 282–281 a.C. Tarento ataca a la flota romana en su bahía; la guerra atrae a Pirro, que llega en 280.', fuente: 'Livio, Periocha 12', dictamen: 'probable', postura: { ter: -1, mer: 0, mil: 2 }, efecto: { permiso: 'epiro' }, chips: { ple: -3 } },
    { id: 'paz-pirro', anios: [280, 275], tipo: 'paz', n: 'Paz con Pirro', texto: 'Pirro ofrece la paz si Roma le deja lo conquistado. Tú decides si aceptas.', h: 'Hacia 279 a.C. Cineas, enviado de Pirro, propone la paz en Roma; el anciano Apio Claudio Ceco hace rechazarla.', fuente: 'Plutarco, Vida de Pirro 18–19', dictamen: 'historico', postura: { ter: 1, mer: 2, mil: -2 }, efecto: { tregua: 'epiro' }, chips: { ple: 3 } },
    { id: 'paz-cartago', anios: [249, 235], tipo: 'paz', n: 'Paz con Cartago', texto: 'Cartago pide la paz tras perder su flota. Firmar exige pagar y dejar Sicilia.', h: 'En 241 a.C., tras la batalla de las Égadas, Cartago firma con Lutacio Catulo el tratado que pone fin a la primera guerra púnica.', fuente: 'Polibio, Historias 1.62', dictamen: 'historico', postura: { ter: 1, mer: 1, mil: -2 }, efecto: { tregua: 'cartago' }, chips: { ple: 3 } },
    { id: 'leva-volones', anios: [216, 212], tipo: 'leva', n: 'Leva extraordinaria', texto: 'Tras Cannas faltan hombres. Esclavos voluntarios se alistan con promesa de libertad.', h: 'En 216 a.C., tras Cannas, Roma arma a esclavos voluntarios, los volones, y les promete la libertad al acabar la guerra.', fuente: 'Livio, 22.57', dictamen: 'historico', postura: { ter: -2, mer: 0, mil: 2 }, efecto: { leva: 1 }, chips: { ple: -5 } },
    { id: 'leva-sin-bienes', anios: [214, 210], tipo: 'leva', n: 'Leva de los sin propiedad', texto: 'Roma arma a los ciudadanos sin bienes. Ganas hombres ya; luego pesarán en la política.', h: 'Hacia 214 a.C., con Aníbal en Italia, el Senado arma a ciudadanos de la clase más baja del censo.', fuente: 'Livio, 24.11', dictamen: 'probable', postura: { ter: -2, mer: -1, mil: 1 }, efecto: { leva: 1 }, chips: { ple: -2 } },
    { id: 'ley-grano-barato', tipo: 'ley', n: 'Grano barato en Roma', texto: 'Una ley reparte grano barato en Roma. La plebe te lo agradece.', h: 'El reparto de grano llega después: la ley de Cayo Graco es de 123 a.C. Esta ley es licencia de juego.', fuente: 'Plutarco, Vida de Cayo Graco (referencia posterior)', dictamen: 'licencia de juego', postura: { ter: -1, mer: 1, mil: 0 }, efecto: { oroEstacion: -60 }, chips: { ple: 8, ciu: -2 } },
    { id: 'ley-claudia', anios: [218, 214], tipo: 'ley', n: 'Ley Claudia', texto: 'Los senadores no pueden tener barcos grandes de comercio. El dinero queda en tierra.', h: 'En 218 a.C., la ley Claudia prohíbe a los senadores naves de más de 300 ánforas de carga.', fuente: 'Livio, 21.63', dictamen: 'historico', postura: { ter: 2, mer: -2, mil: 0 }, efecto: {}, chips: { ple: 2 } },
    { id: 'obra-anio-vetus', anios: [275, 262], tipo: 'obra', n: 'Acueducto Anio Vetus', texto: 'Un acueducto trae agua fresca a Roma. Más agua, más población y más baños.', h: 'Hacia 272 a.C. se construye el Anio Vetus, segundo acueducto de Roma, pagado con botín de la guerra de Pirro.', fuente: 'Frontino, Sobre los acueductos de Roma, 6', dictamen: 'historico', postura: { ter: 1, mer: 1, mil: 0 }, efecto: { denarios: -80 }, chips: { ple: 4 } },
    { id: 'obra-via-flaminia', anios: [224, 215], tipo: 'obra', n: 'Vía Flaminia', texto: 'Una calzada nueva une Roma con el norte. Tus ejércitos llegan antes a la frontera.', h: 'En 220 a.C. el censor Cayo Flaminio abre la calzada que lleva su nombre hacia el norte de Italia.', fuente: 'Livio, Periocha 20', dictamen: 'probable', postura: { ter: 0, mer: 2, mil: 1 }, efecto: { denarios: -100 }, chips: { ple: 1 } },
    { id: 'ciudadania-sabinos', anios: [272, 262], tipo: 'ciudadania', n: 'Ciudadanía a los sabinos', texto: 'Los sabinos reciben la ciudadanía romana. Más votantes y más soldados para ti.', h: 'En 268 a.C. Roma concede la ciudadanía a los sabinos, que pasan a votar y a servir en las legiones.', fuente: 'Veleyo Patérculo, Historia romana, 1.14', dictamen: 'probable', postura: { ter: -1, mer: 0, mil: 1 }, efecto: { ciudadania: 'roma' }, chips: { ciu: 4, ple: -2 } },
    { id: 'ciudadania-capua', anios: [280, 276], tipo: 'ciudadania', n: 'Ciudadanía a Capua', texto: 'Capua recibe la ciudadanía sin voto. Paga y sirve en tus legiones; no vota.', h: 'En 338 a.C. Roma da a Capua la ciudadanía sin voto (civitas sine suffragio): cargas romanas sin voto en Roma.', fuente: 'Livio, 8.14', dictamen: 'historico', postura: { ter: -1, mer: 1, mil: -1 }, efecto: { ciudadania: 'capua' }, chips: { ciu: 4, ple: -2 } },
    { id: 'leva-tumulto', cuando: 'enemigo', tipo: 'leva', n: 'Leva de urgencia', texto: 'El enemigo marcha contra una de tus ciudades. Se llama a filas a toda prisa, sin exenciones.', h: 'Ante un peligro cercano, Roma declaraba el tumultus: se cerraban los tribunales y se alistaba a todos, también a libertos y mayores, como en 296 a.C.', fuente: 'Livio, 10.21', dictamen: 'probable', postura: { ter: -1, mer: 0, mil: 2 }, efecto: { leva: 1 }, chips: { ple: -2 } },
    { id: 'moneda-plata', anios: [269, 262], tipo: 'ley', n: 'Moneda de plata', texto: 'Roma acuña su propia plata. Pagar tropas y cobrar en los puertos será más fácil.', h: 'Hacia 269 a.C. Roma empieza a usar moneda de plata. El denario tal como lo conocemos llega más tarde, hacia 211.', fuente: 'Livio, Periocha 15; Plinio, Historia natural 33.44', dictamen: 'probable', postura: { ter: 0, mer: 2, mil: 0 }, efecto: { denarios: 150 }, chips: { ciu: 2 } },
    { id: 'flota-particulares', anios: [243, 240], tipo: 'leva', n: 'Flota pagada por los ricos', texto: 'El tesoro está vacío. Los ciudadanos ricos pagan los barcos y cobrarán si ganáis.', h: 'En 242 a.C., sin dinero público, los ciudadanos ricos pagan entre uno y tres cada quinquerreme; esa flota gana en las Égadas.', fuente: 'Polibio, Historias 1.59', dictamen: 'historico', postura: { ter: -1, mer: 1, mil: 2 }, efecto: { denarios: 200, leva: 1 }, chips: { ciu: -3 } },
    { id: 'reparto-flaminio', anios: [232, 226], tipo: 'ley', n: 'Tierras del Piceno para la plebe', texto: 'El tribuno Flaminio quiere repartir en lotes la tierra quitada a los galos. Los grandes propietarios se oponen.', h: 'En 232 a.C. el tribuno Cayo Flaminio hace repartir el ager Gallicus. Polibio culpa a esa ley de la guerra con los galos.', fuente: 'Polibio, Historias 2.21', dictamen: 'historico', postura: { ter: -2, mer: 0, mil: 1 }, efecto: {}, chips: { ple: 8, ciu: -2 } },
    { id: 'ley-opia', anios: [215, 208], tipo: 'ley', n: 'Ley Opia contra el lujo', texto: 'Las mujeres no podrán llevar más de media onza de oro ni ropa de colores mientras dure la guerra.', h: 'En 215 a.C., un año después de Cannas, el tribuno Cayo Opio limita el oro, los vestidos de color y los carros de las mujeres.', fuente: 'Livio, 34.1', dictamen: 'historico', postura: { ter: 1, mer: -2, mil: 1 }, efecto: { denarios: 120 }, chips: { ciu: -4 } },
    { id: 'oro-senadores', anios: [210, 205], tipo: 'ley', n: 'El oro de los senadores', texto: 'Faltan remeros y dinero. Los senadores darán ejemplo y llevarán su oro y su plata al tesoro.', h: 'En 210 a.C. el cónsul Levino propone que los senadores entreguen primero su oro, su plata y su bronce; los demás los imitan.', fuente: 'Livio, 26.36', dictamen: 'historico', postura: { ter: -1, mer: -1, mil: 2 }, efecto: { denarios: 250 }, chips: { ple: 4, ciu: -2 } },
    { id: 'ley-cincia', anios: [204, 198], tipo: 'ley', n: 'Ley Cincia sobre los regalos', texto: 'Los abogados no podrán cobrar ni aceptar regalos por defender una causa.', h: 'En 204 a.C. el tribuno Marco Cincio prohíbe pagar o regalar a quien defiende un pleito.', fuente: 'Cicerón, Sobre el orador 2.286; Livio, 34.4', dictamen: 'historico', postura: { ter: -1, mer: 0, mil: 0 }, efecto: {}, chips: { ple: 4 } },
    { id: 'deroga-opia', anios: [195, 190], tras: 'ley-opia', tipo: 'ley', n: 'Derogar la Ley Opia', texto: 'La guerra acabó hace años. Las mujeres llenan las calles y piden que se retire la ley. Catón se opone.', h: 'En 195 a.C. las mujeres ocupan las calles del Foro; pese a Catón, la ley Opia se retira veinte años después de aprobarse.', fuente: 'Livio, 34.1–8', dictamen: 'historico', postura: { ter: -1, mer: 2, mil: 0 }, efecto: {}, chips: { ciu: 6 } },
    { id: 'bacanales', anios: [186, 182], tipo: 'ley', n: 'Prohibir las Bacanales', texto: 'El Senado teme los ritos nocturnos de Baco. Se prohíben en toda Italia sin permiso del pretor.', h: 'En 186 a.C. el Senado prohíbe las Bacanales en Italia. El decreto se conserva grabado en una tabla de bronce.', fuente: 'Livio, 39.8–19; decreto del Senado en CIL I² 581', dictamen: 'historico', postura: { ter: 2, mer: 0, mil: 1, sac: 2, ita: -1 }, efecto: {}, chips: { ple: -3, ciu: 1 } },
    { id: 'ley-vilia', anios: [180, 175], tipo: 'ley', n: 'Ley Vilia de los cargos', texto: 'Se fija la edad mínima para cada cargo. Nadie joven llegará a cónsul de golpe.', h: 'En 180 a.C. el tribuno Lucio Vilio fija por ley la edad para pedir y ejercer cada magistratura.', fuente: 'Livio, 40.44', dictamen: 'historico', postura: { ter: 2, mer: 0, mil: -1 }, efecto: {}, chips: { ciu: 1 } },
    { id: 'ley-voconia', anios: [169, 164], tipo: 'ley', n: 'Ley Voconia sobre herencias', texto: 'Los más ricos no podrán nombrar heredera a una mujer. Catón la defiende.', h: 'En 169 a.C. la ley Voconia prohíbe a los ciudadanos de la primera clase del censo instituir heredera a una mujer.', fuente: 'Cicerón, Verrinas 2.1.106–107', dictamen: 'historico', postura: { ter: 1, mer: -1, mil: 0 }, efecto: {}, chips: { ciu: -3 } },
    { id: 'fin-tributo', anios: [167, 160], tipo: 'ley', n: 'Fin del tributo de los ciudadanos', texto: 'El botín de Macedonia llena el tesoro. Los ciudadanos dejan de pagar el tributo de guerra.', h: 'En 167 a.C. Emilio Paulo trae tanto botín de Macedonia que los ciudadanos romanos dejan de pagar tributo.', fuente: 'Plinio, Historia natural 33.56; Cicerón, Sobre los deberes 2.76', dictamen: 'historico', postura: { ter: 1, mer: 1, mil: -1, pue: 2 }, efecto: { finTributo: true }, chips: { ple: 6, ciu: 6 } },
    { id: 'ley-calpurnia', anios: [149, 146], tipo: 'ley', n: 'Tribunal contra los gobernadores', texto: 'Un tribunal fijo juzgará a los gobernadores que roben en las provincias.', h: 'En 149 a.C. el tribuno Lucio Calpurnio Pisón crea el primer tribunal permanente, contra la extorsión en las provincias.', fuente: 'Cicerón, Bruto 106', dictamen: 'historico', postura: { ter: -1, mer: -1, mil: 0, pro: 2, ita: 1 }, efecto: {}, chips: { ple: 2 } }
  ].forEach(l => { D.LEYES[l.id] = l; D.LEYES_ORDEN.push(l.id); });
  /* CN17: encargos cortos del Senado (de una sola vez, uno activo cada vez; no son las misiones históricas ni los consejos del asesor).
     cond.tipo: casas | barrios | barrioNivel | fuentes | denarios (mide G.MEDIDAS). req: hito que los abre. Todas las cifras son licencia de juego. */
  D.ENCARGOS = {};
  [
    { id: 'techo-30', n: 'Techo para el pueblo', texto: 'El Tíber se ha salido otra vez y muchas familias duermen bajo los pórticos. Un edil de la plebe te espera en la puerta: quiere 30 casas en tus ciudades, o lo dirá en la asamblea.', cond: { tipo: 'casas', n: 30 }, plazo: 12, premio: { denarios: 120, favorSenado: 3 } },
    { id: 'agua-2', n: 'Agua para las calles', texto: 'En verano, las mujeres del barrio bajan al río con cántaros y vuelven con el agua turbia. Los vecinos piden 2 fuentes públicas.', cond: { tipo: 'fuentes', n: 2 }, plazo: 10, premio: { denarios: 100, favorPueblo: 4 } },
    { id: 'segundo-barrio', n: 'Un barrio más', texto: 'Ya no cabe nadie dentro de las calles viejas. Los recién llegados levantan chozas junto al camino. Abre un segundo barrio.', cond: { tipo: 'barrios', n: 2 }, plazo: 14, premio: { denarios: 150, favorSenado: 4 } },
    { id: 'barrio-sano', n: 'Un barrio con medios', texto: 'Un barrio sin nada no te vota ni te defiende. Haz que uno llegue al nivel 2.', cond: { tipo: 'barrioNivel', n: 2 }, plazo: 14, premio: { denarios: 140, favorPueblo: 3 } },
    { id: 'arcas-300', n: 'Arcas llenas', texto: 'El cuestor del erario mira las arcas y suspira. Quiere ver 300 denarios guardados para lo que venga.', cond: { tipo: 'denarios', n: 300 }, plazo: 12, premio: { favorSenado: 5 } },
    { id: 'techo-80', n: 'La ciudad crece', texto: 'Llegan campesinos de toda Italia buscando trabajo en la ciudad. El Senado quiere 80 casas antes de que acampen en el Foro.', cond: { tipo: 'casas', n: 80 }, plazo: 18, req: 'barrio-3', premio: { denarios: 250, favorSenado: 5 } },
    { id: 'barrio-rico', n: 'Un barrio con lujo', texto: 'Las familias ricas quieren un barrio a su altura, con patios y pórticos. Haz que uno llegue al nivel 4.', cond: { tipo: 'barrioNivel', n: 4 }, plazo: 24, req: 'barrio-3', premio: { denarios: 300, favorSenado: 6, favorPueblo: 4 } }
  ].forEach(e => { D.ENCARGOS[e.id] = e; });
  D.ENCARGO_PAUSA = 2;   // meses entre un encargo y el siguiente
  /* CN17: hitos. Al lograrlos se gana favor (el denarios de los hitos descuadraba al bot de la partida corta) y, si lo dice «abre», se abre una serie de encargos nuevos (los que piden ese hito en req). */
  D.HITOS = {};
  [
    { id: 'casas-50', n: 'Cincuenta hogares', texto: 'Ya hay 50 casas en tus ciudades.', cond: { tipo: 'casas', n: 50 }, premio: { favorPueblo: 4 } },
    { id: 'barrio-3', n: 'Un barrio de buena posición', texto: 'Un barrio ha llegado al nivel 3. El Senado te confía encargos mayores.', cond: { tipo: 'barrioNivel', n: 3 }, premio: { favorSenado: 5 }, abre: 'encargos mayores' },
    { id: 'tres-barrios', n: 'Tres barrios', texto: 'Tu ciudad tiene tres barrios con nombre propio.', cond: { tipo: 'barrios', n: 3 }, premio: { favorSenado: 3, favorPueblo: 3 } },
    { id: 'primer-encargo', n: 'Servidor del Senado', texto: 'Has cumplido tu primer encargo.', cond: { tipo: 'encargos', n: 1 }, premio: { favorSenado: 2 } }
  ].forEach(h => { D.HITOS[h.id] = h; });

  /* NB5 — plantillas de zona para la maniobra previa (js/maniobra.js). Cada una: 9 a 10 puntos (x, y de 0 a 100; Roma entra por la izquierda)
     con tipo Castra / Cerro / Vado / Puente / Pinar / Cruce / Llano, y caminos entre ellos. ini = [punto del bando 0, punto del bando 1]; centro = punto central.
     Licencia de juego: las plantillas son esquemas genéricos de terreno, no reproducen un campo de batalla concreto. */
  D.ZONAS_MANIOBRA = {
    rio: { n: 'Río con vados', ini: ['a', 'b'], centro: 'm1', puntos: [
      { id: 'a', n: 'Campamento de la orilla oeste', tipo: 'Castra', x: 8, y: 50 }, { id: 'n1', n: 'Prado norte', tipo: 'Llano', x: 28, y: 22 },
      { id: 's1', n: 'Prado sur', tipo: 'Llano', x: 28, y: 78 }, { id: 'm1', n: 'Loma de la orilla', tipo: 'Cerro', x: 32, y: 50 },
      { id: 'vd', n: 'Vado', tipo: 'Vado', x: 50, y: 22 }, { id: 'pt', n: 'Puente', tipo: 'Puente', x: 50, y: 78 },
      { id: 'rn', n: 'Orilla norte', tipo: 'Llano', x: 72, y: 22 }, { id: 'rs', n: 'Orilla sur', tipo: 'Llano', x: 72, y: 78 },
      { id: 'm2', n: 'Sauceda', tipo: 'Pinar', x: 70, y: 50 }, { id: 'b', n: 'Campamento de la orilla este', tipo: 'Castra', x: 92, y: 50 }],
      caminos: [['a', 'n1'], ['a', 's1'], ['a', 'm1'], ['m1', 'n1'], ['m1', 's1'], ['n1', 'vd'], ['vd', 'rn'], ['s1', 'pt'], ['pt', 'rs'], ['rn', 'm2'], ['rs', 'm2'], ['rn', 'b'], ['rs', 'b'], ['m2', 'b']] },
    cerro: { n: 'Cerro dominante', ini: ['a', 'b'], centro: 'c', puntos: [
      { id: 'a', n: 'Campamento del valle', tipo: 'Castra', x: 8, y: 50 }, { id: 'l1', n: 'Pradera alta', tipo: 'Llano', x: 26, y: 24 },
      { id: 'l2', n: 'Pradera baja', tipo: 'Llano', x: 26, y: 76 }, { id: 'o', n: 'Otero del valle', tipo: 'Cerro', x: 24, y: 50 }, { id: 'c', n: 'Cerro mayor', tipo: 'Cerro', x: 50, y: 50 },
      { id: 'p', n: 'Encinar', tipo: 'Pinar', x: 50, y: 12 }, { id: 'x', n: 'Cruce de caminos', tipo: 'Cruce', x: 50, y: 88 },
      { id: 'l3', n: 'Ladera norte', tipo: 'Llano', x: 74, y: 24 }, { id: 'l4', n: 'Ladera sur', tipo: 'Llano', x: 74, y: 76 },
      { id: 'b', n: 'Campamento de la altura', tipo: 'Castra', x: 92, y: 50 }],
      caminos: [['a', 'o'], ['o', 'c'], ['a', 'l1'], ['a', 'l2'], ['l1', 'c'], ['l2', 'c'], ['l1', 'p'], ['l2', 'x'], ['c', 'l3'], ['c', 'l4'], ['p', 'l3'], ['x', 'l4'], ['l3', 'b'], ['l4', 'b']] },
    bosque: { n: 'Bosque cerrado', ini: ['a', 'b'], centro: 'cl', puntos: [
      { id: 'a', n: 'Campamento del camino', tipo: 'Castra', x: 8, y: 50 }, { id: 'p1', n: 'Pinar norte', tipo: 'Pinar', x: 28, y: 22 },
      { id: 'p2', n: 'Pinar sur', tipo: 'Pinar', x: 28, y: 78 }, { id: 'cl', n: 'Claro', tipo: 'Cruce', x: 46, y: 50 },
      { id: 'ot', n: 'Otero', tipo: 'Cerro', x: 16, y: 12 }, { id: 'p3', n: 'Robledal', tipo: 'Pinar', x: 68, y: 26 },
      { id: 'vd', n: 'Arroyo', tipo: 'Vado', x: 68, y: 76 }, { id: 'lc', n: 'Calvero', tipo: 'Llano', x: 80, y: 50 },
      { id: 'b', n: 'Campamento del bosque', tipo: 'Castra', x: 94, y: 50 }],
      caminos: [['a', 'p1'], ['a', 'p2'], ['a', 'cl'], ['p1', 'cl'], ['p2', 'cl'], ['a', 'ot'], ['p1', 'ot'], ['cl', 'p3'], ['cl', 'vd'], ['p2', 'vd'], ['p3', 'lc'], ['vd', 'lc'], ['lc', 'b'], ['p3', 'b'], ['vd', 'b']] },
    paso: { n: 'Paso de montaña', ini: ['a', 'b'], centro: 'g', puntos: [
      { id: 'a', n: 'Campamento de la entrada', tipo: 'Castra', x: 6, y: 50 }, { id: 'l1', n: 'Antepuerto', tipo: 'Llano', x: 22, y: 50 },
      { id: 'rn', n: 'Risco norte', tipo: 'Cerro', x: 36, y: 18 }, { id: 'rs', n: 'Hayedo sur', tipo: 'Pinar', x: 36, y: 82 },
      { id: 'g', n: 'Garganta', tipo: 'Puente', x: 50, y: 50 }, { id: 'x', n: 'Collado', tipo: 'Llano', x: 66, y: 18 },
      { id: 'y', n: 'Torrente', tipo: 'Vado', x: 66, y: 82 }, { id: 'l2', n: 'Explanada', tipo: 'Llano', x: 78, y: 50 },
      { id: 'b', n: 'Campamento de la salida', tipo: 'Castra', x: 94, y: 50 }],
      caminos: [['a', 'l1'], ['a', 'rn'], ['a', 'rs'], ['l1', 'g'], ['l1', 'rn'], ['l1', 'rs'], ['rn', 'x'], ['rs', 'y'], ['g', 'l2'], ['x', 'l2'], ['y', 'l2'], ['x', 'b'], ['y', 'b'], ['l2', 'b']] }
  };
  // zona de cada ciudad, según su terreno de batalla (Battle.TERRENO_CIUDAD): río→río, cerro/colina/mixto→cerro, bosque/pantano→bosque, paso→paso, llano→río o paso
  D.ZONA_MANIOBRA_CIUDAD = { roma: 'cerro', volsinii: 'bosque', capua: 'rio', tarentum: 'rio', mediolanum: 'bosque', messana: 'cerro', syracusae: 'cerro', agrigentum: 'cerro', panormus: 'rio',
    lilybaeum: 'paso', carales: 'bosque', emporion: 'bosque', saguntum: 'paso', carthagonova: 'cerro', ambracia: 'paso', pella: 'cerro', corinthus: 'paso', carthago: 'rio' };
  D.zonaManiobra = function (ciudad, semilla) { const ids = Object.keys(D.ZONAS_MANIOBRA); return D.ZONA_MANIOBRA_CIUDAD[ciudad] || ids[Math.abs(Math.floor(semilla || 0)) % ids.length]; };

  root.DATA = D;
  if (typeof module !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
