// AQVILA RD7b — prueba corta de la ruta del Tíber (lógica pura). node test/tiber.test.js
const assert = require('assert');
const R = require('../js/tiber-ruta.js');
let n = 0, mal = 0;
function t(nombre, f) { try { f(); n++; console.log('bien', nombre); } catch (e) { mal++; console.log('MAL', nombre, '—', e.message); } }

t('hay tres bifurcaciones reales (salinas, brazo muerto, brazo de la isla) y todas acaban cerradas', () => {
  for (const id of ['salinas', 'laguna', 'brazoMalo']) {
    const c = R.canales.find(k => k.id === id), f = c.pts[c.pts.length - 1];
    assert.ok(!c.bueno, id + ' es brazo malo');
    assert.ok(f.hw < 3, id + ' acaba estrecho (cañas)');
    assert.ok(R.consulta(f.x, f.z).sd > -MARGEN(), id + ' la barca no cabe al fondo');
    const o = c.pts[0], q = R.consulta(o.x, o.z);
    assert.ok(q.sd < -3, id + ' nace dentro del agua del camino');
  }
});
function MARGEN() { return R.MARGEN; }
t('el camino bueno es agua de principio a fin', () => {
  for (let s = R.sIni; s <= R.sMeta; s += 10) { const p = R.puntoEn(s); assert.ok(R.consulta(p.x, p.z).sd < -5, 'seco en s=' + s); }
});
t('la meta es el muelle del Foro Boario, al final del camino', () => {
  assert.ok(R.largoJuego > 1400 && R.largoJuego < 1650, "largo " + R.largoJuego);
  assert.ok(R.consulta(R.META.x, R.META.z).sd < -MARGEN());
});
t('un piloto que sigue el camino bueno llega sin desvíos en 2–3 minutos', () => {
  const b = new R.Barca(0); let seg = 0;
  while (!b.llegado && seg < 400) { b.paso(0.05, R.pilotoAuto(b)); seg += 0.05; }
  assert.ok(b.llegado, 'no llegó');
  assert.strictEqual(b.desvios, 0);
  assert.ok(seg > 120 && seg < 190, 'tardó ' + seg.toFixed(0) + ' s');
});
t('la barca quieta (sin dedo) se queda en el agua y avanza sola', () => {
  const b = new R.Barca(0.02); const z0 = b.z;
  for (let i = 0; i < 400; i++) b.paso(0.05, 0);
  assert.ok(b.z < z0 - 100, 'no avanzó');
  assert.ok(R.consulta(b.x, b.z).sd <= -R.MARGEN + 0.01);
});
t('meterse por el canal de las salinas: se frena al fondo, cuenta un desvío y se puede volver', () => {
  const b = new R.Barca(0.04);
  // el piloto sigue el canal de las salinas hasta toparse con las cañas
  const sal = R.canales.find(k => k.id === 'salinas');
  let seg = 0;
  while (b.bloqueado < 2 && seg < 120) {
    const q = R.consulta(b.x, b.z); let objX, objZ;
    const cerca = sal.pts.reduce((m, p, i) => (Math.hypot(p.x - b.x, p.z - b.z) < Math.hypot(sal.pts[m].x - b.x, sal.pts[m].z - b.z) ? i : m), 0);
    const p = sal.pts[Math.min(sal.pts.length - 1, cerca + 4)];
    const e = R.envolver(Math.atan2(p.x - b.x, -(p.z - b.z)) - b.rumbo);
    b.paso(0.05, Math.max(-1, Math.min(1, e * 2.4))); seg += 0.05;
  }
  assert.strictEqual(b.desvios, 1, 'un desvío');
  assert.ok(b.bloqueado >= 2, 'frenada al fondo');
  assert.strictEqual(b.vel, 0);
  // girar en redondo suelta la barca
  const z0 = b.z; seg = 0;
  while (seg < 8) { b.paso(0.05, 1); seg += 0.05; }
  assert.ok(Math.abs(R.envolver(b.rumbo)) > 0 && b.canal !== null);
});
t('las hogueras y los hombres están en tierra, a lo largo de la orilla buena; no hay en brazos malos', () => {
  assert.ok(R.fuegos.length >= 20, 'pocas hogueras: ' + R.fuegos.length);
  for (const f of R.fuegos) { const q = R.consulta(f.x, f.z); assert.ok(q.sd > 1, 'hoguera en el agua'); assert.ok(q.canal.bueno, 'hoguera en brazo malo'); }
  for (const bz of R.barcazas) for (const h of bz.hombres) assert.ok(R.consulta(h.x, h.z).sd > 0.5, 'hombre en el agua');
  for (const bz of R.barcazas) assert.ok(R.consulta(bz.x, bz.z).sd < -2, 'barcaza en tierra');
});
t('el campo de distancias coincide con la consulta exacta y marca los brazos malos', () => {
  const c = R.construirCampo();
  for (const [x, z] of [[0, 10], [45, -330], [-105, -340], [10, -800], [100, -300], [0, -1300]]) {
    const a = R.consulta(x, z).sd, b = R.leerCampo(c, x, z).sd;
    assert.ok(Math.abs(Math.max(-6, Math.min(26, a)) - b) < 1.6, 'campo ' + x + ',' + z + ': ' + a.toFixed(1) + ' vs ' + b.toFixed(1));
  }
  assert.ok(R.leerCampo(c, -105, -340).malo > 0.7, 'salinas frías');
  assert.ok(R.leerCampo(c, 10, -800).malo > 0.7, 'laguna fría');
  assert.ok(R.leerCampo(c, 45, -330).malo < 0.2, 'camino bueno cálido');
});
t('el lugar cambia: Ostia al salir, Roma al llegar', () => { assert.strictEqual(R.lugarEn(0), 'Ostia'); assert.strictEqual(R.lugarEn(0.95), 'Roma'); });
console.log(n + ' bien, ' + mal + ' mal'); process.exit(mal ? 1 : 0);
