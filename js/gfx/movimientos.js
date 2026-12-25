/* AQVILA · BT9 · LOS MOVIMIENTOS DEL SOLDADO, hechos en casa (sin arte de nadie): andar, trotar, correr, cargar, huir, esperar, la guardia, las
   estocas, el tajo, el escudazo, parar, encajar, tambalearse, empujar y celebrar.
   Cada movimiento dice DÓNDE van las cosas en cada instante (la cadera, los pies, el escudo, la mano del arma y hacia dónde apunta) y de ahí salen
   los huesos: piernas y brazos llegan a su sitio doblando la rodilla y el codo. Por eso el escudo no da bandazos y el pie que pisa no patina.
   Se calculan al cargar, una vez por soldado (cada uno tiene su escudo y su arma), y se añaden al final de su tabla de huesos, como el testudo.
   Lado del modelo: +z su frente, +y arriba, +x su izquierda. Metros y radianes. Puro (listas de números): corre en Node. */
import { V } from './testudo.js';
import { golpes, picas, LLEGA, CON_ESCUDO } from './golpes.js';
const { h2f, sub, add, esc, dot, cruz, lar, uni, ID, ap, mul, inv, traslada, gira, giraDe, codo, marco, centro } = V;
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], PI2 = Math.PI * 2, FPS = 30;
const sv = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u), mez = (a, b, k) => a + (b - a) * k;

/* ---------- una postura: los números que la dicen ----------
   p*: la cadera (sitio y giro: cabeceo, guiñada, alabeo). t*: el tronco sobre ella. c*: hacia dónde mira (en el mundo).
   i*, d*: pies izquierdo y derecho (sitio respecto al reposo, p = talón arriba si +, punta arriba si −, g = giro).
   e*: el escudo (centro; ef* hacia dónde da la cara; el = ladeo). m*: la muñeca derecha; a* hacia dónde apunta el arma; k* hacia dónde sale el codo.
   El escudo y la mano se cuentan con el hombre derecho y quieto: si el pecho se mueve, van con él */
const BASE = { px: 0, py: -0.03, pz: 0, pc: 0, pg: 0, pa: 0, tc: 0.04, tg: 0, ta: 0, cc: 0, cg: 0,
  ix: 0, iy: 0, iz: 0, ip: 0, ig: 0.12, dx: 0, dy: 0, dz: 0, dp: 0, dg: -0.12,
  ex: 0.24, ey: 1.0, ez: 0.26, efx: 0.45, efy: 0.03, efz: 0.9, el: 0,
  mx: -0.34, my: 1.0, mz: 0.06, ax: 0, ay: 0.3, az: 1, kx: -0.7, ky: -0.4, kz: -0.8 };
const CLAVES = Object.keys(BASE);
const P = (...o) => Object.assign({}, BASE, ...o), U = (...o) => Object.assign({}, ...o);   /* P: postura entera; U: solo lo que cambia */

/* de una postura a otra sin pasarse de largo (cúbica monótona): claves = [[t, postura], ...] */
function entre(K, t) {
  const n = K.length; if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1];
  let i = 0; while (t > K[i + 1][0]) i++;
  const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, o = {};
  for (const c of CLAVES) {
    const d = j => (K[j + 1][1][c] - K[j][1][c]) / (K[j + 1][0] - K[j][0]), m = j => { if (j <= 0 || j >= n - 1) return 0; const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
    const a = K[i][1][c], b = K[i + 1][1][c], u2 = u * u, u3 = u2 * u;
    o[c] = a * (2 * u3 - 3 * u2 + 1) + m(i) * h * (u3 - 2 * u2 + u) + b * (3 * u2 - 2 * u3) + m(i + 1) * h * (u3 - u2);
  }
  return o;
}

/* 24/12 (Ale: «mejorar la fluidez»): en un golpe de verdad no se mueve todo a la vez. La cadera sale primero, el tronco la sigue y el brazo llega
   el último; la cabeza se queda un poco atrás. Sin esto, todas las partes se paraban en el mismo instante y parecía un muñeco */
const DESFASE = { p: 0.05, t: 0.025, c: -0.03 };
function encadena(K, t) { const o = Object.assign({}, entre(K, t)); for (const g in DESFASE) { const q = entre(K, t + DESFASE[g]); for (const c of CLAVES) if (c[0] === g) o[c] = q[c]; } return o; }

/* ---------- andar y correr ----------
   L: lo que avanza en un ciclo (dos pasos). ap: parte del ciclo que pisa cada pie. El pie que pisa va hacia atrás justo a la velocidad del cuerpo */
function pie(f, o) {
  const { L, ap: A, del, alza, talon } = o, T = L * A, z0 = del * T, z1 = z0 - T;
  if (f < A) { const u = f / A; return { z: z0 - T * u, y: 0, p: u < 0.16 ? -o.punta * (1 - u / 0.16) : u < 0.55 ? 0 : talon * 0.62 * sv((u - 0.55) / 0.45) }; }
  const u = (f - A) / (1 - A), m = -L * (1 - A), u2 = u * u, u3 = u2 * u;
  const z = z1 * (2 * u3 - 3 * u2 + 1) + m * 0.55 * (u3 - 2 * u2 + u) + z0 * (3 * u2 - 2 * u3) + m * 0.45 * (u3 - u2);
  const y = alza * Math.sin(Math.PI * Math.pow(u, 0.72)) ** 1.15;
  const p = u < 0.3 ? mez(talon * 0.62, talon, sv(u / 0.3)) : u < 0.8 ? mez(talon, -o.punta, sv((u - 0.3) / 0.5)) : -o.punta;
  return { z, y, p };
}
function paso(f, o, cuerpo) {
  const i = pie(f % 1, o), d = pie((f + 0.5) % 1, o), w = PI2 * f, s = Math.cos(w);   /* s = 1: la pierna izquierda delante */
  const bote = Math.cos(2 * w - 2 * PI2 * (o.corre ? o.ap / 2 + 0.25 : o.ap / 2));
  const g = P({ iz: i.z, iy: i.y, ip: i.p, dz: d.z, dy: d.y, dp: d.p, ix: -o.junta, dx: o.junta, ig: 0.06, dg: -0.06,
    py: o.baja + o.bote * bote, px: o.ladea * Math.sin(w), pc: o.inclina * 0.35, pg: -o.gira * s, pa: -o.alabea * Math.sin(w), tc: o.inclina * 0.65, tg: o.gira * 1.7 * s, ta: o.alabea * Math.sin(w) }, cuerpo);
  g.ey += o.bote * 0.5 * Math.cos(2 * w - 1.2); g.mz += -(o.brazo || 0) * s; g.my += (o.brazo || 0) * 0.25 * Math.abs(s) + o.bote * 0.4 * Math.cos(2 * w - 1.6); g.ez += (o.brazoE || 0) * s;
  return g;
}
const ANDAR = { L: 1.5, ap: 0.61, del: 0.5, alza: 0.075, talon: 0.75, punta: 0.3, junta: 0.035, baja: -0.045, bote: 0.018, ladea: 0.018, inclina: 0.06, gira: 0.07, alabea: 0.035, brazo: 0.05, brazoE: 0.015 };
const TROTE = { L: 1.62, ap: 0.4, del: 0.46, alza: 0.19, talon: 1.0, punta: 0.12, junta: 0.045, baja: -0.075, bote: 0.032, ladea: 0.012, inclina: 0.2, gira: 0.09, alabea: 0.03, brazo: 0.06, brazoE: 0.02, corre: true };
const CORRER = { L: 2.1, ap: 0.35, del: 0.44, alza: 0.27, talon: 1.25, punta: 0.1, junta: 0.055, baja: -0.09, bote: 0.04, ladea: 0.01, inclina: 0.36, gira: 0.13, alabea: 0.035, brazo: 0.1, brazoE: 0.025, corre: true };

