/* CG2a «Constructor de ejército» de Escaramuzas (estudios/ES0-objetivo-escaramuzas.md §4 y §6).
   Cuatro pasos: 1 Bandos · 2 Tu ejército · 3 Rival · 4 Campo. Se compra por manípulos (tope 24 por bando) con tope de denarios.
   Dificultad = dinero del rival. La máquina monta el ejército rival y se puede retocar.
   Solo pantalla: lee D (tropas), Simulador (tamaño de cada manípulo y formaciones) y REGISTRO (fuente histórica).
   Precios y bolsas: licencia de juego, medidos con el bot (CG9) en js/tropas.js; sin él, la fórmula de reserva de abajo.
   Veteranía por manípulo: la clave de S.ej es «tropa» (curtidos) o «tropa@veterano» / «tropa@novato». */
import { realPortrait } from './gfx/units.js';

const TROPAS = import('./tropas.js').catch(() => null);   /* si falla, todo sigue con la reserva; se pinta de nuevo al tocar algo */
const T = () => window.Tropas || null;

const Dt = () => window.DATA, SIM = () => window.Simulador || {};
let dep = { pt: null, escudoSvg: () => '', campoPrev: () => '' };
export function init(d) { dep = Object.assign(dep, d); }

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const den = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const TOPE = 24;
const BOLSAS = { pequena: { n: 'Pequeña', d: 5000 }, mediana: { n: 'Mediana', d: 10000 }, grande: { n: 'Grande', d: 15000 } };
const bolsasT = () => { const b = T() && T().BOLSAS; if (b) for (const k in BOLSAS) if (b[k]) BOLSAS[k].d = b[k]; };
const VETS = { novato: 'Novatos', curtido: 'Curtidos', veterano: 'Veteranos' }, VETK = { novato: 0.8, curtido: 1, veterano: 1.3 };
const SUF = { novato: '@novato', curtido: '', veterano: '@veterano' };
const base = k => String(k).split('@')[0], vetDe = k => String(k).split('@')[1] || 'curtido', clave = (t, v) => t + (SUF[v] || '');
const DIF = { facil: { n: 'Fácil', k: 0.8, d: '20 % menos' }, normal: { n: 'Normal', k: 1, d: 'Lo mismo' }, dificil: { n: 'Difícil', k: 1.25, d: '25 % más' } };
const CAMPOS = { llano: 'Llano', colina: 'Colina', bosque: 'Bosque', mixto: 'Mixto', rio: 'Río' };
const FILTROS = { todas: 'Todas', inf: 'Infantería', tiro: 'Tiro', cab: 'Caballería' };
const PASOS = ['Bandos', 'Tu ejército', 'Rival', 'Campo'];
const CLAVE_GUARDADOS = 'aqvila-ejercitos-v1';

/* Seis pueblos. Roma: legión de Polibio 6.21 (hastati y príncipes iguales, triarios la mitad, vélites, équites).
   Los demás: las tropas de sus ciudades en D.CITIES (misma tabla de la campaña, con su dictamen), sin la milicia genérica.
   Los números son el peso de cada tropa en el «ejército típico». */
const PUEBLOS = ['roma', 'cartago', 'epiro', 'macedonia', 'galos', 'iberos'];
const NOMBRE = { roma: 'Roma', cartago: 'Cartago', epiro: 'Epiro', macedonia: 'Macedonia', galos: 'Galos', iberos: 'Íberos' };
let tropasCache = null;
function tropas(p) {
  if (!tropasCache) {
    tropasCache = { roma: { hastati: 360, principes: 360, triarii: 180, velites: 240, equites: 60 } };
    const C = Dt().CITIES || {};
    for (const id in C) {
      const c = C[id]; if (!PUEBLOS.includes(c.f) || c.f === 'roma') continue;
      const t = tropasCache[c.f] = tropasCache[c.f] || {};
      for (const k in c.g) if (k !== 'milicia' && Dt().UNITS[k]) t[k] = (t[k] || 0) + c.g[k];
    }
  }
  return tropasCache[p] || {};
}
const tam = t => (SIM().TAM && SIM().TAM[t]) || 120;
const cat = t => { const c = (Dt().UNITS[t] || {}).cls; return c === 'rng' ? 'tiro' : (c === 'cav' || c === 'ele') ? 'cab' : 'inf'; };
/* Precio de un manípulo por clave (licencia de juego). Con Tropas.precio, el medido con el bot; si no, la reserva:
   valor por hombre según ataque, defensa, tiro y moral; jinete 2,5 hombres, elefante 16; redondeado a 50; por la veteranía. */
function precio(k, p) {
  const t = base(k), v = vetDe(k), TT = T();
  if (TT && typeof TT.precio === 'function') { try { const x = TT.precio(t, p, v); if (x > 0) return x; } catch (e) { /* reserva */ } }
  const u = Dt().UNITS[t] || {}, por = (u.atk + u.def + (u.ratk || 0) * 0.8 + (u.mor || 50) / 10) * 0.25;
  const m = u.cls === 'cav' ? 2.5 : u.cls === 'ele' ? 16 : 1;
  return Math.max(50, Math.round(por * m * tam(t) * (VETK[v] || 1) / 50) * 50);
}

/* Estado de la pantalla. ej[0] tuyo, ej[1] rival: {tropa: manípulos}. */
const S = { paso: 1, pueblo: ['roma', 'cartago'], bolsa: 'mediana', dif: 'normal', gusto: false, dGusto: [10000, 10000],
  ej: [{}, {}], rivMano: false, editaRiv: false, filtro: 'todas', ficha: null, campo: 'llano', scroll: 0, aviso: '', rivFal: false, asc: false,
  vista: 'mesa', recluta: null, elige: null };   /* TW1: mesa de guerra (dos ejércitos enfrentados), panel de reclutar y elección de pueblo */
const dinero = l => S.gusto ? S.dGusto[l] : l === 0 ? BOLSAS[S.bolsa].d : Math.round(BOLSAS[S.bolsa].d * DIF[S.dif].k);
const gasto = l => Object.keys(S.ej[l]).reduce((s, k) => s + S.ej[l][k] * precio(k, S.pueblo[l]), 0);
const cuenta = l => Object.values(S.ej[l]).reduce((s, n) => s + n, 0);
const hombres = l => Object.keys(S.ej[l]).reduce((s, k) => s + S.ej[l][k] * tam(base(k)), 0);
const deTropa = (l, t) => Object.keys(S.ej[l]).reduce((s, k) => s + (base(k) === t ? S.ej[l][k] : 0), 0);

