// Tramo de calle u = 57..80 del Monte Partido: losas orgánicas hundidas al terreno,
// bordillos, ramales a cada puerta, huecos donde faltan losas y matas densas de hierba curva.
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

const enPoli = (V, u, t) => {
  let inside = false;
  for (let i = 0, j = V.length - 1; i < V.length; j = i++) {
    const xi = V[i][0], yi = V[i][1], xj = V[j][0], yj = V[j][1];
    if ((yi > t) !== (yj > t) && u < ((xj - xi) * (t - yi)) / (yj - yi + 1e-9) + xi) inside = !inside;
  }
  return inside;
};

// Rompe las aristas rectas de Voronoi: achaflana esquinas vivas y muerde ligeramente los lados largos
const desgastaPoli = (V, rng, jitter = 0.022) => {
  const n = V.length;
  if (n < 3) return V;
  const [cu, ct] = centroPoli(V);
  const out = [];
  for (let i = 0; i < n; i++) {
    const pPrev = V[(i + n - 1) % n];
    const p = V[i];
    const pNext = V[(i + 1) % n];
    // Redondeo/descantillado suave del vértice hacia el interior
    const kChamf = rng.az(0.06, 0.14);
    const a = [lp(p[0], pPrev[0], kChamf), lp(p[1], pPrev[1], kChamf)];
    const b = [lp(p[0], pNext[0], kChamf), lp(p[1], pNext[1], kChamf)];
    // Si el vértice no está demasiado cerca de los vecinos, lo suavizamos
    const d1 = H(p[0] - pPrev[0], p[1] - pPrev[1]);
    const d2 = H(p[0] - pNext[0], p[1] - pNext[1]);
    if (d1 > 0.30 && d2 > 0.30) {
      out.push(a);
      out.push(b);
    } else {
      out.push([lp(p[0], cu, rng.az(0.01, 0.05)), lp(p[1], ct, rng.az(0.01, 0.05))]);
    }
    // Si el lado hasta pNext es largo, metemos un punto intermedio con mordida orgánica
    if (d2 > 0.56) {
      const mx = (p[0] + pNext[0]) * 0.5;
      const mt = (p[1] + pNext[1]) * 0.5;
      const nx = (pNext[1] - p[1]) / d2;
      const nt = -(pNext[0] - p[0]) / d2;
      const j = rng.az(-jitter, jitter * 0.65); // ligera tendencia a entrar para no chocar con vecina
      out.push([mx + nx * j, mt + nt * j]);
    }
  }
  return limpiaPoli(out, 0.035);
};

const tonoLosa = (co, s, k = 0.15) => {
  const a = 1 + (s - 0.5) * 2 * k;
  const b = (((s * 7.13) % 1) - 0.5) * 0.11;
  return [co[0] * a * (1 + b), co[1] * a, co[2] * a * (1 - b * 1.15)];
};

const mixCol = (a, b, t) => [lp(a[0], b[0], t), lp(a[1], b[1], t), lp(a[2], b[2], t)];

// Emite una losa poligonal clavada sobre ST.S(uu, vv):
// cara superior 0,4–2,0 cm sobre S, bisel suave terroso y faldón enterrado -10 cm (cero cantos flotantes)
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
  // Piedra clara y gastada arriba, tinte cálido de arenilla en el borde biselado
  const cTop = mixCol(co, [0.64, 0.56, 0.44], wear * 0.25);
  const cDust = mixCol(cTop, [0.30, 0.23, 0.15], 0.45);
  const cRoot = mixCol(cTop, [0.20, 0.15, 0.10], 0.72);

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
    0.08 + wear * 0.16, cTop, aoTop
  );

  const idxB = [], idxE = [], idxD = [];
  for (let i = 0; i < n; i++) {
    const [u, t] = V[i];
    const du = u - cu, dt = t - ct, dist = H(du, dt) || 0.01;
    // El desgaste varía incluso entre dos esquinas de una misma piedra.
    const erosion = .76 + .31 * sin(13*u + 7*t) + .18 * cos(19*t - 3*u);
    const kIn = max(0.35, 1 - bevel * erosion / dist);
    const bu = lp(cu, u, kIn), bt = lp(ct, t, kIn);

    const gb = ground(bu, bt);
    const ge = ground(u, t);
    const ox = ge.x - gc.x, oz = ge.z - gc.z, ol = H(ox, oz) || 1;
    const ux = ox / ol, uz = oz / ol;

    const dyB = yOff(bu, bt);
    const dyE = yOff(u, t);
    // Permite que la tierra cubra parcialmente un rincón hundido sin jamás dejar cantos flotantes
    const yB = gb.y + max(-0.008, hTop + dyB);
    const yE = ge.y + max(-0.022, hTop * 0.24 + dyE * 0.72 - 0.007);
    const yD = ge.y - skirt;

    idxB.push(pushV(gb.x, yB, gb.z, gb.nx + ux * 0.18, gb.ny, gb.nz + uz * 0.18, 0.56, cTop, aoTop - 10));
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
  const n = 5 + floor(rng.rn() * 3);
  const V = [];
  for (let i = 0; i < n; i++) {
    const a = ang + (i / n) * 2 * PI + rng.az(-0.24, 0.24);
    const k = rng.az(0.72, 1.18);
    V.push([u0 + cos(a) * rx * k, t0 + sin(a) * rt * k]);
  }
  const lim = limpiaPoli(V, 0.015);
  if (lim.length < 3) return;
  emiteLosa(G, A, ST, lim, {
    hTop,
    crown: hTop * 0.28,
    bevel: min(rx, rt) * 0.30,
    skirt: 0.065,
    tiltU: rng.az(-0.045, 0.045),
    tiltT: rng.az(-0.045, 0.045),
    co: tonoLosa(co, rng.rn(), 0.14),
    s: rng.rn(),
    aoTop: 214,
    aoEdge: 154,
    aoSkirt: 92,
  });
};

