/* AQVILA PC — la pantalla de ciudad para ordenador (departamento de ciudad, 11/12/2026: «todo el juego a ordenador»).
   Pieza NUEVA y separada: no usa ui.js ni las fichas del móvil (barrio-ui, ciudad-menu, clases-ui). Reaprovecha lo bueno:
   reglas (ciudad.js, necesidades.js, agricultura.js, game.js) y la ciudad 3D (gfx/city3d.js). El marco (barra, medallones, sello)
   vive aparte en js/pc/marco.js para poder cambiarlo cuando se apruebe el marco común.
   Ratón: pasar por encima de una casa dice qué le falta (idea de Caesar III, regla CI.escaleraCasa); clic abre su ficha a la derecha.
   A la derecha, cuatro hojas: Resumen, Barrios (qué falta y su remedio), Gobierno (impuestos, comida, fiestas, edictos) y Estación (qué ha pasado).
   Teclado: 1-7 familias de obras · Esc cancela · WASD o flechas mueven · Q/E giran · rueda acerca · Espacio pasa la estación. */
import '../gfx/estilo.js';      // el primero: lee ?estilo= antes de que se limpie la dirección
import * as CI from '../ciudad.js';
import * as NEC from '../necesidades.js';
import * as AGRO from '../agricultura.js';
import * as COMARCA from '../comarca.js';
import { datosCiudad, remedioConSitio } from '../barrio-ui.js';
import { preload, loadIndex } from '../gfx/units.js';
import { preloadStatic, loadStaticIndex } from '../gfx/statics.js';
import { CityView3D, cam, ponerCamara, aPantalla } from '../gfx/city3d.js';
import { montarMarco } from './marco.js';
import * as L from '../lustro.js';

const G = window.Game, D = window.DATA;
G.usarCiudad(CI); if (G.usarNecesidades) G.usarNecesidades(NEC); if (G.usarAgricultura) G.usarAgricultura(AGRO); if (G.usarComarca) G.usarComarca(COMARCA);
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mil = n => Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' });

/* CONSTRUIR ROMA (28/12, elección del usuario): esta página es el juego. Cinco años, meta a la vista y censo final (reglas en js/lustro.js), sin guerra
   y en su propia partida guardada. Con «?campana» sigue siendo la ciudad de la campaña, con todo lo de antes. */
const LUS = !/[?&]campana\b/.test(location.search);
if (LUS) Object.assign(CI.EDIF.cuartel, { nombre: 'Ronda nocturna', que: 'Vigila las calles: da orden a los barrios' });
const FUERA = LUS ? ['mina', 'muelle', 'astillero', 'faro', 'establo', 'herreria', 'circo', 'teatro', 'columna'] : [];

/* familias de obras para el teclado (1-8). Solo se enseñan las piezas que existen en ciudad.js */
const FAMILIAS = [
  ['Barrios', ['compitum', 'jardin', 'parque']],
  ['Agua y salud', ['fuente', 'cloaca', 'termas', 'medico', 'acueducto', 'dique', 'zanja']],
  ['Comida', ['granja', 'granero', 'salinas']],
  ['Materiales', ['aserradero', 'cantera', 'mina', 'almacen']],
  ['Comercio', ['mercado', 'taller', 'muelle', 'astillero', 'faro']],
  ['Templos y saber', ['templo', 'escuela', 'curia', 'comicio']],
  [LUS ? 'Orden' : 'Ejército', ['cuartel', 'establo', 'herreria']],
  ['Monumentos', ['circo', 'teatro', 'columna']]
].map(([n, ids]) => [n, ids.filter(id => CI.EDIF[id] && !FUERA.includes(id))]).filter(f => f[1].length);
const RECS = { denarios: ['D', 'Denarios'], grano: ['G', 'Grano'], materiales: ['M', 'Materiales'], hierro: ['H', 'Hierro'] };
if (LUS) delete RECS.hierro;

/* ---------- partida ---------- */
let partida = false; if (LUS) G.claveGuardado(L.CLAVE);
const NUEVA = LUS && /[?&]nueva\b/.test(location.search);
try { partida = G.load(); } catch (e) { partida = false; }
if (LUS) { if (!partida || !L.estado(G)) { L.empezar(G); try { G.save(); } catch (e) { } } if (location.search) history.replaceState(null, '', location.pathname); }      // sin el «?nueva»: recargar no borra la partida
else if (!partida || !G.state) G.newGame('Lucio Cornelio Escipión', 'mediterraneo', {});
const lus = () => LUS ? L.estado(G) : null;
const S = () => G.state;
let elegida = null;        // la ciudad que ha pedido ver el jugador, si tiene varias
const mia = id => !!(id && S().cities[id] && S().cities[id].owner === 'roma');
const cid = () => { const s = S(); if (mia(elegida)) return elegida; if (s.hero && mia(s.hero.city)) return s.hero.city; const k = G.capital(); return mia(k) ? k : G.myCities()[0] || null; };
const ciudad = () => S().cities[cid()] || null;
const Eh = () => cid() ? G.ciudadE(cid()) : null;
const guarda = () => { try { G.save(); } catch (e) { } };

/* ---------- pantalla ---------- */
const root = $('pc');
/* PANTALLA ESTRECHA (28/12: el usuario lo abrió en el móvil y los paneles se montaban unos encima de otros). La ciudad queda a la vista y se abre
   una sola cosa cada vez, desde abajo: las obras, la ciudad (la ficha y las cuatro hojas) o las metas. Con el dedo, tocar el suelo mueve la obra
   y un botón la levanta. En ordenador no cambia nada. */
const estrecha = matchMedia('(max-width: 1000px), (max-height: 520px)');
const movil = () => LUS && estrecha.matches;
let abierto = '';           // '', 'obras', 'panel' o 'metas'
function abre(que) { abierto = que; root.dataset.abre = que; for (const b of pie.children) { const on = b.dataset.pie === (modo && que ? 'obras' : que); b.classList.toggle('on', on); b.setAttribute('aria-expanded', on); } if (que === 'panel') { panel._h = ''; pintaPanel(); } else if (LUS) vista.senala(null); }
const pie = document.createElement('nav'); pie.id = 'pc-pie'; pie.setAttribute('aria-label', 'Construir y ver la ciudad');
pie.innerHTML = '<button type="button" data-pie="obras">Construir</button><button type="button" data-pie="panel">Ciudad</button>';
/* mirar un punto dejándolo en la parte de la ciudad que no tapa el panel de abajo */
const mira = (x, z, d) => { const k = movil() && innerHeight > innerWidth ? (d || cam.d) * 0.3 : 0; vista.mirar(x + Math.sin(cam.az) * k, z + Math.cos(cam.az) * k, d); };
const marco = montarMarco(root, { pantalla: 'ciudad', pantallas: !LUS, onMarca: LUS ? () => { guarda(); location.href = 'index.html'; } : null, onPasar: pasar, onPantalla: id => { if (id !== 'ciudad') otraPantalla(id); } });
const host = $('pc-vista');
const vista = new CityView3D(host, { planoBase: false, onSuelo: (x, y) => colocarAqui(x, y), onPick: (b, ed, g, x, y) => elegir(ed, g, b, x, y) });
window.CiudadPC = { vista, G };
let minis = null;
/* Construir Roma no usa ejércitos ni casas de otros pueblos: la vista carga sola lo que enseña y se abre antes (menos de la mitad de peso) */
if (!LUS) loadIndex().then(idx => preload(Object.keys(idx))).catch(() => { });
if (!LUS) loadStaticIndex().then(idx => preloadStatic(Object.keys(idx).filter(k => !k.startsWith('__')))).catch(() => { });

const panel = $('pc-panel'), tip = $('pc-tip'), tira = $('pc-tira'), toast = $('pc-aviso');
let modo = null;            // { id, x, z, vale, nota, razones } mientras se coloca
let ficha = null;           // { tipo: 'casa'|'edif', id }
let familia = -1;
let hoja = 'resumen';       // la hoja de la derecha: resumen, barrios, gobierno, estacion
let ventana = null;         // ventana abierta por el jugador (derribar, ir a otra pantalla); va antes que los sucesos
let tributoLuego = null;    // año del tributo que se ha dejado para más tarde
let nuevas = [];            // obras que se han abierto al pasar la estación

function aviso(t, malo) { toast.textContent = t; toast.className = malo ? 'mal' : ''; toast.hidden = false; clearTimeout(aviso.t); aviso.t = setTimeout(() => { toast.hidden = true; }, 3800); }
function abreVentana(v) { ventana = v; pintaSuceso(); }
const cierraVentana = () => { ventana = null; pintaSuceso(); };
function otraPantalla(id) {
  const n = { mapa: 'el mapa', senado: 'el Senado', tropas: 'las tropas', batalla: 'la batalla', fama: 'la fama' }[id] || id;
  abreVentana({ titulo: 'Ir a otra pantalla', texto: 'Aún no hay versión de ordenador para ' + n + '. Está en el juego completo, con esta misma partida.',
    botones: [{ t: 'Abrir el juego', pri: true, fn: () => { guarda(); location.href = 'juegos.html'; } }, { t: 'Seguir en la ciudad', fn: cierraVentana }] });
}

/* ---------- barra de arriba ---------- */
function pintaBarra() {
  const s = S(), c = ciudad(), cap = G.cap ? G.cap() : 0;
  let prod = {}; try { prod = G.prod() || {}; } catch (e) { }
  const recs = Object.keys(RECS).filter(r => r in s.res).map(r => { const v = G.disponible ? G.disponible(r) : s.res[r], tope = G.capDe ? G.capDe(r) : cap, p = prod[r];
    return { l: RECS[r][0], n: RECS[r][1], v: mil(v), d: tope && v >= tope ? 'lleno: lo que entre se pierde' : (typeof p === 'number' ? (p >= 0 ? '+' : '') + mil(p) + ' al mes' : '') + (tope ? ' · tope ' + mil(tope) : ''), mal: tope && v >= tope && !(LUS && r === 'grano') }; });
  if (c) recs.push({ l: 'V', n: 'Vecinos', v: mil(c.pop || 0), d: 'caben ' + mil(G.popCap(c)) });
  marco.barra({ fecha: G.estacion(s.t) + ' · ' + G.yearOf(s.t) + ' a. C.', ciudad: D.CITIES[cid()] ? D.CITIES[cid()].n : '', recs });
  marco.sello(!s.over, 'Pasar a la estación siguiente');
}

