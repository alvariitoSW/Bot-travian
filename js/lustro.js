/* AQVILA — «Construir Roma»: la primera partida, con principio, meta y final (28/12/2026). REGLAS sin pantalla (módulo ESM; corre igual en Node).
   Cinco años (20 estaciones), de un censo al siguiente. Cuatro cosas a la vista; al final, los censores cuentan y dan su veredicto.
   Sin guerra: la partida se crea con { paz: true } y se guarda en su propia clave, aparte de la campaña.
   HISTORIA: los censores cerraban el censo cada cinco años con un sacrificio, el lustro. Que miren fuentes y casas, las cifras, las tres familias y las
   peticiones de barrio es licencia de juego. Estado en G.state.lustro (se guarda con la partida). La pantalla está en js/pc/ciudad-pc.js. */
import * as CI from './ciudad.js';
import * as NEC from './necesidades.js';
import { datosCiudad } from './barrio-ui.js';

export const CLAVE = 'aqvila-roma-v1', CLAVE_MARCA = 'aqvila-roma-marca';
export const ESTACIONES = 20, CID = 'roma', GANA = 4;      // GANA: metas que hacen falta para aprobar. Con 3 bastaba quedarse en un solo barrio: en año y medio ya se había ganado
export const REGLAS = { materiales: 0.42, denarios: 0.4, grano: 0.35 }, INICIO = 0.7;      // lo que rinde la ciudad y con cuánto se empieza: sin escasez no hay nada que decidir
export const BARRIO_MIN = 5;      // casas para que un barrio cuente
export const METAS = [
  { id: 'barrios', n: 'Barrios habitados', pide: 3, u: '', como: 'Pon la capilla de «Abrir barrio», en la familia «Barrios». Se abre cuando haya sitio para bastantes vecinos.' },
  { id: 'agua', n: 'Casas con agua', pide: 80, u: ' %', como: 'Fuentes: el agua llega por la calle, así que ponlas cerca de las casas que no la tienen.' },
  { id: 'dignas', n: 'Casas que ya no son chozas', pide: 60, u: ' %', como: 'Una choza sube a casa de adobe con agua cerca, y a casa de atrio con un templo cerca. El humo del taller lo impide.' },
  { id: 'calma', n: 'Barrios en revuelta', pide: 0, u: '', alReves: true, como: 'Un barrio se subleva si pasa un año sin algo que pide. Mira la hoja «Barrios».' }
];
/* nombres plebeyos conocidos en la República; las familias son inventadas */
const FAMILIAS = [['Los Petilio', 'alfareros'], ['Los Publicio', 'panaderos'], ['Los Titinio', 'tejedores']];
const PETICIONES = [2, 5, 8, 11, 14, 17], PLAZO = 3, PREMIO = 120;

export const estado = G => (G.state && G.state.lustro) || null;
const est = G => { const c = G.state.cities[CID]; return { c, E: G.ciudadE(CID) }; };
export function datos(G) { const { c, E } = est(G); return datosCiudad(E, G.clases(c), c.nec || null); }
const barrioDe = (E, i) => (E.barrios[i] && E.barrios[i].nombre) || 'Barrio ' + (i + 1);

