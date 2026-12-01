// AQVILA — DU1: la vara de duelos. Los duelos del estudio IR1 §4 con el resultado publicado de Rome II como respuesta esperada.
// Uso: node test/duelos-referencia.mjs [--json]
// Sale con código 1 solo si falla un duelo que no está pendiente de otra tarea (DU2: cuándo se huye; DU3: caballería).
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
require('../js/data.js');
const Z = require('../js/simulador.js');

const SEMILLAS = 10;
/* Pueblo de cada tropa (el de su ficha de precios) */
const PUEBLO = { hastati: 'roma', principes: 'roma', triarii: 'roma', velites: 'roma', equites: 'roma', libios: 'cartago', honderos: 'cartago', numidas: 'cartago',
  elefantes: 'epiro', iberos: 'iberos', sagrada: 'cartago', falange: 'macedonia', hoplitas: 'epiro', peltastas: 'epiro', tesalios: 'epiro', galos: 'galos', jinetes: 'galos' };
const pueblo = ej => PUEBLO[Object.keys(ej)[0]] || 'roma';
const suma = ej => Object.values(ej).reduce((a, b) => a + b, 0);

/* El motor de un duelo, en una sola función para poder cambiarlo por otro (OB-P3 quitará la batalla vieja).
   a y b: {tropa: hombres}. La semilla par pone a en el lado 1 y la impar en el 0, para que el sesgo de lado se anule.
   Devuelve quién gana y cuántos hombres sanos le quedan a cada uno. */
export function duelo(a, b, semilla) {
  const inv = semilla % 2 === 0, e = inv ? [b, a] : [a, b], p = e.map(pueblo);
  const S = Z.crear({ semilla, ejercitos: Object.assign(e, { pueblos: p }) });
  Z.avanzar(S, 900);
  const R = S.resultado;
  if (!R || (R.como !== 'victoria' && R.como !== 'derrota')) return { gana: null, quedanA: suma(a), quedanB: suma(b), segundos: S.t };
  const g0 = R.como === 'victoria', ia = inv ? 1 : 0, ib = 1 - ia;
  return { gana: (g0 === !inv) ? 'a' : 'b', quedanA: R.sanos[ia], quedanB: R.sanos[ib], segundos: Math.round(R.t) };
}

/* Los duelos de IR1 §4: 240 contra 240 de infantería, 120 jinetes. espera: quién gana en Rome II; min: semillas que debe ganar (de 10);
   conserva: parte que le queda al ganador en Rome II (se enseña; no se exige); pendiente: tarea que lo arreglará (no cuenta como fallo). */
export const DUELOS = [
  { n: 'Falange de frente contra legionarios', a: { falange: 240 }, b: { hastati: 240 }, espera: 'a', min: 8, conserva: 0.9, rome: 'gana la falange y conserva el 90 %', igual: { gana: 'a', min: 8 } },
  /* IR1 §4 da «ganan los hastati» y a la vez «AQVILA 10/10 ✔»; hoy ganan los hoplitas 10/10. Queda por aclarar en el estudio; CA3 pide que no cambie */
  { n: 'Hoplitas contra hastati', a: { hoplitas: 240 }, b: { hastati: 240 }, espera: 'b', min: 8, rome: 'ganan los hastati', pendiente: 'aclarar IR1', igual: { gana: 'a', min: 8 } },
  { n: 'Caballería de frente contra picas', a: { equites: 120 }, b: { falange: 240 }, espera: 'b', min: 6, rome: 'pierde la caballería' },
  { n: 'Caballería de frente contra hoplitas', a: { equites: 120 }, b: { hoplitas: 240 }, espera: 'b', min: 5, rome: 'pierde la caballería' },
  { n: 'Caballería de frente contra triarios', a: { equites: 120 }, b: { triarii: 240 }, espera: 'b', min: 6, rome: 'pierde la caballería' },
  { n: 'Jabalinas contra elefantes', a: { velites: 240 }, b: { elefantes: 12 }, espera: 'a', min: 6, rome: 'una descarga los desboca' },
  { n: 'Caballería de élite de frente contra infantería formada', a: { tesalios: 120 }, b: { hastati: 240 }, espera: 'b', min: 6, rome: 'pierde la caballería', pendiente: 'DU3' },
  { n: 'Caballería contra honderos', a: { equites: 120 }, b: { honderos: 240 }, espera: 'a', min: 6, rome: 'los barre', pendiente: 'DU3' },
  { n: 'Vélites contra hastati', a: { velites: 240 }, b: { hastati: 240 }, espera: 'b', min: 6, rome: 'con 7 jabalinas no pueden ganar', ca3: true },
  { n: 'Cuándo se huye (hastati contra hastati)', a: { hastati: 240 }, b: { hastati: 240 }, huida: 0.5, rome: 'huye con el 50–75 % de bajas', pendiente: 'DU2' }
];

