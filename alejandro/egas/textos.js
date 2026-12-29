// QUIÉN ES QUIÉN y qué dice. si = cuándo sale la opción; da = lo que aprendes; hace = lo que consigues hoy; no = se ve cerrada y dice qué falta.
const T_ = (typeof R === 'undefined') ? require('./reglas.js') : R;
const pistaDePeligro = P => P.K.ensayo || P.K.caballos || P.K.pasos || P.K.cita;
const GENTE = {
  pausanias: { n: 'Pausanias', q: 'Guardia de tu padre', tipo: 'guardia', a: (P, D) => D.dicho.registro ? 'Se aparta de ti sin decir nada.' : P.vueltas ? 'Lo has visto matar a tu padre. Él todavía no lo ha hecho. «Príncipe», dice.' : '«Príncipe», dice, y sigue mirando el altar.', op: [
    { id: 'mira', t: '¿Qué miras?', si: P => !P.K.afrenta, r: '«Por dónde entra el rey. Es mi trabajo». Se le va la mano a la capa y la retira.' },
    { id: 'atalo', t: 'Sé lo que te hizo Átalo', si: P => P.K.afrenta, no: 'Te falta saber qué tiene contra tu padre', r: 'Se queda blanco. «Entonces sabes lo que hizo tu padre después. Me dio un ascenso».' },
    { id: 'oro', t: 'Te daré el doble que él', si: (P, D) => D.dicho.atalo, r: '«Regalos. Eso mismo me ofreció él».' },
    { id: 'jura', t: 'Átalo responderá ante el ejército. Te lo juro', si: (P, D) => D.dicho.atalo, r: (P) => P.K.cita || P.K.confesion ? 'Tarda en contestar. «Eso es lo único que pedí. ¿Por qué hoy? ¿Por qué no hace un año?».' : '«Hace un año habría llorado al oírlo. Hoy ya está decidido».', da: P => P.K.cita || P.K.confesion ? null : 'hablado' },
    { id: 'rompe', t: P => ({ lin: '«Después» te matarán ellos, para que no hables', persia: 'Quien paga con oro no deja testigos', solo: 'Te vieron contar los pasos. Y llorar' })[P.v], si: (P, D) => D.dicho.jura && (P.K.cita || P.K.confesion), hace: 'paus', fin: 1,
      r: P => ({ lin: 'Mira hacia la calle, donde ríen los hermanos. «Me dijeron que habría un caballo para cada uno». Le tiembla la barbilla. «Que lo diga Átalo delante de todos. Con eso me basta».', persia: 'Saca la bolsa y la deja caer al suelo. Sigue cerrada. «No era por esto. Nunca fue por esto. Que lo diga Átalo delante de todos».', solo: 'Se sienta en el suelo, con la coraza puesta. «Nadie me había preguntado», dice. «Un año, y nadie me había preguntado».' })[P.v] },
    { id: 'registro', t: 'Ordenar que lo registren', si: () => true, r: 'Perdicas se interpone. «A un guardia del rey solo lo registra el rey. Si tienes algo, díselo a él».', fin: 1 },
  ] },
  perdicas: { n: 'Perdicas', q: 'Manda la guardia', tipo: 'guardia', a: () => '«Todo en orden. Tú pasas. Los demás, según».', op: [
    { id: 'donde', t: '¿Dónde estará la guardia?', r: '«Lejos. Orden suya: quiere que Grecia lo vea entrar solo, sin miedo a nadie».', da: 'ensayo' },
    { id: 'quien', t: '¿Qué le pasa a Pausanias?', si: P => !P.K.afrenta, r: '«Es de mi tierra. Buen soldado. Desde lo de Átalo casi no habla». Baja la voz. «Pregúntale a tu hermana. A mí no me gusta contarlo».' },
    { id: 'pasa', t: 'Deja pasar a Critóbulo, el médico', si: (P, D) => D.H.dispuesto && !D.H.medico, r: '«¿Un médico en una boda?». Te mira un buen rato. «Que pase. Pero que nadie le vea los hierros».', hace: 'medico', sec: 'medico' },
    { id: 'cerca', t: 'Que la guardia no se aparte', si: P => P.K.ensayo, r: (P, D) => '«Eso me lo tiene que mandar él. ' + (D.T < 54 ? 'Está en el palacio. A media mañana bajará por el camino del este».' : 'Ya ha salido del palacio. Búscalo en el camino del este».') },
  ] },
  cleopatra: { n: 'Cleopatra', q: 'Tu hermana, la novia', tipo: 'mujer', a: (P, D) => D.cleo === 'teatro' ? '«No pongas esa cara. La que se casa soy yo. Y date prisa, que tengo que ir a Euclea a dejar la ofrenda».' : D.cleo === 'camino' ? '«Me esperan en Euclea. Acompáñame y te cuento».' : D.T < 60 ? '«Le he dejado una trenza a la diosa. La abuela decía que Euclea se acuerda de quien le trae algo».' : '«Ya casi es la hora. ¿Dónde está padre?».', op: [
    { id: 'atalo', t: '¿Qué pasó entre Pausanias y Átalo?', r: '«Átalo lo emborrachó en una cena y se lo entregó a sus mozos. Pausanias pidió justicia. Padre le dio regalos y un puesto en su guardia. A Átalo no lo tocó: lo necesita en Asia».', da: 'afrenta' },
    { id: 'padre', t: 'Padre y yo apenas hablamos', r: '«En su última boda sacó la espada contra ti. No va a pedirte perdón. Háblale de Queronea: cuando lo cuenta, el héroe eres tú. Pero a ti no te lo ha dicho».', da: 'padre' },
    { id: 'falta', t: '¿Ha venido todo el mundo?', r: '«Los de Lincestis llegaron los primeros y no han pasado a saludarme. Están con los soldados, invitando a vino».' },
  ] },
  neoptolemo: { n: 'Neoptólemo', q: 'El mejor actor de Grecia', tipo: 'actor', a: () => '«Anoche canté para tu padre. Hoy canto para toda Grecia, si me dejan terminar».', op: [
    { id: 'canto', t: '¿Qué cantaste anoche?', r: '«Que hay quien hace planes más altos que el cielo, y la muerte le llega por un camino que no ve. Tu padre creyó que hablaba del rey de Persia. Le encantó».', da: 'canto' },
    { id: 've', t: '¿Qué se ve desde la escena?', r: '«A un guardia que va del altar a la salida del oeste, una y otra vez. Cuenta los pasos. Pensé que ensayaba, como yo».', da: 'pasos' },
    { id: 'antes', t: 'Canta antes de que entre el rey. Necesito tiempo', si: P => P.K.canto, r: '«¿Hacer esperar a los doce dioses?». Sonríe. «Dos himnos. Tres, si aplauden».', hace: 'canto', sec: 'canto' },
  ] },
  critobulo: { n: 'Critóbulo', q: 'Médico', tipo: 'viejo', a: (P, D) => D.H.medico ? '«Ya tengo sitio. En primera fila, con una sierra debajo del manto. Qué boda».' : '«¿Te duele algo? ¿No? Entonces vienes a que te cuente lo del ojo».', op: [
    { id: 'ojo', t: 'Cuéntame lo del ojo', si: P => !P.K.medico, r: '«Una flecha, en Metone. Se la saqué sin destrozarle la cara, y de eso estoy orgulloso. El ojo no lo salva nadie».', da: 'medico' },
    { id: 'ven', t: 'Ven hoy al teatro con tus hierros', si: (P, D) => P.K.medico && !D.H.dispuesto && !pistaDePeligro(P), otra: 1, r: '«¿A una boda, con sierras, porque has dormido mal? Tráeme un motivo».' },
    { id: 'ven2', t: 'Alguien quiere matar a mi padre. Ven con tus hierros', si: (P, D) => P.K.medico && !D.H.dispuesto && pistaDePeligro(P), r: 'Escucha todo lo que has averiguado. Deja de sonreír. «Voy. Pero a mí Perdicas no me deja pasar. Eso arréglalo tú».', hace: 'dispuesto' },
  ] },
  mozo: { n: 'El mozo', q: 'Cuida los caballos', tipo: 'mozo', a: () => '«Por detrás no, señor, que cocean».', op: [
    { id: 'quien', t: '¿De quién son?', r: '«De un guardia, Pausanias. Los quiere ensillados desde que amanece. Vendrá luego a mirarlos y se irá con prisa, como ayer».', da: 'caballos' },
    { id: 'dos', t: '¿Por qué dos?', si: P => P.K.caballos, r: P => ({ lin: '«El otro es para un señor. No dijo su nombre, pero hablaba como hablan en la montaña».', persia: '«No me lo dijo. Pero pagó los dos con esto». Te enseña una moneda de oro con un arquero.', solo: '«Por si uno cojea. Pagó con cobre, contando las monedas. Yo creo que eran sus ahorros».' })[P.v], da: 'mozo' },
    { id: 'suelta', t: 'Suéltalos', si: P => P.K.caballos, r: '«Me mata, señor. Mande mejor a un amigo suyo que se quede por aquí. Yo miro para otro lado».' },
  ] },
  veterano: { n: 'Un veterano', q: 'Soldado de tu padre', tipo: 'guardia', a: (P, D) => D.H.queronea ? '«El de la izquierda», dice, y te hace sitio en el banco.' : '«Otro príncipe. Hoy salen de debajo de las piedras».', op: [
    { id: 'vino', t: '¿Quién paga este vino?', r: '«Los de Lincestis. Preguntan mucho. Que a quién seguiríamos si un día faltara el rey».', da: 'vino' },
    { id: 'que', t: 'Yo estuve en Queronea', si: (P, D) => !D.H.queronea, r: '«Eso dicen todos. A ver: ¿en qué lado estabas?».' },
    { id: 'der', t: 'A la derecha, con mi padre', si: (P, D) => D.dicho.que && !D.dicho.izq && !D.dicho.cen, r: '«A la derecha estaba yo. A ti no te vi». Se vuelve a su copa.', fin: 1 },
    { id: 'izq', t: 'A la izquierda, contra el Batallón Sagrado', si: (P, D) => D.dicho.que && !D.dicho.der && !D.dicho.cen, r: 'Deja la copa. «Trescientos tebanos, y no se rindió ninguno. Mi hermano iba detrás de ti». Los demás se callan para mirarte.', hace: 'queronea', sec: 'queronea' },
    { id: 'cen', t: 'En el centro, con la falange', si: (P, D) => D.dicho.que && !D.dicho.der && !D.dicho.izq, r: '«En el centro no había príncipes. Había barro». Se ríen de ti.', fin: 1 },
    { id: 'tira', t: 'Ese vino lo pagan para compraros', si: (P, D) => P.K.vino && D.H.queronea, r: 'Huele la copa y la vacía en el suelo. «Pues ahora sabe a otra cosa».', hace: 'vino' },
  ] },
  heromenes: { n: 'Herómenes', q: 'Príncipe de Lincestis', tipo: 'noble', a: () => '«Alejandro. Qué madrugador». Su hermano Arrabeo no saluda.', op: [
    { id: 'invita', t: '¿Por qué invitáis a los soldados?', r: '«Es una boda. ¿Tú no invitas?».', da: 'vino' },
    { id: 'rey', t: '¿Quién sería rey si faltara mi padre?', r: '«Hay quien dice que tu primo Amintas tenía más derecho que él. Yo no lo digo. Lo oigo».', da: 'amintas' },
    { id: 'pau', t: '¿Conocéis a Pausanias?', r: P => P.v === 'lin' ? '«No», dice. Arrabeo deja de beber.' : '«¿El de Átalo? ¿Quién no conoce esa historia?». Se ríe. Arrabeo también.' },
  ] },
  artemas: { n: 'Artemas', q: 'Mercader de Sardes', tipo: 'noble', a: () => '«Telas de Sardes, príncipe. Para la novia, o para quien vaya después».', op: [
    { id: 'oro', t: '¿Cobras en oro persa?', r: '«En Asia cobra así todo el mundo. Arqueros de oro. A tu padre tampoco le molestan».', da: 'oro' },
    { id: 'guardia', t: '¿Ha venido por aquí un guardia?', r: P => ({ lin: '«Los guardias miran y no compran».', persia: '«Muchos. Compran cintas». Ha empezado a doblar una tela que ya estaba doblada.', solo: '«Uno. Me vendió un broche bueno por cuatro monedas de cobre. Me dio pena».' })[P.v] },
  ] },
  filipo: { n: 'Filipo', q: 'Tu padre, el rey', tipo: 'filipo', a: (P, D) => D.H.padre ? '«Dime».' : (D.T < 56 ? 'Le están ajustando la capa blanca. ' : '') + '«¿Vienes a decirme que me ponga la coraza? Hoy no».', op: [
    { id: 'cuida', t: 'Ten cuidado hoy', si: (P, D) => !D.H.padre, r: '«Siempre lo tengo. Por eso me queda un ojo».' },
    { id: 'quero', t: '¿Te acuerdas de Queronea?', si: P => P.K.padre, no: 'No sabes cómo hablarle. Alguien de la familia, sí', r: 'Se para. «Rompiste su ala antes de que yo diera la orden. No te lo dije». Te pone la mano en la nuca. «Te lo digo ahora».', hace: 'padre', sec: 'padre' },
    { id: 'guardia', t: 'No apartes a la guardia', si: P => P.K.ensayo, r: (P, D) => D.H.padre ? '«Si te deja más tranquilo». Hace una seña y los guardias se pegan a él. Pausanias, el primero.' : '«¿Y que digan que tengo miedo en mi propia casa?».', hace: (P, D) => D.H.padre ? 'guardia' : null },
    { id: 'pau', t: 'Pausanias va a matarte', r: (P, D) => !D.H.padre ? '«Pausanias me debe el puesto». Se ríe y saluda a alguien por encima de tu hombro.' : (P.K.afrenta && P.K.caballos) ? 'Le cuentas lo de Átalo y los caballos. Deja de sonreír. «Sabía que eso volvería». Llama a Perdicas y le habla al oído.' : '«Eso es grave. ¿Qué tienes?». ' + (P.K.afrenta ? 'Sabes por qué te odia. No puedes decirle cómo piensa huir.' : 'No sabes decirle por qué.'), hace: (P, D) => D.H.padre && P.K.afrenta && P.K.caballos ? 'apartado' : null },
  ] },
};
const FINALES = {
  huido: { n: 'El príncipe huido', t: 'Nadie grita tu nombre. Alguien dice «Amintas», y la palabra corre por las gradas. Esa noche cruzas las montañas hacia Epiro con dos amigos y sin corona.', s: 'Vuelves desde el destierro, con pocos amigos y ningún trono.' },
  duda: { n: 'Rey con una duda', t: 'Golpean las lanzas contra los escudos. Eres rey a los veinte años. Mientras te aclaman, ves a dos hombres que no gritan. Se preguntan si tú lo sabías.', s: 'Tebas oye el rumor y se levanta contra ti.' },
  verdad: { n: 'Rey, y sabes la verdad', t: 'Golpean las lanzas contra los escudos. Eres rey a los veinte años, y has podido demostrar quién mató a tu padre. Lo has sabido un momento tarde.', s: 'Empiezas fuerte. Los que callaban ahora te temen.' },
  regente: { n: 'Regente de un rey herido', t: 'Critóbulo no levanta la cabeza en toda la tarde. Por la noche dice que el rey vivirá, aunque no volverá a montar. Él firmará. Tú irás delante.', s: 'Mandas tú, con un rey que se cura y empieza a vigilarte.' },
  escudo: { n: 'El hijo que paró el puñal', t: 'Toda Grecia ha visto tu sangre. Critóbulo te cose el hombro en la orquesta, delante de los doce dioses. Tu padre no te suelta la mano.', s: 'Llevas una cicatriz, y tienes al ejército de tu parte.' },
  heredero: { n: 'Heredero de un padre vivo', t: 'La boda sigue. Casi nadie ha entendido lo que ha pasado. Tu padre sí, y por primera vez te sienta a su derecha.', s: 'Tu padre marcha a Asia. Tú decides si obedeces o le haces sombra.' },
  dorado: { n: 'La mañana en que no pasó nada', t: 'La boda sigue. Neoptólemo canta y la gente aplaude. Tu padre está vivo, el culpable tiene nombre, y no ha hecho falta que muriera nadie. No lo contará ningún historiador.', s: 'Tu padre marcha a Asia contigo a su lado, y con un secreto entre los dos.' },
};
const TRAS = { // qué pasa con quien acusas
  lin: { si: 'Los hermanos de Lincestis no niegan nada.', no: 'Los hermanos de Lincestis mueren jurando que no fueron ellos. Decían la verdad.' },
  persia: { si: 'Artemas ya corría hacia el mar. Lo alcanzan con la bolsa vacía.', no: 'Culpar a Persia gusta a todos. Quien lo sabía se une a los aplausos.' },
  atalo: { si: '', no: 'Mandas a Asia una orden contra Átalo. Él empezó esto, pero no fue quien lo mandó.' },
  solo: { si: 'Nadie lo mandó. Lo habían dejado solo, y eso también tiene culpables.', no: 'Todos conocen la historia de Pausanias y la dan por buena. Alguien suspira de alivio.' },
  nada: { si: '', no: 'Has dicho la verdad: no lo sabes. Alguien, entre la gente, tampoco dice nada.' },
};
const NOMBRE = { lin: 'los hermanos de Lincestis', persia: 'Artemas, con oro de Persia', solo: 'nadie: Pausanias actuó solo' };
const CONFIESA = { lin: 'Pausanias señala con la cabeza a Herómenes y a Arrabeo. «Me prometieron un caballo para cada uno».', persia: 'Pausanias busca a Artemas entre la gente. «Él trajo el oro. Yo solo quería justicia».', solo: '«Nadie me mandó», dice Pausanias. «Pedí justicia durante un año. ¿Quién me iba a mandar?».' };
const CIERTO = [
  ['Pasó de verdad', 'Filipo murió en el teatro de Egas, en la boda de su hija Cleopatra. Iba de blanco y había apartado a la guardia. Pausanias huyó hacia unos caballos, se le enganchó el pie en una parra y lo mataron allí mismo. La afrenta de Átalo y el canto de Neoptólemo también vienen de Diodoro (libro 16, 91 a 94).'],
  ['Nadie lo sabe', 'Quién estaba detrás. Aristóteles solo habla de la afrenta. Alejandro ejecutó a dos hermanos de Lincestis y después acusó a Persia en una carta. Otros culparon a su madre, Olimpíade, o al propio Alejandro.'],
  ['Es inventado', 'Todas las conversaciones, Artemas, el veterano, el mozo y lo que ve cada uno. Critóbulo sí le sacó a Filipo la flecha del ojo, según Plinio, pero no consta que estuviera ese día. Y, claro, que el día se repita.'],
];
if (typeof module !== 'undefined') module.exports = { GENTE, FINALES, TRAS, NOMBRE, CIERTO, CONFIESA };
