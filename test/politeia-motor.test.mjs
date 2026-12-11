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
// PN10: la votación ya no es por umbral; con todos a favor sale, con todos en contra no (el voto por grupos queda en la crónica).
{ const M = MO.nueva({ semilla: 9 }); M.bandos.llanura.apoyo = 95; M.bandos.costa.apoyo = 95; M.bandos.montana.apoyo = 95;
  const plata0 = M.ciudad.plata; MO.jugar(M, 'ley_seisactia', { arg: 'ricos' });
  const l = M.cronica.filter(c => c.tipo === 'ley').pop();
  ok(M.leyes.seisactia === 'en_pie' && l && l.texto.includes('aprueba') && /Sí: .*; No: .*manos contra/.test(l.texto) && M.ciudad.plata === plata0 - 8, 'ley aprobada: en pie, cuesta 8 y la crónica dice el voto («' + (l && l.texto) + '»)');
  const N = MO.nueva({ semilla: 9 }); N.bandos.llanura.apoyo = 5; N.bandos.costa.apoyo = 5; N.bandos.montana.apoyo = 5; const p0 = N.ciudad.plata; MO.jugar(N, 'ley_seisactia', { arg: 'pobres' });
  const l2 = N.cronica.filter(c => c.tipo === 'ley').pop();
  ok(!N.leyes.seisactia && l2.texto.includes('rechaza') && /manos contra/.test(l2.texto) && N.ciudad.plata === p0 && N.ratos === 3, 'ley rechazada: no se paga, gasta un rato y la crónica dice el voto («' + l2.texto + '»)'); }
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

// ---- PN2, encargo 3: los 10 finales, su orden y la crónica. ----
const fin11 = (mod, sem) => { const M = MO.nueva({ semilla: sem || 3 }); M.paso = 11; joven(M); M.crisis = []; mod(M); MO.cerrar(M); return M; };
const LEY3 = M => { for (const l of ['seisactia', 'clases', 'heliea']) M.leyes[l] = 'en_pie'; };
const FIN = {
  salvador: M => { M.logros.salamina = true; M.ciudad.naves = 100; },
  democracia: M => { M.leyes.tribus = 'en_pie'; M.ciudad.concordia = 60; },
  legislador: LEY3,
  hegemonia: M => { M.islas = ['ceos', 'naxos', 'citnos']; },
  dinastia: M => { M.linaje = [{ id: 'solon', nombre: 'Solón', casa: 'codro', desde: -594, hasta: -560, como: 'inicio' }, { id: 'focilo', nombre: 'Fócilo', casa: 'codro', desde: -560, hasta: -520, como: 'heredero' }, { id: 'solon', nombre: 'Nieto', casa: 'codro', desde: -520, hasta: null, como: 'heredero' }]; },
  edad_oro: M => { M.obras = ['panateneas', 'olimpieo', 'tragedia']; },
  metropoli: M => { M.colonias = ['sigeo', 'lemnos']; },
  comercio: M => { M.rutas = ['ponto', 'egipto', 'occidente']; },
  retiro_sabio: M => { M.logros.retiroSabio = true; },
  ciudad_libre: () => {}
};
for (const f of MO.datos.FINALES) {
  const M = fin11(FIN[f.id]);
  ok(M.fin && M.fin.clase === 'final' && M.fin.id === f.id && M.fin.nombre === f.nombre && M.fin.anio === -479 && M.fin.legado && M.fin.texto === f.texto && Array.isArray(M.fin.rozados), 'final «' + f.id + '»: sale al cerrar el paso 11 (' + (M.fin && M.fin.id) + ')');
  ok(M.linaje[M.linaje.length - 1].hasta === -479, 'final «' + f.id + '»: el último tramo del linaje queda cerrado en 479');
}
{ const M = fin11(M => { FIN.salvador(M); LEY3(M); });
  const r = M.fin.rozados.find(x => x.id === 'legislador');
  ok(M.fin.id === 'salvador' && r && r.cumplido, 'prioridad: con salvador y legislador a la vez gana salvador y legislador sale en rozados');
  const N = fin11(M => { M.ciudad.naves = 70; LEY3(M); }), s = N.fin.rozados.find(x => x.id === 'salvador');
  ok(N.fin.id === 'legislador' && s && s.falta === 'te faltaron 30 naves', 'rozado: «' + (s && s.falta) + '» (legislador gana, salvador a 70 naves)');
  const H = fin11(M => { M.islas = ['ceos', 'naxos', 'citnos']; M.leyes.seisactia = 'en_pie'; M.leyes.clases = 'en_pie'; }), l = H.fin.rozados.find(x => x.id === 'legislador');
  ok(H.fin.id === 'hegemonia' && l && l.falta === 'te faltó una ley', 'rozado: «' + (l && l.falta) + '»');
  const I = fin11(M => { LEY3(M); M.islas = ['ceos']; }); ok(I.fin.id === 'legislador' && !I.fin.rozados.some(x => x.id === 'hegemonia'), 'sin progreso ≥ 0,5 (1 de 3 islas) no sale rozado'); }
{ const M = fin11(M => { LEY3(M); M.rutas = ['ponto', 'egipto']; M.logros.crisisVencidas = 2; M.logros.nivel3Vencidas = 1; }), c = MO.cronica(M);
  ok(c.clase === 'final' && c.id === 'legislador' && c.parrafos.length >= 4 && c.parrafos.length <= 5 && c.parrafos.every(p => p.length > 20), 'crónica de final: 4–5 párrafos (' + c.parrafos.length + ')');
  ok(c.trama.id === 'viaje' && c.trama.nombre === 'Viaje y regreso' && c.trama.linea.includes('legislador') && c.titulo === 'Crónica de Atenas, 594–479 a.C.', 'crónica de final: trama «' + c.trama.id + '» y título');
  ok(c.deVerdad.length === 13 && c.deVerdad.every(d => d.texto && d.fuente) && c.legado === M.fin.legado && c.rozados.length === M.fin.rozados.length, 'crónica de final: lo que pasó de verdad (12 pasos y cierre), legado y rozados');
  ok(c.personajes.some(p => !p.real && p.etiqueta === 'licencia de juego') && c.personajes.some(p => p.real && p.etiqueta !== 'licencia de juego'), 'crónica: personajes con etiqueta (inventados dicen licencia de juego)');
  { const t = c.parrafos.join(' ').replace(/de \d+ a (\d+ a\.C\.)/g, '').replace(/\d+ a\.C\./g, '').replace(/\d+ (leyes|crisis|estuvieron|años)/g, ''); ok(!/\d/.test(t) && !/concordia/i.test(t), 'crónica: sin cifras de juego crudas'); }
  const sv = fin11(M => { M.logros.salamina = true; M.ciudad.naves = 100; }), r = fin11(FIN.ciudad_libre); r.cuenta.repeticiones = 1;
  ok(MO.cronica(sv).trama.id === 'monstruo' && MO.cronica(fin11(FIN.dinastia)).trama.id === 'pobre_rico' && MO.cronica(fin11(FIN.democracia)).trama.id === 'comedia' && MO.cronica(fin11(FIN.comercio)).trama.id === 'busqueda' && MO.cronica(r).trama.id === 'renacimiento', 'tramas: salvador, dinastía, democracia, comercio y renacimiento tras repetir');
  const nl = fin11(FIN.ciudad_libre); nl.logros.nivel3Vencidas = 1; ok(MO.cronica(nl).trama.id === 'monstruo' && MO.cronica(fin11(FIN.ciudad_libre)).trama.id === 'viaje', 'ciudad_libre: monstruo si venció una crisis de nivel 3, si no viaje y regreso'); }
{ let Dm = null; for (let s = 1; s <= 60 && !Dm; s++) { const M = MO.nueva({ semilla: s }); let n = 0; while (!M.fin && n++ < 200) MO.jugar(M, 'cerrar'); if (M.fin && M.fin.clase === 'derrota') Dm = M; }
  const c = MO.cronica(Dm);
  ok(Dm.fin.nombre && c.clase === 'derrota' && c.id === Dm.fin.id && c.trama.id === 'tragedia' && c.parrafos.length >= 4 && c.parrafos.length <= 5 && c.titulo === 'Crónica de Atenas, 594–' + Math.abs(Dm.fin.anio) + ' a.C.' && c.deVerdad.length >= 1 && c.deVerdad.length <= 12, 'crónica de derrota (' + Dm.fin.id + '): nombre en fin, tragedia, 4–5 párrafos, título con el año');
  const M0 = MO.nueva({ semilla: 5 }), c0 = MO.cronica(M0); ok(c0.clase === 'curso' && c0.parrafos.length >= 4 && c0.deVerdad.length === 1 && c0.id === null, 'crónica en curso (fin = null): sirve y trae 1 paso'); }