/* ---------- tira de obras (abajo) ---------- */
/* el motivo que da el juego, dicho para quien mira esta pantalla */
function motivoTxt(m, bid) {
  if (!m) return ''; const c = ciudad();
  if (m === 'Falta un bien especial') { const k = bid && c && G.faltaEspecial('edificio', bid, c.b[bid] || 0); return (k ? 'Hace falta ' + D.ESPECIAL[k].n.toLowerCase() : m) + (LUS ? ', y no llega a Roma en estos años.' : ': lo da una ciudad que lo tenga. Se consigue en el mapa.'); }
  if (m === 'Sube el foro para otra obra' || m === 'Ya hay una obra en curso en esta ciudad') { const n = c ? G.huecosObra(c) : 1; return (n === 1 ? 'Tu cuadrilla está ocupada' : 'Tus ' + n + ' cuadrillas están ocupadas') + '. Pasa la estación para que acaben.' + (c && (c.b.foro || 1) < D.MAX_LVL ? ' Con más casas crece el foro y habrá más cuadrillas.' : ''); }
  if (/^Sube antes el Foro/.test(m)) return 'El foro aún es pequeño. Crece solo, con más casas y más barrios.';
  if (m === 'Ya está al máximo') return 'La ciudad ya no admite más: está al máximo. Puedes cambiar de sitio lo que ya tienes';
  if (/^Pide estudiar/.test(m)) return m.replace(/ \(Saber\)$/, '') + ', en la pantalla Saber del juego completo.';
  return m;
}
/* si algo cuesta más de lo que cabe, esperar no sirve: se dice */
const noCabe = k => { const r = Object.keys(k || {}).find(r => G.capDe && k[r] > G.capDe(r)); return r ? 'Cuesta ' + mil(k[r]) + ' ' + RECS[r][1].toLowerCase() + ' y solo te caben ' + mil(G.capDe(r)) + ': levanta o mejora un almacén' : ''; };
const faltaTxt = (f, coste) => noCabe(coste) || 'Faltan ' + Object.keys(f).map(r => mil(f[r]) + ' ' + (RECS[r] ? RECS[r][1].toLowerCase() : r)).join(' y ');
/* cuándo se abre una pieza: el juego lo mira al cerrar el mes, por las plazas que hay en las casas */
const abreTxt = id => { if (CI.EDIF[id].monumento) return G.monumentoFalta(cid(), id) || 'No es de esta ciudad'; const n = CI.EDIF[id].desde, hay = CI.poblacion(Eh()); return hay >= n ? 'Se abre al pasar la estación' : 'Se abre con casas para ' + mil(n) + ' vecinos (hay para ' + mil(hay) + ')'; };
const estTxt = n => G.estTxt ? G.estTxt(n) : n + ' estaciones';
/* lo que dan la curia, el comicio, el astillero y el faro, con su número; n = mejoras */
const CIV_TXT = { curia: v => '+' + Math.round(v * 100) + ' % de impuestos', comicio: v => '+' + v + ' de felicidad', astillero: v => 'Las obras cuestan un ' + Math.round(v * 100) + ' % menos', faro: v => '+' + Math.round(v * 100) + ' % de comercio' };
for (const k of ['circo', 'teatro', 'columna']) CIV_TXT[k] = CIV_TXT.comicio;
const fasesDe = id => CI.EDIF[id].fases || null;
const civTxt = (id, n) => D.CIVICAS[id] ? CIV_TXT[id](D.CIVICAS[id][Math.min(D.CIVICAS[id].length - 1, n || 0)]) : '';
const costeTxt = k => Object.keys(k || {}).filter(r => k[r] > 0).map(r => mil(k[r]) + ' ' + (RECS[r] ? RECS[r][1].toLowerCase() : r)).join(' · ') || 'gratis';
function pintaTira() {
  const E = Eh(); if (!E) { tira.innerHTML = ''; return; }
  if (!minis && vista.listo) { try { minis = vista.miniaturas(); } catch (e) { minis = {}; } }
  let h = '<div class="fams">' + FAMILIAS.map(([n], i) => '<button type="button" data-f="' + i + '"' + (i === familia ? ' class="on"' : '') + '><kbd>' + (i + 1) + '</kbd>' + esc(n) + '</button>').join('') + '</div>';
  if (familia >= 0 && !modo) {      // al colocar, las cartas se quitan: tapaban media ciudad
    h += '<div class="cartas">' + FAMILIAS[familia][1].filter(id => (!CI.EDIF[id].terreno || CI.EDIF[id].terreno === E.terreno) && (!CI.EDIF[id].monumento || G.monumentoFalta(cid(), id) !== null)).map(id => { const P = CI.EDIF[id], ab = E.abiertas.includes(id), img = minis && minis[id], i = ab ? G.piezaInfo(cid(), id) : null, no = !ab ? abreTxt(id) : i && (i.motivo ? motivoTxt(i.motivo, P.bid) : i.falta ? faltaTxt(i.falta, i.coste) : '');
      const n = E.edificios.filter(e => e.tipo === id).length;
      return '<button type="button" class="carta' + (no ? ' cerrada' : '') + (modo && modo.id === id ? ' on' : '') + '" data-pz="' + id + '"' + (no ? ' aria-disabled="true" data-no="' + esc(no) + '"' : '') + '>' +
        (img ? '<img src="' + img + '" alt="">' : '<span class="sinimg">' + esc(P.nombre[0]) + '</span>') + '<b>' + esc(P.nombre) + (n ? ' <i>·\u00a0' + n + '</i>' : '') + '</b>' + (i ? '<small>' + esc(costeTxt(i.coste)) + ' · ' + esc(estTxt(i.est)) + '</small>' : '') + (no ? '<small class="no">' + esc(no) + '</small>' : '') +
        '<em>' + esc(P.que) + (P.fases && P.fases.length > 1 ? '. Se hace en ' + P.fases.length + ' fases' : '') + (civTxt(id) ? '. ' + civTxt(id, Math.max(0, ...E.edificios.filter(e => e.tipo === id).map(e => e.mejora || 0))) : '') + '</em></button>'; }).join('') + '</div>';
  }
  if (movil() && familia < 0) h = '<p class="elige">¿Qué quieres construir?</p>' + h;
  if (tira._h !== h) { tira._h = h; tira.innerHTML = h; }
}
tira.addEventListener('click', e => {
  const f = e.target.closest('[data-f]'); if (f) { familia = familia === +f.dataset.f && !movil() ? -1 : +f.dataset.f; salir(); if (movil()) abre('obras'); pintaTira(); return; }
  const p = e.target.closest('[data-pz]'); if (!p) return;
  if (p.getAttribute('aria-disabled')) { aviso(CI.EDIF[p.dataset.pz].nombre + ': ' + p.dataset.no, true); return; }
  empezar(p.dataset.pz);
});

tira.addEventListener('wheel', e => { const c = e.target.closest('.cartas'); if (c && c.scrollWidth > c.clientWidth) { c.scrollLeft += e.deltaY || e.deltaX; e.preventDefault(); } }, { passive: false });      // la rueda pasa las cartas que no caben

/* ---------- colocar ---------- */
function empezar(id, sitio) {
  if (!Eh()) return; modo = { id }; ficha = null; tip.hidden = true; vista.calor(G.mapaCalor(cid(), id));
  if (movil()) { abre('panel'); if (!sitio) { sitio = G.mejorSitio(cid(), id); if (sitio) mira(sitio[0], sitio[1], Math.min(cam.d, 200)); } }      // con el dedo se empieza ya en el mejor sitio
  const g = sitio || vista.sueloEn(innerWidth / 2, innerHeight / 2) || [Eh().foro.x, Eh().foro.z]; mover(g[0], g[1]);
  pintaTira(); pintaPanel();
}
/* cambiar de sitio un edificio que ya está hecho: mismo modo de colocar, con su número en eid */
function empezarMover(e) { empezar(e.tipo, [e.x, e.z]); if (modo) { modo.eid = e.id; panel._h = ''; pintaPanel(); } }
function mover(x, z) {
  if (!modo) return; const n = G.notaSitio(cid(), modo.id, x, z); if (!n) return;
  Object.assign(modo, { x, z, vale: n.vale, nota: n.nota, razones: n.razones });
  vista.ponerFantasma({ id: modo.id, x, z, ang: n.ang || 0, color: n.vale ? CI.color(n.nota) : 'rojo', radio: n.vale ? n.radio : 0 });
  pintaPanel();
}
function ponerEn(x, z) {
  mover(x, z); const P = CI.EDIF[modo.id], r = modo.eid ? G.moverPieza(cid(), modo.eid, x, z) : G.colocar(cid(), modo.id, x, z);
  if (!r.ok) { const i = !modo.eid && G.piezaInfo(cid(), modo.id); aviso(r.motivo === 'Faltan recursos' && i && i.falta ? faltaTxt(i.falta, i.coste) + '.' : motivoTxt(r.motivo), true); return false; }
  aviso(modo.eid ? P.nombre + ': ya está en su nuevo sitio.' : P.nombre + ': obra en marcha.' + (r.obra ? ' Acaba en ' + estTxt(G.estaciones(r.obra.t1 - S().t)) + '.' : '')); guarda(); salir(); pintaTira(); pintaBarra(); return true;
}
function colocarAqui(px, py) {
  if (!modo) return false; const g = vista.sueloEn(px, py); if (g) { if (movil()) mover(g[0], g[1]); else ponerEn(g[0], g[1]); } return true;
}
function salir() { if (modo && movil()) abre(''); modo = null; vista.ponerFantasma(null); vista.calor(null); pintaPanel(); }

/* ---------- elegir con clic ---------- */
function casaCerca(g, r = 12) { const E = Eh(); if (!E || !g) return null; let m = r, hit = null; for (const l of E.parcelas) { if (!l.casa || l.fuera) continue; const d = Math.hypot(l.x - g[0], l.z - g[1]); if (d < m) { m = d; hit = l; } } return hit; }
/* con el dedo se elige lo que se ve bajo él (el tejado, no el suelo de detrás). Casi todas las casas de Roma son decorado: si toca una de esas, la suya más cercana */
function bajoDedo(x, y) {
  const E = Eh(); if (!E || x === undefined) return null; let casa = null, dc = 280, ed = null, de = 40;
  for (const l of E.parcelas) { if (!l.casa || l.fuera) continue; const p = aPantalla(l.x, l.z, 3), d = Math.hypot(p.x - x, p.y - y); if (p.ok && d < dc) { dc = d; casa = l; } }
  for (const q of E.edificios) { const p = aPantalla(q.x, q.z, 4), d = Math.hypot(p.x - x, p.y - y); if (p.ok && d < de) { de = d; ed = q; } }
  return ed && de <= dc ? { tipo: 'edif', id: ed.id, x: ed.x, z: ed.z } : casa ? { tipo: 'casa', id: casa.id, x: casa.x, z: casa.z, lejos: dc > 90 } : null;
}
function elegir(ed, g, b, px, py) {
  if (modo) return;
  if (movil()) {
    if (abierto && !ficha) { abre(''); return; }      // tocar la ciudad cierra lo que esté abierto
    const q = b === 'foro' && !ed ? { tipo: 'foro', x: Eh().foro.x, z: Eh().foro.z } : ed ? { tipo: 'edif', id: ed.id, x: ed.x, z: ed.z } : bajoDedo(px, py);
    ficha = q; if (q) mira(q.x, q.z, Math.min(cam.d, 200)); else aviso('Esas casas son de los alrededores. Toca más cerca del foro.');
    if (q && q.lejos) aviso('Ahí solo hay alrededores. Esta es la casa más cercana de tu ciudad.');
    abre(q ? 'panel' : ''); pintaPanel(); return;
  }
  if (b === 'foro' && !ed) ficha = { tipo: 'foro' };
  else if (ed) ficha = { tipo: 'edif', id: ed.id };
  else { const l = casaCerca(g); ficha = l ? { tipo: 'casa', id: l.id } : null; }
  if (ficha && ficha.tipo === 'casa') vista.ponerGroma(null);
  pintaPanel();
}