/* La máquina monta un ejército típico: compra un manípulo cada vez de la tropa que más se aleja de su parte, mientras quepa. */
function tipico(p, dineroMax) {
  bolsasT();
  const w = tropas(p), tot = Object.values(w).reduce((a, b) => a + b, 0) || 1, m = {}; let gastado = 0, n = 0;
  while (n < TOPE) {
    let mejor = null, peor = Infinity;
    for (const t in w) {
      if (gastado + precio(t, p) > dineroMax) continue;
      const r = ((m[t] || 0) + 1) * tam(t) / (w[t] / tot);
      if (r < peor) { peor = r; mejor = t; }
    }
    if (!mejor) break;
    m[mejor] = (m[mejor] || 0) + 1; gastado += precio(mejor, p); n++;
  }
  return m;
}
/* si el dinero baja, se quitan manípulos (los más caros primero) hasta que quepa */
function recorta(l) {
  while (gasto(l) > dinero(l)) {
    const t = Object.keys(S.ej[l]).filter(k => S.ej[l][k] > 0).sort((a, b) => precio(b, S.pueblo[l]) - precio(a, S.pueblo[l]))[0]; if (!t) break;
    if (--S.ej[l][t] <= 0) delete S.ej[l][t];
  }
}
function rehazRival() { if (!S.rivMano) S.ej[1] = tipico(S.pueblo[1], dinero(1)); else recorta(1); }
let empezado = false;
function asegura() { if (empezado) return; empezado = true; S.ej[0] = tipico(S.pueblo[0], dinero(0)); rehazRival(); }

function guardados() { try { const x = JSON.parse(localStorage.getItem(CLAVE_GUARDADOS) || '[]'); return Array.isArray(x) ? x : []; } catch (e) { return []; } }
function guarda(lista) { try { localStorage.setItem(CLAVE_GUARDADOS, JSON.stringify(lista.slice(0, 5))); } catch (e) { /* sin almacenamiento */ } }

/* ---------- acciones (data-act="escel", data-v="clave:valor") ---------- */
export function accion(v) {
  asegura();
  const i = v.indexOf(':'), k = v.slice(0, i), x = v.slice(i + 1), cuerpo = document.querySelector('#hoja .cg2-cuerpo');
  S.scroll = cuerpo ? cuerpo.scrollTop : 0; S.aviso = '';
  const lado = S.ficha ? S.ficha.lado : S.recluta != null ? S.recluta : (k === 'tipico' || k === 'vacia') && x !== '' ? +x : 0;
  if (['paso', 'vista'].includes(k)) S.scroll = 0;
  switch (k) {
    case 'paso': S.paso = Math.max(1, Math.min(4, +x)); S.ficha = null; break;
    case 'vista': S.vista = x === 'listas' ? 'listas' : 'mesa'; S.ficha = null; S.recluta = null; S.elige = null; break;
    case 'recluta': S.recluta = x === '1' ? 1 : 0; S.filtro = 'todas'; S.elige = null; break;
    case 'reclutax': S.recluta = null; break;
    case 'elige': S.elige = x === '' ? null : +x; S.recluta = null; break;
    case 'sube': case 'baja': {   /* desde la casilla de la mesa: «sube:l,clave» */
      const j = x.indexOf(','), l = +x.slice(0, j), kk = x.slice(j + 1), e = S.ej[l];
      if (k === 'sube') {
        if (cuenta(l) >= TOPE) S.aviso = 'Tope de ' + TOPE + ' manípulos por bando.';
        else if (gasto(l) + precio(kk, S.pueblo[l]) > dinero(l)) S.aviso = 'No llega el dinero para otro manípulo de ' + Dt().UNITS[base(kk)].n + '.';
        else e[kk] = (e[kk] || 0) + 1;
      } else if (e[kk] > 0 && --e[kk] <= 0) delete e[kk];
      if (l === 1) S.rivMano = true;
      break;
    }
    case 'mio': if (PUEBLOS.includes(x)) { if (x === S.pueblo[1]) { S.pueblo[1] = S.pueblo[0]; S.rivMano = false; } S.pueblo[0] = x; S.ej[0] = tipico(x, dinero(0)); rehazRival(); } S.elige = null; break;
    case 'riv': if (PUEBLOS.includes(x)) { if (x === S.pueblo[0]) { S.pueblo[0] = S.pueblo[1]; S.ej[0] = tipico(S.pueblo[0], dinero(0)); } S.pueblo[1] = x; S.rivMano = false; rehazRival(); } S.elige = null; break;
    case 'bolsa':
      if (x === 'gusto') { if (!S.gusto) S.dGusto = [dinero(0), dinero(1)]; S.gusto = true; }
      else if (BOLSAS[x]) { const antes = dinero(0); S.gusto = false; S.bolsa = x; if (dinero(0) > antes && !cuenta(0)) S.ej[0] = tipico(S.pueblo[0], dinero(0)); }
      recorta(0); rehazRival(); break;
    case 'dif': if (DIF[x]) { S.dif = x; rehazRival(); } break;
    case 'gusto': { const [l, d] = x.split(','); S.dGusto[+l] = Math.max(2000, Math.min(30000, S.dGusto[+l] + (+d))); recorta(+l); rehazRival(); break; }
    case 'filtro': if (FILTROS[x]) S.filtro = x; break;
    case 'mas': case 'menos': {
      const l = S.ficha ? S.ficha.lado : lado, e = S.ej[l], t = base(x);
      if (k === 'mas') {
        const kk = x === t && S.ficha && S.ficha.t === t ? clave(t, S.ficha.vet || 'curtido') : x;
        if (cuenta(l) >= TOPE) S.aviso = 'Tope de ' + TOPE + ' manípulos por bando.';
        else if (gasto(l) + precio(kk, S.pueblo[l]) > dinero(l)) S.aviso = 'No llega el dinero para otro manípulo de ' + Dt().UNITS[t].n + '.';
        else e[kk] = (e[kk] || 0) + 1;
      } else {
        const kk = e[x] > 0 ? x : Object.keys(e).find(q => base(q) === t && e[q] > 0);
        if (kk && --e[kk] <= 0) delete e[kk];
      }
      if (l === 1) S.rivMano = true;
      break;
    }
    case 'vet': if (S.ficha && VETS[x]) S.ficha.vet = x; break;
    case 'tipico': S.ej[lado] = tipico(S.pueblo[lado], dinero(lado)); if (lado === 1) S.rivMano = false; break;
    case 'vacia': S.ej[lado] = {}; if (lado === 1) S.rivMano = true; break;
    case 'editariv': S.editaRiv = x === '1'; break;
    case 'ficha': { const [t, l] = x.split(','); S.ficha = Dt().UNITS[t] ? { t, lado: +l || 0, vet: 'curtido' } : null; break; }
    case 'fichax': S.ficha = null; break;
    case 'campo': if (CAMPOS[x]) S.campo = x; break;
    case 'rivfal': S.rivFal = !S.rivFal; break;
    case 'asc': S.asc = !S.asc; break;   /* BT1: Ásculo despliega «Ser Pirro / Ser Roma» aquí mismo (la escena carga una vez, sin su pantalla de entrada) */   /* FA7: pliega o despliega «Elige rival» de la prueba Falange a pie */
    case 'guarda': {
      if (!cuenta(0)) { S.aviso = 'Tu ejército está vacío.'; break; }
      const g = guardados(), n = NOMBRE[S.pueblo[0]] + ' · ' + den(gasto(0)) + ' ◎ · ' + cuenta(0) + ' manípulos';
      g.unshift({ n, pueblo: S.pueblo[0], m: Object.assign({}, S.ej[0]) }); guarda(g); S.aviso = 'Guardado: «' + n + '».'; break;
    }
    case 'carga': { const g = guardados()[+x]; if (g && PUEBLOS.includes(g.pueblo)) { if (g.pueblo === S.pueblo[1]) { S.pueblo[1] = S.pueblo[0]; S.rivMano = false; } S.pueblo[0] = g.pueblo; S.ej[0] = {}; let n = 0; for (const t in (g.m || {})) { const q = Math.min(TOPE - n, g.m[t] | 0); if (q > 0 && tropas(g.pueblo)[base(t)] && VETS[vetDe(t)]) { S.ej[0][t] = q; n += q; } } recorta(0); rehazRival(); S.elige = null; S.aviso = 'Cargado.'; } break; }
    case 'avisa': S.aviso = x; break;   /* CG7: el aviso al volver de la batalla rápida */
    case 'rapida': case 'resolver':   /* CG7: batalla rápida y resolver sin mirar */
      if (!listo()) { S.aviso = 'Los dos ejércitos necesitan tropas.'; break; }
      { const b = batalla(), c = (Dt().FACTIONS[b.fac] || {}).col; import('./ui-batalla-rapida.js').then(() => window.UIBatallaRapida[k === 'rapida' ? 'abrir' : 'resolver'](Object.assign(b, { col: c }), r => avisa((r.victoria ? 'Victoria' : 'Derrota') + ' en la batalla rápida: ' + r.bajasTotal[0] + ' bajas tuyas, ' + r.bajasTotal[1] + ' del rival.'))); }
      break;
    case 'borra': { const g = guardados(); g.splice(+x, 1); guarda(g); break; }
  }
}
/* tras repintar la hoja: la lista vuelve a donde estaba (si no se cambió de paso) */
export function restaura() { const c = document.querySelector('#hoja .cg2-cuerpo'); if (c && S.scroll) c.scrollTop = S.scroll; }

