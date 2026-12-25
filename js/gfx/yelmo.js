/* AQVILA · OB-P1v10d · CA13 · EL YELMO CORINTIO, hecho por código (arte propio del proyecto; ver LICENSE.txt de esta carpeta).
   Bronce batido de una pieza: cuenco alto, carrilleras largas que bajan hasta la mandíbula y casi se tocan delante (una raja vertical en la
   boca), nasal, aberturas de los ojos almendradas, la escotadura detrás de la oreja y el protector de nuca acampanado. Cimera de crin opcional
   sobre un soporte bajo, de delante atrás, con la cola cayendo por la nuca (blanca, negra, del color del bando o ninguna, como hasta ahora).
   · Se MIDE sobre la cabeza del propio soldado en reposo (como capa.js mide la espalda): una cúpula (FORMA) que, en cada dirección desde el
     centro de la cabeza, nunca baja de lo más lejos que llegan la piel de cabeza y cuello y los ojos, más unos milímetros (MARGEN).
   · Va atado al hueso de la cabeza en la misma textura de huesos que el cuerpo, con el mismo giro de cabeza de cada hombre (aGesto) y la misma
     escala de cabeza (fc de aVar) que js/gfx/soldado.js: no se despega ni flota.
   · Los ojos y la boca no son agujeros de la malla: se recortan en el sombreador (descarte) con forma de almendra y de raja; por dentro, sombra.
   · hazYelmo() es pura (listas de números): la corre Node en audita-yelmo.mjs. crearYelmos() necesita THREE, que se le pasa.
   Fuente: yelmos corintios de Olimpia (s. VI–V a.C.); Snodgrass, Early Greek Armour and Weapons (1964). Dictamen: histórico.
   Licencia de juego: la cimera blanca/negra/del bando repartida al azar, y el tono de cada bronce. */

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], lar = a => Math.hypot(a[0], a[1], a[2]);
const uni = a => { const l = lar(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const G = Math.PI / 180;

/* el centro desde el que se mide (m, reposo del modelo: +y arriba, +z su frente, +x su izquierda) */
export const CENTRO = [0, 1.635, 0.045];
export const MARGEN = 0.006;   /* m por fuera de lo medido */
const NC = 24, NR = 9;
/* semiejes de la cúpula desde CENTRO (m): ancho, alto arriba, hacia abajo (carrilleras casi verticales), delante y detrás */
export const FORMA = { x: 0.097, arriba: 0.108, abajo: 0.22, delante: 0.128, detras: 0.112 };          /* columnas alrededor y anillos de la corona al borde */

/* el borde de abajo según el ángulo alrededor (0 = delante, π = detrás): las carrilleras bajan a la mandíbula, la escotadura sube detrás de la
   oreja y la nuca baja otra vez */
const TABLA_BORDE = [[0, 1.526], [25, 1.528], [50, 1.536], [75, 1.552], [92, 1.574], [106, 1.598], [118, 1.590], [132, 1.572], [155, 1.566], [180, 1.564]];
export function borde(th) {
  const a = Math.abs(((th / G + 180) % 360 + 360) % 360 - 180);
  for (let i = 1; i < TABLA_BORDE.length; i++) { const [a0, y0] = TABLA_BORDE[i - 1], [a1, y1] = TABLA_BORDE[i]; if (a <= a1) { const u = (a - a0) / (a1 - a0), s = u * u * (3 - 2 * u); return y0 + (y1 - y0) * s; } }
  return TABLA_BORDE[TABLA_BORDE.length - 1][1];
}
const dir = (th, ph) => [Math.sin(th) * Math.cos(ph), Math.sin(ph), Math.cos(th) * Math.cos(ph)];

/* puntos: lista de [x, y, z] (la cabeza y el yelmo viejo, en reposo). → la malla del yelmo:
   { P: posiciones (m), N: normales, A: por vértice [u alrededor 0–1, v de la corona al borde 0–1, parte (0 casco, 1 cimera)], I: índices,
     bordeAbierto: aristas del borde de abajo (las únicas abiertas previstas) } */
export function hazYelmo(puntos) {
  const c = CENTRO, Q = puntos.map(p => { const q = sub(p, c), l = lar(q); return [q[0] / l, q[1] / l, q[2] / l, l]; });
  const cono = Math.cos(13 * G);
  /* lo más lejos que llega la cabeza en la dirección d (cono de 13°); -1 si nada */
  const lejos = d => { let m = -1; for (const q of Q) { const co = q[0] * d[0] + q[1] * d[1] + q[2] * d[2]; if (co > cono) m = Math.max(m, q[3] * co); } return m; };
  /* la forma: una cúpula de bronce (elipsoide, más alta arriba, casi vertical en las carrilleras) que nunca baja de lo medido */
  const elip = d => 1 / Math.hypot(d[0] / FORMA.x, d[1] / (d[1] > 0 ? FORMA.arriba : FORMA.abajo), d[2] / (d[2] > 0 ? FORMA.delante : FORMA.detras));
  const R0 = (th, ph) => { const d = dir(th, ph); return Math.max(lejos(d), elip(d) - MARGEN); };
  /* elevación del anillo de abajo de cada columna: el rayo que llega a la altura del borde */
  const PH0 = 74 * G, phFin = th => { const yb = borde(th); let lo = -80 * G, hi = 20 * G; for (let it = 0; it < 22; it++) { const m = (lo + hi) / 2, y = c[1] + (R0(th, m) + MARGEN) * Math.sin(m); if (y > yb) hi = m; else lo = m; } return (lo + hi) / 2; };
  const cols = []; for (let i = 0; i < NC; i++) { const th = i / NC * 2 * Math.PI; cols.push({ th, pf: phFin(th) }); }
  /* radio medido en la rejilla, suavizado (sin bajar de lo medido) */
  const raw = [], R = [];
  for (let k = 0; k <= NR; k++) { raw.push([]); for (let i = 0; i < NC; i++) { const v = k / NR, ph = PH0 + (cols[i].pf - PH0) * v; raw[k].push(R0(cols[i].th, ph)); } }
  let S = raw.map(f => f.slice());
  for (let pasada = 0; pasada < 2; pasada++) S = S.map((f, k) => f.map((_, i) => { let s = 0, n = 0; for (let dk = -1; dk <= 1; dk++) for (let di = -1; di <= 1; di++) { const kk = k + dk; if (kk < 0 || kk > NR) continue; s += S[kk][(i + di + NC) % NC]; n++; } return s / n; }));
  for (let k = 0; k <= NR; k++) { R.push([]); for (let i = 0; i < NC; i++) R[k].push(Math.max(S[k][i], raw[k][i]) + MARGEN); }
  const ap = R0(0, Math.PI / 2) + MARGEN;
  const P = [], A = [], I = [];
  /* la corona: un vértice arriba */
  P.push(c[0], c[1] + Math.max(ap, R[0].reduce((a, b) => a + b, 0) / NC * 0.98), c[2]); A.push(0, 0, 0);
  for (let k = 0; k <= NR; k++) for (let i = 0; i < NC; i++) {
    const v = k / NR, { th, pf } = cols[i], ph = PH0 + (pf - PH0) * v, d = dir(th, ph), back = ss(100 * G, 175 * G, Math.abs(((th / G + 180) % 360 + 360) % 360 - 180) * G);
    /* nuca acampanada (se abre hacia fuera abajo) y carrilleras que se cierran un poco hacia la boca */
    let r = R[k][i] + 0.016 * back * Math.pow(v, 3);
    const p = [c[0] + d[0] * r, c[1] + d[1] * r, c[2] + d[2] * r];
    if (k === NR) p[1] = borde(th) - 0.004 * back;   /* el borde, a su altura exacta */
    P.push(...p); A.push(i / NC, v, 0);
  }
  const vi = (k, i) => 1 + k * NC + ((i % NC) + NC) % NC;
  for (let i = 0; i < NC; i++) I.push(0, vi(0, i), vi(0, i + 1));
  for (let k = 0; k < NR; k++) for (let i = 0; i < NC; i++) { const a = vi(k, i), b = vi(k, i + 1), cc = vi(k + 1, i), d = vi(k + 1, i + 1); I.push(a, d, b, a, cc, d); }
  const nCasco = P.length / 3;
  /* la cimera: sobre el eje (x = 0), de la frente a la coronilla y a la nuca, en un soporte bajo; sección en rombo; la cola cae por detrás */
  const RM = al => { /* radio del casco en el plano medio a la elevación «al» medida desde delante (0) por arriba (90) a detrás (180) */
    const th = al <= 90 ? 0 : Math.PI, ph = (al <= 90 ? al : 180 - al) * G; const i = th ? NC / 2 : 0; let best = R[0][i];
    for (let k = 0; k <= NR; k++) { const phk = PH0 + (cols[i].pf - PH0) * k / NR; if (ph >= phk) { best = R[k][i]; break; } best = R[k][i]; }
    return ph > PH0 ? (best + (P[1] - c[1])) / 2 : best; };
  const anillos = [];
  for (let s = 0; s <= 8; s++) { const al = 62 + s * (152 - 62) / 8, d = [0, Math.sin(al * G), Math.cos(al * G)], r = RM(al) + 0.012, base = [0, c[1] + d[1] * r, c[2] + d[2] * r];
    const u = s / 8, alto = 0.028 + 0.062 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.95)), 0.4), ancho = 0.013 + 0.010 * Math.sin(Math.PI * u);
    anillos.push({ base, n: d, alto, ancho }); }
  /* la cola: de lo alto de atrás cae por la nuca */
  { const ul = anillos[anillos.length - 1]; for (const [dy, dz, alto, ancho] of [[-0.05, -0.035, 0.05, 0.016], [-0.11, -0.05, 0.04, 0.014], [-0.17, -0.055, 0.024, 0.010]]) anillos.push({ base: [0, ul.base[1] + dy, ul.base[2] + dz * 0.6], n: uni([0, 0.3, -1]), alto, ancho, cola: true }); }
  const t0 = P.length / 3;
  anillos.forEach((an, s) => {
    const n = an.n, lado = [1, 0, 0], arriba = [an.base[0] + n[0] * an.alto, an.base[1] + n[1] * an.alto, an.base[2] + n[2] * an.alto], m = an.alto * 0.55;
    const mid = [an.base[0] + n[0] * m, an.base[1] + n[1] * m, an.base[2] + n[2] * m], v = s / (anillos.length - 1);
    for (const p of [an.base, [mid[0] + lado[0] * an.ancho, mid[1], mid[2]], arriba, [mid[0] - lado[0] * an.ancho, mid[1], mid[2]]]) { P.push(...p); A.push(0.5, v, 1); }
  });
  for (let s = 0; s < anillos.length - 1; s++) for (let q = 0; q < 4; q++) { const a = t0 + s * 4 + q, b = t0 + s * 4 + (q + 1) % 4, cc = a + 4, d = b + 4; I.push(a, cc, d, a, d, b); }
  { const a = t0, z = t0 + (anillos.length - 1) * 4; I.push(a, a + 1, a + 2, a, a + 2, a + 3, z, z + 2, z + 1, z, z + 3, z + 2); }   /* las dos tapas */
  /* normales suaves; la orientación se comprueba (hacia fuera del centro en el casco; hacia fuera del eje en la cimera) */
  const N = normales(P, I);
  return { P, N, A, I, nCasco, bordeAbierto: NC };
}
export function normales(P, I) {
  const N = new Array(P.length).fill(0);
  for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t], I[t + 1], I[t + 2]], pa = [P[a * 3], P[a * 3 + 1], P[a * 3 + 2]], n = cruz(sub([P[b * 3], P[b * 3 + 1], P[b * 3 + 2]], pa), sub([P[c * 3], P[c * 3 + 1], P[c * 3 + 2]], pa));
    for (const v of [a, b, c]) for (let k = 0; k < 3; k++) N[v * 3 + k] += n[k]; }
  for (let v = 0; v < N.length / 3; v++) { const u = uni([N[v * 3], N[v * 3 + 1], N[v * 3 + 2]]); N[v * 3] = u[0]; N[v * 3 + 1] = u[1]; N[v * 3 + 2] = u[2]; }
  return N;
}
/* los puntos que se miden, de un nivel del soldado (sus atributos; nada de THREE): piel de cabeza y cuello por encima de 1,49 m y los ojos.
   El yelmo viejo no cuenta: a quien lleva el nuevo se le pliega dentro de la cabeza (su cuenco era 9 cm más alto que el cráneo: un huevo) */
