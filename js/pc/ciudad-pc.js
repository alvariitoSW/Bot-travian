/* AQVILA PC — la pantalla de ciudad para ordenador (departamento de ciudad, 11/12/2026: «todo el juego a ordenador»).
   Pieza NUEVA y separada: no usa ui.js ni las fichas del móvil (barrio-ui, ciudad-menu, clases-ui). Reaprovecha lo bueno:
   reglas (ciudad.js, necesidades.js, agricultura.js, game.js) y la ciudad 3D (gfx/city3d.js). El marco (barra, medallones, sello)
   vive aparte en js/pc/marco.js para poder cambiarlo cuando se apruebe el marco común.
   Ratón: pasar por encima de una casa dice qué le falta (idea de Caesar III, regla CI.escaleraCasa); clic abre su ficha a la derecha.
   Teclado: 1-7 familias de obras · Esc cancela · WASD o flechas mueven · Q/E giran · rueda acerca · Espacio pasa la estación. */
import * as CI from '../ciudad.js';
import * as NEC from '../necesidades.js';
import * as AGRO from '../agricultura.js';
import * as COMARCA from '../comarca.js';
import { preload, loadIndex } from '../gfx/units.js';
import { preloadStatic, loadStaticIndex } from '../gfx/statics.js';
import { CityView3D, cam, ponerCamara } from '../gfx/city3d.js';
import { montarMarco } from './marco.js';

const G = window.Game, D = window.DATA;
G.usarCiudad(CI); if (G.usarNecesidades) G.usarNecesidades(NEC); if (G.usarAgricultura) G.usarAgricultura(AGRO); if (G.usarComarca) G.usarComarca(COMARCA);
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mil = n => Math.round(n).toLocaleString('es-ES');

/* familias de obras para el teclado (1-7). Solo se enseñan las piezas que existen en ciudad.js */
const FAMILIAS = [
  ['Barrios', ['compitum', 'jardin', 'parque']],
  ['Agua y salud', ['fuente', 'cloaca', 'termas', 'medico', 'acueducto', 'dique', 'zanja']],
  ['Comida', ['granja', 'granero', 'salinas']],
  ['Materiales', ['aserradero', 'cantera', 'mina', 'almacen']],
  ['Comercio', ['mercado', 'taller', 'muelle', 'astillero', 'faro']],
  ['Templos y saber', ['templo', 'escuela', 'curia', 'comicio']],
  ['Ejército', ['cuartel', 'establo', 'herreria']]
].map(([n, ids]) => [n, ids.filter(id => CI.EDIF[id])]);
const RECS = { denarios: ['D', 'Denarios'], grano: ['G', 'Grano'], materiales: ['M', 'Materiales'], hierro: ['H', 'Hierro'] };

/* ---------- partida ---------- */
let partida = false; try { partida = G.load(); } catch (e) { partida = false; }
if (!partida || !G.state) G.newGame('Lucio Cornelio Escipión', 'mediterraneo', {});
const S = () => G.state;
const cid = () => { const s = S(); const c = s.hero && s.cities[s.hero.city] && s.cities[s.hero.city].owner === 'roma' ? s.hero.city : G.capital(); return c; };
const Eh = () => G.ciudadE(cid());

/* ---------- pantalla ---------- */
const root = $('pc');
const marco = montarMarco(root, { pantalla: 'ciudad', onPasar: pasar, onPantalla: id => { if (id !== 'ciudad') aviso('La pantalla de ' + id + ' para ordenador la hace otro departamento. Aquí, solo la ciudad.'); } });
const host = $('pc-vista');
const vista = new CityView3D(host, { planoBase: false, onSuelo: (x, y) => colocarAqui(x, y), onPick: (b, ed, g) => elegir(ed, g) });
window.CiudadPC = { vista, G };
let minis = null;
loadIndex().then(idx => preload(Object.keys(idx))).catch(() => { });
loadStaticIndex().then(idx => preloadStatic(Object.keys(idx).filter(k => !k.startsWith('__')))).catch(() => { });

const panel = $('pc-panel'), tip = $('pc-tip'), tira = $('pc-tira'), toast = $('pc-aviso');
let modo = null;            // { id, x, z, vale, nota, razones } mientras se coloca
let ficha = null;           // { tipo: 'casa'|'edif', id }
let familia = -1;