/* CG7: al volver de la batalla rápida, repinta la hoja con el aviso (usa el mismo camino que cualquier botón) */
function avisa(t) { S.aviso = t; const h = document.getElementById('hoja'); if (!h || h.hidden) return; const b = document.createElement('button'); b.hidden = true; b.dataset.act = 'escel'; b.dataset.v = 'avisa:' + t; h.appendChild(b); b.click(); b.remove(); }

/* ---------- lo que necesita la batalla ---------- */
export function listo() { asegura(); return cuenta(0) > 0 && cuenta(1) > 0; }
export function batalla() {
  asegura(); S.paso = 1; S.ficha = null; S.recluta = null; S.elige = null;   /* la próxima vez se abre en la mesa limpia */
  const hom = l => { const r = {}; for (const k in S.ej[l]) if (S.ej[l][k] > 0) r[base(k)] = (r[base(k)] || 0) + S.ej[l][k] * tam(base(k)); return r; };
  const vet = l => { const r = {}; for (const k in S.ej[l]) for (let i = 0; i < S.ej[l][k]; i++) (r[base(k)] = r[base(k)] || []).push(vetDe(k)); return r; };
  const ejercitos = [hom(0), hom(1)]; ejercitos.pueblo = S.pueblo[0];   /* SON5: el pueblo nuestro viaja en el propio arreglo: js/ui.js solo reenvía semilla, ejercitos y campo */
  ejercitos.pueblos = [S.pueblo[0], S.pueblo[1]]; ejercitos.vet = [vet(0), vet(1)];
  return { semilla: (Math.random() * 1e9) >>> 0, campo: S.campo, fac: S.pueblo[1], pueblo: S.pueblo[0], ejercitos };
}
/* UNA-5 · Ásculo, 279 a.C., en la batalla de siempre (js/simulador.js + js/ui-mando.js), ya no en la maqueta aparte.
   Ficha: gobierno/historia/batallas/asculo.md. Roma según la ficha (hastati 40 %, príncipes 25, triarios 10, vélites 15, équites 10);
   Pirro: falange, hoplitas tarentinos y aliados, ligeros, jinetes y sus elefantes en dos grupos (19 en Dionisio 20.1: 20 aquí).
   Las cifras son unas 3 000 por bando (Dionisio da 70 000: licencia de juego, a escala). Campo mixto: el primer día hubo río y bosque (Plutarco, Pirro 21). */
const ASCULO = {
  roma: { hastati: 1200, principes: 720, triarii: 360, velites: 480, equites: 300 },
  epiro: { falange: 1440, hoplitas: 720, peltastas: 360, honderos: 240, tesalios: 300, elefantes: 20 }
};
export function asculo(bando) {
  const yo = bando === 'pirro' ? 'epiro' : 'roma', el = yo === 'roma' ? 'epiro' : 'roma';
  const ejercitos = [Object.assign({}, ASCULO[yo]), Object.assign({}, ASCULO[el])]; ejercitos.pueblo = yo; ejercitos.pueblos = [yo, el];
  return { semilla: (Math.random() * 1e9) >>> 0, campo: 'mixto', fac: el, pueblo: yo, ejercitos, escenario: 'asculo' };
}

// Heraclea, tras el cruce del Siris (Plutarco, Pirro 16–17).
// Escala jugable. La distribución y el momento de soltar la reserva son de juego.
export function heraclea(bando='roma'){
  const roma={hastati:960,principes:480,triarii:240,velites:240,equites:240};
  const epiro={falange:960,hoplitas:600,peltastas:240,tesalios:240,elefantes:20};
  const pirro=bando==='pirro';
  const ejercitos=pirro?[epiro,roma]:[roma,epiro];
  ejercitos.pueblos=pirro?['epiro','roma']:['roma','epiro'];
  ejercitos.pueblo=ejercitos.pueblos[0];
  return {semilla:280,escenario:'heraclea',campo:'rio',pueblo:ejercitos.pueblo,fac:ejercitos.pueblos[1],ejercitos};
}

