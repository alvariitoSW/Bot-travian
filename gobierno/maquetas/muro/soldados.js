/* AQVILA · OB-P1 · Los hoplitas del muro, de cerca. Envuelve js/gfx/soldado.js (no lo cambia) y le añade lo que el muro necesita:
   · MOVIMIENTOS DE CAPTURA REAL (D8, D9): assets/soldados/movimientos_ob_36.bin y movimientos_ob.json, sacados de la base de captura de
     movimiento de Carnegie Mellon (CMU) con tools/mocap_cmu.py. Cadera, tronco, peso y piernas son los del actor; el aspis va en el brazo
     izquierdo y la lanza en la mano derecha (puestos al hornear). Quieto en guardia, andar, empujar, lanzada, cubrirse, encajar, quedar
     abierto, caer (tres) y huir. Los dedos (el archivo trae 36 huesos) se cuelgan aquí de cada muñeca, cerrados como en el modelo.
   · NIVEL POR DISTANCIA: los más cercanos a la cámara, el soldado fino ('' = 74 huesos, ~14 000 triángulos); luego '_lejos', '_muylejos', '_fondo'.
   · PIES ATADOS A LA ZANCADA: la fase de andar, empujar y huir avanza lo que anda el hombre (zancada medida al hornear), no el reloj.
   · SIN SALTOS: al cambiar de movimiento, el de antes SIGUE andando mientras se funde con el nuevo (tres filas de huesos: aCuadro + aMez).
   · CADA HOMBRE, EL SUYO: otra toma, otro ritmo y otro punto del ciclo; la cabeza mira a los lados por su cuenta (aGesto; desde v10d, aMez.zw); talla y giro propios.
   Arte: cuerpo de MakeHuman (CC0), equipo hecho por código; movimientos de CMU (libres). Licencias en assets/soldados/LICENSE.txt. */
import { THREE } from '../../../js/gfx/models.js';
import { cargarSoldado, tropa, PUEBLOS, gama } from '../../../js/gfx/soldado.js';
import { DUELO } from '../../../js/batalla/duelo.js';
import { crearCapa } from '../../../js/gfx/capa.js';
import { agarres, cierraMalla, adelantaLanza, brazoEnAspis } from '../../../js/gfx/manos.js';
import { hazYelmo, puntosCabeza, viejos, crearYelmos } from '../../../js/gfx/yelmo.js';
import { crearLanzas, formaCaida } from './lanzas.js';

const ss = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const REMAP_A = 2.5;   /* v10c3 · CA12: cuánto se re-muestrea el ciclo de empujar (0 = nada) */
const SOLD = new URL('../../../assets/soldados/', import.meta.url).href;
/* matrices 3×4 por filas (12 números), como las de la textura de huesos */
const mul = (A, B) => { const o = new Array(12); for (let r = 0; r < 3; r++) { const a = A[r * 4], b = A[r * 4 + 1], c = A[r * 4 + 2]; o[r * 4] = a * B[0] + b * B[4] + c * B[8]; o[r * 4 + 1] = a * B[1] + b * B[5] + c * B[9]; o[r * 4 + 2] = a * B[2] + b * B[6] + c * B[10]; o[r * 4 + 3] = a * B[3] + b * B[7] + c * B[11] + A[r * 4 + 3]; } return o; };
const inv = A => { const o = [A[0], A[4], A[8], 0, A[1], A[5], A[9], 0, A[2], A[6], A[10], 0]; for (let r = 0; r < 3; r++) o[r * 4 + 3] = -(o[r * 4] * A[3] + o[r * 4 + 1] * A[7] + o[r * 4 + 2] * A[11]); return o; };

/* los movimientos de captura: { clips, T (Float32, cuadros × 36 × 12), huesos } */
async function cargarMovimientos() {
  const j = await (await fetch(SOLD + 'movimientos_ob.json')).json(), buf = await (await fetch(SOLD + j.anim + '.bin')).arrayBuffer();
  const c = new Uint16Array(buf), T = new Float32Array(c.length), h2f = THREE.DataUtils.fromHalfFloat; for (let i = 0; i < T.length; i++) T[i] = h2f(c[i]);
  if (T.length !== j.cuadros * j.huesos * 12) throw new Error('movimientos_ob: tamaño');
  /* v10c3 · CA12: el ciclo de empujar (empujeA; de él salen estocaM, inclM y estoca2M) da su paso de golpe al final (hasta 9 cm de pie por cuadro,
     cuadros 55–62). Se re-muestrea su tiempo: cada tramo dura en proporción a lo que corren los pies (suavizado), elevado a REMAP_A; el paso va más
     lento y lo quieto algo más rápido. El ciclo dura los mismos cuadros y sigue cerrando (primero y último no cambian). Antes de sintetizar: lo ven
     igual el sombreador, HO.cuerpo y la IK */
  for (const [k, A] of [['empujeA', REMAP_A]]) { const c = j.clips[k]; if (!c || !c.bucle || !(A > 0)) continue;
    const NB = j.huesos, n1 = c.n - 1, pos = (f, b) => { const o = ((c.ini + f) * NB + b) * 12; return [T[o + 3], T[o + 7], T[o + 11]]; }, v = [];
    for (let f = 0; f < n1; f++) { let m = 0; for (const b of [5, 6, 11, 12]) { const a = pos(f, b), z = pos(f + 1, b); m = Math.max(m, Math.hypot(a[0] - z[0], a[1] - z[1], a[2] - z[2])); } v.push(m); }
    const cm = v.reduce((a, b) => a + b) / n1, w = v.map((x, i) => ((v[(i - 1 + n1) % n1] + 2 * x + v[(i + 1) % n1]) / 4 + cm) ** A), W = [0]; for (const x of w) W.push(W[W.length - 1] + x);
    const T0 = T.slice((c.ini) * NB * 12, (c.ini + c.n) * NB * 12);
    for (let q = 1; q < n1; q++) { const tg = q / n1 * W[n1]; let i = 0; while (i < n1 - 1 && W[i + 1] < tg) i++; const fr = (tg - W[i]) / w[i];
      for (let r = 0; r < NB * 12; r++) T[(c.ini + q) * NB * 12 + r] = T0[i * NB * 12 + r] * (1 - fr) + T0[(i + 1) * NB * 12 + r] * fr; } }
  return { j, T, clips: j.clips };
}
/* OB-P1v8 · POSTURAS NUEVAS DEL CHOQUE, hechas aquí con los huesos de la captura (sin arte de fuera):
   · «estoca»: el cuerpo del que empuja (o anda) con el BRAZO DE LA LANZADA ARMADA por encima del hombro (Exequias, BM B210; Olpe Chigi): el brazo
     se pasa de un movimiento al otro respecto al pecho (spine01). Las dos primeras filas, un abanico de puntas hacia el enemigo.
   · «incl»: el que empuja en la 3.ª y 4.ª fila con la lanza INCLINADA hacia delante (unos 60°): se gira la muñeca sobre el puño.
   · los que empujan van AGACHADOS tras el escudo: el tronco se inclina hacia delante sobre la cadera (Tirteo fr. 11: «hombro contra escudo»).
   Lado del modelo: +z es su frente, +y arriba, +x su izquierda (como lo coloca pinta): lat < 0 abre la punta a su derecha. Matrices 3×4 por filas, como la tabla. */
const ap3 = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + M[3], M[4] * p[0] + M[5] * p[1] + M[6] * p[2] + M[7], M[8] * p[0] + M[9] * p[1] + M[10] * p[2] + M[11]];
function giroEje(ax, a) { const l = Math.hypot(...ax) || 1, [x, y, z] = ax.map(v => v / l), c = Math.cos(a), s = Math.sin(a), t = 1 - c;
  return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c]; }
const sobre = (R, g) => { const o = []; for (let r = 0; r < 3; r++) o.push(R[r * 3], R[r * 3 + 1], R[r * 3 + 2], g[r] - (R[r * 3] * g[0] + R[r * 3 + 1] * g[1] + R[r * 3 + 2] * g[2])); return o; };
const de2 = (u, v) => { const ax = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], s = Math.hypot(...ax), c = u[0] * v[0] + u[1] * v[1] + u[2] * v[2]; return s < 1e-6 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : giroEje(ax, Math.atan2(s, c)); };
export const POSTURAS = {
  /* 1.ª fila trabada: armada por encima del hombro, la punta algo alta (pasa por encima del aspis rival: Tirteo fr. 11) y hacia
     su derecha, para que el regatón salga por su izquierda, lejos del de la 2.ª fila (corrido a la derecha) */
  estocaQ: { base: 'empujeQA', brazo: 'lanzada1', inclina: 6, elev: 10, lat: -0.2 }, estocaM: { base: 'empujeA', brazo: 'lanzada1', inclina: 6, elev: 10, lat: -0.2 },
  /* 2.ª fila trabada: también por encima del hombro; el motor la corre medio hombre a la derecha y su lanza pasa entre los dos de delante
     (v8b: lat +0,15, la punta hacia el hueco y no hacia el de delante de su columna) */
  estoca2Q: { base: 'empujeQA', brazo: 'lanzada1', inclina: 8, elev: 5, lat: 0.15 }, estoca2M: { base: 'empujeA', brazo: 'lanzada1', inclina: 8, elev: 5, lat: 0.15 },
  /* las dos al acercarse (a unos 6 m): bajadas, casi paralelas */
  estocaW: { base: 'andarA', brazo: 'lanzada1', inclina: 4, elev: -2, lat: 0 },
  inclQ: { base: 'empujeQA', inclina: 12, elev: 60, lat: 0 }, inclM: { base: 'empujeA', inclina: 10, elev: 60, lat: 0 },
  /* v9 · ABIERTO (le has parado el golpe): se lee por el cuerpo y no por un color. Trastabilla medio paso atrás, el brazo del aspis se le va
     hacia fuera y abajo (el pecho queda al descubierto), el tronco gira hacia su izquierda y se echa atrás. abre = [hacia fuera, hacia abajo] en grados,
     gira = el tronco sobre la cadera, atras = m del medio paso; todo entra en los primeros «rampa» cuadros del clip */
  abiertoX: { base: 'abierto', abre: [42, 16], gira: 22, inclina: -15, atras: 0.3, rampa: 9 }   /* v10f: el aspis se le va de canto hacia fuera pero SIGUE en su mano (con 58° abajo quedaba plano y no se leía) */ };
