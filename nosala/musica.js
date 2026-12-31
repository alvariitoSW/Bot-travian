// La música de Nosala: qué pieza suena en cada momento y cómo se pasa de una a otra. Todas están en re, así que se cruzan sin chocar.
//   Desde fuera basta con so.musica('orilla' | 'tarde' | 'noche' | 'alba' | 'tormenta') al empezar cada parte, y so.musica(null) para callarla. sonido.js llama a paso() con lo que ya recibe ambiente().
//   Un momento de dioses: so.musica('alba', {dios: 1}); con dios: 0 se va.
//   viene: la parte que toca después. Su pieza se baja mientras se juega y se abre en cuanto se deja la de ahora: so.musica(null, {viene: 'tarde'}) al cerrar el telón y so.musica('tarde') al abrirlo. Si es la misma pieza, ni empieza de nuevo.
// Regla de la casa: el silencio también avisa. Si algo te busca de cerca la música se calla, y así se oyen sus pasos; solo vuelve, como peligro, cuando ya corre a por ti.
// Nunca se espera a la música: se baja jugando, y si no llega el juego sigue igual. En memoria, dos piezas como mucho.
export const VUELTA = { camino: 79.2, peligro: 52.173900, dioses: 96, hoguera: 90, cueva: 72, travesia: 66 }, PRE = .15; // segundos de cada vuelta; PRE: lo que sobra delante para que el empalme no se oiga
export const VOL = { camino: -9, peligro: -15, dioses: -11, hoguera: -15, cueva: -21, travesia: -10 }; // dB sobre un audio a -18 LUFS
export const COMPAS = { camino: 4.4, hoguera: 3.6, cueva: 6, travesia: 6, dioses: 6, peligro: 4.347825 }; // segundos; cada vuelta tiene compases enteros
const DB = x => 10 ** (x / 20), cl = x => Math.max(0, Math.min(1, x || 0));
export const pieza = cap => ({ tormenta: 'travesia', alba: 'travesia', noche: 'cueva' })[cap] || 'camino';
/** Decide sin tocar nada: m es su memoria {fase, calla, junto, toca, descansa}. Devuelve {n: pieza o null, v: 0..1, entra, sale} en segundos. */
export function elige(m, dt, e) {
  const T = cl(e.tension), noche = e.cap === 'noche', q = (n, v = 1, entra = 5, sale = 4) => ({ n, v, entra, sale });
  if (m.cap !== e.cap) Object.assign(m, { cap: e.cap, fase: 0, calla: 0, junto: false, toca: 0, descansa: 0 });
  if (!e.cap) return q(null, 0, 2, 2);
  // tension llega de oido.js: rondando lejos, casi 0; te oye o te acecha, de .1 a .65; corre a por ti, por encima de .72
  // peligro: entra solo cuando ya te persigue; para irse tiene que pasar un rato tranquilo
  if (noche) {
    if (T > .72) { m.fase = 2; m.calla = 7 } else if (T > .1) { if (m.fase < 2 || (m.calla -= dt) < 0) { m.fase = 1; m.calla = Math.max(m.calla, 6) } } else if (m.fase && (m.calla -= dt) < 0) m.fase = 0;
    if (m.fase === 2) return q('peligro', .55 + .45 * cl((T - .45) / .5), .9, 3);
    if (m.fase === 1) return q(null, 0, 1, 1.2);
  }
  if (cl(e.dios) > .5) return q('dioses', 1, 4, 5);
  // junto al fuego, con margen para que no dude en el borde
  m.junto = cl(e.fuego) > (m.junto ? .3 : .5); const n = m.junto && e.cap !== 'tormenta' ? 'hoguera' : pieza(e.cap);
  if (m.n !== n) { m.n = n; m.toca = 0; m.descansa = 0 }
  // suena una vuelta y un poco más, y descansa: si no para nunca, cansa
  if (m.descansa > 0) { m.descansa -= dt; return q(null, 0, 5, 7) } m.toca += dt; if (m.toca > VUELTA[n] * 1.25) { m.toca = 0; m.descansa = noche ? 45 : 28; return q(null, 0, 5, 7) }
  return q(n, e.cap === 'tormenta' && T > .4 ? .45 : 1, 5, 4)
}
export function musica({ so, trae = async n => { const r = await fetch('musica/' + n + '.mp3'); if (!r.ok) throw new Error('no llega ' + n); return r.arrayBuffer() }, espera = 3 } = {}) {
  const ctx = so.ctx, mesa = ctx.createGain(), D = {}, baja = {}, mal = {}, m = {}; mesa.connect(so.salida); if (so.eco) mesa.connect(so.eco); /* el mismo eco que los ruidos */ let viva = true, reloj = 0, ocupada = false, suena = null, objetivo = null, yaNo = false;
  const crudo = n => baja[n] ??= trae(n).catch(x => { delete baja[n]; mal[n] = reloj + 60; console.warn(x); return null });
  // se descodifica a 32 kHz: a oído es lo mismo y ocupa un tercio menos
  const abre = async n => { if (D[n] || ocupada || mal[n] > reloj) return; ocupada = true; try { const b = await crudo(n); if (b && viva) { const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; const a = await new O(2, 1, 32000).decodeAudioData(b.slice(0)); if (viva) D[n] = { b: a } } } catch (x) { mal[n] = 1e9; console.warn(x) } finally { ocupada = false } };
  const rampa = (g, v, s) => { const t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + s) };
  const apaga = (n, s) => { const d = D[n]; if (!d?.s || d.va) return; d.va = true; rampa(d.g.gain, 0, s); d.fin = reloj + s + .1 };
  const suelta = n => { const d = D[n]; if (d?.s) { d.s.stop(); d.s.disconnect(); d.g.disconnect(); d.s = d.g = null } if (d) d.va = false };
  const enciende = (n, v, s) => { const d = D[n]; if (!d.s) { d.g = ctx.createGain(); d.g.gain.value = 0; d.g.connect(mesa); d.s = ctx.createBufferSource(); d.s.buffer = d.b; d.s.loop = true; d.s.loopStart = PRE; d.s.loopEnd = PRE + VUELTA[n]; d.s.connect(d.g); d.s.start(0, PRE); d.t0 = ctx.currentTime; d.v = -1 } if (d.va || Math.abs(d.v - v) > .04) { rampa(d.g.gain, v * DB(VOL[n]), d.v > 0 && !d.va ? 1 : s); d.v = v; d.va = false } };
  return {
    paso(dt, e = {}) {
      if (!viva || yaNo || ctx.state !== 'running' || !(dt > 0)) return; reloj += Math.min(dt, .25);
      for (const n in D) if (D[n].va && reloj > D[n].fin) suelta(n);
      if (reloj < espera) return; const sig = e.viene && (e.viene === 'noche' ? 'hoguera' : pieza(e.viene)); /* la noche empieza sentado al fuego */ if (sig && !(mal[sig] > reloj) && (suena || !e.cap)) crudo(sig); /* primero, la de ahora */ const o = objetivo = elige(m, Math.min(dt, .25), e), quiere = o.n;
      for (const n in D) if (n !== quiere) apaga(n, o.sale);
      // sitio: la que toca (o la última de calma) y, de noche, la de peligro siempre lista
      const guarda = e.cap === 'noche' ? ['peligro', quiere && quiere !== 'peligro' ? quiere : m.junto ? 'hoguera' : 'cueva'] : [quiere || (e.cap ? m.n : sig)]; for (const n in D) if (!guarda.includes(n) && !D[n].s) delete D[n];
      if (!ocupada) { const f = (quiere && !D[quiere] ? quiere : guarda.find(n => n && !D[n] && !(mal[n] > reloj))); if (f && Object.keys(D).length < 2) abre(f) }
      if (quiere && D[quiere]) enciende(quiere, o.v, o.entra); suena = quiere && D[quiere] ? quiere : null
    },
    pausa() { yaNo = true }, sigue() { yaNo = false },
    nivel(v) { mesa.gain.setTargetAtTime(cl(v), ctx.currentTime, .1) },
    /** segundos hasta el próximo compás de lo que suena, o null si calla: con eso las olas rompen a compás */
    compas() { const d = suena && D[suena], c = COMPAS[suena]; return d?.s && !d.va ? { falta: c - (ctx.currentTime - d.t0) % c, dura: c } : null },
    dice: () => ({ suena, quiere: objetivo?.n ?? null, fase: m.fase, abiertas: Object.keys(D) }),
    tira() { viva = false; for (const n in D) { suelta(n); delete D[n] } for (const n in baja) delete baja[n]; mesa.disconnect() }
  }
}
