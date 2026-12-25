/* Campaña de Alejandro: textos completos, reglas, seis batallas y finales, sin pantalla. Uso: node test/alejandro.test.mjs */
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..'), require = createRequire(import.meta.url);
require('../js/data.js'); require('../js/tacticas.js');
const A = require('../js/alejandro.js'), D = A.D;
let mal = 0; const ok = (n, c, d) => { console.log((c ? 'bien ' : 'MAL  ') + n + (c || !d ? '' : ' — ' + d)); if (!c) mal++; };
const faltan = l => l.filter(Boolean).slice(0, 6).join(', ');

/* ---------- los datos ---------- */
const E = D.ESCENAS, ARTE = join(RAIZ, 'assets/alejandro');
ok('nueve capítulos y al menos 50 escenas, en orden', D.CAPITULOS.length === 9 && E.length >= 50 && E.every((e, i) => !i || e.c >= E[i - 1].c));
ok('no hay dos escenas con el mismo nombre', new Set(E.map(e => e.id)).size === E.length);
let f = faltan(E.map(e => (!e.t || !e.f || !e.x || !e.x.length || !D.LUGARES[e.l] || !D.GENTE[e.q]) && e.id)); ok('cada escena tiene título, fecha, sitio, retrato y texto', !f, f);
f = faltan(E.map(e => (!e.p || !e.s || !['cierto', 'discutido', 'leyenda'].includes(e.g)) && e.id)); ok('cada escena dice qué se sabe, con qué certeza y quién lo cuenta', !f, f);
f = faltan(E.map(e => e.o && (e.o.length < 2 || !e.o.some(o => o.h) || e.o.some(o => !o.t || !o.r)) && e.id)); ok('cada decisión tiene al menos dos salidas, con su consecuencia y con lo que él hizo', !f, f);
f = faltan(Object.keys(D.BATALLAS).map(k => { const b = D.BATALLAS[k]; return (b.planes.length !== 3 || b.planes.filter(p => p.h).length !== 1 || !b.real || !E.some(e => e.b === k)) && k; })); ok('seis batallas, con tres planes y uno solo el suyo', Object.keys(D.BATALLAS).length === 6 && !f, f);
const lam = [...new Set(E.map(e => e.lam).concat(Object.values(D.FINALES).map(x => x.lam), 'portada'))];
f = faltan(lam.map(l => !existsSync(join(ARTE, l + '.webp')) && l)); ok('están las ' + lam.length + ' láminas', !f, f);
f = faltan(lam.map(l => E.filter(e => e.lam === l).length > 2 && l).concat(E.map((e, i) => i && e.lam === E[i - 1].lam && e.id))); ok('ninguna lámina se repite seguida ni sale más de dos veces', !f, f);
{ const todo = JSON.stringify([E, D.BATALLAS, 'Falangitas'], (k, v) => typeof v === 'function' ? String(v) : v); f = faltan(D.GLOSARIO.map(g => (!g[1] || !new RegExp('(^|[^\\p{L}])(' + g[0] + ')(?![\\p{L}])', 'u').test(todo)) && g[0])); ok('cada palabra del glosario sale en algún texto', !f, f); }
f = faltan(Object.keys(D.GENTE).map(l => !existsSync(join(ARTE, 'cara-' + l + '.webp')) && l)); ok('están los ' + Object.keys(D.GENTE).length + ' retratos', !f, f);
ok('el arte lleva su licencia', existsSync(join(ARTE, 'LICENSE.txt')) && /CC BY-SA 3\.0/.test(readFileSync(join(ARTE, 'LICENSE.txt'), 'utf8')));
const sw = readFileSync(join(RAIZ, 'sw.js'), 'utf8');
f = faltan(['js/alejandro.js', 'js/alejandro-datos.js', 'js/ui-alejandro.js', 'css/alejandro.css', 'assets/alejandro/mapa.webp'].concat(lam.map(l => 'assets/alejandro/' + l + '.webp'), Object.keys(D.GENTE).map(l => 'assets/alejandro/cara-' + l + '.webp')).map(x => !sw.includes("'" + x + "'") && x)); ok('todo se guarda para jugar sin conexión', !f, f);

