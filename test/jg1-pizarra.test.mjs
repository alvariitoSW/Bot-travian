// AQVILA — JG1: la pizarra del general (el plan como dato y el legado que lo juega). node test/jg1-pizarra.test.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert';
const require = createRequire(import.meta.url);
const D = require('../js/data.js'); const G = require('../js/game.js'); const Z = require('../js/simulador.js'); const P = require('../js/pizarra.js');
let n = 0, mal = 0;
function t(nombre, f) { try { f(); n++; console.log('bien', nombre); } catch (e) { mal++; console.log('MAL', nombre, '—', e.message); } }
const store = {}; global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
const EJ = { hastati: 600, principes: 600, triarii: 300, velites: 400, equites: 200 };
function conBatalla(unid) {
  const s = G.newGame('T'); G.onEvent = () => {}; s.cities.capua.owner = 'campanos'; s.cities.capua.units = { hoplitas: 700, milicia: 600, jinetes: 120 };
  s.cities.roma.units = Object.assign({}, unid || EJ); assert(G.send('roma', 'capua', Object.assign({}, unid || EJ), false));
  const m = s.marches.find(x => x.owner === 'roma'); s.marches.splice(s.marches.indexOf(m), 1); s.pending.push({ kind: 'attack', m }); return s;
}