/* ---------- panel de la derecha ---------- */
function trozoCasa(l) {
  const E = Eh(), s = CI.escaleraCasa(E, l); if (!s) return '';
  const bi = l.barrio >= 0 && E.barrios[l.barrio]; let estado;
  if (s.ruina) estado = 'En ruinas: se rehace en ' + s.ruina + (s.ruina === 1 ? ' mes.' : ' meses.');
  else if (s.humo) estado = 'El humo del taller no la deja pasar de choza.';
  else if (s.baja) estado = 'Ha perdido un servicio: puede bajar de nivel.';
  else if (s.sube) estado = 'Ya tiene lo que pide: sube ' + (s.espera ? 'en unos ' + s.espera + (s.espera === 1 ? ' mes.' : ' meses.') : 'pronto.');
  else if (s.falta) estado = 'Para subir a ' + CI.NOMBRE_CASA[s.nivel + 1].toLowerCase() + ' le falta ' + s.falta.pide + '.';
  else estado = 'Es la mejor casa posible.';
  let h = '<h2>' + esc(s.nombre) + '</h2><div class="sub">Nivel ' + CI.ROMANOS[s.nivel] + ' · ' + s.vecinos + ' vecinos' + (bi ? ' · ' + esc(bi.nombre) : '') + '</div>' + (famDe(l.id) ? '<p class="patio">Aquí viven ' + esc(famDe(l.id)) + '.</p>' : '');
  h += '<ol class="esc">' + s.pasos.slice().reverse().map(q => { const e = q.n <= s.nivel ? 'hecho' : q.ok ? 'listo' : 'falta';
    return '<li class="' + e + '"><span>' + CI.ROMANOS[q.n] + '</span><div><b>' + esc(CI.NOMBRE_CASA[q.n]) + '</b><em>' + (q.n === 1 ? 'Tiene calle' : (q.ok ? 'Tiene ' : 'Falta ') + esc(q.pide)) + '</em></div></li>'; }).join('') + '</ol>';
  h += '<p class="estado">' + esc(estado) + (s.ribera ? ' Está en la ribera baja: la crecida puede llevársela.' : '') + '</p>';
  if (s.subida) h += '<div class="fila"><span>Subir a ' + esc(CI.NOMBRE_CASA[s.nivel + 1].toLowerCase()) + ' cuesta</span><b>' + s.subida + ' materiales</b></div>' + (s.fondo !== null ? '<div class="fila"><span>Fondo de obras de los vecinos</span><b>' + mil(s.fondo) + '</b></div>' : '');   /* CI-A1: idea de Anno */
  if (CI.OFICIOS) { h += '<h3>Patio</h3>';
    if (s.oficio) h += '<p class="patio">' + esc(CI.OFICIOS[s.oficio].nombre) + ': ' + esc(CI.OFICIOS[s.oficio].que.toLowerCase()) + (s.oficioActivo ? '.' : '. Parado: la casa tiene que volver a nivel II.') + '</p>';
    if (s.puedeOficio) h += '<div class="oficios">' + Object.keys(CI.OFICIOS).filter(o => o !== s.oficio).map(o => { const O = CI.OFICIOS[o], m = G.oficioMotivo(cid(), l.id, o);
      return '<button type="button" class="btn of" data-oficio="' + o + '" data-l="' + l.id + '"' + (m ? ' disabled title="' + esc(m) + '"' : '') + '><b>' + (s.oficio ? 'Cambiar a ' : 'Poner ') + esc(O.nombre.toLowerCase()) + '</b><em>' + esc(O.que) + ' · ' + O.coste.materiales + ' materiales</em></button>'; }).join('') + '</div>';
    else if (!s.oficio) h += '<p class="ayuda">Al llegar a ' + esc(CI.NOMBRE_CASA[CI.NIVEL_OFICIO].toLowerCase()) + ' podrá poner huerto, telar u horno en su patio.</p>'; }
  const t = s.falta && s.falta.arreglo;
  if (t && !s.sube && CI.EDIF[t]) h += botonPon(t, l.x, l.z);
  return h;
}
/* «Poner X cerca»: abre el modo de colocar en el mejor sitio junto a ese punto; si no se puede, dice por qué */
function botonPon(id, x, z, justo) {
  const P = CI.EDIF[id], ab = Eh().abiertas.includes(id), i = ab ? G.piezaInfo(cid(), id) : null;
  const no = !ab ? abreTxt(id) + '.' : i && i.motivo ? motivoTxt(i.motivo, P.bid) : i && i.falta ? faltaTxt(i.falta, i.coste) + '.' : '';
  return '<button type="button" class="btn fino" data-pon="' + id + '" data-x="' + Math.round(x) + '" data-z="' + Math.round(z) + '"' + (justo ? ' data-justo="1"' : '') + (no ? ' disabled' : '') + '>Poner ' + esc(P.nombre.toLowerCase()) + ' cerca' + (i && !no ? ' · ' + esc(costeTxt(i.coste)) : '') + '</button>' + (no ? '<p class="aviso-p">' + esc(no) + '</p>' : '');
}
const boton = (attr, t, d, no, cls) => '<button type="button" class="btn of ' + (cls || '') + '" ' + attr + (no ? ' disabled' : '') + '><b>' + esc(t) + '</b>' + (d || no ? '<em>' + esc(no || d) + '</em>' : '') + '</button>';
const fila = (a, b) => '<div class="fila"><span>' + esc(a) + '</span><b>' + esc(b) + '</b></div>';
const obraNombre = q => { const P = q.pieza && CI.EDIF[q.pieza]; return (P ? P.nombre : q.b && D.BUILD[q.b] ? D.BUILD[q.b].n : 'Obra') + (q.eid ? ' (mejora)' : ''); };
function trozoEdif(e) {
  const P = CI.EDIF[e.tipo], c = ciudad(); if (!P) return '';
  const q = c.obras.find(o => o.eid === e.id), quieto = !!(e.obra || e.ruina || q);
  let h = '<h2>' + esc(P.nombre) + '</h2><div class="sub">' + (e.obra ? 'En obra' : e.ruina ? 'En ruinas' : P.fases ? (P.fases.length > 1 ? 'Fase ' + ((e.mejora || 0) + 1) + ' de ' + P.fases.length + ': ' : '') + (P.fases.length > 1 ? P.fases[e.mejora || 0].toLowerCase() : P.fases[0]) : (e.mejora ? 'Mejorado ' + e.mejora + (e.mejora === 1 ? ' vez' : ' veces') + ' de 3' : P.bid && c.b[P.bid] ? 'La ciudad tiene nivel ' + c.b[P.bid] + ' de ' + D.MAX_LVL : 'Sin mejoras')) + '</div><p>' + esc(P.que) + '.</p>';
  if (civTxt(e.tipo)) h += fila('Da a la ciudad', civTxt(e.tipo, e.mejora)) + ((e.mejora || 0) < CI.topeMejora(e.tipo) ? fila(P.fases ? 'Con la fase siguiente' : 'Con otra mejora', civTxt(e.tipo, (e.mejora || 0) + 1)) : '');
  if (P.radio) h += fila('Casas a su alcance', CI.casasEnRadio(Eh(), e.tipo, e.x, e.z, e.mejora || 0));
  if (q) return h + '<p class="estado">' + (P.fases ? 'La fase siguiente está en obra' : 'Se está mejorando') + ': acaba en ' + esc(estTxt(G.estaciones(q.t1 - S().t))) + '.</p>';
  if (e.obra) return h + '<p class="estado">La obra aún no ha acabado. Pasa la estación.</p>';
  const m = G.mejoraInfo(cid(), e.id);
  if (m && (m.max || m.motivo === 'Ya está al máximo')) h += '<p class="estado">' + (P.fases ? 'Está acabado.' : 'Ya está al máximo.') + '</p>';
  else if (m) h += boton('data-mejora="' + e.id + '"', P.fases ? 'Siguiente fase: ' + P.fases[(e.mejora || 0) + 1].toLowerCase() : 'Mejorar', costeTxt(m.coste) + ' · ' + estTxt(m.est) + (P.radio ? ' · llega más lejos' : ' · da más'), m.motivo ? motivoTxt(m.motivo, P.bid) : m.falta ? faltaTxt(m.falta, m.coste) + '.' : '');
  if (!quieto) h += '<div class="par">' + boton('data-mueve="' + e.id + '"', 'Cambiar de sitio', 'Gratis', '', 'gris') + (e.tipo === 'compitum' ? '' : boton('data-derriba="' + e.id + '"', 'Derribar', 'No devuelve nada', '', 'gris')) + '</div>';
  return h;
}
function trozoForo() {
  const c = ciudad(), E = Eh(), n = c.b.foro || 1, casas = CI.casas(E).length;
  return '<h2>Foro</h2><div class="sub">Tamaño ' + n + ' de ' + D.MAX_LVL + '</div><p>Es la plaza de la ciudad. Crece solo, con más casas y más barrios.</p>' + fila('Casas', casas) + fila('Barrios', E.barrios.length) + fila('Cuadrillas de obra', G.huecosObra(c)) +
    '<p class="ayuda">Cuanto mayor es el foro, más obras a la vez y más se pueden mejorar los edificios.</p>';
}
function trozoObras(c) {
  const n = G.huecosObra(c), l = c.obras || [];
  return '<h3>Obras · ' + l.length + ' de ' + n + (n === 1 ? ' cuadrilla' : ' cuadrillas') + '</h3>' + (l.length ? '<ul class="lista">' + l.map(q => '<li><b>' + esc(obraNombre(q)) + '</b><span>' + esc(estTxt(G.estaciones(q.t1 - S().t))) + '</span></li>').join('') + '</ul>' : '<p>Ninguna en marcha. ' + (movil() ? 'Toca «Construir».' : 'Elige una familia de obras abajo (teclas 1 a ' + FAMILIAS.length + ').') + '</p>');
}
function trozoMuralla() {
  const E = Eh(), m = G.murallaInfo(cid()), f = E.muralla.fase || 0, que = ['sin muralla', 'empalizada de madera', 'muralla de piedra'][f] || 'muralla de piedra con torres'; let h = '<h3>Muralla</h3>' + fila('Ahora', que);
  if (!m) return h + '<p>Es la mejor muralla posible.</p>'; if (m.obra) return h + '<p class="estado">En obra: faltan ' + m.obra + (m.obra === 1 ? ' mes.' : ' meses.') + '</p>';
  return h + boton('data-muralla="' + m.accion + '"', m.nombre, costeTxt(m.coste), !m.abierta ? abreTxt('muralla') + '.' : m.falta ? faltaTxt(m.falta, m.coste) + '.' : '');
}
function trozoCiudad() {
  const E = Eh(), c = ciudad(), mis = G.myCities();
  if (!c) return '<h2>Sin ciudad</h2><p>' + (S().over ? 'La partida ha terminado.' : 'Ya no tienes ninguna ciudad.') + '</p><button type="button" class="btn" data-ir="juegos.html">Abrir el juego</button>';
  let h = '';
  if (mis.length > 1) h += '<div class="ciudades">' + mis.map(k => '<button type="button" data-ciudad="' + k + '"' + (k === cid() ? ' class="on"' : '') + '>' + esc(D.CITIES[k].n) + '</button>').join('') + '</div>';
  if (!E) return h + '<h2>' + esc(D.CITIES[cid()].n) + '</h2><p>Esta ciudad aún no está fundada.</p>';
  const niv = [0, 0, 0, 0, 0]; let ruinas = 0; for (const l of E.parcelas) if (l.casa && !l.fuera) { if (l.casa.ruina) ruinas++; else niv[l.casa.nivel]++; }
  const cap = G.popCap(c), fel = Math.round(G.felicidad(c));
  h += '<h2>' + esc(D.CITIES[cid()].n) + '</h2><div class="sub">Viven ' + mil(c.pop) + ' · sitio para ' + mil(cap) + ' · ' + CI.casas(E).length + ' casas</div>';
  if (c.pop > cap * 0.95) h += '<p class="aviso-p">Ya no cabe más gente: haz que las casas suban de nivel' + (E.abiertas.includes('compitum') && CI.casas(E).length < CI.MAX_CASAS ? ' o abre otro barrio' : '') + '.</p>';
  h += '<div class="niveles">' + [1, 2, 3, 4].map(k => '<div><b>' + niv[k] + '</b><span>' + esc(CI.NOMBRE_CASA[k]) + '</span></div>').join('') + '</div>';
  h += '<div class="medida ' + (fel >= 60 ? 'bien' : fel >= D.FELICIDAD_MIN_CRECER ? 'falta' : 'mal') + '"><i style="width:' + fel + '%"></i><span>Felicidad ' + fel + ' de 100' + (fel < D.FELICIDAD_MIN_CRECER ? ': no llega gente nueva' : '') + '</span></div>';
  const rs = (() => { try { return CI.riesgos(E) || []; } catch (e) { return []; } })().map(r => r.c === 'crecida' && E.abiertas.includes('dique') ? r.a.replace(/: no edifiques.*$/, ': un dique en la orilla las guarda.') : r.a), rev = E.barrios.filter((b, i) => c.nec && c.nec.mem && c.nec.mem[i] && c.nec.mem[i].revuelta).map(b => b.nombre + ': en revuelta, no paga impuestos.');
  if (ruinas) rs.push(ruinas + (ruinas === 1 ? ' casa en ruinas: se rehace sola.' : ' casas en ruinas: se rehacen solas.'));
  const eco = [], pr = G.prod(), mes = G.disponible('grano') / Math.max(0.1, -(pr.grano || 0));
  if (pr.grano < 0 && mes < 36) eco.push('Se come más grano del que entra: se acaba en ' + Math.max(1, Math.round(mes)) + ' meses. Pon o mejora una granja.');
  if (pr.materiales < 60) eco.push('Entran pocos materiales (' + signo(Math.round(pr.materiales)) + ' al mes): con otro aserradero o cantera construirás mucho más deprisa.');
  if (pr.denarios < 0) eco.push('Gastas más denarios de los que entran (' + signo(Math.round(pr.denarios)) + ' al mes): sube los impuestos o pon un mercado.');
  { const llenos = ['denarios', 'grano', 'materiales'].filter(r => G.disponible(r) >= G.capDe(r) - 1), a = c.b.almacen || 0;      // almacén a rebosar: qué hacer
    if (llenos.length >= 2 && a < D.MAX_LVL) eco.push('Tus almacenes están llenos y lo que entra se pierde: ' + (a ? 'mejora el almacén o levanta otro' : 'levanta un almacén') + ' y podrás pagar obras mayores.'); }
  const av = rev.concat(eco, rs);
  h += trozoFamilias();
  h += '<h3>Avisos</h3>' + (av.length ? '<ul class="avisos">' + av.slice(0, 5).map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '<p>Nada urgente.</p>');
  h += trozoObras(c);
  if (!LUS) { let lujo = false; try { lujo = G.servicios(S().cities[cid()]).lujo; } catch (e) { }
    h += '<div class="fila"><span>Lujo de los ricos (vino, aceite, lana)</span><b>' + (lujo ? 'Servido: más ánimo y +25 % de impuesto' : 'Falta') + '</b></div>'; }
  { const c = S().cities[cid()], p = c && c.patio, q = CI.patios ? CI.patios(E) : null;
    if (q && (q.huerto + q.telar + q.horno + q.parados)) h += '<h3>Patios</h3><div class="fila"><span>Huertos · telares · hornos</span><b>' + q.huerto + ' · ' + q.telar + ' · ' + q.horno + '</b></div>' +
      (p ? '<div class="fila"><span>El mes pasado</span><b>' + (p.huerto ? '+' + p.huerto + ' verdura ' : '') + (p.tejen ? '+' + p.tejen * G.PATIO.lanaDen + ' denarios ' : '') + (p.pan ? 'pan: +' + G.panAnimo(c) + ' ánimo plebe' : '') + ((p.huerto || p.tejen || p.pan) ? '' : 'nada') + '</b></div>' : '') +
      (q.telar && !(G.bienes().lana >= 1) ? '<p class="aviso-p">Los telares no tienen lana: hace falta un pasto.</p>' : ''); }
  { const ri = G.rangoInfo && G.rangoInfo(cid()); if (ri) { h += '<h3>Rango · ' + esc(ri.rango.n) + '</h3>' + (ri.sig ? '<div class="fila"><span>Para ' + esc(ri.sig.n.toLowerCase()) + '</span><b>' + (ri.faltan.length ? esc(ri.faltan.join(' · ')) : 'listo: al cerrar el mes') + '</b></div>' : '<p>Es el rango más alto.</p>');
    if (!ri.dios || !ri.conTemplo) { h += '<h3>Dios patrón</h3>' + (ri.conTemplo ? '' : '<p class="ayuda">Elígelo antes de levantar el templo. El templo y las fiestas llenan su favor.</p>');
      if (!ri.conTemplo) h += trozoDioses(ri.dios); }
    else { h += '<h3>Dios patrón · ' + esc(ri.diosN) + '</h3><div class="favor"><i style="width:' + Math.round(100 * ri.favor / ri.tope) + '%"></i><span>Favor ' + ri.favor + ' de ' + ri.tope + '</span></div>';
      h += '<button type="button" class="btn of" data-don="1"' + (ri.puedeDon ? '' : ' disabled') + '><b>Pedir: ' + esc(ri.don.n) + '</b><em>' + esc(ri.don.d) + ' · ' + ri.coste + ' de favor</em></button>' + (ri.marte ? '<p class="patio">El escudo de Marte guarda la ciudad.</p>' : ''); } } }
  if (!LUS) h += trozoMuralla();
  if (LUS) h += '<h3>Créditos</h3><p class="ayuda junto">Edificios y personajes: 0 A.D. © Wildfire Games (CC BY-SA 3.0), adaptados. Personajes de clase: generados con Meshy (CC BY-SA 3.0). Termas y acueducto: propios (CC BY-SA 3.0).</p>';
  h += '<p class="ayuda">' + (movil() ? 'Toca una casa, un edificio o el foro para ver su ficha. Con dos dedos acercas y giras.' : 'Pasa el ratón por una casa para ver qué le falta. Clic en una casa, un edificio o el foro para su ficha.') + '</p>';
  return h;
}