const enPuerta = (u, side, extra = 0.08) =>
  PUERTAS.some((p) => p.side === side && abs(u - p.u) < p.w * 0.5 + extra);

const cercaObstaculo = (u, t, extra = 0) =>
  OBSTACULOS.some((o) => H(u - o.u, t - o.t) < o.r + extra);

export function construyeCalzada(ST) {
  const rng = mkRng(202611);
  const G = M.saco();
  const A = [];
  const losasPolis = [];

  // Caliza griega cálida, más clara que la tierra de las juntas para lectura real
  const PAL = [
    [0.56, 0.48, 0.37], // caliza cálida
    [0.62, 0.54, 0.43], // caliza clara gastada
    [0.50, 0.43, 0.35], // piedra gris cálida
    [0.58, 0.47, 0.34], // travertino ocre
    [0.53, 0.46, 0.37], // caliza media
    [0.64, 0.57, 0.46], // caliza blanqueada al sol
  ];

  // ── 1. CALZADA PRINCIPAL (u = 56.6 .. 80.4, |t| <= 1.75 m) ──
  // Semillas con proporciones variadas (losas anchas alargadas + piedras irregulares de 5-7 lados + cuñas)
  const seeds = [];
  let uRow = 56.7;
  let rowIdx = 0;
  while (uRow < 80.35) {
    // Alterna hiladas algo más anchas y más estrechas para romper toda repetición
    const pasoU = rowIdx % 3 === 0 ? rng.az(0.84, 1.12) : rng.az(0.56, 0.86);
    let tCur = -1.78 + rng.az(-0.06, 0.14);
    let colIdx = 0;
    while (tCur < 1.76) {
      const enCen = abs(tCur + 0.35) < 0.82;
      // Mezcla de losas grandes en el centro y cuñas más pequeñas en los bordes
      const pasoT = enCen
        ? (colIdx % 2 === 0 ? rng.az(0.76, 1.12) : rng.az(0.54, 0.86))
        : rng.az(0.46, 0.78);
      const su = uRow + rng.az(-pasoU * 0.30, pasoU * 0.30);
      const st = tCur + pasoT * 0.5 + rng.az(-pasoT * 0.24, pasoT * 0.24);
      if (su > 56.3 && su < 80.7 && abs(st) < 1.90) {
        // Guardamos también el peso/estiramiento para crear 5-7 formas realmente distintas
        seeds.push([su, st, rng.az(0.84, 1.18)]);
      }
      tCur += pasoT;
      colIdx++;
    }
    uRow += pasoU;
    rowIdx++;
  }

  const RAICES = [
    [62.9, -1.24],
    [66.8,  1.22],
    [72.1, -1.26],
    [77.8,  1.18],
  ];

  for (let si = 0; si < seeds.length; si++) {
    const p = seeds[si];
    const uMin = 56.95 + 0.45 * sin(p[1] * 1.9 + 0.7);
    const uMax = 80.05 + 0.45 * sin(p[1] * 2.1 - 0.5);
    const tLim = 1.75 + 0.05 * sin(p[0] * 0.85);
    if (p[0] < uMin - 0.15 || p[0] > uMax + 0.15 || abs(p[1]) > tLim + 0.12) continue;

    let V = [
      [uMin, -tLim],
      [uMax, -tLim],
      [uMax,  tLim],
      [uMin,  tLim],
    ];

    // El paso cierra las juntas. Los dos vecinos comparten el desgaste del canto.
    const distCen = abs(p[1]);
    const hol = lp(0.008, 0.023, ss(0.45, 1.60, distCen)) + rng.az(0, 0.006);

    for (let sj = 0; sj < seeds.length; sj++) {
      if (si === sj) continue;
      const q = seeds[sj];
      const du = q[0] - p[0], dt = q[1] - p[1], l = H(du, dt);
      if (l > 2.6 || l < 1e-4) continue;
      // Power-diagram bias sutil: produce piedras grandes encajadas con cuñas pequeñas sin rejilla
      const wBias = (p[2] - q[2]) * 0.12;
      const mx = (p[0] + q[0]) * 0.5 + (du / l) * wBias;
      const mt = (p[1] + q[1]) * 0.5 + (dt / l) * wBias;
      const desgaste = .98 + .38 * sin(mx*4.7 + mt*3.1) + .21 * cos(mt*8.3 - mx);
      const junta = max(.008, hol * desgaste);
      V = cortaPoli(V, du / l, dt / l, (du * mx + dt * mt) / l - junta);
      if (V.length < 3) break;
    }

    V = limpiaPoli(V, 0.055);
    if (V.length < 3 || areaPoli(V) < 0.075) continue;

    const [cu, ct] = centroPoli(V);
    if ((cu < 57.65 || cu > 79.35) && abs(ct) > 0.72 && rng.pr(0.45)) continue;

    // Hueco intencionado donde falta la losa
    const huecoHit = HUECOS_CALLE.find((h) => H(cu - h.u, ct - h.t) < h.r * 0.85);
    if (huecoHit) {
      const ang = rng.az(0, 2 * PI);
      emiteLasca(G, A, ST, cu + cos(ang) * 0.18, ct + sin(ang) * 0.16, rng.az(0.12, 0.19), rng.az(0.08, 0.14), ang, rng.az(0.006, 0.015), rng, PAL[2]);
      emiteLasca(G, A, ST, cu - cos(ang) * 0.17, ct - sin(ang) * 0.13, rng.az(0.07, 0.11), rng.az(0.05, 0.09), ang + 1.5, rng.az(0.005, 0.012), rng, PAL[0]);
      emiteLasca(G, A, ST, cu + sin(ang) * 0.12, ct - cos(ang) * 0.16, rng.az(0.04, 0.07), rng.az(0.035, 0.06), ang + 2.7, rng.az(0.004, 0.010), rng, PAL[3]);
      continue;
    }

    if (abs(ct) > 1.38 && rng.pr(0.10)) continue;

    const esRaiz = RAICES.some(([ru, rt]) => H(cu - ru, ct - rt) < 0.55);
    const esHundida = !esRaiz && rng.pr(abs(ct) < 0.8 ? 0.08 : 0.16);
    const esPartida = !esRaiz && areaPoli(V) > 0.25 && rng.pr(0.17);
    const tierraEncima = !esRaiz && abs(ct) > 0.90 && rng.pr(0.32);

    const wear = ss(1.35, 0.35, abs(ct));
    const baseCol = PAL[floor(rng.rn() * PAL.length)];
    const sStone = rng.rn();
    const col = tonoLosa(baseCol, sStone, 0.14);

    const emitirUna = (poly, extraH = 0, extraTiltU = 0, extraTiltT = 0, sShift = 0) => {
      const lim = desgastaPoli(limpiaPoli(poly, 0.045), rng, 0.020);
      if (lim.length < 3 || areaPoli(lim) < 0.04) return;
      const hTop = esRaiz
        ? rng.az(0.015, 0.021)
        : esHundida
          ? rng.az(0.003, 0.007)
          : rng.az(0.008, 0.019) + extraH;
      const tiltU = (esRaiz ? rng.az(-0.048, 0.048) : rng.az(-0.012, 0.012)) + extraTiltU;
      // En los bordes, algunas losas se vencen ligeramente para que la tierra las abrace por un rincón
      const tiltT = (esRaiz
        ? (ct > 0 ? -0.058 : 0.058)
        : tierraEncima
          ? -Math.sign(ct) * rng.az(0.018, 0.032)
          : rng.az(-0.012, 0.012)) + extraTiltT;
      emiteLosa(G, A, ST, lim, {
        hTop: cl(hTop, 0.003, 0.022),
        crown: lp(0.005, 0.0025, wear),
        bevel: rng.az(0.038, 0.058),
        skirt: 0.105,
        tiltU,
        tiltT,
        co: col,
        s: (sStone + sShift) % 1,
        wear,
        aoTop: esHundida ? 215 : round(lp(230, 244, wear)),
        aoEdge: esHundida ? 155 : 178,
        aoSkirt: 100,
      });
      losasPolis.push(lim);
    };

    if (esPartida) {
      const ang = rng.az(0, PI);
      const nx = cos(ang), nt = sin(ang);
      const off = rng.az(-0.07, 0.07);
      const cVal = nx * cu + nt * ct + off;
      const crack = rng.az(0.010, 0.016);
      const p1 = cortaPoli(V,  nx,  nt,  cVal - crack);
      const p2 = cortaPoli(V, -nx, -nt, -cVal - crack);
      emitirUna(p1,  0.001,  nx * 0.014,  nt * 0.014, 0);
      emitirUna(p2, -0.004, -nx * 0.018, -nt * 0.018, 0.03);
    } else {
      emitirUna(V);
    }
  }

  // ── 2. BORDILLOS DE PIEDRA A AMBOS LADOS (|t| = 1.78 .. 2.10 m) ──
  for (const side of [-1, 1]) {
    let u = 57.15;
    while (u < 79.95) {
      const len = rng.az(0.56, 1.02);
      const uMid = u + len * 0.5;
      if (u + len > 80.15) break;

      if (enPuerta(uMid, side, 0.16) || enPuerta(u + 0.12, side, 0.05) || enPuerta(u + len - 0.12, side, 0.05)) {
        u += 0.32;
        continue;
      }
      if (rng.pr(0.06)) {
        u += len + 0.05;
        continue;
      }

      const tIn = side * (1.78 + rng.az(-0.02, 0.02));
      const tOut = side * (2.09 + rng.az(-0.02, 0.03));
      const tA = min(tIn, tOut), tB = max(tIn, tOut);
      const j = 0.016;
      const V = desgastaPoli(limpiaPoli([
        [u + j + rng.az(-0.012, 0.012),       tA + rng.az(-0.01, 0.01)],
        [u + len - j + rng.az(-0.012, 0.012), tA + rng.az(-0.01, 0.01)],
        [u + len - j + rng.az(-0.012, 0.012), tB + rng.az(-0.01, 0.01)],
        [u + j + rng.az(-0.012, 0.012),       tB + rng.az(-0.01, 0.01)],
      ], 0.03), rng, 0.012);

      const sCurb = rng.rn();
      const colCurb = tonoLosa([0.60, 0.52, 0.41], sCurb, 0.12);
      emiteLosa(G, A, ST, V, {
        hTop: rng.az(0.042, 0.064), // bordillo reconocible (4–6 cm), bien enterrado debajo
        crown: 0.005,
        bevel: 0.042,
        skirt: 0.13,
        tiltU: rng.az(-0.014, 0.014),
        tiltT: -side * rng.az(0.006, 0.024),
        co: colCurb,
        s: sCurb,
        wear: 0.55,
        aoTop: 236,
        aoEdge: 168,
        aoSkirt: 92,
      });
      losasPolis.push(V);
      u += len + rng.az(0.012, 0.035);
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
      const hol = rng.az(0.014, 0.025);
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
      losasPolis.push(V);
    }
  }

  // ── 4. GUIJARROS Y GRAVILLA SUELTA EN BORDES Y PIE DE MUROS ──
  for (let i = 0; i < 95; i++) {
    const u = rng.az(57.2, 80.0);
    const side = rng.pr(0.5) ? 1 : -1;
    const t = side * rng.az(1.48, 2.78);
    if (enPuerta(u, side, 0.15) || cercaObstaculo(u, t, 0.08)) continue;
    if (losasPolis.some((poly) => enPoli(poly, u, t))) continue;
    const r = rng.az(0.036, 0.085);
    emiteLasca(G, A, ST, u, t, r * rng.az(0.8, 1.3), r * rng.az(0.7, 1.2), rng.az(0, 6.28), rng.az(0.006, 0.020), rng, PAL[2]);
  }

  // ── 5. MATAS DENSAS DE HIERBA CURVA (estilo natural, nunca en el centro ni atravesando losas) ──
  // Cada entrada: [x, y, z, radio, altura, dens, ratioSeca, semilla]
  const HIERBA_CALLE = [];
  const hayLosa = (u, t) => losasPolis.some((poly) => enPoli(poly, u, t));
  const ponMata = (u, t, rad, alt, dens, seca, minCen = 0.86) => {
    if (abs(t) < minCen) return false;
    if (u < 56.9 || u > 80.2) return false;
    if (enPuerta(u, Math.sign(t), 0.18) && abs(t) > 1.65) return false;
    if (cercaObstaculo(u, t, -0.05)) return false;
    if (hayLosa(u, t)) return false;
    let enPiedra = 0;
    for (const [du, dt] of [[0.03, 0], [-0.03, 0], [0, 0.03], [0, -0.03]]) {
      if (hayLosa(u + du, t + dt)) enPiedra++;
    }
    if (enPiedra >= 3) return false;
    const [uu, vv] = ut2uv(u, t);
    const [x, z] = F.xz(uu, vv);
    const y = ST.S(uu, vv);
    HIERBA_CALLE.push([x, y, z, rad, alt, dens, seca, rng.rn()]);
    return true;
  };

  // A) Al pie de los muros (|t| = 2.15 .. 2.82): macollas generosas, en grupos con claros naturales
  for (const side of [-1, 1]) {
    let u = 57.2;
    while (u < 79.9) {
      if (!enPuerta(u, side, 0.28)) {
        // Un núcleo alto y fresco se abre en una orla de tallos bajos y secos.
        const nG = 6 + floor(rng.rn() * 4);
        const centro = rng.az(2.31, 2.64);
        const vigor = rng.az(.74, 1.18);
        for (let k = 0; k < nG; k++) {
          const du = rng.az(-.52, .52), dt = rng.az(-.24, .24);
          const tt = side * cl(centro + dt, 2.19, 2.76);
          const centroMata = 1 - ss(.18, .58, H(du, dt));
          ponMata(u + du, tt, rng.az(.08, .15), vigor * (.22 + .26*centroMata),
            round(17 + 10*centroMata), .36 - .24*centroMata);
        }
      }
      u += rng.az(.86, 1.52);
    }
  }

  // B) A ambos lados del bordillo (|t| = 1.70..2.22): matas tupidas que se doblan hacia el borde
  for (const side of [-1, 1]) {
    let u = 57.3;
    while (u < 79.8) {
      if (!enPuerta(u, side, 0.20) && rng.pr(0.76)) {
        const tt = side * (rng.pr(0.68) ? rng.az(2.09, 2.24) : rng.az(1.68, 1.80));
        ponMata(u + rng.az(-0.18, 0.18), tt, rng.az(0.06, 0.12), rng.az(.18, .36), round(rng.az(16, 24)), rng.az(0.25, 0.42));
      }
      u += rng.az(.34, .84);
    }
  }

  // C) En juntas exteriores entre losas (0.92 < |t| < 1.74): matas bajas y curvas en grietas
  for (let i = 0; i < 1250 && HIERBA_CALLE.length < 342; i++) {
    const u = rng.az(57.2, 79.9);
    const side = rng.pr(0.5) ? 1 : -1;
    const t = side * rng.az(0.92, 1.74);
    ponMata(u, t, rng.az(0.04, 0.08), rng.az(0.11, 0.21), round(rng.az(12, 18)), rng.az(0.26, 0.45));
  }

  // D) Rincón de cada hueco donde falta una losa y junto a losas levantadas por raíz
  for (const h of HUECOS_CALLE) {
    for (let k = 0; k < 3; k++) {
      const a = rng.az(0, 6.28);
      const u = h.u + cos(a) * h.r * 0.46;
      const t = h.t + sin(a) * h.r * 0.46;
      ponMata(u, t, rng.az(0.05, 0.09), rng.az(0.14, 0.24), round(rng.az(14, 20)), rng.az(0.24, 0.38), 0.62);
    }
  }
  for (const [ru, rt] of RAICES) {
    for (let k = 0; k < 2; k++) {
      const a = rng.az(0, 6.28);
      ponMata(ru + cos(a) * 0.35, rt + sin(a) * 0.35, rng.az(0.06, 0.10), rng.az(0.18, 0.28), round(rng.az(16, 22)), rng.az(0.22, 0.36));
    }
  }

  const HUECOS_UV = HUECOS_CALLE.map((h) => {
    const [uu, vv] = ut2uv(h.u, h.t);
    return [uu, vv, h.r];
  });

  return { G, A: new Uint8Array(A), HIERBA_CALLE, HUECOS_UV };
}
