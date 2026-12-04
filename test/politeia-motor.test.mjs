// AQVILA — PN1 Politeia, motor nuevo. Prueba de humo. node test/politeia-motor.test.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const MO = require('../js/politeia-motor.js');
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? 'bien  ' : 'MAL   ') + t); };

// Siempre la primera acción, hasta el final.
function juega(sem, tope) {
  const M = MO.nueva({ semilla: sem }); let n = 0, vacia = false;
  while (!M.fin && n < (tope || 200)) { const a = MO.acciones(M); if (!a.length) { vacia = true; break; } MO.jugar(M, a[0].id); n++; }
  return { M, n, vacia };
}
const r1 = juega(1);
ok(!!r1.M.fin && r1.n <= 200, 'semilla 1, primera acción: llega a «fin» en ' + r1.n + ' llamadas (' + (r1.M.fin && r1.M.fin.id) + ')');
ok(!r1.vacia, 'acciones nunca vacía mientras no hay fin');
ok(MO.acciones(r1.M).length === 0, 'con fin, acciones queda vacía');

// Determinismo.
ok(MO.firma(juega(1).M) === MO.firma(r1.M), 'misma semilla, misma firma');
ok(MO.firma(juega(2).M) !== MO.firma(r1.M), 'otra semilla, otra firma');

// Acciones siempre con «cerrar» y sin fin; recorre varias semillas.
let vacias = 0, sinCerrar = 0;
for (let s = 1; s <= 30; s++) { const M = MO.nueva({ semilla: s }); let n = 0; while (!M.fin && n++ < 200) { const a = MO.acciones(M); if (!a.length) vacias++; if (!a.some(x => x.id === 'cerrar')) sinCerrar++; MO.jugar(M, a[a.length > 1 ? 1 : 0].id); } }
ok(vacias === 0 && sinCerrar === 0, 'en 30 partidas nunca vacía y siempre con «cerrar»');

// JSON ida y vuelta a mitad de estación.
const A = MO.nueva({ semilla: 5 }); MO.jugar(A, MO.acciones(A)[0].id); MO.jugar(A, MO.acciones(A)[0].id);
const B = JSON.parse(JSON.stringify(A));
ok(A.ratos === 2 && MO.firma(A) === MO.firma(B), 'JSON ida y vuelta a mitad de estación: misma firma');
for (let i = 0; i < 40 && !A.fin; i++) { MO.jugar(A, MO.acciones(A)[0].id); MO.jugar(B, MO.acciones(B)[0].id); }
ok(MO.firma(A) === MO.firma(B), 'la copia sigue jugando igual');

// Repetir tras derrota: partida pasiva hasta perder.
let D = null;
for (let s = 1; s <= 60 && !D; s++) { const M = MO.nueva({ semilla: s }); let n = 0; while (!M.fin && n++ < 200) MO.jugar(M, 'cerrar'); if (M.fin && M.fin.clase === 'derrota') D = M; }
ok(!!D, 'partida pasiva con derrota encontrada (' + (D && D.fin.id) + ')');
if (D) {
  const R = MO.repetir(D), fotoPaso = JSON.parse(D.foto).paso;
  ok(R.fin === null && R.paso === fotoPaso && R.ratos === 4, 'repetir vuelve al principio de la estación');
  ok(R.rng !== JSON.parse(D.foto).rng, 'repetir avanza el azar');
  ok(R.cuenta.repeticiones === 1, 'repetir cuenta la repetición');
  for (let i = 0; i < 200 && !R.fin; i++) MO.jugar(R, MO.acciones(R)[0].id);
  ok(!!R.fin, 'la partida repetida también termina');
}
const p = MO.nueva({ semilla: 3 });
ok(MO.edad(p, 'solon') === 40 && MO.resumen(p).gobernante === 'Solón', 'edad de Solón en 594: 40; resumen del gobernante');
console.log(mal ? '\n' + mal + ' fallo(s)' : '\nTodo bien');
process.exit(mal ? 1 : 0);
