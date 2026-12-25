/* AQVILA — SV2: el arte de la sala del Senado (maqueta V3 aprobada el 11/12): hemiciclo dibujado al anochecer y escudos de las casas.
   Todo sale de los datos del juego (G.senadoBandos): cuántos escaños tiene cada familia, su humor y quién te apoya.
   - Cada figura es un senador dibujado (toga del color de su casa, cara sencilla y gesto según el humor). Con más de 30 escaños,
     cada figura vale por varios: se reparten por el resto mayor y ninguna casa con escaños se queda sin figura.
   - Los que te apoyan (tu casa y los bandos con humor de aliado, como G.poderFamilia) salen iluminados; los demás, en sombra. Sin porcentajes.
   - Escenas que se leen sin texto: habla uno de la casa tibia, agita el puño uno de la casa furiosa, cuchichean dos de la más contenta.
   - Los escudos van en nichos; su metal dice el humor (oro contentos, plata tibios, bronce partido si están furiosos). Símbolos propios.
   Solo cadenas SVG/HTML, sin DOM: se prueba en Node (test/senado-arte.test.mjs). Licencia de juego: la sala es una ayuda para leer el Senado. */

export const ANIMO = h => h >= 70 ? 'contenta' : h >= 55 ? 'serena' : h > 30 ? 'tibia' : 'enfadada';
export const PALABRA = { contenta: 'contentos', serena: 'serenos', tibia: 'tibios', enfadada: 'furiosos' };
const SIMBOLO = { ter: 'trigo', mer: 'nave', mil: 'espada', sac: 'lituus', ita: 'roble', pro: 'torre', pue: 'pan', fam: 'aguila' };
export const COL_FAM = '#ecc04a';
export const mezcla = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const f1 = v => v.toFixed(1);

