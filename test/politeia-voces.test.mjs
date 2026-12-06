// AQVILA — PN11 Politeia: los textos que ve el jugador (CA6). node test/politeia-voces.test.mjs
// Juega ≥ 20 partidas con bots, junta todo texto que sale (acciones, crónica y libro, resumen, avisos, hilos, voces)
// y comprueba que ninguno lleva una cifra de nivel («nivel 2», «(deudas, nivel 1)»). Además, una pasada por las cadenas de la ciudad.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const MO = require('../js/politeia-motor.js'), V = require('../js/politeia-voces.js');
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? 'bien  ' : 'MAL   ') + t); };

const NIVEL = /nivel\s*\d/i, PAREN = /\([^)]*,\s*nivel/i;
const malo = t => NIVEL.test(t) || PAREN.test(t);
// Junta todas las cadenas de un objeto (en profundidad), salvo los campos internos que no se enseñan.
const INTERNOS = new Set(['foto', 'id', 'tipo', 'lugar', 'quien', 'derrota', 'salidas', 'estado', 'clase', 'etiqueta', 'fuente']);
function cadenas(o, out, prof) {
  if (o == null || (prof | 0) > 8) return out;
  if (typeof o === 'string') { out.push(o); return out; }
  if (Array.isArray(o)) { for (const x of o) cadenas(x, out, (prof | 0) + 1); return out; }
  if (typeof o === 'object') for (const k in o) if (!INTERNOS.has(k)) cadenas(o[k], out, (prof | 0) + 1);
  return out;
}
const rngB = s => () => { s = (s + 0x6D2B79F5) | 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// Bot: atiende crisis casi siempre; si no, elige al azar (dilemas, leyes, obras, puerto...). Repite tras derrota para llegar al final.
function bot(M, as, r) {
  const at = as.filter(a => a.id.startsWith('atender_'));
  if (at.length && r() < 0.7) return at[Math.floor(r() * at.length)].id;
  return as[Math.floor(r() * as.length)].id;
}

const textos = [], vistos = new Set(); let partidas = 0, estaciones = 0, completas = 0;
const mete = t => { if (typeof t === 'string' && t && !vistos.has(t)) { vistos.add(t); textos.push(t); } };
for (let s = 1; s <= 24; s++) {
  let M = MO.nueva({ semilla: s }); const r = rngB(s * 13 + 1), dichas = new Map(); let k = 0, rep = 0, ult = -1; partidas++;
  while (k++ < 600) {
    if (M.paso !== ult) { ult = M.paso; estaciones++; for (const l in V.LUGARES) { const f = V.fraseDe(l, M, dichas); if (f) mete(f.frase); const fr = V.fraseDe(l, MO.resumen(M), dichas); if (fr) mete(fr.frase); } }
    for (const t of cadenas(MO.resumen(M), [])) mete(t);
    if (M.fin) { if (M.fin.clase === 'derrota' && rep++ < 30) { M = MO.repetir(M); continue; } break; }
    const as = MO.acciones(M);
    for (const a of as) mete(a.texto);
    MO.jugar(M, bot(M, as, r), { arg: ['pobres', 'ricos', 'dioses'][Math.floor(r() * 3)] });
  }
  if (M.paso >= 11) completas++;
  for (const c of M.cronica) mete(c.texto);
  for (const t of cadenas(M.libro, [])) mete(t);
  for (const t of cadenas(M.libroPrev, [])) mete(t);
  for (const t of cadenas(MO.cronica(M), [])) mete(t);
}
// Textos fijos de las voces y de los datos del motor (por si salen en otra pantalla).
for (const t of cadenas(V.LUGARES, [])) mete(t);
for (const t of cadenas(V.TARDE, [])) mete(t);
for (const t of cadenas(V.PERSONAJES, [])) mete(t);
for (const t of cadenas(V.VUELVE, [])) mete(t);
for (const t of cadenas(MO.datos, [])) mete(t);

const hits = textos.filter(malo);
ok(partidas >= 20 && completas >= 10, 'partidas jugadas: ' + partidas + ' (' + completas + ' llegan a la estación 12; ' + estaciones + ' estaciones)');
ok(textos.length > 500 && textos.some(t => t.startsWith('Timón vuelve') || t.startsWith('El hijo de Timón')) && textos.some(t => /Lisis/.test(t)) && textos.some(t => /Damón/.test(t)), 'se recogen textos de acciones, crónica, resumen, hilos (Timón, Lisis, Damón) y voces');
ok(hits.length === 0, 'CA6: ' + hits.length + ' apariciones en ' + textos.length + ' textos' + (hits.length ? ' (p. ej. «' + hits[0] + '»)' : ''));

// Pasada estática: cadenas literales de la ciudad (solo se lee el archivo como texto).
const src = fs.readFileSync(new URL('../js/politeia-ciudad.js', import.meta.url), 'utf8');
const lit = src.match(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g) || [];
const enCiudad = lit.filter(x => /nivel \d/i.test(x));
ok(enCiudad.length === 0, 'CA6: ciudad, ' + enCiudad.length + ' cadenas con «nivel N» de ' + lit.length + ' literales' + (enCiudad.length ? ' (' + enCiudad[0].slice(0, 80) + ')' : ''));

// Timón en su puerta: la frase de su vuelta sale una vez y no más de 2 veces por partida.
{ let peor = 0;
  for (let s = 1; s <= 20; s++) { const M = MO.nueva({ semilla: s }), d = new Map(); let k = 0; const r = rngB(s);
    while (!M.fin && k++ < 300) { V.fraseDe('puerta', M, d); V.fraseDe('puerta', MO.resumen(M), d); const as = MO.acciones(M); MO.jugar(M, bot(M, as, r)); }
    for (const x of Object.values(V.VUELVE)) peor = Math.max(peor, d.get(x.frase) || 0); }
  ok(peor >= 1 && peor <= 2, 'Timón vuelve a su puerta con su frase (la más repetida sale ' + peor + ' veces; ≤ 2)'); }

console.log('CA6: ' + hits.length + ' apariciones en ' + textos.length + ' textos');
console.log(mal ? '\n' + mal + ' fallo(s)' : '\nTodo bien');
process.exit(mal ? 1 : 0);
