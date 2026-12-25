/* AQVILA — JG1: LA PIZARRA DEL GENERAL, solo lógica. Corre en Node y en el navegador (global `Pizarra`).
   QUÉ ES. Antes de una batalla pendiente de la campaña, el jugador hace su plan en el móvil: en qué ala va cada cuerpo de tropa
   (izquierda, centro, derecha), una orden por ala y qué hacer «si cae un flanco». El plan se guarda en la partida, dentro de la
   batalla pendiente (s.pending[i].plan), y viaja con ella al exportar. La batalla del simulador (js/simulador.js) empieza con ese
   despliegue (aplicar) y, si el jugador no la juega, «la resuelve el legado» con el plan (jugar). Sin azar propio: mismo plan y
   misma semilla, mismo resultado.
   Historia: los romanos formaban en triplex acies con la caballería en las alas (Polibio 6.21-26; Livio 8.8). Que el general
   reparta los cuerpos entre alas, las órdenes por ala y la orden «si cae un flanco» son LICENCIA DE JUEGO.

   API: VERSION · ALAS · ORDENES · SI_CAE · fichasDe(units) · nuevo(units, clave) · valido(plan, units) · arreglar(plan, units)
        mover(plan, fichaId, ala) · ordenar(plan, ala, k) · siCae(plan, k) · reparto(plan) · resumen(plan)
        aplicar(S, plan) · jugar(S, plan) · CAIDO
   plan = { v: 1, clave, fichas: [{ id, t, n, ala }], ordenes: [k, k, k], siCae: k, tocado: bool }
   Una ficha es un cuerpo de tropa (p. ej. «Hastati II», 300 hombres). ala: 0 izquierda, 1 centro, 2 derecha (vistas desde Roma). */
