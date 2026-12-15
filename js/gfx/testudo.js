/* AQVILA · UNA-5 · EL TESTUDO del soldado común (js/gfx/soldado.js), traído de las maquetas «Testudo a pie» y «Luz y campo»
   (gobierno/maquetas/testudo-a-pie y testudo-luz-campo: esqueleto.js y vista.js), que lo hacían con el hastatus viejo de 0 A.D.
   Posturas nuevas hechas por cuentas sobre la tabla de huesos del soldado (sin arte nuevo), una fila por cada cuadro de «quieto» y de «andar»:
   · el hombre se agacha: bajan las caderas (las rodillas se doblan solas para que los pies no se muevan) y el tronco se dobla por la cintura;
   · MURO (primera fila): el escudo de pie delante del cuerpo, con la cara al enemigo y algo echado atrás;
   · TECHO (las de detrás): el escudo tumbado sobre la cabeza, con la cara al cielo y la punta hacia delante.
   El escudo va atado a la muñeca izquierda: se pone la muñeca donde deja el escudo en su sitio (fijo respecto al hombre: el techo no
   cabecea al andar) y el brazo llega desde el hombro (codo resuelto con dos huesos). Si no llega, el escudo se acerca lo justo.
   Lado del modelo: +z su frente, +y arriba, +x su izquierda. Matrices 3×4 por filas, como la textura de huesos.
   Puro (listas de números): corre en Node. Fuente: Plutarco, Antonio 45; Dion Casio 49.30 (el testudo bajo los venablos). */

/* ---------- medio flotante (como la textura) ---------- */
const F32 = new Float32Array(1), U32 = new Uint32Array(F32.buffer);
export function h2f(h) { const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, m = h & 1023; return e === 0 ? s * m * 2 ** -24 : e === 31 ? (m ? NaN : s * Infinity) : s * (1 + m / 1024) * 2 ** (e - 15); }
export function f2h(v) { F32[0] = v; const x = U32[0], s = (x >>> 16) & 0x8000, e = ((x >>> 23) & 255) - 112; let m = x & 0x7fffff;
  if (e <= 0) { if (e < -10) return s; m |= 0x800000; const t = 14 - e, r = (m >> (t - 1)) & 1; return s | ((m >> t) + r); }
  if (e >= 31) return s | 0x7c00; const r = (m >> 12) & 1, h = s | (e << 10) | (m >> 13); return h + r; }

/* ---------- vectores y matrices 3×4 ---------- */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], esc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lar = a => Math.hypot(a[0], a[1], a[2]), uni = a => { const l = lar(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const ap = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];
function mul(A, B) { const o = new Array(12); for (let r = 0; r < 3; r++) { const a = A[r * 4], b = A[r * 4 + 1], c = A[r * 4 + 2]; o[r * 4] = a * B[0] + b * B[4] + c * B[8]; o[r * 4 + 1] = a * B[1] + b * B[5] + c * B[9]; o[r * 4 + 2] = a * B[2] + b * B[6] + c * B[10]; o[r * 4 + 3] = a * B[3] + b * B[7] + c * B[11] + A[r * 4 + 3]; } return o; }
function inv(A) { const [a, b, c, , d, e, f, , g, h, i] = A, D = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g) || 1e-9;
  const R = [(e * i - f * h) / D, (c * h - b * i) / D, (b * f - c * e) / D, 0, (f * g - d * i) / D, (a * i - c * g) / D, (c * d - a * f) / D, 0, (d * h - e * g) / D, (b * g - a * h) / D, (a * e - b * d) / D, 0];
  const t = [A[3], A[7], A[11]]; R[3] = -(R[0] * t[0] + R[1] * t[1] + R[2] * t[2]); R[7] = -(R[4] * t[0] + R[5] * t[1] + R[6] * t[2]); R[11] = -(R[8] * t[0] + R[9] * t[1] + R[10] * t[2]); return R; }
const traslada = t => [1, 0, 0, t[0], 0, 1, 0, t[1], 0, 0, 1, t[2]];
function gira(c, eje, ang) { const [x, y, z] = uni(eje), s = Math.sin(ang), k = Math.cos(ang), t = 1 - k;
  const R = [t * x * x + k, t * x * y - s * z, t * x * z + s * y, 0, t * x * y + s * z, t * y * y + k, t * y * z - s * x, 0, t * x * z - s * y, t * y * z + s * x, t * z * z + k, 0];
  const rc = ap(R, c); R[3] = c[0] - rc[0]; R[7] = c[1] - rc[1]; R[11] = c[2] - rc[2]; return R; }
