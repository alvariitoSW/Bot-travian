// REGLAS de la mañana de Egas. Sin dibujo ni pantalla: se puede probar en node.
// P = partida (dura entre amaneceres): v = culpable, K = lo que sabes, fines, sec, vueltas.
// D = este amanecer: T = hora (0 a TROMPETA), H = lo que has conseguido hoy, W = lo que alguien ha visto hoy.
const R = {};
R.CULPABLES = ['lin', 'persia', 'solo'];
R.SEG_POR_T = 2.6;            // segundos de juego por unidad de hora
R.TROMPETA = 100;
R.COSTE = 1.5;                // lo que cuesta cada pregunta
R.LUG = {
  altar: { n: 'Altar', p: [2, 1] }, escena: { n: 'Escena', p: [-4, 13] }, paso: { n: 'Paso de la guardia', p: [16, 10] },
  medico: { n: 'El médico', p: [-18, 26.4] }, telas: { n: 'Telas de Sardes', p: [17.5, 26.6] }, soldados: { n: 'Soldados', p: [24.6, 26.2] },
  parra: { n: 'La parra', p: [-27, 25.5] }, caballos: { n: 'Los caballos', p: [-40.5, 26] }, camino: { n: 'Camino de palacio', p: [41, 24.5] }, gradas: { n: 'Gradas', p: [-9, -8] },
  palacio: { n: 'Palacio', p: [66, -106] }, euclea: { n: 'Santuario de Euclea', p: [17.6, 80] }, agora: { n: 'Ágora', p: [20, 93] }, madre: { n: 'Madre de los Dioses', p: [93, -10] }, puertano: { n: 'Puerta noroeste', p: [-120, 56] }, puertae: { n: 'Puerta este', p: [149, 30] }, tumulos: { n: 'Túmulos de los reyes', p: [-168, 98] }, rio: { n: 'Río Haliacmón', p: [20, 197] },
};
// Lo que se cuenta la primera vez que pisas cada sitio. Solo datos con respaldo; lo discutido se dice.
R.SITIOS = [
  ['teatro', 'El teatro', [0, 2], 12, 'Solo la primera fila era de piedra. Los demás se sentaban en la ladera. Lo encontraron en 1982, y aquí mataron a Filipo.'],
  ['palacio', 'El palacio', [66, -106], 22, 'Lo levantó Filipo en una terraza, para que se viera desde toda la llanura. Es uno de los edificios más grandes de la Grecia clásica: dieciséis columnas a cada lado del patio.'],
  ['euclea', 'El santuario de Euclea', [17.6, 80], 9, 'Euclea es la buena fama. Eurídice, tu abuela, le dedicó aquí estatuas. Su nombre se lee todavía en la base.'],
  ['agora', 'El ágora', [20, 95], 9, 'En 2008 apareció aquí, enterrada junto a unos huesos quemados, una corona de oro con hojas de roble. No se sabe con certeza de quién eran.'],
  ['madre', 'La Madre de los Dioses', [93, -10], 14, 'Un santuario que por fuera parece una casa. Se la veneraba bajo techo, sin gran templo.'],
  ['puertano', 'La puerta noroeste', [-120, 56], 16, 'Por aquí se sale hacia las tumbas de los reyes.'],
  ['tumulos', 'Los túmulos', [-168, 98], 26, 'Aquí se enterraba a los reyes de Macedonia. En 1977 Manolis Andrónikos halló una tumba real intacta. Muchos creen que es la de tu padre; aún se discute.'],
  ['rio', 'El Haliacmón', [20, 197], 20, 'El río más largo de los que hoy corren enteros por Grecia. Egas está cerca de su orilla, al pie de los montes de Pieria.'],
];
R.PARRA = [-27, 25];
R.nueva = (v) => ({ v: v || R.CULPABLES[Math.floor(Math.random() * 3)], K: {}, fines: {}, sec: {}, vueltas: 0, victoria: 0 });
R.dia = () => ({ T: 0, tr: R.TROMPETA, H: {}, W: {}, dicho: {} });

