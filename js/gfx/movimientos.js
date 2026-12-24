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
const LANZA = P(GUARDIA, { mx: -0.32, my: 1.16, mz: -0.04, ax: 0.07, ay: 0.06, az: 1, kx: -0.9, ky: 0.1, kz: -0.8 });
/* la sarisa, a dos manos y a la altura de la cadera (como falange_baja, js/gfx/testudo.js) */
const PICA = P(GUARDIA, { py: -0.1, pg: -0.3, tg: 0, tc: 0.14, mx: -0.16, my: 1.02, mz: -0.12, ax: 0, ay: -0.03, az: 1, kx: -1, ky: -0.7, kz: -0.4 });
const respira = (g, t, D, a = 1) => { const s = Math.sin(PI2 * t / D), c = Math.sin(PI2 * 2 * t / D + 0.7); return P(g, { py: g.py + 0.008 * a * c, px: g.px + 0.018 * a * s, pz: g.pz + 0.02 * a * s, tc: g.tc + 0.02 * a * c, pg: g.pg + 0.03 * a * s, ey: g.ey + 0.014 * a * c, ez: g.ez + 0.015 * a * s, el: g.el + 0.015 * a * s, my: g.my + 0.018 * a * c, mz: g.mz + 0.03 * a * s, ay: g.ay + 0.06 * a * c, cg: g.cg + 0.06 * a * Math.sin(PI2 * t / D + 1.9) }); };