/* ---------- pintar ---------- */
const col = p => (Dt().FACTIONS[p] || { col: '#555' }).col;
function retrato(t, p) {
  const c = col(p), u = (() => { try { return realPortrait(t, c); } catch (e) { return ''; } })();
  if (u) return '<img src="' + u + '" alt="">';
  return dep.pt ? dep.pt(t, c) : '<span>' + esc((Dt().UNITS[t] || {}).g || '?') + '</span>';
}
function sabe(t) {
  const F = SIM().FORMAS || {}, s = ((SIM().SABE || {})[t] || []).filter(f => f !== 'linea' && f !== 'columna').map(f => (F[f] && F[f].n) || f);
  const u = Dt().UNITS[t] || {}; if (u.ratk) s.push('Tiro');
  if (t === 'hastati' || t === 'principes') s.push('Pilum');
  return s.length ? s : ['Línea'];
}
const BARRAS = [['Ataque', u => u.atk + (u.ratk || 0) * 0.5, 16, 'ataque'], ['Armadura', u => u.def, 16, 'armadura'], ['Vida', u => u.hp / 100, 1, 'vida'], ['Moral', u => u.mor, 100, 'moral']];
/* las 4 barras salen de Tropas.barras (0–1); sin él, las de hoy sacadas de data.js */
const barras = (u, t, p, v) => { const B = T() && T().barras ? (() => { try { return T().barras(t, p, v); } catch (e) { return null; } })() : null;
  return '<div class="cg2-barras">' + BARRAS.map(([n, f, m, c]) => '<span>' + n + '</span><i><b style="width:' + Math.round(100 * Math.min(1, B ? B[c] : f(u) / m)) + '%"></b></i>').join('') + '</div>'; };
const queEs = t => ({ inf: 'infantería', tiro: 'tiro', cab: Dt().UNITS[t].cls === 'ele' ? 'elefantes' : 'caballería' })[cat(t)];
const unidadTxt = t => tam(t) + (Dt().UNITS[t].cls === 'ele' ? ' elefantes' : Dt().UNITS[t].cls === 'cav' ? ' jinetes' : ' hombres');

function tarjeta(t, l, edita) {
  const u = Dt().UNITS[t], n = deTropa(l, t), p = precio(t, S.pueblo[l]);
  const caro = gasto(l) + p > dinero(l) || cuenta(l) >= TOPE;
  return '<div class="cg2-tar' + (n ? ' on' : '') + '"><button class="cg2-ret" data-act="escel" data-v="ficha:' + t + ',' + l + '" aria-label="Ficha de ' + esc(u.n) + '">' + retrato(t, S.pueblo[l]) + '</button>' +
    '<b class="cg2-n">' + esc(u.n) + '</b><small>' + unidadTxt(t) + ' · ' + queEs(t) + '</small><em>' + sabe(t).map(esc).join(' · ') + '</em>' + barras(u, t, S.pueblo[l], 'curtido') +
    '<div class="cg2-com"><span class="cg2-pr">' + den(p) + ' ◎</span>' + (edita
      ? '<button class="cg2-bt" data-act="escel" data-v="menos:' + t + '" aria-label="Quitar un manípulo"' + (n ? '' : ' disabled') + '>−</button><b class="cg2-cant">' + n + '</b><button class="cg2-bt" data-act="escel" data-v="mas:' + t + '" aria-label="Añadir un manípulo"' + (caro ? ' aria-disabled="true"' : '') + '>+</button>'
      : '<b class="cg2-cant">× ' + n + '</b>') + '</div></div>';
}
function rejilla(l, edita) {
  const ts = (edita ? Object.keys(tropas(S.pueblo[l])) : Object.keys(S.ej[l]).map(base).filter((t, i, a) => a.indexOf(t) === i)).filter(t => (edita || deTropa(l, t) > 0) && (S.filtro === 'todas' || !edita || cat(t) === S.filtro));
  return ts.length ? '<div class="cg2-rej">' + ts.map(t => tarjeta(t, l, edita)).join('') + '</div>' : '<p class="cg2-nota">Nada que mostrar.</p>';
}
const herramientas = l => '<div class="cg2-herr"><button class="chip" data-act="escel" data-v="tipico:">Ejército típico</button><button class="chip" data-act="escel" data-v="vacia:">Vaciar</button>' +
  (l === 0 ? '<button class="chip" data-act="escel" data-v="guarda:">Guardar este ejército</button>' : '<button class="chip" data-act="escel" data-v="editariv:0">Listo</button>') + '</div>';
const filtros = () => '<div class="cg2-filtros">' + Object.keys(FILTROS).map(f => '<button class="chip' + (S.filtro === f ? ' on' : '') + '" data-act="escel" data-v="filtro:' + f + '">' + FILTROS[f] + '</button>').join('') + '</div>';
const escudos = (k, l) => '<div class="cg2-pueblos">' + PUEBLOS.map(p => '<button class="cg2-pue' + (S.pueblo[l] === p ? ' on' : '') + '" data-act="escel" data-v="' + k + ':' + p + '">' + dep.escudoSvg(col(p)) + '<span>' + NOMBRE[p] + '</span></button>').join('') + '</div>';
const tabl = (ops, sel, k) => '<div class="ro-tablilla cg2-tab">' + ops.map(([v, n, d]) => '<button class="' + (sel === v ? 'on' : '') + '" data-act="escel" data-v="' + k + ':' + v + '">' + esc(n) + (d ? '<small>' + esc(d) + '</small>' : '') + '</button>').join('') + '</div>';