// ---- Bots y metas (gobierno/specs/PL10-PN1.md). 200 semillas por bot. ----
const rngB = s => () => { s = (s + 0x6D2B79F5) | 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const sorted = M => Object.keys(M.bandos).sort((x, y) => M.bandos[x].apoyo - M.bandos[y].apoyo);
// Lo urgente: bando hundido, crisis y amenazas nuevas (MO.amenazas). `nivel`: desde qué nivel de crisis se atiende.
function urgente(M, as, nivel, prev) {
  const ids = as.map(a => a.id), crisis = M.crisis.slice().sort((x, y) => y.nivel - x.nivel), bajo = sorted(M)[0];
  if (M.bandos[bajo].apoyo < 20 && ids.includes('favor_' + bajo) && !crisis.some(c => c.nivel >= 3)) return 'favor_' + bajo;
  const atiende = niv => { for (const c of crisis) if (c.nivel >= niv) for (const k of ['a', 'b']) { const id = 'atender_' + k + ':' + c.tipo; if (ids.includes(id)) return id; } return null; };
  const cr = atiende(Math.max(nivel, 2)); if (cr) return cr;
  if (prev && M.ciudad.piedad < 28 && ids.includes('ofrenda')) return 'ofrenda';
  if (prev && M.ciudad.grano < 25 && ids.includes('comerciar')) return 'comerciar';
  if (prev && M.paso >= 8 && Object.values(M.bandos).filter(b => b.apoyo < 40).length >= 2 && ids.includes('favor_' + bajo)) return 'favor_' + bajo;
  for (const am of MO.amenazas(M)) {
    if (am.derrota === 'd1' && Object.values(M.bandos).filter(b => b.apoyo < 35).length >= 2) { const f = 'favor_' + bajo; if (ids.includes(f)) return f; if (ids.includes('discurso')) return 'discurso'; }
    if (am.derrota === 'd8') { if (ids.includes('juicio_amigos')) return 'juicio_amigos'; if (ids.includes('juicio_pagar')) return 'juicio_pagar'; if (ids.includes('gravar')) return 'gravar'; }
    if (am.derrota === 'd7') { if (ids.includes('gravar')) return 'gravar'; if (ids.includes('prestamo')) return 'prestamo'; }
  }
  return atiende(nivel);
}
function resto(M, as, retiro) {
  const ids = as.map(a => a.id);
  for (const id of ['boda', 'educar', 'presentar']) if (ids.includes(id) && !(id === 'boda' && MO.edad(M, M.gobernante) > 50)) return id;
  if (ids.includes('salud')) return 'salud';
  const b = sorted(M)[0];
  if (M.bandos[b].apoyo < 45 && ids.includes('favor_' + b)) return 'favor_' + b;
  if (M.ciudad.piedad < 40 && ids.includes('ofrenda')) return 'ofrenda';
  if (M.ciudad.grano < 35 && ids.includes('comerciar')) return 'comerciar';
  if (M.ciudad.plata < 25 && ids.includes('gravar')) return 'gravar';
  if (ids.includes('retirar') && MO.edad(M, M.gobernante) >= (retiro || 62)) return 'retirar';
  return 'cerrar';
}
const primero = (ids, lista) => lista.find(id => ids.includes(id)) || null;
const apoya = (M, ids) => { const b = sorted(M); return M.bandos[b[1]].apoyo < 46 && ids.includes('favor_' + b[1]) ? 'favor_' + b[1] : null; };
// Metas: qué hace cada bot cuando no hay crisis de nivel ≥ 2 ni amenaza. Devuelve una acción o null.
const META = {
  legislador: (M, ids) => { const l = primero(ids, ['ley_seisactia', 'ley_clases', 'ley_heliea']); return l && (apoya(M, ids) || l); },
  democracia: (M, ids) => { if (ids.includes('ley_tribus')) return apoya(M, ids) || 'ley_tribus'; if (M.paso >= 6 && M.ciudad.concordia < 56 && ids.includes('discurso')) return 'discurso'; return null; },
  salvador: (M, ids) => {
    if (M.paso >= 9 && ids.includes('ley_naval')) return apoya(M, ids) || 'ley_naval';
    if (M.paso >= 6 && M.ciudad.naves < 100 && ids.includes('naves') && M.ciudad.plata >= 30) return 'naves'; return null; },
  hegemonia: (M, ids) => { const i = ids.find(x => x.startsWith('isla_')); if (i) return i; if (M.paso >= 6 && M.ciudad.naves < 50 && ids.includes('naves')) return 'naves'; return null; },
  dinastia: (M, ids) => primero(ids, ['boda', 'educar', 'presentar']) || (ids.includes('retirar') && MO.edad(M, M.gobernante) >= 50 ? 'retirar' : null),
  edad_oro: (M, ids) => ids.find(x => x.startsWith('obra_')) || null,
  metropoli: (M, ids) => ids.find(x => x.startsWith('colonia_')) || null,
  comercio: (M, ids) => ids.find(x => x.startsWith('ruta_')) || null,
  retiro_sabio: (M, ids) => {
    const ok = M.ciudad.concordia >= 60 && Object.values(M.bandos).every(b => b.apoyo >= 40) && !M.crisis.some(c => c.nivel >= 2), bajo = sorted(M)[0];
    if (ids.includes('retirar')) return ok ? 'retirar' : (M.ciudad.concordia < 60 && ids.includes('discurso') ? 'discurso' : (M.bandos[bajo].apoyo < 40 && ids.includes('favor_' + bajo) ? 'favor_' + bajo : null));
    return primero(ids, ['boda', 'educar', 'presentar']); }
};
const BOT = {
  pasivo: () => 'cerrar',
  azar: (M, as, r) => as[Math.floor(r() * as.length)].id,
  // Listo: primero lo grave (crisis ≥ 2, amenazas), luego la casa (boda, educar, presentar), luego las crisis menores.
  listo: (M, as) => urgente(M, as, 2) || primero(as.map(a => a.id), ['boda', 'educar', 'presentar']) || urgente(M, as, 0) || resto(M, as),
  // Temerario: zarpa siempre con la salida b de la guerra y pide préstamos para pagarla.
  temerario: (M, as) => { const ids = as.map(a => a.id); for (const c of M.crisis) if (c.tipo === 'guerra' && ids.includes('atender_b:guerra')) return 'atender_b:guerra'; if (M.ciudad.plata < 25 && ids.includes('prestamo')) return 'prestamo'; return urgente(M, as, 0) || (ids.includes('naves') && M.ciudad.naves < 60 && M.ciudad.plata >= 30 ? 'naves' : resto(M, as)); }
};
// Antes de lo urgente: Salamina (paso 11) se atiende con naves y con ≥ 100 de ellas; si faltan, se encargan.
const PRE = { salvador: (M, ids) => { if (M.paso !== 11 || !M.crisis.some(c => c.tipo === 'guerra')) return null; if (M.ciudad.naves < 100 && ids.includes('naves')) return 'naves'; return ids.includes('atender_b:guerra') ? 'atender_b:guerra' : null; } };
for (const f of Object.keys(META)) BOT['meta_' + f] = (M, as) => (PRE[f] && PRE[f](M, as.map(a => a.id))) || urgente(M, as, 3, true) || (M.crisis.filter(c => c.nivel >= 2).length <= 1 && META[f](M, as.map(a => a.id))) || urgente(M, as, 2, true) || META[f](M, as.map(a => a.id)) || urgente(M, as, 0) || resto(M, as, f === 'dinastia' ? 50 : 62);
const META_BOTS = Object.keys(META).map(f => 'meta_' + f);
const cn2 = o => JSON.stringify(Object.keys(o).sort().map(k => [k, o[k]]));
const AUD = { amen: 0, sinSalida: 0, libroMal: 0, libroN: 0 };
function audita(M, as) {
  for (const am of MO.amenazas(M)) { AUD.amen++; if (!am.salidas.some(s => as.some(a => a.id === s)) && !as.some(a => a.id === 'gravar' || a.id === 'prestamo')) AUD.sinSalida++; }
}
function partidaBot(nombre, sem, repite, aud) {
  let M = MO.nueva({ semilla: sem }), n = 0; const r = rngB(sem * 7 + 3), rep = {}; let reps = 0;
  while (n++ < 400) {
    if (M.fin) {
      if (M.fin.clase === 'derrota' && repite && (rep[M.paso] || 0) < 3) { rep[M.paso] = (rep[M.paso] || 0) + 1; M = MO.repetir(M); reps++; continue; }
      break;
    }
    const as = MO.acciones(M); if (!as.length) { M.vacia = true; break; }
    if (aud) audita(M, as);
    const tantea = repite && (rep[M.paso] || 0) > 0 && r() < 0.8;
    const id = tantea ? (as.length > 1 ? as.filter(a => a.id !== 'cerrar') : as)[Math.floor(r() * Math.max(1, as.length - 1))].id : BOT[nombre](M, as, r);
    if (aud && !repite) {
      const a0 = MO.foto2(M), ratos = M.ratos; MO.jugar(M, id);
      if (id !== 'cerrar' && ratos > 1) { AUD.libroN++; const e = M.libro.slice(-1)[0]; if (!e || e.que !== id || cn2(e.cambios) !== cn2(MO.dif(a0, MO.foto2(M)))) AUD.libroMal++; }
    } else MO.jugar(M, id);
  }
  return { M, reps, n };
}
const AVISO = { malos: 0, tot: 0, d11: 0 };
function corre(nombre, repite) {
  const t = { susto: 0, final: 0, der: {}, fin: {}, muertes: 0, suc: 0, est: 0, reps: 0, sinSuc: 0, llamadas: 0, vacias: 0, noacaba: 0, N: 200 };
  for (let s = 1; s <= 200; s++) {
    const { M, reps, n } = partidaBot(nombre, s, repite, !repite);
    if (M.cuenta.susto) t.susto++;
    if (M.vacia) t.vacias++; if (!M.fin) t.noacaba++;
    if (M.cuenta.llamadas > 200 && !repite) t.llamadas++;
    if (M.fin && M.fin.clase === 'final') { t.final++; t.fin[M.fin.id] = (t.fin[M.fin.id] || 0) + 1; if (M.cuenta.muertesGob + M.cuenta.retiros < 1) t.sinSuc++; }
    else if (M.fin) { t.der[M.fin.id] = (t.der[M.fin.id] || 0) + 1; AVISO.tot++; if (M.fin.id === 'd11') AVISO.d11++; else if (!(M.avisos[M.fin.id] < M.paso)) AVISO.malos++; }
    t.muertes += M.cuenta.muertesGob; t.suc += M.cuenta.sucesiones; t.est += M.cuenta.estaciones; t.reps += reps;
  }
  t.pct = 100 * t.final / t.N; return t;
}
// Auxiliares: solo para que salgan derrotas que los otros bots evitan.
const sin = (as, f) => as.filter(a => !f(a.id));
BOT.tirano = (M, as) => { const ids = as.map(a => a.id); if (M.juicio && ids.includes('juicio_pagar')) return 'juicio_pagar'; if (ids.includes('prestamo')) return 'prestamo'; for (const c of M.crisis) if (c.tipo === 'hambre') for (const k of ['a', 'b']) if (ids.includes('atender_' + k + ':hambre')) return 'atender_' + k + ':hambre'; if (ids.includes('favor_montana')) return 'favor_montana'; if (ids.includes('gravar')) return 'gravar'; if (ids.includes('prestamo')) return 'prestamo'; return 'cerrar'; };
BOT.marino = (M, as) => { const ids = as.map(a => a.id); if (M.crisis.some(c => c.tipo === 'guerra') && ids.includes('atender_b:guerra')) return 'atender_b:guerra'; return BOT.listo(M, sin(as, id => id === 'prestamo' || id.startsWith('isla_'))); };
BOT.descuidado = (M, as) => { const r = BOT.listo(M, sin(as, id => ['boda', 'educar', 'presentar', 'retirar'].includes(id) || id.startsWith('favor_'))); return r === 'cerrar' && as.some(a => a.id === 'gravar') ? 'gravar' : r; };
// CA9: siempre la primera acción que da el motor.
BOT.primera = (M, as) => as[0].id;
const T = { primera: corre('primera'), pasivo: corre('pasivo'), azar: corre('azar'), listo: corre('listo'), listoRep: corre('listo', true), temerario: corre('temerario'), tirano: corre('tirano'), marino: corre('marino'), descuidado: corre('descuidado') };
for (const m of META_BOTS) T[m] = corre(m);
// listo sin repetir: ¿llega sin repetir? (misma cifra que T.listo)
console.log('\nbot               %final  derrotas                                  finales que salen                          muert/p  susto%');
for (const [k, t] of Object.entries(T)) console.log(k.padEnd(18), (t.pct.toFixed(1) + '%').padStart(6), ' ', JSON.stringify(t.der).padEnd(40), JSON.stringify(t.fin).padEnd(42), (t.muertes / t.N).toFixed(2).padStart(7), Math.round(100 * t.susto / t.N).toString().padStart(6));
ok(T.pasivo.pct === 0, 'pasivo: 0 % llega al final (' + T.pasivo.pct + ' %)');
ok(T.azar.pct < 15, 'azar: < 15 % llega al final (' + T.azar.pct + ' %)');
ok(T.listo.pct >= 50 && T.listo.pct <= 90, 'listo sin repetir: entre 50 % y 90 % (' + T.listo.pct + ' %)');
ok(T.listoRep.pct >= 90, 'listo con hasta 3 repeticiones por estación: ≥ 90 % (' + T.listoRep.pct + ' %)');
ok(Object.values(T).every(t => t.vacias === 0 && t.noacaba === 0), 'ningún bucle muerto: todas acaban y acciones nunca vacía');
ok(T.pasivo.llamadas + T.azar.llamadas + T.listo.llamadas === 0, 'toda partida sin repetir acaba en ≤ 200 llamadas');
for (const k of ['pasivo', 'azar', 'listo']) { const v = Object.values(T[k].der), tot = v.reduce((x, y) => x + y, 0), m = Math.max(0, ...v); ok(tot === 0 || m / tot <= 0.7, k + ': ninguna derrota pasa del 70 % de sus derrotas (' + (tot ? Math.round(100 * m / tot) : 0) + ' %)'); }
const tipos = new Set([...Object.keys(T.pasivo.der), ...Object.keys(T.azar.der), ...Object.keys(T.listo.der)]);
ok(tipos.size >= 5, 'al menos 5 tipos de derrota distintos entre los tres bots (' + tipos.size + ': ' + [...tipos].join(' ') + ')');
ok(T.listoRep.sinSuc / Math.max(1, T.listoRep.final) <= 0.05 && T.listo.sinSuc / Math.max(1, T.listo.final) <= 0.05, 'el gobernante muere o se retira al menos una vez en ≥ 95 % de épocas completas');
ok((T.listo.der.d11 || 0) / T.listo.N < 0.10, 'extinción (d11): < 10 % de las partidas del listo; ningún bot la logra (los apoyos derivan a 50, el jefe del bando fuerte siempre hereda) y la cubre la prueba directa de sucesión (c) (algún bot: ' + Object.values(T).some(t => (t.der.d11 || 0) > 0) + '; listo: ' + (100 * (T.listo.der.d11 || 0) / T.listo.N) + ' %)');
ok(T.listo.susto / T.listo.N >= 0.30, 'el listo pasa por una crisis de nivel 3 en ≥ 30 % de partidas (' + Math.round(100 * T.listo.susto / T.listo.N) + ' %)');
// ---- PN2, encargo 4: metas del §8 con todos los bots. ----
{ const todasDer = new Set(), todosFin = new Set();
  for (const t of Object.values(T)) { for (const k of Object.keys(t.der)) todasDer.add(k); for (const k of Object.keys(t.fin)) todosFin.add(k); }
  const faltD = Array.from({ length: 11 }, (_, i) => 'd' + (i + 1)).filter(d => d !== 'd11' && !todasDer.has(d)), faltF = MO.datos.FINALES.map(f => f.id).filter(f => !todosFin.has(f));
  ok(faltD.length === 0, 'cada una de las 10 derrotas alcanzables (d11 solo por prueba directa) sale al menos una vez entre todos los bots (faltan: ' + (faltD.join(' ') || 'ninguna') + ')');
  ok(faltF.length === 0, 'cada uno de los 10 finales sale al menos una vez entre todos los bots (faltan: ' + (faltF.join(' ') || 'ninguno') + ')'); }
ok(AVISO.tot > 0 && AVISO.malos / (AVISO.tot - AVISO.d11 || 1) <= 0.05, '≥ 95 % de derrotas avisadas en un paso anterior (' + AVISO.malos + ' sin aviso de ' + (AVISO.tot - AVISO.d11) + '; d11 excusada: ' + AVISO.d11 + ')');
ok(AUD.libroMal === 0 && AUD.libroN > 1000, 'el libro cuadra en los bots (' + AUD.libroN + ' llamadas, ' + AUD.libroMal + ' desajustes)');
ok(AUD.amen > 0 && AUD.sinSalida === 0, 'toda amenaza tiene salida en acciones o gravar/prestamo en todos los estados de los bots (' + AUD.amen + ' amenazas, ' + AUD.sinSalida + ' sin salida)');
for (const m of META_BOTS) { const f = m.slice(5); ok((T[m].fin[f] || 0) >= 1 && (!['salvador', 'democracia', 'metropoli', 'comercio'].includes(f) || (T[m].fin[f] || 0) / T[m].N >= 0.30), m + ' llega a SU final «' + f + '» al menos una vez' + (['salvador', 'democracia', 'metropoli', 'comercio'].includes(f) ? ' y en ≥ 30 %' : '') + ' (' + (100 * (T[m].fin[f] || 0) / T[m].N).toFixed(1) + ' %)'); }
{ const a = partidaBot('listo', 11).M, b = partidaBot('listo', 12).M, ta = a.cronica.map(x => x.texto).join('|'), tb = b.cronica.map(x => x.texto).join('|');
  ok(ta !== tb, 'criterio de oro: dos semillas cuentan crónicas distintas'); }
{ const a = MO.cronica(partidaBot('listo', 11).M), b = MO.cronica(partidaBot('listo', 12).M);
  ok(a.parrafos.join('|') !== b.parrafos.join('|') && a.parrafos.length >= 4, 'dos semillas del bot listo dan crónicas de párrafos distintos');
  console.log('\n===== CRÓNICA, bot listo, semilla 11 =====\n' + a.titulo + ' [' + a.clase + ': ' + a.id + '] trama: ' + a.trama.nombre + ' — ' + a.trama.linea + '\n\n' + a.parrafos.join('\n\n') + '\n\nLegado: ' + a.legado + '\nRozados: ' + a.rozados.map(r => r.nombre + ' (' + r.falta + ')').join('; ') + '\nLo que pasó de verdad: ' + a.deVerdad.map(d => d.fecha + ' ' + d.texto).join(' | ') + '\nPersonajes: ' + a.personajes.map(p => p.nombre + (p.real ? '' : ' [' + p.etiqueta + ']')).join(', ') + '\n'); }

// ---- PN8: Dilema 1 y criterios CA8–CA12 (gobierno/specs/POLITEIA.md). ----
{ const D = MO.datos;
  // Dilema 1: las tres salidas, juntas y primeras de la Asamblea en la primavera de 594; cada una baja algo.
  const M = MO.nueva({ semilla: 5 }), asam = MO.acciones(M).filter(a => a.lugar === 'asamblea').map(a => a.id);
  ok(asam.slice(0, 3).join() === 'ley_seisactia,ley_reparto,ley_intereses' && M.anio === -594 && M.estacion === 'primavera', 'CA8 dilema 1: las tres salidas son las tres primeras de la Asamblea en la primavera de 594 (' + asam.join(' ') + ')');
  ok(!asam.includes('atender_a:deudas'), 'CA8 dilema 1: mientras está abierto, «Cancelar las deudas» no compite con «Quitar las cargas»');
  const prueba = (id) => { const N = MO.nueva({ semilla: 5 }), a = MO.foto2(N); MO.jugar(N, id); return { N, d: MO.dif(a, MO.foto2(N)) }; };
  const A = prueba('ley_seisactia'), B = prueba('ley_reparto'), C = prueba('ley_intereses');
  ok(A.d.montana > 0 && A.d.llanura < 0 && A.d.costa < 0 && A.d.plata < 0 && !A.N.crisis.some(c => c.tipo === 'deudas') && A.N.cronica.some(c => c.texto === D.TEXTOS.resueltaTu.deudas), '(a) Quitar las cargas: gana la Montaña, pierden Llanura, Costa y plata; las deudas quedan atrás «lo hiciste tú» (' + JSON.stringify(A.d) + ')');
  ok(B.d.montana >= 15 && B.d.llanura <= -15 && MO.amenazas(B.N).some(x => x.derrota === 'd3' && x.cuando === 'al cerrar'), '(b) Repartir la tierra: la Montaña gana mucho, la Llanura baja mucho y queda un golpe «al cerrar» (' + JSON.stringify(B.d) + ')');
  ok(C.d.llanura > 0 && C.d.montana < 0 && C.N.crisis.some(c => c.tipo === 'deudas') && !C.N.cronica.some(c => /queda.? atrás/.test(c.texto)) && C.N.cronica.some(c => c.texto === D.TEXTOS.sigue.deudas), '(c) Bajar los intereses: gana la Llanura, baja la Montaña, la crisis de deudas sigue y la crónica no dice «queda atrás» (' + JSON.stringify(C.d) + ')');
  ok(MO.acciones(A.N).every(a => !['ley_reparto', 'ley_intereses'].includes(a.id)), 'dilema 1: aprobada una salida, las otras dos se retiran');
  ok(['seisactia', 'reparto', 'intereses'].every(id => { const l = D.LEYES.find(x => x.id === id); return l.fuente && ['histórico', 'probable', 'licencia de juego'].includes(l.etiqueta); }), 'dilema 1: cada salida lleva etiqueta y fuente');
  // Verdad en el resumen: cerrar sin tocar las deudas no dice «queda atrás».
  { const P = MO.nueva({ semilla: 5 }); MO.jugar(P, 'cerrar'); const t = P.cronica.map(c => c.texto); ok(!t.some(x => /queda.? atrás/.test(x)) && t.includes(D.TEXTOS.sigue.deudas), 'resumen: sin actuar, las deudas «siguen ahogando a la Montaña» y nada «queda atrás»'); }

  // CA8: toda acción de dilema/atender/ley ofrecida baja algo (efecto o coste), en 200 semillas del bot al azar.
  const baja = id => {
    let x;
    if (id.startsWith('atender_')) { const [k, t] = id.slice(8).split(':'); x = D.CRISIS[t][k]; }
    else x = D.LEYES.find(l => 'ley_' + l.id === id);
    const co = x.coste || {}, ef = x.ef || {};
    return (co.plata > 0 || co.grano > 0) || Object.values(ef.ciudad || {}).some(v => v < 0) || Object.values(ef.bandos || {}).some(v => v < 0);
  };
  const vistas = new Set(), sinBaja = new Set();
  for (let s = 1; s <= 200; s++) { const N = MO.nueva({ semilla: s }), r = rngB(s); let k = 0;
    while (!N.fin && k++ < 300) { const as = MO.acciones(N); for (const a of as) if (/^(atender_|ley_)/.test(a.id)) { vistas.add(a.id); if (!baja(a.id)) sinBaja.add(a.id); } MO.jugar(N, as[Math.floor(r() * as.length)].id); } }
  ok(vistas.size >= 10 && sinBaja.size === 0, 'CA8: 100 % de las acciones de dilema, atender o ley ofrecidas bajan algún bando o recurso (' + vistas.size + ' distintas; sin bajada: ' + ([...sinBaja].join(' ') || 'ninguna') + ')');

  // CA9: «siempre la primera» ≤ 40 %; listo 50–90 %; diferencia ≥ 30 puntos.
  const pPri = T.primera.pct;
  ok(pPri <= 40 && T.listo.pct >= 50 && T.listo.pct <= 90 && T.listo.pct - pPri >= 30, 'CA9: siempre la primera ' + pPri + ' % (≤ 40), listo ' + T.listo.pct + ' % (50–90), diferencia ' + (T.listo.pct - pPri) + ' puntos (≥ 30)');

  // CA10 y CA11: por cada paso de estación, crisis atendidas que vuelven sin causa y crisis nuevas.
  let sinCausa = 0, vueltas = 0, tr = 0, nuevas = 0, maxN = 0;
  for (const bot of ['listo', 'azar', 'pasivo']) for (let s = 1; s <= 200; s++) {
    const N = MO.nueva({ semilla: s }), r = rngB(s * 7 + 3); let k = 0, atend = {};
    while (!N.fin && k++ < 400) {
      const as = MO.acciones(N), id = BOT[bot](N, as, r), p = N.paso, ini = N.cronica.length;
      // Estado justo antes de cerrar: la misma acción sobre una copia que no cierra.
      const C = JSON.parse(JSON.stringify(N)); C.ratos = 99; if (id !== 'cerrar') MO.jugar(C, id);
      MO.jugar(N, id);
      if (id.startsWith('atender_') || /^ley_(seisactia|reparto|intereses)$/.test(id)) { const t = id.startsWith('ley_') ? 'deudas' : id.split(':')[1], cc = C.crisis.find(x => x.tipo === t); if (!cc || cc.atend) atend[t] = true; } // atendida de verdad (no la flota que naufraga)
      if (N.paso === p) continue;
      // Ha cerrado: comparo con las crisis que había justo antes de cerrar.
      if (!N.fin) {
        const pre = C.crisis, causas = N.cronica.slice(ini).filter(c => c.tipo === 'causa').map(c => c.crisis);
        for (const t in atend) { const c = N.crisis.find(x => x.tipo === t), c0 = pre.find(x => x.tipo === t); if (c && (!c0 || c.nivel > c0.nivel)) { vueltas++; if (!causas.includes(t)) { sinCausa++; if (process.env.CA10) console.log('CA10?', bot, s, t, JSON.stringify(c0), JSON.stringify(c), JSON.stringify(N.cronica.slice(ini).map(x => x.tipo + ':' + x.texto))); } } }
        const nu = N.crisis.filter(c => !pre.some(x => x.tipo === c.tipo)).length; nuevas += nu; tr++; if (nu > maxN) maxN = nu;
      }
      atend = {};
    }
  }
  ok(sinCausa === 0, 'CA10: crisis atendidas que vuelven la estación siguiente sin causa contada en la crónica: ' + sinCausa + ' (vuelven con causa: ' + vueltas + ')');
  ok(nuevas / tr <= 1.5 && maxN <= 2, 'CA11: crisis nuevas por estación: media ' + (nuevas / tr).toFixed(2) + ' (≤ 1,5), máximo ' + maxN + ' (≤ 2)');

  // CA12: el bot pasivo recibe aviso en la estación ≤ 2 y un cambio visible (resumen.descuido), y no llega al final.
  let avis = 0, vis = 0;
  for (let s = 1; s <= 200; s++) { const N = MO.nueva({ semilla: s }); MO.jugar(N, 'cerrar'); if (!N.fin) MO.jugar(N, 'cerrar');
    if (Object.values(N.avisos).some(v => v <= 1)) avis++; if (MO.resumen(N).descuido >= 1 && N.cronica.some(c => c.texto === D.TEXTOS.descuido)) vis++; }
  ok(avis === 200 && vis === 200 && T.pasivo.pct === 0, 'CA12: pasivo avisado en la estación ≤ 2: ' + avis / 2 + ' %; cambio visible (resumen.descuido ≥ 1): ' + vis / 2 + ' %; llega al final: ' + T.pasivo.pct + ' %');
}
// ---- PN9: CA13 (sin acciones dobles), CA7 (glosas y erratas), CA5 (relevo), CA4 (salto), «Lo que te espera» y Timón. ----
{
  const D = MO.datos, V = require('../js/politeia-voces.js');
  // CA13: vector de efectos de cada acción del catálogo (coste, ciudad, bandos, renta). `mec`: mecánica propia (dos acciones con mecánica distinta no son dobles).
  const L = [], add = (id, coste, ef, mec, extra) => { const v = { plata: -((coste || {}).plata || 0), grano: -((coste || {}).grano || 0) };
    for (const k in ((ef || {}).ciudad || {})) v[k] = (v[k] || 0) + ef.ciudad[k]; for (const b in ((ef || {}).bandos || {})) v['b_' + b] = ef.bandos[b]; Object.assign(v, extra || {}); L.push({ id, v, mec }); };
  const ESP = ['boda', 'educar', 'presentar', 'retirar', 'salud', 'expedicion', 'devolver', 'juicio_amigos', 'juicio_pagar', 'prestamo'];
  for (const t in D.CRISIS) for (const k of ['a', 'b']) add('atender_' + k + ':' + t, D.CRISIS[t][k].coste, D.CRISIS[t][k].ef, 'atender:' + t);
  for (const x of D.ACCIONES) add(x.id, x.coste, x.ef, x.mec || (ESP.includes(x.id) ? x.id : ''));   // PS2: las intrigas tienen mecánica propia (x.mec)
  for (const l of D.LEYES) add('ley_' + l.id, l.coste, l.ef, l.resuelveDeudas || l.frenaDeudas ? 'atender:deudas' : 'ley' + (l.golpe ? ':golpe' : ''));
  for (const o of D.OBRAS) add('obra_' + o.id, o.coste, o.ef, 'obra');
  for (const r of D.RUTAS) add('ruta_' + r.id, r.coste, r.ef, 'ruta', { renta: r.renta * 4 });
  for (const c of D.COLONIAS) add('colonia_' + c.id, c.coste, c.ef, 'colonia');
  for (const i of D.ISLAS) add('isla_' + i.id, i.coste, i.ef, 'isla');
  const pares = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.mec !== b.mec) continue;
    const ks = new Set([...Object.keys(a.v), ...Object.keys(b.v)]); if ([...ks].every(k => Math.abs((a.v[k] || 0) - (b.v[k] || 0)) <= 2)) pares.push(a.id + '~' + b.id); }
  ok(pares.length === 0, 'PN9 CA13: ' + L.length + ' acciones del catálogo, pares con los mismos efectos ±2: ' + pares.length + (pares.length ? ' (' + pares.join(', ') + ')' : ''));

  // CA7: todos los textos de pantalla del motor y de las voces (sin fuentes ni etiquetas).
  const textos = [], junta = (o, k) => { if (typeof o === 'string') { if (!/^(fuente|etiqueta|id|lugar|casa|bando|tipo|derrota|dilema|contra|req|persona|como|causa)$/.test(k)) textos.push(o); } else if (o && typeof o === 'object') for (const j in o) junta(o[j], Array.isArray(o) ? k : j); };
  junta(D, ''); junta(V.LUGARES, '');
  const RARAS = [].concat(...Object.values(V.GLOSARIO).map(g => g.formas), ['stasis', 'horoi', 'eupátridas', 'pritaneo', 'Areópago', 'estratego', 'dracma', 'trirreme', 'Pnix', 'efebo', 'liturgia', 'hectémoros', 'arcontado', 'tiranicidas']);
  const conLetra = w => new RegExp('(^|[^\\p{L}])' + w + '(?![\\p{L}])', 'u');
  const salen = [...new Set(RARAS.filter(w => textos.some(t => conLetra(w).test(t))))], sinGlosa = salen.filter(w => !Object.values(V.GLOSARIO).some(g => g.formas.includes(w)));
  ok(salen.length > 0 && sinGlosa.length === 0, 'PN9 CA7: palabras raras en ' + textos.length + ' textos: ' + salen.length + ', con glosa ' + (salen.length - sinGlosa.length) + (sinGlosa.length ? ' (faltan: ' + sinGlosa.join(', ') + ')' : ''));
  ok(['Costa', 'Llanura', 'Montaña', 'arconte', 'horoi'].every(w => Object.values(V.GLOSARIO).some(g => g.formas.includes(w))), 'PN9 CA7: Costa, Llanura, Montaña, arconte y horoi están en el glosario');
  const vis = new Set(), g1 = V.glosar('La Costa pide al arconte que hable.', vis), g2 = V.glosar('La Costa insiste, arconte.', vis);
  ok(g1.includes('Costa (los del mar') && g1.includes('arconte (') && g2 === 'La Costa insiste, arconte.' && vis.has('costa'), 'PN9 CA7: glosar glosa la primera vez y no las siguientes: «' + g1 + '» / «' + g2 + '»');
  const errata = /(^|[^\p{L}])(a|de) el(?![\p{L}])/iu, malos = textos.filter(t => errata.test(t));

  // CA5 y CA4: 200 semillas con un bot al azar que a veces se retira.
  let cambios = 0, conRelevo = 0, saltos = 0, conSalto = 0, lineasMal = 0; const causas = {}, cortas = new Set(), frases = [];
  for (let s = 1; s <= 200; s++) {
    const N = MO.nueva({ semilla: s }); let k = 0, r = s * 2654435761 >>> 0;
    while (!N.fin && k++ < 400) {
      const as = MO.acciones(N); r = (Math.imul(r, 1103515245) + 12345) >>> 0;
      const id = as.some(a => a.id === 'retirar') && r % 3 === 0 ? 'retirar' : as[r % as.length].id, g0 = N.gobernante, p0 = N.paso, a0 = N.anio;
      MO.jugar(N, id);
      if (N.gobernante !== g0) { cambios++; const R = MO.resumen(N).relevo; if (R && R.a.id === N.gobernante && R.de.id === g0 && ['muerte', 'retiro', 'golpe'].includes(R.causa) && /^Ahora eres /.test(R.frase) && R.porque) { conRelevo++; causas[R.causa] = (causas[R.causa] || 0) + 1; frases.push(R.frase); } }
      if (N.paso !== p0 && !N.fin && N.anio - a0 > 1) { saltos++; const S = MO.resumen(N).salto; if (S && S.n === N.anio - a0 && S.largo === (S.n >= 10) && S.lineas.length >= 1 && S.lineas.length <= 3) conSalto++; else lineasMal++; if (S && S.lineas.length === 1) cortas.add(S.lineas[0]); if (S) frases.push(...S.lineas); }
    }
  }
  ok(cambios > 0 && conRelevo === cambios, 'PN9 CA5: cambios de gobernante ' + cambios + ', con relevo (causa y frase) ' + conRelevo + ' (' + JSON.stringify(causas) + '); en silencio: ' + (cambios - conRelevo));
  ok(saltos > 0 && conSalto === saltos, 'PN9 CA4: saltos de más de 1 año ' + saltos + ', con salto y ≤ 3 líneas ' + conSalto + '; líneas cortas distintas según lo hecho: ' + cortas.size);
  const malosF = frases.filter(t => errata.test(t));
  ok(malos.length === 0 && malosF.length === 0, 'PN9 CA7: erratas «a el»/«de el» en textos y frases de relevo y salto: ' + (malos.length + malosF.length));
  console.log('      ej.: ' + frases.find(f => /^Ahora eres/.test(f)) + ' | ' + [...cortas][0]);

  // «Lo que te espera» según la salida del dilema 1.
  const espera = ['nada', 'ley_seisactia', 'ley_reparto', 'ley_intereses'].map(id => { const N = MO.nueva({ semilla: 4 }); for (const b of ['llanura', 'costa', 'montana']) N.bandos[b].apoyo = 90; if (id !== 'nada') MO.jugar(N, id); const a = MO.resumen(N).amenazas.find(x => x.tipo === 'dilema'); return a ? a.texto : ''; });
  ok(new Set(espera.filter(Boolean)).size >= 3, 'PN9: «Lo que te espera» tras el dilema 1, textos distintos: ' + new Set(espera.filter(Boolean)).size + ' de 4');

  // Timón: una salida propia del motor en su puerta.
  const T0 = MO.nueva({ semilla: 4 }), tp = MO.acciones(T0).find(a => a.id === 'timon_prestar'), pl = T0.ciudad.plata; if (tp) MO.jugar(T0, 'timon_prestar');
  ok(!!tp && tp.lugar === 'puerta' && T0.ciudad.plata === pl - 6 && !MO.acciones(T0).some(a => a.id === 'timon_prestar'), 'PN9: «Prestarle a Timón de tu bolsa» (timon_prestar) en la puerta, cuesta 6 de plata y una vez por estación');
}
// ---- PN10: votación incierta (CA15), los 8 dilemas (CA14), mundo (CA16, CA23), gente real y frases (CA26, CA28). ----
{ const V = require('../js/politeia-voces.js'), ARGS = ['pobres', 'ricos', 'dioses'], D1 = ['seisactia', 'reparto', 'intereses'];
  // CA15: bot al azar (argumento al azar), ≥ 200 semillas: la primera votación del dilema 1 se pierde en 10–45 %.
  let vot = 0, perd = 0, forma = 0;
  for (let s = 1; s <= 500; s++) { const M = MO.nueva({ semilla: s }), r = rngB(s * 31 + 7); let k = 0, pri = null;
    while (!M.fin && M.paso <= 1 && k++ < 300) { const as = MO.acciones(M); MO.jugar(M, as[Math.floor(r() * as.length)].id, { arg: ARGS[Math.floor(r() * 3)] });
      const v = MO.resumen(M).votacion; if (pri === null && v && D1.includes(v.ley)) { pri = v.sale; if (v.grupos.length === 3 && v.grupos.reduce((n, g) => n + g.si + g.no, 0) >= 20 && v.oradores.length === 3 && v.oradores.every(o => o.nombre && o.frase && o.bando && ['contra', 'favor'].includes(o.postura)) && ARGS.includes(v.arg)) forma++; } }
    if (pri !== null) { vot++; if (!pri) perd++; } }
  const pp = 100 * perd / vot;
  console.log('PN10 votación del dilema 1 (bot azar, 500 semillas): ' + vot + ' votaciones, perdidas ' + pp.toFixed(1) + ' %');
  ok(vot >= 200 && pp >= 10 && pp <= 45, 'PN10 CA15: la votación del dilema 1 se pierde en el ' + pp.toFixed(1) + ' % (10–45 %, ' + vot + ' partidas)');
  ok(forma === vot, 'PN10 CA15: toda votación trae ≥ 20 manos en 3 grupos, el argumento y los 3 oradores con frase (' + forma + '/' + vot + ')');
  const tasa = {}; for (const a of ARGS) { let n = 0; for (let s = 1; s <= 300; s++) { const M = MO.nueva({ semilla: s }); MO.jugar(M, 'ley_seisactia', { arg: a }); if (M.votacion.sale) n++; } tasa[a] = 100 * n / 300; }
  const mejor = MO.mejorArg(MO.nueva({ semilla: 1 }), 'seisactia'), dif = Math.max(...Object.values(tasa)) - Math.min(...Object.values(tasa));
  console.log('PN10 «Quitar las cargas» sale según el argumento: ' + ARGS.map(a => a + ' ' + tasa[a].toFixed(0) + ' %').join(', ') + '; sin argumento elige «' + mejor + '»');
  ok(dif >= 15 && tasa[mejor] === Math.max(...Object.values(tasa)), 'PN10 CA15: el argumento importa (' + dif.toFixed(0) + ' puntos entre el mejor y el peor; ≥ 15) y sin argumento se usa el mejor');
  { const M = MO.nueva({ semilla: 9 }); for (const b of ['llanura', 'costa', 'montana']) M.bandos[b].apoyo = 5; MO.jugar(M, 'ley_seisactia', { arg: 'pobres' }); const w = MO.resumen(M).mundo;
    ok(!M.leyes.seisactia && w.timonVendido === true && w.horoi === 'en_pie', 'PN10 Historia 1: si no sale, los horoi siguen y Timón queda vendido'); }
  // CA14: bot de dilemas (elige al azar entre las salidas abiertas; si no, el bot listo; repite tras derrota).
  const SAL = MO.salidasDilemas(), todas = SAL.flatMap(d => d.salidas), vistas = new Set(), conCambio = new Set(), sinCambio = new Set(), leyesSenal = new Set();
  let horoiMal = 0, horoiN = 0, rescMal = 0, rescN = 0;
  const aplicada = (M, id) => id.startsWith('ley_') ? M.leyes[id.slice(4)] === 'en_pie' : (() => { const [d, s] = id.slice(4).split('_'); return (M.dilemas || {})[d] === s; })();
  for (let s = 1; s <= 300; s++) { let M = MO.nueva({ semilla: s }); const r = rngB(s * 17 + 3); let k = 0, arr = null, rep = 0;
    while (k++ < 600) {
      if (M.fin) { if (M.fin.clase === 'derrota' && rep++ < 15) { M = MO.repetir(M); if (!M.leyes.seisactia && !M.leyes.reparto) arr = null; continue; } break; }
      const as = MO.acciones(M), ab = as.filter(a => todas.includes(a.id) || /^ley_/.test(a.id));
      const id = ab.length && r() < 0.7 ? ab[Math.floor(r() * ab.length)].id : BOT.listo(M, as);
      const w0 = JSON.stringify(MO.resumen(M).mundo), p0 = M.paso, ya = todas.includes(id) && aplicada(M, id);
      MO.jugar(M, id, { arg: ARGS[Math.floor(r() * 3)] });
      const R = MO.resumen(M);
      if (todas.includes(id) && !ya && aplicada(M, id)) { vistas.add(id); (JSON.stringify(R.mundo) !== w0 ? conCambio : sinCambio).add(id); }
      if (/^ley_/.test(id) && M.leyes[id.slice(4)] === 'en_pie') { const l = MO.datos.LEYES.find(x => 'ley_' + x.id === id), sg = R.mundo.senales.find(x => x.ley === l.id);
        if (sg && sg.tipo === (l.pasos[0] <= 2 ? 'axon' : 'estela') && sg.etiqueta && sg.fuente) leyesSenal.add(l.dilema === 'deudas' ? 'dilema1' : l.id); }
      if ((M.leyes.seisactia === 'en_pie' || M.leyes.reparto === 'en_pie') && arr === null) arr = M.paso;
      if (arr !== null && M.paso > arr && M.paso !== p0) { horoiN++; if (R.mundo.horoi !== 'arrancados') horoiMal++; }
      if (id === 'ley_seisactia' && M.leyes.seisactia === 'en_pie' && M.paso === p0) { rescN++; if (!R.mundo.rescatados) rescMal++; }
    } }
  const falta = todas.filter(id => !vistas.has(id));
  console.log('PN10 dilemas: ' + SAL.length + ' con ' + todas.length + ' salidas; vistas ' + vistas.size + ', con cambio en el mundo ' + conCambio.size + (falta.length ? '; faltan ' + falta.join(' ') : ''));
  ok(SAL.length === 8 && SAL.every(d => d.salidas.length === 3) && falta.length === 0, 'PN10 CA14: 8 de 8 dilemas con sus 3 salidas, y los bots ven todas (' + vistas.size + '/' + todas.length + ')');
  ok(sinCambio.size === 0 && conCambio.size === todas.length, 'PN10 CA14: cada salida deja ≥ 1 cambio en resumen().mundo (sin cambio: ' + ([...sinCambio].join(' ') || 'ninguna') + ')');
  ok(MO.datos.DILEMAS.every(d => !d.salidas || (d.fuente && d.salidas.every(x => ['histórico', 'probable', 'licencia de juego'].includes(x.etiqueta)))), 'PN10: cada dilema lleva fuente y cada salida su etiqueta');
  ok(horoiN > 100 && horoiMal === 0, 'PN10 CA16: tras la seisactía o el reparto, 0 horoi en todas las estaciones siguientes (' + horoiN + ' estaciones, ' + horoiMal + ' con horoi)');
  ok(rescN > 0 && rescMal === 0, 'PN10 CA16: la estación de la seisactía llega el barco de rescatados (' + rescN + ' veces)');
  ok(['dilema1', 'clases', 'heliea', 'tribus', 'naval'].every(x => leyesSenal.has(x)), 'PN10 CA23: 5 de 5 leyes con su señal (axones o estela, con fuente): ' + [...leyesSenal].join(', '));
  { const M = MO.nueva({ semilla: 2 }); MO.jugar(M, 'cerrar'); const w = () => MO.resumen(M).mundo, a = MO.acciones(M).find(x => x.id === 'dil_epimenides_desterrar');
    if (a) MO.jugar(M, a.id); const n0 = w().megaclesFuera; MO.jugar(M, 'cerrar');
    ok(!!a && a.lugar === 'santuario' && M.anio === -590 && n0 === 3 && w().megaclesFuera === 2, 'PN10 dilema 4: en el santuario en 594; desterrar deja a Megacles fuera 3 estaciones y la cuenta baja (' + n0 + ' → ' + w().megaclesFuera + ')'); }
  // CA26: estaciones 1–3, gente con nombre que habla; CA28: 12 estaciones hablando con todos, ninguna frase > 2 veces.
  let nom = 0, reales = 0, etiq = 0, habl = 0; const quien = new Set();
  for (let p = 0; p <= 2; p++) for (const l in V.LUGARES) { const v = V.vozDe(l, { paso: p, anio: p < 2 ? -594 : -590 }); habl++; if (['histórico', 'probable', 'licencia de juego'].includes(v.etiqueta) && v.fuente) etiq++; if (v.conNombre) { nom++; quien.add(v.nombre); if (v.real) reales++; } }
  ok(nom > 0 && reales / nom >= 0.5 && etiq === habl, 'PN10 CA26: estaciones 1–3, ' + (100 * reales / nom).toFixed(0) + ' % de los que hablan con nombre son reales (≥ 50 %; ' + [...quien].join(', ') + '); etiquetados ' + etiq + '/' + habl);
  ok(V.vozDe('santuario', { paso: 1, anio: -594 }).nombre === 'Epiménides' && V.vozDe('consejo', { paso: 0, anio: -594 }).nombre === 'Licurgo', 'PN10 CA26: Epiménides en el santuario en 594 y Licurgo en el Consejo');
  let maxRep = 0, peor = '', est = 0;
  for (let s = 1; s <= 20; s++) { let M = MO.nueva({ semilla: s }); const dichas = new Map(); let k = 0, ult = -1, rep = 0;
    while (k++ < 400) { if (M.fin) { if (M.fin.clase === 'derrota' && rep++ < 30) { M = MO.repetir(M); continue; } break; }
      if (M.paso !== ult) { ult = M.paso; est++; for (const l in V.LUGARES) V.fraseDe(l, M, dichas); }
      MO.jugar(M, BOT.listo(M, MO.acciones(M))); }
    for (const [f, n] of dichas) if (!f.startsWith('primera:') && n > maxRep) { maxRep = n; peor = f; } }
  ok(maxRep <= 2, 'PN10 CA28: 20 partidas de 12 estaciones hablando con todos (' + est + ' estaciones): la frase más repetida sale ' + maxRep + ' veces (≤ 2; «' + peor + '»)');
}
// ---- PN11 (CA20): la gente de la calle vuelve. Apariciones reales en la crónica (tipo «hilo»), bot listo con repeticiones, 20 semillas. ----
{ const D = MO.datos, cuenta = {}, lejos = {}; let N = 0, vueltas = 0, estados = new Set();
  for (let s = 1; s <= 20; s++) { const M = partidaBot('listo', s, true).M; if (M.paso < 11) continue; N++;
    for (const h of D.HILOS) { const n = M.cronica.filter(c => c.tipo === 'hilo' && c.quien === h.persona).length; cuenta[h.id] = (cuenta[h.id] || 0) + (n >= 3 ? 1 : 0); }
    const t = MO.resumen(M).timon; if (t && t.paso >= 2 && t.paso <= 4) { vueltas++; estados.add(t.estado); } }
  const hilos3 = Object.keys(cuenta).filter(k => cuenta[k] === N);
  ok(N >= 10 && hilos3.length >= 3, 'CA20: ' + hilos3.length + ' hilos con ≥ 3 apariciones en una época (bot listo, 20 semillas; ' + N + ' épocas enteras): ' + hilos3.join(', '));
  ok(vueltas === N, 'CA20: Timón vuelve a tu puerta entre las estaciones 3 y 5 en ' + vueltas + ' de ' + N + ' épocas (estados: ' + [...estados].join(', ') + ')');
  const hs = D.HILOS.filter(h => ['campesino', 'remero', 'mercader'].includes(h.id));
  ok(hs.length === 3 && hs.every(h => h.etapas.length >= 3 && h.fuente && h.etiqueta && h.etapas.every(e => e.cronista || (e.variantes && Object.values(e.variantes).every(v => v.cronista)))), 'CA20: Timón, el remero y el mercader de Egina con ≥ 3 etapas, fuente, etiqueta y cronista');
  const v = (w, pl) => { const M = MO.nueva({ semilla: 7 }); M.paso = 1; M.mundo = Object.assign(M.mundo, w); M.ciudad.plata = pl; M.crisis = []; MO.cerrar(M); return M.fin ? null : MO.resumen(M).timon; };
  const a = v({ horoi: 'arrancados', timonVendido: false }, 40), b = v({ timonVendido: true }, 40), c = v({ timonVendido: true }, 5);
  ok(a && b && c && a.estado === 'libre' && b.estado === 'rescatado' && c.estado === 'perdido' && a.vuelve && /Mi campo ya es mío/.test(a.frase), 'CA20: Timón libre (horoi arrancados), rescatado (vendido, plata ≥ 30) o perdido (habla su hijo)'); }
