/* AQVILA · VIVA-3 · LA VIDA DE CADA HOMBRE ENTRE GOLPE Y GOLPE (módulo puro: sin THREE ni pantalla; corre en Node).
   Dado cada hombre, su bloque, el reloj y su estado, da cuatro ángulos (radianes) que soldados.js pone en el cuerpo:
     tr  tronco: + se vence adelante, − se echa atrás (giro sobre la cintura; las piernas no cambian)
     tl  tronco de lado
     cy  cabeza a los lados (se suma a su gesto de siempre; + hacia su izquierda)
     cx  cabeza arriba y abajo (+ la baja)
     es  brazo del escudo: + lo alza y lo recoloca, − se le cae
     pa  metros hacia atrás (el herido)   pl  metros de lado, + hacia su izquierda (los vecinos que se apartan)
   Reglas (spec gobierno/specs/BATALLA-VIVA.md, apartado C):
   · CA14 · NADIE TIESO: cada hombre hace un gesto (mirar, respirar hondo, recolocar el escudo) cada 1,25–1,6 s, a su ritmo (semilla). Un gesto no
     empieza si un vecino (misma fila y columna de al lado, o misma columna y fila de al lado) empezó el suyo hace < 0,3 s: espera su turno.
   · CA15 · LA OLEADA EN LOS CUERPOS: trabada la columna, si su frente gana suelo las filas de detrás se vencen adelante (≈ 11°); si lo pierde,
     se echan atrás (≤ 0°). La velocidad del frente es la del suelo del bloque (b.terreno) más lo que avanza la columna (col.d), del motor.
   · CA12 · A QUIÉN HAN DADO: al herido (evento 'herido' o golpe que 'encaja') se le dobla el tronco atrás (−18°), la cabeza atrás y el escudo se le
     cae, 0,8 s, y se recompone. Sus dos vecinos de fila se encogen (tronco y cabeza ≈ 8° adelante) y giran la cabeza hacia él 0,55 s, con 0,1–0,2 s
     de retraso (cada uno el suyo).
     VIVA-4 (la prueba ciega dio 2 de 9: a 8–12 m el gesto se perdía): el herido se dobla −32° (0,55 rad) durante 1,2 s, da medio paso atrás
     de 0,3 m (pa; llega en 0,3 s y el tronco en 0,25: más deprisa, la cabeza salta > 15 cm entre cuadros y lo cuenta ob-p1-pies) y el yelmo cabecea (la cabeza va atrás y rebota dos veces). Sus vecinos se encogen más (≈ 10°) y se apartan de él 0,12 m (pl).
     pa y pl son metros que soldados.js suma a la posición pintada (el motor no se entera).
   · CRISIS (pase de VIVA-2): si el ala de un bloque cede (ctx.crisis[bando] = 'izq'|'der'), sus tres últimas filas de esa ala miran atrás
     (cabeza ≈ 0,6 rad) y se echan atrás.
   · VIVA-4 · CA18 «TU VOZ MUEVE HOMBRES»: VI.orden(t, bando, tiempos) — todo el bloque contesta a la orden en OLA DE ATRÁS ADELANTE: la última fila
     empieza a ola0 s, cada fila hacia el frente porFila s después; cada hombre alza el escudo (es) y se vence adelante (tr), con su punto alto a pico s.
     tiempos (ola0, porFila, pico) los da js/batalla/viva.js (VIVA.orden); si no, los de VIDA.orden.
   Uso: const VI = crearVida(); VI.evento(e) por cada evento del motor; VI.paso(hombres, t, dt, ctx) cada cuadro; VI.de(id) → { tr, tl, cy, cx, es, pa, pl }.
   Las cifras son licencia de juego (VIVA-3). */

