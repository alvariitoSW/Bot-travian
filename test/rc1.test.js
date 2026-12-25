/* AQVILA — RC1: ideas del estudio de campaña, política y saber (manías, poder que rinde, saber que gobierna, edicto de concordia, fama de Roma, crisis). node test/rc1.test.js */
const assert = require('assert');
const D = require('../js/data.js'), G = require('../js/game.js');
let n = 0, mal = 0;
function t(nombre, f) { try { f(); n++; console.log('bien', nombre); } catch (e) { mal++; console.log('MAL', nombre, '—', e.message); } }
const nueva = () => { const s = G.newGame('Test'); G.turnos = false; G.onEvent = null; return s; };

// ---- B: manías ----
t('B: cada bando activo recibe una manía que no le toca por su cuenta, distinta de las de los demás si se puede, y se guarda', () => {
  for (let k = 0; k < 20; k++) {
    const s = nueva(), q = s.senado; q.manias = null; q.bandos = D.BANDOS_ORDEN.slice(); for (const b of q.bandos) if (q.humor[b] === undefined) q.humor[b] = 50;
    const vistas = q.bandos.map(b => G.maniaDe(b, q));
    vistas.forEach((m, i) => { assert(D.MANIAS[m], m); assert(!(D.MANIAS[m].no || []).includes(q.bandos[i]), q.bandos[i] + ' ' + m); });
    assert.strictEqual(new Set(vistas).size, vistas.length, 'distintas: ' + vistas);
    assert.deepStrictEqual(q.bandos.map(b => G.maniaDe(b, q)), vistas, 'se guarda');
  }
  assert(Object.keys(D.MANIAS).length >= 10, 'unas 10 manías');
});
t('B: la manía se mira al cerrar la estación, con su motivo (impuestos altos enfadan a quien los odia; las obras alegran a quien las quiere)', () => {
  const s = nueva(), q = s.senado; s.t = 5; q.manias = { ter: 'impuestos', mer: 'obras', mil: 'arcas' }; for (const id of G.myCities()) s.cities[id].imp = 'alto';
  q.actos = { granja: 1 }; s.res.denarios = 0; s.alm.denarios = 0;
  const l = G.miradaCiudad(s, q), de = (b, re) => (l.find(x => x.b === b && re.test(x.t)) || {}).d, d = D.SENADO.mania.d;
  assert.strictEqual(de('ter', /no soportan/), -d, JSON.stringify(l)); assert.strictEqual(de('mer', /Obras nuevas/), d, JSON.stringify(l)); assert.strictEqual(de('mil', /vacías/), -d, JSON.stringify(l));
  q.actos = {}; assert.strictEqual((G.miradaCiudad(s, q).find(x => x.b === 'mer' && /Ninguna obra/.test(x.t)) || {}).d, -d, 'sin obras, se quejan');
});
t('B: con un ejército enemigo marchando contra tu ciudad, a quien tiene la manía «patria» le baja el humor', () => {
  const s = nueva(), q = s.senado; s.t = 5; q.manias = { ter: 'patria', mer: 'juegos', mil: 'gloria' };
  const en = Object.keys(s.cities).find(id => s.cities[id].owner !== 'roma');
  s.marches.push({ owner: s.cities[en].owner, from: en, to: 'roma', units: { hastati: 10 }, eta: 99 });
  const x = G.miradaCiudad(s, q).find(y => y.b === 'ter' && /enemigo/.test(y.t)); assert(x && x.d < 0, 'se quejan');
});
t('B: la pantalla de bandos trae la manía en texto', () => {
  const s = nueva(), q = s.senado; q.manias = { ter: 'paz', mer: 'impuestos', mil: 'obras' };
  const sb = G.senadoBandos(); assert.strictEqual(sb.bandos.find(b => b.id === 'ter').mania, D.MANIAS.paz.n); assert.strictEqual(sb.bandos.find(b => b.id === 'mer').mania, D.MANIAS.impuestos.n);
});

