/* AQVILA · LA LUCHA EN PAREJA (usuario, 22/12: «Sí, primero la lucha»; antes, 10/12: «parece que se empujan, no están luchando»).
   Sustituye en la batalla a js/gfx/lucha.js, que se queda para el duelo con botones (?duelo=botones) y para comparar (?lucha=1).
   En qué se diferencia:
   · parejas de verdad: tú eres mi rival y yo el tuyo; a quien le sobra enemigo delante, ayuda a un compañero por el costado;
   · un ataque es cosa de dos: al empezar ya se sabe si el otro lo para, lo aparta, da un paso atrás, lo encaja o cae, y su
     movimiento sale a tiempo para encontrarse con el arma en el mismo instante. Quien para, muchas veces contesta;
   · el arma llega: cada golpe sabe su alcance (golpes.js, clip.alcance) y el que ataca se acerca justo lo que falta;
   · 24/12 (Ale, un 0: «se tocan y se mueren, no hay animación de intercambio de golpes»): cada hombre tiene su vida. Se pelea por ASALTOS: varios
     golpes seguidos de uno y otro, y luego se separan y se miden. El golpe que entra hiere (sangra, baja la guardia, va más lento) y solo cae quien
     ya lleva HERIDAS heridas y ha peleado. El simulador (js/simulador.js) sigue diciendo CUÁNTOS caen: si debe bajas, se hiere más; no se muere de un toque;
   · nadie resbala: para acercarse o tomar el sitio de un caído, se anda.
   Solo es aspecto. Lógica pura: no toca la pantalla. Distancias en metros del soldado; «talla» y cfg.escala las pasan al campo.
   Por figura deja f.ox/f.oz (dónde está respecto a su sitio), f.yawD (hacia dónde mira) y f.lx (lo que se echa adelante). */