function giraDe(c, u, v) { u = uni(u); v = uni(v); const e = cruz(u, v), s = lar(e), k = dot(u, v); if (s < 1e-6) return ID.slice(); return gira(c, e, Math.atan2(s, k)); }
/* dos huesos de largo l1 y l2 desde a hacia b: dónde queda la articulación del medio («polo» dice hacia dónde dobla) */
function codo(a, b, l1, l2, polo) {
  let d = sub(b, a), L = lar(d); const max = (l1 + l2) * 0.99, min = Math.abs(l1 - l2) * 1.05 + 0.01;
  if (L > max) { d = esc(d, max / L); L = max; } if (L < min) { d = esc(uni(L ? d : [0, 0, 1]), min); L = min; }
  const u = esc(d, 1 / L), x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  let p = sub(polo, esc(u, dot(polo, u))); if (lar(p) < 1e-5) p = cruz(u, [1, 0, 0]); p = uni(p);
  return { medio: add(a, add(esc(u, x), esc(p, h))), fin: add(a, d) };
}

export const V = { h2f, f2h, sub, add, esc, dot, cruz, lar, uni, ID, ap, mul, inv, traslada, gira, giraDe, codo, get marco() { return marco; }, get centro() { return centro; } };   /* BT9: las cuentas, para movimientos.js */

/* ---------- LAS MANERAS (UNA-5) ----------
   Cada manera es una postura de formación, sacada de «quieto» y de «andar» (clips <nombre> y <nombre>_andar):
   baja (m) y dobla (rad): el agachado. escudo: dónde queda (centro y cara, en el hombre), solo si va en la muñeca izquierda.
   arma: la de la mano derecha (lanza o sarisa): mano = dónde queda la muñeca, dir = hacia dónde apunta la punta, polo = hacia dónde sale el codo.
   dos: la mano izquierda también en el asta, a tantos metros por delante de la derecha (la sarisa se lleva con las dos manos). */
const hacia = (y, z) => uni([0, y, z]);
export const MANERAS = {
  hastatus: {   /* el testudo: muro delante y techo encima (Plutarco, Antonio 45; Dion Casio 49.30) */
    testudo_muro: { baja: 0.22, dobla: 0.20, escudo: { centro: [0.08, 1.02, 0.36], cara: hacia(0.08, 1), largo: hacia(1, -0.08) } },
    /* BT7: el techo, en tejas: cada escudo algo caído hacia delante, así el de una fila pasa por debajo del de la siguiente y no se cruzan */
    testudo_techo: { baja: 0.15, dobla: 0.12, escudo: { centro: [0, 1.75, 0.30], cara: hacia(1, 0.17), largo: hacia(-0.17, 1) } },
    /* los de los lados, con el escudo hacia fuera: el testudo se cierra también por los flancos */
    testudo_izq: { baja: 0.2, dobla: 0.16, escudo: { centro: [0.40, 1.06, 0.06], cara: [1, 0.06, 0], largo: [-0.06, 1, 0] } },
    testudo_der: { baja: 0.2, dobla: 0.16, escudo: { centro: [-0.38, 1.06, 0.14], cara: [-1, 0.06, 0], largo: [0.06, 1, 0] } },
    carga: { de: 'correr', baja: 0, dobla: 0.2, escudo: { centro: [0.13, 1.16, 0.40], cara: hacia(0.14, 1), largo: hacia(1, -0.14) } },
  },
  hoplita: {   /* el muro de escudos: el aspis delante, algo a la izquierda (cubre al de al lado: Tucídides 5.71), y la lanza por encima del hombro */
    muro_frente: { baja: 0.06, dobla: 0.10, escudo: { centro: [0.16, 1.12, 0.36], cara: hacia(0.05, 1), largo: hacia(1, -0.05) }, arma: { mano: [-0.24, 1.58, 0.10], dir: hacia(-0.12, 1), polo: [-1, 0.5, -0.4] } },
    muro_atras: { baja: 0.04, dobla: 0.06, escudo: { centro: [0.14, 1.10, 0.34], cara: hacia(0.05, 1), largo: hacia(1, -0.05) }, arma: { mano: [-0.26, 1.15, 0.12], dir: hacia(1, 0.12), polo: [-1, -0.6, -0.3] } },
    carga: { de: 'correr', baja: 0, dobla: 0.18, escudo: { centro: [0.16, 1.14, 0.38], cara: hacia(0.12, 1), largo: hacia(1, -0.12) }, arma: { mano: [-0.28, 1.2, 0.06], dir: hacia(0.04, 1), polo: [-1, -0.4, -0.5] } },
  },
  falangita: {  /* la falange: las cinco primeras filas bajan la sarisa; las de detrás la llevan alzada e inclinada (Polibio 18.29-30) */
    falange_baja: { baja: 0.05, dobla: 0.12, arma: { mano: [-0.16, 1.02, -0.12], dir: hacia(-0.03, 1), polo: [-1, -0.7, -0.4] }, dos: 0.75 },
    falange_alta: { baja: 0.0, dobla: 0.03, arma: { mano: [-0.18, 1.05, 0.02], dir: hacia(1, 0.45), polo: [-1, -0.6, -0.3] }, dos: 0.55 },
    carga: { de: 'correr', baja: 0, dobla: 0.14, arma: { mano: [-0.16, 1.05, -0.08], dir: hacia(0.02, 1), polo: [-1, -0.7, -0.4] }, dos: 0.75 },
  },
};
{ const c = MANERAS.hastatus.carga;
  MANERAS.triario = { ...MANERAS.hastatus, carga: { ...c, arma: MANERAS.hoplita.carga.arma } };
  MANERAS.galo = MANERAS.velite = MANERAS.ibero = MANERAS.peltasta = { carga: c }; }