// ---- C: poder que rinde ----
t('C: al empezar, tu casa tiene voz (neutra); con los bandos de tu lado es fuerte o dominante; con media sala en contra, acorralada', () => {
  const s = nueva(), q = s.senado; q.humor = { ter: 50, mer: 50, mil: 50 }; G.escanos(true);
  assert.strictEqual(G.poderFamilia().id, 'voz', JSON.stringify(G.poderFamilia()));
  const P = D.SENADO.poder; q.humor = { ter: P.aliado, mer: 50, mil: 50 }; const f1 = G.poderFamilia(); assert(['fuerte', 'dominante', 'voz'].includes(f1.id) && f1.pct > 10, JSON.stringify(f1));
  q.humor = { ter: 80, mer: 80, mil: 80 }; assert.strictEqual(G.poderFamilia().id, 'dominante');
  q.humor = { ter: 20, mer: 20, mil: 50 }; const e = q.escanos; if ((e.ter + e.mer) * 2 >= G.senadoTotal().total) assert.strictEqual(G.poderFamilia().id, 'acorralada');
});
t('C: el poder mueve impuestos y saber (y la sala lo cuenta)', () => {
  const s = nueva(), q = s.senado; q.humor = { ter: 50, mer: 50, mil: 50 }; G.escanos(true);
  const i0 = G.prod().denarios, v0 = G.saberVel(true);
  q.humor = { ter: 90, mer: 90, mil: 90 }; const P = G.poderFamilia(); assert(P.imp > 1 && P.saber > 1 && P.mor > 0);
  assert(G.prod().denarios > i0, 'más impuestos'); assert(G.saberVel(true) > v0, 'saber más rápido');
  q.humor = { ter: 5, mer: 5, mil: 5 }; assert(G.prod().denarios < i0, 'acorralada: menos');
  assert.strictEqual(G.senadoBandos().poder.id, 'acorralada');
});

// ---- G: saber que gobierna ----
const hecho = (s, ids) => { for (const id of ids) s.inv.hechas[id] = 0; s.inv.rev = (s.inv.rev || 0) + 1; };
t('G: tres saberes de oficio gobiernan: abaratan tratos y juegos del Senado o suavizan las peticiones fallidas, con su fuente', () => {
  const con = Object.values(D.INVEST).filter(x => x.ef.senado || x.ef.peticionNo); assert(con.length >= 2 && con.length <= 3, con.map(x => x.id));
  for (const x of con) { assert.strictEqual(x.rama, 'of', x.id); assert(/RC1-G/.test(x.fuente), x.id + ' sin fuente'); }
  const s = nueva(), p0 = G.senadoTotal().pagoVoto; hecho(s, ['apio', 'acoger']); assert(G.senadoTotal().pagoVoto < p0, 'voto más barato');
});
t('G: con «Fasti y ley escrita», una petición fallida resta menos', () => {
  const corre = conFasti => { const s = nueva(), q = s.senado; D.SENADO.mirada = null; q.humor = { ter: 50, mer: 50, mil: 50 }; if (conFasti) hecho(s, ['fasti']); q.pide = { ter: { id: 'granja', texto: 'Una granja' } }; q.actos = {}; q.turnoVista = -9; G.senadoEstacion(); return q.humor.ter; };
  const M0 = D.SENADO.mirada, MA = D.SENADO.mania; D.SENADO.mania = null;
  try { const a = corre(false), b = corre(true); assert(b > a, a + ' vs ' + b); } finally { D.SENADO.mirada = M0; D.SENADO.mania = MA; }
});

// ---- H: edicto de concordia ----
t('H: el edicto de concordia cuesta denarios cada mes y, al cerrar la estación, calma al bando más enfadado', () => {
  const s = nueva(), q = s.senado; s.t = 5; q.humor = { ter: 60, mer: 20, mil: 55 }; q.manias = { ter: 'juegos', mer: 'juegos', mil: 'juegos' };
  const d0 = G.prod().denarios; assert(G.setEdicto('roma', 'concordia').ok); assert.strictEqual(Math.round(d0 - G.prod().denarios), D.EDICTOS.concordia.paga);
  const x = G.miradaCiudad(s, q).find(y => /concordia/.test(y.t)); assert(x && x.b === 'mer' && x.d === D.EDICTOS.concordia.humor, JSON.stringify(x));
  assert(D.EDICTOS.concordia.d && Object.keys(D.EDICTOS).length === 4, 'cuatro edictos');
});

