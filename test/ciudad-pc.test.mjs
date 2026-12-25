/* Ciudad en ordenador (25/12/2026): lo que falló al jugar muchos meses seguidos, para que no vuelva. Sin pantalla.
   Uso: node test/ciudad-pc.test.mjs */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const req = createRequire(import.meta.url), D = req('../js/data.js'), G = req('../js/game.js');
const CI = await import('../js/ciudad.js'), NEC = await import('../js/necesidades.js'), AGRO = await import('../js/agricultura.js'), COMARCA = await import('../js/comarca.js');
G.usarCiudad(CI); G.usarNecesidades(NEC); G.usarAgricultura(AGRO); G.usarComarca(COMARCA);
let semilla = 7; Math.random = () => { semilla = (semilla + 0x6D2B79F5) >>> 0; let t = semilla; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const bien = t => console.log('bien  ' + t);

G.newGame('Prueba', 'mediterraneo', {}); G.autoVivo = false;
const cid = G.capital(), c = () => G.state.cities[cid], E = () => G.ciudadE(cid);
const llena = () => { for (const r of ['denarios', 'materiales', 'grano', 'hierro']) G.state.res[r] = 4000; };
const pasa = n => { for (let i = 0; i < n; i++) { let g = 0; while (g++ < 9 && (G.state.pending.length || G.vivoInfo() || G.fiesta())) { if (G.state.pending.length) G.state.pending.length = 0; else if (G.vivoInfo()) G.dejarArder(G.vivoInfo().cid); else G.celebrar(false); } llena(); G.pasarEstacion(); } };
const pon = id => { const s = G.mejorSitio(cid, id); assert.ok(s, 'hay sitio para ' + id); llena(); const r = G.colocar(cid, id, s[0], s[1]); assert.ok(r.ok, id + ': ' + r.motivo); };

/* 1. los servicios llegan a las casas: el centro de una casa no toca la calle, y antes ninguna quedaba cubierta */
pon('fuente'); pasa(3);
{ const cob = E().barrios.map((b, i) => G.necBarrio(cid, i)).filter(Boolean); assert.ok(cob.some(x => x.cob.agua > 0.5), 'con fuentes, algún barrio tiene agua: ' + JSON.stringify(cob.map(x => x.cob.agua))); }
bien('los servicios llegan a las casas por la calle más cercana');

/* 2. un barrio no se subleva por algo que aún no se puede levantar */
for (const n of NEC.NECESIDADES) assert.equal(typeof G.necAlAlcance(cid, n.id), 'boolean');
bien('se sabe qué necesidad está ya al alcance del jugador');

/* 3. la ficha de una obra dice lo mismo que pasa al ponerla */
{ const i = G.piezaInfo(cid, 'fuente'); assert.ok(i.coste && i.est >= 1); G.state.res.denarios = G.state.res.materiales = 0; G.state.alm.denarios = G.state.alm.materiales = 0; assert.ok(G.piezaInfo(cid, 'fuente').falta, 'sin nada en el almacén dice qué falta'); llena(); }
pon('granja'); while (G.huecosLibres(c()) > 0) pon('fuente');
{ const i = G.piezaInfo(cid, 'fuente'), s = G.mejorSitio(cid, 'fuente'), r = G.colocar(cid, 'fuente', s[0], s[1]); assert.equal(r.ok, false); assert.equal(i.motivo, r.motivo); }
pasa(2);
bien('el motivo que se enseña es el mismo que impide la obra');

/* 4. mover una pieza y la bendición del dios se guardan las dos (compartían letra en el diario) */
{ const e = E().edificios.find(q => q.tipo === 'fuente' && !q.obra); let m = null;
  for (let x = -200; x <= 200 && !m; x += 20) for (let z = -200; z <= 200 && !m; z += 20) { if (Math.hypot(x - e.x, z - e.z) < 30) continue; const r = G.moverPieza(cid, e.id, x, z); if (r.ok) m = [e.x, e.z]; }
  assert.ok(m, 'la fuente se puede mover');
  CI.bendecir(E(), 'fuego'); CI.bendecir(E(), 'crecida'); pasa(1);
  const foto = () => JSON.stringify([CI.estado(E()), E().edificios.map(q => [q.id, q.tipo, q.x, q.z, q.mejora || 0]), E().bend || E().bendicion || null]), antes = foto();
  G.importar(G.exportar()); assert.equal(foto(), antes, 'la ciudad vuelve igual al cargar');
  const q = E().edificios.find(k => k.id === e.id); assert.deepEqual([q.x, q.z], m);
  assert.equal(E().diario.filter(a => a.a === 'v' && a.q).length, 2); assert.equal(E().diario.filter(a => a.a === 'v' && !a.q).length, 1);
  const E2 = CI.deDatos(CI.aDatos(E())); const q2 = E2.edificios.find(k => k.id === e.id); assert.deepEqual([q2.x, q2.z], m, 'también al rehacerla sin el juego'); }
bien('mover y bendecir se guardan los dos');

/* 5. el acueducto da agua, y queda apuntado en el diario */
{ const e0 = E(); assert.ok(!e0.acu); assert.equal(CI.activarAcueducto(e0), true); assert.equal(CI.activarAcueducto(e0), false); assert.equal(e0.diario.filter(a => a.a === 'r').length, 1);
  G.importar(G.exportar()); assert.equal(E().acu, true); }
bien('el acueducto se estrena una vez y se guarda');

/* 6. las casas de los vecinos no se comen los últimos materiales; se puede parar del todo */
{ G.fondoVecinos(cid, false); assert.equal(c().sinFondo, true); G.fondoVecinos(cid, true); assert.ok(!c().sinFondo); assert.ok(D.RESERVA_OBRAS > 0); }
bien('el fondo de los vecinos se para y se vuelve a abrir');

/* 7. los motivos de la felicidad suman la felicidad, también con jardines */
{ llena(); if (!E().abiertas.includes('jardin')) E().abiertas.push('jardin'); const a = G.verdeDe(c()); if (G.huecosLibres(c()) > 0) { pon('jardin'); pasa(2); assert.ok(G.verdeDe(c()) > a, 'un jardín acabado da felicidad'); } const m = G.felicidadMotivos(c()); assert.ok(Math.abs(Math.max(0, Math.min(100, m.base + m.motivos.reduce((s, x) => s + x.d, 0))) - m.total) <= 2, JSON.stringify(m)); }
bien('jardines y parques dan felicidad y se dice');

/* 8. la página de ordenador trae lo que hace falta para que el legado libre una batalla (sin ello, el primer ataque paraba la partida) */
{ const h = readFileSync(new URL('../ciudad-pc.html', import.meta.url), 'utf8'); for (const f of ['maniobra', 'guerra', 'tacticas', 'tropas', 'simulador', 'batalla-rapida', 'pizarra']) assert.ok(h.includes('js/' + f + '.js"'), 'ciudad-pc.html carga ' + f); }
bien('la página carga los guiones de la batalla');

/* 9. la curia y el comicio dan lo que dicen, y basta con uno; el rango se mide por los que viven y no se pierde */
{ for (const id of ['curia', 'comicio']) if (!E().abiertas.includes(id)) E().abiertas.push(id); c().obras.length = 0;
  for (const k in (c().nec || {}).mem || {}) c().nec.mem[k].revuelta = false;      // un barrio en revuelta no paga
  const imp = () => G.prod().pc[cid].impuestos, i0 = imp(), f0 = G.felicidadBase(c()); let e = null;
  const hecho = (id, mejora) => { const s = G.mejorSitio(cid, id); assert.ok(s, id); const r = CI.colocar(E(), id, s[0], s[1], true); assert.ok(r.ok, id); e = E().edificios[E().edificios.length - 1]; e.obra = 0; e.mejora = mejora; E().rev++; return e; };
  hecho('curia', 0); assert.equal(G.civicaDe(c(), 'curia'), D.CIVICAS.curia[0]); const i1 = imp(); assert.ok(Math.abs(i1 / i0 - 1 - D.CIVICAS.curia[0]) < 0.02, 'impuestos ' + i0 + ' -> ' + i1);
  e.mejora = 2; E().rev++; assert.equal(G.civicaDe(c(), 'curia'), D.CIVICAS.curia[2], 'con mejoras da más'); e.ruina = true; E().rev++; assert.equal(G.civicaDe(c(), 'curia'), 0, 'en ruinas no da nada'); e.ruina = false; E().rev++;
  hecho('comicio', 0); assert.equal(G.felicidadBase(c()), Math.min(100, f0 + D.CIVICAS.comicio[0])); assert.ok(G.felicidadMotivos(c()).motivos.some(m => m.t === 'Comicio' && m.d === D.CIVICAS.comicio[0]));
  { const m0 = G.obraMul(c()); const ed = E().edificios; ed.push({ id: -1, tipo: 'astillero', x: 0, z: 0, mejora: 1 }); E().rev++; assert.ok(Math.abs(G.obraMul(c()) / m0 - (1 - D.CIVICAS.astillero[1])) < 1e-9, 'el astillero abarata las obras'); ed.pop(); E().rev++; }
  llena(); assert.ok(/basta con uno/.test(G.piezaInfo(cid, 'curia').motivo)); }
bien('la curia y el comicio dan lo que dicen');
{ const r = CI.rangoCiudad(E(), 100, 2); assert.equal(r.i, 2, 'el rango ganado no se pierde'); assert.equal(r.sig.k, 'colonia'); assert.ok(r.faltan.some(t => /viven 100/.test(t)));
  assert.equal(CI.rangoCiudad(E(), 100).i, 0, 'con pocos vecinos, aldea, por muchas casas que haya'); }
bien('el rango sale de los vecinos que viven');
/* 10. monumentos: cerrados hasta el rango más alto, cada uno en su ciudad, por fases, y se recuerdan al cargar */
{ c().rango = 3; E().rev++; assert.ok(/Urbe/.test(G.monumentoFalta(cid, 'circo'))); assert.equal(G.monumentoFalta(cid, 'teatro'), null, 'el teatro es de las polis'); assert.ok(!E().abiertas.includes('circo')); assert.ok(/Urbe/.test(G.piezaInfo(cid, 'circo').motivo));
  c().rango = 4; E().rev++; llena(); c().obras.length = 0; assert.equal(G.monumentoFalta(cid, 'circo'), ''); G.piezaInfo(cid, 'circo'); assert.ok(E().abiertas.includes('circo'));
  if (G.yearOf(G.state.t) > 260) assert.ok(/260/.test(G.piezaInfo(cid, 'columna').motivo), 'la columna espera a la batalla de Milas');
  const f0 = G.felicidadMotivos(c()).motivos.reduce((s, x) => s + x.d, 0); pon('circo'); pasa(D.OBRA_ESTACIONES_MAX); const e = () => E().edificios.find(q => q.tipo === 'circo'); assert.ok(e() && !e().obra, 'primera fase acabada'); assert.equal(G.civicaDe(c(), 'circo'), D.CIVICAS.circo[0]);
  assert.ok(G.felicidadMotivos(c()).motivos.some(m => m.t === 'Circo Máximo' && m.d === D.CIVICAS.circo[0]), 'y se dice en Gobierno: ' + f0);
  for (let k = 1; k < CI.EDIF.circo.fases.length; k++) { const m = G.mejoraInfo(cid, e().id); assert.ok(m && !m.max); for (const r in m.coste) G.state.res[r] = 9000; c().obras.length = 0; const r = G.mejorarPieza(cid, e().id); assert.ok(r.ok, r.motivo); pasa(D.OBRA_ESTACIONES_MAX); assert.equal(e().mejora, k); }
  assert.ok(G.mejoraInfo(cid, e().id).max, 'acabado'); assert.equal(CI.topeMejora('columna'), 0); assert.equal(CI.topeMejora('templo'), 3);
  { const x = e(); llena(); const s = G.mejorSitio(cid, 'circo'); if (s) assert.ok(G.moverPieza(cid, x.id, s[0], s[1]).ok, 'se puede cambiar de sitio'); }
  const antes = JSON.stringify(E().edificios.map(q => [q.tipo, q.x, q.z, q.mejora])); G.importar(G.exportar()); assert.equal(JSON.stringify(E().edificios.map(q => [q.tipo, q.x, q.z, q.mejora])), antes, 'al cargar, igual'); G.piezaInfo(cid, 'circo'); assert.ok(E().abiertas.includes('circo')); }
bien('los monumentos se levantan por fases');
console.log('\nTodo bien (ciudad en ordenador)');
