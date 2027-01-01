// Tramo de calle u = 57..80 del Monte Partido (+ 4 m de transición a cada lado, u = 53..84):
// losas poligonales de tamaños muy variados (25 cm–1,2 m), juntas irregulares (1–6 cm), paso central
// desgastado y algo hundido, losas partidas con lascas, alguna suelta que baila, bordillos, ramales
// y franjas continuas de hierba en masa (3 plantas: brizna larga, espiga seca y rastrera baja).
import * as M from './mallas.js';
import * as F from './forma.js';

const { hypot: H, abs, min, max, PI, floor, ceil, round, sin, cos, sqrt } = Math;
const { lp, ss, cl, PIE } = M;

// Generador determinista propio (no altera las semillas de sitio.js ni piezas.js)
const mkRng = (seed) => {
  let s = (seed * 7919 + 13) % 2147483647;
  const rn = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const az = (a = 1, b) => (b === undefined ? rn() * a : a + (b - a) * rn());
  const pr = (q) => rn() < q;
  return { rn, az, pr };
};

const hash2 = (a, b) => {
  const x = sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - floor(x);
};

// Marco curvo de la calle en (u, t): t > 0 hacia +v, t < 0 hacia -v
const eje = (u) => F.eje(min(u, 118));
const marco = (u) => {
  const de = eje(u + 0.5) - eje(u - 0.5);
  const l = H(1, de);
  const tu = 1 / l, tv = de / l;
  return { v0: eje(u), tu, tv, nu: -tv, nv: tu };
};
const ut2uv = (u, t) => {
  const m = marco(u);
  return [u + t * m.nu, m.v0 + t * m.nv];
};

// Peso del tramo principal u = 57..80 con 4 m de transición suave a cada lado (53..57 y 80..84)
const pesoTramo = (u) => (u < 57 ? ss(53.0, 57.0, u) : u > 80 ? ss(84.0, 80.0, u) : 1.0);

// Puertas y accesos exactos del tramo u = 57..80
export const PUERTAS = [
  { nombre: 'casa_media_a', u: 61.52, side: -1, w: 1.42, tEnd: -3.02 },
  { nombre: 'casa_tejada',  u: 61.81, side:  1, w: 1.42, tEnd:  3.02 },
  { nombre: 'casa_portal',  u: 68.66, side:  1, w: 2.95, tEnd:  2.96 },
  { nombre: 'casa_entera',  u: 68.91, side: -1, w: 1.42, tEnd: -2.96 },
  { nombre: 'fuente',       u: 75.46, side: -1, w: 3.38, tEnd: -2.96 },
];

// Objetos ya puestos en el tramo (para rodearlos con naturalidad)
const OBSTACULOS = [
  { u: 60.47, t: -1.68, r: 0.48 }, // tambor_suelto
  { u: 63.45, t:  2.03, r: 0.58 }, // tinaja
  { u: 64.84, t:  2.08, r: 0.68 }, // tinaja_rota
  { u: 68.39, t:  2.48, r: 0.85 }, // escombro_chico
  { u: 73.43, t: -2.05, r: 0.92 }, // banco
  { u: 77.13, t:  2.33, r: 0.85 }, // escombro_chico
  { u: 79.30, t: -2.12, r: 0.58 }, // tinaja
];

// Huecos donde falta una losa (cama de tierra hundida, lascas partidas y mata al borde)
export const HUECOS_CALLE = [
  { u: 60.9, t: -0.92, r: 0.46 },
  { u: 64.8, t:  0.80, r: 0.50 },
  { u: 69.5, t: -0.68, r: 0.48 },
  { u: 73.5, t:  0.94, r: 0.48 },
  { u: 77.1, t: -0.58, r: 0.46 },
];

const cortaPoli = (V, a, b, c) => {
  const o = [];
  for (let i = 0; i < V.length; i++) {
    const p = V[i], q = V[(i + 1) % V.length];
    const dp = a * p[0] + b * p[1] - c;
    const dq = a * q[0] + b * q[1] - c;
    if (dp <= 0) o.push(p);
    if ((dp < 0) !== (dq < 0)) {
      const k = dp / (dp - dq);
      o.push([lp(p[0], q[0], k), lp(p[1], q[1], k)]);
    }
  }
  return o;
};

const limpiaPoli = (V, minEdge = 0.045) => {
  if (V.length < 3) return [];
  const lim = [];
  for (let i = 0; i < V.length; i++) {
    const p = V[i], q = V[(i + 1) % V.length];
    if (H(p[0] - q[0], p[1] - q[1]) > minEdge) lim.push(p);
  }
  if (lim.length < 3) return [];
  let area = 0;
  for (let i = 0; i < lim.length; i++) {
    const p = lim[i], q = lim[(i + 1) % lim.length];
    area += p[0] * q[1] - q[0] * p[1];
  }
  if (area < 0) lim.reverse();
  return lim;
};

