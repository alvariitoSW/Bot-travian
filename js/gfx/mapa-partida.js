/* AQVILA · AM4 — el mapa de la pestaña MAPA.
   En la campaña de Roma (y en las partidas que no son de polis) es el mapa de siempre (map3d.js), sin un solo cambio:
   esta caja le pasa todo lo que el juego le pide.
   En una partida de polis es el mapa vivo de Grecia (mapa-grecia*.js): las 8 polis, la tuya marcada, sus comarcas y recursos,
   y encima lo de la partida: tocar tu polis abre su hoja del juego, se entra en ella como en Roma, y se pintan las marchas y rutas.
   Lo del mapa romano que no cabe en el 800 a.C. (ciudades de Italia, calzadas, colonias, el Faro, el minimapa de Italia) no sale.
   Las ciudades rivales de la partida de polis siguen siendo, en la lógica, las de Italia: no se pintan; sus marchas llegan
   «de poniente» (por el mar Jonio). Si un día son polis griegas con el mismo id que en mapa-grecia-datos.js, salen en su sitio.
   MAPAS-1 (11/12, «un mundo, cinco escalas»): en la campaña de Roma, Grecia es una zona de detalle del mismo mundo. Al acercarte a
   Grecia en el mapa grande entras sin corte en el mapa vivo de Grecia, en el mismo sitio y a la misma escala; al alejarte de Grecia
   (o con «Mediterráneo») vuelves al mapa grande. Las ciudades de la campaña que caen en Grecia (Corinthus, Pella, Ambracia) se ven
   y se tocan allí, y las marchas se pintan en su sitio real.
   Uso (pase a js/ui.js): new MapaPartida(caja, opciones) en lugar de new MapView3D(caja, opciones). */
import { MapView3D } from './map3d.js';
import { THREE } from './models.js';
import { POLIS, X, Z, LON, LAT, dentro, REGION, BASE, cargarRegion, usarRegionYa } from './mapa-region.js';   // MAPAS-4: la región que está a la vista
import { MARCO as MARCO_GR } from './mapa-grecia-datos.js';
import { MARCO as MARCO_IT } from './mapa-italia-datos.js';

const PONIENTE = { lon: 20.15, lat: 37.95 };   // donde aparecen las marchas que vienen de fuera del mapa (mar Jonio, frente a Zacinto)
const CERCA = 0.42, ABRE = 12;                  // anchos en decenas de km (en un móvil de 390 px): de cerca de la polis, y al centrar en ella
const SIN_EL = Math.sin(1.15);
/* MAPAS-1: la zona de detalle de Grecia dentro del mapa grande. El mapa de Grecia abarca como mucho ~790 km de ancho en pantalla
   apaisada (ordenador) y ~540 km en vertical (móvil). Se entra al bajar del 80 % de eso con el centro en su zona (REGIONES); al salir, el mapa grande
   queda al 115 % (así no vuelve a entrar solo). 1 unidad del mapa grande = 0,2° de longitud ≈ 17,5 km aquí. */
const KM_UD = 17.5, ENTRA = 0.8, SALE = 1.15, PREVIO = 1.6;
/* MAPAS-4: las zonas de detalle del mundo. Cada una con su marco (el de sus datos), dónde tiene que estar el centro de la vista para
   entrar y sus alias (ciudad del mapa vivo → ciudad de la campaña de Roma en el mismo sitio). Italia entra igual que Grecia. */
const REGIONES = [
  { id: 'grecia', marco: MARCO_GR, zona: { lon0: 20.2, lon1: 27.2, lat0: 35.6, lat1: 40.6 }, alias: { corinto: 'corinthus' } },
  { id: 'italia', marco: MARCO_IT, zona: { lon0: 8.3, lon1: 18.2, lat0: 37.0, lat1: 46.0 }, alias: {} }
];
const regionDe = id => REGIONES.find(r => r.id === id) || REGIONES[0];
const EL_LEJOS = 1.2;   // inclinación de la cámara de lejos (mapa-grecia.js): lo que encoge el norte-sur en pantalla
/* ancho máximo (km) que abarca el mapa vivo de una región en esta pantalla (Grecia: ~790 en el ordenador, ~540 en el móvil) */
const kmRegion = (host, r) => { const M = r.marco, w = host.clientWidth || 390, h = host.clientHeight || 844, an = (M.x1 - M.x0) * M.kx, fo = (M.y1 - M.y0) * M.kz;
  return Math.min(an, fo * 1.8 * Math.sin(EL_LEJOS) / h * w) * 10; };