/* ---------- las posturas de combate: con espada y con lanza ---------- */
const GUARDIA = P({ py: -0.12, pz: 0, pg: -0.38, pc: 0.04, tc: 0.16, tg: 0.1, cc: 0.08, iz: 0.24, ig: 0.02, dz: -0.26, dx: -0.06, dg: -0.75, dp: 0.18,
  ex: 0.1, ey: 1.04, ez: 0.4, efx: 0.1, efy: 0.05, efz: 1, mx: -0.33, my: 1.02, mz: -0.02, ax: 0.1, ay: 0.16, az: 1, kx: -0.6, ky: -0.3, kz: -1 });
const LANZA = P(GUARDIA, { mx: -0.45, my: 1.16, mz: -0.04, ax: 0, ay: 0.06, az: 1, kx: -0.6, ky: -0.5, kz: -1 });
/* la sarisa, a dos manos y a la altura de la cadera (como falange_baja, js/gfx/testudo.js) */
const PICA = P(GUARDIA, { py: -0.1, pg: -0.3, tg: 0, tc: 0.14, mx: -0.16, my: 1.02, mz: -0.12, ax: 0, ay: -0.03, az: 1, kx: -1, ky: -0.7, kz: -0.4 });
const respira = (g, t, D, a = 1) => { const s = Math.sin(PI2 * t / D), c = Math.sin(PI2 * 2 * t / D + 0.7); return P(g, { py: g.py + 0.008 * a * c, px: g.px + 0.018 * a * s, pz: g.pz + 0.02 * a * s, tc: g.tc + 0.02 * a * c, pg: g.pg + 0.03 * a * s, ey: g.ey + 0.014 * a * c, ez: g.ez + 0.015 * a * s, el: g.el + 0.015 * a * s, my: g.my + 0.018 * a * c, mz: g.mz + 0.03 * a * s, ay: g.ay + 0.06 * a * c, cg: g.cg + 0.06 * a * Math.sin(PI2 * t / D + 1.9) }); };