const areaPoli = (V) => {
  let a = 0;
  for (let i = 0; i < V.length; i++) {
    const p = V[i], q = V[(i + 1) % V.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return abs(a) * 0.5;
};

const centroPoli = (V) => {
  let x = 0, y = 0;
  for (const p of V) { x += p[0]; y += p[1]; }
  return [x / V.length, y / V.length];
};

const radioPoli = (V) => {
  const [cu, ct] = centroPoli(V);
  let rm = 0;
  for (const p of V) rm = max(rm, H(p[0] - cu, p[1] - ct));
  return rm;
};

const enPoli = (V, u, t) => {
  let inside = false;
  for (let i = 0, j = V.length - 1; i < V.length; j = i++) {
    const xi = V[i][0], yi = V[i][1], xj = V[j][0], yj = V[j][1];
    if ((yi > t) !== (yj > t) && u < ((xj - xi) * (t - yi)) / (yj - yi + 1e-9) + xi) inside = !inside;
  }
  return inside;
};

// Distancia aproximada a un polígono (0 si está dentro)
const distPoli = (V, u, t) => {
  if (enPoli(V, u, t)) return 0;
  let dm = 1e9;
  for (let i = 0; i < V.length; i++) {
    const a = V[i], b = V[(i + 1) % V.length];
    const abx = b[0] - a[0], aby = b[1] - a[1], l2 = abx * abx + aby * aby || 1e-9;
    const k = cl(((u - a[0]) * abx + (t - a[1]) * aby) / l2, 0, 1);
    const d = H(u - (a[0] + abx * k), t - (a[1] + aby * k));
    if (d < dm) dm = d;
  }
  return dm;
};

// Rompe las aristas rectas de Voronoi: achaflana esquinas vivas y muerde ligeramente los lados largos
const desgastaPoli = (V, rng, jitter = 0.024) => {
  const n = V.length;
  if (n < 3) return V;
  const [cu, ct] = centroPoli(V);
  const out = [];
  for (let i = 0; i < n; i++) {
    const pPrev = V[(i + n - 1) % n];
    const p = V[i];
    const pNext = V[(i + 1) % n];
    const kChamf = rng.az(0.06, 0.15);
    const a = [lp(p[0], pPrev[0], kChamf), lp(p[1], pPrev[1], kChamf)];
    const b = [lp(p[0], pNext[0], kChamf), lp(p[1], pNext[1], kChamf)];
    const d1 = H(p[0] - pPrev[0], p[1] - pPrev[1]);
    const d2 = H(p[0] - pNext[0], p[1] - pNext[1]);
    if (d1 > 0.34 && d2 > 0.34) {
      out.push(a);
      out.push(b);
    } else {
      out.push([lp(p[0], cu, rng.az(0.01, 0.05)), lp(p[1], ct, rng.az(0.01, 0.05))]);
    }
    if (d2 > 0.62) {
      const mx = (p[0] + pNext[0]) * 0.5;
      const mt = (p[1] + pNext[1]) * 0.5;
      const nx = (pNext[1] - p[1]) / d2;
      const nt = -(pNext[0] - p[0]) / d2;
      const j = rng.az(-jitter, jitter * 0.55);
      out.push([mx + nx * j, mt + nt * j]);
    }
  }
  return limpiaPoli(out, 0.038);
};

const tonoLosa = (co, s, k = 0.15) => {
  const a = 1 + (s - 0.5) * 2 * k;
  const b = (((s * 7.13) % 1) - 0.5) * 0.12;
  return [co[0] * a * (1 + b), co[1] * a, co[2] * a * (1 - b * 1.15)];
};

const mixCol = (a, b, t) => [lp(a[0], b[0], t), lp(a[1], b[1], t), lp(a[2], b[2], t)];

// Emite una losa poligonal clavada sobre ST.S(uu, vv):
// cara superior 0,2–2,8 cm sobre S, bisel suave terroso y faldón enterrado -10 cm (cero cantos flotantes)
const emiteLosa = (G, A, ST, V, opt) => {
  const n = V.length;
  if (n < 3) return;
  const {
    hTop = 0.014,
    crown = 0.004,
    bevel = 0.044,
    skirt = 0.10,
    tiltU = 0,
    tiltT = 0,
    co = [0.54, 0.46, 0.36],
    s = 0.5,
    wear = 0,
    aoTop = 236,
    aoEdge = 176,
    aoSkirt = 104,
  } = opt;

  const [cu, ct] = centroPoli(V);
  const cTop = mixCol(co, [0.66, 0.58, 0.46], wear * 0.28);
  const cDust = mixCol(cTop, [0.30, 0.23, 0.15], 0.45);
  const cRoot = mixCol(cTop, [0.19, 0.14, 0.095], 0.74);

  const ground = (u, t) => {
    const [uu, vv] = ut2uv(u, t);
    const [x, z] = F.xz(uu, vv);
    const y = ST.S(uu, vv);
    const d = 0.25;
    const gx = (ST.S(...F.uv(x + d, z)) - ST.S(...F.uv(x - d, z))) / (2 * d);
    const gz = (ST.S(...F.uv(x, z + d)) - ST.S(...F.uv(x, z - d))) / (2 * d);
    const nl = H(gx, 1, gz);
    return { x, y, z, nx: -gx / nl, ny: 1 / nl, nz: -gz / nl };
  };

  const pushV = (x, y, z, nx, ny, nz, edgeK, col, aoVal) => {
    const l = H(nx, ny, nz) || 1;
    G.P.push(x, y, z);
    G.N.push(nx / l, ny / l, nz / l);
    G.K.push(PIE, s, edgeK, 0);
    G.C.push(col[0], col[1], col[2]);
    A.push(round(cl(aoVal, 25, 255)));
    return G.P.length / 3 - 1;
  };

  const gc = ground(cu, ct);
  const yOff = (u, t) => (u - cu) * tiltU + (t - ct) * tiltT;
  const idxO = pushV(
    gc.x, gc.y + hTop + crown, gc.z,
    gc.nx - tiltU * 0.45, gc.ny, gc.nz - tiltT * 0.45,
    0.06 + wear * 0.14, cTop, aoTop
  );

  const idxB = [], idxE = [], idxD = [];
  for (let i = 0; i < n; i++) {
    const [u, t] = V[i];
    const du = u - cu, dt = t - ct, dist = H(du, dt) || 0.01;
    const kIn = max(0.35, 1 - bevel / dist);
    const bu = lp(cu, u, kIn), bt = lp(ct, t, kIn);

    const gb = ground(bu, bt);
    const ge = ground(u, t);
    const ox = ge.x - gc.x, oz = ge.z - gc.z, ol = H(ox, oz) || 1;
    const ux = ox / ol, uz = oz / ol;

    const dyB = yOff(bu, bt);
    const dyE = yOff(u, t);
    const yB = gb.y + max(-0.010, hTop + dyB);
    const yE = ge.y + max(-0.026, hTop * 0.24 + dyE * 0.72 - 0.008);
    const yD = ge.y - skirt;

    idxB.push(pushV(gb.x, yB, gb.z, gb.nx + ux * 0.18, gb.ny, gb.nz + uz * 0.18, 0.54, cTop, aoTop - 10));
    idxE.push(pushV(ge.x, yE, ge.z, ux * 0.74 + ge.nx * 0.32, 0.55, uz * 0.74 + ge.nz * 0.32, 0.90, cDust, aoEdge));
    idxD.push(pushV(ge.x, yD, ge.z, ux * 0.94, 0.16, uz * 0.94, 0.25, cRoot, aoSkirt));
  }

  const triUp = (a, b, c) => {
    const P = G.P, N = G.N;
    const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2];
    const vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
    const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
    const nx = N[a * 3] + N[b * 3] + N[c * 3];
    const ny = N[a * 3 + 1] + N[b * 3 + 1] + N[c * 3 + 1];
    const nz = N[a * 3 + 2] + N[b * 3 + 2] + N[c * 3 + 2];
    if (wx * nx + wy * ny + wz * nz < 0) G.I.push(a, c, b);
    else G.I.push(a, b, c);
  };
  const quadUp = (a, b, c, d) => { triUp(a, b, c); triUp(a, c, d); };

  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    triUp(idxO, idxB[i], idxB[j]);
    quadUp(idxB[i], idxE[i], idxE[j], idxB[j]);
    quadUp(idxE[i], idxD[i], idxD[j], idxE[j]);
  }
};

