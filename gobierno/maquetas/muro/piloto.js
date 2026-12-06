/* AQVILA · OB-P1v10a · EL PILOTO del duelo: juega por el jugador (mantiene Escudo cuando el rival arma, suelta y golpea cuando queda abierto).
   Sin pantalla: lo usan la maqueta (&piloto=1), el grabador de vídeos y el programa de medida; también corre en Node.
   Tiene un tiempo de reacción humano: alza el escudo cuando faltan `reaccion` s para el impacto (la ventana de parada es DUELO.ventana = 0,38 s)
   y pulsa Golpear `espera` s después de ver al rival abierto. */
export function crearPiloto(B, { reaccion = 0.24, espera = 0.12 } = {}) {
  const P = { golpes: 0, tAbierto: null, golpeado: false };
  P.paso = () => {
    const yo = B.tu.hombre(); if (!yo || !yo.vivo) return;
    /* quien arma un golpe contra mí (el de enfrente o el de la segunda fila que lanza por encima) */
    let arma = null; for (const h of B.hombres) if (h.vivo && h.bando !== yo.bando && h.d && h.d.fase === 'arma' && h.d.rival === yo.id && (!arma || h.d.fin < arma.d.fin)) arma = h;
    if (arma) {
      /* CERCA-1 · cada golpe, su suerte (fija, por turno): en uno de cada dos amagos pica; uno de cada tres golpes de verdad lo alza PRONTO; el resto, a tiempo */
      if (P.t0 !== arma.d.t0) { P.t0 = arma.d.t0; if (arma.d.amago) P.nA = (P.nA || 0) + 1; else P.nG = (P.nG || 0) + 1; }
      if (arma.d.amago) { if (P.nA % 2 === 1 && !yo.escudo.alzado && B.t >= arma.d.corta - reaccion) { B.tu.escudo(true); P.picados = (P.picados || 0) + 1; } return; }
      const re = P.nG % 3 === 2 ? reaccion + 0.32 : reaccion;
      if (!yo.escudo.alzado && B.t >= arma.d.fin - re) B.tu.escudo(true);
      return;
    }
    const r = yo.rival || B.rivalDe(yo);
    if (r && r.vivo && r.d.fase === 'abierto') {
      if (P.tAbierto == null) { P.tAbierto = B.t; if (yo.escudo.alzado) B.tu.escudo(false); }
      if (!P.golpeado && B.t >= P.tAbierto + espera) { if (B.tu.golpear()) { P.golpeado = true; P.golpes++; } }
      return;
    }
    if (!r || r.d.fase !== 'golpe') { P.tAbierto = null; P.golpeado = false; if (yo.escudo.alzado && B.t > yo.escudo.desde + 0.5) B.tu.escudo(false); }
  };
  return P;
}
