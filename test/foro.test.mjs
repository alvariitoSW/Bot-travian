// AQVILA — SV1: el Foro (botón «Senado» → tu ciudad vista de cerca con los lugares de la política). Solo la parte pura. node test/foro.test.mjs
import * as R from '../js/ciudad.js';
import { datosForo, lugaresForo, buscaSolar } from '../js/foro-ui.js';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url), D = req('../js/data.js'), G = req('../js/game.js');
let n = 0, mal = 0;
const t = (nombre, f) => { try { f(); n++; console.log('bien', nombre); } catch (e) { mal++; console.log('MAL', nombre, '—', e.message); } };
const ok = (c, m) => { if (!c) throw new Error(m || 'falla'); };
const nueva = () => { const s = G.newGame('Test'); G.turnos = false; G.onEvent = null; return s; };
const ciudad = () => { const E = R.crear(1); R.fundar(E, 172, -196); return E; };
const ids = L => L.map(l => l.id).join(',');

t('los seis lugares salen sobre la ciudad recién fundada; sin templo, el de las fiestas es un solar', () => {
  nueva(); const E = ciudad(), d = datosForo(G, D), solar = buscaSolar(E, R.notaSitio);
  ok(solar, 'hay sitio para un templo junto al foro');
  ok(R.notaSitio(E, 'templo', solar[0], solar[1]).vale, 'el solar es un sitio válido para el templo');
  const L = lugaresForo(E, d, solar);
  ok(ids(L) === 'curia,edictos,erario,carrera,familias,fiestas', ids(L));
  const f = L.find(l => l.id === 'fiestas'); ok(f.solar && f.va === 'construir' && /SOLAR/.test(f.rot), JSON.stringify(f));
  for (const l of L) ok(l.ancla && l.ancla.every(Number.isFinite), l.id + ' sin ancla en el mundo');
  for (const l of L) ok(l.rot.length <= 16 && l.dato.length <= 44, 'textos cortos para 390 px: ' + l.rot + ' / ' + l.dato);
});
t('con el templo construido, «Fiestas» va sobre el templo y entra en la pestaña de fiestas', () => {
  nueva(); const E = ciudad(), s = buscaSolar(E, R.notaSitio); ok(R.colocar(E, 'templo', s[0], s[1], true).ok, 'se coloca el templo');
  for (const e of E.edificios) e.obra = 0;
  const te = E.edificios.find(e => e.tipo === 'templo'), f = lugaresForo(E, datosForo(G, D), s).find(l => l.id === 'fiestas');
  ok(!f.solar && f.va === 'fiestas' && f.ancla[0] === te.x && f.ancla[1] === te.z, JSON.stringify(f));
});
t('un templo aún en obras no cuenta: sigue el solar', () => {
  nueva(); const E = ciudad(), s = buscaSolar(E, R.notaSitio); R.colocar(E, 'templo', s[0], s[1], true);
  const te = E.edificios.find(e => e.tipo === 'templo'); te.obra = 3;
  ok(lugaresForo(E, datosForo(G, D), s).find(l => l.id === 'fiestas').solar, 'solar mientras se construye');
});
t('el dato de cada lugar sale del juego: apoyos, escaños de tu casa, edictos y la familia más enfadada', () => {
  const s = nueva(), d = datosForo(G, D), sb = G.senadoBandos();
  if (!sb) { ok(!d.sala && d.total === 0, 'sin sala, sin números'); return; }
  ok(d.total === sb.total && d.familia === sb.familia, JSON.stringify(d));
  ok(d.apoyan >= 0 && d.apoyan <= d.total, 'apoyan ' + d.apoyan + ' de ' + d.total);
  const act = sb.bandos.filter(b => b.activo), min = Math.min(...act.map(b => b.humor));
  ok(!act.length || d.peor.humor === min, 'peor ' + JSON.stringify(d.peor) + ' / ' + min);
  const L = lugaresForo(ciudad(), d, null), cu = L.find(l => l.id === 'curia');
  ok(cu.dato.includes(d.apoyan + ' de ' + d.total), cu.dato);
  ok(L.find(l => l.id === 'carrera').dato.includes(String(d.familia)), 'escaños de tu casa');
  ok(!/%/.test(L.map(l => l.dato).join(' ')), 'sin porcentajes (lo pidió el jugador)');
});
t('hay votación: la Curia lleva el sello de lacre y entra directa a la sala', () => {
  const d = Object.assign(datosForo((nueva(), G), D), { voto: true });
  const cu = lugaresForo(ciudad(), d, null).find(l => l.id === 'curia'); ok(cu.aviso === 'sello' && cu.va === 'hoy' && /Hoy se vota/.test(cu.dato), JSON.stringify(cu));
  const sin = lugaresForo(ciudad(), Object.assign({}, d, { voto: false }), null).find(l => l.id === 'curia'); ok(!sin.aviso && sin.va === 'bandos', 'sin votación, a los bandos');
});
t('familia por debajo del umbral de guerra civil: punto rojo en «Familias»', () => {
  const d = datosForo((nueva(), G), D); d.peor = { id: 'ter', fam: 'Fabios', humor: D.CIVIL.humor - 1, mal: true };
  ok(lugaresForo(ciudad(), d, null).find(l => l.id === 'familias').aviso === 'punto', 'punto');
});
t('aviso de crisis: aparece el lugar rojo «Crisis» con los meses que quedan; sin aviso no sale', () => {
  const s = nueva(); s.civil = { fase: 'aviso', bando: D.BANDOS_ORDEN[0], mes: 0 };
  const d = datosForo(G, D), g = lugaresForo(ciudad(), d, null).find(l => l.id === 'guerra');
  ok(g && g.rot === 'CRISIS' && g.aria.includes(D.CRISIS[D.BANDOS_ORDEN[0]].n) && g.rojo && g.va === 'civil' && /mes/.test(g.dato), JSON.stringify(g));
  s.civil = null; ok(!lugaresForo(ciudad(), datosForo(G, D), null).some(l => l.id === 'guerra'), 'sin aviso, sin lugar');
});
t('la fama de Roma va en números romanos (medallón de arriba)', () => {
  nueva(); const d = datosForo(G, D); ok(d.fama && d.fama.rom === ['I', 'II', 'III', 'IV', 'V', 'VI'][d.fama.i - 1], JSON.stringify(d.fama));
});
t('sin foro (ciudad sin fundar) no hay lugares: el botón abre el Senado de siempre', () => {
  ok(lugaresForo({ edificios: [] }, datosForo((nueva(), G), D), null).length === 0, 'vacío');
  ok(buscaSolar({}, R.notaSitio) === null, 'sin solar');
});
console.log((mal ? 'MAL ' : 'bien ') + n + ' de ' + (n + mal));
process.exit(mal ? 1 : 0);