// ---- A: fama de Roma ----
const dueno = (s, ids) => { for (const id of ids) s.cities[id].owner = 'roma'; };
t('A: la fama empieza en el nivel 1 y sube con ciudades y victorias', () => {
  const s = nueva(); assert.strictEqual(G.famaRoma().i, 1, JSON.stringify(G.famaRoma()));
  s.fama = { vic: 30, nivel: 1 }; assert.strictEqual(G.famaRoma().i, D.FAMA.length);
  s.fama = { vic: 0, nivel: 1 }; for (let k = 0; k < 5; k++) G.senadoVictoria({ to: 'roma' }); assert.strictEqual(s.fama.vic, 5); assert(G.famaRoma().i >= 2);
});
t('A: más fama, más paga, más edictos y más tribunos; y al cerrar la estación cada bando pierde humor', () => {
  const s = nueva(), q = s.senado; s.t = 5; const m0 = G.mantenimiento().tropas;
  s.fama = { vic: 40, nivel: 1 }; const F = G.famaRoma(); assert(F.paga > 1 && F.trib > 0 && F.humor < 0 && F.edictos > D.FAMA[0].edictos);
  assert(m0 === 0 || G.mantenimiento().tropas > m0, 'paga sube');
  const l = G.miradaCiudad(s, q).filter(x => /cada familia quiere más/.test(x.t)); assert.strictEqual(l.length, q.bandos.length, JSON.stringify(l));
  q.turnoVista = -9; G.senadoEstacion(); assert(s.log.some(x => /Fama de Roma/.test(x.x)), 'se anuncia al subir'); assert.strictEqual(s.fama.nivel, F.i);
});
t('A: con poca fama no caben más edictos que los que da su nivel', () => {
  const s = nueva(); s.t = 5; dueno(s, ['tarentum', 'agrigentum', 'syracusae']); s.fama = { vic: 0, nivel: 1 };
  const tope = G.famaRoma().edictos, mis = G.myCities(); let ok = 0;
  for (const id of mis) if (G.setEdicto(id, 'pan').ok && s.cities[id].ed) ok++;
  assert.strictEqual(ok, Math.min(tope, mis.length)); const libre = mis.find(id => !s.cities[id].ed); if (libre) assert(/edictos a la vez/.test(G.setEdicto(libre, 'feria').motivo));
});