// Lo que se puede saber. h = hilo del cuaderno.
R.SABER = {
  afrenta: { h: 'punal', t: 'Átalo humilló a Pausanias. Tu padre no lo castigó: le dio regalos y un ascenso.' },
  hablado: { h: 'punal', t: 'Pausanias dice que ya lo tiene decidido. ¿Él solo, o con alguien más?' },
  pasos: { h: 'punal', t: 'Pausanias cuenta los pasos desde el altar hasta la salida del oeste.' },
  cita: { h: 'punal', t: { lin: 'A media mañana Pausanias se ve con Herómenes y Arrabeo, los hermanos de Lincestis, junto a la parra.', persia: 'A media mañana Artemas, el de Sardes, le da una bolsa de oro a Pausanias.', solo: 'A media mañana Pausanias se sienta solo en las gradas. No se ve con nadie.' } },
  confesion: { h: 'punal', t: { lin: 'Preso, Pausanias nombró a los hermanos de Lincestis.', persia: 'Preso, Pausanias nombró a Artemas y habló de una bolsa de oro.', solo: 'Preso, Pausanias juró que nadie lo había mandado.' } },
  caballos: { h: 'caballos', t: 'Pausanias encargó dos caballos ensillados, al final de la calle.' },
  mozo: { h: 'caballos', t: { lin: 'El segundo caballo es para un señor que habla como los de la montaña.', persia: 'Los caballos se pagaron con una moneda de oro persa.', solo: 'El segundo caballo es por si el primero cojea. Se pagó con cobre, ahorrado.' } },
  oro: { h: 'caballos', t: 'Artemas cobra en oro persa. Dice que en Asia lo hace todo el mundo.' },
  ensayo: { h: 'padre', t: 'Tu padre entrará solo. Ha mandado que la guardia se quede lejos.' },
  padre: { h: 'padre', t: 'Con tu padre no sirve pedir perdón. Sirve hablar de Queronea.' },
  medico: { h: 'medico', t: 'Critóbulo le sacó a tu padre la flecha del ojo. Vive en la calle, frente al teatro.' },
  canto: { h: 'medico', t: 'Neoptólemo cantó anoche sobre una muerte que llega sin que nadie la vea.' },
  vino: { h: 'ejercito', t: 'Los de Lincestis pagan el vino de los soldados y preguntan a quién seguirían.' },
  amintas: { h: 'ejercito', t: 'Los de Lincestis dicen que Amintas, tu primo, tenía más derecho al trono que tu padre.' },
};
R.txt = (x, v) => typeof x === 'object' ? x[v] : x;
R.HILOS = [
  ['punal', 'El puñal', P => { const k = P.K; if (!k.afrenta) return '¿Qué tiene Pausanias contra tu padre? Tu hermana conoce todas las historias de palacio. Pasa la mañana en el santuario de Euclea.'; if (!k.cita && !k.confesion) return '¿Con quién habla Pausanias a media mañana? Si vas tú, callará. Manda a un amigo que lo siga.'; return 'Ya sabes lo que lleva dentro. Habla con él antes de la trompeta.'; }],
  ['caballos', 'Los caballos', P => !P.K.caballos ? 'Había más de un caballo esperando, al final de la calle, hacia el oeste.' : !P.K.mozo ? '¿Para quién es el segundo caballo?' : 'Huirá hacia allí y tropezará en la parra. Un amigo puesto en ese camino lo cogería vivo.'],
  ['padre', 'Tu padre', (P, D) => !P.K.ensayo ? '¿Dónde estará la guardia? Lo sabe Perdicas, junto al teatro.' : !P.K.padre ? 'Tu padre y tú apenas os habláis. ¿Quién sabe cómo ablandarlo?' : !P.K.afrenta || !P.K.caballos ? (D && D.T >= 54 ? 'Ya baja del palacio hacia el teatro.' : 'Está en el palacio, y a media mañana baja hacia el teatro.') + ' Si vas a acusar a uno de los suyos, lleva motivo y huida.' : (D && D.T >= 54 ? 'Ya baja del palacio hacia el teatro.' : 'Está en el palacio, y a media mañana baja hacia el teatro.') + ' Ya tienes con qué convencerlo.'],
  ['medico', 'El médico y el actor', P => !P.K.medico ? 'En la calle vive un médico que ya salvó una vez a tu padre.' : !P.sec.medico ? 'Critóbulo vendrá si le das un motivo. Después hay que lograr que lo dejen pasar.' : !P.K.canto ? 'Neoptólemo ensaya en la escena. Un buen actor sabe ganar tiempo.' : 'Con el médico dentro, una puñalada no siempre mata.'],
  ['ejercito', 'Los soldados', P => !P.K.vino ? 'Si tu padre muere, el ejército elige. Están bebiendo al este de la calle.' : !P.sec.queronea ? 'Los veteranos no se fían de un príncipe. ¿Qué les importa a ellos?' : 'Los de Queronea te seguirían. Cada mañana hay que volver a ganárselos.'],
];
R.SEC = { medico: 'El médico del ojo', queronea: 'Los de Queronea', padre: 'Las paces con tu padre', canto: 'La última canción' };