/* ---------- hoja «Barrios»: las ocho necesidades, el remedio y la revuelta ---------- */
let datosB = null, claveB = '';
function datosBarrios() { const E = Eh(), c = ciudad(), k = cid() + '|' + E.rev + '|' + S().t + '|' + JSON.stringify((c.nec || {}).mem || 0); if (k !== claveB) { claveB = k; datosB = datosCiudad(E, G.clases(c), c.nec || null); } return datosB; }
/* el consejo de cada barrio se calcula una vez y se guarda hasta que cambie algo (o el almacén permita otra cosa) */
let remC = {}, remK = '';
function consejo(b) { const c = ciudad(), Db = datosBarrios(), k = claveB + '|' + c.obras.length; if (k !== remK) { remK = k; remC = {}; }
  if (!(b.i in remC)) { const E = Eh(), si = {}; remC[b.i] = remedioConSitio(Db, b, id => si[id] ?? (si[id] = E.abiertas.includes(id) && !['mercado', 'templo', 'cuartel'].some(q => q === id && G.obraDe(c, q)) && (m => !m || /cuadrilla|^Sube el foro para otra obra|^Ya hay una obra/.test(m))((G.piezaInfo(cid(), id) || { motivo: 'no' }).motivo))); }
  return remC[b.i]; }