const ALIAS_DE = () => regionDe(REGION).alias;                  // inclinación de la cámara de lejos (mapa-grecia.js: EL_LEJOS 1,2): lo que encoge el norte-sur en pantalla
const CSS = `
.mpg{position:absolute;inset:0;z-index:3;background:#1b2530}
.mpg .mg-polis.mia{background:#fbe7a8;border:2px solid #7a2b20;box-shadow:0 0 0 2px #e3b341,0 2px 6px #000a;font-size:14.5px}
.mpg .mg-polis.mia small{font:bold 10px Georgia,serif;letter-spacing:.4px;color:#fbeed0;background:#7a2b20;border-radius:3px;padding:1px 4px;margin-left:2px}
.mpg .mg-polis.sel{outline:3px solid #fff;outline-offset:1px}
.mpg-trazos{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.mpg-trazos path{fill:none;stroke-width:2.5;stroke-linecap:round;stroke-dasharray:7 6;filter:drop-shadow(0 1px 1px #000a)}
.mpg-ej{position:absolute;left:0;top:0;display:flex;align-items:center;gap:4px;padding:2px 7px 2px 3px;border-radius:12px;background:#1c1610e6;color:#f6ecd0;font:bold 12px Georgia,serif;white-space:nowrap;pointer-events:none;box-shadow:0 1px 4px #000a;will-change:transform}
.mpg-ej b{width:18px;height:18px;border-radius:50%;background:var(--c);border:1.5px solid #f6ecd0;display:grid;place-items:center;font-size:11px}
.mpg-ej.foe{background:#5a1610e6}
.mpg-ciu{position:absolute;left:0;top:0;display:flex;align-items:center;gap:5px;padding:3px 9px 3px 4px;border-radius:4px;background:#f4e8c8;color:#2a2119;border:1.5px solid #3a2416;font:bold 13.5px Georgia,serif;white-space:nowrap;pointer-events:auto;cursor:pointer;box-shadow:0 2px 5px #0008;will-change:transform}
.mpg-ciu b{width:12px;height:12px;border-radius:50%;background:var(--c);border:1.5px solid #3a2416}
.mpg-ciu.sel{outline:3px solid #fff;outline-offset:1px}
.mpg .mg-polis.mpg-fuera{opacity:.82}
.mpg-error{position:absolute;inset:0;display:grid;place-items:center;padding:24px;text-align:center;color:#f1e3c0;background:#1c1610;font:15px Georgia,serif}
`;

export class MapaPartida {
  constructor(host, opts) {
    this.host = host; this.opts = opts || {};
    this.roma = new MapView3D(host, this.opts);   // si no hay WebGL lanza, igual que antes (ui.js ya lo recoge)
    this.gr = null;                               // el mapa de Grecia, mientras la partida sea de polis
    this.listas = {}; this.sinGreciaHasta = 0;    // MAPAS-4: regiones con su arte ya bajado
    /* todo lo que esta caja no sabe (UI.map.c, .clamp, .cities… en la campaña) va al mapa que esté a la vista */
    return new Proxy(this, {
      get: (t, k) => { if (k in t) return t[k]; const a = t._vivo || t.roma, v = a[k]; return typeof v === 'function' ? v.bind(a) : v; },
      set: (t, k, v) => { if (k in t) t[k] = v; else (t._vivo || t.roma)[k] = v; return true; }
    });
  }
  /* ¿la partida abierta es de polis? (G y D son globales en el navegador) */
  /* MAPAS-4: el mapa de cerca que ya está a la vista (mientras se monta, manda el grande) */
  get _vivo() { const g = this.gr; return g && (g.mapa || !g.campana) ? g : null; }
  get polis() { const G = globalThis.Game; try { return G && G.polis ? G.polis() : null; } catch (e) { return null; } }

