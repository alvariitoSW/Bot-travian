/* AQVILA — VIVA-7 · el arco del ritmo de la batalla viva (calma → presión → crisis → remate), sin pantalla.
   node test/viva-ritmo.test.mjs [--tabla]
   Semillas 1–6 con el bot sensato y 2 pasivas (1 y 2). Mide, del choque a la rotura: los cuatro tramos en orden; los cambios de sentido del
   frente (≥ 1 m); la ventana de 20 s más quieta (≥ 0,5 m); la crisis tuya (cesión del ala ≥ 2 m, en ≥ 4 de 5 sensatas y en las pasivas);
   quién gana; la duración (120–200 s); y que la misma batalla dé lo mismo sea cual sea la vista (la vista solo cambia la cámara y la escena
   ya no pone tu hombre en automático al mirar arriba: el motor no sabe de vistas). */
import assert from 'node:assert';
import { crearBatallaViva } from '../js/batalla/viva.js';

const DT = 1 / 30;
function juega(bot, semilla) {
  const V = crearBatallaViva({ semilla, bot }), tr = []; let n = 0, vMax = 0;
  while (V.fase !== 'fin' && V.B.t < 400) { V.paso(DT); if (++n % 8 === 0) { const e = V.estado(); tr.push([e.t, e.frente]); if (V.fase === 'lucha') vMax = Math.max(vMax, Math.abs(e.vFrente)); } }
  const d = V.diario, tramos = d.filter(x => x.tipo === 'tramo'), ch = d.find(x => x.tipo === 'choque'), ro = d.find(x => x.tipo === 'rompe');
  const ini = d.find(x => x.tipo === 'crisis' && x.fase === 'inicio' && x.bando === 'a'), fin = d.find(x => x.tipo === 'crisisFin' && x.bando === 'a');
  const f = tr.filter(([t]) => t >= ch.t && t <= ro.t);
  /* zigzag: cada tramo de ≥ 1 m es una pierna; una pierna que cambia de sentido es un cambio. Una pierna «legible» hace ≥ 1,5 m en ≤ 6 s */
  let dir = 0, hi = f[0][1], lo = f[0][1], cambios = 0;
  for (const [, y] of f) {
    if (dir !== -1 && hi - y >= 1) { if (dir === 1) cambios++; dir = -1; lo = y; }
    else if (dir !== 1 && y - lo >= 1) { if (dir === -1) cambios++; dir = 1; hi = y; }
    if (dir >= 0) hi = Math.max(hi, y); if (dir <= 0) lo = Math.min(lo, y);
    if (dir === 0) { hi = Math.max(hi, y); lo = Math.min(lo, y); }
  }
  let quieta = 99; for (let i = 0; i < f.length; i++) { if (f[i][0] + 20 > ro.t) break; let mn = 1e9, mx = -1e9; for (let j = i; j < f.length && f[j][0] - f[i][0] <= 20; j++) { mn = Math.min(mn, f[j][1]); mx = Math.max(mx, f[j][1]); } quieta = Math.min(quieta, mx - mn); }
  /* ≥ 1,5 m en ≤ 6 s: cuántas veces (ventanas disjuntas) */
  let rapidas = 0; for (let i = 0; i < f.length; i++) { let mn = 1e9, mx = -1e9; for (let j = i; j < f.length && f[j][0] - f[i][0] <= 6; j++) { mn = Math.min(mn, f[j][1]); mx = Math.max(mx, f[j][1]); } if (mx - mn >= 1.5) { rapidas++; const t0 = f[i][0]; while (i < f.length && f[i][0] < t0 + 6) i++; } }
  return { bot, semilla, V, tramos: tramos.map(x => [x.nombre, x.t]), ch: ch.t, ro: ro.t, ini, fin, cambios, quieta, rapidas, vMax, dur: V.veredicto.t, gana: V.veredicto.gana, causa: V.veredicto.causa };
}
const sens = [1, 2, 3, 4, 5, 6].map(s => juega('sensato', s)), pas = [1, 2].map(s => juega('pasivo', s)), todas = [...sens, ...pas];
if (process.argv.includes('--tabla')) for (const r of todas) console.log(`${r.bot.padEnd(7)} s${r.semilla} choque ${r.ch.toFixed(0).padStart(3)} ${r.tramos.map(([n, t]) => n + '@' + t.toFixed(0)).join(' ')} rompe ${r.ro.toFixed(0)} crisis ${r.ini ? 'sí' : 'no'} cede ${r.fin ? r.fin.cede : '—'} m (${r.fin ? r.fin.dur : '—'} s, ${r.ini && r.ini.lado}, superada ${r.fin && r.fin.superada}) cambios ${r.cambios} rápidas ${r.rapidas} quieta20 ${r.quieta.toFixed(2)} vMax ${r.vMax.toFixed(2)} gana ${r.gana} dur ${r.dur}`);