function aviso(t, malo) { toast.textContent = t; toast.className = malo ? 'mal' : ''; toast.hidden = false; clearTimeout(aviso.t); aviso.t = setTimeout(() => { toast.hidden = true; }, 3800); }

/* ---------- barra de arriba ---------- */
function pintaBarra() {
  const s = S(), c = s.cities[cid()], cap = G.cap ? G.cap() : 0;
  let prod = {}; try { prod = G.prod() || {}; } catch (e) { }
  const recs = Object.keys(RECS).filter(r => r in s.res).map(r => { const v = G.disponible ? G.disponible(r) : s.res[r], tope = G.capDe ? G.capDe(r) : cap, p = prod[r];
    return { l: RECS[r][0], n: RECS[r][1], v: mil(v), d: (typeof p === 'number' ? (p >= 0 ? '+' : '') + mil(p) + ' al mes' : '') + (tope ? ' · tope ' + mil(tope) : ''), mal: tope && v >= tope }; });
  const E = Eh(); if (E) recs.push({ l: 'V', n: 'Vecinos', v: mil(CI.poblacion(E)), d: CI.casas(E).length + ' casas' });
  marco.barra({ fecha: G.estacion(s.t) + ' · ' + G.yearOf(s.t) + ' a. C.', ciudad: D.CITIES[cid()] ? D.CITIES[cid()].n : '', recs });
  marco.sello(!s.over, 'Pasar a la estación siguiente');
}

/* ---------- tira de obras (abajo) ---------- */
function coste(P) { try { const c = S().cities[cid()]; return P.bid ? G.costeObra(c, P.bid) : G.abarata(G.escalaCoste(P.coste), G.obraMul(c)); } catch (e) { return G.escalaCoste ? G.escalaCoste(P.coste) : P.coste; } }
const costeTxt = k => Object.keys(k || {}).filter(r => k[r] > 0).map(r => mil(k[r]) + ' ' + (RECS[r] ? RECS[r][1].toLowerCase() : r)).join(' · ') || 'gratis';
function pintaTira() {
  const E = Eh(); if (!E) { tira.innerHTML = ''; return; }
  if (!minis && vista.listo) { try { minis = vista.miniaturas(); } catch (e) { minis = {}; } }
  let h = '<div class="fams">' + FAMILIAS.map(([n], i) => '<button type="button" data-f="' + i + '"' + (i === familia ? ' class="on"' : '') + '><kbd>' + (i + 1) + '</kbd>' + esc(n) + '</button>').join('') + '</div>';
  if (familia >= 0) {
    h += '<div class="cartas">' + FAMILIAS[familia][1].filter(id => !CI.EDIF[id].terreno || CI.EDIF[id].terreno === E.terreno).map(id => { const P = CI.EDIF[id], ab = E.abiertas.includes(id), img = minis && minis[id];
      return '<button type="button" class="carta' + (ab ? '' : ' cerrada') + (modo && modo.id === id ? ' on' : '') + '" data-pz="' + id + '"' + (ab ? '' : ' aria-disabled="true"') + '>' +
        (img ? '<img src="' + img + '" alt="">' : '<span class="sinimg">' + esc(P.nombre[0]) + '</span>') + '<b>' + esc(P.nombre) + '</b><small>' + (ab ? esc(costeTxt(coste(P))) : 'Se abre con ' + mil(P.desde) + ' vecinos') + '</small><em>' + esc(P.que) + '</em></button>'; }).join('') + '</div>';
  }
  if (tira._h !== h) { tira._h = h; tira.innerHTML = h; }
}
tira.addEventListener('click', e => {
  const f = e.target.closest('[data-f]'); if (f) { familia = familia === +f.dataset.f ? -1 : +f.dataset.f; salir(); pintaTira(); return; }
  const p = e.target.closest('[data-pz]'); if (!p) return;
  if (p.getAttribute('aria-disabled')) { aviso('Aún no: ' + CI.EDIF[p.dataset.pz].nombre.toLowerCase() + ' se abre con ' + mil(CI.EDIF[p.dataset.pz].desde) + ' vecinos.'); return; }
  empezar(p.dataset.pz);
});