  update(state, sel) {
    const p = this.polis;
    if (!p) {
      if (this.gr && !this.gr.campana) this._quitarGrecia();
      if (this.gr) { this.gr.update(state, sel); if (!this.gr.mapa) this.roma.update(state, sel); return; }   // MAPAS-4: mientras se monta, se ve el grande
      const r = this.roma.update(state, sel); this._quizaGrecia(); return r;
    }
    if (this.gr && this.gr.campana) this._quitarGrecia();
    if (!this.gr || this.gr.polisId !== p) { this._quitarGrecia(); if (this.roma.miniOn) this.roma.minimapa(false); this.gr = new Grecia(this.host, this.opts, p); }
    this.gr.update(state, sel);
  }
  _quitarGrecia() { if (this.gr) { this.gr.destruir(); this.gr = null; } }
  /* MAPAS-1: ancho que se ve en el mapa grande (km) y su centro (lon, lat) */
  _vistaRoma() { const R = this.roma, c = R.c, medio = c.dist * Math.tan(R.cam.fov * Math.PI / 360) * R.cam.aspect; return { lon: c.x / 5 - 7, lat: 47 - c.z / 6.4, km: 2 * medio * KM_UD }; }
  _quizaGrecia() {
    const R = this.roma; if (!R.c || !R.cam || (R.esc && R.esc.entrando) || performance.now() < (this.sinGreciaHasta || 0)) return;
    const v = this._vistaRoma(), Z0 = r => v.lon >= r.zona.lon0 && v.lon <= r.zona.lon1 && v.lat >= r.zona.lat0 && v.lat <= r.zona.lat1;
    const reg = REGIONES.find(Z0); if (!reg) return;
    const km = kmRegion(this.host, reg);
    if (v.km < PREVIO * ENTRA * km) this._previo(reg.id);   // MAPAS-4: ya cerca, se baja su arte sin que se vea (al entrar no hay espera)
    if (v.km > ENTRA * km || !this.listas[reg.id]) return;
    this.gr = new Grecia(this.host, this.opts, null, { lon: v.lon, lat: v.lat, a: v.km / 10 / (this.host.clientWidth || 390) * 390 }, () => this._salirGrecia(), reg.id);
    this.gr.roma = R; this._miniGancho();
  }
  /* MAPAS-4: carga por adelantado los datos y el arte de una región (una vez). Mientras, el mapa grande sigue a la vista. */
  _previo(id) {
    const L = this.listas; if (L[id] !== undefined) return; L[id] = false;
    const base = new URL('../../assets/mapa-' + id + '/', import.meta.url).href;
    Promise.all([import('./mapa-grecia-pantalla.js'), cargarRegion(id), ...['alturas.png', 'suelo-a.webp', 'suelo-b.webp', 'mascaras-a.webp', 'mascaras-b.webp'].map(f => fetch(base + f).then(r => r.blob()))])
      .then(() => { L[id] = true; }).catch(e => { console.warn('No se pudo preparar el mapa de ' + id, e); L[id] = true; });
  }
  /* tocar el minimapa con Grecia de cerca: primero se sale al mapa grande y luego se va allí, como siempre */
  _miniGancho() { const mm = this.roma.mm; if (!mm || mm.enGrecia) return; const ir = mm.o.alTocar; mm.enGrecia = true; mm.o.alTocar = (x, z) => { if (this.gr && this.gr.campana) this._salirGrecia(); ir(x, z); }; }
  _salirGrecia() {
    const g = this.gr; if (!g || !g.campana || g.saliendo) return; g.saliendo = true;
    const R = this.roma, V = g.mapa && g.mapa.V;
    if (V && R.c) { const lon = LON(V.x), lat = LAT(V.z), medio = SALE * kmRegion(this.host, regionDe(g.region)) / KM_UD / 2; R.c.x = (lon + 7) * 5; R.c.z = (47 - lat) * 6.4; R.c.dist = medio / (Math.tan(R.cam.fov * Math.PI / 360) * R.cam.aspect); R.clamp(); }
    this.sinGreciaHasta = performance.now() + 900; this._quitarGrecia();
  }