let n = 0, mal = 0;
function t(nombre, f) { try { f(); n++; console.log('bien', nombre); } catch (e) { mal++; console.log('MAL', nombre, '—', e.message); } }
const ORDEN = ['calma', 'presion', 'crisis', 'remate'];
t('R1. los cuatro tramos aparecen en orden, con su segundo, tras el choque (8 de 8)', () => todas.forEach(r => { assert.deepStrictEqual(r.tramos.map(x => x[0]), ORDEN, `${r.bot} s${r.semilla}: ${JSON.stringify(r.tramos)}`); r.tramos.forEach((x, i) => assert.ok(x[1] >= r.ch && (!i || x[1] >= r.tramos[i - 1][1]), 'fuera de orden')); }));
t('R2. el frente cambia de sentido ≥ 3 veces (≥ 1 m) en cada batalla sensata', () => sens.forEach(r => assert.ok(r.cambios >= 3, `s${r.semilla}: ${r.cambios}`)));
t('R3. ninguna ventana de 20 s de lucha con el frente moviéndose < 0,5 m (sensatas)', () => sens.forEach(r => assert.ok(r.quieta >= 0.5, `s${r.semilla}: ${r.quieta.toFixed(2)} m`)));
t('R4. la crisis tuya llega en ≥ 4 de 5 sensatas (semillas 1–5) con cesión ≥ 2 m, y en las dos pasivas', () => { const ok = sens.slice(0, 5).filter(r => r.ini && r.fin && r.fin.cede >= 2).length; assert.ok(ok >= 4, ok + ' de 5: ' + sens.map(r => r.fin && r.fin.cede)); pas.forEach(r => assert.ok(r.ini && r.fin && r.fin.cede >= 2, `pasiva s${r.semilla}: ${r.fin && r.fin.cede}`)); });
t('R5. la crisis tiene inicio y fin con lado, y el sensato la supera; la pasiva no', () => { sens.forEach(r => { assert.ok(r.ini.lado === 'izq' || r.ini.lado === 'der'); assert.ok(r.fin.superada, 's' + r.semilla); }); pas.forEach(r => assert.ok(!r.fin.superada)); });
t('R6. el sensato gana la mayoría (≥ 5 de 6) y la pasiva pierde (2 de 2)', () => { assert.ok(sens.filter(r => r.gana === 'a').length >= 5); pas.forEach(r => assert.strictEqual(r.gana, 'b')); });
t('R7. cada oleada legible mueve el frente ≥ 1,5 m en ≤ 6 s: ≥ 4 por batalla sensata', () => sens.forEach(r => assert.ok(r.rapidas >= 4, `s${r.semilla}: ${r.rapidas}`)));
t('R8. duración 120–200 s en todas', () => todas.forEach(r => assert.ok(r.dur >= 120 && r.dur <= 200, `${r.bot} s${r.semilla}: ${r.dur}`)));
t('R9. cada batalla distinta: los segundos de los tramos difieren entre semillas', () => { const c = new Set(sens.map(r => r.tramos[2][1].toFixed(0))), p = new Set(sens.map(r => r.tramos[1][1].toFixed(0))); assert.ok(c.size >= 5 && p.size >= 5, `${c.size} crisis, ${p.size} presión`); });
t('R10. V.estado() da tramo, crisis {activa, lado, fuerza} y vFrente', () => { const V = crearBatallaViva({ semilla: 3, bot: 'sensato' }); let vio = false, fMax = 0; for (let i = 0; i < 150 * 30 && V.fase !== 'fin'; i++) { V.paso(DT); const e = V.estado(); if (e.crisis.activa) { vio = true; assert.ok(e.crisis.lado === 'izq' || e.crisis.lado === 'der'); fMax = Math.max(fMax, e.crisis.fuerza); } assert.ok(typeof e.vFrente === 'number' && e.crisis.fuerza >= 0 && e.crisis.fuerza <= 1); } assert.ok(vio && fMax > 0.3, 'fuerza máx ' + fMax); });
t('R11. el resultado no depende de la vista: el motor es el mismo con B.tu.auto fijo (la escena ya no lo cambia al mirar arriba)', () => { const a = juega('sensato', 2); const V = crearBatallaViva({ semilla: 2, bot: 'sensato' }); V.B.tu.auto = true; while (V.fase !== 'fin' && V.B.t < 400) V.paso(DT); assert.strictEqual(V.veredicto.t, a.dur); assert.strictEqual(JSON.stringify(V.diario.filter(x => x.tipo === 'tramo')), JSON.stringify(a.V.diario.filter(x => x.tipo === 'tramo'))); });
console.log(`\n${n} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