/* ---------- colocar ---------- */
function empezar(id) {
  modo = { id }; ficha = null; tip.hidden = true; vista.calor(G.mapaCalor(cid(), id));
  const g = vista.sueloEn(innerWidth / 2, innerHeight / 2) || [Eh().foro.x, Eh().foro.z]; mover(g[0], g[1]);
  pintaTira(); pintaPanel();
}
function mover(x, z) {
  if (!modo) return; const n = G.notaSitio(cid(), modo.id, x, z); if (!n) return;
  Object.assign(modo, { x, z, vale: n.vale, nota: n.nota, razones: n.razones });
  vista.ponerFantasma({ id: modo.id, x, z, ang: n.ang || 0, color: n.vale ? CI.color(n.nota) : 'rojo', radio: n.vale ? n.radio : 0 });
  pintaPanel();
}
function colocarAqui(px, py) {
  if (!modo) return false; const g = vista.sueloEn(px, py); if (!g) return true; mover(g[0], g[1]);
  const r = G.colocar(cid(), modo.id, g[0], g[1]);
  if (!r.ok) { aviso(r.motivo, true); return true; }
  aviso(CI.EDIF[modo.id].nombre + ': obra en marcha.'); try { G.save(); } catch (e) { } salir(); pintaTira(); return true;
}
function salir() { modo = null; vista.ponerFantasma(null); vista.calor(null); pintaPanel(); }