const G = Math.PI / 180;
export const VIDA = {
  gesto: { cada: [1.25, 1.6], dura: 0.75, turno: 0.3, espera: 0.12 },          /* s */
  mira: [0.14, 0.22], respira: { tr: 0.085, cx: -0.06 }, escudo: { es: 0.26, tr: 0.075, cx: 0.06 },
  aliento: { tr: 0.02, T: 3.3 },                                                /* respirar de fondo (siempre) */
  ola: { gana: 0.09, pierde: -0.09, suelta: 0.04, tau: 0.35, trGana: 0.2, trGana0: 0.09, trPierde: -0.09 },   /* m/s; rad */
  herido: { dura: 1.2, sube: 0.25, tr: -0.55, cx: -0.3, es: -0.45, tl: 0.12, paso: 0.3, pasoSube: 0.3, cabecea: 0.22, nCab: 2.5 },
  vecino: { dura: 0.7, sube: 0.1, tras: [0.1, 0.2], tr: 0.18, cx: 0.2, cy: 0.4, aparta: 0.12 },
  crisis: { filas: 3, cy: 0.62, tr: -0.08, trFrente: -0.16 },   /* VIVA-7: el resto del ala que cede, con el tronco vencido hacia atrás */
  orden: { dura: 0.7, es: 0.42, tr: 0.13, cx: -0.1, ola0: 0.2, porFila: 0.08, pico: 0.18 },   /* VIVA-4 · CA18: la respuesta a una orden (y a la arenga): alzan el escudo y se vencen adelante, de atrás adelante */
  aclama: { dura: 3.0, ola: 0.7, tarde: 0.5, es: 0.6, tr: -0.12, cx: -0.28, alzadas: 2 },   /* VIVA-5 · CA26: al huir el rival, el bloque aclama: alza el escudo y se yergue dos veces, en ola de columna a columna y cada uno a destiempo */
  suave: 7                                                                       /* 1/s: lo que tarda la base en llegar a su objetivo */
};

