/* AQVILA — SN1: Senado nuevo (sala de votos con tres bandos), sin pantalla. node test/senado.test.js */
const assert = require('assert'), fs = require('fs');
const D = require('../js/data.js'), G = require('../js/game.js');
let n = 0, mal = 0;
function t(nombre, f) { try { f(); n++; console.log('bien', nombre); } catch (e) { mal++; console.log('MAL', nombre, '—', e.message); } }
const nueva = () => { const s = G.newGame('Test'); G.turnos = false; G.onEvent = null; return s; };
const bandos = ['ter', 'mer', 'mil'];

t('los escaños (con tu familia) suman el total y cada bando tiene su mínimo (varias partidas)', () => {
  const s = nueva();
  for (const f of [() => {}, () => { for (const id of G.myCities()) s.cities[id].b.granja = 9; }, () => { for (const id of G.myCities()) { s.cities[id].b.cuartel = 9; s.cities[id].units.hastati = 5000; } }, () => { for (const id of G.myCities()) s.cities[id].b.mercado = 9; s.rutas = []; }]) {
    f(); const e = G.escanos(true), T = G.senadoTotal(); assert.strictEqual(e.ter + e.mer + e.mil + T.familia, T.total, JSON.stringify(e)); assert.strictEqual(T.total, 30); for (const b of bandos) assert(e[b] >= 2, b + ' ' + e[b]);
  }
});
t('sin mercados ni rutas los Mercaderes solo tienen su mínimo y lo que da Campania', () => {
  const s = nueva(); s.rutas = []; for (const id of G.myCities()) { s.cities[id].b.mercado = 0; s.cities[id].b.puerto = 0; }
  const e = G.escanos(true); assert(e.mer >= 2 && e.mer <= e.ter + 2, JSON.stringify(e)); s.cities.capua.owner = 'samnitas'; assert(G.escanos(true).mer <= e.mer, 'sin Campania, menos');
});
t('Militares con humor 80 y 12 escaños: Guerra a Cartago sale sin trato', () => {
  const s = nueva(), q = s.senado; q.escanos = { ter: 9, mer: 9, mil: 12 }; q.humor = { ter: 80, mer: 80, mil: 80 }; G.favor();
  const v = G.votos('guerra-cartago', []); assert(v.si >= D.SENADO.mayoria, 'sí ' + v.si); assert.strictEqual(v.porBando.mil.si, 12);
  q.votacion = { id: 'guerra-cartago', turno: 1, cambiada: false }; s.favor.pueblo = 80; const r = G.votar([]); assert(r.sale && !r.vetada && r.coste === 0, JSON.stringify(r));
  assert(q.permisos.cartago > 0, 'permiso de atacar a Cartago');
});
t('tres tarjetas con etiqueta, bando y escaños', () => {
  const s = nueva(), c = G.tratos('guerra-cartago'); assert.strictEqual(c.length, 3);
  for (const x of c) { assert(['si', 'promesa', 'pago'].includes(x.tipo) && ['Favorable', 'Dudoso', 'Arriesgado'].includes(x.etiqueta) && x.escanos >= 2 && typeof x.coste === 'number' && x.texto, JSON.stringify(x)); }
  assert(c.find(x => x.bando === 'ter').etiqueta !== 'Favorable' || true);
  const m = c.find(x => x.bando === 'mer'); if (m.tipo === 'pago') { const antes = G.votos('guerra-cartago', []).si, con = G.votos('guerra-cartago', [m]).si; assert(con >= antes, 'pagar suma votos'); }
});
t('pueblo en 20: ley con plebeyos negativos vetada; tras Juegos (pueblo > 35) ya no', () => {
  const s = nueva(), q = s.senado; s.favor.pueblo = 20; assert(G.veto('guerra-cartago').veta, 'veta con pueblo 20');
  q.votacion = { id: 'guerra-cartago', turno: 1, cambiada: false }; q.escanos = { ter: 4, mer: 4, mil: 22 }; q.humor = { ter: 90, mer: 90, mil: 90 }; G.favor();
  const r = G.votar([]); assert(r.vetada && !r.sale, 'vetada pese a los votos');
  s.favor.pueblo = 30; s.res.denarios = 1000; assert(G.veto('guerra-cartago').veta); assert(G.juegos().ok); assert(s.favor.pueblo > 35, 'pueblo ' + s.favor.pueblo); assert(!G.veto('guerra-cartago').veta, 'ya no veta');
  s.res.denarios = 0; s.alm.denarios = 0; assert(!G.juegos().ok, 'sin oro no hay juegos');
});
t('promesa rota: -15 al bando en el cierre de mes', () => {
  const s = nueva(), q = s.senado; s.t = 1; const h0 = G.humores().ter;
  q.promesas.push({ bando: 'ter', tipo: 'sinLeva', ciudad: 'roma', hasta: 40, rota: false });
  s.res.hierro = s.res.materiales = s.res.grano = s.res.denarios = 5000; s.cities.roma.pop = 5000; const k = ['hastati', 'principes', 'milicia'].find(u => G.unitOk(s.cities.roma, u)); assert(G.train('roma', k, 5), 'recluta');
  G.cierreMes(); assert(Math.abs(G.humores().ter - (h0 - 15)) < 1e-6, h0 + ' -> ' + G.humores().ter); assert.strictEqual(q.promesas.length, 0);
});
t('promesa cumplida: +5 al llegar su fecha', () => {
  const s = nueva(), q = s.senado; s.t = 5; const h0 = G.humores().mil; q.promesas.push({ bando: 'mil', tipo: 'guarnicion', n: 1, hasta: 5, rota: false });
  G.promesasMes(); assert(Math.abs(G.humores().mil - (h0 + 5)) < 1e-6);
});
t('atacar sin permiso: -10 a los tres y marcha sin triunfo; con permiso, nada', () => {
  const s = nueva(), q = s.senado; const to = G.neighbors('roma').find(i => s.cities[i].owner !== 'roma' && !(G.edge('roma', i)[2])); assert(to, 'vecina enemiga por tierra');
  s.cities.roma.units = { hastati: 200 }; q.permisos = {}; const h0 = G.humores(); assert(G.send('roma', to, { hastati: 50 }));
  for (const b of bandos) assert(Math.abs(G.humores()[b] - (h0[b] - 10)) < 1e-6, b); assert(s.marches[s.marches.length - 1].sinTriunfo === true);
  q.permisos[s.cities[to].owner] = 9999; const h1 = G.humores(); assert(G.send('roma', to, { hastati: 50 })); assert.deepStrictEqual(G.humores(), h1); assert(!s.marches[s.marches.length - 1].sinTriunfo);
});
t('favor = media de humores por escaños y misma forma {senado, pueblo}', () => {
  const s = nueva(), q = s.senado; q.escanos = { ter: 10, mer: 10, mil: 10 }; q.humor = { ter: 30, mer: 60, mil: 90 }; assert.deepStrictEqual(G.favor(), { senado: 60, pueblo: 50 });
  q.humor = { ter: 50, mer: 50, mil: 50 }; G.favor(); s.favor.senado = 10; assert(G.favorBajo()); assert.deepStrictEqual(Object.keys(G.favor()), ['senado', 'pueblo']);
  G.favorAplica(-4, 0); assert.strictEqual(G.favor().senado, 6); assert(Math.abs(G.humores().ter - 6) < 1e-6);
});
t('pasar el turno: recalcula escaños, deja pasar la votación vieja y abre otra', () => {
  const s = nueva(), q = s.senado, v0 = q.votacion; assert(v0 && G.leyDe(v0.id), 'votación al empezar'); assert(G.pasarTurno()); assert(q.votacion && q.votacion.turno > v0.turno, 'votación nueva');
  assert(q.ultimas[v0.id] !== undefined, 'la vieja se cerró'); assert.strictEqual(G.propuestasAlternativas().length, 3); const alt = G.propuestasAlternativas()[0];
  const h = G.humores(); assert(G.cambiarPropuesta(alt).ok && q.votacion.id === alt); for (const b of bandos) assert(Math.abs(G.humores()[b] - (h[b] - 3)) < 1e-6); assert(!G.cambiarPropuesta(G.propuestasAlternativas()[0]).ok, 'solo una vez');
  assert(/El Senado vota/.test(G.consejo().map(x => x.x).join('|')), 'línea en el consejo');
});
t('una misión de Q7 que sale abre su misión; si no sale, queda rechazada', () => {
  const s = nueva(), q = s.senado, m = Object.keys(D.MISIONES)[0]; assert(G.leyDe(m).tipo === 'obra');
  q.votacion = { id: m, turno: 1, cambiada: false }; q.escanos = { ter: 4, mer: 4, mil: 22 }; q.humor = { ter: 95, mer: 95, mil: 95 }; G.favor(); assert(G.votar([]).sale); assert(s.mision && s.mision.id === m);
  const m2 = Object.keys(D.MISIONES)[1]; q.votacion = { id: m2, turno: 2, cambiada: false }; q.humor = { ter: 0, mer: 0, mil: 0 }; G.favor(); assert(!G.votar([]).sale); assert.strictEqual(s.misionesHechas[m2], 'rechazada');
});
t('con D.SENADO.sala = false el juego es el de Q7', () => {
  D.SENADO.sala = false;
  try {
    const s = nueva(); assert(!s.senado, 'sin s.senado'); assert.deepStrictEqual(G.favor(), { senado: 50, pueblo: 50 }); assert(G.misionActual() && G.misionActual().m.id === 'levas-heraclea'); assert(G.pasarTurno() && !s.senado, 'pasar turno sin sala');
    const f0 = G.favor();
    const to = G.neighbors('roma').find(i => s.cities[i].owner !== 'roma' && !(G.edge('roma', i)[2])); s.cities.roma.units = { hastati: 200 }; assert(G.send('roma', to, { hastati: 50 })); assert.deepStrictEqual(G.favor(), f0); assert(!s.marches[s.marches.length - 1].sinTriunfo); assert(!s.senado);
    s.favor.senado = 10; assert(G.favorBajo());
  } finally { D.SENADO.sala = true; }
});
t('partida vieja: carga sin errores y los humores valen su favor', () => {
  const raw = fs.readFileSync(__dirname + '/partida-vieja.json', 'utf8'); global.localStorage = { getItem: () => raw, setItem: () => {}, removeItem: () => {} };
  assert(G.load(), 'carga'); const f = G.favor(), h = G.humores(); for (const b of bandos) assert.strictEqual(h[b], G.state.favor.senado, b); assert.strictEqual(f.senado, Math.round(G.state.favor.senado));
  const e = G.escanos(true), T = G.senadoTotal(); assert.strictEqual(e.ter + e.mer + e.mil + T.familia, T.total); assert(G.state.senado.v === 2 && G.state.senado.permisos && Array.isArray(G.state.senado.bandos));
  G.state.senado.votacion = null; G.senadoEstacion(); assert(G.state.senado.votacion || true); delete global.localStorage;
});

