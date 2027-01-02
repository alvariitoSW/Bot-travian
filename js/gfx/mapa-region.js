/* AQVILA · MAPAS-4 — la región que pinta el motor del mapa vivo (mapa-grecia*.js). El motor nació atado a Grecia; ahora lee de aquí
   el marco, las ciudades, las comarcas, los nombres, los caminos, los ríos, las rutas y la carpeta de su arte. Grecia es la región
   de siempre (mapa-grecia-datos.js, assets/mapa-grecia/); Italia es la segunda (mapa-italia-datos.js, assets/mapa-italia/).
   Solo hay UNA región a la vez: mapa-partida.js cierra un mapa vivo antes de abrir otro, y llama a usarRegion() antes de montarlo.
   Los nombres exportados son enlaces vivos (export let): al cambiar de región, todos los módulos del motor ven la nueva.
   Lo que el resto del juego lee de Grecia (comarca.js, data.js, pruebas) sigue leyendo mapa-grecia-datos.js, que no cambia nunca.
   Sin pantalla: corre también en Node. */
import * as GR from './mapa-grecia-datos.js';
import RIOS_GR from '../../assets/mapa-grecia/rios.js';
import RUTAS_GR from '../../assets/mapa-grecia/rutas.js';

export let REGION, MARCO, POLIS, ZONAS, LUGARES, CAMINOS, VISTAS, LAGOS, BASICOS, LUJOS, CLASES, FORMA, RIOS, RUTAS, BASE, TXT;
export let ANCHO, FONDO, XI, ZN, CELDA_KM, KM_LON;
export const X = lon => (lon - MARCO.lon0) * MARCO.kx, Z = lat => -(lat - MARCO.lat0) * MARCO.kz;
export const LON = x => x / MARCO.kx + MARCO.lon0, LAT = z => -z / MARCO.kz + MARCO.lat0;
export const dentro = (lon, lat) => lon > MARCO.x0 && lon < MARCO.x1 && lat > MARCO.y0 && lat < MARCO.y1;

/* textos del motor que dicen el nombre de la región */
const TXT_GR = { n: 'Grecia', carta: 'ΕΛΛΑΣ', entera: 'Grecia entera', corazon: 'Las polis', lejos: 'Las polis y sus mares', ciudad: 'La polis, de cerca' };

function poner(id, d, rios, rutas) {
  REGION = id; MARCO = d.MARCO; POLIS = d.POLIS; ZONAS = d.ZONAS; LUGARES = d.LUGARES; CAMINOS = d.CAMINOS; VISTAS = d.VISTAS;
  LAGOS = d.LAGOS || (d.COPAIS ? [d.COPAIS] : []); BASICOS = d.BASICOS || GR.BASICOS; LUJOS = d.LUJOS || GR.LUJOS; CLASES = d.CLASES || GR.CLASES;
  FORMA = d.FORMA || {}; TXT = d.TXT || TXT_GR; RIOS = rios; RUTAS = rutas;
  BASE = new URL('../../assets/mapa-' + id + '/', import.meta.url).href;
  ANCHO = (MARCO.x1 - MARCO.x0) * MARCO.kx; FONDO = (MARCO.y1 - MARCO.y0) * MARCO.kz; XI = X(MARCO.x0); ZN = Z(MARCO.y1);
  CELDA_KM = ANCHO * 10 / MARCO.nx; KM_LON = MARCO.kx * 10;   // lado de una casilla de alturas.png (km) y km por grado de longitud
}
poner('grecia', GR, RIOS_GR, RUTAS_GR);

/* cambia de región (carga sus datos, ríos y rutas la primera vez). Devuelve la región puesta. */
const CACHE = { grecia: [GR, RIOS_GR, RUTAS_GR] };
export async function cargarRegion(id) {
  if (!CACHE[id]) {
    const [d, r, t] = await Promise.all([import('./mapa-' + id + '-datos.js'), import('../../assets/mapa-' + id + '/rios.js'), import('../../assets/mapa-' + id + '/rutas.js')]);
    CACHE[id] = [d, r.default, t.default];
  }
  return CACHE[id][0];
}
/* lo mismo, sin esperar, si la región ya está cargada (Grecia siempre). Devuelve si la pudo poner. */
export function usarRegionYa(id) { id = id || 'grecia'; if (id !== REGION) { if (!CACHE[id]) return false; poner(id, ...CACHE[id]); } return true; }
export async function usarRegion(id) { id = id || 'grecia'; if (id !== REGION) { await cargarRegion(id); poner(id, ...CACHE[id]); } return id; }

/* Distancia en km entre dos puntos (lon, lat) */
export function km(a, b) { const dx = (a[0] - b[0]) * KM_LON, dz = (a[1] - b[1]) * 111.3; return Math.hypot(dx, dz); }
/* Básicos que una ciudad tiene cerca (su comarca: a menos de 32 km del borde de la zona) y los que le faltan */
export function comarca(p) {
  const tiene = {};
  for (const z of ZONAS) if (km([p.lon, p.lat], [z.lon, z.lat]) - z.r < 32) (tiene[z.t] = tiene[z.t] || []).push(z.n);
  return { tiene, faltan: Object.keys(BASICOS).filter(k => !tiene[k]) };
}
/* Peso de cada básico en un punto (0..1): 1 en el centro de la comarca, 0 fuera. Lo usa la pintura del suelo. */
export function pesoZonas(lon, lat, o) {
  o = o || {}; o.grano = o.madera = o.piedra = o.hierro = 0;
  for (let i = 0; i < ZONAS.length; i++) { const z = ZONAS[i], dx = (lon - z.lon) * KM_LON; if (dx > z.r || dx < -z.r) continue; const dz = (lat - z.lat) * 111.3, q = Math.hypot(dx, dz) / z.r;
    if (q < 1) { const t = Math.min(1, Math.max(0, (q - 0.55) / 0.45)), w = 1 - t * t * (3 - 2 * t); if (w > o[z.t]) o[z.t] = w; } }
  return o;
}
