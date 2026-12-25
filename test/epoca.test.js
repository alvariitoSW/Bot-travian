/* AQVILA — décadas: decisiones y grandes obras de 240–151 a.C. (D.DECISIONES, D.GRANDES_OBRAS). node test/epoca.test.js */
const assert = require('assert');
const store = {}; globalThis.localStorage = { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
const D = require('../js/data.js'), G = require('../js/game.js');
let n = 0; const t = (x, f) => { f(); n++; console.log('bien ' + x); };
const L = Object.values(D.DECISIONES), O = D.GRANDES_OBRAS;
const en = (y, oro) => { const s = G.newGame('Épocas'); G.onEvent = () => {}; s.t = (280 - y) * 12 + 1; s.res.denarios = oro === undefined ? 2000 : oro; s.alm.denarios = 0; s.res.materiales = 5000; s.pending = []; s.marches = []; G.migrarSenado(s); return s; };
const pasa = s => { s.t += D.TURNO_MESES; s.senado.votacion = null; G.senadoEstacion(); s.senado.votacion = null; };
const abre = (y, oro) => { const s = en(y, oro); G.senadoEstacion(); return s; };
const solo = (s, id) => { G.epocaActiva(); s.epoca = { hechas: {}, activa: null, obra: null, obras: {}, rentas: [], ult: -99 }; for (const d of L) if (d.id !== id) s.epoca.hechas[d.id] = 0; };

t('cada decisión tiene fuente, salida gratis si no decides y efectos que existen; ninguna fuera de 240–146', () => {
  for (const d of L) {
    assert(d.fuente && d.real && ['historico', 'probable'].includes(d.dictamen), d.id); assert(d.anios[0] <= 240 && d.anios[1] >= 146 && d.anios[0] >= d.anios[1], d.id);
    const g = d.op[d.sin].efecto; assert(!g.paga && !g.obra, d.id + ': lo que sale solo no cuesta dinero'); assert(d.op.length >= 2 && d.op.length <= 3);
    for (const o of d.op) for (const k in o.efecto) assert(['paga', 'gana', 'pueblo', 'senado', 'humor', 'hombres', 'gente', 'renta', 'obra', 'min', 'niega'].includes(k), d.id + ' ' + k);
    for (const o of d.op) { for (const b in o.efecto.humor || {}) assert(D.BANDOS[b], b); for (const u in o.efecto.hombres || {}) assert(D.UNITS[u], u); if (o.efecto.obra) assert(O[o.efecto.obra], o.efecto.obra); }
  }
});
t('antes de 240 no sale ninguna; en 240 sale la primera, con su precio fijo, y elegir la cierra', () => {
  let s = abre(250); assert(!G.epocaActiva()); s = abre(240); let a = G.epocaActiva(); assert.strictEqual(a.d.id, 'teatro-andronico'); assert.strictEqual(a.op[0].paga, 300, 'el 15 % de 2000');
  const p0 = s.favor.pueblo; assert(G.epocaDecide(0).ok); assert.strictEqual(Math.round(G.reserva('denarios')), 1700); assert(s.favor.pueblo > p0); assert(!G.epocaActiva()); assert(!G.epocaDecide(0).ok, 'no se decide dos veces');
  pasa(s); assert(!G.epocaActiva(), 'un año de respiro'); 
});
t('sin dinero la opción cara no se puede; si no decides, al acabar el plazo sale la gratis', () => {
  const s = abre(240, 20), a = G.epocaActiva(); assert(!a.op[0].puede && a.op[1].puede); assert(!G.epocaDecide(0).ok); assert(G.epocaActiva());
  for (let i = 0; i < D.EPOCA.plazo; i++) pasa(s); assert.strictEqual(s.epoca.hechas['teatro-andronico'], 1); assert(G.reserva('denarios') >= 0);
});
t('la gran obra se lleva la mitad de lo que entra, se para sin dinero, y al acabar da su ventaja para siempre', () => {
  const s = en(220); solo(s, 'circo-flaminio'); G.senadoEstacion(); assert.strictEqual(G.epocaActiva().d.id, 'circo-flaminio'); const c = s.cities.roma, f0 = G.felicidad(c); assert(G.epocaDecide(0).ok); assert.strictEqual(G.granObras().va.id, 'circo');
  s.res.denarios = 0; s.res.materiales = 0; s.alm.materiales = 0; pasa(s); assert(G.granObras().va.parada && G.granObras().va.quedan === O.circo.est);
  G.granObraPausa(); s.res.denarios = 9000; s.res.materiales = 9000; { const q = G.granObras().va.quedan, dn = s.res.denarios; pasa(s); assert(G.granObras().va.quedan === q && s.res.denarios >= dn, 'parada por ti, no cobra'); } G.granObraPausa();
  for (let i = 0; i < O.circo.est; i++) { s.res.denarios = 9000; s.res.materiales = 9000; pasa(s); }
  assert.deepStrictEqual(G.granObras().hechas, ['circo']); assert.strictEqual(G.epocaBono('fel', 0), O.circo.bono.fel); assert(G.felicidadMotivos(c).motivos.some(m => /Saberes/.test(m.t)) && f0 >= 0);
});
t('la obra rechazada se puede empezar después; dos a la vez no: la segunda espera', () => {
  const s = en(178); solo(s, 'nada'); assert(G.granObras().libres.includes('circo') && !G.granObras().libres.includes('teatro')); assert(G.granObra('circo').ok && G.granObra('puente').ok); assert.strictEqual(G.granObras().cola[0], 'puente'); assert(!G.granObra('puente').ok);
  s.epoca.obra.n = O.circo.est - 1; s.res.denarios = 9000; s.res.materiales = 9000; pasa(s); assert.strictEqual(G.granObras().va.id, 'puente');
});
t('cada gran obra mueve de verdad lo que promete', () => {
  const s = en(170); solo(s, 'nada'); const c = s.cities.roma; c.b.granja = 3; c.b.foro = 3;
  const mide = () => ({ fel: G.bonoSum('fel'), oroCom: G.prod().pc.roma.comercio, impuestos: G.prod().pc.roma.impuestos, grano: G.prod().pc.roma.cosecha.grano, crece: G.bonoMul('crece'), instr: -G.instrMul(c, 'hastati') });
  for (const id in O) { s.epoca.obras = {}; const a = mide(); s.epoca.obras = { [id]: 170 }; const b = mide(); for (const k in O[id].bono) assert(b[k] > a[k], id + ' ' + k + ' ' + a[k] + ' ' + b[k]); }
});
t('la peste quita vecinos, los cautivos traen soldados y la flota de Iliria da dinero cada mes', () => {
  let s = en(174); solo(s, 'peste'); G.senadoEstacion(); const p = s.cities.roma.pop; G.epocaDecide(1); assert(Math.abs(s.cities.roma.pop - p * 0.92) < 1e-6);
  s = en(216); solo(s, 'cautivos'); G.senadoEstacion(); const h = s.cities.roma.units.hastati || 0; G.epocaDecide(0); assert.strictEqual(s.cities.roma.units.hastati, h + 120);
  s = en(229); solo(s, 'teuta'); G.senadoEstacion(); G.epocaDecide(0); assert.strictEqual(s.epoca.rentas.length, 1); s.t += 60; G.senadoMensual(); assert.strictEqual(s.epoca.rentas.length, 0, 'se acaba a los cuatro años');
});
t('una obra no se ofrece antes de su debate, y el teatro derribado no vuelve; los cautivos nunca salen casi gratis', () => {
  let s = en(153); solo(s, 'teatro-piedra'); assert(!G.granObras().libres.includes('teatro'), 'aún se va a debatir'); G.senadoEstacion(); assert.strictEqual(G.epocaActiva().d.id, 'teatro-piedra'); G.epocaDecide(1); assert(!G.granObras().libres.includes('teatro'));
  s = en(216, 0); solo(s, 'cautivos'); G.senadoEstacion(); assert.strictEqual(G.epocaActiva().op[0].paga, 600);
});
t('la decisión pendiente no tapa el aviso de un ejército que llega', () => {
  const s = en(216); solo(s, 'cautivos'); G.senadoEstacion(); s.marches = [{ id: 9, owner: 'cartago', from: null, fromXY: [0, 0], to: 'roma', units: { libios: 500 }, gen: null, t0: s.t, t1: G.finTurno(), label: null }];
  assert(G.consejo().some(l => /Cartago/.test(l.x)));
});
t('se guarda y se carga; una partida vieja no se rompe; en una polis no sale', () => {
  let s = abre(240); G.save(); assert(G.load()); assert.strictEqual(G.epocaActiva().d.id, 'teatro-andronico'); G.epocaDecide(1);
  s = en(200); delete s.epoca; assert.strictEqual(G.epocaBono('fel', 0), 0); G.senadoEstacion(); assert.strictEqual(G.epocaActiva().d.id, 'deuda-guerra');
  s = en(200); s.polis = Object.keys(D.POLIS)[0]; s.epoca = undefined; G.senadoEstacion(); assert(!G.epocaActiva() && !G.granObras());
});
console.log('Décadas: ' + n + ' comprobaciones bien');
