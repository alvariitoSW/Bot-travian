/* AQVILA — casas romanas de los estilos nuevos (arte propio por código, 28/12/2026). Misma huella que las de roma-siglo.js (6,6 m con aleros,
   -Z mira a la calle): se cambian unas por otras sin mover nada. Varias formas por tipo para que el caserío no se vea repetido. */
import { THREE } from './models.js';
import { Malla, R } from './roma-siglo.js';

/* cuerpo de casa con tejado a dos aguas; eje = dirección de la cumbrera ('x' o 'z'); caras con ventanas donde se pide */
function cuerpo(m, x0, z0, x1, z1, h, alto, eje, o = {}) {
  const v = o.ventanas || 'fbxX', reg = {}; for (const k of 'fbxX') reg[k] = v.includes(k) ? R.ventana : R.cal; if (o.tienda) reg.b = R.taberna;
  m.caja(x0, -2, z0, x1, 0.45, z1, R.toba, 5, 2.5, 'fbxX');
  const w = x1 - x0, d = z1 - z0, pisos = Math.max(1, Math.round(h / 3.1)), hp = h / pisos;
  for (const k of 'fbxX') { const L = k === 'f' || k === 'b' ? w : d, tw = L / Math.max(1, Math.round(L / 2.4)); for (let p = 0; p < pisos; p++) m.caja(x0, p * hp, z0, x1, (p + 1) * hp, z1, k === 'b' && o.tienda && p ? R.ventana : reg[k], tw, hp, k); }
  if (pisos > 1) m.caja(x0 - 0.1, hp - 0.12, z0 - 0.1, x1 + 0.1, hp + 0.1, z1 + 0.1, R.toba2, 5, 0.22, 'fbxXt');
  const a = 0.42, ym = h + alto, pend = eje === 'x' ? alto / (d / 2) : alto / (w / 2), ye = h - a * pend, g = 0.2;
  /* faldones con canto (alero grueso) y cumbrera de tejas */
  if (eje === 'x') { const zc = (z0 + z1) / 2, X0 = x0 - a * 0.7, X1 = x1 + a * 0.7, Z0 = z0 - a, Z1 = z1 + a;
    m.cara([X0, ye + g, Z1], [X1 - X0, 0, 0], [0, ym - ye, zc - Z1], R.teja, 3.4, 3.4); m.cara([X1, ye + g, Z0], [X0 - X1, 0, 0], [0, ym - ye, zc - Z0], R.teja, 3.4, 3.4);
    m.cara([X0, ye, Z1], [X1 - X0, 0, 0], [0, g, 0], R.madera, 3, null); m.cara([X1, ye, Z0], [X0 - X1, 0, 0], [0, g, 0], R.madera, 3, null);
    for (const x of [x0, x1]) m.poli(x === x1 ? [[x, h, z1], [x, h, z0], [x, ym, zc]] : [[x, h, z0], [x, h, z1], [x, ym, zc]], R.cal);
    m.caja(X0, ym + g - 0.1, zc - 0.2, X1, ym + g + 0.16, zc + 0.2, R.teja, 2, 0.3);
  } else { const xc = (x0 + x1) / 2, X0 = x0 - a, X1 = x1 + a, Z0 = z0 - a * 0.7, Z1 = z1 + a * 0.7;
    m.cara([X0, ye + g, Z0], [0, 0, Z1 - Z0], [xc - X0, ym - ye, 0], R.teja, 3.4, 3.4); m.cara([X1, ye + g, Z1], [0, 0, Z0 - Z1], [xc - X1, ym - ye, 0], R.teja, 3.4, 3.4);
    m.cara([X0, ye, Z0], [0, 0, Z1 - Z0], [0, g, 0], R.madera, 3, null); m.cara([X1, ye, Z1], [0, 0, Z0 - Z1], [0, g, 0], R.madera, 3, null);
    for (const z of [z0, z1]) m.poli(z === z1 ? [[x0, h, z], [x1, h, z], [xc, ym, z]] : [[x1, h, z], [x0, h, z], [xc, ym, z]], R.cal);
    m.caja(xc - 0.2, ym + g - 0.1, Z0, xc + 0.2, ym + g + 0.16, Z1, R.teja, 0.4, 0.3); }
}
/* mata redonda (laurel, boj) y ciprés de jardín: pocas caras, verde del atlas */
function mata(m, x, y, z, r, ry) { const g = new THREE.IcosahedronGeometry(1, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const p = [P.getX(i), P.getY(i), P.getZ(i)], k = 0.86 + 0.24 * Math.abs(Math.sin(p[0] * 7.1 + p[1] * 5.3 + p[2] * 9.7)); m.v([x + p[0] * r * k, y + p[1] * ry * k, z + p[2] * r * k], p, [(R.verde[0] + 20 + 200 * (p[0] * 0.5 + 0.5)) / 1024, (R.verde[1] + 10 + 100 * (0.5 - p[1] * 0.5)) / 1024]); } g.dispose(); }
const cipres = (m, x, z, h) => { mata(m, x, h * 0.42, z, h * 0.15, h * 0.42); mata(m, x, h * 0.68, z, h * 0.09, h * 0.34); };
function tapia(m, x0, z0, x1, z1, h) { const e = 0.28; m.caja(Math.min(x0, x1) - (x0 === x1 ? e / 2 : 0), -1.5, Math.min(z0, z1) - (z0 === z1 ? e / 2 : 0), Math.max(x0, x1) + (x0 === x1 ? e / 2 : 0), h, Math.max(z0, z1) + (z0 === z1 ? e / 2 : 0), R.cal, 3, h + 1.5, 'fbxXt'); }
const prado = (m, x0, z0, x1, z1, y = 0.42) => m.poli([[x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0]], R.verde, true);

