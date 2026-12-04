// AQVILA — PN1 Politeia, motor nuevo. Prueba de humo. node test/politeia-motor.test.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const MO = require('../js/politeia-motor.js');
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? 'bien  ' : 'MAL   ') + t); };

// Siempre la primera acción, hasta el final.
function juega(sem, tope) {
  const M = MO.nueva({ semilla: sem }); let n = 0, vacia = false;
  while (!M.fin && n < (tope || 200)) { const a = MO.acciones(M); if (!a.length) { vacia = true; break; } MO.jugar(M, a[0].id); n++; }
  return { M, n, vacia };
}
const r1 = juega(1);
ok(!!r1.M.fin && r1.n <= 200, 'semilla 1, primera acción: llega a «fin» en ' + r1.n + ' llamadas (' + (r1.M.fin && r1.M.fin.id) + ')');
ok(!r1.vacia, 'acciones nunca vacía mientras no hay fin');
ok(MO.acciones(r1.M).length === 0, 'con fin, acciones queda vacía');

// Determinismo.
ok(MO.firma(juega(1).M) === MO.firma(r1.M), 'misma semilla, misma firma');
ok(MO.firma(juega(2).M) !== MO.firma(r1.M), 'otra semilla, otra firma');

// Acciones siempre con «cerrar» y sin fin; recorre varias semillas.
let vacias = 0, sinCerrar = 0;
for (let s = 1; s <= 30; s++) { const M = MO.nueva({ semilla: s }); let n = 0; while (!M.fin && n++ < 200) { const a = MO.acciones(M); if (!a.length) vacias++; if (!a.some(x => x.id === 'cerrar')) sinCerrar++; MO.jugar(M, a[a.length > 1 ? 1 : 0].id); } }
ok(vacias === 0 && sinCerrar === 0, 'en 30 partidas nunca vacía y siempre con «cerrar»');

// JSON ida y vuelta a mitad de estación.
const A = MO.nueva({ semilla: 5 }); MO.jugar(A, MO.acciones(A)[0].id); MO.jugar(A, MO.acciones(A)[0].id);
const B = JSON.parse(JSON.stringify(A));
ok(A.ratos === 2 && MO.firma(A) === MO.firma(B), 'JSON ida y vuelta a mitad de estación: misma firma');
for (let i = 0; i < 40 && !A.fin; i++) { MO.jugar(A, MO.acciones(A)[0].id); MO.jugar(B, MO.acciones(B)[0].id); }
ok(MO.firma(A) === MO.firma(B), 'la copia sigue jugando igual');

// Repetir tras derrota: partida pasiva hasta perder.
let D = null;
for (let s = 1; s <= 60 && !D; s++) { const M = MO.nueva({ semilla: s }); let n = 0; while (!M.fin && n++ < 200) MO.jugar(M, 'cerrar'); if (M.fin && M.fin.clase === 'derrota') D = M; }
ok(!!D, 'partida pasiva con derrota encontrada (' + (D && D.fin.id) + ')');
if (D) {
  const R = MO.repetir(D), fotoPaso = JSON.parse(D.foto).paso;
  ok(R.fin === null && R.paso === fotoPaso && R.ratos === 4, 'repetir vuelve al principio de la estación');
  ok(R.rng !== JSON.parse(D.foto).rng, 'repetir avanza el azar');
  ok(R.cuenta.repeticiones === 1, 'repetir cuenta la repetición');
  for (let i = 0; i < 200 && !R.fin; i++) MO.jugar(R, MO.acciones(R)[0].id);
  ok(!!R.fin, 'la partida repetida también termina');
}
const p = MO.nueva({ semilla: 3 });
ok(MO.edad(p, 'solon') === 40 && MO.resumen(p).gobernante === 'Solón', 'edad de Solón en 594: 40; resumen del gobernante');