t('fichas: cada tropa en 1–3 cuerpos, suman el ejército, caballería en las alas', () => {
  const f = P.fichasDe(EJ), suma = {}; for (const x of f) suma[x.t] = (suma[x.t] || 0) + x.n;
  assert.deepStrictEqual(suma, EJ); assert(f.every(x => x.nombre && [0, 1, 2].includes(x.ala)));
  assert(f.filter(x => x.t === 'equites').every(x => x.ala !== 1), 'jinetes en las alas'); assert(P.valido(P.nuevo(EJ), EJ));
});
t('mover y ordenar: cambian el plan; lo raro se rechaza', () => {
  const p = P.nuevo(EJ); assert.strictEqual(P.mover(p, 'equites-1', 2), ''); assert.strictEqual(p.fichas.find(x => x.id === 'equites-1').ala, 2);
  assert.strictEqual(P.ordenar(p, 2, 'flanquear'), ''); assert.strictEqual(p.ordenes[2], 'flanquear'); assert.notStrictEqual(P.ordenar(p, 2, 'bailar'), '');
  assert.strictEqual(P.siCae(p, 'cargar'), ''); assert.notStrictEqual(P.mover(p, 'nadie', 1), ''); assert(p.tocado);
});
t('el plan vive en la batalla pendiente, se guarda y sobrevive a recargar', () => {
  const s = conBatalla(); const p = G.planPendiente(); assert(p && P.valido(p, G.tropasPlan()));
  for (const f of p.fichas) if (f.t === 'equites') P.mover(p, f.id, 2); P.ordenar(p, 2, 'flanquear');
  assert(G.guardarPlan(p).ok); G.state = null; assert(G.load());
  const q = G.planPendiente(); assert.strictEqual(q.ordenes[2], 'flanquear'); assert(q.fichas.filter(f => f.t === 'equites').every(f => f.ala === 2));
  assert.strictEqual(G.guardarPlan({ v: 1, fichas: [], ordenes: [] }).ok, false, 'un plan que no casa no se guarda');
});
t('migración: un plan roto se quita al cargar; la batalla sigue', () => {
  const s = conBatalla(); s.pending[0].plan = { v: 99 }; G.save(); G.state = null; assert(G.load());
  assert.strictEqual(G.state.pending.length, 1); assert.strictEqual(G.state.pending[0].plan, undefined);
});
t('aplicar: la caballería del ala derecha forma a la derecha y su ala lleva la orden', () => {
  conBatalla(); const p = G.planPendiente(); for (const f of p.fichas) P.mover(p, f.id, f.t === 'equites' ? 2 : 1); P.ordenar(p, 2, 'flanquear'); P.ordenar(p, 0, 'aguantar');
  const info = G.battleInfo(G.state.pending[0]), S = G.estadoGuerra(info, null, 1, p);
  const mios = S.man.filter(u => u.lado === 0), cab = mios.filter(u => u.tropa === 'equites'), inf = mios.filter(u => u.tropa !== 'equites');
  assert(cab.length && cab.every(u => u.ala === 2)); assert(cab.every(u => inf.every(v => u.x > v.x)), 'los jinetes, a la derecha de todos');
  assert.deepStrictEqual(S.planes[0].slice(), ['aguantar', 'avanzar', 'envolver']);
  for (let i = 0; i < mios.length; i++) for (let j = i + 1; j < mios.length; j++) { const a = mios[i], b = mios[j]; if (Math.abs(a.y - b.y) < 3) assert(Math.abs(a.x - b.x) >= (Z.frente(a) + Z.frente(b)) / 2 - 0.5, 'sin solaparse: ' + a.nom + ' y ' + b.nom); }
});
t('C2: «Que la resuelva el legado» aplica bajas a la campaña; mismo plan y semilla, mismo resultado', () => {
  const corre = () => { conBatalla(); const p = G.planPendiente(); for (const f of p.fichas) if (f.t === 'equites') P.mover(p, f.id, 2); P.ordenar(p, 2, 'flanquear'); P.siCae(p, 'cargar'); G.guardarPlan(p); const r = G.resolverConPlan(); return { r, quedan: G.state.pending.length }; };
  const a = corre(), b = corre();
  assert.strictEqual(a.quedan, 0, 'la batalla ya no está pendiente'); assert(typeof a.r.out.win === 'boolean');
  assert(a.r.res.dead[0] + a.r.res.dead[1] > 0, 'hay bajas');
  assert.deepStrictEqual(a.r.res.lost, b.r.res.lost); assert.strictEqual(a.r.res.winner, b.r.res.winner);
});
t('el plan cambia la batalla: otra orden, otro resultado', () => {
  const corre = k => { conBatalla(); const p = G.planPendiente(); P.ordenar(p, 0, k); P.ordenar(p, 1, k); P.ordenar(p, 2, k); G.guardarPlan(p); return JSON.stringify(G.resolverConPlan().res.lost); };
  assert.notStrictEqual(corre('avanzar'), corre('reserva'));
});
t('si cae un flanco: «Retirada a tiempo» acaba la batalla al caer un ala', () => {
  conBatalla({ hastati: 200, principes: 200, triarii: 100, velites: 100, equites: 60 }); G.state.cities.capua.units = { hoplitas: 900, milicia: 600, jinetes: 300 };
  const info = G.battleInfo(G.state.pending[0]), p = G.planPendiente(); P.siCae(p, 'retirarse');
  const S = P.jugar(G.estadoGuerra(info, null, 1, p), p);
  assert.strictEqual(S.fase, 'fin'); if (S.pizarra.hecho) assert(S.pizarra.caida >= 0 && S.resultado);
});
t('el plan viaja en la copia de la partida (exportar e importar)', () => {
  conBatalla(); const p = G.planPendiente(); P.ordenar(p, 1, 'cargar'); G.guardarPlan(p); const txt = G.exportar();
  G.newGame('Otra'); G.save(); assert(G.importar(txt).ok); assert.strictEqual(G.planPendiente().ordenes[1], 'cargar');
});
console.log(mal ? 'JG1: ' + mal + ' MAL de ' + (n + mal) : 'JG1: todo bien (' + n + ')'); if (mal) process.exit(1);
// paso 4: pasar la partida con un código
const Pasar = require('../js/pasar.js');
{
  conBatalla(); const p = G.planPendiente(); P.ordenar(p, 2, 'flanquear'); G.guardarPlan(p); const txt = G.exportar();
  const c = await Pasar.codigo(txt); let ok = true;
  try {
    assert(c.startsWith('AQV1-') && c.length < txt.length / 3, 'comprimido: ' + c.length + ' de ' + txt.length);
    assert.strictEqual(await Pasar.leer(' ' + Pasar.trozos(c, 50) + '\n'), txt, 'con saltos de línea se lee igual');
    G.newGame('Otra'); G.save(); assert(G.importar(await Pasar.leer(c)).ok); assert.strictEqual(G.planPendiente().ordenes[2], 'flanquear');
    for (const malo of ['', 'hola', 'AQV1-$$$', c.slice(0, c.length / 2)]) await assert.rejects(Pasar.leer(malo), Error);
  } catch (e) { ok = false; console.log('MAL código —', e.message); process.exitCode = 1; }
  if (ok) console.log('bien C4: el código lleva la partida con el plan a otro aparato (' + c.length + ' letras)');
}