/* los golpes duran 1 s: hasta 0,34 se arma; a 0,46 llega; hasta 0,58 se queda dentro; luego recoge (los tiempos del duelo, js/gfx/lucha.js) */
export const T_ARMA = 0.34, T_LLEGA = 0.46, T_DENTRO = 0.58;
const golpe = (g, arma, llega, dentro = {}) => { const A = P(g, arma), L = P(A, llega), D = P(L, dentro); return { dur: 1, K: [[0, g], [0.08, P(g, { pz: g.pz - 0.015, py: g.py - 0.01 })], [T_ARMA, A], [T_LLEGA, L], [T_DENTRO, D], [0.8, P(g, { pz: g.pz + 0.05, iz: g.iz + 0.04 })], [1, g]] }; };
function combate(lanza, g0) {
  const g = g0 || (lanza ? LANZA : GUARDIA), atras = { pz: -0.09, pg: -0.62, tg: -0.12, tc: 0.08, py: -0.14, dp: 0.02, ey: 1.08, ez: 0.42 };
  const fondo = { pz: 0.2, py: -0.2, pg: -0.05, tg: 0.42, tc: 0.26, pc: 0.08, iz: 0.46, dz: -0.28, dp: 0.75, dg: -0.45, ex: 0.22, ez: 0.36, efx: 0.35, cc: 0.05 };
  const C = {
    /* por encima del canto del escudo, a la cara */
    estoca_alta: golpe(g, { ...atras, mx: -0.36, my: 1.52, mz: -0.12, ax: 0.12, ay: -0.08, az: 1, kx: -1, ky: 0.5, kz: -0.5 },
      { ...fondo, py: -0.15, mx: -0.1, my: 1.46, mz: lanza ? 0.4 : 0.52, ax: 0.06, ay: -0.12, az: 1, kx: -1, ky: 0.1, kz: 0 }, { pz: 0.22, mz: lanza ? 0.43 : 0.55 }),
    /* la del gladius: desde la cadera, por el costado del escudo, al vientre */
    estoca_baja: golpe(g, { ...atras, py: -0.2, mx: -0.34, my: 0.94, mz: -0.28, ax: 0.14, ay: 0.02, az: 1, kx: -0.3, ky: 0.1, kz: -1 },
      { ...fondo, py: -0.26, mx: -0.2, my: 1.06, mz: lanza ? 0.36 : 0.5, ax: 0.12, ay: 0.05, az: 1, kx: -1, ky: -0.6, kz: -0.2 }, { pz: 0.23, mz: lanza ? 0.4 : 0.54, ay: 0.16 }),
  };
  C.tajo = lanza ? C.estoca_alta : { dur: 1, K: [[0, g], [T_ARMA, P(g, atras, { mx: -0.34, my: 1.7, mz: -0.06, ax: -0.1, ay: 0.85, az: -0.55, kx: -1, ky: 0.5, kz: -0.1, ta: -0.06 })],
    [0.41, P(g, fondo, { pz: 0.1, iz: 0.36, iy: 0.04, tg: 0.1, mx: -0.28, my: 1.66, mz: 0.3, ax: 0, ay: 0.8, az: 0.6, kx: -1, ky: 0.2, kz: 0.1 })],
    [T_LLEGA, P(g, fondo, { py: -0.16, mx: -0.16, my: 1.44, mz: 0.5, ax: 0.12, ay: 0.02, az: 1, kx: -1, ky: -0.2, kz: 0 })],
    [T_DENTRO, P(g, fondo, { pz: 0.22, tg: 0.5, tc: 0.34, mx: -0.02, my: 1.12, mz: 0.46, ax: 0.5, ay: -0.45, az: 0.75, kx: -1, ky: -0.4, kz: 0 })], [0.82, P(g, { pz: 0.05, my: 1.04 })], [1, g]] };
  /* el escudazo: 0,22 recoge, 0,26 empuja con todo el cuerpo (llega a 0,35), 0,42 vuelve */
  C.escudazo = { dur: 0.9, K: [[0, g], [0.22, P(g, { pz: -0.12, py: -0.18, tc: 0.14, ez: 0.3, ey: 1.0, pg: -0.45, dp: 0 })], [0.35, P(g, { pz: 0.26, py: -0.17, pg: -0.7, tc: 0.24, pc: 0.12, iz: 0.46, dp: 0.8, ex: 0.04, ey: 1.12, ez: 0.56, efy: 0.12, cc: 0.15, mz: -0.1 })],
    [0.48, P(g, { pz: 0.24, py: -0.16, pg: -0.65, tc: 0.22, pc: 0.1, iz: 0.46, dp: 0.7, ex: 0.05, ey: 1.12, ez: 0.54, efy: 0.12, mz: -0.1 })], [0.9, g]] };
  /* parar: el escudo sale al golpe, lo recibe y cede un poco */
  C.para_alta = { dur: 0.42, K: [[0, g], [0.1, P(g, { py: -0.2, pz: -0.03, tc: 0.2, ex: 0.06, ey: 1.24, ez: 0.45, efy: 0.28, cc: 0.22 })], [0.18, P(g, { py: -0.23, pz: -0.1, tc: 0.1, ex: 0.05, ey: 1.21, ez: 0.34, efy: 0.34, cc: 0.25, dp: 0 })], [0.42, P(g, { py: -0.16, pz: -0.03, ey: 1.12 })]] };
  C.para_baja = { dur: 0.42, K: [[0, g], [0.1, P(g, { py: -0.24, pz: -0.02, tc: 0.26, ex: 0, ey: 0.9, ez: 0.47, efx: -0.1, efy: -0.1, cc: 0.2 })], [0.18, P(g, { py: -0.25, pz: -0.1, tc: 0.2, ex: 0, ey: 0.9, ez: 0.36, efx: -0.12, efy: -0.05, dp: 0, cc: 0.2 })], [0.42, P(g, { py: -0.16, pz: -0.03, ey: 0.99 })]] };
  /* encajar: el golpe entra; el tronco se va, la cabeza detrás, el escudo se abre y un paso atrás */
  C.encaja = { dur: 0.5, K: [[0, g], [0.09, P(g, { pz: -0.1, py: -0.14, pc: -0.06, tc: -0.2, tg: -0.35, ta: 0.14, cc: -0.35, cg: -0.3, ex: 0.32, ey: 0.98, ez: 0.3, efx: 0.6, efy: 0.1, el: 0.2, mx: -0.46, my: 1.16, mz: 0.1, ay: 0.7, ax: -0.4 })],
    [0.24, P(g, { pz: -0.17, py: -0.2, tc: 0.3, tg: -0.2, ta: 0.1, cc: 0.3, cg: -0.1, ex: 0.26, ey: 0.94, ez: 0.32, efx: 0.5, dz: -0.42, dp: 0.1, mx: -0.42, my: 0.98, ay: 0.2, ax: -0.2 })], [0.5, P(g, { pz: -0.06, py: -0.17, tc: 0.24, dz: -0.34 })]] };
  /* le han empujado: dos pasos atrás, los brazos buscando el equilibrio */
  C.tambalea = { dur: 0.8, K: [[0, g], [0.1, P(g, { pz: -0.1, pc: -0.14, tc: -0.16, cc: -0.1, ex: 0.16, ey: 1.12, ez: 0.24, efy: 0.3, mx: -0.5, my: 1.2, mz: 0.05, ax: -0.5, ay: 0.7, az: 0.6, iy: 0.06, iz: 0.2, ip: -0.4 })],
    [0.28, P(g, { pz: -0.06, py: -0.1, pc: -0.1, pg: 0.25, tc: -0.1, ta: -0.1, iz: -0.3, iy: 0, ip: 0.1, dz: -0.02, dp: -0.1, ex: 0.4, ey: 1.08, ez: 0.18, efx: 0.8, el: -0.2, mx: -0.56, my: 1.28, mz: 0.12, ax: -0.7, ay: 0.6, az: 0.4 })],
    [0.42, P(g, { pz: -0.1, py: -0.13, pg: 0, tc: 0.08, ta: 0.08, iz: -0.12, iy: 0, ip: 0.2, dz: -0.2, dy: 0.1, dp: 0.3, ex: 0.34, ey: 1.02, ez: 0.26, efx: 0.6, mx: -0.5, my: 1.12, ax: -0.3, ay: 0.4 })],
    [0.58, P(g, { pz: -0.12, py: -0.24, tc: 0.34, cc: 0.1, iz: 0.12, dz: -0.46, dp: 0.2, ex: 0.18, ey: 0.96, ez: 0.36 })], [0.8, P(g, { py: -0.17, pz: -0.04, dz: -0.34 })]] };
  C.guardia = { dur: 3, bucle: 1, F: t => respira(g, t, 3, 1.7) };
  /* la otra guardia: más metido detrás del escudo y con el arma asomando por encima */
  const g2 = P(g, { py: -0.17, tc: 0.22, ey: 1.08, ez: 0.38, cc: 0.16, mx: -0.36, my: lanza ? 1.5 : 1.36, mz: -0.02, ax: 0.12, ay: 0.1, kx: -1, ky: 0.2, kz: -0.6 });
  C.guardia2 = { dur: 3.4, bucle: 1, F: t => respira(g2, t, 3.4, 1.9) };
  /* las filas de atrás: el hombro contra el escudo y el escudo contra la espalda del de delante, a empellones */
  C.empuja = { dur: 1.6, bucle: 1, F: t => { const s = Math.sin(PI2 * t / 1.6), k = s > 0 ? s : s * 0.4; return P(g, { pz: 0.06 + 0.07 * k, py: -0.2 - 0.02 * k, pc: 0.14, tc: 0.3 + 0.05 * k, pg: -0.6, iz: 0.36, dz: -0.46, dp: 0.5 + 0.2 * k, ex: 0.06, ey: 1.08, ez: 0.36 + 0.03 * k, cc: 0.28, mz: -0.06, my: 1.06, ay: 0.5 }); } };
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
  C.huir = ciclo({ ...CORRER, L: 2.0, inclina: 0.42, brazo: 0.16, brazoE: 0.07, gira: 0.17 }, 0.7, U(porte, asta, { ey: 0.9, ez: 0.1, efx: 0.95, efz: 0.2, el: 0.25, cg: -0.5, cc: 0.1 }, tipo === 'sarisa' ? {} : { ay: 0.1 }), 1);
  /* la lucha con la pica: dar a fondo, bajo y alto; aguantar al que se mete por debajo; y caer */
  if (tipo === 'sarisa') { const T = combate(true, PICA); for (const k of ['encaja', 'tambalea', 'aguanta', 'acecha', 'muere1', 'muere2', 'muere3']) C[k] = { ...T[k], arma: 1 };
    for (const [k, c] of Object.entries(picas(P, PICA))) C[k] = { ...c, arma: 1 }; C.pica_guardia = { dur: 3, bucle: 1, arma: 1, F: t => respira(PICA, t, 3, 0.8) }; }
  if (tipo === 'escudo') {
    const a = lanza ? 1 : 2;
    /* la carga: agachado detrás del escudo, el arma lista, de frente al enemigo */
    C.carga = ciclo({ ...CORRER, inclina: 0.48, gira: 0.08, brazo: 0.06, brazoE: 0.01, baja: -0.11 }, 0.76, U({ ex: 0.12, ey: 1.06, ez: 0.36, efx: 0.14, efy: 0.06, efz: 1, cc: 0.02, mx: -0.36, my: lanza ? 1.14 : 1.12, mz: -0.04, ax: 0.04, ay: lanza ? 0.06 : 0.55, az: 1, kx: -0.8, ky: -0.1, kz: -0.9 }), a);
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
  /* el escudo en reposo: centro, largo, cara */
  const V0 = pz.escudo_frente, enM = V0 && V0.length && nv.peso(V0[0]).some(([h, w]) => w > 0.5 && H[h] === 'wrist.L'); let REP = null, medioL = 0;
  if (enM) {
    const vs = V0.map(nv.pos), c0 = centro(vs), C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (const p of vs) { const d = sub(p, c0); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += d[a] * d[b]; }
    const pot = ex => { let v = [0.3, 0.8, 0.5]; for (let k = 0; k < 120; k++) { v = [0, 1, 2].map(a => dot(C[a], v)); for (const e of ex) v = sub(v, esc(e, dot(v, e))); v = uni(v); } return v; }, ext = e => vs.reduce((m, p) => Math.max(m, Math.abs(dot(sub(p, c0), e))), 0);
    let l = pot([]); const w = pot([l]); let n = uni(cruz(w, l)); const D = pz.escudo_dorso; if (D && D.length && dot(sub(c0, centro(D.map(nv.pos))), n) < 0) n = esc(n, -1);
    if (ext(l) < 1.2 * ext(w)) l = uni(sub(Y, esc(n, dot(Y, n))));   /* redondo: el «largo» es lo que en reposo queda arriba */
    if (l[1] < 0) l = esc(l, -1); medioL = ext(l); REP = { m: inv(marco(cruz(l, n), l, n, c0)), c: c0 };
  }
  /* las armas en reposo: hacia dónde apuntan y cuánta asta queda por debajo de la mano */
  const arma = (cola, punta) => { const a = [].concat(...Object.keys(pz).filter(k => cola.test(k)).map(k => pz[k])), b = [].concat(...Object.keys(pz).filter(k => punta.test(k)).map(k => pz[k])); if (!a.length || !b.length) return null;
    const e = uni(sub(centro(b.map(nv.pos)), centro(a.map(nv.pos)))); let bajo = 0, largo = 0; for (const v of a) bajo = Math.max(bajo, dot(sub(J.munecaR, nv.pos(v)), e)); for (const v of b) largo = Math.max(largo, dot(sub(nv.pos(v), J.munecaR), e)); return { e, bajo, largo }; };
  const ARMAS = { 1: arma(/^(pilum_asta|pilum_taco|lanza_asta|lanza_regaton|jabalina_asta)$/, /^(pilum_punta|lanza_punta|jabalina_punta)$/) || arma(/^(pilum_taco|pilum_asta)$/, /^pilum_hierro$/), 2: arma(/^espada_puno$/, /^espada_hoja$/) };
  const tipo = /sarisa/.test(j.anim || '') ? 'sarisa' : enM ? 'escudo' : 'suelto', m0 = (j.muestra || {}).guardia, lanza = tipo === 'escudo' && !!m0 && (m0[0][1] & 1) === 1;
  if (tipo === 'escudo' && (!ARMAS[1] || (!lanza && !ARMAS[2]))) return null;
  const largo = { aL: [lar(sub(J.codoL, J.hombroL)), lar(sub(J.munecaL, J.codoL))], aR: [lar(sub(J.codoR, J.hombroR)), lar(sub(J.munecaR, J.codoR))], pL: [lar(sub(J.rodillaL, J.caderaL)), lar(sub(J.tobilloL, J.rodillaL))], pR: [lar(sub(J.rodillaR, J.caderaR)), lar(sub(J.tobilloR, J.rodillaR))] };
  const euler = (c, cab, gui, ala) => mul(gira(c, Y, gui), mul(gira(c, X, cab), gira(c, Z, ala)));

  function postura(g, clip) {
    const out = new Array(nb), pon = (n, m) => { const h = iH(n); if (h >= 0) out[h] = m; };
    const pel = mul(traslada([g.px, g.py, g.pz]), euler(cad, g.pc, g.pg, g.pa)); for (const n of ['root', 'pelvis.L', 'pelvis.R']) pon(n, pel);
    let M = pel; const RE = [0.12, 0.2, 0.26, 0.26, 0.16];
    COL.forEach((n, i) => { M = mul(M, euler(ART[n], g.tc * RE[i], g.tg * RE[i], g.ta * RE[i])); pon(n, M); });
    const pecho = M; { const c = (g.cc - g.pc - g.tc) / 4, y = (g.cg - g.pg - g.tg) / 4, r = -(g.pa + g.ta) / 4; for (const n of CUE) { M = mul(M, euler(ART[n], c, y, r)); pon(n, M); } }
    /* las piernas */
    for (const [L, q] of [['L', 'i'], ['R', 'd']]) {
      const t = J['tobillo' + L], a = g[q + 'p'], piv = [t[0], 0.015, t[2] + (a > 0 ? 0.125 : -0.05)], F = mul(traslada([g[q + 'x'], g[q + 'y'], g[q + 'z']]), mul(gira(t, Y, g[q + 'g']), gira(piv, X, a)));
      const ca = ap(pel, J['cadera' + L]), gg = g[q + 'g'] + g.pg * 0.4, r = codo(ca, ap(F, t), ...largo['p' + L], [Math.sin(gg) + (L === 'L' ? 0.1 : -0.1), 0.12, Math.cos(gg)]);
      const xm = mul(giraDe(ca, sub(ap(pel, J['rodilla' + L]), ca), sub(r.medio, ca)), pel), xp = mul(giraDe(r.medio, sub(ap(xm, t), r.medio), sub(r.fin, r.medio)), xm), F2 = mul(traslada(sub(r.fin, ap(F, t))), F);
      pon('upperleg01.' + L, xm); pon('upperleg02.' + L, xm); pon('lowerleg01.' + L, xp); pon('lowerleg02.' + L, xp); pon('foot.' + L, F2);
    }
    /* los brazos: el hombro acompaña un poco, el codo sale hacia «polo» y el antebrazo reparte el giro de la mano */
    const van = sub(ap(pecho, hom), hom);   /* lo que se ha movido el pecho: escudo y mano van con él */
    function brazo(L, w, orienta, polo) {
      const S = J['hombro' + L], cl = [S[0] * 0.15, S[1], S[2]], s0 = ap(pecho, S), c0 = ap(pecho, cl), R0 = giraDe(c0, sub(s0, c0), sub(w, c0)), ang = Math.acos(Math.max(-1, Math.min(1, (R0[0] + R0[5] + R0[10] - 1) / 2))), ej = cruz(uni(sub(s0, c0)), uni(sub(w, c0)));
      const hb = mul(lar(ej) > 1e-4 ? gira(c0, ej, Math.min(0.32, ang * 0.2)) : ID, pecho), s = ap(hb, S); pon('clavicle.' + L, hb); pon('shoulder01.' + L, hb);
      const [l1, l2] = largo['a' + L]; let r = codo(s, w, l1, l2, polo);
      const xb = mul(giraDe(s, sub(ap(hb, J['codo' + L]), s), sub(r.medio, s)), hb), xa = mul(giraDe(r.medio, sub(ap(xb, J['muneca' + L]), r.medio), sub(r.fin, r.medio)), xb), fa = uni(sub(r.fin, r.medio));
      let W = orienta ? orienta(fa) : xa; W = mul(traslada(sub(r.fin, ap(W, J['muneca' + L]))), W);
      /* giro de la mano alrededor del antebrazo */
      const q = uni(cruz(fa, Math.abs(fa[1]) < 0.9 ? Y : X)), D = mul(W, inv(xa)), o = ap(D, [0, 0, 0]), q2 = sub(ap(D, q), o), q3 = sub(q2, esc(fa, dot(q2, fa))), tw = lar(q3) > 0.2 ? Math.atan2(dot(cruz(q, q3), fa), dot(q, q3)) : 0;
      pon('upperarm01.' + L, xb); pon('upperarm02.' + L, xb); pon('lowerarm01.' + L, mul(gira(r.medio, fa, tw * 0.2), xa)); pon('lowerarm02.' + L, mul(gira(r.medio, fa, tw * 0.6), xa)); pon('wrist.' + L, W);
      for (const [h, K] of DEDO) if (H[h].endsWith('.' + L)) out[h] = mul(W, K);
      return W;
    }
    const A = ARMAS[clip.arma || 1], dir = uni([g.ax, g.ay, g.az]), mano = [g.mx, clip.apoya ? Math.max(0.95, Math.min(1.35, A.bajo + 0.01)) : g.my, g.mz];
    const wR = clip.apoya ? mano : add(mano, van);
    const oR = A ? fa => {   /* el arma apunta a «dir»; alrededor de ella, la mano queda como la lleve el antebrazo */
      const R = giraDe([0, 0, 0], A.e, dir), u = sub(ap(R, uni(sub(J.munecaR, J.codoR))), [0, 0, 0]), a = sub(u, esc(dir, dot(u, dir))), b = sub(fa, esc(dir, dot(fa, dir)));
      return lar(a) > 0.05 && lar(b) > 0.05 ? mul(gira([0, 0, 0], dir, Math.atan2(dot(cruz(a, b), dir), dot(a, b))), R) : R; } : null;
    const WR = brazo('R', wR, oR, [g.kx, g.ky, g.kz]);
    if (tipo === 'escudo') {
      const n = uni([g.efx, g.efy, g.efz]); let l = uni(sub(Y, esc(n, dot(Y, n)))); const R = gira([0, 0, 0], n, g.el); l = ap(R, l);
      const c = clip.apoya ? [g.ex, medioL + 0.02, g.ez] : add([g.ex, g.ey, g.ez], van); if (!clip.apoya) c[1] = Math.max(c[1], medioL * Math.abs(l[1]) + 0.06);
      const E = mul(marco(cruz(l, n), l, n, c), REP.m); brazo('L', ap(E, J.munecaL), () => E, [1, -0.7, -0.5]);
    } else if (tipo === 'sarisa') { const p = add(ap(WR, J.munecaR), esc(dir, 0.42 - (clip.desliza ? 0.75 * (g.mz + 0.12) : 0))); brazo('L', add(p, [0.05, 0, 0.02]), null, [1, -0.7, -0.2]); }
    else brazo('L', add([0.3, g.my, 0.1 - (g.mz - 0.04) * 1.6], van), null, [0.7, -0.4, -0.8]);
    return out.map ? Array.from({ length: nb }, (_, h) => out[h] || pecho) : out;
  }

  const clips = {}, filas = [], muestra = {}; let n = 0;
  for (const [k, c] of Object.entries(receta(tipo, lanza))) {
    const nf = Math.round(c.dur * FPS) + 1; clips[k] = { ini: n, n: nf, fps: (nf - 1) / c.dur, bucle: c.bucle ? 1 : 0 }; if (c.zancada) clips[k].zancada = c.zancada;
    for (let f = 0; f < nf; f++) { const t = c.dur * f / (nf - 1); filas.push(postura(c.F ? c.F(t) : entre(c.K, t), c)); n++; }
    /* hasta dónde llega el golpe (metros por delante y de alto, la punta del arma o la cara del escudo): el que ataca se acerca justo lo que falta */
    const tL = c.llega || LLEGA[k]; if (tL && tipo !== 'suelto' && ARMAS[c.arma || 1]) { const M = postura(entre(c.K, tL), c), A = ARMAS[c.arma || 1], q = CON_ESCUDO.has(k) ? ap(M[iH('wrist.L')], REP.c) : ap(M[iH('wrist.R')], add(J.munecaR, esc(A.e, A.largo))); clips[k].llega = tL; clips[k].alcance = q.map(v => +v.toFixed(3)); }
    muestra[k] = tipo === 'suelto' ? [[0, 1]] : [[0, c.arma === 2 ? 2 : 5]];
  }
  return { clips, n, muestra, fila: (f, nom) => { const h = iH(nom); return h < 0 ? null : filas[f][h]; } };
}