/* partida nueva: crea la ciudad en paz y le pone la meta */
export function empezar(G, nombre = 'Cayo Publicio') {
  G.claveGuardado(CLAVE); G.newGame(nombre, 'mediterraneo', { paz: true });
  const s = G.state; s.reglas = { ...REGLAS };
  for (const r of ['denarios', 'materiales', 'grano']) { s.alm[r] = Math.round(INICIO * ((s.alm[r] || 0) + (s.res[r] || 0))); s.res[r] = 0; }
  if (s.inv && s.inv.hechas) s.inv.hechas.griego = 0;      // la escuela no espera a una pantalla que aquí no existe
  s.cities[CID].dios = 'ceres';      // si no se elige otro al levantar el templo (Marte solo da moral a las tropas)
  { const m = G.ciudadE(CID).edificios.find(e => e.tipo === 'mina'); if (m) G.derribarPieza(CID, m.id); }      // el hierro es cosa de la guerra (y su mástil parecía una cruz cristiana)
  s.lustro = { v: 1, n: 0, intro: true, fam: [], pet: null, dichas: 0, cumplidas: 0, faltas: 0, fin: null, libre: false };
  repartir(G); return s.lustro;
}
/* tres casas de verdad, separadas entre sí */
function repartir(G) {
  const { E } = est(G), l = estado(G), cs = E.parcelas.filter(p => p.casa && !p.fuera && !p.casa.ruina), el = [];
  for (let k = 0; k < FAMILIAS.length && cs.length > k; k++) {
    const libres = cs.filter(p => !el.includes(p)), lejos = p => el.length ? Math.min(...el.map(q => Math.hypot(p.x - q.x, p.z - q.z))) : -Math.hypot(p.x - E.foro.x, p.z - E.foro.z);
    el.push(libres.reduce((a, p) => lejos(p) > lejos(a) ? p : a));
  }
  l.fam = el.map((p, k) => ({ n: FAMILIAS[k][0], of: FAMILIAS[k][1], id: p.id, niv: p.casa.nivel }));
}
export function familias(G, D0) {
  const { E } = est(G), l = estado(G), D = D0 || datos(G);
  return l.fam.map(f => { const p = E.parcelas.find(q => q.id === f.id), viva = !!(p && p.casa && !p.fuera), k = viva ? p.casa.nivel : 0;
    return { ...f, viva, ruina: !!(viva && p.casa.ruina), nivel: k, casa: viva ? CI.NOMBRE_CASA[k] : 'Sin casa', agua: !!(D.alc.porCasa[f.id] || {}).agua, x: p ? p.x : 0, z: p ? p.z : 0 }; });
}

/* lo que mirarán los censores, medido hoy */
export function medir(G, D0) {
  const { c, E } = est(G), D = D0 || datos(G), cs = E.parcelas.filter(p => p.casa && !p.fuera && !p.casa.ruina), n = cs.length || 1;
  const v = { barrios: D.barrios.filter(b => b.n >= BARRIO_MIN).length,
    agua: Math.floor(100 * D.casas.filter(q => (D.alc.porCasa[q.id] || {}).agua).length / Math.max(1, D.casas.length)),
    dignas: Math.floor(100 * cs.filter(p => p.casa.nivel >= 2).length / n), calma: D.barrios.filter(b => b.n && b.revuelta).length };
  const metas = METAS.map(m => ({ ...m, v: v[m.id], ok: m.alReves ? v[m.id] <= m.pide : v[m.id] >= m.pide }));
  return { metas, cumplidas: metas.filter(m => m.ok).length, vecinos: Math.round(c.pop || 0), casas: cs.length, quedan: Math.max(0, ESTACIONES - estado(G).n) };
}

/* el barrio y la cosa que más le falta de entre lo que ya se puede dar */
function buscaPeticion(G, D) {
  const l = estado(G); let mejor = null;
  for (const b of D.barrios) { if (b.n < BARRIO_MIN || b.revuelta) continue;
    for (const q of NEC.NECESIDADES) { const cob = b.cob[q.id] || 0;
      if (NEC.estadoNecesidad(cob) === 'cubierta' || !G.necAlAlcance(CID, q.id) || l.ultPet === b.i + q.id) continue;
      if (!mejor || cob < mejor.cob) mejor = { b: b.i, nec: q.id, cob }; } }
  return mejor;
}
const COSAS = { alimento: 'comida', agua: 'agua', limpieza: 'limpieza', salud: 'un médico', trabajo: 'trabajo', cultura: 'una escuela', culto: 'un templo', orden: 'vigilancia' };
const nomNec = id => COSAS[id];
const PIEZAS = { alimento: 'un granero o un mercado', agua: 'una fuente', limpieza: 'una cloaca o unas termas', salud: 'un médico o unas termas', trabajo: 'un taller o un mercado', cultura: 'una escuela', culto: 'un templo', orden: 'una ronda nocturna' };
/* la petición abierta, dicha para la pantalla (null si no hay) */
export function peticion(G) {
  const l = estado(G), p = l && l.pet; if (!p) return null; const { E } = est(G);
  return { ...p, barrio: barrioDe(E, p.b), hoy: Math.round(100 * (((datos(G).barrios[p.b] || {}).cob || {})[p.nec] || 0)), cosa: nomNec(p.nec), pieza: PIEZAS[p.nec], premio: PREMIO, plazo: PLAZO, quedan: p.hasta ? p.hasta - l.n : PLAZO };
}
export function responder(G, si) {
  const l = estado(G), p = l && l.pet; if (!p || p.hasta) return false; l.ultPet = p.b + p.nec;
  if (si) { p.hasta = l.n + PLAZO; l.dichas++; return true; }
  const m = memDe(G, p.b); m.mal = m.mal || {}; m.mal[p.nec] = (m.mal[p.nec] || 0) + 1; l.pet = null; return true;      // se acuerdan: una estación menos para la revuelta
}
function memDe(G, i) { const c = est(G).c; c.nec = c.nec || { mem: {} }; c.nec.mem = c.nec.mem || {}; return c.nec.mem[i] || (c.nec.mem[i] = NEC.memoriaNueva()); }