  /* lo que ui.js pide al mapa */
  get cities() { return this._vivo ? {} : this.roma.cities; }
  get esc() { return this._vivo ? this.gr.esc : this.roma.esc; }
  /* MAPAS-3: el minimapa es uno solo, el del mundo (js/gfx/mapa-mini.js). En la campaña sigue abierto con Grecia de cerca y marca lo que
     ve el mapa de Grecia; en la partida de polis aún no hay (su mundo empieza y acaba en Grecia) */
  get miniOn() { return this.gr && !this.gr.campana ? false : this.roma.miniOn; }
  minimapa(on) { return this.gr && !this.gr.campana ? false : this.roma.minimapa(on); }
  center(id) { if (this.gr && this.gr.campana && !this.gr._lugarEn(id)) this._salirGrecia(); return this.gr ? this.gr.center(id) : this.roma.center(id); }
  encuadre() { if (this.gr && this.gr.campana) this._salirGrecia(); return this.gr ? this.gr.encuadre() : this.roma.encuadre(); }
  entrarCiudad(id) { return this.gr ? this.gr.entrarCiudad(id) : this.roma.entrarCiudad(id); }
  restaurar() { return this.gr ? this.gr.restaurar() : this.roma.restaurar(); }
  zoom(f) { const g = this.gr; if (g && g.campana && f < 1 && g.mapa && g.mapa._upxMax && g.mapa.V.upx >= g.mapa._upxMax * 0.995) return this._salirGrecia(); return g ? g.zoom(f) : this.roma.zoom(f); }
  resize() { this.roma.resize(); if (this.gr) this.gr.resize(); }
}

/* ---------- el mapa vivo de Grecia dentro de la partida ---------- */
class Grecia {
  constructor(host, opts, polisId, ini, salir, region) {
    this.region = region || 'grecia'; usarRegionYa(this.region);   // MAPAS-4: la partida de polis es siempre Grecia
    this.host = host; this.opts = opts; this.polisId = polisId; this.p = POLIS.find(q => q.id === polisId);
    this.campana = !polisId; this.ciu = new Map();   // MAPAS-1: Grecia como zona de detalle de la campaña de Roma (sin «tu polis»)
    this.esc = { entrando: false }; this.state = null; this.sel = null; this.ultUpdate = performance.now(); this.vuelta = null;
    if (!document.getElementById('mpg-css')) { const s = document.createElement('style'); s.id = 'mpg-css'; s.textContent = CSS; document.head.appendChild(s); }
    this.caja = document.createElement('div'); this.caja.className = 'mpg'; host.appendChild(this.caja);
    if (this.campana) { this.caja.style.opacity = '0'; this.caja.style.pointerEvents = 'none'; }   // MAPAS-4: sin corte: el mapa grande sigue a la vista hasta que el vivo está pintado, y luego se funden
    this.margen = [56, 8, 150, 8]; this.marcas = new Map(); this.rutas = new Map(); this.pend = [];
    const vista = ini || (this.p ? { lon: this.p.lon, lat: this.p.lat, a: this._abre() } : 'corazon');
    import('./mapa-grecia-pantalla.js').then(m => m.montarMapaGrecia(this.caja, {
      enPartida: true, region: this.region, vista, margen: this.margen, huecosExtra: r0 => this._huecosJuego(r0),
      alSalir: salir, onVolver: salir, volverTxt: 'Mediterráneo',
      alTocarPolis: q => this._tocarPolis(q), alToque: () => { if (this.opts.onSelect) this.opts.onSelect(null); }, alCuadro: m => this._cuadro(m)
    })).then(P => {
      if (this.muerto) { P.cerrar(); return; }
      this.P = P; this.mapa = P.mapa; this._medir(); this._marcarMia(); if (!this.campana) this._encajar(0);
      this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.svg.setAttribute('class', 'mpg-trazos'); this.mapa.host.insertBefore(this.svg, this.mapa.rot);
      for (const f of this.pend.splice(0)) f();
      if (this.campana) requestAnimationFrame(() => requestAnimationFrame(() => { if (this.muerto) return; this.caja.style.transition = 'opacity .35s'; this.caja.style.opacity = '1'; this.caja.style.pointerEvents = ''; }));
    }).catch(err => { console.error('No se pudo abrir el mapa de Grecia', err); if (!this.muerto) this.caja.innerHTML = '<div class="mpg-error">No se pudo desplegar el mapa de cerca en este dispositivo. Puedes jugar desde las pestañas Ciudad y Tropas.</div>'; });
  }
  destruir() { this.muerto = true; if (this.P) this.P.cerrar(); this.caja.remove(); }
  /* PN3c (decisión del usuario, 25/11, «A»): al abrir, las 8 polis de golpe, en vertical y en horizontal, en el hueco libre entre los botones */
  _abre() { const w = this.host.clientWidth || 390, h = this.host.clientHeight || 844; return h > w ? 52 : 30; }   // primer cuadro, antes de medir; luego _encajar
  _encajar(ms) {
    const w = this.host.clientWidth || 390, h = this.host.clientHeight || 844, M = this.margen, xs = POLIS.map(p => X(p.lon)), zs = POLIS.map(p => Z(p.lat));
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    const libW = Math.max(120, w - M[1] - M[3] - 150), libH = Math.max(120, h - M[0] - M[2] - 96);   // sitio para los nombres (a los lados y arriba)
    const upx = Math.max((x1 - x0) / libW, (z1 - z0) * SIN_EL / libH), ox = (M[3] - M[1]) / 2, oy = (M[0] - M[2]) / 2;
    this.mapa.irA((x0 + x1) / 2 - ox * upx, (z0 + z1) / 2 - oy * upx / SIN_EL, upx, ms);
  }
  _luego(f) { if (this.mapa) f(); else this.pend.push(f); }

