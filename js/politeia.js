/* AQVILA — PL1/PL2 Politeia: reglas del año político (agenda, intrigas, duelo de preguntas, tribunal). Lógica pura (corre en Node), sin pantalla.
   Estado P: solo datos JSON (se puede guardar con JSON.stringify, también a mitad de duelo y de juicio). Azar con semilla en P.rng. Ver gobierno/specs/PL1.md y PL2.md.
   Provisional (PL1): cinco casas tal cual; pistas 0–6; régimen fijo; ostracismo como acción simple; un solo año; rentas de 10 de plata por estación.
   PL4 (v3): santuario (oráculo, regalo), puerto (huésped, boda), tribunal (testigo), escenas(P) para la vasija e hitos(P). Un P v2 se completa con migra(P).
   Provisional (PL2): duelo de dos preguntas tuyas y una o dos del rival; el rival opuesto se elige por su voto de partida; piedras que mueve cada respuesta
   (en politeia-datos.js); probabilidad de enterarse de un secreto; acusa el rival que más cargos sabe; cinco jueces con inclinación −1..+1;
   veredicto por votos culpables (≤2 limpio; 3 multa o cargo perdido si lo tenías; ≥4 o 3 cargos destierro); un solo orador por año. */
(function (root) {
  'use strict';
  const DATOS = (typeof module !== 'undefined' && module.exports) ? require('./politeia-datos.js') : root.POLITEIA_DATOS;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // Azar con semilla (mulberry32). El estado vive en P.rng, un entero.
  function az(P) { P.rng = (P.rng + 0x6D2B79F5) | 0; let t = P.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const ent = (P, n) => Math.floor(az(P) * n);
  const elige = (P, l) => l[ent(P, l.length)];
  function baraja(P, l) { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ent(P, i + 1); const x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  const asunto = (P, id) => DATOS.polis[P.polis].asuntos.find(a => a.id === id);
  const cn = (P, id) => id === 'tuya' ? 'tu casa' : 'la casa del ' + P.casas[id].nombre;
  const Cn = (P, id) => { const s = cn(P, id); return s[0].toUpperCase() + s.slice(1); };
  const nota = (P, quien, texto) => P.cronica.push({ estacion: P.estacion, quien, texto });
  const otras = P => Object.keys(P.casas).filter(i => i !== 'tuya');

  function nueva(o) {
    o = o || {}; const polis = o.polis || 'atenas'; const D = DATOS.polis[polis];
    if (!D) throw new Error('Polis desconocida: ' + polis);
    const P = { v: 3, polis, anio: D.anio, rng: (o.semilla == null ? 1 : o.semilla) | 0, estacion: 0, pasos: 3, casas: {}, personas: [], rivales: [], discordia: 0,
      agenda: [], debate: [], ventaja: 0, secretos: [], sabidos: [], cargo: null, cronica: [], fin: null, votos: [], extra: {}, conv: {}, cedido: false, cerrando: false, orador: null, duelo: null, juicio: null, veredicto: null, oraculo: null, huesped: null, boda: null, testigo: false };
    az(P); az(P);
    for (const c of D.casas) {
      const v = () => 0.8 + 0.4 * az(P);
      P.casas[c.id] = { id: c.id, nombre: c.nombre, emblema: c.emblema, comarca: c.comarca, lema: c.lema, grieta: c.grieta,
        influencia: Math.max(1, Math.round(c.influencia * v())), plata: Math.round(c.plata * v()), fama: c.fama,
        trato: c.id === 'tuya' ? 0 : ent(P, 3) - 1, caracter: c.id === 'tuya' ? 'tuya' : elige(P, DATOS.CARACTERES) };
    }
    if (o.nombreCasa) P.casas.tuya.nombre = o.nombreCasa;
    P.personas = D.personas.map(p => ({ id: p.id, nombre: p.nombre, casa: p.casa, labia: p.labia || 0 }));
    P.rivales = baraja(P, otras(P)).slice(0, 2);
    P.agenda = baraja(P, D.asuntos.map(a => a.id)).slice(0, 3).map(id => ({ id, pista: 1 + ent(P, 3), emp: {} }));
    P.cargo = Object.keys(P.casas).reduce((m, i) => P.casas[i].fama > P.casas[m].fama ? i : m, 'tuya');
    nota(P, 'ciudad', 'Atenas, año ' + (-D.anio) + ' a.C. Las casas ' + P.rivales.map(r => 'del ' + P.casas[r].nombre).join(' y ') + ' juegan contra ti.');
    return P;
  }

  function acciones(P) {
    if (P.fin) return [];
    const t = P.casas.tuya, C = DATOS.COSTES, e = P.estacion, out = [];
    if (P.duelo) return accionesDuelo(P, out);
    const paga = id => t.plata >= (C[id].plata || 0) && t.fama >= (C[id].fama || 0);
    const mk = (id, objs) => {
      if (objs && !objs.length) return;
      const a = { id, nombre: DATOS.ACCIONES[id], lugar: DATOS.LUGARES[id], coste: Object.assign({}, C[id], { pasos: 1 }) };
      if (objs) a.objetivos = objs; out.push(a);
    };
    const ag = P.agenda.map(a => a.id), ot = otras(P);
    if (e === 0) {
      if (paga('hablar')) mk('hablar', [].concat(...ag.map(i => [i + ':+', i + ':-'])));
      mk('favor', [].concat(...ot.filter(c => P.casas[c].trato >= 1).map(c => ag.map(i => c + '>' + i))));
      if (paga('pagar')) mk('pagar', ag);
    } else if (e === 1) {
      if (paga('banquete')) mk('banquete', ot);
      if (paga('rumor')) mk('rumor', ot);
      if (paga('espiar')) mk('espiar', ot);
      if (paga('enviado')) mk('enviado');
      if (paga('ofrenda')) mk('ofrenda');
      if (paga('oraculo') && !P.oraculo) mk('oraculo');
      if (paga('inclinar')) mk('inclinar');
      if (paga('huesped') && !P.huesped) mk('huesped', Object.keys(DATOS.VECINAS));
      if (paga('boda') && !P.boda) mk('boda', ot.filter(c => P.casas[c].trato >= 0));
    } else if (e === 2) {
      if (paga('discurso')) mk('discurso');
      if (paga('orador') && !P.orador) mk('orador', P.personas.filter(x => x.casa === 'tuya').map(x => x.id));
      if (paga('convencer')) mk('convencer', ot.filter(c => !P.conv[c]));
      if (paga('comprar')) mk('comprar');
    } else {
      const J = P.juicio;
      if (J) mk('negar');
      if (J && paga('pagar_jueces') && J.pagados < 2 && J.jueces.some(j => j.inc < 1)) mk('pagar_jueces');
      if (J && paga('contraatacar')) mk('contraatacar', objetivosContra(P));
      if (J && P.huesped && !P.testigo && J.jueces.some(j => j.inc < 1)) mk('testigo');
      if (paga('dar_cuentas')) mk('dar_cuentas');
      if (P.cargo === 'tuya' && paga('ceder_cargo')) mk('ceder_cargo');
      if (P.discordia >= 4 && paga('ostracismo')) mk('ostracismo', ot);
    }
    return out;
  }

  function subeDisc(P, n) {
    P.discordia = clamp(P.discordia + n, 0, 6);
    if (P.discordia >= 6 && !P.fin) terminar(P, 'revuelta', 'El pueblo pierde la paciencia y se alza en la ciudad. El año acaba en revuelta.');
  }
  function terminar(P, resultado, texto) {
    const t = P.casas.tuya; nota(P, 'ciudad', texto);
    P.fin = { resultado, fama: t.fama, plata: t.plata, cargo: P.cargo, estacion: P.estacion + (P.cerrando ? 1 : 0),
      cronica: P.cronica.slice(-3).map(c => c.texto).join(' ') };
  }
  // Un secreto: quién lo hizo (de), quién lo sabe, si ya salió a la luz. Los atajos tuyos los puede saber un rival.
  function apunta(P, de, t) {
    const s = { id: 's' + (P.nsec = (P.nsec || 0) + 1), t, de, p: 0.25, sabe: [], fuera: false, est: P.estacion };
    if (de === 'tuya') for (const r of P.rivales) if (az(P) < (P.casas[r].caracter === 'astuto' ? DATOS.DUELO.enterarseAstuto : DATOS.DUELO.enterarse)) s.sabe.push(r);
    P.secretos.push(s); return s;
  }
  // Tú te enteras de algo de la casa c: un secreto real que aún no sabías, o su grieta. Devuelve el texto o null.
  function aprende(P, c) {
    const s = P.secretos.find(x => x.de === c && !x.sabe.includes('tuya'));
    if (s) { s.sabe.push('tuya'); P.sabidos.push({ casa: c, texto: s.t, sec: s.id }); return s.t; }
    if (!P.sabidos.some(x => x.casa === c && !x.sec)) { P.sabidos.push({ casa: c, texto: P.casas[c].grieta }); return P.casas[c].grieta; }
    return null;
  }
  const secreto = (P, t) => apunta(P, 'tuya', t);

  // Lo que hace el jugador con cada acción. Devuelve la frase de la crónica.
  const EJEC = {
    hablar(P, o) { const [id, d] = o.split(':'); const a = P.agenda.find(x => x.id === id); a.pista = clamp(a.pista + (d === '+' ? 1 : -1), 0, 6); a.emp.tuya = (a.emp.tuya || 0) + 1;
      return 'Hablas en el Consejo ' + (d === '+' ? 'a favor' : 'en contra') + ' de «' + asunto(P, id).nombre + '».'; },
    favor(P, o) { const [c, id] = o.split('>'); const a = P.agenda.find(x => x.id === id); a.pista = clamp(a.pista + 2, 0, 6); a.emp.tuya = (a.emp.tuya || 0) + 1; P.casas[c].trato -= 1;
      return 'Cobras un favor a ' + cn(P, c) + ' para empujar «' + asunto(P, id).nombre + '».'; },
    pagar(P, id) { const a = P.agenda.find(x => x.id === id); a.pista = clamp(a.pista + 2, 0, 6); a.emp.tuya = (a.emp.tuya || 0) + 1; secreto(P, 'compró apoyo en el Consejo');
      return 'Pagas apoyos en el Consejo para «' + asunto(P, id).nombre + '». Nadie debe saberlo.'; },
    banquete(P, c) { const k = P.casas[c]; k.trato = clamp(k.trato + 1, -3, 3); let x = '';
      if (az(P) < 0.3) { const q = aprende(P, c); if (q) x = ' Entre copas te cuentan algo: ' + q + '.'; }
      return 'Das un banquete a ' + cn(P, c) + '.' + x; },
    espiar(P, c) { const k = P.casas[c];
      if (az(P) < (k.caracter === 'astuto' ? DATOS.DUELO.espiarAstuto : DATOS.DUELO.espiar)) { const q = aprende(P, c); if (q) return 'Espías a ' + cn(P, c) + ' y averiguas: ' + q + '.'; }
      return 'Espías a ' + cn(P, c) + ' y no sacas nada en limpio.'; },
    orador(P, id) { const p = P.personas.find(x => x.id === id); P.orador = id; return 'Subes a ' + p.nombre + ' de tu casa a la tribuna: hablará él en el debate.'; },
    rumor(P, c) { const k = P.casas[c]; const sabe = P.sabidos.some(s => s.casa === c); k.influencia = Math.max(1, k.influencia - (sabe ? 2 : 1)); secreto(P, 'soltó un rumor contra ' + cn(P, c)); let x = '';
      if (az(P) < 0.35) { k.trato = clamp(k.trato - 2, -3, 3); subeDisc(P, 1); x = ' Se descubre de dónde sale el rumor.'; }
      return 'Sueltas un rumor contra ' + cn(P, c) + '.' + x; },
    enviado(P) { P.casas.tuya.plata += 40; let x = ''; if (P.rivales.includes('delfin')) { P.casas.delfin.trato = clamp(P.casas.delfin.trato - 1, -3, 3); x = ' Al Delfín no le gusta que le pises el puerto.'; }
      return 'Mandas un enviado al puerto y vuelve con plata.' + x; },
    ofrenda(P) { P.ventaja += 1; return 'Haces una ofrenda en el santuario. Los dioses te miran bien.'; },
    oraculo(P) {
      const O = DATOS.ORACULO; let cand = P.rivales.filter(c => !P.sabidos.some(x => x.casa === c && !x.sec));
      if (!cand.length) cand = otras(P).filter(c => !P.sabidos.some(x => x.casa === c && !x.sec));
      const da = az(P) < O.prob && cand.length;
      if (da) { const c = elige(P, cand); P.sabidos.push({ casa: c, texto: P.casas[c].grieta, oraculo: true }); P.oraculo = { frase: O.pista[c], casa: c, pista: true }; }
      else P.oraculo = { frase: elige(P, O.sinPista), casa: null, pista: false };
      return 'Consultas el oráculo de Delfos. La sacerdotisa dice: «' + P.oraculo.frase + '»' + (da ? ' Entiendes a quién se refiere.' : ''); },
    inclinar(P) { P.ventaja += 2; secreto(P, 'compró al oráculo'); return 'Haces un regalo al oráculo para que hable a tu favor. Los dioses se dejan querer, pero alguien lo ha visto.'; },
    huesped(P, v) {
      const H = DATOS.VECINAS[v], f = H.efecto, t = P.casas.tuya; P.huesped = { polis: v, est: P.estacion }; let x = '';
      if (f.plata) t.plata += f.plata; if (f.ventaja) P.ventaja += f.ventaja;
      for (const k of Object.keys(f.trato || {})) P.casas[k].trato = clamp(P.casas[k].trato + f.trato[k], -3, 3);
      if (f.aprende) for (const c of P.rivales) { const q = aprende(P, c); if (q) { x = ' Te cuenta de ' + cn(P, c) + ': ' + q + '.'; break; } }
      return 'Acoges en tu casa a un huésped de ' + H.nombre + '. ' + H.texto + x; },
    boda(P, c) {
      let m = null; for (const o of otras(P)) if (o !== c && (m === null || P.casas[o].trato > P.casas[m].trato)) m = o;
      P.casas[c].trato = clamp(P.casas[c].trato + 2, -3, 3); P.boda = { casa: c }; let x = '';
      if (m) { P.casas[m].trato = clamp(P.casas[m].trato - 1, -3, 3); x = ' ' + Cn(P, m) + ' se siente ofendida.'; }
      return 'Concertáis una boda con ' + cn(P, c) + '. Los tratos se afianzan.' + x; },
    testigo(P) { const J = P.juicio; P.testigo = true; const a = J.jueces.filter(j => j.inc < 1).sort((x, y) => x.inc - y.inc).slice(0, 2); a.forEach(j => { j.inc++; });
      return 'Tu huésped de ' + DATOS.VECINAS[P.huesped.polis].nombre + ' habla ante los jueces en tu favor. ' + a.map(j => j.nombre).join(' y ') + ' te miran mejor.'; },
    discurso(P) { P.ventaja += 1; return 'Das un discurso en la asamblea y la plaza te escucha.'; },
    convencer(P, c) { const p = clamp(0.5 + 0.15 * P.casas[c].trato, 0.1, 0.9);
      if (az(P) < p) { P.conv[c] = true; return 'Convences a ' + cn(P, c) + ' de que vote contigo.'; }
      return cn(P, c) + ' no se deja convencer.'; },
    comprar(P) { P.ventaja += 3; secreto(P, 'compró piedras de voto'); return 'Compras piedras de voto. Alguien las contó.'; },
    pagar_jueces(P) { const J = P.juicio; J.pagados++;
      const ord = J.jueces.slice().sort((a, b) => a.inc - b.inc)[0]; ord.inc = 1;
      const s = secreto(P, 'pagó a los jueces'); let x = '';
      if (s.sabe.includes(J.acusador) && !J.cargos.includes(s.id)) { J.cargos.push(s.id); x = ' Pero el acusador se entera y lo añade a los cargos.'; }
      return 'Pagas a ' + ord.nombre + ' para que mire hacia otro lado.' + x; },
    negar(P) { P.juicio.negado = true; return 'Niegas todos los cargos ante los jueces.'; },
    contraatacar(P, o) { const J = P.juicio, a = J.acusador;
      if (o === 'grieta') { const g = P.sabidos.find(x => x.casa === a && !x.sec); g.usada = true; }
      else { const s = P.secretos.find(x => x.id === o.slice(4)); s.fuera = true; const g = P.sabidos.find(x => x.sec === s.id); if (g) g.usada = true; }
      J.jueces.filter(j => j.inc < 1).sort((x, y) => x.inc - y.inc).slice(0, 2).forEach(j => { j.inc++; });
      P.casas[a].fama = Math.max(0, P.casas[a].fama - 1); J.contra++;
      return 'Contraatacas: sacas a la luz un secreto de ' + cn(P, a) + ' ante los jueces. Ya no miran solo a tu casa.'; },
    dar_cuentas(P) { for (const s of P.secretos) s.p *= 0.9; if (P.juicio) P.juicio.cuentas++; return 'Das cuentas claras ante los jueces. Algo de confianza gana la casa.'; },
    ceder_cargo(P) { P.cargo = null; P.cedido = true; let m = -1; const mios = P.secretos.filter(s => s.de === 'tuya' && !s.fuera);
      for (const s of mios) if (m < 0 || s.p > m.p) m = s;
      if (m && m.id) { P.secretos.splice(P.secretos.indexOf(m), 1); if (P.juicio) { P.juicio.cargos = P.juicio.cargos.filter(i => i !== m.id); if (!P.juicio.cargos.length) P.juicio = null; } }
      return 'Cedes el cargo del año. Un secreto menos que te pese.'; },
    ostracismo(P, c) { P.casas[c].influencia = Math.max(1, P.casas[c].influencia - 2); P.casas[c].trato = clamp(P.casas[c].trato - 2, -3, 3); subeDisc(P, -1);
      return 'Pides el ostracismo para el jefe de ' + cn(P, c) + '. La ciudad se calma un poco.'; }
  };

  function jugar(P, id, obj) {
    if (P.fin) return { ok: false, texto: 'El año ya acabó.' };
    const a = acciones(P).find(x => x.id === id);
    if (!a) return { ok: false, texto: 'Esa acción no está disponible ahora.' };
    if (a.objetivos && !a.objetivos.includes(obj)) return { ok: false, texto: 'Falta elegir un objetivo válido.' };
    const t = P.casas.tuya; t.plata -= a.coste.plata || 0; t.fama -= a.coste.fama || 0;
    const enDuelo = !!P.duelo;
    const texto = EJEC[id](P, obj);
    if (P.fin) P.cronica.splice(P.cronica.length - 1, 0, { estacion: P.estacion, quien: 'tuya', texto }); else nota(P, 'tuya', texto);
    if (!enDuelo) { P.pasos--; if (!P.fin && P.pasos <= 0) cierra(P); }
    return { ok: true, texto };
  }
  function pasar(P) {
    if (P.fin) return { ok: false, texto: 'El año ya acabó.' };
    if (P.duelo) { const texto = pasaDuelo(P); return { ok: true, texto }; }
    let m = null; for (const c of otras(P)) if (!m || P.casas[c].trato > P.casas[m].trato) m = c;
    P.casas[m].trato = clamp(P.casas[m].trato - 1, -3, 3);
    const texto = 'Dejas pasar el tiempo. ' + Cn(P, m) + ' se siente desatendida.'; nota(P, 'tuya', texto);
    P.pasos--; if (P.pasos <= 0) cierra(P);
    return { ok: true, texto };
  }

  // Los rivales juegan solos, según su carácter.
  // Devuelve una clave de lo que hizo; la segunda jugada de la estación no repite la clave de la primera.
  function juegaRival(P, id, prev) {
    const c = P.casas[id], e = P.estacion, n = Cn(P, id);
    if (e === 0) {
      let a, A, d, k;
      for (let i = 0; i < 12; i++) {
        const dep = i < 6 ? P.agenda.filter(x => { const B = asunto(P, x.id); return B.pro.includes(id) || B.contra.includes(id); }) : [];
        a = elige(P, dep.length ? dep : P.agenda); A = asunto(P, a.id); d = A.contra.includes(id) ? -1 : 1; if (i >= 6 && az(P) < 0.5) d = -d;
        k = a.id + d; if (k !== prev) break;
      }
      if (c.caracter === 'rico' && c.plata >= 30 && az(P) < 0.5) { c.plata -= 30; a.pista = clamp(a.pista + 2 * d, 0, 6); a.emp[id] = (a.emp[id] || 0) + 2; apunta(P, id, 'repartió plata en el Consejo'); nota(P, id, n + ' reparte plata para ' + (d > 0 ? 'apoyar' : 'frenar') + ' «' + A.nombre + '».'); }
      else { if (c.caracter === 'ambicioso' && az(P) < 0.4) apunta(P, id, 'compró votos en el Consejo'); a.pista = clamp(a.pista + d, 0, 6); a.emp[id] = (a.emp[id] || 0) + (c.caracter === 'ambicioso' ? 2 : 1); nota(P, id, n + (d > 0 ? ' empuja ' : ' frena ') + '«' + A.nombre + '» en el Consejo.'); }
      return k;
    } else if (e === 1) {
      let acc, obj, k;
      for (let i = 0; i < 20; i++) {
        acc = { astuto: 'rumor', ambicioso: 'rumor', rico: 'banquete', piadoso: 'ofrenda' }[c.caracter];
        if (i > 0 || az(P) < 0.3) acc = elige(P, ['rumor', 'banquete', 'enviado', 'ofrenda']);
        if ((acc === 'banquete' && c.plata < 25) || (acc === 'ofrenda' && c.plata < 20)) acc = 'enviado';
        obj = az(P) < 0.5 ? 'tuya' : elige(P, otras(P).filter(x => x !== id));
        k = acc === 'enviado' || acc === 'ofrenda' ? acc : acc + obj; if (k !== prev) break;
      }
      const o = P.casas[obj];
      if (acc === 'rumor') {
        o.influencia = Math.max(1, o.influencia - 1); apunta(P, id, 'soltó un rumor contra ' + cn(P, obj));
        if (az(P) < 0.35) { if (obj === 'tuya') c.trato = clamp(c.trato - 2, -3, 3); nota(P, id, n + ' suelta un rumor contra ' + cn(P, obj) + ' y se nota quién fue.'); subeDisc(P, 1); }
        else nota(P, id, n + ' suelta un rumor contra ' + cn(P, obj) + '.');
      } else if (acc === 'banquete') { c.plata -= 25; if (obj === 'tuya') c.trato = clamp(c.trato + 1, -3, 3); nota(P, id, n + ' da un banquete para ' + cn(P, obj) + '.'); }
      else if (acc === 'ofrenda') { c.plata -= 20; P.extra[id] = (P.extra[id] || 0) + 1; nota(P, id, n + ' hace una ofrenda en el santuario.'); }
      else { c.plata += 40; nota(P, id, n + ' manda un barco al puerto y gana plata.'); }
      return k;
    } else if (e === 2) {
      if (prev !== 'comprar' && (c.caracter === 'rico' || az(P) < 0.2) && c.plata >= 40) { c.plata -= 40; P.extra[id] = (P.extra[id] || 0) + 3; apunta(P, id, 'compró piedras de voto'); nota(P, id, n + ' compra piedras de voto.'); return 'comprar'; }
      P.extra[id] = (P.extra[id] || 0) + 1; nota(P, id, n + (prev === 'habla' ? ' insiste ante la asamblea.' : ' habla a la asamblea.')); return 'habla';
    }
    if (prev !== 'pagar' && c.caracter === 'rico' && c.plata >= 30) { c.plata -= 30; c.fama += 1; apunta(P, id, 'pagó a los jueces'); nota(P, id, n + ' paga a los jueces.'); return 'pagar'; }
    c.fama += 1; nota(P, id, n + (prev === 'cuentas' ? ' vuelve a dar cuentas.' : ' da cuentas y gana buen nombre.')); return 'cuentas';
  }

  function cierra(P) {
    for (const r of P.rivales) { const k = juegaRival(P, r, null); if (P.fin) return; juegaRival(P, r, k); if (P.fin) return; }
    P.cerrando = true;
    const e = P.estacion;
    if (e === 0) resuelveAgenda(P); else if (e === 2) { abreDuelo(P, 0); P.cerrando = false; return; } else if (e === 3) resuelveCuentas(P);
    acaba(P, e);
  }
  // Remate de la estación: discordia, rentas y paso a la siguiente (en otoño, tras el último duelo y sus piedras).
  function acaba(P, e) {
    P.cerrando = true;
    if (!P.fin && P.rivales.some(r => P.casas[r].caracter === 'ambicioso')) { const r = P.rivales.find(x => P.casas[x].caracter === 'ambicioso'); nota(P, 'ciudad', 'La casa del ' + P.casas[r].nombre + ', ambiciosa, agita la calle: sube la discordia.'); subeDisc(P, 1); }   // PL4c: decir quién y qué pasa
    if (!P.fin) {
      for (const i of Object.keys(P.casas)) P.casas[i].plata += 10;
      if (e === 3) terminar(P, 'sigue', 'El año acaba. Sigues en Atenas con tu casa en pie.');
      else { P.estacion++; P.pasos = 3; nota(P, 'ciudad', 'Llega el ' + ['verano', 'otoño', 'invierno'][e] + '. ' + DATOS.ACTOS[e + 1] + '.'); if (e === 2) abreJuicio(P); }
    }
    P.cerrando = false;
  }

  function resuelveAgenda(P) {
    const orden = P.agenda.slice().sort((a, b) => b.pista - a.pista);
    let suben = orden.filter(a => a.pista >= 4).slice(0, 2); if (!suben.length) suben = [orden[0]];
    P.debate = suben.map(a => {
      let m = null; for (const k of Object.keys(a.emp)) if (a.emp[k] > 0 && (m === null || a.emp[k] > a.emp[m])) m = k;
      if (m) { P.casas[m].fama += 1; nota(P, 'ciudad', Cn(P, m) + ' presenta «' + asunto(P, a.id).nombre + '» a la asamblea.'); }
      else nota(P, 'ciudad', '«' + asunto(P, a.id).nombre + '» llega a la asamblea sin dueño.');
      return { id: a.id, presentador: m };
    });
  }

  // ---- Duelo de preguntas (otoño). El año espera al jugador; P.duelo es JSON. ----
  // fase 'tuya': haces hasta 2 preguntas. fase 'rival': te pregunta él (1 o 2 veces) y respondes verdad, callar o mentir.
  function abreDuelo(P, i) {
    const d = P.debate[i], A = asunto(P, d.id), L = d.presentador === 'tuya' ? 'si' : A.pueblo;
    const mide = r => { const v = A.pro.includes(r) ? 'si' : A.contra.includes(r) ? 'no' : null; return (v && v !== L ? 0 : v ? 2 : 1) * 10 + P.casas[r].trato; };
    const rival = P.rivales.slice().sort((a, b) => mide(a) - mide(b))[0];
    const D = P.duelo = { i, id: d.id, rival, lado: L, fase: 'tuya', q: 0, nr: 0, hechas: 0, pend: null, mov: { tuya: 0, rival: 0 }, log: [] };
    const o = P.personas.find(x => x.id === P.orador);
    D.mov.tuya += o ? o.labia : DATOS.DUELO.sinOrador;
    nota(P, 'ciudad', 'Debate de «' + A.nombre + '». ' + (o ? 'Habla ' + o.nombre + ' por tu casa.' : 'No hay orador: habla el jefe de tu casa, sin gracia.') + ' Te responde ' + cn(P, rival) + '.');
  }
  function objetivosPregunta(P) {
    const D = P.duelo, out = [];
    for (const s of P.sabidos) if (s.casa === D.rival && !s.usada) {
      if (s.sec) { const sc = P.secretos.find(x => x.id === s.sec); if (sc && !sc.fuera) out.push('sec:' + s.sec); } else out.push('grieta');
    }
    out.push('aire'); return out.filter((x, k) => out.indexOf(x) === k);
  }
  function objetivosContra(P) {
    const a = P.juicio.acusador, out = [];
    for (const s of P.sabidos) if (s.casa === a && !s.usada) {
      if (s.sec) { const sc = P.secretos.find(x => x.id === s.sec); if (sc && !sc.fuera) out.push('sec:' + s.sec); } else out.push('grieta');
    }
    return out.filter((x, k) => out.indexOf(x) === k);
  }
  function accionesDuelo(P, out) {
    const D = P.duelo, t = P.casas.tuya, C = DATOS.COSTES;
    const mk = (id, objs) => { const a = { id, nombre: DATOS.ACCIONES[id], lugar: DATOS.LUGARES[id], coste: Object.assign({}, C[id], { pasos: 0 }) }; if (objs) a.objetivos = objs; if (D.pend) a.pregunta = D.pend; out.push(a); };
    if (D.fase === 'tuya') { if (t.plata >= C.preguntar.plata) mk('preguntar', objetivosPregunta(P)); }
    else { mk('verdad'); mk('callar'); mk('mentir'); }
    return out;
  }
  const fraseObj = (P, obj, de) => {
    if (obj === 'aire') return 'sin nada concreto';
    if (obj === 'grieta') return 'por ' + P.casas[de].grieta;
    return 'por «' + P.secretos.find(x => x.id === obj.slice(4)).t + '»';
  };
  // Aplica una respuesta. q = quien pregunta, r = quien responde ('tuya' o 'rival').
  function respuesta(P, q, r, resp, obj) {
    const D = P.duelo, prueba = obj !== 'aire', E = DATOS.DUELO[prueba ? 'pr' : 'aire'][resp];
    const rc = P.casas[r === 'tuya' ? 'tuya' : D.rival];
    rc.fama = Math.max(0, rc.fama + (E.fama || 0)); D.mov[r] += E.mio || 0; D.mov[q] += E.suyo || 0;
    if (prueba && E.sale) {
      if (q === 'tuya') { const g = P.sabidos.find(x => x.casa === D.rival && (obj === 'grieta' ? !x.sec : x.sec === obj.slice(4))); if (g) g.usada = true; if (obj !== 'grieta') P.secretos.find(x => x.id === obj.slice(4)).fuera = true; }
      else P.secretos.find(x => x.id === obj.slice(4)).fuera = true;
    }
    D.log.push({ q, r, obj, resp, prueba, fama: E.fama || 0, mio: E.mio || 0, suyo: E.suyo || 0 });
    return E;
  }
  const verbo = { verdad: 'dice la verdad', callar: 'calla', mentir: 'miente' };
  function preguntaTuya(P, obj) {
    const D = P.duelo, r = D.rival, prueba = obj !== 'aire', p = DATOS.DUELO.pesos[P.casas[r].caracter].slice();
    if (prueba) p[2] *= 0.5; const u = az(P) * (p[0] + p[1] + p[2]);
    const resp = u < p[0] ? 'verdad' : u < p[0] + p[1] ? 'callar' : 'mentir';
    respuesta(P, 'tuya', 'rival', resp, obj); D.q++;
    const E = DATOS.DUELO[prueba ? 'pr' : 'aire'][resp];
    const fin = { verdad: ' Reconoce la verdad y pierde nombre.', callar: ' Calla, y la asamblea lo nota.', mentir: prueba ? ' Miente, y tú tenías la prueba: lo pillan delante de todos.' : ' Miente con aplomo y nadie puede desmentirlo.' }[resp];
    const texto = 'Preguntas a ' + cn(P, r) + ' ' + fraseObj(P, obj, r) + '. ' + Cn(P, r) + ' ' + verbo[resp] + '.' + fin;
    if (D.q >= 2) pasaARival(P);
    return texto;
  }
  function pasaARival(P) { const D = P.duelo; D.fase = 'rival'; D.nr = 1 + ent(P, 2); D.hechas = 0; preguntaRival(P); }
  function preguntaRival(P) {
    const D = P.duelo, c = P.secretos.filter(s => s.de === 'tuya' && !s.fuera && s.sabe.includes(D.rival));
    const obj = c.length ? 'sec:' + elige(P, c).id : 'aire';
    D.pend = { obj, texto: obj === 'aire' ? 'te pregunta a bocajarro, sin nada concreto' : 'te pregunta ' + fraseObj(P, obj, 'tuya') };
    nota(P, D.rival, 'Sobre «' + asunto(P, D.id).nombre + '», ' + cn(P, D.rival) + (D.hechas ? ' insiste y' : '') + ' ' + D.pend.texto + '.');
  }
  function responde(P, resp) {
    const D = P.duelo, obj = D.pend.obj, prueba = obj !== 'aire'; respuesta(P, 'rival', 'tuya', resp, obj); D.pend = null; D.hechas++;
    const fin = { verdad: prueba ? 'Dices la verdad: el secreto sale y pierdes nombre.' : 'No hay nada que decir y se queda con las manos vacías.', callar: 'Callas. Algo huele mal y la plaza murmura.',
      mentir: prueba ? 'Mientes, pero él tenía la prueba: te pillan y pagas caro.' : 'Mientes sin que nadie pueda probarlo.' }[resp];
    if (D.hechas < D.nr) preguntaRival(P); else cierraDuelo(P);
    return fin;
  }
  function pasaDuelo(P) {
    const D = P.duelo; let texto;
    const apunta1 = tx => { if (P.fin) P.cronica.splice(P.cronica.length - 1, 0, { estacion: P.estacion, quien: 'tuya', texto: tx }); else nota(P, 'tuya', tx); };
    if (D.fase === 'tuya') { D.mov.tuya -= 1; D.q++; texto = 'No preguntas nada y callas ante la asamblea.'; nota(P, 'tuya', texto); if (D.q >= 2) pasaARival(P); }
    else { texto = responde(P, 'callar'); apunta1(texto); }
    return texto;
  }
  EJEC.preguntar = (P, obj) => preguntaTuya(P, obj);
  for (const r of ['verdad', 'callar', 'mentir']) EJEC[r] = P => responde(P, r);
  function cierraDuelo(P) {
    const D = P.duelo, d = P.debate[D.i]; P.cerrando = true; votaAsunto(P, d, D); P.duelo = null;
    if (P.fin) { P.cerrando = false; return; }
    if (D.i + 1 < P.debate.length) { abreDuelo(P, D.i + 1); P.cerrando = false; return; }
    P.ventaja = 0; P.extra = {}; acaba(P, 2);
  }
  // Caen las piedras de un asunto: cada casa echa su peso, más el pueblo, más lo que movió el duelo.
  function votaAsunto(P, d, D) {
    const t = P.casas.tuya, A = asunto(P, d.id), lados = { si: 0, no: 0 }, voto = {};
    for (const id of Object.keys(P.casas)) {
      const c = P.casas[id]; let v;
      if (id === 'tuya') v = d.presentador === 'tuya' ? 'si' : A.pueblo;
      else if (P.conv[id]) v = d.presentador === 'tuya' ? 'si' : A.pueblo;
      else { const s = (A.pro.includes(id) ? 2 : 0) - (A.contra.includes(id) ? 2 : 0) + (d.presentador === 'tuya' ? c.trato : 0); v = s > 0 ? 'si' : s < 0 ? 'no' : (az(P) < 0.5 ? 'si' : 'no'); }
      voto[id] = v; lados[v] += c.influencia + (P.extra[id] || 0) + (id === 'tuya' ? P.ventaja : 0);
    }
    lados[A.pueblo] += 3 + ent(P, 3) - 1;
    const otro = D.lado === 'si' ? 'no' : 'si'; lados[D.lado] += D.mov.tuya; lados[otro] += D.mov.rival;
    lados.si = Math.max(0, lados.si); lados.no = Math.max(0, lados.no);
    const res = lados.si > lados.no ? 'si' : lados.no > lados.si ? 'no' : A.pueblo, ef = A.efectos[res];
    const perj = otras(P).filter(i => voto[i] !== res);
    for (const i of ef.perjudica) if (!perj.includes(i)) perj.push(i);
    t.plata = Math.max(0, t.plata + (ef.plata || 0)); t.fama = Math.max(0, t.fama + (ef.fama || 0));
    for (const k of Object.keys(ef.trato || {})) P.casas[k].trato = clamp(P.casas[k].trato + ef.trato[k], -3, 3);
    for (const i of perj) P.casas[i].trato = clamp(P.casas[i].trato - 1, -3, 3);
    for (const i of ef.perjudica) P.casas[i].influencia = Math.max(1, P.casas[i].influencia - 1);
    if (d.presentador === 'tuya' && res === 'si') { t.fama += 2; }
    P.votos.push({ asunto: d.id, resultado: res, perjudicadas: perj, presentador: d.presentador, rival: D.rival, lado: D.lado, gana: res === D.lado,
      piedras: { si: lados.si, no: lados.no }, duelo: D.log.slice(), mov: { tuya: D.mov.tuya, rival: D.mov.rival } });
    nota(P, 'ciudad', '«' + A.nombre + '» ' + (res === 'si' ? 'se aprueba' : 'se rechaza') + ' (' + lados.si + ' a ' + lados.no + ' piedras). Sale perdiendo ' + perj.map(i => cn(P, i)).join(' y ') + '.');
    subeDisc(P, ef.discordia || 0); if (P.fin) return;
    if (res !== A.pueblo) { nota(P, 'pueblo', 'El pueblo no consigue lo que quería con «' + A.nombre + '» y murmura.'); subeDisc(P, 1); }
  }

  // ---- Tribunal (invierno). Sin acusación no hay juicio. ----
  function abreJuicio(P) {
    const J = DATOS.JUICIO; let mejor = null;
    for (const r of P.rivales) {
      const c = P.secretos.filter(s => s.de === 'tuya' && (s.sabe.includes(r) || s.fuera));
      if (!c.length) continue;
      if (!(c.some(s => s.fuera) || az(P) < J.acusa[P.casas[r].caracter])) continue;
      if (!mejor || c.length > mejor.c.length) mejor = { r, c };
    }
    if (!mejor) { nota(P, 'ciudad', 'Nadie te acusa de nada. No habrá juicio este invierno.'); return; }
    const jueces = baraja(P, J.nombres).slice(0, J.jueces).map((n, k) => ({ id: 'j' + (k + 1), nombre: n, inc: ent(P, 3) - 1 }));
    P.juicio = { acusador: mejor.r, cargos: mejor.c.map(s => s.id), jueces, negado: false, pagados: 0, cuentas: 0, contra: 0 };
    nota(P, mejor.r, Cn(P, mejor.r) + ' te acusa ante el tribunal de ' + mejor.c.map(s => '«' + s.t + '»').join(', ') + '.');
  }
  function veredicto(P) {
    const t = P.casas.tuya, J = DATOS.JUICIO, ju = P.juicio;
    const fuera = ju.cargos.filter(i => P.secretos.find(s => s.id === i).fuera).length;
    const base = J.base + J.porCargo * (ju.cargos.length - 1) + (fuera ? J.porFuera : 0) - (ju.negado ? (fuera ? J.negarFuera : J.negar) : 0) - J.cuentas * ju.cuentas;
    let culp = 0; const votos = ju.jueces.map(j => { const c = az(P) < clamp(base - J.inclinacion * j.inc, 0.05, 0.95); if (c) culp++; return { juez: j.nombre, inc: j.inc, culpable: c }; });
    let tipo = culp <= 2 ? 'limpio' : (culp >= 4 || (culp >= 3 && ju.cargos.length >= 3)) ? 'destierro' : P.cargo === 'tuya' ? 'cargo' : 'multa';
    P.veredicto = { tipo, culpables: culp, de: ju.jueces.length, cargos: ju.cargos.slice(), votos };
    const ac = P.casas[ju.acusador];
    if (tipo === 'limpio') { ac.fama = Math.max(0, ac.fama - 1); nota(P, 'ciudad', 'Los jueces te absuelven (' + culp + ' culpables de 5). Sales limpio y ' + cn(P, ju.acusador) + ' queda en ridículo.'); }
    else if (tipo === 'multa') { if (t.plata >= J.multa) { t.plata -= J.multa; nota(P, 'ciudad', 'Condena de ' + culp + ' a ' + (5 - culp) + ': multa de ' + J.multa + ' de plata.'); } else { t.fama = Math.max(0, t.fama - 2); nota(P, 'ciudad', 'Condena de ' + culp + ' a ' + (5 - culp) + ': no puedes pagar la multa y pierdes buen nombre.'); } }
    else if (tipo === 'cargo') { P.cargo = null; P.cedido = true; t.fama = Math.max(0, t.fama - 2); nota(P, 'ciudad', 'Condena de ' + culp + ' a ' + (5 - culp) + ': pierdes el cargo del año.'); }
    else terminar(P, 'desterrado', 'Los jueces te condenan por ' + culp + ' a ' + (5 - culp) + ' y te destierran diez años. Tu casa queda sin cabeza.');
    P.juicio = null;
  }
  function resuelveCuentas(P) {
    if (P.juicio) veredicto(P); else P.veredicto = { tipo: 'ninguno', culpables: 0, de: 0, cargos: [], votos: [] };
    if (P.fin) return;
    let m = null; for (const i of Object.keys(P.casas)) { if (i === 'tuya' && P.cedido) continue; if (m === null || P.casas[i].fama > P.casas[m].fama) m = i; }
    P.cargo = m; nota(P, 'ciudad', Cn(P, m) + ' recibe el cargo del año.');
  }

  function resumen(P) {
    const t = P.casas.tuya; const e = Math.min(P.estacion, 3);
    return 'Atenas, ' + (-P.anio) + ' a.C. · ' + DATOS.ESTACIONES[e] + ' · pasos ' + P.pasos + ' · plata ' + t.plata + ' · fama ' + t.fama + ' · discordia ' + P.discordia + '/6'
      + (P.duelo ? ' · duelo' : '') + (P.juicio ? ' · juicio' : '') + (P.fin ? ' · FIN: ' + P.fin.resultado : '');
  }
  // Cadena que distingue una partida de otra: asuntos del año, rivales y resultado de cada voto.
  function firma(P) {
    return P.agenda.map(a => a.id).join(',') + '|' + P.rivales.slice().sort().join(',') + '|' + P.votos.map(v => v.asunto + ':' + v.resultado + ':' + v.duelo.map(x => x.resp[0]).join('')).join(',') + '|' + (P.veredicto ? P.veredicto.tipo : '');
  }

  // ---- PL4: guardado antiguo, vasija (escenas del año) e hitos ----
  // Un P de la versión 2 no trae los campos nuevos: se rellenan. Devuelve el mismo P.
  function migra(P) { if (P && P.v < 3) { P.v = 3; if (P.oraculo === undefined) P.oraculo = null; if (P.huesped === undefined) P.huesped = null; if (P.boda === undefined) P.boda = null; if (P.testigo === undefined) P.testigo = false; } return P; }
  // Hasta 8 escenas {estacion, quien, texto, tipo} de la crónica: sin repetir, y al menos una por estación con crónica. Pura (no usa azar).
  function escenas(P) {
    const tipoDe = c => /se aprueba|se rechaza/.test(c.texto) ? 'voto' : /absuelven|Condena de|te condenan|destierran/.test(c.texto) ? 'veredicto' : /te acusa ante/.test(c.texto) ? 'juicio'
      : /^El año acaba|revuelta|^Los jueces te condenan/.test(c.texto) ? 'fin' : c.quien === 'tuya' ? 'tuya' : c.quien === 'ciudad' || c.quien === 'pueblo' ? 'ciudad' : 'rival';
    const PESO = { fin: 6, veredicto: 6, voto: 5, juicio: 5, tuya: 3, ciudad: 1, rival: 0.5 };
    // PL4b: lo tuyo, los votos y el veredicto mandan; de los rivales, como mucho una banda (más solo si una estación no tiene otra cosa).
    // Dos frases que empiezan igual («Das un banquete…» y «Das un banquete… Entre copas…») cuentan como una.
    const vistos = new Set(), l = [], clave = t => t.split(/[.:;]/)[0].trim();
    P.cronica.forEach((c, i) => { if (vistos.has(clave(c.texto)) || /^Llega el /.test(c.texto)) return; vistos.add(clave(c.texto)); const tipo = tipoDe(c); l.push({ i, estacion: c.estacion, quien: c.quien, texto: c.texto, tipo, pt: PESO[tipo] + (tipo === 'tuya' && /oráculo|huésped|boda|testigo/.test(c.texto) ? 1 : 0) - (/^(Dejas pasar el tiempo|No preguntas nada)/.test(c.texto) ? 2.5 : 0) }); });
    if (!l.length && P.cronica.length) { const c = P.cronica[0]; l.push({ i: 0, estacion: c.estacion, quien: c.quien, texto: c.texto, tipo: tipoDe(c), pt: 1 }); }
    const elegidas = [];
    for (const e of Array.from(new Set(l.map(x => x.estacion)))) { const m = l.filter(x => x.estacion === e).sort((a, b) => b.pt - a.pt || a.i - b.i)[0]; if (m) elegidas.push(m); }
    let rivales = elegidas.filter(x => x.tipo === 'rival').length;
    for (const x of l.slice().sort((a, b) => b.pt - a.pt || a.i - b.i)) { if (elegidas.length >= 8) break; if (elegidas.includes(x)) continue;
      if (x.tipo === 'rival') { if (rivales >= 1) continue; rivales++; } elegidas.push(x); }
    return elegidas.sort((a, b) => a.i - b.i).map(x => ({ estacion: x.estacion, quien: x.quien, texto: x.texto, tipo: x.tipo }));
  }
  // Asuntos aprobados este año, cada uno con lo que deja dibujado en la ciudad.
  function hitos(P) {
    const out = [];
    for (const v of P.votos) { if (v.resultado !== 'si') continue; const a = asunto(P, v.asunto); if (!a || !a.hito || out.some(h => h.id === a.id)) continue;
      out.push({ id: a.id, asunto: a.nombre, cinta: a.hito.cinta, texto: a.hito.texto, etiqueta: a.hito.etiqueta, fuente: a.hito.fuente }); }
    return out;
  }

  // ======================================================================================================================
  // PL7a · modo «Una época» (Atenas de Solón, 594–589). Lógica pura: el estado E es solo JSON; el azar sale de E.rng (az).
  // No toca nada del modo «Un año». Reglas en gobierno/specs/PL7a.md; números en politeia-datos.js (provisionales).
  // ======================================================================================================================
  const EPOCA = (() => {
    const X = DATOS.EPOCAS, R = DATOS.REMEDIOS, FIN = DATOS.FINALES, TIERRAS = DATOS.TIERRAS.map(t => t.id);
    const CASAS = ['caballo', 'delfin', 'carnero', 'gallo'], NOM = { caballo: 'Caballo', delfin: 'Delfín', carnero: 'Carnero', gallo: 'Gallo' };
    const cl = (v, a, b) => Math.max(a, Math.min(b, v)), r1 = v => Math.round(v * 10) / 10;
    // Cifras en pantalla: enteras o con coma, y con el signo menos de verdad (nunca punto decimal).
    const fm = v => { const x = r1(v); return (x < 0 ? '−' : '') + String(Math.abs(x)).replace('.', ','); };
    const CAE = 3, PIERDE = 2, LAZO_BAT = 3; // la polis cae si, tras perder Salamina (−2), la concordia queda en 3 o menos
    const ep = E => X[E.epoca], anioDe = t => 594 - Math.floor(t / 2);
    const nom = id => (DATOS.TIERRAS.find(t => t.id === id) || {}).nombre || NOM[id] || id;
    const nota = (E, texto) => { E.cronica.push({ t: E.turno, texto }); if (E.cronica.length > 40) E.cronica.shift(); };
    const ricas = E => CASAS.filter(c => ep(E).casas[c].rica && E.casas[c].trato > -3);
    const agravios = (E, c) => E.casas[c].memoria.filter(m => m.s < 0).length;
    const armada = (E, c) => E.casas[c].trato <= -2 || (E.casas[c].trato <= -1 && agravios(E, c) >= 2);
    function mem(E, c, s, t) { const m = E.casas[c].memoria; m.push({ anio: anioDe(E.turno), t, s }); while (m.length > 4) m.shift(); }
    function sorteaDeseos(E) { for (const c of CASAS) { const d = ep(E).casas[c].deseos; E.casas[c].deseo = d[ent(E, d.length)]; E.casas[c].cumplido = false; E.casas[c].pagoAnio = false; } }

    function nueva(o) {
      o = o || {}; const X0 = X[o.epoca || 'solon'], PP = X0.P;
      const E = { v: 1, modo: 'epoca', epoca: X0.id, rng: (o.semilla == null ? 1 : o.semilla) | 0, turno: 0, pasos: X0.pasos, plata: PP.plata0, pueblo: PP.pueblo0, concordia: PP.concordia0, bonanza: 0,
        lazos: {}, casas: {}, suceso: null, aviso: null, ley: false, guardia: false, rotos: 0, tejos: 0, batallas: [], hechos: [], cronica: [], fin: null,
        fase: 'paseo', asunto: null, mueve: {}, promesas: [], votaciones: [], eventos: [], ini: null, medio: null, plan: [], ofertas: [], usadas: [], impuestos: 0, enfado: 0, leva: false, arbitro: false, rutas: [], hitos: [], hist: [], anual: [], pend: null, guerraT: 0, libro: { concordia: [], pueblo: [], bonanza: [] }, cuentas: { sin: {}, pueblo: 0, tope: 0 } };
      az(E); az(E);
      for (const t of TIERRAS) E.lazos[t] = 0;
      for (const c of CASAS) E.casas[c] = { trato: ent(E, 3) - 1, memoria: [], deseo: null, cumplido: false, pagoAnio: false, fama: 0 };
      sorteaDeseos(E);
      const g = 3 + ent(E, 2), pe = 5 + ent(E, 2), ba = 8 + ent(E, 2); E.guerraT = g;
      for (let t = 0; t < X0.turnos; t++) {
        if (t === 0) E.plan.push({ id: 'deudas', fuerza: 5 + ent(E, 2), ancla: true });
        else if (t === g) E.plan.push({ id: 'guerra', fuerza: 5, ancla: true });
        else if (t === pe) E.plan.push({ id: 'peste', fuerza: 4 + ent(E, 2), ancla: true });
        else if (t === ba) E.plan.push({ id: 'bandos', fuerza: 4 + ent(E, 2), ancla: true });
        else E.plan.push(az(E) < 0.62 ? { id: 'paz', fuerza: 0 } : { id: 'hambre', fuerza: 3 + ent(E, 3) });
      }
      empiezaTurno(E);
      nota(E, 'Atenas, ' + anioDe(0) + ' a.C. Las deudas ahogan a los pobres y los ricos no sueltan.');
      return E;
    }

    function empiezaTurno(E) {
      const p = E.plan[E.turno];
      if (E.pend && !p.ancla) E.suceso = { id: E.pend.id, fuerza: Math.min(7, E.pend.fuerza + 1), ini: E.pend.ini, sigue: true };
      else E.suceso = { id: p.id, fuerza: p.fuerza, ini: E.turno };
      E.pend = null; E.libro = { concordia: [], pueblo: [], bonanza: [] }; E.usadas = []; E.pasos = ep(E).pasos; E.fase = 'paseo'; E.mueve = {}; E.eventos = []; E.medio = null;
      E.asunto = asuntoDeSuceso(E); E.ini = { concordia: r1(E.concordia), bonanza: E.bonanza, lazos: sumaLazos(E), pueblo: E.pueblo };
      E.aviso = E.turno === E.guerraT - 1 ? { id: 'salamina', en: E.turno + 1, texto: 'Mégara se arma: el próximo medio año habrá guerra por Salamina.', corto: 'Se acerca: Mégara se arma' } : null;
      E.hist.push({ t: E.turno, id: E.suceso.id, f: E.suceso.fuerza, c: r1(E.concordia), p: E.pueblo, q: CASAS.map(k => E.casas[k].trato).join('') });
      E.ofertas = ofrece(E);
    }

    function disponible(E, id, sinUsadas) {
      const r = R[id]; if (!r) return false;
      if (!sinUsadas && E.usadas.includes(id)) return false;
      if (id === 'leva') return !E.leva && E.turno <= E.guerraT;
      if (id === 'ley' || id === 'banquete') return false; // PL8a: la ley la decide la asamblea; el banquete es una respuesta en la casa
      if (id === 'guardia') return !E.guardia;
      if (id === 'purificacion') return E.suceso.id === 'peste';
      if (id === 'tratado') return TIERRAS.some(t => E.lazos[t] < 6);
      if (id === 'arbitraje') return E.suceso.id === 'deudas' || E.suceso.id === 'bandos' || CASAS.some(c => E.casas[c].trato <= -1);
      return true;
    }

    function ofrece(E) {
      const s = E.suceso, of = [];
      for (const p of E.promesas) if (p.estado === 'viva' && R[p.deseo] && LUGAR[p.deseo] && disponible(E, p.deseo, true) && !of.includes(p.deseo)) of.push(p.deseo); // PL8e: lo prometido se puede cumplir
      const ata = s.id === 'paz' ? [] : Object.keys(R).filter(id => disponible(E, id, true) && (R[id].crisis || {})[s.id] > 0).sort((a, b) => R[b].crisis[s.id] - R[a].crisis[s.id]).slice(0, 3);
      for (const id of ata) if (!of.includes(id)) of.push(id);
      if (disponible(E, 'leva', true) && E.turno >= E.guerraT - 2 && !of.includes('leva')) of.push('leva');
      const pool = baraja(E, Object.keys(R).filter(id => !of.includes(id) && disponible(E, id, true) && id !== 'purificacion' && id !== 'ley' && !(id === 'leva' && E.turno < E.guerraT - 2) && !(id === 'guardia' && !(s.id !== 'paz' && az(E) < 0.6))));
      while (of.length < 4 && pool.length) of.push(pool.shift());
      return of.slice(0, 4);
    }

    function pagadores(E, id) {
      const r = R[id], c = r.c; if (!c) return [];
      const l = []; if (E.plata >= c) l.push('tu');
      if (!r.soloTu) { for (const k of ricas(E)) l.push('rico:' + k); l.push('pueblo'); }
      return l;
    }
    function objetivos(E, id) {
      if (id === 'tratado') return TIERRAS.filter(t => E.lazos[t] < 6);
      if (id === 'banquete') return CASAS.slice();
      return undefined;
    }
    function atajaDe(E, id, obj) {
      const s = E.suceso, r = R[id]; if (s.id === 'paz') return 0;
      if (id === 'tratado') { const l = obj ? [obj] : objetivos(E, id); return Math.max(0, ...l.map(t => s.id === 'guerra' && t === 'esparta' ? 2 : s.id === 'hambre' && t === 'egipto' ? 1 : 0)); }
      return (r.crisis || {})[s.id] || 0;
    }
    // PL8a · lugares de la ciudad: cada remedio vive en un lugar; las casas se visitan con «casa:<id>» (hablar con su jefe).
    const LUGAR = { grano: 'puerto', tratado: 'puerto', obras: 'agora', fiesta: 'santuario', purificacion: 'santuario', arbitraje: 'agora', guardia: 'agora', leva: 'casa:gallo' };
    const GRUPOS = CASAS.concat('pueblo'), NG = g => g === 'pueblo' ? 'El pueblo' : 'Casa del ' + NOM[g];
    // PL8e: lo que de verdad suma el remedio ahora (lo mismo que aplica jugar): bonanza según la crisis, pueblo, concordia, lazos.
    function efectoDe(E, id) {
      const r = R[id], e = {}, b = E.suceso.id === 'paz' ? (r.bonPaz || 0) : (r.bonCrisis || 0);
      if (b) e.bonanza = b; if (r.pueblo) e.pueblo = r.pueblo; if (r.concordia) e.concordia = r.concordia; if (r.lazos) e.lazos = r.lazos; return e;
    }
    function acciones(E) {
      if (E.fin) return [];
      const out = [];
      if (E.fase === 'paseo') {
        const sinPasos = E.pasos <= 0;   // PL8c: sin pasos se listan igual (apagadas, con sinPasos) para poder enseñarlas
        for (const id of E.ofertas) { if (!disponible(E, id) || !LUGAR[id]) continue; const r = R[id];
          out.push({ sinPasos, id, lugar: LUGAR[id], paso: 1, nombre: r.nombre, coste: r.c, paga: pagadores(E, id), objetivos: objetivos(E, id), efecto: efectoDe(E, id), da: r.da, molesta: r.molesta, ataja: atajaDe(E, id), etiqueta: r.etiqueta, fuente: r.fuente }); }
        for (const c of CASAS) if (!E.usadas.includes('casa:' + c)) out.push({ sinPasos, id: 'casa:' + c, lugar: 'casa:' + c, paso: 1, nombre: 'Hablar con ' + jefeDe(c), coste: 0, paga: [], ataja: 0, da: 'Una conversación: puedes prometer o dejarlo', molesta: 'a nadie', conversacion: conversa(E, c) });
      } else if (E.fase === 'asamblea') {
        for (const g of GRUPOS) if (convencible(E, g, true)) out.push({ sinPasos: E.pasos <= 0, id: 'convencer:' + g, lugar: 'asamblea', paso: 1, nombre: 'Convencer a ' + (g === 'pueblo' ? 'el pueblo' : 'la casa del ' + NOM[g]), coste: 0, paga: [], ataja: 0, da: 'Una Duda pasa a Sí; un No, a Duda', molesta: 'a nadie' });
        out.push({ id: 'votar', lugar: 'asamblea', paso: 0, nombre: 'Votar', coste: 0, paga: [], ataja: 0, da: 'Se cuentan los 21 votos', molesta: 'a nadie' });
      }
      return out;
    }

    // ---- PL8a · asamblea de 21 votos: 4 por casa (16) y 5 del pueblo. Mayoría: 11. ----
    const D = DATOS.EPOCAS.solon.dialogo, MAYORIA = 11, VOTOS_CASA = 4, VOTOS_PUEBLO = 5;
    const jefeDe = c => D.jefes[c];
    const asuntoObj = E => DATOS.polis.atenas.asuntos.find(a => a.id === E.asunto);
    function asuntoDeSuceso(E) { const m = ep(E).asuntoDe, l = m[E.suceso.id]; return Array.isArray(l) ? l[ent(E, l.length)] : l; }
    const promesaViva = (E, c) => E.promesas.find(p => p.casa === c && p.estado === 'viva');
    function votoBase(E, g, a) {
      if (g === 'pueblo') { const p = E.pueblo;
        if (a.pueblo === 'si') return p >= 6 ? { voto: 'si', porque: 'Lo quiere y confía en ti' } : p >= 4 ? { voto: 'duda', porque: 'Lo quiere, pero duda de ti' } : { voto: 'no', porque: 'Está harto de ti' };
        return p >= 7 ? { voto: 'duda', porque: 'No lo quiere, pero confía en ti' } : { voto: 'no', porque: 'No lo quiere' }; }
      const K = E.casas[g], pr = E.promesas.find(x => x.casa === g && (x.estado === 'viva' || x.estado === 'cumplida') && x.hecha === E.turno);
      if (pr) return { voto: 'si', porque: pr.estado === 'cumplida' ? 'Cumpliste lo prometido' : 'Se lo prometiste: ' + D.recuerda.prometido };
      const pro = a.pro.includes(g), con = a.contra.includes(g), sc = K.trato + (pro ? 2 : con ? -2 : 0) - (agravios(E, g) >= 2 ? 1 : 0);
      const porque = sc >= 1 ? (pro ? 'Le conviene y te aprecia' : 'Te aprecia') : sc <= -1 ? (con ? 'Le perjudica' : 'Te guarda rencor') : (con ? 'Le perjudica, pero te tolera' : 'No sabe qué pensar');
      return { voto: sc >= 1 ? 'si' : sc <= -1 ? 'no' : 'duda', porque };
    }
    function votos(E) {
      const a = asuntoObj(E); let si = 0, no = 0, duda = 0; const grupos = [];
      for (const g of GRUPOS) {
        let v = votoBase(E, g, a); if (E.mueve && E.mueve[g]) v = { voto: E.mueve[g], porque: E.mueve[g] === 'si' ? 'Lo convenciste: vota Sí' : 'Lo convenciste: ahora duda' };
        const n = g === 'pueblo' ? VOTOS_PUEBLO : VOTOS_CASA; grupos.push({ id: g, nombre: NG(g), votos: n, voto: v.voto, porque: v.porque });
        if (v.voto === 'si') si += n; else if (v.voto === 'no') no += n; else duda += n; }
      return { grupos, si, no, duda, mayoria: MAYORIA, total: VOTOS_CASA * 4 + VOTOS_PUEBLO };
    }
    function convencible(E, g, sinPasos) {   // sinPasos: ignora los pasos que quedan (para enseñar el botón apagado)
      if (E.fase !== 'asamblea' || (!sinPasos && E.pasos <= 0) || (E.mueve && E.mueve[g])) return false;
      const v = votos(E).grupos.find(x => x.id === g).voto; if (v === 'si') return false;
      if (v === 'duda') return true; return g === 'pueblo' ? E.pueblo >= 2 : E.casas[g].trato >= 0;
    }
    function convencer(E, g) {
      if (!convencible(E, g)) return null;
      const v = votos(E).grupos.find(x => x.id === g).voto; E.mueve[g] = v === 'duda' ? 'si' : 'duda'; E.pasos--; E.hechos.push({ t: E.turno, id: 'convencer:' + g, paga: '-', obj: '' });
      const f = 'Convences a ' + (g === 'pueblo' ? 'el pueblo' : 'la casa del ' + NOM[g]) + ': ' + (E.mueve[g] === 'si' ? 'vota Sí.' : 'pasa a dudar.'); nota(E, f); return f;
    }
    // Conversación con el jefe de una casa: una frase (su memoria, o su deseo) y dos respuestas.
    const NOHAY = { tratado: 'tratados', grano: 'grano', obras: 'obras', fiesta: 'fiestas', arbitraje: 'pleitos que juzgar', leva: 'leva', purificacion: 'purificación', guardia: 'guardia' }, EN = { puerto: 'en el puerto', agora: 'en el ágora', santuario: 'en el santuario', casa: 'en la casa del Gallo' };
    function conversa(E, c) {
      const K = E.casas[c], m = K.memoria[K.memoria.length - 1], quiere = !K.cumplido && !promesaViva(E, c) && !!D.prometo[K.deseo], id = K.deseo;
      const factible = id === 'banquete' || id === 'nopagar' || id === 'ley' || (E.ofertas.includes(id) && disponible(E, id) && !E.usadas.includes(id)), puede = quiere && factible;
      const frase = m && m.s < 0 ? (/promesa/.test(m.t) ? D.recuerda.rota : D.recuerda.mal) : m && m.s > 0 && K.cumplido ? D.recuerda.bien : D.pide[K.deseo];
      const resp = []; if (puede) resp.push({ id: 'prometo', texto: D.prometo[K.deseo], promesa: K.deseo });
      if (E.plata >= 1) resp.push({ id: 'banquete', texto: D.banquete, coste: 1 }); resp.push({ id: 'hoy_no', texto: D.hoyNo });
      const cv = { casa: c, jefe: jefeDe(c), frase, deseo: K.deseo, trato: K.trato, promesa: promesaViva(E, c) || null, respuestas: resp.slice(0, 2) };
      if (quiere && !factible) { cv.noHay = true; cv.noHayTexto = 'Hoy no hay ' + (NOHAY[id] || 'eso') + ' ' + (EN[LUGAR[id]] || EN[(LUGAR[id] || '').split(':')[0]] || 'aquí') + '. Vuelve otro medio año.'; }
      return cv;
    }
    function hablar(E, c, resp) {
      const cv = conversa(E, c), r = cv.respuestas.find(x => x.id === resp); if (!r) return null; const K = E.casas[c]; let f;
      if (r.id === 'prometo') { E.promesas.push({ casa: c, deseo: K.deseo, hecha: E.turno, hasta: E.turno + 1, estado: 'viva', pagado: false }); f = jefeDe(c) + ': «' + r.texto.replace(/\.$/, '') + '». Su casa votará Sí hoy.'; }
      else if (r.id === 'banquete') { E.plata -= 1; K.trato = cl(K.trato + R.banquete.tratoObj, -3, 3); cumpleDeseo(E, 'banquete', c); cumplePromesa(E, 'banquete', c); mem(E, c, 1, 'le diste una cena'); f = 'Cena con la casa del ' + NOM[c] + ': más trato (−1 plata).'; }
      else f = 'Hablas con ' + jefeDe(c) + ' y lo dejas para otro día.';
      E.usadas.push('casa:' + c); E.pasos--; E.hechos.push({ t: E.turno, id: 'casa:' + c, paga: '-', obj: r.id }); nota(E, f); return f;
    }
    function cumplePromesa(E, id, obj) {
      for (const p of E.promesas) { if (p.estado !== 'viva' || p.deseo !== id || id === 'nopagar') continue; if (id === 'banquete' && obj !== p.casa) continue;
        p.estado = 'cumplida'; E.casas[p.casa].trato = cl(E.casas[p.casa].trato + 1, -3, 3); mem(E, p.casa, 1, 'cumpliste tu promesa'); E.eventos.push({ t: E.turno, tipo: 'cumplida', casa: p.casa, texto: 'Cumpliste tu promesa a la casa del ' + NOM[p.casa] + ': +1 trato.' }); }
    }
    function venceP(E) { // al acabar el medio año: las promesas que ya no tienen plazo
      for (const p of E.promesas) { if (p.estado !== 'viva' || E.turno < p.hasta) continue;
        if (p.deseo === 'nopagar' && !p.pagado) { p.estado = 'cumplida'; E.casas[p.casa].trato = cl(E.casas[p.casa].trato + 1, -3, 3); mem(E, p.casa, 1, 'cumpliste tu promesa'); E.eventos.push({ t: E.turno, tipo: 'cumplida', casa: p.casa, texto: 'No le hiciste pagar: cumpliste tu promesa a la casa del ' + NOM[p.casa] + '.' }); }
        else { p.estado = 'rota'; E.casas[p.casa].trato = cl(E.casas[p.casa].trato - 2, -3, 3); mem(E, p.casa, -1, 'rompiste tu promesa'); E.eventos.push({ t: E.turno, tipo: 'rota', casa: p.casa, texto: 'Rompiste tu promesa a la casa del ' + NOM[p.casa] + ': −2 trato.' }); nota(E, 'La casa del ' + NOM[p.casa] + ' no olvida que rompiste tu promesa.'); } }
    }
    // Se cuenta la asamblea. Aprobada: la crisis afloja (como hacía la ley); rechazada: la ciudad se agrieta. Luego cierra el medio año.
    function votar(E) {
      if (E.fase !== 'asamblea') return null;
      const v = votos(E), a = asuntoObj(E), s = E.suceso, S0 = ep(E).sucesos[E.suceso.id], P2 = ep(E).P, ok = v.si >= MAYORIA, crisis = s.id !== 'paz', fAntes = s.fuerza; let f;
      if (ok) {
        if (crisis) s.fuerza = Math.max(0, s.fuerza - P2.leyFuerza); mv(E, 'concordia', 'asamblea', crisis ? P2.leyConcordia : 0); if (!crisis) mv(E, 'bonanza', 'asamblea', 1);
        for (const c of a.contra) { E.casas[c].trato = cl(E.casas[c].trato - 1, -3, 3); mem(E, c, -1, 'votaron «' + a.nombre.toLowerCase() + '» contra él'); }
        if (a.id === 'deudas') E.ley = true; if (a.pro.includes('carnero')) cumpleDeseo(E, 'ley'); cumplePromesa(E, 'ley', null);
        if (a.hito) E.hitos.push({ anio: anioDe(E.turno), id: a.id, texto: a.hito.texto, cinta: a.hito.cinta, etiqueta: a.hito.etiqueta, fuente: a.hito.fuente });
        f = 'La asamblea aprueba «' + a.nombre + '» (' + v.si + ' votos Sí).';
      } else {
        if (crisis) mv(E, 'concordia', 'grieta', -P2.grieta); if (a.pueblo === 'si' && crisis) mv(E, 'pueblo', 'asamblea', -1); cota(E, 'pueblo', 0, 8);
        f = 'La asamblea rechaza «' + a.nombre + '» (' + v.si + ' votos Sí de ' + MAYORIA + ' necesarios).' + (crisis ? ' La ciudad se agrieta.' : '');
      }
      E.votaciones.push({ t: E.turno, asunto: a.id, si: v.si, no: v.no, duda: v.duda, aprobado: ok }); nota(E, f);
      cierraMedio(E, ok && crisis); E.fase = 'resumen';
      E.medio = { votacion: { asunto: a.nombre, si: v.si, no: v.no, duda: v.duda, aprobado: ok, texto: f }, antes: E.ini, despues: { concordia: r1(E.concordia), bonanza: E.bonanza, lazos: sumaLazos(E), pueblo: E.pueblo } };
      E.medio.promesas = E.eventos.slice(); E.medio.recuerdan = CASAS.map(c => { const m = E.casas[c].memoria[E.casas[c].memoria.length - 1]; return m ? { casa: c, nombre: NOM[c], jefe: jefeDe(c), s: m.s, texto: jefeDe(c) + ' recuerda: ' + m.t + '.' } : null; }).filter(Boolean);
      E.medio.ley = crisis ? { crisis: S0.nombre, antes: fAntes, despues: ok ? s.fuerza : fAntes, rechazada: ok ? undefined : true } : null; if (E.medio.ley && ok) delete E.medio.ley.rechazada;
      const nm = S0.nombre, low = s.id === 'guerra' ? nm : nm.toLowerCase(), pl = !!S0.pl;
      E.medio.frase = !crisis ? (ok ? 'La ciudad gana: +1 bonanza.' : 'No pasa nada.') : ok ? 'La ley baja ' + low + ' de ' + fAntes + ' a ' + s.fuerza + (s.fuerza === 0 ? (pl ? ' y se acaban.' : ' y se acaba.') : '.') : 'Sin ley, ' + low + (pl ? ' siguen igual (' : ' sigue igual (') + fAntes + ').';
      const viene = E.pend ? 'Si no la atajas, ' + low + (pl ? ' siguen y crecen.' : ' sigue y crece.') : '';
      if (crisis && ok) E.medio.viene = E.fin ? '' : s.fuerza > 0 ? (E.pend ? nm + (pl ? ' bajaron' : ' bajó') + ' a ' + s.fuerza + ', pero ' + (pl ? 'siguen' : 'sigue') + ': atájal' + (S0.g === 'f' ? 'a' : 'o') + (pl ? 's' : '') + ' en el paseo.' : nm + (pl ? ' bajaron' : ' bajó') + ' a ' + s.fuerza + '.') : nm + (pl ? ' se acabaron.' : ' se acabó.');
      else if (crisis && !ok && E.pend) E.medio.viene = E.fin ? '' : 'Rechazada: s' + viene.slice(1);
      else E.medio.viene = E.fin ? '' : E.pend ? 'Si no la atajas, ' + ep(E).sucesos[E.pend.id].nombre.toLowerCase() + (ep(E).sucesos[E.pend.id].pl ? ' siguen y crecen.' : ' sigue y crece.') : E.aviso ? E.aviso.texto : 'Nada grave a la vista… por ahora.';
      return f;
    }

    function cumpleDeseo(E, id, obj) {
      for (const c of CASAS) { const k = E.casas[c]; if (k.cumplido || k.deseo !== id) continue; if (id === 'banquete' && obj !== c) continue;
        k.cumplido = true; k.trato = cl(k.trato + 1, -3, 3); mem(E, c, 1, 'cumpliste su deseo: ' + R[id].nombre.toLowerCase()); return c; }
      return null;
    }

    function jugar(E, id, o) {
      o = o || {}; if (E.fin) return null;
      if (id === 'votar') return votar(E);
      if (E.fase === 'asamblea') return id.indexOf('convencer:') === 0 ? convencer(E, id.slice(10)) : null;
      if (E.fase !== 'paseo' || E.pasos <= 0) return null;
      if (id.indexOf('casa:') === 0) return hablar(E, id.slice(5), o.resp);
      const a = acciones(E).find(x => x.id === id); if (!a) return null;
      const r = R[id], c = r.c; let paga = o.paga || null, obj = o.obj;
      if (a.objetivos) { if (obj == null) obj = a.objetivos[0]; if (!a.objetivos.includes(obj)) return null; }
      if (c > 0) { if (!paga || !a.paga.includes(paga)) return null; }
      const des = cumpleDeseo(E, id, obj), txt = [r.nombre + (obj ? ' (' + nom(obj) + ')' : '') + '.'];
      // quién paga
      if (c > 0) {
        if (paga === 'tu') { E.plata -= c; }
        else if (paga === 'pueblo') { if (c >= 2) { mv(E, 'pueblo', 'impuesto', -1); cota(E, 'pueblo', 0, 8); E.impuestos++; E.cuentas.pueblo++; txt.push('El pueblo paga, se enfada y lo recuerda: −1 pueblo.'); } else txt.push('El pueblo paga.'); }
        else { const k = paga.split(':')[1], K = E.casas[k]; txt.push('La casa del ' + NOM[k] + ' paga.');
          if (c >= 2 && des !== k) { K.trato = cl(K.trato - 1, -3, 3); mem(E, k, -1, 'le hiciste pagar ' + r.nombre.toLowerCase()); K.pagoAnio = true; for (const p of E.promesas) if (p.casa === k) p.pagado = true; txt.push('No lo olvidará.'); }
          else if (des === k) txt.push('Era su deseo: lo agradece.'); else if (c >= 1) mem(E, k, 0, 'le hiciste pagar ' + r.nombre.toLowerCase()); }
      }
      // efectos
      const s = E.suceso, at = atajaDe(E, id, obj);
      if (at > 0) { const antes = s.fuerza; s.fuerza = Math.max(0, s.fuerza - at); if (antes > s.fuerza) txt.push('La crisis afloja (de ' + antes + ' a ' + s.fuerza + ').'); }
      if (r.bonPaz != null || r.bonCrisis != null) { const b = s.id === 'paz' ? (r.bonPaz || 0) : (r.bonCrisis || 0); if (b) { mv(E, 'bonanza', 'accion', b, r.nombre); txt.push('Bonanza +' + b + '.'); } }
      if (r.pueblo) { mv(E, 'pueblo', 'accion', r.pueblo, r.nombre); cota(E, 'pueblo', 0, 8); }
      if (r.hito) { E.hitos.push({ anio: anioDe(E.turno), id: 'obras', texto: 'Obras públicas', etiqueta: r.etiqueta, fuente: r.fuente }); }
      if (id === 'tratado') { E.lazos[obj] = cl(E.lazos[obj] + r.lazos, 0, 6); if (E.lazos[obj] >= 4 && !E.rutas.includes(obj)) { E.rutas.push(obj); txt.push('Se abre la ruta de ' + nom(obj) + '.'); } if (obj === 'esparta') E.arbitro = true; }
      if (id === 'leva') { E.leva = true; E.casas.gallo.fama++; if (E.casas.gallo.trato < 3 && !des) E.casas.gallo.trato = cl(E.casas.gallo.trato + r.gallo, -3, 3); }
      if (id === 'arbitraje') {
        const ord = CASAS.slice().sort((x, y) => E.casas[x].trato - E.casas[y].trato), bajo = ord[0], alto = ord[ord.length - 1];
        E.casas[bajo].trato = cl(E.casas[bajo].trato + 2, -3, 3); if (alto !== bajo) E.casas[alto].trato = cl(E.casas[alto].trato - 1, -3, 3);
        txt.push('La casa del ' + NOM[bajo] + ' gana el pleito; la del ' + NOM[alto] + ' cede.'); }
      if (id === 'banquete') { E.casas[obj].trato = cl(E.casas[obj].trato + r.tratoObj, -3, 3); }
      if (id === 'guardia') { E.guardia = true; mv(E, 'concordia', 'accion', r.concordia, r.nombre); cota(E, 'concordia', 0, 10); for (const k of CASAS) E.casas[k].trato = cl(E.casas[k].trato + r.tratoTodas, -3, 3); txt.push('Concordia +2; todas las casas te miran peor (−1 trato). Las casas enemigas se arman y, si dos te odian, te matan.'); }
      cumplePromesa(E, id, obj);
      E.usadas.push(id); E.pasos--; E.hechos.push({ t: E.turno, id, paga: paga || '-', obj: obj || '' });
      const frase = txt.join(' '); nota(E, frase); return frase;
    }

    function setFin(E, id) {
      if (E.fin) return; const f = FIN[id];
      E.fin = { id, nombre: f.nombre, bueno: !!f.bueno, malo: !!f.malo, texto: f.texto, etiqueta: f.etiqueta, fuente: f.fuente }; nota(E, f.nombre + '. ' + f.texto);
    }

    function batalla(E) {
      const B = ep(E).batallas.salamina, PP = ep(E).P, por = []; let pod = PP.baseBatalla;
      if (E.leva) { pod += 2; por.push('leva'); }
      if (Math.max(...TIERRAS.map(t => E.lazos[t])) >= LAZO_BAT) { pod += 1; por.push('aliados'); }
      if (E.casas.gallo.trato >= 1) { pod += 1; por.push('el Gallo'); }
      if (az(E) < 0.5) { pod += 1; por.push('suerte'); }
      const gana = pod >= B.rival;
      E.batallas.push({ id: 'salamina', anio: anioDe(E.turno), gana, por, poder: pod, rival: B.rival, texto: gana ? B.textoGana : B.textoPierde, ejercitos: null, etiqueta: B.etiqueta, fuente: B.fuente });
      if (gana) { mv(E, 'concordia', 'salamina', 1); cota(E, 'concordia', 0, 10); mv(E, 'bonanza', 'salamina', 1); E.casas.gallo.fama++; } else { mv(E, 'concordia', 'salamina', -PIERDE); cota(E, 'concordia', 0, 10); }
      nota(E, (gana ? 'Victoria. ' : 'Derrota. ') + (gana ? B.textoGana : B.textoPierde) + ' (' + pod + ' contra ' + B.rival + ')');
      return gana;
    }

    // El libro de cuentas del medio año: cada cambio de concordia, pueblo y bonanza deja una línea; la suma es el cambio real.
    function mv(E, m, causa, n, a) { if (!n) return; E[m] += n; const l = { c: causa, n: r1(n) }; if (a) l.a = a; E.libro[m].push(l); }
    function cota(E, m, lo, hi) { const v = cl(E[m], lo, hi); if (v !== E[m]) { E.libro[m].push({ c: 'tope', n: r1(v - E[m]) }); E[m] = v; } }
    function cierraMedio(E, leyOk) {
      const s = E.suceso, PP = ep(E).P, t = E.turno, lluvias = t % 2 === 1;
      // la crisis aprieta
      let rem = s.fuerza; const crisis = s.id !== 'paz';
      if (crisis && s.id !== 'guerra' && rem > 0) { mv(E, 'concordia', 'crisis', -rem); E.libro.concordia[E.libro.concordia.length - 1].queda = rem; if (leyOk) { E.libro.concordia[E.libro.concordia.length - 1].ley = true; E.libro.concordia[E.libro.concordia.length - 1].sin = rem + PP.leyFuerza; } E.cuentas.sin[s.id] = (E.cuentas.sin[s.id] || 0) + 1; nota(E, 'La crisis sin atajar (' + rem + ') quita concordia.'); if (rem >= 3 && (s.id === 'hambre' || s.id === 'peste' || s.id === 'deudas')) { mv(E, 'pueblo', 'crisis', -1); cota(E, 'pueblo', 0, 8); nota(E, 'El pueblo sufre: pueblo -1.'); } const c = CASAS[ent(E, 4)]; if (rem >= 2 && !leyOk) { E.casas[c].trato = cl(E.casas[c].trato - 1, -3, 3); mem(E, c, -1, 'dejaste que ' + ep(E).sucesos[s.id].crece); } }
      if (E.pueblo <= 2) mv(E, 'concordia', 'pueblo', -1);
      mv(E, 'concordia', 'armadas', -0.5 * CASAS.filter(c => E.casas[c].trato <= -2).length);
      if (!crisis || (rem === 0 && s.id !== 'guerra')) mv(E, 'concordia', crisis ? 'atajada' : 'paz', 1);
      if (crisis && rem > 0 && s.id !== 'guerra') E.pend = { id: s.id, fuerza: rem, ini: s.ini };
      cota(E, 'concordia', 0, 10);
      let perdida = false;
      if (s.id === 'guerra') { const g = batalla(E); perdida = !g; if (perdida && E.concordia <= CAE) setFin(E, 'polis_cae'); }
      if (!E.fin && E.concordia <= 0) {
        if (E.rotos >= 1 && CASAS.some(c => armada(E, c))) setFin(E, 'guerra_civil');
        else { E.rotos++; const caida = Math.min(3, E.bonanza); mv(E, 'concordia', 'stasis', 3 - E.concordia); mv(E, 'bonanza', 'stasis', -caida); nota(E, 'Stasis: la ciudad se parte en bandos. La concordia se rehace a 3' + (caida ? ' y la bonanza cae ' + caida : '') + '.'); }
      }
      if (E.guardia) for (const c of CASAS) if (E.casas[c].trato <= -2) E.casas[c].trato = cl(E.casas[c].trato - 1, -3, 3); // con guardia, las casas armadas conspiran
      if (!E.fin && E.guardia && CASAS.filter(c => E.casas[c].trato <= -3).length >= 2) { setFin(E, 'tirano'); E.fin.enemigas = CASAS.filter(c => E.casas[c].trato <= -3).map(c => NOM[c]); }
      if (!E.fin && lluvias) { // asamblea de las lluvias
        E.enfado = E.pueblo <= ep(E).P.destierroPueblo ? E.enfado + 1 : 0; if (E.enfado >= 2) setFin(E, 'destierro'); }
      if (lluvias) { // año nuevo
        for (const c of CASAS) { const k = E.casas[c]; k.trato = k.trato > 0 ? Math.max(0, k.trato - 0.5) : Math.min(0, k.trato + 0.5);
          if (k.deseo === 'nopagar' && !k.cumplido && !k.pagoAnio) { k.cumplido = true; k.trato = cl(k.trato + 1, -3, 3); mem(E, c, 1, 'no le hiciste pagar'); }
          const i = k.memoria.findIndex(m => anioDe(t) - m.anio >= 2); if (i >= 0) k.memoria.splice(i, 1); }
        if (E.impuestos < 2) { mv(E, 'pueblo', 'año', 1); cota(E, 'pueblo', 0, 8); } E.impuestos = 0;
        E.anual.push({ anio: anioDe(t), c: r1(E.concordia), b: E.bonanza, l: sumaLazos(E) });
        sorteaDeseos(E);
      }
      venceP(E);
    }
    // PL8a: pasar avanza una fase: paseo → asamblea → (se vota) → resumen → siguiente medio año.
    function pasar(E) {
      if (E.fin) return null;
      if (E.fase === 'paseo') { E.fase = 'asamblea'; E.mueve = {}; return 'Asamblea'; }
      if (E.fase === 'asamblea') { votar(E); return E.fin ? E.fin.nombre : 'Resumen'; }
      const PP = ep(E).P;
      E.plata += PP.ingreso;
      E.turno++;
      if (!E.fin && E.turno >= ep(E).turnos) {
        if (E.concordia >= 7 && E.ley) setFin(E, 'legislador');
        else if (E.bonanza >= PP.bonanzaOro && sumaLazos(E) >= PP.lazosOro) setFin(E, 'oro');
        else if (E.arbitro && E.batallas.length) setFin(E, 'paz_honrosa');
        else setFin(E, 'aguantas');
      }
      if (E.fin) { E.pasos = 0; E.ofertas = []; E.aviso = null; return E.fin.nombre; }
      empiezaTurno(E);
      return 'Turno ' + E.turno;
    }
    const sumaLazos = E => TIERRAS.reduce((n, t) => n + E.lazos[t], 0);
    // Por qué acabó así: una frase calculada de la partida (función pura del estado).
    function porque(E) {
      if (!E.fin) return '';
      const veces = n => n === 1 ? 'un medio año' : n + ' medios años', sal = E.batallas[0], c = E.cuentas || { sin: {}, pueblo: 0 };
      const peor = Object.keys(c.sin).sort((a, b) => c.sin[b] - c.sin[a])[0], S = peor && ep(E).sucesos[peor];
      const art = { deudas: 'las deudas', hambre: 'el hambre', guerra: 'la guerra', peste: 'el miasma', bandos: 'los bandos' };
      switch (E.fin.id) {
        case 'guerra_civil': return peor && c.sin[peor] >= 2 ? 'Dejaste ' + art[peor] + ' sin atajar ' + veces(c.sin[peor]) + ' y la concordia se rompió dos veces.' : 'La concordia llegó a cero dos veces y ' + CASAS.filter(k => armada(E, k)).length + ' casas ya tenían hombres armados.';
        case 'destierro': return 'El pueblo pagó ' + (c.pueblo === 1 ? 'una vez' : c.pueblo + ' veces') + ' y se levantó: ' + E.pueblo + ' de 8 de ánimo dos asambleas seguidas.';
        case 'tirano': { const en = (E.fin.enemigas || []).filter(Boolean); return en.length >= 2 ? 'Tomaste guardia y ' + en.length + ' casas (' + en.slice(0, -1).join(', ') + ' y ' + en[en.length - 1] + ') te tenían por enemigo.' : 'Tomaste guardia y las casas se armaron contra ti.'; }
        case 'polis_cae': return 'Perdiste Salamina' + (sal ? ' (' + sal.poder + ' contra ' + sal.rival + ')' : '') + ' con la concordia en ' + fm(E.concordia) + '.';
        case 'legislador': return 'Aprobaste la ley de Solón y la concordia llegó a ' + fm(E.concordia) + '.';
        case 'oro': return 'La bonanza llegó a ' + E.bonanza + ' y los lazos a ' + sumaLazos(E) + (sal && sal.gana ? '; además ganaste Salamina.' : '.');
        case 'paz_honrosa': return 'Hiciste un tratado con Esparta, que arbitró' + (sal ? (sal.gana ? ' y ganaste Salamina.' : ' aunque perdiste Salamina.') : '.');
        default: return (E.ley ? '' : 'No diste la ley de Solón; ') + 'concordia ' + fm(E.concordia) + ', bonanza ' + E.bonanza + ' y lazos ' + sumaLazos(E) + ' no bastaron para más.';
      }
    }

    // Cuánto suma cada cosa en Salamina (las mismas cuentas que batalla(), sin la suerte)
    function fuerzaSal(E) {
      const PP = ep(E).P, B = ep(E).batallas.salamina, lz = Math.max(...TIERRAS.map(t => E.lazos[t]));
      const partes = [{ id: 'base', n: PP.baseBatalla }, { id: 'leva', n: E.leva ? 2 : 0 }, { id: 'lazos', n: lz >= LAZO_BAT ? 1 : 0 }, { id: 'gallo', n: E.casas.gallo.trato >= 1 ? 1 : 0 }];
      return { partes, tu: partes.reduce((n, p) => n + p.n, 0), rival: B.rival, suerte: 1, lazoMin: LAZO_BAT, cae: CAE + PIERDE, pierde: PIERDE, caeTras: CAE };
    }
    // Una línea del libro de cuentas, lista para pintar: num (con signo y coma, vacío en la stasis de la concordia), causa y tono.
    const TOPES = { concordia: [0, 10], pueblo: [0, 8] };
    function lineaLibro(m, l, nombreCrisis) {
      const n = l.n, up = n > 0, sg = (up ? '+' : '−') + fm(Math.abs(n));
      if (l.c === 'stasis' && m === 'concordia') return { num: '', causa: 'Stasis: la ciudad se parte; la concordia se rehace a 3', tono: 'mal' };
      let causa;
      switch (l.c) {
        case 'crisis': causa = m === 'pueblo' ? 'El pueblo sufre con la crisis' : l.ley && l.queda ? 'Lo que queda de ' + (nombreCrisis ? (/^Salamina$/.test(nombreCrisis) ? nombreCrisis : nombreCrisis.toLowerCase()) : 'la crisis') + ' (' + l.queda + ')' + (l.sin ? '; sin la ley, −' + l.sin : '') : (nombreCrisis || 'Crisis'); break;
        case 'accion': causa = l.a || 'Tu paseo'; break;
        case 'impuesto': causa = 'El pueblo paga y se enfada'; break;
        case 'pueblo': causa = 'El pueblo está muy abatido (2 o menos)'; break;
        case 'armadas': causa = 'Casas armadas (−0,5 por casa)'; break;
        case 'atajada': causa = 'Crisis atajada'; break;
        case 'paz': causa = 'Medio año en paz'; break;
        case 'salamina': causa = up ? 'Ganaste Salamina' : 'Perdiste Salamina'; break;
        case 'stasis': causa = 'Stasis: la ciudad se parte'; break;
        case 'tope': { const t = TOPES[m] || [0, 10]; causa = up ? 'No baja de ' + t[0] : (m === 'pueblo' ? 'El pueblo no sube más de ' : 'No pasa de ') + t[1]; break; }
        case 'asamblea': causa = m === 'pueblo' ? (up ? 'El pueblo celebra la ley' : 'El pueblo se enfría: la asamblea fracasó') : m === 'bonanza' ? 'La asamblea aprueba una buena ley' : 'La ley afloja la crisis'; break;
        case 'grieta': causa = 'La asamblea fracasa: la ciudad se agrieta'; break;
        case 'año': causa = 'Año nuevo: el pueblo respira'; break;
        default: causa = l.c;
      }
      return { num: sg, causa, tono: up ? 'bien' : 'mal' };
    }

    function resumen(E) {
      const s = E.suceso, S = ep(E).sucesos[s.id];
      return { epoca: ep(E).nombre, anio: anioDe(E.turno), mitad: E.turno % 2 ? 'lluvias' : 'sol', turno: E.turno, turnos: ep(E).turnos, pasos: E.pasos, plata: E.plata, pueblo: E.pueblo,
        concordia: r1(E.concordia), bonanza: E.bonanza, lazos: sumaLazos(E), lazosPor: Object.assign({}, E.lazos), rutas: E.rutas.slice(), ley: E.ley, guardia: E.guardia, rotos: E.rotos,
        suceso: { id: s.id, nombre: S.nombre, texto: S.texto, g: S.g || 'm', pl: !!S.pl, fuerza: s.fuerza, sigue: !!s.sigue, etiqueta: S.etiqueta, fuente: S.fuente },
        aviso: E.aviso, casas: CASAS.map(c => { const k = E.casas[c], m = k.memoria[k.memoria.length - 1]; return { id: c, nombre: NOM[c], jefe: jefeDe(c), trato: k.trato, deseo: k.deseo, memoria: m ? m.t : null, armada: armada(E, c) }; }),
        fase: E.fase, asunto: asuntoObj(E) ? { id: E.asunto, nombre: asuntoObj(E).nombre, pro: asuntoObj(E).pro, contra: asuntoObj(E).contra, pueblo: asuntoObj(E).pueblo } : null, votos: E.fase === 'paseo' || E.fase === 'asamblea' ? votos(E) : null, promesas: E.promesas.filter(p => p.estado === 'viva'), medio: E.medio, batallas: E.batallas, hitos: E.hitos, fin: E.fin, libro: E.libro, salamina: fuerzaSal(E), porque: porque(E), cronica: E.cronica.slice(-6) };
    }
    function firma(E) {
      return E.hist.map(h => h.id.slice(0, 2) + h.f + '/' + h.c + '/' + h.p + '/' + h.q).join(',') + '|' + E.hechos.map(h => h.t + h.id + (h.obj ? ':' + h.obj : '') + (h.paga === 'tu' ? '$' : h.paga === '-' ? '' : h.paga === 'pueblo' ? 'P' : 'R' + h.paga.slice(5, 7))).join(',') +
        '|' + E.votaciones.map(v => v.si + (v.aprobado ? 'a' : 'r')).join(',') + E.promesas.map(p => p.casa[0] + p.estado[0]).join('') + '|' + E.anual.map(a => a.c + '/' + a.b + '/' + a.l).join(',') + '|' + (E.fin ? E.fin.id : '-');
    }
    function migra(E) {
      if (!E || E.modo !== 'epoca') return E;
      const d = { v: 1, rutas: [], hist: [], anual: [], usadas: [], hitos: [], impuestos: 0, enfado: 0, leva: false, arbitro: false, batallas: [], hechos: [], cronica: [], ofertas: [], pend: null, rotos: 0, tejos: 0, aviso: null, ley: false, guardia: false, fin: null, libro: { concordia: [], pueblo: [], bonanza: [] }, cuentas: { sin: {}, pueblo: 0, tope: 0 } };
      d.fase = 'paseo'; d.mueve = {}; d.promesas = []; d.votaciones = []; d.eventos = []; d.medio = null; d.ini = null;
      for (const k of Object.keys(d)) if (E[k] === undefined) E[k] = d[k];
      if (!E.asunto && E.suceso) E.asunto = asuntoDeSuceso(E);
      for (const c of CASAS) if (E.casas && E.casas[c]) { const k = E.casas[c]; if (!k.memoria) k.memoria = []; if (k.fama == null) k.fama = 0; if (k.cumplido == null) k.cumplido = false; if (k.pagoAnio == null) k.pagoAnio = false; }
      E.v = 1; return E;
    }
    return { nueva, acciones, jugar, pasar, resumen, firma, migra, porque, fm, lineaLibro, votos, conversa };
  })();

  const POLITEIA = { nueva, acciones, jugar, pasar, resumen, firma, escenas, hitos, migra, epoca: EPOCA, DATOS };
  if (typeof module !== 'undefined' && module.exports) module.exports = POLITEIA; else root.POLITEIA = POLITEIA;
})(typeof self !== 'undefined' ? self : globalThis);
