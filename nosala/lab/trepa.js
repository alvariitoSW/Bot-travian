// Corrección específica para el gesto «trepa»: acerca el pecho a la pared y fija manos y pies en sus presas
// durante cada tramo de agarre (< 2 cm de la roca y quietos), sin tocar cuerpo.js, mov.js ni otros movimientos.
import {J, PA, NJ, qmul, qinv, qnor, qrot, qeje, qde} from '../cuerpo.js';

const {min, max, abs, sin, acos, hypot, PI} = Math;
const cl = (x, a, b) => max(a, min(b, x));
const ss = x => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
const add = (a, b, k = 1) => [a[0]+b[0]*k, a[1]+b[1]*k, a[2]+b[2]*k];
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const norm = v => { const l = hypot(v[0], v[1], v[2]) || 1; return [v[0]/l, v[1]/l, v[2]/l]; };
const rot = (G, j, v) => { const o = [0, 0, 0]; qrot(o, 0, G, j*4, v[0], v[1], v[2]); return o; };
const getP = (X, j) => [X[j*3], X[j*3+1], X[j*3+2]];
const setP = (X, j, p) => { X[j*3] = p[0]; X[j*3+1] = p[1]; X[j*3+2] = p[2]; };

/** Superficie exacta de la pared rocosa de escena.js (línea 30) */
const r_ = (x, y) => sin(x*5.1 + sin(y*3.7)*1.4) * sin(y*6.3 + sin(x*2.9)*1.8);
export function zPared(x, wy, z0 = 0) {
  const ly = wy - 7;
  return z0 + 0.30 - (0.045 * r_(x, ly) + 0.018 * r_(x*3 + 2, ly*3) - 0.045);
}

// Duración real comprobada del ciclo de «trepa» (150 cuadros a 60 Hz: u va de 0,00 a 2,50 s y sube 1,041 m)
const T_CICLO = 2.50;
const SUBE = 1.041;

// Ventanas de agarre [ini, fin], presas base (muñeca/tobillo) y desplazamiento real a la punta de piel (dx, dy, dz)
export const AGARRES = {
  hL: { ini: 0.96, fin: 2.32, entra: 0.30, sale: 0.16, x0:  0.261, y0: 2.314, dx: -0.016, dy:  0.175, dz: 0.068 },
  hR: { ini: 2.20, fin: 1.14, entra: 0.30, sale: 0.24, x0: -0.297, y0: 2.807, dx:  0.028, dy:  0.171, dz: 0.064 },
  fL: { ini: 0.12, fin: 0.98, entra: 0.10, sale: 0.22, x0:  0.053, y0: 1.720, dx:  0.048, dy: -0.044, dz: 0.197 },
  fR: { ini: 1.28, fin: 2.30, entra: 0.24, sale: 0.16, x0: -0.049, y0: 1.229, dx: -0.041, dy: -0.035, dz: 0.197 }
};

const CADENAS = {
  hL: [J['upperarm01.L'], J['lowerarm01.L'], J['wrist.L']],
  hR: [J['upperarm01.R'], J['lowerarm01.R'], J['wrist.R']],
  fL: [J['upperleg01.L'], J['lowerleg01.L'], J['foot.L']],
  fR: [J['upperleg01.R'], J['lowerleg01.R'], J['foot.R']]
};

// Descendientes de cada articulación (para inclinar suavemente la columna superior hacia la pared)
const HI = Array.from({length: NJ}, (_, j) => {
  const r = [j];
  for (let k = j + 1; k < NJ; k++) if (r.includes(PA[k])) r.push(k);
  return r;
});

function pesoAgarre(u, a, ciclo) {
  const {ini, fin, entra, sale} = a;
  const envuelve = ini > fin;
  const en = envuelve ? (u >= ini || u <= fin) : (u >= ini && u <= fin);
  if (en) {
    const id = envuelve && u <= fin ? ciclo - 1 : ciclo;
    return {w: 1, id};
  }
  let antes = ini - u, wrapIn = 0;
  if (antes < -T_CICLO / 2) { antes += T_CICLO; wrapIn = 1; }
  if (antes > T_CICLO / 2) { antes -= T_CICLO; wrapIn = -1; }
  if (antes > 0 && antes < entra) {
    return {w: ss(1 - antes / entra), id: wrapIn > 0 ? ciclo + 1 : ciclo};
  }
  let desp = u - fin, wrapOut = 0;
  if (desp < -T_CICLO / 2) { desp += T_CICLO; wrapOut = 1; }
  if (desp > T_CICLO / 2) { desp -= T_CICLO; wrapOut = -1; }
  if (desp > 0 && desp < sale) {
    return {w: ss(1 - desp / sale), id: (envuelve || wrapOut > 0) ? ciclo - 1 : ciclo};
  }
  return {w: 0, id: -999};
}

function giraCadena(G, X, cadena, g) {
  const j = cadena[0], orig = getP(X, j);
  const q_ = [0, 0, 0, 1], v_ = [0, 0, 0];
  for (const k of cadena) {
    qmul(q_, 0, g, 0, G, k*4);
    qnor(q_, 0);
    for (let i = 0; i < 4; i++) G[k*4+i] = q_[i];
    if (k !== j) {
      const p = sub(getP(X, k), orig);
      qrot(v_, 0, g, 0, p[0], p[1], p[2]);
      setP(X, k, [v_[0]+orig[0], v_[1]+orig[1], v_[2]+orig[2]]);
    }
  }
}

