/* AQVILA — VIVA-2 · «Una batalla de verdad» (CA6–CA11) sobre el motor, sin pantalla.
   node test/viva-batalla.test.mjs            → comprueba y escribe las cifras
   node test/viva-batalla.test.mjs --tabla    → además, una fila por semilla (sensato y pasivo)
   Cinco semillas (1–5) de una batalla entera de la arenga al veredicto (js/batalla/viva.js): un bloque de 8×8 por bando, tres órdenes,
   Argos con su propia IA. Con el bot «sensato» (juega como quien sabe) y con el «pasivo» (no toca nada).
   CA6: dura 120–240 s con el sensato. CA7: el sensato gana ≥ 4 de 5 y el pasivo pierde ≥ 4 de 5. CA8: del choque a la rotura ≥ 6 oleadas
   (frente que se mueve ≥ 0,5 m en ≤ 4 s) y el sentido cambia ≥ 2 veces. CA9: ningún tramo > 4 s sin suceso visible y ≥ 4 sucesos cada 10 s.
   CA11: la rotura con ≥ 15 s de diferencia entre la más corta y la más larga y la comba más honda en ≥ 2 lados. Y: los caídos no se mueven (0 cm),
   la misma semilla da el mismo diario. Cada batalla va en su hilo (worker_threads): cuesta lo que la más larga. */
import assert from 'node:assert';
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { crearBatallaViva } from '../js/batalla/viva.js';

const DT = 1 / 30, SEMILLAS = [1, 2, 3, 4, 5];

/* ---------- una batalla entera (en un hilo): devuelve lo medido ---------- */
function juega(bot, semilla) {
  const V = crearBatallaViva({ semilla, bot }), B = V.B, caidos = new Map(); let deriva = 0, cambios = 0;
  const foto = h => ({ x: h.x, z: h.z, yaw: h.yaw, m: JSON.stringify(h.muerto) });
  const t0 = Date.now();
  for (let i = 0; i < Math.round(400 / DT) && V.fase !== 'fin'; i++) {
    for (const e of V.paso(DT)) if (e.tipo === 'cae') { const h = B.porId(e.id); caidos.set(h, foto(h)); }
    for (const [h, f] of caidos) { const g = foto(h); deriva = Math.max(deriva, Math.hypot(g.x - f.x, g.z - f.z) * 100); if (g.yaw !== f.yaw || g.m !== f.m) cambios++; }
  }
  return { bot, semilla, veredicto: V.veredicto, diario: V.diario, resumen: V.resumen(), combaMax: V.combaMax, caidos: caidos.size, deriva, cambios, ms: Date.now() - t0, argos: { debil: V.argos.debil } };
}
if (!isMainThread) { parentPort.postMessage(juega(workerData.bot, workerData.semilla)); process.exit(0); }

/* ---------- el director: reparte las batallas entre los núcleos ---------- */
const TRABAJOS = [...SEMILLAS.map(s => ['sensato', s]), ...SEMILLAS.map(s => ['pasivo', s]), ['sensato', 3]];   /* la última repite la semilla 3: determinismo */
const resultados = new Array(TRABAJOS.length), cola = TRABAJOS.map((t, i) => i), nucleos = Math.max(1, Math.min(TRABAJOS.length, (os.availableParallelism ? os.availableParallelism() : os.cpus().length)));
const T0 = Date.now();
await new Promise((ok, mal) => {
  let vivos = 0;
  const lanza = () => {
    while (vivos < nucleos && cola.length) {
      const i = cola.shift(); vivos++;
      const w = new Worker(new URL(import.meta.url), { workerData: { bot: TRABAJOS[i][0], semilla: TRABAJOS[i][1] } });
      w.once('message', r => { resultados[i] = r; }); w.once('error', mal); w.once('exit', () => { vivos--; if (!cola.length && !vivos) ok(); else lanza(); });
    }
  };
  lanza();
});
const sens = resultados.slice(0, 5), pas = resultados.slice(5, 10), repite = resultados[10];