/* azar fijo por hombre y canal (0–1) */
const azar = (s, k) => { let x = Math.sin((s * 1000 + 17) * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
const ss = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
/* envolvente de un gesto: sube en «sube» (fracción) y vuelve suave */
const env = (u, sube) => u < 0 || u >= 1 ? 0 : u < sube ? ss(u / sube) : 1 - ss((u - sube) / (1 - sube));
const ladoCol = (bando, c, N) => (bando === 'a' ? c >= N / 2 : c < N / 2) ? 'der' : 'izq';   /* como js/batalla/viva.js */

export function crearVida(o = {}) {
  const K = Object.assign({}, VIDA, o), E = new Map(), COL = new Map(), PEND = [];
  let tUlt = null;
  const nuevo = h => { const s = h.semilla ?? ((h.id | 0) * 0.137 % 1);
    return { s, sig: null, g0: -9, gt: 0, gl: 1, rea: [], btr: 0, bcy: 0, bcx: 0, o: { tr: 0, tl: 0, cy: 0, cx: 0, es: 0 }, n: 0 }; };
  const est = h => E.get(h.id) || (E.set(h.id, nuevo(h)), E.get(h.id));
  const clave = (h, fila, col) => (h.bloque ? h.bloque.id : '?') + '|' + fila + '|' + col;

  /* un evento del motor: 'herido' (id) o 'golpe' que encaja (a) */
  function evento(e, t) {
    if (!e) return;
    if (e.tipo === 'herido' && e.id != null) PEND.push({ id: e.id, t });
    else if (e.tipo === 'golpe' && e.resp === 'encaja' && e.res !== 'muerte' && e.a != null) PEND.push({ id: e.a, t });
    else if (e.tipo === 'motivo' && e.motivo === 'vecino' && e.vecinos) for (const id of e.vecinos) VEC.push({ id, t, x: e.x, z: e.z, de: e.id });   /* ING1: cae el de al lado: sus vecinos se encogen hacia él */
  }
  const VEC = [];

  /* la columna: ¿gana o pierde suelo? (velocidad del frente, suavizada, con histéresis) */
  function columna(b, c, dt) {
    const k = b.id + '|' + c, col = b.cols && b.cols[c]; let S = COL.get(k); if (!S) COL.set(k, S = { p: null, v: 0, estado: 'quieto', desde: 0 });
    if (!col) return S;
    const p = (b.terreno || 0) + (col.d || 0), trabada = b.xC != null && col.tChoque != null;
    if (S.p != null && dt > 0) S.v += ((p - S.p) / dt - S.v) * (1 - Math.exp(-dt / K.ola.tau));
    S.p = p;
    const ant = S.estado;
    if (!trabada || b.roto) S.estado = 'quieto';
    else if (S.v > K.ola.gana) S.estado = 'gana';
    else if (S.v < K.ola.pierde) S.estado = 'pierde';
    else if (Math.abs(S.v) < K.ola.suelta) S.estado = 'quieto';
    if (S.estado !== ant) S.desde = tUlt ?? 0;
    return S;
  }

  /* VIVA-4: una orden (o la arenga): el bando entero contesta en ola de atrás adelante */
  const ORD = [];
  function orden(t, bando, tiempos) { ORD.push({ t, bando, T: Object.assign({}, K.orden, tiempos || {}) }); }
  /* cuándo empieza el gesto de respuesta de un hombre de la fila `fila` de `filas` (0 = el frente) */
  /* VIVA-5 · CA26: la aclamación del bando que gana (sin moverse del sitio) */
  const ACL = [];
  function aclama(t, bando, o) { ACL.push({ t, bando, T: Object.assign({}, K.aclama, o || {}) }); }
  const tOla = (T, fila, filas) => T.ola0 + (filas - 1 - fila) * T.porFila;

  function paso(hombres, t, dt, ctx = {}) {
    tUlt = t;
    while (ORD.length) { const o = ORD.shift();
      for (const h of hombres) { if (h.bando !== o.bando || !h.vivo || h.huye || h.fuera) continue; const S = est(h), F = h.bloque ? h.bloque.filas : 8;
        S.rea = S.rea.filter(r => r.tipo !== 'orden'); S.rea.push({ tipo: 'orden', t0: o.t + tOla(o.T, h.fila, F), dura: o.T.dura, sube: o.T.pico, T: o.T }); } }
    while (ACL.length) { const o = ACL.shift();
      for (const h of hombres) { if (h.bando !== o.bando || !h.vivo || h.huye || h.fuera) continue; const S = est(h), N = h.bloque ? h.bloque.frente : 8;
        S.rea = S.rea.filter(r => r.tipo !== 'aclama' && r.tipo !== 'orden');
        S.rea.push({ tipo: 'aclama', t0: o.t + o.T.ola * (h.col / Math.max(1, N - 1)) + o.T.tarde * azar(S.s, 51), dura: o.T.dura * (0.9 + 0.2 * azar(S.s, 53)), T: o.T }); } }
    const pos = new Map();
    for (const h of hombres) if (h.vivo && !h.huye && !h.fuera) pos.set(clave(h, h.fila, h.col), h);
    /* las columnas, una vez por cuadro */
    const cols = new Map();
    if (dt > 0) for (const h of hombres) if (h.bloque && h.bloque.cols && !cols.has(h.bloque.id + '|' + h.col)) cols.set(h.bloque.id + '|' + h.col, columna(h.bloque, h.col, dt));
    /* reacciones pendientes: al herido y a sus dos vecinos de fila */
    while (PEND.length) {
      const p = PEND.shift(), h = hombres.find(x => x.id === p.id); if (!h || !h.vivo) continue;
      const S = est(h); if (!S.rea.some(r => r.tipo === 'herido' && Math.abs(r.t0 - p.t) < 0.1)) S.rea.push({ tipo: 'herido', t0: p.t, dura: K.herido.dura, lado: azar(S.s, 41 + S.n++) < 0.5 ? -1 : 1 });
      for (const dc of [-1, 1]) { const v = pos.get(clave(h, h.fila, h.col + dc)); if (!v) continue; const W = est(v); if (W.rea.some(r => r.de === h.id && r.t0 >= p.t - 0.05)) continue;   /* dos golpes seguidos: una vez (pero sí los vecinos nuevos si le relevaron) */
        const ex = h.x - v.x, ez = h.z - v.z, yw = v.yaw || 0, izq = -(ex * Math.cos(yw) + ez * Math.sin(yw));   /* hacia su izquierda (+) o su derecha (−) */
        const tras = K.vecino.tras[0] + (K.vecino.tras[1] - K.vecino.tras[0]) * azar(W.s, 43 + W.n++);
        W.rea.push({ tipo: 'vecino', t0: p.t + tras, dura: K.vecino.dura, lado: izq >= 0 ? 1 : -1, de: h.id }); }
    }
    while (VEC.length) { const p = VEC.shift(), v = hombres.find(x => x.id === p.id); if (!v || !v.vivo || v.huye) continue; const W = est(v); if (W.rea.some(r => r.de === p.de)) continue;
      const ex = p.x - v.x, ez = p.z - v.z, yw = v.yaw || 0, izq = -(ex * Math.cos(yw) + ez * Math.sin(yw));
      W.rea.push({ tipo: 'vecino', t0: p.t + K.vecino.tras[0] + (K.vecino.tras[1] - K.vecino.tras[0]) * azar(W.s, 47 + W.n++), dura: K.vecino.dura, lado: izq >= 0 ? 1 : -1, de: p.de }); }
    for (const h of hombres) {
      if (h.fuera) continue; const S = est(h);
      if (!h.vivo || h.huye) { S.o = { tr: 0, tl: 0, cy: 0, cx: 0, es: 0, pa: 0, pl: 0 }; S.rea.length = 0; S.sig = null; continue; }
      const b = h.bloque, N = b ? b.frente : 8;
      if (S.sig == null) S.sig = t + azar(S.s, 5) * K.gesto.cada[1];
      /* CA14: el gesto propio, por turnos con los vecinos */
      if (dt > 0 && t >= S.sig) {
        let ocupado = false;
        for (const [df, dc] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const v = pos.get(clave(h, h.fila + df, h.col + dc)); if (v) { const W = E.get(v.id); if (W && t - W.g0 < K.gesto.turno) { ocupado = true; break; } } }
        if (ocupado) S.sig = t + K.gesto.espera;
        else { S.g0 = t; S.n++; const r = azar(S.s, 7 + S.n); S.gt = r < 0.45 ? 1 : r < 0.75 ? 2 : 3; S.gl = azar(S.s, 9 + S.n) < 0.5 ? -1 : 1;
          S.ga = K.mira[0] + (K.mira[1] - K.mira[0]) * azar(S.s, 11 + S.n);
          S.sig = t + K.gesto.cada[0] + (K.gesto.cada[1] - K.gesto.cada[0]) * azar(S.s, 13 + S.n); }
      }
      const ug = (t - S.g0) / K.gesto.dura, eg = Math.sin(Math.PI * Math.max(0, Math.min(1, ug))) * (ug < 1 ? 1 : 0);
      let tr = K.aliento.tr * Math.sin(2 * Math.PI * t / K.aliento.T + S.s * 40), tl = 0, cy = 0, cx = 0, es = 0;
      if (S.gt === 1) cy += S.gl * S.ga * eg;
      else if (S.gt === 2) { tr += K.respira.tr * eg; cx += K.respira.cx * eg; }
      else if (S.gt === 3) { es += K.escudo.es * eg; tr += K.escudo.tr * eg; cx += K.escudo.cx * eg; }
      /* CA15: la oleada (objetivo de la base, suavizado) */
      let btr = 0, bcy = 0;
      const C = b && cols.get(b.id + '|' + h.col) || (b && COL.get(b.id + '|' + h.col));
      if (C && C.estado === 'gana') btr = h.fila >= 1 ? K.ola.trGana : K.ola.trGana0;
      else if (C && C.estado === 'pierde') btr = K.ola.trPierde;
      /* crisis: las últimas filas del ala que cede miran atrás y se echan atrás */
      const cri = ctx.crisis && b ? ctx.crisis[h.bando] : null;
      if (cri && ladoCol(h.bando, h.col, N) === cri && h.fila >= b.filas - K.crisis.filas) {
        bcy = (ladoCol(h.bando, h.col, N) === 'izq' ? 1 : -1) * (K.crisis.cy + 0.08 * Math.sin(t * 1.3 + S.s * 9)); btr = Math.min(btr, K.crisis.tr); }
      else if (cri && ladoCol(h.bando, h.col, N) === cri) btr = Math.min(btr, K.crisis.trFrente);   /* VIVA-7: las filas de delante de esa ala, vencidas hacia atrás */
      const kb = dt > 0 ? 1 - Math.exp(-dt * K.suave) : 0; S.btr += (btr - S.btr) * kb; S.bcy += (bcy - S.bcy) * kb;
      tr += S.btr; cy += S.bcy;
      if (S.bcy !== 0 && Math.abs(bcy) > 0) { cy = S.bcy; }   /* mirando atrás, sin gesto de lado encima */
      /* CA12: el golpe */
      S.rea = S.rea.filter(r => t - r.t0 < r.dura);
      let pa = 0, pl = 0;
      for (const r of S.rea.filter(r => r.tipo !== 'herido').concat(S.rea.filter(r => r.tipo === 'herido'))) {   /* VIVA-4: si también es vecino de otro herido, manda su propio golpe (va el último) */
        const u = (t - r.t0) / r.dura; if (u < 0) continue;
        /* la reacción manda sobre el gesto y la oleada (se funde con ellos al entrar y al salir) */
        if (r.tipo === 'herido') { const k = env(u, K.herido.sube / r.dura); tr = tr * (1 - k) + K.herido.tr * k; cx = cx * (1 - k) + K.herido.cx * k; es = es * (1 - k) + K.herido.es * k; tl += K.herido.tl * r.lado * k; cy *= 1 - k;
          cx += K.herido.cabecea * Math.sin(2 * Math.PI * K.herido.nCab * u) * (1 - u) * k;   /* el yelmo cabecea */
          pa = Math.max(pa, K.herido.paso * env(u, K.herido.pasoSube / r.dura)); }
        else if (r.tipo === 'aclama') { const k = Math.pow(Math.sin(Math.PI * r.T.alzadas * u), 2) * Math.min(1, u * 8, (1 - u) * 8); es += r.T.es * k; tr += r.T.tr * k; cx += r.T.cx * k; }   /* dos alzadas: arriba, abajo, arriba */
        else if (r.tipo === 'orden') { const k = env(u, r.sube / r.dura); es += r.T.es * k; tr += r.T.tr * k; cx += r.T.cx * k; }   /* VIVA-4: la respuesta a la orden */
        else { const k = env(u, K.vecino.sube / r.dura); tr = tr * (1 - k) + K.vecino.tr * k; cx = cx * (1 - k) + K.vecino.cx * k; cy = cy * (1 - k) + K.vecino.cy * r.lado * k;
          const ap = -r.lado * K.vecino.aparta * k; if (Math.abs(ap) > Math.abs(pl)) pl = ap; }   /* se aparta de él */
      }
      S.o = { tr, tl, cy, cx, es, pa, pl };
    }
  }
  const CERO = { tr: 0, tl: 0, cy: 0, cx: 0, es: 0, pa: 0, pl: 0 };
  return {
    K, evento, paso, orden, aclama, tOla,
    de: id => { const S = E.get(id); return S ? S.o : CERO; },
    /* para las pruebas: cuándo empezó su último gesto, sus reacciones y el estado de su columna */
    info: id => { const S = E.get(id); return S ? { g0: S.g0, rea: S.rea.map(r => ({ tipo: r.tipo, t0: r.t0, de: r.de, dura: r.dura })) } : null; },
    columna: (b, c) => COL.get(b.id + '|' + c) || null,
    limpia: () => { E.clear(); COL.clear(); PEND.length = 0; ORD.length = 0; ACL.length = 0; }
  };
}
export const GRADO = G;