/* cuando no hay consejo posible: qué obra haría falta para cada cosa que no tiene y qué la impide (las dos primeras) */
function porque(b) {
  const E = Eh();
  return b.ficha.necesidades.filter(n => n.estado !== 'cubierta').sort((p, q) => p.frac - q.frac).slice(0, 2).map(n => {
    const op = Object.keys(NEC.SERVICIOS).filter(t => NEC.SERVICIOS[t].cubre.includes(n.id)).map(t => t === 'guardia' ? 'cuartel' : t).filter(t => CI.EDIF[t]);
    const v = op.map(t => ({ t, m: !E.abiertas.includes(t) ? abreTxt(t) : motivoTxt((G.piezaInfo(cid(), t) || {}).motivo, CI.EDIF[t].bid) })).sort((p, q) => !!p.m - !!q.m)[0];
    const m = v && (v.m || 'No queda sitio libre a su alcance. Derriba o cambia de sitio algo');
    return v ? '<p class="aviso-p"><b>' + esc(n.nombre) + '</b> · ' + esc(CI.EDIF[v.t].nombre.toLowerCase()) + ': ' + esc(m) + (m.endsWith('.') ? '' : '.') + '</p>' : ''; }).join('');
}
const NOMBRE_ESTADO = { bien: 'Contento', falta: 'Le falta algo', mal: 'Descontento' };
function trozoBarrios() {
  const E = Eh(); if (!E) return trozoCiudad(); const Db = datosBarrios();
  let h = '<h2>Barrios</h2><div class="sub">Cada barrio pide ocho cosas. Un servicio llega por la calle.</div>';
  h += Db.barrios.map(b => {
    let t = '<section class="barrio"><h3>' + esc(b.nombre) + '</h3><div class="sub">' + b.n + (b.n === 1 ? ' casa' : ' casas') + ' · ' + (!b.n ? 'aún vacío' : b.revuelta ? 'En revuelta' : (b.ficha.avisos || []).some(a => /revuelta/.test(a)) ? 'A punto de sublevarse' : NOMBRE_ESTADO[b.estado]) + '</div>';
    if (!b.n) return t + '<p>Aún no tiene casas: llegarán en los próximos meses.</p></section>';
    t += '<div class="necs">' + NEC.NECESIDADES.map(n => { const v = Math.round(100 * (b.cob[n.id] || 0)), e = NEC.estadoNecesidad(b.cob[n.id] || 0); return '<div class="' + (e === 'cubierta' ? 'bien' : e) + '"><i style="width:' + v + '%"></i><span>' + esc(n.nombre) + '</span><b>' + v + '\u00a0%</b></div>'; }).join('') + '</div>';
    if (b.revuelta) { const c = ciudad();
      t += '<p class="aviso-p">No paga impuestos hasta que lo calmes. Después, dale lo que le falta.</p>' + (LUS ? ['grano', 'juegos'] : ['juegos', 'grano', 'tropas']).map(r => boton('data-calma="' + r + '" data-b="' + b.i + '"', { juegos: 'Calmar con juegos', grano: 'Repartir grano', tropas: 'Mandar a la guarnición' }[r], { juegos: 'Cuesta denarios', grano: 'Cuesta grano de tu almacén', tropas: 'Gratis: hoy hay ' + mil(G.men(c.units || {})) + ' hombres en la ciudad' }[r])).join(''); }
    else for (const a of (b.ficha.avisos || []).slice(0, 2)) t += '<p class="aviso-p">' + esc(a) + '</p>';
    const nv = CI.nivelBarrio(E, b.i); t += '<div class="fila"><span>Sus casas</span><b>' + (nv.falta ? 'suben con ' + esc(nv.falta.replace(/ \(.*/, '')) : 'tienen lo que piden') + '</b></div>';
    const r = consejo(b), nec = r && NEC.NECESIDADES.find(n => n.id === r.necesidad).nombre.toLowerCase(), haceObra = r && ciudad().obras.some(q => q.pieza === r.tipoJuego && !q.eid);
    const sube = nv.falta ? { agua: 'fuente', templo: 'templo', mercado: 'mercado' }[nv.falta.split(' ')[0]] : null;      // lo que hace subir de nivel a sus casas, si no es ya el consejo de abajo
    if (sube && !(r && r.tipoJuego === sube) && !(LUS && sube === 'mercado')) t += botonPon(sube, b.x, b.z);
    if (r) t += '<p class="estado">Lo que más ayuda ahora: ' + esc(CI.EDIF[r.tipoJuego].nombre.toLowerCase()) + '. Daría ' + esc(nec) + ' a ' + r.casas + (r.casas === 1 ? ' casa.' : ' casas.') + (haceObra ? ' Ya hay una en obra: espera a que acabe.' : '') + '</p>' + botonPon(r.tipoJuego, r.sitio[0], r.sitio[1], true);
    else t += '<p class="estado">' + (b.ficha.necesidades.every(n => n.estado === 'cubierta') ? 'Lo tiene todo.' : 'Otras cosas que pide y hoy no se le pueden dar:') + '</p>' + porque(b);
    const te = G.techoInfo(cid(), b.i);
    if (te.enObra) t += '<p>Se están poniendo tejas contra el fuego.</p>'; else if (te.hecho) t += '<p>Tejas puestas: el fuego no pasa de casa en casa.</p>';
    else if (te.coste) t += boton('data-techa="' + b.i + '"', 'Poner tejas contra el fuego', costeTxt(te.coste) + ' · ' + estTxt(G.estaciones(te.plazo)), te.motivo ? motivoTxt(te.motivo) + ' Cuesta ' + costeTxt(te.coste) + '.' : '', 'gris');
    return t + '</section>'; }).join('');
  const cr = E.abiertas.includes('compitum');
  return h + '<p class="ayuda">' + (cr ? movil() ? 'Para abrir otro barrio: «Construir», «Barrios», «Abrir barrio».' : 'Para abrir otro barrio: tecla 1, «Abrir barrio».' : 'Otro barrio: ' + esc(abreTxt('compitum').replace(/^Se/, 'se')) + '.') + '</p>';
}

/* ---------- hoja «Gobierno»: impuestos, comida, fiestas, edicto y obras de los vecinos ---------- */
const signo = n => n < 0 ? '−' + -n : '+' + n;
function trozoGobierno() {
  const c = ciudad(); if (!c) return trozoCiudad(); const f = G.felicidadMotivos(c);
  const op = (attr, on, t, d, no) => '<button type="button" class="op' + (on ? ' on' : '') + '" ' + attr + (on ? ' aria-pressed="true"' : '') + (no && !on ? ' disabled' : '') + '><b>' + esc(t) + '</b><em>' + esc(no && !on ? no : d) + '</em></button>';
  let h = '<h2>Gobierno</h2><div class="medida ' + (f.total >= 60 ? 'bien' : f.total >= D.FELICIDAD_MIN_CRECER ? 'falta' : 'mal') + '"><i style="width:' + f.total + '%"></i><span>Felicidad ' + f.total + ' de 100</span></div>';
  h += '<ul class="lista"><li><b>De partida</b><span>' + f.base + '</span></li>' + f.motivos.map(m => '<li><b>' + esc(LUS && m.t === 'Es municipio' ? 'Derechos de ciudadanía' : m.t) + '</b><span class="' + (m.d < 0 ? 'neg' : 'pos') + '">' + signo(m.d) + '</span></li>').join('') + '</ul><p class="ayuda">Por debajo de ' + D.FELICIDAD_MIN_CRECER + ' no llega gente nueva.</p>';
  h += '<h3>Impuestos</h3><div class="ops">' + ['bajo', 'normal', 'alto'].map(k => { const I = D.IMPUESTOS[k]; return op('data-imp="' + k + '"', (c.imp || 'normal') === k, { bajo: 'Bajos', normal: 'Normales', alto: 'Altos' }[k], 'Cobras el ' + Math.round(I.mult * 100) + '\u00a0%' + (I.f ? ' · felicidad ' + signo(I.f) : '')); }).join('') + '</div>';
  h += '<h3>Comida</h3><div class="ops">' + Object.keys(D.RACION).map(k => { const R = D.RACION[k]; return op('data-rac="' + k + '"', (c.rac || 'normal') === k, R.n, R.f ? 'Gasta un ' + Math.round((1 - R.grano) * 100) + '\u00a0% menos · felicidad ' + signo(R.f) : R.d); }).join('') + '</div>';
  h += '<h3>Fiestas</h3>' + ['ofrenda', 'juegos'].map(k => { const F = D.FIESTAS[k], i = G.fiestaInfo(cid(), k); return boton('data-fiesta="' + k + '"', F.n, 'Felicidad ' + signo(F.fel) + ' durante una estación · ' + (i.pago ? costeTxt(i.pago) : ''), i.activa ? 'Ya se celebra: el pueblo lo agradece.' : i.motivo ? i.motivo + (i.reposo ? '' : k === 'juegos' ? ' Cuestan ' + mil(i.coste) + ' denarios.' : '') : ''); }).join('');
  const es = G.edictoEspera(c); h += '<h3>Edicto de la ciudad</h3><p class="ayuda junto">Uno por ciudad. Se puede cambiar una vez al año.' + (es ? ' Faltan ' + es + (es === 1 ? ' mes.' : ' meses.') : '') + '</p><div class="ops una">' +
    Object.keys(D.EDICTOS).filter(k => !LUS || k !== 'concordia').map(k => op('data-edicto="' + k + '"', c.ed === k, D.EDICTOS[k].n, D.EDICTOS[k].d, es ? 'Aún no se puede cambiar.' : '')).join('') + op('data-edicto=""', !c.ed, 'Sin edicto', 'Todo como siempre.', es ? 'Aún no se puede cambiar.' : '') + '</div>';
  h += '<h3>Casas de los vecinos</h3><p class="ayuda junto">Los vecinos usan tus materiales para mejorar sus casas. Nunca bajan de ' + mil(D.RESERVA_OBRAS) + ' en tu almacén.</p><div class="ops">' + op('data-fondo="1"', !c.sinFondo, 'Darles materiales', 'Las casas suben de nivel') + op('data-fondo="0"', !!c.sinFondo, 'Guardarlos', 'Las casas no suben') + '</div>';
  if (!LUS) h += trozoGrandesObras();
  return h;
}

/* grandes obras de Roma (campaña larga): las empieza y las para el Senado; se pagan solas cada estación */
function trozoGrandesObras() {
  const ep = G.epocaActiva && G.epocaActiva(), pide = ep ? '<h3>Roma tiene que decidir</h3>' + boton('data-epoca="1"', ep.d.n, (ep.quedan === 1 ? 'Queda 1 estación' : 'Quedan ' + ep.quedan + ' estaciones') + ' para decidir') : '';
  return pide + trozoObrasRoma();
}
function trozoObrasRoma() {
  const g = G.granObras && G.granObras(), O = D.GRANDES_OBRAS; if (!g || !(g.va || g.libres.length || g.hechas.length || g.cola.length)) return '';
  const est = n => n + (n === 1 ? ' estación' : ' estaciones'), may = t => t.charAt(0).toUpperCase() + t.slice(1);
  let h = '<h3>Grandes obras de Roma</h3><p class="ayuda junto">Una cada vez. Se pagan solas, estación a estación. Todavía no se ven en la ciudad.</p>';
  if (g.va) h += fila(g.va.o.n, g.va.pausa ? 'Parada por ti' : g.va.parada ? 'Parada: faltan recursos' : 'Faltan ' + est(g.va.quedan)) + '<p class="ayuda junto">Cada estación: ' + esc(costeTxt(g.va.cuota)) + '. Al acabar: ' + esc(g.va.o.da) + '.</p>' + boton('data-gopausa="1"', g.va.pausa ? 'Seguir la obra' : 'Parar la obra', g.va.pausa ? 'Vuelve a pagarse sola' : 'No se paga mientras esté parada', '', 'gris');
  for (const k of g.cola) h += fila(O[k].n, 'Espera su turno');
  for (const k of g.libres) h += boton('data-gobra="' + k + '"', (g.va ? 'Poner en espera: ' : 'Empezar: ') + O[k].n, may(O[k].da) + ' · ' + est(O[k].est), '', 'gris');
  for (const k of g.hechas) h += fila(O[k].n, 'Terminada');
  return h;
}

/* ---------- hoja «Estación»: qué ha pasado al cerrarla ---------- */
const sinIcono = t => String(LUS ? String(t).replace('(tropas, grano o juegos)', '(grano o juegos)') : t).replace(/ Decide cómo cubrirlos en «Este año»\./, '').replace(/^[^\p{L}\p{N}«¡¿]+/u, '');
function trozoEstacion() {
  const k = G.hojaEstacion(); if (!k) return '<h2>Estación</h2><p>Aquí verás lo que ha entrado y lo que ha pasado cuando pase la primera estación.</p>';
  let h = '<h2>' + esc(k.titulo) + '</h2><div class="sub">Lo que ha dejado: ' + esc(String(k.de || '').replace(/^./, x => x.toLowerCase())) + '</div><table class="cuenta"><tr><th></th><th>Entra</th><th>Sale</th><th>Hay</th></tr>' +
    Object.keys(RECS).filter(r => k.entra[r]).map(r => { const e = k.entra[r]; return '<tr><td>' + RECS[r][1] + '</td><td class="pos">+' + mil(e.recogido) + '</td><td' + (e.gastado ? ' class="neg">−' + mil(e.gastado) : '>0') + '</td><td>' + mil(e.ahora) + '</td></tr>'; }).join('') + '</table>';
  { const l = lus(); if (l && l.diario && l.diario.length) h += '<h3>Tu gente</h3><ul class="diario">' + l.diario.map(x => '<li class="' + x.k + '">' + esc(x.x) + '</li>').join('') + '</ul>'; }
  const per = Object.keys(RECS).filter(r => k.entra[r] && k.entra[r].perdido > 0);
  if (per.length) h += '<p class="aviso-p">No cabía y se ha perdido: ' + per.map(r => mil(k.entra[r].perdido) + ' de ' + RECS[r][1].toLowerCase()).join(', ') + '. Gástalo en obras o mejora el almacén.</p>';
  if (nuevas.length) h += '<h3>Ya puedes construir</h3><p>' + esc(nuevas.map(id => CI.EDIF[id].nombre).join(', ')) + '.</p>';
  const lista = (t, l) => l && l.length ? '<h3>' + t + '</h3><ul class="diario">' + l.map(x => '<li class="' + (x.k || '') + '">' + esc(sinIcono(typeof x === 'string' ? x : x.x || x.t || '')) + '</li>').join('') + '</ul>' : '';
  return h + lista('Ha terminado', k.acaba) + lista('Ha pasado', k.pasa) + lista('Terminará en la próxima', G.proximas());
}
const trozoDioses = sel => '<div class="dioses">' + Object.keys(D.DIOSES).filter(k => !(LUS && k === 'marte') && !(D.DIOSES[k].sea && !D.CITIES[cid()].sea)).map(k => '<button type="button" class="btn dio' + (sel === k ? ' sel' : '') + '" data-dios="' + k + '"><b>' + esc(D.DIOSES[k].n) + '</b><em>' + esc(D.FAVOR_DIOS.don[k] ? D.FAVOR_DIOS.don[k].d : '') + '</em></button>').join('') + '</div>';
function trozoColocar() {
  const P = CI.EDIF[modo.id], col = modo.vale ? CI.color(modo.nota) : 'rojo', i = modo.eid ? null : G.piezaInfo(cid(), modo.id);
  return '<h2>' + esc(P.nombre) + '</h2><div class="sub">' + (modo.eid ? 'Cambiar de sitio · gratis' : i ? esc(costeTxt(i.coste)) + ' · ' + esc(estTxt(i.est)) : '') + '</div><p class="sitio ' + col + '">' + (modo.vale ? { verde: 'Buen sitio', ocre: 'Sitio regular', rojo: 'Mal sitio' }[col] : 'Aquí no se puede') + '</p>' +
    '<button type="button" class="btn" data-mejor="1">Llévame al mejor sitio</button><div class="par">' + boton('data-aqui="1"', modo.eid ? 'Ponerlo aquí' : 'Levantarlo aquí', '', '', modo.vale ? '' : 'apagado') + boton('data-cancela="1"', 'Cancelar', '', '', 'gris') + '</div>' +      /* arriba: con la lista de dioses debajo, los botones quedaban fuera de la vista */
    '<ul class="razones">' + (modo.razones || []).slice(0, 5).map(r => '<li>' + esc(r) + '</li>').join('') + '</ul>' + (P.radio ? '<p class="ayuda junto">El círculo es su alcance.</p>' : '') +
    (modo.id === 'templo' && !modo.eid && !(G.rangoInfo(cid()) || { conTemplo: 1 }).conTemplo ? '<h3>¿A qué dios?</h3><p class="ayuda junto">Es para siempre. Si no eliges, será ' + (LUS ? 'Ceres' : 'Marte') + '.</p>' + trozoDioses(ciudad().dios) : '') +
    (movil() ? '<p class="ayuda">Toca el suelo para probar otro sitio.</p>' : '<p class="ayuda">Clic en el suelo para levantarlo · Esc para cancelar</p>');
}
const HOJAS = [['resumen', 'Resumen', trozoCiudad], ['barrios', 'Barrios', trozoBarrios], ['gobierno', 'Gobierno', trozoGobierno], ['estacion', 'Estación', trozoEstacion]];
function pintaPanel() {
  let h; const E = Eh(), fi = !modo && ficha && E;
  if (modo) h = trozoColocar();
  else if (fi && ficha.tipo === 'casa') { const l = E.parcelas.find(q => q.id === ficha.id); h = l && l.casa ? trozoCasa(l) : null; }
  else if (fi && ficha.tipo === 'edif') { const e = E.edificios.find(q => q.id === ficha.id); h = e ? trozoEdif(e) : null; }
  else if (fi && ficha.tipo === 'foro') h = trozoForo();
  if (h && !modo) h = '<button type="button" class="volver" data-volver>← Volver</button>' + h;
  if (!h) { if (!modo) ficha = null; const v = cid() ? HOJAS.find(q => q[0] === hoja) || HOJAS[0] : HOJAS[0];
    h = (cid() ? '<nav class="hojas">' + HOJAS.map(q => '<button type="button" data-hoja="' + q[0] + '"' + (q === v ? ' class="on" aria-current="true"' : '') + '>' + q[1] + '</button>').join('') + '</nav>' : '') + v[2](); }
  if (movil() && !modo) h = '<button type="button" class="cierra" data-cierra aria-label="Cerrar">✕</button>' + h;
  root.classList.toggle('coloca', !!modo); root.classList.toggle('con-ficha', !!ficha && !modo);
  if (movil() && !modo) { const q = ficha && abierto === 'panel' && E && (ficha.tipo === 'casa' ? E.parcelas : ficha.tipo === 'edif' ? E.edificios : []).find(w => w.id === ficha.id); vista.senala(q || null); }
  if (panel._h !== h) { const y = panel.scrollTop, k = modo ? 'modo' : ficha ? ficha.tipo + ficha.id : hoja, igual = panel._k === k; panel._k = k; panel._h = h; panel.innerHTML = h; panel.scrollTop = igual ? y : 0; }
}
/* el dios del templo es para siempre: con el dedo la elección queda debajo del panel, así que se pregunta antes de levantarlo */
const faltaDios = () => modo.id === 'templo' && !modo.eid && modo.vale && !lus().dios && !(G.rangoInfo(cid()) || { conTemplo: 1 }).conTemplo;
const preguntaDios = () => abreVentana({ titulo: '¿A qué dios?', texto: 'El templo será suyo para siempre.', botones: Object.keys(D.DIOSES).filter(k => k !== 'marte' && !(D.DIOSES[k].sea && !D.CITIES[cid()].sea)).map((k, i) => ({ t: D.DIOSES[k].n, d: D.FAVOR_DIOS.don[k] ? D.FAVOR_DIOS.don[k].d : '', pri: !i, fn: () => { cierraVentana(); if (modo && G.elegirDios(cid(), k)) { lus().dios = true; ponerEn(modo.x, modo.z); } } })).concat([{ t: 'Volver', fn: cierraVentana }]) });
/* tras una orden: guardar y pintar otra vez lo que haya podido cambiar */
function hecho(t, malo) { aviso(t, malo); guarda(); panel._h = ''; pintaPanel(); pintaTira(); pintaBarra(); pintaMetas(); }
function ordenes(e) {
  const d = k => { const b = e.target.closest('[data-' + k + ']'); return b && !b.disabled ? b.dataset : null; }, id = cid(); let q, r;
  if ((q = d('hoja'))) { hoja = q.hoja; pintaPanel(); return true; }
  if ((q = d('ciudad'))) { elegida = q.ciudad; ficha = null; claveB = ''; panel._h = ''; pintaPanel(); pintaTira(); pintaBarra(); return true; }
  if ((q = d('mira'))) { const [x, z, i] = q.mira.split(',').map(Number); mira(x, z, 120); ficha = { tipo: 'casa', id: i }; if (movil()) mira(x, z, 160); pintaPanel(); return true; }
  if ((q = d('ir'))) { guarda(); location.href = q.ir; return true; }
  if (d('mejor')) { const s = G.mejorSitio(id, modo.id); if (!s) aviso('No hay ningún sitio libre para eso. Derriba o cambia de sitio algo.', true); else { mira(s[0], s[1]); mover(s[0], s[1]); } return true; }
  if (d('aqui')) { if (movil() && faltaDios()) preguntaDios(); else ponerEn(modo.x, modo.z); return true; }
  if (d('cancela')) { salir(); pintaTira(); return true; }
  if ((q = d('mejora'))) { r = G.mejorarPieza(id, +q.mejora); hecho(r.ok ? 'Obra en marcha.' : motivoTxt(r.motivo), !r.ok); return true; }
  if ((q = d('mueve'))) { const x = Eh().edificios.find(p => p.id === +q.mueve); if (x) empezarMover(x); return true; }
  if ((q = d('derriba'))) { const x = Eh().edificios.find(p => p.id === +q.derriba); if (x) abreVentana({ titulo: 'Derribar ' + CI.EDIF[x.tipo].nombre.toLowerCase(), texto: 'Se pierde el edificio y no se recupera lo que costó.', botones: [
    { t: 'Dejarlo como está', pri: true, fn: cierraVentana }, { t: 'Derribarlo', fn: () => { cierraVentana(); const w = G.derribarPieza(id, x.id); if (w.ok) ficha = null; hecho(w.ok ? 'Derribado.' : w.motivo, !w.ok); } }] }); return true; }
  if ((q = d('muralla'))) { r = q.muralla === 'ampliar' ? G.ampliarMuralla(id) : G.levantarMuralla(id); hecho(r.ok ? 'La muralla está en obra.' : motivoTxt(r.motivo), !r.ok); return true; }
  if ((q = d('calma'))) { r = G.calmarRevuelta(id, +q.b, q.calma); hecho(r.ok ? 'El barrio se calma.' : r.motivo + '.', !r.ok); return true; }
  if ((q = d('techa'))) { r = G.techarBarrio(id, +q.techa); hecho(r ? 'Se empiezan a poner tejas.' : 'No se ha podido.', !r); return true; }
  if ((q = d('imp'))) { r = G.setImp(id, q.imp); hecho(r ? 'Impuestos cambiados.' : 'No se ha podido.', !r); return true; }
  if ((q = d('rac'))) { r = G.setRacion(id, q.rac); hecho(r ? 'Ración cambiada.' : 'No se ha podido.', !r); return true; }
  if ((q = d('fiesta'))) { r = G.hacerFiesta(id, q.fiesta); hecho(r ? D.FIESTAS[q.fiesta].n + ': el pueblo lo celebra.' : 'No se ha podido.', !r); return true; }
  if ((q = d('edicto'))) { r = G.setEdicto(id, q.edicto || null); hecho(r.ok ? (q.edicto ? 'Edicto: ' + D.EDICTOS[q.edicto].n + '.' : 'Sin edicto.') : r.motivo + '.', !r.ok); return true; }
  if (d('epoca')) { epocaLuego = ''; pintaSuceso(); return true; }
  if ((q = d('gobra'))) { r = G.granObra(q.gobra); hecho(r.ok ? D.GRANDES_OBRAS[q.gobra].n + ': en marcha o a la espera de su turno.' : r.motivo + '.', !r.ok); return true; }
  if ((q = d('gopausa'))) { r = G.granObraPausa(); hecho(r ? 'Hecho.' : 'No hay ninguna obra en marcha.', !r); return true; }
  if ((q = d('fondo'))) { G.fondoVecinos(id, q.fondo === '1'); hecho(q.fondo === '1' ? 'Los vecinos vuelven a mejorar sus casas.' : 'Guardas los materiales para tus obras.'); return true; }
  return false;
}
panel.addEventListener('click', e => {
  if (e.target.closest('[data-cierra]')) { ficha = null; abre(''); return; }
  if (ordenes(e)) return;
  if (e.target.closest('[data-volver]')) { ficha = null; pintaPanel(); return; }
  const dz = e.target.closest('[data-dios]'); if (dz) { const ok = G.elegirDios(cid(), dz.dataset.dios); if (ok && LUS) lus().dios = true; aviso(ok ? D.DIOSES[dz.dataset.dios].n + ' será el dios patrón.' : 'No se puede cambiar.', !ok); guarda(); panel._h = ''; pintaPanel(); return; }
  const dn = e.target.closest('[data-don]'); if (dn) { if (dn.disabled) return; const r = G.donDios(cid()); aviso(r.ok ? 'Concedido: ' + r.texto + '.' : r.motivo, !r.ok); guarda(); panel._h = ''; pintaPanel(); pintaBarra(); return; }
  const of = e.target.closest('[data-oficio]'); if (of) { if (of.disabled) return; const r = G.ponerOficio(cid(), +of.dataset.l, of.dataset.oficio); aviso(r.ok ? CI.OFICIOS[of.dataset.oficio].nombre + ' puesto en el patio.' : r.motivo, !r.ok); if (r.ok) { guarda(); } panel._h = ''; pintaPanel(); pintaBarra(); return; }
  const b = e.target.closest('[data-pon]'); if (!b || b.disabled) return;
  const x = +b.dataset.x, z = +b.dataset.z, id = b.dataset.pon, m = (b.dataset.justo && [x, z]) || CI.mejorSitio(Eh(), id, [x, z]) || G.mejorSitio(cid(), id);
  if (!m) { aviso('No hay ningún sitio libre cerca para eso.', true); return; }
  mira(m[0], m[1]); familia = FAMILIAS.findIndex(f => f[1].includes(id)); empezar(id, m);
});

/* ---------- ratón encima ---------- */
let ultimo = 0;
vista.cv.addEventListener('pointermove', e => {
  if (e.buttons) { tip.hidden = true; return; }
  const ahora = performance.now(); if (ahora - ultimo < 50) return; ultimo = ahora;
  const g = vista.sueloEn(e.clientX, e.clientY); if (!g) { tip.hidden = true; return; }
  if (modo) { mover(g[0], g[1]); tip.hidden = true; return; }
  const l = casaCerca(g, 10), E = Eh(), s = l && CI.escaleraCasa(E, l);
  if (!s) { tip.hidden = true; return; }
  tip.innerHTML = '<b>' + esc(s.nombre) + ' · nivel ' + CI.ROMANOS[s.nivel] + '</b>' + (famDe(l.id) ? '<em>Viven ' + esc(famDe(l.id)) + '</em>' : '') + s.pasos.slice(1).map(q => '<span class="' + (q.ok ? 'si' : 'no') + '">' + (q.ok ? '✓ ' : '✗ ') + esc(q.pide) + '</span>').join('') +
    (s.humo ? '<span class="no">✗ humo del taller</span>' : '') + '<small>Clic: ver la casa</small>';
  tip.hidden = false; const r = root.getBoundingClientRect(); const tope = panel.getBoundingClientRect().left - r.left - (tip.offsetWidth || 260) - 12, x = e.clientX - r.left + 18; tip.style.left = (x > tope ? e.clientX - r.left - (tip.offsetWidth || 260) - 18 : x) + 'px'; tip.style.top = Math.max(84, e.clientY - r.top - 20) + 'px';
});
/* con el dedo, el navegador repite el toque como un clic: caía en el panel recién abierto y lo cambiaba */
vista.cv.addEventListener('touchend', e => { if (movil() && e.cancelable) e.preventDefault(); }, { passive: false });
vista.cv.addEventListener('pointerleave', () => { tip.hidden = true; });

/* ---------- teclado ---------- */
const teclas = new Set();
addEventListener('keydown', e => {
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key >= '1' && e.key <= String(FAMILIAS.length)) { const i = +e.key - 1; familia = familia === i ? -1 : i; salir(); if (movil()) abre(familia < 0 ? '' : 'obras'); pintaTira(); return; }
  if (e.key === 'Escape') { if (ventana) cierraVentana(); else if (modo) salir(); else if (ficha) { ficha = null; pintaPanel(); } else { familia = -1; if (movil()) abre(''); pintaTira(); } return; }
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat && !ventana) pasar(); return; }      // una pulsación, una estación (mantenerla pasaba años)
  teclas.add(e.code);
});
addEventListener('keyup', e => teclas.delete(e.code));
addEventListener('blur', () => teclas.clear());
function moverCamara(dt) {
  if (!teclas.size) return; const v = cam.d * 0.9 * dt, c = Math.cos(cam.az), s = Math.sin(cam.az); let f = 0, l = 0, giro = 0;
  if (teclas.has('KeyW') || teclas.has('ArrowUp')) f -= 1; if (teclas.has('KeyS') || teclas.has('ArrowDown')) f += 1;
  if (teclas.has('KeyA') || teclas.has('ArrowLeft')) l -= 1; if (teclas.has('KeyD') || teclas.has('ArrowRight')) l += 1;
  if (teclas.has('KeyQ')) giro += 1; if (teclas.has('KeyE')) giro -= 1;
  if (!f && !l && !giro) return; vista.camA = null;
  cam.tx += (l * c - f * s) * v; cam.tz += (l * s + f * c) * v; cam.az += giro * dt * 1.2; ponerCamara();
}