function paso1() {
  const g = guardados();
  const gusto = l => '<div class="cg2-gusto"><span>' + (l ? 'Rival' : 'Tú') + '</span><button class="cg2-bt" data-act="escel" data-v="gusto:' + l + ',-1000" aria-label="Mil denarios menos">−</button><b>' + den(S.dGusto[l]) + ' ◎</b><button class="cg2-bt" data-act="escel" data-v="gusto:' + l + ',1000" aria-label="Mil denarios más">+</button></div>';
  return '<p class="ro-rubrica cg2-r">Tu pueblo</p>' + escudos('mio', 0) +
    '<p class="ro-rubrica cg2-r">Rival</p>' + escudos('riv', 1) +
    '<p class="ro-rubrica cg2-r">Dinero para gastar</p>' + tabl(Object.keys(BOLSAS).map(b => [b, BOLSAS[b].n, den(BOLSAS[b].d)]).concat([['gusto', 'A mi gusto', 'Tú eliges']]), S.gusto ? 'gusto' : S.bolsa, 'bolsa') +
    (S.gusto ? gusto(0) + gusto(1)
      : '<p class="ro-rubrica cg2-r">Dificultad · dinero del rival</p>' + tabl(Object.keys(DIF).map(d => [d, DIF[d].n, DIF[d].d]), S.dif, 'dif')) +
    (g.length ? '<p class="ro-rubrica cg2-r">Mis ejércitos</p><div class="cg2-guard">' + g.map((x, i) => '<div><button class="chip" data-act="escel" data-v="carga:' + i + '">' + esc(x.n) + '</button><button class="cg2-bx" data-act="escel" data-v="borra:' + i + '" aria-label="Borrar">×</button></div>').join('') + '</div>' : '') +
    '<p class="ro-rubrica cg2-r">Batalla histórica</p><div class="cg2-pruebas">' +   /* UNA-5: fuera «Pruebas rápidas» (muro, a pie y falange a pie eran páginas aparte; lo suyo ya está en la batalla de siempre) */
    '<button class="esc-lucha esc-asculo esc-pliega' + (S.asc ? ' on' : '') + '" data-act="escel" data-v="asc:" aria-expanded="' + S.asc + '"><span><b>Ásculo, 279 a.C.</b><small>Falange, manípulos y tiradores: sé Pirro o Roma</small></span><i></i></button>' + (S.asc ? bandosAsculo() : '') + '</div>';   /* UN3: la escaramuza combinada de ES2–ES4 (contrato del parte ES2) */
}
/* VIVA-6 (D16): «Muro hoplita», la batalla viva, abre la maqueta del muro (?juego=1 pone «Volver al juego»). El dibujo: dos filas de escudos frente a frente */
const MURO_SVG = '<svg class="esc-ico" viewBox="0 0 48 32" aria-hidden="true">' + [6, 18, 30, 42].map(x => '<circle cx="' + x + '" cy="8" r="5.5" fill="#a33a22" stroke="#3c230a" stroke-width="1.2"/><circle cx="' + x + '" cy="24" r="5.5" fill="#c9a25a" stroke="#3c230a" stroke-width="1.2"/>').join('') + '<path d="M2 16h44" stroke="#3c230a" stroke-width="1" stroke-dasharray="2 2"/></svg>';
/* LP3: «Manípulo a pie» sustituye a «Lucha a pie» (aprobado por el usuario: «A, cuando salga LP3»); usa el estilo de esc-lucha.
   FA7: los cuatro rivales de la prueba Falange a pie; cada uno abre la maqueta con ?rival= */