// ---- F: crisis con aviso ----
const peligro = (s, b) => { const q = s.senado; s.t = 200; s.fama = { vic: 40, nivel: 6 }; q.bandos = Array.from(new Set(q.bandos.concat([b]))); for (const x of q.bandos) { q.humor[x] = 60; q.escanos[x] = 3; } q.humor[b] = 10; q.escanos[b] = 20; q.familia = 3; q.manias = {}; for (const x of q.bandos) q.manias[x] = 'juegos'; };
const estacion = (s, b) => { const q = s.senado; if (b) { for (const x of q.bandos) q.escanos[x] = 3; q.escanos[b] = 20; q.familia = 3; } q.turnoVista = -9; G.senadoEstacion(); };   // la sala recalcula los escaños: se vuelven a poner
t('F: sin fama alta, o en los primeros años, no hay peligro', () => {
  const s = nueva(); peligro(s, 'mil'); s.fama = { vic: 0, nivel: 1 }; assert.strictEqual(G.civilPeligro(), null);
  peligro(s, 'mil'); s.t = 10; assert.strictEqual(G.civilPeligro(), null, 'protección al empezar');
  peligro(s, 'mil'); assert.strictEqual(G.civilPeligro(), 'mil');
});
t('F: primero un aviso; si se calman, se acaba; si siguen un año, estalla la lucha por Roma y se decide', () => {
  const s = nueva(); peligro(s, 'mil'); for (const id of G.myCities()) s.cities[id].units = { hastati: 1000 };
  estacion(s); assert.strictEqual(G.civilEstado().fase, 'aviso'); assert(s.log.some(x => x.x.includes(D.CRISIS.mil.n) && /un año/.test(x.x))); assert(!s.log.some(x => /guerra civil/i.test(x.x)), 'H1: ya no se habla de guerra civil');
  s.senado.humor.mil = 70; estacion(s); assert.strictEqual(G.civilEstado(), null, 'se calman');
  peligro(s, 'mil'); estacion(s); s.t += D.CIVIL.aviso; s.senado.humor.mil = 10; estacion(s, 'mil');
  const c = G.civilEstado(); assert(c && c.fase === 'lucha' && c.bando === 'mil', JSON.stringify(c));
  assert(s.cities.roma.units.hastati < 1000, 'desertan');
  s.res.denarios = 99999; assert(G.civilDecide('pactar').ok); assert.strictEqual(G.civilEstado(), null); assert(s.senado.humor.mil >= 50);
  assert.strictEqual(G.civilPeligro(), null, 'tras la guerra, años de protección');
});
t('F: aplastar cuesta más hombres, pero los demás bandos respiran', () => {
  const s = nueva(); peligro(s, 'ter'); for (const id of G.myCities()) s.cities[id].units = { hastati: 1000 };
  estacion(s); s.t += D.CIVIL.aviso; s.senado.humor.ter = 10; estacion(s, 'ter'); const h0 = s.cities.roma.units.hastati, m0 = s.senado.humor.mer;
  assert(G.civilDecide('aplastar').ok); assert(s.cities.roma.units.hastati < h0); assert(s.senado.humor.mer > m0);
});
t('F: los provinciales no luchan por Roma: se separan con ciudades de fuera de Italia', () => {
  const s = nueva(); dueno(s, ['syracusae', 'agrigentum', 'lilybaeum'].filter(id => s.cities[id])); peligro(s, 'pro'); const n0 = G.myCities().length;
  estacion(s); s.t += D.CIVIL.aviso; s.senado.humor.pro = 10; estacion(s, 'pro');
  assert.strictEqual(G.civilEstado(), null); assert(G.myCities().length < n0 && G.myCities().length >= n0 - D.CIVIL.ciudades, n0 + ' -> ' + G.myCities().length);
  assert(s.log.some(x => /se separa de Roma/.test(x.x)) && s.log.some(x => x.x.includes(D.CRISIS.pro.n)));
});
t('H1: cada bando tiene su crisis de la época, con aviso, salida y lo que pasó de verdad (280–146 a.C.)', () => {
  assert.deepStrictEqual(Object.keys(D.CRISIS).sort(), D.BANDOS_ORDEN.slice().sort());
  for (const b in D.CRISIS) { const K = D.CRISIS[b]; assert.strictEqual(!!(K.pactar && K.aplastar && K.va), !D.CIVIL.secesion.includes(b), b + ': salidas');
    const anios = (K.real.match(/(?<![.\d])\b\d{3}\b/g) || []).map(Number); assert(anios.length && anios.every(a => a <= 287 && a >= 146), b + ': ' + anios); }
});
t('H1: una partida guardada en plena guerra civil de antes se abre y se decide', () => {
  const mem = {}; global.localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
  for (const [fase, que] of [['aviso'], ['lucha', 'pactar'], ['lucha', 'aplastar']]) for (const b of ['ter', 'mer', 'mil', 'sac', 'pue']) {
    const s = nueva(); peligro(s, b); for (const id of G.myCities()) s.cities[id].units = { hastati: 1000 };
    s.civil = { fase, bando: b, mes: 195, paz: 0 }; s.log.push({ t: 195, x: '⚔️ ¡Guerra civil! Los Fabios se alzan y luchan por Roma.', k: 'bad' }); s.res.denarios = 99999; mem['aqvila-save-v1'] = JSON.stringify(s);
    assert(G.load(), 'carga'); const c = G.civilEstado(); assert(c && c.fase === fase && c.crisis === D.CRISIS[b] && c.fam, b);
    if (que) { assert(G.civilDecide(que).ok); assert.strictEqual(G.civilEstado(), null); }
  }
  delete global.localStorage;
});
t('H1: las crisis son de Roma: en una polis griega no saltan', () => {
  const s = G.newGame('T', 'italia', { polis: 'esparta' }); peligro(s, 'mil'); assert.strictEqual(G.civilPeligro(), null);
});

console.log(mal ? 'FALLOS: ' + mal : 'RC1: ' + n + ' comprobaciones bien'); process.exit(mal ? 1 : 0);
