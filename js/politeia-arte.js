/* AQVILA — PL5 Politeia: el arte de cerámica griega. Solo dibujo (cadenas SVG); sin lógica y sin tocar la pantalla.
   Estilo: figuras negras sobre barro (frisos y vasija) y figuras rojas sobre barniz negro (iconos redondos), con meandros,
   lengüetas, rayos y blanco añadido para las mujeres, como en la cerámica ática del siglo VI a.C. Obra propia de AQVILA
   (CC BY-SA 3.0, ver assets/politeia/LICENSE.txt): las ideas son de la cerámica real; ningún dibujo se copia de otro juego.
   API (window.POLITEIA_ARTE): escena, tipoEscena, rotuloEscena, friso, icono, mini, casa, juez, vasija, emblemaFin, piedras, COL. */
(function (root) {
  'use strict';
  const N = '#1b1210', T = '#cf6a34', T2 = '#de8a4f', O = '#e3a548', C = '#f4e7c8', R = '#8e2a22';
  const COL = { negro: N, barro: T, barroClaro: T2, ocre: O, crema: C, rojo: R };
  const f1 = n => (Math.round(n * 10) / 10);

  // ---------- Figura humana de perfil (mira a la derecha; suelo en y=0, alto ~54) ----------
  // o: m (1 derecha, -1 izquierda), k (escala), s (sentado), b (brazo: alto, frente, punta, bajo, boca, oido), mujer, sinBarba,
  //    baston, gorro (pétaso de viajero), col (color del cuerpo; por defecto negro), inc (color de las incisiones), y (suelo)
  function fig(x, o) {
    o = o || {}; const m = o.m || 1, k = o.k || 1, col = o.col || N, inc = o.inc || (col === N ? T : N), piel = o.mujer ? C : col;
    const dy = o.s ? 9 : 0, hy = dy;   // sentado: la cabeza baja
    let s = '';
    if (o.s) {
      s += '<path d="M-10 -15H7M-8 -15l-2 15M5 -15l2 15" stroke="' + col + '" stroke-width="2" fill="none" stroke-linecap="round"/>'
        + '<path d="M-6 -30Q0 -33 5 -30L6 -19H13L14 -3H8L7 -12H-7Z" fill="' + col + '"/><path d="M8 -3h6l3 3h-9z" fill="' + piel + '"/>'
        + '<path d="M-3 -30L4 -14M-6 -22L5 -19" stroke="' + inc + '" stroke-width=".8" fill="none"/>';
    } else {
      s += '<path d="M-6 -40Q0 -43 6 -40L8 -3H-8Z" fill="' + col + '"/><path d="M-6 -3h5v3h-7zM2 -3h4l3 3h-7z" fill="' + piel + '"/>'
        + '<path d="M-3 -40L5 -4M1 -41L7 -16M-5 -26L-7 -4" stroke="' + inc + '" stroke-width=".8" fill="none"/>'
        + '<path d="M-7.6 -7H7.6" stroke="' + (col === N ? R : inc) + '" stroke-width="1.6"/>';
    }
    // cabeza
    s += '<g transform="translate(0 ' + hy + ')"><path d="M-1.6 -45h3.2v5h-3.2z" fill="' + piel + '"/><circle cx=".5" cy="-48.6" r="4.6" fill="' + piel + '"/><path d="M4.6 -50.2l2.5 2-2.7 .9z" fill="' + piel + '"/>';
    if (o.mujer) s += '<path d="M-4.4 -47a5 5 0 0 1 7.6 -5.6q-3.2 .6 -4 3.2q-.6 3.6 -3.6 2.4z" fill="' + N + '"/><circle cx="-4.6" cy="-46" r="2.4" fill="' + N + '"/><circle cx="2.8" cy="-49.4" r=".8" fill="' + N + '"/>';
    else {
      if (!o.sinBarba) s += '<path d="M.6 -45.4l4.8 -1.4-1 6.2z" fill="' + col + '"/>';
      s += '<circle cx="-4" cy="-47" r="2.1" fill="' + col + '"/><path d="M-3.9 -51.2Q.5 -53.6 4.6 -51.4" stroke="' + (col === N ? R : inc) + '" stroke-width="1.2" fill="none"/><circle cx="2.7" cy="-49.5" r=".9" fill="' + inc + '"/>';
    }
    if (o.gorro) s += '<path d="M-7.5 -51.5h16l-4.2 -1.2q-3.6 -4.6 -7.6 0z" fill="' + col + '"/>';
    s += '</g>';
    // brazo
    const B = { alto: 'M4 -38L10 -42L13 -52', frente: 'M4 -38L10 -33L17 -34', punta: 'M4 -38L11 -39L19 -40', bajo: 'M4 -38L6 -29L5 -21', boca: 'M4 -38L9 -36L6.5 -44.5', oido: 'M4 -38L11 -40L12 -47' }[o.b];
    if (B) { s += '<path d="' + B + '" transform="translate(0 ' + (o.s ? 8 : 0) + ')" stroke="' + piel + '" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'; }
    if (o.baston) s += '<path d="M12 -48V0" stroke="' + col + '" stroke-width="1.8" stroke-linecap="round"/><path d="M4 -37L12 -34" stroke="' + piel + '" stroke-width="3" stroke-linecap="round"/>';
    return '<g transform="translate(' + f1(x) + ' ' + (o.y || 0) + ') scale(' + f1(m * k) + ' ' + k + ')">' + s + '</g>';
  }
  const en = (x, y, s, k, m) => '<g transform="translate(' + f1(x) + ' ' + f1(y || 0) + ') scale(' + f1((m || 1) * (k || 1)) + ' ' + (k || 1) + ')">' + s + '</g>';

  // ---------- Objetos (suelo en y=0) ----------
  const OBJ = {
    bema: c => '<path d="M-10 0h20v-5h-3v-5h-14v5h-3z" fill="' + c + '"/>',
    urna: (c, i) => '<path d="M-5 -27h10l-1.5 4q9 4 9 12q0 7 -6 11h-13q-6 -4 -6 -11q0 -8 9 -12z" fill="' + c + '"/><path d="M-11.5 -12h23" stroke="' + i + '" stroke-width="1.4"/><path d="M-10 -8h20" stroke="' + R + '" stroke-width="2"/><path d="M-9 -19q-6 -1 -5 5M9 -19q6 -1 5 5" stroke="' + c + '" stroke-width="2" fill="none"/>',
    altar: (c, i) => '<path d="M-8 0v-13h16v13zM-10.5 -13h21v-3.4h-21z" fill="' + c + '"/><path d="M-5 -9h10M-5 -5h10" stroke="' + i + '" stroke-width=".8"/><path d="M-5 -16.4q-2 -6 2 -9q-1 4 2 5q0 -6 4 -9q-1 5 2 8q2 3 -1 5z" fill="' + R + '"/><path d="M-1 -16.4q-1 -3 1.5 -5q0 3 2 5z" fill="' + O + '"/>',
    tripode: (c, i) => '<path d="M-8 0L-5 -22M8 0L5 -22M0 0V-20" stroke="' + c + '" stroke-width="2.2" stroke-linecap="round"/><path d="M-10 -24h20q0 8 -10 8q-10 0 -10 -8z" fill="' + c + '"/><circle cx="-7" cy="-27" r="2.6" fill="none" stroke="' + c + '" stroke-width="1.5"/><circle cx="7" cy="-27" r="2.6" fill="none" stroke="' + c + '" stroke-width="1.5"/><path d="M-8 -21h16" stroke="' + i + '" stroke-width=".8"/>',
    humo: c => '<path d="M0 0q-5 -5 0 -10q5 -5 0 -10M6 -2q-4 -4 0 -8" stroke="' + c + '" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".8"/>',
    columna: (c, i) => '<path d="M-5 0v-40h10v40zM-8 -40h16v-3h-16zM-7 0h14v-2h-14z" fill="' + c + '"/><path d="M-2.4 -3v-36M0 -3v-36M2.4 -3v-36" stroke="' + i + '" stroke-width=".7"/>',
    saco: c => '<path d="M-4 -11q-5 4 -4 8q1 3 4 3h8q3 0 4 -3q1 -4 -4 -8z" fill="' + c + '"/><path d="M-4 -11l-1.6 -3h11.2l-1.6 3z" fill="' + R + '"/>',
    copa: (c, i) => '<path d="M-11 -14h22q-1 8 -11 8q-10 0 -11 -8zM-1.2 -6h2.4v4h-2.4zM-5 -2h10v2h-10z" fill="' + c + '"/><path d="M-11 -13q-5 0 -4 4M11 -13q5 0 4 4" stroke="' + c + '" stroke-width="1.6" fill="none"/><path d="M-9 -11.6h18" stroke="' + i + '" stroke-width=".8"/>',
    cratera: (c, i) => '<path d="M-9 -22h18l-1 3q4 3 3 8q-1 6 -6 8h2v3h-14v-3h2q-5 -2 -6 -8q-1 -5 3 -8z" fill="' + c + '"/><path d="M-9.5 -11h19M-9 -16h18" stroke="' + i + '" stroke-width=".9"/><path d="M-9 -14q-5 0 -4 5M9 -14q5 0 4 5" stroke="' + c + '" stroke-width="1.8" fill="none"/>',
    anfora: (c, i) => '<path d="M-3 -24h6l-.6 5q6 3 6 10q0 6 -4.4 9h-8q-4.4 -3 -4.4 -9q0 -7 6 -10z" fill="' + c + '"/><path d="M-3 -22q-5 0 -5 6M3 -22q5 0 5 6" stroke="' + c + '" stroke-width="1.5" fill="none"/><path d="M-8 -9h16" stroke="' + i + '" stroke-width=".9"/>',
    antorcha: c => '<path d="M-1.3 0v-22h2.6v22z" fill="' + c + '"/><path d="M-4 -22q-2 -7 3 -11q-1 5 2 6q1 -4 3 -5q1 6 -1 10z" fill="' + R + '"/><path d="M-1 -22q0 -3 1.6 -5q1 3 .6 5z" fill="' + O + '"/>',
    olivo: (c, k) => '<path d="M0 0Q4 -12 0 -26" stroke="' + c + '" stroke-width="1.5" fill="none"/>' + [[-1, -5, -1], [3, -9, 1], [-1, -13, -1], [3, -17, 1], [0, -21, -1], [1, -25, 1]].map(p => '<path d="M' + (p[0] + 1) + ' ' + p[1] + 'q' + p[2] * 7 + ' -5 ' + p[2] * 9 + ' 0q' + -p[2] * 3 + ' 3 ' + -p[2] * 9 + ' 0z" fill="' + c + '"/>').join('') + (k ? '<circle cx="5" cy="-6" r="1.6" fill="' + R + '"/><circle cx="-4" cy="-15" r="1.6" fill="' + R + '"/>' : ''),
    corona: (c, r) => { let s = '<circle r="' + r + '" fill="none" stroke="' + c + '" stroke-width="1.2"/>'; for (let a = 20; a < 340; a += 26) s += '<path d="M0 0q3 -5 0 -9q-3 4 0 9z" transform="rotate(' + a + ') translate(0 ' + (-r + 2) + ') rotate(' + (a < 180 ? 60 : -60) + ')" fill="' + c + '"/>'; return s + '<path d="M-2 ' + (r - 1) + 'l-3 6M2 ' + (r - 1) + 'l3 6" stroke="' + R + '" stroke-width="1.6" stroke-linecap="round"/>'; },
    balanza: c => '<path d="M0 0v-28M-14 -24h28M-6 0h12" stroke="' + c + '" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M-14 -24l-5 10M-14 -24l5 10M14 -24l-5 10M14 -24l5 10" stroke="' + c + '" stroke-width="1" fill="none"/><path d="M-20 -14h12q0 5 -6 5q-6 0 -6 -5zM8 -14h12q0 5 -6 5q-6 0 -6 -5z" fill="' + c + '"/>',
    ostrakon: (c, i) => '<path d="M-10 -3l2 -11l9 -5l10 6l-2 11l-9 4z" fill="' + c + '"/><path d="M-5 -10l8 -2M-4 -6l9 -1M-3 -13l5 -1" stroke="' + i + '" stroke-width="1"/>',
    tabla: (c, i) => '<path d="M-9 -22h18v22h-18z" fill="' + c + '"/><path d="M-6 -17h12M-6 -12h12M-6 -7h8" stroke="' + i + '" stroke-width="1.1"/>',
    nave: (c, i) => '<path d="M-27 -15q1 9 9 11h26q10 -1 19 -13q-7 6 -13 6h-30q-7 0 -11 -4z" fill="' + c + '"/><path d="M-1 -8v-27" stroke="' + c + '" stroke-width="1.8"/><path d="M-12 -34h22v17h-22z" fill="' + C + '" stroke="' + c + '" stroke-width="1.2"/><path d="M-1 -34v17" stroke="' + R + '" stroke-width="2.4"/><circle cx="19" cy="-9" r="1.7" fill="' + C + '"/><circle cx="19" cy="-9" r=".7" fill="' + c + '"/><path d="M-14 -4l-3 6M-7 -4l-3 6M0 -4l-3 6M7 -4l-3 6" stroke="' + c + '" stroke-width="1"/><path d="M-27 -15q-3 -4 0 -8" stroke="' + c + '" stroke-width="1.8" fill="none"/>',
    olas: (c, w) => { let d = 'M' + (-w / 2) + ' 0'; for (let x = -w / 2; x < w / 2; x += 8) d += 'q2 -4 4 0q2 4 4 0'; return '<path d="' + d + '" stroke="' + c + '" stroke-width="1.4" fill="none"/>'; },
    piedra: (c, x, y) => '<ellipse cx="' + x + '" cy="' + y + '" rx="2.6" ry="2" fill="' + c + '" stroke="' + N + '" stroke-width=".6"/>',
    mano: c => '<path d="M-5 0v-12q0 -2 1.6 -2t1.6 2v-9q0 -1.8 1.6 -1.8t1.6 1.8v-1q0 -1.8 1.6 -1.8t1.6 1.8v2q0 -1.6 1.5 -1.6t1.5 1.6v14q0 6 -6 6z" fill="' + c + '"/><path d="M-5 -6l-4 -5q-1.4 -1.6 .2 -2.6q1.4 -.8 2.6 .8l2 2.6z" fill="' + c + '"/>',
    ojo: (c, i) => '<path d="M-17 0q17 -15 34 0q-17 12 -34 0z" fill="' + c + '"/><circle r="6.4" fill="' + i + '"/><circle r="3.4" fill="' + c + '"/><path d="M-19 -7q19 -15 38 -1" stroke="' + c + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
    sol: c => { let s = '<circle r="6.5" fill="' + c + '"/>'; for (let a = 0; a < 360; a += 30) s += '<path d="M0 -9.5l1.8 -6h-3.6z" transform="rotate(' + a + ')" fill="' + c + '"/>'; return s; },
    serpiente: (c, i) => '<path d="M-14 6q-4 -8 4 -9q8 -1 6 -8q-2 -7 6 -8q7 0 6 6" stroke="' + c + '" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 -13l5 -3M8 -13l6 1" stroke="' + R + '" stroke-width="1.2" stroke-linecap="round"/><circle cx="6.6" cy="-16.5" r=".9" fill="' + i + '"/>',
    cabeza: (c, i) => '<circle r="9" fill="' + c + '"/><path d="M8 -3l5 4l-5 2zM1 7l9 -1l-2 9zM-4 8h7v9h-7z" fill="' + c + '"/><circle cx="-8" cy="3" r="4" fill="' + c + '"/><path d="M-8 -5Q0 -10 8.6 -5" stroke="' + R + '" stroke-width="2" fill="none"/><path d="M2 -2.6q2.6 -2 5 0q-2.6 2 -5 0z" fill="' + i + '"/>',
    cetro: c => '<path d="M0 12v-30" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/><path d="M-5 -14q0 -6 5 -6t5 6q0 -3 -5 -3t-5 3zM-4 -19q4 -7 8 0" stroke="' + c + '" stroke-width="1.8" fill="none"/><circle cy="-22" r="2" fill="' + c + '"/>',
    lanza: c => '<path d="M-12 12L10 -10" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/><path d="M15 -15l-9 2l7 7z" fill="' + c + '"/>',
    huella: c => '<path d="M-3 9q-3 -8 0 -16q3 -4 6 0q2 6 -1 10q1 4 -1 6q-2 2 -4 0z" fill="' + c + '"/>',
    lingote: (c, i) => '<path d="M-8 4l3 -8h10l3 8z" fill="' + c + '"/><path d="M-4 -1h8" stroke="' + i + '" stroke-width="1"/>',
    llama: () => '<path d="M0 8q-7 -1 -5 -9q1 3 3 3q-2 -7 3 -11q0 5 3 7q3 4 1 8q-1 2 -5 2z" fill="' + R + '"/><path d="M0 8q-3 -2 0 -7q3 4 0 7z" fill="' + O + '"/>',
    nudo: c => '<path d="M-8 -2q-3 -6 3 -6q6 0 5 8M8 2q3 6 -3 6q-6 0 -5 -8M-9 6l5 -4M9 -6l-5 4" stroke="' + c + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
  };

  // ---------- Animales de las casas (suelo en y=0, miran a la derecha) ----------
  const ANIMAL = {
    caballo: (c, i) => '<ellipse cx="0" cy="-19" rx="13" ry="6.6" fill="' + c + '"/><path d="M6 -22L12 -36l7 -3l5 7l-4 1.4l-3 -1l-3 13z" fill="' + c + '"/><path d="M13 -37l1 -5l2.6 3.6z" fill="' + c + '"/><path d="M-10 -16L-12 0M-6 -14L-5 0M7 -14L6 0M10 -16L14 -1" stroke="' + c + '" stroke-width="2.6" stroke-linecap="round"/><path d="M-13 -21q-8 3 -8 15" stroke="' + c + '" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M9 -24l5 -12M-4 -24v10" stroke="' + i + '" stroke-width=".9"/><circle cx="18.6" cy="-35" r=".9" fill="' + i + '"/>',
    delfin: (c, i) => '<path d="M-20 -6q6 -20 26 -17q10 2 15 9l5 1l-5 2q-8 -1 -14 0q-12 2 -18 12l-2 -6l-8 2z" fill="' + c + '"/><path d="M-2 -22l1 -8l8 9z" fill="' + c + '"/><path d="M2 -12l-2 7l6 -5z" fill="' + c + '"/><circle cx="15" cy="-15.6" r="1" fill="' + i + '"/><path d="M-12 -8q8 -10 22 -9" stroke="' + i + '" stroke-width=".8" fill="none"/>',
    carnero: (c, i) => '<ellipse cx="-1" cy="-17" rx="13" ry="8" fill="' + c + '"/><path d="M8 -22l8 -4l6 4l-1 6l-6 1z" fill="' + c + '"/><path d="M-9 -11L-10 0M-4 -10L-4 0M5 -10L5 0M9 -11L11 0" stroke="' + c + '" stroke-width="2.6" stroke-linecap="round"/><path d="M12 -25q-6 -3 -6 3q0 5 5 4q3 -1 2 -4q-1 -2 -3 -1" stroke="' + O + '" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="17.6" cy="-22" r=".9" fill="' + i + '"/><path d="M-9 -20q2 -3 4 0q2 -3 4 0q2 -3 4 0M-8 -15q2 -3 4 0q2 -3 4 0q2 -3 4 0" stroke="' + i + '" stroke-width=".8" fill="none"/>',
    gallo: (c, i) => '<path d="M-6 -8q-4 -8 4 -14l3 -8q4 -3 6 2l-1 9q4 8 -3 12q-5 2 -9 -1z" fill="' + c + '"/><path d="M-4 -12q-10 -2 -14 -16q4 6 9 6q-5 -6 -4 -12q3 8 9 10q-2 -6 0 -10q3 8 6 14z" fill="' + c + '"/><path d="M7 -30q0 -5 3 -4q1 -4 4 -1q2 -1 2 3z" fill="' + R + '"/><path d="M15 -27l5 2l-5 1.4z" fill="' + O + '"/><path d="M13 -24q2 4 -1 6" stroke="' + R + '" stroke-width="2" fill="none"/><path d="M-1 -8V0M4 -8V0M-1 0h-3M-1 0h3M4 0h-3M4 0h3" stroke="' + c + '" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="-28.6" r=".9" fill="' + i + '"/><path d="M-2 -14q5 2 6 -6" stroke="' + i + '" stroke-width=".8" fill="none"/>',
    lechuza: (c, i) => '<path d="M-9 -2q-4 -12 0 -24l3 -4l6 3l6 -3l3 4q4 12 0 24q-9 5 -18 0z" fill="' + c + '"/><circle cx="-4.4" cy="-21" r="4" fill="' + C + '"/><circle cx="4.4" cy="-21" r="4" fill="' + C + '"/><circle cx="-4.4" cy="-21" r="1.8" fill="' + N + '"/><circle cx="4.4" cy="-21" r="1.8" fill="' + N + '"/><path d="M0 -19l-1.6 3h3.2z" fill="' + O + '"/><path d="M-5 -12h2M-1 -12h2M3 -12h2M-6 -8h2M-2 -8h2M2 -8h2M-4 -4h2M0 -4h2" stroke="' + i + '" stroke-width="1.1" stroke-linecap="round"/><path d="M-4 0v2M0 0v2M4 0v2" stroke="' + c + '" stroke-width="1.4"/>'
  };
  ANIMAL.tuya = ANIMAL.lechuza;

  // ---------- Escenas (caja 72x60, suelo en y=56). Figura negra sobre barro ----------
  const G = 56, P = (x, o) => fig(x, Object.assign({ y: G, k: 0.94 }, o)), ob = (x, id, k, m, a, b) => en(x, G, OBJ[id](a || N, b || T), k || 1, m);
  const acostado = (x, mujer) => en(x, G, '<path d="M-22 -13H22M-20 -13V0M20 -13V0" stroke="' + N + '" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M-22 -13v-7h4v7zM-20 -17h40v4h-40z" fill="' + N + '"/><path d="M-18 -15h36" stroke="' + R + '" stroke-width="1.4"/>'
    + '<path d="M-13 -17q0 -10 8 -12l4 2l-2 6h22q3 0 3 4z" fill="' + N + '"/><path d="M-5 -26L12 -19M0 -21h14" stroke="' + T + '" stroke-width=".8" fill="none"/>'
    + '<g transform="translate(-8 16)"><circle cx=".5" cy="-48.6" r="4.6" fill="' + N + '"/><path d="M4.6 -50.2l2.5 2-2.7 .9zM.6 -45.4l4.8 -1.4-1 6.2z" fill="' + N + '"/><circle cx="-4" cy="-47" r="2.1" fill="' + N + '"/><circle cx="2.7" cy="-49.5" r=".9" fill="' + T + '"/><path d="M-3.9 -51.2Q.5 -53.6 4.6 -51.4" stroke="' + R + '" stroke-width="1.2" fill="none"/></g>'
    + '<path d="M-4 -24L4 -27L9 -31" stroke="' + N + '" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' + en(10, -32, OBJ.copa(N, T), .5)
    + '<path d="M-6 0v-8h14v8M-8 -8h18" stroke="' + N + '" stroke-width="1.6" fill="none"/><circle cx="-1" cy="-10" r="1.8" fill="' + R + '"/><circle cx="4" cy="-10" r="1.8" fill="' + O + '"/>');
  const ESC = {
    inicio: () => ob(20, 'columna', .8) + en(20, G - 35, ANIMAL.lechuza(N, T), .66) + en(50, G, OBJ.olivo(N, 1), 1.3),
    agenda: () => P(16, { baston: 1, gorro: 1 }) + ob(38, 'tabla', .9) + P(58, { m: -1, s: 1 }),
    hablar: () => ob(16, 'bema') + fig(16, { y: G - 10, k: .78, b: 'alto' }) + P(42, { m: -1, s: 1 }) + P(61, { m: -1, s: 1, sinBarba: 1 }),
    favor: () => P(22, { b: 'frente' }) + P(50, { m: -1, b: 'frente', sinBarba: 1 }) + en(36, G - 42, OBJ.nudo(R), .55),
    pagar: () => P(18, { b: 'frente' }) + en(36, G - 28, OBJ.saco(N), 1) + P(54, { m: -1, b: 'frente' }) + ob(36, 'bema', .7),
    banquete: () => acostado(30) + en(61, G, OBJ.cratera(N, T), .8) + en(54, 12, OBJ.corona(N, 6), .9),
    rumor: () => P(16, { b: 'boca' }) + P(36, { m: -1, b: 'oido', sinBarba: 1 }) + P(60, { m: -1, s: 1 }),
    espiar: () => P(14, { b: 'oido' }) + ob(26, 'columna', 1.15) + P(46, { b: 'frente' }) + P(64, { m: -1, sinBarba: 1 }),
    enviado: () => P(12, { gorro: 1, baston: 1, sinBarba: 1 }) + en(48, G - 2, OBJ.nave(N, T), .72) + en(48, G, OBJ.olas(N, 40), 1),
    ofrenda: () => P(14, { b: 'frente' }) + en(27, G - 34, OBJ.copa(N, T), .5) + ob(40, 'altar', 1.2) + P(62, { m: -1, mujer: 1, b: 'alto' }),
    oraculo: () => P(12, { b: 'alto' }) + ob(48, 'tripode', 1.2) + fig(49, { y: G - 14, k: .78, mujer: 1, b: 'frente', m: -1 }) + en(30, G - 8, OBJ.humo(N), 1.5) + en(66, G - 26, OBJ.humo(N), 1.1),
    regalo: () => P(16, { b: 'frente' }) + en(31, G - 30, OBJ.anfora(N, T), .9) + ob(54, 'tripode', 1.2) + en(54, G - 34, OBJ.humo(N), 1),
    huesped: () => P(10, { b: 'alto' }) + P(33, { m: -1, gorro: 1, sinBarba: 1, b: 'frente' }) + en(57, G - 2, OBJ.nave(N, T), .52) + en(57, G, OBJ.olas(N, 28), 1),
    boda: () => en(8, G, OBJ.antorcha(N), 1.4) + P(24, { b: 'frente' }) + P(48, { m: -1, mujer: 1, b: 'frente' }) + en(64, G, OBJ.antorcha(N), 1.4),
    discurso: () => ob(14, 'bema') + fig(14, { y: G - 10, k: .78, b: 'alto' }) + P(36, { m: -1, sinBarba: 1 }) + P(51, { m: -1 }) + P(66, { m: -1, sinBarba: 1 }),
    orador: () => P(12, { baston: 1 }) + ob(40, 'bema', 1.1) + fig(40, { y: G - 11, k: .76, m: -1, b: 'alto', sinBarba: 1 }) + P(62, { m: -1, s: 1 }),
    convencer: () => P(18, { b: 'frente' }) + en(36, G - 30, OBJ.saco(N), .8) + P(54, { m: -1, s: 1, b: 'boca' }),
    voto: () => P(12, { b: 'frente' }) + ob(36, 'urna', 1.15) + P(60, { m: -1, b: 'frente', sinBarba: 1 }) + OBJ.piedra(C, 27, G - 35) + OBJ.piedra(N, 45, G - 35) + OBJ.piedra(C, 36, G - 39),
    debate: () => P(14, { b: 'punta' }) + ob(36, 'bema', .9) + P(58, { m: -1, b: 'alto', sinBarba: 1 }) + OBJ.piedra(C, 30, G - 12) + OBJ.piedra(C, 36, G - 12) + OBJ.piedra(N, 42, G - 12),
    juicio: () => P(10, { b: 'punta' }) + P(34, { m: -1, sinBarba: 1 }) + P(51, { m: -1, s: 1 }) + P(65, { m: -1, s: 1, sinBarba: 1 }),
    testigo: () => en(14, G - 2, OBJ.nave(N, T), .5) + en(14, G, OBJ.olas(N, 26), 1) + P(36, { gorro: 1, sinBarba: 1, b: 'alto' }) + P(60, { m: -1, s: 1, baston: 1 }),
    recuento: () => P(10, { s: 1, b: 'frente' }) + ob(34, 'bema', 1.3) + OBJ.piedra(C, 27, G - 15) + OBJ.piedra(C, 33, G - 15) + OBJ.piedra(C, 30, G - 19) + OBJ.piedra(N, 40, G - 15) + en(48, G - 20, OBJ.urna(N, T), .7) + P(62, { m: -1, b: 'punta', sinBarba: 1 }),
    heraldo: () => ob(14, 'columna', .9) + P(32, { baston: 1, gorro: 1, b: 'alto' }) + P(52, { m: -1, sinBarba: 1 }) + P(65, { m: -1, mujer: 1 }),
    defensa: () => P(14, { s: 1, baston: 1 }) + P(40, { m: -1, b: 'alto' }) + en(60, G, OBJ.balanza(N), 1),
    veredicto: () => P(11, { s: 1 }) + en(36, G, OBJ.balanza(N), 1.15) + P(61, { m: -1, s: 1 }) + OBJ.piedra(C, 22, G - 36) + OBJ.piedra(N, 50, G - 36),
    sinjuicio: () => P(12, { s: 1 }) + en(36, G, OBJ.olivo(N, 1), 1.4) + P(60, { m: -1, s: 1, sinBarba: 1 }),
    ostracismo: () => en(20, G - 6, OBJ.ostrakon(N, T), 1.4) + P(46, { baston: 1, gorro: 1 }) + en(66, G, OBJ.saco(N), .8),
    discordia: () => P(12, { b: 'alto' }) + en(22, G - 32, OBJ.antorcha(N), .9) + P(34, { b: 'alto', sinBarba: 1 }) + en(44, G - 32, OBJ.antorcha(N), .9) + P(60, { m: -1, b: 'punta' }) + en(47, G - 2, OBJ.llama(), 1),
    pueblo: () => P(10, {}) + P(27, { sinBarba: 1, b: 'alto' }) + P(46, { m: -1, mujer: 1 }) + P(62, { m: -1 }),
    rival: () => P(14, { b: 'boca' }) + P(34, { m: -1, sinBarba: 1 }) + en(58, G, ANIMAL.gallo(N, T), .8, -1),
    tuya: () => P(18, { b: 'frente' }) + en(50, G, ANIMAL.lechuza(N, T), 1),
    sigue: () => en(8, G, OBJ.olivo(N, 1), 1.1) + P(34, { b: 'alto' }) + en(46, 10, OBJ.corona(N, 6.5), 1) + en(60, G, ANIMAL.lechuza(N, T), .8),
    desterrado: () => en(8, G, OBJ.saco(N), .8) + P(22, { baston: 1, gorro: 1 }) + en(54, G - 2, OBJ.nave(N, T), .62) + en(54, G, OBJ.olas(N, 34), 1),
    revuelta: () => P(10, { b: 'alto' }) + en(20, G - 32, OBJ.antorcha(N), .9) + P(32, { b: 'alto', sinBarba: 1 }) + en(56, G, OBJ.columna(N, T), .8) + en(56, G - 34, OBJ.llama(), 1.5) + en(67, G - 4, OBJ.llama(), 1)
  };
  const escena = t => (ESC[t] || ESC.pueblo)();
  // De una escena de la crónica {tipo, texto, quien} al dibujo que le toca y a su rótulo corto
  const CLAVES = [[/^Atenas, año|^Empieza/, 'inicio', 'Empieza el año'], [/ presenta «/, 'agenda', 'Agenda'], [/agita la calle|se alza|revuelta|no consigue lo que quería/, 'discordia', 'Descontento'],
    [/regalo al oráculo/i, 'regalo', 'Regalo'], [/oráculo/i, 'oraculo', 'Oráculo'], [/testigo|habla ante los jueces/i, 'testigo', 'Testigo'], [/huésped/i, 'huesped', 'Huésped'], [/boda/i, 'boda', 'Boda'],
    [/banquete/i, 'banquete', 'Banquete'], [/rumor/i, 'rumor', 'Rumor'], [/esp[ií]a/i, 'espiar', 'Espías'], [/ofrenda/i, 'ofrenda', 'Ofrenda'], [/ostracismo|óstraco/i, 'ostracismo', 'Ostracismo'], [/Nadie te acusa/, 'sinjuicio', 'Sin juicio'],
    [/^Hablas en el Consejo| empuja | habla (a favor|en contra)/, 'hablar', 'Consejo'], [/^Cobras un favor|un favor a/, 'favor', 'Favor'], [/^Debate de|^Sobre «|^Preguntas a|^No preguntas/, 'debate', 'Debate'],
    [/piedras de voto/, 'pagar', 'Compra de votos'], [/^Pagas|paga a los jueces|reparte plata/, 'pagar', 'Pago'], [/enviado|manda un barco/, 'enviado', 'Enviado'], [/discurso/i, 'discurso', 'Discurso'], [/^Subes a|orador/, 'orador', 'Orador'],
    [/^Convences/, 'convencer', 'Trato'], [/cuentas/, 'veredicto', 'Cuentas'], [/^Niegas/, 'defensa', 'Defensa'], [/^Contraatacas/, 'juicio', 'Contraataque'], [/cargo del año/, 'sigue', 'Cargo'], [/^Dejas pasar/, 'pueblo', 'Espera']];
  function clave(x) {
    if (x.tipo === 'voto') return ['voto', 'Votación']; if (x.tipo === 'veredicto') return ['veredicto', 'Sentencia']; if (x.tipo === 'juicio') return ['juicio', 'Acusación'];
    if (x.tipo === 'fin') return [/destierr/.test(x.texto) ? 'desterrado' : /revuelta|se alza/.test(x.texto) ? 'revuelta' : 'sigue', 'Final'];
    for (const c of CLAVES) if (c[0].test(x.texto)) return [c[1], c[2]];
    return x.tipo === 'tuya' ? ['tuya', 'Tu casa'] : x.tipo === 'rival' ? ['rival', 'Rival'] : ['pueblo', 'La ciudad'];
  }
  const ALT = { voto: 'recuento', juicio: 'defensa', pagar: 'convencer', hablar: 'discurso', debate: 'orador', agenda: 'heraldo', rumor: 'rival', banquete: 'tuya', discordia: 'pueblo' };
  const tipoEscena = x => clave(x)[0], rotuloEscena = x => clave(x)[1];

  // ---------- Adornos ----------
  // Meandro (greca) que corre de x a x+w, alto h
  function meandro(x, y, w, h, c, g) {
    const u = h * 1.25, n = Math.max(1, Math.round(w / u)), s = w / n; let d = '';
    for (let k = 0; k < n; k++) { const a = x + k * s; d += 'M' + f1(a) + ' ' + f1(y + h) + 'V' + f1(y) + 'H' + f1(a + s * .8) + 'V' + f1(y + h * .72) + 'H' + f1(a + s * .3) + 'V' + f1(y + h * .36) + 'H' + f1(a + s * .55); }
    return '<path d="' + d + '" stroke="' + c + '" stroke-width="' + (g || f1(h * .16)) + '" fill="none" stroke-linecap="square"/>';
  }
  function lenguas(x, y, w, h, n) { let s = ''; const a = w / n; for (let k = 0; k < n; k++) s += '<path d="M' + f1(x + k * a + a * .14) + ' ' + y + 'h' + f1(a * .72) + 'v' + f1(h * .55) + 'q0 ' + f1(h * .45) + ' -' + f1(a * .36) + ' ' + f1(h * .45) + 'q-' + f1(a * .36) + ' 0 -' + f1(a * .36) + ' -' + f1(h * .45) + 'z" fill="' + (k % 2 ? R : N) + '"/>'; return s; }
  function rayos(x, y, w, h, n) { let d = ''; const a = w / n; for (let k = 0; k < n; k++) d += 'M' + f1(x + k * a + a * .12) + ' ' + y + 'L' + f1(x + k * a + a / 2) + ' ' + (y - h) + 'L' + f1(x + (k + 1) * a - a * .12) + ' ' + y + 'z'; return '<path d="' + d + '" fill="' + N + '"/>'; }
  function capullos(x, y, w, n, c) { let s = ''; const a = w / n; for (let k = 0; k < n; k++) { const cx = x + k * a + a / 2, up = k % 2 ? 1 : -1; s += '<path d="M' + f1(cx) + ' ' + y + 'q' + f1(a * .34) + ' ' + f1(up * 7) + ' 0 ' + f1(up * 14) + 'q-' + f1(a * .34) + ' ' + f1(-up * 7) + ' 0 ' + f1(-up * 14) + 'z" fill="' + c + '"/><path d="M' + f1(cx - a / 2) + ' ' + y + 'q' + f1(a / 4) + ' ' + f1(-up * 6) + ' ' + f1(a / 2) + ' 0" stroke="' + c + '" stroke-width="1.2" fill="none"/><circle cx="' + f1(cx + a / 2) + '" cy="' + y + '" r="1.5" fill="' + R + '"/>'; } return s; }
  const roseta = (x, y, r, c) => { let s = '<circle cx="' + x + '" cy="' + y + '" r="' + f1(r * .3) + '" fill="' + R + '"/>'; for (let a = 0; a < 360; a += 45) s += '<ellipse cx="' + x + '" cy="' + f1(y - r * .66) + '" rx="' + f1(r * .2) + '" ry="' + f1(r * .36) + '" fill="' + c + '" transform="rotate(' + a + ' ' + x + ' ' + y + ')"/>'; return s; };
  const ESTACION = [   // flor, sol, racimo, lluvia (en un redondel negro)
    '<circle r="2" fill="' + O + '"/>' + [0, 72, 144, 216, 288].map(a => '<ellipse cy="-4" rx="1.9" ry="2.8" fill="' + C + '" transform="rotate(' + a + ')"/>').join(''),
    en(0, 0, OBJ.sol(O), .44),
    '<path d="M0 -6v3" stroke="' + C + '" stroke-width="1"/>' + [[-2.4, -1.5], [2.4, -1.5], [0, -2], [-1.2, 1.6], [1.2, 1.6], [0, 4.6]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.9" fill="' + R + '" stroke="' + C + '" stroke-width=".5"/>').join(''),
    '<path d="M-5 -2q1 -4 5 -4q5 0 5 4z" fill="' + C + '"/><path d="M-3 1l-1 4M0 1l-1 4M3 1l-1 4" stroke="' + C + '" stroke-width="1.1" stroke-linecap="round"/>'
  ];

  // ---------- Friso de cada lugar (340x92): tres o cuatro escenas entre meandros ----------
  const FRISO = { consejo: ['agenda', 'hablar', 'favor', 'pagar'], casa: ['banquete', 'rumor', 'tuya'], agora: ['rumor', 'espiar', 'ostracismo', 'pueblo'], asamblea: ['discurso', 'voto', 'convencer', 'debate'],
    tribunal: ['juicio', 'testigo', 'veredicto'], santuario: ['ofrenda', 'oraculo', 'regalo'], puerto: ['enviado', 'huesped', 'boda'] };
  function banda(lista, alt) {   // escenas sueltas en una banda de barro con meandro arriba y raya abajo
    const n = lista.length, w = 340, a = w / n; let s = '';
    lista.forEach((t, k) => { s += en(k * a + (a - 72) / 2, 14, escena(t), 1); if (k) s += roseta(f1(k * a), 44, 7, N); });
    return '<svg class="pt-friso" viewBox="0 0 340 92" width="340" height="92" role="img" aria-label="' + (alt || '') + '" preserveAspectRatio="xMidYMid meet"><rect width="340" height="92" fill="' + T + '"/><rect width="340" height="92" fill="url(#pt-barro)" opacity=".5"/>'
      + '<rect width="340" height="11" fill="' + N + '"/>' + meandro(0, 2.4, 340, 6.4, T, 1.5) + '<path d="M0 71.4h340" stroke="' + N + '" stroke-width="2.2"/><rect y="76" width="340" height="16" fill="' + N + '"/>' + lenguasBajo(340) + s + '</svg>';
  }
  function lenguasBajo(w) { let d = ''; for (let x = 4; x < w; x += 9) d += 'M' + x + ' 79v6q0 4 3 4t3 -4v-6z'; return '<path d="' + d + '" fill="' + T + '"/>'; }
  const friso = (lugar, alt) => banda(FRISO[lugar] || ['pueblo', 'pueblo', 'pueblo'], alt);

  // ---------- Iconos redondos (figura roja sobre negro), caja 56 ----------
  const ICO = {
    hablar: c => en(-2, 21, OBJ.bema(c), 1) + fig(-2, { y: 11, k: .56, b: 'alto', col: c }),
    favor: c => fig(-9, { y: 19, k: .66, b: 'frente', col: c }) + fig(9, { y: 19, k: .66, b: 'frente', m: -1, col: c, sinBarba: 1 }),
    pagar: c => en(0, 12, OBJ.saco(c), 2.1), comprar: c => en(-5, 10, OBJ.saco(c), 1.6) + OBJ.piedra(C, 11, 2) + OBJ.piedra(C, 15, 9) + OBJ.piedra(C, 8, 12),
    pagar_jueces: c => en(-6, 12, OBJ.saco(c), 1.5) + en(9, 14, OBJ.balanza(c), .7), convencer: c => fig(-8, { y: 19, k: .66, b: 'boca', col: c }) + fig(10, { y: 19, k: .66, s: 1, m: -1, col: c }),
    banquete: c => en(0, 12, OBJ.copa(c, N), 1.7), rumor: c => en(-7, 2, OBJ.cabeza(c, N), .9) + '<path d="M9 -6q4 6 0 12M14 -10q7 10 0 20" stroke="' + c + '" stroke-width="2" fill="none" stroke-linecap="round"/>',
    espiar: c => en(0, 4, OBJ.ojo(c, N), 1), enviado: c => en(-13, 0, OBJ.cetro(c), 1) + en(6, 14, OBJ.nave(c, N), .56),
    ofrenda: c => en(0, 17, OBJ.altar(c, N), 1.5), oraculo: c => en(0, 19, OBJ.tripode(c, N), 1.25) + en(0, -16, OBJ.humo(c), .9),
    inclinar: c => en(-9, 18, OBJ.anfora(c, N), 1.3) + en(10, 18, OBJ.tripode(c, N), .9), huesped: c => en(0, 12, OBJ.nave(c, N), .78) + en(0, 16, OBJ.olas(c, 36), 1),
    boda: c => en(-11, 18, OBJ.antorcha(c), 1.1) + en(11, 18, OBJ.antorcha(c), 1.1) + en(0, 2, OBJ.nudo(c), .7),
    discurso: c => en(-8, 20, OBJ.bema(c), .9) + fig(-8, { y: 11, k: .6, b: 'alto', col: c }) + fig(12, { y: 20, k: .5, m: -1, col: c, sinBarba: 1 }),
    orador: c => fig(-2, { y: 20, k: .7, baston: 1, col: c }), negar: c => en(0, 14, OBJ.mano(c), 1.5),
    contraatacar: c => en(0, 0, OBJ.lanza(c), 1.25), corinto: c => en(0, 17, OBJ.cratera(c, N), 1.45), megara: c => en(-4, 0, OBJ.lanza(c), 1.1) + en(8, 16, OBJ.columna(c, N), .6), egina: c => en(0, 6, ANIMAL.delfin(c, N), .95), testigo: c => fig(0, { y: 20, k: .7, gorro: 1, b: 'alto', col: c, sinBarba: 1 }),
    dar_cuentas: c => en(0, 16, OBJ.tabla(c, N), 1.4), ceder_cargo: c => en(-6, 2, OBJ.cetro(c), 1) + en(9, 4, OBJ.corona(c, 7), .9),
    ostracismo: c => en(0, 14, OBJ.ostrakon(c, N), 1.6), preguntar: c => fig(-4, { y: 20, k: .7, b: 'punta', col: c }),
    verdad: c => en(0, 0, OBJ.sol(c), 1.15), callar: c => en(-2, 0, OBJ.cabeza(c, N), 1.1) + '<path d="M9 -8v20" stroke="' + C + '" stroke-width="3.4" stroke-linecap="round"/>', mentir: c => en(0, 6, OBJ.serpiente(c, N), 1.15),
    vasija: c => en(0, 19, OBJ.anfora(c, N), 1.6), salir: c => '<path d="M-9 -9L9 9M9 -9L-9 9" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/>'
  };
  function icono(id, tam, color) {
    const c = color || T2, t = tam || 56, d = (ICO[id] || ICO.hablar)(c);
    return '<svg class="pt-ico" viewBox="-28 -28 56 56" width="' + t + '" height="' + t + '" aria-hidden="true"><circle r="27" fill="' + N + '"/><circle r="24.4" fill="none" stroke="' + c + '" stroke-width="1.1"/><circle r="27" fill="none" stroke="' + R + '" stroke-width="1.6"/>' + d + '</svg>';
  }
  // Iconos pequeños de las cifras (sin fondo): pasos, plata, fama, favor, discordia
  const MINI = { pasos: c => en(-3, 0, OBJ.huella(c), .9) + en(5, -1, OBJ.huella(c), .9, -1), plata: c => en(0, 3, OBJ.lingote(c, N), 1) + en(0, -4, OBJ.lingote(c, N), .8), fama: c => en(0, 0, OBJ.corona(c, 7), 1), favor: c => en(0, 0, OBJ.nudo(c), .9), discordia: () => en(0, 1, OBJ.llama(), 1.1) };
  const mini = (id, tam, color) => '<svg class="pt-mini-ico" viewBox="-12 -12 24 24" width="' + (tam || 16) + '" height="' + (tam || 16) + '" aria-hidden="true">' + (MINI[id] || MINI.pasos)(color || C) + '</svg>';
  // Emblema de una casa: su animal en un escudo redondo
  function casa(id, tam, sel) {
    const a = ANIMAL[id] || ANIMAL.lechuza, t = tam || 44;
    return '<svg class="pt-casa" viewBox="-28 -28 56 56" width="' + t + '" height="' + t + '" aria-hidden="true"><circle r="27" fill="' + (id === 'tuya' ? R : N) + '"/><circle r="22.5" fill="' + T + '"/><circle r="22.5" fill="none" stroke="' + N + '" stroke-width="1.4"/>' + en(id === 'tuya' || id === 'lechuza' ? 0 : -1, 15, a(N, T), 1) + (sel ? '<circle r="27" fill="none" stroke="' + C + '" stroke-width="2.4"/>' : '') + '</svg>';
  }
  // Juez del tribunal: sentado, con su piedra de voto del color de cómo te mira (>0 bien, 0 regular, <0 mal)
  function juez(inc, tam) {
    const c = inc > 0 ? '#6f8a35' : inc < 0 ? '#b3261e' : O, t = tam || 60;
    return '<svg class="pt-juez-img" viewBox="0 0 60 72" width="' + t + '" height="' + f1(t * 1.2) + '" aria-hidden="true"><rect width="60" height="72" rx="6" fill="' + T + '"/><rect width="60" height="72" rx="6" fill="url(#pt-barro)" opacity=".5"/><rect y="62" width="60" height="10" fill="' + N + '"/><path d="M0 62h60" stroke="' + N + '" stroke-width="2"/>'
      + fig(34, { y: 62, k: 1, m: -1, s: 1, b: inc > 0 ? 'alto' : inc < 0 ? 'punta' : 'frente', sinBarba: false }) + '<circle cx="13" cy="' + (inc > 0 ? 14 : inc < 0 ? 28 : 30) + '" r="7.5" fill="' + c + '" stroke="' + N + '" stroke-width="2"/>'
      + (inc > 0 ? '<path d="M9.4 14l2.6 2.8l4.6 -5.4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' : inc < 0 ? '<path d="M10 25l6 6M16 25l-6 6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' : '<path d="M9.6 30h6.8" stroke="' + N + '" stroke-width="2" stroke-linecap="round"/>') + '</svg>';
  }
  // Montón de piedras de voto (blancas a favor, negras en contra)
  function piedras(n, claro, max) {
    const k = Math.max(0, Math.min(max || 10, Math.abs(n))), w = Math.max(1, k) * 11 + 4; let s = '';
    for (let i = 0; i < k; i++) s += '<ellipse cx="' + (8 + i * 11) + '" cy="' + (i % 2 ? 8 : 10) + '" rx="5" ry="4" fill="' + (claro ? C : N) + '" stroke="' + N + '" stroke-width="1.2"' + (n < 0 ? ' opacity=".45"' : '') + '/>';
    return '<svg class="pt-piedras-img" viewBox="0 0 ' + w + ' 18" width="' + w + '" height="18" aria-hidden="true">' + s + '</svg>';
  }
  // Emblema grande del final del año (tondo de copa): sigue, desterrado, revuelta
  function emblemaFin(r) {
    const t = r === 'desterrado' ? 'desterrado' : r === 'revuelta' ? 'revuelta' : 'sigue';
    return '<svg class="pt-tondo" viewBox="-60 -60 120 120" width="150" height="150" role="img" aria-label="' + (t === 'sigue' ? 'Tu casa sigue en pie' : t === 'desterrado' ? 'Destierro' : 'Revuelta') + '"><circle r="59" fill="' + N + '"/><circle r="50" fill="' + T + '"/><circle r="50" fill="url(#pt-barro)" opacity=".5"/><circle r="50" fill="none" stroke="' + N + '" stroke-width="2"/>'
      + '<g fill="none" stroke="' + T + '" stroke-width="1.4">' + Array.from({ length: 24 }, (_, k) => '<path d="M-3 -57.4v5h5v-3h-2.4" transform="rotate(' + k * 15 + ')"/>').join('') + '</g>'
      + '<g transform="translate(-41.4 -37) scale(1.15)">' + escena(t) + '</g><path d="M-40 27.6h80" stroke="' + N + '" stroke-width="2"/></svg>';
  }

  // ---------- La vasija del año: ánfora de figuras negras, una banda por estación ----------
  // E: escenas [{estacion, tipo, texto}]; sel: índice de la escena elegida. Cada escena lleva data-esc="k" para tocarla.
  let nv = 0;
  const BANDA = [{ y: 112, w: 176 }, { y: 172, w: 244 }, { y: 232, w: 232 }, { y: 292, w: 170 }], AB = 60;
  function vasija(E, sel, op) {
    op = op || {}; const id = 'ptv' + (++nv), cuerpo = 'M134 84C100 94 34 130 30 200C27 280 96 380 136 418H184C224 380 293 280 290 200C286 130 220 94 186 84Z';
    let b = '<rect x="0" y="80" width="320" height="345" fill="' + T + '"/><rect x="0" y="80" width="320" height="345" fill="url(#pt-barro)" opacity=".55"/>';
    b += '<rect x="0" y="80" width="320" height="8" fill="' + N + '"/>' + lenguas(92, 90, 136, 19, 17) + '<path d="M0 110.6h320" stroke="' + N + '" stroke-width="2.6"/>';
    const visto = {}, dib = E.map(x => { const t = tipoEscena(x), n = visto[t] = (visto[t] || 0) + 1; return n === 1 ? [t, 1] : n === 2 && ALT[t] && !visto[ALT[t]] ? [ALT[t], 1] : [t, n % 2 ? 1 : -1]; });
    for (let e = 0; e < 4; e++) {
      const B = BANDA[e], y = B.y, lista = []; E.forEach((x, k) => { if (Math.min(x.estacion, 3) === e) lista.push(k); });
      b += '<path d="M0 ' + (y + AB) + 'h320" stroke="' + N + '" stroke-width="2.6"/><path d="M0 ' + (y + AB - 4) + 'h320" stroke="' + N + '" stroke-width=".8"/>';
      const x0 = 160 - B.w / 2;
      b += '<g transform="translate(' + f1(x0 + 9) + ' ' + (y + 12) + ')"><circle r="8.4" fill="' + N + '"/>' + ESTACION[e] + '</g>';
      const util = B.w - 20, n = lista.length; if (!n) { b += roseta(160, y + 30, 11, N) + roseta(124, y + 30, 7, N) + roseta(196, y + 30, 7, N); continue; }
      const a = util / n, k = Math.min(1, a / 66, 54 / 60);
      lista.forEach((ix, j) => {
        const cx = x0 + 20 + a * j + a / 2, on = sel === ix;
        if (j && a > 76) b += roseta(f1(cx - a / 2), y + 30, 6.5, N);
        b += '<g class="pt-esc' + (on ? ' on' : '') + '" data-esc="' + ix + '" role="button" aria-label="' + (op.rotulos ? op.rotulos[ix] : 'Escena ' + (ix + 1)) + '">'
          + (on ? '<rect x="' + f1(cx - a / 2 + 1.5) + '" y="' + (y + 2.5) + '" width="' + f1(a - 3) + '" height="' + (AB - 9) + '" rx="5" fill="' + C + '" opacity=".2"/><rect x="' + f1(cx - a / 2 + 1.5) + '" y="' + (y + 2.5) + '" width="' + f1(a - 3) + '" height="' + (AB - 9) + '" rx="5" fill="none" stroke="' + C + '" stroke-width="2.6"/>' : '')
          + '<rect x="' + f1(cx - a / 2) + '" y="' + y + '" width="' + f1(a) + '" height="' + AB + '" fill="#000" opacity="0"/>'
          + '<g transform="translate(' + f1(cx - 36 * k * dib[ix][1]) + ' ' + f1(y + AB - 5 - 56 * k) + ') scale(' + f1(k * 100 * dib[ix][1]) / 100 + ' ' + f1(k * 100) / 100 + ')">' + escena(dib[ix][0]) + '</g></g>';
      });
    }
    b += '<rect x="0" y="354" width="320" height="15" fill="' + N + '"/>' + meandro(96, 357.4, 128, 8, T, 1.6) + rayos(118, 420, 84, 46, 9);
    return '<svg class="pt-vasija-img" viewBox="0 0 320 448" width="320" height="448" role="img" aria-label="Vasija con ' + E.length + ' escenas del año">'
      + '<defs><clipPath id="' + id + '"><path d="' + cuerpo + '"/></clipPath><linearGradient id="' + id + 's" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".28" stop-color="#000" stop-opacity="0"/><stop offset=".42" stop-color="#fff" stop-opacity=".16"/><stop offset=".56" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient></defs>'
      + '<ellipse cx="160" cy="438" rx="78" ry="8" fill="#000" opacity=".28"/>'
      + '<path d="M126 22C84 20 78 74 104 104M194 22C236 20 242 74 216 104" fill="none" stroke="' + N + '" stroke-width="11" stroke-linecap="round"/><path d="M126 22C84 20 78 74 104 104M194 22C236 20 242 74 216 104" fill="none" stroke="#4a3426" stroke-width="2" stroke-linecap="round" opacity=".7"/>'
      + '<path d="M132 418h56l14 20h-84z" fill="' + N + '"/><path d="M124 432h72" stroke="' + R + '" stroke-width="2"/>'
      + '<path d="M130 24C133 48 133 64 134 86H186C187 64 187 48 190 24Z" fill="' + T + '"/><path d="M130 24C133 48 133 64 134 86H186C187 64 187 48 190 24Z" fill="url(#pt-barro)" opacity=".5"/>'
      + '<g clip-path="url(#' + id + 'n)">' + capullos(131, 55, 58, 5, N) + '</g><path d="M131 34h58M133.4 76h53.2" stroke="' + N + '" stroke-width="2.4"/>'
      + '<path d="M130 24C133 48 133 64 134 86H186C187 64 187 48 190 24Z" fill="none" stroke="' + N + '" stroke-width="2.4"/>'
      + '<path d="M116 8h88l-10 18h-68z" fill="' + N + '"/><path d="M119 12h82" stroke="' + R + '" stroke-width="2"/>'
      + '<path d="' + cuerpo + '" fill="' + N + '"/><g clip-path="url(#' + id + ')">' + b + '<rect x="0" y="80" width="320" height="345" fill="url(#' + id + 's)" pointer-events="none"/></g>'
      + '<path d="' + cuerpo + '" fill="none" stroke="' + N + '" stroke-width="3" stroke-linejoin="round"/></svg>';
  }
  // Vasija pequeña (años pasados y botón): solo la silueta con sus bandas
  const vasijaMini = (t) => '<svg viewBox="0 0 40 52" width="' + (t || 30) + '" height="' + f1((t || 30) * 1.3) + '" aria-hidden="true"><path d="M15 4C8 4 8 12 12 15M25 4C32 4 32 12 28 15" fill="none" stroke="' + N + '" stroke-width="2.4"/><path d="M14 2h12l-1.6 3.4L25 12c8 3 11 9 11 15c0 9 -7 17 -11 20h2v3H13v-3h2C11 44 4 36 4 27c0-6 3-12 11-15l.6-6.6z" fill="' + N + '"/><path d="M5.6 22h28.8v10H5.6z" fill="' + T + '"/><path d="M12 31v-6l2 -1.6l2 1.6v6M19 31v-7M24 31v-6l2 -1.6l2 1.6v6" stroke="' + N + '" stroke-width="1.6" fill="none"/><path d="M8 37h24" stroke="' + T + '" stroke-width="1.4"/></svg>';
  // Textura de barro (granos) y defs comunes: se pone una vez en la pantalla
  const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="pt-barro" width="23" height="19" patternUnits="userSpaceOnUse"><circle cx="3" cy="4" r=".9" fill="#f6c08a" opacity=".5"/><circle cx="14" cy="11" r=".7" fill="#7a3414" opacity=".4"/><circle cx="19" cy="3" r=".6" fill="#f6c08a" opacity=".4"/><circle cx="8" cy="16" r=".8" fill="#7a3414" opacity=".3"/><path d="M0 9q6 -2 11 0t12 0" stroke="#e8a06a" stroke-width=".5" fill="none" opacity=".35"/></pattern></defs></svg>';

  // ---------- PL7b: iconos del modo «Una época» (mismo estilo: figura roja sobre negro) ----------
  const XO = {
    cadena: c => '<ellipse cx="-9" cy="0" rx="7.5" ry="4.6" fill="none" stroke="' + c + '" stroke-width="2.6"/><ellipse cx="2" cy="0" rx="7.5" ry="4.6" fill="none" stroke="' + c + '" stroke-width="2.6" transform="rotate(90 2 0)"/><ellipse cx="11" cy="0" rx="7" ry="4.6" fill="none" stroke="' + c + '" stroke-width="2.6"/>',
    espigaVacia: c => { let s = '<path d="M0 14V-14" stroke="' + c + '" stroke-width="1.8" stroke-linecap="round"/>'; for (let k = 0; k < 4; k++) { const y = 8 - k * 7; s += '<ellipse cx="-5" cy="' + (y - 2) + '" rx="2.2" ry="4" transform="rotate(-35 -5 ' + (y - 2) + ')" fill="none" stroke="' + c + '" stroke-width="1.5"/><ellipse cx="5" cy="' + (y - 2) + '" rx="2.2" ry="4" transform="rotate(35 5 ' + (y - 2) + ')" fill="none" stroke="' + c + '" stroke-width="1.5"/>'; } return s; },
    calavera: (c, i) => '<path d="M-11 -1q-2 -15 11 -15t11 15q0 5 -4 7v6h-14v-6q-4 -2 -4 -7z" fill="' + c + '"/><circle cx="-4.4" cy="-3" r="3.2" fill="' + i + '"/><circle cx="4.4" cy="-3" r="3.2" fill="' + i + '"/><path d="M0 2l-1.6 4h3.2zM-4.5 12v-4M0 12v-4M4.5 12v-4" stroke="' + i + '" stroke-width="1.3"/>',
    casco: (c, i) => '<path d="M-14 6q-2 -19 14 -19t14 19h-5v6h-18v-6z" fill="' + c + '"/><path d="M-2 -13q4 -10 12 -5" stroke="' + R + '" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M-8 3h16v4h-16z" fill="' + i + '"/><path d="M0 7v5" stroke="' + i + '" stroke-width="1.6"/>',
    escudo: (c, i) => '<circle r="12" fill="' + c + '"/><circle r="8.6" fill="none" stroke="' + i + '" stroke-width="1.3"/><circle r="3.2" fill="' + i + '"/>',
    nube: c => '<path d="M-14 4q-5 0 -5 -5t6 -5q2 -8 10 -7q7 0 9 6q8 -1 9 5q0 6 -7 6z" fill="' + c + '"/>',
    gota: c => '<path d="M-9 10l-3 7M0 10l-3 7M9 10l-3 7" stroke="' + c + '" stroke-width="2.2" stroke-linecap="round"/>',
    columnaCaida: c => '<path d="M-7 1l18 -4l1 4l-18 4z" fill="' + c + '"/><path d="M-9 -4l2 8M12 -7l2 8" stroke="' + c + '" stroke-width="2"/>',
    pueblo: c => fig(-11, { y: 15, k: .5, col: c }) + fig(0, { y: 17, k: .56, col: c, mujer: 1 }) + fig(11, { y: 15, k: .5, m: -1, col: c })
  };
  const tres = (c, i) => en(-14, 11, ANIMAL.caballo(c, i), .46) + en(0, 12, ANIMAL.delfin(c, i), .5) + en(14, 11, ANIMAL.gallo(c, i), .46);
  const EPI = {
    deudas: c => en(0, 2, XO.cadena(c), 1.25), hambre: c => en(0, 2, XO.espigaVacia(c), 1.3), peste: c => en(0, 4, XO.calavera(c, N), 1.25),
    guerra: c => en(-5, 5, XO.casco(c, N), 1.05) + en(11, 8, XO.escudo(c, N), .8), bandos: c => tres(c, N), paz: c => en(0, 14, OBJ.olivo(c, 1), 1.25),
    grano: c => en(0, 12, OBJ.saco(c), 2.1), obras: c => en(0, 20, OBJ.columna(c, N), .9), fiesta: c => en(0, 12, OBJ.copa(c, N), 1.7) + en(-1, -9, OBJ.antorcha(c), .45),
    tratado: c => en(0, 14, OBJ.nave(c, N), .72) + en(0, 17, OBJ.olas(c, 36), 1), leva: c => en(-3, 0, OBJ.lanza(c), 1.1) + en(9, 12, XO.escudo(c, N), .55),
    arbitraje: c => en(0, 14, OBJ.balanza(c), 1.1), purificacion: c => en(-8, 18, OBJ.antorcha(c), 1.1) + en(8, 4, OBJ.humo(c), .9), banquete: c => en(0, 12, OBJ.copa(c, N), 1.7),
    guardia: c => en(-9, 0, OBJ.lanza(c), 1) + en(9, 0, OBJ.lanza(c), 1, -1), ley: c => en(0, 14, OBJ.tabla(c, N), 1.4), nopagar: c => en(0, 14, OBJ.mano(c), 1.5),
    concordia: c => en(-9, 16, OBJ.columna(c, N), .62) + en(9, 16, OBJ.columna(c, N), .62), bonanza: c => en(0, 12, OBJ.saco(c), 2), lazos: c => en(0, 14, OBJ.nave(c, N), .72) + en(0, 17, OBJ.olas(c, 36), 1),
    sol: c => en(0, 0, OBJ.sol(c), 1.4), lluvia: c => en(0, -4, XO.nube(c), 1.1) + XO.gota(c),
    tu: c => en(-6, 5, OBJ.lingote(c, N), 1.5) + en(7, 8, OBJ.lingote(c, N), 1.3) + en(0, -4, OBJ.lingote(c, N), 1.4), rico: c => en(0, 0, OBJ.corona(c, 14), 1) + en(0, 16, ANIMAL.caballo(c, N), .55), pueblo: c => XO.pueblo(c)
  };
  function epIcono(id, tam, color) {
    const c = color || T2, t = tam || 56, d = (EPI[id] || EPI.paz)(c);
    return '<svg class="pt-ico" viewBox="-28 -28 56 56" width="' + t + '" height="' + t + '" aria-hidden="true"><circle r="27" fill="' + N + '"/><circle r="24.4" fill="none" stroke="' + c + '" stroke-width="1.1"/><circle r="27" fill="none" stroke="' + R + '" stroke-width="1.6"/>' + d + '</svg>';
  }
  // Icono suelto, sin disco (para barras y chips)
  const epMini = (id, tam, color) => '<svg class="pt-mini-ico" viewBox="-28 -28 56 56" width="' + (tam || 18) + '" height="' + (tam || 18) + '" aria-hidden="true">' + (EPI[id] || EPI.paz)(color || C) + '</svg>';
  // Cara de una casa según su trato: bien, serio o mal
  function cara(tipo, tam) {
    const bien = tipo === 'bien', mal = tipo === 'mal', col = bien ? '#9bb84a' : mal ? '#e0654f' : O;
    const boca = bien ? '<path d="M-6 3q6 7 12 0" stroke="' + N + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>' : mal ? '<path d="M-6 8q6 -6 12 0" stroke="' + N + '" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M-9 -9l6 3M9 -9l-6 3" stroke="' + N + '" stroke-width="2.2" stroke-linecap="round"/>' : '<path d="M-5 6h10" stroke="' + N + '" stroke-width="2.2" stroke-linecap="round"/>';
    return '<svg class="pt-cara" viewBox="-14 -14 28 28" width="' + (tam || 22) + '" height="' + (tam || 22) + '" aria-hidden="true"><circle r="13" fill="' + col + '" stroke="' + N + '" stroke-width="1.6"/><circle cx="-4.4" cy="-3" r="1.8" fill="' + N + '"/><circle cx="4.4" cy="-3" r="1.8" fill="' + N + '"/>' + boca + '</svg>';
  }
  // Llamas de fuerza de la crisis: encendidas (rojo) y apagadas (contorno gris)
  function llamas(n, max, tam) {
    let s = ''; const t = tam || 20;
    for (let k = 0; k < max; k++) s += '<svg class="pt-llama' + (k < n ? ' on' : '') + '" viewBox="-9 -14 18 24" width="' + t * .8 + '" height="' + t + '" aria-hidden="true">' + (k < n ? '<path d="M0 9q-8 -1 -6 -10q1 3 3 3q-2 -8 3 -13q0 6 3 8q4 4 1 9q-1 3 -4 3z" fill="' + R + '" stroke="' + N + '" stroke-width="1"/><path d="M0 9q-3 -2 0 -8q3 5 0 8z" fill="' + O + '"/>' : '<path d="M0 9q-8 -1 -6 -10q1 3 3 3q-2 -8 3 -13q0 6 3 8q4 4 1 9q-1 3 -4 3z" fill="none" stroke="#8a7b66" stroke-width="1.2" stroke-dasharray="2 2"/>') + '</svg>';
    return s;
  }
  // Vasijita clara para la barra negra (la mitad que se pinta va por CSS)
  const vasita = (c, t) => '<svg viewBox="0 0 40 52" width="' + (t || 18) + '" height="' + f1((t || 18) * 1.3) + '" aria-hidden="true"><path d="M14 2h12l-1.6 3.4L25 12c8 3 11 9 11 15c0 9-7 17-11 20h2v3H13v-3h2C11 44 4 36 4 27c0-6 3-12 11-15l.6-6.6z" fill="' + c + '"/><path d="M5.6 22h28.8v8H5.6z" fill="' + N + '" opacity=".45"/></svg>';

  // ---------- PL7b (2.ª mitad): escenas de la batalla y de los finales (viewBox propio, mismo estilo de figuras negras) ----------
  EPI.suerte = c => '<rect x="-12" y="-12" width="24" height="24" rx="4.5" fill="' + c + '"/>' + [[-6, -6], [6, -6], [0, 0], [-6, 6], [6, 6]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.3" fill="' + N + '"/>').join('');
  const FOND = (w, h) => '<rect width="' + w + '" height="' + h + '" fill="' + T + '"/><rect width="' + w + '" height="' + h + '" fill="url(#pt-barro)" opacity=".55"/>';
  const lineaSuelo = (y, w) => '<rect x="0" y="' + y + '" width="' + w + '" height="' + (110 - y > 0 ? 110 - y : 6) + '" fill="' + N + '"/>';
  // Hoplita: figura con escudo redondo y lanza; mira a la derecha (m = 1) o a la izquierda (m = -1)
  function hop(x, y, k, m, o) {
    o = o || {}; const q = k || 1, d = m || 1;
    return fig(x, Object.assign({ y, k: q, m: d, b: 'punta' }, o.fig || {}))
      + '<path d="M' + f1(x + d * 8 * q) + ' ' + f1(y - 36 * q) + 'L' + f1(x + d * 44 * q) + ' ' + f1(y - 50 * q) + '" stroke="' + N + '" stroke-width="' + f1(1.7 * q) + '" stroke-linecap="round"/><path d="M' + f1(x + d * 47 * q) + ' ' + f1(y - 51 * q) + 'l' + f1(-d * 7 * q) + ' ' + f1(-1.8 * q) + 'l' + f1(d * .4 * q) + ' ' + f1(4.6 * q) + 'z" fill="' + N + '"/>'
      + '<circle cx="' + f1(x + d * 7 * q) + '" cy="' + f1(y - 28 * q) + '" r="' + f1(10 * q) + '" fill="' + N + '" stroke="' + T + '" stroke-width="' + f1(1.1 * q) + '"/><circle cx="' + f1(x + d * 7 * q) + '" cy="' + f1(y - 28 * q) + '" r="' + f1(6 * q) + '" fill="none" stroke="' + (o.esc || R) + '" stroke-width="' + f1(1.4 * q) + '"/>';
  }
  const barco = (x, y, k, m, c) => en(x, y, OBJ.nave(c || N, T), k, m);
  // Batalla de Salamina: naves en el mar y hoplitas en la orilla. gana: los de Atenas (izquierda) vencen
  function escenaBatalla(gana) {
    let s = FOND(320, 140) + '<g transform="translate(160 22)">' + OBJ.sol(O) + '</g>';
    s += '<rect y="62" width="320" height="46" fill="' + N + '" opacity=".16"/>' + [70, 84, 98].map((y, i) => en(i % 2 ? 40 : 4, y, OBJ.olas(N, 320), 1)).join('');
    const arde = (x, y, k) => en(x, y - 32 * k, OBJ.llama(), 1.5 * k) + en(x + 12 * k, y - 28 * k, OBJ.llama(), 1 * k);
    const aten = [[40, 100, .86], [100, 88, .72], [64, 80, .6]], meg = [[280, 100, .86], [222, 88, .72], [256, 80, .6]];
    for (const a of aten) { s += gana ? barco(a[0], a[1], a[2], 1) : '<g transform="rotate(14 ' + a[0] + ' ' + a[1] + ')">' + barco(a[0], a[1], a[2], 1) + '</g>' + arde(a[0], a[1], a[2]); }
    for (const a of meg) { s += gana ? '<g transform="rotate(-16 ' + a[0] + ' ' + a[1] + ')">' + barco(a[0], a[1], a[2], -1) + '</g>' + arde(a[0], a[1], a[2]) : barco(a[0], a[1], a[2], -1); }
    s += '<rect y="124" width="320" height="16" fill="' + N + '"/><path d="M0 124h320" stroke="' + R + '" stroke-width="1.6"/>';
    [[26, 1], [58, 1], [90, 1]].forEach((p, i) => { s += hop(p[0], 124, .58, 1, { fig: { sinBarba: i === 1 } }); });
    [[294, -1], [262, -1], [230, -1]].forEach((p, i) => { s += hop(p[0], 124, .58, -1, { fig: { sinBarba: i === 0 }, esc: O }); });
    if (gana) s += en(160, 112, OBJ.olivo(N, 1), 1.2); else s += en(160, 116, OBJ.llama(), 1.6);
    return '<svg class="pt-bat-esc" viewBox="0 0 320 140" role="img" aria-label="' + (gana ? 'Victoria en Salamina' : 'Derrota en Salamina') + '">' + s + '<rect x="1" y="1" width="318" height="138" fill="none" stroke="' + N + '" stroke-width="2"/></svg>';
  }
  // Escenas de los finales (viewBox 200x110, suelo en y=92)
  const SU = 92, pie = (w) => '<rect x="0" y="' + SU + '" width="' + w + '" height="' + (110 - SU) + '" fill="' + N + '"/><path d="M0 ' + SU + 'h' + w + '" stroke="' + R + '" stroke-width="1.4"/>';
  const daga = (x, y, m) => '<path d="M' + f1(x) + ' ' + f1(y) + 'l' + f1(m * 12) + ' ' + f1(-3) + 'l' + f1(-m * 11) + ' ' + f1(6) + 'z" fill="' + C + '" stroke="' + N + '" stroke-width=".9"/>';
  const FIN = {
    guerra_civil: () => en(14, SU, OBJ.columna(N, T), 1.6) + en(186, SU, OBJ.columna(N, T), 1.6) + hop(62, SU, 1.15, 1, { fig: {} }) + hop(138, SU, 1.15, -1, { fig: { sinBarba: 1 }, esc: O })
      + en(100, SU - 8, OBJ.llama(), 2.6) + en(86, SU - 4, OBJ.llama(), 1.4) + en(114, SU - 4, OBJ.llama(), 1.4) + en(100, 22, OBJ.humo(N), 2) + en(70, 30, OBJ.humo(N), 1.4),
    destierro: () => en(30, SU - 6, OBJ.ostrakon(N, T), 2.2) + en(58, SU - 4, OBJ.ostrakon(N, T), 1.8, -1)
      + en(100, SU - 8, OBJ.ostrakon(N, T) + '<text x="-8.4" y="-9.2" font-size="4.3" font-weight="bold" fill="' + O + '" font-family="Georgia,serif">ΣΟΛΩΝ</text><path d="M-7 -6l12 -2" stroke="' + O + '" stroke-width=".7"/>', 4.2)
      + fig(158, { y: SU, k: 1.15, baston: 1, gorro: 1, b: 'bajo' }) + en(138, SU, OBJ.saco(N), 1.1) + en(182, SU, OBJ.olas(N, 24), 1),
    tirano: () => '<path d="M0 ' + SU + 'h200" stroke="' + R + '" stroke-width="1.4"/>' + fig(100, { y: SU, k: 1.2, b: 'alto' }) + en(124, SU - 20, OBJ.cetro(N), 1.5) + en(100, SU - 71, OBJ.corona(O, 7), 1)
      + fig(50, { y: SU, k: 1.12, b: 'punta' }) + daga(50 + 19 * 1.12, SU - 40 * 1.12, 1) + fig(150, { y: SU, k: 1.12, m: -1, sinBarba: 1, b: 'punta' }) + daga(150 - 19 * 1.12, SU - 40 * 1.12, -1)
      + en(100, SU - 30, '<path d="M-3 -4q3 8 0 14q-3 -6 0 -14z" fill="' + R + '"/>', 1),
    polis_cae: () => barco(30, SU - 2, 1.3, 1) + barco(76, SU - 6, .9, 1) + en(28, SU + 4, OBJ.olas(N, 76), 1) + '<rect x="108" y="46" width="84" height="' + (SU - 46) + '" fill="' + N + '"/>'
      + [112, 126, 140, 154, 168, 182].map(x => '<rect x="' + x + '" y="40" width="8" height="8" fill="' + N + '"/>').join('') + '<path d="M138 ' + SU + 'V66q12 -14 24 0V' + SU + 'z" fill="' + T2 + '"/><path d="M138 ' + SU + 'V66q12 -14 24 0" fill="none" stroke="' + R + '" stroke-width="1.6"/>'
      + '<path d="M138 ' + SU + 'L126 88V60l12 6z" fill="' + T + '" stroke="' + N + '" stroke-width="1.2"/><path d="M162 ' + SU + 'L174 88V60l-12 6z" fill="' + T + '" stroke="' + N + '" stroke-width="1.2"/>'
      + en(118, 46, OBJ.llama(), 2) + en(184, 46, OBJ.llama(), 1.6) + en(150, 24, OBJ.humo(N), 2) + hop(104, SU, .8, 1, {}) + hop(92, SU, .8, 1, { fig: { sinBarba: 1 } }),
    legislador: () => en(28, SU, OBJ.tabla(N, T), 1.9) + en(52, SU, OBJ.tabla(N, T), 1.9) + en(76, SU, OBJ.tabla(N, T), 1.5) + barco(146, SU - 4, 1.9, 1) + fig(150, { y: SU - 26, k: .85, baston: 1, gorro: 1, b: 'alto' })
      + en(146, SU + 2, OBJ.olas(N, 120), 1) + en(104, SU, OBJ.olivo(N, 1), 1.3),
    oro: () => en(100, 20, OBJ.sol(O), 1.8) + '<path d="M14 ' + SU + 'V54h64V' + SU + 'z" fill="' + N + '"/><path d="M8 54L46 30L84 54z" fill="' + N + '" stroke="' + R + '" stroke-width="1.4"/><path d="M36 ' + SU + 'V68h20V' + SU + 'z" fill="' + T2 + '"/><path d="M20 62h10M62 62h10" stroke="' + T + '" stroke-width="1.4"/>'
      + en(94, SU, OBJ.saco(N), 1.5) + en(108, SU, OBJ.saco(N), 1.3) + barco(158, SU - 8, 1.5, 1) + en(158, SU, OBJ.olas(N, 74), 1) + fig(126, { y: SU, k: 1, b: 'alto' }) + en(142, SU - 56, OBJ.copa(N, T), .9) + en(120, SU, OBJ.antorcha(N), 1.3),
    paz_honrosa: () => en(100, 40, '<circle r="14" fill="' + N + '" stroke="' + T + '" stroke-width="1.4"/><circle r="10" fill="none" stroke="' + R + '" stroke-width="1.4"/><path d="M-5 5L0 -6L5 5M-3 1h6" stroke="' + O + '" stroke-width="2" fill="none" stroke-linecap="round"/>', 1.1)
      + '<g transform="translate(78 70) rotate(78) scale(2.5)">' + OBJ.mano(N) + '</g><g transform="translate(122 70) rotate(-78) scale(2.5)">' + OBJ.mano(N) + '</g>'
      + en(26, SU, OBJ.olivo(N, 1), 2) + en(174, SU, OBJ.olivo(N, 1), 2, -1) + '<path d="M70 88q30 -10 60 0" stroke="' + N + '" stroke-width="2" fill="none"/>',
    aguantas: () => en(100, 20, OBJ.sol(O), 1.5) + '<path d="M44 52h112l-56 -22z" fill="' + N + '"/><rect x="40" y="52" width="120" height="6" fill="' + N + '"/>' + [52, 76, 100, 124, 148].map(x => en(x, SU, OBJ.columna(N, T), 1.1)).join('')
      + '<rect x="0" y="76" width="34" height="16" fill="' + N + '"/><rect x="166" y="76" width="34" height="16" fill="' + N + '"/>' + en(14, SU, OBJ.olivo(N, 1), 1.6) + en(188, SU, OBJ.olivo(N, 1), 1.6, -1) + fig(100, { y: SU, k: .8, b: 'alto' })
  };
  function escenaFin(id) {
    const f = FIN[id] || FIN.aguantas;
    return '<svg class="pt-fin-esc" viewBox="0 0 200 110" role="img" aria-label="Escena del final" preserveAspectRatio="xMidYMid slice">' + FOND(200, 110) + f() + pie(200) + '<rect x="1" y="1" width="198" height="108" fill="none" stroke="' + N + '" stroke-width="2"/></svg>';
  }
  // Sello del final: laurel (bueno), tejo roto (malo) u olivo (neutro)
  let ns = 0;
  function selloFin(tipo, tam) {
    const t = tam || 48, id = 'ptsf' + (++ns);
    let d;
    if (tipo === 'bueno') d = '<g transform="rotate(180)">' + OBJ.corona(O, 17) + '</g>' + en(0, 6, OBJ.olivo(O, 1), .7);
    else if (tipo === 'malo') d = '<defs><clipPath id="' + id + 'a"><path d="M-30 -30H2L-2 -8L3 6L-1 30H-30z"/></clipPath><clipPath id="' + id + 'b"><path d="M30 -30H2L-2 -8L3 6L-1 30H30z"/></clipPath></defs><g clip-path="url(#' + id + 'a)" transform="translate(-3 1) rotate(-6)">' + en(0, 8, OBJ.ostrakon(O, N), 1.7) + '</g><g clip-path="url(#' + id + 'b)" transform="translate(3 -1) rotate(7)">' + en(0, 8, OBJ.ostrakon(O, N), 1.7) + '</g>';
    else d = en(0, 14, OBJ.olivo(O, 1), 1.3);
    return '<svg class="pt-sello" viewBox="-28 -28 56 56" width="' + t + '" height="' + t + '" aria-hidden="true"><circle r="27" fill="' + N + '"/><circle r="24.4" fill="none" stroke="' + (tipo === 'malo' ? '#e0654f' : O) + '" stroke-width="1.3"/><circle r="27" fill="none" stroke="' + R + '" stroke-width="1.6"/>' + d + '</svg>';
  }

  root.POLITEIA_ARTE = { COL, DEFS, fig, escena, tipoEscena, rotuloEscena, friso, banda, icono, mini, casa, juez, piedras, emblemaFin, vasija, vasijaMini, meandro, epIcono, epMini, cara, llamas, vasita, escenaBatalla, escenaFin, selloFin, ESCENAS: Object.keys(ESC), ICONOS: Object.keys(ICO), ANIMALES: Object.keys(ANIMAL), OBJ };
})(typeof self !== 'undefined' ? self : globalThis);