const RIV_FAL = [['manipulos', 'Manípulos', 'Romanos con pila'], ['caballeria', 'Caballería', 'Busca tu flanco'], ['elefantes', 'Elefantes', 'Se estrellan o te abren'], ['falange', 'Falange', 'Muro contra muro']];
const ASC_B = [['pirro', 'Ser Pirro', 'Tu falange, tus hoplitas y 20 elefantes'], ['roma', 'Ser Roma', 'La legión de los cónsules contra el rey']];
const bandosAsculo = () => '<div class="esc-rv"><p class="esc-rv-t">Elige bando</p><div class="esc-rv-g">' + ASC_B.map(([k, n, d]) => '<button class="esc-rv-b" type="button" data-act="escempieza" data-v="asculo:' + k + '"><b>' + n + '</b><small>' + d + '</small></button>').join('') + '</div></div>';
const rivalesFalange = () => '<div class="esc-rv"><p class="esc-rv-t">Elige rival</p><div class="esc-rv-g">' + RIV_FAL.map(([k, n, d]) => '<a class="esc-rv-b" href="gobierno/maquetas/falange/?rival=' + k + '"><b>' + n + '</b><small>' + d + '</small></a>').join('') + '</div></div>';
function paso3() {
  const rotulo = '<p class="cg2-nota">' + (S.rivMano ? 'Ejército retocado por ti.' : 'La máquina ha comprado un ejército típico de ' + NOMBRE[S.pueblo[1]] + ' con su dinero.') + '</p>';
  if (S.editaRiv) return rotulo + herramientas(1) + filtros() + rejilla(1, true);
  return rotulo + '<div class="cg2-herr"><button class="chip" data-act="escel" data-v="editariv:1">Cambiar</button>' + (S.rivMano ? '<button class="chip" data-act="escel" data-v="tipico:">Que lo monte la máquina</button>' : '') + '</div>' + rejilla(1, false);
}
function paso4() {
  return '<p class="ro-rubrica cg2-r">Campo</p><div class="esc-campos cg2-campos">' + Object.keys(CAMPOS).map(k => '<button class="esc-campo' + (S.campo === k ? ' on' : '') + '" data-act="escel" data-v="campo:' + k + '">' + dep.campoPrev(k, col(S.pueblo[1])) + '<span>' + CAMPOS[k] + '</span></button>').join('') + '</div>' +
    '<p class="cg2-nota">El campo cambia el paisaje; la pelea aún no depende de él. Pronto podrás colocar tus tropas antes de empezar.</p>' +
    '<p class="cg2-nota">' + den(hombres(0)) + ' hombres tuyos contra ' + den(hombres(1)) + ' de ' + NOMBRE[S.pueblo[1]] + '.</p>' +
    '<div class="cg2-herr"><button class="chip" data-act="escel" data-v="rapida:">Batalla rápida</button><button class="chip" data-act="escel" data-v="resolver:">Resolver sin mirar</button></div>' +
    '<p class="cg2-nota">Batalla rápida: tres rondas de planear y mirar. Resolver: los tribunos la deciden sin que la veas.</p>';
}
const num = x => String(Math.round(x * 10) / 10).replace('.', ',');
const FMT = { tiro: d => d.tiro ? d.tiro.alc + ' m · daño ' + num(d.tiro.dano) + ' · ' + d.tiro.mun + ' dardos' : 'no tira' };
const CONTRA = { caballeria: 'caballería', caballo: 'caballería', cab: 'caballería', elefantes: 'elefantes', elefante: 'elefantes', infanteria: 'infantería', inf: 'infantería', tiro: 'tiradores', tiradores: 'tiradores' };
function ficha() {
  const { t, lado } = S.ficha, v = S.ficha.vet || 'curtido', p = S.pueblo[lado], u = Dt().UNITS[t], R = window.REGISTRO || {}, TT = T();
  let h = null; for (const k in R) if (R[k] && typeof R[k] === 'object' && R[k][t] && R[k][t].historia) { h = R[k][t].historia; break; }
  const d = TT && TT.datos ? (() => { try { return TT.datos(t, p, v); } catch (e) { return null; } })() : null;
  const edita = true;   /* TW1: en la mesa se retocan los dos ejércitos */
  let cuerpo;
  if (d && TT.CAMPOS) {
    const grupos = []; TT.CAMPOS.forEach(([c, nom, ex, g]) => { let G = grupos.find(x => x[0] === g); if (!G) grupos.push(G = [g, []]); G[1].push([c, nom, ex]); });
    cuerpo = grupos.map(([g, cs]) => '<p class="cg2-r2">' + esc(g) + '</p><div class="cg2-fdat">' + cs.map(([c, nom, ex]) => '<div><span>' + esc(nom) + '</span><b>' + esc(FMT[c] ? FMT[c](d) : num(d[c])) + '</b><small>' + esc(ex) + '</small></div>').join('') + '</div>').join('');
    const ct = Object.keys(d.contra || {}).filter(k => d.contra[k] > 1).map(k => 'Bueno contra ' + (CONTRA[k] || k) + ' ×' + num(d.contra[k]));
    cuerpo += (ct.length ? '<p class="cg2-r2">Bonos</p><p>' + ct.map(esc).join('<br>') + '</p>' : '');
  } else {
    cuerpo = '<div class="cg2-datos">' + [['Ataque', u.atk], ['Defensa', u.def], ['Moral', u.mor], ['Velocidad', u.spd]].concat(u.ratk ? [['Tiro', u.ratk], ['Alcance', u.range + ' m']] : []).concat(u.hp ? [['Vida', u.hp + ' hombres']] : []).map(([k, x]) => '<span>' + k + '</span><b>' + x + '</b>').join('') + '</div>';
  }
  const lleva = (d && d.lleva) || (h && h.texto), fte = (d && d.fuente) || (h && h.fuente);
  return '<div class="cg2-ficha" role="dialog" aria-label="Ficha de ' + esc(u.n) + '"><div class="cg2-fcab"><b>' + esc(u.n) + '</b><button class="cg2-bt" data-act="escel" data-v="fichax:" aria-label="Cerrar la ficha">×</button></div>' +
    '<div class="cg2-fcu"><div class="cg2-fret">' + retrato(t, p) + '</div><p class="cg2-nota">' + unidadTxt(t) + ' por manípulo · ' + den(precio(clave(t, v), p)) + ' ◎' + (deTropa(lado, t) ? ' · tienes ' + deTropa(lado, t) : '') + '</p>' +
    '<div class="cg2-vet" role="group" aria-label="Veteranía">' + Object.keys(VETS).map(k => '<button class="' + (v === k ? 'on' : '') + '" data-act="escel" data-v="vet:' + k + '" aria-pressed="' + (v === k) + '">' + VETS[k] + '</button>').join('') + '</div>' +
    cuerpo + '<p class="cg2-r2">Sabe hacer</p><p>' + sabe(t).map(esc).join(' · ') + '</p>' +
    (lleva ? '<p class="cg2-r2">Lleva</p><p>' + esc(lleva) + '</p>' + (fte ? '<p class="cg2-fte">Fuente: ' + esc(fte) + '</p>' : '') : u.d ? '<p>' + esc(u.d) + '</p>' : '') +
    (d && d.licencia ? '<p class="cg2-fte">' + esc(d.licencia) + '</p>' : '') + '</div>' +
    (edita ? '<div class="tw-fbts">' + (deTropa(lado, t) ? '<button class="btn ghost cg2-fadd" data-act="escel" data-v="menos:' + t + '">Quitar uno</button>' : '') +
      '<button class="btn ro-sello cg2-fadd" data-act="escel" data-v="mas:' + t + '">Añadir manípulo ' + ({ novato: 'novato', curtido: 'curtido', veterano: 'veterano' })[v] + '</button></div>' : '') + '</div>';
}
function pie() {
  const l = S.paso === 3 ? 1 : 0, quedan = dinero(l) - gasto(l), e = S.ej[l];
  const et = k => esc(Dt().UNITS[base(k)].n) + (vetDe(k) === 'veterano' ? ' vet.' : vetDe(k) === 'novato' ? ' nov.' : '') + ' ×' + e[k];
  const fichas = Object.keys(e).filter(k => e[k] > 0).map(k => (l === 0 || S.editaRiv)
    ? '<button class="cg2-fi" data-act="escel" data-v="menos:' + k + '" aria-label="Quitar un manípulo de ' + esc(Dt().UNITS[base(k)].n) + '">' + et(k) + '</button>'
    : '<span class="cg2-fi">' + et(k) + '</span>').join('');
  const sig = S.paso < 4 ? '<button class="btn cg2-sig" data-act="escel" data-v="paso:' + (S.paso + 1) + '">' + PASOS[S.paso] + ' ›</button>' : '';
  return '<div class="cg2-pie"><div class="cg2-fichas">' + (fichas || '<span class="cg2-vacio">' + (l ? 'El rival' : 'Tu ejército') + ' está vacío</span>') + '</div>' +
    (S.aviso ? '<p class="cg2-aviso" role="status">' + esc(S.aviso) + '</p>' : '') +
    '<div class="cg2-din"><span>' + (l ? 'Al rival le quedan' : 'Te quedan') + '<b>' + den(quedan) + ' ◎</b><small>de ' + den(dinero(l)) + ' · ' + cuenta(l) + '/' + TOPE + ' manípulos</small></span>' +
    '<div class="cg2-bts">' + sig + '<button class="btn ro-sello cg2-go esc-go" data-act="escempieza">Al combate</button></div></div></div>';
}
let estilo = false;
function estiloFicha() {
  if (estilo || typeof document === 'undefined') return; estilo = true;
  const e = document.createElement('style'); e.textContent = '.cg2-vet{display:flex;gap:4px;margin:6px 0}.cg2-vet button{flex:1;min-height:44px;border-radius:8px;border:1px solid #7a5a2c;background:#e6d3a3;color:#2e2214;font:600 13px var(--serif)}.cg2-vet button.on{background:#7a2016;color:#f3e2bb;border-color:#4d130d}' +
    '.cg2-fdat{display:grid;grid-template-columns:1fr 1fr;gap:4px 10px}.cg2-fdat div{min-width:0}.cg2-fdat span{font-size:12px;opacity:.8;display:block}.cg2-fdat b{font:700 14px var(--serif);display:block;overflow-wrap:anywhere}.cg2-fdat small{display:block;font-size:10.5px;line-height:1.2;opacity:.7}';
  document.head.appendChild(e);
}
/* ---------- TW1: mesa de guerra (idea de la batalla personalizada de Total War; solo la idea) ----------
   Tu ejército a la izquierda, el rival a la derecha, el campo y el dinero en medio. Cada ejército: estandarte (toca para cambiar
   de pueblo), barra de fondos y casillas de tropa con retrato, tipo, galones de veteranía y hombres. «+ Reclutar» abre el panel. */
const RASGO = { roma: 'Legión en tres líneas: relevos de manípulos y pilum.', cartago: 'Ejército de muchos pueblos: jinetes ligeros e infantería veterana.',
  epiro: 'La falange de Pirro, con elefantes y jinetes tesalios.', macedonia: 'Falange de sarisas y caballería de choque.',
  galos: 'Guerreros que cargan con furia y buena caballería.', iberos: 'Infantería ligera y ágil, jinetes rápidos.' };