/* 1: casa en ele con huerto tapiado detrás */
function ele() { const m = new Malla(); cuerpo(m, -2.9, -2.8, 2.9, 0.3, 3.4, 1.35, 'x', { ventanas: 'bfX' }); cuerpo(m, -2.9, 0.1, -0.3, 2.9, 2.8, 1.1, 'z', { ventanas: 'X' });
  tapia(m, 2.8, 0.3, 2.8, 2.9, 1.7); tapia(m, -0.3, 2.8, 2.9, 2.8, 1.7); prado(m, -0.3, 0.3, 2.8, 2.8); cipres(m, 1.9, 1.9, 5.2); mata(m, 0.5, 0.9, 2.1, 0.7, 0.7); return m.geo(); }
/* 2: casa con atrio: cuatro alas alrededor de un estanque */
function atrio() { const m = new Malla(), a = 2.9; m.caja(-a, -2, -a, a, 0.45, a, R.toba, 5, 2.5, 'fbxX'); m.caja(-a, 0, -a, a, 3.3, a, { f: R.cal, b: R.ventana, x: R.ventana, X: R.ventana }, 2.9, 3.3, 'fbxX');
  m.anillo(3.3, 3.3, 3.25, 2.0, 2.0, 4.45); m.anillo(2.0, 2.0, 4.45, 1.0, 1.0, 3.7);
  m.caja(-3.3, 3.05, -3.3, 3.3, 3.25, 3.3, R.madera, 3, 0.2, 'fbxX'); for (const s of [-1, 1]) { m.caja(-2, 4.36, s * 2 - 0.17, 2, 4.62, s * 2 + 0.17, R.teja, 2, 0.3); m.caja(s * 2 - 0.17, 4.36, -2, s * 2 + 0.17, 4.62, 2, R.teja, 0.4, 0.3); }
  m.caja(-1, 0.4, -1, 1, 3.7, 1, R.cal, 2, 3, 'fbxX'); m.poli([[-1, 1.7, -1], [1, 1.7, -1], [1, 1.7, 1], [-1, 1.7, 1]], R.agua, true); return m.geo(); }
/* 3: casa alta de dos pisos con ala baja */
function alta() { const m = new Malla(); cuerpo(m, -2.9, -2.8, 1.1, 1.6, 6.0, 1.5, 'z', {}); cuerpo(m, 0.9, -2.4, 2.95, 2.8, 3.0, 0.8, 'z', { ventanas: 'bX' }); prado(m, -2.9, 1.6, 0.9, 2.9); tapia(m, -2.9, 2.85, 1, 2.85, 1.5); tapia(m, -2.85, 1.6, -2.85, 2.9, 1.5); mata(m, -1.8, 1.1, 2.2, 0.75, 0.9); return m.geo(); }
/* 4: casa señorial: cuerpo a la calle y jardín con columnas detrás */
function jardin() { const m = new Malla(); cuerpo(m, -2.9, -2.9, 2.9, -0.2, 3.9, 1.4, 'x', {}); prado(m, -2.9, -0.2, 2.9, 2.9); for (const s of [-1, 1]) tapia(m, s * 2.85, -0.2, s * 2.85, 2.9, 2.0); tapia(m, -2.9, 2.85, 2.9, 2.85, 2.0);
  for (const x of [-2.1, -0.7, 0.7, 2.1]) m.cil(0.16, 0.14, 2.6, 6, x, 0.4, 0.75, R.columna); m.poli([[-2.6, 2.95, 1.05], [2.6, 2.95, 1.05], [2.6, 3.55, -0.25], [-2.6, 3.55, -0.25]], R.teja, true); m.caja(-2.6, 2.8, 0.95, 2.6, 2.98, 1.08, R.madera, 2, 0.2, 'fbt');
  m.poli([[-0.8, 0.5, 1.4], [0.8, 0.5, 1.4], [0.8, 0.5, 2.3], [-0.8, 0.5, 2.3]], R.agua, true); cipres(m, -2.2, 2.3, 5.6); cipres(m, 2.2, 2.3, 5.0); return m.geo(); }
