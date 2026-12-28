/* «Construir Roma» (js/lustro.js): la primera partida tiene final, no se cuela la guerra, y no se gana sin hacer nada ni poniendo obras al azar.
   Uso: node test/lustro.test.mjs   ·   con --cifras enseña la tabla */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url), D = req('../js/data.js'), G = req('../js/game.js');
const CI = await import('../js/ciudad.js'), NEC = await import('../js/necesidades.js'), AGRO = await import('../js/agricultura.js'), COMARCA = await import('../js/comarca.js');
const L = await import('../js/lustro.js'), { remedioConSitio } = await import('../js/barrio-ui.js');
G.usarCiudad(CI); G.usarNecesidades(NEC); G.usarAgricultura(AGRO); G.usarComarca(COMARCA);
const bien = t => console.log('bien  ' + t), cifras = process.argv.includes('--cifras'), cid = L.CID;
let semilla = 1; const azar = n => { semilla = n; Math.random = () => { semilla = (semilla + 0x6D2B79F5) >>> 0; let t = semilla; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const E = () => G.ciudadE(cid), c = () => G.state.cities[cid];
const PIEZAS = ['compitum', 'jardin', 'parque', 'fuente', 'cloaca', 'termas', 'medico', 'dique', 'granja', 'granero', 'aserradero', 'cantera', 'almacen', 'mercado', 'taller', 'templo', 'escuela', 'cuartel'];
const libre = id => { if (!E().abiertas.includes(id)) return false; const f = G.piezaInfo(cid, id); return !!f && !f.motivo && !f.falta; };
const pon = (id, s) => { const q = s || G.mejorSitio(cid, id); return !!(q && G.colocar(cid, id, q[0], q[1]).ok); };

const JUGADORES = {
  nada() { },
  azar() { for (let k = 0; k < 4; k++) { const id = PIEZAS[Math.floor(Math.random() * PIEZAS.length)]; if (libre(id)) pon(id); } },
  /* mira la hoja «Barrios», sigue el consejo, abre barrios cuando los que hay van bien, calma las revueltas y cumple lo que promete */
  cabeza() {
    for (const b of L.datos(G).barrios) if (b.revuelta && !G.calmarRevuelta(cid, b.i, 'grano').ok) G.calmarRevuelta(cid, b.i, 'juegos');
    for (let k = 0; k < 4; k++) { const Db = L.datos(G), pet = L.peticion(G); let hecho = false;
      for (const b of Db.barrios.filter(q => q.n).sort((p, q) => (pet && q.i === pet.b) - (pet && p.i === pet.b) || q.n - p.n)) { const r = remedioConSitio(Db, b, id => libre(id) && !c().obras.some(o => o.pieza === id)); if (r && pon(r.tipoJuego, r.sitio)) { hecho = true; break; } }
      if (!hecho && E().barrios.length < 3 && !c().obras.length && libre('compitum')) hecho = pon('compitum');
      if (!hecho) break; } }
};
function juega(quien, n) {
  azar(n); L.empezar(G); G.autoVivo = false; const s = G.state; let peticiones = 0;
  for (let i = 0; i < 40 && !L.estado(G).fin; i++) {
    const decide = () => { let g = 0; while (g++ < 9) { if (G.vivoInfo()) G.dejarArder(G.vivoInfo().cid); else if (G.fiesta()) G.celebrar(false); else break; } }; decide();
    const p = L.peticion(G); if (p && !p.hasta) { peticiones++; L.responder(G, quien === 'cabeza' || (quien === 'azar' && Math.random() < 0.5)); }
    JUGADORES[quien](); assert.ok(!s.pending.length, 'no hay batallas por decidir'); let v = 0; while (!G.pasarEstacion()) { decide(); assert.ok(++v < 9, 'la estación pasa'); }      // un incendio la para hasta decidir
    L.cerrarEstacion(G);
  }
  const f = L.estado(G).fin; assert.ok(f, 'hay censo'); assert.equal(L.estado(G).n, L.ESTACIONES, 'a los cinco años'); assert.ok(!s.over, 'la partida se puede seguir');
  assert.deepEqual(Object.keys(s.cities), ['roma'], 'solo existe Roma'); assert.equal(Object.keys(c().units).length, 0, 'sin tropas');
  if (cifras) console.log('   ' + quien.padEnd(7) + n + '  ' + (f.gana ? 'GANA  ' : 'pierde') + ' ' + f.k + '/4  ' + f.metas.map(m => m.id + ' ' + m.v).join('  ') + '  vecinos ' + f.vecinos + '  peticiones ' + peticiones + '  promesas ' + f.cumplidas + '/' + f.dichas + '  caja ' + Math.round(G.disponible('denarios')) + '/' + Math.round(G.disponible('materiales')) + '  grano ' + Math.round(G.disponible('grano')));
  return f;
}

for (const n of [1, 2]) assert.ok(!juega('nada', n).gana);
bien('sin hacer nada se pierde');
{ let g = 0; const N = 5; for (let n = 1; n <= N; n++) if (juega('azar', n).gana) g++; assert.ok(g <= 1, 'al azar gana ' + g + ' de ' + N); }
bien('poniendo obras al azar se pierde');
{ let g = 0; const N = 4; for (let n = 1; n <= N; n++) if (juega('cabeza', n).gana) g++; assert.equal(g, N, 'con cabeza gana ' + g + ' de ' + N); }
bien('mirando lo que falta se gana');

/* promesas */
{ azar(3); L.empezar(G); const l = L.estado(G); l.n = 3; l.pet = { b: 0, nec: 'cultura' }; assert.equal(L.responder(G, true), true); assert.equal(L.responder(G, true), false, 'una vez');
  for (let i = 0; i < 3; i++) { assert.ok(L.peticion(G)); L.cerrarEstacion(G); } assert.ok(L.datos(G).barrios[0].revuelta, 'faltar a la palabra subleva el barrio'); assert.equal(L.peticion(G), null);
  l.pet = { b: 0, nec: 'agua' }; L.responder(G, false); assert.equal(c().nec.mem[0].mal.agua >= 1, true); }
bien('prometer tiene premio y castigo');

/* se guarda y se carga igual, en su propia clave */
{ azar(4); L.empezar(G); G.pasarEstacion(); L.cerrarEstacion(G); const a = JSON.stringify([L.estado(G), L.medir(G)]); G.importar(G.exportar()); assert.equal(JSON.stringify([L.estado(G), L.medir(G)]), a); assert.equal(G.state.paz, true); assert.equal(G.state.reglas.materiales, L.REGLAS.materiales);
  assert.equal(G.claveGuardado(), L.CLAVE); assert.notEqual(L.CLAVE, 'aqvila-save-v1'); assert.equal(L.familias(G).length, 3); }
bien('se guarda aparte de la campaña y vuelve igual');
assert.ok(L.mejorQue({ k: 3, vecinos: 1 }, { k: 2, vecinos: 9 }) && !L.mejorQue({ k: 3, vecinos: 1 }, { k: 3, vecinos: 9 }));
console.log('\nTodo bien (Construir Roma)');