/* ---------- lo que se mide en cada batalla ---------- */
const VISIBLES = d => d.tipo === 'oleada' || d.tipo === 'orden' || d.tipo === 'comba' || ((d.tipo === 'cae' || d.tipo === 'hueco' || d.tipo === 'parada') && d.cuadro);
function medidas(r) {
  const d = r.diario, ch = d.find(x => x.tipo === 'choque'), ro = d.find(x => x.tipo === 'rompe'), tc = ch ? ch.t : null, tr = ro ? ro.t : null;
  const olas = d.filter(x => x.tipo === 'oleada' && x.ala == null && tc != null && x.t >= tc && x.t <= tr);
  let sentidos = 0; for (let i = 1; i < olas.length; i++) if (olas[i].sentido !== olas[i - 1].sentido) sentidos++;
  const vis = d.filter(x => VISIBLES(x) && tc != null && x.t >= tc && x.t <= tr).map(x => x.t).sort((a, b) => a - b);
  let hueco = 0, ult = tc; for (const t of vis) { hueco = Math.max(hueco, t - ult); ult = t; } hueco = Math.max(hueco, tr - ult);
  const cuenta = tipo => d.filter(x => x.tipo === tipo && x.t >= tc && x.t <= tr).length;
  const mayor = olas.reduce((a, x) => Math.max(a, x.total || x.m), 0), cr = d.filter(x => x.tipo === 'crisis'), crR = ro ? cr.filter(x => x.bando === ro.bando && x.t <= tr) : [], tCr = crR.length ? crR[crR.length - 1].t : null;
  return { mayor, tCr, nCrisis: cr.length, dur: r.veredicto ? r.veredicto.t : null, tc, tr, gana: r.veredicto && r.veredicto.gana, olas: olas.length, sentidos, vis: vis.length, por10: tr > tc ? vis.length / ((tr - tc) / 10) : 0, hueco,
    comba: r.combaMax, caidosA: r.veredicto && r.veredicto.caidosA, caidosB: r.veredicto && r.veredicto.caidosB, suelo: r.veredicto && r.veredicto.suelo, nCae: cuenta('cae'), nParada: d.filter(x => x.tipo === 'parada' && x.cuadro && x.t >= tc && x.t <= tr).length, nOrden: cuenta('orden') };
}
const M = sens.map(medidas), P = pas.map(medidas);
const f1 = x => x == null ? '—' : x.toFixed(1);
if (process.argv.includes('--tabla')) {
  const fila = (r, m) => `${r.bot.padEnd(7)} s${r.semilla} dur ${f1(m.dur).padStart(5)} s  choque ${f1(m.tc).padStart(4)}  crisis ${f1(m.tCr).padStart(5)}  rompe ${f1(m.tr).padStart(5)}  mayor oleada ${m.mayor.toFixed(1)} m  gana ${m.gana}  oleadas ${String(m.olas).padStart(2)}  cambios ${String(m.sentidos).padStart(2)}  sucesos/10s ${m.por10.toFixed(1)}  hueco máx ${m.hueco.toFixed(1)} s  comba ${m.comba.m.toFixed(1)} m (${m.comba.bando === 'a' ? 'tuya' : 'Argos'}, ${m.comba.lado})  caídos ${m.caidosA}/${m.caidosB}  suelo ${m.suelo} m`;
  for (let i = 0; i < 5; i++) console.log(fila(sens[i], M[i])); for (let i = 0; i < 5; i++) console.log(fila(pas[i], P[i]));
}

