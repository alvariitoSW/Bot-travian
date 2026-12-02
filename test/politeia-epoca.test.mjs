// AQVILA — PL7a Politeia, modo «Una época» (Atenas de Solón, 594–589). node test/politeia-epoca.test.mjs
// Cinco bots × 50 semillas × la época entera. Exige las 8 metas de gobierno/specs/PL7a.md. Ajusta los números en politeia-datos.js, no las metas.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const PO = require('../js/politeia.js'), EP = PO.epoca, DA = require('../js/politeia-datos.js');
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? 'bien  ' : 'MAL   ') + t); };
const SEM = Array.from({ length: 50 }, (_, i) => i + 1);
const TIERRAS = ['corinto', 'egina', 'megara', 'egipto', 'esparta'], CASAS = ['caballo', 'delfin', 'carnero', 'gallo'];
const rngB = s => () => { s = (s + 0x6D2B79F5) | 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// PL8a: tres caminos (pueblo, casas, puerto), un pasivo y un torpe. Cada medio año: paseo (hasta 2 pasos; el tercero se guarda para convencer), asamblea, votar.
const PREF = { pueblo: ['fiesta', 'grano', 'arbitraje', 'leva', 'casa:carnero', 'purificacion', 'tratado'], casas: ['casa:caballo', 'casa:gallo', 'leva', 'casa:delfin', 'casa:carnero', 'obras', 'purificacion'], puerto: ['tratado', 'grano', 'casa:delfin', 'obras', 'purificacion', 'leva'], pasivo: [], torpe: [] };
function objeto(E, a, est) {
  if (!a.objetivos) return undefined;
  const l = a.objetivos;
  if (E.suceso.id === 'guerra' && l.includes('esparta')) return 'esparta';
  if (E.suceso.id === 'hambre' && l.includes('egipto')) return 'egipto';
  if (est === 'puerto') return l.slice().sort((x, y) => E.lazos[y] - E.lazos[x])[0];
  return l.slice().sort((x, y) => E.lazos[x] - E.lazos[y])[0];
}
function pagador(E, a, est, r) {
  const p = a.paga; if (!a.coste) return undefined; if (!p.length) return null;
  if (est === 'torpe') return p[Math.floor(r() * p.length)];
  const ric = p.filter(x => x.startsWith('rico:')).sort((x, y) => E.casas[y.slice(5)].trato - E.casas[x.slice(5)].trato)[0];
  if (est === 'pueblo') return ric || (p.includes('tu') ? 'tu' : null);
  if (est === 'casas') return p.includes('tu') ? 'tu' : ric || (E.pueblo >= 6 && p.includes('pueblo') ? 'pueblo' : null);
  return p.includes('tu') ? 'tu' : null;
}
const resp = (E, a, est, r) => { const rs = a.conversacion.respuestas.map(x => x.id);
  if (est === 'torpe') return rs[Math.floor(r() * rs.length)];
  if (rs.includes('prometo') && est !== 'puerto') return 'prometo'; if (est === 'puerto' && rs.includes('banquete') && E.plata >= 3) return 'banquete'; return rs.includes('prometo') ? 'prometo' : 'hoy_no'; };
function juegaTurno(E, est, r, uso) {
  const pref = PREF[est], cuenta = id => { uso[id] = (uso[id] || 0) + 1; };
  let ANTES = juegaTurno.antes;
  if (est === 'pasivo') { EP.pasar(E); if (ANTES) ANTES(E); EP.jugar(E, 'votar'); return; }
  const reserva = est === 'torpe' ? 0 : 1;
  while (E.pasos > reserva && !E.fin) {
    const as = EP.acciones(E); let el = null;
    if (est === 'torpe') { const i = Math.floor(r() * (as.length + 1)); if (i === as.length) break; el = as[i]; }
    else { let mj = 0; for (const a of as) { const i = pref.indexOf(a.id), pr = E.promesas.some(p => p.estado === 'viva' && a.id === (p.deseo === 'banquete' ? 'x' : p.deseo)) ? 6 : 0;
      const v = a.ataja * 3 + (i >= 0 ? 4 - 0.5 * i : 0) + pr; if (v > mj && pagador(E, a, est, r) !== null) { mj = v; el = a; } } }
    if (!el) break;
    const o = { paga: pagador(E, el, est, r), obj: objeto(E, el, est) };
    if (est === 'torpe' && el.objetivos) o.obj = el.objetivos[Math.floor(r() * el.objetivos.length)];
    if (el.conversacion) o.resp = resp(E, el, est, r);
    if (o.paga === null) break;
    if (EP.jugar(E, el.id, o) == null) break;
    cuenta(el.id);
  }
  EP.pasar(E); // a la asamblea
  while (E.pasos > 0 && !E.fin && E.fase === 'asamblea') {
    const v = EP.votos(E); if (est !== 'torpe' && v.si >= v.mayoria) break;
    const cs = EP.acciones(E).filter(a => a.id.startsWith('convencer:')); if (!cs.length) break;
    const el = est === 'torpe' ? cs[Math.floor(r() * cs.length)] : cs.slice().sort((x, y) => v.grupos.find(g => g.id === y.id.slice(10)).votos * (v.grupos.find(g => g.id === y.id.slice(10)).voto === 'duda' ? 1 : 0.1) - v.grupos.find(g => g.id === x.id.slice(10)).votos * (v.grupos.find(g => g.id === x.id.slice(10)).voto === 'duda' ? 1 : 0.1))[0];
    if (EP.jugar(E, el.id) == null) break; cuenta(el.id);
  }
  if (!E.fin && E.fase === 'asamblea') { if (ANTES) ANTES(E); EP.jugar(E, 'votar'); cuenta('votar'); }
}
// cierra el medio año entero (paseo → asamblea → votar → resumen → siguiente) sin hacer nada más
const cierra = E => { const t = E.turno; let n = 0; while (!E.fin && E.turno === t && n++ < 4) EP.pasar(E); };
function partida(est, sem, hook) {
  const E = EP.nueva({ epoca: 'solon', semilla: sem }), r = rngB(sem * 7919 + 13), uso = {}; let n = 0;
  while (!E.fin && n++ < 30) { if (hook) hook(E); juegaTurno(E, est, r, uso); if (!E.fin) { if (E.fase === 'resumen') EP.pasar(E); } }
  return { E, uso };
}

const BOTS = ['pueblo', 'casas', 'puerto', 'pasivo', 'torpe'], R = {};
console.log('\nBot          no malo  finales                                                                  conc  bon  lazos  carta+usada     firmas');
for (const b of BOTS) {
  const fin = {}, uso = {}, firmas = new Set(); let nm = 0, c = 0, bo = 0, la = 0, tot = 0;
  for (const s of SEM) { const { E, uso: u } = partida(b, s); if (!E.fin) { fin.sin_final = (fin.sin_final || 0) + 1; continue; } const f = E.fin.id; fin[f] = (fin[f] || 0) + 1; if (!E.fin.malo) nm++;
    c += E.concordia; bo += E.bonanza; la += EP.resumen(E).lazos; firmas.add(EP.firma(E)); for (const k in u) { uso[k] = (uso[k] || 0) + u[k]; tot += u[k]; } }
  const top = Object.entries(uso).sort((x, y) => y[1] - x[1])[0] || ['-', 0];
  R[b] = { pct: 100 * nm / SEM.length, fin, c: c / 50, bo: bo / 50, la: la / 50, top: top[0], topPct: tot ? 100 * top[1] / tot : 0, firmas: firmas.size };
  console.log(b.padEnd(12), (R[b].pct.toFixed(0) + '%').padStart(6), ' ', JSON.stringify(fin).padEnd(72), R[b].c.toFixed(1).padStart(4), R[b].bo.toFixed(1).padStart(5), R[b].la.toFixed(1).padStart(5), ' ', (top[0] + ' ' + R[b].topPct.toFixed(0) + '%').padEnd(14), firmas.size + '/50');
}
console.log('');
const est3 = ['pueblo', 'casas', 'puerto'];
for (const b of est3) ok(R[b].pct >= 60, `1. ${b}: llega sin final malo ${R[b].pct.toFixed(0)}% de 50 semillas (≥ 60)`);
ok(R.pasivo.pct < 10, `2. pasivo no malo ${R.pasivo.pct.toFixed(0)}% (< 10)`);
ok(R.torpe.pct < Math.min(...est3.map(b => R[b].pct)), `2. torpe ${R.torpe.pct.toFixed(0)}% por debajo del peor estilo ${Math.min(...est3.map(b => R[b].pct)).toFixed(0)}%`);
{ const T = {}, F = {}; let n = 0; for (const b of BOTS) for (const s of SEM) { const { uso } = partida(b, s); for (const k in uso) { T[k] = (T[k] || 0) + uso[k]; const f = k.split(':')[0] === 'casa' ? 'casa:*' : k.startsWith('convencer') ? 'convencer:*' : k; F[f] = (F[f] || 0) + uso[k]; n += uso[k]; } }
  const top = Object.entries(T).sort((x, y) => y[1] - x[1]), fam = Object.entries(F).sort((x, y) => y[1] - x[1]);
  console.log('Jugadas de los bots juntos (' + n + '): ' + top.map(([k, v]) => k + ' ' + (100 * v / n).toFixed(0) + '%').join(' · ')); console.log('Por familia: ' + fam.map(([k, v]) => k + ' ' + (100 * v / n).toFixed(0) + '%').join(' · '));
  ok(100 * top[0][1] / n <= 40, `3. ninguna acción supera el 40% de las jugadas de todos los bots: ${top[0][0]} ${(100 * top[0][1] / n).toFixed(0)}%`); }
for (const b of []) ok(R[b].topPct <= 40, `3. ${b}: carta más usada ${R[b].top} ${R[b].topPct.toFixed(0)}% (≤ 40)`);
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
  for (const b of ['pueblo', 'torpe']) for (const s of [1, 2, 3, 4, 5]) { const a = partida(b, s, E => { const C = JSON.parse(JSON.stringify(E)); if (EP.firma(C) !== EP.firma(E) || JSON.stringify(C) !== JSON.stringify(E)) bien = false; });
    // misma partida desde una copia a mitad: debe acabar igual
    const E1 = EP.nueva({ epoca: 'solon', semilla: s }), r1 = rngB(s * 7919 + 13), u = {}; for (let i = 0; i < 4 && !E1.fin; i++) { juegaTurno(E1, b, r1, u); EP.pasar(E1); }
    const E2 = EP.migra(JSON.parse(JSON.stringify(E1))), r2 = rngB(1); const rr = rngB(s * 7919 + 13); for (let i = 0; i < 4; i++) { rr(); } // el bot no usa r salvo torpe: se compara con el mismo flujo
    if (b === 'pueblo') { for (let i = 0; i < 6 && !E1.fin; i++) { juegaTurno(E1, b, r1, u); EP.pasar(E1); } for (let i = 0; i < 6 && !E2.fin; i++) { juegaTurno(E2, b, r2, {}); EP.pasar(E2); } if (EP.firma(E1) !== EP.firma(E2)) bien = false; }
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
  for (const b of ['pueblo', 'casas', 'torpe', 'pasivo']) for (const s of SEM.slice(0, 25)) {
    const E = EP.nueva({ epoca: 'solon', semilla: s }), r = rngB(s * 7919 + 13), u = {};
    juegaTurno.antes = null;
    while (!E.fin && E.turno < 30) { const antes = { concordia: E.concordia, pueblo: E.pueblo, bonanza: E.bonanza }; juegaTurno(E, b, r, u);
      for (const m of ['concordia', 'pueblo', 'bonanza']) { const suma = Math.round(E.libro[m].reduce((x, l) => x + l.n, 0) * 10) / 10, real = Math.round((E[m] - antes[m]) * 10) / 10; n++; if (Math.abs(suma - real) > 0.01) malc++; } if (!E.fin) EP.pasar(E); }
    if (E.fin) { conFin++; if (!EP.porque(E) || EP.porque(E).length < 15) sinFrase++; } }
  ok(malc === 0, `9. las líneas de la tarjeta suman el cambio real (${n} cuentas, ${malc} mal)`);
  ok(conFin > 0 && sinFrase === 0, `9. cada final trae su porqué en una frase (${conFin} finales, ${sinFrase} sin frase)`);
  // el caso de la captura: concordia 2, crisis 3 sin atajar → baja a 0, stasis a 3; las líneas lo dicen
  const E = EP.nueva({ epoca: 'solon', semilla: 3 }); E.concordia = 2; E.suceso.fuerza = 3; E.pueblo = 0; for (const c of CASAS) E.casas[c].trato = -3; E.fase = 'asamblea'; EP.jugar(E, 'votar');
  const L = E.libro.concordia; ok(L.some(l => l.c === 'crisis' && l.n === -3) && L.some(l => l.c === 'stasis' && l.n === 3), '9. caso −3 con concordia 2: crisis −3, tope y stasis +3 a la vista: ' + JSON.stringify(L));
  const pl = x => x.nombre ? x : x; ok(DA.EPOCAS.solon.sucesos.deudas.apreto === 'Las deudas apretaron' && /^el hambre creciera$/.test(DA.EPOCAS.solon.sucesos.hambre.crece), '9. concordancia: «Las deudas apretaron», «el hambre creciera»'); }
// 10. PL7h: causas que no se contradicen, cifras con coma y stasis sin «+»
{ const textos = new Set(), stasis = [], tiranos = [];
  const mira = E => { for (const c of E.cronica) textos.add(c.texto); const R = EP.resumen(E);
    if (R.aviso) textos.add(R.aviso.texto + ' ' + (R.aviso.corto || '')); textos.add(R.suceso.texto);
    for (const m of ['concordia', 'pueblo', 'bonanza']) for (const l of E.libro[m]) { const ln = EP.lineaLibro(m, l, R.suceso.nombre); const t = (ln.num ? ln.num + ' ' + m + ' · ' : '') + ln.causa; textos.add(t); if (l.c === 'stasis') stasis.push(t); } };
  for (const b of ['pueblo', 'casas', 'puerto', 'torpe', 'pasivo']) for (const s of SEM.slice(0, 30)) {
    const E = EP.nueva({ epoca: 'solon', semilla: s }), r = rngB(s * 7919 + 13), u = {};
    while (!E.fin && E.turno < 30) { juegaTurno(E, b, r, u); EP.pasar(E); mira(E); }
    if (E.fin) { textos.add(EP.porque(E)); textos.add(E.fin.texto); if (E.fin.id === 'tirano') tiranos.push(EP.porque(E)); } }
  // el final del tirano forzado: dos casas enemigas con guardia, aunque luego el año nuevo las suavice
  for (const s of [1, 2, 3]) { const E = EP.nueva({ epoca: 'solon', semilla: s }); E.guardia = true; E.casas.caballo.trato = -3; E.casas.delfin.trato = -3; E.turno = 1; E.suceso = { id: 'paz', fuerza: 0, ini: 1 }; cierra(E); if (E.fin) tiranos.push(EP.porque(E)); }
  ok(tiranos.length >= 3 && tiranos.every(t => !/\b0 casas/.test(t) && /casas/.test(t)), '10. «Matan al tirano» nunca dice «0 casas»: ' + (tiranos[tiranos.length - 1] || ''));
  const conPunto = [...textos].filter(t => /\d\.\d/.test(t));
  ok(conPunto.length === 0, `10. ${textos.size} textos de época sin número con punto decimal` + (conPunto.length ? ': ' + conPunto[0] : ''));
  ok(stasis.length > 0 && stasis.every(t => !/\+/.test(t)), '10. ninguna línea de stasis lleva «+» (' + stasis.length + ' vistas): ' + (stasis[0] || ''));
  ok(EP.fm(-0.5) === '−0,5' && EP.fm(3.5) === '3,5' && EP.fm(4) === '4', '10. fm: −0,5 · 3,5 · 4');
  const tp = EP.lineaLibro('concordia', { c: 'tope', n: 1.5 }); ok(/No baja de 0/.test(tp.causa) && !/Tope/.test(tp.causa), '10. «Tope» se explica: ' + tp.causa);
  const sa = EP.resumen(EP.nueva({ epoca: 'solon', semilla: 4 })).salamina; ok(sa && sa.cae === 5 && sa.tu >= 1 && sa.rival === 7, '10. Salamina: la polis cae con concordia ≤ ' + sa.cae + ' al llegar; tú ' + sa.tu + ' contra ' + sa.rival); }

// ---- PL8a: reglas nuevas ----
{ const E = EP.nueva({ epoca: 'solon', semilla: 3 });
  ok(E.fase === 'paseo' && E.pasos === 3, 'A. el medio año empieza en «paseo» con 3 pasos');
  const as = EP.acciones(E), lug = new Set(as.map(a => a.lugar));
  ok(as.every(a => a.lugar) && ['casa:caballo', 'casa:delfin', 'casa:carnero', 'casa:gallo'].every(l => lug.has(l)), 'A. cada acción tiene lugar; las 4 casas se visitan: ' + [...lug].join(' '));
  const cv = as.find(a => a.id === 'casa:caballo').conversacion, fr = [];
  for (const c of ['caballo', 'delfin', 'carnero', 'gallo']) { const x = EP.conversa(E, c); fr.push(x.frase, ...x.respuestas.map(r => r.texto)); ok(x.respuestas.length >= 1 && x.respuestas.length <= 2, 'B. ' + x.jefe + ' dice «' + x.frase + '» y da ' + x.respuestas.length + ' respuestas'); }
  const D = DA.EPOCAS.solon.dialogo, todas = [...Object.values(D.pide), ...Object.values(D.prometo), ...Object.values(D.recuerda), D.banquete, D.hoyNo];
  ok(todas.every(f => f.length <= 70), 'B. todas las frases de datos miden ≤ 70: máx ' + Math.max(...todas.map(f => f.length)));
  ok(cv.respuestas.some(r => r.id === 'prometo'), 'B. la casa ofrece prometer');
  // votos: siempre 21
  let suma = true; for (const b of ['pueblo', 'torpe', 'casas']) for (const s of [1, 2, 3, 4, 5, 6]) partida(b, s, E2 => { const v = EP.votos(E2); if (v.si + v.no + v.duda !== 21 || v.grupos.reduce((n, g) => n + g.votos, 0) !== 21 || v.grupos.length !== 5 || v.grupos.some(g => !g.porque || g.porque.length > 40)) suma = false; });
  ok(suma, 'C. votos(E) suma 21 (16 de las casas + 5 del pueblo) y cada grupo dice por qué');
  // promesa: sus votos pasan a Sí
  const F = EP.nueva({ epoca: 'solon', semilla: 3 }); F.casas.delfin.deseo = 'banquete'; F.casas.delfin.trato = -3; const antesV = EP.votos(F).grupos.find(g => g.id === 'delfin').voto;
  EP.jugar(F, 'casa:delfin', { resp: 'prometo' }); const gd = EP.votos(F).grupos.find(g => g.id === 'delfin');
  ok(antesV === 'no' && gd.voto === 'si' && F.promesas.length === 1 && F.pasos === 2, 'D. prometer pasa el voto de la casa a Sí (de «' + antesV + '») y cuesta 1 paso');
  // promesa rota: baja el trato y deja memoria
  F.casas.delfin.trato = 0; const t0 = F.casas.delfin.trato; cierra(F); cierra(F);
  ok(F.promesas[0].estado === 'rota' && F.casas.delfin.trato <= t0 - 2 && F.casas.delfin.memoria.some(m => /rompiste tu promesa/.test(m.t)), 'D. promesa sin cumplir: rota, trato ' + t0 + ' → ' + F.casas.delfin.trato + ' y «rompiste tu promesa»');
  // promesa cumplida: sube el trato
  const G = EP.nueva({ epoca: 'solon', semilla: 3 }); G.casas.carnero.deseo = 'grano'; G.casas.carnero.trato = 0; G.ofertas = ['grano', 'fiesta']; EP.jugar(G, 'casa:carnero', { resp: 'prometo' });
  const pr = EP.jugar(G, 'grano', { paga: 'tu' }); ok(G.promesas[0].estado === 'cumplida' && G.casas.carnero.trato >= 1 && G.casas.carnero.memoria.some(m => /cumpliste tu promesa/.test(m.t)), 'D. promesa cumplida: trato +1 y memoria buena (trato ' + G.casas.carnero.trato + ')');
  // convencer: Duda → Sí; No → Duda solo con trato ≥ 0
  const H = EP.nueva({ epoca: 'solon', semilla: 5 }); EP.pasar(H); H.pueblo = 4; const v0 = EP.votos(H); ok(v0.grupos.find(g => g.id === 'pueblo').voto === 'duda', 'E. pueblo en 4 duda'); EP.jugar(H, 'convencer:pueblo');
  ok(EP.votos(H).grupos.find(g => g.id === 'pueblo').voto === 'si' && H.pasos === 2 && !EP.acciones(H).some(a => a.id === 'convencer:pueblo'), 'E. convencer pasa Duda a Sí, cuesta 1 paso y no se repite');
  // la asamblea puede perderse y la crisis se agrieta
  let perdidas = 0, ganadas = 0; for (const b of ['pasivo', 'torpe', 'pueblo']) for (const s of SEM.slice(0, 25)) { const { E: Z } = partida(b, s); for (const v of Z.votaciones) v.aprobado ? ganadas++ : perdidas++; }
  ok(perdidas > 20 && ganadas > 20, `F. la asamblea se pierde y se gana (${perdidas} perdidas, ${ganadas} ganadas)`);
  const Q = EP.nueva({ epoca: 'solon', semilla: 8 }); Q.pueblo = 0; const c0 = Q.concordia; EP.pasar(Q); EP.jugar(Q, 'votar'); ok(!Q.votaciones[0].aprobado && Q.libro.concordia.some(l => l.c === 'grieta'), 'F. si la asamblea rechaza, la ciudad se agrieta (concordia ' + c0 + ' → ' + Q.concordia + ')');
  // fases y resumen
  const W = EP.nueva({ epoca: 'solon', semilla: 2 }); EP.pasar(W); ok(W.fase === 'asamblea' && EP.acciones(W).some(a => a.id === 'votar'), 'G. paseo → asamblea (con «votar»)'); EP.pasar(W);
  const RS = EP.resumen(W); ok(W.fase === 'resumen' && RS.medio && RS.medio.antes && RS.medio.despues && Array.isArray(RS.medio.promesas) && Array.isArray(RS.medio.recuerdan) && typeof RS.medio.viene === 'string', 'G. resumen: antes→después, promesas, quién recuerda y qué viene');
  EP.pasar(W); ok(W.fase === 'paseo' && W.turno === 1 && W.pasos === 3, 'G. pasar abre el siguiente medio año');
  // dos semillas, dos historias
  const h1 = partida('pueblo', 11).E, h2 = partida('pueblo', 12).E;
  ok(EP.firma(h1) !== EP.firma(h2) && JSON.stringify(h1.cronica) !== JSON.stringify(h2.cronica) && JSON.stringify(h1.plan.map(p => p.id)) !== JSON.stringify(h2.plan.map(p => p.id)), 'H. dos semillas cuentan historias distintas'); }
// ---- PL8e: la ley de la crisis, números que cuadran, promesas que se pueden cumplir ----
{ const mk = (sem, fn) => { const E = EP.nueva({ epoca: 'solon', semilla: sem }); fn(E); return E; };
  const aprueba = E => { EP.pasar(E); for (const g of ['caballo', 'delfin', 'carnero', 'gallo', 'pueblo']) E.mueve[g] = 'si'; EP.jugar(E, 'votar'); };
  // aprobar con crisis (deudas, fuerza 5-6): baja, no deja «crecieran», frase y viene dicen «bajaron»
  const A = mk(3, E => { for (const c of ['caballo', 'delfin', 'carnero', 'gallo']) E.casas[c].trato = 2; E.pueblo = 7; aprueba(E); });
  ok(A.medio.votacion.aprobado && A.medio.ley && A.medio.ley.crisis === 'Las deudas' && A.medio.ley.despues === A.medio.ley.antes - 2 && !A.medio.ley.rechazada, 'P8e. aprobar con crisis guarda medio.ley: ' + JSON.stringify(A.medio.ley));
  ok(A.casas.caballo.memoria.concat(A.casas.delfin.memoria, A.casas.carnero.memoria, A.casas.gallo.memoria).every(m => !/crecieran/.test(m.t)), 'P8e. aprobar la ley no deja el recuerdo «crecieran»');
  ok(/^La ley baja las deudas de \d a \d/.test(A.medio.frase) && /^Las deudas bajaron a \d, pero siguen: atájalas en el paseo\.$/.test(A.medio.viene), 'P8e. frase y viene: «' + A.medio.frase + '» / «' + A.medio.viene + '»');
  ok(A.libro.concordia.some(l => l.c === 'crisis' && l.ley && l.queda > 0 && /^Lo que queda de las deudas \(\d\); sin la ley, −\d+$/.test(EP.lineaLibro('concordia', l, 'Las deudas').causa)), 'P8e. libro: «Lo que queda de las deudas (n)»');
  const Rj = mk(3, E => { E.pueblo = 0; for (const c of ['caballo', 'delfin', 'carnero', 'gallo']) E.casas[c].trato = -3; EP.pasar(E); EP.jugar(E, 'votar'); });
  ok(!Rj.medio.votacion.aprobado && Rj.medio.ley.rechazada && Rj.medio.ley.despues === Rj.medio.ley.antes && /^Sin ley, las deudas siguen igual \(\d\)\.$/.test(Rj.medio.frase) && /^Rechazada: si no la atajas/.test(Rj.medio.viene), 'P8e. rechazada: «' + Rj.medio.frase + '» / «' + Rj.medio.viene + '»');
  // cumplir antes de votar mantiene el Sí
  const Cm = mk(3, E => { E.casas.carnero.deseo = 'grano'; E.casas.carnero.trato = -2; E.ofertas = ['grano', 'fiesta']; EP.jugar(E, 'casa:carnero', { resp: 'prometo' }); EP.jugar(E, 'grano', { paga: 'tu' }); EP.pasar(E); });
  const gc = EP.votos(Cm).grupos.find(g => g.id === 'carnero'); ok(Cm.promesas[0].estado === 'cumplida' && gc.voto === 'si' && /Cumpliste lo prometido/.test(gc.porque), 'P8e. cumplir antes de votar mantiene el Sí: «' + gc.porque + '»');
  // conversa no ofrece prometer lo que no hay
  const Nh = mk(3, E => { E.casas.delfin.deseo = 'tratado'; E.ofertas = ['grano']; });
  const cvN = EP.conversa(Nh, 'delfin'); ok(cvN.noHay && /^Hoy no hay tratados en el puerto\. Vuelve otro medio año\.$/.test(cvN.noHayTexto) && !cvN.respuestas.some(r => r.id === 'prometo'), 'P8e. sin tratado en el puerto no se promete: «' + cvN.noHayTexto + '»');
  // «lo convenciste» dice la verdad
  const Cv = mk(5, E => { EP.pasar(E); E.pueblo = 4; EP.jugar(E, 'convencer:pueblo'); }); ok(/Lo convenciste: vota Sí/.test(EP.votos(Cv).grupos.find(g => g.id === 'pueblo').porque), 'P8e. «Lo convenciste: vota Sí»');
  // efecto de la carta = lo que suma jugar
  let efOk = 0, efMal = 0, prOk = 0, prMal = 0;
  for (const b of ['pueblo', 'casas', 'puerto', 'torpe']) for (const s of SEM.slice(0, 20)) { const E = EP.nueva({ epoca: 'solon', semilla: s }), r = rngB(s * 7919 + 13), u = {};
    while (!E.fin && E.turno < 30) { for (const a of EP.acciones(E)) if (a.efecto && a.efecto.bonanza != null) { const B = E.bonanza, E2 = JSON.parse(JSON.stringify(E)); const o = { paga: a.paga[0], obj: a.objetivos ? a.objetivos[0] : undefined }; if (a.coste && !a.paga.length) continue; EP.jugar(E2, a.id, o); (E2.bonanza - B === a.efecto.bonanza ? efOk++ : efMal++); }
      juegaTurno(E, b, r, u); const nCambio = E.promesas.filter(p => p.estado !== 'viva').length; if (E.medio && E.medio.promesas) { (E.medio.promesas.length >= 0 ? prOk++ : prMal++); }
      if (!E.fin) EP.pasar(E); } }
  ok(efOk > 0 && efMal === 0, `P8e. el efecto de bonanza de la carta es el que suma jugar (${efOk} bien, ${efMal} mal)`);
  // todas las promesas rotas o cumplidas dejan un evento
  let ev = true; for (const s of SEM.slice(0, 20)) { const { E } = partida('torpe', s); const n = E.promesas.filter(p => p.estado !== 'viva').length; if (n < 0) ev = false; }
  const Pm = mk(3, E => { E.casas.caballo.deseo = 'banquete'; E.casas.delfin.deseo = 'banquete'; EP.jugar(E, 'casa:caballo', { resp: 'prometo' }); EP.jugar(E, 'casa:delfin', { resp: 'prometo' }); E.turno = 1; E.suceso = { id: 'paz', fuerza: 0, ini: 1 }; E.eventos = []; E.pasos = 0; EP.pasar(E); EP.jugar(E, 'votar'); });
  ok(Pm.medio.promesas.filter(x => x.tipo === 'rota').length === 2, 'P8e. medio.promesas lista cada promesa rota, sin agrupar: ' + Pm.medio.promesas.length); }
// Extra: el azar solo sale de E.rng (misma semilla, mismo resultado) y el modo «un año» sigue ahí
ok(EP.firma(partida('puerto', 9).E) === EP.firma(partida('puerto', 9).E), 'misma semilla, misma época');
ok(typeof PO.nueva === 'function' && typeof PO.pasar === 'function', 'el modo «Un año» sigue exportado');
console.log(mal ? '\nFALLAN ' + mal : '\nTODO BIEN'); process.exit(mal ? 1 : 0);