/* al cerrar cada estación: cuenta, familias, promesas, petición nueva y, a los cinco años, el censo. Devuelve lo que hay que contar */
export function cerrarEstacion(G) {
  const l = estado(G); if (!l || l.fin) return [];
  l.n++; const D = datos(G), di = [];
  for (const [k, f] of familias(G, D).entries()) { const g = l.fam[k];
    if (f.nivel > g.niv) di.push({ k: 'good', x: f.n + ', ' + f.of + ': ahora viven en una ' + f.casa.toLowerCase() + '.' });
    else if (f.nivel < g.niv) di.push({ k: 'bad', x: f.n + ', ' + f.of + ': ' + (f.viva ? 'su casa ha empeorado.' : 'se han quedado sin casa.') });
    g.niv = f.nivel; }
  const p = l.pet;
  if (p && !p.hasta) l.pet = null;
  else if (p) { const b = D.barrios[p.b], cob = b ? b.cob[p.nec] || 0 : 0, nb = barrioDe(D.E, p.b);
    if (NEC.estadoNecesidad(cob) === 'cubierta') { G.state.res.materiales = (G.state.res.materiales || 0) + PREMIO; l.cumplidas++; l.pet = null; di.push({ k: 'good', x: 'Cumpliste con ' + nb + '. Los vecinos traen ' + PREMIO + ' de materiales.', aviso: true }); }
    else if (l.n >= p.hasta) { memDe(G, p.b).revuelta = true; l.faltas++; l.pet = null; di.push({ k: 'bad', x: 'Prometiste ' + nomNec(p.nec) + ' a ' + nb + ' y no llegó a tiempo: el barrio se subleva.', aviso: true }); } }
  if (l.n >= ESTACIONES) { l.pet = null; l.fin = censo(G); return di; }
  if (!l.pet && PETICIONES.includes(l.n)) { const q = buscaPeticion(G, D); if (q) l.pet = { b: q.b, nec: q.nec }; }
  return di;
}

/* el veredicto del censo */
export function censo(G) {
  const D = datos(G), m = medir(G, D), l = estado(G), k = m.cumplidas, gana = k >= GANA;
  const t = gana ? ['Roma aprueba', 'Los censores no encuentran nada que reprochar. Roma ha crecido y su gente vive mejor que hace cinco años.']
    : k === 3 ? ['Por muy poco', 'A los censores solo les falla una cosa, pero esa cosa basta. Roma ha crecido; no lo suficiente.']
    : k === 2 ? ['Roma se queda a medias', 'Los censores ven la mitad hecha y la otra mitad por hacer. No te vuelven a elegir.']
    : ['Los censores te reprueban', 'Roma ha pasado cinco años sin que nadie se ocupe de ella. Otro tendrá que hacerlo.'];
  return { gana, k, titulo: t[0], texto: t[1], metas: m.metas.map(q => ({ id: q.id, n: q.n, v: q.v, pide: q.pide, u: q.u, ok: q.ok, alReves: !!q.alReves, como: q.como })), vecinos: m.vecinos, casas: m.casas,
    fam: familias(G, D).map(f => ({ n: f.n, of: f.of, casa: f.ruina ? 'Casa en ruinas' : f.casa, agua: f.agua, nivel: f.nivel })), dichas: l.dichas, cumplidas: l.cumplidas };
}
/* cuál es mejor de dos censos: primero las metas, luego los vecinos */
export const mejorQue = (a, b) => !b || a.k > b.k || (a.k === b.k && a.vecinos > b.vecinos);
