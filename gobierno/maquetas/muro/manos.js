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
/* → { K: Map(índice de hueso → matriz), cil: { R, L } } */
export function agarres(nv) {
  const j = nv.j, H = j.huesos, g = nv.geo.attributes, po = g.position, si = g.aSkinI, sw = g.aSkinW, pz = piezas(nv), K = new Map(), cil = {};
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
    if (L === 'R') { const a = media(pz.lanza_regaton), b = media(pz.lanza_punta); c0 = a; u = uni(sub(b, a)); rs = 0; for (const v of pz.lanza_asta) { const q = sub(P(v), c0); rs = Math.max(rs, lar(sub(q, esc(u, dot(q, u))))); } }
    else { c0 = add(add(esc(add(D[1].pts[0], D[4].pts[0]), 0.5), esc(palma, 0.026)), esc(d, 0.012)); u = X; rs = 0.011; }
    cil[L] = { c0, u, rs };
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
  return { K, cil };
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