function marco(w, l, n, c) { return [w[0], l[0], n[0], c[0], w[1], l[1], n[1], c[1], w[2], l[2], n[2], c[2]]; }
function centro(vs) { return esc(vs.reduce(add, [0, 0, 0]), 1 / vs.length); }

/* nv: el nivel fino { j, n, pos(v) → [x,y,z], peso(v) → [[hueso, w]×4], piezas: nombre → [vértices] }. crudo: su tabla (medio flotante).
   maneras: las de MANERAS[modelo]. → { clips: { nombre: {ini relativo, n, fps, bucle} }, n: filas nuevas, fila(f, nombreHueso) → 12 números } o null */
export function hazPosturas(nv, crudo, maneras) {
  const j = nv.j, H = j.huesos, nb = H.length, iH = n => H.indexOf(n), pz = nv.piezas;
  const need = ['root', 'spine05', 'upperleg01.L', 'upperleg02.L', 'lowerleg01.L', 'lowerleg02.L', 'foot.L', 'upperleg01.R', 'upperleg02.R', 'lowerleg01.R', 'lowerleg02.R', 'foot.R'];
  if (!maneras || need.some(n => iH(n) < 0) || !j.clips.quieto || !j.clips.andar) return null;
  /* articulaciones en reposo: el centro de los vértices que comparten los dos huesos */
  const N = nv.n, junta = (a, b) => { const A = iH(a), B = iH(b); if (A < 0 || B < 0) return null; let c = [0, 0, 0], s = 0; for (let v = 0; v < N; v++) { let wa = 0, wb = 0; for (const [h, w] of nv.peso(v)) { if (h === A) wa += w; if (h === B) wb += w; } const w = Math.min(wa, wb); if (w > 0.12) { c = add(c, esc(nv.pos(v), w)); s += w; } } return s ? esc(c, 1 / s) : null; };
  const J = { cintura: junta('root', 'spine05') || junta('spine05', 'spine04') };
  for (const L of ['L', 'R']) {
    J['cadera' + L] = junta('pelvis.' + L, 'upperleg01.' + L) || junta('root', 'upperleg01.' + L); J['rodilla' + L] = junta('upperleg02.' + L, 'lowerleg01.' + L); J['tobillo' + L] = junta('lowerleg02.' + L, 'foot.' + L);
    J['hombro' + L] = junta('shoulder01.' + L, 'upperarm01.' + L) || junta('clavicle.' + L, 'upperarm01.' + L); J['codo' + L] = junta('upperarm02.' + L, 'lowerarm01.' + L); J['muneca' + L] = junta('lowerarm02.' + L, 'wrist.' + L);
  }
  if (Object.values(J).some(v => !v)) return null;
  const quiere = M => (M.escudo ? ['L'] : []).concat(M.arma ? ['R'] : [], M.dos ? ['L'] : []);
  /* el escudo en reposo (si va en la muñeca izquierda): centro, largo (eje mayor), ancho y cara (hacia fuera) */
  let REP_E = null, medioL = 0, anchoE = 0;
  const enMuneca = pz.escudo_frente && pz.escudo_frente.length && nv.peso(pz.escudo_frente[0]).some(([h, w]) => w > 0.5 && H[h] === 'wrist.L');
  if (enMuneca) {
    const vs = pz.escudo_frente.map(nv.pos), c0 = centro(vs), C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (const p of vs) { const d = sub(p, c0); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += d[a] * d[b]; }
    const pot = (excl) => { let v = [0.3, 0.8, 0.5]; for (let it = 0; it < 120; it++) { v = [0, 1, 2].map(a => dot(C[a], v)); for (const e of excl) v = sub(v, esc(e, dot(v, e))); v = uni(v); } return v; };
    let l0 = pot([]), n0 = uni(cruz(pot([l0]), l0));
    const atras = pz.escudo_dorso && pz.escudo_dorso.length ? centro(pz.escudo_dorso.map(nv.pos)) : null;
    if (atras && dot(sub(c0, atras), n0) < 0) n0 = esc(n0, -1); if (dot(l0, [0, 1, 0]) < 0) l0 = esc(l0, -1);
    for (const p of vs) medioL = Math.max(medioL, Math.abs(dot(sub(p, c0), l0)));
    { const w0 = cruz(l0, n0); for (const p of vs) anchoE = Math.max(anchoE, 2 * Math.abs(dot(sub(p, c0), w0))); }   /* BT7: lo ancho que es, para separar a los hombres lo justo */
    REP_E = inv(marco(cruz(l0, n0), l0, n0, c0));
  }
  /* el arma de la mano derecha en reposo: su eje (del regatón a la punta) y el punto del asta junto a la muñeca */
  let ARMA = null;
  if (pz.lanza_punta && pz.lanza_regaton && pz.lanza_punta.length && pz.lanza_regaton.length) {
    const re = centro(pz.lanza_regaton.map(nv.pos)), pu = centro(pz.lanza_punta.map(nv.pos)), a0 = uni(sub(pu, re));
    const mR = J.munecaR, enAsta = add(re, esc(a0, dot(sub(mR, re), a0)));
    ARMA = { a0, re, enAsta, fuera: sub(mR, enAsta) };   /* fuera: de la línea del asta a la muñeca */
  }
  for (const M of Object.values(maneras)) { if (M.escudo && !REP_E) return null; if ((M.arma || M.dos) && !ARMA) return null; }
  /* grupos de huesos */
  const PIERNA = /^(upperleg|lowerleg|foot)/, MANO = L => new RegExp('^(wrist|finger\\d-\\d|metacarpal\\d)\\.' + L + '$'), ANTE = L => new RegExp('^lowerarm0\\d\\.' + L + '$'), BRAZO = L => new RegExp('^upperarm0\\d\\.' + L + '$');
  const B = (f, h) => { const o = (f * nb + h) * 12, m = new Array(12); for (let k = 0; k < 12; k++) m[k] = h2f(crudo[o + k]); return m; };
  const largo = L => [lar(sub(J['codo' + L], J['hombro' + L])), lar(sub(J['muneca' + L], J['codo' + L]))];
  /* un brazo: del hombro a la muñeca w (W: la matriz de la mano, o null si la mano sigue al antebrazo) */
  function brazo(f, out, tronco, L, w, W, polo) {
    const [l1, l2] = largo(L), ua = iH('upperarm01.' + L), la = iH('lowerarm01.' + L), s = ap(tronco, ap(B(f, ua), J['hombro' + L]));
    const r = codo(s, w, l1, l2, polo);
    const xb = mul(giraDe(s, sub(ap(tronco, ap(B(f, ua), J['codo' + L])), s), sub(r.medio, s)), tronco);
    const xa = mul(giraDe(r.medio, sub(ap(xb, ap(B(f, la), J['muneca' + L])), r.medio), sub(r.fin, r.medio)), xb);
    const iw = inv(B(f, iH('wrist.' + L))), mano = MANO(L), ante = ANTE(L), brz = BRAZO(L);
    H.forEach((n, h) => { const b = B(f, h); if (mano.test(n)) out[h] = W ? mul(W, mul(iw, b)) : mul(xa, b); else if (ante.test(n)) out[h] = mul(xa, b); else if (brz.test(n)) out[h] = mul(xb, b); });
  }
  /* lleva W para que la muñeca (en reposo: m0) quede al alcance del hombro s; devuelve W movida */
  const alcanza = (W, m0, s, L) => { const [l1, l2] = largo(L), w = ap(W, m0), lejos = lar(sub(w, s)) - (l1 + l2) * 0.97; return lejos > 0 ? mul(traslada(esc(uni(sub(s, w)), lejos)), W) : W; };
  function postura(f, M) {
    const baja = traslada([0, -M.baja, 0]), cin = ap(baja, ap(B(f, iH('root')), J.cintura));
    const tronco = mul(gira(cin, [1, 0, 0], M.dobla), baja), out = new Array(nb);
    H.forEach((n, h) => { out[h] = mul(n === 'root' || /^pelvis/.test(n) || PIERNA.test(n) ? baja : tronco, B(f, h)); });
    /* piernas: la cadera baja, el tobillo se queda; la rodilla sale hacia delante */
    if (M.baja > 0.005) for (const L of ['L', 'R']) {
      const u1 = iH('upperleg01.' + L), d1 = iH('lowerleg01.' + L), ca0 = ap(B(f, u1), J['cadera' + L]), ro0 = ap(B(f, u1), J['rodilla' + L]), to0 = ap(B(f, d1), J['tobillo' + L]);
      const ca = ap(baja, ca0), r = codo(ca, to0, lar(sub(ro0, ca0)), lar(sub(to0, ro0)), [0, 0.15, 1]);
      const xm = mul(giraDe(ca, sub(ap(baja, ro0), ca), sub(r.medio, ca)), baja), xp = mul(giraDe(r.medio, sub(ap(xm, to0), r.medio), sub(r.fin, r.medio)), xm);
      H.forEach((n, h) => { if (n.endsWith('.' + L) && /^upperleg/.test(n)) out[h] = mul(xm, B(f, h)); else if (n.endsWith('.' + L) && /^(lowerleg|foot|toe)/.test(n)) out[h] = mul(n.startsWith('lowerleg') ? xp : ID, B(f, h)); });
    }
    const hombro = L => ap(tronco, ap(B(f, iH('upperarm01.' + L)), J['hombro' + L]));
    /* el escudo en su sitio → la muñeca izquierda; el brazo llega desde el hombro (si no llega, el escudo se acerca) */
    if (M.escudo) {
      const E = M.escudo, c = E.centro.slice(); if (E.cara[2] > 0.7) c[1] = Math.max(c[1], medioL + 0.05);   /* de pie: que no entre en el suelo */
      let W = mul(marco(cruz(E.largo, E.cara), E.largo, E.cara, c), REP_E); W = alcanza(W, J.munecaL, hombro('L'), 'L');
      brazo(f, out, tronco, 'L', ap(W, J.munecaL), W, [1, -0.6, -0.4]);
    }
    /* el arma: la muñeca derecha donde dice la manera y el asta apuntando a dir (giro más corto desde el reposo) */
    if (M.arma) {
      const A = M.arma, R = giraDe([0, 0, 0], ARMA.a0, A.dir);
      let W = mul(traslada(sub(A.mano, ap(R, J.munecaR))), R); W = alcanza(W, J.munecaR, hombro('R'), 'R');
      brazo(f, out, tronco, 'R', ap(W, J.munecaR), W, A.polo);
      if (M.dos) {   /* la izquierda, más adelante en el asta (la muñeca un poco por debajo y a la izquierda) */
        const sobre = add(ap(W, ARMA.enAsta), esc(A.dir, M.dos)), w = add(sobre, [0.03, -0.05, 0]);
        brazo(f, out, tronco, 'L', w, null, [1, -0.7, -0.2]);
      }
    }
    return out;
  }
  const clips = {}, filas = []; let n = 0;
  for (const [man, M] of Object.entries(maneras)) for (const [base, suf] of M.de ? [[M.de, '']] : [['quieto', ''], ['andar', '_andar']]) {
    const c = j.clips[base]; if (!c) continue; clips[man + suf] = { ini: n, n: c.n, fps: c.fps, bucle: c.bucle };
    for (let k = 0; k < c.n; k++) { filas.push(postura(c.ini + k, M)); n++; }
  }
  return { clips, n, fila: (f, nombre) => { const h = iH(nombre); return h < 0 ? null : filas[f][h]; }, medioL, anchoE, quiere };
}
export const hazTestudo = (nv, crudo) => hazPosturas(nv, crudo, MANERAS.hastatus);
/* añade las filas a la tabla de un nivel (sus huesos, por nombre; los que no están en el fino quedan como su muñeca) → { crudo nuevo, clips con ini absoluto } */
export function anadeTestudo(T, j, crudo) {
  const nb = j.huesos.length, F0 = crudo.length / (nb * 12), out = new Uint16Array(crudo.length + T.n * nb * 12); out.set(crudo);
  for (let f = 0; f < T.n; f++) j.huesos.forEach((nom, h) => { const m = T.fila(f, nom) || T.fila(f, 'wrist.' + nom.slice(-1)) || ID; const o = ((F0 + f) * nb + h) * 12; for (let k = 0; k < 12; k++) out[o + k] = f2h(m[k]); });
  const clips = {}; for (const [k, c] of Object.entries(T.clips)) clips[k] = { ...c, ini: c.ini + F0 };
  return { crudo: out, clips, cuadros: F0 + T.n };
}