// Arreglos de revisión (estado preparado a mano).
{ const M = MO.nueva({ semilla: 4 }); M.crisis = [{ tipo: 'guerra', nivel: 2, aviso: false, desde: 0, atend: false }];
  const antes = M.paso; M.cuenta.estaciones = 0;
  // poner() es interno: lo provoca la entrada a una estación; aquí se prueba el efecto con el nivel 3 ya con desde = paso actual.
  M.crisis[0].nivel = 3; M.crisis[0].desde = M.paso;
  MO.cerrar(M); ok(!M.fin && M.paso === antes + 1, 'crisis de nivel 3 que acaba de subir en esta estación: no hay derrota al cerrar'); }
{ const M = MO.nueva({ semilla: 4 }); M.ciudad.plata = -3;
  const as = MO.acciones(M); ok(as.some(a => a.id !== 'cerrar' && !(a.coste.plata > 0) && !(a.coste.grano > 0)), 'con plata −3 sigue habiendo acciones gratis además de cerrar'); }
const muereG = (mod) => { const M = MO.nueva({ semilla: 6 }); M.paso = 3; M.anio = -561; M.crisis = []; mod(M); const g = M.personas.find(p => p.id === 'solon'); g.murio = -562; MO.cerrar(M); return M; };
{ const M = muereG(M => { const f = M.personas.find(p => p.id === 'focilo'); f.hechos = ['educado', 'presentado']; f.preparado = 2; });
  ok(M.gobernante === 'focilo' && M.casa === 'codro', 'sucesión (a): el heredero preparado y de ≥ 20 años hereda'); }
{ const M = muereG(M => { M.personas.find(p => p.id === 'focilo').murio = -570; M.bandos.costa.apoyo = 70; });
  ok(M.fin === null && M.gobernante !== 'solon' && M.casa !== 'codro', 'sucesión (b): sin heredero y un bando ≥ 50, gobierna su jefe (' + M.gobernante + ')'); }
{ const M = muereG(M => { M.personas.find(p => p.id === 'focilo').murio = -570; for (const b of ['llanura', 'costa', 'montana']) M.bandos[b].apoyo = 20; });
  ok(M.fin && M.fin.id === 'd11', 'sucesión (c): sin heredero ni bando, d11'); }
{ const M = MO.nueva({ semilla: 8 }); M.paso = 4; M.anio = -546; M.crisis = []; M.personas.find(p => p.id === 'solon').murio = -558; M.personas.find(p => p.id === 'focilo').murio = -570; M.bandos.montana.apoyo = 90;
  MO.cerrar(M); const h = M.personas.find(p => p.id === 'hiparco'); ok(h.murio === -514 || M.anio < -514, 'un real que no gobiernas muere en su muerteHist (Hiparco, −514)');
  const M2 = MO.nueva({ semilla: 8 }); M2.paso = 5; M2.anio = -514; M2.crisis = []; M2.personas.find(p => p.id === 'solon').murio = -558; M2.personas.find(p => p.id === 'focilo').murio = -570; M2.bandos.montana.apoyo = 90;
  MO.cerrar(M2); ok(M2.personas.find(p => p.id === 'hiparco').murio === -514 || M2.fin, 'Hiparco muere en −514 (salto 514 → 508)'); }