const ICO = { inf: '<path d="M4 20 18 6M15 4l5 5M6 15l3 3" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  tiro: '<path d="M5 19C5 10 10 5 19 5M5 19l13-13M14 5h5v5" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  cab: '<path d="M6 20l2-7-3-3 5-5 6 2 3 4-3 2-2-2-2 4 1 5" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>' };
const icoTipo = t => '<svg class="tw-ico" viewBox="0 0 24 24" aria-hidden="true">' + ICO[cat(t)] + '</svg>';
const GALONES = { novato: 0, curtido: 1, veterano: 3 };
const galones = v => { const n = GALONES[v] || 0; return n ? '<span class="tw-gal" aria-label="' + VETS[v] + '">' + '<i></i>'.repeat(n) + '</span>' : ''; };
const ORDEN = { inf: 0, tiro: 1, cab: 2 };

function casilla(l, k) {
  const t = base(k), u = Dt().UNITS[t], n = S.ej[l][k];
  return '<div class="tw-ud" data-cat="' + cat(t) + '"><button class="tw-uret" data-act="escel" data-v="ficha:' + t + ',' + l + '" aria-label="Ficha de ' + esc(u.n) + '">' + retrato(t, S.pueblo[l]) +
    icoTipo(t) + galones(vetDe(k)) + '<span class="tw-n">×' + n + '</span></button>' +
    '<b class="tw-un">' + esc(u.n) + '</b><small class="tw-uh">' + den(n * tam(t)) + (u.cls === 'cav' ? ' jin.' : u.cls === 'ele' ? ' elef.' : ' h.') + '</small>' +
    '<div class="tw-uctl"><button class="cg2-bt" data-act="escel" data-v="baja:' + l + ',' + k + '" aria-label="Quitar un manípulo de ' + esc(u.n) + '">−</button>' +
    '<button class="cg2-bt" data-act="escel" data-v="sube:' + l + ',' + k + '" aria-label="Añadir un manípulo de ' + esc(u.n) + '">+</button></div></div>';
}
function ejercito(l) {
  const p = S.pueblo[l], d = dinero(l), g = gasto(l), pc = Math.min(100, Math.round(100 * g / (d || 1)));
  const ks = Object.keys(S.ej[l]).filter(k => S.ej[l][k] > 0).sort((a, b) => (ORDEN[cat(base(a))] - ORDEN[cat(base(b))]) || precio(b, p) - precio(a, p));
  const nota = l ? (S.rivMano ? 'Retocado por ti' : 'Lo ha montado la máquina') : 'Tu ejército';
  return '<section class="tw-ej" data-lado="' + l + '" style="--fac:' + col(p) + '">' +
    '<button class="tw-est" data-act="escel" data-v="elige:' + l + '" aria-label="Cambiar de pueblo (' + NOMBRE[p] + ')">' + dep.escudoSvg(col(p)) +
      '<span><b>' + NOMBRE[p] + '</b><small>' + nota + '</small></span><i aria-hidden="true">▾</i></button>' +
    '<div class="tw-fondos"><span>Fondos <b>' + den(d - g) + ' ◎</b> de ' + den(d) + '</span><i><b style="width:' + pc + '%"></b></i>' +
      '<small>' + cuenta(l) + '/' + TOPE + ' manípulos · ' + den(hombres(l)) + ' hombres</small></div>' +
    '<div class="tw-uds">' + ks.map(k => casilla(l, k)).join('') +
      '<button class="tw-mas" data-act="escel" data-v="recluta:' + l + '"' + (cuenta(l) >= TOPE ? ' disabled' : '') + '><span>+</span>Reclutar</button></div>' +
    '<div class="tw-herr"><button class="chip" data-act="escel" data-v="tipico:' + l + '">' + (l ? 'Que lo monte la máquina' : 'Ejército típico') + '</button>' +
      '<button class="chip" data-act="escel" data-v="vacia:' + l + '">Vaciar</button>' + (l ? '' : '<button class="chip" data-act="escel" data-v="guarda:">Guardar</button>') + '</div></section>';
}
function centro() {
  const gusto = l => '<div class="cg2-gusto"><span>' + (l ? 'Rival' : 'Tú') + '</span><button class="cg2-bt" data-act="escel" data-v="gusto:' + l + ',-1000" aria-label="Mil denarios menos">−</button><b>' + den(S.dGusto[l]) + ' ◎</b><button class="cg2-bt" data-act="escel" data-v="gusto:' + l + ',1000" aria-label="Mil denarios más">+</button></div>';
  return '<section class="tw-centro"><p class="tw-vs">' + den(hombres(0)) + '<span>contra</span>' + den(hombres(1)) + '</p>' +
    '<p class="ro-rubrica tw-r">Campo</p><div class="esc-campos tw-campos">' + Object.keys(CAMPOS).map(k => '<button class="esc-campo' + (S.campo === k ? ' on' : '') + '" data-act="escel" data-v="campo:' + k + '">' + dep.campoPrev(k, col(S.pueblo[1])) + '<span>' + CAMPOS[k] + '</span></button>').join('') + '</div>' +
    '<p class="ro-rubrica tw-r">Fondos</p>' + tabl(Object.keys(BOLSAS).map(b => [b, BOLSAS[b].n, den(BOLSAS[b].d)]).concat([['gusto', 'A mi gusto', '']]), S.gusto ? 'gusto' : S.bolsa, 'bolsa') +
    (S.gusto ? gusto(0) + gusto(1) : '<p class="ro-rubrica tw-r">Dificultad</p>' + tabl(Object.keys(DIF).map(d => [d, DIF[d].n, DIF[d].d]), S.dif, 'dif')) +
    '<div class="tw-herr tw-otras"><button class="chip" data-act="escel" data-v="rapida:">Batalla rápida</button><button class="chip" data-act="escel" data-v="resolver:">Resolver sin mirar</button></div></section>';
}
function panelElige() {
  const l = S.elige, k = l ? 'riv' : 'mio', g = l ? [] : guardados();
  return '<div class="tw-capa" role="dialog" aria-label="Elige pueblo"><div class="cg2-fcab"><b>' + (l ? 'Pueblo del rival' : 'Tu pueblo') + '</b><button class="cg2-bt" data-act="escel" data-v="elige:" aria-label="Cerrar">×</button></div>' +
    '<div class="tw-capa-cu"><div class="tw-pueblos">' + PUEBLOS.map(p => '<button class="tw-pue' + (S.pueblo[l] === p ? ' on' : '') + '" style="--fac:' + col(p) + '" data-act="escel" data-v="' + k + ':' + p + '">' + dep.escudoSvg(col(p)) +
      '<span><b>' + NOMBRE[p] + '</b><small>' + esc(RASGO[p] || '') + '</small><em>' + Object.keys(tropas(p)).length + ' tropas</em></span></button>').join('') + '</div>' +
    (g.length ? '<p class="ro-rubrica tw-r">Mis ejércitos guardados</p><div class="cg2-guard">' + g.map((x, i) => '<div><button class="chip" data-act="escel" data-v="carga:' + i + '">' + esc(x.n) + '</button><button class="cg2-bx" data-act="escel" data-v="borra:' + i + '" aria-label="Borrar">×</button></div>').join('') + '</div>' : '') +
    '</div></div>';
}
/* TW2 (idea de la lista de unidades de Rome II): grupos con título y tarjetas altas y pequeñas con figura y precio.
   Tocar la tarjeta añade un manípulo; la «i» abre la ficha con los datos. */
