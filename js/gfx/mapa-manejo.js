/* AQVILA · MAPAS-7 — el mapa con ratón y teclado, para el ordenador (25/12). Piezas comunes al mapa grande (map3d.js) y a los de cerca
   (mapa-grecia.js): cuánto pide la rueda, qué punto del suelo hay bajo el ratón y qué teclas están pulsadas.
   Las cuentas son puras y corren en Node (test/mapa-manejo.test.mjs). */

/* Cuánto cambia la distancia un paso de rueda (>1 aleja). Una muesca de ratón (deltaY 100–120) pide ~20 %; un panel táctil manda muchos
   pasos pequeños y cada uno pide lo suyo. Firefox cuenta por líneas (deltaMode 1) o páginas (2). */
export function pasoRueda(e) {
  const d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 100 : 1);
  return Math.exp(Math.max(-120, Math.min(120, d)) * 0.0018);
}

/* Punto del suelo (y = 0) bajo un punto de la pantalla, medido desde el centro de la vista [x, z]. La cámara mira a ese centro desde
   `dist`, inclinada `pitch`. (px, py) son píxeles desde la esquina de la caja (w × h). Hacia el horizonte no hay suelo: se corta a 3 distancias. */
export function sueloBajo(px, py, w, h, c, fovGrados) {
  const tg = Math.tan(fovGrados * Math.PI / 360), nx = (px / w * 2 - 1) * tg * w / h, ny = (1 - py / h * 2) * tg;
  const s = Math.sin(c.pitch), k = Math.cos(c.pitch), dy = -s + ny * k, dz = -k - ny * s;
  const lejos = dy < -1e-3 ? Math.min(s * c.dist / -dy, 3 * c.dist) : 3 * c.dist;
  return [nx * lejos, k * c.dist + dz * lejos];
}

const TECLA = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
const ZOOM = { '+': 1, '=': 1, '-': -1, '_': -1 };
/* Rumbo [x, z] de las teclas pulsadas, de largo 1 (en diagonal no se va más deprisa) */
export function rumbo(pulsadas) {
  let x = 0, z = 0; for (const k of pulsadas) if (TECLA[k]) { x += TECLA[k][0]; z += TECLA[k][1]; }
  x = Math.sign(x); z = Math.sign(z); const n = Math.hypot(x, z) || 1; return [x / n, z / n];
}

/* Teclas del mapa: flechas o W A S D mueven; + y − acercan y alejan; Esc vuelve un paso. `activo` dice si el mapa es lo que se está usando. */
export class Teclas {
  constructor(o) {
    this.o = o; this.p = new Set(); this.zoom = 0;
    this._abajo = e => {
      if (e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '') || !o.activo()) return;
      if (TECLA[e.code]) { this.p.add(e.code); e.preventDefault(); }
      else if (ZOOM[e.key]) { o.alZoom(ZOOM[e.key]); e.preventDefault(); }
      else if (e.key === 'Escape' && !e.repeat) o.alEscape();
    };
    this._arriba = e => { this.p.delete(e.code); }; this._suelta = () => this.p.clear();
    /* en la fase de captura: así Esc se decide con la hoja del juego aún abierta (ui.js la cierra después) */
    window.addEventListener('keydown', this._abajo, true); window.addEventListener('keyup', this._arriba, true); window.addEventListener('blur', this._suelta);
  }
  /* píxeles que hay que mover en este cuadro */
  avance(dt) { if (!this.p.size) return null; if (!this.o.activo()) { this.p.clear(); return null; } const [x, z] = rumbo(this.p); return x || z ? [x * 900 * dt, z * 900 * dt] : null; }
  quitar() { window.removeEventListener('keydown', this._abajo, true); window.removeEventListener('keyup', this._arriba, true); window.removeEventListener('blur', this._suelta); }
}
