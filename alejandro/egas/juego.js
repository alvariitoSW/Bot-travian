// EL JUEGO: gente que se mueve, reloj, las dos alturas, charlas, la escena del teatro y la asamblea.
(() => {
'use strict';
const $ = i => document.getElementById(i), M = MUNDO, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), dp = (a, p) => Math.hypot(a.x - p[0], a.y - p[1]);
const CLAVE = 'alejandro-egas-1', OJOS = 20, OJOSAM = 14, espera = ms => new Promise(r => setTimeout(r, ms));
let P = null, D = null, A = {}, fase = 'nada', vista = 'cerca', mando = null, rapido = false, dest = null, camp = { x: 2, y: 6, w: 34, h: 40 }, manual = null, objetivo = null, zoom = 1;
const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(P)); } catch (e) {} };
const lee = () => { try { return JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { return null; } };
// ---------- caminos ----------
let X0 = -46, Y0 = -15, NX = 93, NY = 46, MAPA = null; // el suelo que se pisa: lo da la ciudad en MUNDO.limites
const casilla = (x, y) => [Math.max(0, Math.min(NX - 1, Math.round(x - X0))), Math.max(0, Math.min(NY - 1, Math.round(y - Y0)))];
function rejilla() { if (M.limites) { const [a, b, c, d] = M.limites; X0 = Math.floor(a); Y0 = Math.floor(b); NX = Math.ceil(c) - X0 + 1; NY = Math.ceil(d) - Y0 + 1; } MAPA = new Uint8Array(NX * NY); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) MAPA[j * NX + i] = M.libre(i + X0, j + Y0) ? 1 : 0; }
function cercana(x, y) { let [a, b] = casilla(x, y); if (MAPA[b * NX + a]) return [a, b]; let m = null, md = 1e9; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (MAPA[j * NX + i]) { const q = (i + X0 - x) ** 2 + (j + Y0 - y) ** 2; if (q < md) { md = q; m = [i, j]; } } return m; }
function recta(a, b) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .5); for (let i = 1; i < n; i++) if (!M.libre(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; }
// al palacio se sube por su calzada, no atajando entre las casas
const CALZADA = [[42, 12], [58, -20], [66, -60], [63, -96]];
function camino(de, a) {
  const sube = de[1] > 0 && a[1] < -70, baja = de[1] < -70 && a[1] > 0; if (!(sube || baja) || Math.min(de[0], a[0]) < -100) return tramo(de, a);
  let p = de; const L = []; for (const q of [...(sube ? CALZADA : [...CALZADA].reverse()), a]) { L.push(...tramo(p, q)); p = L[L.length - 1] || q; } return L;
}
function tramo(de, a) {
  const fin = M.libre(...a) ? a : (() => { const c = cercana(...a); return [c[0] + X0, c[1] + Y0]; })(); if (recta(de, fin)) return [fin];
  const s = cercana(...de), e = cercana(...fin), N = NX * NY, g = new Float64Array(N).fill(1e9), ya = new Uint8Array(N), v = new Int32Array(N).fill(-1), S = s[1] * NX + s[0], E = e[1] * NX + e[0], Q = [[0, S]]; g[S] = 0;
  // montón: el de menos coste, siempre arriba
  const mete = q => { let i = Q.push(q) - 1; while (i) { const p = (i - 1) >> 1; if (Q[p][0] <= Q[i][0]) break; [Q[p], Q[i]] = [Q[i], Q[p]]; i = p; } }, saca = () => { const t = Q[0], u = Q.pop(); if (Q.length) { Q[0] = u; let i = 0; for (;;) { let k = 2 * i + 1; if (k >= Q.length) break; if (k + 1 < Q.length && Q[k + 1][0] < Q[k][0]) k++; if (Q[i][0] <= Q[k][0]) break; [Q[i], Q[k]] = [Q[k], Q[i]]; i = k; } } return t; };
  while (Q.length) { const [, n] = saca(); if (n === E) break; if (ya[n]) continue; ya[n] = 1; const x = n % NX, y = n / NX | 0;
    for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { if (!dx && !dy) continue; const i = x + dx, j = y + dy; if (i < 0 || j < 0 || i >= NX || j >= NY) continue; const k = j * NX + i; if (ya[k] || !MAPA[k] || (dx && dy && (!MAPA[y * NX + i] || !MAPA[j * NX + x]))) continue; const c = g[n] + (dx && dy ? 1.414 : 1); if (c < g[k]) { g[k] = c; v[k] = n; mete([c + Math.hypot(i - e[0], j - e[1]), k]); } } }
  if (v[E] < 0) return []; const R1 = []; for (let n = E; n !== S && n >= 0; n = v[n]) R1.unshift([n % NX + X0, (n / NX | 0) + Y0]); R1[R1.length - 1] = fin;
  const o = []; let p = de; for (let i = 0; i < R1.length;) { let j = Math.min(R1.length - 1, i + 14); while (j > i && !recta(p, R1[j])) j--; o.push(R1[j]); p = R1[j]; i = j + 1; } return o;
}
// ---------- gente ----------
const pers = (id, tipo, x, y, o = {}) => { A[id] = { id, x, y, dir: 0, v: 2.4, cam: [], an: 'quieto', al: 1, ...o }; M.persona(id, tipo); return A[id]; };
const AM = { hef: 'Hefestión', leo: 'Leonato' };
const CITAR = v => ({ lin: [-27.5, 26.6], persia: [16, 26], solo: [-9, -8] })[v];
function reparto() {
  for (const k in A) M.quita(k); A = {};
  pers('ale', 'alejandro', 3, 7, { v: 5.4 }); pers('hef', 'amigo', 5.5, 6, { v: 4.6, am: 1 }); pers('leo', 'amigo', .8, 5, { v: 4.6, am: 1 });
  const v = P.v, g = (id, x, y, ag = [], o = {}) => pers(id, GENTE[id].tipo, x, y, { k: id, ag, ...o });
  g('pausanias', 9, 9, [[12, -17, 9], [22, -39.5, 25.2], [43, ...CITAR(v)], [63, 15, 8], [88, 13, 7]], { v: 3.2 });
  g('perdicas', 17, 11.5); g('cleopatra', -2.4, 7.6, [[16, 17, 78.5], [60, 20, 14]], { v: 3.4 }); g('neoptolemo', .5, 13.2); g('critobulo', -18, 27.6); g('mozo', -38.6, 27.6); g('veterano', 24.8, 28.2);
  g('heromenes', 40, 25, [[12, 21.6, 25], ...(v === 'lin' ? [[38, -26, 27.8], [63, 21.6, 25]] : [])], { v: 2.9 }); g('artemas', 17.6, 28);
  pers('arrabeo', 'noble', 41, 24, { ag: [[12, 21.8, 26.8], ...(v === 'lin' ? [[38, -24.5, 26.4], [63, 21.8, 26.8]] : [])], v: 2.9 });
  g('filipo', 66.5, -108, [[54, 24, 23.8]], { v: 3.1 }); pers('g2', 'guardia', 63, -104.5); pers('g3', 'guardia', 63, -111); pers('g4', 'guardia', -117, 58);
  [[23.2, 27.4], [26.4, 28.4], [26, 26.8]].forEach((p, i) => pers('s' + i, 'guardia', ...p)); pers('g0', 'guardia', 19, 9); pers('g1', 'guardia', -19, 9);
  pers('c0', 'caballo', -41.4, 25.2); pers('c1', 'caballo', -40.6, 28.6);
  [[-34, 24], [-6, 27], [4, 24.5], [20, 27.5], [-19.6, 24.2], [38, 28], [20, 92], [26, 88], [12, 95], [16, 74], [72, -96], [93, -8], [-112, 52], [9, 50]].forEach((p, i) => pers('v' + i, i % 3 == 1 ? 'mujer' : 'vecino', ...p, { vaga: 1, casa: p, lejos: i > 5, v: 1.3, t: i * 2 }));
  for (const k in D.H) aplica(k);
}
const aplica = k => { if (k === 'paus' && A.pausanias) A.pausanias.ag = [[0, 11, 6]]; if (k === 'medico' && A.critobulo) A.critobulo.ag = [[0, 11, 11]]; if (k === 'dispuesto' && A.critobulo) A.critobulo.ag = [[0, 21, 12]]; };
function ir(a, x, y) { a.cam = camino([a.x, a.y], [x, y]); }
function mueve(a, dt) {
  if (a.habla > 0) { a.an = 'habla'; a.habla -= dt; if (a.quieto) return; }
  if (a.sigue) { const o = A[a.sigue]; if (o) { const q = dist(a, o); if (q > 6.5 && (a.rt = (a.rt || 0) - dt) < 0) { a.rt = .7; ir(a, o.x, o.y); } else if (q < 4.6) a.cam = []; } }
  const q = a.cam[0]; if (!q) { if (a.an === 'anda' || a.an === 'corre') a.an = 'quieto'; return; }
  const dx = q[0] - a.x, dy = q[1] - a.y, l = Math.hypot(dx, dy), v = a.v * (fase === 'dia' && (a.id === 'ale' || a.am) && (l > 14 || a.cam.length > 2) ? 1.6 : 1) * dt; a.an = a.v > 4 ? 'corre' : 'anda'; if (l > .01) a.dir = Math.atan2(dy, dx);
  if (l <= v) { a.x = q[0]; a.y = q[1]; a.cam.shift(); if (!a.cam.length) { a.an = 'quieto'; a.llega && a.llega(); } } else { a.x += dx / l * v; a.y += dy / l * v; }
}
const ojos = () => [[A.ale, OJOS], [A.hef, OJOSAM], [A.leo, OJOSAM]];
const seVe = a => fase === 'escena' || fase === 'asamblea' || a.id === 'ale' || a.am || a.tipo === 'caballo' || ojos().some(([o, r]) => dist(o, a) < r);
// Un paso de reloj. dt en segundos de juego.
function paso_(dt) {
  if (fase === 'dia' && !D.paseo) { D.T += dt / R.SEG_POR_T; }
  for (const k in A) { const a = A[k];
    if (a === interl) { a.an = 'habla'; continue; }
    if (fase === 'dia' && a.ag) { const n = a.ag.filter(e => e[0] <= D.T).length; if (n !== a.ni) { a.ni = n; if (n) { a.fuera = 0; ir(a, a.ag[n - 1][1], a.ag[n - 1][2]); } } }
    if (a.vaga && !a.cam.length && (a.t -= dt) < 0) { a.t = 3 + Math.random() * 6; a.lejos ? ir(a, a.casa[0] + (Math.random() - .5) * 12, a.casa[1] + (Math.random() - .5) * 12) : ir(a, a.casa[0] + (Math.random() - .5) * 18, 24 + Math.random() * 4.5); }
    mueve(a, dt); }
  if (fase === 'dia') sitios(); if (fase === 'dia' && !D.paseo) { sucesos(); if (D.T >= D.tr - 18 && !D.aviso) { D.aviso = 1; rapido = false; pinta(); suena(2); toast('La procesión se acerca. Vuelve al teatro: tu padre entrará en cuanto suene la trompeta, y tienes que estar cerca.', 9000); } if (D.T >= D.tr) escena(); }
}
// aunque el aparato vaya a tirones, la gente anda a su velocidad: pasos de una décima como mucho
function anda_(s, f) { while (s > 1e-4 && fase === f) { const q = Math.min(s, .1); paso_(q); s -= q; } }
function sucesos() {
  for (const s of R.SUCESOS) { if (D.W[s.id] || D.T < s.de || D.T > s.a) continue; const q = A[s.quien], p = s.id === 'cita' ? CITAR(P.v) : s.p; if (dp(q, p) > 3) continue;
    if (s.id === 'cita') { if (P.v === 'lin' && dp(A.heromenes, p) > 5) continue; q.an = 'habla';
      if (dp(A.ale, p) < 13) { if (!D.callan) { D.callan = 1; toast('Te han visto. Pausanias se calla y mira al suelo. Delante del hijo del rey nadie habla.', 6500); } continue; } if (D.callan) continue; }
    const w = [[A.ale, 'tú'], [A.hef, AM.hef], [A.leo, AM.leo]].filter(([o]) => dp(o, p) < s.r); if (!w.length) continue;
    const yo = w[0][1] === 'tú' && s.id !== 'cita', n = yo ? 'tú' : w.find(x => x[1] !== 'tú')?.[1]; if (!n) continue; D.W[s.id] = n; const t = R.txt(s.t, P.v);
    aprende(s.k, yo ? (s.suj ? 'Pausanias ' + t : t) : `${n} te lo cuenta: ${s.suj ? 'Pausanias ' + t : t}`); }
}
function sitios() { P.sit ||= {}; for (const [k, n, p, rr, tx] of R.SITIOS) if (!D.sit?.[k] && dp(A.ale, p) < rr) { (D.sit ||= {})[k] = 1; if (P.sit[k] || (k === 'teatro' && !D.paseo && D.T < 3)) continue; P.sit[k] = 1; if (k === 'palacio' && fase === 'dia') VISTA = performance.now() + 5000; guarda(); toast(tx, 9500, 0, n); } }
function aprende(k, txt) { const nuevo = k && !P.K[k]; if (k) P.K[k] = 1; if (nuevo || txt) toast(txt || R.txt(R.SABER[k].t, P.v), 7500, nuevo); if (nuevo) { guarda(); $('cuad').classList.add('nuevo'); } }
// ---------- avisos ----------
let tT; function toast(s, ms = 5000, sabe, tit) { const t = $('toast'); t.innerHTML = ''; if (sabe || tit) { const b = document.createElement('b'); b.textContent = tit || 'Apuntado en el cuaderno'; t.append(b); } t.append(s); t.hidden = false; clearTimeout(tT); tT = setTimeout(() => t.hidden = true, ms); }
// ---------- charla ----------
let interl = null;
function habla(a) {
  if (fase !== 'dia') return; interl = a; fase = 'charla'; $('toast').hidden = true; rapido = false; const g = GENTE[a.k]; A.ale.cam = []; A.ale.dir = Math.atan2(a.y - A.ale.y, a.x - A.ale.x); a.dir = A.ale.dir + Math.PI; a.cam = []; D.con = a.k;
  D.dicho = (D.todo ||= {})[a.k] ||= {}; pintaCharla(g, g.a(P, D)); pinta();
}
function pintaCharla(g, txt, dije) {
  const ya = D.dicho, v = (x) => typeof x === 'function' ? x(P, D) : x, bot = [];
  for (const o of g.op) { if (ya[o.id] && !o.otra) continue; const ok = !o.si || o.si(P, D); if (!ok && !o.no) continue; if (!ok && o.no) { bot.push([v(o.t), null, o.no]); continue; }
    bot.push([v(o.t), () => { ya[o.id] = 1; const r = v(o.r), da = v(o.da), h = v(o.hace); if (h) { D.H[h] = 1; aplica(h); } if (o.sec) P.sec[o.sec] = 1; const era = P.K[da]; if (da) { P.K[da] = 1; if (!era) $('cuad').classList.add('nuevo'); }
      guarda(); fase = 'dia'; gasta(R.COSTE); if (fase !== 'dia') return; fase = 'charla'; if (h === 'canto') D.tr = R.TROMPETA + 14;
      if (o.fin) { ya.fin_ = 1; } pintaCharla(o.fin ? { ...g, op: [] } : g, r, v(o.t)); if (da && !era) { const n = document.createElement('p'); n.className = 'sab'; n.textContent = 'Apuntado: ' + R.txt(R.SABER[da].t, P.v); $('dt').append(n); } pinta(); }]); }
  bot.push([bot.length ? 'Dejarlo aquí' : 'Seguir', () => cierraCharla(), null, 'sal']);
  hoja(g.n, txt, bot, { sub: g.q, dije });
}
function gasta(u) { let s = u * R.SEG_POR_T; while (s > 0 && fase === 'dia') { paso_(.1); s -= .1; } }
function cierraCharla() { if (interl) { interl.ni = -1; } interl = null; $('hoja').hidden = true; if (fase === 'charla') fase = 'dia'; pinta(); }
function hoja(t, txt, bot, o = {}) {
  const H = $('hoja'); H.hidden = false; $('sub').hidden = true; H.className = o.cl || ''; $('dn').textContent = t; $('ds').textContent = o.sub || ''; $('dt').innerHTML = '';
  if (o.dije) { const p = document.createElement('p'); p.className = 'yo'; p.textContent = 'Tú: ' + o.dije; $('dt').append(p); } for (const x of [].concat(txt)) { if (x.nodeType) $('dt').append(x); else { const p = document.createElement('p'); p.textContent = x; $('dt').append(p); } }
  $('db').replaceChildren(...bot.map(([s, f, no, cl]) => { const b = document.createElement('button'); b.textContent = s; if (cl) b.className = cl; if (no) { const m = document.createElement('small'); m.textContent = no; b.append(m); } if (f) b.onclick = f; else b.disabled = true; return b; })); $('hc').scrollTop = 0; $('dn').focus({ preventScroll: true });
}
const elige = (t, txt, ops, o) => new Promise(r => hoja(t, txt, ops.map(q => [q.t, q.no ? null : () => { $('hoja').hidden = true; r(q.id); }, q.d]), o));
// ---------- órdenes ----------
function tocaSuelo(x, y) {
  if (fase !== 'dia') return;
  if (mando) { const a = A[mando]; a.sigue = null; const p = camino([a.x, a.y], [x, y]); a.cam = p; const f = p[p.length - 1] || [a.x, a.y]; marca(f, mando); const l = Object.values(R.LUG).find(q => Math.hypot(q.p[0] - f[0], q.p[1] - f[1]) < 7); toast(`${AM[mando]} va ${l ? 'a: ' + l.n.toLowerCase() : 'hacia allí'}. Te contará lo que vea.`); a.ord = l ? l.n : 'Vigila la calle'; mando = null; pinta(); return; }
  dest = null; ir(A.ale, x, y); const f = A.ale.cam[A.ale.cam.length - 1]; if (f) marca(f, 'ale'); A.ale.llega = null;
}
function tocaGente(a) {
  if (fase !== 'dia') return;
  if (mando) { const q = A[mando]; if (a.id === 'ale' ) { q.sigue = 'ale'; q.ord = 'Contigo'; toast(AM[mando] + ' vuelve contigo.'); } else if (a.am) { mando = a.id; pinta(); return; } else { q.sigue = a.id; q.ord = 'Sigue a ' + (a.k ? GENTE[a.k].n : 'alguien'); toast(`${AM[mando]} seguirá a ${a.k ? GENTE[a.k].n : 'esa persona'} de lejos.`); } mando = null; pinta(); return; }
  if (a.am) { manda(a.id); return; } if (!a.k) return; if (D.paseo) { toast('Hoy no hay nada que averiguar. Se pasea sin prisa.', 3500, 0, `${GENTE[a.k].n}, ${GENTE[a.k].q.toLowerCase()}`); return; } dest = a; A.ale.rt = 0; persigue(0);
}
function persigue(dt) { if (!dest || fase !== 'dia') return; const a = A.ale; if (dist(a, dest) < 2.4) { const q = dest; dest = null; a.cam = []; habla(q); return; } if ((a.rt -= dt) <= 0) { a.rt = .5; ir(a, dest.x, dest.y); if (!a.cam.length) dest = null; } }
function manda(k) { mando = mando === k ? null : k; if (mando) { ponVista('arriba'); $('toast').hidden = true; } pinta(); }
let vioArr = 0; function ponVista(v) { vista = v; manual = null; zoom = 1; if (v === 'cerca') mando = null; else if (innerWidth < 800 && !vioArr) { vioArr = 1; toast('Arrastra para ver el resto de la ciudad. Solo se ve a la gente que tenéis cerca tú o tus amigos.', 6500); } pinta(); }
let MAR = null; function marca(p, q) { MAR = { p, t: 1.4, q }; }
// ---------- pantalla ----------
function pinta() {
  const dia = fase === 'dia'; $('ui').hidden = !(dia || fase === 'charla'); $('abajo').hidden = !dia; if (!D) return;
  for (const k in AM) { const b = $('b-' + k); b.setAttribute('aria-pressed', mando === k); b.querySelector('small').textContent = A[k]?.ord || 'Contigo'; }
  $('bv').textContent = vista === 'cerca' ? 'Ver desde arriba' : 'Bajar a la calle'; $('besp').setAttribute('aria-pressed', rapido);
  $('sitios').hidden = !(dia && vista === 'arriba'); $('orden').hidden = !(dia && mando); $('b-hef').hidden = $('b-leo').hidden = !!D.paseo; if (D.paseo) $('besp').textContent = 'Terminar el paseo'; else $('besp').textContent = 'Dejar pasar el tiempo'; $('cielo').hidden = !!D.paseo; if (mando) $('orden').textContent = `El tiempo se ha parado. Toca adónde va ${AM[mando]}, o a quién sigue.${innerWidth < 800 ? ' Arrastra para ver el resto.' : ''}`;
  document.body.dataset.vista = vista; document.body.dataset.mando = mando || '';
}
const ET = new Map(); function etiqueta(id, txt, cl, f) { let e = ET.get(id); if (!e) { e = document.createElement('button'); e.className = 'et ' + cl; e.tabIndex = -1; e.onclick = ev => { const m = ev.detail ? enPunto(ev.clientX, ev.clientY, 15) : null; m ? tocaGente(m) : f(); }; $('ets').append(e); ET.set(id, e); } if (e.textContent !== txt) { e.textContent = txt; e.hidden = false; e.an = e.offsetWidth; } return e; }
function etiquetas() {
  for (const e of ET.values()) e.hidden = true; if (fase !== 'dia') return; const W = innerWidth, H = innerHeight, put = (e, x, y) => { const alto = vista === 'arriba' ? 140 : 84; if (x < 6 || y < alto || x > W - 6 || y > H - (W < 800 ? (D.paseo ? 64 : 124) : 76)) return; const m = (e.an || 80) / 2 + 5; x = Math.max(m, Math.min(W - m, x)); e.hidden = false; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; };
  const puestas = []; { const a = A.ale, e = etiqueta('yo', 'Tú', 'yo', () => mando ? tocaGente(a) : 0), [x, y] = M.aPantalla(a.x, a.y, M.altura(a.x, a.y) + 2.3); puestas.push([x, y]); put(e, x, y); }
  for (const k in A) { const a = A[k]; if (!(a.k || a.am) || a.al < .5 || a.fuera) continue; if (a.am && dist(a, A.ale) < 9 && (vista === 'cerca' || a.sigue === 'ale')) continue; const e = etiqueta('p' + k, a.am ? AM[k] : GENTE[a.k].n, a.am ? 'am' : 'ge', () => tocaGente(A[k])); let [x, y] = M.aPantalla(a.x, a.y, M.altura(a.x, a.y) + 2.3); for (const q of puestas) if (Math.abs(q[0] - x) < 84 && Math.abs(q[1] - y) < 26) y = q[1] - 27; puestas.push([x, y]); put(e, x, y); }
  if (vista === 'arriba') for (const k in R.LUG) { const l = R.LUG[k], e = etiqueta('l' + k, l.n, 'lu', () => tocaSuelo(...l.p)); let [x, y] = M.aPantalla(...l.p, 0); y += 30; const pisa = () => puestas.some(q => Math.abs(q[0] - x) < 88 && Math.abs(q[1] - y) < 26); for (let i = 0; i < 2 && pisa(); i++) y += 26; if (pisa()) continue; puestas.push([x, y]); put(e, x, y); }
}
function reloj() { const u = Math.min(1, D.T / D.tr), S = $('sol'); S.style.left = 6 + u * 88 + '%'; S.style.top = 24 - Math.sin(u * 1.45) * 20 + 'px'; const q = D.tr - D.T; $('hora').textContent = q > 75 ? 'Amanece' : q > 45 ? 'Primera hora' : q > 28 ? 'Media mañana' : q > 18 ? 'Falta poco' : 'Ya vienen'; $('ui').classList.toggle('prisa', q < 18); }
// ---------- cámara ----------
let VISTA = 0; function camara(dt) {
  if (VISTA > 0 && fase === 'dia' && M.C?.camaraYa) { const ya = performance.now() > VISTA; M.C.camaraYa(innerWidth < 800 ? { x: 52, y: -104, d: 150, g: -1.12, i: -24 } : { x: 36, y: -108, d: 118, g: -1.12, i: -24 }); if (ya) VISTA = 0; if (ya) M.C.camaraYa({ g: .14, i: 0 }); return; }
  const est = innerWidth < 800; let o;
  if (objetivo) o = objetivo; else if (vista === 'cerca' || fase === 'charla') { const a = A.ale; o = { x: a.x, y: a.y - (fase === 'charla' && est ? 5 : .5), w: (est ? 15 : 29) * zoom, h: (est ? 24 : 19) * zoom }; if (fase === 'charla' && !est) o.x += 4; }
  else { const a = A.ale, enT = Math.abs(a.x) < 48 && a.y > -16 && a.y < 34; o = manual || (enT ? { x: est ? a.x : 0, y: est ? 9 : 8 } : { x: a.x, y: a.y }); o = { ...o, w: (est ? 58 : 98) * zoom, h: (est ? 40 : 56) * zoom }; }
  const k = Math.min(1, dt * 4.5); for (const q in camp) camp[q] += (o[q] - camp[q]) * k; M.camara(camp.x, camp.y, camp.w, camp.h);
}
let antes = 0, FPS = 0; const ritmo = [];
function cuadroJuego(h) {
  requestAnimationFrame(cuadroJuego); let dt = (h - antes) / 1000; antes = h; if (fase === 'nada' || fase === 'vaso' || document.hidden) return; dt = Math.min(dt, .5); ritmo.push(dt); if (ritmo.length > 60) ritmo.shift(); FPS = ritmo.length / ritmo.reduce((a, b) => a + b, 0);
  if (fase === 'dia' && !mando && $('libro').hidden) { teclas(dt); persigue(dt); anda_(dt * (rapido ? 6 : 1), 'dia'); } else if (fase === 'escena' || fase === 'asamblea') anda_(dt, fase);
  if (!D) return; for (const k in A) { const a = A[k], v = a.fuera ? 0 : seVe(a) ? 1 : 0; a.al += (v - a.al) * Math.min(1, dt * 5); if (a.fuera) a.al = 0; M.pon(k, a.x, a.y, a.dir, a.an, a.al); }
  camara(dt); M.hora(fase === 'asamblea' ? .95 : .55 * Math.min(1, D.T / D.tr)); if (!window.SINDIBUJO || Math.random() < 1 / 60) M.pinta(dt); nitidez(dt); etiquetas(); if (fase === 'dia') reloj();
  const m = $('marca'); if (MAR && (MAR.t -= dt) > 0) { const [x, y] = M.aPantalla(...MAR.p, 0); m.hidden = false; m.style.transform = `translate(${x}px,${y}px) scale(${.6 + MAR.t * .5})`; } else m.hidden = true;
}
// si el aparato no puede, se baja la nitidez poco a poco
let NIT = 0, tN = 0; const NITS = [1, .8, .62, .48]; function nitidez(dt) { if (!M.calidad || window.SINDIBUJO) return; if (FPS > 27 || ritmo.length < 60) { tN = 0; return; } if ((tN += dt) > 1.5 && NIT < 3) { NIT++; tN = 0; ritmo.length = 0; M.calidad(NITS[NIT]); } }
function tira() { const S = $('sitios'); S.replaceChildren(...['altar', 'soldados', 'telas', 'medico', 'parra', 'caballos', 'euclea', 'agora', 'palacio', 'madre', 'puertano', 'puertae', 'tumulos', 'rio'].map(k => { const l = R.LUG[k], b = document.createElement('button'); b.textContent = l.n; b.onclick = () => { if (mando || S.k === k && manual) { S.k = ''; return tocaSuelo(...l.p); } S.k = k; manual = { x: l.p[0], y: l.p[1] }; toast('Tócalo otra vez para ir andando.', 3500, 0, l.n); }; return b; })); }
const TE = {}; function teclas(dt) { const x = (TE.r ? 1 : 0) - (TE.l ? 1 : 0), y = (TE.u ? 1 : 0) - (TE.d ? 1 : 0); if (!x && !y) return; const a = A.ale, l = Math.hypot(x, y), s = a.v * Math.min(dt, .15); dest = null; a.cam = []; const nx = a.x + x / l * s, ny = a.y + y / l * s; if (M.libre(nx, ny)) { a.x = nx; a.y = ny; } else if (M.libre(nx, a.y)) a.x = nx; else if (M.libre(a.x, ny)) a.y = ny; a.dir = Math.atan2(y, x); a.an = 'corre'; a.habla = 0; a.tec = 1; }
// ---------- el teatro ----------
const lejos = v => ({ x: 3, y: v || 4, w: innerWidth < 800 ? 18 : 34, h: innerWidth < 800 ? 26 : 21 });
const anda = (id, x, y, v) => new Promise(r => { const a = A[id]; if (v) a.v = v; ir(a, x, y); if (!a.cam.length) return r(); a.llega = () => { a.llega = null; r(); }; });
const di = async (s, ms) => { $('sub').textContent = s; $('sub').hidden = false; await espera(ms || 900 + s.length * 48); };
async function escena() {
  if (fase !== 'dia') return; fase = 'escena'; interl = null; mando = null; dest = null; rapido = false; $('hoja').hidden = true; $('toast').hidden = true; pinta(); suena(3);
  const K = A.filipo, U = A.pausanias, yo = A.ale; yo.cam = []; for (const k of ['hef', 'leo']) { A[k].sigue = null; A[k].cam = []; }
  objetivo = { ...lejos(9), x: 9 }; K.fuera = 0; if (dp(K, [24, 23.8]) > 8) { K.x = 24; K.y = 23.8; } K.ag = U.ag = null; for (const k in A) if (A[k].ag) A[k].ag = null;
  publico(); if (D.H.canto) await di('Neoptólemo ha cantado tres himnos. Ahora sí, suena la trompeta.'); else await di('Suena la trompeta. Pasan los doce dioses, y detrás, tu padre.');
  await anda('filipo', 20, 13, 4); objetivo = lejos();
  if (D.H.guardia) { anda('pausanias', 6, 4.5, 3); anda('perdicas', 6, 0, 3); anda('g0', 8, 2, 3); } else if (D.H.apartado) { anda('perdicas', 13, 9, 3); anda('pausanias', 14.5, 8.4, 3); } else anda('pausanias', 13, 7, 4);
  $('sub').textContent = D.H.guardia ? 'Tu padre entra con la guardia pegada a la espalda.' : 'Tu padre entra solo, de blanco. La guardia se queda atrás.'; await anda('filipo', 3.2, 2.4, 3.2); await espera(700);
  const cer = (p, r) => Object.keys(AM).filter(k => dp(A[k], p) < r).map(k => AM[k]);
  const cerca = { rey: cer([3.2, 2.4], 9), huida: [...new Set([...cer(R.PARRA, 10), ...cer(R.LUG.caballos.p, 9), ...cer([-19, 10], 8)])] };
  let x = null, res;
  if (D.H.paus) { await anda('pausanias', 5, 3, 2.6); await di('Pausanias cruza la orquesta andando. Llega hasta el rey y deja un puñal en el suelo.'); await di('«Átalo», dice. Y tu padre, que lo entiende, manda callar a la música.'); }
  else if (D.H.apartado) { await di('Perdicas le abre la capa a Pausanias. El puñal cae al suelo.'); await di('En las gradas nadie se entera. Tu padre, sí. Te busca con la mirada.'); }
  else if (D.H.guardia) { await anda('pausanias', 4.2, 3, 8); K.an = 'tumbado'; K.cam = []; golpe(); await di('El más cercano era él. Un paso, y el puñal entra entre las costillas.'); await di('Los guardias se le echan encima. Lo tienen, vivo.'); }
  else {
    { const e = innerWidth < 800; objetivo = { x: e ? 7 : 11, y: e ? -1 : 4, w: e ? 17 : 32, h: e ? 27 : 20 }; } U.v = 5; ir(U, 6.5, 4); await espera(650); U.cam = []; x = await elige('Pausanias echa a correr', 'Lleva el puñal en la mano. Tu padre no lo ha visto.', R.opciones(D, cerca, dist(yo, K)), { cl: 'grave' });
  }
  if (x) objetivo = lejos(); res = R.golpe(D, x, cerca); Object.assign(D, { rey: res.rey, pau: res.pau, yo: res.yo });
  if (x) await pelea(x, res);
  $('sub').hidden = true; if (res.yo === 'muerto') return rompe('El puñal entra hasta el mango. Oyes a tu padre decir tu nombre. No hay ningún médico.');
  await espera(500); asamblea();
}
function golpe() { document.body.classList.add('golpe'); setTimeout(() => document.body.classList.remove('golpe'), 500); suena(0); }
async function pelea(x, r) {
  const K = A.filipo, U = A.pausanias, yo = A.ale;
  if (x === 'medio') { yo.v = 9; await Promise.all([anda('ale', 4.4, 2.9), espera(200).then(() => anda('pausanias', 5.3, 3.3, 7))]); golpe(); yo.an = 'tumbado'; await di('Te cruzas. El puñal entra en tu hombro, y no en el pecho de tu padre.'); if (r.yo !== 'muerto') { anda('critobulo', 4, 4.4, 5); await di('Entre tres sujetan a Pausanias. Critóbulo llega corriendo, con los hierros bajo el manto.'); } return; }
  if (x === 'grita') $('sub').textContent = '«¡Padre!». Filipo se gira.', $('sub').hidden = false; if (x === 'amigo') { const k = Object.keys(AM).find(q => AM[q] === r.quien); anda(k, 5.6, 3.4, 9); }
  if (x === 'parra') { yo.v = 9; ir(yo, -18, 10); }
  await anda('pausanias', 4.1, 2.9, 7); golpe(); K.an = 'tumbado'; K.cam = [];
  if (r.rey === 'herido') { anda('critobulo', 4, 3.6, 5); await di('El puñal entra, pero no donde iba. Critóbulo tapa la herida con las dos manos. El rey respira.'); } else await di(x === 'grita' ? 'Se ha girado, y aun así el puñal entra. Tu padre cae junto al altar.' : 'Tu padre cae junto al altar. No dice nada.');
  if (x === 'amigo') { await di(`${r.quien} derriba a Pausanias antes de que dé tres pasos. Está vivo.`); return; }
  objetivo = { x: -26, y: 24.5, w: innerWidth < 800 ? 14 : 26, h: innerWidth < 800 ? 22 : 16 }; U.v = 7.5; U.cam = []; U.x = Math.min(U.x, -14); U.y = 9; if (x === 'parra') { yo.x = -21; yo.y = 13; ir(yo, R.PARRA[0] + 1.5, R.PARRA[1] + 1); } await anda('pausanias', ...R.PARRA, 7); U.an = 'tumbado'; U.cam = [];
  if (r.pau === 'preso') await di(x === 'parra' ? 'Se le engancha el pie en la parra. Cuando levanta la cabeza, estás tú delante.' : `Se le engancha el pie en la parra. ${r.quien} ya estaba allí, y le pone la rodilla en la espalda. Está vivo.`);
  else { A.perdicas.x = -20; A.perdicas.y = 14; await anda('perdicas', R.PARRA[0] + 1, R.PARRA[1] - .5, 7); golpe(); await di('Se le engancha el pie en la parra. Perdicas llega primero y no pregunta. Pausanias ya no dirá nada.'); }
}
function publico() { for (let i = 0; i < 14; i++) { const t = Math.PI * (1.12 + .76 * i / 13), r = 15.5 + (i % 3) * 2; if (!A['p' + i]) pers('p' + i, i % 4 == 1 ? 'mujer' : i % 4 == 2 ? 'noble' : 'vecino', Math.cos(t) * r, Math.sin(t) * r, { dir: t + Math.PI }); } }
// ---------- la asamblea ----------
async function asamblea() {
  await negro(1); fase = 'asamblea'; const vivo = D.rey !== 'muerto'; for (const k in A) if (!/^(ale|hef|leo|p\d+|perdicas|veterano|s\d|g\d|heromenes|arrabeo|filipo|pausanias)$/.test(k)) { M.quita(k); delete A[k]; }
  const pon = (k, x, y, dir = 0, an = 'quieto') => { const a = A[k]; if (!a) return; Object.assign(a, { x, y, dir, an, cam: [], fuera: 0, llega: null }); };
  pon('ale', 0, 3.5, -1.57); pon('hef', -2, 4.6, -1.57); pon('leo', 2, 4.6, -1.57); pon('perdicas', 5, 3, 3.6); pon('veterano', -1.5, -4, 1.57); ['s0', 's1', 's2', 'g0', 'g1'].forEach((k, i) => pon(k, -7 + i * 3.4, -5.5 - i % 2, 1.57)); pon('heromenes', 8, -3, 2.4); pon('arrabeo', 9, -4.4, 2.4);
  for (let i = 0; i < 7; i++) if (!A['e' + i]) pers('e' + i, 'guardia', -9 + i * 3, -8.4 - i % 2 * .8, { dir: 1.57 });
  if (vivo) pon('filipo', -4, 1.6, 0, D.rey === 'herido' ? 'tumbado' : 'quieto'); else pon('filipo', -3.6, 1.4, 0, 'tumbado'); if (D.pau === 'muerto') { M.quita('pausanias'); delete A.pausanias; } else pon('pausanias', 4.2, .6, 3.14);
  objetivo = { ...lejos(-1), x: 0 }; Object.assign(camp, objetivo); await negro(0); await espera(700);
  const ac = await elige(vivo ? (D.rey === 'herido' ? 'Tu padre, herido, te mira' : 'Tu padre te mira') : 'El ejército espera', vivo ? '«¿Quién ha sido?», pregunta. Lo que digas ahora será la verdad para todos.' : 'Quieren un culpable, y después querrán un rey. ¿A quién acusas?', R.ACUSA, {});
  let pr = null; if (ac !== 'nada') { const L = R.pruebas(P, D); pr = L.length ? await elige('¿Cómo lo demuestras?', P.K.cita && !D.W.cita ? ['Elige una sola prueba.', 'Sabes con quién se ve Pausanias a media mañana, pero hoy nadie lo ha visto. Sin testigo de hoy no vale.'] : 'Elige una sola prueba.', [...L, { id: '', t: 'No tengo pruebas' }], {}) : ''; }
  if (pr === 'preso') { P.K.confesion = 1; await elige('Pausanias', CONFIESA[P.v], [{ id: 1, t: 'Seguir' }], {}); }
  fin(R.final(P, D, ac, pr));
}
async function fin(f) {
  fase = 'vaso'; const F = FINALES[f.id]; P.fines[f.id] = (P.fines[f.id] || 0) + 1; if (['verdad', 'dorado'].includes(f.id)) P.victoria = 1; guarda(); $('ui').hidden = true; objetivo = null; await negro(1);
  $('fin').hidden = false; pintaCopa(f, D); $('fn').textContent = F.n; const t = TRAS[f.acusa], L = [F.t, t[f.bien ? 'si' : 'no'], f.bien && !f.demostrado && f.acusa !== 'nada' ? 'Has acertado, pero sin poder demostrarlo.' : '', f.demostrado ? 'Has acertado, y lo has demostrado.' : ''].filter(Boolean);
  $('ft').replaceChildren(...L.map(s => { const p = document.createElement('p'); p.textContent = s; return p; }));
  const s2 = document.createElement('p'); s2.className = 'sig'; s2.textContent = 'La historia seguiría así: ' + F.s; $('ft').append(s2);
  const nf = Object.keys(P.fines).length, ns = Object.keys(P.sec).length; const c = document.createElement('p'); c.className = 'cuenta'; c.textContent = `Finales vistos: ${nf} de ${R.FINES.length}. Historias secundarias: ${ns} de 4.`; $('ft').append(c);
  const falta = Object.keys(R.SEC).filter(k => !P.sec[k]).map(k => R.SEC[k]); if (falta.length) { const p = document.createElement('p'); p.className = 'cuenta'; p.textContent = 'Te queda por vivir: ' + falta.join(', ') + '.'; $('ft').append(p); }
  $('fb').replaceChildren(...[['Que la historia quede así', () => cierto(f), 'pr'], ['Romper la vasija y volver al amanecer', () => amanece()]].map(([s, g, c]) => { const b = document.createElement('button'); b.textContent = s; b.onclick = g; if (c) b.className = c; return b; })); $('fin').scrollTop = 0; await negro(0);
}
function cierto(f) {
  const L = [...(f ? [['En esta partida', 'Estaba detrás: ' + NOMBRE[P.v] + '. En otra partida puede ser otro.']] : []), ...CIERTO]; $('fn').textContent = 'Qué hay de verdad'; $('ft').replaceChildren(...L.map(([a, b]) => { const p = document.createElement('p'), s = document.createElement('b'); s.textContent = a + '. '; p.append(s, b); return p; }));
  $('fb').replaceChildren(...[['Partida nueva, quizá con otro culpable', () => { const o = P; P = R.nueva(); while (P.v === o.v) P = R.nueva(); P.fines = o.fines; P.sec = {}; guarda(); amanece(1); }, 'pr'], ['Seguir con esta y volver al amanecer', () => amanece()], ['Pasear por Egas sin reloj', () => pasea()]].map(([s, g, c]) => { const b = document.createElement('button'); b.textContent = s; b.onclick = g; if (c) b.className = c; return b; })); $('fin').scrollTop = 0;
}
async function rompe(s) { fase = 'vaso'; await negro(1); $('fin').hidden = false; pintaCopa({ id: 'roto' }, D); $('fn').textContent = 'Has muerto por tu padre'; $('ft').replaceChildren(...[s, 'La vasija se rompe. Lo que has aprendido se queda contigo.'].map(t => { const p = document.createElement('p'); p.textContent = t; return p; })); const b = document.createElement('button'); b.className = 'pr'; b.textContent = 'Volver al amanecer'; b.onclick = () => amanece(); $('fb').replaceChildren(b); await negro(0); }
const negro = async v => { $('neg').classList.toggle('si', !!v); await espera(620); };
// La copa pintada con el final: dibujo de fig.js
function pintaCopa(f, D) {
  const cvT = $('copa'), g = cvT.getContext('2d'); c = g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 600, 600); g.translate(300, 300); g.beginPath(); g.arc(0, 0, 298, 0, 7); g.fillStyle = '#0a0706'; g.fill(); const BR = '#c4632f'; for (const [r, w] of [[294, 5], [284, 1.6], [246, 2], [240, 4]]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.strokeStyle = BR; g.lineWidth = w; g.stroke(); }
  const n = 36, T = (i, u, v) => { const a = (i + u) / n * 6.283, r = 251 + v * 28; return [Math.cos(a) * r, Math.sin(a) * r]; }; g.beginPath(); for (let i = 0; i < n; i++) { [[.06, 0], [.06, 1], [.86, 1], [.86, .25], [.44, .25], [.44, .62], [.64, .62]].forEach((p, j) => j ? g.lineTo(...T(i, ...p)) : g.moveTo(...T(i, ...p))); } g.lineWidth = 4.4; g.stroke();
  g.save(); g.beginPath(); g.arc(0, 0, 238, 0, 7); g.clip(); g.fillStyle = BR; g.fillRect(-240, 150, 480, 5); g.fillRect(-240, 162, 480, 2); g.translate(0, 150); g.scale(1.62, -1.62);
  const ALE = { ropa: 'corta', capa: RO, cara: AL }, REY = { ropa: 'larga', tela: BL, cara: FI }, SOL = { ropa: 'coraza', capa: '#5b2018', cara: { casco: OR, barba: 1 }, bota: RO }, AMI = { ropa: 'corta', capa: '#7a5a2a', cara: { ceja: 0 } }, pie = [10, 7, 0, -9, 7, 0], q = { bF: [12, 24, 'abierta'], bB: [-6, 16, 'puno'] }, al = { bF: [58, 70, 'abierta'], bB: [-6, 16, 'puno'] };
  const F = o => figura({ pie, vuelo: 5, q: 1, ...q, ...o }), sol = (x, d) => F({ ...SOL, x, dir: d, bF: [32, 72, 'puno'], enF: lanza(80, 112), bB: [30, 86, 'puno'], enB: escudo() }), tum = o => figura({ x: 40, y: 17, dir: 1, cad: 94, pie: [9, 7, .5, -6, 7, .6], giro: rad(87), bF: [8, 8, 'abierta'], bB: [-10, 6, 'abierta'], ...o });
  const E = { huido: () => { F({ ...ALE, x: 40, dir: 1, inc: 8, ...paso(20, 50, 14), vuelo: 22 }); F({ ...AMI, x: -40, dir: 1, inc: 8, ...paso(50, 50, 14), vuelo: 18 }); }, duda: () => { F({ ...ALE, x: -30, ...al }); sol(48, -1); sol(100, -1); }, verdad: () => { F({ ...ALE, x: -20, ...al }); sol(56, -1); sol(-90, 1); }, regente: () => { tum({ ...REY, x: 50 }); F({ ...ALE, x: -70 }); }, escudo: () => { F({ ...REY, x: -45, bF: [58, 40, 'abierta'] }); F({ ...ALE, x: 25, dir: -1, inc: 4 }); }, heredero: () => { F({ ...REY, x: -45, ...al }); F({ ...ALE, x: 45, dir: -1 }); }, dorado: () => { F({ ...REY, x: -50, ...al }); F({ ...ALE, x: 40, dir: -1, ...al }); }, roto: () => { tum({ ...ALE, x: 50 }); F({ ...REY, x: -70 }); } };
  E[f.id](); g.restore(); if (f.id === 'roto' || f.id === 'huido') { g.strokeStyle = '#a85a30'; g.lineWidth = 3; let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 6; i++) { let x = 20, y = -30, a = i * 1.05 + r(); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 9; j++) { a += (r() - .5) * .9; x += Math.cos(a) * 38; y += Math.sin(a) * 38; if (Math.hypot(x, y) > 292) break; g.lineTo(x, y); } g.stroke(); } }
}
// ---------- cuaderno ----------
function libro() {
  if (fase !== 'dia') return; $('cuad').classList.remove('nuevo'); const B = $('lb'); B.replaceChildren(); if (!D.paseo) for (const [id, n, sig] of R.HILOS) { const s = document.createElement('section'), h = document.createElement('h3'); h.textContent = n; s.append(h); const u = document.createElement('ul'); for (const k in R.SABER) if (R.SABER[k].h === id && P.K[k]) { const l = document.createElement('li'); l.textContent = R.txt(R.SABER[k].t, P.v); u.append(l); } if (u.children.length) s.append(u); const p = document.createElement('p'); p.textContent = sig(P, D); s.append(p); B.append(s); }
  { P.sit ||= {}; const s = document.createElement('section'), h = document.createElement('h3'), p = document.createElement('p'), v = R.SITIOS.filter(q => P.sit[q[0]]); h.textContent = `Lugares de Egas: ${v.length} de ${R.SITIOS.length}`; p.textContent = v.length ? v.map(q => q[1]).join(', ') + '.' : 'Cada lugar tiene su historia. Se apunta al pisarlo.'; s.append(h, p); B.append(s); }
  if (D.paseo) return void ($('libro').hidden = false);
  const hoy = { paus: 'Pausanias dejará el puñal', apartado: 'Tu padre apartará a Pausanias', guardia: 'La guardia irá pegada al rey', medico: 'Critóbulo está en el teatro', dispuesto: 'Critóbulo vendrá si Perdicas lo deja', canto: 'La trompeta tardará más', queronea: 'Los veteranos te apoyan', vino: 'Los soldados ya no beben con los de Lincestis', padre: 'Tu padre te escucha' }, H = Object.keys(hoy).filter(k => D.H[k] && !(k === 'dispuesto' && D.H.medico)); const s = document.createElement('section'), h = document.createElement('h3'), p = document.createElement('p'); h.textContent = 'Lo conseguido esta mañana'; p.textContent = H.length ? H.map(k => hoy[k]).join('. ') + '.' : 'Nada todavía. Esto se pierde al volver al amanecer; lo que sabes, no.'; s.append(h, p); B.append(s); $('libro').hidden = false; $('lt').focus();
}
// ---------- sonido ----------
let AC, mudo = false; function suena(n) { if (mudo) return; try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, o = (f, a, d, ty = 'sawtooth', v = .06) => { const q = AC.createOscillator(), g = AC.createGain(), l = AC.createBiquadFilter(); l.frequency.value = 1500; q.type = ty; q.frequency.value = f; g.gain.setValueAtTime(0, t + a); g.gain.linearRampToValueAtTime(v, t + a + .06); g.gain.setValueAtTime(v, t + a + d - .1); g.gain.linearRampToValueAtTime(0, t + a + d); q.connect(l).connect(g).connect(AC.destination); q.start(t + a); q.stop(t + a + d); }; if (!n) { o(70, 0, .5, 'sine', .35); o(48, 0, .7, 'sine', .3); } else for (let i = 0; i < n; i++) o([220, 330, 440][i], i * .42, i === n - 1 ? 1.1 : .36); } catch (e) {} }
// ---------- arranque ----------
const VA = $('a'), VB = $('b'); let va = 0;
function peli(alFinal) { fase = 'vaso'; $('cine').hidden = false; $('ini').hidden = true; $('salta').hidden = false; VA.currentTime = 0; VA.muted = mudo; VA.play().catch(() => {}); va = 1; let t0 = 0; const acaba = () => { if (!va) return; va = 0; VA.pause(); alFinal(); }; $('salta').onclick = acaba; const f = h => { if (!va) return; t0 ||= h; const t = (h - t0) / 1000; if (t >= DUR - .6) return acaba(); cuadro(t); const s = TXT.find(q => t > q[0] && t < q[1]), w = s ? s[2] : ''; if ($('txt').textContent !== w) $('txt').textContent = w; requestAnimationFrame(f); }; requestAnimationFrame(f); }
function atras() { return new Promise(r => { $('cine').hidden = false; $('ini').hidden = $('salta').hidden = true; $('txt').textContent = ''; let t0 = 0; const f = h => { t0 ||= h; const u = (h - t0) / 2600; if (u >= 1) return r(); cuadro(25 - 22 * u); requestAnimationFrame(f); }; requestAnimationFrame(f); setTimeout(r, 6000); }); }
async function pasea() { P ||= lee() || R.nueva(); await negro(1); $('fin').hidden = $('cine').hidden = true; D = R.dia(); D.paseo = 1; D.T = 42; vista = 'cerca'; mando = objetivo = manual = null; zoom = 1; reparto(); for (const k in A) if (A[k].k) A[k].ag = null; for (const k of ['hef', 'leo']) A[k].sigue = 'ale'; Object.assign(A.cleopatra, { x: 17, y: 78.5 }); Object.assign(camp, { x: 3, y: 6, w: 50, h: 50 }); fase = 'dia'; pinta(); VB.loop = true; VB.volume = .5; VB.muted = mudo; VB.play().catch(() => {}); await negro(0); toast('Sin reloj y sin puñal. Desde arriba tienes la lista de lugares.', 8000, 0, 'Paseo por Egas'); }
async function amanece(nueva_) {
  await negro(1); $('fin').hidden = true; $('hoja').hidden = true; $('sub').hidden = true; fase = 'vaso'; if (!nueva_ && P.vueltas) { await negro(0); await atras(); await negro(1); }
  $('cine').hidden = true; D = R.dia(); P.vueltas++; guarda(); vista = 'cerca'; mando = null; objetivo = null; manual = null; rapido = false; zoom = 1; reparto(); D.T = 0; for (const k of ['hef', 'leo']) { A[k].sigue = 'ale'; A[k].ord = 'Contigo'; }
  Object.assign(camp, { x: 3, y: 6, w: 50, h: 50 }); fase = 'charla'; pinta(); reloj(); $('ui').hidden = false; VB.loop = true; VB.volume = .5; VB.muted = mudo; VB.play().catch(() => {}); await negro(0);
  if (P.vueltas === 1) await elige('Vuelve a amanecer', ['Has visto morir a tu padre. Y ahora es otra vez la mañana de la boda, y él está vivo.', 'Tienes hasta que suene la trompeta. Averigua quién empuja a Pausanias y decide cómo acaba esta historia.', 'Empieza por tu hermana Cleopatra: está a tu lado, conoce a todo el mundo y pronto se irá al santuario. En el cuaderno tienes los hilos por seguir.', 'Si sale mal, la vasija se rompe y vuelves aquí. Lo que aprendas no se te olvida.'], [{ id: 1, t: 'Empezar la mañana' }], { sub: 'Eres Alejandro. Tienes veinte años.' });
  else toast(`Amanece otra vez. Es la mañana número ${P.vueltas}. Nadie más se acuerda.`, 5000);
  fase = 'dia'; pinta(); if (P.vueltas === 1) toast('Toca el suelo para andar y a la gente para hablar. Tus amigos van contigo hasta que los mandes.', 9000);
}
const CV = $('m'); K = $('k'); cx2 = K.getContext('2d'); prep(); calidad(innerWidth * devicePixelRatio < 1300 ? .6 : .8); cuadro(2.4); document.fonts?.load('40px Didot2').then(() => { if (fase === 'nada') cuadro(2.4); });
let dedos = new Map(), ini = null, pin = 0;
CV.addEventListener('pointerdown', e => { CV.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); ini = dedos.size === 1 ? [e.clientX, e.clientY, 0] : null; pin = 0; });
CV.addEventListener('pointermove', e => { const q = dedos.get(e.pointerId); if (!q) return; if (dedos.size === 2) { dedos.set(e.pointerId, [e.clientX, e.clientY]); const [a, b] = [...dedos.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pin) zoom = Math.max(.55, Math.min(vista === 'arriba' ? 3 : 1.5, zoom * pin / l)); pin = l; return; } if (ini && Math.hypot(e.clientX - ini[0], e.clientY - ini[1]) > 12) ini[2] = 1; if (ini?.[2] && vista === 'arriba' && fase === 'dia') { const a = M.aSuelo(...q), b = M.aSuelo(e.clientX, e.clientY); manual ||= { x: camp.x, y: camp.y }; const L = M.limites || [-46, -20, 46, 30]; manual.x = Math.max(L[0], Math.min(L[2], manual.x + a[0] - b[0])); manual.y = Math.max(L[1], Math.min(L[3], manual.y + a[1] - b[1])); camp.x = manual.x; camp.y = manual.y; } dedos.set(e.pointerId, [e.clientX, e.clientY]); });
function enPunto(px, py, r) { let m = null, md = r; for (const k in A) { const a = A[k]; if ((!a.k && !a.am && a.id !== 'ale') || a.al < .5) continue; if (a.id === 'ale' && !mando) continue; const [x, y] = M.aPantalla(a.x, a.y, M.altura(a.x, a.y) + .9), l = Math.hypot(x - px, (y - py) * .8) + (a.id === 'ale' || a.id === mando ? 18 : 0); if (l < md) { md = l; m = a; } } return m; }
const suelta = e => { dedos.delete(e.pointerId); if (e.type === 'pointerup' && ini && !ini[2] && D) { const [px, py] = [e.clientX, e.clientY]; const m = enPunto(px, py, 34); if (m) tocaGente(m); else tocaSuelo(...M.aSuelo(px, py)); } ini = null; };
CV.addEventListener('pointerup', suelta); CV.addEventListener('pointercancel', suelta); addEventListener('wheel', e => { if (e.target === CV) zoom = Math.max(.55, Math.min(vista === 'arriba' ? 3 : 1.5, zoom * Math.exp(e.deltaY * .001))); }, { passive: true });
const TK = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }; addEventListener('keydown', e => { const k = TK[e.code]; if (k && fase === 'dia') { TE[k] = 1; e.preventDefault(); } if (fase === 'dia' && !e.repeat) { if (e.code === 'Tab' || e.code === 'KeyQ') { if (e.code === 'KeyQ') ponVista(vista === 'cerca' ? 'arriba' : 'cerca'); } if (e.code === 'Digit1') manda('hef'); if (e.code === 'Digit2') manda('leo'); if (e.code === 'KeyC') $('libro').hidden ? libro() : $('libro').hidden = true; } if (e.code === 'Escape') { $('libro').hidden = true; mando = null; if (fase === 'charla' && interl) cierraCharla(); pinta(); } }); addEventListener('keyup', e => { const k = TK[e.code]; if (k) { TE[k] = 0; if (A.ale) A.ale.an = 'quieto'; } }); addEventListener('blur', () => { for (const k in TE) TE[k] = 0; });
$('bv').onclick = () => ponVista(vista === 'cerca' ? 'arriba' : 'cerca'); $('b-hef').onclick = () => manda('hef'); $('b-leo').onclick = () => manda('leo'); $('besp').onclick = () => { if (D.paseo) return location.reload(); rapido = !rapido; pinta(); }; $('cuad').onclick = libro; $('lc').onclick = () => $('libro').hidden = true;
$('mudo').onclick = () => { mudo = !mudo; VB.muted = VA.muted = mudo; $('mudo').textContent = mudo ? 'Poner sonido' : 'Quitar sonido'; }; addEventListener('resize', () => { M.tam(); if (NIT) M.calidad(NITS[NIT]); });
const vieja = lee(); if (vieja?.v && vieja.vueltas) { $('sigue').hidden = false; $('sigue').onclick = () => { P = vieja; arranca(() => amanece()); }; }
let hecho = false; const arranca = async f => { if (!hecho) { $('ini').hidden = true; $('prep').hidden = false; } await listo; $('prep').hidden = true; if (!MAPA) rejilla(); f(); };
tira(); const listo = espera(350).then(() => M.inicia(CV)).then(() => { hecho = true; }); listo.catch(() => { $('ini').hidden = true; $('prep').hidden = false; $('prep').textContent = 'Este aparato no puede dibujar la ciudad en 3D. Prueba en otro, o cierra otras pestañas y vuelve a abrirlo.'; }); $('ir').onclick = () => { P = R.nueva(); arranca(() => peli(() => amanece(1))); }; $('paseo').onclick = () => arranca(pasea); $('directo').onclick = () => { P = R.nueva(); arranca(() => amanece(1)); }; requestAnimationFrame(cuadroJuego);
window.JUEGO = { get P() { return P; }, get D() { return D; }, get A() { return A; }, get fase() { return fase; }, get fps() { return FPS; }, tocaSuelo, tocaGente, manda, paso_, camino, pinta, get nit() { return NIT; }, nueva(v) { P = R.nueva(v); arranca(() => amanece(1)); }, set v(x) { P.v = x; } };
})();