// ---- PN12 (CA47, D25): Solón vivo en 561 y su muerte al cerrar esa estación, con relevo a su hijo Fócilo. ----
{ const P = MO.datos.CALENDARIO.findIndex(c => c.anio === -561); let llegan = 0, vivo = 0, jefes = 0, cierran = 0, focilo = 0, otros = [];
  const bots = ['listo', 'pasivo', 'azar', 'tirano', 'temerario', 'marino', 'descuidado', 'primera', 'meta_dinastia', 'meta_retiro_sabio'];
  for (const b of bots) for (let s = 1; s <= 20; s++) {
    const M = MO.nueva({ semilla: s }), r = rngB(s * 7 + 3); let n = 0, visto = false;
    while (!M.fin && n++ < 400 && M.paso <= P) {
      if (M.paso === P && !visto) { visto = true; llegan++; const R = MO.resumen(M), sol = M.personas.find(p => p.id === 'solon');
        if (M.gobernante === 'solon' && sol.murio == null && R.edad === 73) vivo++;
        if (['llanura', 'costa', 'montana'].some(k => M.bandos[k].jefe === M.gobernante)) jefes++; }
      MO.jugar(M, BOT[b](M, MO.acciones(M), r));
    }
    if (visto && M.paso === P + 1 && !M.fin) { cierran++; const rv = M.relevo;
      if (M.gobernante === 'focilo' && rv && rv.causa === 'muerte' && rv.de.id === 'solon' && /^Ahora eres Fócilo, hijo de Solón, 46 años\./.test(rv.frase) && MO.resumen(M).relevo === rv) focilo++;
      else otros.push(b + ':' + s + ':' + M.gobernante + ':' + (rv && rv.como)); }
  }
  ok(llegan >= 100 && vivo === llegan && jefes === 0, 'CA47: Solón vivo en 561 en ' + vivo + ' de ' + llegan + ' partidas que llegan (73 años); ' + jefes + ' jefes de bando');
  ok(cierran > 0 && focilo >= 0.95 * cierran && otros.every(o => /:bando$|:heredero$/.test(o)), 'CA47: al cerrar 561 Solón muere; relevo a Fócilo (46 años) con causa «muerte» en ' + focilo + ' de ' + cierran + (otros.length ? ' (Fócilo ya muerto: ' + otros.length + ', relevo con su porqué)' : ''));
  const M = MO.nueva({ semilla: 3 }); M.paso = 2; M.anio = -590; M.crisis = []; M.personas.find(p => p.id === 'focilo').murio = -570; M.bandos.costa.apoyo = 80; MO.cerrar(M); M.crisis = []; MO.cerrar(M);
  ok(M.relevo && M.relevo.como === 'bando' && /te puso a ti, su jefe/.test(M.relevo.frase), 'CA47: sin Fócilo, el jefe del bando hereda con su porqué («' + (M.relevo && M.relevo.frase) + '»)'); }
