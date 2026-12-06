/* AQVILA — CERCA-1 · El intercambio de golpes (CA35) y los caídos quietos (CA34), sobre el motor, sin pantalla.
   node test/viva-golpes.test.mjs
   Cinco semillas de un choque de dos bloques de hoplitas, 60 s. Mide en llano: lo irregular del ritmo entre golpes de una pareja,
   las respuestas del que recibe, amagos y tanteos, ráfagas, golpes «a compás» y si algún caído se mueve en el suelo.
   Y un jugador simulado que alza el escudo pronto, a tiempo o tarde: el motor le dice cuál fue. */
import assert from 'node:assert';
import { crearBatalla } from '../js/batalla/motor.js';
import { DUELO } from '../js/batalla/duelo.js';
let n = 0, mal = 0;
function t(nombre, f) { try { f(); n++; console.log('bien', nombre); } catch (e) { mal++; console.log('MAL', nombre, '—', e.message); } }
const DT = 1 / 30, SEMILLAS = [3, 7, 11, 19, 23];
const dos = semilla => crearBatalla({ semilla, vivo: true, bloques: [   /* CERCA-1: el duelo jugable (lo vivo encendido) */
  { id: 'a', bando: 'a', frente: 8, filas: 8, x: 0, z: 6, yaw: 0 }, { id: 'b', bando: 'b', frente: 8, filas: 8, x: 0, z: -6, yaw: Math.PI }], tu: { bloque: 'a', col: 4 } });
const media = L => L.reduce((a, b) => a + b, 0) / Math.max(1, L.length);
const cv = L => { const m = media(L); return m > 0 ? Math.sqrt(media(L.map(x => (x - m) ** 2))) / m : 0; };
const pct = (a, b) => (100 * a / Math.max(1, b)).toFixed(1) + ' %';

/* un choque de 60 s con una semilla: lo que se mide */
function choque(semilla) {
  const B = dos(semilla); B.tu.auto = true; B.forzar.moral('a', -5); B.forzar.moral('b', -5);   /* ninguno se rompe: se mide la lucha */
  B.orden('a', { avance: 1 }); B.orden('b', { avance: 1 });
  const parejas = new Map(), porAtk = new Map(), resp = {}, caidos = new Map(); let amagos = 0, armados = 0, tanteos = 0, golpes = 0, recompone = 0;
  let deriva = 0, cambios = 0, comprobados = 0;
  const foto = h => ({ x: h.x, z: h.z, yaw: h.yaw, m: JSON.stringify(h.muerto) });
  for (let i = 0; i < Math.round(60 / DT); i++) {
    /* cada 8 s cae alguien de la primera fila de un bando u otro (una lanzada que mata): hay caídos que vigilar y vivos que les pasan por encima */
    if (i > 0 && i % 240 === 0) { const b = B.bloque(i % 480 ? 'a' : 'b'), col = b.cols[(i / 240) % 8], h = col && col.ids[0]; if (h) B.forzar.lanzada(h); }
    for (const e of B.paso(DT)) {
      if (e.tipo === 'arma') armados++;
      else if (e.tipo === 'amago') { amagos++; armados++; }
      else if (e.tipo === 'tantea') tanteos++;
      else if (e.tipo === 'recompone') recompone++;
      else if (e.tipo === 'golpe' && e.a) {
        golpes++; resp[e.resp || '(sin resp)'] = (resp[e.resp || '(sin resp)'] || 0) + 1;
        const k = e.de + '>' + e.a;   /* la pareja, en un sentido: los golpes de uno contra el mismo rival */ if (!parejas.has(k)) parejas.set(k, []); parejas.get(k).push(e.t);
        if (!porAtk.has(e.de)) porAtk.set(e.de, []); porAtk.get(e.de).push(e.t);
      } else if (e.tipo === 'cae') { const h = B.porId(e.id); caidos.set(h, foto(h)); }
    }
    /* cada caído, en cada paso, tal cual cayó (y tras 1 s en el suelo, sin un solo cambio) */
    for (const [h, f] of caidos) { const g = foto(h); deriva = Math.max(deriva, Math.hypot(g.x - f.x, g.z - f.z) * 100); if (g.yaw !== f.yaw || g.m !== f.m) cambios++; }
  }
  comprobados = caidos.size;
  const cvs = [], intervalosRafaga = []; let compas = 0, pares = 0, rafagas = 0;
  for (const L of parejas.values()) { if (L.length < 4) continue; const I = L.slice(1).map((x, i) => x - L[i]); cvs.push(cv(I));
    for (let k = 1; k < I.length; k++) { pares++; if (Math.abs(I[k] - I[k - 1]) < 0.1 * I[k - 1]) compas++; } }
  for (const L of porAtk.values()) for (let k = 1; k < L.length; k++) if (L[k] - L[k - 1] < 1.15) { rafagas++; intervalosRafaga.push(L[k] - L[k - 1]); }
  return { semilla, cvs, resp, golpes, amagos, armados, tanteos, recompone, rafagas, compas, pares, deriva, cambios, caidos: comprobados, huella: B.huella() };
}