// Lo que pasa en la calle lo veas o no. quien = quién tiene que estar en su sitio
R.SUCESOS = [
  { id: 'pasos', de: 13, a: 21, quien: 'pausanias', p: [-16, 9], r: 12, t: 'cruza la orquesta hacia el oeste contando los pasos en voz baja.', k: 'pasos', suj: 1 },
  { id: 'caballos', de: 25, a: 40, quien: 'pausanias', p: [-39.5, 25.5], r: 13, t: 'le aprieta la cincha a dos caballos ensillados y le da algo al mozo.', k: 'caballos', suj: 1 },
  { id: 'cita', de: 50, a: 60, quien: 'pausanias', r: 14, k: 'cita', discreto: 1,
    t: { lin: 'Pausanias está con los hermanos de Lincestis. «Después», le dicen. «Después serás el primero de la guardia».', persia: 'Artemas le pone una bolsa de oro en la mano a Pausanias. Él no la abre. «No es por esto», dice.', solo: 'Pausanias se ha sentado solo en las gradas. Ha contado los pasos hasta el altar y ha llorado. No lo espera nadie.' } },
  { id: 'vino', de: 18, a: 34, quien: 'heromenes', p: [21.6, 25], r: 12, t: 'Herómenes llena las copas de los soldados y les pregunta a quién seguirían si faltara el rey.', k: 'vino' },
];
// ---------- El momento del puñal ----------
R.LEJOS = 12;
// cerca = {rey:[amigos], huida:[amigos]}; yo = distancia de Alejandro al rey
R.opciones = (D, cerca, yo) => {
  const o = [];
  if (yo > 34) return [{ id: 'tarde', t: 'Correr hacia el teatro', d: 'Estás demasiado lejos' }];
  o.push({ id: 'grita', t: 'Gritar a tu padre', d: D.H.medico ? 'Se girará. Critóbulo está cerca' : 'Se girará, pero no hay médico' });
  if (cerca.rey.length) o.push({ id: 'amigo', t: '¡' + cerca.rey[0] + ', sujétalo!', d: 'Está a unos pasos de él' });
  o.push(yo <= R.LEJOS ? { id: 'medio', t: 'Ponerte en medio', d: D.H.medico ? 'Te herirá a ti. Critóbulo está cerca' : 'Te herirá a ti. Sin médico, puedes morir', riesgo: !D.H.medico } : { id: 'medio', no: 1, t: 'Ponerte en medio', d: 'Estás demasiado lejos de tu padre' });
  o.push({ id: 'parra', t: 'Cortarle el paso en la parra', d: 'Lo cogerás vivo. A tu padre no llegas' });
  return o;
};
R.golpe = (D, x, cerca) => {
  const r = { rey: 'muerto', pau: cerca.huida.length ? 'preso' : 'muerto', yo: 'ileso', quien: cerca.huida[0] };
  if (D.H.paus) return { rey: 'ileso', pau: 'rendido', yo: 'ileso' };
  if (D.H.apartado) return { rey: 'ileso', pau: 'preso', yo: 'ileso' };
  if (D.H.guardia) return { rey: D.H.medico ? 'herido' : 'muerto', pau: 'preso', yo: 'ileso' };
  if (x === 'grita') r.rey = D.H.medico ? 'herido' : 'muerto';
  if (x === 'amigo') { r.rey = D.H.medico ? 'herido' : 'muerto'; r.pau = 'preso'; r.quien = cerca.rey[0]; }
  if (x === 'medio') { r.rey = 'ileso'; r.pau = 'preso'; r.yo = D.H.medico ? 'herido' : 'muerto'; }
  if (x === 'parra') { r.pau = 'preso'; r.quien = 'tú'; }
  return r;
};
// ---------- La asamblea ----------
R.ACUSA = [
  { id: 'lin', t: 'A los hermanos de Lincestis' }, { id: 'persia', t: 'Al oro del rey de Persia' }, { id: 'atalo', t: 'A Átalo, que lo empujó a esto' },
  { id: 'solo', t: 'A Pausanias, y a nadie más' }, { id: 'nada', t: 'Decir que no lo sabes' }];
// Cada prueba: a quién señala y cuánto pesa. La cita solo pesa si alguien la ha visto HOY.
R.pruebas = (P, D) => {
  const v = P.v, k = P.K, o = [];
  if (D.pau === 'preso' || D.pau === 'rendido') o.push({ id: 'preso', t: 'Que hable Pausanias', s: { [v]: 2, ...(v === 'solo' ? { atalo: 1 } : {}) } });
  if (D.W.cita) o.push({ id: 'cita', t: 'Lo que ha visto ' + D.W.cita + ' esta mañana', s: { [v]: 2 } });
  if (k.mozo) o.push({ id: 'mozo', t: 'Lo que contó el mozo de los caballos', s: { [v]: 1 } });
  if (k.vino) o.push({ id: 'vino', t: 'El vino que han pagado los de Lincestis', s: { lin: 1 } });
  if (k.oro) o.push({ id: 'oro', t: 'El oro persa de Artemas', s: { persia: 1 } });
  if (k.afrenta) o.push({ id: 'afrenta', t: 'La humillación que sufrió Pausanias', s: { solo: 1, atalo: 1 } });
  return o;
};
R.final = (P, D, acusa, prueba) => {
  const pr = prueba && R.pruebas(P, D).find(q => q.id === prueba), sup = pr ? pr.s[acusa] || 0 : 0;
  const bien = acusa === P.v, demostrado = bien && sup === 2;
  const apoyo = (D.H.queronea ? 2 : 0) + (D.H.vino ? 1 : 0) + sup - (pr && !sup ? 1 : 0);
  let id;
  if (D.rey === 'muerto') id = apoyo < 3 ? 'huido' : demostrado ? 'verdad' : 'duda';
  else if (D.yo === 'herido') id = 'escudo';
  else if (D.rey === 'herido') id = 'regente';
  else id = demostrado ? 'dorado' : 'heredero';
  return { id, bien, demostrado, sup, apoyo, acusa, prueba };
};
R.FINES = ['huido', 'duda', 'verdad', 'regente', 'escudo', 'heredero', 'dorado'];
if (typeof module !== 'undefined') module.exports = R;
