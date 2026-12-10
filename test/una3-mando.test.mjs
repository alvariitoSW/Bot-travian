// AQVILA — UNA-3: mandar como en la colina (órdenes para después, recolocar huidos, motivos de la moral), sin pantalla.
// node test/una3-mando.test.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert';
const require = createRequire(import.meta.url);
require('../js/data.js');
const Z = require('../js/simulador.js');
let n = 0, mal = 0;
function t(nombre, f) { try { f(); n++; console.log('bien', nombre); } catch (e) { mal++; console.log('MAL', nombre, '—', e.message); } }
const crea = (mas, sem) => Z.crear({ semilla: sem || 3, manipulos: mas.map(m => Object.assign({ mando: 'jugador' }, m)) });
const ev = (S, tipo, f) => S.reg.filter(e => e.tipo === tipo && (!f || f(e)));
const hasta = (S, f, max) => { const t0 = S.t; while (!f() && S.t - t0 < (max || 300) && S.fase !== 'fin') Z.paso(S); return S.t - t0; };

t('CA9: «después» guarda hasta tres órdenes y la cuarta se niega', () => {
  const S = crea([{ lado: 0, tropa: 'hastati', x: 0, y: -100 }, { lado: 1, tropa: 'galos', x: 0, y: 150 }]);
  assert.strictEqual(Z.ordenar(S, { tipo: 'mover', lado: 0, ids: [0], x: 0, y: -60 }), '');
  for (const x of [10, 20, 30]) assert.strictEqual(Z.ordenar(S, { tipo: 'despues', lado: 0, ids: [0], cond: 'siempre', orden: { tipo: 'mover', x, y: -60 } }), '');
  assert.strictEqual(S.man[0].cola.length, 3);
  assert.ok(Z.ordenar(S, { tipo: 'despues', lado: 0, ids: [0], cond: 'siempre', orden: { tipo: 'mover', x: 40, y: -60 } }).includes('tres'));
});
t('CA10: al llegar, la siguiente arranca sola en ≤ 2 s y lo dice con su nombre', () => {
  const S = crea([{ lado: 0, tropa: 'hastati', x: 0, y: -100 }, { lado: 1, tropa: 'galos', x: 0, y: 150 }]);
  Z.ordenar(S, { tipo: 'mover', lado: 0, ids: [0], x: 0, y: -80 });
  Z.ordenar(S, { tipo: 'despues', lado: 0, ids: [0], cond: 'resisten', orden: { tipo: 'mover', x: -40, y: -80 } });
  hasta(S, () => !S.man[0].dest);
  const tLlega = S.t; hasta(S, () => ev(S, 'encadena').length, 10);
  const e = ev(S, 'encadena')[0]; assert.ok(e, 'no arrancó');
  assert.ok(e.t - tLlega <= 2, 'tardó ' + (e.t - tLlega));
  assert.ok(/Hastati .*: apoyan el flanco izquierdo/.test(e.texto), e.texto);
  hasta(S, () => !S.man[0].dest); assert.ok(Math.hypot(S.man[0].x + 40, S.man[0].y + 80) < 2, 'no llegó al flanco');
});
t('CA10: una carga acaba cuando el rival huye y entonces sigue el plan', () => {
  const S = crea([{ lado: 0, tropa: 'principes', x: 0, y: -20 }, { lado: 1, tropa: 'velites', x: 0, y: 20, moral: 0.25 }, { lado: 1, tropa: 'galos', x: 200, y: 200 }]);
  Z.ordenar(S, { tipo: 'cargar', lado: 0, ids: [0], objetivo: 1 });
  Z.ordenar(S, { tipo: 'despues', lado: 0, ids: [0], cond: 'siempre', orden: { tipo: 'mover', x: 30, y: 0 } });
  hasta(S, () => ev(S, 'encadena').length, 200);
  const r = ev(S, 'ruptura', e => e.id === 1)[0] || ev(S, 'caida', e => e.id === 1)[0], e = ev(S, 'encadena')[0];
  assert.ok(r && e, 'sin ruptura o sin encadenar'); assert.ok(e.t - r.t <= 2 + 1e-9, 'tardó ' + (e.t - r.t)); assert.ok(/van allí/.test(e.texto));
});
t('CA11: «si resisten» no arranca si dudan, y dice por qué', () => {
  const S = crea([{ lado: 0, tropa: 'hastati', x: 0, y: -100, moral: 0.3 }, { lado: 1, tropa: 'galos', x: 0, y: 150 }]);
  Z.paso(S); assert.strictEqual(S.man[0].estado, 'duda');
  Z.ordenar(S, { tipo: 'mover', lado: 0, ids: [0], x: 0, y: -90 });
  Z.ordenar(S, { tipo: 'despues', lado: 0, ids: [0], cond: 'resisten', orden: { tipo: 'mover', x: 40, y: -90 } });
  hasta(S, () => ev(S, 'cola-no').length, 60);
  assert.ok(ev(S, 'cola-no')[0] && /no apoyan, dudan/.test(ev(S, 'cola-no')[0].texto));
  assert.strictEqual(ev(S, 'encadena').length, 0); assert.strictEqual(S.man[0].cola.length, 0);
});
t('«si flaquean» salta en cuanto dudan, aunque estén luchando', () => {
  const S = crea([{ lado: 0, tropa: 'velites', x: 0, y: -20 }, { lado: 1, tropa: 'galos', x: 0, y: 20 }]);
  Z.ordenar(S, { tipo: 'cargar', lado: 0, ids: [0], objetivo: 1 });
  Z.ordenar(S, { tipo: 'despues', lado: 0, ids: [0], cond: 'flaquean', orden: { tipo: 'mover', x: 0, y: -80 } });
  hasta(S, () => ev(S, 'encadena').length || !['firme', 'duda'].includes(S.man[0].estado), 200);
  const e = ev(S, 'encadena')[0]; assert.ok(e, 'no se retiraron'); assert.ok(/vuelven atrás/.test(e.texto));
  assert.ok(S.man[0].moral < 0.46 || S.man[0].estado === 'duda');
});
t('una orden nueva borra lo pendiente', () => {
  const S = crea([{ lado: 0, tropa: 'hastati', x: 0, y: -100 }, { lado: 1, tropa: 'galos', x: 0, y: 150 }]);
  Z.ordenar(S, { tipo: 'mover', lado: 0, ids: [0], x: 0, y: -60 });
  Z.ordenar(S, { tipo: 'despues', lado: 0, ids: [0], cond: 'siempre', orden: { tipo: 'mover', x: 9, y: 9 } });
  Z.ordenar(S, { tipo: 'aguantar', lado: 0, ids: [0] }); assert.strictEqual(S.man[0].cola.length, 0);
});
t('CA13: un manípulo que huye corre al sitio y se rehace en ≤ 20 s si no le persiguen', () => {
  const S = crea([{ lado: 0, tropa: 'hastati', x: 0, y: -40 }, { lado: 1, tropa: 'galos', x: 0, y: 200 }, { lado: 0, tropa: 'triarii', x: -200, y: -200 }]);
  S.man[0].moral = -0.1; Z.paso(S); assert.strictEqual(S.man[0].estado, 'roto');
  assert.ok(Z.ordenar(S, { tipo: 'mover', lado: 0, ids: [0], x: 0, y: 0 }), 'a un roto no se le puede mover');
  assert.strictEqual(Z.ordenar(S, { tipo: 'rehacer', lado: 0, ids: [0], x: 0, y: -90 }), '');
  assert.ok(/se rehacen allí/.test(ev(S, 'orden').pop().texto));
  hasta(S, () => Math.hypot(S.man[0].x, S.man[0].y + 90) <= 3, 60);   /* corren allí (no salen del campo) */
  const dt = hasta(S, () => S.man[0].estado !== 'roto', 60);   /* y una vez allí se rehacen */
  assert.strictEqual(S.man[0].estado, 'duda'); assert.ok(dt <= 20, 'tardó ' + dt); assert.ok(S.t < 40, 'en total ' + S.t);
  assert.ok(ev(S, 'rehecho')[0] && /se rehacen$/.test(ev(S, 'rehecho')[0].texto));
});
t('CA14: el rehecho vuelve con la moral ≤ 50 %, sube despacio y avisa al volver a la línea', () => {
  const S = crea([{ lado: 0, tropa: 'hastati', x: 0, y: -40 }, { lado: 1, tropa: 'galos', x: 0, y: 200 }, { lado: 0, tropa: 'triarii', x: -200, y: -200 }]);
  S.man[0].moral = -0.1; Z.paso(S); Z.ordenar(S, { tipo: 'rehacer', lado: 0, ids: [0], x: 0, y: -90 });
  hasta(S, () => S.man[0].estado !== 'roto', 60);
  const m0 = S.man[0].moral; assert.ok(m0 <= 0.5, 'moral ' + m0);
  Z.avanzar(S, 20); const m1 = S.man[0].moral; assert.ok(m1 > m0 + 0.05 && m1 < m0 + 0.25, m0 + ' → ' + m1);
  assert.strictEqual(S.man[0].estado, 'firme');
  Z.ordenar(S, { tipo: 'mover', lado: 0, ids: [0], x: 0, y: -40 }); assert.ok(ev(S, 'vuelven')[0] && /vuelven a la línea/.test(ev(S, 'vuelven')[0].texto));
});
t('CA13: si les persiguen, no se rehacen', () => {
  const S = crea([{ lado: 0, tropa: 'hastati', x: 0, y: -40 }, { lado: 1, tropa: 'equites', x: 0, y: -60, mando: 'jugador' }, { lado: 0, tropa: 'triarii', x: -200, y: -200 }]);
  S.man[0].moral = -0.1; Z.paso(S); Z.ordenar(S, { tipo: 'rehacer', lado: 0, ids: [0], x: 0, y: -60 });
  Z.ordenar(S, { tipo: 'aguantar', lado: 1, ids: [1] }); Z.avanzar(S, 20);
  assert.strictEqual(S.man[0].estado, 'roto');
});
t('CA15: el flanco aparece como motivo con sus palabras', () => {
  const S = crea([{ lado: 0, tropa: 'hastati', x: 0, y: 0, a: Math.PI / 2 }, { lado: 1, tropa: 'galos', x: 0, y: 14, a: -Math.PI / 2 }, { lado: 1, tropa: 'galos', x: 30, y: 0, a: Math.PI }, { lado: 0, tropa: 'triarii', x: -200, y: -200 }, { lado: 0, tropa: 'triarii', x: -230, y: -200 }]);
  Z.ordenar(S, { tipo: 'cargar', lado: 1, ids: [2], objetivo: 0 }); Z.ordenar(S, { tipo: 'cargar', lado: 1, ids: [1], objetivo: 0 });
  Z.avanzar(S, 25);
  const m = Z.motivos(S.man[0]); assert.ok(m.length, 'sin motivos'); assert.ok(m.some(x => x.txt === 'le pillan el flanco'), JSON.stringify(m));
});
t('CA15: en una batalla entera, ≥ 90 % de los que caen bajo el 60 % tienen motivo escrito', () => {
  for (const sem of [1, 2, 3]) {
    const S = Z.crear({ semilla: sem, ejercitos: [{ hastati: 1200, principes: 1200, triarii: 600, velites: 480, equites: 240 }, { galos: 3600, jinetes: 240 }] });
    let caen = 0, con = 0; const visto = new Set();
    while (S.fase !== 'fin' && S.t < 600) { Z.paso(S); for (const u of S.man) if (!visto.has(u.id) && (u.estado === 'firme' || u.estado === 'duda') && u.moral < 0.6) { visto.add(u.id); caen++; if (Z.motivos(u).length) con++; } }
    assert.ok(caen > 3 && con / caen >= 0.9, 'semilla ' + sem + ': ' + con + ' de ' + caen);
  }
});
t('los motivos no están en jerga: todos en español llano', () => { for (const k in Z.MOTIVOS) assert.ok(/^[a-záéíóúñ ]+$/.test(Z.MOTIVOS[k]), Z.MOTIVOS[k]); });
t('la batalla sin órdenes nuevas da lo mismo que antes (mismo guardado y carga)', () => {
  const S = Z.crear({ semilla: 5, ejercitos: [{ hastati: 1200, principes: 1200 }, { galos: 2400 }] });
  Z.avanzar(S, 60); const S2 = Z.cargar(Z.guardar(S)); Z.avanzar(S, 60); Z.avanzar(S2, 60);
  assert.deepStrictEqual(S.man.map(u => Math.round(u.n)), S2.man.map(u => Math.round(u.n)));
});

console.log('\n' + n + ' bien, ' + mal + ' mal'); if (mal) process.exit(1);