/* ínsulas: tres pisos sobre tiendas, con cuerpo bajo o patio con árbol */
function insulaA() { const m = new Malla(); cuerpo(m, -2.9, -2.9, 2.9, 1.1, 8.6, 1.5, 'x', { tienda: true }); cuerpo(m, -2.9, 0.9, 2.9, 2.9, 5.6, 0.9, 'x', { ventanas: 'fxX' });
  m.caja(-2.6, 5.5, -3.5, 2.6, 5.7, -2.9, R.madera, 2, 0.2, 'fbxXt'); m.caja(-2.6, 5.7, -3.5, 2.6, 6.3, -3.4, R.madera, 0.8, 0.6, 'fbxXt'); return m.geo(); }
function insulaB() { const m = new Malla(); cuerpo(m, -2.9, -2.9, 2.9, 0, 7.0, 1.3, 'x', { tienda: true }); cuerpo(m, -2.9, -0.2, -0.4, 2.9, 7.0, 1.1, 'z', { ventanas: 'Xf' }); tapia(m, 2.85, 0, 2.85, 2.9, 2.2); tapia(m, -0.4, 2.85, 2.9, 2.85, 2.2); prado(m, -0.4, 0, 2.9, 2.9); cipres(m, 1.6, 1.7, 7); return m.geo(); }
/* tienda con toldo de color */
function tienda() { const m = new Malla(); cuerpo(m, -3.2, -2.0, 3.2, 2.2, 3.3, 1.35, 'x', { tienda: true, ventanas: 'f' });
  for (const [a, b] of [[-3.0, -0.3], [0.3, 3.0]]) { m.poli([[a, 2.1, -3.5], [b, 2.1, -3.5], [b, 2.9, -2.02], [a, 2.9, -2.02]], R.toldo, true); for (const x of [a + 0.1, b - 0.1]) m.cil(0.06, 0.06, 2.2, 4, x, 0, -3.45, R.madera); } return m.geo(); }
/* huerto con frutales */
function huerta() { const m = new Malla(), a = 3.2; for (const s of [-1, 1]) { tapia(m, s * a, -a, s * a, a, 1.3); tapia(m, -a, s * a, a, s * a, 1.3); } m.poli([[-a, 0.6, -a], [a, 0.6, -a], [a, 0.6, a], [-a, 0.6, a]], R.verde, true); for (const [x, z, r] of [[-1.7, -1.6, 1.0], [1.6, -1.7, 0.9], [-1.6, 1.6, 0.9], [1.7, 1.6, 1.1]]) { m.cil(0.13, 0.1, 1.2, 5, x, 0.3, z, R.madera); mata(m, x, 2.0, z, r, r * 0.9); } return m.geo(); }

export const PIEZAS = { rs_e_ele: ele, rs_e_atrio: atrio, rs_e_alta: alta, rs_e_jardin: jardin, rs_e_insula: insulaA, rs_e_insulb: insulaB, rs_e_tienda: tienda, rs_e_huerta: huerta };
/* qué forma toca a cada casa de relleno o de verdad, según un azar fijo h */
export const FORMAS = { rs_fondo: ['rs_e_ele', 'rs_e_atrio', 'rs_e_alta', 'rs_e_ele', 'rs_e_jardin', 'rs_e_atrio'], rs_dom: ['rs_e_jardin', 'rs_e_atrio', 'rs_e_ele', 'rs_e_alta'], rs_fondo3: ['rs_e_insula', 'rs_e_insulb'], rs_insula: ['rs_e_insula', 'rs_e_insulb'], rs_taber: ['rs_e_tienda'], rs_huerto: ['rs_e_huerta'], rs_patio: ['rs_e_huerta'] };
