/* AQVILA · OB-P1 vuelta 6 · LAS MANOS. El puño del modelo cerraba tanto que los dedos se metían DENTRO del asta (a 0,9–1,8 cm de su eje, y el
   asta mide 1,5 cm de radio): se veía la lanza posada sobre unos dedos sueltos. Y los niveles de lejos (36 huesos, sin dedos) llevaban la mano
   abierta y plana. Aquí, sin arte de fuera (cuentas sobre la malla de MakeHuman, CC0):
   · agarres(nv): para el nivel fino, el giro de cada falange respecto a su muñeca (matriz 3×4 por filas, en reposo). Cada dedo se dobla por
     su nudillo hasta que la falange queda TANGENTE al asta (derecha) o a la empuñadura del aspis, la antilabé (izquierda); el pulgar cierra
     por el otro lado. Nada entra en el asta.
   · cierraMalla(nv, fino, K): en un nivel sin dedos, mueve los vértices de la mano en reposo a ese mismo agarre (se copia del vértice fino
     más cercano), para que de lejos también se vea un puño en la lanza.
   Licencia de vista: el aspis no trae la antilabé modelada; la mano se cierra donde iría la cuerda (Snodgrass, Arms and Armour of the Greeks, 1967, p. 53). */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], esc = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lar = a => Math.hypot(a[0], a[1], a[2]), uni = a => { const l = lar(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
const ap = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3], m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7], m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11]];
const mul = (A, B) => { const o = new Array(12); for (let r = 0; r < 3; r++) { const a = A[r * 4], b = A[r * 4 + 1], c = A[r * 4 + 2]; o[r * 4] = a * B[0] + b * B[4] + c * B[8]; o[r * 4 + 1] = a * B[1] + b * B[5] + c * B[9]; o[r * 4 + 2] = a * B[2] + b * B[6] + c * B[10]; o[r * 4 + 3] = a * B[3] + b * B[7] + c * B[11] + A[r * 4 + 3]; } return o; };
/* giro de «ang» alrededor del eje e (unitario) que pasa por el punto p */
function giro(p, e, ang) {
  const c = Math.cos(ang), s = Math.sin(ang), t = 1 - c, [x, y, z] = e;
  const R = [t * x * x + c, t * x * y - s * z, t * x * z + s * y, 0, t * x * y + s * z, t * y * y + c, t * y * z - s * x, 0, t * x * z - s * y, t * y * z + s * x, t * z * z + c, 0];
  const q = ap(R, p); R[3] = p[0] - q[0]; R[7] = p[1] - q[1]; R[11] = p[2] - q[2]; return R;
}
function piezas(nv) {
  const j = nv.j, idx = nv.idx0 || nv.geo.index.array, out = {}; let t = 0;
  for (const [nom, k] of Object.entries(j.piezas)) { const s = new Set(); for (let q = t * 3; q < (t + k) * 3; q++) s.add(idx[q]); out[nom] = [...s]; t += k; }
  return out;
}
/* → { K: Map(índice de hueso → matriz), cil: { R, L }, dedos: { R, L } (cinco dedos: huesos y nudillo…punta abiertos) } */
export function agarres(nv) {
  const j = nv.j, H = j.huesos, g = nv.geo.attributes, po = g.position, si = g.aSkinI, sw = g.aSkinW, pz = piezas(nv), K = new Map(), cil = {}, dedos = {};
  /* UNA-2: el falangita no trae la piel aparte (va en «cuerpo»): sus manos son «piel_mano» */
  if (!pz.piel) pz.piel = pz.piel_mano || []; if (!pz.piel.length || !pz.lanza_regaton || !pz.lanza_punta || !pz.lanza_asta) return null;
  const P = v => [po.getX(v), po.getY(v), po.getZ(v)], media = vs => { let c = [0, 0, 0]; for (const v of vs) c = add(c, P(v)); return esc(c, 1 / (vs.length || 1)); };
  const W = (v, k) => [si.getX(v), si.getY(v), si.getZ(v), si.getW(v)][k], WW = v => { const a = [sw.getX(v), sw.getY(v), sw.getZ(v), sw.getW(v)], s = a[0] + a[1] + a[2] + a[3] || 1; return a.map(x => x / s); };
  const pesos = pz.piel.map(v => { const w = WW(v), o = {}; for (let k = 0; k < 4; k++) if (w[k] > 0) o[W(v, k)] = (o[W(v, k)] || 0) + w[k]; return [v, o]; });
  const de = h => pesos.filter(([, o]) => { let m = 0, mi = -1; for (const k in o) if (o[k] > m) { m = o[k]; mi = +k; } return mi === h; }).map(x => x[0]);
  const junta = (a, b) => { const vs = pesos.filter(([, o]) => (o[a] || 0) > 0.15 && (o[b] || 0) > 0.15).map(x => x[0]); return vs.length >= 3 ? media(vs) : esc(add(media(de(a)), media(de(b))), 0.5); };
  for (const L of ['R', 'L']) {
    const ix = n => H.indexOf(n + '.' + L); if (ix('finger2-1') < 0) return null;
    const meta = n => n === 1 ? ix('wrist') : ix('metacarpal' + (n - 1)), dedo = n => { const b = [1, 2, 3].map(k => ix('finger' + n + '-' + k)), j1 = junta(meta(n), b[0]), j2 = junta(b[0], b[1]), j3 = junta(b[1], b[2]); let tip = j3, m = 0; for (const v of de(b[2])) { const d = lar(sub(P(v), j3)); if (d > m) { m = d; tip = P(v); } } return { b, pts: [j1, j2, j3, add(j3, esc(sub(tip, j3), 0.8))] }; };
    const D = [1, 2, 3, 4, 5].map(dedo), d = uni(sub(D[2].pts[1], D[2].pts[0]));
    let X = sub(D[4].pts[0], D[1].pts[0]); X = uni(sub(X, esc(d, dot(X, d))));
    let palma = cruz(d, X); const curva = sub(D[2].pts[3], D[2].pts[0]); if (dot(palma, sub(curva, esc(d, dot(curva, d)))) < 0) palma = esc(palma, -1);
    /* el cilindro que agarra: el asta (derecha) o la antilabé que no está modelada (izquierda): a lo ancho de la palma, 2,6 cm por delante de los nudillos */
    let c0, u, rs;
    /* UNA-2: si la izquierda ya está en el asta (la sarisa se lleva con las dos manos), también se cierra sobre el asta */
    const enAsta = L === 'L' && (() => { const a = media(pz.lanza_regaton), e = uni(sub(media(pz.lanza_punta), a)), q = sub(esc(add(D[1].pts[0], D[4].pts[0]), 0.5), a); return lar(sub(q, esc(e, dot(q, e)))) < 0.07; })();
    if (L === 'R' || enAsta) { const a = media(pz.lanza_regaton), b = media(pz.lanza_punta); c0 = a; u = uni(sub(b, a)); rs = 0; for (const v of pz.lanza_asta) { const q = sub(P(v), c0); rs = Math.max(rs, lar(sub(q, esc(u, dot(q, u))))); } }
    else { c0 = add(add(esc(add(D[1].pts[0], D[4].pts[0]), 0.5), esc(palma, 0.026)), esc(d, 0.012)); u = X; rs = 0.011; }
    cil[L] = { c0, u, rs }; dedos[L] = D.map(f => ({ b: f.b, pts: f.pts.map(q => q.slice()) }));   /* v10d: la medida de las manos (soldados.js manos) los lee: puntos del dedo abierto, en reposo */
    const dist = p => { const q = sub(p, c0); return lar(sub(q, esc(u, dot(q, u)))); }, cerca = p => { const q = sub(p, c0); return add(c0, esc(u, dot(q, u))); };
    for (let n = 0; n < 5; n++) {
      const f = D[n], pulgar = n === 0, T = rs + (pulgar ? 0.011 : n === 4 ? 0.0075 : 0.009), tope = pulgar ? [50, 60, 70] : [100, 115, 95]; let M = ID, pts = f.pts.slice();
      for (let k = 0; k < 3; k++) {
        const piv = pts[k]; let eje;
        if (pulgar) { eje = cruz(sub(pts[k + 1], piv), sub(cerca(pts[k + 1]), pts[k + 1])); if (lar(eje) < 1e-6) { K.set(f.b[k], M); continue; } eje = uni(eje); }
        else { eje = uni(sub(X, esc(uni(sub(pts[k + 1], piv)), dot(X, uni(sub(pts[k + 1], piv)))))); if (dist(ap(giro(piv, eje, 0.05), pts[k + 1])) > dist(ap(giro(piv, eje, -0.05), pts[k + 1]))) eje = esc(eje, -1); }
        /* dobla hasta que la punta de la falange toca el cilindro (a T de su eje) o deja de acercarse */
        let a = 0, mejor = dist(pts[k + 1]);
        for (let g2 = 1; g2 <= tope[k] && mejor > T; g2++) { const dd = dist(ap(giro(piv, eje, g2 * Math.PI / 180), pts[k + 1])); if (dd > mejor + 1e-5) break; mejor = dd; a = g2; }
        if (!pulgar && k > 0 && a < 25) a = 25;   /* un dedo nunca queda tieso */
        const R = giro(piv, eje, a * Math.PI / 180); M = mul(R, M); for (let q = k + 1; q < 4; q++) pts[q] = ap(R, pts[q]);
        K.set(f.b[k], M);
      }
    }
  }
  return { K, cil, dedos };
}
/* un nivel sin dedos: sus vértices de la mano van al agarre del nivel fino (el del vértice fino más cercano, mezclando sus huesos) */
export function cierraMalla(nv, fino, K) {
  const gf = fino.geo.attributes, pf = gf.position, sif = gf.aSkinI, swf = gf.aSkinW, Hf = fino.j.huesos, g = nv.geo.attributes, po = g.position, no = g.normal, si = g.aSkinI, H = nv.j.huesos;
  const esMano = Hf.map(n => /^(finger|metacarpal)/.test(n)), muneca = [H.indexOf('wrist.L'), H.indexOf('wrist.R')];
  const cand = []; for (let v = 0; v < pf.count; v++) { const hs = [sif.getX(v), sif.getY(v), sif.getZ(v), sif.getW(v)], ws = [swf.getX(v), swf.getY(v), swf.getZ(v), swf.getW(v)]; if (hs.some((h, k) => ws[k] > 0 && esMano[h])) cand.push(v); }
  if (!cand.length) return 0; let n = 0;
  for (let v = 0; v < po.count; v++) {
    const hs = [si.getX(v), si.getY(v), si.getZ(v), si.getW(v)]; if (!hs.some(h => muneca.includes(h))) continue;
    const p = [po.getX(v), po.getY(v), po.getZ(v)]; let m = 0.02 * 0.02, vm = -1;
    for (const c of cand) { const d2 = (pf.getX(c) - p[0]) ** 2 + (pf.getY(c) - p[1]) ** 2 + (pf.getZ(c) - p[2]) ** 2; if (d2 < m) { m = d2; vm = c; } }
    if (vm < 0) continue;
    const hf = [sif.getX(vm), sif.getY(vm), sif.getZ(vm), sif.getW(vm)], wf = [swf.getX(vm), swf.getY(vm), swf.getZ(vm), swf.getW(vm)], s = wf[0] + wf[1] + wf[2] + wf[3] || 1, M = new Array(12).fill(0);
    for (let k = 0; k < 4; k++) { if (!(wf[k] > 0)) continue; const Kk = K.get(hf[k]) || ID; for (let q = 0; q < 12; q++) M[q] += Kk[q] * wf[k] / s; }
    const q = ap(M, p); po.setXYZ(v, q[0], q[1], q[2]);
    if (no) { const nn = [no.getX(v), no.getY(v), no.getZ(v)], r = uni([M[0] * nn[0] + M[1] * nn[1] + M[2] * nn[2], M[4] * nn[0] + M[5] * nn[1] + M[6] * nn[2], M[8] * nn[0] + M[9] * nn[1] + M[10] * nn[2]]); no.setXYZ(v, r[0], r[1], r[2]); }
    n++;
  }
  po.needsUpdate = true; if (no) no.needsUpdate = true; return n;
}
/* EL AGARRE DEL DORY: se empuñaba por el punto de equilibrio, hacia el tercio de atrás (el regatón de bronce hace de contrapeso; Matthew,
   A Storm of Spears, 2012, cap. 1). El modelo la traía empuñada por el centro y el regatón se metía en el hombre de la fila de detrás.
   Se corre la lanza «m» metros hacia la punta, en reposo, a lo largo de su eje (todos los niveles; la medida de cruces lee esta misma malla). */