export function medir(d) {
  let ga = 0, gb = 0, qa = 0, qb = 0, seg = 0, bajasPerdedor = 0;
  for (let i = 1; i <= SEMILLAS; i++) {
    const r = duelo(d.a, d.b, i * 7 + 1);
    if (r.gana === 'a') { ga++; bajasPerdedor += 1 - r.quedanB / suma(d.b); } else if (r.gana === 'b') { gb++; bajasPerdedor += 1 - r.quedanA / suma(d.a); }
    qa += r.quedanA; qb += r.quedanB; seg += r.segundos;
  }
  const res = { ga, gb, quedaA: qa / SEMILLAS / suma(d.a), quedaB: qb / SEMILLAS / suma(d.b), segundos: Math.round(seg / SEMILLAS), bajasPerdedor: bajasPerdedor / Math.max(1, ga + gb) };
  if (d.huida) { res.aqvila = Math.round(res.bajasPerdedor * 100) + ' % de bajas al huir'; res.casa = res.bajasPerdedor >= d.huida; }
  else { const g = d.espera === 'a' ? ga : gb; res.aqvila = 'gana ' + (d.espera === 'a' ? 'A' : 'B') + ' ' + g + '/10 · queda A ' + Math.round(res.quedaA * 100) + ' %, B ' + Math.round(res.quedaB * 100) + ' % · ' + res.segundos + ' s'; res.casa = g >= d.min; }
  /* CA3: los vélites no pueden ganar siempre a los hastati; la falange y los hoplitas siguen como estaban antes de DU1 */
  if (d.ca3) res.casa = res.casa && ga < SEMILLAS;
  res.cambia = !!d.igual && (d.igual.gana === 'a' ? ga : gb) < d.igual.min;
  res.marca = res.casa ? '✔' : res.cambia ? '✘ (cambió desde DU1)' : d.pendiente ? 'pendiente de ' + d.pendiente : '✘';
  return res;
}

if (process.argv[1] && process.argv[1].endsWith('duelos-referencia.mjs')) {
  const filas = DUELOS.map(d => Object.assign({ duelo: d.n, esperado: d.rome + (d.espera ? ' (gana ' + d.espera.toUpperCase() + ', ≥ ' + d.min + '/10)' : '') }, medir(d)));
  if (process.argv.includes('--json')) console.log(JSON.stringify(filas, null, 1));
  else {
    console.log('Duelo'.padEnd(56) + ' | Esperado (Rome II)'.padEnd(55) + ' | AQVILA (10 semillas)'.padEnd(52) + ' | Casa');
    for (const f of filas) console.log(f.duelo.padEnd(56) + ' | ' + f.esperado.padEnd(52) + ' | ' + f.aqvila.padEnd(50) + ' | ' + f.marca);
  }
  const casan = filas.filter(f => f.casa).length, fallos = filas.filter(f => f.marca.startsWith('✘') || f.cambia);
  console.log('casan ' + casan + ' de ' + filas.length + (fallos.length ? ' · fallan: ' + fallos.map(f => f.duelo).join(', ') : '') + ' · pendientes: ' + filas.filter(f => !f.casa && !f.marca.startsWith('✘')).length);
  if (fallos.length) process.exit(1);
}