/* reparto de N figuras entre grupos con escaños (resto mayor; al menos una por grupo con escaños) */
export function repartoFiguras(esc, N) {
  const tot = esc.reduce((a, b) => a + b, 0); if (!tot) return esc.map(() => 0);
  N = Math.max(N, esc.filter(e => e > 0).length);
  const base = esc.map(e => e > 0 ? Math.max(1, Math.floor(e * N / tot)) : 0);
  let resto = N - base.reduce((a, b) => a + b, 0);
  const orden = esc.map((e, i) => [e * N / tot - Math.floor(e * N / tot), i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; resto > 0 && k < orden.length * 4; k++) { const i = orden[k % orden.length][1]; if (esc[i] > 0) { base[i]++; resto--; } }
  while (resto < 0) { const i = base.indexOf(Math.max(...base)); base[i]--; resto++; }
  return base;
}

/* los grupos de la sala, de izquierda a derecha (tu casa en el centro) */
export function gruposSala(sb, aliado) {
  const act = sb.bandos.filter(b => b.activo && b.escanos > 0).map(b => ({ id: b.id, fam: b.fam || b.n, n: b.n, col: b.col, escanos: b.escanos, humor: b.humor, animo: ANIMO(b.humor), apoya: b.humor >= aliado, tend: (b.motivos || []).reduce((a, m) => a + (m.d || 0), 0) }));
  const fam = sb.familia > 0 ? [{ id: 'fam', fam: 'Tu casa', n: 'tu familia', col: COL_FAM, escanos: sb.familia, humor: 100, animo: 'contenta', apoya: true, tuya: true, tend: 0 }] : [];
  const m = Math.ceil(act.length / 2); return act.slice(0, m).concat(fam, act.slice(m));
}

/* ---------- hemiciclo ---------- */
const CX = 195, CY = 394, K = 0.42, RS = [92, 133, 173], LIFT = 34, T0 = 13, T1 = 167;
const pt = (r, tDeg, dy = 0) => { const t = tDeg * Math.PI / 180; return [CX + RS[r] * Math.cos(t), CY - RS[r] * K * Math.sin(t) - r * LIFT + dy]; };
const arco = (r, dy) => { const p = []; for (let t = 4; t <= 176; t += 4) p.push(pt(r, t, dy)); return p; };
const banda = (r, a, b, fill, extra) => { const A = arco(r, a), B = arco(r, b).reverse(); return '<path d="M' + A.concat(B).map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z" fill="' + fill + '" ' + (extra || '') + '/>'; };
const PIEL = ['#d9a070', '#c98e5e', '#e2b488', '#b97f52'], PELO = ['#2a1a10', '#4a3020', '#b8b0a0', '#8a8076', null];
const GESTO = {
  contenta: { cejas: 'M-3.1-38.4q1.1-.9 2.2 0M.9-38.4q1.1-.9 2.2 0', boca: 'M-1.9-33.7q1.9 1.7 3.8 0' },
  serena: { cejas: 'M-3.1-38.5q1.1-.5 2.2 0M.9-38.5q1.1-.5 2.2 0', boca: 'M-1.3-33.5q1.3.9 2.6 0', cerrados: true },
  tibia: { cejas: 'M-3.1-38.3h2.2M.9-38.3h2.2', boca: 'M-1.5-33.3h3' },
  enfadada: { cejas: 'M-3.4-39.2l2.6 1.3M3.4-39.2l-2.6 1.3', boca: 'M-1.9-32.8q1.9-1.6 3.8 0' }
};
const CUERPO = ['M-7-30C-9.5-20-9-8-8 0L8 0C9-8 9.5-20 7-30C4-33.5-4-33.5-7-30Z', 'M-7.5-30C-9-18-10-8-9 0L7 0C8-10 8.5-20 7-30C4-33-4-33.5-7.5-30Z', 'M-6.5-30C-8.5-20-8-8-7 0L9 0C10-8 9-20 7.5-30C4-33.5-3-33.5-6.5-30Z'];
const SINUS = ['M-7-29C-2-23 4-17 8.4-13L8.6-6C2-10-4-17-8.4-21Z', 'M-7.5-28C-3-20 2-13 7.6-9L7.4-2C0-6-5-14-9.2-19Z', 'M-6.5-30C-1-25 5-21 8.6-18L9-11C3-14-3-20-8-25Z'];

/* asientos de N figuras en tres gradas (de delante atrás, 8:10:12 como la maqueta) */
export function asientosSala(N) {
  const filas = repartoFiguras([8, 10, 12], N), A = [];
  filas.forEach((n, r) => { for (let i = 0; i < n; i++) A.push({ r, t: n === 1 ? 90 : T1 - (T1 - T0) * i / (n - 1) }); });
  return A;
}

export function hemicicloSvg(sb, aliado, max) {
  let seed = 7; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };   // misma semilla: la sala no cambia en cada repintado
  const G = gruposSala(sb, aliado); if (!G.length) return '';
  const N = Math.min(max || 30, G.reduce((a, g) => a + g.escanos, 0)), cuantas = repartoFiguras(G.map(g => g.escanos), N);
  const A = asientosSala(cuantas.reduce((a, b) => a + b, 0));
  // de izquierda a derecha (ángulo mayor primero) y, en cada ángulo, de delante atrás: cada casa ocupa una cuña de la sala
  const orden = A.slice().sort((a, b) => b.t - a.t || a.r - b.r); let k = 0;
  G.forEach((g, gi) => { for (let j = 0; j < cuantas[gi]; j++) orden[k++].g = g; });
  const de = (g, r) => A.filter(a => a.g === g && (r === undefined || a.r === r));
  const tib = G.find(g => g.animo === 'tibia' && !g.tuya) || G.find(g => !g.tuya), enf = G.filter(g => g.animo === 'enfadada').sort((a, b) => a.humor - b.humor)[0];
  const con = G.filter(g => !g.tuya && (g.animo === 'contenta' || g.animo === 'serena')).sort((a, b) => b.escanos - a.escanos)[0];
  const habla = tib ? (de(tib, 0)[Math.floor(de(tib, 0).length / 2)] || de(tib)[0]) : null, puno = enf ? de(enf, 0)[0] || de(enf)[0] : null;
  let susurro = []; if (con) for (const r of [1, 0, 2]) { const c = de(con, r).sort((a, b) => b.t - a.t); if (c.length >= 2) { susurro = [c[0], c[1]]; break; } }
  const ultimo = {}, d = (a, b) => (a + rnd() * (b - a)).toFixed(2);
  const figura = s => {
    const [x, y] = pt(s.r, s.t), sin = Math.sin(s.t * Math.PI / 180), g = s.g, luz = g.apoya;
    const e = 1.24 * (0.84 + 0.26 * (1 - sin)) * (1 - s.r * 0.03) * (0.95 + rnd() * 0.1);
    let an = (0.92 + rnd() * 0.2) * (rnd() < 0.5 ? -1 : 1); if (susurro.includes(s) || s === habla || s === puno) an = Math.abs(an);
    const som = h => luz ? h : mezcla(h, '#1a1430', 0.62), c = som(g.col), claro = som(mezcla(g.col, '#fff3d2', 0.5)), osc = mezcla(g.col, '#1c1008', 0.45), piel = som(PIEL[Math.floor(rnd() * 4)]);
    let ip, ib, vuelta = 0; do { ip = Math.floor(rnd() * 5); ib = rnd() < 0.35 ? 1 : 0; } while (ultimo[s.r] === ip * 2 + ib && ++vuelta < 9); ultimo[s.r] = ip * 2 + ib;
    const pelo = PELO[ip], tipo = Math.floor(rnd() * 3), ge = GESTO[g.animo];
    const brazo = cls => '<g class="s-br ' + cls + '"><path d="M5.5-27L10.2-37.4" stroke="#1c1008" stroke-width="4.8" stroke-linecap="round"/><path d="M5.5-27L10.2-37.4" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/><circle cx="10.6" cy="-39" r="2.3" fill="' + piel + '" stroke="#1c1008" stroke-width=".9"/></g>';
    let cls = '', extra = '', clsCab = 's-ca', stCab = 'animation-duration:' + d(9, 15) + 's;animation-delay:-' + d(0, 12) + 's';
    if (s === habla) { cls = ' s-habla'; extra = brazo('s-brazo-habla'); } else if (s === puno) extra = brazo('s-puno');
    else if (s === susurro[0]) cls = ' s-incl-a'; else if (s === susurro[1]) cls = ' s-incl-b';
    if (g.tuya) { clsCab = 's-ca s-asiente'; stCab = 'animation-duration:' + d(4.5, 6.5) + 's;animation-delay:-' + d(0, 5) + 's'; }
    const ojos = ge.cerrados ? '<path d="M-2.9-36.3q.95 1 1.9 0M1-36.3q.95 1 1.9 0" fill="none" stroke="#1c1008" stroke-width=".8" stroke-linecap="round"/>'
      : '<g class="s-oj" style="animation-duration:' + d(3.6, 6.4) + 's;animation-delay:-' + d(0, 6) + 's"><ellipse cx="-1.9" cy="-36.4" rx=".8" ry="1" fill="#1c1008"/><ellipse cx="1.9" cy="-36.4" rx=".8" ry="1" fill="#1c1008"/></g>';
    const cabeza = '<g class="' + clsCab + '" style="' + stCab + '"><circle cx="0" cy="-36" r="5.4" fill="' + piel + '" stroke="#1c1008" stroke-width="1"/>' +
      (pelo ? '<path d="M-5.5-36.8A5.5 5.5 0 0 1 5.5-36.8Q3-39.8 0-39.5Q-3-39.8-5.5-36.8Z" fill="' + pelo + '"/>' : '') +
      (ib ? '<path d="M-4.7-33.9Q0-28.4 4.7-33.9Q2.6-31.8 1.9-32.3H-1.9Q-2.6-31.8-4.7-33.9Z" fill="' + (pelo || '#8a8076') + '"/>' : '') +
      ojos + '<path d="' + ge.cejas + '" fill="none" stroke="#1c1008" stroke-width=".8" stroke-linecap="round"/><path d="' + ge.boca + '" fill="none" stroke="#1c1008" stroke-width=".85" stroke-linecap="round"/></g>';
    s.svg = '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') scale(' + (e * an).toFixed(3) + ' ' + e.toFixed(3) + ')">' + (luz ? '<ellipse class="s-luz" cx="0" cy="-14" rx="15" ry="24" fill="url(#snHalo)" opacity=".8"/>' : '') +
      '<ellipse cx="0" cy=".5" rx="9" ry="2.4" fill="#120a06" opacity=".45"/><g class="s-fig' + cls + '"><g class="s-cu" style="animation-duration:' + d(3.4, 5.2) + 's;animation-delay:-' + d(0, 5) + 's"><path d="' + CUERPO[tipo] + '" fill="' + c + '" stroke="#1c1008" stroke-width="1.1" stroke-linejoin="round"/><path d="' + SINUS[tipo] + '" fill="' + claro + '" opacity=".8"/><path d="M-3 0L-2-9M3 0L2.4-11" stroke="' + osc + '" stroke-width=".9" fill="none" opacity=".7"/></g>' + extra + cabeza + '</g></g>';
  };
  A.forEach(figura);
  const fila = r => A.filter(a => a.r === r).map(a => a.svg).join('');
  const grada = r => banda(r, -9, 4, 'url(#snHuella' + r + ')', 'stroke="#2a1810" stroke-width="1"') + banda(r, 4, 19, 'url(#snFrente' + r + ')', 'stroke="#2a1810" stroke-width="1"');
  const tu = A.filter(a => a.g.tuya), tx = tu.length ? tu.reduce((m, a) => m + pt(a.r, a.t)[0], 0) / tu.length : 0, ty = tu.length ? tu.reduce((m, a) => m + pt(a.r, a.t)[1], 0) / tu.length - 18 : 0;
  const estrellas = [[22, 96, 1], [58, 142, .7], [96, 78, .8], [300, 120, .9], [334, 168, .6], [362, 104, .8], [268, 92, .6]].map((s, i) => '<circle class="sn-estrella" cx="' + s[0] + '" cy="' + s[1] + '" r="' + s[2] + '" fill="#fff4dc" style="animation-delay:' + (-i * 0.7) + 's"/>').join('');
  let templo = '<path d="M108 96L195 54L282 96Z" fill="#3a2a44" stroke="#1a1020"/><rect x="114" y="96" width="162" height="62" fill="#4a3650"/>'; for (let i = 0; i < 6; i++) templo += '<rect x="' + f1(122 + i * 27.6) + '" y="158" width="9" height="60" fill="url(#snFuste)"/>';
  const n = G.reduce((a, g) => a + g.escanos, 0), apoyan = G.filter(g => g.apoya).reduce((a, g) => a + g.escanos, 0);
  return '<svg class="sv-sala" viewBox="0 60 390 390" role="img" aria-label="La sala del Senado: te apoyan ' + apoyan + ' de ' + n + ' senadores, los que están iluminados. Las togas de oro son tu casa">' +
    '<defs><linearGradient id="snCielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0d2a"/><stop offset=".3" stop-color="#2a1a48"/><stop offset=".4" stop-color="#6a2c44"/><stop offset=".5" stop-color="#d0703a"/><stop offset=".55" stop-color="#f0a850"/></linearGradient>' +
    '<linearGradient id="snFuste" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a4460"/><stop offset=".5" stop-color="#3e2e4a"/><stop offset="1" stop-color="#2a1e34"/></linearGradient>' +
    '<linearGradient id="snMuro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a261c"/><stop offset="1" stop-color="#4a1410"/></linearGradient>' +
    [0, 1, 2].map(r => '<radialGradient id="snHuella' + r + '" gradientUnits="userSpaceOnUse" cx="195" cy="424" r="' + (230 + r * 20) + '"><stop offset="0" stop-color="' + ['#f6dcae', '#e6c796', '#d2b080'][r] + '"/><stop offset="1" stop-color="' + ['#a8825a', '#8f6c4c', '#7a5a42'][r] + '"/></radialGradient><radialGradient id="snFrente' + r + '" gradientUnits="userSpaceOnUse" cx="195" cy="424" r="' + (230 + r * 20) + '"><stop offset="0" stop-color="' + ['#cfa878', '#b89264', '#a07c56'][r] + '"/><stop offset="1" stop-color="' + ['#6e5038', '#5e4230', '#4e362a'][r] + '"/></radialGradient>').join('') +
    '<radialGradient id="snSuelo" gradientUnits="userSpaceOnUse" cx="195" cy="424" r="210"><stop offset="0" stop-color="#e8b878"/><stop offset=".45" stop-color="#8a5a3a"/><stop offset="1" stop-color="#2a1612"/></radialGradient>' +
    '<radialGradient id="snHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe08a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd060" stop-opacity="0"/></radialGradient></defs>' +
    '<rect y="60" width="390" height="390" fill="url(#snCielo)"/>' + estrellas +
    '<path d="M0 262V216H26V208L44 198L62 208V222H100V262ZM288 262V220H318V206L340 194L362 206V216H390V262Z" fill="#1a0f1c"/>' + templo +
    '<rect y="258" width="390" height="192" fill="url(#snSuelo)"/>' +
    banda(2, -70, -9, 'url(#snMuro)', 'stroke="#1c0c08" stroke-width="1"') + banda(2, -74, -68, '#d9a93a', 'stroke="#3a2608" stroke-width=".8"') + banda(2, -30, -27, '#17100c') +
    (tu.length ? '<ellipse class="sn-aura" cx="' + f1(tx) + '" cy="' + f1(ty) + '" rx="52" ry="70" fill="url(#snHalo)"/>' : '') +
    grada(2) + fila(2) + grada(1) + fila(1) + grada(0) + fila(0) +
    '<ellipse cx="195" cy="424" rx="62" ry="17" fill="#7a261c" stroke="#d9a93a" stroke-width="2"/><ellipse cx="195" cy="424" rx="42" ry="11" fill="none" stroke="#17100c" stroke-width="2"/><ellipse cx="195" cy="424" rx="20" ry="5.5" fill="#d9a93a" stroke="#3a2608"/></svg>';
}

/* ---------- escudos ---------- */
const METAL = { contenta: ['#fbeaa8', '#d9a93a', '#8a6115'], serena: ['#fbeaa8', '#d9a93a', '#8a6115'], tibia: ['#f2f2ec', '#b9b9b0', '#6e6e68'], enfadada: ['#e0a070', '#b0683a', '#5e3018'] };
const SIMB = {
  trigo: m => '<path d="M42 112V64" stroke="' + m[1] + '" stroke-width="3" stroke-linecap="round"/>' + [0, 1, 2, 3].map(k => '<path d="M42 ' + (104 - k * 10) + 'q-11-3-10-14q9 3 10 14zM42 ' + (104 - k * 10) + 'q11-3 10-14q-9 3-10 14z" fill="' + m[0] + '" stroke="#2a1808"/>').join('') + '<path d="M42 66q-5-8 0-16q5 8 0 16z" fill="' + m[0] + '" stroke="#2a1808"/>',
  nave: m => '<path d="M42 96V58" stroke="' + m[1] + '" stroke-width="3" stroke-linecap="round"/><path d="M45 60q19 9 0 30z" fill="' + m[0] + '" stroke="#2a1808"/><path d="M39 66q-11 8 0 22z" fill="' + m[0] + '" stroke="#2a1808"/><path d="M21 95h42q-5 15-21 15t-21-15z" fill="' + m[1] + '" stroke="#2a1808" stroke-width="1.2"/><path d="M23 117q4.75-5 9.5 0t9.5 0t9.5 0t9.5 0" fill="none" stroke="' + m[0] + '" stroke-width="2" stroke-linecap="round"/>',
  espada: m => '<path d="M42 50l6 9v38h-12v-38z" fill="' + m[0] + '" stroke="#2a1808" stroke-width="1.2" stroke-linejoin="round"/><path d="M42 58v38" stroke="' + m[2] + '"/><path d="M29 97h26v6h-26z" fill="' + m[1] + '" stroke="#2a1808" stroke-width="1.2"/><path d="M39 103h6v10h-6z" fill="' + m[2] + '" stroke="#2a1808"/><circle cx="42" cy="117" r="4.5" fill="' + m[1] + '" stroke="#2a1808" stroke-width="1.2"/>',
  lituus: m => '<path d="M47 118V76c0-17-22-17-22-3c0 10 14 11 14 1c0-5-6-5-6-1" fill="none" stroke="#2a1808" stroke-width="7" stroke-linecap="round"/><path d="M47 118V76c0-17-22-17-22-3c0 10 14 11 14 1c0-5-6-5-6-1" fill="none" stroke="' + m[0] + '" stroke-width="4" stroke-linecap="round"/>',
  roble: m => '<path d="M42 120V70" stroke="' + m[1] + '" stroke-width="3" stroke-linecap="round"/>' + [[42, 62, 0], [30, 80, -40], [54, 80, 40], [32, 100, -30], [52, 100, 30]].map(([x, y, a]) => '<path transform="rotate(' + a + ' ' + x + ' ' + y + ')" d="M' + x + ' ' + (y - 12) + 'q6 3 3 6q5 2 2 6q4 3-5 8q-9-5-5-8q-3-4 2-6q-3-3 3-6z" fill="' + m[0] + '" stroke="#2a1808"/>').join(''),
  torre: m => '<path d="M28 118V70h-4V58h8v6h6v-6h8v6h6v-6h8v12h-4v48z" fill="' + m[0] + '" stroke="#2a1808" stroke-width="1.2" stroke-linejoin="round"/><path d="M37 118v-16q5-7 10 0v16z" fill="' + m[2] + '" stroke="#2a1808"/><path d="M36 82h4v8h-4zM44 82h4v8h-4z" fill="' + m[2] + '"/>',
  pan: m => '<circle cx="42" cy="88" r="22" fill="' + m[0] + '" stroke="#2a1808" stroke-width="1.2"/>' + [0, 45, 90, 135].map(a => '<path transform="rotate(' + a + ' 42 88)" d="M42 68V108" stroke="' + m[2] + '" stroke-width="1.6"/>').join('') + '<circle cx="42" cy="88" r="5" fill="' + m[1] + '" stroke="#2a1808"/>',
  aguila: m => '<path d="M42 66c-4 0-7 3-7 7l2 13-14-8c0 7 5 12 12 14l-6 4h26l-6-4c7-2 12-7 12-14l-14 8 2-13c0-4-3-7-7-7z" fill="' + m[0] + '" stroke="#2a1808" stroke-width="1.2" stroke-linejoin="round"/><path d="M36 100l6 18 6-18z" fill="' + m[1] + '" stroke="#2a1808"/>'
};
export function escudoSvg(b, w, h) {
  const animo = b.tuya ? 'contenta' : b.animo || ANIMO(b.humor), m = METAL[animo], id = 'svEsc' + b.id, osc = mezcla(b.col, '#000000', 0.45);
  return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 84 168" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + osc + '"/><stop offset=".42" stop-color="' + b.col + '"/><stop offset="1" stop-color="' + osc + '"/></linearGradient><linearGradient id="' + id + 'm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + m[0] + '"/><stop offset=".5" stop-color="' + m[1] + '"/><stop offset="1" stop-color="' + m[2] + '"/></linearGradient></defs>' +
    '<ellipse cx="42" cy="152" rx="26" ry="5" fill="#000" opacity=".5"/><path d="M12 30q30-9 60 0v108q-30 9-60 0z" fill="url(#' + id + ')" stroke="#17100c" stroke-width="7" stroke-linejoin="round"/><path d="M12 30q30-9 60 0v108q-30 9-60 0z" fill="none" stroke="url(#' + id + 'm)" stroke-width="4.5" stroke-linejoin="round"/>' +
    '<path d="M20 40q22-6 44 0M20 128q22 6 44 0" fill="none" stroke="url(#' + id + 'm)" stroke-width="2"/>' + (SIMB[SIMBOLO[b.id]] || SIMB.aguila)(m) +
    (animo === 'enfadada' ? '<path d="M50 26l-7 22l9 16l-10 20l8 18l-6 22l5 20" fill="none" stroke="#120604" stroke-width="2.6" stroke-linejoin="round"/><path d="M52 64l10 6M42 84l-10 6" fill="none" stroke="#120604" stroke-width="1.8"/>' : '') + '</svg>';
}

/* ---------- SV3: Fama, Edictos, la casa de una familia y la crisis (maqueta V3) ----------
   Las imágenes son renders de AQVILA (assets/senado, ver su LICENSE.txt); encima, el estado real de la partida. */
export const IMG = 'assets/senado/';
const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const ICO = {
  edicto: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h3', tribuno: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-5 4-7 8-7s8 2 8 7',
  paga: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 8v8M9.5 10h4a1.5 1.5 0 0 1 0 3h-3', humor: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 16c2-2 6-2 8 0M9 10h.01M15 10h.01',
  feliz: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 14c2 2 6 2 8 0M9 10h.01M15 10h.01', grano: 'M12 21V9M12 9c-3 0-5-2-5-5 3 0 5 2 5 5zM12 9c3 0 5-2 5-5-3 0-5 2-5 5zM12 14c-3 0-5-2-5-5M12 14c3 0 5-2 5-5',
  balanza: 'M12 3v18M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0zM8 21h8', sala: 'M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-6 10 6z',
  candado: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', tropas: 'M5 21v-7l7-11 7 11v7M9 21v-5h6v5'
};
export const ico = (d, c, s) => '<svg width="' + (s || 16) + '" height="' + (s || 16) + '" viewBox="0 0 24 24" fill="none" stroke="' + (c || 'currentColor') + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
const H = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* la columna de la fama: un tambor por nivel; los alcanzados, de oro; el de ahora, «ROMA, AQUÍ». FAMA = D.FAMA, F = G.famaRoma() */
const TAMBOR = [76.69, 67.21, 57.74, 48.28, 38.83, 29.38];   // altura de cada tambor en el render (% de arriba abajo)
export function famaVista(F, FAMA) {
  const i0 = F.i || 1; let o = '<div class="sv3 sv3-fama" role="group" aria-label="Fama de Roma: ' + H(F.n) + ', nivel ' + ROM[i0 - 1] + ' de ' + ROM[FAMA.length - 1] + '">' +
    '<div class="sv3-tit"><h2 class="sv3-oro">FAMA</h2><p>de Roma · nivel ' + ROM[i0 - 1] + ' de ' + ROM[FAMA.length - 1] + '</p></div>';
  for (let k = 0; k < FAMA.length && k < TAMBOR.length; k++) {
    const l = FAMA[k], nv = k + 1, hecho = nv <= i0, es = nv === i0, y = TAMBOR[k], pc = Math.round((l.paga - 1) * 100);
    const chips = '<span class="si">' + ico(ICO.edicto, null, 14) + l.edictos + '</span>' + (l.trib ? '<span class="si">' + ico(ICO.tribuno, null, 14) + '+' + l.trib + '</span>' : '') + (pc ? '<span class="no">' + ico(ICO.paga, null, 14) + '+' + pc + ' %</span>' : '') + (l.humor ? '<span class="no">' + ico(ICO.humor, null, 14) + '−' + Math.abs(l.humor) + '</span>' : '');
    if (!hecho && nv > 2) o += '<i class="sv3-sombra" style="top:' + (y - 4.4) + '%"></i>';   // el render trae los dos primeros tambores encendidos; los que faltan, a la sombra
    if (hecho && nv > 2) o += '<i class="sv3-luz" style="top:' + (y - 4.4) + '%"></i>';
    o += '<span class="sv3-med' + (hecho ? ' oro' : '') + (es ? ' aqui' : '') + '" style="top:' + y + '%">' + ROM[k] + '</span>' +
      '<div class="sv3-placa' + (hecho ? ' tela' : ' piedra') + (es ? ' aqui' : '') + '" style="top:' + y + '%"><b>' + H(l.n) + '</b><div>' + chips + (es ? '<em>ROMA, AQUÍ</em>' : hecho ? '' : ico(ICO.candado, '#b5ab9c', 14)) + '</div></div>';
  }
  o += '<div class="sv3-pie">' + (F.sig ? 'Faltan ' + (F.sig - F.puntos) + ' para subir: ciudades y victorias' : 'Roma ya está en lo más alto') + '</div></div>';
  return o;
}

/* los cuatro edictos en tablas colgadas: imagen, lo que da (verde) y lo que cuesta (rojo), y «Poner» o «Quitar». E = D.EDICTOS */
const EFX = {
  pan: [[1, 'feliz', '+5 felicidad'], [0, 'grano', '+15 % gasto grano']], diezmo: [[1, 'grano', '+12 % grano'], [0, 'humor', '−4 felicidad']],
  feria: [[1, 'balanza', '+25 % comercio'], [0, 'paga', '−15 % impuestos']], concordia: [[1, 'sala', '+3 al más enfadado'], [0, 'paga', '−25 al mes']]
};
const FONDO_ED = { pan: '#5a3412', diezmo: '#1f3a1a', feria: '#123248', concordia: '#5a1010' };
export function edictosVista(o) {   // o = { E, puesto, espera, usados, max, ciudad }
  let h = '<div class="sv3 sv3-edictos"><div class="sv3-tit claro"><h2>EDICTOS</h2><p>' + H(o.ciudad) + '</p></div><div class="sv3-tablas">';
  for (const k in o.E) {
    const x = o.E[k], on = o.puesto === k, bloq = o.espera > 0 && !on, fx = EFX[k] || [[1, 'edicto', x.d]];
    h += '<div class="sv3-tabla' + (on ? ' on' : '') + '"><div class="sv3-cuadro" style="background-color:' + (FONDO_ED[k] || '#3a2614') + '"><img src="' + IMG + 'e-' + k + '.jpg" alt="" loading="lazy" onerror="this.remove()">' + (on ? '<i class="sv3-sello" aria-label="puesto"></i>' : '') + '</div>' +
      '<b>' + H(x.n) + '</b>' + fx.map(f => '<span class="' + (f[0] ? 'si' : 'no') + '">' + ico(ICO[f[1]] || ICO.edicto, null, 15) + H(f[2]) + '</span>').join('') +
      '<button class="sv3-bt' + (on ? ' quitar' : '') + '" data-act="edicto" data-v="' + k + '"' + (bloq ? ' disabled' : '') + '>' + (on ? 'Quitar' : bloq ? ico(ICO.candado, null, 14) + ' ' + o.espera + (o.espera === 1 ? ' mes' : ' meses') : 'Poner') + '</button></div>';
  }
  return h + '</div><div class="sv3-pie"><span><i class="sv3-sello chico"></i>Sello rojo: puesto</span><span>' + (o.max ? 'En uso ' + o.usados + ' de ' + o.max : '') + '</span>' + (o.espera > 0 ? '<span>' + ico(ICO.candado, null, 14) + ' ' + o.espera + (o.espera === 1 ? ' mes' : ' meses') + '</span>' : '') + '</div></div>';
}

/* la casa de una familia: su puerta, con el escudo. Contentos: la puerta brilla; furiosos: escudo partido, «Te han cerrado la puerta».
   b = grupo de gruposSala, x = { pide, pideBoton, mania, motivo, civil } */
export function familiaVista(b, x) {
  const an = b.animo, tend = b.tend > 0 ? '<i class="sv-sube">▲</i> +' + b.tend : b.tend < 0 ? '<i class="sv-baja">▼</i> ' + String(b.tend).replace('-', '−') : '';
  const frase = { contenta: 'Te abren la puerta', serena: 'Te reciben en su casa', tibia: 'Te escuchan en el umbral', enfadada: 'Te han cerrado la puerta' }[an];
  let h = '<div class="sv3 sv3-familia ' + an + '"><div class="sv3-casa"><div class="sv3-tit"><h2>' + H(b.fam.toUpperCase()) + '</h2></div><div class="sv3-dintel">' + H(b.n) + ' · ' + b.escanos + ' escaños</div>' +
    '<div class="sv3-escudo">' + escudoSvg(b, 120, 240) + '</div></div>' +
    '<div class="sv3-animo"><b class="sv-' + an + '">' + PALABRA[an].toUpperCase() + ' ' + tend + '</b><em>' + frase + '</em></div>';
  if (x.jefe && x.jefe.n) h += '<div class="sv3-jefe"><b>' + H(x.jefe.n) + '</b>' + (x.jefe.cargo ? '<span>' + H(x.jefe.cargo) + '</span>' : '') + (x.jefe.dice ? '<q>' + H(x.jefe.dice) + '</q>' : '') + '</div>';   // el jefe de la casa y su frase (datos de historia: D.BANDOS[b].jefe)
  if (x.pide) h += '<div class="sv3-quiere"><span>Quieren</span><b>' + H(x.pide) + '</b>' + (x.motivo ? '<small>' + H(x.motivo) + '</small>' : '') + '</div>' + (x.pideBoton ? '<button class="sv3-bt grande" data-act="' + x.pideBoton[0] + '" data-v="' + x.pideBoton[1] + '">' + H(x.pideBoton[2]) + '</button>' : '');
  else if (x.motivo) h += '<div class="sv3-quiere"><span>Por qué</span><b>' + H(x.motivo) + '</b></div>';
  h += '<div class="sv3-pie">' + (x.mania ? '<span>' + ico(ICO.paga, '#f1c84a', 18) + ' Manía: ' + H(x.mania) + '</span>' : '<span></span>') + (x.civil ? '<button class="sv3-bt rojo" data-act="sent" data-v="civil">Crisis</button>' : '') + '</div></div>';
  return h;
}

/* la crisis de una familia (H1; antes «guerra civil»): tu casa frente a la suya; la clepsidra cuenta los meses del aviso; al estallar, ceder o no ceder.
   c = G.civilEstado() (c.crisis = su ficha de D.CRISIS), x = D.CIVIL */
export function civilVista(c, x) {
  const ya = c.fase !== 'aviso', K = c.crisis, ag = Math.round(x.aplastar.desercion * 100);
  let h = '<div class="sv3 sv3-civil"><div class="sv3-duelo"><div class="sv3-tit"><h2>' + H(K.n.toUpperCase()) + '</h2><p>Los ' + H(c.fam) + ' ' + H(ya ? K.estalla : K.amenaza) + '</p></div>' +
    '<span class="sv3-yo">TU CASA</span><span class="sv3-el">' + H(c.fam.toUpperCase()) + '</span>' +
    (ya ? '<div class="sv3-reloj ya"><b>¡Ya!</b><span>decide antes de que acabe la estación</span></div>' : '<div class="sv3-reloj"><b>' + c.quedan + '</b><span>' + (c.quedan === 1 ? 'mes' : 'meses') + '</span><i class="sv3-agua" style="--q:' + Math.max(0, Math.min(1, c.quedan / 12)) + '"></i></div>') +
    '<p class="sv3-pasa">' + H(K.aviso) + '</p></div>';
  if (ya) h += '<div class="sv3-dos"><button class="sv3-op marmol" data-act="civil" data-v="pactar"><img src="' + IMG + 'pacto.jpg" alt="" loading="lazy"><b>' + H(K.pactar.n) + '</b><em>' + H(K.pactar.d) + '</em><span class="no">' + ico(ICO.paga, null, 15) + '−' + c.precio + ' denarios</span><span class="si">' + ico(ICO.feliz, null, 15) + 'vuelven a ' + x.pactar.humor + '</span></button>' +
    '<button class="sv3-op hierro" data-act="civil" data-v="aplastar"><img src="' + IMG + 'aplastar.jpg" alt="" loading="lazy"><b>' + H(K.aplastar.n) + '</b><em>' + H(K.aplastar.d) + '</em><span class="no">' + ico(ICO.tropas, null, 15) + '−' + ag + ' % tropas</span><span class="si">' + ico(ICO.sala, null, 15) + '+' + x.aplastar.otros + ' los demás</span></button></div>';
  else h += '<div class="sv3-dos aviso"><div class="sv3-op"><b>Súbeles el humor</b><span>o quítales escaños. Si no, ' + (c.secesion ? 'perderás hasta ' + x.ciudades + ' ciudades' : 'perderás ' + Math.round(x.desercion * 100) + ' de cada 100 soldados') + '</span></div><button class="sv3-bt" data-act="sv-casa" data-v="' + H(c.bando) + '">Ver su casa</button></div>';
  return h + '<p class="sv3-real"><b>Pasó de verdad</b>' + H(K.real) + '</p></div>';
}