export function adelantaLanza(nv, m) {
  const pz = piezas(nv), po = nv.geo.attributes.position, P = v => [po.getX(v), po.getY(v), po.getZ(v)], media = vs => { let c = [0, 0, 0]; for (const v of vs) c = add(c, P(v)); return esc(c, 1 / (vs.length || 1)); };
  if (!pz.lanza_punta || !pz.lanza_regaton) return 0; const u = uni(sub(media(pz.lanza_punta), media(pz.lanza_regaton))), vs = new Set();
  for (const n of Object.keys(pz)) if (n.startsWith('lanza')) for (const v of pz[n]) vs.add(v);
  for (const v of vs) po.setXYZ(v, po.getX(v) + u[0] * m, po.getY(v) + u[1] * m, po.getZ(v) + u[2] * m);
  po.needsUpdate = true; return vs.size;
}
/* OB-P1v10d · CA24 · EL ASPIS EN EL ANTEBRAZO (A PRUEBA: solo con &aspis=1 en la maqueta; ver soldados.js). Diagnóstico: el modelo agarra el aspis
   por un asa central con la mano; la captura doblaba la muñeca izquierda (y con ella el aspis, que va atado a la mano) unos 50°:
   la abrazadera (porpax) quedaba a 11–13 cm del eje del antebrazo, con el brazo fuera del escudo. El brazo entra en la abrazadera hasta el codo
   y la mano agarra la antilabé del borde: antebrazo y escudo van juntos, la muñeca no se dobla (Schwartz, Reinstating the Hoplite, 2009, cap. 2).
   Aquí el antebrazo toma el giro de la mano (como en reposo, con la abrazadera a 3 cm de su eje); el escudo con la mano se gira un poco sobre su
   centro y se corre lo justo (lo menos posible: su cara y su sitio ya están medidos contra cruces y contra la cabeza) para que brazo y antebrazo
   lleguen desde el hombro, que no se mueve; el brazo gira sobre el hombro hasta el codo nuevo. T: tabla de captura (cuadros × nb × 12, matrices 3×4 por filas), en sitio.
   → { codo, escudo, hueco, nHueco, sinArreglo, cuadros }: lo más que se movieron el codo y el escudo (m), y lo que el codo se abre (m) en los cuadros en
   que el escudo no pudo correrse entero (la cabeza entraría en él) y en cuántos */