/* ---------- elegir con clic ---------- */
function casaCerca(g, r = 12) { const E = Eh(); if (!E || !g) return null; let m = r, hit = null; for (const l of E.parcelas) { if (!l.casa || l.fuera) continue; const d = Math.hypot(l.x - g[0], l.z - g[1]); if (d < m) { m = d; hit = l; } } return hit; }
function elegir(ed, g) {
  if (modo) return;
  if (ed) ficha = { tipo: 'edif', id: ed.id };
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
  let h = '<h2>' + esc(s.nombre) + '</h2><div class="sub">Nivel ' + CI.ROMANOS[s.nivel] + ' · ' + s.vecinos + ' vecinos' + (bi ? ' · ' + esc(bi.nombre) : '') + '</div>';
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
  if (t && !s.sube && CI.EDIF[t]) { const ab = E.abiertas.includes(t);
    h += '<button type="button" class="btn" data-pon="' + t + '"' + (ab ? '' : ' disabled') + '>' + (ab ? 'Poner ' + esc(CI.EDIF[t].nombre.toLowerCase()) + ' cerca' : esc(CI.EDIF[t].nombre) + ': con ' + mil(CI.EDIF[t].desde) + ' vecinos') + '</button>'; }
  return h;
}
function trozoEdif(e) {
  const P = CI.EDIF[e.tipo]; if (!P) return '';
  let h = '<h2>' + esc(P.nombre) + '</h2><div class="sub">' + (e.obra ? 'En obra' : e.ruina ? 'En ruinas' : 'Mejora ' + (CI.ROMANOS[e.mejora || 0] || 'ninguna')) + '</div><p>' + esc(P.que) + '</p>';
  const n = CI.casasEnRadio(Eh(), e.tipo, e.x, e.z, e.mejora || 0); if (P.radio) h += '<div class="fila"><span>Casas a su alcance</span><b>' + n + '</b></div>';
  return h;
}
function trozoCiudad() {
  const E = Eh(); if (!E) return '<h2>Ciudad</h2><p>Esta ciudad aún no está fundada.</p>';
  const niv = [0, 0, 0, 0, 0]; for (const l of E.parcelas) if (l.casa && !l.casa.ruina && !l.fuera) niv[l.casa.nivel]++;
  let h = '<h2>' + esc(D.CITIES[cid()] ? D.CITIES[cid()].n : 'Tu ciudad') + '</h2><div class="sub">' + mil(CI.poblacion(E)) + ' vecinos · ' + CI.casas(E).length + ' casas</div>';
  h += '<div class="niveles">' + [1, 2, 3, 4].map(k => '<div><b>' + niv[k] + '</b><span>' + esc(CI.NOMBRE_CASA[k]) + '</span></div>').join('') + '</div>';
  const rs = (() => { try { return CI.riesgos(E) || []; } catch (e) { return []; } })();
  h += '<h3>Avisos</h3>' + (rs.length ? '<ul class="avisos">' + rs.slice(0, 4).map(r => '<li>' + esc(r.a) + '</li>').join('') + '</ul>' : '<p>Nada urgente.</p>');
  { let lujo = false; try { lujo = G.servicios(S().cities[cid()]).lujo; } catch (e) { }
    h += '<div class="fila"><span>Lujo de los ricos (vino, aceite, lana)</span><b>' + (lujo ? 'Servido: más ánimo y +25 % de impuesto' : 'Falta') + '</b></div>'; }
  { const c = S().cities[cid()], p = c && c.patio, q = CI.patios ? CI.patios(E) : null;
    if (q && (q.huerto + q.telar + q.horno + q.parados)) h += '<h3>Patios</h3><div class="fila"><span>Huertos · telares · hornos</span><b>' + q.huerto + ' · ' + q.telar + ' · ' + q.horno + '</b></div>' +
      (p ? '<div class="fila"><span>El mes pasado</span><b>' + (p.huerto ? '+' + p.huerto + ' verdura ' : '') + (p.tejen ? '+' + p.tejen * G.PATIO.lanaDen + ' denarios ' : '') + (p.pan ? 'pan: +' + G.panAnimo(c) + ' ánimo plebe' : '') + ((p.huerto || p.tejen || p.pan) ? '' : 'nada') + '</b></div>' : '') +
      (q.telar && !(G.bienes().lana >= 1) ? '<p class="aviso-p">Los telares no tienen lana: hace falta un pasto.</p>' : ''); }
  { const ri = G.rangoInfo && G.rangoInfo(cid()); if (ri) { h += '<h3>Rango · ' + esc(ri.rango.n) + '</h3>' + (ri.sig ? '<div class="fila"><span>Para ' + esc(ri.sig.n.toLowerCase()) + '</span><b>' + (ri.faltan.length ? esc(ri.faltan.join(' · ')) : 'listo: al cerrar el mes') + '</b></div>' : '<p>Es el rango más alto.</p>');
    if (!ri.dios || !ri.conTemplo) { h += '<h3>Dios patrón</h3>' + (ri.conTemplo ? '' : '<p class="ayuda">Elígelo antes de levantar el templo. El templo y las fiestas llenan su favor.</p>');
      if (!ri.conTemplo) h += '<div class="dioses">' + Object.keys(D.DIOSES).filter(k => !(D.DIOSES[k].sea && !D.CITIES[cid()].sea)).map(k => '<button type="button" class="btn dio' + (ri.dios === k ? ' sel' : '') + '" data-dios="' + k + '"><b>' + esc(D.DIOSES[k].n) + '</b><em>' + esc(D.FAVOR_DIOS.don[k] ? D.FAVOR_DIOS.don[k].d : '') + '</em></button>').join('') + '</div>'; }
    else { h += '<h3>Dios patrón · ' + esc(ri.diosN) + '</h3><div class="favor"><i style="width:' + Math.round(100 * ri.favor / ri.tope) + '%"></i><span>Favor ' + ri.favor + ' de ' + ri.tope + '</span></div>';
      h += '<button type="button" class="btn of" data-don="1"' + (ri.puedeDon ? '' : ' disabled') + '><b>Pedir: ' + esc(ri.don.n) + '</b><em>' + esc(ri.don.d) + ' · ' + ri.coste + ' de favor</em></button>' + (ri.marte ? '<p class="patio">El escudo de Marte guarda la ciudad.</p>' : ''); } } }
  h += '<h3>Barrios</h3><ul class="barrios">' + E.barrios.map((b, i) => { const n = CI.nivelBarrio(E, i); return '<li><b>' + esc(b.nombre) + ' · ' + CI.ROMANOS[b.nivel || 1] + '</b><span>' + (n.falta ? 'Falta ' + esc(n.falta) : 'Lo tiene todo') + '</span></li>'; }).join('') + '</ul>';
  h += '<p class="ayuda">Pasa el ratón por una casa para ver qué le falta. Clic para su ficha.</p>';
  return h;
}
function trozoColocar() {
  const P = CI.EDIF[modo.id], col = modo.vale ? CI.color(modo.nota) : 'rojo';
  return '<h2>' + esc(P.nombre) + '</h2><div class="sub">' + esc(costeTxt(coste(P))) + '</div><p class="sitio ' + col + '">' + (modo.vale ? { verde: 'Buen sitio', ocre: 'Sitio regular', rojo: 'Mal sitio' }[col] : 'Aquí no se puede') + '</p>' +
    '<ul class="razones">' + (modo.razones || []).slice(0, 5).map(r => '<li>' + esc(r) + '</li>').join('') + '</ul><p class="ayuda">Clic para levantarlo · Esc para cancelar</p>';
}
function pintaPanel() {
  let h; const E = Eh();
  if (modo) h = trozoColocar();
  else if (ficha && E && ficha.tipo === 'casa') { const l = E.parcelas.find(q => q.id === ficha.id); h = l && l.casa ? trozoCasa(l) : trozoCiudad(); }
  else if (ficha && E && ficha.tipo === 'edif') { const e = E.edificios.find(q => q.id === ficha.id); h = e ? trozoEdif(e) : trozoCiudad(); }
  else h = trozoCiudad();
  if (ficha) h = '<button type="button" class="volver" data-volver>← Toda la ciudad</button>' + h;
  if (panel._h !== h) { panel._h = h; panel.innerHTML = h; }
}
panel.addEventListener('click', e => {
  if (e.target.closest('[data-volver]')) { ficha = null; pintaPanel(); return; }
  const dz = e.target.closest('[data-dios]'); if (dz) { const ok = G.elegirDios(cid(), dz.dataset.dios); aviso(ok ? D.DIOSES[dz.dataset.dios].n + ' será el dios patrón.' : 'No se puede cambiar.', !ok); try { G.save(); } catch (er) { } panel._h = ''; pintaPanel(); return; }
  const dn = e.target.closest('[data-don]'); if (dn) { if (dn.disabled) return; const r = G.donDios(cid()); aviso(r.ok ? 'Concedido: ' + r.texto + '.' : r.motivo, !r.ok); try { G.save(); } catch (er) { } panel._h = ''; pintaPanel(); pintaBarra(); return; }
  const of = e.target.closest('[data-oficio]'); if (of) { if (of.disabled) return; const r = G.ponerOficio(cid(), +of.dataset.l, of.dataset.oficio); aviso(r.ok ? CI.OFICIOS[of.dataset.oficio].nombre + ' puesto en el patio.' : r.motivo, !r.ok); if (r.ok) { try { G.save(); } catch (er) { } } panel._h = ''; pintaPanel(); pintaBarra(); return; }
  const b = e.target.closest('[data-pon]'); if (!b || b.disabled) return;
  const l = ficha && Eh().parcelas.find(q => q.id === ficha.id); if (l) vista.mirar(l.x, l.z);
  familia = FAMILIAS.findIndex(f => f[1].includes(b.dataset.pon)); empezar(b.dataset.pon);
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
  tip.innerHTML = '<b>' + esc(s.nombre) + ' · nivel ' + CI.ROMANOS[s.nivel] + '</b>' + s.pasos.slice(1).map(q => '<span class="' + (q.ok ? 'si' : 'no') + '">' + (q.ok ? '✓ ' : '✗ ') + esc(q.pide) + '</span>').join('') +
    (s.humo ? '<span class="no">✗ humo del taller</span>' : '') + '<small>Clic: ver la casa</small>';
  tip.hidden = false; const r = root.getBoundingClientRect(); const tope = panel.getBoundingClientRect().left - r.left - (tip.offsetWidth || 260) - 12, x = e.clientX - r.left + 18; tip.style.left = (x > tope ? e.clientX - r.left - (tip.offsetWidth || 260) - 18 : x) + 'px'; tip.style.top = Math.max(84, e.clientY - r.top - 20) + 'px';
});
vista.cv.addEventListener('pointerleave', () => { tip.hidden = true; });