export function puntosCabeza(pos, piezas, huesoDe, huesos) {
  const out = [], ok = new Set(['head', 'neck01', 'neck02', 'neck03']);
  for (const nom of ['piel', 'ojol', 'ojor']) for (const v of piezas[nom] || []) {
    const p = pos(v); if (nom === 'piel' && (p[1] < 1.49 || !ok.has(huesos[huesoDe(v)]))) continue; out.push(p); }
  return out;
}
/* los vértices del yelmo viejo (y su cimera) de un nivel: se pliegan en el sombreador del cuerpo para quien lleva el corintio nuevo */
export function viejos(nVerts, piezas) {
  const a = new Float32Array(nVerts); for (const nom of ['yelmo_cuenco', 'yelmo_nuca', 'yelmo_carrillera', 'yelmo_cresta']) for (const v of piezas[nom] || []) a[v] = 1; return a;
}

/* ---------- lo que se pinta (THREE se pasa: este archivo no lo importa, para que Node corra la geometría) ---------- */
const SK = `attribute vec3 aCuadro; attribute vec2 aMez; attribute vec2 aGesto; attribute vec4 aVar; attribute vec3 aYel; uniform sampler2D uHuesos; uniform vec4 uCab; varying vec3 vRest; varying vec4 vYVar; varying vec3 vYel;
mat4 huesoY(int f) { int x = int(uCab.w + 0.5) * 3; vec4 a = texelFetch(uHuesos, ivec2(x, f), 0), b = texelFetch(uHuesos, ivec2(x + 1, f), 0), c = texelFetch(uHuesos, ivec2(x + 2, f), 0);
  return mat4(vec4(a.x, b.x, c.x, 0.0), vec4(a.y, b.y, c.y, 0.0), vec4(a.z, b.z, c.z, 0.0), vec4(a.w, b.w, c.w, 1.0)); }
mat4 huesoYF(float f) { float i = floor(f + 0.001), r = f - i; mat4 m = huesoY(int(i + 0.5)); if (r > 0.004) m = m * (1.0 - r) + huesoY(int(i + 1.5)) * r; return m; }
`;
/* el mismo giro y la misma escala de cabeza que js/gfx/soldado.js (líneas de fc) y soldados.js (aGesto), con peso de cabeza 1 */
const V_POSE = `mat4 sk = huesoYF(aCuadro.x); if (aCuadro.z > 0.001) sk = sk * (1.0 - aCuadro.z) + huesoYF(aCuadro.y) * aCuadro.z;
  if (aMez.y > 0.001) sk = sk * (1.0 - aMez.y) + huesoY(int(aMez.x + 0.5)) * aMez.y;
  vec3 fc = vec3(0.94 + 0.12 * fract(aVar.z * 23.7), 0.96 + 0.09 * fract(aVar.y * 31.3), 0.95 + 0.10 * fract(aVar.x * 17.9));
  vec3 pcab = uCab.xyz + (position - uCab.xyz) * fc, nq = normal / fc;
  { float gy = aGesto.x, gx = aGesto.y, cy = cos(gy), sy = sin(gy), cx = cos(gx), sx = sin(gx); vec3 q = pcab - uCab.xyz; q = vec3(q.x, q.y * cx - q.z * sx, q.y * sx + q.z * cx); q = vec3(q.x * cy + q.z * sy, q.y, q.z * cy - q.x * sy); pcab = uCab.xyz + q;
    nq = vec3(nq.x, nq.y * cx - nq.z * sx, nq.y * sx + nq.z * cx); nq = vec3(nq.x * cy + nq.z * sy, nq.y, nq.z * cy - nq.x * sy); }
  /* la cimera: uno de cada cuatro no la lleva (la misma suerte que la cimera pintada de antes) */
  float s7 = fract(aVar.w * 3.7 + aVar.x * 9.1); if (aYel.z > 0.5 && s7 < 0.24) pcab = uCab.xyz;
  vRest = position; vYVar = aVar; vYel = aYel;`;
