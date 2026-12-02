// AQVILA — PL7a Politeia, modo «Una época» (Atenas de Solón, 594–589). node test/politeia-epoca.test.mjs
// Cinco bots × 50 semillas × la época entera. Exige las 8 metas de gobierno/specs/PL7a.md. Ajusta los números en politeia-datos.js, no las metas.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const PO = require('../js/politeia.js'), EP = PO.epoca, DA = require('../js/politeia-datos.js');
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? 'bien  ' : 'MAL   ') + t); };
const SEM = Array.from({ length: 50 }, (_, i) => i + 1);
const TIERRAS = ['corinto', 'egina', 'megara', 'egipto', 'esparta'], CASAS = ['caballo', 'delfin', 'carnero', 'gallo'];
const rngB = s => () => { s = (s + 0x6D2B79F5) | 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const PREF = { demagogo: ['fiesta', 'grano', 'arbitraje'], aristocrata: ['leva', 'obras', 'banquete', 'ley'], mercader: ['tratado', 'obras', 'grano'], pasivo: [], torpe: [] };
const guerraCerca = E => E.suceso.id === 'guerra' || E.aviso || E.turno <= E.guerraT;
function objeto(E, a, est) {
  if (!a.objetivos) return undefined;
  const l = a.objetivos;
  if (a.id === 'banquete') return l.find(c => E.casas[c].deseo === 'banquete') || l.slice().sort((x, y) => E.casas[x].trato - E.casas[y].trato)[0];
  if (E.suceso.id === 'guerra' && l.includes('esparta')) return 'esparta';
  if (E.suceso.id === 'hambre' && l.includes('egipto')) return 'egipto';
  if (est === 'mercader') return l.slice().sort((x, y) => E.lazos[y] - E.lazos[x])[0];
  return l.slice().sort((x, y) => E.lazos[x] - E.lazos[y])[0];
}
function pagador(E, a, est, r) {
  const p = a.paga; if (!a.coste) return undefined; if (!p.length) return null;
  if (est === 'torpe') return p[Math.floor(r() * p.length)];
  const ric = p.filter(x => x.startsWith('rico:')).sort((x, y) => E.casas[y.slice(5)].trato - E.casas[x.slice(5)].trato)[0];
  if (est === 'demagogo') return ric || (p.includes('tu') ? 'tu' : null);
  if (est === 'aristocrata') return E.pueblo >= 4 && p.includes('pueblo') ? 'pueblo' : p.includes('tu') ? 'tu' : null;
  return p.includes('tu') ? 'tu' : null; // mercader: paga él
}
function juegaTurno(E, est, r, uso) {
  const pref = PREF[est];
  while (E.pasos > 0 && !E.fin) {
    const as = EP.acciones(E); let el = null;
    if (est === 'pasivo') break;
    if (est === 'torpe') { const i = Math.floor(r() * (as.length + 1)); if (i === as.length) break; el = as[i]; }
    else { let mj = 0; for (const a of as) { const i = pref.indexOf(a.id); const v = a.ataja * 3 + (i >= 0 ? 4 - 0.7 * i : 0); if (v > mj && pagador(E, a, est, r) !== null) { mj = v; el = a; } } }
    if (!el) break;
    const o = { paga: pagador(E, el, est, r), obj: objeto(E, el, est) };
    if (est === 'torpe' && el.objetivos) o.obj = el.objetivos[Math.floor(r() * el.objetivos.length)];
    if (o.paga === null) break;
    if (EP.jugar(E, el.id, o) == null) break;
    uso[el.id] = (uso[el.id] || 0) + 1;
  }
}
function partida(est, sem, hook) {
  const E = EP.nueva({ epoca: 'solon', semilla: sem }), r = rngB(sem * 7919 + 13), uso = {}; let n = 0;
  while (!E.fin && n++ < 30) { if (hook) hook(E); juegaTurno(E, est, r, uso); EP.pasar(E); }
  return { E, uso };
}

const BOTS = ['demagogo', 'aristocrata', 'mercader', 'pasivo', 'torpe'], R = {};
console.log('\nBot          no malo  finales                                                                  conc  bon  lazos  carta+usada     firmas');
for (const b of BOTS) {
  const fin = {}, uso = {}, firmas = new Set(); let nm = 0, c = 0, bo = 0, la = 0, tot = 0;
  for (const s of SEM) { const { E, uso: u } = partida(b, s); const f = E.fin.id; fin[f] = (fin[f] || 0) + 1; if (!E.fin.malo) nm++;
    c += E.concordia; bo += E.bonanza; la += EP.resumen(E).lazos; firmas.add(EP.firma(E)); for (const k in u) { uso[k] = (uso[k] || 0) + u[k]; tot += u[k]; } }
  const top = Object.entries(uso).sort((x, y) => y[1] - x[1])[0] || ['-', 0];
  R[b] = { pct: 100 * nm / SEM.length, fin, c: c / 50, bo: bo / 50, la: la / 50, top: top[0], topPct: tot ? 100 * top[1] / tot : 0, firmas: firmas.size };
  console.log(b.padEnd(12), (R[b].pct.toFixed(0) + '%').padStart(6), ' ', JSON.stringify(fin).padEnd(72), R[b].c.toFixed(1).padStart(4), R[b].bo.toFixed(1).padStart(5), R[b].la.toFixed(1).padStart(5), ' ', (top[0] + ' ' + R[b].topPct.toFixed(0) + '%').padEnd(14), firmas.size + '/50');
}
console.log('');
const est3 = ['demagogo', 'aristocrata', 'mercader'];
for (const b of est3) ok(R[b].pct >= 60 && R[b].pct <= 85, `1. ${b}: final no malo ${R[b].pct.toFixed(0)}% (60–85)`);
ok(R.pasivo.pct < 10, `2. pasivo no malo ${R.pasivo.pct.toFixed(0)}% (< 10)`);
ok(R.torpe.pct < Math.min(...est3.map(b => R[b].pct)), `2. torpe ${R.torpe.pct.toFixed(0)}% por debajo del peor estilo ${Math.min(...est3.map(b => R[b].pct)).toFixed(0)}%`);
for (const b of BOTS) if (b !== 'pasivo') ok(R[b].topPct <= 40, `3. ${b}: carta más usada ${R[b].top} ${R[b].topPct.toFixed(0)}% (≤ 40)`);
for (const b of BOTS) ok(R[b].firmas >= 40, `4. ${b}: ${R[b].firmas}/50 firmas distintas (≥ 40)`);
const mejor = k => est3.slice().sort((x, y) => R[y][k] - R[x][k])[0];
const mejores = new Set([mejor('c'), mejor('bo'), mejor('la')]);
ok(mejores.size >= 2, `5. tres caminos: mejor en concordia ${mejor('c')}, bonanza ${mejor('bo')}, lazos ${mejor('la')}`);
const todos = {}; for (const b of BOTS) for (const f in R[b].fin) todos[f] = (todos[f] || 0) + R[b].fin[f];
const MALOS = ['guerra_civil', 'destierro', 'tirano', 'polis_cae'], BUENOS = ['legislador', 'oro', 'paz_honrosa'];
ok(MALOS.every(f => todos[f] >= 1), '6. finales malos todos salen: ' + MALOS.map(f => f + '=' + (todos[f] || 0)).join(' '));
ok(BUENOS.filter(f => todos[f] >= 1).length >= 2, '6. finales buenos (≥ 2 de 3): ' + BUENOS.map(f => f + '=' + (todos[f] || 0)).join(' '));
// 7. JSON en cualquier turno y sigue igual
{ let bien = true;
  for (const b of ['demagogo', 'torpe']) for (const s of [1, 2, 3, 4, 5]) { const a = partida(b, s, E => { const C = JSON.parse(JSON.stringify(E)); if (EP.firma(C) !== EP.firma(E) || JSON.stringify(C) !== JSON.stringify(E)) bien = false; });
    // misma partida desde una copia a mitad: debe acabar igual
    const E1 = EP.nueva({ epoca: 'solon', semilla: s }), r1 = rngB(s * 7919 + 13), u = {}; for (let i = 0; i < 4 && !E1.fin; i++) { juegaTurno(E1, b, r1, u); EP.pasar(E1); }
    const E2 = EP.migra(JSON.parse(JSON.stringify(E1))), r2 = rngB(1); const rr = rngB(s * 7919 + 13); for (let i = 0; i < 4; i++) { rr(); } // el bot no usa r salvo torpe: se compara con el mismo flujo
    if (b === 'demagogo') { for (let i = 0; i < 6 && !E1.fin; i++) { juegaTurno(E1, b, r1, u); EP.pasar(E1); } for (let i = 0; i < 6 && !E2.fin; i++) { juegaTurno(E2, b, r2, {}); EP.pasar(E2); } if (EP.firma(E1) !== EP.firma(E2)) bien = false; }
    if (EP.firma(a.E) !== EP.firma(JSON.parse(JSON.stringify(a.E)))) bien = false; }
  ok(bien, '7. E sobrevive a JSON.parse(JSON.stringify(E)) en cualquier turno y sigue igual'); }
// 8. etiqueta y fuente
{ const X = DA.EPOCAS.solon, f = o => o && o.etiqueta && o.fuente; const fal = [];
  for (const [k, v] of Object.entries(X.sucesos)) if (!f(v)) fal.push('suceso ' + k);
  for (const [k, v] of Object.entries(DA.REMEDIOS)) if (!f(v)) fal.push('remedio ' + k);
  for (const [k, v] of Object.entries(X.batallas)) if (!f(v)) fal.push('batalla ' + k);
  for (const [k, v] of Object.entries(DA.FINALES)) if (!f(v)) fal.push('final ' + k);
  for (const v of DA.TIERRAS) if (!f(v)) fal.push('tierra ' + v.id);
  ok(!fal.length, '8. todo tiene etiqueta y fuente' + (fal.length ? ': falta ' + fal.join(', ') : '')); }
// 9. Cuentas que cuadran: la suma de las líneas del libro = el cambio real de cada medida, en todos los medios años
{ let malc = 0, n = 0, conFin = 0, sinFrase = 0;
  for (const b of ['demagogo', 'aristocrata', 'torpe', 'pasivo']) for (const s of SEM.slice(0, 25)) {
    const E = EP.nueva({ epoca: 'solon', semilla: s }), r = rngB(s * 7919 + 13), u = {};
    while (!E.fin && E.turno < 30) { juegaTurno(E, b, r, u); const antes = { concordia: E.concordia, pueblo: E.pueblo, bonanza: E.bonanza }; EP.pasar(E);
      for (const m of ['concordia', 'pueblo', 'bonanza']) { const suma = Math.round(E.libro[m].reduce((x, l) => x + l.n, 0) * 10) / 10, real = Math.round((E[m] - antes[m]) * 10) / 10; n++; if (Math.abs(suma - real) > 0.01) malc++; } }
    if (E.fin) { conFin++; if (!EP.porque(E) || EP.porque(E).length < 15) sinFrase++; } }
  ok(malc === 0, `9. las líneas de la tarjeta suman el cambio real (${n} cuentas, ${malc} mal)`);
  ok(conFin > 0 && sinFrase === 0, `9. cada final trae su porqué en una frase (${conFin} finales, ${sinFrase} sin frase)`);
  // el caso de la captura: concordia 2, crisis 3 sin atajar → baja a 0, stasis a 3; las líneas lo dicen
  const E = EP.nueva({ epoca: 'solon', semilla: 3 }); E.concordia = 2; E.suceso.fuerza = 3; EP.pasar(E);
  const L = E.libro.concordia; ok(L[0].c === 'crisis' && L[0].n === -3 && L.some(l => l.c === 'stasis' && l.n === 3), '9. caso −3 con concordia 2: crisis −3, tope y stasis +3 a la vista: ' + JSON.stringify(L));
  const pl = x => x.nombre ? x : x; ok(DA.EPOCAS.solon.sucesos.deudas.apreto === 'Las deudas apretaron' && /^el hambre creciera$/.test(DA.EPOCAS.solon.sucesos.hambre.crece), '9. concordancia: «Las deudas apretaron», «el hambre creciera»'); }
// 10. PL7h: causas que no se contradicen, cifras con coma y stasis sin «+»
{ const textos = new Set(), stasis = [], tiranos = [];
  const mira = E => { for (const c of E.cronica) textos.add(c.texto); const R = EP.resumen(E);
    if (R.aviso) textos.add(R.aviso.texto + ' ' + (R.aviso.corto || '')); textos.add(R.suceso.texto);
    for (const m of ['concordia', 'pueblo', 'bonanza']) for (const l of E.libro[m]) { const ln = EP.lineaLibro(m, l, R.suceso.nombre); const t = (ln.num ? ln.num + ' ' + m + ' · ' : '') + ln.causa; textos.add(t); if (l.c === 'stasis') stasis.push(t); } };
  for (const b of ['demagogo', 'aristocrata', 'mercader', 'torpe', 'pasivo']) for (const s of SEM.slice(0, 30)) {
    const E = EP.nueva({ epoca: 'solon', semilla: s }), r = rngB(s * 7919 + 13), u = {};
    while (!E.fin && E.turno < 30) { juegaTurno(E, b, r, u); EP.pasar(E); mira(E); }
    if (E.fin) { textos.add(EP.porque(E)); textos.add(E.fin.texto); if (E.fin.id === 'tirano') tiranos.push(EP.porque(E)); } }
  // el final del tirano forzado: dos casas enemigas con guardia, aunque luego el año nuevo las suavice
  for (const s of [1, 2, 3]) { const E = EP.nueva({ epoca: 'solon', semilla: s }); E.guardia = true; E.casas.caballo.trato = -3; E.casas.delfin.trato = -3; E.turno = 1; E.suceso = { id: 'paz', fuerza: 0, ini: 1 }; EP.pasar(E); if (E.fin) tiranos.push(EP.porque(E)); }
  ok(tiranos.length >= 3 && tiranos.every(t => !/\b0 casas/.test(t) && /casas/.test(t)), '10. «Matan al tirano» nunca dice «0 casas»: ' + (tiranos[tiranos.length - 1] || ''));
  const conPunto = [...textos].filter(t => /\d\.\d/.test(t));
  ok(conPunto.length === 0, `10. ${textos.size} textos de época sin número con punto decimal` + (conPunto.length ? ': ' + conPunto[0] : ''));
  ok(stasis.length > 0 && stasis.every(t => !/\+/.test(t)), '10. ninguna línea de stasis lleva «+» (' + stasis.length + ' vistas): ' + (stasis[0] || ''));
  ok(EP.fm(-0.5) === '−0,5' && EP.fm(3.5) === '3,5' && EP.fm(4) === '4', '10. fm: −0,5 · 3,5 · 4');
  const tp = EP.lineaLibro('concordia', { c: 'tope', n: 1.5 }); ok(/No baja de 0/.test(tp.causa) && !/Tope/.test(tp.causa), '10. «Tope» se explica: ' + tp.causa);
  const sa = EP.resumen(EP.nueva({ epoca: 'solon', semilla: 4 })).salamina; ok(sa && sa.cae === 5 && sa.tu >= 1 && sa.rival === 7, '10. Salamina: la polis cae con concordia ≤ ' + sa.cae + ' al llegar; tú ' + sa.tu + ' contra ' + sa.rival); }
// Extra: el azar solo sale de E.rng (misma semilla, mismo resultado) y el modo «un año» sigue ahí
ok(EP.firma(partida('mercader', 9).E) === EP.firma(partida('mercader', 9).E), 'misma semilla, misma época');
ok(typeof PO.nueva === 'function' && typeof PO.pasar === 'function', 'el modo «Un año» sigue exportado');
console.log(mal ? '\nFALLAN ' + mal : '\nTODO BIEN'); process.exit(mal ? 1 : 0);