/* los golpes duran 1 s: hasta 0,30 se arma; a 0,46 llega; hasta 0,58 se queda dentro; luego recoge (los tiempos del duelo, js/gfx/lucha.js) */
export const T_ARMA = 0.3, T_LLEGA = 0.46, T_DENTRO = 0.58;
const golpe = (g, arma, llega, dentro = {}) => { const A = P(g, arma), L = P(A, llega), D = P(L, dentro); return { dur: 1, K: [[0, g], [0.08, P(g, { pz: g.pz - 0.015, py: g.py - 0.01 })], [T_ARMA, A], [T_LLEGA, L], [T_DENTRO, D], [0.8, P(g, { pz: g.pz + 0.05, iz: g.iz + 0.04 })], [1, g]] }; };
function combate(lanza, g0) {
  const g = g0 || (lanza ? LANZA : GUARDIA), atras = { pz: -0.09, pg: -0.62, tg: -0.12, tc: 0.08, py: -0.14, dp: 0.02, ey: 1.08, ez: 0.42 };
  const fondo = { pz: 0.2, py: -0.2, pg: -0.05, tg: 0.42, tc: 0.26, pc: 0.08, iz: 0.46, dz: -0.28, dp: 0.75, dg: -0.45, ex: 0.22, ez: 0.36, efx: 0.35, cc: 0.05 };
  const C = {
    /* por encima del canto del escudo, a la cara */
    estoca_alta: golpe(g, { ...atras, mx: -0.38, my: 1.48, mz: -0.04, ax: 0.12, ay: -0.08, az: 1, kx: -1, ky: 0.7, kz: -0.7 },
      { ...fondo, py: -0.15, mx: -0.1, my: 1.46, mz: lanza ? 0.4 : 0.52, ax: 0.06, ay: -0.12, az: 1, kx: -1, ky: 0.7, kz: -0.3 }, { pz: 0.22, mz: lanza ? 0.43 : 0.55 }),
    /* la del gladius: desde la cadera, por el costado del escudo, al vientre */
    estoca_baja: golpe(g, { ...atras, py: -0.2, mx: -0.34, my: 0.94, mz: -0.28, ax: 0.14, ay: 0.02, az: 1, kx: -0.3, ky: 0.1, kz: -1 },
      { ...fondo, py: -0.26, mx: -0.2, my: 1.06, mz: lanza ? 0.36 : 0.5, ax: 0.12, ay: 0.05, az: 1, kx: -1, ky: -0.6, kz: -0.2 }, { pz: 0.23, mz: lanza ? 0.4 : 0.54, ay: 0.16 }),
  };
  C.tajo = lanza ? C.estoca_alta : { dur: 1, K: [[0, g], [T_ARMA, P(g, atras, { mx: -0.34, my: 1.7, mz: -0.06, ax: -0.1, ay: 0.85, az: -0.55, kx: -1, ky: 0.5, kz: -0.1, ta: -0.06 })],
    [0.41, P(g, fondo, { pz: 0.1, iz: 0.36, iy: 0.04, tg: 0.1, mx: -0.28, my: 1.66, mz: 0.3, ax: 0, ay: 0.8, az: 0.6, kx: -1, ky: 0.2, kz: 0.1 })],
    [T_LLEGA, P(g, fondo, { py: -0.16, mx: -0.16, my: 1.44, mz: 0.5, ax: 0.12, ay: 0.02, az: 1, kx: -1, ky: -0.2, kz: 0 })],
    [T_DENTRO, P(g, fondo, { pz: 0.22, tg: 0.5, tc: 0.34, mx: -0.02, my: 1.12, mz: 0.46, ax: 0.5, ay: -0.45, az: 0.75, kx: -1, ky: -0.4, kz: 0 })], [0.82, P(g, { pz: 0.05, my: 1.04 })], [1, g]] };
  /* el escudazo: 0,22 recoge, 0,26 empuja con todo el cuerpo (llega a 0,35), 0,42 vuelve */
  C.escudazo = { dur: 0.9, K: [[0, g], [0.22, P(g, { pz: -0.16, py: -0.24, tc: 0.2, tg: 0.3, ez: 0.24, ey: 0.98, pg: -0.3, dp: 0 })], [0.35, P(g, { pz: 0.36, py: -0.19, pg: -0.78, tc: 0.34, pc: 0.14, iz: 0.62, dp: 0.8, ex: 0.04, ey: 1.14, ez: 0.6, efy: 0.14, cc: 0.1, mz: -0.14 })],
    [0.5, P(g, { pz: 0.35, py: -0.18, pg: -0.72, tc: 0.32, pc: 0.12, iz: 0.62, dp: 0.7, ex: 0.05, ey: 1.13, ez: 0.58, efy: 0.12, mz: -0.13 })], [0.72, P(g, { pz: 0.14, iz: 0.46, iy: 0.04, pg: -0.6 })], [0.9, g]] };
  /* parar: el escudo sale al golpe, lo recibe y cede un poco */
  const libra = { mx: g.mx - (lanza ? 0.02 : 0.06), ax: lanza ? 0 : 0.03 };   /* con el escudo al centro, la mano del arma se abre para no cruzarlo */
  C.para_alta = { dur: 0.42, K: [[0, g], [0.1, P(g, libra, { py: -0.2, pz: -0.03, tc: 0.2, ex: 0.06, ey: 1.24, ez: 0.45, efy: 0.28, cc: 0.22 })], [0.18, P(g, libra, { py: -0.23, pz: -0.1, tc: 0.1, ex: 0.05, ey: 1.21, ez: 0.34, efy: 0.34, cc: 0.25, dp: 0 })], [0.42, P(g, { mx: g.mx - 0.02, py: -0.16, pz: -0.03, ey: 1.12 })]] };
  C.para_baja = { dur: 0.42, K: [[0, g], [0.1, P(g, libra, lanza ? { mx: g.mx - 0.07 } : {}, { py: -0.24, pz: -0.02, tc: 0.26, ex: 0, ey: lanza ? 1.0 : 0.9, ez: 0.47, efx: -0.1, efy: -0.1, cc: 0.2 })], [0.18, P(g, libra, lanza ? { mx: g.mx - 0.07 } : {}, { py: -0.25, pz: -0.1, tc: 0.2, ex: 0, ey: lanza ? 1.0 : 0.9, ez: 0.4, efx: -0.12, efy: -0.05, dp: 0, cc: 0.2 })], [0.42, P(g, { mx: g.mx - 0.02, py: -0.16, pz: -0.03, ey: 0.99 })]] };
  /* encajar: el golpe entra; el tronco se va, la cabeza detrás, el escudo se abre y un paso atrás */
  C.encaja = { dur: 0.5, K: [[0, g], [0.09, P(g, { pz: -0.1, py: -0.14, pc: -0.06, tc: -0.2, tg: -0.35, ta: 0.14, cc: -0.35, cg: -0.3, ex: 0.32, ey: 0.98, ez: 0.3, efx: 0.6, efy: 0.1, el: 0.2, mx: -0.46, my: 1.16, mz: 0.1, ay: 0.7, ax: -0.4 })],
    [0.24, P(g, { pz: -0.17, py: -0.2, tc: 0.3, tg: -0.2, ta: 0.1, cc: 0.3, cg: -0.1, ex: 0.26, ey: 0.94, ez: 0.32, efx: 0.5, dz: -0.42, dp: 0.1, mx: -0.42, my: 0.98, ay: 0.2, ax: -0.2 })], [0.5, P(g, { pz: -0.06, py: -0.17, tc: 0.24, dz: -0.34 })]] };
  /* le han empujado: dos pasos atrás, los brazos buscando el equilibrio */
  const alta = lanza && !g0 ? { mx: -0.4, my: 1.3, mz: -0.04, ax: 0.02, ay: 1, az: 0.3 } : {};   /* con el otro encima, la lanza se queda en alto: baja, le cruzaría la cabeza */
  C.tambalea = { dur: 0.8, K: [[0, g], [0.1, P(g, { pz: -0.1, pc: -0.14, tc: -0.16, cc: -0.1, ex: 0.16, ey: 1.12, ez: 0.24, efy: 0.3, mx: -0.5, my: 1.2, mz: 0.05, ax: -0.5, ay: 0.7, az: 0.6, iy: 0.06, iz: 0.2, ip: -0.4 })],
    [0.28, P(g, { pz: -0.06, py: -0.1, pc: -0.1, pg: 0.25, tc: -0.1, ta: -0.1, iz: -0.3, iy: 0, ip: 0.1, dz: -0.02, dp: -0.1, ex: 0.4, ey: 1.08, ez: 0.18, efx: 0.8, el: -0.2, mx: -0.56, my: 1.28, mz: 0.12, ax: -0.7, ay: 0.6, az: 0.4 })],
    [0.42, P(g, { pz: -0.1, py: -0.13, pg: 0, tc: 0.08, ta: 0.08, iz: -0.12, iy: 0, ip: 0.2, dz: -0.2, dy: 0.1, dp: 0.3, ex: 0.34, ey: 1.02, ez: 0.26, efx: 0.6, mx: -0.5, my: 1.12, ax: -0.3, ay: 0.4 }, alta)],
    [0.58, P(g, alta, { pz: -0.12, py: -0.24, tc: 0.34, cc: 0.1, iz: 0.12, dz: -0.46, dp: 0.2, ex: 0.18, ey: 0.96, ez: 0.36 })], [0.8, P(g, alta, { py: -0.17, pz: -0.04, dz: -0.34 })]] };
  C.guardia = { dur: 3, bucle: 1, F: t => respira(g, t, 3, 1.7) };
  /* la otra guardia: más metido detrás del escudo y con el arma asomando por encima */
  const g2 = P(g, { py: -0.17, tc: 0.22, ey: 1.08, ez: 0.38, cc: 0.16, mx: lanza ? -0.39 : -0.36, my: lanza ? 1.44 : 1.34, mz: 0.02, ax: 0.12, ay: 0.1, kx: -1, ky: 0.6, kz: -0.7 });
  C.guardia2 = { dur: 3.4, bucle: 1, F: t => respira(g2, t, 3.4, 1.9) };
  /* las filas de atrás: el hombro contra el escudo y el escudo contra la espalda del de delante, a empellones */
  C.empuja = { dur: 1.6, bucle: 1, F: t => { const s = Math.sin(PI2 * t / 1.6), k = s > 0 ? s : s * 0.4; return P(g, { pz: 0.06 + 0.07 * k, py: -0.2 - 0.02 * k, pc: 0.14, tc: 0.3 + 0.05 * k, pg: -0.6, iz: 0.36, dz: -0.46, dp: 0.5 + 0.2 * k, ex: 0.06, ey: 1.08, ez: 0.36 + 0.03 * k, cc: 0.28, mz: -0.06, my: 1.06, ay: 0.5 }); } };
  /* de la segunda fila hacia atrás, la punta pasa por encima de los cascos */
  if (lanza && !g0) { const apoyo = P(g, { mx: -0.37, my: 1.33, mz: -0.06, ax: 0.02, ay: 1, az: 0.28, tc: 0.19, ez: 0.33 }); C.apoyo_lanza = { dur: 2.4, bucle: 1, F: t => respira(apoyo, t, 2.4) }; }
  Object.assign(C, golpes(P, g, lanza));   /* los golpes en pareja (js/gfx/golpes.js) */
  return C;
}