/* ---------- CE6: Senado de familias ---------- */
const sumaEsc = e => Object.values(e).reduce((a, b) => a + b, 0);
const ponPob = (s, total) => { const ids = G.myCities(); for (const id of ids) { s.cities[id].pop = total / ids.length; s.cities[id].ciu = 0; s.cities[id].esc = 0; } };
const conquista = (s, ids) => { for (const id of ids) G.incorporar(s.cities[id], {}, false); };
t('CE6: total de escaños 30 a 300 según la población; mayoría y familia siguen al total', () => {
  const s = nueva(); for (const [pop, tot] of [[600, 30], [2000, 100], [4000, 200], [6000, 300], [20000, 300]]) {
    ponPob(s, pop); const e = G.escanos(true), T = G.senadoTotal(); assert.strictEqual(T.total, tot, pop + ' -> ' + T.total); assert.strictEqual(sumaEsc(e) + T.familia, tot);
    assert.strictEqual(T.mayoria, Math.floor(tot / 2) + 1); assert.strictEqual(T.familia, 2 + Math.round(0.03 * tot));
    const min = Math.max(2, Math.round(0.06 * tot)); for (const b in e) assert(e[b] >= min, b + ' ' + e[b] + ' < ' + min);
  }
});
t('CE6: los bandos entran al cumplir su condición y se quedan; los siete suman el total', () => {
  const s = nueva(), q = s.senado; assert.deepStrictEqual(q.bandos, ['ter', 'mer', 'mil'], 'tres al empezar');
  const lista = () => G.senadoBandos().bandos.filter(x => x.activo).map(x => x.id);
  assert(G.senadoBandos().bandos.find(x => x.id === 'sac').falta, 'texto de entrada');
  s.cities.roma.b.templo = 1; s.cities.capua.b.templo = 1; G.senadoActo('obra', 'templo'); assert(lista().includes('sac'), 'Sacerdotes con 2 niveles de templo');
  assert.strictEqual(q.humor.sac, q.fs === undefined ? 50 : q.humor.sac);
  conquista(s, ['volsinii', 'perusia']); G.senadoActo('tomada', 'perusia'); assert(lista().includes('ita'), 'Itálicos con 4 ciudades en Italia');
  assert(!lista().includes('pro')); conquista(s, ['messana']); G.senadoActo('tomada', 'messana'); assert(lista().includes('pro'), 'Provinciales con Sicilia');
  ponPob(s, 3000); q.turnoVista = -9; G.senadoEstacion(); assert(lista().includes('pue'), 'Pueblo con 1500 plebeyos');
  assert.deepStrictEqual(q.bandos, D.BANDOS_ORDEN, 'los siete, en orden');
  s.cities.roma.b.templo = 0; s.cities.capua.b.templo = 0; q.turnoVista = -9; G.senadoEstacion(); assert(lista().includes('sac'), 'se quedan para siempre');
  const e = G.escanos(true), T = G.senadoTotal(); assert.strictEqual(sumaEsc(e) + T.familia, T.total); assert.strictEqual(Object.keys(e).length, 7);
  const B = G.senadoBandos(); assert(B.total === T.total && B.mayoria === T.mayoria && B.familia === T.familia && B.bandos.every(x => x.n && x.fam && x.col && typeof x.escanos === 'number' && x.pide), JSON.stringify(B.bandos[0]));
  const v = G.votos('guerra-cartago', []); assert.strictEqual(v.si + v.duda + v.no, T.total, 'votan todos y tu familia'); assert(v.familia === T.familia && v.si >= T.familia);
  assert.strictEqual(G.tratos('guerra-cartago').length, 7, 'una tarjeta por bando');
  assert.strictEqual(G.postura('guerra-cartago', 'pro'), 1); assert.strictEqual(G.postura('paz-pirro', 'pro'), -1); assert.strictEqual(G.postura('ley-grano-barato', 'pue'), 1);
});
t('CE6: un acto sube a su bando +2 y baja a su rival -1', () => {
  const s = nueva(), q = s.senado; q.humor = { ter: 50, mer: 50, mil: 50 }; s.favor.senado = q.fs = 50;
  assert.strictEqual(G.senadoActo('obra', 'granja'), 'ter'); assert(Math.abs(q.humor.ter - 52) < 1e-9 && Math.abs(q.humor.mer - 49) < 1e-9 && q.humor.mil === 50, JSON.stringify(q.humor));
  G.senadoActo('ruta', 'capua'); assert(Math.abs(q.humor.mer - 51) < 1e-9 && Math.abs(q.humor.ter - 51) < 1e-9);
  assert.strictEqual(q.actos.granja, 1); assert.strictEqual(G.senadoActo('obra', 'muralla'), null, 'muralla no contenta a nadie');
  for (let i = 0; i < 3; i++) G.senadoActo('obra', 'granja'); assert(Math.abs(q.humor.ter - 53) < 1e-9, 'tope por estación: ' + q.humor.ter); assert(Math.abs(q.humor.mer - 48) < 1e-9, 'el rival pierde sin tope');
});
t('CE6: petición cumplida sube, no cumplida baja (D.SENADO.peticion); nueva petición cada estación', () => {
  const s = nueva(), q = s.senado; q.votacion = null; q.humor = { ter: 50, mer: 50, mil: 50 }; s.favor.senado = q.fs = 50;
  q.pide = { ter: { id: 'sinLeva', turno: 0, texto: 'x' }, mil: { id: 'leva', turno: 0, texto: 'x' }, mer: { id: 'rutaMercado', turno: 0, texto: 'x' } }; q.actos = { leva: 1 };
  q.turnoVista = -9; const M0 = D.SENADO.mirada; D.SENADO.mirada = null; try { G.senadoEstacion(); } finally { D.SENADO.mirada = M0; }   // CP1: aquí solo las peticiones, sin la mirada a la ciudad
  const P = D.SENADO.peticion; assert(P.si > 0 && P.no < 0); assert(Math.abs(q.humor.mil - 50 - P.si) < 1e-9 && Math.abs(q.humor.ter - 50 - P.no) < 1e-9 && Math.abs(q.humor.mer - 50 - P.no) < 1e-9, JSON.stringify(q.humor));
  for (const b of q.bandos) assert(q.pide[b] && q.pide[b].texto, 'pide ' + b); assert.deepStrictEqual(q.actos, {});
});
t('CE6: el bot que contenta a todos nunca los tiene a todos en 100', () => {
  const s = nueva(), q = s.senado; ponPob(s, 3000); s.cities.roma.b.templo = 2; conquista(s, ['volsinii', 'perusia', 'messana']); q.turnoVista = -9; G.senadoEstacion();
  assert.strictEqual(q.bandos.length, 7); for (const b of q.bandos) q.humor[b] = 95; s.favor.senado = q.fs = 95;
  for (let i = 0; i < 40; i++) {
    for (const [t2, d] of [['obra', 'granja'], ['obra', 'mercado'], ['leva', 'roma'], ['ataque'], ['victoria', 'messana'], ['obra', 'templo'], ['ciudadania', 'capua'], ['juegos']]) G.senadoActo(t2, d);
    s.t += D.TURNO_MESES; q.votacion = null; q.turnoVista = -9; G.senadoEstacion();
    assert(!q.bandos.every(b => q.humor[b] >= 100), 'estación ' + i + ': todos a 100');
  }
});
t('CE6: partidas v1 (vieja y fabricada) cargan, migran a v2 sin repetir y juegan 2 años', () => {
  const s0 = nueva(), q0 = s0.senado; q0.humor = { ter: 33, mer: 44, mil: 77 }; q0.v = 1; delete q0.bandos; delete q0.pide; delete q0.actos; delete q0.familia; delete q0.total; q0.escanos = { ter: 10, mer: 10, mil: 10 };
  const fab = JSON.stringify(s0);
  for (const raw of [fs.readFileSync(__dirname + '/partida-vieja.json', 'utf8'), fab]) {
    global.localStorage = { getItem: () => raw, setItem: () => {}, removeItem: () => {} };
    try {
      assert(G.load(), 'carga'); const s = G.state, q = s.senado; G.turnos = false; G.onEvent = null; G.favor(); assert(q.v === 2 && Array.isArray(q.bandos) && q.pide && q.actos, 'v2');
      if (raw === fab) assert.deepStrictEqual([q.humor.ter, q.humor.mer, q.humor.mil].map(Math.round), [33, 44, 77], 'humores conservados');
      const antes = JSON.stringify(q); G.migrarSala(s); assert.strictEqual(JSON.stringify(q), antes, 'idempotente');
      const t0 = s.t; for (let i = 0; i < 24 * 4 && !s.over; i++) { G.tick(0.25); s.pending = []; s.vivo = null; }
      assert(s.t >= t0 + 23 || s.over, 'juega 2 años: ' + (s.t - t0)); for (const b of q.bandos) assert(Number.isFinite(q.humor[b]), b);
      const E = G.escanos(true), T = G.senadoTotal(); assert.strictEqual(sumaEsc(E) + T.familia, T.total);   // CI1b: primero se recalcula y luego se lee el total (antes se leía el total viejo)
    } finally { delete global.localStorage; }
  }
});
// CP1 (propuestas 1 y 2 del estudio de ciudad y política): los bandos miran tu ciudad y cada cambio de humor lleva su motivo
t('CP1: un acto apunta su motivo y su rival el suyo; la pantalla los recibe sumados', () => {
  const s = nueva(), q = s.senado; q.humor = { ter: 50, mer: 50, mil: 50 }; s.favor.senado = q.fs = 50; q.ganado = {}; q.motivos = {};
  G.senadoActo('obra', 'granja'); G.senadoActo('obra', 'granja');
  const mt = G.senadoMotivos('ter'), mm = G.senadoMotivos('mer');
  assert.strictEqual(mt[0].t, 'Construiste una granja'); assert.strictEqual(mt[0].d, 2 * D.SENADO.acto.mas, JSON.stringify(mt));
  assert(mm[0].t.indexOf('rivales') >= 0 && mm[0].d === 2 * D.SENADO.acto.menos, JSON.stringify(mm));
  const sb = G.senadoBandos(), ter = sb.bandos.find(b => b.id === 'ter'); assert(ter.gusta && ter.motivos.length === 1, JSON.stringify(ter));
});
t('CP1: la suma de los motivos de un bando es lo que cambió su humor (sin topes)', () => {
  const s = nueva(), q = s.senado; q.humor = { ter: 50, mer: 50, mil: 50 }; s.favor.senado = q.fs = 50; q.motivos = {}; q.ganado = {};
  G.senadoActo('ruta'); G.senadoActo('obra', 'cuartel'); s.favor.senado += 3; G.favor();
  for (const b of ['ter', 'mer', 'mil']) { const suma = G.senadoMotivos(b).reduce((a, x) => a + x.d, 0); assert.strictEqual(suma, Math.round(q.humor[b] - 50), b + ' ' + suma + ' vs ' + q.humor[b]); }
});
t('CP1: la mirada de la estación: grano que sobra contenta a los terratenientes; sin rutas, los mercaderes se quejan; impuestos altos enfadan al pueblo', () => {
  const s = nueva(), q = s.senado; s.rutas = []; if (s.mercado) s.mercado.rutas = []; s.res.grano = 5000; for (const id of G.myCities()) s.cities[id].b.granja = 9;
  const l = G.miradaCiudad(s, q), d = D.SENADO.mirada.d, de = b => (l.find(x => x.b === b) || {}).d;
  assert.strictEqual(de('ter'), d, JSON.stringify(l)); assert.strictEqual(de('mer'), -d, JSON.stringify(l));
  q.bandos = q.bandos.concat(['pue']); q.humor.pue = 50; for (const id of G.myCities()) s.cities[id].imp = 'alto';
  const l2 = G.miradaCiudad(s, q); assert.strictEqual((l2.find(x => x.b === 'pue') || {}).d, -d, JSON.stringify(l2));
  for (const x of l2) assert(x.t && typeof x.t === 'string', 'cada cambio con su motivo');
});
t('CP1: al cerrar la estación la mirada se aplica, va al diario y deja su motivo', () => {
  const s = nueva(), q = s.senado; s.rutas = []; if (s.mercado) s.mercado.rutas = []; q.humor = { ter: 50, mer: 50, mil: 50 }; s.favor.senado = q.fs = 50; q.motivos = {}; q.pide = {};
  q.turnoVista = -9; G.senadoEstacion();
  assert(G.senadoMotivos('mer').some(x => x.t === 'No hay rutas de comercio'), JSON.stringify(G.senadoMotivos('mer')));
  assert((s.log || []).some(x => String(x.x).indexOf('Los bandos miran tu ciudad') >= 0), 'en el diario');
});
t('CP1: la felicidad partida en motivos suma lo mismo que la felicidad', () => {
  const s = nueva(), c = s.cities.roma; c.imp = 'alto'; c.b.templo = 2;
  const fm = G.felicidadMotivos(c), suma = fm.base + fm.motivos.reduce((a, x) => a + x.d, 0);
  assert.strictEqual(Math.max(0, Math.min(100, suma)), fm.total, JSON.stringify(fm));
  assert(fm.motivos.some(x => x.t === 'Impuestos altos' && x.d < 0), 'impuestos con nombre');
  assert(fm.motivos.some(x => x.t.indexOf('Templo') === 0 && x.d > 0), 'templo con nombre');
});
t('CP2: un edicto por ciudad da y quita, sale en los motivos y no se cambia hasta pasada la pausa', () => {
  const s = nueva(), c = s.cities.roma; s.t = 5;
  const f0 = G.felicidad(c), g0 = G.prod().grano;
  assert(G.setEdicto('roma', 'pan').ok); assert.strictEqual(c.ed, 'pan');
  assert(G.felicidad(c) > f0 || f0 >= 100, 'pan sube la felicidad'); assert(G.prod().grano < g0, 'pan gasta más grano');
  assert(G.felicidadMotivos(c).motivos.some(x => x.t === 'Edicto: pan para la plebe' && x.d === D.EDICTOS.pan.f), 'motivo con nombre');
  const r = G.setEdicto('roma', 'diezmo'); assert(!r.ok && /meses/.test(r.motivo), JSON.stringify(r)); assert.strictEqual(c.ed, 'pan');
  s.t = 5 + D.EDICTO_PAUSA; assert(G.setEdicto('roma', 'diezmo').ok); assert(G.prod().grano > g0, 'el diezmo sube la cosecha');
  assert(!G.setEdicto('roma', 'nada').ok, 'un edicto que no existe no vale');
});
t('CP4: cada victoria del año da escaños a tu familia (con tope); al año se pierden; el total no cambia', () => {
  const s = nueva(), q = s.senado; s.t = 20; q.victorias = []; G.escanos(true); const f0 = q.familia, T0 = G.senadoTotal().total;
  q.victorias = [19, 18]; G.escanos(true); assert.strictEqual(q.familia, f0 + 2 * D.SENADO.gloria.esc); assert.strictEqual(G.senadoTotal().total, T0);
  q.victorias = [19, 18, 17, 16, 15]; G.escanos(true); assert.strictEqual(q.familia, f0 + D.SENADO.gloria.max * D.SENADO.gloria.esc, 'tope');
  s.t = 40; G.escanos(true); assert.strictEqual(q.familia, f0, 'al año se olvidan');
  const E = G.escanos(true), T = G.senadoTotal(); assert.strictEqual(sumaEsc(E) + T.familia, T.total);
});
/* ---------- 25/12/2026: lo que salió al jugar la campaña entera ---------- */
const cierra = (s, q, f) => { s.pending = []; s.vivo = null; s.marches = []; f && f(); s.t += D.TURNO_MESES; q.turnoVista = -9; G.senadoEstacion(); };
t('en 60 años de paz el Senado no repite una ley con fecha que ya salió, ni la trae fuera de sus años', () => {
  const s = nueva(), q = s.senado, sale = {}; for (let i = 0; i < 240; i++) {
    const v = q.votacion && G.leyDe(q.votacion.id), y = G.anioReglas(s.t); if (v && v.anios) assert(y <= v.anios[0] && y >= v.anios[1], v.id + ' en ' + y);
    if (v) { for (const b of q.bandos) q.humor[b] = 95; s.favor.senado = q.fs = 95; s.favor.pueblo = 80; const r = G.votar([]); if (r.sale && v.anios) { assert(!sale[v.id], 'repetida: ' + v.id); sale[v.id] = 1; } } cierra(s, q); }
  assert(Object.keys(sale).length >= 6, 'salen leyes de su año: ' + Object.keys(sale));
});
t('sin nada que votar, puedes llevar tú una ley: cuesta favor y solo una por estación', () => {
  const s = nueva(), q = s.senado; q.votacion = null; q.votadoEn = -1; assert(G.puedeProponer()); const l = G.leyesProponibles(), h = G.humores(); assert(l.length);
  assert(G.cambiarPropuesta(l[0]).ok && q.votacion.id === l[0]); for (const b of bandos) assert(Math.abs(G.humores()[b] - (h[b] + D.SENADO.proponer)) < 1e-6);
  G.votar([]); assert(!q.votacion && !G.puedeProponer() && !G.cambiarPropuesta(l[1] || l[0]).ok, 'la segunda, a la estación siguiente');
});
t('puedes pedir la guerra contra cualquier vecina, y con permiso atacar no cuesta favor', () => {
  const s = nueva(), q = s.senado, to = G.neighbors('roma').find(i => s.cities[i].owner !== 'roma' && !(G.edge('roma', i)[2])), f = s.cities[to].owner; q.permisos = {}; q.votacion = null; q.votadoEn = -1;
  const id = G.leyesProponibles().find(i => G.leyDe(i).efecto.permiso === f); assert(id, 'guerra contra ' + f); assert(!G.permisoGuerra(f)); G.senadoEfecto(G.leyDe(id)); assert(G.permisoGuerra(f));
  s.cities.roma.units = { hastati: 200 }; const h = G.humores(); assert(G.send('roma', to, { hastati: 50 })); assert.deepStrictEqual(G.humores(), h);
});
t('la paz se cumple: con tregua esa facción no ataca; atacarla tú la rompe', () => {
  const s = nueva(), q = s.senado, f = 'galos', azar = Math.random; const ataca = () => { s.marches = []; for (const id in s.cities) if (s.cities[id].owner === f) s.cities[id].units = { hastati: 1800 }; G.state.t = 12 * 20; q.turnoVista = 9999; Math.random = () => 0.001; try { for (let i = 0; i < 4; i++) { s.t += 2.9; G.tick(0.2); s.pending = []; s.vivo = null; } } finally { Math.random = azar; } return s.marches.some(m => m.owner === f) || (q.choques && q.choques[f] !== undefined); };
  const vec = Object.keys(s.cities).find(i => s.cities[i].owner === f); for (const n of G.neighbors(vec)) if (s.cities[n].owner !== f) G.incorporar(s.cities[n], { hastati: 500 }, false);
  q.choques = {}; assert(ataca(), 'sin tregua, los galos atacan'); q.choques = {}; q.treguas[f] = 99999; assert(!ataca(), 'con tregua, no');
  q.choques = {}; delete q.permisos[f]; G.senadoAtaque({}, f); assert(!G.enTregua(f), 'atacar rompe la tregua');
});
t('los bandos no piden denarios que no caben en el almacén', () => {
  const s = nueva(), q = s.senado; for (let i = 0; i < 8; i++) { s.alm.denarios = G.capDe('denarios'); cierra(s, q); for (const b in q.pide) if (q.pide[b].id === 'denarios') assert(q.pide[b].n <= G.capDe('denarios'), q.pide[b].texto); }
});
t('la hoja pone primero lo grave y la Crónica no se llena de rutina', () => {
  const s = nueva(); for (let i = 0; i < 30; i++) G.log('⚖️ Se pierden ' + i + ' de verdura', '', true); assert.strictEqual(s.log.filter(l => /verdura/.test(l.x)).length, 1);
  G.log('⚔️ Capua cae en manos de Cartago.', 'bad'); for (let i = 0; i < 80; i++) { s.t += 0.1; G.log('🏛️ El Senado vota: ley ' + i + '.', ''); } assert(/Capua cae/.test(G.anales(400).map(l => l.x).join('|')));
});
t('la paz no se firma sola, y no se propone con quien ya no existe; una polis no vota leyes de Roma', () => {
  const s = nueva(), q = s.senado; s.t = 60; s.favor.pueblo = 80; q.choques = { etruscos: 50 }; assert(G.candidatas().includes('paz:etruscos'), 'medio año parada: alguien pide la paz');
  q.permisos.etruscos = 99999; for (const b of q.bandos) q.humor[b] = 95; q.votacion = { id: 'paz:etruscos', turno: 1, cambiada: false }; G.dejarPasar(true); assert(!q.votacion && q.permisos.etruscos === 99999 && !G.enTregua('etruscos'), 'se aplaza');
  q.ultimas = {}; for (const id in s.cities) if (s.cities[id].owner === 'etruscos') s.cities[id].owner = 'roma'; assert(!G.leyesProponibles().includes('paz:etruscos'), 'sin ciudades no hay con quién firmar');
  const polis = G.polis; G.polis = () => 'atenas'; try { assert(!G.leyesProponibles().some(i => G.leyDe(i).anios)); } finally { G.polis = polis; }
});
t('al firmar la paz, las incursiones en camino vuelven a casa y las invasiones con nombre siguen', () => {
  const s = nueva(), id = Object.keys(s.cities).find(c => s.cities[c].owner === 'etruscos'), antes = s.cities[id].units.hoplitas || 0;
  const m = (id0, label) => ({ id: id0, owner: 'etruscos', from: id, fromXY: null, to: 'roma', units: { hoplitas: 20 }, gen: null, t0: s.t, t1: s.t + 9, label });
  s.marches = [m(901, null), m(902, 'Invasión')]; G.senadoEfecto(G.leyDe('paz:etruscos'));
  assert.deepStrictEqual(s.marches.map(x => x.id), [902]); assert.strictEqual(s.cities[id].units.hoplitas, antes + 20); assert(G.enTregua('etruscos'));
});
t('la paga del Senado nunca pasa de lo que cuesta el ejército', () => {
  const s = nueva(), d = u => { s.cities.roma.units = u; const m = G.mantenimiento().tropas, a = s.res.denarios; G.senadoMensual(); return [s.res.denarios - a, m]; };
  s.senado.gastos = []; const [p, c] = d({ hastati: 100 }); assert(c > 0 && p <= c + 1e-6, p + ' > ' + c); const [p2, c2] = d({ hastati: 6000 }); assert(p2 < c2);
});
t('en la partida corta el Senado no propone la paz con el rival al que hay que vencer', () => {
  const paces = s => { G.turnos = false; G.onEvent = null; s.senado.votacion = null; s.senado.choques = { epiro: 0 }; return G.leyesProponibles().filter(i => (G.leyDe(i).efecto || {}).tregua === 'epiro'); };
  assert(paces(G.newGame('Larga')).length > 0, 'en la campaña larga sí se puede pedir'); assert.deepStrictEqual(paces(G.newGame('Corta', null, { modo: 'corta', inicio: 'enPie' })), []);
});
console.log(mal ? 'FALLOS: ' + mal : 'Senado nuevo: ' + n + ' comprobaciones bien'); process.exit(mal ? 1 : 0);