/* ---------- teclado ---------- */
const teclas = new Set();
addEventListener('keydown', e => {
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.key >= '1' && e.key <= String(FAMILIAS.length)) { const i = +e.key - 1; familia = familia === i ? -1 : i; salir(); pintaTira(); return; }
  if (e.key === 'Escape') { if (modo) salir(); else if (ficha) { ficha = null; pintaPanel(); } else { familia = -1; pintaTira(); } return; }
  if (e.code === 'Space') { e.preventDefault(); pasar(); return; }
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
function pasar() {
  const s = S(); if (modo) salir();
  if (s.over) { aviso('La partida ha terminado.', true); return; }
  if (pintaSuceso()) { marco.avisaSuceso(); return; }      /* primero se decide el suceso; el sello no se apaga */
  const ok = G.pasarEstacion(); try { G.save(); } catch (e) { }
  aviso(ok ? 'Pasa la estación: ' + G.estacion(S().t) + ' de ' + G.yearOf(S().t) + ' a. C.' : 'La estación no ha podido pasar entera: mira los avisos.', !ok);
  panel._h = ''; pintaPanel(); pintaTira();
}

/* ---------- sucesos por decidir (batalla, incendio): ventana del marco ---------- */
function pintaSuceso() {
  const s = S(), pb = s.pending && s.pending[0];
  if (pb) { let info = null; try { info = G.battleInfo(pb); } catch (e) { }
    const donde = info && D.CITIES[info.city] ? D.CITIES[info.city].n : 'el camino', ataque = pb.kind === 'attack';
    return marco.suceso({ titulo: ataque ? 'Batalla en ' + donde : 'Te atacan en ' + donde, texto: ataque ? 'Tu ejército ha llegado a ' + donde + '. Hay que librar la batalla.' : 'Un ejército enemigo llega a ' + donde + '.',
      nota: 'La batalla en directo se juega en la pantalla Batalla, que hace otro departamento. Aquí la libra tu legado con tu plan.',
      botones: [{ t: 'Que la libre el legado', pri: true, fn: () => { let r = null; try { r = G.resolverPendiente(); } catch (e) { console.error(e); } try { G.save(); } catch (e) { }
        const g = r && r.out && (r.out.win ?? r.out.gana); aviso(g === undefined ? 'Batalla librada: mira el diario.' : g ? 'Victoria en ' + donde + '.' : 'Derrota en ' + donde + '.', g === false); pintaSuceso(); } }] }); }
  const v = G.vivoInfo && G.vivoInfo();
  if (v) return marco.suceso({ titulo: 'Incendio en ' + v.nombre, texto: 'Arde un barrio. Con cubos y vecinos se salvan ' + v.plan.casas.length + ' casas.',
    nota: 'Cubos: ' + mil(v.plan.coste) + ' denarios.', botones: [{ t: 'Mandar los cubos', pri: true, off: !v.puede, fn: () => { const r = G.apagarFuego(v.cid); aviso(r && r.ok ? 'Fuego apagado: ' + (r.salvadas || 0) + ' casas salvadas, ' + (r.perdidas || 0) + ' perdidas.' : (r && r.motivo) || 'No se pudo.', !(r && r.ok)); try { G.save(); } catch (e) { } pintaSuceso(); } },
      { t: 'Dejar que arda', fn: () => { G.dejarArder(v.cid); try { G.save(); } catch (e) { } pintaSuceso(); } }] });
  const fi = G.fiesta && G.fiesta();
  if (fi) return marco.suceso({ titulo: fi.nombre + ' ya es ' + fi.rango.n, texto: 'La ciudad ha crecido y sube de rango. Su dios patrón gana un punto más de favor cada mes.' + (fi.sig ? ' Siguiente rango: ' + fi.sig.n + '.' : ' Es el rango más alto.'),
    nota: 'Una fiesta cuesta ' + mil(fi.coste) + ' denarios: +' + D.FAVOR_DIOS.fiesta + ' de favor del dios y el pueblo contento.',
    botones: [{ t: 'Celebrar la fiesta', pri: true, off: !fi.puede, fn: () => { const r = G.celebrar(true); aviso(r && r.ok ? '¡Fiesta en ' + fi.nombre + '!' : (r && r.motivo) || 'No se pudo.', !(r && r.ok)); try { G.save(); } catch (e) { } panel._h = ''; pintaSuceso(); } },
      { t: 'Sin fiesta', fn: () => { G.celebrar(false); try { G.save(); } catch (e) { } pintaSuceso(); } }] });
  return marco.suceso(null);
}

/* ---------- bucle ---------- */
let t0 = performance.now(), cuenta = 0;
function bucle(now) {
  const dt = Math.min(0.1, (now - t0) / 1000); t0 = now;
  moverCamara(dt);
  const s = S(); vista.update(s.cities[cid()], cid(), null, now / 1000);
  if (++cuenta % 15 === 0) { pintaBarra(); pintaTira(); pintaSuceso(); if (!modo && cuenta % 60 === 0) pintaPanel(); }
  requestAnimationFrame(bucle);
}
addEventListener('resize', () => vista.resize());
pintaBarra(); pintaTira(); pintaPanel();
requestAnimationFrame(bucle);
/* para las pruebas de navegador: abrir la ficha de una casa o pieza sin apuntar con el ratón */
window.ciudadPC = { ficha: (tipo, id) => { ficha = { tipo, id }; panel._h = ''; pintaPanel(); } };
