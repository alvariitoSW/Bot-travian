/* AQVILA · LA LUCHA EN PAREJA (usuario, 22/12: «Sí, primero la lucha»; antes, 10/12: «parece que se empujan, no están luchando»).
   Sustituye en la batalla a js/gfx/lucha.js, que se queda para el duelo con botones (?duelo=botones) y para comparar (?lucha=1).
   En qué se diferencia:
   · parejas de verdad: tú eres mi rival y yo el tuyo; a quien le sobra enemigo delante, ayuda a un compañero por el costado;
   · un ataque es cosa de dos: al empezar ya se sabe si el otro lo para, lo aparta, da un paso atrás, lo encaja o cae, y su
     movimiento sale a tiempo para encontrarse con el arma en el mismo instante. Quien para, muchas veces contesta;
   · el arma llega: cada golpe sabe su alcance (golpes.js, clip.alcance) y el que ataca se acerca justo lo que falta;
   · quien cae, cae de un golpe: el simulador (js/simulador.js) sigue diciendo CUÁNTOS caen; aquí se cobra en el siguiente golpe;
   · nadie resbala: para acercarse o tomar el sitio de un caído, se anda.
   Solo es aspecto. Lógica pura: no toca la pantalla. Distancias en metros del soldado; «talla» y cfg.escala las pasan al campo.
   Por figura deja f.ox/f.oz (dónde está respecto a su sitio), f.yawD (hacia dónde mira) y f.lx (lo que se echa adelante). */
