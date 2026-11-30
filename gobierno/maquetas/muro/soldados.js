/* AQVILA · OB-P1 · Los hoplitas del muro, de cerca. Envuelve js/gfx/soldado.js (no lo cambia) y le añade lo que el muro necesita:
   · NIVEL POR DISTANCIA: los ~36 más cercanos a la cámara, el soldado fino ('' = 74 huesos, ~14 000 triángulos, bronce y cimera);
     luego '_lejos', '_muylejos' y '_fondo'.
   · MANOS EN EL ARMA: posturas nuevas hechas por cuentas sobre la textura de movimientos (filas detrás de las del modelo), con el brazo de
     dos huesos de ../falange/soldados.js (crearEsqueletoNuevo). La lanza (pegada a la muñeca derecha en la malla) se gira sobre el puño hasta
     apuntar donde toca; el aspis (pegado a la muñeca izquierda) se gira hasta mirar al frente. Sin movimientos nuevos de fuera: las piernas y
     el respirar son los de «quieto» y «andar» del modelo (MEZCLA: piernas de uno, brazos de la postura).
       GQ guardia quieta (lanza en alto, por encima del hombro, punta al rival; escudo al frente) · GA la misma andando · GE escudo alzado
       AR armar (la mano atrás) · GO la lanzada · RE vuelta a la guardia
   · PIES ATADOS A LA ZANCADA: la fase de «andar» avanza lo que anda el hombre (zancada medida del clip), no el reloj: no patina.
   · SIN SALTOS: al cambiar de postura se mezcla 0,18 s de la fila de antes a la nueva (la tarjeta mezcla dos filas: aCuadro).
   Arte: el de assets/soldados (MakeHuman CC0, Quaternius CC0, equipo hecho por código). */
import { THREE } from '../../../js/gfx/models.js';
import { cargarSoldado, tropa, PUEBLOS, gama, NIVELES } from '../../../js/gfx/soldado.js';
import { crearEsqueletoNuevo } from '../falange/soldados.js';
import { mul, punto, gira } from '../falange/esqueleto.js';