/* los movimientos de un soldado. arma: 1 lanza, pilum o venablo; 2 espada */
function receta(tipo, lanza) {
  const C = {}, ciclo = (o, dur, cuerpo, arma) => ({ dur, bucle: 1, zancada: o.L, arma, F: t => paso(t / dur, o, typeof cuerpo === 'function' ? cuerpo(t / dur) : cuerpo) });
  const porte = { ex: 0.3, ey: 1.0, ez: 0.2, efx: 0.75, efy: 0.02, efz: 0.66 };                                             /* el escudo al costado, la cara hacia fuera y adelante */
  const asta = tipo === 'sarisa' ? { mx: -0.2, my: 1.02, mz: 0.1, ax: 0.05, ay: 1, az: 0.32 } : { mx: -0.35, my: 0.96, mz: 0.04, ax: 0.02, ay: 0.36, az: 1 };   /* el asta en la mano, la punta hacia delante y arriba */
  if (tipo !== 'sarisa') C.andar = ciclo(ANDAR, 1.1, U(porte, { ez: 0.24, mx: -0.36, my: 1.12, mz: 0.1, ax: 0.03, ay: 1, az: 0.16, kx: -0.6, ky: -0.8, kz: -0.6 }), 1);
  C.trote = ciclo(TROTE, 0.8, U(porte, asta), 1);
  C.correr = ciclo(CORRER, 0.76, U(porte, asta, tipo === 'sarisa' ? {} : { ay: 0.22 }), 1);
  /* huir: el escudo estorba y va bajo, y de vez en cuando mira atrás */
  C.huir = ciclo({ ...CORRER, L: 2.0, inclina: 0.42, brazo: 0.16, brazoE: 0.07, gira: 0.17 }, 0.7, U(porte, asta, { ey: 0.9, ez: 0.1, efx: 0.95, efz: 0.2, el: 0.25, cg: -0.5, cc: 0.1 }, tipo === 'sarisa' ? {} : { ay: 0.2 }), 1);
  /* la lucha con la pica: dar a fondo, bajo y alto; aguantar al que se mete por debajo; y caer */
  if (tipo === 'sarisa') { const T = combate(true, PICA); for (const k of ['encaja', 'tambalea', 'aguanta', 'herido_pierna', 'herido_brazo', 'herido_cara', 'acecha', 'muere1', 'muere2', 'muere3']) C[k] = { ...T[k], arma: 1 };
    for (const [k, c] of Object.entries(picas(P, PICA))) C[k] = { ...c, arma: 1 }; C.pica_guardia = { dur: 3, bucle: 1, arma: 1, F: t => respira(PICA, t, 3, 0.8) }; C.guardia = C.guardia2 = C.pica_guardia;   /* en ningún momento la lleva con una sola mano */ }
  if (tipo === 'escudo') {
    const a = lanza ? 1 : 2;
    /* en contacto se camina con el arma desenvainada; el andar de marcha lleva el pilum */
    C.paso_armado = ciclo({ ...ANDAR, L: 1.06, brazo: 0.045, brazoE: 0.035, inclina: 0.22, baja: -0.07 }, 0.91,
      { ex: 0.14, ey: 1.06, ez: 0.31, efx: 0.25, efy: 0.08, efz: 0.96, cc: 0.1, mx: -0.35, my: lanza ? 1.28 : 1.02, mz: -0.04, ax: 0.04, ay: lanza ? 0.18 : 0.48, az: 1, kx: -0.7, ky: -0.2, kz: -0.8 }, a);
    /* la carga: agachado detrás del escudo, el arma lista, de frente al enemigo */
    C.carga = ciclo({ ...CORRER, inclina: 0.48, gira: 0.08, brazo: 0.06, brazoE: 0.01, baja: -0.11 }, 0.76, U({ ex: 0.12, ey: 1.06, ez: 0.36, efx: 0.14, efy: 0.06, efz: 1, cc: 0.02, mx: lanza ? -0.47 : -0.36, my: lanza ? 1.14 : 1.12, mz: -0.04, ax: lanza ? 0 : 0.04, ay: lanza ? 0.06 : 0.55, az: 1, kx: -0.8, ky: -0.1, kz: -0.9 }), a);
    for (const [k, c] of Object.entries(combate(lanza))) C[k] = { ...c, arma: a };
    const pie0 = { py: -0.02, iz: 0.07, ix: 0.02, dz: -0.05, dx: -0.04, ig: 0.2, dg: -0.45, pg: -0.08, tg: 0.04, ex: 0.22, ey: 0, ez: 0.32, efx: 0.3, efz: 1, mx: -0.42, my: 0, mz: 0.16, ax: 0, ay: 1, az: 0.03, kx: -0.6, ky: -0.8, kz: -0.5 };   /* ey 0 y my 0: el escudo y el asta, apoyados en el suelo */
    const espera = (D, F) => ({ dur: D, bucle: 1, arma: 1, apoya: true, F: t => { const s = Math.sin(PI2 * t / D), c = Math.sin(PI2 * Math.round(D / 2.6) * t / D); return P(pie0, { px: 0.025 * s, pa: 0.02 * s, py: -0.02 + 0.004 * c, tc: 0.03 + 0.014 * c }, F(s, t / D)); } });
    const mira = (u, a, b, v) => v * sv((u - a) / 0.08) * (1 - sv((u - b) / 0.08));
    C.quieto = espera(5.2, s => ({ cg: 0.08 * s }));
    C.quieto2 = espera(7.8, (s, u) => ({ cg: mira(u, 0.1, 0.35, 0.75) + mira(u, 0.55, 0.8, -0.6), tg: 0.04 + mira(u, 0.1, 0.35, 0.16) + mira(u, 0.55, 0.8, -0.12) }));
    C.quieto3 = espera(7.8, (s, u) => ({ px: mira(u, 0.2, 0.6, -0.05), pa: mira(u, 0.2, 0.6, -0.05), ta: mira(u, 0.2, 0.6, 0.05), cc: mira(u, 0.3, 0.5, 0.3), dz: -0.05 }));
    /* la victoria: el arma arriba, a golpes, y la cabeza alta */
    C.celebra = { dur: 1.5, bucle: 1, arma: a, F: t => { const k = Math.sin(PI2 * t / 1.5) * 0.5 + 0.5; return P({ py: -0.05 + 0.04 * k, tc: -0.08 * k, cc: -0.25, iz: 0.1, dz: -0.1, dg: -0.4, ex: 0.34, ey: 1.04 + 0.06 * k, ez: 0.2, efx: 0.7, efz: 0.7, mx: -0.36, my: 1.5 + 0.28 * k, mz: 0.12, ax: 0, ay: 1, az: 0.15 - 0.2 * k, kx: -1, ky: 0.1, kz: 0.1 }); } };
  }
  return C;
}