const RADIO = 6, SUELTA = 8.5;                    /* hasta dónde busca rival, y desde dónde lo deja */
const VEL = 1.15, PRISA = 2.6;                    /* m/s en guardia, y para tomar un sitio lejano */
const CLAVA = 0.2;                                /* s que el arma se queda dentro del que cae: se ve quién ha sido */
const lim = (v, a, b) => v < a ? a : v > b ? b : v, sv = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const giro = d => { while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

/* los ataques de cada arma: [movimiento, por dónde va, peso]. Los que dan un paso, para quien tiene el arma corta */
const ATAQUES = {
  espada: [['estoca_alta', 'alto', 2], ['estoca_baja', 'bajo', 3], ['tajo', 'alto', 2], ['reves', 'alto', 1.6], ['corte_pierna', 'bajo', 1.4], ['escudazo', 'escudo', 1.4]],
  espada_paso: [['entra_alta', 'alto', 3], ['entra_baja', 'bajo', 3], ['escudazo', 'escudo', 0.8]],
  pica: [['pica_baja', 'bajo', 3], ['pica_alta', 'alto', 2.4]],
  lanza: [['estoca_alta', 'alto', 3], ['estoca_baja', 'bajo', 2.4], ['doble', 'alto', 1.6], ['garganta', 'alto', 1], ['escudazo', 'escudo', 0.7]],
};
/* los que matan, y cómo se cae de cada uno */
const MATAN = {
  espada: [['garganta', 'alto', 2], ['estoca_baja', 'bajo', 2], ['tajo', 'cabeza', 1.5], ['entra_baja', 'bajo', 2], ['entra_alta', 'alto', 2]],
  espada_paso: [['entra_alta', 'alto', 3], ['entra_baja', 'bajo', 3]],
  pica: [['pica_baja', 'bajo', 2], ['pica_alta', 'alto', 2]],
  lanza: [['garganta', 'alto', 4], ['estoca_alta', 'alto', 2.5], ['doble', 'alto', 1]],
};
const CAE = { alto: ['muere1', 'muere3', 'muere1'], bajo: ['muere2', 'muere2', 'muere1'], cabeza: ['muere3', 'muere1', 'muere3'] };
/* en qué segundo de cada respuesta está el escudo (o el cuerpo) listo para recibir */
const LISTO = { para_alta: 0.13, para_baja: 0.13, aparta: 0.15, aguanta: 0.17, esquiva: 0.24, encaja: 0, tambalea: 0 };

/* cfg: { talla, escala(f) → tamaño de la figura en el campo, clip(f, nombre) → { dur, llega, alcance } o null, lanza(f) → lleva lanza,
          pica(f) → lleva la sarisa a dos manos y va en falange; debe(f) → cuántos de los suyos tienen que caer aún, mata(f, quién, cómo) → true si cae } */
export function crearParejas(cfg) {
  const T = cfg.talla || 1; let tPar = -1, tAnt = null, filas = [[], []]; const reserva = new Map(), cuenta = { golpes: 0, paran: 0, entran: 0, caen: 0, contras: 0 };
  const azar = f => { f.az = (((f.az == null ? f.idx * 7919 + 13 : f.az) * 9301 + 49297) % 233280); return f.az / 233280; };
  const escoge = (f, L) => { const V = L.filter(a => cfg.clip(f, a[0])); if (!V.length) return null; let s = 0; for (const a of V) s += a[0] === f.du.ultimo ? a[2] * 0.25 : a[2]; let r = azar(f) * s; for (const a of V) { r -= a[0] === f.du.ultimo ? a[2] * 0.25 : a[2]; if (r <= 0) return a; } return V[V.length - 1]; };
  const nuevo = f => (f.du = { st: 'guardia', t0: 0, dur: 0, rival: null, seg: false, espera: 0, mv: null, at: null, x: f.x + (f.ox || 0), z: f.z + (f.oz || 0), v: 0, pie: azar(f), yaw: null, cede: 0, gu: esPica(f) ? 'pica_guardia' : azar(f) < 0.4 ? 'guardia2' : 'guardia', dentro: 0 });
  const esPica = f => !!(cfg.pica && cfg.pica(f)), contraPica = (f, g) => esPica(g) && !esPica(f);
  const vivo = f => f.est === 0 && f.lucha, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const libre = (f, Tv) => !f.du.mv || Tv >= f.du.mv.fin;
  /* a qué distancia se miden: la de la espada; si uno lleva lanza, la suya */
  const punta = p => { const c = cfg.clip(p, 'pica_baja'); return c && c.alcance ? (c.alcance[2] + 0.5) * cfg.escala(p) : 4.2 * T; };   /* contra la pica se está donde ella llega a fondo; para herir al que la lleva hay que meterse entre las astas (Livio 44.41, Pidna) */
  const mide = (a, b) => (esPica(a) && !b.du.dentro) || (esPica(b) && !a.du.dentro) ? punta(esPica(a) ? a : b) : (cfg.lanza(a) || cfg.lanza(b) ? 2.5 : 1.95) * T;

  function emparejar(figs, Tv) {
    const L = [[], []], en2 = new Map();
    for (const f of figs) { if (!vivo(f)) { if (f.du) { f.du.rival = null; f.du.seg = false; } continue; } if (!f.du || f.du.x == null) nuevo(f); L[f.lado ? 1 : 0].push(f); }
    filas = L; const hayPica = L.map(l => { const p = l.find(esPica); return p ? punta(p) + 3.6 * T : 0; }), mas = Math.max(...hayPica), S2 = Math.max(SUELTA * T, mas && mas + 2.5 * T);   /* con picas de por medio se lucha desde más lejos */
    for (const l of L) for (const f of l) { const d = f.du, g = d.rival; if (!g) continue; if (!vivo(g) || dist(d, g.du || g) > S2 || (!d.seg && g.du.rival !== f)) { d.rival = null; d.seg = false; } }
    /* libres con libres, los más cercanos primero; el que ayudaba también cuenta como libre si aparece uno para él */
    const A = L[0].filter(f => !f.du.rival || f.du.seg), B = L[1].filter(f => !f.du.rival || f.du.seg), P = [], R = Math.max(RADIO * T, mas);
    for (const a of A) for (const b of B) { const q = dist(a.du, b.du); if (q < R) P.push([q, a, b]); }
    P.sort((p, q) => p[0] - q[0]); const ya = new Set();
    for (const [, a, b] of P) { if (ya.has(a) || ya.has(b)) continue; ya.add(a); ya.add(b); for (const [f, g] of [[a, b], [b, a]]) { f.du.rival = g; f.du.seg = false; f.du.espera = Math.max(f.du.espera, Tv + 0.15 + 0.7 * azar(f)); } }
    /* los que sobran ayudan: uno por pareja como mucho */
    for (const l of L) for (const f of l) { f.du.otro = null; if (f.du.seg && f.du.rival) en2.set(f.du.rival, f); }
    for (const k of [0, 1]) for (const f of L[k]) { if (f.du.rival) continue; let m = null, dm = R * 1.25; for (const g of L[1 - k]) { if (en2.has(g) || !g.du.rival) continue; const q = dist(f.du, g.du); if (q < dm) { dm = q; m = g; } } if (m) { f.du.rival = m; f.du.seg = true; f.du.espera = Tv + 0.4 + 0.6 * azar(f); en2.set(m, f); } }
    for (const [g, f] of en2) g.du.otro = f;      /* el que tiene dos encima sabe quién es el segundo */
  }

  /* pone a f a hacer un movimiento desde su segundo «de» */
  function haz(f, k, Tv, vel = 1, de = 0, st = 'guardia', hasta = 1) { const c = cfg.clip(f, k); if (!c) return null; const d = f.du; d.mv = { k, t0: Tv - de / vel, vel, dur: c.dur, fin: Tv + (c.dur * hasta - de) / vel, st }; d.st = st; d.t0 = Tv; d.dur = c.dur / vel; return d.mv; }
  const pendiente = g => cfg.debe(g) - (reserva.get(g.m) || 0);

  /* f ataca a g. contra: contesta a un golpe que acaba de parar. Devuelve true si empieza */
  function ataca(f, g, Tv, contra) {
    const d = f.du, corta = !cfg.lanza(f), paso = corta && (cfg.lanza(g) || dist(d, g.du) > 2.12 * T), arma = esPica(f) ? 'pica' : corta ? (paso ? 'espada_paso' : 'espada') : 'lanza';
    const mata = pendiente(g) > 0, hueco = (dist(d, g.du) - 0.5 * (g.lx || 0)) / cfg.escala(f);
    /* solo lo que cabe en el sitio que hay: ni un escudazo desde lejos, ni un lanzazo con el otro ya encima (el asta le atravesaría el escudo) */
    const cabe = a => { const c = cfg.clip(f, a[0]); if (!c || !c.alcance) return true; const x = hueco - c.alcance[2] - (mata ? 0.02 : 0.45); return x < 0.62 && (mata || x > -0.52); };
    const a = escoge(f, (mata ? MATAN : ATAQUES)[arma].filter(cabe)) || (mata ? escoge(f, MATAN[arma]) : null); if (!a) return false;
    const c = cfg.clip(f, a[0]), vel = (contra ? 1.12 : 0.92 + 0.2 * azar(f)) * (0.97 + 0.03 * (f.ritmo || 1)); if (!c.llega) return false;
    d.ultimo = a[0]; haz(f, a[0], Tv, vel, contra ? 0.1 : 0, 'arma'); const tL = Tv + (c.llega - (contra ? 0.1 : 0)) / vel;
    let r = azar(g), res;
    let cae = null; if (mata) { const L = CAE[a[1]] || CAE.alto; cae = L[Math.floor(azar(f) * L.length)]; res = 'cae'; reserva.set(g.m, (reserva.get(g.m) || 0) + 1); }
    else if (esPica(g)) res = r < 0.6 ? 'aguanta' : 'encaja';
    else if (a[1] === 'escudo') res = r < 0.6 ? 'tambalea' : 'aguanta';
    else res = r < 0.36 ? (a[1] === 'bajo' ? 'para_baja' : 'para_alta') : r < 0.6 ? 'aparta' : r < 0.74 ? 'esquiva' : r < 0.86 ? 'aguanta' : 'encaja';
    /* lo que le falta al arma para llegar: al escudo si lo para; al cuerpo si entra */
    const E = cfg.escala(f), es = cfg.clip(g, LISTO[res] > 0 ? res : g.du.gu), fondo = res === 'cae' ? 0.02 : res === 'esquiva' ? 0.62 : es && es.frente ? es.frente + (res === 'encaja' ? -0.06 : 0) : 0.5;
    d.at = { g, cae, por: a[1], k: a[0], tL, t0: Tv, vel, fin: d.mv.fin, res, hecho: false, meta: fondo, alc: c.alcance[2], x: 0, E };
    g.du.viene = d.at; d.tAt = Tv; cuenta.golpes++; if (contra) cuenta.contras++;
    return true;
  }

  function llega(f, at, Tv) {
    const g = at.g, d = f.du; at.hecho = true; d.st = 'recupera';
    if (at.res === 'cae') { reserva.set(g.m, Math.max(0, (reserva.get(g.m) || 0) - 1)); at.soltada = true;
      if (g.est === 0 && cfg.debe(g) > 0) { const k = at.cae; asienta(g); if (cfg.mata(g, f, cfg.clip(g, k) ? k : null)) { cuenta.caen++; cuenta.entran++; if (d.mv) { d.mv.clava = Tv; d.mv.fin += CLAVA; at.fin += CLAVA; } g.du.mv = null; d.espera = at.fin + 0.2 + 0.5 * azar(f); return; } }
      at.res = 'encaja'; }
    if (g.est !== 0 || !g.du) return;
    if (cfg.choca && at.res !== 'esquiva') cfg.choca(f, g, at.res, at.por);   /* donde el arma da en el escudo o en el hierro: polvo, astillas o chispas */
    if (at.res === 'encaja' || at.res === 'tambalea') { cuenta.entran++; if (g.du.at && !g.du.at.hecho) suelta(g); haz(g, at.res, Tv, 0.95, 0, at.res); g.du.cede += (at.res === 'tambalea' ? 0.34 : 0.2) * T; g.du.espera = Math.max(g.du.espera, g.du.mv ? g.du.mv.fin + 0.3 : 0); }
    else { cuenta.paran++; if (at.res === 'aguanta') g.du.cede += 0.12 * T;
      /* contesta: el que ha parado tiene al otro estirado delante */
      if (contraPica(g, f)) { if (g.du.rival === f && !g.du.dentro && at.res !== 'esquiva' && azar(g) < 0.5) entra(g, Tv); }   /* apartada la pica, se mete por dentro */
      else if (g.du.rival === f && at.res !== 'aguanta' && azar(g) < (at.res === 'aparta' ? 0.7 : 0.38)) g.du.contra = Tv + (at.res === 'esquiva' ? 0.42 : 0.14); }
    g.du.viene = null;
  }
  /* se mete entre las picas: un par de golpes y fuera */
  function entra(f, Tv) { f.du.dentro = Tv + 2.2 + 1.6 * azar(f); f.du.espera = Tv + 0.3; f.du.contra = 0; }
  /* deja a medias su ataque (le han dado antes, o ya no hay a quién) */
  function suelta(f) { const at = f.du.at; if (at && at.res === 'cae' && !at.hecho && !at.soltada) { at.soltada = true; reserva.set(at.g.m, Math.max(0, (reserva.get(at.g.m) || 0) - 1)); } f.du.at = null; f.du.mv = null; }
  /* el que cae se queda donde estaba luchando */
  function asienta(f) { const d = f.du; suelta(f); const s = Math.sin(d.yaw == null ? f.yaw : d.yaw), c = Math.cos(d.yaw == null ? f.yaw : d.yaw); f.x = d.x + s * (f.lx || 0); f.z = d.z + c * (f.lx || 0); f.yaw = d.yaw == null ? f.yaw : d.yaw; f.ox = f.oz = 0; f.lx = 0; f.yawD = null; }

  function paso(figs, Tv) {
    if (tAnt == null || Tv < tAnt) tAnt = Tv; const dt = Math.min(0.1, Tv - tAnt); tAnt = Tv;
    for (const f of figs) if (vivo(f) && (!f.du || f.du.x == null)) nuevo(f);
    if (tPar < 0 || Tv - tPar > 0.25 || Tv < tPar) { emparejar(figs, Tv); tPar = Tv; }
    for (const f of figs) {
      const d = f.du; if (!d || f.est !== 0) continue;
      if (!f.lucha) { if (d.x != null) { suelta(f); const q = Math.hypot(f.ox || 0, f.oz || 0), k = q > 0.02 ? Math.max(0, 1 - 2.4 * T * dt / q) : 0; f.ox = (f.ox || 0) * k; f.oz = (f.oz || 0) * k; d.x = f.x + f.ox; d.z = f.z + f.oz; d.rival = null; d.seg = false; d.st = 'guardia'; d.yaw = null; d.v = 0; f.lx = 0; f.yawD = null; } continue; }
      const g = d.rival, at = d.at;
      /* ---- dónde quiere estar: a su distancia, en mitad de los dos sitios; el que ayuda, por el costado ---- */
      let mx = f.x, mz = f.z, mira = f.yaw;
      if (g && g.du && g.est === 0) {
        const G = g.du, D = mide(f, g), bl = at && at.g.est === 0 && at.g.du ? at.g.du : null; let ux = G.x - d.x, uz = G.z - d.z; const q = Math.hypot(ux, uz) || 1; ux /= q; uz /= q; mira = bl ? Math.atan2(bl.x - d.x, bl.z - d.z) : Math.atan2(ux, uz);
        if (esPica(f)) { const a = lim(giro(mira - f.yaw), -0.2, 0.2); mira = f.yaw + a; mx = f.x - Math.sin(f.yaw) * d.cede * 0.5; mz = f.z - Math.cos(f.yaw) * d.cede * 0.5; }   /* la falange no se mueve de su sitio: las picas, al frente */
        else if (esPica(g)) { const nx = Math.sin(g.yaw), nz = Math.cos(g.yaw), l = d.dentro ? 0.4 * T : lim((f.x - G.x) * nz - (f.z - G.z) * nx, -(d.seg ? 1.7 : 0.7) * T, (d.seg ? 1.7 : 0.7) * T) + 0.15 * T * Math.sin(Tv * 0.6 + f.idx), D1 = D + (d.dentro ? 0 : d.cede + 0.16 * T * Math.sin(Tv * 0.8 + f.idx * 1.7)); mx = G.x + nx * D1 + nz * l; mz = G.z + nz * D1 - nx * l; }
        else if (!d.seg) { const s0 = f.lado ? -1 : 1, fa = Math.min(f.idx, g.idx) * 1.7, va = 0.5 * (G.cede - d.cede) + s0 * 0.34 * T * Math.sin(Tv * 0.85 + fa) * Math.sin(Tv * 0.31 + fa * 0.6), la = s0 * 0.22 * T * Math.sin(Tv * 0.55 + fa * 2.3);   /* ganan y pierden terreno, a pasos; nunca clavados en el sitio */
          const cx = (f.x + g.x) / 2 + va * ux + la * uz, cz = (f.z + g.z) / 2 + va * uz - la * ux; mx = cx - ux * D / 2; mz = cz - uz * D / 2; }
        else { const h = G.rival, bx = h && h.du ? h.du.x - G.x : -ux, bz = h && h.du ? h.du.z - G.z : -uz, w = Math.atan2(bx, bz), l = giro(Math.atan2(f.x - G.x, f.z - G.z) - w) >= 0 ? 1 : -1, y = w + l * 0.95; mx = G.x + Math.sin(y) * D; mz = G.z + Math.cos(y) * D; }
      }
      /* que dos compañeros no ocupen el mismo sitio */
      if (!esPica(f)) for (const h of filas[f.lado ? 1 : 0]) { if (h === f || h.est !== 0 || !h.du) continue; const ex = d.x - h.du.x, ez = d.z - h.du.z, e = Math.abs(ex) + Math.abs(ez); if (e > 2 * T) continue; const w = Math.hypot(ex, ez), hueco = 1.12 * T - w; if (hueco > 0) { const k = hueco * 1.3 / Math.max(0.05, w); mx += (w > 0.05 ? ex : (f.idx < h.idx ? 0.05 : -0.05)) * k; mz += ez * k; } }
      d.cede = lim(d.cede, 0, 0.9 * T) * Math.exp(-dt * 0.25);
      const quieto = !libre(f, Tv) || (d.viene && !d.viene.hecho && d.viene.tL > Tv), dx = mx - d.x, dz = mz - d.z, q = Math.hypot(dx, dz), hol = d.v > 0.02 ? 0.05 * T : 0.16 * T;
      let v = quieto || q < hol ? 0 : Math.min(q > 1.5 * T || (d.dentro && q > 0.6 * T) ? PRISA : VEL, q / T * 2.2 + 0.25) * T; d.v += (v - d.v) * Math.min(1, dt * 7); if (v === 0 && (quieto || d.v < 0.05 * T)) d.v = Math.max(0, d.v - dt * 5 * T);
      if (q > 1e-4 && d.v > 0) { const s = Math.min(q, d.v * dt); d.x += dx / q * s; d.z += dz / q * s; const del = (dx * Math.sin(mira) + dz * Math.cos(mira)) / q; d.pie += (del < -0.2 ? -1 : 1) * s / T; }
      d.yaw = d.yaw == null ? f.yaw : d.yaw + lim(giro(mira - d.yaw), -4.5 * dt, 4.5 * dt);
      f.ox = d.x - f.x; f.oz = d.z - f.z;

      /* ---- el ataque en marcha ---- */
      if (at) {
        if (!at.hecho && (at.g.est !== 0 || !at.g.lucha)) { suelta(f); d.st = 'guardia'; }
        else if (!at.hecho) {
          const lista = LISTO[at.res]; d.st = Tv > at.tL - 0.12 ? 'golpe' : 'arma';
          if (lista > 0 && !at.resp && Tv >= at.tL - lista) { at.resp = true; if (at.g.du.at && !at.g.du.at.hecho) { at.res = 'encaja'; } else { if (at.g.du.at) at.g.du.at = null; haz(at.g, at.res, Tv, 1, Math.max(0, Tv - (at.tL - lista)), 'para'); } }
          if (at.res === 'cae' && at.cae !== 'muere1' && !at.resp && Tv >= at.tL - 0.22 && !esPica(at.g) && cfg.clip(at.g, 'abre')) { at.resp = true; suelta(at.g); haz(at.g, 'abre', Tv, 1, 0, 'para'); }   /* al que matan por el vientre o de un tajo, antes le ganan el escudo */
          if (Tv >= at.tL) llega(f, at, Tv);
        }
        if (d.at && Tv >= d.at.fin) { d.at = null; d.st = 'guardia'; d.espera = Math.max(d.espera, Tv + 0.05 + 0.5 * azar(f) / (f.ritmo || 1)); }
      } else if (libre(f, Tv)) {
        if (d.mv) { d.mv = null; d.st = 'guardia'; if (!esPica(f) && azar(f) < 0.3) d.gu = d.gu === 'guardia' ? 'guardia2' : 'guardia'; }
      }
      /* ---- ¿ataca ahora? ---- */
      if (!g || !g.du || d.at || g.est !== 0) { d.contra = 0; continue; }
      if (d.dentro && (Tv > d.dentro || !esPica(g))) { d.dentro = 0; d.espera = Math.max(d.espera, Tv + 1.2 + 1.6 * azar(f)); }
      if (contraPica(f, g) && !d.dentro) { if (libre(f, Tv) && !(d.viene && !d.viene.hecho) && (Tv >= d.espera || pendiente(g) > 0)) { if (pendiente(g) > 0 || azar(f) < 0.4) entra(f, Tv); else { haz(f, azar(f) < 0.5 ? 'tantea' : 'aparta', Tv, 0.9 + 0.2 * azar(f)); d.espera = Tv + 0.9 + 1.2 * azar(f); } } continue; }
      if (esPica(f) && g.du.dentro) continue;      /* al que ya está dentro, la pica no le alcanza */
      const cerca = Math.hypot(g.du.x - d.x, g.du.z - d.z) < mide(f, g) + 0.55 * T, G = g.du;
      if (d.contra && Tv >= d.contra) { d.contra = 0; if (cerca && g.est === 0 && (!G.at || G.at.hecho)) { G.at = null; ataca(f, g, Tv, true); continue; } }
      /* demasiado encima el uno del otro: se separan un paso antes de volver a pegar, y así caben todos los golpes */
      if (!esPica(f) && !esPica(g) && libre(f, Tv) && !(d.viene && !d.viene.hecho) && pendiente(g) <= 0 && Math.hypot(G.x - d.x, G.z - d.z) < 0.84 * mide(f, g)) { if (!d.aparte || Tv - d.aparte > 2.6) d.aparte = Tv; if (Tv - d.aparte < 0.55) continue; }
      /* el que espera su turno no se queda de estatua: amaga */
      if (libre(f, Tv) && !(d.viene && !d.viene.hecho) && !esPica(f) && d.v < 0.1 * T && Tv - d.t0 - d.dur > 1 + 0.6 * ((f.idx * 0.37) % 1) && (G.at || G.viene || !libre(g, Tv) || !cerca) && cfg.clip(f, 'tantea')) { haz(f, 'tantea', Tv, 0.85 + 0.3 * azar(f)); continue; }
      if (!libre(f, Tv) || !cerca || (d.viene && !d.viene.hecho) || (G.viene && !G.viene.hecho) || (G.at && !G.at.hecho) || !libre(g, Tv)) continue;
      /* golpe y respuesta: al que acaba de pegar le toca esperar un poco, si el otro puede contestar */
      if (!esPica(f) && !esPica(g) && pendiente(g) <= 0 && G.rival === f && (d.tAt || 0) > (G.tAt || 0) && Tv - d.tAt < 2.4) continue;
      if (Tv >= d.espera || (pendiente(g) > 0 && Tv > d.espera - 0.7)) {
        const h = d.otro && d.otro.est === 0 && d.otro.du && libre(d.otro, Tv) && (!d.otro.du.at || d.otro.du.at.hecho) && !(d.otro.du.viene && !d.otro.du.viene.hecho) && Math.hypot(d.otro.du.x - d.x, d.otro.du.z - d.z) < mide(f, d.otro) + 0.5 * T && (pendiente(d.otro) > 0 || azar(f) < 0.4) && !(esPica(f) && d.otro.du.dentro) && !(contraPica(f, d.otro) && !d.dentro) ? d.otro : null;   /* con dos encima, reparte */
        if (h) ataca(f, h, Tv, false);
        else if (pendiente(g) <= 0 && azar(f) < 0.12 && cfg.clip(f, 'tantea')) { haz(f, 'tantea', Tv, 0.9 + 0.3 * azar(f)); d.espera = Tv + 0.5 + 0.3 * azar(f); }
        else ataca(f, g, Tv, false);
      }
    }
    /* lo que se echa adelante el que ataca: justo lo que le falta al arma, medido sobre dónde está el otro ahora */
    for (const f of figs) { const d = f.du; if (!d || f.est !== 0 || !f.lucha) continue; const at = d.at; let lx = 0;
      if (at) { const E = at.E, falta = Math.hypot(at.g.du.x - d.x, at.g.du.z - d.z) - (at.g.lx || 0) - (at.alc + at.meta) * E; if (!at.hecho) at.x = lim(falta, -0.55 * E, 0.6 * E); lx = at.x * (Tv < at.tL ? sv((Tv - at.t0) / Math.max(0.1, at.tL - at.t0)) : 1 - sv((Tv - at.tL - 0.12 - (d.mv && d.mv.clava ? CLAVA : 0)) / Math.max(0.2, at.fin - at.tL - 0.2))); }
      { const q = lx - (f.lx || 0); f.lx = (f.lx || 0) + lim(q, -2.6 * T * dt, 6 * T * dt); }   /* si se queda a medias, vuelve; no salta */
      f.yawD = d.yaw; f.cab = 0; f.lad = 0; }
  }

  /* qué movimiento lleva f: [clip, valor, modo] como en ui-mando.js, o null si no está en la lucha */
  function mov(f, Tv) {
    const d = f.du; if (!d || d.x == null || !f.lucha || f.est !== 0) return null;
    const m = d.mv; if (m && Tv < m.fin) return [m.k, ((m.clava ? Math.min(Tv, m.clava) + Math.max(0, Tv - m.clava - CLAVA) : Tv) - m.t0) * m.vel / m.dur, 'p'];
    if (d.v > 0.12 * T) { const c = cfg.clip(f, d.v > 1.6 * T ? 'trote' : 'acecha'); if (c && c.zancada) return [d.v > 1.6 * T ? 'trote' : 'acecha', d.pie / (c.zancada * cfg.escala(f) / T), 'c']; }
    const g = d.rival, w = d.viene, cerca = cfg.lanza(f) && !esPica(f) && g && g.du && cfg.clip(f, 'apoyo_lanza') && ((w && w.por === 'escudo' && !w.hecho) || dist(d, g.du) < 1.95 * T);   /* con el otro metido dentro, la lanza va en alto: baja, le cruzaría la cabeza */
    return [cerca ? 'apoyo_lanza' : d.gu, Tv * (0.85 + 0.3 * ((f.ph || 0) % 1)) + (f.ph || 0), 's'];
  }
  return { parejas: true, punta, paso, mov, muere() { }, asienta, cuenta, estado: f => f.du && f.du.st };
}