// ---- PN2, encargo 1: leyes, libro, expedición, resumen. ----
{ const M = MO.nueva({ semilla: 9 }); M.bandos.llanura.apoyo = 60; M.bandos.costa.apoyo = 60; M.bandos.montana.apoyo = 20;
  const plata0 = M.ciudad.plata; MO.jugar(M, 'ley_seisactia');
  const l = M.cronica.filter(c => c.tipo === 'ley').pop();
  ok(M.leyes.seisactia === 'en_pie' && l && l.texto.includes('aprueba') && l.texto.includes('Sí: Llanura y Costa; No: Montaña') && M.ciudad.plata === plata0 - 5, 'ley aprobada: en pie, cuesta 5 y la crónica dice el voto («' + (l && l.texto) + '»)');
  const N = MO.nueva({ semilla: 9 }); N.bandos.llanura.apoyo = 60; N.bandos.costa.apoyo = 30; N.bandos.montana.apoyo = 30; const p0 = N.ciudad.plata; MO.jugar(N, 'ley_seisactia');
  const l2 = N.cronica.filter(c => c.tipo === 'ley').pop();
  ok(!N.leyes.seisactia && l2.texto.includes('rechaza') && l2.texto.includes('Sí: Llanura; No: Costa y Montaña') && N.ciudad.plata === p0 && N.ratos === 3, 'ley rechazada: no se paga, gasta un rato y la crónica dice el voto («' + l2.texto + '»)'); }
{ let malos = 0, llam = 0; const cn = o => JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]]));
  for (let s = 1; s <= 30; s++) { let q0 = 0; const M = MO.nueva({ semilla: s }); let q = s * 7919; const r = () => { q = (q + 0x6D2B79F5) | 0; let t = q; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; let n = 0;
    while (!M.fin && n++ < 200) { const as = MO.acciones(M), id = as[Math.floor(r() * as.length)].id, a0 = MO.foto2(M), ratos = M.ratos, nl = M.libro.length, np = M.libroPrev;
      MO.jugar(M, id); llam++;
      if (id === 'cerrar' || ratos > 1) { const e = (id === 'cerrar' ? M.libroPrev : M.libro).slice(-1)[0], real = MO.dif(a0, MO.foto2(M)); if (!e || e.que !== id || JSON.stringify(e.cambios) !== JSON.stringify(real)) malos++; }
      else { const L = M.libroPrev, e1 = L[L.length - 2], e2 = L[L.length - 1], sum = {}; for (const e of [e1, e2]) for (const k in e.cambios) sum[k] = (sum[k] || 0) + e.cambios[k]; for (const k in sum) if (sum[k] === 0) delete sum[k]; if (e1.que !== id || e2.que !== 'cerrar' || cn(sum) !== cn(MO.dif(a0, MO.foto2(M)))) malos++; } } }
  ok(malos === 0, 'el libro cuadra en 30 partidas al azar (' + llam + ' llamadas, ' + malos + ' desajustes)'); }
{ let M = null;
  for (let s = 1; s <= 60 && !M; s++) { const A = MO.nueva({ semilla: s }); A.paso = 5; A.estacion = 'verano'; A.ciudad.naves = 40; A.ciudad.plata = 40; const B = JSON.parse(JSON.stringify(A)); MO.jugar(B, 'expedicion'); if (B.juicio) M = B; }
  ok(M && M.juicio.causa === 'expedicion' && M.juicio.desde === 5 && M.avisos.d8 === 5 && M.ciudad.naves === 30 && M.cronica.some(c => c.tipo === 'aviso' && c.texto.includes('tribunal')), 'expedición fallida: abre juicio, avisa, naves −10');
  if (M) { M.bandos.llanura.apoyo = 60; ok(MO.acciones(M).some(a => a.id === 'juicio_amigos') && MO.acciones(M).some(a => a.id === 'juicio_pagar'), 'con juicio hay salidas (amigos y pagar)'); MO.jugar(M, 'juicio_pagar'); ok(M.juicio === null && M.prestamos === 0, 'pagar cierra el juicio'); } }
{ const M = MO.nueva({ semilla: 2 }), r = MO.resumen(M);
  ok(r.guia.includes('12 estaciones') && r.estacionN === 1 && r.de === 12 && r.naves === 20 && r.plata === 40 && Array.isArray(r.amenazas), 'resumen trae guia, estacionN, plata y naves');
  ok(M.v === 2 && M.linaje.length === 1 && M.linaje[0].como === 'inicio' && M.linaje[0].desde === -594, 'estado v2 con linaje de Solón'); }