/* nv: el nivel fino, como en hazPosturas (testudo.js). → { clips, n, fila(f, hueso) } para anadeTestudo, y muestra: qué arma se ve en cada uno */
export function hazMovimientos(nv, crudo) {
  const j = nv.j, H = j.huesos, nb = H.length, iH = n => H.indexOf(n), pz = nv.piezas, N = nv.n;
  const junta = (a, b) => { const A = iH(a), B = iH(b); if (A < 0 || B < 0) return null; let c = [0, 0, 0], s = 0; for (let v = 0; v < N; v++) { let wa = 0, wb = 0; for (const [h, w] of nv.peso(v)) { if (h === A) wa += w; if (h === B) wb += w; } const w = Math.min(wa, wb); if (w > 0.1) { c = add(c, esc(nv.pos(v), w)); s += w; } } return s ? esc(c, 1 / s) : null; };
  const J = {}; for (const L of ['L', 'R']) {
    J['cadera' + L] = junta('pelvis.' + L, 'upperleg01.' + L) || junta('root', 'upperleg01.' + L); J['rodilla' + L] = junta('upperleg02.' + L, 'lowerleg01.' + L); J['tobillo' + L] = junta('lowerleg02.' + L, 'foot.' + L);
    J['hombro' + L] = junta('shoulder01.' + L, 'upperarm01.' + L) || junta('clavicle.' + L, 'upperarm01.' + L); J['codo' + L] = junta('upperarm02.' + L, 'lowerarm01.' + L); J['muneca' + L] = junta('lowerarm02.' + L, 'wrist.' + L);
  }
  if (Object.values(J).some(v => !v)) return null;
  const COL = ['spine05', 'spine04', 'spine03', 'spine02', 'spine01'], CUE = ['neck01', 'neck02', 'neck03', 'head'], cad = esc(add(J.caderaL, J.caderaR), 0.5), hom = esc(add(J.hombroL, J.hombroR), 0.5);
  const cadena = ['root', ...COL, ...CUE], ART = {};   /* dónde dobla cada hueso de la columna; si no comparte vértices con el anterior, a su altura entre cadera y cabeza */
  cadena.forEach((n, i) => { if (!i) return; const alto = i <= 5 ? cad[1] + (hom[1] - cad[1]) * (0.12 + 0.17 * (i - 1)) : hom[1] + 0.05 + 0.035 * (i - 6), q = junta(cadena[i - 1], n); ART[n] = [0, alto, q ? q[2] : hom[2]]; });
  const B0 = (f, h) => { const o = (f * nb + h) * 12, m = new Array(12); for (let k = 0; k < 12; k++) m[k] = h2f(crudo[o + k]); return m; };
  /* los dedos, cerrados sobre su agarre como en la guardia del propio soldado */
  const f0 = (j.clips.guardia || j.clips.quieto).ini, DEDO = new Map();
  H.forEach((n, h) => { if (/^(finger|metacarpal)/.test(n)) DEDO.set(h, mul(inv(B0(f0, iH('wrist.' + n.slice(-1)))), B0(f0, h))); });
  /* 24/12 (Ale: «las manos y el brazo no están bien»): la izquierda iba abierta, con los dedos saliendo por la cara del escudo. Cierra el mismo puño
     que la derecha, en espejo (en reposo las dos manos son simétricas) */
  const ESP = m => m.map((v, i) => ((i >> 2) === 0) !== ((i & 3) === 0) ? -v : v);
  const tipo = /sarisa/.test(j.anim || '') ? 'sarisa' : pz.escudo_frente && pz.escudo_frente.length && nv.peso(pz.escudo_frente[0]).some(([h, w]) => w > 0.5 && H[h] === 'wrist.L') ? 'escudo' : 'suelto';
  if (tipo !== 'suelto') H.forEach((n, h) => { if (/^(finger|metacarpal).*\.L$/.test(n)) { const d = iH(n.slice(0, -1) + 'R'); if (DEDO.has(d)) DEDO.set(h, ESP(DEDO.get(d))); } });
  /* el escudo en reposo: centro, largo, cara */
  const V0 = pz.escudo_frente; let REP = null, medioL = 0, medioW = 0, redondo = false, FORMA = [], panza = 0;
  if (tipo !== 'suelto' && V0 && V0.length) {
    const vs = V0.map(nv.pos), c0 = centro(vs), C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (const p of vs) { const d = sub(p, c0); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += d[a] * d[b]; }
    const pot = ex => { let v = [0.3, 0.8, 0.5]; for (let k = 0; k < 120; k++) { v = [0, 1, 2].map(a => dot(C[a], v)); for (const e of ex) v = sub(v, esc(e, dot(v, e))); v = uni(v); } return v; }, ext = e => vs.reduce((m, p) => Math.max(m, Math.abs(dot(sub(p, c0), e))), 0);
    let l = pot([]); const w = pot([l]); let n = uni(cruz(w, l)); const D = pz.escudo_dorso; if (D && D.length && dot(sub(c0, centro(D.map(nv.pos))), n) < 0) n = esc(n, -1);
    if (ext(l) < 1.2 * ext(w)) { redondo = true; l = uni(sub(Y, esc(n, dot(Y, n)))); }   /* redondo: el «largo» es lo que en reposo queda arriba */
    if (l[1] < 0) l = esc(l, -1); medioL = ext(l); medioW = ext(cruz(l, n)); REP = { m: inv(marco(cruz(l, n), l, n, c0)), c: c0 };
    FORMA = vs.map(p => ap(REP.m, p)); panza = Math.min(...FORMA.map(p => p[2]));
  }
  /* cuánto se mete un punto dentro del contorno del escudo (m; menor que 0, fuera) y a qué altura está allí la tabla, que es curva */
  const dentroDe = q => redondo ? medioW - Math.hypot(q[0], q[1]) : Math.min(medioW - Math.abs(q[0]), medioL - Math.abs(q[1]));
  const TABLA = {}, tabla = q => { const k = Math.round(q[0] * 25) * 1000 + Math.round(q[1] * 25); if (TABLA[k] == null) { let m = 9, z = 0; for (const a of FORMA) { const d = (a[0] - q[0]) ** 2 + (a[1] - q[1]) ** 2; if (d < m) { m = d; z = a[2]; } } TABLA[k] = z; } return TABLA[k]; };
  /* las armas en reposo: hacia dónde apuntan y cuánta asta queda por debajo de la mano */
  const arma = (cola, punta) => { const a = [].concat(...Object.keys(pz).filter(k => cola.test(k)).map(k => pz[k])), b = [].concat(...Object.keys(pz).filter(k => punta.test(k)).map(k => pz[k])); if (!a.length || !b.length) return null;
    const e = uni(sub(centro(b.map(nv.pos)), centro(a.map(nv.pos)))); let bajo = 0, largo = 0; for (const v of a) bajo = Math.max(bajo, dot(sub(J.munecaR, nv.pos(v)), e)); for (const v of b) largo = Math.max(largo, dot(sub(nv.pos(v), J.munecaR), e)); return { e, bajo, largo, p: centro(b.map(nv.pos)) }; };
  const ARMAS = { 1: arma(/^(pilum_asta|pilum_taco|lanza_asta|lanza_regaton|jabalina_asta)$/, /^(pilum_punta|lanza_punta|jabalina_punta)$/) || arma(/^(pilum_taco|pilum_asta)$/, /^pilum_hierro$/), 2: arma(/^espada_puno$/, /^espada_hoja$/) };
  const m0 = (j.muestra || {}).guardia, lanza = tipo === 'escudo' && !!m0 && (m0[0][1] & 1) === 1;
  if (tipo === 'escudo' && (!ARMAS[1] || (!lanza && !ARMAS[2]))) return null;
  const largo = { aL: [lar(sub(J.codoL, J.hombroL)), lar(sub(J.munecaL, J.codoL))], aR: [lar(sub(J.codoR, J.hombroR)), lar(sub(J.munecaR, J.codoR))], pL: [lar(sub(J.rodillaL, J.caderaL)), lar(sub(J.tobilloL, J.rodillaL))], pR: [lar(sub(J.rodillaR, J.caderaR)), lar(sub(J.tobilloR, J.rodillaR))] };
  /* el agarre: por dónde pasa por la mano lo que se empuña (G), su eje en reposo (e, hacia el pulgar) y hacia dónde va la mano (d) */
  const AGARRE = (() => { if (tipo === 'suelto') return null; const a0 = ARMAS[1] || ARMAS[2]; if (!a0) return null; const e = a0.e, nud = junta('metacarpal2.R', 'finger3-1.R') || add(J.munecaR, [-0.05, -0.07, 0.07]), G = add(a0.p, esc(e, dot(sub(nud, a0.p), e)));
    const hace = (G, e, mu) => { let d = sub(G, mu); d = uni(sub(d, esc(e, dot(d, e)))); return { G, e, inv: inv(marco(e, d, cruz(e, d), [0, 0, 0])) }; }, es = p => [-p[0], p[1], p[2]];
    return { R: hace(G, e, J.munecaR), L: hace(es(G), es(e), J.munecaL) }; })();
  const CARA = REP ? [REP.m[8], REP.m[9], REP.m[10]] : null, ELA = (() => { if (!redondo) return 0; const a = ap(REP.m, J.codoL), b = ap(REP.m, J.munecaL); return Math.atan2(b[0] - a[0], b[1] - a[1]) + 1.0; })();   /* ELA: el giro del aspis que deja el antebrazo cruzado delante del cuerpo, la mano a la derecha y algo más alta que el codo */
  const euler = (c, cab, gui, ala) => mul(gira(c, Y, gui), mul(gira(c, X, cab), gira(c, Z, ala)));

  function postura(g, clip, quita = [0, 0, 0], el0 = null) {
    const out = new Array(nb), pon = (n, m) => { const h = iH(n); if (h >= 0) out[h] = m; };
    const pel = mul(traslada([g.px, g.py, g.pz]), euler(cad, g.pc, g.pg, g.pa)); for (const n of ['root', 'pelvis.L', 'pelvis.R']) pon(n, pel);
    let M = pel; const RE = [0.12, 0.2, 0.26, 0.26, 0.16];
    COL.forEach((n, i) => { M = mul(M, euler(ART[n], g.tc * RE[i], g.tg * RE[i], g.ta * RE[i])); pon(n, M); });
    const pecho = M; { const c = (g.cc - g.pc - g.tc) / 4, y = (g.cg - g.pg - g.tg) / 4, r = -(g.pa + g.ta) / 4; for (const n of CUE) { M = mul(M, euler(ART[n], c, y, r)); pon(n, M); } }
    /* las piernas */
    for (const [L, q] of [['L', 'i'], ['R', 'd']]) {
      const t = J['tobillo' + L], a = g[q + 'p'], piv = [t[0], 0.015, t[2] + (a > 0 ? 0.125 : -0.05)]; let F = mul(traslada([g[q + 'x'], g[q + 'y'], g[q + 'z']]), mul(gira(t, Y, g[q + 'g']), gira(piv, X, a)));
      /* la rodilla no se dobla más de lo que da de sí (unos 130°): si la cadera baja encima del talón, el pie se aparta. Plegada del todo, la pantorrilla
         atravesaba el muslo y la pierna parecía cortada. Solo con el pie en el suelo: al correr, el talón sube de verdad */
      { const c = ap(pel, J['cadera' + L]), k = ap(F, t), m = 0.44 * (largo['p' + L][0] + largo['p' + L][1]), dy = k[1] - c[1], h = Math.hypot(k[0] - c[0], k[2] - c[2]), H0 = Math.sqrt(Math.max(0, m * m - dy * dy)); if (h < H0 && k[1] < 0.22) { const x = (k[0] - c[0]) + (L === 'L' ? 0.02 : -0.02), z = k[2] - c[2], n = Math.hypot(x, z) || 1; F = mul(traslada([c[0] + x / n * H0 - k[0], 0, c[2] + z / n * H0 - k[2]]), F); } }
      const ca = ap(pel, J['cadera' + L]), gg = g[q + 'g'] + g.pg * 0.4, r = codo(ca, ap(F, t), ...largo['p' + L], [Math.sin(gg) + (L === 'L' ? 0.1 : -0.1), 0.12, Math.cos(gg)]);
      const xm = mul(giraDe(ca, sub(ap(pel, J['rodilla' + L]), ca), sub(r.medio, ca)), pel), xp = mul(giraDe(r.medio, sub(ap(xm, t), r.medio), sub(r.fin, r.medio)), xm), F2 = mul(traslada(sub(r.fin, ap(F, t))), F);
      pon('upperleg01.' + L, xm); pon('upperleg02.' + L, xm); pon('lowerleg01.' + L, xp); pon('lowerleg02.' + L, xp); pon('foot.' + L, F2);
    }
    /* los brazos (rehechos el 24/12). El hombro acompaña un poco; el codo sale hacia «polo»; la mano se cierra SOBRE el arma (su punto y su eje de agarre) y
       va en la línea del antebrazo: si el arma pide otro ángulo, primero gira dentro del puño (hasta 48°, como se empuña al dar de punta) y solo el
       resto lo dobla la muñeca. Antes la mano iba soldada al arma y la muñeca se partía 90° */
    const van = sub(ap(pecho, hom), hom);   /* lo que se ha movido el pecho: escudo y mano van con él */
    function hombro(L, w) {
      const S = J['hombro' + L], cl = [S[0] * 0.15, S[1], S[2]], s0 = ap(pecho, S), c0 = ap(pecho, cl), u = uni(sub(s0, c0)), v = uni(sub(w, c0)), ej = cruz(u, v), ang = Math.atan2(lar(ej), dot(u, v));
      const hb = mul(lar(ej) > 1e-4 ? gira(c0, ej, Math.min(0.32, ang * 0.2)) : ID, pecho); return { hb, s: ap(hb, S) };
    }
    function pinta(L, hb, s, medio, fin, W) {
      const xb = mul(giraDe(s, sub(ap(hb, J['codo' + L]), s), sub(medio, s)), hb), xa = mul(giraDe(medio, sub(ap(xb, J['muneca' + L]), medio), sub(fin, medio)), xb), fa = uni(sub(fin, medio));
      if (typeof W === 'function') W = W(xa); W = W || xa; W = mul(traslada(sub(fin, ap(W, J['muneca' + L]))), W);
      const q = uni(cruz(fa, Math.abs(fa[1]) < 0.9 ? Y : X)), D = mul(W, inv(xa)), o = ap(D, [0, 0, 0]), q2 = sub(ap(D, q), o), q3 = sub(q2, esc(fa, dot(q2, fa))), tw = lar(q3) > 0.2 ? Math.atan2(dot(cruz(q, q3), fa), dot(q, q3)) : 0;
      /* el giro de la palma lo reparten el brazo entero y el antebrazo: si lo lleva solo la muñeca, la piel se estrangula */
      const gb = gira(s, uni(sub(medio, s)), tw * 0.12);
      pon('clavicle.' + L, hb); pon('shoulder01.' + L, hb); pon('upperarm01.' + L, xb); pon('upperarm02.' + L, mul(gb, xb)); pon('lowerarm01.' + L, mul(gira(medio, fa, tw * 0.4), xa)); pon('lowerarm02.' + L, mul(gira(medio, fa, tw * 0.75), xa)); pon('wrist.' + L, W);
      for (const [h, K] of DEDO) if (H[h].endsWith('.' + L)) out[h] = mul(W, K);
      out['tw' + L] = tw; return W;
    }
    const arriba = f => { const h = uni([f[0], 0, Math.max(0, f[2]) + 0.3]); return add(esc(Y, Math.max(0.05, Math.hypot(f[0], f[2]))), esc(h, -f[1])); };
    /* cierra la mano L en el punto G de algo cuyo eje es «eje» (el del arma, hacia la punta; el del asa, hacia el pulgar). → { W, R, d: lo que no llega } */
    function empuna(L, G, eje, polo, asa) {
      const A0 = AGARRE[L], [l1, l2] = largo['a' + L], { hb, s } = hombro(L, G); let fa = uni(sub(G, add(s, esc(uni(polo), l1 * 0.8)))), R, r, w;
      for (let k = 0; k < 9; k++) {
        const c = dot(eje, fa), th = Math.acos(Math.max(-1, Math.min(1, c))), falta = 1.45 - th, gi = Math.sign(falta) * Math.min(0.85, Math.abs(falta) * 0.6);
        let hh = asa ? esc(fa, -1) : arriba(fa);   /* el pulgar mira arriba con el brazo al frente, y atrás con el brazo en alto: la palma no se da la vuelta a mitad de un golpe */
        hh = sub(hh, esc(eje, dot(hh, eje))); hh = uni(hh);
        const e = uni(add(esc(eje, Math.cos(gi)), esc(hh, Math.sin(gi)))), d1 = asa ? fa : sub(fa, esc(arriba(fa), 0.8 * sv((dot(e, fa) - 0.35) / 0.4))), d = uni(sub(d1, esc(e, dot(d1, e))));
        R = mul(marco(e, d, cruz(e, d), [0, 0, 0]), A0.inv); w = sub(G, ap(R, sub(A0.G, J['muneca' + L]))); r = codo(s, w, l1, l2, polo); fa = uni(add(fa, uni(sub(r.fin, r.medio))));
        if (k === 8) return { W: pinta(L, hb, s, r.medio, r.fin, R), e, d: sub(r.fin, w), medio: r.medio, fin: r.fin };
      }
    }
    const suelto = (L, w, polo, W) => { const { hb, s } = hombro(L, w), r = codo(s, w, ...largo['a' + L], polo); return { W: pinta(L, hb, s, r.medio, r.fin, W), medio: r.medio, fin: r.fin }; };
    const A = ARMAS[clip.arma || 1], dir = uni([g.ax, g.ay, g.az]), mano = [g.mx, clip.apoya ? Math.max(0.95, Math.min(1.35, A.bajo + 0.01)) : g.my, g.mz], poloR = [g.kx, g.ky, g.kz];
    const wR = clip.apoya ? mano : add(mano, van), lz = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), libre = t0 => t0 == null || !(clip.t > t0) ? 0 : sv((clip.t - t0) / 0.35);
    if (tipo === 'suelto' || !A) suelto('R', wR, poloR);
    else {
      const G = add(wR, esc(dir, clip.apoya ? 0 : 0.05)), kR = libre(clip.sueltaA);
      if (kR >= 1) suelto('R', wR, poloR);
      else { const m = empuna('R', G, dir, poloR); out.arma = mul(giraDe(add(G, m.d), m.e, dir), m.W); if (kR > 0) suelto('R', wR, poloR, xa => { const B = mul(traslada(sub(ap(m.W, J.munecaR), ap(xa, J.munecaR))), xa); return lz(m.W, B, kR); }); }
    }
    /* el escudo en el mundo: su centro c, su cara n y su ladeo. «quita»: lo que hay que correrlo (ancho, largo, fondo) para que ni el arma ni las piernas lo crucen */
    const enMarco = (n, el, c) => { n = uni(n); let l = ap(gira([0, 0, 0], n, el), uni(sub(Y, esc(n, dot(Y, n))))); const w = cruz(l, n); return mul(marco(w, l, n, add(c, add(esc(w, quita[0]), add(esc(l, quita[1]), esc(n, quita[2]))))), REP.m); };
    if (tipo === 'escudo') {
      const kL = libre(clip.sueltaE), n = [g.efx, g.efy, g.efz], c = clip.apoya ? [g.ex, medioL + 0.02, g.ez] : add([g.ex, g.ey, g.ez], van), poloL = [1, -0.7, -0.5], cae0 = [c[0], Math.max(0.06, c[1]), c[2]]; if (!clip.apoya) c[1] = Math.max(c[1], (redondo ? medioL : medioL * 0.98) + 0.06);
      if (kL >= 1) suelto('L', cae0, poloL);
      else if (redondo) {   /* el aspis: el antebrazo va dentro, por la abrazadera hasta el codo (Schwartz, Reinstating the Hoplite, 2009, cap. 2): brazo y escudo son uno; al ser redondo, gira lo que el brazo pida */
        const [l1] = largo.aL; let mej = null; const { hb, s } = hombro('L', c);
        for (let i = -12; i <= 12; i++) { const el = ELA + i * 0.09, E = enMarco(n, el, c), co = ap(E, J.codoL), q = Math.abs(lar(sub(co, s)) - l1) + 0.012 * Math.abs(i) * 0.6 + (el0 == null ? 0 : 0.35 * Math.abs(el - el0)) + 0.3 * Math.max(0, co[1] - s[1] + 0.12); if (!mej || q < mej.q) mej = { q, el, E, co }; }
        const co = add(s, esc(uni(sub(mej.co, s)), l1)), E = mul(traslada(sub(co, mej.co)), mej.E); out.el = mej.el; pinta('L', hb, s, co, ap(E, J.munecaL), E); out.escudo = mul(traslada(esc(uni([E[0] * CARA[0] + E[1] * CARA[1] + E[2] * CARA[2], E[4] * CARA[0] + E[5] * CARA[1] + E[6] * CARA[2], E[8] * CARA[0] + E[9] * CARA[1] + E[10] * CARA[2]]), 0.05)), E); if (kL > 0) { const W0 = E, fin = ap(E, J.munecaL); suelto('L', lz(fin, cae0, kL), poloL, xa => lz(W0, mul(traslada(sub(fin, ap(xa, J.munecaL))), xa), kL)); }
      } else {              /* el escudo largo: el puño cierra el asa, que va de lado a lado detrás del umbo, y el escudo gira sobre él */
        const E = enMarco(n, g.el, c), o = ap(E, [0, 0, 0]), eje = uni(sub(ap(E, AGARRE.L.e), o)), m = empuna('L', ap(E, AGARRE.L.G), eje, poloL, true), nn = uni(sub(ap(E, CARA), o));
        out.escudo = mul(traslada(add(m.d, esc(nn, 0.03))), E); if (kL > 0) suelto('L', lz(m.fin, cae0, kL), poloL, xa => lz(m.W, mul(traslada(sub(ap(m.W, J.munecaL), ap(xa, J.munecaL))), xa), kL));
      }
    } else if (tipo === 'sarisa' && A) {   /* la sarisa, con las DOS manos: la izquierda se cierra sobre la misma asta, por delante; el escudo pequeño cuelga del cuello y del antebrazo (Asclepiodoto 5) */
      const kR = libre(clip.sueltaA), sobre = add(add(wR, esc(dir, 0.05)), esc(dir, 0.52 - (clip.desliza ? 0.75 * (g.mz + 0.12) : 0)));
const poloL = dir[1] > 0.5 ? [1, 0.1, 0.5] : [1, -0.8, -0.35], m = kR > 0 ? suelto('L', lz(sobre, add([g.ex, g.ey, g.ez], van), kR), poloL) : empuna('L', sobre, dir, poloL);
      if (REP) { const fa = uni(sub(m.fin, m.medio)); let nn = [0.75, 0.12, 0.65]; nn = uni(sub(nn, esc(fa, dot(nn, fa)))); out.escudo = enMarco(nn, 0, add(add(m.medio, esc(sub(m.fin, m.medio), 0.35)), esc(nn, 0.085))); }
    } else if (tipo === 'suelto') suelto('L', add([0.3, g.my, 0.1 - (g.mz - 0.04) * 1.6], van), [0.7, -0.4, -0.8]);
    const R = Array.from({ length: nb }, (_, h) => out[h] || pecho); for (const k of ['escudo', 'arma', 'el', 'twL', 'twR']) R[k] = out[k]; return R;
  }

  /* cuánto habría que correr el escudo en esta postura para que ni el arma ni las piernas lo atraviesen: [ancho, largo, fondo] */
  const CUERPO = ['L', 'R'].flatMap(L => [['upperleg01.' + L, J['cadera' + L], J['rodilla' + L], 0.1], ['lowerleg01.' + L, J['rodilla' + L], J['tobillo' + L], 0.085]]);
  function choca(M, arma) {
    const o = [0, 0, 0]; if (!M.escudo || !REP) return o; const Ei = mul(REP.m, inv(M.escudo)), loc = p => ap(Ei, p);
    if (arma && M.arma) {
      const a = ap(M.arma, sub(AGARRE.R.G, esc(arma.e, arma.bajo))), b = ap(M.arma, add(AGARRE.R.G, esc(arma.e, arma.largo))), N = Math.round(lar(sub(b, a)) / 0.03); let pr = null, z0 = 0, mz = -9, q1 = null, cr = null;
      for (let i = 0; i <= N; i++) { const q = loc(add(a, esc(sub(b, a), i / N))); if (dentroDe(q) < -0.035) { pr = null; continue; } const z = q[2] - tabla(q); if (pr && z * z0 < 0) { cr = q; break; } if (z < 0 && z > mz) { mz = z; q1 = q; } pr = q; z0 = z; }
      const k = cr ? 1 : q1 ? Math.max(0, 1 + mz / 0.08) : 0, q = cr || q1;
      if (k > 0) { if (redondo) { const r = Math.hypot(q[0], q[1]) || 1, f = (medioW + 0.035 - r) * k; o[0] = q[0] / r * f; o[1] = q[1] / r * f; o[0] = -o[0]; o[1] = -o[1]; }
        else { const fw = medioW - Math.abs(q[0]) + 0.035, fl = medioL - Math.abs(q[1]) + 0.035; if (fw < fl * 1.3 || q[1] < 0) o[0] = -Math.sign(q[0]) * fw * k; else o[1] = -Math.sign(q[1]) * fl * k; } }
    }
    for (const [h, x, y, rad] of CUERPO) for (let i = 1; i <= 6; i++) { const q = loc(ap(M[iH(h)], add(x, esc(sub(y, x), i / 6)))), d = dentroDe(q); if (d < 0) continue; const z = tabla(q) - q[2]; if (z > -0.2) o[2] = Math.max(o[2], (rad - z) * Math.min(1, d / 0.05)); }
    return o;
  }
  /* algo que se suelta cae al suelo: de la matriz M (en el aire) a tumbado en (x, z), con el giro «yaw» */
  function cae(M, T, u) { const k = Math.min(1, u), D = mul(T, inv(M)), c = Math.max(-1, Math.min(1, (D[0] + D[5] + D[10] - 1) / 2)), an = Math.acos(c), ej = [D[9] - D[6], D[2] - D[8], D[4] - D[1]]; return { k, an, ej: lar(ej) > 1e-4 ? ej : X }; }
  const cayendo = (M, T, c0, u) => { const { k, an, ej } = cae(M, T, u), a = ap(M, c0), b = ap(T, c0), rebote = u > 1 && u < 1.5 ? 0.03 * Math.sin((u - 1) * 2 * Math.PI) : 0, p = [mez(a[0], b[0], k), a[1] + (b[1] - a[1]) * k * k + Math.max(0, rebote), mez(a[2], b[2], k)], R = gira([0, 0, 0], ej, an * k), Q = mul(R, M); return mul(traslada(sub(p, ap(Q, c0))), Q); };

  /* un movimiento entero: posturas, lo que hay que apartar el escudo (suavizado, para que no dé tirones) y lo que se suelta al caer */
  function tramo(c, nf) {
    const G = [], n2 = nf - 1, arma = ARMAS[c.arma || 1]; for (let f = 0; f < nf; f++) G.push(c.F ? c.F(c.dur * f / n2) : encadena(c.K, c.dur * f / n2));
    const hazlo = q => { let el = null; const o = []; for (let f = 0; f < nf; f++) { const m = postura(G[f], { ...c, t: c.dur * f / n2 }, q ? q[f] : undefined, el); el = m.el == null ? null : m.el; o.push(m); } return o; };
    let L = hazlo(null); if (tipo === 'suelto' || !REP) return L;
    const Q = G.map(() => [0, 0, 0]);
    for (let v = 0; v < 3; v++) {
      const D = L.map((m, f) => { const t = c.dur * f / n2; return c.sueltaE != null && t > c.sueltaE ? null : choca(m, c.apoya || (c.sueltaA != null && t > c.sueltaA) ? null : arma); }); if (!D.some(d => d && (Math.abs(d[0]) + Math.abs(d[1]) + d[2] > 0.004))) break;
      const en = f => D[c.bucle ? ((f % n2) + n2) % n2 : Math.max(0, Math.min(nf - 1, f))], B = G.map((_, f) => [0, 1, 2].map(a => { let m = 0; for (let k = -2; k <= 2; k++) { const d = en(f + k); if (d && Math.abs(d[a]) > Math.abs(m)) m = d[a]; } return m; }));
      const eb = f => B[c.bucle ? ((f % n2) + n2) % n2 : Math.max(0, Math.min(nf - 1, f))];
      for (let f = 0; f < nf; f++) for (let a = 0; a < 3; a++) { let s = 0; for (let k = -2; k <= 2; k++) s += eb(f + k)[a] * [0.4, 0.24, 0.06][Math.abs(k)]; Q[f][a] = Math.max(-0.3, Math.min(0.3, Q[f][a] + s)); }
      L = hazlo(Q);
    }
    /* al caer, el escudo y el arma se van al suelo, cada uno a su lado: nadie muere abrazado a ellos (Ale: «se está atravesando la pierna con el escudo») */
    for (const [k, t0, lado] of [['escudo', c.sueltaE, c.dejaE], ['arma', c.sueltaA, c.dejaA]]) if (t0 != null && lado) {
      const f0 = Math.min(nf - 1, Math.round(t0 / c.dur * n2)), M0 = L[f0][k]; if (!M0) continue; const [x, z, gui] = lado, s = Math.sin(gui), k2 = Math.cos(gui);
      const T = k === 'escudo' ? mul(marco([k2, 0, -s], [-s, 0, -k2], [0, 1, 0].map(v => v), [x, 0.012 - panza, z]), REP.m) : (() => { const R = giraDe([0, 0, 0], arma.e, [s, 0, k2]); return mul(traslada(sub([x, 0.03, z], ap(R, AGARRE.R.G))), R); })();
      for (let f = f0 + 1; f < nf; f++) L[f][k] = cayendo(M0, T, k === 'escudo' ? REP.c : AGARRE.R.G, (c.dur * f / n2 - t0) / (k === 'escudo' ? 0.42 : 0.38)); }
    return L;
  }

  const clips = {}, filas = [], muestra = {}; let n = 0;
  for (const [k, c] of Object.entries(receta(tipo, lanza))) {
    const nf = Math.round(c.dur * FPS) + 1; clips[k] = { ini: n, n: nf, fps: (nf - 1) / c.dur, bucle: c.bucle ? 1 : 0 }; if (c.zancada) clips[k].zancada = c.zancada;
    for (const m of tramo(c, nf)) { filas.push(m); n++; }
    /* hasta dónde llega el golpe (metros por delante y de alto, la punta del arma o la cara del escudo): el que ataca se acerca justo lo que falta */
    const tL = c.llega || LLEGA[k]; if (tL && tipo !== 'suelto' && ARMAS[c.arma || 1]) { const M = filas[clips[k].ini + Math.round(tL * FPS)], A = ARMAS[c.arma || 1], q = CON_ESCUDO.has(k) ? ap(M.escudo, REP.c) : ap(M.arma, add(J.munecaR, esc(A.e, A.largo))); clips[k].llega = tL; clips[k].alcance = q.map(v => +v.toFixed(3)); }
    { const M = REP && filas[clips[k].ini + Math.min(nf - 1, Math.round(0.15 * FPS))].escudo; if (M) clips[k].frente = +ap(M, REP.c)[2].toFixed(3) + 0.06; }   /* a cuánto lleva el escudo por delante: ahí se para el arma del otro */
    muestra[k] = tipo === 'suelto' ? [[0, 1]] : [[0, c.arma === 2 ? 2 : 5]];
  }
  return { clips, n, muestra, sueltos: tipo !== 'suelto' && !!REP, fila: (f, nom) => { if (nom === 'escudo' || nom === 'arma') return filas[f][nom] || null; const h = iH(nom); return h < 0 ? null : filas[f][h]; }   /* primero los sueltos: al llegar aquí el soldado de cerca ya los tiene en su lista de huesos */
  };
}