  /* sitio libre entre la barra de arriba, «Marchas», los botones de zoom del juego, «Pasar estación» y las pestañas */
  _medir() {
    const r0 = this.host.getBoundingClientRect(), vis = id => { const e = document.getElementById(id); if (!e || e.hidden) return null; const r = e.getBoundingClientRect(); return r.width && r.height ? r : null; };
    let arriba = 8, abajo = 8, izq = 8; for (const id of ['top', 'bmarchas']) { const r = vis(id); if (r && r.top < r0.top + r0.height / 2) arriba = Math.max(arriba, r.bottom - r0.top + 6); }
    for (const id of ['turno', 'tabs3']) { const r = vis(id); if (!r) continue; if (r.height > r0.height * 0.6) izq = Math.max(izq, r.right - r0.left + 6);   // en horizontal, las pestañas van en columna a la izquierda
      else if (r.bottom > r0.top + r0.height / 2) abajo = Math.max(abajo, r0.bottom - r.top + 6); }
    this.margen[0] = arriba; this.margen[2] = abajo + 54; this.margen[3] = izq;   // los rótulos no se meten bajo los botones del mapa (Recursos, regla)
    for (const [k, v] of [['arriba', arriba], ['abajo', abajo], ['izq', izq]]) this.caja.style.setProperty('--mgp-' + k, Math.round(v) + 'px');
    if (this.P) this.P.rehacerHuecos();
  }
  _huecosJuego(r0) { const o = []; for (const id of ['zoom', 'bmarchas', 'top', 'turno']) { const e = document.getElementById(id); if (!e || e.hidden) continue; const r = e.getBoundingClientRect(); if (r.width && r.height) o.push([r.left - r0.left - 4, r.top - r0.top - 4, r.right - r0.left + 4, r.bottom - r0.top + 4]); } return o; }
  resize() { if (this.mapa) this._medir(); }