const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], largo = a => Math.hypot(a[0], a[1], a[2]), uno = a => { const l = largo(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], esc = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mezcla3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const ss = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
function giraDe(c, u, v) { u = uno(u); v = uno(v); const e = cruz(u, v), s = largo(e), k = esc(u, v); if (s < 1e-6) return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; return gira(c, e, Math.atan2(s, k)); }

/* las posturas (en el modelo: +X la izquierda del hombre, +Z delante, metros). Medidas a ojo sobre las capturas: licencia de vista */
export const POSE = {
  guardia: { manoD: [-0.24, 1.47, -0.02], dirD: uno([0.14, -0.22, 1]), poloD: [-0.9, 0.1, -0.4], manoI: [0.17, 1.16, 0.3], normI: uno([-0.12, 0.04, 1]), poloI: [0.9, -0.4, -0.1] },
  arma: { manoD: [-0.27, 1.55, -0.3], dirD: uno([0.13, -0.12, 1]), poloD: [-0.9, 0.0, -0.5] },
  golpe: { manoD: [-0.15, 1.38, 0.42], dirD: uno([0.1, -0.27, 1]), poloD: [-0.9, -0.2, 0.1] },
  escudo: { manoI: [0.1, 1.36, 0.38], normI: uno([-0.1, 0.16, 1]), poloI: [0.9, -0.2, -0.2] }
};
export const BLOQUES = { GQ: 76, GA: 41, GE: 76, AR: 12, GO: 8, RE: 10 };
const MEZCLA = 0.18;

/* los centros en reposo de unas piezas de la malla (para saber hacia dónde apuntan la lanza y el escudo) */
function centro(nv, pred) {
  const j = nv.j, idx = nv.idx0 || nv.geo.index.array, po = nv.geo.attributes.position.array, vs = new Set(); let t = 0;
  for (const [nom, k] of Object.entries(j.piezas || {})) { if (pred(nom)) for (let q = t * 3; q < (t + k) * 3; q++) vs.add(idx[q]); t += k; }
  const c = [0, 0, 0]; for (const v of vs) { c[0] += po[v * 3]; c[1] += po[v * 3 + 1]; c[2] += po[v * 3 + 2]; } return vs.size ? c.map(x => x / vs.size) : null;
}
const aFloat = c => { const T = new Float32Array(c.length), h2f = THREE.DataUtils.fromHalfFloat; for (let i = 0; i < T.length; i++) T[i] = h2f(c[i]); return T; };
const geoDe = nv => { const a = nv.geo.attributes; return { position: a.position.array, aSkinI: a.aSkinI.array, aSkinW: a.aSkinW.array }; };

/* la tabla de un nivel: las filas del modelo y, detrás, las posturas del muro. punos: los del nivel fino (los de lejos no tienen dedos) */
function hazTabla(nv, punos) {
  const j = nv.j, nb = j.huesos.length, N0 = j.cuadros, C = j.clips, T0 = aFloat(nv.crudo);
  let total = N0; const F = {}; for (const k in BLOQUES) { F[k] = total; total += BLOQUES[k]; }
  const T = new Float32Array(total * nb * 12); T.set(T0.subarray(0, N0 * nb * 12));
  const esq = crearEsqueletoNuevo(T0.subarray(0, N0 * nb * 12), nb, j.huesos, geoDe(nv), punos);
  const H = n => j.huesos.indexOf(n), wD = H('wrist.R'), wI = H('wrist.L');
  const manoD = esq.B.D.mano, manoI = esq.B.I.mano;
  const punta = centro(nv, n => n === 'lanza_punta'), regaton = centro(nv, n => n === 'lanza_regaton') || centro(nv, n => n === 'lanza_asta');
  const frente = centro(nv, n => n === 'escudo_frente'), dorso = centro(nv, n => n === 'escudo_dorso') || centro(nv, n => n === 'escudo_frenteb');
  function postura(base, q) {
    const out = esq.postura(base, { manoD: q.manoD, manoI: q.manoI, poloD: q.poloD, poloI: q.poloI, cierra: 1 });
    const M = h => Array.from(out.subarray(h * 12, h * 12 + 12)), pon = (h, m) => out.set(m, h * 12);
    if (q.dirD && punta && regaton) {   /* la lanza: girada sobre el puño hasta apuntar a dirD */
      const Mw = M(wD), f = punto(Mw, esq.B.D.puno), R = giraDe(f, resta(punto(Mw, punta), punto(Mw, regaton)), q.dirD);
      for (const h of manoD) pon(h, mul(R, M(h)));
    }
    if (q.normI && frente && dorso) {  /* el aspis: girado sobre el puño hasta mirar a normI */
      const Mw = M(wI), f = punto(Mw, esq.B.I.puno), R = giraDe(f, resta(punto(Mw, frente), punto(Mw, dorso)), q.normI);
      for (const h of manoI) pon(h, mul(R, M(h)));
    }
    return out;
  }
  const P = POSE, G = P.guardia, conE = (q, e) => Object.assign({}, q, e ? { manoI: e.manoI, normI: e.normI, poloI: e.poloI } : { manoI: G.manoI, normI: G.normI, poloI: G.poloI });
  const fila = (k, base, q) => T.set(postura(base, q), k * nb * 12);
  for (let k = 0; k < BLOQUES.GQ; k++) fila(F.GQ + k, C.quieto.ini + k % C.quieto.n, G);
  for (let k = 0; k < BLOQUES.GA; k++) fila(F.GA + k, C.andar.ini + k % C.andar.n, G);
  for (let k = 0; k < BLOQUES.GE; k++) fila(F.GE + k, C.quieto.ini + k % C.quieto.n, conE(G, P.escudo));
  const q0 = C.quieto.ini, entre = (a, b, t) => ({ manoD: mezcla3(a.manoD, b.manoD, t), dirD: uno(mezcla3(a.dirD, b.dirD, t)), poloD: mezcla3(a.poloD, b.poloD, t) });
  for (let k = 0; k < BLOQUES.AR; k++) fila(F.AR + k, q0, conE(entre(G, P.arma, ss(k / (BLOQUES.AR - 1)))));
  for (let k = 0; k < BLOQUES.GO; k++) { const t = k / (BLOQUES.GO - 1); fila(F.GO + k, q0, conE(entre(P.arma, P.golpe, 1 - (1 - t) * (1 - t)))); }   /* sale de golpe */
  for (let k = 0; k < BLOQUES.RE; k++) fila(F.RE + k, q0, conE(entre(P.golpe, G, ss(k / (BLOQUES.RE - 1)))));
  const tex = new THREE.DataTexture(T, nb * 3, total, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
  return { T, tex, F, N0, total, esq };
}
/* el material del nivel, que lee la tabla nueva (como bloque/soldados.js conHuesos; userData.huesos lo lee la medida de choques) */
function conHuesos(mat, tex) { const m = mat.clone(), ob = mat.onBeforeCompile; m.onBeforeCompile = (sh, r) => { ob(sh, r); sh.uniforms.uHuesos = { value: tex }; }; m.customProgramCacheKey = mat.customProgramCacheKey; m.userData.huesos = tex.image.data; return m; }

export const COLORES = { a: '#2f5fb0', b: '#a8392a' };
/* la túnica de lino del hoplita es blanca en la textura (la máscara de equipo solo tiñe escudo y mangas): para que tu muro se lea azul desde
   arriba, se tiñe lo claro y poco saturado de tu bando (como bloque/escena.js azulea, FU3b). La piel, el bronce y el cuero se quedan */
function tine(mat, color, clave) {
  const antes = mat.onBeforeCompile, u = { value: new THREE.Color(color) };
  mat.onBeforeCompile = (sh, r) => { antes(sh, r); sh.uniforms.uTinte = u;
    sh.fragmentShader = 'uniform vec3 uTinte;\n' + sh.fragmentShader.replace('{ float alto = vObj.y;', '{ float lm = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), sa = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)) - min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)); float piel = smoothstep(0.14, 0.24, diffuseColor.r - diffuseColor.b) * step(diffuseColor.b, diffuseColor.g + 0.01); float kl = 0.8 * smoothstep(0.12, 0.35, lm) * (1.0 - smoothstep(0.16, 0.4, sa)) * (1.0 - piel) * (1.0 - smoothstep(1.4, 1.48, vObj.y)); diffuseColor.rgb = mix(diffuseColor.rgb, uTinte * (0.55 + 1.1 * lm), kl);\n float alto = vObj.y;'); };
  const k0 = mat.customProgramCacheKey; mat.customProgramCacheKey = () => k0() + '-' + clave; return mat;
}
/* la silueta del rival que tienes delante (rojo: arma el golpe; verde: abierto): el mismo hombre, un pelo más gordo, solo por detrás.
   No es un rótulo: es él, recortado en color, y se ve aunque solo asome el yelmo. No cuenta en la medida de choques (sin userData.nivel) */
function silueta(mat, u) {
  const m = mat.clone(), ob = mat.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { ob(sh, r); sh.uniforms.uSil = u;
    sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', 'transformed += normalize(objectNormal) * 0.022;\n#include <project_vertex>');
    sh.fragmentShader = 'uniform vec3 uSil;\n' + sh.fragmentShader.replace(/}\s*$/, ' gl_FragColor = vec4(uSil, 1.0);\n}'); };
  m.side = THREE.BackSide; m.customProgramCacheKey = () => 'ob-p1-silueta'; return m;
}
export const CERCA = { n: 22, d: [13, 32, 80] };   /* cuántos con el nivel fino y hasta qué distancia (m) cada nivel */

/* carga los dos bandos. → { pinta(hombres, camara, ahora), mallas, listo } */
export async function crearHoplitas({ escena, cap = 96 }) {
  const [sa, sb] = await Promise.all(['a', 'b'].map(b => cargarSoldado('hoplita', gama(COLORES[b], PUEBLOS.griego))));
  if (!sa || !sb) throw new Error('no cargan los hoplitas');
  /* la tabla del fino primero: sus puños sirven a los de lejos (mismo cuerpo en reposo, sin dedos) */
  const t0 = hazTabla(sa.niveles[0], null), punos = { D: t0.esq.B.D.puno, I: t0.esq.B.I.puno };
  const tablas = sa.niveles.map((nv, i) => i === 0 ? t0 : hazTabla(nv, punos));
  /* los puños del fino para los de lejos (mismo cuerpo en reposo) */
  const S = { a: sa, b: sb }, T = { a: [], b: [] };
  for (const b of ['a', 'b']) S[b].niveles.forEach((nv, i) => {
    const t = tropa(nv, i === 0 ? CERCA.n + 4 : cap); t.malla.material = conHuesos(nv.mat, tablas[i].tex); tine(t.malla.material, b === 'a' ? '#3a6cc8' : '#b0442e', b === 'a' ? 'azul' : 'rojo'); t.tabla = tablas[i]; t.nivel = i; escena.add(t.malla); T[b].push(t);
  });
  /* la silueta: una tropa más del nivel fino de cada bando, con un solo hombre */
  const uSil = { value: new THREE.Color('#ff4a2e') }, SIL = {};
  for (const b of ['a', 'b']) { const nv = S[b].niveles[0], t = tropa(nv, 2); t.malla.material = silueta(conHuesos(nv.mat, tablas[0].tex), uSil); t.malla.userData.nivel = null; t.malla.renderOrder = 2; escena.add(t.malla); SIL[b] = t; }
  let resalta = null;
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), E = new THREE.Vector3(1, 1, 1), Y = new THREE.Vector3(0, 1, 0);
  const vis = new Map();   /* por hombre: fase de la zancada, última fila pintada y la mezcla en curso */
  /* la fila (fraccionaria) que toca a un hombre ahora, y su categoría (para mezclar al cambiar) */
  function filaDe(h, t, ahora, v, dt, tu) {
    const C = t.s.j.clips, F = t.tabla.F, V = vis.get(h.id), x = (c, f) => [c.ini + f, c];
    const fase = (cl, fr) => cl.ini + ((fr % 1) + 1) % 1 * (cl.n - 1);
    if (!h.vivo) { const cl = C.morir, s = Math.min((ahora - h.muerto.t) * cl.fps, cl.n - 1); return { cat: 'morir', f: cl.ini + s, clip: 'morir', tc: ahora - h.muerto.t }; }
    const vF = h.vx * Math.sin(h.yaw) - h.vz * Math.cos(h.yaw), vel = Math.hypot(h.vx, h.vz);
    const delante = h.fila === 0 && !h.huye;
    if (h.huye) { V.paso += vel * dt / Math.max(0.3, S.a.zr || 1.4); return { cat: 'correr', f: fase(C.correr, V.paso), clip: 'correr' }; }
    if (delante) {
      const d = h.d;
      if (d.fase === 'arma') return { cat: 'arma', f: F.AR + ss((ahora - d.t0) / Math.max(0.05, d.fin - d.t0)) * (BLOQUES.AR - 1) };
      if (d.fase === 'golpe') return { cat: 'golpe', f: F.GO + Math.min(1, (ahora - d.fin) / 0.22) * (BLOQUES.GO - 1) };
      if (d.fase === 'recupera') return { cat: 'recupera', f: F.RE + Math.min(1, 1 - (d.hasta - ahora) / 0.45) * (BLOQUES.RE - 1) };
      if (d.fase === 'abierto') { const cl = C.encajar, s = Math.min((ahora - (d.hasta - 0.95)) * cl.fps * 0.6, cl.n - 1); return { cat: 'abierto', f: cl.ini + s, clip: 'encajar' }; }
      if (h.escudo.alzado || h.bloque.postura === 'falange') { V.reposo += dt; return { cat: 'escudo', f: F.GE + (V.reposo * 30 + V.sem * 50) % (BLOQUES.GE - 1) }; }
      if (vel > 0.15) { V.paso += (Math.abs(vF) > 0.5 * vel ? vF : vel) * dt / Math.max(0.3, S.a.zw || 1.2); return { cat: 'guardiaA', f: F.GA + ((V.paso % 1) + 1) % 1 * (BLOQUES.GA - 1) }; }
      V.reposo += dt; return { cat: 'guardia', f: F.GQ + (V.reposo * 30 + V.sem * 50) % (BLOQUES.GQ - 1) };
    }
    if (vel > 0.15) { V.paso += (Math.abs(vF) > 0.5 * vel ? vF : vel) * dt / Math.max(0.3, S.a.zw || 1.2); return { cat: 'andar', f: fase(C.andar, V.paso), clip: 'andar' }; }
    V.reposo += dt; const q = ['quieto', 'quieto2', 'quieto3'][Math.floor(V.sem * 3) % 3], cl = C[q]; return { cat: 'quieto', f: fase(cl, V.reposo * cl.fps / (cl.n - 1) + V.sem), clip: q };
  }
  let tAnt = null;
  function pinta(hombres, camara, ahora, { oculta = null, lejosCam = 0.8, ver = () => true, H = null } = {}) {
    const dt = tAnt == null ? 0 : Math.min(0.1, Math.max(0, ahora - tAnt)); tAnt = ahora;
    for (const b of ['a', 'b']) { for (const t of T[b]) t.limpiar(); SIL[b].limpiar(); }
    const cx = camara.position.x, cz = camara.position.z, lista = [];
    for (const h of hombres) {
      if (h.fuera) continue; const x = h.vivo ? h.x : h.muerto.x, z = h.vivo ? h.z : h.muerto.z, d2 = (x - cx) ** 2 + (z - cz) ** 2;
      if (h !== oculta && d2 < lejosCam * lejosCam) continue;   /* el que tiene la cámara dentro no se pinta (no se ve desde dentro de nadie) */
      if (!ver(x, z)) continue;
      lista.push([d2, h, x, z]);
    }
    lista.sort((p, q) => p[0] - q[0]); const usados = { a: [0, 0, 0, 0], b: [0, 0, 0, 0] };
    for (const [d2, h, x, z] of lista) {
      const d = Math.sqrt(d2); let n = usados[h.bando][0] < CERCA.n && d < CERCA.d[0] ? 0 : d < CERCA.d[1] ? 1 : d < CERCA.d[2] ? 2 : 3;
      const t = T[h.bando][n], i = t.sig(); if (i < 0) continue; usados[h.bando][n]++;
      if (!vis.has(h.id)) vis.set(h.id, { paso: 0, reposo: 0, sem: h.semilla, cat: null, f: 0, desde: -9, f0: 0 });
      const V = vis.get(h.id), r = filaDe(h, t, ahora, null, dt);
      if (V.cat !== null && r.cat !== V.cat) { V.f0 = V.f; V.desde = ahora; }
      V.cat = r.cat; V.f = r.f;
      const giro = h.vivo ? Math.PI - h.yaw : Math.atan2(-h.muerto.dx, -h.muerto.dz);
      P.set(x, H ? H(x, z) : 0, z); Q.setFromAxisAngle(Y, giro); const tl = 0.97 + 0.06 * h.semilla; E.set(tl, tl, tl); M4.compose(P, Q, E); t.matriz(i, M4.elements);
      const rv = k => { const v = Math.sin(h.semilla * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }; t.vars(i, [rv(1), rv(2), rv(3), rv(4)]);
      const mu = r.clip ? t.muestra(r.clip, r.tc != null ? r.tc : 0) : 5;
      const w = (ahora - V.desde) / MEZCLA, cu = t.malla.geometry.attributes.aCuadro, ma = t.malla.geometry.attributes.aMuestra;
      if (w < 1 && r.cat !== 'morir') cu.setXYZ(i, Math.round(V.f0), Math.round(r.f), ss(w));
      else { const a = Math.floor(r.f), bb = Math.min(a + 1, Math.ceil(r.f)); cu.setXYZ(i, a, bb, r.f - a); }
      cu.needsUpdate = true; ma.setX(i, mu); ma.needsUpdate = true;
      if (resalta && resalta.h === h) { const ts = SIL[h.bando], k = ts.sig(); ts.matriz(k, M4.elements); ts.vars(k, [rv(1), rv(2), rv(3), rv(4)]); const c2 = ts.malla.geometry.attributes.aCuadro; c2.setXYZ(k, cu.getX(i), cu.getY(i), cu.getZ(i)); c2.needsUpdate = true; ts.malla.geometry.attributes.aMuestra.setX(k, mu); ts.malla.geometry.attributes.aMuestra.needsUpdate = true; }
    }
    for (const b of ['a', 'b']) SIL[b].malla.visible = SIL[b].malla.count > 0;
    for (const b of ['a', 'b']) for (const t of T[b]) t.malla.visible = t.malla.count > 0;
  }
  /* resalta(h, color) o resalta(null): el hombre con silueta este cuadro */
  const ponResalta = (h, color) => { resalta = h ? { h } : null; if (h) uSil.value.set(color); };
  return { pinta, resalta: ponResalta, T, S, mallas: () => [...T.a, ...T.b].map(t => t.malla), zancada: sa.zw };
}