/* ---------- UNA-5 · LOS MOVIMIENTOS DEL DUELO: captura real (CMU Graphics Lab, assets/soldados/movimientos_ob.json, los del muro de hoplitas) ----------
   Se añaden al final de la tabla de cada nivel, hueso a hueso por nombre (la captura trae los 36 huesos del cuerpo). Los dedos no vienen en la captura:
   siguen a su muñeca con el agarre que tienen en la guardia del propio soldado (la mano sigue cerrada sobre el arma).
   ajuste: para los de lanza, la muñeca derecha se gira para que la punta vaya hacia el enemigo (como las «estocas» del muro: elev y lat). */
export const DUELO_CLIPS = ['guardia1', 'cubre', 'lanzada1', 'lanzada2', 'encaja', 'encaja2', 'abierto', 'empujeA', 'caer1', 'caer2', 'caer3'];
const LANZA_EN = new Set(['guardia1', 'cubre', 'lanzada1', 'lanzada2', 'empujeA']);
/* M: { huesos: [nombres], crudo: Uint16Array (cuadros × huesos × 12), clips }. asta: { punta, regaton } en reposo o null. → { crudo, clips, cuadros } */
/* esc (BT7): { l, n, c } del escudo en reposo (largo, cara y centro; hazPosturas no hace falta) o null */
export function anadeMocap(j, crudo, M, asta, ajuste = { elev: 10, lat: -0.2 }, escu = null, sin = {}) {   /* sin (BT11): los que ya están hechos en casa no se copian */
  const nb = j.huesos.length, F0 = crudo.length / (nb * 12), NB = M.huesos.length, iS = n => M.huesos.indexOf(n), iT = n => j.huesos.indexOf(n);
  const fuente = (f, h) => { const o = (f * NB + h) * 12, m = new Array(12); for (let k = 0; k < 12; k++) m[k] = h2f(M.crudo[o + k]); return m; };
  const propio = (f, h) => { const o = (f * nb + h) * 12, m = new Array(12); for (let k = 0; k < 12; k++) m[k] = h2f(crudo[o + k]); return m; };
  const g0 = (j.clips.guardia || j.clips.quieto).ini;
  const K = j.huesos.map((n, h) => { if (iS(n) >= 0) return null; const L = n.slice(-1), w = iT('wrist.' + L), s = iS('wrist.' + L); return w < 0 || s < 0 ? { s: iS('root'), K: ID } : { s, K: mul(inv(propio(g0, w)), propio(g0, h)) }; });
  const de = j.huesos.map(n => iS(n)), wr = iS('wrist.R'), wl = iS('wrist.L');
  const mano = asta ? add(asta.regaton, esc(sub(asta.punta, asta.regaton), 0.29)) : null;
  const clips = {}; let n = 0; const filas = [];
  for (const nom of DUELO_CLIPS) { const c = M.clips[nom]; if (!c || sin[nom]) continue; clips[nom] = { ini: F0 + n, n: c.n, fps: c.fps, bucle: c.bucle, arma: c.arma, golpe: c.golpe };
    for (let k = 0; k < c.n; k++) {
      const S = new Map(); const fila = h => { if (!S.has(h)) S.set(h, fuente(c.ini + k, h)); return S.get(h); };
      if (asta && wr >= 0 && LANZA_EN.has(nom)) { const W = fila(wr), pu = ap(W, asta.punta), re = ap(W, asta.regaton), e = ajuste.elev * Math.PI / 180;
        S.set(wr, mul(giraDe(ap(W, mano), sub(pu, re), [ajuste.lat, Math.sin(e), Math.cos(e)]), W)); }
      const cae = /^caer/.test(nom) ? Math.max(0, 1 - k / (c.n * 0.3)) : 1;   /* BT9: el que cae empieza con el escudo de pie y lo va soltando */
      if (escu && wl >= 0 && cae > 0) {   /* BT7: la captura es de un hombre con escudo redondo; el largo (scutum, galo) salía tumbado. Se gira en la mano: de pie y más de cara al enemigo */
        const W = fila(wl), l = sub(ap(W, add(escu.c, escu.l)), ap(W, escu.c)), q = sub(ap(W, add(escu.c, escu.n)), ap(W, escu.c));
        const giro = /^encaja|^abierto/.test(nom) ? 0.35 : 0.7 * cae, cara = uni(add(esc(uni([q[0], q[1] * 0.4, Math.max(0.05, q[2])]), 1 - giro), esc([0.12, 0.06, 1], giro)));
        let L2 = sub([0.06, 1, 0], esc(cara, dot([0.06, 1, 0], cara))); L2 = uni(L2); if (cae < 1) L2 = uni(add(esc(L2, cae), esc(uni(l), 1 - cae)));
        const A = marco(cruz(uni(l), uni(q)), uni(l), uni(q), [0, 0, 0]), B = marco(cruz(L2, cara), L2, cara, [0, 0, 0]), R = mul(B, inv(A)), pm = ap(W, escu.c);
        const W2 = mul(mul(traslada(pm), mul(R, traslada(esc(pm, -1)))), W);   /* gira sobre el centro del escudo, donde está la mano */
        S.set(wl, W2);
      }
      filas.push(j.huesos.map((nm, h) => de[h] >= 0 ? fila(de[h]) : mul(fila(K[h].s), K[h].K))); n++;
    }
  }
  const out = new Uint16Array(crudo.length + n * nb * 12); out.set(crudo);
  filas.forEach((F, f) => F.forEach((m, h) => { const o = ((F0 + f) * nb + h) * 12; for (let k = 0; k < 12; k++) out[o + k] = f2h(m[k]); }));
  return { crudo: out, clips, cuadros: F0 + n };
}
/* BT7: el escudo largo en reposo: centro, largo y cara, medidos en el nivel fino; null si es redondo o no lo lleva */
export function escudoDe(pos, piezas) {
  const V = piezas.escudo_frente; if (!V || V.length < 8) return null;
  const vs = V.map(pos), c = centro(vs), C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (const p of vs) { const d = sub(p, c); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += d[a] * d[b]; }
  const pot = ex => { let v = [0.3, 0.8, 0.5]; for (let k = 0; k < 120; k++) { v = [0, 1, 2].map(a => dot(C[a], v)); for (const e of ex) v = sub(v, esc(e, dot(v, e))); v = uni(v); } return v; };
  let l = pot([]); const w = pot([l]); let n = uni(cruz(w, l)); const ext = e => vs.reduce((m, p) => Math.max(m, Math.abs(dot(sub(p, c), e))), 0); if (ext(l) < 1.25 * ext(w)) return null;
  const D = piezas.escudo_dorso; if (D && D.length && dot(sub(c, centro(D.map(pos))), n) < 0) n = esc(n, -1); if (l[1] < 0) l = esc(l, -1);
  return { c, l, n };
}
/* el asta en reposo de un nivel (centros de la punta y del regatón), o null */
export function astaDe(pos, piezas) { const c = vs => esc(vs.map(pos).reduce(add, [0, 0, 0]), 1 / vs.length); return piezas.lanza_punta && piezas.lanza_regaton && piezas.lanza_punta.length && piezas.lanza_regaton.length ? { punta: c(piezas.lanza_punta), regaton: c(piezas.lanza_regaton) } : null; }