const F_CAB = `varying vec3 vRest; varying vec4 vYVar; varying vec3 vYel; uniform vec3 uBando; float obBronce = 1.0; float obSk = 0.0;
float ruidoY(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float n = dot(i, vec3(1.0, 57.0, 113.0));
  vec4 a = fract(sin(vec4(n, n + 1.0, n + 57.0, n + 58.0)) * 43758.5453), b = fract(sin(vec4(n + 113.0, n + 114.0, n + 170.0, n + 171.0)) * 43758.5453);
  vec4 m = mix(a, b, f.z); vec2 q = mix(m.xy, m.zw, f.y); return mix(q.x, q.y, f.x); }
/* > 0 dentro de un hueco (ojos almendrados y raja de la boca que se une a ellos bajo el nasal); el valor es lo hondo que está, en m */
float hueco(vec3 p) { if (p.z < 0.07) return -1.0;
  float h = -1.0;
  for (int s = 0; s < 2; s++) { float sx = s == 0 ? p.x : -p.x, dx = sx - 0.032, cy = 1.6135 + 0.0045 * dx / 0.021, u = dx / 0.021; h = max(h, 0.0105 * (1.0 - u * u) - abs(p.y - cy)); }
  float hw = mix(0.0068, 0.0185, smoothstep(1.566, 1.606, p.y)); if (p.y < 1.607) h = max(h, min(hw - abs(p.x), 1.607 - p.y));
  return h; }
`;
export function crearYelmos(THREE, { tex, uCab, cap, color, geo, rim = '' }) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(geo.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(geo.N, 3));
  g.setAttribute('aYel', new THREE.Float32BufferAttribute(geo.A, 3)); g.setIndex(geo.I);
  const inst = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * n), n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; };
  const cu = inst(3, 'aCuadro'), mz = inst(2, 'aMez'), ge = inst(2, 'aGesto'), va = inst(4, 'aVar');
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 0.9, roughness: 0.4, side: THREE.DoubleSide }), uBando = { value: new THREE.Color(color) };
  mat.onBeforeCompile = sh => {
    sh.uniforms.uHuesos = { value: tex }; sh.uniforms.uCab = { value: uCab }; sh.uniforms.uBando = uBando;
    sh.vertexShader = SK + sh.vertexShader.replace('#include <beginnormal_vertex>', V_POSE + '\n  vec3 objectNormal = normalize(mat3(sk) * nq);')
      .replace('#include <begin_vertex>', 'vec3 transformed = (sk * vec4(pcab, 1.0)).xyz;');
    sh.fragmentShader = F_CAB + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
  float hh = vYel.z < 0.5 ? hueco(vRest) : -1.0; if (hh > 0.0) discard;
  float rb = ruidoY(vRest * 60.0 + vYVar.z * 11.0), rb2 = ruidoY(vRest * 210.0 + vYVar.x * 7.0);
  /* cada hombre, su bronce: de dorado a pardo, alguno con verdín; más claro arriba (el sol) y en el reborde */
  float tn = fract(vYVar.y * 7.3 + vYVar.w * 2.9);
  /* v10f (examen OB-P1x: «cascos todos iguales y sin abolladuras»): más abanico de tonos (de oro bruñido a pardo oscuro), verdín en uno de cada tres
     (más en lo bajo y en los huecos), manchas de desgaste y rayas finas; cada hombre su pulido (rugosidad) y sus golpes (normal) */
  /* CERCA-2 · CA32: tres bronces que se distinguen a contraluz: claro bruñido (4 de 10), oscuro patinado verdoso (3 de 10) y pardo (3 de 10).
     El tercero era rojizo, del color de la piel: de lado, con sus manchas, parecía una cabeza rapada sin cara */
  float clase = tn < 0.4 ? 0.0 : tn < 0.7 ? 1.0 : 2.0;
  vec3 bz = clase < 0.5 ? mix(vec3(0.90, 0.66, 0.32), vec3(0.70, 0.50, 0.24), tn / 0.4) : clase < 1.5 ? vec3(0.28, 0.25, 0.14) : vec3(0.47, 0.35, 0.15);
  float verdin = max(smoothstep(0.62, 0.95, fract(vYVar.z * 5.1)), 0.8 * step(0.5, clase) * step(clase, 1.5)) * (0.35 + 0.65 * vYel.y) * smoothstep(0.3, 0.8, rb);
  bz = mix(bz, vec3(0.27, 0.36, 0.27), 0.75 * verdin);
  float mancha = smoothstep(0.50, 0.72, ruidoY(vRest * 24.0 + vYVar.w * 19.0)) * (0.4 + 0.6 * vYVar.x);
  bz *= (0.78 + 0.30 * rb + 0.12 * rb2) * (1.0 - 0.35 * mancha);   /* CERCA-2: la mancha de golpe/hollín, más oscura y más grande */
  float raya = (1.0 - smoothstep(0.0, 0.06, abs(fract(vRest.x * 140.0 + vRest.y * 90.0 + rb * 3.0) - 0.5))) * smoothstep(0.7, 0.9, rb2) * vYVar.y;
  bz = mix(bz, bz * 1.5 + 0.05, raya * 0.6);
  float reborde = vYel.z < 0.5 ? max(smoothstep(0.93, 0.985, vYel.y), 1.0 - smoothstep(0.0, 0.0022, -hh)) : 0.0;
  bz = mix(bz, bz * 1.25 + 0.04, reborde);
  /* el cordón repujado que sigue el borde y rodea los ojos: un surco oscuro que separa el metal de la cara */
  if (vYel.z < 0.5) { float su = max(smoothstep(0.885, 0.905, vYel.y) * (1.0 - smoothstep(0.92, 0.94, vYel.y)), hh > -0.5 ? smoothstep(-0.0062, -0.0046, hh) * (1.0 - smoothstep(-0.0036, -0.0024, hh)) : 0.0); bz *= 1.0 - 0.6 * su; }
  /* la carena: la arista batida donde la cúpula se une a la cara y la nuca (más baja detrás), con su filo de luz encima */
  if (vYel.z < 0.5) { float yc = 1.652 - 0.016 * smoothstep(0.06, -0.05, vRest.z), dc = vRest.y - yc; bz *= 1.0 - 0.38 * (1.0 - smoothstep(0.0, 0.0022, abs(dc))); bz *= 1.0 + 0.22 * smoothstep(0.0015, 0.004, dc) * (1.0 - smoothstep(0.004, 0.012, dc)); }
  /* la cimera: crin blanca, negra o del bando, con hebras */
  /* v10f: uno de cada cinco va sin cimera (se descarta: no cuesta geometría); luego blanca, negra o del bando */
  if (vYel.z > 0.5) { float s7 = fract(vYVar.w * 3.7 + vYVar.x * 9.1); if (s7 < 0.2) discard; vec3 cr = s7 < 0.48 ? vec3(0.84, 0.80, 0.70) : s7 < 0.72 ? vec3(0.08, 0.07, 0.06) : uBando;
    bz = cr * (0.62 + 0.45 * ruidoY(vec3(vRest.x * 900.0, vRest.y * 40.0, vRest.z * 40.0) + vYVar.x * 3.0)) * (0.75 + 0.25 * vYel.y); obBronce = 0.0; }
  /* por dentro, sombra */
  if (!gl_FrontFacing) { bz = vec3(0.05, 0.04, 0.03); obBronce = 0.0; }
  diffuseColor.rgb = bz;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = mix(0.86, 0.26 + 0.34 * fract(vYVar.x * 5.9 + vYVar.y * 2.3) + 0.16 * rb + 0.25 * mancha + 0.3 * verdin, obBronce);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n  metalnessFactor = mix(0.0, 0.88 - 0.3 * tn - 0.4 * verdin, obBronce);')
      /* golpes y abolladuras: la normal se tuerce con el ruido (sin textura) */
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  if (obBronce > 0.5) { vec3 pq = vRest * 38.0 + vYVar.y * 13.0; float e = 0.35; vec3 gr = vec3(ruidoY(pq + vec3(e, 0.0, 0.0)) - ruidoY(pq - vec3(e, 0.0, 0.0)), ruidoY(pq + vec3(0.0, e, 0.0)) - ruidoY(pq - vec3(0.0, e, 0.0)), ruidoY(pq + vec3(0.0, 0.0, e)) - ruidoY(pq - vec3(0.0, 0.0, e)));
    vec3 pa = vRest * 13.0 + vYVar.w * 29.0; float ea = 0.25; vec3 ga = vec3(ruidoY(pa + vec3(ea, 0.0, 0.0)) - ruidoY(pa - vec3(ea, 0.0, 0.0)), ruidoY(pa + vec3(0.0, ea, 0.0)) - ruidoY(pa - vec3(0.0, ea, 0.0)), ruidoY(pa + vec3(0.0, 0.0, ea)) - ruidoY(pa - vec3(0.0, 0.0, ea)));
    ga *= smoothstep(0.45, 0.8, ruidoY(pa * 0.7 + 3.0));   /* v10f: abolladuras grandes y sueltas, más en quien más ha luchado */
    normal = normalize(normal - (viewMatrix * vec4(gr * (0.20 + 0.25 * vYVar.y) + ga * (0.3 + 0.9 * vYVar.x), 0.0)).xyz * 0.5); }`)
      .replace('#include <opaque_fragment>', '{ float fb = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0); outgoingLight += vec3(1.0, 0.80, 0.56) * fb * 0.30 * (0.35 + 0.65 * saturate(normal.y * 0.5 + 0.6)); }\n' + rim + 'outgoingLight *= mix(1.0, (clase < 0.5 ? 1.12 : clase < 1.5 ? 0.62 : 0.86) - 0.25 * mancha, obBronce);   /* v10f: con el sol de cara todo el bronce se volvía el mismo oro: el tono de cada hombre manda también en la luz */\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'ob-p1-yelmo-3';
  const m = new THREE.InstancedMesh(g, mat, cap); m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.userData.nivel = null;   /* no es un soldado: la medida de choques no lo lee */
  return { malla: m, limpiar() { m.count = 0; },
    pon(m16, fa, fb, w, mf, mw, gy, gx, v4) { const i = m.count; if (i >= cap) return; m.count++; m.instanceMatrix.array.set(m16, i * 16); m.instanceMatrix.needsUpdate = true;
      cu.setXYZ(i, fa, fb, w); cu.needsUpdate = true; mz.setXY(i, mf, mw); mz.needsUpdate = true; ge.setXY(i, gy, gx); ge.needsUpdate = true; va.setXYZW(i, v4[0], v4[1], v4[2], v4[3]); va.needsUpdate = true; } };
}