  /* la tuya, marcada: fondo dorado, borde rojo y «tu polis» */
  _marcarMia() {
    const e = this.mapa.etq.find(q => q.polis && q.polis.id === this.polisId); if (!e) return;
    e.d.classList.add('mia'); if (!e.d.querySelector('small')) e.d.insertAdjacentHTML('beforeend', '<small>tu polis</small>'); e.w = 0; this.etqMia = e;
    e.pri = 0; this.mapa.etq.sort((a, b) => a.pri - b.pri);   // la tuya se rotula antes que ninguna: nunca la tapa una vecina
  }
  /* id de la partida → polis del mapa: la tuya es «roma» por dentro; las demás, si algún día están en la partida con su id */
  _polisDe(id) { if (id === 'roma' && !this.campana) return this.p; const A = ALIAS_DE(); return POLIS.find(q => q.id === id || A[q.id] === id) || null; }
  _idDe(p) { if (p.id === this.polisId) return 'roma'; const id = this.campana && ALIAS_DE()[p.id] || p.id; return this.state && this.state.cities[id] ? id : null; }
  /* en la campaña, cualquier ciudad del juego tiene su sitio real (lon, lat), aunque caiga fuera del mapa de Grecia */
  _lugar(id) { const p = id && this._polisDe(id); if (p) return [X(p.lon), Z(p.lat)]; const c = this.campana && id && globalThis.DATA && globalThis.DATA.CITIES[id]; return c ? [X(c.lon), Z(c.lat)] : null; }
  _lugarEn(id) { const c = id && globalThis.DATA && globalThis.DATA.CITIES[id]; return !!(this._polisDe(id) || (c && dentro(c.lon, c.lat))); }
  _tocarPolis(p) {
    const id = this._idDe(p); if (!id) { if (this.opts.onSelect) this.opts.onSelect(null); return false; }   // polis que no está en la partida: su ficha de comarca y recursos
    if (this.opts.onSelect) this.opts.onSelect(id); return true;   // la tuya: la hoja del juego (y otro toque entra, como en Roma)
  }