function sintetiza(MOV, asta, nombres) {
  const C = MOV.clips, NB = 36, T0 = MOV.T, F = MOV.j.cuadros, iH = n => nombres.indexOf(n);
  const brazo = ['clavicle.R', 'shoulder01.R', 'upperarm01.R', 'upperarm02.R', 'lowerarm01.R', 'lowerarm02.R', 'wrist.R'].map(iH), pecho = iH('spine01'), wr = iH('wrist.R'), cad = iH('spine05');
  const brazoI = ['upperarm01.L', 'upperarm02.L', 'lowerarm01.L', 'lowerarm02.L', 'wrist.L'].map(iH).filter(i => i >= 0), hI = iH('upperarm01.L'), HOMBRO = [0.19, 1.4, 0], G = Math.PI / 180;
  const arriba = nombres.map((n, i) => /^(root|pelvis|upperleg|lowerleg|foot)/.test(n) ? -1 : i).filter(i => i >= 0);
  const mano = [0, 1, 2].map(q => asta.regaton[q] + (asta.punta[q] - asta.regaton[q]) * 0.29);
  const fila = (f, h) => Array.from(T0.subarray((f * NB + h) * 12, (f * NB + h) * 12 + 12));
  const nuevos = []; let n = F;
  for (const [k, P] of Object.entries(POSTURAS)) {
    const b = C[P.base], fb = P.brazo ? C[P.brazo].ini + Math.round(C[P.brazo].arma * C[P.brazo].fps) : -1;
    for (let f = 0; f < b.n; f++) {
      const M = []; for (let h = 0; h < NB; h++) M.push(fila(b.ini + f, h));
      if (fb >= 0) { const K = mul(M[pecho], inv(fila(fb, pecho))); for (const h of brazo) M[h] = mul(K, fila(fb, h)); }
      const e = P.rampa ? ss(f / P.rampa) : 1;
      if (P.abre && hI >= 0) { const piv = ap3(M[hI], HOMBRO), R = mul(sobre(giroEje([0, 1, 0], P.abre[0] * e * G), piv), sobre(giroEje([1, 0, 0], P.abre[1] * e * G), piv)); for (const h of brazoI) M[h] = mul(R, M[h]); }
      if (P.gira) { const piv = ap3(M[cad], [0, 0.98, 0]), R = sobre(giroEje([0, 1, 0], P.gira * e * G), piv); for (const h of arriba) M[h] = mul(R, M[h]); }
      if (P.inclina) { const piv = ap3(M[cad], [0, 0.98, 0]), R = sobre(giroEje([1, 0, 0], P.inclina * e * Math.PI / 180), piv); for (const h of arriba) M[h] = mul(R, M[h]); }
      if (P.atras) for (let h = 0; h < NB; h++) M[h][11] -= P.atras * e;
      if (P.elev != null) { const pu = ap3(M[wr], asta.punta), re = ap3(M[wr], asta.regaton), u = pu.map((v, q) => v - re[q]), lu = Math.hypot(...u), e = P.elev * Math.PI / 180;
        const obj = [P.lat || 0, Math.sin(e), Math.cos(e)], lo = Math.hypot(...obj);
        M[wr] = mul(sobre(de2(u.map(v => v / lu), obj.map(v => v / lo)), ap3(M[wr], mano)), M[wr]); }
      nuevos.push(M);
    }
    C[k] = Object.assign({}, b, { ini: n, nombre: k }); n += b.n;
  }
  const T = new Float32Array(n * NB * 12); T.set(T0);
  nuevos.forEach((M, i) => M.forEach((m, h) => T.set(m, ((F + i) * NB + h) * 12)));
  MOV.T = T; MOV.j = Object.assign({}, MOV.j, { cuadros: n });
}
/* la tabla de un nivel con los movimientos de captura. En el nivel fino (74 huesos) cada dedo sigue a su muñeca con el puño cerrado del modelo */
function hazTabla(nv, MOV, huesos36, AG) {
  const j = nv.j, nb = j.huesos.length, N = MOV.j.cuadros, T = new Float32Array(N * nb * 12), h2f = THREE.DataUtils.fromHalfFloat;
  const de = j.huesos.map(n => huesos36.indexOf(n));
  /* el puño cerrado: K = (muñeca)⁻¹ · dedo, en un cuadro del modelo (la guardia: mano cerrada en el asta) */
  const f0 = (j.clips.guardia || j.clips.quieto).ini, fila0 = h => { const o = new Array(12), b = (f0 * nb + h) * 12; for (let k = 0; k < 12; k++) o[k] = h2f(nv.crudo[b + k]); return o; };
  const K = j.huesos.map((n, h) => { if (de[h] >= 0) return null; const w = j.huesos.indexOf('wrist.' + n.slice(-1)); return { w: huesos36.indexOf('wrist.' + n.slice(-1)), K: AG && AG.K.has(h) ? AG.K.get(h) : mul(inv(fila0(w)), fila0(h)) }; });   /* vuelta 6: las falanges, con el agarre calculado (manos.js) */
  for (let f = 0; f < N; f++) for (let h = 0; h < nb; h++) {
    const d = (f * nb + h) * 12;
    if (de[h] >= 0) { const s = (f * 36 + de[h]) * 12; for (let k = 0; k < 12; k++) T[d + k] = MOV.T[s + k]; }
    else { const s = (f * 36 + K[h].w) * 12, m = mul(MOV.T.subarray(s, s + 12), K[h].K); for (let k = 0; k < 12; k++) T[d + k] = m[k]; }
  }
  const tex = new THREE.DataTexture(T, nb * 3, N, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
  return { T, tex, total: N };
}
/* LAS CARAS (vuelta 5). De cerca el rival era una pared de caras rosadas iguales. Ahora, sin arte de fuera (cuentas sobre la malla de MakeHuman):
   · seis de cada diez llevan yelmo CORINTIO: la cara se pinta de bronce menos los ojos y la raja de la boca (Heródoto 4.180; los vasos);
   · los demás, cara abierta con la SOMBRA del casco sobre la frente y los ojos, y barba casi todos;
   · la piel es mate (sin brillo de plástico) y va de trigueña a muy morena. vCara = sitio del punto en la cabeza en reposo (m) y su peso. */
const CARA_CAB = 'varying vec4 vCara; varying vec4 vRep; varying float vFila; varying float vYelmo; uniform float uMasa; float obPiel = 0.0; float obBronce = 0.0; float obVol = 1.0; float obSk = 0.0;\n';
const CARA = `{ vec4 mk2 = uHayMasc > 0.5 ? texture2D(uMasc, vMapUv) : vec4(0.0); float piel2 = mk2.g * (1.0 - smoothstep(0.2, 0.6, mk2.r)) * (1.0 - smoothstep(0.2, 0.6, mk2.b)); obPiel = piel2;
    float enCara = smoothstep(0.5, 0.9, vCara.w) * smoothstep(0.035, 0.06, vCara.z) * step(vCara.y, 0.135), ax = abs(vCara.x);
    float corintio = step(fract(vVar.w * 5.3 + vVar.y * 3.1), 0.8) * (1.0 - vYelmo);   /* v10d: quien lleva el corintio de verdad (yelmo.js) ya no lleva la cara pintada */
    float ojo = (1.0 - smoothstep(0.011, 0.017, abs(vCara.y - 0.086))) * smoothstep(0.006, 0.012, ax) * (1.0 - smoothstep(0.046, 0.054, ax));
    float raja = (1.0 - smoothstep(0.010, 0.015, ax)) * (1.0 - smoothstep(0.040, 0.050, vCara.y));
    float bronce = enCara * corintio * piel2 * (1.0 - max(ojo, raja)); obBronce = bronce;
    float rb = ruido(vObj * 23.0 + vVar.z * 9.0); vec3 metal = vec3(0.62, 0.43, 0.20) * (0.72 + 0.5 * rb) * (0.75 + 0.45 * smoothstep(-0.03, 0.13, vCara.y));
    diffuseColor.rgb = mix(diffuseColor.rgb, metal, bronce);
    /* lo que asoma por los huecos del corintio, en sombra; la cara abierta, con la sombra del casco de la frente a la nariz */
    float sombra = enCara * piel2 * mix(0.25 + 0.55 * smoothstep(0.02, 0.10, vCara.y), 0.72, corintio * max(ojo, raja));
    diffuseColor.rgb *= 1.0 - sombra * (1.0 - bronce);
    /* v10d · CA13: bajo el corintio de verdad, lo que asoma por los ojos y la raja (cara, ojos, barba) va en sombra honda */
    /* v10f · la cara bajo el yelmo (examen OB-P1x: «cara vacía»): piel en sombra media, cuencas y ojos oscuros con un brillo, y barba (de cada hombre) bajo la raja */
    { float bajo = vYelmo * smoothstep(0.5, 0.9, vCara.w) * smoothstep(0.02, 0.05, vCara.z) * step(vCara.y, 0.15);
      float cuenca = (1.0 - smoothstep(0.016, 0.026, abs(vCara.y - 0.086))) * smoothstep(0.004, 0.010, ax) * (1.0 - smoothstep(0.048, 0.058, ax));
      float pupila = (1.0 - smoothstep(0.006, 0.010, abs(vCara.y - 0.084))) * (1.0 - smoothstep(0.007, 0.012, abs(ax - 0.031)));
      float barba = (1.0 - smoothstep(0.040, 0.056, vCara.y)) * (1.0 - smoothstep(0.004, 0.010, abs(ax - 0.0) - 0.05)) * step(0.15, fract(vVar.x * 4.3 + vVar.w * 1.7));
      vec3 cb = mix(vec3(0.07, 0.05, 0.035), vec3(0.20, 0.13, 0.08), fract(vVar.z * 6.1)) * (0.7 + 0.6 * ruido(vec3(vCara.x * 900.0, vCara.y * 260.0, vVar.y * 9.0)));
      vec3 f = diffuseColor.rgb * 0.55 * (1.0 - 0.55 * cuenca);
      f = mix(f, cb, barba * piel2); f = mix(f, vec3(0.025, 0.02, 0.018), pupila * 0.9);
      diffuseColor.rgb = mix(diffuseColor.rgb, f, bajo); }
    /* vuelta 6 · MÁS BRONCE Y HOMBRES DISTINTOS (sin arte de fuera; panoplias mezcladas: Snodgrass 1967, cap. 3; Jarva, Archaiologia on Archaic Greek Body Armour, 1995):
       · cuatro de cada diez llevan CORAZA DE BRONCE (de campana) en vez de lino: el torso se pinta de metal, con el reborde de la cintura y la raya del pecho;
       · la cimera cambia: uno de cada cuatro no lleva, y las hay blancas y negras además de las del color del bando */
    float s6 = fract(vVar.x * 7.7 + vVar.z * 3.3), propio = step(vRep.w, 0.5) * (1.0 - piel2);
    float torso = propio * smoothstep(1.015, 1.035, vRep.y) * (1.0 - smoothstep(1.39, 1.41, vRep.y)) * (1.0 - smoothstep(0.25, 0.275, abs(vRep.x))) * max(step(s6, 0.36), 1.0 - step(0.5, vFila));   /* CERCA-2: la 1.ª fila, toda con coraza */
    float rb2 = ruido(vObj * 17.0 + vVar.y * 5.0), surco = 1.0 - 0.35 * (1.0 - smoothstep(0.0, 0.012, abs(vRep.x))) * step(0.0, vRep.z) - 0.3 * (1.0 - smoothstep(0.0, 0.02, abs(vRep.y - 1.05))) - 0.22 * (1.0 - smoothstep(0.0, 0.015, abs(vRep.y - 1.27))) * step(0.0, vRep.z) * smoothstep(0.02, 0.06, abs(vRep.x));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.56, 0.38, 0.17) * (0.70 + 0.5 * rb2) * surco * (0.8 + 0.5 * smoothstep(1.0, 1.45, vRep.y)), torso); obBronce = max(obBronce, torso);
    float cim = propio * smoothstep(1.795, 1.80, vRep.y) * (1.0 - smoothstep(0.03, 0.04, abs(vRep.x))), s7 = fract(vVar.w * 3.7 + vVar.x * 9.1);
    if (cim > 0.5 && s7 < 0.24) discard;
    diffuseColor.rgb = mix(diffuseColor.rgb, s7 < 0.5 ? vec3(0.86, 0.82, 0.72) * (0.6 + 0.5 * rb2) : vec3(0.07, 0.06, 0.06), cim * step(0.24, s7) * step(s7, 0.62));
    /* v9c · PIEL CURTIDA, CON VOLUMEN, Y GREBAS (examen OBP1d: «detrás, brazos y piernas lisos y anaranjados»). Sin arte de fuera:
       · la piel pierde naranja y saturación (curtida, mediterránea); en el nivel fino, a medias, para no cambiar al de delante;
       · volumen: más oscura abajo (por la altura en reposo, vRep.y) y en los cantos (por la normal, al final del sombreador);
       · grebas (cnémides) de bronce en las espinillas, de 0,12 a 0,46 m del cuerpo en reposo: el hoplita las llevaba (Snodgrass 1967, cap. 3) */
    { float pk = obPiel * (1.0 - obBronce), lp = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
      /* v10f (examen OB-P1x: «brazos rosados lisos»): curtida en los dos niveles, menos rojo y azul (pardo, no rosa), y cada hombre su tono */
      vec3 curt = mix(vec3(lp), diffuseColor.rgb, 0.42) * vec3(0.86, 0.68, 0.50) * (0.72 + 0.22 * fract(vVar.y * 3.7 + vVar.x * 1.3));   /* CERCA-2: más parda y más oscura (a contraluz salía melocotón) */
      diffuseColor.rgb = mix(diffuseColor.rgb, curt, pk);
      /* polvo y mugre: piernas (más abajo, más) y antebrazos/manos (lejos del eje en reposo); manchas por ruido, cuánto, de cada hombre */
      float pierna = 1.0 - smoothstep(0.55, 0.95, vRep.y), brazo = smoothstep(0.21, 0.27, abs(vRep.x)) * (1.0 - smoothstep(1.25, 1.35, vRep.y));
      float rp = ruido(vObj * 9.0 + vVar.z * 17.0), rm = ruido(vObj * 31.0 + vVar.x * 5.0);
      float polvo = pk * max(pierna * (0.55 + 0.45 * (1.0 - smoothstep(0.0, 0.5, vRep.y))), brazo * 0.7) * (0.30 + 0.55 * vVar.z) * smoothstep(0.25, 0.75, rp);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.50, 0.43, 0.33) * (0.85 + 0.3 * rm), polvo);
      diffuseColor.rgb *= 1.0 - pk * 0.22 * smoothstep(0.55, 0.9, rm) * (0.4 + vVar.w);
      float greba = obPiel * smoothstep(0.10, 0.14, vRep.y) * (1.0 - smoothstep(0.42, 0.47, vRep.y)) * step(vRep.w, 0.5);
      vec3 bz = vec3(0.72, 0.51, 0.25) * (0.70 + 0.5 * rb2) * (0.78 + 0.45 * smoothstep(0.12, 0.45, vRep.y));
      diffuseColor.rgb = mix(diffuseColor.rgb, bz, greba); obBronce = max(obBronce, greba);
      obSk = pk * (1.0 - greba); obVol = 0.50 + 0.50 * smoothstep(0.05, 1.35, vRep.y); }
    /* las filas de detrás van a la sombra de los de delante (sol bajo): el cuerpo se oscurece de los hombros para abajo y arriba quedan, al sol, yelmos, cimeras y lanzas */
    diffuseColor.rgb *= mix(1.0, mix(1.0 - 0.5 * min(vFila, 2.0) * 0.5, 1.0, smoothstep(1.05, 1.6, vObj.y)), step(0.5, vFila) * uMasa); }`;
/* el material del nivel: lee la tabla de captura, funde una tercera fila (el movimiento de antes) y gira la cabeza de cada hombre.
   userData.huesos lo lee la medida de choques (bloque/fisica.js) */
/* CERCA-2 · CA32: en la piel (obSk) el filo es estrecho, flojo y sin color; un rebote pardo desde el suelo; y la piel nunca pasa de pardo
   (rojo ≤ 1,3× verde, azul ≤ 0,8× verde): a contraluz ya no sale rosa. En el bronce el tope del filo depende de su tono (no todos el mismo oro).
   El tope del filo lleva el color de lo que toca: el lino rojo de Argos ya no se aclara a rosa */
/* v10b · CONTRALUZ: con el sol detrás del hombre (frente a la cámara), su canto se enciende con la luz del sol: filo de oro en cascos (más en
   el bronce), hombros y bordes de escudo. directionalLights[0] es el sol de la escena (la primera luz direccional que se añade) */
const RIM_SOL = '#if NUM_DIR_LIGHTS > 0\n{ vec3 vv = normalize(vViewPosition), Ls = directionalLights[0].direction; float tr = pow(saturate(dot(-vv, Ls)), 1.3), fr = pow(1.0 - saturate(dot(normal, vv)), 2.2 + 3.5 * obSk);\n  vec3 rim = directionalLights[0].color * fr * tr * smoothstep(-0.45, 0.25, dot(normal, Ls)) * (0.9 + 1.6 * obBronce) * (1.0 - 0.8 * obSk);\n  rim = mix(rim, vec3(dot(rim, vec3(0.3, 0.59, 0.11))) * vec3(1.0, 0.88, 0.72), 0.7 * obSk);\n  outgoingLight = min(outgoingLight, diffuseColor.rgb * 1.3 + 0.03) + min(rim, diffuseColor.rgb * 0.7 + 0.22 * (1.0 - 0.8 * obSk) * (1.0 - 0.35 * obBronce) * mix(vec3(1.0), diffuseColor.rgb / max(max(diffuseColor.r, diffuseColor.g), max(diffuseColor.b, 0.05)), 0.75));\n  vec3 arribaV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); outgoingLight += obSk * diffuseColor.rgb * vec3(0.16, 0.11, 0.06) * saturate(0.5 - 0.5 * dot(normal, arribaV));\n  outgoingLight.r = mix(outgoingLight.r, min(outgoingLight.r, outgoingLight.g * 1.36 + 0.01), obSk); outgoingLight.b = mix(outgoingLight.b, min(outgoingLight.b, outgoingLight.g * 0.70), obSk); }   /* v10b-2: a contraluz nada se quema: base ≤ 1,3× su color y el filo con tope */\n#endif\n';
const U_MASA = { value: 1 };   /* cuánta sombra llevan las filas de detrás (1 a pie; 0 desde arriba, donde manda el color de cada bando) */
/* v10c2 · CA12: LA IK DE LAS PIERNAS EN LA GPU. Sin atributos nuevos (el sombreador ya va en 16, el tope de WebGL): una textura de datos por tropa
   (niveles 0 y 1), una fila por instancia (gl_InstanceID) con seis matrices 3×4 de corrección (muslo, espinilla y pie de cada lado, en el espacio
   del modelo). Al hueso de la tabla se le antepone su corrección: muslo = upperleg01/02, espinilla = lowerleg01/02, pie = foot. Sin IK, identidad */
/* VIVA-3 · LA VIDA (vida.js): la fila lleva además dos matrices más (texels 18–23): el tronco (columna y todo lo de arriba: brazos, cuello, cabeza;
   giro sobre la cintura, así que las piernas no cambian) y el tronco por el brazo del escudo (del hombro izquierdo a los dedos). FIN = último
   hueso del brazo izquierdo en la tabla de ese nivel (43 en el fino, 24 en el medio) */
const IK_GLSL = (FIN) => `uniform sampler2D uIK;
mat4 corrIK(int x) { vec4 a = texelFetch(uIK, ivec2(x, gl_InstanceID), 0), b = texelFetch(uIK, ivec2(x + 1, gl_InstanceID), 0), c = texelFetch(uIK, ivec2(x + 2, gl_InstanceID), 0);
  return mat4(vec4(a.x, b.x, c.x, 0.0), vec4(a.y, b.y, c.y, 0.0), vec4(a.z, b.z, c.z, 0.0), vec4(a.w, b.w, c.w, 1.0)); }
mat4 huesoIK(float h, int f) {
  mat4 m = hueso(h, f);
  int ih = int(h + 0.5);
  if (ih >= 14) {
    m = corrIK(ih >= 19 && ih <= ${FIN} ? 21 : 18) * m;
  } else if (ih >= 2 && ih <= 12 && ih != 7) {
    int s = ih < 7 ? (ih < 4 ? 0 : ih < 6 ? 1 : 2) : (ih < 10 ? 3 : ih < 12 ? 4 : 5);
    m = corrIK(s * 3) * m;
  }
  return m;
}
`;
function texIK(cap) { const d = new Float32Array(cap * 24 * 4), tex = new THREE.DataTexture(d, 24, cap, THREE.RGBAFormat, THREE.FloatType); tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false;
  const fila = (i, C) => { const o = i * 96; if (!C) { for (let s = 0; s < 6; s++) d.set(ID12, o + s * 12); } else d.set(C, o); tex.needsUpdate = true; };
  /* VIVA-3: tronco y brazo del escudo (24 números) o null (identidad) */
  const arriba = (i, A) => { const o = i * 96 + 72; if (!A) { d.set(ID12, o); d.set(ID12, o + 12); } else d.set(A, o); tex.needsUpdate = true; };
  return { tex, fila, arriba, limpia: () => { for (let i = 0; i < cap; i++) { fila(i, null); arriba(i, null); } } }; }
const LANZA_VIDA = false;   /* VIVA-3: la lanza medida (lanzaDe) no sigue al tronco: si la sigue, el reparto de sitio (aparta) mueve a los hombres y salta el paso */
const ID12 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
function conHuesos(mat, tex, nivel = 0, ik = null) {
  const m = mat.clone(), ob = mat.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { ob(sh, r); sh.uniforms.uHuesos = { value: tex }; sh.uniforms.uMasa = U_MASA;
    sh.vertexShader = 'attribute vec4 aMez; attribute float aFila; attribute float aViejo; varying vec4 vCara; varying vec4 vRep; varying float vFila; varying float vYelmo;\n' + sh.vertexShader
      /* v10d · CA13: a quien lleva el corintio nuevo (aFila ≥ 100) se le pliega el yelmo viejo del modelo (aViejo) dentro de la cabeza: no hay dos yelmos */
      .replace('vVar = aVar; vObj = transformed;', 'vYelmo = step(50.0, aFila); if (vYelmo > 0.5 && aViejo > 0.5) transformed = (sk * vec4(uCab.xyz, 1.0)).xyz; vVar = aVar; vObj = transformed;')
      .replace('sk = sk * (1.0 - aCuadro.z) + s2 * aCuadro.z; }', 'sk = sk * (1.0 - aCuadro.z) + s2 * aCuadro.z; }\n  if (aMez.y > 0.001) sk = sk * (1.0 - aMez.y) + piel(int(aMez.x + 0.5)) * aMez.y;')
      .replace('float gira = ', '{ float gy = aMez.z * wc, gx = aMez.w * wc, cy = cos(gy), sy = sin(gy), cx = cos(gx), sx = sin(gx); vec3 q = pcab - uCab.xyz; q = vec3(q.x, q.y * cx - q.z * sx, q.y * sx + q.z * cx); q = vec3(q.x * cy + q.z * sy, q.y, q.z * cy - q.x * sy); pcab = uCab.xyz + q; }\n  vCara = vec4(position - uCab.xyz, wc); vRep = vec4(position, aSet); vFila = aFila - 100.0 * step(50.0, aFila);\n  float gira = ');
    sh.fragmentShader = 'const float obNiv = ' + (nivel | 0) + '.0;\n' + CARA_CAB + sh.fragmentShader.replace('{ float alto = vObj.y;', CARA + '\n  { float alto = vObj.y;').replace('smoothstep(0.25, 0.95, h2) * 0.75', 'smoothstep(0.02, 0.45, h2) * 0.95')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = mix(mix(roughnessFactor, 0.94, obPiel), 0.46, obBronce);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n  metalnessFactor = mix(mix(metalnessFactor, 0.0, obPiel), 0.92, obBronce);');
    if (ik) { sh.uniforms.uIK = { value: ik }; const i0 = sh.vertexShader.indexOf('mat4 piel(int f) {'), i1 = sh.vertexShader.indexOf('\n', i0);
      sh.vertexShader = sh.vertexShader.slice(0, i0) + IK_GLSL(nivel === 0 ? 43 : 24) + sh.vertexShader.slice(i0, i1).replace(/hueso\(aSkinI/g, 'huesoIK(aSkinI') + sh.vertexShader.slice(i1); }
    /* luz de borde (el sol bajo de la tarde recorta a cada hombre): un filo cálido donde la figura se vuelve canto */
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', '{ float ed = pow(1.0 - saturate(abs(dot(normal, normalize(vViewPosition)))), 1.5); outgoingLight *= mix(1.0, obVol * (1.0 - 0.45 * ed) * (0.62 + 0.38 * saturate(normal.y * 0.7 + 0.55)), obSk); }\n{ float fb = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0); outgoingLight += vec3(1.0, 0.80, 0.56) * fb * 0.30 * (1.0 - 0.5 * obSk) * (0.35 + 0.65 * saturate(normal.y * 0.5 + 0.6)); }\n' + RIM_SOL + '#include <opaque_fragment>'); };
  const k0 = mat.customProgramCacheKey; m.customProgramCacheKey = () => k0() + '-ob-captura10d-' + (nivel | 0) + (ik ? '-ik' : ''); m.userData.huesos = tex.image.data; return m;
}

export const COLORES = { a: '#2f5fb0', b: '#a8392a' };
/* piel de trigueña a muy morena (el sol del Peloponeso), pelo y barba oscuros: que no haya dos caras iguales ni rosadas */
const GRIEGO = Object.assign({}, PUEBLOS.griego, { piel: [[0.80, 0.63, 0.48], [0.46, 0.32, 0.23]], pelo: [[0.22, 0.19, 0.17], [0.80, 0.62, 0.48]], barba: [0.06, 0.045, 0.035] });
/* la túnica de lino del hoplita es blanca en la textura (la máscara de equipo solo tiñe escudo y mangas): para que tu muro se lea azul desde
   arriba, se tiñe lo claro y poco saturado de tu bando (como bloque/escena.js azulea, FU3b). La piel, el bronce y el cuero se quedan */
function tine(mat, color, clave) {
  const antes = mat.onBeforeCompile, u = { value: new THREE.Color(color) };
  mat.onBeforeCompile = (sh, r) => { antes(sh, r); sh.uniforms.uTinte = u;
    sh.fragmentShader = 'uniform vec3 uTinte;\n' + sh.fragmentShader.replace('{ float alto = vObj.y;', '{ float lm = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), sa = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)) - min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)); float piel = smoothstep(0.14, 0.24, diffuseColor.r - diffuseColor.b) * step(diffuseColor.b, diffuseColor.g + 0.01); float kl = 0.8 * smoothstep(0.12, 0.35, lm) * (1.0 - smoothstep(0.16, 0.4, sa)) * (1.0 - piel) * (1.0 - smoothstep(1.4, 1.48, vObj.y)); diffuseColor.rgb = mix(diffuseColor.rgb, uTinte * (0.55 + 1.1 * lm), kl);\n /* v6b · DESDE ARRIBA (uMasa = 0): manda el color del bando. Todo lo que no es piel (lino, coraza, cimera, yelmo) va a su color, por la máscara del modelo y no por el tono (con la luz de tarde el lino del soldado fino pasaba por piel y salía naranja); el bronce conserva algo de su brillo */\n { float zona = (1.0 - smoothstep(0.26, 0.29, abs(vRep.x))) * smoothstep(0.74, 0.80, vRep.y) * (1.0 - smoothstep(1.42, 1.47, vRep.y)) * step(vRep.w, 0.5); float arr = 1.0 - uMasa, l2 = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(diffuseColor.rgb, uTinte * (0.50 + 1.25 * l2), arr * mix(0.86, 0.5, obBronce) * (1.0 - obPiel * (1.0 - zona))); }\n float alto = vObj.y;'); };
  const k0 = mat.customProgramCacheKey; mat.customProgramCacheKey = () => k0() + '-' + clave + '-arr2'; return mat;
}
/* el aviso del rival que tienes delante mientras ARMA el golpe (v9; v10a: color propio, no suma de luz): solo su ARMA avisa. Es él mismo pintado otra vez encima como LUZ (se
   suma), pero del cuerpo no queda nada (se descarta): solo la lanza, punta y asta, con un brillo cálido rojo-naranja. Ni tinte ni brillo de
   cuerpo entero. Lo «abierto» (verde) ya no lleva luz: se lee por su postura (abiertoX). No cuenta en la medida de choques */
function silueta(mat, u) {
  const m = mat.clone(), ob = mat.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { ob(sh, r); sh.uniforms.uSil = u;
    sh.vertexShader = 'varying float vArma;\n' + sh.vertexShader.replace('#include <project_vertex>', 'vArma = abs(aSet - 1.0) < 0.5 ? 1.0 : 0.0; transformed += normalize(objectNormal) * 0.011 * vArma;\n#include <project_vertex>');
    sh.fragmentShader = 'uniform vec3 uSil; varying float vArma;\n' + sh.fragmentShader.replace(/}\s*$/, ' if (vArma < 0.5) discard; float fs = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 1.5); float mt = smoothstep(0.25, 0.5, abs(diffuseColor.r - diffuseColor.b) + diffuseColor.g * 0.4); vec3 rn = mix(vec3(0.95, 0.30, 0.05), vec3(1.0, 0.62, 0.2), mt) * (0.7 + 0.3 * (1.0 - fs) + 0.35 * mt) * uSil.r;   /* CERCA-1: asta encendida (11 mm de grosor) y la punta que brilla */ gl_FragColor = vec4(rn, 0.95);   /* v10f: el asta y la punta con su forma (casi pegado a la malla, 4 mm; el centro claro y los cantos oscuros como un cilindro; el metal de la punta algo más amarillo) */   /* v10a: color PROPIO (rojo-naranja, tono ≈ 10°) con mezcla normal; sumado sobre el bronce daba oro */\n}'); };
  m.side = THREE.FrontSide; m.transparent = true; m.blending = THREE.NormalBlending; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2; m.fog = false;
  m.customProgramCacheKey = () => 'ob-p1-aviso-arma'; return m;
}
const DORY = 0.23;   /* m que se adelanta la lanza en la mano (agarre por el tercio de atrás; manos.js) */
export const CERCA = { n: 22, d: [13, 32, 80] };   /* cuántos con el nivel fino y hasta qué distancia (m) cada nivel */
/* cuánto dura la mezcla al entrar en cada movimiento (s) */
const OFS = false;   /* v10c: arranque de los que empujan por su sitio en la fila (apagado: subía los cruces de los momentos del duelo) */
const HUIDAS = ['huir', 'huirB'];
const carrera = h => HUIDAS[azar(h.semilla, 37) < 0.5 ? 0 : 1];   /* VIVA-5 · CA26: la carrera de cada fugitivo (la prueba la cuenta) */   /* OB-P1v10g: huirA (16_55) fuera: su lanza baja cruzaba al compañero de delante */
const RECULA_CUBRE = false;   /* CERCA-1: el recula con «cubre» (escudo al frente) subía los cruces de escudo de «cede» en ob-p1-atraviesa: retirado; recula usa encaja */
const SUAVE = { andar: 1, empuje: 1, quieto: 1, cubre: 1 };
const FUNDE = { caer: 0.12, lanzada: 0.14, encaja: 0.3, abierto: 0.12, cubre: 0.16, huir: 0.3, empuje: 0.35, andar: 0.28, quieto: 0.38 };
const azar = (s, k) => { const v = Math.sin(s * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/* v10d · CA13: lo que el yelmo necesita de cada nivel: sus piezas (vértices), qué vértices son del yelmo viejo y el pivote de la cabeza (como js/gfx/soldado.js) */
const YELMO_N = 40;
function piezasDe(nv) { const idx = nv.idx0 || nv.geo.index.array, o = {}; let t = 0; for (const [nom, k] of Object.entries(nv.j.piezas || {})) { const s = new Set(); for (let q = t * 3; q < (t + k) * 3; q++) s.add(idx[q]); o[nom] = [...s]; t += k; } return o; }
function viejoDe(nv) { return nv.geo.userData.viejo || (nv.geo.userData.viejo = viejos(nv.geo.attributes.position.count, piezasDe(nv))); }
function cabezaDe(nv) { const ic = nv.j.huesos.indexOf('head'), g = nv.geo.attributes, si = g.aSkinI, sw = g.aSkinW, po = g.position; let y0 = 9, z0 = 9, z1 = -9;
  for (let i = 0; i < po.count; i++) if (si.getX(i) === ic && sw.getX(i) > 0.9) { y0 = Math.min(y0, po.getY(i)); z0 = Math.min(z0, po.getZ(i)); z1 = Math.max(z1, po.getZ(i)); }
  return new THREE.Vector4(0, y0 + 0.03, (z0 + z1) / 2 - 0.02, ic); }
/* carga los dos bandos. → { pinta(hombres, camara, ahora, op), resalta, mallas, clips } */
/* OB-P1v10f: en el choque de 30 s (escena.js) el rival al que le paran el golpe no se abre ni da el paso atrás: sigue en su fila con su aspis */
let ABIERTO = true;
export async function crearHoplitas({ escena, cap = 96 }) {
  const [sa, sb, MOV] = await Promise.all([cargarSoldado('hoplita', gama(COLORES.a, GRIEGO)), cargarSoldado('hoplita', gama(COLORES.b, GRIEGO)), cargarMovimientos()]);
  if (!sa || !sb) throw new Error('no cargan los hoplitas');
  const C = MOV.clips, huesos36 = sa.niveles[1].j.huesos;
  if (huesos36.length !== MOV.j.huesos) throw new Error('movimientos_ob: huesos');
  /* vuelta 6: el agarre de cada mano (nivel fino) y el mismo puño en los niveles sin dedos */
  for (const S0 of [sa, sb]) for (const nv of S0.niveles) if (!nv.geo.userData.dory) { nv.geo.userData.dory = true; adelantaLanza(nv, DORY); }
  const AG = agarres(sa.niveles[0]);
  if (AG) for (const S0 of [sa, sb]) S0.niveles.forEach((nv, i) => { if (i > 0 && !nv.geo.userData.puno) { nv.geo.userData.puno = true; cierraMalla(nv, sa.niveles[0], AG.K); } });
  /* PRUEBA: la punta y el regatón de la lanza de un hombre, como se pinta (mundo, m) y su largo medido. null si no se pinta */
  const asta = (() => { const nv = sa.niveles[0], j = nv.j, po = nv.geo.attributes.position, idx = nv.idx0 || nv.geo.index.array, vs = new Set(), pu = new Set(); let t = 0;
    for (const [nom, k] of Object.entries(j.piezas)) { if (nom.startsWith('lanza')) for (let q = t * 3; q < (t + k) * 3; q++) { vs.add(idx[q]); if (nom === 'lanza_punta') pu.add(idx[q]); } t += k; }
    const c = [0, 0, 0], cp = [0, 0, 0]; for (const v of vs) { c[0] += po.getX(v); c[1] += po.getY(v); c[2] += po.getZ(v); } for (const v of pu) { cp[0] += po.getX(v); cp[1] += po.getY(v); cp[2] += po.getZ(v); }
    for (let k = 0; k < 3; k++) { c[k] /= vs.size; cp[k] /= pu.size; } const u = [cp[0] - c[0], cp[1] - c[1], cp[2] - c[2]], lu = Math.hypot(...u); for (let k = 0; k < 3; k++) u[k] /= lu;
    let a0 = 1e9, a1 = -1e9; for (const v of vs) { const a = (po.getX(v) - c[0]) * u[0] + (po.getY(v) - c[1]) * u[1] + (po.getZ(v) - c[2]) * u[2]; a0 = Math.min(a0, a); a1 = Math.max(a1, a); }
    return { punta: c.map((x, k) => x + u[k] * a1), regaton: c.map((x, k) => x + u[k] * a0), iw: huesos36.indexOf('wrist.R') }; })();
  sintetiza(MOV, asta, huesos36);   /* v8: posturas nuevas del choque (lanza a la estocada, lanza inclinada, cuerpo agachado tras el escudo) */
  /* v10d · CA24 · EL ASPIS EN EL ANTEBRAZO, A PRUEBA (solo con &aspis=1): el modelo lleva el aspis cogido por un asa CENTRAL con la mano (como un
     escudo de mano), no por la abrazadera del antebrazo y la antilabé del borde. Para meter el antebrazo en la abrazadera hay que girar y correr
     cada escudo (hasta 44 cm en el canto, en todas las posturas): cambia el muro entero y sube un cruce en la huida. Lo decide el director
     (Animación / Arte de soldados); por defecto, apagado. Ver manos.js brazoEnAspis */
  const ASPIS = /[?&]aspis=1/.test(location.search) ? brazoEnAspis(MOV.T, 36, huesos36, sa.niveles[0], C) : null;
  const tablas = sa.niveles.map((nv, i) => hazTabla(nv, MOV, huesos36, i === 0 ? AG : null));
  const S = { a: sa, b: sb }, T = { a: [], b: [] };
  const masAtributos = (t, n) => { const g = t.malla.geometry; g.setAttribute('aViejo', new THREE.BufferAttribute(viejoDe(t.s), 1));
    /* v10d: el sombreador del soldado ya iba en 16 atributos (el tope de WebGL): la mezcla (xy) y el gesto de la cabeza (zw) van juntos en aMez; quién lleva el corintio, en aFila (+100) */
    const mz = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); mz.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aMez', mz); const fi = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); fi.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aFila', fi); };
  for (const b of ['a', 'b']) S[b].niveles.forEach((nv, i) => {
    const n = i === 0 ? CERCA.n + 4 : cap, t = tropa(nv, n); masAtributos(t, n); if (i < 2) t.ik = texIK(n); t.malla.material = conHuesos(nv.mat, tablas[i].tex, i, t.ik && t.ik.tex); tine(t.malla.material, b === 'a' ? '#3a6cc8' : '#7c2417', b === 'a' ? 'azul' : 'rojo'); t.tabla = tablas[i]; t.nivel = i; escena.add(t.malla); T[b].push(t);
  });
  /* el manto (clámide), en los dos niveles cercanos */
  const CAPAS = { a: [], b: [] }, COL_CAPA = { a: '#2c4470', b: '#74332a' };
  for (const b of ['a', 'b']) for (let i = 0; i < 2; i++) { const c = crearCapa(S[b].niveles[i], tablas[i].tex, COL_CAPA[b], i === 0 ? CERCA.n + 4 : cap); escena.add(c.malla); CAPAS[b].push(c); }
  /* v10d · CA13 · EL YELMO CORINTIO (yelmo.js), medido sobre la cabeza del soldado fino; en los dos niveles cercanos de cada bando */
  const YG = (() => { const nv = sa.niveles[0], po = nv.geo.attributes.position, si = nv.geo.attributes.aSkinI; return hazYelmo(puntosCabeza(v => [po.getX(v), po.getY(v), po.getZ(v)], piezasDe(nv), v => si.getX(v), nv.j.huesos)); })();
  const YELMOS = { a: [], b: [] }, COL_CIM = { a: '#2a4a8a', b: '#8a2418' };
  for (const b of ['a', 'b']) for (let i = 0; i < 2; i++) { const y = crearYelmos(THREE, { tex: tablas[i].tex, uCab: cabezaDe(S[b].niveles[i]), cap: i === 0 ? CERCA.n + 4 : cap, color: COL_CIM[b], geo: YG, rim: RIM_SOL }); escena.add(y.malla); YELMOS[b].push(y); }
  /* la silueta: una tropa más del nivel fino de cada bando, con un solo hombre */
  const uSil = { value: new THREE.Color('#ff4a2e') }, SIL = {};
  for (const b of ['a', 'b']) { const nv = S[b].niveles[0], t = tropa(nv, 2); masAtributos(t, 2); t.malla.material = silueta(conHuesos(nv.mat, tablas[0].tex), uSil); t.malla.userData.nivel = null; t.malla.renderOrder = 4; escena.add(t.malla); SIL[b] = t; }
  /* VIVA-3 · CA16 · LAS LANZAS SUELTAS: asta de madera y punta de bronce (≈ 2,4 m), tendidas junto al caído (lanzas.js decide dónde). Arte propio.
     VIVA-4: asta más gruesa (≈ 6 cm) y de fresno claro, para que se vea desde el hombro (antes 3,5 cm y casi negra) */
  const LZ = crearLanzas(), LZ_CAP = 1200; let LZ_DE = null;
  const LZG = [new THREE.CylinderGeometry(0.028, 0.032, 2.15, 6).rotateZ(Math.PI / 2).translate(-0.1, 0, 0), new THREE.ConeGeometry(0.045, 0.3, 6).rotateZ(-Math.PI / 2).translate(1.1, 0, 0)];
  const LZM = [new THREE.InstancedMesh(LZG[0], new THREE.MeshStandardMaterial({ color: '#b08a58', roughness: 0.85 }), LZ_CAP), new THREE.InstancedMesh(LZG[1], new THREE.MeshStandardMaterial({ color: '#9a7638', roughness: 0.45, metalness: 0.6 }), LZ_CAP)];
  for (const m of LZM) { m.count = 0; m.frustumCulled = false; m.receiveShadow = true; escena.add(m); }
  function pintaLanzas() { const L = LZ.lista(), n = Math.min(L.length, LZ_CAP); for (let k = 0; k < n; k++) { const l = L[k]; P.set(l.x, l.y + 0.034, l.z); Q.setFromAxisAngle(Y, -l.giro); E.set(1, 1, 1); M4.compose(P, Q, E); for (const m of LZM) m.setMatrixAt(k, M4); }
    for (const m of LZM) { m.count = n; m.instanceMatrix.needsUpdate = true; m.visible = n > 0; } }
  let resalta = null;
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), E = new THREE.Vector3(1, 1, 1), Y = new THREE.Vector3(0, 1, 0);
  const vis = new Map();   /* por hombre: fase de la zancada, reloj de reposo, el movimiento de ahora y el de antes (que se va fundiendo) */

  /* qué movimiento toca a un hombre ahora. → { k: clip, f: cuadro (con decimales) dentro del clip, v: cuadros por segundo, fam: familia (para la mezcla) } */
  function elige(h, ahora, V, dt) {
    const quieto0 = (k, t) => { const c = C[k]; return { k, f: (Math.max(0, t) * c.fps) % (c.n - 1), v: c.fps }; };
    const sem = V.sem, en = (k, t) => { const c = C[k]; return { k, f: Math.min(Math.max(0, t) * c.fps, c.n - 1), v: c.fps }; };
    const ciclo = (k, fase) => { const c = C[k]; return { k, f: (((fase % 1) + 1) % 1) * (c.n - 1), v: 0 }; };
    if (!h.vivo) { const r = en(formaCaida(sem), ahora - h.muerto.t); r.fam = 'caer'; return r; }
    const vF = h.vx * Math.sin(h.yaw) - h.vz * Math.cos(h.yaw), vel = Math.hypot(h.vx, h.vz), anda = Math.abs(vF) > 0.5 * vel ? vF : vel;
    if (h.huye) { const fH = 0.8 + 0.4 * azar(sem, 31); if (!V.huP) { V.huP = 1; V.paso += azar(sem, 34); }   /* OB-P1v10f: cada uno a su zancada y a destiempo */
      /* OB-P1v10g: cada uno corre con una de dos carreras (huir 09_01, huirB 35_17), para que no huyan en bloque */
      const kH = carrera(h), cH = C[kH];
      V.paso += vel * fH * dt / cH.zancada; const r = ciclo(kH, V.paso); r.fam = 'huir'; r.v = vel * fH / cH.zancada * (cH.n - 1); return r; }
    const col = h.bloque.cols[h.col], traba = !!(col && col.nEmp), d = h.d;
    /* vuelta 6: escudo con escudo (rival a menos de 1,4 m) la lanza de la primera fila no cabe tendida: va en alto, como las de detrás */
    if (h.fila === 0) { const rv = h.rival && h.rival.vivo ? Math.hypot(h.rival.x - h.x, h.rival.z - h.z) : 9; if (rv < 1.40) V.apret = true; else if (rv > 1.52) V.apret = false; }
    const tipo = h.fila === 0 ? 'G' : h.fila === 1 ? 'S' : 'A', tE = tipo === 'G' && !V.apret ? 'G' : 'A';
    if (h.fila === 0) {
      if (d.fase === 'arma' || d.fase === 'golpe' || d.fase === 'recupera') {
        if (d.fase === 'arma' && V.tArma !== d.t0) { V.tArma = d.t0; V.nLanz = (V.nLanz || 0) + 1; }
        /* v10c · CA23: dos vecinos de la primera fila nunca arman la misma lanzada */ const k = 'lanzada' + (1 + (h.col | 0) % 2), c = C[k], tA = Math.max(0.1, c.golpe - DUELO.golpe);
        let t; if (d.fase === 'arma' && d.amago) { const p = Math.min(1, Math.max(0, (ahora - d.t0) / Math.max(0.05, d.corta - d.t0))); t = tA * 0.55 * Math.sin(Math.PI * Math.min(1, p * 1.15)); }   /* CERCA-1 · el amago: media lanzada que se recoge antes de llegar */
        else if (d.fase === 'arma') { const p = Math.min(1, Math.max(0, (ahora - d.t0) / Math.max(0.05, d.fin - d.t0))); t = tA * (0.35 * p + 0.65 * p * p); }
        else if (d.fase === 'golpe') t = tA + Math.min(DUELO.golpe, ahora - d.fin);
        else t = c.golpe + (ahora - (d.hasta - DUELO.recupera));
        const r = en(k, t); r.fam = 'lanzada';
        /* vuelta 6: la lanzada PARA en el rival (no lo atraviesa): si a este cuadro la punta pasaría de él, se queda en el cuadro más cercano que no pasa */
        let riv = porId.get(d.rival) || h.rival; const al = ALC[k];
        if (!(riv && riv.vivo)) { riv = null; let m = 2.7 * 2.7; const fx = Math.sin(h.yaw), fz = -Math.cos(h.yaw); for (const o of porId.values()) { if (o.bando === h.bando || !o.vivo || o.fuera) continue; const ex = o.x - h.x, ez = o.z - h.z, d2 = ex * ex + ez * ez; if (d2 < m && ex * fx + ez * fz > 0.8 * Math.sqrt(d2)) { m = d2; riv = o; } } }
        if (riv && al) { const D = Math.hypot(riv.x - h.x, riv.z - h.z), f0 = Math.round(r.f);
          /* lo que le falta a un cuadro para valer (v8b: con el tamaño de cada hombre, y la punta a 0,3 m de su eje): 0 si la punta no llega a entrar en el rival o si el asta le pasa por encima del yelmo */
          const tl = 0.97 + 0.06 * h.semilla, dy = Math.atan2(Math.sin(h.yaw - h.bloque.yaw), Math.cos(h.yaw - h.bloque.yaw)), yawP = Math.abs(dy) > 0.2 ? h.bloque.yaw + Math.sign(dy) * 0.2 : h.yaw, gi = Math.PI - yawP + V.giro, cg = Math.cos(gi), sg = Math.sin(gi);
          /* v8b: la punta, en el mundo (girada como se pinta), no entra a menos de 0,4 m del eje de NINGÚN rival (no solo del de su duelo), salvo
             que el asta pase por encima del yelmo del de su duelo */
          const ene = []; for (const o of porId.values()) if (o.bando !== h.bando && o.vivo && !o.fuera && (o.x - h.x) ** 2 + (o.z - h.z) ** 2 < 12) ene.push(o);
          const falta = f => { const q = f * 6, gr = al[q] * tl, gy = al[q + 1] * tl, tr = al[q + 2] * tl, ty = al[q + 3] * tl, lx = al[q + 4] * tl, lz = al[q + 5] * tl, wx = h.x + lx * cg + lz * sg, wz = h.z - lx * sg + lz * cg;
            let m = 0; for (const o of ene) m = Math.max(m, 0.4 - Math.hypot(wx - o.x, wz - o.z)); if (tr > D - 0.3) m = Math.max(m, tr - D + 0.3);
            return m <= 0 ? 0 : 1.9 - (gy + (ty - gy) * (D - gr) / Math.max(0.05, tr - gr)) > 0 ? m : 0; };
          if (falta(f0) > 0) { let g = f0, mf = falta(f0); for (let q = 1; q < c.n && mf > 0; q++) for (const f of [f0 - q, f0 + q]) if (f >= 0 && f < c.n && mf > 0) { const x = falta(f); if (x < mf - 1e-4) { mf = x; g = f; } } if (g !== f0) { r.f = g; r.v = 0;
            /* v10c · CA23: el que se queda con la lanzada parada en el rival no se congela: la recoge y la vuelve a meter un poco (0–3 cuadros
               atrás, como quien tantea), solo hacia cuadros que tampoco pasan del rival */
            const o = Math.round(1.5 + 1.5 * Math.sin(ahora * 3.1 + sem * 7)), g2 = Math.max(0, g - o); if (falta(g2) <= mf + 1e-4) r.f = g2; } } }
        return r;
      }
      if (d.fase === 'abierto' && ABIERTO) { const r = en('abiertoX', ahora - (d.hasta - DUELO.abierto)); r.fam = 'abierto'; return r; }
    }
    if (RECULA_CUBRE && h.recula > ahora && h.reculaPaso === 0.5 && h.recula - ahora < 0.45) { const r = quieto0('cubre', 0.45 - (h.recula - ahora)); r.fam = 'cubre'; return r; }   /* CERCA-1 · recula: medio paso atrás tras el escudo (el golpe se queda corto) */
    if (h.recula > ahora && h.recula - ahora < 0.9) { const r = en(azar(sem, 15) < 0.5 ? 'encaja' : 'encaja2', 0.9 - (h.recula - ahora)); r.fam = 'encaja'; return r; }
    /* v8: a unos 6 m del enemigo las dos primeras filas bajan la lanza a la estocada, cada uno a su hora (Tuc. 5.70; plan v7, s. 6–8); trabados, la 3.ª y
       la 4.ª la llevan inclinada sobre los de delante */
    const esto = h.fila <= 1 && !h.bloque.roto && (traba || (V.gap || 99) < 6 + 1.3 * azar(sem, 17)), junto = traba || (V.gap || 99) < 2.6;
    /* la 2.ª fila arma por encima del hombro solo cuando el motor ya la ha corrido medio hombre (pasa entre los dos de delante); si no, inclinada */
    const corrido = col && (col.comp || 0) > 0.6, incl = traba && (h.fila === 2 || h.fila === 3) && !h.bloque.roto;
    if (vel > 0.15) {   /* se mueve: la fase avanza lo que anda (empujando o andando) */
      const k = esto ? (h.fila && !corrido ? 'inclM' : junto ? (h.fila ? 'estoca2M' : 'estocaM') : 'estocaW') : incl ? 'inclM' : traba && h.fila < 4 ? 'empuje' + tE : 'andar' + tipo, c = C[k], va = Math.sign(anda) * Math.min(Math.abs(anda) / c.zancada, 1.3 * c.fps / (c.n - 1)); V.paso += va * dt;   /* v10c2 · CA12: como mucho a 1,3 veces su ritmo (la IK clava los pies; si no, la zancada de empujar iba al doble y los pies volaban a saltos) */
      const r = ciclo(k, V.paso); r.fam = traba ? 'empuje' : 'andar'; r.v = va * (c.n - 1); return r;
    }
    V.reposo += dt * V.rit;
    const quieto = (k, ofs) => { const c = C[k], s = k === 'inclQ' ? 0.92 : 1, r = { k, f: (V.reposo * c.fps * s + (ofs && OFS ? V.ofs * (c.n - 1) : sem * 97)) % (c.n - 1), v: c.fps * V.rit * s }; return r; };   /* v10c3 · CA12: inclQ al 80 % (su pecho giraba 0,16 rad por cuadro) */   /* v10c: los que empujan, con el arranque de su sitio en la fila (CA23) */
    if (h.fila === 0 && (h.escudo.alzado || h.bloque.postura === 'falange')) { const r = quieto('cubre'); r.fam = 'cubre'; return r; }
    if (esto || incl) { const r = quieto(esto ? (h.fila && !corrido ? 'inclQ' : !junto ? 'estocaW' : h.fila ? 'estoca2Q' : 'estocaQ') : 'inclQ', 1); r.fam = 'empuje'; return r; }
    if (traba && h.fila < 4) { const r = quieto('empujeQ' + tE, 1); r.fam = 'empuje'; return r; }
    const r = quieto(tipo === 'G' ? (sem < 0.5 ? 'guardia1' : 'guardia2') : tipo === 'S' ? 'segunda' : (azar(sem, 7) < 0.5 ? 'alta1' : 'alta2')); r.fam = 'quieto'; return r;
  }
  let tAnt = null, NCUADRO = 0; const porId = new Map(), ALC = {};
  /* adel: segundos que el dibujo va por delante del último paso de las reglas (para que nadie ande a saltos de 1/30 s) */
  /* v9 · el tirón: cuando tu golpe entra, el herido se va hacia atrás un palmo y vuelve (0,42 s). Solo dónde se pinta; el motor no cambia */
  const TANTEO = new Map(), PASOATRAS = new Map(), PASOV = new Map(), TIRON = new Map(), TIRADO = new Map(), tiron = (h, dx, dz, t) => { const l = Math.hypot(dx, dz) || 1; TIRON.set(h.id, { dx: dx / l, dz: dz / l, t }); };
  function pinta(hombres, camara, ahora, { oculta = null, lejosCam = 0.8, ver = () => true, H = null, adel = 0, vida = null, vidaCtx = null } = {}) {
    const t = ahora + adel, dt = tAnt == null ? 0 : Math.min(0.1, Math.max(0, t - tAnt)); tAnt = t; NCUADRO++;
    if (vida) vida.paso(hombres, t, dt, vidaCtx || {});   /* VIVA-3: respirar, mirar, la oleada y el golpe en los cuerpos */
    if (LZ_DE !== hombres) { LZ.limpia(); LZ_DE = hombres; }   /* CA16: otra batalla, otro campo */
    for (const b of ['a', 'b']) { for (const tr of T[b]) { tr.limpiar(); if (tr.ik) tr.ik.limpia(); } SIL[b].limpiar(); for (const c of CAPAS[b]) c.limpiar(t); for (const y of YELMOS[b]) y.limpiar(); }
    if (porId.size !== hombres.length) { porId.clear(); for (const h of hombres) porId.set(h.id, h); }
    const cx = camara.position.x, cz = camara.position.z, lista = [];
    /* v8: lo que separa cada bloque del enemigo más cercano (de primera fila a primera fila): a ~6 m se bajan las lanzas */
    const gap = new Map(); for (const h of hombres) if (h.bloque && !gap.has(h.bloque)) gap.set(h.bloque, 99);
    for (const b of gap.keys()) for (const o of gap.keys()) if (o.bando !== b.bando && !o.roto) gap.set(b, Math.min(gap.get(b), Math.hypot(o.x - b.x, o.z - b.z)));
    /* al caído lo apartan los pies de los que pasan (v6; v8c: también girado, y desde donde se PINTA cada vivo; otra = segunda pasada, tras el paso atrás de las filas) */
    const QUIETO_T = 1.5;   /* s desde que cae: después, el caído se queda donde quedó (solo se aparta mientras cae) */
    const RV = 0.78, ponCaido = (h, viv, otra) => { const m = h.muerto, O = m.ap || (m.ap = { x: 0, z: 0, a: 0 });
        /* v8c: además de correrse, el caído puede quedar algo girado en el suelo (hasta 0,9 rad): entre dos vivos a veces no cabe recto */
        const dir = (q, oa) => { const g = (oa && oa.a) || 0, c = Math.cos(g), s = Math.sin(g); return [q.dx * c - q.dz * s, q.dx * s + q.dz * c]; };
        /* lo que se pisan: empuje (px, pz) y lo más hondo que entra (res) */
        /* v8c: la lanza que aún lleva en la mano otro que cae (a ras de suelo) tampoco pasa por su cuerpo */
        const astas = []; for (const o of hombres) { if (o.vivo || o.fuera || o === h || !o.muerto) continue; const W = vis.get(o.id); if (!W || W.k == null || !W.m16 || t - o.muerto.t > (C[W.k].suelta ?? 9)) continue;
          const lz = lanzaDe(o); if (lz) for (let q = 0; q <= 16; q++) { const u = q / 16, y = lz.regaton[1] + (lz.punta[1] - lz.regaton[1]) * u; if (y < 0.6) astas.push([lz.regaton[0] + (lz.punta[0] - lz.regaton[0]) * u, lz.regaton[2] + (lz.punta[2] - lz.regaton[2]) * u]); } }
        /* y la suya, si aún la lleva, no pasa por otro caído: sus puntos bajos, en el cuerpo del caído (a lo largo, de lado), para moverlos con él */
        const mia = []; { const W = vis.get(h.id); if (W && W.k != null && W.m16 && m.pdx != null && t - m.t <= (C[W.k].suelta ?? 9)) { const lz = lanzaDe(h), px0 = W.m16[12], pz0 = W.m16[14];
          if (lz) for (let q = 0; q <= 16; q++) { const u = q / 16, y = lz.regaton[1] + (lz.punta[1] - lz.regaton[1]) * u; if (y >= 0.6) continue; const ex = lz.regaton[0] + (lz.punta[0] - lz.regaton[0]) * u - px0, ez = lz.regaton[2] + (lz.punta[2] - lz.regaton[2]) * u - pz0; mia.push([ex * m.pdx + ez * m.pdz, -ex * m.pdz + ez * m.pdx]); } } }
        const empuje = () => { let px = 0, pz = 0, res = 0; const [mx, mz] = dir(m, O);
          /* v8: los otros caídos también estorban (un cuerpo no cae dentro de otro): su tronco, como un punto */
          for (const o of hombres) { if (o.vivo || o.fuera || o === h || !o.muerto) continue; const q = o.muerto, oa = q.ap || { x: 0, z: 0 }, [qx, qz] = dir(q, oa);
            for (const s1 of [0.3, 1.05]) for (const s2 of [0.3, 1.05]) { const ex = q.x + oa.x + qx * s2 - (m.x + O.x + mx * s1), ez = q.z + oa.z + qz * s2 - (m.z + O.z + mz * s1), dd = Math.hypot(ex, ez); if (dd < 0.62 && dd > 1e-3) { px -= ex / dd * (0.62 - dd) * 0.5; pz -= ez / dd * (0.62 - dd) * 0.5; res = Math.max(res, 0.62 - dd); } } }
          for (const o of hombres) { if (!o.vivo || o.fuera) continue; const [ox, oz] = viv(o), ex = ox - (m.x + O.x), ez = oz - (m.z + O.z); if (ex * ex + ez * ez > 6.3) continue;
            const a = Math.max(-0.45, Math.min(1.75, ex * mx + ez * mz)), qx = ex - mx * a, qz = ez - mz * a, dd = Math.hypot(qx, qz); if (dd < RV && dd > 1e-3) { px -= qx / dd * (RV - dd); pz -= qz / dd * (RV - dd); res = Math.max(res, RV - dd); } }
          for (const [ax, az] of astas) { const ex = ax - (m.x + O.x), ez = az - (m.z + O.z), a = Math.max(-0.45, Math.min(1.75, ex * mx + ez * mz)), qx = ex - mx * a, qz = ez - mz * a, dd = Math.hypot(qx, qz); if (dd < 0.45 && dd > 1e-3) { px -= qx / dd * (0.45 - dd); pz -= qz / dd * (0.45 - dd); res = Math.max(res, 0.45 - dd); } }
          if (mia.length) for (const o of hombres) { if (o.vivo || o.fuera || o === h || !o.muerto) continue; const q = o.muerto, oa = q.ap || { x: 0, z: 0 }, [qx, qz] = dir(q, oa);
            for (const [al, la] of mia) { const wx = m.x + O.x + al * mx - la * mz, wz = m.z + O.z + al * mz + la * mx, ex = wx - (q.x + oa.x), ez = wz - (q.z + oa.z), a = Math.max(-0.45, Math.min(1.75, ex * qx + ez * qz)), rx = ex - qx * a, rz = ez - qz * a, dd = Math.hypot(rx, rz);
              if (dd < 0.45 && dd > 1e-3) { px += rx / dd * (0.45 - dd); pz += rz / dd * (0.45 - dd); res = Math.max(res, 0.45 - dd); } } }
          return [px, pz, res]; };
        const relaja = N => { for (let it = 0; it < N; it++) { const [px, pz] = empuje(), pl = Math.hypot(px, pz), paso = dt > 0 ? Math.min(pl, 0.6 * dt) : pl * 0.7; if (pl <= 1e-4) break;
            O.x += px / pl * paso; O.z += pz / pl * paso; const ol = Math.hypot(O.x, O.z); if (ol > 0.6) { O.x *= 0.6 / ol; O.z *= 0.6 / ol; } } return empuje()[2]; };
        if (t - m.t > 0.3 && (otra || !(dt === 0 && m.apT === t))) {
          if (dt > 0) { if (otra || t - m.t > QUIETO_T) return; relaja(1);   /* VIVA-1 (usuario 06/12: «los caídos, en el suelo, se mueven»): posado ya, el muerto no se mueve más */
            const a0 = O.a || 0, r0 = empuje()[2]; if (r0 > 0) { let mejor = [r0, a0]; for (const da of [-0.05, 0.05]) { O.a = Math.max(-0.9, Math.min(0.9, a0 + da)); const r = empuje()[2]; if (r < mejor[0] - 1e-3) mejor = [r, O.a]; } O.a = a0 + Math.max(-0.4 * dt, Math.min(0.4 * dt, mejor[1] - a0)); } }
          else { const a0 = O.a || 0, x0 = O.x, z0 = O.z; let mejor = null;
            for (const da of [0, -0.3, 0.3, -0.6, 0.6, -0.9, 0.9]) { O.a = Math.max(-0.9, Math.min(0.9, a0 + da)); O.x = x0; O.z = z0; const r = relaja(60); if (!mejor || r < mejor.r - 0.01) mejor = { r, a: O.a, x: O.x, z: O.z }; }
            O.a = mejor.a; O.x = mejor.x; O.z = mejor.z; m.apT = t; } }
      [m.pdx, m.pdz] = dir(m, O); };
    for (const h of hombres) {
      if (h.fuera) continue; let x = h.vivo ? h.x + (h.vx || 0) * adel : h.muerto.x, z = h.vivo ? h.z + (h.vz || 0) * adel : h.muerto.z;
      /* vuelta 6: al caído lo apartan los pies de los que pasan (nadie queda de pie DENTRO de un caído): se corre, despacio y como mucho 0,45 m */
      /* v6b: con el reloj parado (momento congelado, dt = 0) se aparta DEL TODO en el primer cuadro y ya no se mueve: lo que se pinta y lo que se mide no depende de cuántos cuadros se hayan pintado antes */
      if (!h.vivo) { const m = h.muerto; ponCaido(h, o => { const W = vis.get(o.id); return W && W.m16 && W.pintado != null ? [W.m16[12], W.m16[14]] : [o.x, o.z]; }, false); x += m.ap.x; z += m.ap.z; }
      const d2 = (x - cx) ** 2 + (z - cz) ** 2;
      /* cada hombre lleva su reloj aunque no se pinte (si no, al entrar en cuadro saltaría) */
      /* OB-P1v10c · CA23: cada hombre arranca su ciclo en otro punto que sus vecinos (de lado, la razón áurea; de fila a fila, 0,29 de vuelta): nadie va en coro */
      if (!vis.has(h.id)) { const ofs = (((h.col | 0) * 0.618 + (h.fila | 0) * 0.29 + 0.06 * azar(h.semilla, 3)) % 1 + 1) % 1; vis.set(h.id, { ofs, paso: azar(h.semilla, 3), reposo: 0, sem: h.semilla, rit: 0.82 + 0.36 * azar(h.semilla, 5), k: null, f: 0, v: 0, fam: null, pk: null, pf: 0, pv: 0, desde: -9, dur: 0.2, gy: 0, gx: 0, giro: (azar(h.semilla, 9) - 0.5) * 0.06 }); }
      const V = vis.get(h.id); V.gap = h.bloque ? gap.get(h.bloque) : 99; const r = elige(h, t, V, dt);
      /* v10c · CA23: nadie se queda clavado en un cuadro de un movimiento de una vez (la lanzada parada en el rival, el final de un gesto): pasado 1 s
         sin cambiar, respira: un cuadro atrás y adelante */
      if (h.vivo && !C[r.k].bucle && r.k === V.k && Math.round(r.f) === V.lf && t - (V.mov ?? t) > 1.0 && Math.sin(t * 3.1 + V.sem * 7) > 0) r.f = Math.max(0, r.f - 1);
      /* v8c: la cabeza no se mete en su propio aspis: un cuadro del clip en que entraría se cambia por el más cercano que no */
      if (h.vivo) { const c = C[r.k], f0 = Math.round(r.f); if (mete(c.ini + f0)) { for (let q = 1; q < c.n; q++) { const g = [f0 - q, f0 + q].find(g => g >= 0 && g < c.n && !mete(c.ini + g)); if (g != null) { r.f = g; break; } } } }
      /* v10c2 · CA12 (salto de postura): mientras se funde un cambio de movimiento, otro cambio entre andar, empujar, guardia o cubrirse espera a que
         acabe (si no, la mezcla empieza de nuevo desde una postura que no es la que se pinta: saltos de hasta 1 m en los pies). Sigue con el suyo */
      if (h.vivo && dt > 0 && V.k !== null && r.k !== V.k && V.pk && t - V.desde < V.dur && SUAVE[r.fam] && SUAVE[V.fam]) { const c = C[V.k], n1 = c.n - 1; let f = V.f + V.v * dt;
        f = c.bucle ? ((f % n1) + n1) % n1 : Math.min(Math.max(0, f), n1); if (c.bucle) V.paso += V.v * dt / n1; r.k = V.k; r.f = f; r.v = V.v; r.fam = V.fam; }
      if (V.k !== null && r.k !== V.k) {
        /* v10c2 · CA12 (salto de postura): si la mano del arma va lejos entre una postura y otra (de la estocada por encima del hombro a la
           lanzada ya extendida: 62 cm), la mezcla dura lo que tarda en llegar a 1,6 m/s, no 0,14 s */
        let dur = FUNDE[r.fam] || 0.25; if (h.vivo && r.fam !== 'caer') { const P = pts(), m0 = enCuadro(P.mano, C[V.k].ini + Math.round(V.f)), m1 = enCuadro(P.mano, C[r.k].ini + Math.round(r.f));
          dur = Math.max(dur, Math.min(0.45, Math.hypot(m1[0] - m0[0], m1[1] - m0[1], m1[2] - m0[2]) / 1.6));
          /* v10c3 · CA12: y lo que tardan los pies en llegar a 1,5 m/s (de estocaM a otra postura, el pie barría 30 cm por cuadro y se paraba de golpe) */
          if (r.fam !== 'andar' && V.fam !== 'andar') for (const q of ['talonL', 'talonR']) { const p0 = enCuadro(P[q], C[V.k].ini + Math.round(V.f)), p1 = enCuadro(P[q], C[r.k].ini + Math.round(r.f)); dur = Math.max(dur, Math.min(0.6, Math.hypot(p1[0] - p0[0], p1[2] - p0[2]) / 1.5)); } }
        V.pk = V.k; V.pf = V.f; V.pv = V.v; V.desde = t; V.dur = dur;
        /* v10c3 · CA12: de la marcha con la lanza armada (estocaW) a trabarse, el paso de andar que se funde se queda quieto (si sigue andando
           dentro de la mezcla, su pie barre 20–25 cm por cuadro mientras se apaga y el paso corto de la IK lo persigue) */
        if (V.k === 'estocaW' && r.fam !== 'caer') V.pv = 0;
      }
      V.k = r.k; V.f = r.f; V.v = r.v; V.fam = r.fam;
      /* OB-P1v10c · CA23: desde cuándo no cambia su postura (clip y cuadro) */
      if (V.k !== V.lk || Math.round(V.f) !== V.lf) { V.lk = V.k; V.lf = Math.round(V.f); V.mov = t; }
      if (V.pk) { const c = C[V.pk]; V.pf += V.pv * dt; V.pf = c.bucle ? ((V.pf % (c.n - 1)) + (c.n - 1)) % (c.n - 1) : Math.min(Math.max(0, V.pf), c.n - 1); if (t - V.desde >= V.dur) V.pk = null; }
      /* la cabeza: los de atrás miran a los lados; el de delante, a su rival. En el golpe, en el suelo y huyendo, quieta */
      const libre = h.vivo && !h.huye && (r.fam === 'quieto' || r.fam === 'andar'), s = h.semilla * 40;
      const hu = h.vivo && h.huye, mira = azar(h.semilla, 33) < 0.35;   /* OB-P1v10f: huyendo, la cabeza cabecea a cada zancada y algunos miran atrás */
      const gy = libre ? (h.fila === 0 ? 0.10 : 0.26) * Math.sin(t * (0.23 + 0.2 * azar(h.semilla, 11)) + s) + 0.08 * Math.sin(t * 0.9 + s * 1.7) : hu ? (mira ? 0.55 : 0.12) * Math.sin(t * 0.7 + s) : 0,
        gx = libre ? 0.05 * Math.sin(t * 0.37 + s * 2.3) : hu ? 0.13 * Math.sin((V.paso || 0) * Math.PI * 4) - 0.06 : 0;
      const kg = hu ? 1 : Math.min(1, dt * 4); V.gy += (gy - V.gy) * kg; V.gx += (gx - V.gx) * kg;
      if (h !== oculta && d2 < lejosCam * lejosCam) continue;   /* el que tiene la cámara dentro no se pinta (no se ve desde dentro de nadie) */
      if (!ver(x, z)) continue;
      lista.push([d2, h, x, z, V]);
    }
    /* OB-P1v10c · CA23: dos vecinos (< 1,3 m) que andan o empujan con el mismo ciclo no van al compás: si sus pasos se acercan a menos de 0,35 s,
       el de detrás en la lista adelanta el suyo poco a poco (como mucho cuadro y medio por cuadro), o de una vez si acaba de entrar en ese ciclo */
    if (dt > 0) for (let i = 0; i < lista.length; i++) { const [, h, x, z, V] = lista[i], c = C[V.k]; if (!h.vivo || !c.bucle || !(c.zancada > 0.2) || !(Math.abs(V.v) > 0.2)) continue;
      for (let j = 0; j < i; j++) { const [, o, ox, oz, W] = lista[j]; if (o.bando !== h.bando || W.k !== V.k || Math.hypot(ox - x, oz - z) > 1.3) continue;
        const m = c.n - 1, fps = (Math.abs(V.v) + Math.max(1, Math.abs(W.v))) / 2; let df = ((V.f - W.f) % m + m) % m; const lejos = Math.min(df, m - df) / fps; if (lejos >= 0.35) continue;
        const sube = Math.min(V.desde === t ? m : 1.5, (0.35 - lejos) * fps) * (df <= m / 2 ? 1 : -1);   /* al entrar en el ciclo (se funde con el de antes) se coloca de una vez */ V.paso += sube / m; V.f = ((V.f + sube) % m + m) % m; } }
    lista.sort((p, q) => p[0] - q[0]); const usados = { a: [0, 0, 0, 0], b: [0, 0, 0, 0] };
    /* dónde se pinta cada hombre (antes de apartarlo): en el muro nadie se revira más de 0,2 rad respecto a su bloque (vuelta 6: si no, el regatón barre al de detrás) */
    for (const [, h, x, z, V] of lista) {
      const dy = h.vivo && !h.huye && h.bloque ? Math.atan2(Math.sin(h.yaw - h.bloque.yaw), Math.cos(h.yaw - h.bloque.yaw)) : 0, yawP = h.vivo && !h.huye && h.bloque && Math.abs(dy) > 0.2 ? h.bloque.yaw + Math.sign(dy) * 0.2 : h.yaw;
      V.giroP = h.vivo ? Math.PI - yawP + V.giro : Math.atan2(-(h.muerto.pdx ?? h.muerto.dx), -(h.muerto.pdz ?? h.muerto.dz)); V.tl = 0.97 + 0.06 * h.semilla; V.sx = 0; V.sz = 0;
      P.set(x, H ? H(x, z) : 0, z); Q.setFromAxisAngle(Y, V.giroP); E.set(V.tl, V.tl, V.tl); M4.compose(P, Q, E); (V.m16 || (V.m16 = new Float32Array(16))).set(M4.elements); V.pintado = ahora;
    }
    aparta(lista, dt);
    /* v8c: con el reloj parado, el caído se vuelve a apartar de donde quedó cada vivo tras el paso atrás de su fila */
    if (dt === 0) { const pos = new Map(); for (const e of lista) if (e[1].vivo) pos.set(e[1], [e[4].m16[12], e[4].m16[14]]);
      for (const e of lista) { const h = e[1]; if (h.vivo || !h.muerto.ap || h.muerto.apT2 === t) continue; const m = h.muerto; m.apT2 = t; ponCaido(h, o => pos.get(o) || [o.x, o.z], true);
        e[2] = m.x + m.ap.x; e[3] = m.z + m.ap.z; const V = e[4]; V.giroP = Math.atan2(-m.pdx, -m.pdz); V.m16[12] = e[2]; V.m16[14] = e[3]; }
      /* y el de la 1.ª fila que aún tiene un caído a los pies (entre las dos líneas no cabe más) da un paso corto atrás, hasta 0,2 m, si no se echa encima de los suyos */
      const ten = lista.filter(e => !e[1].vivo && e[1].muerto.pdx != null).map(e => ({ x: e[2], z: e[3], dx: e[1].muerto.pdx, dz: e[1].muerto.pdz })), aC = (c, x, z) => { const ex = x - c.x, ez = z - c.z, a = Math.max(-0.45, Math.min(1.75, ex * c.dx + ez * c.dz)); return Math.hypot(ex - c.dx * a, ez - c.dz * a); };
      if (ten.length) for (const e of lista) { const h = e[1], V = e[4]; if (!h.vivo || h.fila !== 0 || h.huye || !h.bloque) continue; const x0 = V.m16[12], z0 = V.m16[14], cerca = ten.filter(c => aC(c, x0, z0) < 0.78); if (!cerca.length) continue;
        const Fx = Math.sin(h.bloque.yaw), Fz = -Math.cos(h.bloque.yaw), suyos = lista.filter(o => o[1] !== h && o[1].vivo && o[1].bando === h.bando).map(o => [o[4].m16[12], o[4].m16[14]]);
        const def = p => Math.max(...cerca.map(c => 0.78 - aC(c, x0 - Fx * p, z0 - Fz * p))), libre = p => suyos.every(([x, z]) => Math.hypot(x - x0 + Fx * p, z - z0 + Fz * p) >= Math.min(0.72, Math.hypot(x - x0, z - z0)));
        let mejor = [def(0), 0]; for (const p of [0.05, 0.1, 0.15, 0.2]) { if (!libre(p)) break; const d = def(p); if (d < mejor[0] - 1e-3) mejor = [d, p]; if (d <= 0) break; }
        if (mejor[1]) { V.m16[12] = x0 - Fx * mejor[1]; V.m16[14] = z0 - Fz * mejor[1]; V.sx += -Fx * mejor[1]; V.sz += -Fz * mejor[1]; } }
      /* v8d: retoque final de lado (reloj parado): el de la 2.ª fila atrás que aún queda pegado a uno de una fila de delante (< 0,78 m) o a su lanza
         (< LIBRE del eje) se corre de lado, como mucho 0,4 m, si no se echa encima de nadie ni de un caído. Nadie más se mueve */
      const vivos = lista.filter(e => e[1].vivo && !e[1].huye && e[1].bloque).sort((p, q) => p[1].fila - q[1].fila);
      for (const e of vivos) { const h = e[1], V = e[4]; if (h.fila < 1) continue; const x0 = V.m16[12], z0 = V.m16[14], Lx = Math.cos(h.bloque.yaw), Lz = Math.sin(h.bloque.yaw);
        const delante = vivos.filter(o => o[1] !== h && o[1].bando === h.bando && o[1].fila < h.fila && Math.hypot(o[4].m16[12] - x0, o[4].m16[14] - z0) < 2.4), mios = muestras(h);
        const pts = []; for (const o of delante) for (const p of muestras(o[1])) if (Math.hypot(p[0] - x0, p[1] - z0) < 1.4) pts.push(p);
        const def = (sx, sz) => { let d = 0; for (const o of delante) { const ox = o[4].m16[12], oz = o[4].m16[14]; d = Math.max(d, 0.78 - Math.hypot(ox - x0 - sx, oz - z0 - sz));
            for (const p of mios) d = Math.max(d, LIBRE - Math.hypot(p[0] + sx - ox, p[1] + sz - oz)); }
          for (const p of pts) d = Math.max(d, LIBRE - Math.hypot(p[0] - x0 - sx, p[1] - z0 - sz)); return d; };
        const d0 = def(0, 0); if (d0 <= 0) continue;
        const otros = lista.filter(o => o[1] !== h && o[1].vivo).map(o => [o[4].m16[12], o[4].m16[14], o[1].bando === h.bando ? 0.84 : 0.72]);
        const libre = (sx, sz) => otros.every(([x, z, r]) => Math.hypot(x - x0 - sx, z - z0 - sz) >= Math.min(r, Math.hypot(x - x0, z - z0))) && ten.every(c => aC(c, x0 + sx, z0 + sz) >= Math.min(0.78, aC(c, x0, z0)));
        let mejor = [d0, 0]; for (const p of [0.05, -0.05, 0.1, -0.1, 0.15, -0.15, 0.2, -0.2, 0.25, -0.25, 0.3, -0.3, 0.35, -0.35, 0.4, -0.4]) { const sx = Lx * p, sz = Lz * p; if (!libre(sx, sz)) continue; const d = def(sx, sz); if (d < mejor[0] - 1e-3) mejor = [d, p]; if (d <= 0) break; }
        if (mejor[1]) { const sx = Lx * mejor[1], sz = Lz * mejor[1]; V.m16[12] += sx; V.m16[14] += sz; V.sx += sx; V.sz += sz; } } }
    let rk = -1;
    for (const [d2, h, x0, z0, V] of lista) {
      rk++; const d = Math.sqrt(d2), n = usados[h.bando][0] < CERCA.n && d < CERCA.d[0] ? 0 : d < CERCA.d[1] ? 1 : d < CERCA.d[2] ? 2 : 3;
      const tr = T[h.bando][n], i = tr.sig(); if (i < 0) { V.pintado = null; continue; } usados[h.bando][n]++;
      let x = x0 + V.sx, z = z0 + V.sz;
      /* OB-P1v10f · LA HUIDA SE ABRE: el que huye corre a su velocidad (0,8–1,2×) y con su desvío (±12°) desde que echó a correr; solo se pinta */
      if (h.vivo && h.huye && h.tHuye != null) { const e = Math.min(6, Math.max(0, t - h.tHuye)), fH = 1 + 0.04 * ((h.fila | 0) - 3) + 0.08 * (azar(h.semilla, 31) - 0.5), dv = -0.06 * ((h.col | 0) - 3.5) + 0.06 * (azar(h.semilla, 32) - 0.5), k = e * Math.min(1, e / 1.5);   /* los de atrás (huyeron antes) más deprisa y cada columna hacia su lado: se abren sin cruzarse */
        x += ((fH - 1) * h.vx - h.vz * dv) * k; z += ((fH - 1) * h.vz + h.vx * dv) * k; }
      /* CERCA-1 · el tanteo: medio paso de lado (0,12 m) mientras busca el hueco, y vuelve; solo se pinta, suave (sin salto) */
      { const ob = h.vivo && h.d && h.d.fase === 'tantea' ? (h.d.lado || 1) * 0.12 : 0, k0 = TANTEO.get(h.id) || 0, k1 = k0 + (ob - k0) * Math.min(1, dt * 7); if (Math.abs(k1) > 1e-3 || ob) { TANTEO.set(h.id, k1); const yw = h.bloque.yaw; x += Math.cos(yw) * k1; z += Math.sin(yw) * k1; } else TANTEO.delete(h.id); }
      const ti = TIRON.get(h.id); if (ti) { const u = (ahora - ti.t) / 0.42; if (u < 0 || u >= 1 || !h.vivo) { TIRON.delete(h.id); TIRADO.set(h.id, 0); } else { const k = 0.3 * (u < 0.12 ? ss(u / 0.12) : 1 - ss((u - 0.12) / 0.88)); x += ti.dx * k; z += ti.dz * k; TIRADO.set(h.id, k); } }   /* v10a: tirón de 0,30 m que llega a su punto en 0,05 s (antes 0,26 m en 0,076 s); TIRADO lo lee la medida */
      /* VIVA-4 · CA12: el herido da medio paso atrás (0,3 m) y sus vecinos se apartan de él (0,12 m); lo decide vida.js (pa, pl). Con tu tirón encima no se suman: manda el mayor */
      { const oP = vida && h.vivo && !h.huye ? vida.de(h.id) : null;
        const pa = oP ? Math.max(0, oP.pa - (TIRON.has(h.id) ? TIRADO.get(h.id) || 0 : 0)) : 0;   /* con tu tirón, solo lo que pase de él (sin salto al acabar el tirón) */
        if (pa) { x -= Math.sin(h.yaw) * pa; z += Math.cos(h.yaw) * pa; }
        if (oP && oP.pl) { const yw = h.bloque ? h.bloque.yaw : h.yaw; x -= Math.cos(yw) * oP.pl; z -= Math.sin(yw) * oP.pl; }
      }
      /* v10a · MEDIO PASO ATRÁS: el que queda abierto (le pararon el golpe) se echa atrás ~0,5 m (se mide ≈ 0,3 m en lo pintado), rápido, y vuelve despacio al guardia: solo se pinta, el motor no se entera */
      { const ab = ABIERTO && h.vivo && h.d && h.d.fase === 'abierto', k0 = PASOATRAS.get(h.id) || 0, w0 = ab ? 14 : 5, v0 = PASOV.get(h.id) || 0, v1 = v0 + (w0 * w0 * ((ab ? 0.5 : 0) - k0) - 2 * w0 * v0) * dt, k1 = k0 + v1 * dt;   /* v10c2 · CA12: con muelle (sin el salto de 23 cm del primer cuadro) */
        PASOV.set(h.id, Math.abs(k1) < 0.003 && !ab ? 0 : v1); PASOATRAS.set(h.id, Math.abs(k1) < 0.003 && !ab ? 0 : k1); if (k1) { x -= Math.sin(h.yaw) * k1; z += Math.cos(h.yaw) * k1; } }
      P.set(x, H ? H(x, z) : 0, z); Q.setFromAxisAngle(Y, V.giroP); E.set(V.tl, V.tl, V.tl); M4.compose(P, Q, E); tr.matriz(i, M4.elements); V.m16.set(M4.elements);
      const var4 = [azar(h.semilla, 1), azar(h.semilla, 2), azar(h.semilla, 3), azar(h.semilla, 4)]; tr.vars(i, var4);
      const c = C[V.k], g = tr.malla.geometry.attributes, a = Math.floor(V.f), b = Math.min(a + 1, c.n - 1), w = V.f - a;
      const mu = !h.vivo && c.suelta != null && t - h.muerto.t > c.suelta ? 4 : 5;   /* el caído suelta la lanza al llegar al suelo (no cruza a otros caídos) */
      if (mu === 4 && !LZ.tiene(h.id)) { const l = LZ.pon(h, lanzaDe(h), [x, z]); if (l) l.y = H ? H(l.x, l.z) : 0; }   /* CA16: y la deja tendida donde la soltó; ya no se mueve */
      g.aCuadro.setXYZ(i, c.ini + a, c.ini + b, w); g.aCuadro.needsUpdate = true; g.aMuestra.setX(i, mu); g.aMuestra.needsUpdate = true;
      let mf = 0, mw = 0; if (V.pk) { mf = C[V.pk].ini + Math.round(V.pf); mw = 1 - ss((t - V.desde) / V.dur); }
      V.cu = [c.ini + a, c.ini + b, w, mf, mw]; V.cuT = ahora; V.cuN = NCUADRO;
      /* v10c2 · CA12: los pies clavados (IK de las piernas), solo de cerca (niveles 0 y 1), vivos, sin huir ni tirón, con el reloj en marcha */
      { const C6 = piesIK(h, V, t, dt, n < 2 && h.vivo && !h.huye && !(TIRADO.get(h.id) > 0) && V.fam !== 'caer'); if (tr.ik) tr.ik.fila(i, C6); }
      /* VIVA-3: la cabeza suma lo suyo a su gesto; el tronco y el brazo del escudo, por la textura (solo de cerca). Yelmo y capa siguen al tronco */
      const ov = vida && h.vivo && !h.huye && !(resalta && resalta.h === h) ? vida.de(h.id) : null, cyV = V.gy + (ov ? ov.cy : 0), cxV = V.gx + (ov ? ov.cx : 0); let MY = M4.elements; V.vidaC = null;
      if (ov && n < 2 && tr.ik) { const A = vidaArriba(V, ov); if (A) { V.vidaC = Array.from(A); V.vidaT = V.cuT; MV.copy(M4).multiply(MC.set(A[0], A[1], A[2], A[3], A[4], A[5], A[6], A[7], A[8], A[9], A[10], A[11], 0, 0, 0, 1)); MY = MV.elements; } }
      if (tr.ik) tr.ik.arriba(i, V.vidaC);
      g.aMez.setXYZW(i, mf, mw, cyV, cxV); g.aMez.needsUpdate = true; g.aFila.setX(i, h.vivo && !h.huye ? h.fila : 0); g.aFila.needsUpdate = true;
      /* v10d · CA13: el corintio nuevo lo llevan toda la 1.ª fila de Argos y los 40 más cercanos a la cámara (de los dos bandos), en los niveles 0 y 1 */
      const lleva = n < 2 && (rk < YELMO_N || (h.bando === 'b' && h.fila === 0)); V.niv = n; V.yelmo = lleva; V.rk = rk;
      g.aFila.setX(i, (h.vivo && !h.huye ? h.fila : 0) + (lleva ? 100 : 0)); g.aFila.needsUpdate = true; if (lleva) YELMOS[h.bando][n].pon(MY, c.ini + a, c.ini + b, w, mf, mw, cyV, cxV, var4);
      if (n < 2 && azar(h.semilla, 13) > 0.3) { const vF = h.vivo ? h.vx * Math.sin(h.yaw) - h.vz * Math.cos(h.yaw) : 0, vL = h.vivo ? h.vx * Math.cos(h.yaw) + h.vz * Math.sin(h.yaw) : 0; CAPAS[h.bando][n].pon(MY, c.ini + a, c.ini + b, w, mf, mw, vL, vF, h.semilla); }
      if (resalta && resalta.h === h) { const ts = SIL[h.bando], k = ts.sig(), gs = ts.malla.geometry.attributes; ts.matriz(k, M4.elements); ts.vars(k, var4); gs.aCuadro.setXYZ(k, c.ini + a, c.ini + b, w); gs.aCuadro.needsUpdate = true; gs.aMuestra.setX(k, mu); gs.aMuestra.needsUpdate = true; gs.aMez.setXYZW(k, mf, mw, V.gy, V.gx); gs.aMez.needsUpdate = true; }
    }
    for (const b of ['a', 'b']) SIL[b].malla.visible = SIL[b].malla.count > 0;
    for (const b of ['a', 'b']) for (const tr of T[b]) tr.malla.visible = tr.malla.count > 0;
    /* CA16: los caídos que no se pintaron (fuera de la imagen o sin pintar) también dejan su lanza, a su lado (sin saber dónde la soltó) */
    for (const h of hombres) if (!h.vivo && h.muerto && !h.fuera && !LZ.tiene(h.id) && t - h.muerto.t > (C[formaCaida(h.semilla)].suelta ?? 1.2)) { const l = LZ.pon(h); if (l) l.y = H ? H(l.x, l.z) : 0; }
    pintaLanzas();
  }
  /* hoja de contactos: ocho hombres con el clip k en ocho instantes seguidos (t = reloj, para verlo andar). Los clips separados por comas, uno por bando */
  function tira(ks, t, H, n = 8) {
    for (const b of ['a', 'b']) { for (const tr of T[b]) { tr.limpiar(); if (tr.ik) tr.ik.limpia(); } SIL[b].limpiar(); for (const c of CAPAS[b]) c.limpiar(t); for (const y of YELMOS[b]) y.limpiar(); }
    ks.split(',').slice(0, 2).forEach((k, q) => { const c = C[k]; if (!c) return; const b = q ? 'b' : 'a', tr = T[b][0], dur = (c.n - 1) / c.fps;
      for (let i = 0; i < n; i++) {
        const x = i * 0.92, z = q ? -2.2 : 0, j = tr.sig(), sem = 0.11 + 0.1 * i; let tc = dur * i / (c.bucle ? n : n - 1) + t; tc = c.bucle ? tc % dur : Math.min(tc % (dur + 1.2), dur);
        P.set(x, H ? H(x, z) : 0, z); Q.setFromAxisAngle(Y, Math.PI / 2 * 0.72); E.set(1, 1, 1); M4.compose(P, Q, E); tr.matriz(j, M4.elements); tr.vars(j, [azar(sem, 1), azar(sem, 2), azar(sem, 3), azar(sem, 4)]);
        const f = tc * c.fps, a = Math.floor(f), g = tr.malla.geometry.attributes; g.aCuadro.setXYZ(j, c.ini + a, c.ini + Math.min(a + 1, c.n - 1), f - a); g.aCuadro.needsUpdate = true; g.aMuestra.setX(j, c.suelta != null && tc > c.suelta ? 4 : 5); g.aMuestra.needsUpdate = true;
        g.aMez.setXYZW(j, 0, 0, 0, 0); g.aMez.needsUpdate = true; CAPAS[b][0].pon(M4.elements, c.ini + a, c.ini + Math.min(a + 1, c.n - 1), f - a, 0, 0, 0, c.zancada && c.bucle ? c.zancada / dur : 0, sem);
        g.aFila.setX(j, 100); g.aFila.needsUpdate = true; YELMOS[b][0].pon(M4.elements, c.ini + a, c.ini + Math.min(a + 1, c.n - 1), f - a, 0, 0, 0, 0, [azar(sem, 1), azar(sem, 2), azar(sem, 3), azar(sem, 4)]);
      } });
    for (const b of ['a', 'b']) { SIL[b].malla.visible = false; for (const tr of T[b]) tr.malla.visible = tr.malla.count > 0; }
  }
  /* resalta(h, color) o resalta(null): el hombre con aviso de luz este cuadro (late un poco) */
  const ponResalta = (h, color) => { resalta = h ? { h } : null; if (h) uSil.value.set(color).multiplyScalar(0.8 + 0.2 * Math.sin((tAnt || 0) * 11)); };
  /* PRUEBA: la cabeza de cada hombre vivo contra SU PROPIO aspis, con las filas de huesos que se pintan. → [{ id, fila, clip, cuanto (m) }] de los que se la meten */
  const propio = (() => { const nv = sa.niveles[0], j = nv.j, po = nv.geo.attributes.position, si = nv.geo.attributes.aSkinI, sw = nv.geo.attributes.aSkinW, idx = nv.idx0 || nv.geo.index.array;
    const de = pred => { const vs = new Set(); let t = 0; for (const [nom, k] of Object.entries(j.piezas)) { if (pred(nom)) for (let q = t * 3; q < (t + k) * 3; q++) vs.add(idx[q]); t += k; } return [...vs]; };
    const media = vs => { const c = [0, 0, 0]; for (const v of vs) { c[0] += po.getX(v); c[1] += po.getY(v); c[2] += po.getZ(v); } return c.map(x => x / vs.length); };
    const ve = de(n => n === 'escudo_frenteb'), ce = media(ve), cd = media(de(n => n === 'escudo_dorso')), cf = media(de(n => n === 'escudo_frente')); let rr = 0; for (const v of ve) rr = Math.max(rr, Math.hypot(po.getX(v) - ce[0], po.getY(v) - ce[1], po.getZ(v) - ce[2]));
    const nl = Math.hypot(cf[0] - cd[0], cf[1] - cd[1], cf[2] - cd[2]) || 1, nor = [(cf[0] - cd[0]) / nl, (cf[1] - cd[1]) / nl, (cf[2] - cd[2]) / nl], ih = j.huesos.indexOf('head'), vh = de(n => n === 'piel').filter(v => si.getX(v) === ih && sw.getX(v) > 0.9);
    return { ce, nor, rr, cab: media(vh), ih: huesos36.indexOf('head'), iw: huesos36.indexOf('wrist.L') }; })();
  /* por cuadro de cada lanzada, en planta desde el hombre y en alto: dónde va el puño y dónde la punta (m): [rPuño, yPuño, rPunta, yPunta, xPunta, zPunta] */
  for (const k of Object.keys(C)) if (k.startsWith('lanzada')) { const c = C[k], a = ALC[k] = new Float32Array(c.n * 6), pu = asta.punta, re = asta.regaton, mano = [0, 1, 2].map(q => re[q] + (pu[q] - re[q]) * 0.29);
    for (let f = 0; f < c.n; f++) { const b = ((c.ini + f) * 36 + asta.iw) * 12, M = MOV.T, P3 = p => [M[b] * p[0] + M[b + 1] * p[1] + M[b + 2] * p[2] + M[b + 3], M[b + 4] * p[0] + M[b + 5] * p[1] + M[b + 6] * p[2] + M[b + 7], M[b + 8] * p[0] + M[b + 9] * p[1] + M[b + 10] * p[2] + M[b + 11]], g = P3(mano), t2 = P3(pu); a.set([Math.hypot(g[0], g[2]), g[1], Math.hypot(t2[0], t2[2]), t2[1], t2[0], t2[2]], f * 6); } }
  /* v8b · NADA ATRAVIESA NADA EN EL MURO: con la lanza por encima del hombro, el regatón del de delante sale atrás a la altura de la cabeza del de
     detrás, y la lanza del de detrás pasa junto al hombro del de delante. Si a alguno de una fila le pasa una lanza de los suyos a menos de LIBRE de
     su eje (o la suya, del eje de uno de delante), TODA la fila (sin echarse encima de nadie ni de un caído) da un paso corto atrás (hasta 0,6 m), y con ella las de detrás: la fila guarda su
     forma (nadie se mete en el escudo del vecino) y las filas, su hueco. La 1.ª fila no se mueve. No cambia las reglas del motor (la batalla es la
     misma): solo dónde se pinta cada uno. */
  const LIBRE = 0.55, PASOS = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6];
  function muestras(h) {
    const lz = lanzaDe(h); if (!lz) return []; const o = [];
    for (let s = 0; s <= 14; s++) { const u = s / 14, y = lz.regaton[1] + (lz.punta[1] - lz.regaton[1]) * u; if (y > 0.65 && y < 2.1) o.push([lz.regaton[0] + (lz.punta[0] - lz.regaton[0]) * u, lz.regaton[2] + (lz.punta[2] - lz.regaton[2]) * u]); }
    return o;
  }
  function aparta(lista, dt) {
    const filas = new Map(), hechos = { a: [], b: [] }, todos = [], tendidos = lista.filter(e => !e[1].vivo).map(e => ({ x: e[2], z: e[3], dx: e[1].muerto.pdx ?? e[1].muerto.dx, dz: e[1].muerto.pdz ?? e[1].muerto.dz }));
    /* lo que separa un punto del cuerpo de un caído (de los pies a la cabeza, como lo aparta la regla de los caídos) */
    const aCaido = (c, x, z) => { const ex = x - c.x, ez = z - c.z, a = Math.max(-0.45, Math.min(1.75, ex * c.dx + ez * c.dz)); return Math.hypot(ex - c.dx * a, ez - c.dz * a); };
    for (const [, h, , , V] of lista) { if (!h.vivo) continue; const e = { h, V, x0: V.m16[12], z0: V.m16[14] }; todos.push(e);
      if (h.huye || !h.bloque) { hechos[h.bando].push({ x: e.x0, z: e.z0, pts: muestras(h) }); continue; }
      let F = filas.get(h.bloque); if (!F) filas.set(h.bloque, F = []); (F[h.fila] || (F[h.fila] = [])).push(e); }
    for (const [b, F] of filas) { const Fx = Math.sin(b.yaw), Fz = -Math.cos(b.yaw), ya = hechos[b.bando]; let acum = 0;
      F.forEach((fila, k) => { if (!fila) return; let s = acum; const acum0 = acum;
        if (k > 0) {
          /* lo que puede tocarse (a menos de 1,4 m): sus lanzas contra mi eje, mi lanza contra su eje */
          const pares = fila.map(e => { const mios = muestras(e.h), suyas = [], mias = [];
            for (const o of ya) { if ((o.x - e.x0) ** 2 + (o.z - e.z0) ** 2 > 6.3) continue; for (const p of o.pts) if ((p[0] - e.x0) ** 2 + (p[1] - e.z0) ** 2 < 2) suyas.push(p);
              for (const p of mios) if ((p[0] - o.x) ** 2 + (p[1] - o.z) ** 2 < 2) mias.push([p[0] - o.x, p[1] - o.z]); }
            /* y los cuerpos: de los de delante y de los caídos no se acerca más de lo que ya estaba (ni a menos de 0,78 m) */
            const cuerpos = []; for (const o of ya) { const d0 = Math.hypot(o.x - e.x0, o.z - e.z0); if (d0 < 1.4) cuerpos.push([o.x, o.z, Math.min(0.78, d0)]); }
            for (const c of tendidos) { const d0 = aCaido(c, e.x0, e.z0); if (d0 < 1.4) cuerpos.push([c, null, Math.min(0.78, d0)]); }
            return { e, suyas, mias, cuerpos }; });
          const falta = at => { let def = 0, sx = -Fx * at, sz = -Fz * at;
            for (const { e, suyas, mias, cuerpos } of pares) { for (const p of suyas) def = Math.max(def, LIBRE - Math.hypot(p[0] - e.x0 - sx, p[1] - e.z0 - sz)); for (const p of mias) def = Math.max(def, LIBRE - Math.hypot(p[0] + sx, p[1] + sz));
              for (const [ox, oz, lim] of cuerpos) def = Math.max(def, lim - (oz === null ? aCaido(ox, e.x0 + sx, e.z0 + sz) : Math.hypot(ox - e.x0 - sx, oz - e.z0 - sz))); }
            return def; };
          let mejor = null; for (const p of PASOS) { if (p < acum) continue; const d = falta(p); if (!mejor || d < mejor.d - 1e-3) mejor = { p, d }; if (d <= 0) break; }
          s = mejor ? mejor.p : acum; acum = s; if (window.__dbgAparta) for (const e of fila) e.V.dbg = { s, d: mejor && +mejor.d.toFixed(2), d0: +falta(acum0).toFixed(2), acum0 }; }
        for (const e of fila) { e.V.m16[12] = e.x0 - Fx * s; e.V.m16[14] = e.z0 - Fz * s; }
        /* v8c: de la 2.ª fila atrás, dos vecinos de fila no quedan a menos de 0,84 m de lado (escudo con escudo, Polibio 18.29): se abren lo justo, como mucho 0,1 m cada uno */
        if (k > 0 && fila.length > 1) { const Lx = -Fz, Lz = Fx, u = e => e.V.m16[12] * Lx + e.V.m16[14] * Lz, f = e => e.V.m16[12] * Fx + e.V.m16[14] * Fz, mov = new Map(), ord = [...fila].sort((p, q) => u(p) - u(q));
          for (let it = 0; it < 4; it++) for (let i = 1; i < ord.length; i++) { const p = ord[i - 1], q = ord[i], du = u(q) - u(p); if (du >= 0.84 || Math.abs(f(q) - f(p)) > 0.5) continue;
            for (const [e, sg] of [[p, -1], [q, 1]]) { const ya0 = mov.get(e) || 0, dd = Math.max(-0.1, Math.min(0.1, ya0 + sg * (0.84 - du) / 2)) - ya0; mov.set(e, ya0 + dd); e.V.m16[12] += Lx * dd; e.V.m16[14] += Lz * dd; } } }
        for (const e of fila) ya.push({ x: e.V.m16[12], z: e.V.m16[14], pts: muestras(e.h) }); }); }
    /* andando, el paso se da poco a poco (no a saltos); con el reloj parado (momento congelado), entero */
    const k = dt > 0 ? Math.min(1, dt * 8) : 1;
    for (const { V, x0, z0 } of todos) { const tx = V.m16[12] - x0, tz = V.m16[14] - z0;
      V.sx = (V.ax || 0) + (tx - (V.ax || 0)) * k; V.sz = (V.az || 0) + (tz - (V.az || 0)) * k; V.ax = V.sx; V.az = V.sz; V.m16[12] = x0 + V.sx; V.m16[14] = z0 + V.sz; }
  }
  function lanzaDe(h) {
    const V = vis.get(h.id); if (!V || !V.m16 || V.k == null) return null; const f = C[V.k].ini + Math.round(V.f), b = (f * 36 + asta.iw) * 12, M = MOV.T, m = V.m16;
    const VC = V.vidaC && V.vidaT === V.cuT ? V.vidaC : null;   /* VIVA-3: la mano de la lanza va con el tronco */
    const pt = p => { let x = M[b] * p[0] + M[b + 1] * p[1] + M[b + 2] * p[2] + M[b + 3], y = M[b + 4] * p[0] + M[b + 5] * p[1] + M[b + 6] * p[2] + M[b + 7], z = M[b + 8] * p[0] + M[b + 9] * p[1] + M[b + 10] * p[2] + M[b + 11];
      if (VC && LANZA_VIDA) [x, y, z] = ap3(VC, [x, y, z]);
      return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]; };
    const punta = pt(asta.punta), regaton = pt(asta.regaton); return { punta, regaton, L: Math.hypot(punta[0] - regaton[0], punta[1] - regaton[1], punta[2] - regaton[2]) };
  }
  /* v8c: los cuadros (de toda la tabla) en que la cabeza entraría en su propio aspis (la misma cuenta que cabezaEscudo, con 0,5 cm de margen) */
  let METE = null;
  function mete(f) { if (!METE) { METE = new Set(); const nF = MOV.T.length / (36 * 12), pt = (f, h, p) => { const b = (f * 36 + h) * 12, M = MOV.T; return [M[b] * p[0] + M[b + 1] * p[1] + M[b + 2] * p[2] + M[b + 3], M[b + 4] * p[0] + M[b + 5] * p[1] + M[b + 6] * p[2] + M[b + 7], M[b + 8] * p[0] + M[b + 9] * p[1] + M[b + 10] * p[2] + M[b + 11]]; };
      for (let g = 0; g < nF; g++) { const c = pt(g, propio.iw, propio.ce), c2 = pt(g, propio.iw, [propio.ce[0] + propio.nor[0], propio.ce[1] + propio.nor[1], propio.ce[2] + propio.nor[2]]), p = pt(g, propio.ih, propio.cab);
        const n = [c2[0] - c[0], c2[1] - c[1], c2[2] - c[2]], d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], a = d[0] * n[0] + d[1] * n[1] + d[2] * n[2], rad = Math.hypot(d[0] - n[0] * a, d[1] - n[1] * a, d[2] - n[2] * a);
        if (rad < propio.rr - 0.015 && 0.10 - Math.abs(a) > 0.02) METE.add(g); } }
    return METE.has(f); }
  function cabezaEscudo(hombres) {
    const out = [], pt = (f, h, p) => { const b = (f * 36 + h) * 12, M = MOV.T; return [M[b] * p[0] + M[b + 1] * p[1] + M[b + 2] * p[2] + M[b + 3], M[b + 4] * p[0] + M[b + 5] * p[1] + M[b + 6] * p[2] + M[b + 7], M[b + 8] * p[0] + M[b + 9] * p[1] + M[b + 10] * p[2] + M[b + 11]]; };
    for (const h of hombres) { const V = vis.get(h.id); if (!V || !h.vivo || h.fuera || V.k == null) continue;
      const f = C[V.k].ini + Math.round(V.f), c = pt(f, propio.iw, propio.ce), c2 = pt(f, propio.iw, [propio.ce[0] + propio.nor[0], propio.ce[1] + propio.nor[1], propio.ce[2] + propio.nor[2]]), p = pt(f, propio.ih, propio.cab);
      const n = [c2[0] - c[0], c2[1] - c[1], c2[2] - c[2]], d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], a = d[0] * n[0] + d[1] * n[1] + d[2] * n[2], rad = Math.hypot(d[0] - n[0] * a, d[1] - n[1] * a, d[2] - n[2] * a), pen = 0.10 - Math.abs(a);
      if (rad < propio.rr - 0.02 && pen > 0.025) out.push({ id: h.id, fila: h.fila, clip: V.k, cuanto: Math.round(pen * 100) / 100 }); }
    return out;
  }
  /* OB-P1v10c · PRUEBA (CA12): talón y punta de cada pie, cabeza y muñeca derecha EN EL MUNDO como se pintan (la misma mezcla de cuadros que el
     sombreador: aCuadro y aMez), y el giro del pecho (3×3). null si no se pinta con el nivel fino este cuadro. Lo lee test/ob-p1-pies.test.mjs */
  let PTS = null;
  /* los vértices que se miden: talón y punta de cada pie (lo más bajo de la suela), cabeza, muñeca derecha y cadera; y el hueso del pecho */
  function pts() {
    if (PTS) return PTS; const nv = sa.niveles[0], j = nv.j, si = nv.geo.attributes.aSkinI, sw = nv.geo.attributes.aSkinW, po = nv.geo.attributes.position; PTS = {};
    for (const lado of ['L', 'R']) { const ib = j.huesos.indexOf('foot.' + lado), vs = []; for (let i = 0; i < po.count; i++) if (si.getX(i) === ib && sw.getX(i) > 0.9) vs.push(i);
      const y0 = Math.min(...vs.map(i => po.getY(i))), bajos = vs.filter(i => po.getY(i) < y0 + 0.03);
      PTS['talon' + lado] = bajos.reduce((m, i) => po.getZ(i) < po.getZ(m) ? i : m); PTS['punta' + lado] = bajos.reduce((m, i) => po.getZ(i) > po.getZ(m) ? i : m); }
    for (const [k, nom, alto] of [['cabeza', 'head', 1], ['mano', 'wrist.R', 0], ['manoL', 'wrist.L', 0], ['cadera', 'spine05', 0]]) { const ib = j.huesos.indexOf(nom); let m = -1; for (let i = 0; i < po.count; i++) if (si.getX(i) === ib && sw.getX(i) > 0.9 && (m < 0 || (alto && po.getY(i) > po.getY(m)))) m = i; PTS[k] = m; }
    /* CERCA-2 · el CANTO del aspis: 16 vértices del borde de la cara (uno por sector de 22,5°) y el del centro, para que el chispazo nazca en el canto de verdad */
    { const idx = nv.idx0 || nv.geo.index.array, vs = new Set(); let t = 0; for (const [nom, k] of Object.entries(j.piezas)) { if (nom === 'escudo_frenteb') for (let q = t * 3; q < (t + k) * 3; q++) vs.add(idx[q]); t += k; }
      const L = [...vs], P3 = v => [po.getX(v), po.getY(v), po.getZ(v)], ce = [0, 1, 2].map(r => L.reduce((a, v) => a + P3(v)[r], 0) / L.length), dd = v => Math.hypot(...P3(v).map((x, r) => x - ce[r]));
      const rr = Math.max(...L.map(dd)), cen = L.reduce((m, v) => dd(v) < dd(m) ? v : m), bo = L.filter(v => dd(v) > rr * 0.95);
      const a0 = P3(bo[0]).map((x, r) => x - ce[r]), l0 = Math.hypot(...a0), e1 = a0.map(x => x / l0), b0 = P3(bo[Math.floor(bo.length / 3)]).map((x, r) => x - ce[r]);
      const nr = [e1[1] * b0[2] - e1[2] * b0[1], e1[2] * b0[0] - e1[0] * b0[2], e1[0] * b0[1] - e1[1] * b0[0]], ln = Math.hypot(...nr) || 1, n = nr.map(x => x / ln), e2 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
      const sec = new Array(16).fill(-1); for (const v of bo) { const d = P3(v).map((x, r) => x - ce[r]), g = Math.floor(((Math.atan2(d[0] * e2[0] + d[1] * e2[1] + d[2] * e2[2], d[0] * e1[0] + d[1] * e1[1] + d[2] * e1[2]) / (2 * Math.PI)) + 1) % 1 * 16); if (sec[g] < 0) sec[g] = v; }
      PTS.aspisC = cen; sec.forEach((v, g) => { if (v >= 0) PTS['canto' + g] = v; }); }
    PTS.pecho = j.huesos.indexOf('spine03'); return PTS;
  }
  /* un vértice del nivel fino en el cuadro f de la tabla (espacio del modelo) */
  const enCuadro = (v, f) => { const nv = sa.niveles[0], nb = nv.j.huesos.length, M = tablas[0].T, si = nv.geo.attributes.aSkinI, sw = nv.geo.attributes.aSkinW, po = nv.geo.attributes.position, p = [po.getX(v), po.getY(v), po.getZ(v)], q = [0, 0, 0];
    for (let n = 0; n < 4; n++) { const wk = sw.getComponent(v, n); if (wk <= 0) continue; const b = (f * nb + si.getComponent(v, n)) * 12; for (let r = 0; r < 3; r++) q[r] += wk * (M[b + r * 4] * p[0] + M[b + r * 4 + 1] * p[1] + M[b + r * 4 + 2] * p[2] + M[b + r * 4 + 3]); }
    return q; };
  /* OB-P1v10c · PRUEBA (CA12): la zancada de cada ciclo medida en la suela que se pinta (lo que el pie apoyado se va hacia atrás en una vuelta),
     para compararla con la del horneado (C[k].zancada). Solo se mide: elige sigue con la del horneado */
  const ZR = {};
  { const P = pts(), Q = ['talonL', 'puntaL', 'talonR', 'puntaR'];
    for (const [k, c] of Object.entries(C)) { if (!c.bucle || !(c.zancada > 0.2)) continue;
      const fr = []; for (let f = 0; f < c.n; f++) fr.push(Q.map(q => enCuadro(P[q], c.ini + f)));
      /* cada punto de la suela, en los cuadros en que está en el suelo (a < 1,5 cm de lo más bajo que llega): cuánto se va hacia atrás por cuadro */
      const vs = []; Q.forEach((q, i) => { const y0 = Math.min(...fr.map(e => e[i][1])); for (let f = 1; f < c.n; f++) if (fr[f][i][1] < y0 + 0.015 && fr[f - 1][i][1] < y0 + 0.015) vs.push(fr[f - 1][i][2] - fr[f][i][2]); });
      vs.sort((a, b) => a - b); const med = vs.length > 6 ? vs[vs.length >> 1] : 0;
      if (med > 0) ZR[k] = { z: med * (c.n - 1) }; } }
  /* v10c2 · CA12 · LOS PIES NO RESBALAN: IK DE DOS HUESOS POR PIERNA (decisión del usuario, 05/12). La raíz y el tronco se pintan como antes;
     solo cambian muslo, espinilla y pie. Cada pie tiene su ancla en el mundo:
     · CLAVADO: mientras la animación lo tiene en el suelo (talón o punta cerca de lo más bajo que llega en ese movimiento), el punto que apoya
       (talón o punta, el más bajo) no se mueve del mundo; la IK lleva el tobillo donde toca. Si la animación rueda el pie del talón a la punta, el
       ancla pasa a la punta donde está (sin salto).
     · SUELTO: al levantarlo la animación, lo que lo separaba de ella se funde a 0 (0,1–0,25 s); al volver a apoyar, el ancla nueva es donde cae.
     · PASO CORTO: si el ancla se queda a más de 20 cm de donde la animación pondría el pie (o la pierna no llega), el pie se suelta y vuela al
       sitio nuevo en 0,25 s, levantándose 7 cm, un poco por delante si el hombre se mueve; luego se vuelve a clavar.
     Las correcciones (espacio del modelo) van a la textura de la tropa (texIK); HO.cuerpo las aplica igual que el sombreador. */
  let IK = null; const ikDatos = () => IK || (IK = (() => {
    const TT = MOV.T, NF = MOV.j.cuadros, NB = 36, fila = (f, b) => TT.subarray((f * NB + b) * 12, (f * NB + b) * 12 + 12);
    /* la articulación entre dos huesos: el punto (en reposo) que los dos llevan al mismo sitio en todos los cuadros (mínimos cuadrados) */
    const piv = (a, b) => { const N = [0, 0, 0, 0, 0, 0, 0, 0, 0], r = [0, 0, 0];
      for (let f = 0; f < NF; f += 2) { const A = fila(f, a), B = fila(f, b);
        for (let i = 0; i < 3; i++) { const row = [A[i * 4] - B[i * 4], A[i * 4 + 1] - B[i * 4 + 1], A[i * 4 + 2] - B[i * 4 + 2]], d = B[i * 4 + 3] - A[i * 4 + 3];
          for (let p = 0; p < 3; p++) { r[p] += row[p] * d; for (let q = 0; q < 3; q++) N[p * 3 + q] += row[p] * row[q]; } } }
      const Mi = inv3([N[0], N[1], N[2], 0, N[3], N[4], N[5], 0, N[6], N[7], N[8], 0]); return [0, 1, 2].map(i => Mi[i * 4] * r[0] + Mi[i * 4 + 1] * r[1] + Mi[i * 4 + 2] * r[2]); };
    const P = pts(), po = sa.niveles[0].geo.attributes.position, rv = v => [po.getX(v), po.getY(v), po.getZ(v)], o = {};
    for (const [L, b0] of [['L', 1], ['R', 7]]) {
      const lado = { hb: [b0 + 1, b0 + 2, b0 + 3, b0 + 4, b0 + 5], cad: piv(b0, b0 + 1), rod: piv(b0 + 2, b0 + 3), tob: piv(b0 + 4, b0 + 5), talon: rv(P['talon' + L]), punta: rv(P['punta' + L]), min: {} };
      /* lo más bajo que llegan talón y punta en cada movimiento (espacio del modelo) */
      for (const [k, c] of Object.entries(C)) { let mt = 9, mp = 9; for (let f = 0; f < c.n; f++) { const F = fila(c.ini + f, b0 + 5); mt = Math.min(mt, ap3(F, lado.talon)[1]); mp = Math.min(mp, ap3(F, lado.punta)[1]); } lado.min[k] = [mt, mp]; }
      const de = Object.entries(lado.min).filter(([k]) => !/^(caer|huir|morir)/.test(k)).map(e => e[1]); lado.gmin = [Math.min(...de.map(v => v[0])), Math.min(...de.map(v => v[1]))];
      o[L] = lado; }
    /* VIVA-3: la cintura (spine05–spine04) y el hombro del escudo (shoulder01.L–upperarm01.L), en reposo: pivotes del tronco y del brazo (vida.js) */
    const sano = (v, y0, y1) => v.every(Number.isFinite) && Math.abs(v[0]) < 0.4 && v[1] > y0 && v[1] < y1 && Math.abs(v[2]) < 0.4;
    const ci = piv(13, 14), ho = piv(19, 20); o.cin = sano(ci, 0.8, 1.35) ? ci : [0, 1.05, 0]; o.hom = sano(ho, 1.2, 1.6) ? ho : [0.17, 1.42, 0];
    return o; })());
  const IKMI = new THREE.Matrix4();
  const nrm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  /* la mezcla de cuadros que pinta el sombreador (aCuadro y aMez), de un hueso de la tabla de captura */
  const mezcla = (cu, b) => { const [fa, fb, w, mf, mw] = cu, o = new Array(12).fill(0), TT = MOV.T;
    for (const [f, k] of [[fa, (1 - w) * (1 - mw)], [fb, w * (1 - mw)], [mf, mw]]) { if (k <= 0) continue; const s = (f * 36 + b) * 12; for (let q = 0; q < 12; q++) o[q] += k * TT[s + q]; } return o; };
  /* IK de dos huesos (espacio del modelo): lleva el tobillo a obj con la rodilla hacia donde la pone la animación. → [muslo, espinilla, pie] (3×4) y lo que falta para llegar (m) */
  function dosHuesos(lado, B, obj) {
    const H = ap3(B[0], lado.cad), K = ap3(B[1], lado.rod), A = ap3(B[3], lado.tob), l1 = Math.hypot(...resta(K, H)), l2 = Math.hypot(...resta(A, K));
    const D = resta(obj, H), d0 = Math.hypot(...D), d = Math.min(Math.max(d0, Math.abs(l1 - l2) + 0.02), (l1 + l2) * 0.999), u = nrm(D), Tc = [H[0] + u[0] * d, H[1] + u[1] * d, H[2] + u[2] * d];
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), hk = Math.sqrt(Math.max(0, l1 * l1 - a * a)), pk = resta(K, H), pu = pk[0] * u[0] + pk[1] * u[1] + pk[2] * u[2];
    let n = [pk[0] - u[0] * pu, pk[1] - u[1] * pu, pk[2] - u[2] * pu]; if (Math.hypot(...n) < 1e-4) n = [0, 0, 1]; n = nrm(n);
    const K2 = [H[0] + u[0] * a + n[0] * hk, H[1] + u[1] * a + n[1] * hk, H[2] + u[2] * a + n[2] * hk];
    const C1 = sobre(de2(nrm(pk), nrm(resta(K2, H))), H), A1 = ap3(C1, A), C2 = mul(sobre(de2(nrm(resta(A1, K2)), nrm(resta(Tc, K2))), K2), C1);
    return { C: [C1, C2, [1, 0, 0, Tc[0] - A[0], 0, 1, 0, Tc[1] - A[1], 0, 0, 1, Tc[2] - A[2]]], falta: d0 - d, Tc }; }
  const IK_SUELTA = 0.05, IK_CLAVA = 0.035, IK_LEJOS = 0.2, IK_PASO = 0.25, IK_ALTO = 0.07, IK_ANTES = 0.05;
  /* → las seis matrices (Float32Array 72) o null (sin IK: identidad) */
  const rotY = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; }, vuelta = a => Math.atan2(Math.sin(a), Math.cos(a));
  /* suelta un pie: vuela de donde se pinta a donde lo pone la animación (más dE), levantándose «alto», en «dur» s */
  /* al clavarse, el pie que llega corriendo a más de 7 cm por cuadro no se para de golpe: se desliza lo que le sobra, el 70 % cada cuadro */
  const llega = (st, Aw) => { st.g = null; if (!st.pa) return; const v = [Aw[0] + st.d[0] - st.pa[0], Aw[2] + st.d[2] - st.pa[1]], l = Math.hypot(v[0], v[1]); if (l > 0.07) { const k = (l - 0.07) / 0.7 / l; st.g = [v[0] * k, 0, v[1] * k]; } };
  /* suelta un pie: vuela en «dur» s de donde se pinta (en el mundo) a donde lo pone la animación (más dE), levantándose «alto» en arco */
  const suelta = (st, t, dur, alto, dE) => { st.modo = 'paso'; st.t0 = t; st.dur = dur; st.alto = alto; st.d0 = st.d.slice(); st.P0 = st.pa ? st.pa.slice() : null; st.D0 = st.D; st.dE = dE; };
  /* v10c3 · CA12: la mezcla lineal de dos cuadros con el pie girado distinto lo encoge (hasta 4 cm la punta, encaja2 desde lanzada2) y la punta
     se arrastra hacia el talón clavado. Al pie clavado se le pone el ortonormal (descomposición polar), con el tobillo en su sitio; .encoge si cambia algo.
     Solo clavado (k = 1); al soltarse vuelve a la mezcla en 0,2 s (k baja): en el aire, el ortonormal de dos giros muy distintos gira de golpe (saltos) */
  function ortoPie(M, tob, k = 1) {
    if (k <= 0) return Object.assign(M.slice(), { encoge: false });
    let R = [M[0], M[1], M[2], M[4], M[5], M[6], M[8], M[9], M[10]];
    for (let it = 0; it < 6; it++) { const I = inv3([R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0]); R = R.map((x, i) => 0.5 * (x + I[(i % 3) * 4 + ((i / 3) | 0)])); }
    let dif = 0; for (let i = 0; i < 9; i++) dif = Math.max(dif, Math.abs(R[i] - M[(i / 3 | 0) * 4 + i % 3]));
    const A = ap3(M, tob), o = [R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0]; for (let r = 0; r < 3; r++) o[r * 4 + 3] = A[r] - (o[r * 4] * tob[0] + o[r * 4 + 1] * tob[1] + o[r * 4 + 2] * tob[2]);
    if (dif < 0.01) return Object.assign(M.slice(), { encoge: false }); return Object.assign(o.map((x, i) => M[i] + (x - M[i]) * k), { encoge: true }); }
  /* VIVA-3 · LA VIDA (vida.js): el tronco gira sobre la cintura (tal como la pone la animación en este cuadro) y el brazo del escudo sobre su
     hombro; en el espacio del modelo, después del hueso, como la IK. → 24 números (tronco; tronco × brazo) o null si no hay nada que mover */
  const VIDA_A = new Float32Array(24), m33 = (A, B) => { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return o; };
  function vidaArriba(V, o) {
    if (!o || !V.cu || Math.abs(o.tr) + Math.abs(o.tl) + Math.abs(o.es) < 1e-4) return null;
    const D = ikDatos(), Pc = ap3(mezcla(V.cu, 13), D.cin), Ph = ap3(mezcla(V.cu, 19), D.hom);
    const Ct = sobre(m33(giroEje([0, 0, 1], o.tl), giroEje([1, 0, 0], o.tr)), Pc);
    const Ra = o.es >= 0 ? giroEje([1, 0, 0], -o.es) : m33(giroEje([0, 0, 1], -0.9 * o.es), giroEje([1, 0, 0], 0.2 * o.es));   /* alza: arriba y adelante; cae: abajo y afuera */
    VIDA_A.set(Ct, 0); VIDA_A.set(mul(Ct, sobre(Ra, Ph)), 12); return VIDA_A; }
  const MV = new THREE.Matrix4(), MC = new THREE.Matrix4();
  /* → las seis matrices (Float32Array 72) o null (sin IK: identidad) */
  function piesIK(h, V, t, dt, ok) {
    if (dt <= 0) { V.ik = null; V.ikC = null; return null; }   /* reloj parado: todo como antes */
    if (!ok && !V.ik) { V.ikC = null; return null; }
    const nuevo = () => ({ modo: 'suelto', d: [0, 0, 0], D: 0, D0: 0, t0: -9 });
    const S = V.ik || (V.ik = { L: nuevo(), R: nuevo(), C: new Float32Array(72) });
    const m = V.m16; IKMI.fromArray(m).invert(); const mi = IKMI.elements;
    const W = p => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
    const Mo = p => [mi[0] * p[0] + mi[4] * p[1] + mi[8] * p[2] + mi[12], mi[1] * p[0] + mi[5] * p[1] + mi[9] * p[2] + mi[13], mi[2] * p[0] + mi[6] * p[1] + mi[10] * p[2] + mi[14]];
    const vx = S.px != null ? (m[12] - S.px) / dt : 0, vz = S.px != null ? (m[14] - S.pz) / dt : 0; S.px = m[12]; S.pz = m[14];
    let alguno = false;
    for (const L of ['L', 'R']) {
      const lado = ikDatos()[L], st = S[L], otro = S[L === 'L' ? 'R' : 'L'], B = lado.hb.map(b => mezcla(V.cu, b)), B4m = B[4], B4o = ortoPie(B4m, lado.tob, st.ko = st.modo === 'clavado' ? 1 : Math.max(0, (st.ko || 0) - dt / 0.2)), mw = V.cu[4], m1 = lado.min[V.k] || lado.gmin, m0 = (V.pk && lado.min[V.pk]) || m1, mn = [0, 1].map(q => Math.min(0.045, Math.max(0, m1[q] * (1 - mw) + m0[q] * mw)));
      B[4] = B4o; const Am = ap3(B[3], lado.tob), Aw = W(Am), tw = W(ap3(B[4], lado.talon)), pw = W(ap3(B[4], lado.punta)), lat = [m[0] * B[4][0] + m[4] * B[4][4] + m[8] * B[4][8], m[2] * B[4][0] + m[6] * B[4][4] + m[10] * B[4][8]], psi = Math.atan2(lat[0], lat[1]);   /* el rumbo del pie, por su eje de lado (no se pierde de puntillas) */
      /* lo que talón y punta (de la animación) se levantan de lo más bajo que llegan en este movimiento (entre el suelo y 4,5 cm: de puntillas, el talón no apoya) */
      const hT = (tw[1] - m[13]) / V.tl - mn[0], hP = (pw[1] - m[13]) / V.tl - mn[1], baja = Math.min(hT, hP);
      const vy = st.hT != null ? Math.abs(hT <= hP ? hT - st.hT : hP - st.hP) / dt : 0; st.hT = hT; st.hP = hP;
      const enSuelo = ok && baja < (st.modo === 'clavado' || st.modo === 'paso' ? IK_SUELTA : IK_CLAVA);
      /* dónde se pinta un punto del pie: el tobillo de la animación más d, y el pie girado D sobre la vertical (rumbo clavado) */
      const pinta = p => { const r = rotY([p[0] - Aw[0], p[1] - Aw[1], p[2] - Aw[2]], st.D); return [Aw[0] + st.d[0] + r[0], Aw[1] + st.d[1] + r[1], Aw[2] + st.d[2] + r[2]]; };
      const clavar = () => { st.modo = 'clavado'; st.tC = t; st.dC = null; st.punto = hT <= hP ? 'talon' : 'punta'; st.A = pinta(st.punto === 'talon' ? tw : pw); st.psiA = psi + st.D; llega(st, Aw); };
      if (st.modo === 'clavado') {
        if (!enSuelo) { const l = Math.hypot(st.d[0], st.d[2]); suelta(st, t, Math.min(0.25, Math.max(0.12, l / 0.9)), Math.min(IK_ALTO, 0.02 + 0.5 * l), [0, 0, 0]); }
        else {
          /* rueda del talón a la punta (o al revés): el ancla pasa al punto que apoya, donde se pinta ahora */
          /* el punto que apoya no se mueve del mundo ni gira; la altura la lleva la animación */
          const clava = () => { const c = st.punto === 'talon' ? tw : pw; st.D = vuelta(st.psiA - psi); const r = rotY([Aw[0] - c[0], 0, Aw[2] - c[2]], st.D); st.d = [st.A[0] + r[0] - Aw[0], 0, st.A[2] + r[2] - Aw[2]]; };
          if (st.g) { st.A[0] += st.g[0] * 0.7; st.A[2] += st.g[2] * 0.7; st.g[0] *= 0.3; st.g[2] *= 0.3; if (Math.hypot(st.g[0], st.g[2]) < 0.002) st.g = null; }
          clava(); if (!st.dC) st.dC = st.d.slice(); const usa = st.punto === 'talon' ? (hT > hP + 0.012 ? 'punta' : 'talon') : (hP > hT + 0.012 ? 'talon' : 'punta');
          if (usa !== st.punto) { st.A = pinta(usa === 'talon' ? tw : pw); st.punto = usa; clava(); } } }
      if (st.modo === 'paso') {   /* (también el cuadro en que se suelta: sale de donde se pintaba) */
        /* en planta, de donde estaba EN EL MUNDO a donde lo pone la animación (más dE); en alto, sobre la animación, con el arco */
        const u = Math.min(1, (t - st.t0) / st.dur), e = ss(u), q0 = st.P0 ? [st.P0[0] - Aw[0], st.P0[1] - Aw[2]] : [st.d0[0], st.d0[2]];
        st.d = [q0[0] * (1 - e) + st.dE[0] * e, st.d0[1] * (1 - e) + st.alto * Math.sin(Math.PI * u) * V.tl, q0[1] * (1 - e) + st.dE[2] * e]; st.D = st.D0 * (1 - e);
        if (u >= 1) { st.modo = 'suelto'; st.d0 = [st.dE[0], 0, st.dE[2]]; st.P0 = null; st.D0 = 0; st.t0 = t; st.dur = 0.15; st.d = st.d0.slice(); st.D = 0;
          if (enSuelo) clavar(); } }   /* cae al suelo: se clava donde cae (lo que va por delante de la animación se queda) */
      else if (st.modo === 'suelto') { const u = Math.min(1, (t - st.t0) / (st.dur || 0.1)), e = 1 - ss(u); st.d = [(st.d0 || [0, 0, 0])[0] * e, 0, (st.d0 || [0, 0, 0])[2] * e]; st.D = (st.D0 || 0) * e; if (enSuelo) clavar(); }
      /* la IK: el tobillo, donde lo pone la animación más d */
      const obj = Mo([Aw[0] + st.d[0], Aw[1] + st.d[1], Aw[2] + st.d[2]]), r = dosHuesos(lado, B, obj);
      /* demasiado lejos de la animación, o la pierna no llega: paso corto (un poco por delante si el hombre se mueve; no los dos pies a la vez) */
      const lejos = Math.hypot(st.d[0], st.d[2]), crece = st.lej != null ? Math.max(0, lejos - st.lej) / dt : 0, fcrece = st.falta != null ? Math.max(0, r.falta - st.falta) / dt : 0; st.lej = lejos;
      /* v10c3 · CA12: se adelanta a lo que se va a desfasar en IK_ANTES s (el que trastabilla hacia atrás no espera a que la pierna se quede corta) */
      if (st.modo === 'clavado' && (lejos + crece * IK_ANTES > IK_LEJOS || r.falta + fcrece * IK_ANTES > 0.012) && (otro.modo !== 'paso' || lejos > IK_LEJOS * 1.4)) {
        /* el paso corto va (en el mundo) adonde irá el pie de la animación al acabarlo y un poco más allá (hasta 15 cm): así tarda en volver a desfasarse */
        const vl = Math.hypot(vx, vz), k = vl > 0.05 ? Math.min(0.12, vl * 0.15) / vl : 0; suelta(st, t, IK_PASO, IK_ALTO, [vx * k, 0, vz * k]); }   /* un poco por delante si el hombre se mueve */
      const hay0 = lejos > 1e-4 || Math.abs(st.d[1]) > 1e-4 || Math.abs(st.D) > 1e-4, hay = hay0 || B4o.encoge; if (hay) alguno = true;
      /* el pie: girado D sobre la vertical por el tobillo de la animación y llevado adonde llega la IK */
      if (!hay0 && hay) r.C = [ID12, ID12, mul(B4o, inv3(B4m))];
      else if (hay) { const c = Math.cos(st.D), s = Math.sin(st.D), Tc = r.Tc, R = [c, 0, s, 0, 1, 0, -s, 0, c], RA = [R[0] * Am[0] + R[2] * Am[2], Am[1], R[6] * Am[0] + R[8] * Am[2]];
        r.C[2] = [c, 0, s, Tc[0] - RA[0], 0, 1, 0, Tc[1] - RA[1], -s, 0, c, Tc[2] - RA[2]];
        /* v10c3 · y al pie de la mezcla (que encoge) se le pone el ortonormal: C·B4m = (giro D por el tobillo, llevado a Tc)·B4o */
        if (B4o.encoge) { const G = r.C[2], Mf = mul(mul(G, B4o), inv3(B4m)); r.C[2] = Mf; } }
      const pa = [Aw[0] + st.d[0], Aw[2] + st.d[2]]; st.vel = st.pa ? [(pa[0] - st.pa[0]) / dt, (pa[1] - st.pa[1]) / dt] : [0, 0]; st.pa = pa; st.falta = r.falta;
      const o = L === 'L' ? 0 : 36; for (let q = 0; q < 3; q++) S.C.set(hay ? r.C[q] : ID12, o + q * 12);
    }
    if (!ok && !alguno && S.L.modo === 'suelto' && S.R.modo === 'suelto') { V.ik = null; V.ikC = null; return null; }
    if (!ok) for (const L of ['L', 'R']) if (S[L].modo === 'clavado') suelta(S[L], t, 0.15, 0.02, [0, 0, 0]);
    V.ikC = alguno ? S.C : null; V.ikT = V.cuT; return V.ikC;
  }
  /* OB-P1v10c · PRUEBA (CA12): talón y punta de cada pie, cabeza y muñeca derecha EN EL MUNDO como se pintan (la misma mezcla de cuadros que el
     sombreador: aCuadro y aMez), y el giro del pecho (3×3). null si no se pinta este cuadro. Lo lee test/ob-p1-pies.test.mjs */
  function cuerpo(h) {
    const V = vis.get(h.id); if (!V || !V.m16 || !V.cu || V.pintado == null) return null;
    const P = pts(), nb = sa.niveles[0].j.huesos.length, M = tablas[0].T;
    const [fa, fb, w, mf, mw] = V.cu, pesos = [[fa, (1 - w) * (1 - mw)], [fb, w * (1 - mw)], [mf, mw]], m = V.m16, o = {};
    const mundo = (x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
    /* v10c2 · CA12: con la IK de las piernas, como el sombreador: a cada hueso de pierna se le antepone su corrección (V.ikC) */
    const g0 = sa.niveles[0].geo.attributes, si = g0.aSkinI, sw = g0.aSkinW, po = g0.position, C6 = V.ikC && V.ikT === V.cuT ? V.ikC : null;
    const VC = V.vidaC && V.vidaT === V.cuT ? V.vidaC : null;   /* VIVA-3: el tronco y el brazo del escudo, como el sombreador (nivel fino: brazo izquierdo 19–43) */
    const corr = b => { if (b >= 14) return VC ? VC.slice(b >= 19 && b <= 43 ? 12 : 0, b >= 19 && b <= 43 ? 24 : 12) : null; if (!C6 || b < 2 || b > 12 || b === 7) return null; const s = b < 7 ? (b < 4 ? 0 : b < 6 ? 1 : 2) : (b < 10 ? 3 : b < 12 ? 4 : 5); return Array.from(C6.subarray(s * 12, s * 12 + 12)); };
    for (const [k, v] of Object.entries(P)) { if (k === 'pecho') continue; const q = [0, 0, 0], p0 = [po.getX(v), po.getY(v), po.getZ(v)];
      for (let n = 0; n < 4; n++) { const wk = sw.getComponent(v, n); if (wk <= 0) continue; const b = si.getComponent(v, n); let Bm = new Array(12).fill(0);
        for (const [f, pf] of pesos) { if (pf <= 0) continue; const s = (f * nb + b) * 12; for (let r = 0; r < 12; r++) Bm[r] += pf * M[s + r]; }
        const Cb = corr(b); if (Cb) Bm = mul(Cb, Bm); const e = ap3(Bm, p0); for (let r = 0; r < 3; r++) q[r] += wk * e[r]; }
      o[k] = mundo(q[0], q[1], q[2]); }
    const R = new Array(9).fill(0); for (const [f, pf] of pesos) { if (pf <= 0) continue; const b = (f * nb + P.pecho) * 12; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R[r * 3 + c] += pf * M[b + r * 4 + c]; }
    const W = new Array(9).fill(0); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) W[r * 3 + c] += m[k * 4 + r] / V.tl * R[k * 3 + c];
    o.pecho = W; o.raiz = [m[12], m[13], m[14]]; o.f = +V.f.toFixed(2); o.k = V.k; o.fam = V.fam; o.t = V.cuT; o.mez = +mw.toFixed(3); o.dbg = V.ik ? ['L', 'R'].map(L => V.ik[L].modo[0] + (V.ik[L].punto || '-')[0] + Math.round(Math.hypot(V.ik[L].d[0], V.ik[L].d[2]) * 100) + '/' + (V.ik[L].hT != null ? Math.round(Math.min(V.ik[L].hT, V.ik[L].hP) * 1000) : '') + (V.ik[L].falta > 0.001 ? 'F' + Math.round(V.ik[L].falta * 100) : '') ).join(' ') + (C6 ? '' : ' sinC') + (V.pk ? ' <' + V.pk + Math.round(V.pf) + '/' + (V.dur || 0).toFixed(2) : '') : null; return o;
  }
  /* OB-P1v10c · PRUEBA (CA23, la fila viva): los n más cercanos a la cámara de cada bando, con su movimiento (clip = variante), su grupo
     (estocada, empuje u otro), dónde va de su ciclo (s) y cuánto lleva sin cambiar de postura (s); y cada par de vecinos (< 1,3 m, mismo bando)
     con su desfase: ∞ si hacen movimientos distintos o el mismo a otro compás (ritmos que difieren > 25 %); si no, la distancia en segundos entre sus cuadros (en la vuelta, si es ciclo) */
  function fila(hombres, camara, ahora, n = 6) {
    const cx = camara.position.x, cz = camara.position.z, sel = [];
    for (const b of ['a', 'b']) sel.push(...hombres.filter(h => h.bando === b && h.vivo && !h.fuera && !h.huye && vis.get(h.id) && vis.get(h.id).pintado != null).sort((p, q) => Math.hypot(p.x - cx, p.z - cz) - Math.hypot(q.x - cx, q.z - cz)).slice(0, n));
    const grupo = k => /^(estoca|lanzada)/.test(k) ? 'estocada' : /^(empuje|incl)/.test(k) ? 'empuje' : /^encaja/.test(k) ? 'rehace' : 'otro';
    const H = sel.map(h => { const V = vis.get(h.id), c = C[V.k], fps = Math.max(1, Math.abs(V.v) || c.fps); return { id: h.id, bando: h.bando, fila: h.fila, col: h.col, x: h.x, z: h.z, k: V.k, grupo: grupo(V.k), f: V.f, fps, bucle: !!c.bucle, n: c.n, quieto: +(ahora - (V.mov ?? ahora)).toFixed(2) }; });
    const pares = []; for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) { const p = H[i], q = H[j]; if (p.bando !== q.bando || Math.hypot(p.x - q.x, p.z - q.z) > 1.3) continue;
      let d = Infinity; if (p.k === q.k && Math.abs(p.fps - q.fps) <= 0.25 * (p.fps + q.fps) / 2) { let df = Math.abs(p.f - q.f); if (p.bucle) df = Math.min(df, p.n - 1 - df); d = df / ((p.fps + q.fps) / 2); }
      pares.push({ a: p.id, b: q.id, k: p.k === q.k ? p.k : p.k + '|' + q.k, desfase: d }); }
    const vari = g => new Set(H.filter(e => e.grupo === g).map(e => e.k)).size;
    return { hombres: H, pares, estocadas: vari('estocada'), empujes: vari('empuje'), maxQuieto: Math.max(0, ...H.map(e => e.quieto)) };
  }
  /* OB-P1v10d · PRUEBA (CA24): LAS MANOS, MEDIDAS con las matrices que se pintan (la tabla de huesos de su nivel y la misma mezcla de cuadros que
     el sombreador: aCuadro y aMez). Por hombre (los n más cercanos a la cámara que se pintan este cuadro):
     · palma–asta: lo que separa del eje del asta la palma derecha (media de sus 6 puntos más cercanos al eje), en cm; asta con mano = ≤ 2 cm;
     · dedos: cuánto se cierran índice, corazón y anular respecto a la mano abierta del modelo (grados, media), en cada mano. En los niveles sin
       dedos se mide sobre la malla cerrada por cierraMalla (manos.js): el vértice que hace de punta de cada dedo;
     · aspis: lo que separa la abrazadera (porpax, «escudo_asa») del eje del antebrazo izquierdo (cm), y la palma izquierda de la antilabé (cm) */
  const MANO = [];
  function manoDe(i) {
    if (MANO[i]) return MANO[i];
    const nv = sa.niveles[i], j = nv.j, g = nv.geo.attributes, po = g.position, si = g.aSkinI, sw = g.aSkinW, pz = piezasDe(nv), fino = sa.niveles[0], pzf = piezasDe(fino), gf = fino.geo.attributes;
    const P = v => [po.getX(v), po.getY(v), po.getZ(v)], Pf = v => [gf.position.getX(v), gf.position.getY(v), gf.position.getZ(v)], ih = n => j.huesos.indexOf(n);
    const med = vs => { const c = [0, 0, 0]; for (const p of vs) for (let k = 0; k < 3; k++) c[k] += p[k] / vs.length; return c; };
    const pesos = v => { const o = []; for (let k = 0; k < 4; k++) { const w = sw.getComponent(v, k); if (w > 0) o.push([si.getComponent(v, k), w]); } return o; };
    const dom = v => { let m = -1, h = -1; for (const [b, w] of pesos(v)) if (w > m) { m = w; h = b; } return h; };
    /* el asta en reposo (después de adelantar la lanza): su eje y su radio */
    const ast = (() => { const a = med(pzf.lanza_regaton.map(Pf)), b = med(pzf.lanza_punta.map(Pf)), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...u); return { a, u: u.map(x => x / l) }; })();
    const aEje = (p, a, u) => { const q = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], t = q[0] * u[0] + q[1] * u[1] + q[2] * u[2]; return Math.hypot(q[0] - u[0] * t, q[1] - u[1] * t, q[2] - u[2] * t); };
    let rs = 0; for (const v of pzf.lanza_asta) rs = Math.max(rs, aEje(Pf(v), ast.a, ast.u));
    const o = { i, nb: j.huesos.length, wR: ih('wrist.R'), wL: ih('wrist.L'), codoL: ih('lowerarm01.L'), ast, rs, dedos: {} };
    /* la palma de cada mano: piel cuyo hueso es la muñeca o un metacarpo de ese lado, cerca del cilindro que agarra (en reposo) */
    for (const L of ['R', 'L']) {
      const hs = new Set(j.huesos.map((n, k) => (n === 'wrist.' + L || n.startsWith('metacarpal') && n.endsWith('.' + L)) ? k : -1).filter(k => k >= 0));
      const cil = L === 'R' ? { a: ast.a, u: ast.u } : AG && { a: AG.cil.L.c0, u: AG.cil.L.u };
      if (!cil) continue;
      const cand = pz.piel.filter(v => hs.has(dom(v))).map(v => [v, aEje(P(v), cil.a, cil.u)]);
      cand.sort((x, y) => x[1] - y[1]); o['palma' + L] = cand.slice(0, 6).map(x => x[0]); o['cil' + L] = cil;
      /* los dedos índice, corazón y anular: nudillo y punta abiertos (fino, en reposo); la punta que se mide: el hueso de la última falange
         (fino) o el vértice de la malla cerrada más cercano a donde la deja el agarre (sin dedos) */
      if (AG && AG.dedos[L]) o.dedos[L] = [1, 2, 3].map(n => { const f = AG.dedos[L][n], j1 = f.pts[0], tip = f.pts[3];
        if (i === 0) return { j1, tip, b: f.b[2] };
        const K = AG.K.get(f.b[2]), ce = [K[0] * tip[0] + K[1] * tip[1] + K[2] * tip[2] + K[3], K[4] * tip[0] + K[5] * tip[1] + K[6] * tip[2] + K[7], K[8] * tip[0] + K[9] * tip[1] + K[10] * tip[2] + K[11]];
        let m = 1e9, vm = -1; for (let v = 0; v < po.count; v++) { const hv = dom(v); if (hv !== ih('wrist.' + L)) continue; const d = (po.getX(v) - ce[0]) ** 2 + (po.getY(v) - ce[1]) ** 2 + (po.getZ(v) - ce[2]) ** 2; if (d < m) { m = d; vm = v; } }
        return { j1, tip, v: vm, err: Math.sqrt(m) }; });
    }
    /* la abrazadera (porpax) y el antebrazo izquierdo: del codo a la muñeca (las juntas, donde la piel se reparte entre los dos huesos) */
    const junta = (a, b) => { const vs = pz.piel.filter(v => { let wa = 0, wb = 0; for (const [h, w] of pesos(v)) { if (h === a) wa += w; if (h === b) wb += w; } return wa > 0.15 && wb > 0.15; }); return vs.length >= 3 ? med(vs.map(P)) : null; };
    o.porpax = pz.escudo_asa ? med(pz.escudo_asa.map(P)) : (pzf.escudo_asa ? med(pzf.escudo_asa.map(Pf)) : null);
    o.codo = junta(ih('upperarm02.L'), ih('lowerarm01.L')) || junta(ih('upperarm01.L'), ih('lowerarm01.L')); o.muneca = junta(ih('lowerarm02.L'), ih('wrist.L')) || junta(ih('lowerarm01.L'), ih('wrist.L'));
    o.antilabeEscudo = AG ? Math.min(...pzf.escudo_dorso.map(v => Math.hypot(...Pf(v).map((x, k) => x - AG.cil.L.c0[k])))) : null;
    o.pesos = pesos; o.P = P;
    return MANO[i] = o;
  }
  const inv3 = A => { const [a, b, c, d, e, f, g, h, i] = [A[0], A[1], A[2], A[4], A[5], A[6], A[8], A[9], A[10]], k = 1 / (a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g));
    const o = [(e * i - f * h) * k, (c * h - b * i) * k, (b * f - c * e) * k, 0, (f * g - d * i) * k, (a * i - c * g) * k, (c * d - a * f) * k, 0, (d * h - e * g) * k, (b * g - a * h) * k, (a * e - b * d) * k, 0];
    for (let r = 0; r < 3; r++) o[r * 4 + 3] = -(o[r * 4] * A[3] + o[r * 4 + 1] * A[7] + o[r * 4 + 2] * A[11]); return o; };
  function manos(hombres, camara, n = 40) {
    /* los que se pintaron en el último cuadro, por su distancia a la cámara (el mismo orden con que pinta reparte niveles y yelmos) */
    const sel = hombres.filter(h => !h.fuera && vis.get(h.id) && vis.get(h.id).cuN === NCUADRO && vis.get(h.id).niv != null).sort((p, q) => vis.get(p.id).rk - vis.get(q.id).rk).slice(0, n);
    return sel.map(mideMano);
  }
  function mideMano(h) {
    { const V = vis.get(h.id); if (!V || V.pintado == null || !V.cu || V.niv == null) return null; }
    {
      const V = vis.get(h.id), M0 = manoDe(V.niv), T = tablas[V.niv].T, nb = M0.nb, [fa, fb, w, mf, mw] = V.cu, pf = [[fa, (1 - w) * (1 - mw)], [fb, w * (1 - mw)], [mf, mw]].filter(x => x[1] > 0), m = V.m16;
      const hueso = b => { const R = new Array(12).fill(0); for (const [f, k] of pf) { const o = (f * nb + b) * 12; for (let q = 0; q < 12; q++) R[q] += k * T[o + q]; } return R; };
      const ap = (A, p) => [A[0] * p[0] + A[1] * p[1] + A[2] * p[2] + A[3], A[4] * p[0] + A[5] * p[1] + A[6] * p[2] + A[7], A[8] * p[0] + A[9] * p[1] + A[10] * p[2] + A[11]];
      const mundo = p => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
      const piel = v => { const p = M0.P(v), q = [0, 0, 0]; for (const [b, wk] of M0.pesos(v)) { const r = ap(hueso(b), p); for (let k = 0; k < 3; k++) q[k] += wk * r[k]; } return q; };
      const eje = (p, a, b) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...u), q = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], t = (q[0] * u[0] + q[1] * u[1] + q[2] * u[2]) / (l * l); return { d: Math.hypot(q[0] - u[0] * t, q[1] - u[1] * t, q[2] - u[2] * t), t }; };
      const WR = hueso(M0.wR), WL = hueso(M0.wL), A0 = mundo(ap(WR, M0.ast.a)), A1 = mundo(ap(WR, M0.ast.a.map((x, k) => x + M0.ast.u[k])));
      const pRw = (M0.palmaR || []).map(v => mundo(piel(v))), pR = pRw.map(p => eje(p, A0, A1).d), palma = pRw.length ? [0, 1, 2].map(k => pRw.reduce((a, p) => a + p[k], 0) / pRw.length) : null, palmaAsta = pR.length ? pR.reduce((a, b) => a + b, 0) / pR.length : null;
      /* el cierre: la punta del dedo vista desde la muñeca (deshecho el giro de la muñeca) contra la misma punta con la mano abierta */
      const cierre = L => { const D = M0.dedos[L]; if (!D) return null; const W = L === 'R' ? WR : WL, iW = inv3(W);   /* la inversa de verdad: mezclada, la matriz ya no es un giro puro */
        const ang = D.map(d => { const t = d.b != null ? ap(hueso(d.b), d.tip) : piel(d.v), tr = ap(iW, t), a = [d.tip[0] - d.j1[0], d.tip[1] - d.j1[1], d.tip[2] - d.j1[2]], b = [tr[0] - d.j1[0], tr[1] - d.j1[1], tr[2] - d.j1[2]];
          return Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b))))) * 180 / Math.PI; });
        return ang.reduce((a, b) => a + b, 0) / ang.length; };
      let aspis = null; if (M0.porpax && M0.codo && M0.muneca) { const pp = mundo(ap(WL, M0.porpax)), e0 = mundo(ap(hueso(M0.codoL), M0.codo)), e1 = mundo(ap(WL, M0.muneca)), r = eje(pp, e0, e1); aspis = { cm: +(r.d * 100).toFixed(1), aLo: +r.t.toFixed(2) }; }
      let antilabe = null; if (M0.cilL && M0.palmaL) { const c0 = mundo(ap(WL, M0.cilL.a)), c1 = mundo(ap(WL, M0.cilL.a.map((x, k) => x + M0.cilL.u[k]))), d = M0.palmaL.map(v => eje(mundo(piel(v)), c0, c1).d); antilabe = +(d.reduce((a, b) => a + b, 0) / d.length * 100).toFixed(1); }
      return ({ id: h.id, palma, bando: h.bando, fila: h.fila, vivo: h.vivo, nivel: V.niv, k: V.k, palmaAsta: palmaAsta == null ? null : +(palmaAsta * 100).toFixed(2), conMano: palmaAsta != null && palmaAsta <= 0.02, radioAsta: +(M0.rs * 100).toFixed(2),
        dedosR: +(cierre('R') ?? NaN).toFixed(1), dedosL: +(cierre('L') ?? NaN).toFixed(1), aspis, antilabe, antilabeEscudo: M0.antilabeEscudo == null ? null : +(M0.antilabeEscudo * 100).toFixed(1), yelmo: !!V.yelmo });
    }
  }
  return { abierto: v => { ABIERTO = !!v; }, ikDatos: () => ikDatos(), pinta, fila, cuerpo, manos, mideMano, manoDe, aspis: ASPIS, zancadas: () => Object.fromEntries(Object.entries(ZR).map(([k, v]) => [k, [+v.z.toFixed(3), C[k].zancada]])), tira, cabezaEscudo, lanzaDe, carrera, lanzas: () => LZ.lista(), vis, ALC, masa: v => { U_MASA.value = v; }, resalta: ponResalta, tiron, tirado: id => TIRADO.get(id) || 0, T, S, clips: C, mallas: () => [...T.a, ...T.b].map(t => t.malla), zancada: C.andarG.zancada };
}