const RADIO = 6, SUELTA = 8.5;                    /* hasta dónde busca rival, y desde dónde lo deja */
const VEL = 1.15, PRISA = 2.6;                    /* m/s en guardia, y para tomar un sitio lejano */
const HERIDAS = 2, CAMBIOS = 5;                    /* heridas que aguanta un hombre, y golpes que cruza la pareja como mínimo antes de una muerte */
const CLAVA = 0.2;                                /* s que el arma se queda dentro del que cae: se ve quién ha sido */
const ESCUDO = { muere1: [0.91, -0.64], muere2: [0.99, 0.13], muere3: [0.79, 0.44], muere_r1: [0.99, 0.13], muere_r2: [0.91, -0.51] };   /* dónde queda el escudo de cada caído: dejaE en golpes.js */
const RE = 0.8, PE = 9, GANA = 0.35, CORRE = 0.45, PASILLO = 1.15, CEDE = 1.35;   /* en tallas: lo que una pareja se adelanta al correrse y a qué paso (por s) si está a golpes; el sitio que guarda a cada lado; y el que deja la fila de atrás a los suyos */
const lim = (v, a, b) => v < a ? a : v > b ? b : v, sv = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const giro = d => { while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

/* los ataques de cada arma: [movimiento, por dónde va, peso]. Los que dan un paso, para quien tiene el arma corta */
const ATAQUES = {
  espada: [['estoca_alta', 'alto', 2], ['estoca_baja', 'bajo', 3], ['tajo', 'alto', 2], ['reves', 'alto', 1.6], ['corte_pierna', 'pierna', 1.6], ['descarga', 'arriba', 2], ['escudazo', 'escudo', 0.7]],
  espada_paso: [['entra_alta', 'alto', 3], ['entra_baja', 'bajo', 3], ['descarga', 'arriba', 2], ['embiste', 'escudo', 0.7], ['escudazo', 'escudo', 0.5]],
  pica: [['pica_baja', 'bajo', 3], ['pica_alta', 'alto', 2.4]],
  lanza: [['estoca_alta', 'alto', 3], ['estoca_baja', 'bajo', 2.4], ['doble', 'alto', 1.4], ['garganta', 'alto', 1], ['lanza_pierna', 'pierna', 1.6], ['descarga', 'arriba', 2], ['lanza_corta', 'arriba', 3], ['embiste', 'escudo', 0.3], ['escudazo', 'escudo', 0.4]],
};
/* los que matan, y cómo se cae de cada uno. Solo los que entran sin cruzar el escudo del que cae: la descarga y la estocada con paso (abajo) lo atravesaban al caer él, y el golpe doble de lanza, al herir (contado el 25/12) */
const MATAN = {
  espada: [['garganta', 'alto', 2], ['estoca_baja', 'bajo', 2], ['tajo', 'cabeza', 1.5], ['entra_alta', 'alto', 2]],
  espada_paso: [['entra_alta', 'alto', 1]],
  pica: [['pica_baja', 'bajo', 2], ['pica_alta', 'alto', 2]],
  lanza: [['garganta', 'alto', 4], ['estoca_alta', 'alto', 2.5]],
};
const CAE = { alto: ['muere1', 'muere3', 'muere1'], bajo: ['muere2', 'muere2', 'muere1'], cabeza: ['muere3', 'muere1', 'muere3'] };
/* en qué segundo de cada respuesta está el escudo (o el cuerpo) listo para recibir */
const LISTO = { para_arriba: 0.2, desvia: 0.16, para_alta: 0.13, para_baja: 0.13, aparta: 0.15, aguanta: 0.17, esquiva: 0.24, encaja: 0, tambalea: 0 };
/* dónde hiere el arma lo dice la altura a la que llega la punta: [desde qué altura, bit de la mancha de sangre (js/gfx/soldado.js), cómo lo acusa, por dónde
   se le abre antes el escudo]. Así la sangre sale donde toca, y ninguna herida entra a través del escudo */
const HERIDA = [[1.4, 8, 'herido_cara', 'abre_abajo'], [1.12, 2, 'herido_brazo', 'abre_abajo'], [0.72, 4, 'herido_vientre', 'abre'], [-9, 1, 'herido_pierna', 'abre_arriba']];
const heridaA = (y, k) => k === 'descarga' && y > 1.2 ? HERIDA[1] : HERIDA.find(h => y >= h[0]),   /* el tajo de arriba abajo, al hombro */
  ABRE = 0.26;   /* s antes del golpe en que empieza a abrírsele el escudo */

/* cfg: { talla, escala(f) → tamaño de la figura en el campo, clip(f, nombre) → { dur, llega, alcance } o null, lanza(f) → lleva lanza,
          pica(f) → lleva la sarisa a dos manos y va en falange; debe(f) → cuántos de los suyos tienen que caer aún, mata(f, quién, cómo) → true si cae } */
export function crearParejas(cfg) {
  const T = cfg.talla || 1; let tPar = -1, tAnt = null, filas = [[], []]; const reserva = new Map(), cuenta = { golpes: 0, paran: 0, entran: 0, caen: 0, contras: 0 };
  const azar = f => { f.az = (((f.az == null ? f.idx * 7919 + 13 : f.az) * 9301 + 49297) % 233280); return f.az / 233280; };
  const escoge = (f, L) => { const V = L.filter(a => cfg.clip(f, a[0])); if (!V.length) return null; let s = 0; for (const a of V) s += a[0] === f.du.ultimo ? a[2] * 0.25 : a[2]; let r = azar(f) * s; for (const a of V) { r -= a[0] === f.du.ultimo ? a[2] * 0.25 : a[2]; if (r <= 0) return a; } return V[V.length - 1]; };
  const herido = f => (f.nh || 0) > 0;
  const nuevo = f => (f.du = { st: 'guardia', t0: 0, dur: 0, rival: null, seg: false, espera: 0, mv: null, at: null, x: f.x + (f.ox || 0) + (f.fx || 0), z: f.z + (f.oz || 0) + (f.fz || 0), v: 0, pie: azar(f), yaw: null, cede: 0, gu: esPica(f) ? 'pica_guardia' : azar(f) < 0.4 ? 'guardia2' : 'guardia', dentro: 0, dados: 0, par: null });
  const esPica = f => !!(cfg.pica && cfg.pica(f)), contraPica = (f, g) => esPica(g) && !esPica(f);
  const vivo = f => f.est === 0 && f.lucha, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const libre = (f, Tv) => !f.du.mv || Tv >= f.du.mv.fin;
  /* a qué distancia se miden: la de la espada; si uno lleva lanza, la suya */
  const punta = p => { const c = cfg.clip(p, 'pica_baja'); return c && c.alcance ? (c.alcance[2] + 0.5) * cfg.escala(p) : 4.2 * T; };   /* contra la pica se está donde ella llega a fondo; para herir al que la lleva hay que meterse entre las astas (Livio 44.41, Pidna) */
  const mide = (a, b) => (esPica(a) && !b.du.dentro) || (esPica(b) && !a.du.dentro) ? punta(esPica(a) ? a : b) : ((cfg.lanza(a) || cfg.lanza(b)) && !(a.du.par && a.du.par === b.du.par && a.du.par.cerca) ? 2.3 : 1.8) * T;

  function emparejar(figs, Tv) {
    const L = [[], []], en2 = new Map();
    for (const f of figs) { if (!vivo(f)) { if (f.du) { f.du.rival = null; f.du.seg = false; } continue; } if (!f.du || f.du.x == null) nuevo(f); L[f.lado ? 1 : 0].push(f); }
    filas = L; const hayPica = L.map(l => { const p = l.find(esPica); return p ? punta(p) + 3.6 * T : 0; }), mas = Math.max(...hayPica), S2 = Math.max(SUELTA * T, mas && mas + 2.5 * T);   /* con picas de por medio se lucha desde más lejos */
    for (const l of L) for (const f of l) { const d = f.du, g = d.rival; if (!g) continue; if (!vivo(g) || dist(d, g.du || g) > (d.seg && d.ancho ? 1.6 * S2 : S2) || (!d.seg && g.du.rival !== f)) { d.rival = null; d.seg = false; } }
    /* libres con libres, los más cercanos primero; el que ayudaba también cuenta como libre si aparece uno para él */
    const A = L[0].filter(f => !f.du.rival || f.du.seg), B = L[1].filter(f => !f.du.rival || f.du.seg), P = [], R = Math.max(RADIO * T, mas);
    for (const a of A) for (const b of B) { const q = dist(a.du, b.du); if (q < R) P.push([q, a, b]); }
    P.sort((p, q) => p[0] - q[0]); const ya = new Set();
    for (const [, a, b] of P) { if (ya.has(a) || ya.has(b)) continue; ya.add(a); ya.add(b); for (const [f, g] of [[a, b], [b, a]]) { if (f === a) a.du.par = b.du.par = { n: 0, quedan: 4 + Math.floor(3 * azar(a)), ult: '' }; f.du.rival = g; f.du.seg = false; f.du.espera = Math.max(f.du.espera, Tv + 0.15 + 0.7 * azar(f)); } }
    /* los que sobran ayudan: uno por pareja como mucho */
    for (const l of L) for (const f of l) { f.du.otro = null; if (f.du.seg && f.du.rival) en2.set(f.du.rival, f); }
    for (const k of [0, 1]) for (const f of L[k]) { if (f.du.rival) continue; let m = null, dm = R * 1.25; for (const g of L[1 - k]) { if (en2.has(g) || !g.du.rival) continue; const q = dist(f.du, g.du); if (q < dm) { dm = q; m = g; } } if (m) { f.du.rival = m; f.du.seg = true; f.du.ancho = 0; f.du.espera = Tv + 0.4 + 0.6 * azar(f); en2.set(m, f); } }
    /* contra la falange, el frente romano es más ancho: a los de los extremos no les toca nadie. Envuelven: van a por el hombre del borde, hasta tres para cada uno */
    if (mas) { const n3 = new Map(); for (const l of L) for (const f of l) if (f.du.seg && f.du.ancho) n3.set(f.du.rival, (n3.get(f.du.rival) || 0) + 1);
      for (const k of [0, 1]) for (const f of L[k]) { if (f.du.rival || esPica(f)) continue; let m = null, dm = R * 1.9; for (const g of L[1 - k]) { if (!esPica(g) || (n3.get(g) || 0) > 1) continue; const q = dist(f.du, g.du) + (n3.get(g) || 0) * T; if (q < dm) { dm = q; m = g; } }
        if (m) { f.du.rival = m; f.du.seg = true; f.du.ancho = 1; f.du.espera = Tv + 0.6 + 0.8 * azar(f); n3.set(m, (n3.get(m) || 0) + 1); } } }
    /* al que le sobra enemigo delante y no tiene a quién, le sale al paso uno de la segunda fila de enfrente; cuando acaba, vuelve a su sitio. Así nadie se queda mirando */
    for (const l of L) for (const f of l) if (f.sale && !f.du.rival) { f.sale = 0; f.lucha = false; }
    for (const k of [0, 1]) for (const f of L[k]) { const d = f.du; if ((d.rival && !d.seg) || esPica(f) || !f.lucha || f.sale) { d.solo = 0; continue; } if (!d.solo) d.solo = Tv; if (Tv - d.solo < 0.5) continue;
      let m = null, dm = 5.5 * T; for (const h of figs) { if (h.est !== 0 || h.lado === f.lado || !h.apoya || h.lucha || h.fila !== 1 || h.aguanta || esPica(h) || h.forma === 'testudo' || h.forma === 'falange') continue; const q = Math.hypot(h.x + (h.ox || 0) - d.x, h.z + (h.oz || 0) - d.z); if (q < dm) { dm = q; m = h; } }
      if (m) { nuevo(m); m.sale = 1; m.lucha = true; d.rival = m; m.du.rival = f; d.seg = m.du.seg = false; d.solo = 0; d.par = m.du.par = { n: 0, quedan: 4 + Math.floor(3 * azar(f)), ult: '' }; m.du.espera = d.espera = Tv + 0.6 + 0.5 * azar(f); } }
    for (const [g, f] of en2) g.du.otro = f;      /* el que tiene dos encima sabe quién es el segundo */
  }

  /* pone a f a hacer un movimiento desde su segundo «de» */
  function haz(f, k, Tv, vel = 1, de = 0, st = 'guardia', hasta = 1) { const c = cfg.clip(f, k); if (!c) return null; const d = f.du; d.mv = { k, t0: Tv - de / vel, vel, dur: c.dur, fin: Tv + (c.dur * hasta - de) / vel, st }; d.st = st; d.t0 = Tv; d.dur = c.dur / vel; return d.mv; }
  const pendiente = g => cfg.debe(g) - (reserva.get(g.m) || 0);
  /* ¿puede caer ya? Tiene que estar herido, haber peleado y que se haya visto la pelea. Con mucha deuda atrasada basta una herida */
  let ahora = 0;
  const maduro = (f, g) => { if (ahora - (g.du.tHer ?? -9) < 1.7) return false; const p = f.du.rival === g && g.du.rival === f ? f.du.par : null, prisa = cfg.apura && cfg.apura(g); return (g.nh || 0) >= (prisa ? 1 : esPica(g) ? 1 : HERIDAS) && (esPica(f) || esPica(g) || (g.du.dados >= (prisa ? 1 : 2) && (!p || p.n >= (prisa ? 3 : CAMBIOS)))); };
  const puede = (f, g) => (g.du.guarda ? cfg.debe(g) : pendiente(g)) > 0 && maduro(f, g);
  /* al que van a hacer caer de rodillas se le guarda su baja desde el empujón: si otro la gasta mientras tanto, se queda ahí abierto y nadie lo remata */
  const libera = g => { if (g.du && g.du.guarda) { g.du.guarda = 0; reserva.set(g.m, Math.max(0, (reserva.get(g.m) || 0) - 1)); } };

  /* cómo cayó el último de por aquí: dos caídas seguidas en el mismo sitio no se repiten */
  const ultimaCaida = d => { let m = null; for (const b of caidos) if (Math.hypot(b.x - d.x, b.z - d.z) < 5 * T && (!m || b.t0 > m.t0)) m = b; return m && m.k; };
  /* f ataca a g. contra: contesta a un golpe que acaba de parar. Devuelve true si empieza */
  function ataca(f, g, Tv, contra) {
    const d = f.du, corta = !cfg.lanza(f), paso = corta && (cfg.lanza(g) || dist(d, g.du) > 2.12 * T), arma = esPica(f) ? 'pica' : corta ? (paso ? 'espada_paso' : 'espada') : 'lanza';
    const listo = puede(f, g), suelo = g.du.rodilla > Tv, aPie = !esPica(f) && !esPica(g) && !!cfg.clip(g, 'tropieza') && !!cfg.clip(f, 'remate'), dePie = g.du.guarda ? false : d.modo ? d.modo === 'rodilla' : azar(g) < 0.4, prepara = listo && aPie && !suelo && !dePie, mata = listo && !prepara, par = d.rival === g && g.du.rival === f ? d.par : null, hueco = (dist(d, g.du) - 0.5 * (g.lx || 0)) / cfg.escala(f);
    /* solo lo que cabe en el sitio que hay: ni un escudazo desde lejos, ni un lanzazo con el otro ya encima (el asta le atravesaría el escudo) */
    const cabe = a => { const c = cfg.clip(f, a[0]); if (!c || !c.alcance) return true; if (a[1] === 'escudo') { const x = hueco - c.alcance[2] - 0.72; return x < 0.55 && x > -0.15; }   /* el empujón necesita sitio: si no, el cuerpo tendría que echarse atrás a la vez que empuja, y no se ve nada (examen del 25/12) */
      const x = hueco - c.alcance[2] - (mata ? 0.02 : 0.45); return x < 0.62 && (mata || prepara || x > -0.42); };
    const L0 = mata && suelo ? [['remate', 'cabeza', 1]] : mata ? MATAN[arma] : prepara ? [['embiste', 'escudo', 2], ['escudazo', 'escudo', 1]].filter(cabe) : ATAQUES[arma].filter(cabe), hist = d.hist || (d.hist = []);
    /* con un vecino metido en el pasillo, nada de tirarse a fondo ni de empujar con el escudo: se pega desde el sitio */
    if (par && par.hw > 0.2 && !mata && !prepara) { const L = L0.filter(a => a[1] !== 'escudo' && !/^entra_/.test(a[0])); if (L.length) L0.splice(0, L0.length, ...L); }
    if (suelo && !mata) return false;      /* al que está en el suelo, o se le remata o se le deja levantar */
    let a = escoge(f, L0.filter(a => !hist.includes(a[0]))) || escoge(f, L0) || (prepara ? escoge(f, ATAQUES[arma].filter(cabe)) : null); if (!a) return false;
    let c = cfg.clip(f, a[0]); const pend = pendiente(g), grave = (g.nh || 0) >= HERIDAS;
    /* lo que puede entrar: nunca el primer golpe del asalto; más si el simulador debe bajas; al que ya está para caer, no se le hiere más: se defiende como puede */
    const entraP = mata || grave || Tv - (g.du.tHer ?? -9) < 1.7 || (par && par.n < 2) || a[1] === 'escudo' || a[0] === 'doble' || !c.alcance ? 0 : (esPica(f) || esPica(g) ? 0.3 : 0.27) + Math.min(0.4, 0.18 * Math.max(0, pend)) + (herido(g) ? 0.06 : 0), entra = azar(g) < entraP;
    /* ninguna herida repetida: ni al mismo hombre en el mismo sitio, ni la que este acaba de hacer a otro. Si toca, se cambia de golpe */
    if (entra && !esPica(f)) { const bit = a => { const q = cfg.clip(f, a[0]); return q && q.alcance && a[1] !== 'escudo' && a[0] !== 'doble' ? heridaA(q.alcance[1], a[0])[1] : 0; }, ya = g.her || 0, otra = L => L.filter(a => { const b = bit(a); return b && !(b & ya) && b !== d.uh; });
      if ((bit(a) & ya) || bit(a) === d.uh) { const b = escoge(f, otra(L0)) || escoge(f, L0.filter(a => bit(a) && !(bit(a) & ya))); if (b) { a = b; c = cfg.clip(f, a[0]); } } }
    const vel = (contra ? 1.1 : 0.94 + 0.14 * azar(f)) * (herido(f) ? 0.84 : 1); if (!c.llega) return false;
    d.ultimo = a[0]; hist.push(a[0]); if (hist.length > 2) hist.shift(); haz(f, a[0], Tv, vel, contra ? 0.1 : 0, 'arma'); const tL = Tv + (c.llega - (contra ? 0.1 : 0)) / vel;
    let r = azar(g), res, h = null;
    let cae = null; if (mata) { const L1 = CAE[a[1]] || CAE.alto, vis = ultimaCaida(d), L2 = L1.filter(k => k !== d.uc && k !== vis), L = L2.length ? L2 : L1; if (aPie) d.modo = suelo ? 'rodilla' : 'pie'; if (suelo) cuenta.remates = (cuenta.remates || 0) + 1; cae = suelo ? (azar(f) < 0.5 ? 'muere_r1' : 'muere_r2') : L[Math.floor(azar(f) * L.length)]; if (suelo && cae === (vis && /^muere_r/.test(vis) ? vis : d.uc)) cae = cae === 'muere_r1' ? 'muere_r2' : 'muere_r1'; d.uc = cae; res = 'cae'; libera(g); reserva.set(g.m, (reserva.get(g.m) || 0) + 1); }
    else if (prepara && a[1] === 'escudo') { res = 'tropieza'; if (!g.du.guarda) reserva.set(g.m, (reserva.get(g.m) || 0) + 1); g.du.guarda = tL + 0.3; }
    else if (entra) { res = 'hiere'; h = heridaA(c.alcance[1], a[0]); d.uh = h[1]; if (!cfg.clip(g, h[2])) h = [h[0], h[1], 'encaja', '']; }
    else if (esPica(g)) res = 'aguanta';
    else if (a[1] === 'escudo') res = r < (grave ? 0.85 : 0.65) ? 'tambalea' : 'aguanta';
    else if (a[1] === 'arriba') res = r < 0.72 ? 'para_arriba' : 'esquiva';
    else if (a[1] === 'pierna') res = r < 0.6 ? 'para_baja' : 'esquiva';
    else res = r < 0.34 ? (a[1] === 'bajo' ? 'para_baja' : 'para_alta') : r < 0.54 ? 'aparta' : r < 0.72 ? 'desvia' : r < 0.86 ? 'esquiva' : 'aguanta';
    if (LISTO[res] > 0 && !cfg.clip(g, res)) res = 'aguanta';
    if (par) { par.racha = par.de === f.idx ? (par.racha || 0) + 1 : 1; par.de = f.idx; par.n++; par.quedan--; par.ult = a[0]; } d.dados++;
    /* lo que le falta al arma para llegar: al escudo si lo para; al cuerpo si entra */
    const E = cfg.escala(f), es = cfg.clip(g, LISTO[res] > 0 ? res : g.du.gu), fondo = res === 'cae' ? -0.02 : res === 'hiere' ? 0.04 : res === 'esquiva' ? 0.4 : es && es.frente ? es.frente + (res === 'para_arriba' ? 0.08 : 0) + (a[1] === 'escudo' ? 0.18 : 0) : 0.5;   /* escudo contra escudo: chocan las caras, no se meten uno en otro */
    d.at = { g, cae, h, por: a[1], k: a[0], tL, t0: Tv, vel, fin: d.mv.fin, res, hecho: false, meta: fondo, alc: c.alcance[2], y: c.alcance[1], x: 0, E };
    g.du.viene = d.at; d.tAt = Tv; cuenta.golpes++; if (contra) cuenta.contras++;
    return true;
  }

  function llega(f, at, Tv) {
    const g = at.g, d = f.du; at.hecho = true; d.st = 'recupera';
    if (at.res === 'cae') { reserva.set(g.m, Math.max(0, (reserva.get(g.m) || 0) - 1)); at.soltada = true;
      if (g.est === 0 && cfg.debe(g) > 0) { const k = at.cae; asienta(g); if (cfg.mata(g, f, cfg.clip(g, k) ? k : null)) { cuenta.caen++; cuenta.entran++; if (d.mv) { d.mv.clava = Tv; d.mv.cl = CLAVA; d.mv.fin += CLAVA; at.fin += CLAVA; } g.du.mv = null; d.espera = at.fin + 0.2 + 0.5 * azar(f); return; } }
      at.res = 'aguanta'; }
    if (g.est !== 0 || !g.du) return; const par = d.rival === g && g.du.rival === f ? d.par : null, G = g.du;
    if (cfg.choca && at.res !== 'esquiva' && at.res !== 'hiere' && at.res !== 'encaja') cfg.choca(f, g, at.res, at.por);   /* donde el arma da en el escudo o en el hierro: polvo, astillas o chispas */
    /* el golpe se nota: el arma se para un instante donde da */
    const frena = at.res === 'hiere' ? 0.12 : at.res === 'esquiva' ? 0 : 0.06; if (frena && d.mv) { d.mv.clava = Tv; d.mv.cl = frena; d.mv.fin += frena; at.fin += frena; }
    const separa = q => { if (!par) return; par.cerca = 0; par.quedan = 3 + Math.floor(4 * azar(f)); d.contra = G.contra = 0; d.cede += q * T; G.cede += q * T; const w = Tv + 0.5 + 0.6 * azar(g); d.espera = Math.max(d.espera, w); G.espera = Math.max(G.espera, w + 0.5 * (azar(g) - 0.3)); };
    if (at.res === 'hiere') {
      cuenta.entran++; cuenta.heridas = (cuenta.heridas || 0) + 1; G.tHer = Tv; if (G.at && !G.at.hecho) suelta(g); G.at = null;
      g.nh = (g.nh || 0) + 1; g.her = (g.her || 0) | at.h[1]; if (cfg.hiere) cfg.hiere(g, f, at.h[1], at.y);
      haz(g, at.h[2], Tv, 1, 0, 'herido'); G.cede += 0.5 * T; G.contra = 0; G.espera = Math.max(G.espera, G.mv ? G.mv.fin : 0);
      if (!esPica(f) && !esPica(g)) { separa(0); G.espera += 0.5;   /* la herida pesa: se encoge, cede terreno y tarda en volver */
        if (azar(f) < 0.7) d.contra = Tv + 0.6 + 0.3 * azar(f); }   /* y el otro no espera: aprieta mientras se rehace (ese golpe no vuelve a herir: lo para como puede) */
    } else if (at.res === 'tropieza') { cuenta.entran++; if (G.at && !G.at.hecho) suelta(g); G.at = null; haz(g, 'tropieza', Tv, 1, 0, 'tambalea'); G.cede += 0.15 * T; G.contra = 0; G.rodilla = Tv + 1.5; G.espera = G.mv.fin + 0.2; d.contra = Tv + 0.5; cuenta.rodillas = (cuenta.rodillas || 0) + 1; if (G.guarda) G.guarda = Tv + 1.6;
    } else if (at.res === 'tambalea') { cuenta.entran++; if (G.at && !G.at.hecho) suelta(g); G.at = null; haz(g, 'tambalea', Tv, 0.95, 0, 'tambalea'); G.cede += 0.3 * T; G.contra = 0; G.espera = Math.max(G.espera, G.mv ? G.mv.fin : 0); if (azar(f) < 0.75) d.contra = Tv + 0.34; }
    else { cuenta.paran++; if (par && cfg.lanza(f) !== cfg.lanza(g)) { if (!cfg.lanza(f) && !par.cerca && at.res !== 'esquiva' && azar(f) < 0.3) par.cerca = Tv + 2 + azar(f); }   /* el de la espada se ha metido por dentro de la lanza: un rato se pelea cuerpo a cuerpo */ if (at.res === 'aguanta' || at.res === 'para_arriba') G.cede += 0.1 * T;
      if (contraPica(g, f)) { if (G.rival === f && !G.dentro && at.res !== 'esquiva' && azar(g) < 0.5) entra(g, Tv); }   /* apartada la pica, se mete por dentro */
      else if (!esPica(f) && !esPica(g)) {
        /* el asalto: contesta el que ha parado, o insiste el que pega; al acabarse, se separan y se miden */
        if (par && par.quedan <= 0 && !puede(f, g) && !puede(g, f)) separa(0.2);
        else if (G.rival === f && azar(g) < (at.res === 'aguanta' ? 0.45 : herido(g) ? 0.62 : 0.82)) G.contra = Tv + (at.res === 'esquiva' ? 0.4 : at.res === 'para_arriba' ? 0.3 : 0.18) + (cfg.lanza(f) ? 0.16 : 0);   /* la lanza tarda más en volver: antes no se entra, que se ensartaría */
        else if (par && azar(f) < 0.8) d.contra = Tv + 0.36;
      } }
    g.du.viene = null;
  }
  /* se mete entre las picas: un par de golpes y fuera */
  function entra(f, Tv) { f.du.dentro = Tv + 2.2 + 1.6 * azar(f); f.du.espera = Tv + 0.3; f.du.contra = 0; }
  /* deja a medias su ataque (le han dado antes, o ya no hay a quién) */
  function suelta(f) { const at = f.du.at; if (at && at.res === 'cae' && !at.hecho && !at.soltada) { at.soltada = true; reserva.set(at.g.m, Math.max(0, (reserva.get(at.g.m) || 0) - 1)); } f.du.at = null; f.du.mv = null; }
  /* el que cae se queda donde estaba luchando */
  function asienta(f) { const d = f.du; suelta(f); const s = Math.sin(d.yaw == null ? f.yaw : d.yaw), c = Math.cos(d.yaw == null ? f.yaw : d.yaw); f.x = d.x + s * (f.lx || 0) - (f.fx || 0); f.z = d.z + c * (f.lx || 0) - (f.fz || 0); f.yaw = d.yaw == null ? f.yaw : d.yaw; f.ox = f.oz = 0; f.lx = 0; f.yawD = null; }

  /* los cuerpos de los caídos: nadie pelea con los pies metidos en uno. Cada pareja se corre a un lado lo justo; pasar por encima un instante sí vale.
     Cada cuerpo son cuatro puntos en el suelo, y otro el escudo, según hacia dónde cae: de bruces, de espaldas o de costado */
  let caidos = [], tCai = -1;
  function apunta(figs, Tv) {
    if (tCai >= 0 && Tv - tCai < 0.2 && Tv >= tCai) return; tCai = Tv; caidos = [];
    for (const f of figs) if (f.est === 1) { const s = Math.sin(f.yaw), c = Math.cos(f.yaw), k = f.cae || 'muere1', L = k === 'muere3' ? [[0.1, 0], [-0.4, -0.1], [-0.85, -0.1], [-1.3, 0]] : k === 'muere2' || k === 'muere_r1' ? [[0, -0.6], [0, 0], [0, 0.55], [0, 1.1]] : [[0, 0.35], [0, -0.3], [0, -0.85], [0, -1.4]]; if (!esPica(f)) L.push([...(ESCUDO[k] || ESCUDO.muere1), 1]);   /* y el escudo, que cae a su izquierda */ const X = f.x + (f.fx || 0), Z = f.z + (f.fz || 0); caidos.push({ x: X, z: Z, k, t0: f.t0 || 0, p: L.map(([a, b, e]) => [X + (c * a + s * b) * T, Z + (c * b - s * a) * T, e]) }); }
  }
  function aparta(f, g, D, cx, cz, ux, uz, par, Tv) {   /* cuánto se corre la pareja hacia (uz, -ux); en par.esv, cuánto avanza */
    if (par.tE && Tv - par.tE < 0.3 && Tv >= par.tE) return par.esq; par.tE = Tv;
    const cerca = caidos.filter(b => Math.hypot(b.x - cx, b.z - cz) < 3.6 * T); if (!cerca.length) { par.esv = 0; return (par.esq = 0); }
    const otros = filas[0].concat(filas[1]).filter(h => h !== f && h !== g && h.du && h.est === 0 && Math.hypot(h.du.x - cx, h.du.z - cz) < 3.6 * T); let mejor = 0, mv = 0, mc = 1e9, ma = null; const x0 = cx, z0 = cz, hx = (f.du.x + g.du.x) / 2, hz = (f.du.z + g.du.z) / 2, e0 = Math.round((par.esq || 0) / (0.1 * T)), v0 = par.esv || 0;
    for (const v of [0, -0.35, 0.35, -0.7, 0.7, -1.05, 1.05]) for (let i = -16; i <= 16; i++) { const e = i * 0.1 * T; cx = x0 + ux * v * T; cz = z0 + uz * v * T; let c = Math.abs(e) * 0.5 + Math.abs(v) * 0.4 + 0.9 * Math.hypot(cx + uz * e - hx, cz - ux * e - hz) / T;
      for (const l of [-1, 1]) for (const a of [0.3, -0.05, -0.45]) { const x = cx + ux * (l * D / 2 - l * a * T) + uz * e, z = cz + uz * (l * D / 2 - l * a * T) - ux * e; for (const b of cerca) for (const q of b.p) c += Math.max(0, (q[2] ? RE : 0.85) - Math.hypot(q[0] - x, q[1] - z) / T) * (q[2] ? PE : 12); }
      for (const l of [-1, 1]) { const x = cx + ux * l * D / 2 + uz * e, z = cz + uz * l * D / 2 - ux * e; for (const h of otros) c += Math.max(0, 0.9 - Math.hypot(h.du.x - x, h.du.z - z) / T) * 2; }
      if (i === e0 && v === v0) ma = c; if (c < mc) { mc = c; mejor = e; mv = v; } }
    if (ma != null && ma - mc < 3) return (par.esq = par.esq || 0);   /* si donde están vale casi igual, no se mueven: cambiar de idea cada poco los tenía andando sin pegar */
    par.esv = mv; return (par.esq = mejor);
  }

  /* cada pareja necesita su pasillo: del uno al otro no cabe nadie más. Si un tercero está metido ahí, las dos parejas se abren, cada una la mitad.
     Sin esto, quien se tiraba a fondo acababa dentro del vecino (examen del 25/12: le pasaba a uno de cada cuatro golpes) */
  function pasillos(dt) {
    const P = []; for (const f of filas[0]) { const d = f.du, g = d && d.rival; if (g && !d.seg && g.du && g.du.rival === f && d.par && d.par === g.du.par && !esPica(f) && !esPica(g)) P.push([f, g, d.par]); }
    for (const [, , p] of P) { p.hx = 0; p.hz = 0; }
    for (const l of filas) for (const h of l) if (h.du) h.du.cor = 0;
    const V = filas[0].concat(filas[1]).filter(h => h.est === 0 && h.lucha && h.du && !esPica(h));
    for (const [f, g, p] of P) { const a = f.du, b = g.du, vx = b.x - a.x, vz = b.z - a.z, L2 = vx * vx + vz * vz || 1;
      for (const h of V) { if (h === f || h === g || h.du.rival === f || h.du.rival === g) continue; const e = h.du, u = lim(((e.x - a.x) * vx + (e.z - a.z) * vz) / L2, 0, 1); let ex = a.x + vx * u - e.x, ez = a.z + vz * u - e.z, w = Math.hypot(ex, ez); if (w >= PASILLO * T) continue;
        if (w < 0.05 * T) { const l = Math.sqrt(L2), s = f.idx < h.idx ? 1 : -1; ex = vz / l * s; ez = -vx / l * s; w = 1; }
        const k = (PASILLO * T - Math.min(w, PASILLO * T)) / w; p.hx += ex * k; p.hz += ez * k; const q = e.par; if (q && q !== p && q.hx != null && !e.seg) { q.hx -= ex * k; q.hz -= ez * k; } } }
    for (const [f, g, p] of P) { const w = Math.hypot(p.hx, p.hz), c = Math.exp(-dt * 0.4); p.hw = w / T; p.sx = (p.sx || 0) * c; p.sz = (p.sz || 0) * c; if (w < 0.05 * T) continue;
      /* aunque estén a golpes, los dos se van corriendo a la vez hacia el hueco: entre ellos no cambia la distancia */
      if (w > 0.1 * T) { let hx = p.hx / w, hz = p.hz / w; const suelto = libre(f, ahora) && libre(g, ahora), v = (suelto ? 0.9 : CORRE) * T, s = Math.min(w * 0.5, v * dt);
        for (const e of [f.du, g.du]) for (const b of caidos) { if (Math.abs(b.x - e.x) + Math.abs(b.z - e.z) > 4 * T) continue; for (const q of b.p) { const x = q[0] - e.x, z = q[1] - e.z, l = Math.hypot(x, z); if (l > 0.85 * T || l < 0.01) continue; const a = (hx * x + hz * z) / l; if (a > 0) { hx -= x / l * a; hz -= z / l * a; } } }   /* hacia un caído, no */
        for (const h of [f, g]) { const e = h.du; e.x += hx * s; e.z += hz * s; e.cor = Math.hypot(hx, hz) * s / Math.max(dt, 1e-3); e.pie += (hx * Math.sin(e.yaw || 0) + hz * Math.cos(e.yaw || 0) < -0.2 ? -1 : 1) * e.cor * dt / T; } }
      /* se corre a pasos, y no más de lo que han andado ya: si no, se pasan de largo y luego vuelven, sin pegar */
      const ax = (f.du.x + g.du.x - f.x - g.x) / 2, az = (f.du.z + g.du.z - f.z - g.z) / 2, ade = ((p.sx - ax) * p.hx + (p.sz - az) * p.hz) / w; if (ade > GANA * T) continue;
      const k = Math.min(1, dt * 3) * Math.min(1, 0.6 * T / w); p.sx = lim(p.sx + p.hx * k, -2 * T, 2 * T); p.sz = lim(p.sz + p.hz * k, -2 * T, 2 * T); }
  }

  /* las filas de atrás ceden: si uno de los suyos que pelea se les echa encima, se apartan a pasos, y vuelven cuando se va. f.rx, f.rz es lo apartado */
  function ceden(figs, Tv, dt) {
    for (const f of figs) {
      const toca = f.est === 0 && f.apoya && !f.lucha && (f.fila === 1 || f.fila === 2) && !esPica(f) && !f.marcha && f.forma !== 'testudo' && f.forma !== 'falange'; if (!toca && !f.rx && !f.rz) { f.rv = 0; continue; } if (f.est !== 0) continue;
      if (f.lucha) { f.rx = f.rz = f.rv = 0; continue; }
      if (f.rT == null || Tv - f.rT > 0.2 || Tv < f.rT) { f.rT = Tv; let x = f.x + (f.fx || 0), z = f.z + (f.fz || 0); const x0 = x, z0 = z;
        if (toca) { const C = []; for (const h of filas[f.lado ? 1 : 0]) if (h.est === 0 && h.du && h.du.x != null && Math.abs(h.du.x - x) + Math.abs(h.du.z - z) < 4.2 * T) C.push([h.du.x + Math.sin(h.du.yaw || 0) * (h.lx || 0), h.du.z + Math.cos(h.du.yaw || 0) * (h.lx || 0)]);
          for (let k = 0; k < 4; k++) for (const c of C) { let ex = x - c[0], ez = z - c[1], w = Math.hypot(ex, ez); if (w >= CEDE * T) continue; if (w < 0.1 * T) { ex = -Math.sin(f.yaw); ez = -Math.cos(f.yaw); w = 1; } const q = CEDE * T - Math.min(w, CEDE * T); x += ex / w * q; z += ez / w * q; } }
        const w = Math.hypot(x - x0, z - z0), k = w > 1.6 * T ? 1.6 * T / w : 1; f.rX = (x - x0) * k; f.rZ = (z - z0) * k; }
      const dx = f.rX - (f.rx || 0), dz = f.rZ - (f.rz || 0), q = Math.hypot(dx, dz), v = q < (f.rv > 0.02 ? 0.05 : 0.18) * T ? 0 : Math.min(1.5, q / T * 2.5 + 0.3) * T; f.rv = (f.rv || 0) + (v - (f.rv || 0)) * Math.min(1, dt * 8);
      if (v > 0) { const s = Math.min(q, f.rv * dt); f.rx = (f.rx || 0) + dx / q * s; f.rz = (f.rz || 0) + dz / q * s; f.rp = (f.rp || 0) + (dx * Math.sin(f.yaw) + dz * Math.cos(f.yaw) < -0.2 * q ? -1 : 1) * s / T; } else if (f.rv < 0.05 * T) { f.rv = 0; if (!toca && q < 0.06 * T) f.rx = f.rz = 0; }
    }
  }
  /* el paso del que cede, o null */
  function cede(f) { if (!(f.rv > 0.12 * T)) return null; const c = cfg.clip(f, 'acecha'); return c && c.zancada ? ['acecha', f.rp / (c.zancada * cfg.escala(f) / T), 'c'] : null; }

  /* quien no tiene pareja con que correrse, o va de camino, rodea el cuerpo: [x, z] de adónde ir desde d */
  function rodea(d, dx, dz, q) {
    let m = null, dm = 0.82 * T; for (const b of caidos) { if (Math.abs(b.x - d.x) + Math.abs(b.z - d.z) > 4 * T) continue; for (const p of b.p) { const ex = p[0] - d.x, ez = p[1] - d.z, w = Math.hypot(ex, ez); if (w < dm && ex * dx + ez * dz > 0) { dm = w; m = [ex / (w || 1), ez / (w || 1)]; } } }
    if (!m) return null; const l = dx * m[1] - dz * m[0] >= 0 ? 1 : -1, tx = m[1] * l - m[0] * 0.35, tz = -m[0] * l - m[1] * 0.35, w = Math.hypot(tx, tz); return [tx / w * q, tz / w * q];
  }
  function paso(figs, Tv) {
    ahora = Tv;
    if (tAnt == null || Tv < tAnt) tAnt = Tv; const dt = Math.min(0.1, Tv - tAnt); tAnt = Tv;
    for (const f of figs) if (vivo(f) && (!f.du || f.du.x == null)) nuevo(f);
    if (tPar < 0 || Tv - tPar > 0.25 || Tv < tPar) { emparejar(figs, Tv); tPar = Tv; }
    apunta(figs, Tv); pasillos(dt); for (const f of figs) if (!f.lucha && f.est === 0) { f.ox = (f.ox || 0) - (f.rx || 0); f.oz = (f.oz || 0) - (f.rz || 0); } ceden(figs, Tv, dt);
    for (const f of figs) {
      const d = f.du; if (d && d.guarda && (Tv > d.guarda || f.est !== 0 || !f.lucha)) libera(f);
      if (!d || f.est !== 0) { if (f.est === 0 && !f.lucha) { f.ox = f.rx || 0; f.oz = f.rz || 0; } continue; }
      if (!f.lucha) { if (d.x != null) { suelta(f); const q = Math.hypot(f.ox || 0, f.oz || 0), k = q > 0.02 ? Math.max(0, 1 - 2.4 * T * dt / q) : 0; f.ox = (f.ox || 0) * k; f.oz = (f.oz || 0) * k; f.ox += f.rx || 0; f.oz += f.rz || 0; d.x = f.x + f.ox + (f.fx || 0); d.z = f.z + f.oz + (f.fz || 0); d.rival = null; d.seg = false; d.st = 'guardia'; d.yaw = null; d.v = 0; f.lx = 0; f.yawD = null; } continue; }
      const g = d.rival, at = d.at;
      /* ---- dónde quiere estar: a su distancia, en mitad de los dos sitios; el que ayuda, por el costado ---- */
      let mx = f.x, mz = f.z, mira = f.yaw;
      if (g && g.du && g.est === 0) {
        const G = g.du, D = mide(f, g), bl = at && at.g.est === 0 && at.g.du ? at.g.du : null; let ux = G.x - d.x, uz = G.z - d.z; const q = Math.hypot(ux, uz) || 1; ux /= q; uz /= q; mira = bl ? Math.atan2(bl.x - d.x, bl.z - d.z) : Math.atan2(ux, uz);
        if (esPica(f)) { const a = lim(giro(mira - f.yaw), -0.2, 0.2); mira = f.yaw + a; mx = f.x - Math.sin(f.yaw) * d.cede * 0.5; mz = f.z - Math.cos(f.yaw) * d.cede * 0.5; }   /* la falange no se mueve de su sitio: las picas, al frente */
        else if (esPica(g)) { const nx = Math.sin(g.yaw), nz = Math.cos(g.yaw), l = d.dentro ? 0.4 * T : lim((f.x - G.x) * nz - (f.z - G.z) * nx, -(d.seg ? d.ancho ? 3.2 : 1.7 : 0.7) * T, (d.seg ? d.ancho ? 3.2 : 1.7 : 0.7) * T) + 0.15 * T * Math.sin(Tv * 0.6 + f.idx), D1 = D + (d.dentro ? 0 : d.cede + 0.16 * T * Math.sin(Tv * 0.8 + f.idx * 1.7)); mx = G.x + nx * D1 + nz * l; mz = G.z + nz * D1 - nx * l; }
        else if (!d.seg) { const s0 = f.lado ? -1 : 1, fa = Math.min(f.idx, g.idx) * 1.7, va = 0.5 * (G.cede - d.cede) + s0 * 0.36 * T * Math.sin(Tv * 1.1 + fa) * Math.sin(Tv * 0.31 + fa * 0.6), la = s0 * 0.26 * T * Math.sin(Tv * 0.8 + fa * 2.3);   /* ganan y pierden terreno, a pasos; nunca clavados en el sitio */
          const par = d.par && d.par === G.par ? d.par : null, e = !par ? 0 : s0 > 0 ? aparta(f, g, D, (f.x + g.x) / 2, (f.z + g.z) / 2, ux, uz, par, Tv) : par.esq || 0, qt = par && (par.esq || par.esv) ? 0.25 : 1, lb = la * qt + s0 * e, vb = va * qt + (par ? s0 * (par.esv || 0) * T : 0), cx = (f.x + g.x) / 2 + vb * ux + lb * uz + (par && par.sx || 0), cz = (f.z + g.z) / 2 + vb * uz - lb * ux + (par && par.sz || 0); mx = cx - ux * D / 2; mz = cz - uz * D / 2; }
        else { const h = G.rival, bx = h && h.du ? h.du.x - G.x : -ux, bz = h && h.du ? h.du.z - G.z : -uz, w = Math.atan2(bx, bz), l = giro(Math.atan2(f.x - G.x, f.z - G.z) - w) >= 0 ? 1 : -1, y = w + l * 0.95; mx = G.x + Math.sin(y) * D; mz = G.z + Math.cos(y) * D; }
      }
      if (at && at.res === 'cae' && at.hecho && d.yaw != null && Tv < at.tL + 0.45) mira = d.yaw;   /* con el arma aún dentro del que cae no se gira a por otro: la hoja barría el escudo del muerto (examen del 25/12) */
      if (d.seg && !esPica(f)) for (const b of caidos) { if (Math.abs(b.x - mx) + Math.abs(b.z - mz) > 4 * T) continue; for (const p of b.p) { const ex = mx - p[0], ez = mz - p[1], w = Math.hypot(ex, ez) || 0.01, k = 0.62 * T - w; if (k > 0) { mx += ex / w * k; mz += ez / w * k; } } }   /* el que ayuda no se planta en un cuerpo */
      /* que dos compañeros no ocupen el mismo sitio */
      if (!esPica(f)) for (const h of filas[f.lado ? 1 : 0]) { if (h === f || h.est !== 0 || !h.du) continue; const ex = d.x - h.du.x, ez = d.z - h.du.z, e = Math.abs(ex) + Math.abs(ez); if (e > 2.4 * T) continue; const w = Math.hypot(ex, ez), hueco = 1.45 * T - w; if (hueco > 0) { const k = hueco * 1.8 / Math.max(0.05, w); mx += (w > 0.05 ? ex : (f.idx < h.idx ? 0.05 : -0.05)) * k; mz += ez * k; } }
      d.cede = lim(d.cede, 0, 0.9 * T) * Math.exp(-dt * 0.25);
      const quieto = !libre(f, Tv) || (d.viene && !d.viene.hecho && d.viene.tL > Tv); let dx = mx - d.x, dz = mz - d.z; const q = Math.hypot(dx, dz), pisa = !!(d.par && (d.par.esq || d.par.esv)), hol = d.v > 0.02 || pisa ? 0.05 * T : 0.16 * T;
      d.lejos = pisa && q > 0.2 * T;
      let v = quieto || q < hol ? 0 : Math.min(q > 1.5 * T || (d.dentro && q > 0.6 * T) ? PRISA : d.lejos ? 1.55 : herido(f) ? VEL * 0.8 : VEL, q / T * 2.2 + 0.25) * T; d.v += (v - d.v) * Math.min(1, dt * 7); if (v === 0 && (quieto || d.v < 0.05 * T)) d.v = Math.max(0, d.v - dt * 5 * T);
      if (q > 0.2 * T && d.v > 0 && caidos.length) { const w = rodea(d, dx, dz, q); if (w) [dx, dz] = w; }
      if (q > 1e-4 && d.v > 0) { const s = Math.min(q, d.v * dt); d.x += dx / q * s; d.z += dz / q * s; const del = (dx * Math.sin(mira) + dz * Math.cos(mira)) / q; d.pie += (del < -0.2 ? -1 : 1) * s / T; }
      d.yaw = d.yaw == null ? f.yaw : d.yaw + lim(giro(mira - d.yaw), -4.5 * dt, 4.5 * dt);
      f.ox = d.x - f.x - (f.fx || 0); f.oz = d.z - f.z - (f.fz || 0);   /* d.x, d.z es donde se le ve: lo que la física aparta a la figura (f.fx, f.fz) ya va dentro. Sin contarlo, hasta 1 m, la espada mataba sin llegar */

      /* ---- el ataque en marcha ---- */
      if (d.par && d.par.cerca && Tv > d.par.cerca && !at) d.par.cerca = 0;
      if (at) {
        if (!at.hecho && (at.g.est !== 0 || !at.g.lucha)) { suelta(f); d.st = 'guardia'; }
        else if (!at.hecho) {
          const lista = LISTO[at.res]; d.st = Tv > at.tL - 0.12 ? 'golpe' : 'arma';
          if (lista > 0 && !at.resp && Tv >= at.tL - lista) { at.resp = true; if (at.g.du.at && !at.g.du.at.hecho) { at.res = 'tambalea'; } else { if (at.g.du.at) at.g.du.at = null; haz(at.g, at.res, Tv, 1, Math.max(0, Tv - (at.tL - lista)), 'para'); } }
          /* al que van a herir o a matar, antes le ganan el escudo: se le va abajo, arriba o a un lado, y por ahí entra el arma */
          if ((at.res === 'cae' || at.res === 'hiere') && !at.resp && Tv >= at.tL - ABRE && !esPica(at.g)) { at.resp = true; const k = at.res === 'hiere' ? at.h[3] : /^muere_r/.test(at.cae) ? '' : at.y > 1.2 ? 'abre_abajo' : 'abre'; if (k && cfg.clip(at.g, k)) { suelta(at.g); haz(at.g, k, Tv, 1, 0, 'para'); } }
          if (Tv >= at.tL) llega(f, at, Tv);
        }
        if (d.at && Tv >= d.at.fin) { d.at = null; d.st = 'guardia'; d.espera = Math.max(d.espera, Tv + 0.05 + 0.5 * azar(f) / (f.ritmo || 1)); }
      } else if (libre(f, Tv)) {
        if (d.mv) { d.mv = null; d.st = 'guardia'; if (!esPica(f) && azar(f) < 0.3) d.gu = d.gu === 'guardia' ? 'guardia2' : 'guardia'; }
      }
      /* ---- ¿ataca ahora? ---- */
      if (!g || !g.du || g.est !== 0 || (d.at && !(d.at.hecho && d.contra))) { d.contra = 0; continue; }
      if (d.dentro && (Tv > d.dentro || !esPica(g))) { d.dentro = 0; d.espera = Math.max(d.espera, Tv + 1.2 + 1.6 * azar(f)); }
      if (contraPica(f, g) && !d.dentro) { if (libre(f, Tv) && !(d.viene && !d.viene.hecho) && (Tv >= d.espera || puede(f, g))) { if (puede(f, g) || azar(f) < 0.4) entra(f, Tv); else { haz(f, azar(f) < 0.5 ? 'tantea' : 'aparta', Tv, 0.9 + 0.2 * azar(f)); d.espera = Tv + 0.9 + 1.2 * azar(f); } } continue; }
      if (esPica(f) && g.du.dentro) continue;      /* al que ya está dentro, la pica no le alcanza */
      const cerca = Math.hypot(g.du.x - d.x, g.du.z - d.z) < Math.max(mide(f, g), cfg.lanza(f) || cfg.lanza(g) ? 2.3 * T : 0) + 0.6 * T, G = g.du;
      /* los que se acaban de encontrar no se quedan midiéndose: el primer golpe sale en cuanto llegan */
      const primero = !esPica(f) && !esPica(g) && !d.seg && !!d.par && d.par === G.par && d.par.n === 0 && cerca; if (primero && !d.par.junta) { d.par.junta = Tv; d.espera = Math.min(d.espera, Tv + 0.2 + 0.5 * azar(f)); G.espera = Math.min(G.espera, Tv + 0.2 + 0.5 * azar(g)); }
      /* con un caído de por medio, primero se colocan y luego se contesta */
      if (d.contra && Tv >= d.contra && (d.lejos || G.lejos) && !(G.rodilla > Tv) && Tv - d.contra < 0.6 && !esPica(f) && !esPica(g)) continue;
      /* ida y vuelta: quien ha pegado tres veces seguidas deja que el otro conteste, si puede. Así los dos se ganan la pelea */
      if (!esPica(f) && !esPica(g) && G.rival === f && d.par && d.par === G.par && d.par.de === f.idx && d.par.racha >= 3 && Tv - d.tAt < 1.5 && !(G.rodilla > Tv) && !puede(f, g)) { d.contra = 0; if (d.at) continue; if (G.espera > Tv) G.espera = Tv; if (!G.contra && !G.at && libre(g, Tv) && !(G.viene && !G.viene.hecho)) G.contra = Tv + 0.12; }
      if (d.contra && Tv >= d.contra) { d.contra = 0; if ((cerca || G.rodilla > Tv) && g.est === 0 && (!G.at || G.at.hecho)) { G.at = null; ataca(f, g, Tv, true); continue; } }
      if (d.at) continue;
      /* demasiado encima el uno del otro: se separan un paso antes de volver a pegar, y así caben todos los golpes */
      if (!esPica(f) && !esPica(g) && libre(f, Tv) && !(d.viene && !d.viene.hecho) && !puede(f, g) && Math.hypot(G.x - d.x, G.z - d.z) < 0.84 * mide(f, g)) { if (!d.aparte || Tv - d.aparte > 2.6) d.aparte = Tv; if (Tv - d.aparte < 0.55) continue; }
      /* el que espera su turno no se queda de estatua: amaga */
      if (!primero && libre(f, Tv) && !(d.viene && !d.viene.hecho) && !esPica(f) && d.v < 0.1 * T && Tv - d.t0 - d.dur > (Tv - (G.tHer ?? -9) < 2.5 ? 0.1 : 0.45 + 0.6 * ((f.idx * 0.37) % 1)) && (G.at || G.viene || !libre(g, Tv) || !cerca || Tv < d.espera - 0.4) && cfg.clip(f, 'tantea')) { haz(f, 'tantea', Tv, 0.85 + 0.3 * azar(f)); continue; }
      if (!libre(f, Tv) || !cerca || (d.viene && !d.viene.hecho) || (G.viene && !G.viene.hecho) || (G.at && !G.at.hecho) || !libre(g, Tv)) continue;
      /* golpe y respuesta: al que acaba de pegar le toca esperar un poco, si el otro puede contestar */
      if (!esPica(f) && !esPica(g) && !puede(f, g) && G.rival === f && (d.tAt || 0) > (G.tAt || 0) && Tv - d.tAt < (d.par && d.par.racha >= 3 ? 1.5 : 1.1)) continue;
      /* si hay un caído donde van a pelear, primero se colocan a un lado; como mucho, casi dos segundos, y no dos veces seguidas */
      if (d.par && G.par === d.par && (d.lejos || G.lejos) && !esPica(f) && !esPica(g)) { if (!d.par.tL || Tv - d.par.tL > 4.5) d.par.tL = Tv; if (Tv - d.par.tL < (primero ? 0.5 : 1.3)) continue; }
      if (Tv >= d.espera || (puede(f, g) && Tv > d.espera - 0.7)) {
        const h = d.otro && d.otro.est === 0 && d.otro.du && libre(d.otro, Tv) && (!d.otro.du.at || d.otro.du.at.hecho) && !(d.otro.du.viene && !d.otro.du.viene.hecho) && Math.hypot(d.otro.du.x - d.x, d.otro.du.z - d.z) < mide(f, d.otro) + 0.5 * T && (puede(f, d.otro) || azar(f) < 0.4) && !(esPica(f) && d.otro.du.dentro) && !(contraPica(f, d.otro) && !d.dentro) ? d.otro : null;   /* con dos encima, reparte */
        if (h) ataca(f, h, Tv, false);
        else if (!primero && !puede(f, g) && azar(f) < 0.12 && cfg.clip(f, 'tantea')) { haz(f, 'tantea', Tv, 0.9 + 0.3 * azar(f)); d.espera = Tv + 0.5 + 0.3 * azar(f); }
        else ataca(f, g, Tv, false);
      }
    }
    /* lo que se echa adelante el que ataca: justo lo que le falta al arma, medido sobre dónde está el otro ahora */
    for (const f of figs) { const d = f.du; if (!d || f.est !== 0 || !f.lucha) continue; const at = d.at; let lx = 0;
      if (at) { const E = at.E, falta = Math.hypot(at.g.du.x - d.x, at.g.du.z - d.z) - (at.g.lx || 0) - (at.alc + at.meta) * E; if (!at.hecho) at.x = lim(falta, -0.55 * E, 0.6 * E); lx = at.x * (Tv < at.tL ? sv((Tv - at.t0) / Math.max(0.1, at.tL - at.t0)) : 1 - sv((Tv - at.tL - 0.12 - (d.mv && d.mv.clava ? d.mv.cl : 0)) / Math.max(0.2, at.fin - at.tL - 0.2))); }
      { const q = lx - (f.lx || 0); f.lx = (f.lx || 0) + lim(q, -2.6 * T * dt, 6 * T * dt); }   /* si se queda a medias, vuelve; no salta */
      f.yawD = d.yaw; f.cab = 0; f.lad = 0; }
  }

  /* qué movimiento lleva f: [clip, valor, modo] como en ui-mando.js, o null si no está en la lucha */
  function mov(f, Tv) {
    const d = f.du; if (!d || d.x == null || !f.lucha || f.est !== 0) return null;
    const m = d.mv; if (m && Tv < m.fin) return [m.k, ((m.clava ? Math.min(Tv, m.clava) + Math.max(0, Tv - m.clava - m.cl) : Tv) - m.t0) * m.vel / m.dur, 'p'];
    if (d.v > 0.12 * T || d.cor > 0.12 * T) { const k = d.v > 1.6 * T ? 'trote' : herido(f) && cfg.clip(f, 'acecha_herida') ? 'acecha_herida' : 'acecha', c = cfg.clip(f, k); if (c && c.zancada) return [k, d.pie / (c.zancada * cfg.escala(f) / T), 'c']; }
    const g = d.rival, w = d.viene, cerca = cfg.lanza(f) && !esPica(f) && g && g.du && cfg.clip(f, 'apoyo_lanza') && ((w && w.por === 'escudo' && !w.hecho) || dist(d, g.du) < 2.12 * T);   /* con el otro metido dentro, la lanza va en alto: baja, le cruzaría la cabeza */
    if ((f.nh || 0) >= 1 && !esPica(f) && !cerca && cfg.clip(f, 'guardia_herida')) return ['guardia_herida', Tv * (1 + 0.2 * ((f.ph || 0) % 1)) + (f.ph || 0), 's'];
    return [cerca ? (herido(f) && cfg.clip(f, 'apoyo_herida') ? 'apoyo_herida' : 'apoyo_lanza') : d.gu, Tv * (0.85 + 0.3 * ((f.ph || 0) % 1)) + (f.ph || 0), 's'];
  }
  return { parejas: true, punta, paso, mov, cede, muere() { }, asienta, cuenta, estado: f => f.du && f.du.st };
}