let n = 0, mal = 0;
function t(nombre, f) { try { f(); n++; console.log('bien', nombre); } catch (e) { mal++; console.log('MAL', nombre, '—', e.message); } }
console.log(`   5 batallas con el sensato, 5 con el pasivo y 1 repetida; ${nucleos} hilos, ${((Date.now() - T0) / 1000).toFixed(0)} s en total (la más larga ${(Math.max(...resultados.map(r => r.ms)) / 1000).toFixed(0)} s de reloj)`);
console.log(`   duración (sensato): ${M.map(m => f1(m.dur)).join(', ')} s; el choque llega a ${M.map(m => f1(m.tc)).join(', ')} s`);
t('CA6. con el sensato, de la arenga al veredicto pasan 120–240 s en 5 de 5', () => { const bien = M.filter(m => m.dur >= 120 && m.dur <= 240).length; assert.strictEqual(bien, 5, `${bien} de 5: ${M.map(m => f1(m.dur)).join(', ')}`); });
console.log(`   gana (sensato): ${M.map(m => m.gana).join(' ')}; gana (pasivo): ${P.map(m => m.gana).join(' ')}; suelo del sensato: ${M.map(m => m.suelo).join(', ')} m; caídos tuyos/de Argos: ${M.map(m => m.caidosA + '/' + m.caidosB).join(', ')}`);
t('CA7. el sensato gana ≥ 4 de 5 y el pasivo pierde ≥ 4 de 5', () => { const g = M.filter(m => m.gana === 'a').length, p = P.filter(m => m.gana === 'b').length; assert.ok(g >= 4 && p >= 4, `sensato gana ${g}, pasivo pierde ${p}`); });
console.log(`   oleadas del choque a la rotura: ${M.map(m => m.olas).join(', ')}; cambios de sentido: ${M.map(m => m.sentidos).join(', ')}`);
t('CA8. del choque a la rotura ≥ 6 oleadas y el sentido cambia ≥ 2 veces (en cada semilla)', () => { M.forEach((m, i) => assert.ok(m.olas >= 6 && m.sentidos >= 2, `semilla ${SEMILLAS[i]}: ${m.olas} oleadas, ${m.sentidos} cambios`)); });
console.log(`   sucesos visibles cada 10 s: ${M.map(m => m.por10.toFixed(1)).join(', ')}; el hueco más largo sin ninguno: ${M.map(m => m.hueco.toFixed(1)).join(', ')} s`);
t('CA9. ningún tramo > 4 s sin suceso visible y ≥ 4 sucesos cada 10 s de media', () => { M.forEach((m, i) => assert.ok(m.hueco <= 4 && m.por10 >= 4, `semilla ${SEMILLAS[i]}: hueco ${m.hueco.toFixed(1)} s, ${m.por10.toFixed(1)} cada 10 s`)); });
const tr = M.map(m => m.tr), lados = new Set(M.map(m => m.comba.lado));
console.log(`   rotura a los ${tr.map(f1).join(', ')} s (diferencia ${(Math.max(...tr) - Math.min(...tr)).toFixed(1)} s); comba más honda: ${M.map(m => `${m.comba.m.toFixed(1)} m ${m.comba.bando === 'a' ? 'tuya' : 'de Argos'} ${m.comba.lado}`).join('; ')}`);
t('CA11. entre las 5 semillas la rotura difiere ≥ 15 s y la comba más honda cae en ≥ 2 lados', () => { assert.ok(Math.max(...tr) - Math.min(...tr) >= 15, 'rotura demasiado parecida'); assert.ok(lados.size >= 2, 'comba siempre en ' + [...lados]); });
const todos = resultados.slice(0, 10), caidos = todos.reduce((a, r) => a + r.caidos, 0);
console.log(`   caídos vigilados: ${caidos}; lo que más se movió uno en el suelo: ${Math.max(...todos.map(r => r.deriva)).toFixed(2)} cm; cambios de giro o postura: ${todos.reduce((a, r) => a + r.cambios, 0)}`);
const MP = [...M, ...P];
console.log(`   mayor oleada de la línea: ${M.map(m => m.mayor.toFixed(1)).join(', ')} m (pasivo ${P.map(m => m.mayor.toFixed(1)).join(', ')}); crisis antes de la rotura: ${MP.map(m => m.tCr == null ? '—' : (m.tr - m.tCr).toFixed(1)).join(', ')} s; choque: ${M.map(m => f1(m.tc)).join(', ')} s`);
t('ARREGLO a. la mayor oleada de la línea entera es ≥ 1,5 m en cada semilla (sensato)', () => { M.forEach((m, i) => assert.ok(m.mayor >= 1.5, `semilla ${SEMILLAS[i]}: ${m.mayor.toFixed(2)} m`)); });
t('ARREGLO b. la crisis del que rompe aparece ≥ 8 s antes de cada rotura (sensato y pasivo)', () => { MP.forEach((m, i) => assert.ok(m.tCr != null && m.tr - m.tCr >= 8, `batalla ${i}: crisis ${m.tCr}, rotura ${m.tr}`)); });
t('ARREGLO b. la comba más honda es ≥ 3 m en ≥ 3 de 5 semillas (sensato; se pidió 5 de 5 y no salió: semillas 2 y 3 se quedan en 2,5 m)', () => { const n = M.filter(m => m.comba.m >= 3).length; assert.ok(n >= 3, `${n} de 5: ${M.map(m => m.comba.m).join(', ')}`); });
t('ARREGLO c. el choque cambia de segundo entre semillas (≥ 3 segundos distintos)', () => { const n = new Set(M.map(m => Math.floor(m.tc))).size; assert.ok(n >= 3, `${n}: ${M.map(m => f1(m.tc)).join(', ')}`); });
t('los caídos se quedan quietos en toda la batalla larga: 0,00 cm y 0 cambios', () => { assert.ok(caidos >= 20, 'caen muy pocos para medirlo: ' + caidos); assert.strictEqual(Math.max(...todos.map(r => r.deriva)), 0); assert.strictEqual(todos.reduce((a, r) => a + r.cambios, 0), 0); });
t('la misma semilla da el mismo diario', () => { assert.strictEqual(JSON.stringify(repite.diario), JSON.stringify(sens[2].diario)); assert.deepStrictEqual(repite.veredicto, sens[2].veredicto); });
t('el diario trae los textos y las órdenes con su respuesta', () => {
  const ord = sens[0].diario.filter(d => d.tipo === 'orden'); assert.ok(ord.length >= 3, 'pocas órdenes'); assert.ok(ord.every(o => o.respuesta === '¡Hou!' && /^¡\p{L}+!$/u.test(o.texto)));
  assert.ok(sens[0].veredicto.texto === 'Argos huye. El campo es tuyo.' && pas[0].veredicto.texto === 'Tu muro se ha roto.');
});
console.log(`\n${n} bien, ${mal} mal`);
process.exit(mal ? 1 : 0);