const joven = M => { M.anio = MO.datos.CALENDARIO[M.paso].anio; M.personas.find(p => p.id === 'solon').nacio = M.anio - 40; };
// ---- PN2, encargo 2: derrotas d1, d8, d10, avisos y amenazas. ----
{ const M = MO.nueva({ semilla: 3 }); M.paso = 9; M.anio = -489; M.crisis = []; joven(M); M.bandos.llanura.apoyo = 20; M.bandos.costa.apoyo = 20; M.bandos.montana.apoyo = 60;
  MO.cerrar(M); const nl = M.fin;
  ok(!nl && M.avisos.d1 === 9 && M.ostraka === 9 && M.cronica.some(c => c.tipo === 'aviso' && c.texto.includes('Óstraka')), 'd1: primer cierre con dos bandos < 35 avisa (ostraka)');
  ok(MO.amenazas(M).some(a => a.derrota === 'd1' && a.salidas.includes('discurso')), 'd1: amenaza con salida');
  M.bandos.llanura.apoyo = 20; M.bandos.costa.apoyo = 20; MO.cerrar(M);
  ok(M.fin && M.fin.id === 'd1', 'd1: derrota en el cierre siguiente (' + (M.fin && M.fin.id) + ')'); }
{ const M = MO.nueva({ semilla: 3 }); M.paso = 5; M.anio = -514; M.crisis = []; joven(M); M.prestamos = 3; MO.cerrar(M);
  ok(!M.fin && M.juicio && M.juicio.desde === 5 && M.avisos.d8 === 5, 'd8: con 3 préstamos nace juicio con aviso, sin derrota ese cierre');
  M.crisis = []; joven(M); MO.cerrar(M); ok(M.fin && M.fin.id === 'd8', 'd8: juicio sin resolver, derrota al cierre siguiente (' + (M.fin && M.fin.id) + ')'); }
{ let hecho = false;
  for (let s = 1; s <= 80 && !hecho; s++) { const A = MO.nueva({ semilla: s }); A.paso = 6; A.crisis = [{ tipo: 'guerra', nivel: 3, max: 3, aviso: true, desde: 6, atend: false }]; joven(A); A.ciudad.naves = 12; A.ciudad.plata = 90; A.estacion = 'verano'; A.ratos = 9;
    MO.jugar(A, 'atender_b:guerra'); if (A.naufragio === 6) { hecho = true;
      ok(A.ciudad.naves <= 6 && A.crisis.length === 1 && A.crisis[0].nivel === 3 && A.avisos.d10 === 6, 'd10: primer desastre, naves a la mitad, la crisis no baja, aviso');
      ok(MO.amenazas(A).some(a => a.derrota === 'd10' && a.salidas.includes('naves')), 'd10: amenaza naufragio con salida');
      A.paso = 7; A.ciudad.naves = 12; A.ciudad.plata = 90; A.crisis = [{ tipo: 'guerra', nivel: 3, max: 3, aviso: true, desde: 7, atend: false }]; A.ratos = 9;
      let t = 0; while (!A.d10 && t++ < 60) { A.crisis = [{ tipo: 'guerra', nivel: 3, max: 3, aviso: true, desde: 7, atend: false }]; A.ciudad.naves = 12; A.ciudad.plata = 90; MO.jugar(A, 'atender_b:guerra'); }
      ok(A.d10 === true, 'd10: segundo desastre en otro paso marca d10'); A.crisis = []; MO.cerrar(A); ok(A.fin && A.fin.id === 'd10', 'd10: derrota al cerrar (' + (A.fin && A.fin.id) + ')'); } }
  ok(hecho, 'd10: algún desastre salió en 80 semillas');
  const N = MO.nueva({ semilla: 4 }); N.naufragio = 3; N.ciudad.naves = 45; N.crisis = []; joven(N); MO.cerrar(N); ok(N.naufragio === null, 'naufragio se borra con naves ≥ 40'); }
{ const M = MO.nueva({ semilla: 3 }); M.paso = 3; M.crisis = []; joven(M); M.bandos.costa.apoyo = 5; M.bajo.costa = 0; const am = MO.amenazas(M); MO.cerrar(M);
  ok(M.bajo.costa === 1 && M.avisos.d2 === 3 && M.cronica.some(c => c.tipo === 'aviso' && c.texto.includes('puñal')), 'd2: aviso la primera vez que un bando baja de 10');
  ok(am.some(a => a.derrota === 'd2' && a.salidas[0] === 'favor_costa'), 'd2: amenaza con favor_costa'); }
{ const M = MO.nueva({ semilla: 3 }); M.paso = 3; M.crisis = []; joven(M); M.ciudad.plata = -200; const a = MO.amenazas(M).find(x => x.derrota === 'd7'), pres = a && a.salidas.every(id => MO.acciones(M).some(y => y.id === id)); MO.cerrar(M);
  ok(M.avisos.d7 === 3 && M.cronica.some(c => c.tipo === 'aviso' && c.texto.includes('Remeros')), 'd7: aviso con la primera plata negativa en un cierre');
  ok(a && pres, 'd7: amenaza con salidas gravar/prestamo presentes'); }
{ const M = MO.nueva({ semilla: 3 }); M.paso = 3; joven(M); M.crisis = [{ tipo: 'revuelta', nivel: 2, max: 2, aviso: false, desde: 2, atend: false }]; MO.cerrar(M);
  ok(M.avisos.d4 != null && M.avisos.d3 != null, 'revuelta al avisar apunta d3 y d4'); }