/* ---------- pasar la estación ---------- */
/* pantalla estrecha: la hoja «Estación» está cerrada, así que lo grave (una revuelta, una promesa) se dice en una ventana */
const enRevuelta = () => { const E = Eh(), m = (ciudad() && ciudad().nec || {}).mem || {}; return E ? E.barrios.map((b, i) => m[i] && m[i].revuelta ? i : -1).filter(i => i >= 0) : []; };
let revueltas = null;
function cuentaGrave(di) {
  const hoy = enRevuelta(), antes = revueltas || []; revueltas = hoy; if (!LUS || !movil() || lus().fin) return;
  const dicho = di.filter(q => q.aviso), malo = dicho.some(q => q.k === 'bad'), otros = hoy.filter(i => !antes.includes(i)).map(i => Eh().barrios[i].nombre).filter(n => !dicho.some(q => q.x.includes(n)));
  const t = dicho.map(q => q.x).concat(otros.map(n => n + ' se subleva: lleva demasiado tiempo sin algo que pide.')); if (!t.length) return;
  const rev = malo || otros.length; abreVentana({ titulo: rev ? 'Un barrio se subleva' : 'Promesa cumplida', texto: t.join(' '), nota: rev ? 'Mientras dure no paga impuestos, y el censo lo cuenta en contra.' : '',
    botones: (rev ? [{ t: 'Ver cómo calmarlo', pri: true, fn: () => { hoja = 'barrios'; ficha = null; cierraVentana(); abre('panel'); } }] : []).concat([{ t: 'Seguir', pri: !rev, fn: cierraVentana }]) });
}
function pasar() {
  const s = S(); if (modo) salir(); if (movil()) abre('');
  if (s.over) { aviso('La partida ha terminado.', true); return; }
  if (pintaSuceso()) { marco.avisaSuceso(); return; }      /* primero se decide el suceso; el sello no se apaga */
  const lleno = () => G.disponible('materiales') >= G.capDe('materiales'), yaLleno = lleno(); if (!revueltas) revueltas = enRevuelta(); let di = [];
  const antes = Eh() ? Eh().abiertas.slice() : []; let ok = false; try { ok = G.pasarEstacion(); } catch (e) { console.error(e); } if (LUS && ok) { di = L.cerrarEstacion(G); lus().diario = di; } aMedias = LUS && !ok; guarda();
  nuevas = Eh() ? Eh().abiertas.filter(id => !antes.includes(id) && CI.EDIF[id] && !FUERA.includes(id) && (!LUS || FAMILIAS.some(f => f[1].includes(id)))) : [];
  if (!aMedias) aviso(ok ? G.estacion(S().t) + ' de ' + G.yearOf(S().t) + ' a. C.' + (nuevas.length ? ' Ya puedes construir: ' + nuevas.map(id => CI.EDIF[id].nombre.toLowerCase()).join(', ') + '.' : '') + (movil() && !yaLleno && lleno() ? ' Almacén lleno: los materiales que entren se pierden.' : '') : 'La estación no ha pasado entera: hay algo por decidir.', !ok);
  if (ok && !ficha && hoja === 'resumen') hoja = 'estacion';
  if (ok) cuentaGrave(di);
  panel._h = ''; pintaPanel(); pintaTira(); pintaBarra(); pintaMetas(); pintaSuceso();
}

