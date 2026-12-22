/* AQVILA · OB-P1 · El núcleo del motor único de batalla («El muro de hoplitas, de cerca», paso 1 de gobierno/estudios/OB1-objetivo-final-batallas.md).
   Sin pantalla: corre en Node y en el navegador (lo pinta gobierno/maquetas/muro/). Determinista: todo el azar sale de la semilla.
   LOS HOMBRES SON LA VERDAD; EL BLOQUE SOLO DA ÓRDENES:
   · Cada bloque es una rejilla de columnas (frente) por filas. Su orden (avanzar, girar, atrás) mueve el «puesto» de cada columna; cada
     hombre anda hacia su puesto, choca con los demás (nadie se mete en nadie) y lucha con el rival que tenga delante.
   · EMPUJE (ōthismos): donde dos columnas se tocan, la que empuja más (hombres vivos detrás, menos cansancio, moral, orden, falange) gana
     suelo de verdad y la otra lo pierde. Las columnas son independientes y un muelle suave las une: LA LÍNEA SE COMBA por donde es débil.
   · DUELO hombre a hombre (duelo.js): armar → ventana de parada → abierto → golpe. Herido: recula; muy herido: pide relevo al de detrás.
     Muerto: cae hacia donde le empujan y SE QUEDA donde cayó (su cuerpo estorba a los vivos).
   · MORAL de bloque con su causa (bajas, cede terreno, cansancio). Al romperse, LA HUIDA EMPIEZA POR LAS FILAS DE ATRÁS.
   Coordenadas: x a lo ancho, z de fondo (metros). yaw: frente = (sin yaw, −cos yaw); derecha = (cos yaw, sin yaw) (como js/combate.js).
   CONTRATO
     const B = crearBatalla({ semilla, bloques: [{ id, bando, tropa, frente, filas, x, z, yaw }], tu: { bloque, col, fila } })
     B.paso(dt) → eventos [{ tipo: 'arma'|'golpe'|'cae'|'herido'|'relevo'|'rompe'|'huye'|'tu', ... }]
     B.orden(id, { avance: −1..1, giro: −1..1 })   B.habilidad(id) (falange: 14 s, luego recarga)
     B.recarga(id): en falange, lo que le queda (1 → 0); recargando, NEGATIVO (−1 recién acabada → 0 lista); 0 si está lista
     B.tu.golpear()   B.tu.escudo(si)   B.tu.hombre()   B.tu.auto (true: su hombre lucha solo, como los demás)
     B.hombres, B.bloques, B.t, B.huella() (para ver que la misma semilla da lo mismo)
   Cifras: licencia de juego (MURO, abajo). */
import { crearAzar, ARMAS, TENSION, DESCANSO } from '../combate.js';
import { TROPAS } from './tropas.js';
import { DUELO, VIVO, armar, escudo as alzar, impacto, espera, planDefensa, temple, picaAmago, cuandoAlzo } from './duelo.js';

export const MURO = {
  lado: 0.95, ladoFalange: 0.84, fondo: 1.15,   /* m entre hombres de una fila y entre filas (Polibio 18.29: 3 pies con escudos cerrados) */
  dMismo: 0.72, dRival: 1.3, dCaido: 0.5, dCaidoLarga: 0.2, muelleLarga: 1.2, cedeLarga: 0.07,   /* VIVA-2 (solo con { larga: true }): los cuerpos estorban menos (VIVA-6: 0,2, antes 0,3: con más caídos frenaban las oleadas) y la línea es más tiesa; si no, el frente se para en un muro de caídos y los dos muros giran como una puerta */ vCierra: 0.45,       /* nadie se mete en nadie: pies a pies con los suyos, con un rival, con un caído */
  cuela: 0.9, contacto: 1.5,                                /* m entre las primeras filas cuando se traban (a distancia de lanza) */
  vAndar: 1.1, vFalange: 0.7, vEmpuje: 0.5, vEmpujeLarga: 0.8,   /* VIVA-2 (solo larga): la línea gana y pierde metros en cada oleada; viva.js puede ablandar el muelle de un bloque (b.muelleViva) en su crisis */ vCorre: 3.4, vHombre: 1.5,
  muelle: 0.35,                                 /* lo que une una columna a sus vecinas (más bajo: la línea se comba más) */
  rompe: 0.2, vacila: 0.4, cadaFila: 0.5, bajasLarga: 1.4,   /* ING1 (solo { larga: true }): las bajas pesan menos de fondo porque cada caído ya resta de golpe por su motivo («cae el de al lado», viva.js) */       /* moral con la que se rompe y con la que la última fila vacila; s entre fila y fila al huir */
  falange: TROPAS.hoplita.habilidad,
  aprieta: 0.9, hueco1: 1.3, enFila: 0.86,                                /* m entre filas cuando la columna empuja trabada (ōthismos) */
  relevo: 0.45                                  /* vida por debajo de la que el de la primera fila pide relevo */
};
const ANG = Math.PI / 180;
const fr = y => [Math.sin(y), -Math.cos(y)], de = y => [Math.cos(y), Math.sin(y)];
const angDif = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };

/* VIVA-5: azar fijo por hombre y canal (0–1), de su semilla */
const azH = (s, k) => { const v = Math.sin(s * 9301.7 + k * 49297.3) * 43758.5453; return v - Math.floor(v); };
export function crearBatalla({ semilla = 1, bloques = [], tu = null, vivo = false, larga = false } = {}) {
  const rnd = crearAzar(semilla), rnd2 = crearAzar((semilla * 7919 + 104729) >>> 0), H = [], BL = [], porId = new Map();
  const B = { t: 0, larga: !!larga, hombres: H, bloques: BL, eventos: [], D: vivo ? Object.assign({}, DUELO, VIVO) : DUELO };   /* CERCA-1: vivo = el duelo jugable, con amago, tanteo y ritmo irregular */
  for (const o of bloques) {
    const tropa = TROPAS[o.tropa || 'hoplita'], habilidad = tropa.habilidad, b = { habilidad, id: o.id, bando: o.bando, tropa, tropaV: tropa, frente: o.frente, filas: o.filas, total: o.frente * o.filas,
      x: o.x, z: o.z, yaw: o.yaw || 0, x0: o.x, z0: o.z, cols: [], orden: { avance: 0, giro: 0 }, postura: 'normal', tPostura: -99, moral: 1, causa: 'firme',
      roto: false, tRoto: null, muertos: 0, huidos: 0, terreno: 0, tropaF: Object.assign({}, tropa, { defensa: tropa.defensa + habilidad.defensa, ataque: tropa.ataque + (habilidad.ataque || 0) }) };
    for (let c = 0; c < b.frente; c++) b.cols.push({ d: 0, ids: [], tChoque: null, trabada: null, empuje: 0 });
    for (let f = 0; f < b.filas; f++) for (let c = 0; c < b.frente; c++) {
      const id = b.id + ':' + f + ':' + c, h = { id, bando: b.bando, bloque: b, col: c, fila: f, x: 0, z: 0, vx: 0, vz: 0, yaw: b.yaw, tropa, escudoTipo: tropa.escudo,
        vivo: true, huye: false, vida: 1, cansancio: 0, recula: -1, tHuye: null, muerto: null, escudo: { alzado: false, desde: -9, bajo: -9 }, plan: null,
        d: { fase: 'guardia', sig: rnd() * 2 }, rival: null, golpes: 0, semilla: rnd(), recompone: 0, ultImpacto: -9 };
      b.cols[c].ids.push(h); H.push(h); porId.set(id, h);
    }
    BL.push(b); colocar(b);
    for (const h of H) if (h.bloque === b) { const p = puesto(h); h.x = p[0]; h.z = p[1]; }
  }
  const bloque = id => BL.find(b => b.id === id);
  const ev = o => { B.eventos.push(Object.assign({ t: Math.round(B.t * 1000) / 1000 }, o)); return o; };

  /* ---------- el puesto de cada hombre (lo que ordena el bloque) ---------- */
  function lado(b) { return b.postura === 'falange' ? MURO.ladoFalange : MURO.lado; }
  function colocar(b) { b.cols.forEach(col => { col.ids = col.ids.filter(h => h.vivo && !h.huye); col.ids.forEach((h, i) => { h.fila = i; }); }); }
  function puesto(h) {
    const b = h.bloque, [Fx, Fz] = fr(b.yaw), [Rx, Rz] = de(b.yaw), col = b.cols[h.col], u = (h.col - (b.frente - 1) / 2) * lado(b);
    let f = col.d - h.fila * MURO.fondo;
    /* OB-P1v8 · ŌTHISMOS: trabada la columna, las filas de detrás se aprietan contra la de delante (hombro contra escudo: Tirteo fr. 11; Tuc. 4.96).
       La onda va de delante atrás: el hueco k se cierra un poco después que el k−1 */
    if (col.comp > 0 && h.fila >= 1) f -= (MURO.hueco1 - MURO.fondo) * Math.min(1, col.comp * 3);
    /* y se corre medio hombre a su derecha: su lanza pasa ENTRE los dos de delante y su regatón, entre los dos de detrás (Polibio 18.29: las puntas
       de las filas de detrás salen entre los hombres de la primera) */
    const u1 = col.comp > 0 && h.fila === 1 ? u + 0.5 * lado(b) * Math.min(1, col.comp * 3) : u;   /* la 2.ª fila se queda a un paso largo: lleva la lanza por encima del hombro */
    if (col.comp > 0) for (let k = 3; k <= h.fila; k++) f += (MURO.fondo - MURO.aprieta) * Math.max(0, Math.min(1, col.comp * 4 - (k - 3) * 0.6));   /* desde el 3.er hueco: la 2.ª fila lleva la lanza por encima del hombro y su regatón sale atrás */
    if (h.recula > B.t) f -= h.reculaPaso || 0.55;                                   /* herido: recula un paso (CERCA-1: el que encaja, algo más; el que esquiva, algo menos) */
    if (!b.roto && b.moral < MURO.vacila && h.fila >= b.filas - 2 && h.fila === col.ids.length - 1) f -= 0.9 * (MURO.vacila - b.moral) / MURO.vacila;   /* la última fila vacila */
    return [b.x + Rx * u1 + Fx * f, b.z + Rz * u1 + Fz * f];
  }

  /* ---------- rejilla para buscar vecinos ---------- */
  let G = new Map();
  const k = (x, z) => (Math.floor(x / 2) + 4096) * 8192 + (Math.floor(z / 2) + 4096);
  function rejilla() { G = new Map(); for (const h of H) { if (h.fuera) continue; const c = k(h.x, h.z); let l = G.get(c); if (!l) G.set(c, l = []); l.push(h); } }
  function cerca(x, z, r, fn) { const n = Math.ceil(r / 2); const cx = Math.floor(x / 2), cz = Math.floor(z / 2); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const l = G.get((cx + i + 4096) * 8192 + (cz + j + 4096)); if (l) for (const o of l) fn(o); } }

  /* el rival al que puede herir h: vivo, no huye, al alcance y dentro de su cono de frente */
  function rivalDe(h) {
    const [Fx, Fz] = fr(h.yaw), alc = h.tropa.alcance + 0.25, cosC = Math.cos(DUELO.cono * ANG); let mejor = null, dm = alc * alc;
    cerca(h.x, h.z, alc, o => { if (o.bando === h.bando || !o.vivo || o.huye) return; const dx = o.x - h.x, dz = o.z - h.z, d2 = dx * dx + dz * dz; if (d2 > dm) return; const d = Math.sqrt(d2) || 1e-6; if ((dx * Fx + dz * Fz) / d < cosC) return; mejor = o; dm = d2; });
    return mejor;
  }
  /* el enemigo que tiene delante una columna (en su carril, a lo ancho ±0,75 m): [hombre, distancia de frente] */
  function delanteDe(h) {
    const [Fx, Fz] = fr(h.bloque.yaw), [Rx, Rz] = de(h.bloque.yaw); let mejor = null, dm = 6;
    cerca(h.x, h.z, 6, o => { if (o.bando === h.bando || !o.vivo || o.huye) return; const dx = o.x - h.x, dz = o.z - h.z, a = dx * Fx + dz * Fz, l = dx * Rx + dz * Rz; if (a <= 0 || Math.abs(l) > 0.75 || a >= dm) return; mejor = o; dm = a; });
    return [mejor, dm];
  }

  /* ---------- fuerza de empuje de una columna ---------- */
  function fuerza(b, col) {
    const vivos = col.ids.length; if (!vivos) return 0;
    let cans = 0; for (const h of col.ids) cans += h.cansancio; cans /= vivos;
    const o = b.orden.avance, kOrden = b.roto ? 0 : o > 0.1 ? 1 + 0.25 * o : o < -0.1 ? 0.5 : 0.85;
    const cab = col.ids[0], kCab = cab.recula > B.t || cab.vida < MURO.relevo ? 0.7 : 1;
    const carga = col.tChoque != null && B.t - col.tChoque < 10 && col.cargaba ? 1 + b.tropa.carga / 100 * (1 - (B.t - col.tChoque) / 10) : 1;
    return Math.sqrt(Math.min(8, vivos)) * (1 - 0.5 * cans) * (b.postura !== 'normal' ? b.habilidad.empuje : 1) * (0.6 + 0.4 * Math.min(1, b.moral / 0.7)) * kOrden * kCab * carga * (B.larga && col.kViva != null ? col.kViva : 1);   /* VIVA-2: con { larga: true }, js/batalla/viva.js da a cada columna su ímpetu (oleadas, aliento); sin la opción vale 1 */
  }

  /* ---------- el bloque: columnas, empuje, giro ---------- */
  function mueveBloques(dt) {
    for (const b of BL) for (const col of b.cols) { col.comp = (col.comp || 0) + ((col.nEmp && !b.roto ? 1 : 0) - (col.comp || 0)) * Math.min(1, dt * 1.2); col.trabada = null; col.empuje = 0; col.nEmp = 0; }
    /* columnas trabadas: su primer hombre tiene a un rival en su carril a distancia de contacto */
    for (const b of BL) { if (b.roto) continue; b.cols.forEach((col, c) => {
      const cab = col.ids[0]; if (!cab) return; const [o, d] = delanteDe(cab);
      if (o && d < MURO.contacto + 0.2 && !o.bloque.roto) { const oc = o.bloque.cols[o.col]; col.trabada = { b: o.bloque, c: o.col, d };
        if (col.tChoque == null) { col.tChoque = B.t; col.cargaba = b.orden.avance > 0.5; }
        if (b.xC == null) { b.xC = b.x; b.zC = b.z; } if (o.bloque.xC == null) { o.bloque.xC = o.bloque.x; o.bloque.zC = o.bloque.z; }
        const net = fuerza(b, col) - fuerza(o.bloque, oc), v = (B.larga ? MURO.vEmpujeLarga : MURO.vEmpuje) * Math.tanh(net * 0.55);
        col.empuje += v; col.nEmp++; oc.empuje -= v; oc.nEmp++; }
    }); }
    for (const b of BL) {
      const [Fx, Fz] = fr(b.yaw); let trabadas = 0;
      const fijo = b.postura !== 'normal' && b.habilidad.fijo;
      const vel = fijo ? 0 : (b.postura === 'falange' ? MURO.vFalange : MURO.vAndar) * b.orden.avance;
      b.cols.forEach(col => {
        if (b.roto) return;
        if (col.nEmp) { trabadas++; col.d += ((fijo ? Math.min(0, col.empuje) : col.empuje) / col.nEmp + (b.orden.avance < -0.1 ? 0.3 * b.orden.avance : 0) - (col.cede || 0)) * dt; return; }
        col.tChoque = null; let v = vel; const cab = col.ids[0];
        if (cab && v > 0) { const [o, d] = delanteDe(cab); if (o) v = Math.min(v, Math.max(0, (d - MURO.contacto) * 1.5)); }
        /* OB-P1v10c · CIERRA EL HUECO: si cae el de enfrente y el que da el paso al frente se queda tras el cuerpo, la columna parada (sin orden de
           retirarse) da medio paso hasta tener al nuevo rival al alcance de la lanza: el duelo sigue con él. No persigue: el rival no huye ni está roto */
        else if (cab && b.orden.avance >= 0 && !rivalDe(cab)) { const [o, d] = delanteDe(cab); if (o && !o.bloque.roto && d < MURO.contacto + 2.6 && o.bloque.cols[o.col].tCae != null && B.t - o.bloque.cols[o.col].tCae < 30) v = Math.max(v, MURO.vCierra); }
        col.d += (v - (col.cede || 0)) * dt;
      });
      /* la columna que se ha quedado atrás o adelante de sus hombres (los empujan) no se va: el puesto no se aleja más de 0,8 m del primero */
      b.cols.forEach((col, c) => { const cab = col.ids[0]; if (!cab || b.roto) return; const p = puesto(cab), dd = (cab.x - p[0]) * Fx + (cab.z - p[1]) * Fz; if (dd < -0.8) col.d += (dd + 0.8); else if (dd > 0.8) col.d += (dd - 0.8); });
      /* muelle: cada columna tira de sus vecinas (la línea se comba, no se rompe) */
      const ds = b.cols.map(c => c.d);
      b.cols.forEach((col, c) => { const v = []; if (c > 0 && b.cols[c - 1].ids.length) v.push(ds[c - 1]); if (c < b.frente - 1 && b.cols[c + 1].ids.length) v.push(ds[c + 1]); if (v.length) col.d += (B.larga ? (b.muelleViva != null ? b.muelleViva : MURO.muelleLarga) : MURO.muelle) * (v.reduce((a, x) => a + x, 0) / v.length - ds[c]) * dt; });
      /* OB-P1 v5: la columna que no tiene a nadie delante no se cuela sola por el hueco: va, como mucho, MURO.cuela m por delante de su vecina más
         adelantada (el muro sigue siendo una línea que se comba; los dos muros no se funden) */
      if (trabadas) b.cols.forEach((col, c) => { if (col.nEmp || !col.ids.length) return; let tope = -1e9; for (const k of [c - 1, c + 1]) if (k >= 0 && k < b.frente && b.cols[k].ids.length) tope = Math.max(tope, b.cols[k].d); if (tope > -1e8 && col.d > tope + MURO.cuela) col.d = tope + MURO.cuela; });
      /* el bloque va donde van sus columnas */
      let m = 0, n = 0; for (const col of b.cols) if (col.ids.length) { m += col.d; n++; } if (n) { m /= n; b.x += Fx * m; b.z += Fz * m; for (const col of b.cols) col.d -= m; }
      if (!b.roto && trabadas < 2 && b.orden.giro) b.yaw += b.orden.giro * 0.35 * dt;
      b.terreno = b.xC == null ? 0 : (b.x - b.xC) * Fx + (b.z - b.zC) * Fz;   /* el suelo ganado (+) o perdido (−) desde el choque */
      if (b.postura !== 'normal' && B.t - b.tPostura > b.habilidad.dura) ponPostura(b, 'normal');
    }
  }
  function ponPostura(b, p) { b.postura = p; b.tPostura = B.t; b.tropaV = p !== 'normal' ? b.tropaF : b.tropa; for (const h of H) if (h.bloque === b) h.tropa = b.tropaV; }

  /* ---------- los hombres: andan a su puesto, nadie se mete en nadie ---------- */
  function mueveHombres(dt) {
    for (const h of H) {
      if (!h.vivo || h.fuera) continue; const b = h.bloque;
      let tx, tz, vmax;
      if (h.huye && !B.larga) { const [Fx, Fz] = fr(b.yaw); tx = h.x - Fx * 10 + (h.semilla - 0.5) * 4; tz = h.z - Fz * 10; vmax = MURO.vCorre; }   /* el choque de 30 s y sus momentos: la huida de siempre (lo mide ob-p1-atraviesa) */
      else if (h.huye) { const [Fx, Fz] = fr(b.yaw), Lx = -Fz, Lz = Fx, s = h.semilla;   /* VIVA-5 · CA26: cada uno a su paso y por su camino (abanico y algo de zigzag); el azar, de su semilla */
        if (h.hx0 == null) { h.hx0 = h.x; h.hz0 = h.z; h.hLado = Math.sign(((h.x - b.x) * Lx + (h.z - b.z) * Lz) + (azH(s, 1) - 0.5) * 6) || 1; }
        const d = -((h.x - h.hx0) * Fx + (h.z - h.hz0) * Fz), lat = (h.x - h.hx0) * Lx + (h.z - h.hz0) * Lz, ab = (A, dd) => h.hLado * A * Math.min(1, Math.max(0, dd) / 8) + 0.7 * Math.sin(dd * (0.35 + 0.25 * azH(s, 3)) + azH(s, 4) * 6.3);
        const A = 3 + 5 * azH(s, 2), dl = ab(A, d + 5) - lat; tx = h.x - Fx * 5 + Lx * dl; tz = h.z - Fz * 5 + Lz * dl;
        cerca(h.x, h.z, 2.2, o => { if (o === h || !o.huye || !o.vivo || o.fuera || o.bando !== h.bando) return; const ex = h.x - o.x, ez = h.z - o.z, e = Math.hypot(ex, ez) || 1e-3; if (e < 2.2) { tx += ex / e * (2.2 - e) * 4; tz += ez / e * (2.2 - e) * 4; } });   /* no corren pegados: se abren del que tienen al lado */ vmax = MURO.vCorre * (0.7 + 0.45 * azH(s, 5)); }
      else { [tx, tz] = puesto(h); vmax = Math.hypot(tx - h.x, tz - h.z) > 2.5 ? MURO.vCorre * 0.8 : MURO.vHombre; }
      let dx = (tx - h.x) * 2.5, dz = (tz - h.z) * 2.5; const L = Math.hypot(dx, dz); if (L > vmax) { dx *= vmax / L; dz *= vmax / L; }
      const a = Math.min(1, 6 * dt); h.vx += (dx - h.vx) * a; h.vz += (dz - h.vz) * a; h.x += h.vx * dt; h.z += h.vz * dt;
      if (h.huye && Math.hypot(h.x - b.x, h.z - b.z) > 45) h.fuera = true;
    }
    for (let it = 0; it < 2; it++) { rejilla(); separa(); } enFila(); apartaDeCaidos();
    /* hacia dónde mira: su bloque; trabado, a su rival (poco); huyendo, hacia donde corre */
    for (const h of H) {
      if (!h.vivo || h.fuera) continue; let y = h.bloque.yaw;
      if (h.huye) y = Math.atan2(h.vx, -h.vz);
      else if (h.rival && h.rival.vivo) { const r = Math.atan2(h.rival.x - h.x, -(h.rival.z - h.z)); y = h.bloque.yaw + Math.max(-0.45, Math.min(0.45, angDif(r, h.bloque.yaw))); }
      const d = angDif(y, h.yaw), m = 3.2 * dt; h.yaw += Math.max(-m, Math.min(m, d));
    }
  }
  /* OB-P1v8: en su columna nadie se mete encima del de delante (de frente, no solo de pies): la lanza en alto del de delante sale atrás por su regatón.
     La 2.ª fila, a un paso largo; las demás, al menos a MURO.enFila */
  function enFila() {
    for (const b of BL) { if (b.roto) continue; const [Fx, Fz] = fr(b.yaw);
      for (const col of b.cols) for (let k = 1; k < col.ids.length; k++) { const p = col.ids[k - 1], h = col.ids[k]; if (!p.vivo || !h.vivo || p.huye || h.huye) continue;
        const a = (p.x - h.x) * Fx + (p.z - h.z) * Fz, min = k === 1 ? MURO.enFila + 0.36 : MURO.enFila; if (a < min) { h.x -= Fx * (min - a); h.z -= Fz * (min - a); } } }
  }
  function separa() {
    for (const h of H) {
      if (!h.vivo || h.fuera) continue;
      cerca(h.x, h.z, 2.2, o => {
        if (o === h || o.fuera) return;
        if (!o.vivo) return;
        if (o.id <= h.id) return;
        const min = o.bando === h.bando ? MURO.dMismo : (o.huye || h.huye ? 0.7 : MURO.dRival);
        let dx = o.x - h.x, dz = o.z - h.z, d = Math.hypot(dx, dz); if (d >= min) return; if (d < 1e-4) { dx = 1; dz = 0; d = 1; }
        const p = (min - d) / 2; h.x -= dx / d * p; h.z -= dz / d * p; o.x += dx / d * p; o.z += dz / d * p;
      });
    }
  }

  /* los caídos, al final (que el empuje de los de detrás no meta a nadie encima de un cuerpo) */
  function apartaDeCaidos() {
    const dC = B.larga ? MURO.dCaidoLarga : MURO.dCaido;   /* VIVA-2: en la batalla larga la fila pasa por el lado de los cuerpos (si no, los caídos de los dos bandos hacen un muro y se para el frente) */
    for (const h of H) {
      if (!h.vivo || h.fuera) continue;
      cerca(h.x, h.z, 2.2, o => {
        if (!o.vivo) {   /* el caído: su cuerpo, de los pies a la cabeza, estorba: los vivos lo rodean, no lo pisan */
          if (h.huye) return; const m = o.muerto, x0 = m.x - m.dx * 0.4, z0 = m.z - m.dz * 0.4, vx = m.dx * 1.7, vz = m.dz * 1.7, L2 = vx * vx + vz * vz;   /* de los pies (que quedan algo antes del sitio donde cayó) a la cabeza */
          let s = ((h.x - x0) * vx + (h.z - z0) * vz) / L2; s = Math.max(0, Math.min(1, s)); const px = x0 + vx * s, pz = z0 + vz * s;
          let dx = h.x - px, dz = h.z - pz, d = Math.hypot(dx, dz); if (d >= dC) return; if (d < 1e-4) { dx = -vz; dz = vx; d = Math.hypot(dx, dz); }
          const p = dC - d, F = fr(h.bloque.yaw), atras = (dx * F[0] + dz * F[1]) / d;   /* se queda detrás del cuerpo (hacia su espalda), sin echarse encima del de al lado */
          if (atras < -0.4 && h.vx * F[0] + h.vz * F[1] < 0.5) { h.x -= F[0] * p * 1.2; h.z -= F[1] * p * 1.2; } else { h.x += dx / d * p; h.z += dz / d * p; } return;
        }
      });
    }
  }
  /* ---------- el duelo ---------- */
  function matar(h, atk) {
    h.vivo = false; h.d = { fase: 'muerto' }; h.escudo.alzado = false; h.bloque.muertos++;
    /* cae hacia donde le empujan: el golpe (del que le hiere a él) y el empuje de su columna, con algo de azar para que no caigan en fila.
       v8b: todos se tuercen hacia el mismo lado (antes, a un lado las columnas pares y al otro las impares: dos vecinos caían uno encima del otro) */
    let dx = h.x - atk.x, dz = h.z - atk.z; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
    const col = h.bloque.cols[h.col], [Fx, Fz] = fr(h.bloque.yaw), e = col.nEmp ? col.empuje / col.nEmp : 0;
    dx += Fx * e * 2; dz += Fz * e * 2; const g = (rnd() - 0.5) * 0.4 + 0.3, c = Math.cos(g), s = Math.sin(g); [dx, dz] = [dx * c - dz * s, dx * s + dz * c];
    if (B.D.caeEspalda) { const Hx = Math.sin(h.yaw), Hz = -Math.cos(h.yaw), L1 = Math.hypot(dx, dz) || 1, atras = -(dx * Hx + dz * Hz) / L1; if (atras < 0.45) { dx /= L1; dz /= L1; dx -= Hx * (0.7 - atras); dz -= Hz * (0.7 - atras); } }   /* CERCA-1: golpeado de través, cae aun así algo hacia su espalda, nunca hacia el que empuja */
    const L2 = Math.hypot(dx, dz) || 1; h.muerto = { t: B.t, x: h.x, z: h.z, dx: dx / L2, dz: dz / L2, yaw: h.yaw };
    if (h.fila === 0) h.bloque.cols[h.col].tCae = B.t;   /* v10c: cayó el de delante de esta columna (el rival puede cerrar el hueco) */
    colocar(h.bloque);
    ev({ tipo: 'cae', id: h.id, de: atk.id, x: h.x, z: h.z, bando: h.bando });
    if (B.tu.h === h) relevaJugador(h);
  }
  function duelo(dt) {
    const t = B.t;
    for (const h of H) {
      if (!h.vivo || h.fuera) continue;
      if (h.huye) { h.d = { fase: 'huye' }; h.escudo.alzado = false; continue; }
      const yoMando = h === B.tu.h && !B.tu.auto;
      /* el escudo de la IA: lo alza y lo baja según su plan */
      if (h.plan && !yoMando) { if (t >= h.plan.alza && !h.escudo.alzado && t < h.plan.baja) alzar(h, t, true); if (t >= h.plan.baja) { alzar(h, t, false); h.plan = null; } }
      h.rival = h.fila === 0 ? rivalDe(h) : null;
      /* cansancio: pelear cansa; fuera de la pelea se descansa */
      if (h.rival) h.cansancio = Math.min(1, h.cansancio + TENSION * 2 * dt + (h.bloque.postura === 'falange' ? 0.002 * dt : 0) + (h.escudo.alzado ? 0.004 * dt : 0));
      else if (h.fila > 0) h.cansancio = Math.max(0, h.cansancio - DESCANSO * dt);
      /* CERCA-1: el que encajó o reculó ya se ha recompuesto */
      if (h.recompone && t >= h.recompone) { h.recompone = 0; ev({ tipo: 'recompone', id: h.id }); }
      const d = h.d;
      if (d.fase === 'guardia' || d.fase === 'espera') {
        if (!yoMando && h.rival && t >= (d.sig || 0) && h.recula < t && !(h.recompone > t)) decide(h, h.rival, d.tras);
      } else if (d.fase === 'arma') {
        if (d.amago) { if (t >= d.corta) finAmago(h); }   /* el amago se queda a medias: vuelve a la guardia sin golpear */
        else if (t >= d.fin) d.fase = 'golpe';
      }
      else if (d.fase === 'tantea') { if (t >= d.hasta) h.d = { fase: 'guardia', sig: t, tras: true }; }
      else if (d.fase === 'golpe') { if (t >= d.fin + DUELO.golpe) resuelve(h); }
      else if (d.fase === 'recupera') { if (t >= d.hasta) h.d = d.rafaga ? { fase: 'guardia', sig: t, tras: true } : { fase: 'guardia', sig: t + espera(h, rnd, rnd2, B.D.ritmo && enTu(h, h.rival)) }; }
      else if (d.fase === 'abierto') { if (t >= d.hasta) h.d = { fase: 'guardia', sig: t + espera(h, rnd, rnd2, B.D.ritmo && enTu(h, h.rival)) * 0.5 }; }
      /* relevo: el de la primera fila muy herido pasa atrás y el de detrás ocupa su sitio */
      if (h.fila === 0 && h.vida < MURO.relevo && !h.relevado && h.d.fase !== 'arma' && h.d.fase !== 'golpe') {
        const col = h.bloque.cols[h.col], otro = col.ids[1];
        if (otro && otro.vida > 0.7) { col.ids.splice(0, 1); col.ids.splice(Math.min(col.ids.length, 2), 0, h); col.ids.forEach((x, i) => { x.fila = i; }); h.relevado = true; ev({ tipo: 'relevo', de: h.id, a: otro.id }); if (B.tu.h === h) relevaJugador(h); }
      }
    }
  }
  /* CERCA-1 · la intención del que ataca: a veces amaga (arma a medias para sacar el escudo del otro), a veces busca antes el hueco
     (un tanteo corto, de lado); lo normal, arma sin más. tras: viene de un tanteo, de un amago o de una ráfaga: golpea ya */
  /* CERCA-1 · ¿va con el duelo del jugador? (B.D.soloTu: lo nuevo solo ahí; el resto de la línea pelea como antes) */
  const enTu = (a, b) => !B.D.soloTu || a === B.tu.h || b === B.tu.h;
  function decide(h, rival, tras) {
    if (tras || !enTu(h, rival)) return intenta(h, rival, false);
    const ast = temple(h).astuto, r = rnd2();   /* CERCA-1: lo nuevo tira de su propio azar (rnd2): así no cambia el resto de la batalla */
    if (r < B.D.amago * ast) return amaga(h, rival);
    if (r < (B.D.amago + B.D.tantea) * ast) { const [a, b] = B.D.tanteo; h.d = { fase: 'tantea', hasta: B.t + a + (b - a) * rnd2(), rival: rival.id, lado: rnd2() < 0.5 ? -1 : 1 }; ev({ tipo: 'tantea', de: h.id, a: rival.id, lado: h.d.lado }); return true; }
    return intenta(h, rival, false);
  }
  function amaga(h, rival) {
    if (!armar(h, rival, B.t, false)) return false;
    const [a, b] = B.D.corta; h.d.amago = true; h.d.corta = B.t + DUELO.arma * (a + (b - a) * rnd2());
    ev({ tipo: 'amago', de: h.id, a: rival.id });
    /* la IA del que recibe: unos se lo creen y alzan el escudo en falso; otros no se inmutan */
    if (!(rival === B.tu.h && !B.tu.auto)) { const al = picaAmago(rival, B.t, rnd2); if (al != null) rival.plan = { alza: al, baja: h.d.corta + 0.3 + 0.3 * rnd(), falso: true }; }
    return true;
  }
  /* el amago acaba: si el otro alzó el escudo (picó), el golpe de verdad sale enseguida; si no, se lo piensa */
  function finAmago(h) {
    const r = porId.get(h.d.rival), pico = !!(r && r.vivo && (r.escudo.alzado || (r.plan && r.plan.falso)));
    h.d = { fase: 'guardia', sig: B.t + (pico ? 0.05 + 0.15 * rnd2() : espera(h, rnd, rnd2, B.D.ritmo && enTu(h, porId.get(h.d.rival))) * 0.6), tras: pico };
  }
  function intenta(h, rival, tu) {
    if (!armar(h, rival, B.t, tu)) return false;
    ev({ tipo: 'arma', de: h.id, a: rival.id });
    const yoMando = rival === B.tu.h && !B.tu.auto;
    /* la IA del que recibe: baja el escudo (otro atacante pudo dejárselo alzado) y, si lee el golpe, lo volverá a alzar a su hora.
       Si acaba de picar en un amago, lee peor este golpe */
    if (!yoMando) { const eng = !!(rival.plan && rival.plan.falso); alzar(rival, B.t, false); const a = planDefensa(rival, h, rnd, eng); rival.plan = a == null ? null : { alza: a, baja: h.d.fin + DUELO.golpe + DUELO.bajaEscudo }; }
    return true;
  }
  function resuelve(h) {
    const r = porId.get(h.d.rival), t = B.t; h.golpes++; h.cansancio = Math.min(1, h.cansancio + ARMAS[h.tropa.arma].cansa);
    if (!r || !r.vivo || r.huye || Math.hypot(r.x - h.x, r.z - h.z) > h.tropa.alcance + 0.4) { h.d = { fase: 'recupera', hasta: t + DUELO.recupera }; ev({ tipo: 'golpe', de: h.id, a: r ? r.id : null, res: 'aire', resp: 'aire' }); return; }
    h.cargaK = h.bloque.cols[h.col].cargaba && h.bloque.cols[h.col].tChoque != null && t - h.bloque.cols[h.col].tChoque < 10 ? h.tropa.carga / 100 * (1 - (t - h.bloque.cols[h.col].tChoque) / 10) : 0;
    const R = h.mortal === r.id ? { res: 'muerte', dano: 1 } : impacto(h, r, rnd); h.mortal = null;
    /* CERCA-1 · la respuesta del que recibe, para que la escena la ponga en su cuerpo: para (a tiempo), bloquea (ya arriba), recula (se echa atrás y el golpe
       se queda corto), encaja (lo recibe con el cuerpo) o aire (golpe que no encuentra a nadie). Al jugador, además, cuándo alzó: pronto, a tiempo o tarde */
    const resp = R.res === 'parada' ? 'para' : R.res === 'bloqueo' ? 'bloquea' : R.res === 'falla' ? (enTu(h, r) && rnd2() < B.D.recula ? 'recula' : 'aire') : 'encaja';
    const contraTi = r === B.tu.h, e = { tipo: 'golpe', de: h.id, a: r.id, res: R.res, resp, dano: Math.round(R.dano * 1000) / 1000, tu: !!h.d.tu, contraTi };
    if (contraTi) { e.cuando = cuandoAlzo(r, h); r.ultImpacto = t; } ev(e);
    const recompone = k => { if (!enTu(h, r)) return; const [a, b] = B.D.recompone[k]; r.recompone = Math.max(r.recompone || 0, t + a + (b - a) * rnd2()); };
    if (R.res === 'parada') { h.d = { fase: 'abierto', hasta: t + DUELO.abierto }; r.cansancio = Math.min(1, r.cansancio + 0.015);
      if (B.D.contesta && enTu(h, r) && (r.d.fase === 'guardia' || r.d.fase === 'espera')) r.d.sig = Math.min(r.d.sig || t, t + 0.1 + 0.25 * rnd2());   /* el que paró contesta enseguida */
      return; }
    h.d = { fase: 'recupera', hasta: t + DUELO.recupera };
    if (R.res === 'bloqueo') { r.cansancio = Math.min(1, r.cansancio + 0.03); if (enTu(h, r) && rnd2() < B.D.rafaga) { h.d.hasta = t + DUELO.recupera * 0.25; h.d.rafaga = true; } return; }   /* ráfaga: encadena otro */
    if (resp === 'recula') { r.recula = Math.max(r.recula, t + 0.45); r.reculaPaso = 0.5; recompone('recula'); return; }
    if (R.res === 'herida') { recompone('encaja'); r.vida -= R.dano; r.recula = t + 0.9; r.reculaPaso = B.D.pasoEncaja; r.cansancio = Math.min(1, r.cansancio + 0.06); if (r.d.fase === 'arma' || r.d.fase === 'golpe') r.d = { fase: 'recupera', hasta: t + DUELO.recupera }; ev({ tipo: 'herido', id: r.id, vida: r.vida }); }
    if (R.res === 'muerte') matar(r, h);
  }

  /* ---------- moral del bloque, con su causa; la huida empieza por detrás ---------- */
  function moral(dt) {
    for (const b of BL) {
      if (b.roto) { for (const h of H) if (h.bloque === b && h.vivo && !h.huye && B.t >= h.tHuye) { h.huye = true; b.huidos++; h.plan = null; ev({ tipo: 'huye', id: h.id, fila: h.fila }); colocar(b); if (B.tu.h === h) relevaJugador(h); } continue; }
      const vivos = H.filter(h => h.bloque === b && h.vivo && !h.huye); let cans = 0; for (const h of vivos) cans += h.cansancio; cans /= Math.max(1, vivos.length);
      const t = { bajas: (B.larga ? MURO.bajasLarga : 2.0) * b.muertos / b.total, 'cede terreno': (B.larga ? MURO.cedeLarga : 0.12) * Math.max(0, -b.terreno - 1), cansancio: 0.45 * Math.max(0, cans - 0.35) };
      const mot = b.motivos || 0;   /* ING1: lo que restan los motivos que se ven (cae el de al lado, flanco, huyen los tuyos); lo lleva js/batalla/viva.js */
      const meta = Math.max(0, Math.min(1, 1 - t.bajas - t['cede terreno'] - t.cansancio - mot + 0.04 * Math.min(3, Math.max(0, b.terreno)) + (b.postura === 'falange' ? 0.05 : 0) - (b.forzada || 0)));
      b.moral += (meta - b.moral) * Math.min(1, dt * 0.9);
      let causa = 'firme', mx = 0.05; for (const c in t) if (t[c] > mx) { mx = t[c]; causa = c; } if (mot > mx) causa = b.causaMotivo || 'motivos'; if (b.forzada) causa = b.causaForzada || causa; b.causa = causa;
      if (b.moral < MURO.rompe) {
        b.roto = true; b.tRoto = B.t; const maxF = Math.max(...vivos.map(h => h.fila));
        for (const h of vivos) h.tHuye = B.t + (maxF - h.fila) * MURO.cadaFila + rnd() * 0.3;
        ev({ tipo: 'rompe', bloque: b.id, causa });
      }
    }
  }

  /* ---------- el jugador: un hombre de la primera fila; si cae, pasa al siguiente ---------- */
  let auto = false;
  B.tu = { h: null, bloque: null, golpear() { const h = B.tu.h; if (!h || !h.vivo || h.huye) return false; const r = h.rival || rivalDe(h); if (!r) return false; return intenta(h, r, true); },
    escudo(si) { const h = B.tu.h; if (!h || !h.vivo) return; if (si && !h.escudo.alzado && B.t - h.ultImpacto <= DUELO.tarde) pendientes.push({ t: Math.round(B.t * 1000) / 1000, tipo: 'tarde', id: h.id }); alzar(h, B.t, !!si); }, hombre() { return B.tu.h; } };
  /* lo que pasa entre paso y paso (el jugador pulsa): sale con los eventos del paso siguiente */
  const pendientes = [];
  /* auto: su hombre lucha solo (vista de arriba). Al volver a mandarlo tú, sin plan de la IA y con el escudo bajo */
  Object.defineProperty(B.tu, 'auto', { get: () => auto, set: v => { v = !!v; if (auto && !v && B.tu.h) { B.tu.h.plan = null; alzar(B.tu.h, B.t, false); } auto = v; } });
  function relevaJugador(h) {
    const b = h.bloque, col = b.cols[h.col]; let n = col.ids.find(x => x !== h && x.vivo && !x.huye) || null;
    if (!n) { let dm = 1e9; for (const o of H) if (o.bloque === b && o.vivo && !o.huye && o !== h) { const d = Math.hypot(o.x - h.x, o.z - h.z) + o.fila * 2; if (d < dm) { dm = d; n = o; } } }
    B.tu.h = n; ev({ tipo: 'tu', antes: h.id, ahora: n ? n.id : null, porque: h.vivo ? (h.huye ? 'huye' : 'relevo') : 'cae' });
  }
  if (tu) { const b = bloque(tu.bloque); B.tu.bloque = b; B.tu.h = b.cols[tu.col].ids[tu.fila || 0]; }

  /* ---------- el paso ---------- */
  B.paso = function (dt) {
    B.eventos = pendientes.splice(0); B.t += dt; rejilla();
    mueveBloques(dt); mueveHombres(dt); duelo(dt); moral(dt);
    return B.eventos;
  };
  B.orden = (id, o) => { const b = bloque(id); if (b) Object.assign(b.orden, o); };
  B.habilidad = id => {
    const b = bloque(id);
    if (!b || b.roto) return false;
    if (b.postura !== 'normal') { ponPostura(b, 'normal'); return true; }
    if (B.recarga(id) < 0) return false;
    ponPostura(b, b.habilidad.id);
    return true;
  };
  B.recarga = id => {
    const b = bloque(id);
    if (!b) return 1;
    const dt = B.t - b.tPostura;
    if (b.postura !== 'normal') return Math.max(0, 1 - dt / b.habilidad.dura);
    return Math.min(0, dt / b.habilidad.recarga - 1);
  };
  B.bloque = bloque; B.puesto = puesto; B.porId = id => porId.get(id); B.rivalDe = rivalDe;
  /* para las pruebas y para forzar momentos en la página: cansar o vaciar columnas, forzar la moral, matar a un hombre */
  B.forzar = {
    cansa(id, cols, k) { const b = bloque(id); for (const c of cols) for (const h of b.cols[c].ids) h.cansancio = k; },
    vacia(id, cols, deja) { const b = bloque(id); for (const c of cols) { const col = b.cols[c]; while (col.ids.length > deja) { const h = col.ids[col.ids.length - 1]; h.vivo = false; h.fuera = true; h.muerto = { t: B.t, x: h.x, z: h.z, dx: 0, dz: 1, yaw: h.yaw }; b.muertos++; col.ids.pop(); if (B.tu.h === h) relevaJugador(h); } } },
    moral(id, m, causa) { const b = bloque(id); b.forzada = m; b.causaForzada = causa || null; },
    mata(h, atk) { matar(h, atk || { x: h.x, z: h.z + 1, id: '?' }); },
    /* OB-P1v8: el rival que tiene delante arma la lanzada y esta vez mata (se ve venir: armar → golpe → cae). → el que golpea, o null si no hay nadie */
    lanzada(h) { if (!h || !h.vivo) return null; let r = null, dm = 9; for (const o of H) { if (o.bando === h.bando || !o.vivo || o.huye || o.fila !== 0) continue; const d = Math.hypot(o.x - h.x, o.z - h.z); if (d < dm && d < o.tropa.alcance + 0.3) { dm = d; r = o; } }
      if (!r || r === B.tu.h && !auto) return null; if (r.d.fase === 'golpe') return null; r.d = { fase: 'arma', t0: B.t, fin: B.t + DUELO.arma, rival: h.id }; r.mortal = h.id; h.plan = null; alzar(h, B.t, false); ev({ tipo: 'arma', de: r.id, a: h.id }); return r; },
    /* por columna, m/s que retrocede además de lo que le empujan (la parte de la línea que cede) */
    cede(id, porCol) { const b = bloque(id); for (const [c, v] of Object.entries(porCol)) b.cols[c].cede = v; },
    /* un hombre echa a correr antes que su bloque (los de la última fila, cuando la moral flaquea: Tuc. 5.72; Arquíloco fr. 5) */
    huye(h) { if (!h || !h.vivo || h.huye) return; h.huye = true; h.tHuye = B.t; h.bloque.huidos++; h.plan = null; colocar(h.bloque); ev({ tipo: 'huye', id: h.id, fila: h.fila }); if (B.tu.h === h) relevaJugador(h); }
  };
  B.huella = () => H.map(h => [h.id, h.vivo ? 1 : 0, h.huye ? 1 : 0, Math.round(h.x * 100), Math.round(h.z * 100), Math.round(h.vida * 100)].join(',')).join(';') + '|' + BL.map(b => b.id + ':' + Math.round(b.moral * 1000) + ':' + b.causa).join(';');
  return B;
}