// ---- Bots y metas (gobierno/specs/PL10-PN1.md). 200 semillas por bot. ----
const rngB = s => () => { s = (s + 0x6D2B79F5) | 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const util = (M, a) => a.id !== 'cerrar';
const BOT = {
  pasivo: () => 'cerrar',
  azar: (M, as, r) => as[Math.floor(r() * as.length)].id,
  listo: (M, as) => {
    const ids = as.map(a => a.id), crisis = M.crisis.slice().sort((x, y) => y.nivel - x.nivel);
    const bajo = Object.keys(M.bandos).sort((x, y) => M.bandos[x].apoyo - M.bandos[y].apoyo)[0];
    if (M.bandos[bajo].apoyo < 20 && ids.includes('favor_' + bajo) && !crisis.some(c => c.nivel >= 3)) return 'favor_' + bajo;
    for (const c of crisis) for (const k of ['a', 'b']) { const id = 'atender_' + k + ':' + c.tipo; if (ids.includes(id)) return id; }
    for (const id of ['boda', 'educar', 'presentar']) if (ids.includes(id) && !(id === 'boda' && MO.edad(M, M.gobernante) > 50)) return id;
    if (ids.includes('salud')) return 'salud';
    const b = Object.keys(M.bandos).sort((x, y) => M.bandos[x].apoyo - M.bandos[y].apoyo)[0];
    if (M.bandos[b].apoyo < 45 && ids.includes('favor_' + b)) return 'favor_' + b;
    if (M.ciudad.piedad < 40 && ids.includes('ofrenda')) return 'ofrenda';
    if (M.ciudad.grano < 35 && ids.includes('comerciar')) return 'comerciar';
    if (M.ciudad.plata < 25 && ids.includes('gravar')) return 'gravar';
    if (ids.includes('retirar') && MO.edad(M, M.gobernante) >= 62) return 'retirar';
    return 'cerrar';
  }
};
function partidaBot(nombre, sem, repite) {
  let M = MO.nueva({ semilla: sem }), n = 0; const r = rngB(sem * 7 + 3), rep = {}; let reps = 0;
  while (n++ < 400) {
    if (M.fin) {
      if (M.fin.clase === 'derrota' && repite && (rep[M.paso] || 0) < 3) { rep[M.paso] = (rep[M.paso] || 0) + 1; M = MO.repetir(M); reps++; continue; }
      break;
    }
    const as = MO.acciones(M); if (!as.length) { M.vacia = true; break; }
    // Al repetir una estación, el jugador prueba otra táctica: parte de sus acciones las elige al azar.
    const tantea = repite && (rep[M.paso] || 0) > 0 && r() < 0.8;
    MO.jugar(M, tantea ? (as.length > 1 ? as.filter(a => a.id !== 'cerrar') : as)[Math.floor(r() * Math.max(1, as.length - 1))].id : BOT[nombre](M, as, r));
  }
  return { M, reps, n };
}
function corre(nombre, repite) {
  const t = { susto: 0, final: 0, der: {}, muertes: 0, suc: 0, est: 0, reps: 0, sinSuc: 0, llamadas: 0, vacias: 0, noacaba: 0, N: 200 };
  for (let s = 1; s <= 200; s++) {
    const { M, reps, n } = partidaBot(nombre, s, repite);
    if (M.cuenta.susto) t.susto++;
    if (M.vacia) t.vacias++; if (!M.fin) t.noacaba++;
    if (M.cuenta.llamadas > 200 && !repite) t.llamadas++;
    if (M.fin && M.fin.clase === 'final') { t.final++; if (M.cuenta.muertesGob + M.cuenta.retiros < 1) t.sinSuc++; }
    else if (M.fin) t.der[M.fin.id] = (t.der[M.fin.id] || 0) + 1;
    t.muertes += M.cuenta.muertesGob; t.suc += M.cuenta.sucesiones; t.est += M.cuenta.estaciones; t.reps += reps;
  }
  t.pct = 100 * t.final / t.N; return t;
}
const T = { pasivo: corre('pasivo'), azar: corre('azar'), listo: corre('listo'), listoRep: corre('listo', true) };
// listo sin repetir: ¿llega sin repetir? (misma cifra que T.listo)
console.log('\nbot            %final  derrotas                                  muertes/p  suces/p  estac/p  repet/p  susto%');
for (const [k, t] of Object.entries(T)) console.log(k.padEnd(14), (t.pct.toFixed(1) + '%').padStart(7), ' ', JSON.stringify(t.der).padEnd(40), (t.muertes / t.N).toFixed(2).padStart(9), (t.suc / t.N).toFixed(2).padStart(8), (t.est / t.N).toFixed(1).padStart(8), (t.reps / t.N).toFixed(2).padStart(8), Math.round(100 * t.susto / t.N));
ok(T.pasivo.pct === 0, 'pasivo: 0 % llega al final (' + T.pasivo.pct + ' %)');
ok(T.azar.pct < 15, 'azar: < 15 % llega al final (' + T.azar.pct + ' %)');
ok(T.listo.pct >= 50 && T.listo.pct <= 85, 'listo sin repetir: entre 50 % y 85 % (' + T.listo.pct + ' %)');
ok(T.listoRep.pct >= 90, 'listo con hasta 3 repeticiones por estación: ≥ 90 % (' + T.listoRep.pct + ' %)');
ok(Object.values(T).every(t => t.vacias === 0 && t.noacaba === 0), 'ningún bucle muerto: todas acaban y acciones nunca vacía');
ok(T.pasivo.llamadas + T.azar.llamadas + T.listo.llamadas === 0, 'toda partida sin repetir acaba en ≤ 200 llamadas');
for (const k of ['pasivo', 'azar', 'listo']) { const v = Object.values(T[k].der), tot = v.reduce((x, y) => x + y, 0), m = Math.max(0, ...v); ok(tot === 0 || m / tot <= 0.7, k + ': ninguna derrota pasa del 70 % de sus derrotas (' + (tot ? Math.round(100 * m / tot) : 0) + ' %)'); }
const tipos = new Set([...Object.keys(T.pasivo.der), ...Object.keys(T.azar.der), ...Object.keys(T.listo.der)]);
ok(tipos.size >= 5, 'al menos 5 tipos de derrota distintos entre los tres bots (' + tipos.size + ': ' + [...tipos].join(' ') + ')');
ok(T.listoRep.sinSuc / Math.max(1, T.listoRep.final) <= 0.05 && T.listo.sinSuc / Math.max(1, T.listo.final) <= 0.05, 'el gobernante muere o se retira al menos una vez en ≥ 95 % de épocas completas');
ok((T.listo.der.d11 || 0) > 0 && (T.listo.der.d11 || 0) / T.listo.N < 0.10, 'extinción (d11): le pasa al listo alguna vez y < 10 % (' + (100 * (T.listo.der.d11 || 0) / T.listo.N) + ' %)');
ok(T.listo.susto / T.listo.N >= 0.30, 'el listo pasa por una crisis de nivel 3 en ≥ 30 % de partidas (' + Math.round(100 * T.listo.susto / T.listo.N) + ' %)');
{ const a = partidaBot('listo', 11).M, b = partidaBot('listo', 12).M, ta = a.cronica.map(x => x.texto).join('|'), tb = b.cronica.map(x => x.texto).join('|');
  ok(ta !== tb, 'criterio de oro: dos semillas cuentan crónicas distintas'); }
console.log(mal ? '\n' + mal + ' fallo(s)' : '\nTodo bien');
process.exit(mal ? 1 : 0);