/* ---------- recorridos. Las batallas van dadas por ganadas, menos en su prueba ---------- */
const ganada = (n0 = 100) => ({ victoria: true, t: 200, estado: { man: ['falange', 'jinetes', 'tesalios', 'hoplitas', 'peltastas', 'general'].map(t => ({ lado: 0, tropa: t, n0, n: n0 * .85 })).concat([{ lado: 1, tropa: 'hoplitas', n0: 500, n: 100 }]) } });
function recorre(elige, fin) {
  const s = A.entra(A.nueva('general')); let g = 0; const vistas = [];
  while (s.fase !== 'fin' && g++ < 900) {
    const e = A.escena(s);
    if (s.fase === 'cap') A.empieza(s);
    else if (s.fase === 'escena') {
      if (fin && fin(e, s)) break; vistas.push(e.id);
      if (e.b) A.anota(s, e.b, elige(D.BATALLAS[e.b].planes.map((p, n) => Object.assign({ n }, p)), e, s), ganada()); else if (e.o) A.elige(s, elige(A.opciones(s), e, s)); else A.sigue(s);
    } else if (s.fase === 'parte') A.trasBatalla(s, 'sigue'); else A.sigue(s);
    for (const k in s.ind) if (!(s.ind[k] >= 0 && s.ind[k] <= 100)) throw new Error(k + ' se sale: ' + s.ind[k]);
    for (const k in s.ej) if (!(s.ej[k] >= 0)) throw new Error(k + ' negativo');
  }
  return { s, g, vistas };
}
const comoEl = ops => (ops.find(o => o.h) || ops[0]).n;
{
  const { s, g, vistas } = recorre(comoEl), q = A.fidelidad(s);
  ok('haciendo lo que él hizo se llega a su final', g < 900 && s.fin === 'historia', s.fin + ' en ' + g);
  ok('y cuenta como todas iguales', q.si === q.de && q.de > 40, JSON.stringify(q));
  ok('se pasa por las seis batallas y por el final de verdad', ['queronea', 'granico', 'isos', 'gaugamela', 'puertas', 'hidaspes', 'muerte'].every(k => vistas.includes(k)));
  ok('llega con sus heridas apuntadas', s.her.length >= 8, String(s.her.length));
  ok('el balance final dice algo', A.balance(s).length >= 4);
}
{
  const fines = {}; let z = 7, roto = '';
  const az = () => ((z = (z * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 400; k++) try { const { s, g } = recorre(ops => ops[Math.floor(az() * ops.length)].n); if (g >= 900 || !D.FINALES[s.fin]) roto = 'atascada en ' + (A.escena(s) || {}).id; fines[s.fin] = (fines[s.fin] || 0) + 1; } catch (e) { roto = e.message; }
  ok('400 vidas al azar: ninguna se atasca ni se sale de cuentas', !roto, roto);
  ok('al azar salen al menos tres finales distintos', Object.keys(fines).length >= 3, JSON.stringify(fines)); console.log('     ' + JSON.stringify(fines));
}
{
  const s = A.entra(A.nueva('general')); A.empieza(s); const t = JSON.parse(JSON.stringify(s)); ok('la partida se guarda y vuelve igual', JSON.stringify(t) === JSON.stringify(s) && A.escena(t).id === E[0].id);
}
{
  const { s } = recorre(comoEl, e => e.id === 'dario'); ok('el tesoro y los tesalios son cuentas aparte', s.ej.tsl < 2400 && s.tes > 5000 && !('tes' in s.ej), JSON.stringify([s.ej, s.tes]));
  const lee = (s, id) => { const e = E.find(x => x.id === id); return JSON.stringify([e.x, (e.o || []).map(o => [o.t, o.d, o.r])].flat(4).map(v => A.dato(v, s))); };
  const no = { m: {}, bat: {} }, si = { m: { bucefalo: 1, roxana: 1, flecha: 1, sisigambis: 1 }, bat: {} };
  ok('no se habla de lo que en esta vida no pasó', !/Bucéfalo/.test(lee(no, 'poro')) && /Bucéfalo/.test(lee(si, 'poro')) && !/Roxana/.test(lee(no, 'epilogo') + lee(no, 'muerte')) && !/pulmón/.test(lee(no, 'autopsia')) && !/su madre/.test(lee(no, 'dario')));
}
/* ---------- las batallas, con el motor de siempre ---------- */
{ const flojos = []; for (const id of Object.keys(D.BATALLAS)) for (let p = 0; p < 3; p++) { let g = 0; for (let k = 0; k < 4; k++) { const s = A.entra(A.nueva('historia')); g += !!A.resuelve(A.crea(s, id, p, 500 + k * 13)).victoria; } if (g < 3) flojos.push(id + ' ' + (p + 1) + ': ' + g + ' de 4'); }
  ok('«Para vivirla»: cualquier plan gana casi siempre', !flojos.length, flojos.join(', ')); }
for (const id of Object.keys(D.BATALLAS)) {
  const { s } = recorre(comoEl, e => e.b === id), r = A.resuelve(A.crea(s, id, 0, 4242)), antes = JSON.parse(JSON.stringify(s)), res = A.anota(s, id, 0, r);
  ok(D.BATALLAS[id].n + ': se lucha y deja parte', s.fase === 'parte' && res.bajas[1] > 0 && res.ini[0] > 200 && typeof res.gan === 'boolean', JSON.stringify(res).slice(0, 160));
  A.trasBatalla(s, 'repite', antes); ok(D.BATALLAS[id].n + ': se puede volver a luchar', s.fase === 'escena' && A.escena(s).b === id && JSON.stringify(s.ej) === JSON.stringify(antes.ej));
}
{
  const RAIZ = join(ARTE, '..', '..'), units = JSON.parse(readFileSync(join(RAIZ, 'assets/units/units.json'), 'utf8')), mal2 = [];
  for (const id in D.BATALLAS) for (const [k, v] of Object.entries(D.BATALLAS[id].aspecto || {})) {
    const t = k.slice(0, -1), n = v.split(':')[0];
    if (k.slice(-1) !== '1' || !D.BATALLAS[id].rival[t]) mal2.push(id + ': ' + k);
    if (units[n] ? !existsSync(join(RAIZ, 'assets/units', n + '.bin')) || !existsSync(join(RAIZ, 'assets/units', n + '.webp')) : ['', '_lejos', '_muylejos', '_fondo'].some(q => !existsSync(join(RAIZ, 'assets/soldados', n + q + '.bin')))) mal2.push(id + ': falta ' + n);
  }
  ok('persas e indios llevan su modelo, y está', !mal2.length && ['granico', 'isos', 'gaugamela', 'puertas', 'hidaspes'].every(b => D.BATALLAS[b].aspecto), mal2.join(', '));
}
{
  const { s } = recorre(comoEl, e => e.b === 'isos'), r = ganada(); r.victoria = false; A.anota(s, 'isos', 0, r); A.trasBatalla(s, 'acepta'); ok('aceptar una derrota acaba la historia', s.fase === 'fin' && s.fin === 'caido');
}
console.log(mal ? mal + ' mal' : 'Todo bien'); process.exit(mal ? 1 : 0);
