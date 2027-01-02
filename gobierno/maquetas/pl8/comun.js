/* PL8 · piezas comunes de las maquetas. Usa el dibujo de js/politeia-arte.js (solo lectura). */
const A = window.POLITEIA_ARTE, ART = '../../../assets/politeia/';
const P = new URLSearchParams(location.search).get('p') || 'mapa';
const CASAS = [
  { id: 'caballo', nombre: 'Caballo', quien: 'Terratenientes de la llanura', jefe: 'Megacles', quiere: 'Que no se perdonen las deudas', recuerda: 'Le hiciste pagar el grano', trato: -1, voto: 'no', votos: 5, cara: 'mal' },
  { id: 'delfin', nombre: 'Delfín', quien: 'Navieros de la costa', jefe: 'Hipónico', quiere: 'Un tratado con Corinto', recuerda: 'Nada aún', trato: 0, voto: 'duda', votos: 4, cara: '' },
  { id: 'carnero', nombre: 'Carnero', quien: 'Pastores del monte', jefe: 'Lico', quiere: 'Perdonar las deudas', recuerda: 'Cumpliste: arbitraje', trato: 2, voto: 'si', votos: 5, cara: 'bien' },
  { id: 'gallo', nombre: 'Gallo', quien: 'Hoplitas del campo', jefe: 'Aristón', quiere: 'Ir a por Salamina', recuerda: 'Dejaste crecer las deudas', trato: 0, voto: 'duda', votos: 3, cara: '' }
];
const PUEBLO = { nombre: 'Pueblo', quien: 'Jornaleros y endeudados', voto: 'si', votos: 4 };
const VOTO = { si: 'Sí', no: 'No', duda: 'Duda' };
const emb = (id, t) => A.casa(id, t || 44);
const cara = (k, t) => A.cara(k, t || 22);
function jarra(nom, v, col, d) {
  const dd = d ? '<em style="font-style:normal;color:' + (d > 0 ? '#b6d36a' : '#ff8a70') + '"> ' + (d > 0 ? '▲' : '▼') + Math.abs(d) + '</em>' : '';
  return '<div class="jarra"><div class="j"><i style="height:' + v * 10 + '%;background:' + col + '"></i></div><div><small>' + nom + '</small><b>' + v + '</b>' + dd + '</div></div>';
}
function barra(op) {
  op = op || {};
  const pasos = op.pasos == null ? 3 : op.pasos;
  let p = ''; for (let i = 0; i < 3; i++) p += '<i class="' + (i < pasos ? '' : 'no') + '"></i>';
  return '<div class="barra"><div class="f1"><b class="tit">Atenas · 594 a.C.</b><span class="medio"><span class="sol"></span>Medio año 1 de 10</span></div>' +
    '<div class="jarras">' + jarra('Concordia', 5, 'var(--conc)') + jarra('Bonanza', 3, 'var(--bon)') + jarra('Lazos', 1, 'var(--laz)') +
    (op.sinPasos ? '' : '<div class="pasos" style="flex-direction:column;gap:3px"><small style="font-size:12px">Pasos</small><span style="display:flex;gap:4px">' + p + '</span></div>') + '</div></div>';
}
const problema = (extra) => '<div class="probl"><div class="ic"><img src="' + ART + 'hito-deudas.svg" width="40" height="40" style="border-radius:50%" alt=""></div><div><b>Las deudas ahogan al campo</b><span>' +
  '<span class="llama"></span><span class="llama"></span><span class="llama"></span> ' + (extra || 'Si no se arregla, la concordia baja.') + '</span></div></div>';
function hemiciclo(conv) {
  // 21 votos en tres arcos, coloreados por casa y por voto
  const orden = [];
  CASAS.concat([PUEBLO]).forEach(c => { for (let i = 0; i < c.votos; i++) orden.push(conv && conv[c.id] ? conv[c.id] : c.voto); });
  orden.sort((a, b) => ({ si: 0, duda: 1, no: 2 })[a] - ({ si: 0, duda: 1, no: 2 })[b]);
  const col = { si: '#7a9a3c', no: '#b3261e', duda: '#8c7b66' };
  const arcos = [[5, 60], [7, 85], [9, 110]], pos = []; let s = '';
  arcos.forEach(([n, r]) => { for (let i = 0; i < n; i++) { const a = Math.PI - (i + .5) * Math.PI / n; pos.push([a, 150 + r * Math.cos(a), 130 - r * Math.sin(a)]); } });
  pos.sort((p, q) => q[0] - p[0]).forEach((p, k) => s += '<circle cx="' + p[1].toFixed(1) + '" cy="' + p[2].toFixed(1) + '" r="10" fill="' + col[orden[k]] + '" stroke="#f4e7c8" stroke-width="2"/>');
  return '<svg viewBox="0 0 300 140" width="100%" style="max-height:150px">' + s + '<rect x="130" y="112" width="40" height="22" rx="3" fill="#cf6a34" stroke="#f4e7c8" stroke-width="2"/><text x="150" y="128" text-anchor="middle" font-size="11" fill="#1b1210">bema</text></svg>';
}
function trato(v) { let s = ''; for (let i = -3; i <= 3; i++) { if (!i) continue; s += '<i class="' + (i < 0 && v <= i ? 'm' : i > 0 && v >= i ? 'b' : '') + '"></i>'; } return '<div class="trato">' + s + '</div>'; }