/* ---------- sucesos por decidir (batalla, incendio, decisión de Roma): ventana del marco ---------- */
let decidido = null, epocaLuego = '';      // lo último que ha decidido Roma, para contarlo; y la decisión que se ha dejado para luego
G.onEvent = (t, p) => { if (t === 'decidida' && p) decidido = p; };      // se acabó el plazo y se decidió sola
function pintaSuceso() {
  if (ventana) return marco.suceso(ventana);
  if (LUS && lus().intro) return marco.suceso(sucesoIntro());
  const s = S(), pb = s.pending && s.pending[0];
  if (pb) { let info = null; try { info = G.battleInfo(pb); } catch (e) { }
    const donde = info && D.CITIES[info.city] ? D.CITIES[info.city].n : 'el camino', ataque = pb.kind === 'attack';
    return marco.suceso({ titulo: ataque ? 'Batalla en ' + donde : 'Te atacan en ' + donde, texto: ataque ? 'Tu ejército ha llegado a ' + donde + '. Hay que librar la batalla.' : 'Un ejército enemigo llega a ' + donde + '.',
      nota: 'Aquí la libra tu legado con tu plan. Para mandarla tú, ábrela en el juego completo.',
      botones: [{ t: 'Que la libre el legado', pri: true, fn: () => { let r = null; try { r = G.resolverPendiente(); } catch (e) { console.error(e); abreVentana({ titulo: 'La batalla no se ha podido librar', texto: 'Ábrela en el juego completo: es la misma partida y te espera allí.', botones: [{ t: 'Abrir el juego', pri: true, fn: () => { guarda(); location.href = 'juegos.html'; } }, { t: 'Seguir aquí', fn: cierraVentana }] }); return; } guarda();
        const g = r && r.out && (r.out.win ?? r.out.gana); aviso(g === undefined ? 'Batalla librada.' : g ? 'Victoria en ' + donde + '.' : 'Derrota en ' + donde + '.', g === false); pintaSuceso(); } }] }); }
  const v = G.vivoInfo && G.vivoInfo();
  if (v) { const arden = v.plan.casas.length, salva = v.plan.casas.filter(q => q.salva).length, casas = n => n + (n === 1 ? ' casa' : ' casas');
    return marco.suceso({ titulo: 'Incendio en ' + v.nombre, texto: (arden === 1 ? 'Arde 1 casa. ' : 'Arden ' + arden + ' casas. ') + (salva ? 'Con cubos se ' + (salva === 1 ? 'salva ' : 'salvan ') + casas(salva) + '.' : 'El agua queda lejos: los cubos no salvarían ninguna. Pon una fuente en ese barrio para la próxima vez.'),
    nota: salva ? 'Cubos: ' + mil(v.plan.coste) + ' denarios.' : '', botones: [{ t: 'Mandar los cubos', pri: !!salva, off: !v.puede || !salva, fn: () => { const r = G.apagarFuego(v.cid); aviso(r && r.ok ? 'Fuego apagado: ' + casas(r.salvadas || 0) + ' a salvo' + (r.perdidas ? ' y ' + casas(r.perdidas) + ' en ruinas' : '') + '.' : (r && r.motivo) || 'No se pudo.', !(r && r.ok)); guarda(); trasFuego(); } },
      { t: salva ? 'Dejar que arda' : 'Seguir', pri: !salva, fn: () => { G.dejarArder(v.cid); guarda(); trasFuego(); } }] }); }
  const fi = G.fiesta && G.fiesta();
  if (fi) return marco.suceso({ titulo: fi.nombre + ' ya es ' + fi.rango.n, texto: 'La ciudad ha crecido y sube de rango. Su dios patrón gana un punto más de favor cada mes.' + (fi.sig ? ' Siguiente rango: ' + fi.sig.n + '.' : ' Es el rango más alto.'),
    nota: 'Una fiesta cuesta ' + mil(fi.coste) + ' denarios: +' + D.FAVOR_DIOS.fiesta + ' de favor del dios y el pueblo contento.',
    botones: [{ t: 'Celebrar la fiesta', pri: true, off: !fi.puede, fn: () => { const r = G.celebrar(true); aviso(r && r.ok ? '¡Fiesta en ' + fi.nombre + '!' : (r && r.motivo) || 'No se pudo.', !(r && r.ok)); guarda(); panel._h = ''; pintaSuceso(); } },
      { t: 'Sin fiesta', fn: () => { G.celebrar(false); guarda(); pintaSuceso(); } }] });
  if (LUS) return marco.suceso(sucesoLustro());
  if (decidido) { const r = decidido; return marco.suceso({ titulo: r.o.n, texto: 'Lo que pasó de verdad. ' + r.d.real, nota: r.d.fuente + '. Las salidas y sus cifras son del juego.', botones: [{ t: 'Continuar', pri: true, fn: () => { decidido = null; pintaSuceso(); } }] }); }
  const ep = G.epocaActiva && G.epocaActiva();
  const claveEp = ep && ep.d.id + (ep.quedan <= 1 ? '!' : '');      // se puede dejar para luego; la última estación se pregunta una vez más
  if (ep && epocaLuego !== claveEp) { const ult = ep.quedan <= 1;
    return marco.suceso({ titulo: 'Roma decide: ' + ep.d.n, texto: ep.d.texto, nota: (ult ? 'Es la última estación para decidir. ' : 'Quedan ' + ep.quedan + ' estaciones. ') + 'Si no decides, quedará así: ' + ep.d.op[ep.d.sin].n + '.',
      botones: ep.op.map((o, k) => ({ t: o.n, d: o.lineas.map(l => l.x).join(' · ') + (o.puede ? '' : ' · No te llega el dinero'), pri: !k, off: !o.puede, fn: () => { const r = G.epocaDecide(o.i); if (!r.ok) { aviso(r.motivo + '.', true); return; } decidido = r; guarda(); panel._h = ''; pintaPanel(); pintaBarra(); pintaSuceso(); } }))
        .concat([{ t: 'Decidir más tarde', fn: () => { epocaLuego = claveEp; panel._h = ''; pintaPanel(); pintaSuceso(); } }]) }); }
  const tr = G.tributoPendiente && G.tributoPendiente();
  if (tr && tributoLuego !== s.tributo.anio) { const f = tr.falta, op = tr.opciones.tributo, hum = op.humor || 0;
    const paga = k => () => { const r = G.resolverTributo(k); hecho(r.ok ? 'Las tropas cobran.' : r.motivo + '.', !r.ok); pintaSuceso(); };
    return marco.suceso({ titulo: 'Tributo de guerra', texto: 'Faltan ' + mil(f) + ' denarios para pagar a las tropas este año.', nota: 'Tienes ' + mil(G.disponible('denarios')) + ' denarios.' + (op.posible ? '' : ' No hay ciudadanos a quienes cobrárselo.'),
      botones: [{ t: 'Pagar ' + mil(f) + ' de la caja', pri: true, off: G.disponible('denarios') < f, fn: paga('caja') }, { t: 'Cobrarlo a los ciudadanos' + (hum && op.posible ? ' (ánimo ' + signo(hum) + ')' : ''), off: !op.posible, fn: paga('tributo') },
        { t: 'Decidir más tarde', fn: () => { tributoLuego = s.tributo.anio; pintaSuceso(); } }] }); }
  return marco.suceso(null);
}

