/* AQVILA — VIVA-6 · la batalla viva deja muertos (la siega del ritmo), sin pantalla.
   node test/viva-caidos.test.mjs [--tabla]
   Semillas 1–3 con el bot sensato: ≥ 15 caídos entre los dos bandos, el primero antes de los 50 s, y caídos en presión, crisis y remate.
   Pasivas 1 y 2: pierden, con ≥ 8 caídos tuyos y ≥ 3 de Argos. Los caídos quedan quietos donde cayeron (decisión del usuario, 06/12). */
import assert from 'node:assert';
import { crearBatallaViva } from '../js/batalla/viva.js';

const DT = 1 / 30;
function juega(bot, semilla) {
  const V = crearBatallaViva({ semilla, bot }), porTramo = {}, sitio = new Map(); let primero = null, quietos = true;
  while (V.fase !== 'fin' && V.B.t < 400) {
    for (const e of V.paso(DT)) if (e.tipo === 'cae') { if (primero == null) primero = V.B.t; const tr = V.estado().tramo; porTramo[tr] = (porTramo[tr] || 0) + 1; const h = V.B.porId(e.id); sitio.set(e.id, [h.x, h.z]); }
    for (const [id, [x, z]] of sitio) { const h = V.B.porId(id); if (Math.hypot(h.x - x, h.z - z) > 0.01) quietos = false; }
  }
  const v = V.veredicto;
  return { bot, semilla, a: v.caidosA, b: v.caidosB, total: v.caidosA + v.caidosB, primero, porTramo, gana: v.gana, dur: v.t, quietos };
}
const sens = [1, 2, 3].map(s => juega('sensato', s)), pas = [1, 2].map(s => juega('pasivo', s)), todas = [...sens, ...pas];
if (process.argv.includes('--tabla')) for (const r of todas) console.log(`${r.bot.padEnd(7)} s${r.semilla} tuyos ${r.a} Argos ${r.b} primero ${r.primero == null ? '—' : r.primero.toFixed(0) + ' s'} gana ${r.gana} dura ${r.dur} s  por tramo ${JSON.stringify(r.porTramo)}`);

let n = 0, mal = 0;
function t(nombre, f) { try { f(); n++; console.log('bien', nombre); } catch (e) { mal++; console.log('MAL', nombre, '—', e.message); } }
t('C1. sensato s1–s3: ≥ 15 caídos por batalla (los dos bandos)', () => sens.forEach(r => assert.ok(r.total >= 15, `s${r.semilla}: ${r.a}+${r.b}`)));
t('C2. sensato s1–s3: el primer caído antes de los 50 s', () => sens.forEach(r => assert.ok(r.primero != null && r.primero < 50, `s${r.semilla}: ${r.primero}`)));
t('C3. sensato s1–s3: hay caídos en presión, en crisis y en remate (no todos al final)', () => sens.forEach(r => ['presion', 'crisis', 'remate'].forEach(k => assert.ok((r.porTramo[k] || 0) >= 1, `s${r.semilla} ${k}: ${JSON.stringify(r.porTramo)}`))));
t('C4. pasiva s1–s2: pierde, con ≥ 8 caídos tuyos y ≥ 3 de Argos', () => pas.forEach(r => { assert.strictEqual(r.gana, 'b', 's' + r.semilla); assert.ok(r.a >= 8 && r.b >= 3, `s${r.semilla}: ${r.a} tuyos, ${r.b} de Argos`); }));
t('C5. duración 120–200 s en todas', () => todas.forEach(r => assert.ok(r.dur >= 120 && r.dur <= 200, `${r.bot} s${r.semilla}: ${r.dur}`)));
t('C6. los caídos quedan quietos donde cayeron', () => todas.forEach(r => assert.ok(r.quietos, `${r.bot} s${r.semilla}`)));
console.log(`\n${n} bien, ${mal} mal`); process.exit(mal ? 1 : 0);