// ---- PN12: dilemas 3 y 6 y Salamina dejan sus marcas en resumen().mundo (lo que lee la ciudad en aplicarMotor). ----
{ const marcas = (paso, anio, id) => { const M = MO.nueva({ semilla: 5 }); M.paso = paso - 1; M.anio = anio; M.crisis = []; MO.cerrar(M); M.ciudad.plata = 100;
    const ofrece = MO.acciones(M).filter(a => a.id.startsWith('dil_' + id + '_')).length; const out = {};
    for (const sid of MO.datos.DILEMAS.find(d => d.id === id).salidas.map(x => x.id)) { const C = JSON.parse(JSON.stringify(M)); MO.jugar(C, 'dil_' + id + '_' + sid); out[sid] = MO.resumen(C).mundo; }
    return { ofrece, out }; };
  const g = marcas(3, -590, 'guardia');
  ok(g.ofrece === 3 && g.out.dar.porrasAcropolis === 50 && g.out.negar.corrilloArmado && g.out.negar.solonArmas && g.out.vigilada.porrasAcropolis === 50 && g.out.vigilada.hoplitasEnfrente,
    'dilema 6 en 561: 3 salidas; dar → porrasAcropolis 50; negar → corrilloArmado y solonArmas; vigilada → porrasAcropolis y hoplitasEnfrente');
  const a = marcas(2, -594, 'anarquia');
  ok(a.ofrece === 3 && a.out.viaje.solonViaje && a.out.tirano.guardiaPorras && a.out.diez.diezSillas, 'dilema 3 en 590: 3 salidas; viaje → solonViaje; tirano → guardiaPorras; diez → diezSillas');
  let mal = null; for (let s = 1; s < 200 && !mal; s++) { const M = MO.nueva({ semilla: s }); M.paso = 0; M.crisis = []; MO.cerrar(M); M.ciudad.plata = 100; MO.jugar(M, 'dil_salamina_zarpar'); if (M.mundo.salamina === 'velas_megarenses') mal = MO.resumen(M).mundo; }
  ok(mal && mal.naveSalamina && mal.navesPerdidas, 'Salamina: zarpar y salir mal deja naveSalamina y navesPerdidas');
  const E = MO.nueva({ semilla: 5 }); E.paso = 0; E.crisis = []; MO.cerrar(E); E.ciudad.plata = 100; MO.jugar(E, 'dil_salamina_arbitraje'); for (let i = 0; i < 2 && !E.fin; i++) { E.crisis = []; MO.cerrar(E); }
  ok(E.fin || (MO.resumen(E).mundo.salamina === 'ateniense' && MO.resumen(E).mundo.banderaAtenas), 'Salamina: Esparta da la isla a Atenas → banderaAtenas en el mundo'); }