const emiteLasca = (G, A, ST, u0, t0, rx, rt, ang, hTop, rng, co) => {
  const n = 4 + floor(rng.rn() * 3);
  const V = [];
  for (let i = 0; i < n; i++) {
    const a = ang + (i / n) * 2 * PI + rng.az(-0.26, 0.26);
    const k = rng.az(0.70, 1.22);
    V.push([u0 + cos(a) * rx * k, t0 + sin(a) * rt * k]);
  }
  const lim = limpiaPoli(V, 0.014);
  if (lim.length < 3) return;
  emiteLosa(G, A, ST, lim, {
    hTop,
    crown: hTop * 0.25,
    bevel: min(rx, rt) * 0.28,
    skirt: 0.06,
    tiltU: rng.az(-0.055, 0.055),
    tiltT: rng.az(-0.055, 0.055),
    co: tonoLosa(co, rng.rn(), 0.16),
    s: rng.rn(),
    aoTop: 214,
    aoEdge: 150,
    aoSkirt: 88,
  });
};

const enPuerta = (u, side, extra = 0.08) =>
  PUERTAS.some((p) => p.side === side && abs(u - p.u) < p.w * 0.5 + extra);

const cercaObstaculo = (u, t, extra = 0) =>
  OBSTACULOS.some((o) => H(u - o.u, t - o.t) < o.r + extra);