// IK de 2 huesos conservando el giro LOCAL de la muñeca o el pie respecto al antebrazo/pierna
function ik2(G, X, H, A, M, T, ejeBisagraLocal) {
  const invA = [0, 0, 0, 1], qLocM = [0, 0, 0, 1];
  qinv(invA, 0, G, A*4);
  qmul(qLocM, 0, invA, 0, G, M*4);
  qnor(qLocM, 0);

  const h = getP(X, H), a = getP(X, A), m = getP(X, M);
  const l1 = hypot(...sub(a, h)), l2 = hypot(...sub(m, a));
  const d0 = hypot(...sub(m, h));
  const D = cl(hypot(...sub(T, h)), abs(l1 - l2) + 0.03, (l1 + l2) * 0.996);
  const ang = d => acos(cl((l1*l1 + l2*l2 - d*d) / (2*l1*l2), -1, 1));

  let e = cross(sub(h, a), sub(m, a));
  const s = hypot(...e) / (l1 * l2 || 1);
  const b = rot(G, H, ejeBisagraLocal);
  const k = ss((s - 0.05) / 0.25);
  e = s > 1e-5 ? norm(add(b.map(x => x*(1-k)), norm(e), k)) : norm(b);

  giraCadena(G, X, [A, M], qeje(e[0], e[1], e[2], ang(D) - ang(d0)));
  giraCadena(G, X, [H, A, M], qde(norm(sub(getP(X, M), h)), norm(sub(T, h))));

  qmul(G, M*4, G, A*4, qLocM, 0);
  qnor(G, M*4);
}

const topeZ = (z, zLim, s = 0.08) => z < zLim - s ? z : zLim - s * Math.exp(-(z - (zLim - s)) / s);

/** Crea el fijador de presas para una instancia de actor() (solo actúa en el gesto «trepa») */
export function creaTrepador(C) {
  const pt = j => [C[j*3], C[j*3+1], C[j*3+2]];
  const ejes = {};
  for (const [k, [H, A, M]] of Object.entries(CADENAS)) {
    ejes[k] = norm(cross(sub(pt(H), pt(A)), sub(pt(M), pt(A))));
  }

  let ultU = -1, ciclo = 0, tTotal = 0;

  return function aplicaTrepa(c) {
    const u = c.ges ? c.ges.t : -1;
    if (u < 0) return;
    if (ultU >= 0 && u < ultU - 0.5) ciclo++;
    if (ultU < 0 || (u < 0.04 && c.ys < 0.12)) { ciclo = 0; tTotal = u; }
    else {
      let du = u - ultU;
      if (du < -0.5) du += T_CICLO;
      if (du > 0 && du < 0.2) tTotal += du;
    }
    ultU = u;

    // Entrada suave en el primer arranque desde parado
    const iniGlobal = ss((tTotal - 0.24) / 0.36);
    if (iniGlobal <= 0.001) return;

    const {G, X} = c;
    // 1. No mueve la pelvis (mantiene las caderas en su ángulo natural) e inclina suavemente el pecho 7,8° hacia la roca
    const incl = (2.6 * PI / 180) * iniGlobal;
    for (const j of [1, 2, 3]) {
      const ej = rot(G, PA[j], [1, 0, 0]);
      giraCadena(G, X, HI[j], qeje(ej[0], ej[1], ej[2], incl));
    }

    // 2. Clava cada mano y pie en su presa fija de la roca durante el tramo de agarre
    for (const k of ['hL', 'hR', 'fL', 'fR']) {
      const [H, A, M] = CADENAS[k];
      const ag = AGARRES[k];
      const {w: w0, id} = pesoAgarre(u, ag, ciclo);
      const w = w0 * iniGlobal;

      const pJ = getP(X, M);
      const pRawW = [c.x + pJ[0], c.ys + pJ[1], c.z + pJ[2]];

      // Posición libre con tope suave contra la pared rocosa en el punto real de yemas/punta
      const zLimJ = zPared(pRawW[0] + ag.dx, pRawW[1] + ag.dy, c.z) - ag.dz - 0.010;
      const pFreeW = [pRawW[0], pRawW[1], topeZ(pRawW[2], zLimJ)];

      let tgtW = pFreeW;
      if (w > 0.0005) {
        const idEff = k === 'fL' ? id - 1 : id;
        const px = c.x + ag.x0;
        const py = ag.y0 + idEff * SUBE;
        const pz = zPared(px + ag.dx, py + ag.dy, c.z) - ag.dz - 0.005;
        tgtW = [
          pFreeW[0] + (px - pFreeW[0]) * w,
          pFreeW[1] + (py - pFreeW[1]) * w,
          pFreeW[2] + (pz - pFreeW[2]) * w
        ];
      }

      if (hypot(tgtW[0]-pRawW[0], tgtW[1]-pRawW[1], tgtW[2]-pRawW[2]) > 1e-4) {
        ik2(G, X, H, A, M, [tgtW[0] - c.x, tgtW[1] - c.ys, tgtW[2] - c.z], ejes[k]);
      }
    }
  };
}