// ---- PN12 (CA19): cada una de las 12 estaciones con su suceso, fuente y (≥ 6) escena 3D. ----
{ const C = MO.datos.CALENDARIO, conF = C.filter(c => c.fuente && c.etiqueta && c.nombre && c.linea).length, conE = C.filter(c => c.escena).length;
  ok(C.length === 12 && conF === 12 && conE >= 6, 'CA19: ' + conF + ' de 12 con fuente; ' + conE + ' con escena (' + C.filter(c => c.escena).map(c => c.escena).join(', ') + ')');
  let N = 0, todas = 0;
  for (let s = 1; s <= 20; s++) { const M = MO.nueva({ semilla: s }); let n = 0; const vistos = new Set(), r = rngB(s);
    while (!M.fin && n++ < 400) { const R = MO.resumen(M), c = C[M.paso]; if (R.suceso && R.suceso.nombre === c.nombre && R.suceso.fuente === c.fuente && R.suceso.escena === (c.escena || null) && M.cronica.some(x => x.tipo === 'epoca' && x.texto === c.linea)) vistos.add(M.paso); MO.jugar(M, BOT.listo(M, MO.acciones(M), r)); }
    if (M.fin && M.fin.clase === 'final') { N++; if (vistos.size === 12) todas++; } }
  ok(N > 0 && todas === N, 'CA19: el bot listo recorre las 12 estaciones y cada una muestra su suceso con fuente en ' + todas + ' de ' + N + ' épocas enteras'); }
// ---- PN12d: Solón muere h. 560/559 (Plutarco, Solón 32, que cita a Fanias; histórico, fecha discutida). Fócilo y su edad: licencia de juego (D25). ----
{ const M = MO.nueva({ semilla: 3 }); M.paso = MO.datos.CALENDARIO.findIndex(c => c.anio === -561); M.anio = -561; M.crisis = []; MO.cerrar(M); const rv = M.relevo || {};
  ok(rv.anio === -560 && rv.de && rv.de.edad === 74 && rv.a && rv.a.edad === 46 && M.anio === -546 && MO.resumen(M).edad === 60 && M.gobernante === 'focilo',
    'PN12d: tras cerrar 561, relevo en 560 (' + rv.anio + '): Solón ' + (rv.de && rv.de.edad) + ', Fócilo ' + (rv.a && rv.a.edad) + '; en ' + M.anio + ' Fócilo tiene ' + MO.resumen(M).edad); }
console.log(mal ? '\n' + mal + ' fallo(s)' : '\nTodo bien');
process.exit(mal ? 1 : 0);