/* ---------- Construir Roma: la meta a la vista, la gente, las promesas y el censo (reglas en js/lustro.js) ---------- */
let aMedias = false;      // un incendio ha parado la estación: al decidirlo, sigue sola
const trasFuego = () => { if (aMedias) { aMedias = false; pasar(); } else pintaSuceso(); };
const famDe = id => { const l = lus(), f = l && l.fam.find(q => q.id === id); return f ? f.n.replace(/^Los/, 'los') + ', ' + f.of : ''; };
const marca = () => { try { return JSON.parse(localStorage.getItem(L.CLAVE_MARCA)); } catch (e) { return null; } };
const nEst = n => n + (n === 1 ? ' estación' : ' estaciones');
const otra = () => { L.empezar(G); guarda(); location.reload(); };
const valorMeta = m => m.v + m.u, pideMeta = m => m.alReves ? 'ninguno' : m.pide + m.u;
const metasBox = document.createElement('section'); metasBox.id = 'pc-metas'; metasBox.setAttribute('aria-label', 'Lo que mirarán los censores'); if (LUS) root.append(metasBox);
function pista(l) {
  const c = ciudad(), E = Eh(), t = movil(); if (l.n > 3) return '';
  if (l.n === 0) return c.obras.length ? 'Obra en marcha. Pon otra si puedes, o ' + (t ? 'toca «Pasar estación».' : 'pulsa Espacio para pasar la estación.') : t ? 'Empieza por el agua: toca «Construir», «Agua y salud» y la fuente.' : 'Empieza por el agua: pulsa la tecla 2, elige la fuente y ponla junto a las casas.';
  if (l.n === 1) return t ? 'Toca «Ciudad» y luego «Barrios»: dice qué falta y dónde ponerlo.' : 'Mira la hoja «Barrios», a la derecha: dice qué falta y dónde ponerlo.';
  return E.edificios.some(e => e.tipo === 'templo') ? t ? 'Toca una casa: verás qué le falta. Con dos dedos acercas y giras.' : 'Pasa el ratón por una casa: verás qué le falta para mejorar.' : 'Con agua y un templo cerca, las chozas se convierten en casas.';
}
function pintaMetas() {
  const l = lus(); if (!l || !Eh()) return; const m = L.medir(G, datosBarrios()), p = L.peticion(G), mr = marca(); let h;
  if (l.fin) h = '<h2>Roma sigue</h2><p class="sub">Ya pasó el censo: ' + l.fin.k + ' de 4' + (mr && mr.k > l.fin.k ? '. Tu mejor censo: ' + mr.k + ' de 4' : '') + '</p>';
  else h = '<h2>Censo en ' + nEst(m.quedan) + '</h2><p class="sub">Cumple las cuatro antes de que lleguen</p>';
  h += m.metas.map(q => { const w = q.alReves ? (q.ok ? 100 : Math.max(8, 100 - q.v * 34)) : Math.min(100, 100 * q.v / q.pide);
    return '<button type="button" class="meta ' + (q.ok ? 'ok' : 'no') + '" data-meta="' + q.id + '" title="' + esc(q.como) + '"><i style="width:' + w + '%"></i><span>' + (q.ok ? '✓ ' : '') + esc(q.n) + '</span><b>' + esc(valorMeta(q)) + '<small> / ' + esc(pideMeta(q)) + '</small></b></button>'; }).join('');
  if (p && p.hasta) h += '<p class="promesa">Prometido: ' + esc(p.cosa) + ' a ' + esc(p.barrio) + '. ' + (p.quedan === 1 ? 'Queda ' : 'Quedan ') + nEst(p.quedan) + '.</p>';
  const t = !l.fin && pista(l); if (t) h += '<p class="pista">' + esc(t) + '</p>';
  if (l.fin) h += '<button type="button" class="btn" data-otra="1">Empezar otra Roma</button>';
  /* pantalla estrecha: una tira con las cuatro medidas; al tocarla se abre la tarjeta entera */
  if (movil()) { const v = m.metas.filter(q => q.ok).length;
    h = '<button type="button" class="tirita" data-metas aria-expanded="' + (abierto === 'metas') + '"><b>' + (l.fin ? 'Roma sigue' : 'Censo en ' + nEst(m.quedan)) + '</b><span>' + v + ' de 4 metas</span>' + m.metas.map(q => '<i class="' + (q.ok ? 'ok' : 'no') + '"><em>' + esc({ barrios: 'Barrios', agua: 'Agua', dignas: 'Casas', calma: 'Calma' }[q.id]) + '</em><small>' + (q.alReves ? (q.ok ? '✓' : q.v) : q.v + '/' + q.pide) + '</small></i>').join('') + '</button>' +
      (p && p.hasta ? '<p class="pista corta">Prometido: ' + esc(p.cosa) + ' a ' + esc(p.barrio) + '. ' + (p.quedan === 1 ? 'Queda ' : 'Quedan ') + nEst(p.quedan) + '.</p>' : t ? '<p class="pista corta">' + esc(t) + '</p>' : '') + '<div class="cuerpo">' + h + '</div>'; }
  if (metasBox._h !== h) { metasBox._h = h; metasBox.innerHTML = h; }
}
metasBox.addEventListener('click', e => { if (e.target.closest('[data-metas]')) { abre(abierto === 'metas' ? '' : 'metas'); return; } if (e.target.closest('[data-otra]')) { preguntaOtra(); return; } const b = e.target.closest('[data-meta]'); if (b) aviso(L.METAS.find(m => m.id === b.dataset.meta).como); });
const preguntaOtra = () => abreVentana({ titulo: 'Empezar otra Roma', texto: 'La Roma que tienes ahora se pierde. Tu mejor censo se guarda.', botones: [{ t: 'Seguir con esta', pri: true, fn: cierraVentana }, { t: 'Empezar otra', fn: otra }] });
function trozoFamilias() {
  if (!lus()) return ''; const fs = L.familias(G, datosBarrios());
  return '<h3>Tres familias</h3><div class="fams3">' + fs.map(f => '<button type="button" class="op"' + (f.viva ? ' data-mira="' + Math.round(f.x) + ',' + Math.round(f.z) + ',' + f.id + '"' : ' disabled') + '><b>' + esc(f.n) + '</b><em>' + esc(f.of) + ' · ' + esc(f.ruina ? 'casa en ruinas' : f.casa.toLowerCase()) + (f.viva ? f.agua ? ' · con agua' : ' · sin agua' : '') + '</em></button>').join('') + '</div>';
}
const sucesoIntro = () => ({ titulo: 'Roma, ' + G.yearOf(S().t) + ' a. C.', texto: 'Los censores acaban de contar a los romanos. Volverán dentro de cinco años, y esta vez mirarán cómo viven. Hasta entonces, la ciudad es cosa tuya.', clase: 'intro',
  html: '<ul class="pide">' + L.METAS.map(m => '<li><b>' + (m.alReves ? 'Ninguno' : m.pide + m.u) + '</b><span>' + esc({ barrios: 'barrios habitados', agua: 'de las casas, con agua', dignas: 'de las casas, mejores que una choza', calma: 'en revuelta' }[m.id]) + '</span></li>').join('') + '</ul>',
  nota: 'Cumple las cuatro y Roma aprueba. Tienes ' + L.ESTACIONES + ' estaciones y pocos materiales: no llega para todo.', botones: [{ t: 'Empezar', pri: true, fn: () => { lus().intro = false; guarda(); pintaSuceso(); } }] });
function sucesoLustro() {
  const l = lus(), p = L.peticion(G);
  if (l.fin && !l.libre) return sucesoCenso(l.fin);
  if (p && !p.hasta) { const di = si => () => { L.responder(G, si); guarda(); pintaMetas(); pintaSuceso(); if (si) { hoja = 'barrios'; panel._h = ''; pintaPanel(); } };
    return { titulo: p.barrio + ' pide ' + p.cosa, texto: 'Hoy ' + (p.hoy ? 'le llega al ' + p.hoy + ' % de sus casas' : 'no le llega a ninguna casa') + '. Se arregla con ' + p.pieza + ' a su alcance.', nota: 'El barrio recuerda lo que contestes.',
      botones: [{ t: 'Prometerlo', d: 'Tienes ' + nEst(p.plazo) + '. Si llega a casi todas sus casas, traen ' + p.premio + ' de materiales. Si no, se sublevan.', pri: true, fn: di(true) }, { t: 'Decirles que ahora no', d: 'No te comprometes, pero estarán más cerca de sublevarse.', fn: di(false) }] }; }
  return null;
}
function sucesoCenso(f) {
  const mr = marca(), nueva = L.mejorQue(f, mr) || (mr && mr.k === f.k && mr.vecinos === f.vecinos); if (L.mejorQue(f, mr)) try { localStorage.setItem(L.CLAVE_MARCA, JSON.stringify({ k: f.k, vecinos: f.vecinos })); } catch (e) { }
  const peor = f.metas.find(m => !m.ok);
  return { titulo: f.titulo, texto: f.texto, clase: 'censo ' + (f.gana ? 'gana' : 'pierde'),
    html: '<div class="cuenta-censo"><b>' + mil(f.vecinos) + '</b><span>vecinos en ' + f.casas + ' casas</span></div><ul class="actas">' + f.metas.map(m => '<li class="' + (m.ok ? 'ok' : 'no') + '"><i>' + (m.ok ? '✓' : '✗') + '</i><span>' + esc(m.n) + '</span><b>' + esc(valorMeta(m)) + '</b><small>pedían ' + esc(pideMeta(m)) + '</small></li>').join('') + '</ul>' +
      '<div class="tres">' + f.fam.map(q => '<div><b>' + esc(q.n) + '</b><span>' + esc(q.casa) + (q.agua ? ', con agua' : ', sin agua') + '</span></div>').join('') + '</div>',
    nota: (peor ? 'La próxima vez: ' + peor.como.replace(/^./, x => x.toLowerCase()) + ' ' : '') + (nueva && f.k ? 'Es tu mejor censo hasta hoy.' : mr ? 'Tu mejor censo: ' + mr.k + ' de 4, con ' + mil(mr.vecinos) + ' vecinos.' : ''),
    botones: [{ t: 'Empezar otra Roma', pri: true, fn: otra }, { t: 'Seguir con esta', fn: () => { lus().libre = true; guarda(); pintaMetas(); pintaSuceso(); } }] };
}

/* al abrir y al cambiar de ciudad: todas las casas en pantalla (el panel tapa la derecha, así que se mira un poco más a ese lado) */
function encuadra() {
  const E = Eh(); if (!E) return; mirada = cid(); const l = E.parcelas.filter(q => q.casa && !q.fuera); if (!l.length) return;
  const x = l.reduce((a, q) => a + q.x, 0) / l.length, z = l.reduce((a, q) => a + q.z, 0) / l.length, r = Math.max(60, ...l.map(q => Math.hypot(q.x - x, q.z - z))), d = Math.min(620, Math.max(230, r * 2.3));
  if (movil()) { vista.mirar(x, z, d); return; }
  vista.mirar(x + Math.cos(cam.az) * d * 0.09, z - Math.sin(cam.az) * d * 0.09, d);
}

/* ---------- bucle ---------- */
let t0 = performance.now(), cuenta = 0, mirada = null;
function bucle(now) {
  const dt = Math.min(0.1, (now - t0) / 1000); t0 = now;
  moverCamara(dt);
  const s = S(); if (cid()) vista.update(s.cities[cid()], cid(), null, now / 1000);
  pintaCarga(now); if (cid() && cid() !== mirada && vista.listo) encuadra();
  if (++cuenta % 15 === 0) { pintaBarra(); pintaTira(); pintaMetas(); pintaSuceso(); if (!modo && cuenta % 60 === 0) pintaPanel(); }
  requestAnimationFrame(bucle);
}
/* mientras bajan los edificios se dice, con lo que falta; si la conexión se corta, se puede volver a intentar */
const carga = document.createElement('div'); carga.id = 'pc-carga'; carga.setAttribute('role', 'status'); if (LUS) root.append(carga);
const PIEZAS = window.PIEZAS || 105; let traidas = -1, ultimaPieza = 0;
function pintaCarga(now) {
  if (!LUS || carga.hidden) return; if (vista.listo && !vista.fallo) { carga.hidden = true; carga.innerHTML = ''; return; }
  const n = performance.getEntriesByType('resource').filter(r => /\/assets\//.test(r.name)).length + (window.traido ? window.traido() : 0); if (n !== traidas) { traidas = n; ultimaPieza = now; }
  const mal = vista.fallo || now - ultimaPieza > 45000, p = Math.min(99, Math.round(100 * n / PIEZAS));
  const h = mal ? '<b>La ciudad no termina de llegar</b><span>Parece la conexión. Tu partida está guardada.</span><button type="button" class="btn">Probar otra vez</button>' : '<b>Levantando la ciudad</b><span>' + p + ' %</span><div class="medida falta"><i style="width:' + p + '%"></i></div>';
  if (carga._h !== h) { carga._h = h; carga.innerHTML = h; }
}
carga.addEventListener('click', e => { if (e.target.closest('button')) { guarda(); location.reload(); } });
pie.addEventListener('click', e => { const b = e.target.closest('[data-pie]'); if (!b) return; const q = b.dataset.pie, cierra = abierto === q; if (modo) salir(); ficha = null; abre(cierra ? '' : q); pintaTira(); });
if (LUS) root.append(pie);
const mide = () => { root.classList.toggle('movil', movil()); if (!movil() || !abierto) abre(''); panel._h = ''; pintaPanel(); pintaTira(); pintaMetas(); vista.resize(); };
addEventListener('resize', mide);
if (LUS) { root.classList.add('roma'); document.title = 'Construir Roma'; if (NUEVA && partida && L.estado(G)) preguntaOtra(); }      // «Empezar de nuevo» en la portada: se pregunta antes de borrar
pintaBarra(); pintaTira(); pintaPanel(); pintaMetas(); mide();
requestAnimationFrame(bucle);
/* para las pruebas de navegador: abrir la ficha de una casa o pieza sin apuntar con el ratón */
window.ciudadPC = { L, S, hoja: h => { hoja = h; ficha = null; panel._h = ''; pintaPanel(); }, ficha: (tipo, id) => { ficha = { tipo, id }; panel._h = ''; pintaPanel(); } };