(function (root) {
  'use strict';
  let D = root.DATA, Z = root.Simulador, BR = root.BatallaRapida;
  if (typeof require !== 'undefined') {
    try { if (!D) D = require('./data.js'); } catch (e) { /* sin datos */ }
    try { if (!Z) Z = require('./simulador.js'); } catch (e) { /* sin simulador */ }
    try { if (!BR) BR = require('./batalla-rapida.js'); } catch (e) { /* sin batalla rápida */ }
  }
  const sim = () => Z || root.Simulador, br = () => BR || root.BatallaRapida, UN = () => ((D || root.DATA || {}).UNITS) || {};

  const VERSION = 1;
  const ALAS = ['Ala izquierda', 'Centro', 'Ala derecha'];
  /* Órdenes de ala al empezar. «Reserva» espera quieta hasta que el enemigo se acerca o se rompe una línea propia (plan 'reserva' del simulador) */
  const ORDENES = [
    { k: 'avanzar', n: 'Avanzar', d: 'Van de frente contra el enemigo.' },
    { k: 'aguantar', n: 'Aguantar', d: 'Se quedan firmes y esperan el choque.' },
    { k: 'flanquear', n: 'Flanquear', d: 'Rodean al enemigo por el costado.' },
    { k: 'cargar', n: 'Cargar', d: 'Se lanzan a la carrera desde el principio.' },
    { k: 'reserva', n: 'Reserva', d: 'Esperan atrás y entran si el enemigo llega o una línea se rompe.' }
  ];
  /* Si un ala propia cae (le quedan menos de CAIDO de sus hombres en pie, o ningún cuerpo firme), las otras alas cambian de orden una vez */
  const SI_CAE = [
    { k: 'aguantar', n: 'Las otras alas aguantan', d: 'Nadie se mueve: se cierra filas y se resiste.' },
    { k: 'cargar', n: 'Todo o nada: cargar', d: 'Las otras alas cargan para decidir antes de que te rodeen.' },
    { k: 'retirarse', n: 'Retirada a tiempo', d: 'Se da la batalla por perdida y se salva al ejército.' }
  ];
  const CAIDO = 0.4;
  const PIEZA = 360;   /* hombres por ficha, aprox.; licencia de juego (un cuerpo cómodo de mover en la pantalla) */
  const MAX_FICHAS = 3;
  const PLAN_SIM = { avanzar: 'avanzar', aguantar: 'aguantar', flanquear: 'envolver', cargar: 'avanzar', reserva: 'reserva' };
  const num = k => ['', 'I', 'II', 'III', 'IV', 'V'][k] || String(k);
  const clsDe = t => (UN()[t] && UN()[t].cls) || 'inf';
  const nombreDe = t => (UN()[t] && UN()[t].n) || t;
  const okOrden = k => ORDENES.some(o => o.k === k), okSiCae = k => SI_CAE.some(o => o.k === k);

  /* Las fichas de un ejército: cada tropa en 1–3 cuerpos. Reparto inicial como el despliegue clásico: la infantería de centro a las alas,
     la caballería a las alas, los tiradores delante del centro y luego de las alas. */
  function fichasDe(units) {
    const r = []; const tipos = Object.keys(units || {}).filter(t => units[t] > 0);
    const orden = t => ({ rng: 0, inf: 1, ele: 2, cav: 3 })[clsDe(t)] ?? 1;
    tipos.sort((a, b) => orden(a) - orden(b) || (units[b] - units[a]) || (a < b ? -1 : 1));
    let cab = 0;
    for (const t of tipos) {
      const n = Math.round(units[t]), k = clsDe(t) === 'cav' && n >= 60 ? 2 : Math.max(1, Math.min(MAX_FICHAS, Math.round(n / PIEZA)));   /* la caballería, a las dos alas */
      for (let i = 0; i < k; i++) {
        const q = i < k - 1 ? Math.floor(n / k) : n - Math.floor(n / k) * (k - 1);
        let ala;
        if (clsDe(t) === 'cav') ala = (cab++ % 2) ? 2 : 0;
        else ala = k === 1 ? 1 : k === 2 ? [0, 2][i] : [0, 1, 2][i];
        r.push({ id: t + '-' + (i + 1), t, n: q, ala, nombre: nombreDe(t) + (k > 1 ? ' ' + num(i + 1) : '') });
      }
    }
    return r;
  }
  function nuevo(units, clave) {
    return { v: VERSION, clave: clave || '', fichas: fichasDe(units), ordenes: ['avanzar', 'avanzar', 'avanzar'], siCae: 'aguantar', tocado: false };
  }
  /* ¿El plan vale para este ejército? Mismas tropas y en la misma cantidad (si cambian, hay que rehacerlo) */
  function valido(plan, units) {
    if (!plan || typeof plan !== 'object' || plan.v !== VERSION || !Array.isArray(plan.fichas) || !Array.isArray(plan.ordenes) || plan.ordenes.length !== 3) return false;
    if (!plan.ordenes.every(okOrden) || !okSiCae(plan.siCae)) return false;
    const suma = {};
    for (const f of plan.fichas) { if (!f || typeof f.t !== 'string' || !(f.n > 0) || ![0, 1, 2].includes(f.ala)) return false; suma[f.t] = (suma[f.t] || 0) + f.n; }
    if (!units) return true;
    const ks = Object.keys(units).filter(t => units[t] > 0);
    return ks.length === Object.keys(suma).length && ks.every(t => suma[t] === Math.round(units[t]));
  }
  /* Rehace las fichas si el ejército cambió, conservando las órdenes y, por tropa, el ala de la primera ficha */
  function arreglar(plan, units) {
    if (valido(plan, units)) return plan;
    const p = nuevo(units, plan && plan.clave);
    if (plan && Array.isArray(plan.ordenes) && plan.ordenes.length === 3 && plan.ordenes.every(okOrden)) p.ordenes = plan.ordenes.slice();
    if (plan && okSiCae(plan.siCae)) p.siCae = plan.siCae;
    if (plan && Array.isArray(plan.fichas)) for (const f of p.fichas) { const v = plan.fichas.find(x => x && x.id === f.id && [0, 1, 2].includes(x.ala)); if (v) f.ala = v.ala; }
    p.tocado = !!(plan && plan.tocado);
    return p;
  }
  function mover(plan, id, ala) {
    const f = plan.fichas.find(x => x.id === id); if (!f) return 'Ese cuerpo no está en el plan';
    if (![0, 1, 2].includes(ala)) return 'Ala desconocida';
    f.ala = ala; plan.tocado = true; return '';
  }
  function ordenar(plan, ala, k) { if (![0, 1, 2].includes(ala)) return 'Ala desconocida'; if (!okOrden(k)) return 'Orden desconocida'; plan.ordenes[ala] = k; plan.tocado = true; return ''; }
  function siCae(plan, k) { if (!okSiCae(k)) return 'Orden desconocida'; plan.siCae = k; plan.tocado = true; return ''; }
  /* hombres de cada tropa en cada ala: { tropa: [izq, centro, der] } */
  function reparto(plan) { const r = {}; for (const f of plan.fichas) { (r[f.t] = r[f.t] || [0, 0, 0])[f.ala] += f.n; } return r; }
  function resumen(plan) {
    const nom = k => (ORDENES.find(o => o.k === k) || {}).n || k;
    return [0, 1, 2].map(a => { const fs = plan.fichas.filter(f => f.ala === a); return ALAS[a] + ': ' + (fs.length ? fs.map(f => f.nombre).join(', ') : 'nadie') + ' · ' + nom(plan.ordenes[a]); })
      .concat('Si cae un flanco: ' + ((SI_CAE.find(o => o.k === plan.siCae) || {}).n || plan.siCae));
  }

  /* ---------- en la batalla ---------- */
  /* Coloca a los manípulos de Roma (lado 0) del estado S según el plan: cada tropa se reparte entre alas en la proporción del plan
     (si la maniobra cambió los números, vale la proporción) y cada ala forma su bloque, de izquierda a derecha, sin mover las líneas
     de profundidad (tiradores delante, hastati, príncipes, triarios). Pone los planes de ala del simulador y las cargas iniciales. */
  function aplicar(S, plan) {
    const Zs = sim(); if (!S || !plan || !Zs) return S;
    const mios = S.man.filter(u => u.lado === 0); if (!mios.length) return S;
    const rep = reparto(plan);
    /* 1. el ala de cada manípulo: por tropa, de izquierda a derecha, llenando el cupo de hombres de cada ala */
    const porT = {}; for (const u of mios) (porT[u.tropa] = porT[u.tropa] || []).push(u);
    for (const t in porT) {
      const us = porT[t].sort((a, b) => a.x - b.x || a.id - b.id), tot = us.reduce((s, u) => s + u.n0, 0), cuota = rep[t] || [0, tot, 0], ct = cuota[0] + cuota[1] + cuota[2] || 1;
      const lim = [cuota[0] / ct * tot, (cuota[0] + cuota[1]) / ct * tot]; let acc = 0;
      for (const u of us) { const mid = acc + u.n0 / 2; acc += u.n0; u.ala = mid < lim[0] ? 0 : mid < lim[1] ? 1 : 2; }
    }
    /* 2. filas: por profundidad (y redondeada); cada ala ocupa su tramo del frente */
    const HUECO = 4, ENTRE = 24;
    const filas = {}; for (const u of mios) { const k = Math.round(u.y / 5) * 5; (filas[k] = filas[k] || []).push(u); }
    const anchoAla = [0, 0, 0];
    const fr = u => Zs.frente(u);
    for (const k in filas) for (let a = 0; a < 3; a++) { const us = filas[k].filter(u => u.ala === a); const w = us.reduce((s, u) => s + fr(u), 0) + HUECO * Math.max(0, us.length - 1); if (w > anchoAla[a]) anchoAla[a] = w; }
    const vis = [0, 1, 2].filter(a => anchoAla[a] > 0), tot = vis.reduce((s, a) => s + anchoAla[a], 0) + ENTRE * Math.max(0, vis.length - 1);
    const centro = [0, 0, 0]; let x = -tot / 2;
    for (const a of [0, 1, 2]) { if (!anchoAla[a]) continue; centro[a] = x + anchoAla[a] / 2; x += anchoAla[a] + ENTRE; }
    for (const k in filas) for (let a = 0; a < 3; a++) {
      const us = filas[k].filter(u => u.ala === a);
      /* la caballería, al extremo de fuera de su ala; en el centro, a los dos lados */
      const cab = us.filter(u => clsDe(u.tropa) === 'cav'), resto = us.filter(u => clsDe(u.tropa) !== 'cav').sort((p, q) => p.x - q.x || p.id - q.id);
      let lista;
      if (a === 0) lista = cab.concat(resto); else if (a === 2) lista = resto.concat(cab);
      else { const iz = cab.filter((u, i) => i % 2 === 0), de = cab.filter((u, i) => i % 2 === 1); lista = iz.concat(resto, de); }
      const w = lista.reduce((s, u) => s + fr(u), 0) + HUECO * Math.max(0, lista.length - 1); let px = centro[a] - w / 2;
      for (const u of lista) { const lx = px + fr(u) / 2; px += fr(u) + HUECO; u.x = lx; u.dest = null; u.orden = 'quieto'; }
    }
    /* 3. quién sigue a quién (segunda y tercera línea tras la de delante, en su ala) */
    for (const u of mios) {
      if (u.linea !== 2 && u.linea !== 3) continue;
      let mejor = -1, d = 1e9;
      for (const v of mios) { if (v.ala !== u.ala || v.linea !== u.linea - 1) continue; const dd = Math.abs(v.x - u.x); if (dd < d) { d = dd; mejor = v.id; } }
      u.tras = mejor;
    }
    /* 4. órdenes de ala */
    S.planes[0] = plan.ordenes.map(k => PLAN_SIM[k] || 'avanzar');
    const B = br();
    if (B) {
      const R = { S, ronda: 1, fase: 'planear', tFin: 0, ordAla: plan.ordenes.map(k => k === 'reserva' ? 'aguantar' : k), ordUni: {}, resto: 0 };
      for (let a = 0; a < 3; a++) if (plan.ordenes[a] === 'cargar') B.ordenarAla(R, a, 'cargar');
    }
    S.pizarra = { siCae: plan.siCae, hecho: false, hombres0: [0, 1, 2].map(a => mios.filter(u => u.ala === a).reduce((s, u) => s + u.n0, 0)) };
    return S;
  }
  /* ¿Ha caído alguna ala? Devuelve su número o -1 */
  function alaCaida(S) {
    const P = S.pizarra; if (!P) return -1;
    const vivo = u => u.estado === 'firme' || u.estado === 'duda';
    for (let a = 0; a < 3; a++) {
      if (!(P.hombres0[a] > 0)) continue;
      const us = S.man.filter(u => u.lado === 0 && u.ala === a), firmes = us.filter(vivo), n = firmes.reduce((s, u) => s + u.n, 0);
      if (!firmes.length || n < CAIDO * P.hombres0[a]) return a;
    }
    return -1;
  }
  /* El legado juega la batalla con el plan: la deja correr y, la primera vez que cae un ala, da la orden «si cae un flanco». Devuelve S */
  const TROZO = 5;
  function jugar(S, plan) {
    const Zs = sim(); if (!S.pizarra && plan) aplicar(S, plan);
    let guarda = 0;
    while (S.fase !== 'fin' && S.t < S.limite && guarda++ < 2000) {
      Zs.avanzar(S, Math.min(TROZO, S.limite - S.t));
      const P = S.pizarra; if (!P || P.hecho || S.fase === 'fin') continue;
      const caida = alaCaida(S); if (caida < 0) continue;
      P.hecho = true; P.caida = caida; P.t = S.t;
      if (P.siCae === 'retirarse') { Zs.retirarse(S); break; }
      const B = br(); if (!B) continue;
      const R = { S, ronda: 1, fase: 'planear', tFin: 0, ordAla: S.planes[0].slice(), ordUni: {}, resto: 0 };
      for (let a = 0; a < 3; a++) if (a !== caida) B.ordenarAla(R, a, P.siCae);
    }
    if (S.fase !== 'fin') Zs.avanzar(S, Math.max(0, S.limite - S.t) + 1);
    return S;
  }

  const P = { VERSION, ALAS, ORDENES, SI_CAE, CAIDO, fichasDe, nuevo, valido, arreglar, mover, ordenar, siCae, reparto, resumen, aplicar, alaCaida, jugar };
  root.Pizarra = P;
  if (typeof module !== 'undefined') module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