const GRUPOS = [['inf', 'Infantería'], ['tiro', 'Tiradores'], ['cab', 'Caballería'], ['ele', 'Elefantes']];
const grupoDe = t => (Dt().UNITS[t] || {}).cls === 'ele' ? 'ele' : cat(t);
function minicarta(t, l) {
  const u = Dt().UNITS[t], n = deTropa(l, t), p = precio(t, S.pueblo[l]), caro = gasto(l) + p > dinero(l) || cuenta(l) >= TOPE;
  return '<div class="tw-mc' + (n ? ' on' : '') + (caro ? ' caro' : '') + '"><button class="tw-mc-b" data-act="escel" data-v="mas:' + t + '" aria-label="Añadir un manípulo de ' + esc(u.n) + ', ' + den(p) + ' denarios">' +
    retrato(t, S.pueblo[l]) + (n ? '<span class="tw-n">×' + n + '</span>' : '') + '<b>' + esc(u.n) + '</b><span class="tw-mc-p">' + den(p) + ' ◎</span></button>' +
    '<button class="tw-mc-i" data-act="escel" data-v="ficha:' + t + ',' + l + '" aria-label="Ficha de ' + esc(u.n) + '">i</button></div>';
}
function panelRecluta() {
  const l = S.recluta, quedan = dinero(l) - gasto(l), ts = Object.keys(tropas(S.pueblo[l]));
  const grupos = GRUPOS.map(([g, nom]) => { const de = ts.filter(t => grupoDe(t) === g).sort((a, b) => precio(a, S.pueblo[l]) - precio(b, S.pueblo[l]));
    return de.length ? '<p class="ro-rubrica tw-r">' + nom + '</p><div class="tw-mcs">' + de.map(t => minicarta(t, l)).join('') + '</div>' : ''; }).join('');
  return '<div class="tw-capa" role="dialog" aria-label="Reclutar"><div class="cg2-fcab"><b>Reclutar · ' + NOMBRE[S.pueblo[l]] + '</b><button class="cg2-bt" data-act="escel" data-v="reclutax:" aria-label="Cerrar">×</button></div>' +
    '<div class="tw-capa-cu"><p class="cg2-nota">Toca una tropa para añadir un manípulo. La «i» abre su ficha.</p>' + grupos + '</div>' +
    '<div class="tw-capa-pie"><span>Quedan <b>' + den(quedan) + ' ◎</b> · ' + cuenta(l) + '/' + TOPE + '</span>' + (S.aviso ? '<em role="status">' + esc(S.aviso) + '</em>' : '') +
    '<button class="btn ro-sello" data-act="escel" data-v="reclutax:">Listo</button></div></div>';
}
function listas() {
  return '<p class="cg2-nota">Batallas ya montadas: entras y peleas.</p><div class="cg2-pruebas tw-listas"><a class="esc-muro" href="gobierno/maquetas/muro/?batalla=1&amp;juego=1">' + MURO_SVG + '<span><b>Muro hoplita</b><small>Tu muro contra el de Argos. Tres minutos.</small></span><i></i></a><a class="esc-testudo" href="gobierno/maquetas/a-pie/"><span><b>Manípulo y Testudo a pie</b><small>Cruza bajo los venablos y pelea con relevos</small></span><i></i></a>' +
    '<button class="esc-falange' + (S.rivFal ? ' on' : '') + '" data-act="escel" data-v="rivfal:" aria-expanded="' + S.rivFal + '"><span><b>Falange a pie</b><small>Elige entre cuatro rivales</small></span><i></i></button>' + (S.rivFal ? rivalesFalange() : '') +
    '<button class="esc-lucha esc-asculo esc-pliega' + (S.asc ? ' on' : '') + '" data-act="escel" data-v="asc:" aria-expanded="' + S.asc + '"><span><b>Ásculo, 279 a.C.</b><small>Falange, manípulos y tiradores: sé Pirro o Roma</small></span><i></i></button>' + (S.asc ? bandosAsculo() : '') + '</div>';
}
export function html() {
  asegura(); estiloFicha(); bolsasT();
  const mesa = S.vista === 'mesa';
  const tabs = '<div class="ro-tablilla tw-tabs"><button class="' + (mesa ? 'on' : '') + '" data-act="escel" data-v="vista:mesa">Escaramuza</button><button class="' + (mesa ? '' : 'on') + '" data-act="escel" data-v="vista:listas">Partidas listas</button></div>';
  const cuerpo = mesa ? '<div class="tw-mesa">' + ejercito(0) + centro() + ejercito(1) + '</div>' : listas();
  const pie = mesa ? '<div class="tw-pie">' + (S.aviso && S.recluta == null ? '<p class="cg2-aviso" role="status">' + esc(S.aviso) + '</p>' : '<span class="tw-pie-t">' + NOMBRE[S.pueblo[0]] + ' contra ' + NOMBRE[S.pueblo[1]] + ' · ' + CAMPOS[S.campo] + '</span>') +
    '<button class="btn ro-sello cg2-go esc-go" data-act="escempieza">Al combate</button></div>' : '';
  return '<div class="esc cg2 tw" data-vista="' + S.vista + '">' + tabs + '<div class="cg2-cuerpo">' + cuerpo + '</div>' + pie +
    (mesa && S.recluta != null ? panelRecluta() : '') + (mesa && S.elige != null ? panelElige() : '') + (S.ficha ? ficha() : '') + '</div>';
}

/* BT0: la pantalla nueva de Batallas (js/ui-batallas.js) lee el estado y las reglas de aquí; los cambios pasan por accion() */
export const API = { S: () => S, precio, dinero, gasto, cuenta, hombres, tropas, deTropa, tam, base, vetDe, cat, clave, NOMBRE, PUEBLOS, BOLSAS, DIF, CAMPOS, TOPE, VETS, RASGO, retrato, col, unidadTxt, queEs, sabe, guardados, asegura, bolsasT, T };