export function construyeCalzada(ST) {
  const rng = mkRng(202627);
  const G = M.saco();
  const A = [];
  const losasPolis = []; // [{V, cu, ct, r}] para pruebas rápidas de distancia a losa

  const guardaLosa = (V) => {
    const [cu, ct] = centroPoli(V);
    losasPolis.push({ V, cu, ct, r: radioPoli(V) + 0.02 });
  };

  // Caliza griega cálida, variada en grano y temperatura
  const PAL = [
    [0.57, 0.49, 0.37], // caliza cálida
    [0.64, 0.56, 0.44], // caliza clara gastada
    [0.49, 0.42, 0.34], // piedra pardo-gris cálida
    [0.60, 0.48, 0.34], // travertino ocre
    [0.53, 0.46, 0.36], // caliza media
    [0.66, 0.59, 0.47], // caliza blanqueada al sol
  ];

  // ── 1. CALZADA PRINCIPAL (u = 53.0..84.0: 57..80 lleno + 4 m de transición a cada lado) ──
  // Semillas multiescala (NO rejilla uniforme): losas grandes de hasta 1,2 m combinadas con medianas y cuñas de 25–40 cm
  const seeds = []; // [u, t, pesoPower]
  const añadeSemilla = (su, st, peso, minDist) => {
    if (su < 52.8 || su > 84.2 || abs(st) > 1.88) return false;
    for (const q of seeds) {
      if (H(su - q[0], st - q[1]) < minDist) return false;
    }
    seeds.push([su, st, peso]);
    return true;
  };

  // 1a) Losas grandes (0,85–1,20 m) sobre todo en el paso pisado central
  let uBig = 53.8;
  while (uBig < 83.4) {
    const nHere = rng.pr(0.55) ? 2 : 1;
    for (let k = 0; k < nHere; k++) {
      const su = uBig + rng.az(-0.36, 0.36);
      const st = nHere === 2 ? (k === 0 ? rng.az(-0.92, -0.18) : rng.az(0.18, 0.92)) : rng.az(-0.55, 0.55);
      añadeSemilla(su, st, rng.az(1.38, 1.78), 0.86);
    }
    uBig += rng.az(0.95, 1.42);
  }
  // 1b) Losas medianas (0,45–0,78 m) llenando el resto del ancho
  for (let tries = 0; tries < 950; tries++) {
    const su = rng.az(53.0, 84.0);
    const st = rng.az(-1.76, 1.76);
    añadeSemilla(su, st, rng.az(0.84, 1.18), 0.52);
  }
  // 1c) Cuñas y piedras pequeñas (25–42 cm) metidas entre huecos y bordes para romper el panal
  for (let tries = 0; tries < 680; tries++) {
    const su = rng.az(53.4, 83.6);
    const st = rng.pr(0.65) ? (rng.pr(0.5) ? 1 : -1) * rng.az(0.75, 1.74) : rng.az(-0.85, 0.85);
    añadeSemilla(su, st, rng.az(0.46, 0.72), 0.31);
  }

  // Raíces, losas partidas reales (4–5 bien visibles) y losas sueltas que bailan (3–4)
  const RAICES = [
    [62.9, -1.24],
    [66.8,  1.22],
    [72.1, -1.26],
    [77.8,  1.18],
  ];
  const PARTIDAS_FOCOS = [
    [61.8,  0.22],
    [66.2, -0.30],
    [71.6,  0.25],
    [75.4, -0.22],
    [78.2,  0.35],
  ];
  const BAILAN_FOCOS = [
    [63.8, -0.62],
    [70.2,  0.74],
    [74.3, -0.18],
    [76.8,  0.66],
  ];
  const usadasPartidas = new Set();
  const usadasBailan = new Set();

  for (let si = 0; si < seeds.length; si++) {
    const p = seeds[si];
    const trans = pesoTramo(p[0]);
    if (trans < 0.04) continue;

    // En los 4 m de transición (53..57 y 80..84), las losas se van espaciando y desaparecen poco a poco
    if (trans < 0.99) {
      const cenBonus = ss(1.65, 0.25, abs(p[1])) * 0.28;
      const keepProb = cl(trans * 1.08 + cenBonus * trans - 0.10, 0, 1);
      if (hash2(si, 19) > keepProb) continue;
    }

    const uMin = 52.9 + 0.35 * sin(p[1] * 1.9 + 0.7);
    const uMax = 84.1 + 0.35 * sin(p[1] * 2.1 - 0.5);
    const tLim = 1.76 + 0.05 * sin(p[0] * 0.85);
    if (p[0] < uMin - 0.12 || p[0] > uMax + 0.12 || abs(p[1]) > tLim + 0.12) continue;

    let V = [
      [uMin, -tLim],
      [uMax, -tLim],
      [uMax,  tLim],
      [uMin,  tLim],
    ];

    const distCen = abs(p[1]);
    // Junta base más apretada en el centro pisado y más abierta en transición y bordes
    const holTrans = (1 - trans) * 0.075;

    for (let sj = 0; sj < seeds.length; sj++) {
      if (si === sj) continue;
      const q = seeds[sj];
      const du = q[0] - p[0], dt = q[1] - p[1], l = H(du, dt);
      if (l > 2.8 || l < 1e-4) continue;
      // Power-diagram con contraste real de pesos → losas grandes (1,2 m) junto a cuñas de 25 cm
      const wBias = (p[2] - q[2]) * 0.21;
      const mx = (p[0] + q[0]) * 0.5 + (du / l) * wBias;
      const mt = (p[1] + q[1]) * 0.5 + (dt / l) * wBias;
      // Junta variable arista a arista: de 0,5 cm (1 cm total) a 3,2 cm (6,4 cm total)
      const hEdge = hash2(min(si, sj), max(si, sj));
      const holBase = lp(0.0055, 0.029, hEdge * hEdge) * lp(0.76, 1.18, ss(0.45, 1.55, distCen));
      const hol = holBase + holTrans;
      V = cortaPoli(V, du / l, dt / l, (du * mx + dt * mt) / l - hol);
      if (V.length < 3) break;
    }

    V = limpiaPoli(V, 0.045);
    const area = areaPoli(V);
    if (V.length < 3 || area < 0.042) continue;

    const [cu, ct] = centroPoli(V);

    // Hueco intencionado donde falta la losa (solo en el tramo 57..80)
    const huecoHit = trans > 0.9 && HUECOS_CALLE.find((h) => H(cu - h.u, ct - h.t) < h.r * 0.85);
    if (huecoHit) {
      const ang = rng.az(0, 2 * PI);
      emiteLasca(G, A, ST, cu + cos(ang) * 0.18, ct + sin(ang) * 0.16, rng.az(0.11, 0.18), rng.az(0.07, 0.13), ang, rng.az(0.005, 0.014), rng, PAL[2]);
      emiteLasca(G, A, ST, cu - cos(ang) * 0.17, ct - sin(ang) * 0.13, rng.az(0.06, 0.10), rng.az(0.05, 0.08), ang + 1.5, rng.az(0.004, 0.011), rng, PAL[0]);
      emiteLasca(G, A, ST, cu + sin(ang) * 0.12, ct - cos(ang) * 0.16, rng.az(0.04, 0.065), rng.az(0.035, 0.055), ang + 2.7, rng.az(0.004, 0.009), rng, PAL[3]);
      continue;
    }

    if (abs(ct) > 1.38 && rng.pr(0.11)) continue;

    const esRaiz = trans > 0.85 && RAICES.some(([ru, rt]) => H(cu - ru, ct - rt) < 0.55);
    const idxPart = trans > 0.92 && area > 0.30
      ? PARTIDAS_FOCOS.findIndex(([pu, pt], idx) => !usadasPartidas.has(idx) && H(cu - pu, ct - pt) < 0.85)
      : -1;
    const esPartida = !esRaiz && idxPart >= 0;
    if (esPartida) usadasPartidas.add(idxPart);

    const idxBaila = trans > 0.9 && !esPartida && !esRaiz && area > 0.16 && area < 0.70
      ? BAILAN_FOCOS.findIndex(([bu, bt], idx) => !usadasBailan.has(idx) && H(cu - bu, ct - bt) < 0.75)
      : -1;
    const esBaila = idxBaila >= 0;
    if (esBaila) usadasBailan.add(idxBaila);

    const esHundida = !esRaiz && !esBaila && (trans < 0.75 ? rng.pr(0.55) : rng.pr(abs(ct) < 0.75 ? 0.12 : 0.18));
    const tierraEncima = !esRaiz && !esBaila && (trans < 0.85 || (abs(ct) > 0.90 && rng.pr(0.36)));

    // El paso central (|t| < 0,72) está más desgastado, más liso y ligeramente hundido
    const pasoCen = ss(0.92, 0.18, abs(ct)) * trans;
    const wear = ss(1.40, 0.30, abs(ct));
    const baseCol = PAL[floor(rng.rn() * PAL.length)];
    const sStone = rng.rn();
    let col = tonoLosa(baseCol, sStone, 0.15);
    // En la transición de 4 m el tono de las losas se enfría poco a poco hacia el suelo adyacente
    if (trans < 1) col = mixCol(col, [0.40, 0.41, 0.39], (1 - trans) * 0.48);

    const emitirUna = (poly, extraH = 0, extraTiltU = 0, extraTiltT = 0, sShift = 0, aoMod = 0) => {
      const lim = desgastaPoli(limpiaPoli(poly, 0.040), rng, 0.022);
      if (lim.length < 3 || areaPoli(lim) < 0.032) return;
      let hBase = esRaiz
        ? rng.az(0.016, 0.023)
        : esBaila
          ? rng.az(0.015, 0.023)
          : esHundida
            ? rng.az(0.002, 0.006)
            : rng.az(0.008, 0.019);
      // Desgaste y ligera depresión en el paso pisado del centro + hundimiento progresivo en la transición de 4 m
      hBase = hBase * lp(0.38, 1.0, trans) - pasoCen * 0.0045 + extraH;
      const tiltU = (esRaiz
        ? rng.az(-0.048, 0.048)
        : esBaila
          ? (rng.pr(0.5) ? 1 : -1) * rng.az(0.034, 0.052)
          : rng.az(-0.011, 0.011) * (1 - pasoCen * 0.55)) + extraTiltU;
      const tiltT = (esRaiz
        ? (ct > 0 ? -0.058 : 0.058)
        : esBaila
          ? (rng.pr(0.5) ? 1 : -1) * rng.az(0.026, 0.046)
          : tierraEncima
            ? -Math.sign(ct || 1) * rng.az(0.018, 0.034)
            : rng.az(-0.011, 0.011) * (1 - pasoCen * 0.55)) + extraTiltT;
      emiteLosa(G, A, ST, lim, {
        hTop: cl(hBase, 0.002, 0.026),
        crown: lp(0.005, 0.0016, max(wear, pasoCen)),
        bevel: rng.az(0.034, 0.056),
        skirt: 0.105,
        tiltU,
        tiltT,
        co: col,
        s: (sStone + sShift) % 1,
        wear: max(wear, pasoCen * 0.9),
        aoTop: cl((esHundida ? 210 : round(lp(226, 246, wear))) + aoMod, 160, 252),
        aoEdge: esBaila ? 132 : (esHundida ? 150 : 176),
        aoSkirt: esBaila ? 78 : 98,
      });
      guardaLosa(lim);
    };

    if (esPartida) {
      // Losa partida de verdad: dos mitades separadas por grieta nítida + 2–3 lascas rotas en la fractura
      const ang = rng.az(0, PI);
      const nx = cos(ang), nt = sin(ang);
      const off = rng.az(-0.06, 0.06);
      const cVal = nx * cu + nt * ct + off;
      const crack = rng.az(0.012, 0.020);
      const p1 = cortaPoli(V,  nx,  nt,  cVal - crack);
      const p2 = cortaPoli(V, -nx, -nt, -cVal - crack);
      emitirUna(p1,  0.002,  nx * 0.022,  nt * 0.022, 0, 4);
      emitirUna(p2, -0.005, -nx * 0.026, -nt * 0.026, 0.04, -12);
      // Lascas de rotura junto a la grieta
      const tx = -nt, tt_ = nx;
      for (let lc = 0; lc < 2; lc++) {
        const along = rng.az(-0.24, 0.24);
        emiteLasca(
          G, A, ST,
          cu + tx * along + nx * rng.az(-0.02, 0.02),
          ct + tt_ * along + nt * rng.az(-0.02, 0.02),
          rng.az(0.032, 0.062), rng.az(0.022, 0.045),
          ang + rng.az(-0.5, 0.5), rng.az(0.004, 0.010), rng, col
        );
      }
    } else {
      emitirUna(V);
    }
  }

  // ── 2. BORDILLOS DE PIEDRA A AMBOS LADOS (u = 55.2..82.0, se deshacen en la transición) ──
  for (const side of [-1, 1]) {
    let u = 55.2;
    while (u < 82.0) {
      const len = rng.az(0.52, 1.06);
      const uMid = u + len * 0.5;
      if (u + len > 82.4) break;

      const tr = pesoTramo(uMid);
      if (tr < 0.99 && rng.rn() > tr * 0.85) {
        u += len + rng.az(0.25, 0.60);
        continue;
      }

      if (enPuerta(uMid, side, 0.16) || enPuerta(u + 0.12, side, 0.05) || enPuerta(u + len - 0.12, side, 0.05)) {
        u += 0.32;
        continue;
      }
      if (rng.pr(0.07)) {
        u += len + 0.05;
        continue;
      }

      const tIn = side * (1.78 + rng.az(-0.025, 0.025));
      const tOut = side * (2.09 + rng.az(-0.025, 0.035));
      const tA = min(tIn, tOut), tB = max(tIn, tOut);
      const j = 0.016;
      const V = desgastaPoli(limpiaPoli([
        [u + j + rng.az(-0.012, 0.012),       tA + rng.az(-0.01, 0.01)],
        [u + len - j + rng.az(-0.012, 0.012), tA + rng.az(-0.01, 0.01)],
        [u + len - j + rng.az(-0.012, 0.012), tB + rng.az(-0.01, 0.01)],
        [u + j + rng.az(-0.012, 0.012),       tB + rng.az(-0.01, 0.01)],
      ], 0.03), rng, 0.012);

      const sCurb = rng.rn();
      let colCurb = tonoLosa([0.60, 0.52, 0.41], sCurb, 0.13);
      if (tr < 1) colCurb = mixCol(colCurb, [0.41, 0.42, 0.40], (1 - tr) * 0.45);
      emiteLosa(G, A, ST, V, {
        hTop: rng.az(0.040, 0.064) * lp(0.32, 1.0, tr),
        crown: 0.005,
        bevel: 0.042,
        skirt: 0.13,
        tiltU: rng.az(-0.016, 0.016),
        tiltT: -side * rng.az(0.006, 0.026),
        co: colCurb,
        s: sCurb,
        wear: 0.55,
        aoTop: 236,
        aoEdge: 168,
        aoSkirt: 92,
      });
      guardaLosa(V);
      u += len + rng.az(0.012, 0.042);
    }
  }

  // ── 3. RAMALES DE PIEDRA A CADA PUERTA Y A LA FUENTE ──
  for (const p of PUERTAS) {
    const tStart = p.side * 1.75;
    const tEnd = p.tEnd;
    const tLo = min(tStart, tEnd), tHi = max(tStart, tEnd);
    const uLo = p.u - p.w * 0.52, uHi = p.u + p.w * 0.52;

    const bSeeds = [];
    const nU = max(2, round(p.w / 0.56));
    const nT = 2;
    for (let iu = 0; iu < nU; iu++) {
      for (let it = 0; it < nT; it++) {
        const su = lp(uLo + 0.16, uHi - 0.16, (iu + 0.5) / nU) + rng.az(-0.12, 0.12);
        const st = lp(tLo + 0.18, tHi - 0.18, (it + 0.5) / nT) + rng.az(-0.12, 0.12);
        bSeeds.push([su, st]);
      }
    }

    for (let i = 0; i < bSeeds.length; i++) {
      const s0 = bSeeds[i];
      let V = [
        [uLo, tLo],
        [uHi, tLo],
        [uHi, tHi],
        [uLo, tHi],
      ];
      const hol = rng.az(0.012, 0.026);
      for (let j = 0; j < bSeeds.length; j++) {
        if (i === j) continue;
        const s1 = bSeeds[j];
        const du = s1[0] - s0[0], dt = s1[1] - s0[1], l = H(du, dt);
        if (l < 1e-4) continue;
        const mx = (s0[0] + s1[0]) * 0.5, mt = (s0[1] + s1[1]) * 0.5;
        V = cortaPoli(V, du / l, dt / l, (du * mx + dt * mt) / l - hol);
        if (V.length < 3) break;
      }
      V = desgastaPoli(limpiaPoli(V, 0.045), rng, 0.015);
      if (V.length < 3 || areaPoli(V) < 0.055) continue;

      const sB = rng.rn();
      const colB = tonoLosa([0.59, 0.51, 0.40], sB, 0.11);
      emiteLosa(G, A, ST, V, {
        hTop: rng.az(0.009, 0.020),
        crown: 0.003,
        bevel: 0.038,
        skirt: 0.105,
        tiltU: rng.az(-0.008, 0.008),
        tiltT: rng.az(-0.008, 0.008),
        co: colB,
        s: sB,
        wear: 0.78,
        aoTop: 236,
        aoEdge: 172,
        aoSkirt: 98,
      });
      guardaLosa(V);
    }
  }

  // Distancia mínima al borde de cualquier losa (0 si está encima de una losa)
  const distALosa = (u, t) => {
    let dm = 1e9;
    for (const lp_ of losasPolis) {
      const dc = H(u - lp_.cu, t - lp_.ct);
      if (dc > lp_.r + dm) continue;
      const d = distPoli(lp_.V, u, t);
      if (d <= 0) return 0;
      if (d < dm) dm = d;
    }
    return dm;
  };

  // ── 4. GRAVA SUELTA, LASCAS Y CHINAS AL PIE DE MUROS, BORDILLOS Y TRANSICIONES ──
  for (let i = 0; i < 140; i++) {
    const u = rng.az(54.0, 83.2);
    const side = rng.pr(0.5) ? 1 : -1;
    const t = rng.pr(0.78) ? side * rng.az(1.45, 2.82) : rng.az(-1.45, 1.45);
    if (enPuerta(u, side, 0.15) || cercaObstaculo(u, t, 0.06)) continue;
    if (distALosa(u, t) < 0.025) continue;
    const r = rng.az(0.028, 0.088);
    const tr = pesoTramo(u);
    const colG = mixCol(PAL[floor(rng.rn() * PAL.length)], [0.42, 0.41, 0.39], (1 - tr) * 0.45);
    emiteLasca(G, A, ST, u, t, r * rng.az(0.75, 1.35), r * rng.az(0.65, 1.25), rng.az(0, 6.28), rng.az(0.005, 0.022), rng, colG);
  }

  // ── 5. HIERBA EN MASA (Ghost of Tsushima): 3 PLANTAS, FRANJAS TUPIDAS Y CLAROS PISADOS ──
  // Cada entrada: [x, y, z, radio, altura, dens, ratioSeca, semilla, tipo]
  //   tipo 0: brizna fina y larga en abanico tupido (16–40 cm)
  //   tipo 1: espiga seca alta que sobresale (32–46 cm)
  //   tipo 2: planta baja de hoja ancha que tapa la tierra (6–15 cm)
  const HIERBA_CALLE = [];
  const ponMata = (u, t, radMax, alt, dens, seca, tipo = 0, minCen = 0.82) => {
    if (abs(t) < minCen) return false;
    if (u < 54.4 || u > 82.6) return false;
    if (enPuerta(u, Math.sign(t), 0.16) && abs(t) > 1.60) return false;
    if (cercaObstaculo(u, t, -0.24)) return false;
    // Garantiza que NINGUNA brizna nazca sobre una losa: radio acotado a la distancia real libre
    const dl = distALosa(u, t);
    if (dl < 0.012) return false;
    const rad = min(radMax, max(0.012, dl - 0.008));
    const [uu, vv] = ut2uv(u, t);
    const [x, z] = F.xz(uu, vv);
    const y = ST.S(uu, vv);
    HIERBA_CALLE.push([x, y, z, rad, alt, dens, seca, rng.rn(), tipo]);
    return true;
  };

  // A) FRANJA SEGUIDA Y TUPIDA AL PIE DE LOS MUROS (|t| = 2.18 .. 2.86): se tocan entre sí y forman masa continua
  for (const side of [-1, 1]) {
    let u = 55.2;
    while (u < 82.0) {
      const tr = pesoTramo(u);
      const paso = lp(0.42, 0.24, tr);
      if (!enPuerta(u, side, 0.20) && (tr > 0.9 || rng.rn() < tr + 0.15)) {
        const huecoNat = sin(u * 0.72 + side * 1.9) < -0.86;
        if (!huecoNat) {
          const tWall = side * rng.az(2.26, 2.82);
          // 1) Base rastrera baja y ancha (6–15 cm) que tapa el suelo desnudo
          ponMata(u + rng.az(-0.09, 0.09), tWall, rng.az(0.18, 0.28), rng.az(0.07, 0.15), round(rng.az(16, 23)), rng.az(0.14, 0.28), 2);
          // 2) Masa principal de briznas largas arqueadas (20–40 cm) tocándose en franja continua
          ponMata(u + rng.az(-0.10, 0.10), side * rng.az(2.16, 2.74), rng.az(0.16, 0.25), rng.az(0.20, 0.40) * lp(0.68, 1.0, tr), round(rng.az(22, 32)), rng.az(0.20, 0.36), 0);
          // 3) Espigas secas altas (32–46 cm) sobresaliendo sobre la masa
          if (rng.pr(0.76 * tr)) {
            ponMata(u + rng.az(-0.12, 0.12), side * rng.az(2.30, 2.82), rng.az(0.10, 0.18), rng.az(0.32, 0.46), round(rng.az(6, 10)), rng.az(0.88, 1.0), 1);
          }
        }
      }
      u += paso * rng.az(0.85, 1.15);
    }
  }

  // B) FRANJA SEGUIDA DETRÁS DEL BORDILLO (|t| = 2.08 .. 2.34) Y JUNTA INTERIOR DEL BORDILLO (|t| = 1.66 .. 1.80)
  for (const side of [-1, 1]) {
    let u = 55.6;
    while (u < 81.6) {
      const tr = pesoTramo(u);
      if (!enPuerta(u, side, 0.18) && (tr > 0.9 || rng.rn() < tr)) {
        // Detrás del bordillo: masa continua que se funde con la franja del muro
        if (rng.pr(0.92)) {
          const tB = side * rng.az(2.10, 2.34);
          ponMata(u + rng.az(-0.08, 0.08), tB, rng.az(0.12, 0.20), rng.az(0.17, 0.34) * lp(0.7, 1.0, tr), round(rng.az(18, 26)), rng.az(0.20, 0.36), 0);
          if (rng.pr(0.78)) {
            ponMata(u + rng.az(-0.10, 0.10), tB, rng.az(0.14, 0.22), rng.az(0.06, 0.13), round(rng.az(12, 18)), rng.az(0.16, 0.30), 2);
          }
          if (rng.pr(0.45 * tr)) {
            ponMata(u + rng.az(-0.09, 0.09), side * rng.az(2.14, 2.34), rng.az(0.08, 0.14), rng.az(0.30, 0.44), round(rng.az(5, 8)), 0.95, 1);
          }
        }
        // Junta interior del bordillo: mechones más bajos saliendo de la hendidura
        if (rng.pr(0.56)) {
          ponMata(u + rng.az(-0.12, 0.12), side * rng.az(1.66, 1.79), rng.az(0.05, 0.09), rng.az(0.09, 0.21), round(rng.az(10, 16)), rng.az(0.24, 0.42), rng.pr(0.45) ? 2 : 0);
        }
      }
      u += rng.az(0.26, 0.44);
    }
  }

  // C) EN JUNTAS EXTERIORES ENTRE LOSAS (0.86 < |t| < 1.74): SOLO en grietas reales, nunca sobre losa, centro pisado libre
  let nJuntas = 0;
  for (let i = 0; i < 950 && nJuntas < 105; i++) {
    const u = rng.az(55.5, 81.5);
    const side = rng.pr(0.5) ? 1 : -1;
    const t = side * rng.az(0.86, 1.72);
    const tipo = rng.pr(0.48) ? 2 : 0;
    const alt = tipo === 2 ? rng.az(0.05, 0.11) : rng.az(0.10, 0.22);
    if (ponMata(u, t, rng.az(0.03, 0.06), alt, round(rng.az(9, 15)), rng.az(0.22, 0.42), tipo)) nJuntas++;
  }

  // D) HUECOS DONDE FALTA UNA LOSA Y JUNTO A LOSAS LEVANTADAS POR RAÍZ
  for (const h of HUECOS_CALLE) {
    ponMata(h.u + rng.az(-0.10, 0.10), h.t + rng.az(-0.10, 0.10), 0.16, rng.az(0.07, 0.13), 16, 0.24, 2, 0.55);
    for (let k = 0; k < 3; k++) {
      const a = rng.az(0, 6.28);
      const u = h.u + cos(a) * h.r * 0.40;
      const t = h.t + sin(a) * h.r * 0.40;
      ponMata(u, t, 0.09, rng.az(0.16, 0.28), round(rng.az(14, 20)), rng.az(0.22, 0.38), 0, 0.55);
    }
    ponMata(h.u + rng.az(-0.14, 0.14), h.t + rng.az(-0.14, 0.14), 0.08, rng.az(0.30, 0.43), 6, 0.95, 1, 0.55);
  }
  for (const [ru, rt] of RAICES) {
    for (let k = 0; k < 2; k++) {
      const a = rng.az(0, 6.28);
      ponMata(ru + cos(a) * 0.30, rt + sin(a) * 0.30, 0.10, rng.az(0.20, 0.34), 16, 0.26, 0);
    }
  }

  const HUECOS_UV = HUECOS_CALLE.map((h) => {
    const [uu, vv] = ut2uv(h.u, h.t);
    return [uu, vv, h.r];
  });

  return { G, A: new Uint8Array(A), HIERBA_CALLE, HUECOS_UV };
}