export function brazoEnAspis(T, nb, huesos, fino, clips = null, tope = 0.16) {
  const H = n => huesos.indexOf(n), hs = { ua1: H('upperarm01.L'), ua2: H('upperarm02.L'), la1: H('lowerarm01.L'), la2: H('lowerarm02.L'), wr: H('wrist.L') };
  if (Object.values(hs).some(i => i < 0)) return null;
  const fj = fino.j.huesos, g = fino.geo.attributes, po = g.position, si = g.aSkinI, sw = g.aSkinW;
  const junta = (a, b) => { const A = fj.indexOf(a), B = fj.indexOf(b), c = [0, 0, 0]; let n = 0; for (let v = 0; v < po.count; v++) { let wa = 0, wb = 0; for (let k = 0; k < 4; k++) { const h = si.getComponent(v, k), w = sw.getComponent(v, k); if (h === A) wa += w; if (h === B) wb += w; } if (wa > 0.15 && wb > 0.15) { c[0] += po.getX(v); c[1] += po.getY(v); c[2] += po.getZ(v); n++; } } return n ? esc(c, 1 / n) : null; };
  const S0 = junta('shoulder01.L', 'upperarm01.L'), E0 = junta('upperarm02.L', 'lowerarm01.L'), W0 = junta('lowerarm02.L', 'wrist.L'); if (!S0 || !E0 || !W0) return null;
  const Lu = lar(sub(E0, S0)), F = T.length / (nb * 12), fila = (f, h) => Array.from(T.subarray((f * nb + h) * 12, (f * nb + h) * 12 + 12));
  /* la cabeza no entra en su propio aspis (la misma cuenta que soldados.js mete/cabezaEscudo, con margen): si al correr el escudo entraría, se
     corre menos (y ese cuadro queda con la abrazadera algo fuera del eje) */
  const pz = piezas(fino), P = v => [po.getX(v), po.getY(v), po.getZ(v)], med = vs => { let c = [0, 0, 0]; for (const v of vs) c = add(c, P(v)); return esc(c, 1 / (vs.length || 1)); };
  const ce = med(pz.escudo_frenteb), nor = uni(sub(med(pz.escudo_frente), med(pz.escudo_dorso))), ih = H('head'), fh = fj.indexOf('head');
  let rr = 0; for (const v of pz.escudo_frenteb) rr = Math.max(rr, lar(sub(P(v), ce)));
  const cab = med(pz.piel.filter(v => si.getX(v) === fh && sw.getX(v) > 0.9));
  const mete = (Mw, Mh) => { const c = ap(Mw, ce), n = sub(ap(Mw, add(ce, nor)), c), d = sub(ap(Mh, cab), c), a = dot(d, n), rad = lar(sub(d, esc(n, a))); return rad < rr - 0.005 && 0.10 - Math.abs(a) > 0.005; };
  const pon = (f, h, m) => T.set(m, (f * nb + h) * 12);
  const lleva = (p, a, b) => { const ua = uni(a), ub = uni(b), ax = cruz(ua, ub), s = lar(ax), c = dot(ua, ub); return s < 1e-7 ? ID : giro(p, uni(ax), Math.atan2(s, c)); };
  let codo = 0, escudo = 0, hueco = 0, nHueco = 0;
  /* el codo, 5 cm más dentro de la cazoleta del aspis que en el reposo del modelo (allí el codo asomaba ~2 cm por la cara del escudo): el plano
     del canto (escudo_frenteb) por sus ejes principales; la cazoleta abre hacia −normal */
  const Et = (() => { const vs = pz.escudo_frenteb.map(P), c = med(pz.escudo_frenteb), C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (const p of vs) { const d = sub(p, c); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += d[a] * d[b]; }
    const tr = C[0][0] + C[1][1] + C[2][2]; let v = [1, 0, 0]; for (let it = 0; it < 200; it++) v = uni([0, 1, 2].map(a => tr * v[a] - dot(C[a], v)));
    if (dot(v, nor) < 0) v = esc(v, -1); return add(W0, esc(uni(sub(sub(E0, esc(v, 0.05)), W0)), lar(sub(E0, W0)))); })();
  /* huyendo van pegados uno tras otro (0,5 m): ahí el escudo casi no se mueve hacia delante ni atrás */
  const PESO_Z = []; if (clips && clips.huir) for (let f = clips.huir.ini; f < clips.huir.ini + clips.huir.n; f++) PESO_Z[f] = 40;
  const CANTO = pz.escudo_frenteb.filter((_, i) => i % Math.max(1, Math.floor(pz.escudo_frenteb.length / 8)) === 0).map(P);
  const pecho = H('spine02'), P0 = junta('spine02', 'spine01') || [0, 1.3, 0.05], G = Math.PI / 180, ANG = [];
  for (let a = -48; a <= 48; a += 6) for (let b = -48; b <= 48; b += 6) ANG.push([a * G, b * G]);
  /* el escudo (con la mano) se gira poco sobre su centro y se corre lo justo para que brazo y antebrazo lleguen del hombro a la abrazadera:
     de los giros de hasta 48°, el que menos mueve su canto (hacia delante o atrás, donde están los de su columna, cuenta nueve veces; huyendo, cuarenta y una), sin meter la cabeza en él ni acercarlo al pecho. Luego los giros
     se suavizan a lo largo de cada movimiento (sin saltos de un cuadro a otro) y la corrida se calcula otra vez, exacta */
  const base = f => { const Mw = fila(f, hs.wr), v0 = sub(ap(Mw, E0), ap(Mw, W0)), a1 = uni(Math.abs(v0[1]) > 0.95 * lar(v0) ? cruz(v0, [1, 0, 0]) : cruz(v0, [0, 1, 0])); return { kz: PESO_Z[f] ?? 8, S: ap(fila(f, hs.ua1), S0), Eo: ap(fila(f, hs.la1), E0), Mw, Mh: fila(f, ih), cw: ap(Mw, ce), B: ap(fila(f, pecho), P0), a1, a2: uni(cruz(v0, a1)) }; };
  const prueba = (X, a, b) => { const R = mul(giro(X.cw, X.a2, b), giro(X.cw, X.a1, a)), Mr = mul(R, X.Mw), Wo = ap(Mr, W0), vEW = sub(ap(Mr, Et), Wo), Wn = sub(add(X.S, esc(uni(sub(add(Wo, vEW), X.S)), Lu)), vEW), D = sub(Wn, Wo);
    const M2 = Mr.slice(); M2[3] += D[0]; M2[7] += D[1]; M2[11] += D[2];
    /* lo que se mueve el canto del escudo: hacia delante o atrás (donde están los de su columna) cuenta el triple */
    let mv = 0; for (const q of CANTO) { const u = sub(ap(M2, q), ap(X.Mw, q)); mv = Math.max(mv, lar(u) + X.kz * Math.abs(u[2])); }
    const E = add(Wn, vEW); return { M2, E, W: Wn, ld: lar(D), coste: mv + 0.5 * lar(sub(E, X.Eo)) + 0.02 * (Math.abs(a) + Math.abs(b)) }; };   /* el codo, que se mueva poco (no se meta en la lanza del de al lado) */
  const vale = (X, r) => r.ld <= tope && !(mete(r.M2, X.Mh) && !mete(X.Mw, X.Mh)) && lar(sub(ap(r.M2, ce), X.B)) >= Math.min(lar(sub(X.cw, X.B)), 0.22);
  const ab = new Array(F).fill(null); let sinArreglo = 0;
  for (let f = 0; f < F; f++) { const X = base(f); let m = null;
    for (const [a, b] of ANG) { const r = prueba(X, a, b); if ((!m || r.coste < m.coste) && vale(X, r)) m = { coste: r.coste, a, b }; }
    if (m) for (let it = 0; it < 2; it++) { const st = (it ? 1 : 2) * G; for (const da of [-st, 0, st]) for (const db of [-st, 0, st]) { const r = prueba(X, m.a + da, m.b + db); if (r.coste < m.coste && vale(X, r)) m = { coste: r.coste, a: m.a + da, b: m.b + db }; } }
    if (m) ab[f] = [m.a, m.b]; else sinArreglo++; }
  /* por movimiento: los cuadros sin arreglo toman el giro de sus vecinos; luego, media móvil (±3 cuadros) */
  const tramos = clips ? Object.values(clips).filter(c => c && c.n > 0).map(c => [c.ini, c.ini + c.n]) : [[0, F]];
  const final = new Array(F).fill(null);
  for (const [i0, i1] of tramos) { const L = []; for (let f = i0; f < i1 && f < F; f++) L.push(ab[f]);
    for (let q = 0; q < L.length; q++) if (!L[q]) { let pa = q - 1, nx = q + 1; while (pa >= 0 && !L[pa]) pa--; while (nx < L.length && !L[nx]) nx++; const A = pa >= 0 ? ab[i0 + pa] : null, Bn = nx < L.length ? ab[i0 + nx] : null; L[q] = A && Bn ? [A[0] + (Bn[0] - A[0]) * (q - pa) / (nx - pa), A[1] + (Bn[1] - A[1]) * (q - pa) / (nx - pa)] : (A || Bn || [0, 0]); }
    for (let q = 0; q < L.length; q++) { let sa = 0, sb = 0, sw2 = 0; for (let k = -3; k <= 3; k++) { const e = L[q + k]; if (!e) continue; const w = 4 - Math.abs(k); sa += e[0] * w; sb += e[1] * w; sw2 += w; } final[i0 + q] = [sa / sw2, sb / sw2]; } }
  let meteDespues = 0; const MOVF = new Array(F).fill(null);
  for (let f = 0; f < F; f++) { if (!final[f]) continue; const X = base(f); let r = prueba(X, final[f][0], final[f][1]);
    /* suavizado, la cabeza no puede entrar en el escudo (si no, ese cuadro se saltaría al pintarlo): se vuelve al giro propio del cuadro o se deja como estaba */
    if (mete(r.M2, X.Mh) && !mete(X.Mw, X.Mh)) { r = ab[f] ? prueba(X, ab[f][0], ab[f][1]) : null; if (!r || (mete(r.M2, X.Mh) && !mete(X.Mw, X.Mh))) { meteDespues++; continue; } }
    const Ml = mul(lleva(r.W, sub(ap(r.M2, E0), r.W), sub(r.E, r.W)), r.M2);   /* el antebrazo: el de la mano, inclinado hacia dentro de la cazoleta */
    pon(f, hs.wr, r.M2); pon(f, hs.la1, Ml); pon(f, hs.la2, Ml);
    const Ru = lleva(X.S, sub(X.Eo, X.S), sub(r.E, X.S)); for (const h of [hs.ua1, hs.ua2]) pon(f, h, mul(Ru, fila(f, h)));
    { let mv = 0; for (const q of CANTO) mv = Math.max(mv, lar(sub(ap(r.M2, q), ap(X.Mw, q)))); MOVF[f] = [mv, lar(sub(r.E, X.Eo))]; }
    codo = Math.max(codo, lar(sub(r.E, X.Eo))); escudo = Math.max(escudo, r.ld); const hu = Math.abs(lar(sub(r.E, X.S)) - Lu); hueco = Math.max(hueco, hu); if (hu > 0.01) nHueco++; }
  return { codo, escudo, hueco, nHueco, sinArreglo, meteDespues, cuadros: F, porCuadro: MOVF };
}
