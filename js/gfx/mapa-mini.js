/* AQVILA · MAPAS-3 — el minimapa común (11/12, «un mundo, cinco escalas»): la misma pieza para el mapa de campaña, Grecia de cerca
   y, cuando el hilo de batallas lo quiera, el campo de batalla. Solo dibuja en un lienzo 2D: no sabe nada del juego ni de three.js.
   Quien lo usa le da el fondo (un lienzo ya pintado), el marco del mundo en sus propias unidades y, en cada repintado, lo que hay encima.
   Uso:
     const mm = new MiniMapa(host, { titulo: 'Mare Nostrum', pista: 'Pincha para ir', fondo: () => lienzo, mundo: [x0, z0, ancho, alto],
                                     alTocar: (x, z) => …, alCerrar: () => … });
     mm.abrir(true);  mm.pinta({ titulo, recuadros: [{ x0, z0, x1, z1 }], puntos: [{ x, z, col, mia }], encuadre: [[x, z] ×4] });
   Lleva su hoja de estilos; si la página ya tiene la de .mmini (css/style.css), manda la de la página. */
const CSS = `
.mmini{position:absolute;left:8px;bottom:calc(100px + env(safe-area-inset-bottom));z-index:4;width:212px;padding:4px 6px 5px;border-radius:8px;background:#1c1206ee;border:1px solid #c9a24f;box-shadow:0 2px 8px #000a}
.mmini[hidden]{display:none}
.mmini-c{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:3px}
.mmini-c b{font:700 12px Georgia,serif;letter-spacing:.06em;text-transform:uppercase;color:#f6d77e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mmini-c button{min-height:32px;padding:0 10px;border-radius:6px;border:1px solid #c9a24f;background:#1c1206;color:#f4e6bd;font:600 13px Georgia,serif}
.mmini canvas{display:block;width:200px;height:128px;border-radius:3px;border:1px solid #8a6034;cursor:pointer}
.mmini small{display:block;margin-top:2px;font-size:11px;color:#d8c79a;text-align:center}`;

export class MiniMapa {
  constructor(host, o) {
    this.o = o || {}; this.on = false;
    if (!document.getElementById('mmini-css')) { const s = document.createElement('style'); s.id = 'mmini-css'; s.textContent = CSS; document.head.prepend(s); }   // delante: la hoja del juego, si la hay, manda
    const m = this.el = document.createElement('div'); m.className = 'mmini'; m.hidden = true;
    m.innerHTML = '<div class="mmini-c"><b></b><button type="button" data-cerrar>Cerrar</button></div><canvas></canvas><small></small>';
    m.querySelector('b').textContent = this.o.titulo || ''; m.querySelector('small').textContent = this.o.pista || 'Toca para ir';
    host.appendChild(m); this.cv = m.querySelector('canvas');
    for (const t of ['pointerdown', 'pointermove', 'click', 'wheel']) m.addEventListener(t, ev => ev.stopPropagation(), { passive: true });
    m.querySelector('[data-cerrar]').addEventListener('click', () => { this.abrir(false); if (this.o.alCerrar) this.o.alCerrar(); });
    /* MAPAS-7: pinchar lleva ahí; con el botón pulsado, la vista sigue al ratón */
    const ir = ev => { const r = this.cv.getBoundingClientRect(), [x0, z0, an, al] = this.o.mundo; if (!r.width || !this.o.alTocar) return;
      const f = (v, a, b) => Math.max(0, Math.min(1, (v - a) / b)); this.o.alTocar(x0 + f(ev.clientX, r.left, r.width) * an, z0 + f(ev.clientY, r.top, r.height) * al); };
    let cogido = false, ult = 0;
    this.cv.addEventListener('pointerdown', ev => { if (ev.button) return; cogido = true; ult = performance.now(); try { this.cv.setPointerCapture(ev.pointerId); } catch (e) {} ir(ev); });
    this.cv.addEventListener('pointermove', ev => { if (cogido && performance.now() - ult > 90) { ult = performance.now(); ir(ev); } });
    const suelta = () => { cogido = false; };
    this.cv.addEventListener('pointerup', suelta); this.cv.addEventListener('pointercancel', suelta);
  }
  abrir(on) { this.on = on === undefined ? !this.on : !!on; this.el.hidden = !this.on; return this.on; }
  pinta(q) {
    const cv = this.cv, dpr = Math.min(2, window.devicePixelRatio || 1), cw = cv.clientWidth, chh = cv.clientHeight; if (!cw) return;
    if (cv.width !== Math.round(cw * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(chh * dpr); }
    const [x0, z0, an, al] = this.o.mundo, g = cv.getContext('2d'), w = cv.width, h = cv.height, X = x => (x - x0) / an * w, Z = z => (z - z0) / al * h;
    const f = this.o.fondo && this.o.fondo(); if (f) g.drawImage(f, 0, 0, w, h); else { g.fillStyle = '#2f6a86'; g.fillRect(0, 0, w, h); }
    for (const r of (q.recuadros || [])) { g.lineWidth = 1.5 * dpr; g.strokeStyle = r.col || '#e9c063'; g.setLineDash([3 * dpr, 2 * dpr]); g.strokeRect(X(r.x0) - 5 * dpr, Z(r.z0) - 5 * dpr, X(r.x1) - X(r.x0) + 10 * dpr, Z(r.z1) - Z(r.z0) + 10 * dpr); g.setLineDash([]); }
    for (const p of (q.puntos || [])) {   // punto del color del bando; los tuyos, más grandes y con anillo dorado
      g.beginPath(); g.arc(X(p.x), Z(p.z), (p.mia ? 2.8 : 2) * dpr, 0, 7); g.fillStyle = p.col || '#888'; g.fill();
      g.lineWidth = (p.mia ? 1.4 : 0.8) * dpr; g.strokeStyle = p.mia ? '#f6d77e' : '#1b130a'; g.stroke();
    }
    if (q.encuadre && q.encuadre.length) {   // lo que ve la cámara, sobre el suelo
      g.beginPath(); q.encuadre.forEach((p, i) => i ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1]))); g.closePath();
      g.fillStyle = 'rgba(255,255,255,.16)'; g.fill(); g.lineWidth = 1.6 * dpr; g.strokeStyle = '#fff'; g.stroke();
    }
    const b = this.el.querySelector('b'), t = q.titulo || this.o.titulo || ''; if (b.textContent !== t) b.textContent = t;
  }
}