  update(state, sel) {
    this.state = state; this.ultUpdate = performance.now();
    if (sel !== this.sel) { this.sel = sel; for (const e of (this.mapa ? this.mapa.etq : [])) if (e.polis) e.d.classList.toggle('sel', !!sel && this._idDe(e.polis) === sel); }
    if (this.caja.hidden) this.caja.hidden = false;
    if (this.mapa && !this.mapa._raf && !this.muerto) { this._medir(); this.mapa.pausa(false); }   // vuelve a la pestaña MAPA
  }
  /* cada cuadro del mapa de Grecia: si el juego dejó de pedir el mapa (otra pestaña), se para; si no, marchas y rutas */
  _cuadro(m) {
    if (performance.now() - this.ultUpdate > 700) { m.pausa(true); this.caja.hidden = true; return; }   // otra pestaña: ni se pinta ni se ven sus botones
    const st = this.state; if (!st || !this.svg) return;
    const w = m.host.clientWidth, h = m.host.clientHeight, v = m._v3, ky = m.com.uKy.value;
    const aPx = q => { const lon = LON(q[0]), lat = LAT(q[1]); v.set(q[0], dentro(lon, lat) ? Math.max(0, m.rel.altura(q[0], q[1])) * ky : 0, q[1]).project(m.cam); return v.z > 1 ? null : [(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h]; };
    const fuera = [X(PONIENTE.lon), Z(PONIENTE.lat)], D = globalThis.DATA, G = globalThis.Game; let d = '';
    const trazos = [], vistas = new Set(), r0 = m.host.getBoundingClientRect(), ocupado = [];
    for (const e of m.etq) if (e.polis && e.visto) { const r = e.d.getBoundingClientRect(); ocupado.push([r.left - r0.left, r.top - r0.top, r.right - r0.left, r.bottom - r0.top]); }   // las píldoras de las marchas no tapan los nombres de las polis
    const libre = (x, y, an, al) => { for (let i = 0; i < 14; i++) { const yy = y + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (al + 3), c = [x, yy, x + an, yy + al]; if (yy > this.margen[0] && yy + al < h - this.margen[2] && !ocupado.some(o => c[0] < o[2] && c[2] > o[0] && c[1] < o[3] && c[3] > o[1])) { ocupado.push(c); return yy; } } ocupado.push([x, y, x + an, y + al]); return y; };
    if (this.campana) this._ciudades(st, aPx, w, h, ocupado);   // MAPAS-1: las ciudades de la campaña que caen en Grecia
    if (this.campana && this.roma && this.roma.miniOn && performance.now() - (this.miniT || 0) > 250) { this.miniT = performance.now(); this.roma.miniPinta(st, this._encuadre(m)); }   // MAPAS-3
    for (const r of (st.rutas || [])) {   // rutas de comercio: línea dorada
      if (this.campana && !(this._lugar(r.a) && this._lugar(r.b))) continue;
      const a = this._lugar(r.a) || fuera, b = this._lugar(r.b) || fuera; if (a === fuera && b === fuera) continue;
      const pa = aPx(a), pb = aPx(b); if (pa && pb) trazos.push(['#e3b341', pa, pb]);
    }
    for (const mc of (st.marches || [])) {
      if (mc.colonos && !this.campana) continue;   // las colonias de Italia no son de la partida de polis
      if (this.campana && !(this._lugar(mc.from) && this._lugar(mc.to))) continue;
      const a = this._lugar(mc.from) || fuera, b = this._lugar(mc.to) || fuera; if (a === fuera && b === fuera) continue;
      const f = Math.max(0, Math.min(1, (st.t - mc.t0) / Math.max(1e-6, mc.t1 - mc.t0))), q = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      const mio = mc.owner === 'roma', col = (D && D.FACTIONS[mc.owner] && D.FACTIONS[mc.owner].col) || '#888';
      const pa = aPx(a), pb = aPx(b), pq = aPx(q); if (pa && pb) trazos.push([mio ? '#f6ecd0' : '#d24a3a', pa, pb]);
      vistas.add(mc.id); let el = this.marcas.get(mc.id);
      if (!el) { el = document.createElement('div'); el.className = 'mpg-ej ' + (mio ? 'mine' : 'foe'); el.style.setProperty('--c', col); this.mapa.rot.appendChild(el); this.marcas.set(mc.id, el); }
      const hombres = G && G.men ? G.men(mc.units || {}) : 0, n = hombres ? hombres.toLocaleString('es-ES') : '', txt = mio ? (b === fuera ? n + ' → poniente' : n) : (a === fuera ? 'De poniente · ' : b === fuera ? 'Hacia poniente · ' : '') + n;
      if (el.dataset.t !== txt) { el.dataset.t = txt; el.innerHTML = '<b>⚔</b>' + txt; el._w = 0; }
      if (!pq || pq[0] < -40 || pq[0] > w + 40 || pq[1] < -40 || pq[1] > h + 40) el.style.display = 'none';
      else { el.style.display = ''; if (!el._w) { el._w = el.offsetWidth; el._h = el.offsetHeight; }
        const x = Math.max(this.margen[3], Math.min(w - el._w - 8, pq[0] - el._w / 2)), y = libre(x, Math.max(this.margen[0], Math.min(h - this.margen[2] - el._h, pq[1] - el._h - 6)), el._w, el._h);   // dentro de la pantalla y sin pisar nada
        el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'; }
    }
    for (const [id, el] of this.marcas) if (!vistas.has(id)) { el.remove(); this.marcas.delete(id); }
    for (const [c, a, b] of trazos) d += '<path stroke="' + c + '" d="M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + '"/>';
    if (d !== this.svgD) { this.svgD = d; this.svg.innerHTML = d; }
  }

  /* MAPAS-3: lo que ve el mapa de Grecia, en unidades del mapa grande (para el minimapa común): las cuatro esquinas sobre el suelo */
  _encuadre(m) {
    const cam = m.cam, o = new THREE.Vector3(), d = new THREE.Vector3(), out = [], lim = 3 * m.V.upx * (m.host.clientWidth || 390);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      o.setFromMatrixPosition(cam.matrixWorld); d.set(a, b, 0.5).unproject(cam).sub(o).normalize();
      const k = d.y < -1e-3 ? Math.min(-o.y / d.y, lim) : lim, x = o.x + d.x * k, z = o.z + d.z * k;
      out.push([(LON(x) + 7) * 5, (47 - LAT(z)) * 6.4]);
    }
    return out;
  }

  /* MAPAS-1: rótulo tocable de cada ciudad de la campaña en Grecia que no tiene ya su polis en el mapa vivo (Pella, Ambracia) */
  _ciudades(st, aPx, w, h, ocupado) {
    const D = globalThis.DATA; if (!D) return; const vistas = new Set();
    for (const id in st.cities) {
      const c = D.CITIES[id]; if (!c || !dentro(c.lon, c.lat) || POLIS.some(q => ALIAS_DE()[q.id] === id || q.id === id)) continue;
      vistas.add(id); let el = this.ciu.get(id);
      if (!el) { el = document.createElement('div'); el.className = 'mpg-ciu'; el.innerHTML = '<b></b><span></span>'; el.lastChild.textContent = c.n; el.addEventListener('click', ev => { ev.stopPropagation(); if (this.opts.onSelect) this.opts.onSelect(id); }); this.mapa.rot.appendChild(el); this.ciu.set(id, el); }
      const own = st.cities[id].owner, col = (D.FACTIONS[own] && D.FACTIONS[own].col) || '#888'; if (el.dataset.c !== col) { el.dataset.c = col; el.style.setProperty('--c', col); }
      el.classList.toggle('sel', this.sel === id);
      const p = aPx([X(c.lon), Z(c.lat)]); if (!p || p[0] < -60 || p[0] > w + 60 || p[1] < -30 || p[1] > h + 30) { el.style.display = 'none'; continue; }
      el.style.display = ''; if (!el._w) { el._w = el.offsetWidth; el._h = el.offsetHeight; }
      const x = Math.round(p[0] - el._w / 2), y = Math.round(p[1] - el._h - 4); ocupado.push([x, y, x + el._w, y + el._h]); el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    }
    for (const [id, el] of this.ciu) if (!vistas.has(id)) { el.remove(); this.ciu.delete(id); }
    /* MAPAS-6, una época por partida: en el 280 a.C. de la campaña, el punto de cada polis lleva el color del bando que la tiene
       (Corinto, de Macedonia); las que no están en la campaña van en gris, como lugares de la carta y no rivales */
    for (const e of this.mapa.etq) { if (!e.polis) continue; const id = this._idDe(e.polis), s = id && st.cities[id], col = s ? ((D.FACTIONS[s.owner] && D.FACTIONS[s.owner].col) || '#888') : '#9a9488';
      if (e.d.dataset.c !== col) { e.d.dataset.c = col; const pt = e.d.querySelector('b'); if (pt) pt.style.setProperty('--c', col); e.d.classList.toggle('mpg-fuera', !s); } }
  }

  /* lo que pide ui.js, en el mapa de Grecia */
  center(id) { const l = this._lugar(id) || this._lugar('roma'); if (l) this._luego(() => this.mapa.irA(l[0], l[1], Math.min(this.mapa.V.upx, ABRE / 390), 700)); }
  encuadre() { this._luego(() => this._encajar(0)); }
  zoom(f) { this._luego(() => { const V = this.mapa.V; this.mapa.irA(V.x, V.z, V.upx / f, 300); }); }
  /* como en Roma: la cámara baja hasta la polis y se abre la ciudad; al volver, el mapa queda como estaba */
  entrarCiudad(id) {
    const l = this._lugar(id); if (!l || !this.mapa || this.esc.entrando || !this.opts.onEntrar) return;
    const V = this.mapa.V; this.vuelta = { x: V.x, z: V.z, upx: V.upx }; this.esc.entrando = true;
    this.mapa.irA(l[0], l[1], CERCA / 390, 1100);
    setTimeout(() => { if (this.muerto || !this.esc.entrando) return; this.esc.entrando = false; this.opts.onEntrar(id); }, 1150);
  }
  restaurar() { this.esc.entrando = false; const v = this.vuelta; this.vuelta = null; if (v && this.mapa) this.mapa.irA(v.x, v.z, v.upx, 0); }
}
