/* AQVILA · OB-P1v10a · EL PILOTO del duelo: juega por el jugador (mantiene Escudo cuando el rival arma, suelta y golpea cuando queda abierto).
   Sin pantalla: lo usan la maqueta (&piloto=1), el grabador de vídeos y el programa de medida; también corre en Node.
   Tiene un tiempo de reacción humano: alza el escudo cuando faltan `reaccion` s para el impacto (la ventana de parada es DUELO.ventana = 0,38 s)
   y pulsa Golpear `espera` s después de ver al rival abierto. */
/* CERCA-2 · RITMO IRREGULAR: el piloto ya no golpea a compás. Con una semilla fija (determinista: el mismo vídeo cada vez) cada golpe tiene su propia
   espera: a veces golpea enseguida que el rival queda abierto, a veces se lo piensa, a veces deja pasar la ocasión; y de vez en cuando golpea PRONTO,
   desde la guardia, sin esperar a que el rival se abra (ahí el rival para, bloquea o encaja). La reacción al alzar el escudo también varía.
   P.tiempos guarda cuándo golpeó tu hombre (s de batalla) y P.variacion() da la variación entre golpes (desviación / media de los intervalos). */
function azar(sem) { let a = sem >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function crearPiloto(B, { reaccion = 0.24, espera = 0.12, semilla = 7 } = {}) {   /* 7: en los 10 s del vídeo, un encaje (3,7 s) y un amago del rival (7,5 s); variación 35–39 % */
  const rnd = azar(semilla), P = { golpes: 0, tAbierto: null, golpeado: false, tiempos: [], pronto: 0, deja: 0 };
  /* la espera de este golpe: rápido, pensado o deja pasar la ocasión (s después de verlo abierto; null = no golpea) */
  const sorteaEspera = () => { const u = rnd(); if (u < 0.4) return espera * (0.3 + 0.9 * rnd()); if (u < 0.82) return espera + 0.12 + 0.3 * rnd(); P.deja++; return null; };
  const sorteaPronto = () => { const u = rnd(); return B.t + (u < 0.3 ? 0.12 + 0.35 * rnd() : u < 0.72 ? 0.6 + 1.4 * rnd() : 2.6 + 2.2 * rnd()); };   /* cuándo probará un golpe desde la guardia: enseguida, al rato o tras una pausa larga */
  const golpea = () => { if (B.tu.golpear()) { P.golpes++; P.tiempos.push(+B.t.toFixed(3)); return true; } return false; };
  P.variacion = () => { const t = P.tiempos, iv = t.slice(1).map((x, i) => x - t[i]); if (iv.length < 2) return 0; const m = iv.reduce((a, b) => a + b, 0) / iv.length, sd = Math.sqrt(iv.reduce((a, b) => a + (b - m) ** 2, 0) / iv.length); return sd / m; };
  P.paso = () => {
    const yo = B.tu.hombre(); if (!yo || !yo.vivo) return;
    if (P.tPronto == null) P.tPronto = sorteaPronto();
    /* quien arma un golpe contra mí (el de enfrente o el de la segunda fila que lanza por encima) */
    let arma = null; for (const h of B.hombres) if (h.vivo && h.bando !== yo.bando && h.d && h.d.fase === 'arma' && h.d.rival === yo.id && (!arma || h.d.fin < arma.d.fin)) arma = h;
    if (arma) {
      /* CERCA-1 · cada golpe, su suerte (fija, por turno): en uno de cada dos amagos pica; uno de cada tres golpes de verdad lo alza PRONTO; el resto, a tiempo.
         CERCA-2: y la reacción de cada golpe varía (0,8–1,3 veces la de siempre) */
      if (P.t0 !== arma.d.t0) { P.t0 = arma.d.t0; P.re = reaccion * (0.8 + 0.5 * rnd()); if (arma.d.amago) P.nA = (P.nA || 0) + 1; else P.nG = (P.nG || 0) + 1; }
      if (arma.d.amago) { if (P.nA % 2 === 1 && !yo.escudo.alzado && B.t >= arma.d.corta - P.re) { B.tu.escudo(true); P.picados = (P.picados || 0) + 1; } return; }
      const re = P.nG % 3 === 2 ? reaccion + 0.32 : P.re;
      if (!yo.escudo.alzado && B.t >= arma.d.fin - re) B.tu.escudo(true);
      return;
    }
    const r = yo.rival || B.rivalDe(yo);
    if (r && r.vivo && r.d.fase === 'abierto') {
      if (P.tAbierto == null) { P.tAbierto = B.t; P.esp = sorteaEspera(); if (yo.escudo.alzado) B.tu.escudo(false); }
      if (!P.golpeado && P.esp != null && B.t >= P.tAbierto + P.esp) { if (golpea()) { P.golpeado = true; P.tPronto = sorteaPronto(); } }
      return;
    }
    if (!r || r.d.fase !== 'golpe') { P.tAbierto = null; P.golpeado = false; if (yo.escudo.alzado && B.t > yo.escudo.desde + 0.5) B.tu.escudo(false); }
    /* CERCA-2 · el golpe pronto: desde la guardia, con el rival en guardia y sin el escudo alzado */
    if (r && r.vivo && !yo.escudo.alzado && (r.d.fase === 'guardia' || r.d.fase === 'espera') && B.t >= P.tPronto) { if (golpea()) P.pronto++; P.tPronto = sorteaPronto(); }
  };
  return P;
}
