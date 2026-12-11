/* AQVILA RD7b — Remontar el Tíber de Ostia a Roma: la ruta y el avance de la barca (lógica pura, sin pantalla).
   Corre en Node (test/tiber.test.js) y en el navegador (js/gfx/tiber.js).
   Histórico: Estrabón 5.3.5 (Ostia sin puerto; 190 estadios por el río), Dionisio de Halicarnaso 3.44 (a remo o con cabos),
   Livio 1.33.6 (Pons Sublicius de madera), Livio 10.47.7 (Isla Tiberina con templo de Esculapio, 291 a.C.), Varrón LL 6.19 (Portus Tiberinus).
   Licencias de juego: dos o tres días de subida en unos dos minutos; meandros y distancias acortados; la isla se pone antes del
   muelle del Foro Boario; sirga con hombres (probable, no probado) y remo en tramos; Roma resumida en pocos edificios.
   Coordenadas: x a la derecha, z hacia delante (negativa río arriba). Rumbo 0 = hacia -z; rumbo > 0 gira a la derecha. */
(function (root, fabrica) {
  const R = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = R; else root.TiberRuta = R;
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const VEL = 10;                 // m/s: unos 150 s de camino bueno
  const TASA_GIRO = 1.15;         // rad/s con el dedo a fondo
  const MARGEN = 2.2;             // la barca no pasa de sd = -MARGEN (si no, topa con las cañas)
  const SDMIN = -6, SDMAX = 26;   // rango guardado en el campo de distancias
  const CAJA = { x0: -400, z0: -1700, w: 800, h: 2100, t: 2.5 };

  // ---------- trazado: puntos de control [x, z, semianchura] ----------
  const CTRL = {
    camino: [
      [0, 420, 340], [0, 200, 300], [0, 80, 160], [0, 10, 62], [-2, -60, 26], [-6, -120, 21],
      [4, -190, 19], [22, -260, 18], [45, -330, 18], [62, -400, 17], [58, -470, 17], [35, -540, 17], [8, -600, 16],
      [-35, -660, 17], [-85, -725, 17], [-112, -810, 17], [-98, -895, 17], [-55, -955, 17], [-12, -1000, 17],
      [12, -1050, 17], [28, -1120, 17], [22, -1185, 17], [2, -1232, 17],
      [14, -1262, 12], [19, -1290, 9], [18, -1325, 9], [10, -1352, 12], [2, -1378, 17], [0, -1410, 17]],
    cola: [[0, -1410, 17], [-6, -1470, 16], [-30, -1540, 13], [-60, -1620, 8], [-80, -1700, 3]],
    salinas: [[-6, -125, 10], [-34, -190, 8], [-72, -262, 7.5], [-102, -340, 7], [-116, -415, 5.5], [-118, -470, 2]],
    laguna: [[8, -600, 10], [2, -660, 14], [0, -720, 20], [8, -770, 34], [12, -815, 32], [10, -850, 14], [10, -872, 2]],
    brazoMalo: [[2, -1232, 17], [-12, -1262, 12], [-22, -1290, 9], [-24, -1318, 6], [-22, -1340, 1.5]],
  };
  const BUENOS = { camino: true, cola: true, salinas: false, laguna: false, brazoMalo: false };
  const NOMBRES = { salinas: 'canal de las salinas', laguna: 'brazo muerto', brazoMalo: 'brazo de la isla sin salida' };
  const META = { x: 6, z: -1388, radio: 8 };   // muelle del Foro Boario (Portus Tiberinus), junto al Pons Sublicius

  function catmull(p0, p1, p2, p3, t) {
    const t2 = t * t, t3 = t2 * t;
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
  }
  function muestrear(ctrl, paso) {
    const P = ctrl.map(c => ({ x: c[0], z: c[1], hw: c[2] })), out = [];
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
      const n = Math.max(1, Math.ceil(Math.hypot(c.x - b.x, c.z - b.z) / paso));
      for (let k = 0; k < n; k++) {
        const t = k / n;
        out.push({ x: catmull(a.x, b.x, c.x, d.x, t), z: catmull(a.z, b.z, c.z, d.z, t), hw: Math.max(1, catmull(a.hw, b.hw, c.hw, d.hw, t)) });
      }
    }
    out.push(P[P.length - 1]);
    return out;
  }
  function armarCanal(id, paso) {
    const pts = muestrear(CTRL[id], paso), cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
    return { id, bueno: BUENOS[id], nombre: NOMBRES[id] || null, pts, cum, largo: cum[cum.length - 1] };
  }

  const R = { VEL, TASA_GIRO, MARGEN, SDMIN, SDMAX, CAJA, META, NOMBRES };
  R.canales = Object.keys(CTRL).map(id => armarCanal(id, 6));
  const camino = R.canales[0];
  R.camino = camino;

  // ---------- consultas ----------
  function segDist(c, i, x, z) {
    const a = c.pts[i], b = c.pts[i + 1], dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1;
    let t = ((x - a.x) * dx + (z - a.z) * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = a.x + dx * t, pz = a.z + dz * t;
    return { d: Math.hypot(x - px, z - pz), t, hw: a.hw + (b.hw - a.hw) * t, len: Math.sqrt(l2), dx: dx / Math.sqrt(l2), dz: dz / Math.sqrt(l2) };
  }
  /* Qué hay en (x,z): sd = distancia con signo a la orilla (negativa = agua, sin importar el canal),
     y el canal en que la barca va más centrada (distancia/semianchura mínima), con su posición en él. */
  R.consulta = function (x, z) {
    let sd = Infinity, ratio = Infinity, canal = null, s = 0, tx = 0, tz = -1;
    for (const c of R.canales) {
      const n = c.pts.length - 1;
      for (let i = 0; i < n; i++) {
        const a = c.pts[i];
        if (Math.abs(a.z - z) > 60 + a.hw + 6) continue;
        const g = segDist(c, i, x, z), v = g.d - g.hw;
        if (v < sd) sd = v;
        const r = g.d / g.hw;
        if (r < ratio) { ratio = r; canal = c; s = c.cum[i] + g.t * g.len; tx = g.dx; tz = g.dz; }
      }
    }
    return { sd, canal, s, tx, tz, malo: canal ? !canal.bueno : false };
  };
  /* Punto del camino bueno a distancia s: posición, tangente unitaria, normal a la derecha y semianchura. */
  R.puntoEn = function (s) {
    const c = camino; s = Math.max(0, Math.min(c.largo, s));
    let lo = 0, hi = c.cum.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c.cum[m] <= s) lo = m; else hi = m; }
    const a = c.pts[lo], b = c.pts[hi], l = (c.cum[hi] - c.cum[lo]) || 1, t = (s - c.cum[lo]) / l;
    const dx = (b.x - a.x) / l, dz = (b.z - a.z) / l;
    return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, tx: dx, tz: dz, nx: -dz, nz: dx, hw: a.hw + (b.hw - a.hw) * t, s, rumbo: Math.atan2(dx, -dz) };
  };
  /* Proyecta (x,z) sobre el camino bueno dentro de una ventana alrededor de sPrev (no salta a otro tramo). */
  R.proyectar = function (x, z, sPrev, ventana) {
    const c = camino, v = ventana == null ? 40 : ventana;
    let mejor = Infinity, sb = sPrev;
    for (let i = 0; i < c.pts.length - 1; i++) {
      if (c.cum[i + 1] < sPrev - v || c.cum[i] > sPrev + v) continue;
      const g = segDist(c, i, x, z);
      if (g.d < mejor) { mejor = g.d; sb = c.cum[i] + g.t * g.len; }
    }
    return { s: sb, d: mejor };
  };
  R.sMeta = (function () { let mejor = Infinity, sb = 0; for (let i = 0; i < camino.pts.length - 1; i++) { const g = segDist(camino, i, META.x, META.z); if (g.d < mejor) { mejor = g.d; sb = camino.cum[i] + g.t * g.len; } } return sb; }());
  /* s de la salida (la boca del río, cerca de Ostia): el camino sigue por el mar, que no se recorre. */
  R.sIni = (function () { let mejor = Infinity, sb = 0; for (let i = 0; i < camino.pts.length - 1; i++) { const g = segDist(camino, i, 0, 10); if (g.d < mejor) { mejor = g.d; sb = camino.cum[i] + g.t * g.len; } } return sb; }());
  R.largoJuego = R.sMeta - R.sIni;
  R.lugarEn = function (u) { return u < 0.13 ? 'Ostia' : u > 0.9 ? 'Roma' : 'Valle del Tíber'; };

  // ---------- hogueras de los sirgadores, barcazas y hombres (todo en la orilla buena) ----------
  const ladoEn = (s) => (s - R.sIni < 330 ? 1 : s - R.sIni < 1020 ? -1 : 1);   // orilla por la que se tira de la sirga
  R.fuegos = [];
  for (let s = R.sIni + 70; s < R.sMeta - 30; s += 32) {
    const p = R.puntoEn(s), lado = ladoEn(s);
    for (let desp = 1.5; desp < 9; desp += 0.8) {
      const x = p.x + p.nx * lado * (p.hw + desp), z = p.z + p.nz * lado * (p.hw + desp);
      if (R.consulta(x, z).sd > 1.1) { R.fuegos.push({ x, z, s, lado, h: 0.9 }); break; }
    }
  }
  R.barcazas = [];
  for (const sb of [215, 545, 770, 1105, 1330].map(v => v + R.sIni)) {
    const lado = ladoEn(sb), p = R.puntoEn(sb), q = R.puntoEn(sb + 7);
    const hombres = [];
    for (let k = 0; k < 4; k++) {
      const h = R.puntoEn(sb + 16 + k * 3.2);
      let x = 0, z = 0;
      for (let desp = 1.6; desp < 12; desp += 0.8) {
        x = h.x + h.nx * lado * (h.hw + desp); z = h.z + h.nz * lado * (h.hw + desp);
        if (R.consulta(x, z).sd > 0.8) break;
      }
      hombres.push({ x, z, rumbo: h.rumbo });
    }
    R.barcazas.push({
      s: sb, lado, x: p.x + p.nx * lado * (p.hw - 5.5), z: p.z + p.nz * lado * (p.hw - 5.5),
      rumbo: p.rumbo, proa: { x: q.x + q.nx * lado * (q.hw - 5.5), z: q.z + q.nz * lado * (q.hw - 5.5) }, hombres,
    });
  }

  // la hoguera no tapa a los hombres: se quita la que cae pegada a un grupo de sirga
  R.fuegos = R.fuegos.filter(f => !R.barcazas.some(b => Math.hypot(f.x - b.hombres[1].x, f.z - b.hombres[1].z) < 20));

  // ---------- campo de distancias (para el agua y el terreno) ----------
  /* Dos canales de 8 bits: R = distancia con signo a la orilla (-6..26 m), G = cuánto es «brazo malo» (0..1). */
  R.construirCampo = function () {
    const W = Math.ceil(CAJA.w / CAJA.t), H = Math.ceil(CAJA.h / CAJA.t);
    const sdB = new Float32Array(W * H).fill(SDMAX), sdM = new Float32Array(W * H).fill(SDMAX);
    for (const c of R.canales) {
      const dst = c.bueno ? sdB : sdM;
      for (let i = 0; i < c.pts.length - 1; i++) {
        const a = c.pts[i], b = c.pts[i + 1], r = Math.max(a.hw, b.hw) + SDMAX + 2;
        const i0 = Math.max(0, Math.floor((Math.min(a.x, b.x) - r - CAJA.x0) / CAJA.t)), i1 = Math.min(W - 1, Math.ceil((Math.max(a.x, b.x) + r - CAJA.x0) / CAJA.t));
        const j0 = Math.max(0, Math.floor((Math.min(a.z, b.z) - r - CAJA.z0) / CAJA.t)), j1 = Math.min(H - 1, Math.ceil((Math.max(a.z, b.z) + r - CAJA.z0) / CAJA.t));
        for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) {
          const g = segDist(c, i, CAJA.x0 + (k + 0.5) * CAJA.t, CAJA.z0 + (j + 0.5) * CAJA.t), v = g.d - g.hw;
          if (v < dst[j * W + k]) dst[j * W + k] = v;
        }
      }
    }
    const datos = new Uint8Array(W * H * 2);
    for (let n = 0; n < W * H; n++) {
      const b = sdB[n], m = sdM[n], mn = Math.min(b, m);
      const q = Math.min(1, Math.max(0, (mn - 14) / 12));
      const w = Math.min(1, Math.max(0, 0.5 + (b - m) / 8)) * (1 - q * q * (3 - 2 * q));
      datos[2 * n] = Math.round((Math.min(SDMAX, Math.max(SDMIN, mn)) - SDMIN) / (SDMAX - SDMIN) * 255);
      datos[2 * n + 1] = Math.round(w * 255);
    }
    return { W, H, datos, caja: CAJA };
  };
  /* Lee el campo con interpolación bilineal: { sd, malo }. */
  R.leerCampo = function (campo, x, z) {
    const { W, H, datos, caja } = campo;
    const fx = (x - caja.x0) / caja.t - 0.5, fz = (z - caja.z0) / caja.t - 0.5;
    const i = Math.max(0, Math.min(W - 2, Math.floor(fx))), j = Math.max(0, Math.min(H - 2, Math.floor(fz)));
    const u = Math.max(0, Math.min(1, fx - i)), v = Math.max(0, Math.min(1, fz - j));
    const g = (ii, jj, ch) => datos[2 * (jj * W + ii) + ch];
    const mez = (ch) => (g(i, j, ch) * (1 - u) + g(i + 1, j, ch) * u) * (1 - v) + (g(i, j + 1, ch) * (1 - u) + g(i + 1, j + 1, ch) * u) * v;
    return { sd: mez(0) / 255 * (SDMAX - SDMIN) + SDMIN, malo: mez(1) / 255 };
  };

  // ---------- la barca ----------
  const envolver = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  R.envolver = envolver;
  class Barca {
    constructor(u0) {
      const p = R.puntoEn(R.sIni + (u0 || 0) * R.largoJuego);
      this.x = p.x; this.z = p.z; this.rumbo = p.rumbo; this.gv = 0; this.vel = 0; this.t = 0;
      this.s = p.s; this.llegado = false; this.desvios = 0; this.bloqueado = 0; this.dentroMalo = false; this.canal = 'camino';
      this.pasoLibre = true;
    }
    get progreso() { return Math.max(0, Math.min(1, (this.s - R.sIni) / R.largoJuego)); }
    /* giro: -1 (izquierda) .. 1 (derecha). dt en segundos (se recorta a 0,1). */
    paso(dt, giro) {
      dt = Math.min(dt, 0.1);
      this.t += dt;
      giro = Math.max(-1, Math.min(1, giro || 0));
      if (this.llegado) { this.vel = Math.max(0, this.vel - 6 * dt); this.gv *= 0.9; this.rumbo += envolver(this.rumboFin - this.rumbo) * Math.min(1, dt * 1.5); return; }
      this.gv += (giro * TASA_GIRO - this.gv) * Math.min(1, dt * 6);
      this.rumbo = envolver(this.rumbo + this.gv * dt);
      const q = R.consulta(this.x, this.z);
      this.canal = q.canal ? q.canal.id : null;
      // la corriente te alinea con el canal y te aparta de la orilla cuando sueltas el dedo
      if (Math.abs(giro) < 0.15 && q.canal) {
        let tx = q.tx, tz = q.tz;
        if (tx * Math.sin(this.rumbo) + tz * -Math.cos(this.rumbo) < 0) { tx = -tx; tz = -tz; }
        let obj = Math.atan2(tx, -tz);
        const e = envolver(obj - this.rumbo);
        if (Math.abs(e) < 1.2) this.rumbo = envolver(this.rumbo + e * Math.min(1, dt * 0.9));
      }
      this.vel += (VEL - this.vel) * Math.min(1, dt * 1.4);
      // avanzar; si la orilla lo impide, deslizar; si no, parar
      let movido = false;
      for (const d of [0, 0.25, -0.25, 0.5, -0.5]) {
        const r = this.rumbo + d, k = this.vel * dt * Math.cos(d);
        const nx = this.x + Math.sin(r) * k, nz = this.z - Math.cos(r) * k;
        if (R.consulta(nx, nz).sd <= -MARGEN) { this.x = nx; this.z = nz; movido = true; if (d !== 0) this.vel *= 0.97; break; }
      }
      if (movido) { this.bloqueado = Math.max(0, this.bloqueado - dt * 2); } else { this.vel = 0; this.bloqueado += dt; }
      this.pasoLibre = movido;
      const p = R.proyectar(this.x, this.z, this.s, 30 + this.vel * dt * 4);
      this.s = p.s;
      // desvío: entrar en un brazo malo más de 30 m cuenta una vez; al volver a la boca se rearma
      const q2 = R.consulta(this.x, this.z);
      if (q2.canal && !q2.canal.bueno) {
        if (!this.dentroMalo && q2.s > 30) { this.dentroMalo = true; this.desvios++; }
      } else if (this.dentroMalo && q2.canal && q2.canal.bueno) this.dentroMalo = false;
      if (Math.hypot(this.x - META.x, this.z - META.z) < META.radio) { this.llegado = true; this.rumboFin = 0; }
    }
  }
  R.Barca = Barca;

  /* Piloto para las capturas (?auto=1) y las pruebas: sigue el camino bueno mirando 28 m por delante. */
  R.pilotoAuto = function (b) {
    const p = R.proyectar(b.x, b.z, b.s, 40);
    const o = R.puntoEn(Math.min(R.sMeta + 6, p.s + 28));
    const e = envolver(Math.atan2(o.x - b.x, -(o.z - b.z)) - b.rumbo);
    return Math.max(-1, Math.min(1, e * 2.4));
  };
  return R;
}));