const R = SEMILLAS.map(choque);
const todosCV = R.flatMap(r => r.cvs), resp = {}; for (const r of R) for (const [k, v] of Object.entries(r.resp)) resp[k] = (resp[k] || 0) + v;
const golpes = R.reduce((a, r) => a + r.golpes, 0), amagos = R.reduce((a, r) => a + r.amagos, 0), armados = R.reduce((a, r) => a + r.armados, 0);
console.log(`   golpes: ${golpes} en ${SEMILLAS.length} choques de 60 s; parejas medidas: ${todosCV.length}`);
console.log(`   ritmo entre golpes de una pareja: variación media ${(media(todosCV) * 100).toFixed(0)} %, la pareja más a compás ${(Math.min(...todosCV) * 100).toFixed(0)} % (por semilla: ${R.map(r => (media(r.cvs) * 100).toFixed(0)).join(', ')} %)`);
console.log(`   respuestas del que recibe: ${Object.entries(resp).map(([k, v]) => `${k} ${v} (${pct(v, golpes)})`).join(', ')}`);
console.log(`   amagos: ${amagos} de ${armados} golpes armados (${pct(amagos, armados)}); tanteos: ${R.reduce((a, r) => a + r.tanteos, 0)}; se recomponen: ${R.reduce((a, r) => a + r.recompone, 0)}`);
console.log(`   ráfagas (dos golpes del mismo en menos de 1,15 s): ${R.reduce((a, r) => a + r.rafagas, 0)}; golpes «a compás» (intervalo casi igual al anterior): ${pct(R.reduce((a, r) => a + r.compas, 0), R.reduce((a, r) => a + r.pares, 0))}`);
console.log(`   caídos vigilados: ${R.reduce((a, r) => a + r.caidos, 0)} (por semilla ${R.map(r => r.caidos).join(', ')}); lo que más se movió uno en el suelo: ${Math.max(...R.map(r => r.deriva)).toFixed(2)} cm; cambios de giro o postura: ${R.reduce((a, r) => a + r.cambios, 0)}`);

t('1. el ritmo no va a compás: la variación media de los tiempos entre golpes de una pareja es ≥ 35 %', () => {
  assert.ok(todosCV.length >= 20, 'pocas parejas medidas: ' + todosCV.length);
  assert.ok(media(todosCV) >= 0.35, 'variación ' + media(todosCV).toFixed(2));
});
t('2. el que recibe responde de al menos 3 maneras distintas, cada una en ≥ 5 % de los golpes', () => {
  const vale = Object.entries(resp).filter(([k, v]) => k !== '(sin resp)' && v >= 0.05 * golpes).map(([k]) => k);
  assert.ok(vale.length >= 3, 'solo ' + vale.join(', '));
});
t('3. el que ataca amaga en ≥ 5 % de los golpes que arma, y a veces tantea', () => {
  assert.ok(amagos >= 0.05 * armados, `amagos ${amagos} de ${armados}`);
  assert.ok(R.reduce((a, r) => a + r.tanteos, 0) > 0, 'nadie tantea');
});
t('4. los caídos se quedan quietos donde cayeron: 0 cm y 0 cambios, en todos', () => {
  assert.ok(R.reduce((a, r) => a + r.caidos, 0) >= 10, 'caen muy pocos para medirlo');
  assert.strictEqual(Math.max(...R.map(r => r.deriva)), 0); assert.strictEqual(R.reduce((a, r) => a + r.cambios, 0), 0);
});
t('5. misma semilla, mismo resultado', () => { assert.strictEqual(choque(SEMILLAS[0]).huella, R[0].huella); });

t('6. el jugador: el motor le dice si alzó el escudo pronto, a tiempo o tarde', () => {
  const cuenta = {}; let tardes = 0;
  for (const sem of SEMILLAS) {
    const B = dos(sem); B.tu.auto = false; B.forzar.moral('a', -5); B.forzar.moral('b', -5); B.orden('a', { avance: 1 }); B.orden('b', { avance: 1 });
    const modos = ['pronto', 'a tiempo', 'tarde']; let k = 0, plan = null;   /* plan: { modo, atk, impacto, baja } */
    for (let i = 0; i < Math.round(40 / DT); i++) {
      const yo = B.tu.hombre(); if (!yo) break;
      for (const e of B.paso(DT)) {
        if (e.tipo === 'tarde') tardes++;
        if (e.tipo === 'arma' && yo && e.a === yo.id && !plan) { plan = { modo: modos[k++ % 3], atk: B.porId(e.de) }; B.tu.escudo(false); if (plan.modo === 'pronto') B.tu.escudo(true); }
        if (e.tipo === 'golpe' && e.contraTi && plan && e.de === plan.atk.id) { if (e.cuando) cuenta[e.cuando] = (cuenta[e.cuando] || 0) + 1; plan.impacto = B.t; plan.baja = B.t + (plan.modo === 'tarde' ? 0.4 : 0.3); }
      }
      if (!plan) continue;
      if (plan.modo === 'a tiempo' && plan.impacto == null && plan.atk.d.fase === 'arma' && B.t >= plan.atk.d.fin - DUELO.ventana * 0.5) B.tu.escudo(true);
      if (plan.modo === 'tarde' && plan.impacto != null && B.t >= plan.impacto + 0.1 && B.t < plan.baja) B.tu.escudo(true);
      if (plan.baja != null && B.t >= plan.baja) { B.tu.escudo(false); plan = null; }
      else if (plan.impacto == null && (!plan.atk.vivo || (plan.atk.d.fase !== 'arma' && plan.atk.d.fase !== 'golpe'))) { B.tu.escudo(false); plan = null; }   /* amago o se cortó */
    }
  }
  console.log(`   golpes contra ti: ${Object.entries(cuenta).map(([k, v]) => k + ' ' + v).join(', ')}; avisos de «tarde» al alzar tras el golpe: ${tardes}`);
  for (const c of ['pronto', 'a tiempo', 'tarde']) assert.ok(cuenta[c] > 0, 'falta ' + c);
  assert.ok(tardes > 0, 'no avisa de tarde');
});

console.log(`\n${n} bien, ${mal} mal`);
process.exit(mal ? 1 : 0);
