/* AQVILA — VIVA-1 · CA4 de gobierno/specs/BATALLA-VIVA.md: la cámara del hombro anda con el paso y sacude en el choque.
   node test/viva-camara.test.mjs   → mide; código 1 si no pasa.
   Abre ?choque30=1&manual=1&vista=oficial y lo lleva cuadro a cuadro (1/30 s) sin pintar hasta el segundo 10, leyendo cada cuadro
   window.__muro.camVaiven ({ y, x: vaivén vertical y lateral en m; sac: la sacudida del choque en m }). Cifras:
   · marcha (2–7 s): amplitud del vaivén vertical (mitad de máx − mín) entre 1 y 3 cm, y lateral > 0;
   · choque: la sacudida llega a ≥ 6 cm y, 0,4 s después de su inicio, el desvío total es < 0,5 cm;
   · quieto (los dos muros trabados, 11–14 s): el vaivén se apaga (< 0,3 cm);
   · con vista=arriba: 0 en todo (ni vaivén ni sacudida). 0 errores de consola. */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const RAIZ = fileURLToPath(new URL('../', import.meta.url)), PUERTO = +(process.env.PUERTO || 8572), BASE = `http://127.0.0.1:${PUERTO}/`;
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const srv = spawn(process.execPath, [fileURLToPath(new URL('../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errores = 0, mal = 0;
const bien = (ok, txt) => { console.log((ok ? 'bien ' : 'MAL  ') + txt); if (!ok) mal++; };
async function pg0(f) {
  const pg = await br.newPage({ viewport: { width: 844, height: 390 } });
  pg.on('console', x => { if (x.type() === 'error') { errores++; console.log('  [consola]', x.text().slice(0, 200)); } });
  pg.on('pageerror', e => { errores++; console.log('  [error]', String(e).slice(0, 200)); });
  await pg.goto(BASE + 'gobierno/maquetas/muro/?batalla=1&semilla=6&bot=sensato&manual=1', { waitUntil: 'load' });
  await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 120000 });
  try { return await f(pg); } finally { await pg.close(); }
}
async function mide(vista) {
  const pg = await br.newPage({ viewport: { width: 844, height: 390 } });
  pg.on('console', x => { if (x.type() === 'error') { errores++; console.log('  [consola]', x.text().slice(0, 200)); } });
  pg.on('pageerror', e => { errores++; console.log('  [error]', String(e).slice(0, 200)); });
  await pg.goto(BASE + 'gobierno/maquetas/muro/?choque30=1&manual=1&vista=' + vista, { waitUntil: 'load' });
  await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 120000 });
  const L = await pg.evaluate(() => { const M = window.__muro, o = []; M.pintar(false); for (let i = 0; i < 14 * 30; i++) { M.cuadro(1 / 30); const v = M.camVaiven || {}; o.push([M.reloj(), v.y || 0, v.x || 0, v.sac || 0]); } return o; });
  await pg.close(); return L;
}
try {
  const L = await mide('oficial'), tramo = (a, b) => L.filter(f => f[0] >= a && f[0] < b);
  const m = tramo(2, 7), ys = m.map(f => f[1]), amp = (Math.max(...ys) - Math.min(...ys)) / 2, lat = Math.max(...m.map(f => Math.abs(f[2])));
  bien(amp >= 0.01 && amp <= 0.03 && lat > 0, `marcha: vaivén vertical de ${(amp * 100).toFixed(2)} cm (1–3) y lateral de hasta ${(lat * 100).toFixed(2)} cm`);
  const i0 = L.findIndex(f => f[3] > 0), t0 = i0 >= 0 ? L[i0][0] - 1 / 30 : null;
  const pico = Math.max(...L.map(f => f[3])), tras = t0 == null ? 1 : Math.max(...L.filter(f => f[0] >= t0 + 0.4 && f[0] < t0 + 0.6).map(f => Math.hypot(f[1], f[2])));
  bien(t0 != null && pico >= 0.06, `choque a los ${t0 != null ? t0.toFixed(2) : '—'} s: sacudida de ${(pico * 100).toFixed(1)} cm (≥ 6)`);
  bien(tras < 0.005, `0,4 s después: ${(tras * 100).toFixed(2)} cm (< 0,5)`);
  const q = tramo(11, 14), quieto = Math.max(...q.map(f => Math.hypot(f[1], f[2])));
  bien(quieto < 0.003, `trabados y quietos (11–14 s): ${(quieto * 100).toFixed(2)} cm (< 0,3)`);
  const A = await mide('arriba'), maxA = Math.max(...A.map(f => Math.hypot(f[1], f[2]) + f[3]));
  bien(maxA === 0, `vista de arriba: ${(maxA * 100).toFixed(2)} cm (0)`);
  /* VIVA-5 · CA25: en la batalla (semilla 6, la gana 'a'), sin corte al pulsar Arriba y Cerca, y la recolocación sola en el choque y en la huida */
  /* dos pasadas: pulsar la vista cambia el curso de la batalla (la semilla 6 deja de romper), así que los botones se prueban en una y la huida en otra */
  const batalla = clicar => pg0(async pg => pg.evaluate(clicar => { const M = window.__muro, o = [], d = 1 / 30, bot = () => document.getElementById('bVista').click(); M.pintar(false); let tC = null; const clics = [];
    for (let i = 0; i < 175 * 30; i++) { const bt = M.cuadro(d), e = M.V.estado(); if (tC == null && e.tChoque != null) tC = bt;
      if (clicar && tC != null && !clics.length && bt > tC + 8) { bot(); clics.push(M.reloj()); } else if (clics.length === 1 && M.reloj() > clics[0] + 3) { bot(); clics.push(M.reloj()); }
      const c = M.camara(), r = M.camReco || {}; o.push([M.reloj(), c.x, c.y, c.z, r.c || 0, r.h || 0, M.camTrans || 0]);
      if (clicar ? clics.length === 2 && M.reloj() > clics[1] + 2.5 : M.V.veredicto && bt > M.V.veredicto.t + 4) break; }
    return { o, clics, rompe: M.V.resumen().rompeQuien }; }, clicar));
  const P = await batalla(true), W = await batalla(false); W.clics = P.clics;
  let o = P.o; const salto = (a, b) => { let mx = 0; for (let i = 1; i < o.length; i++) if (o[i][0] > a && o[i][0] <= b) mx = Math.max(mx, Math.hypot(o[i][1] - o[i - 1][1], o[i][2] - o[i - 1][2], o[i][3] - o[i - 1][3])); return mx; };
  const asienta = t0 => { const f = o.find(x => x[0] > t0 + 0.05 && x[6] === 0); return f ? f[0] - t0 : 9; };
  for (const [n, t0] of [['Arriba', W.clics[0]], ['Cerca', W.clics[1]]]) {
    if (t0 == null) { bien(false, `no se llegó a pulsar ${n}`); continue; }
    const s = salto(t0, t0 + 2), a = asienta(t0);
    bien(s < 0.6 && a <= 1.5, `pulsar ${n}: salto máximo ${s.toFixed(2)} m por cuadro (< 0,6) y se asienta en ${a.toFixed(2)} s (≤ 1,5)`); }
  o = W.o; const tramos = col => { const L = []; let a = null; for (const x of o) { if (x[col] > 0 && a == null) a = x[0]; if (!(x[col] > 0) && a != null) { L.push([a, x[0]]); a = null; } } return L; };
  const C = tramos(4), Hh = tramos(5);
  bien(C.length >= 1 && C.every(([a, b]) => b - a <= 1.5), `choque: ${C.length} recolocación(es) de ${C.map(([a, b]) => (b - a).toFixed(2)).join(', ')} s (≤ 1,5)`);
  const hS = Hh[0] ? (() => { const f = o.find(x => x[0] >= Hh[0][0] && x[5] >= 0.999); return f ? f[0] - Hh[0][0] : 9; })() : 9, hB = Hh[0] ? (() => { const f = [...o].reverse().find(x => x[0] < Hh[0][1] && x[5] >= 0.999); return f ? Hh[0][1] - f[0] : 9; })() : 9;
  bien(W.rompe === 'b' && Hh.length === 1 && hS <= 1.5 && hB <= 1.5 && Hh[0][1] - Hh[0][0] <= 2.5, `huida (rompe ${W.rompe}): sube en ${hS.toFixed(2)} s, vuelve en ${hB.toFixed(2)} s, fuera del hombro ${Hh[0] ? (Hh[0][1] - Hh[0][0]).toFixed(2) : '—'} s (≤ 1,5 · ≤ 1,5 · ≤ 2,5)`);
  bien(salto(Hh[0] ? Hh[0][0] : 0, Hh[0] ? Hh[0][1] + 0.5 : 0) < 0.6, `huida sin corte: ${(Hh[0] ? salto(Hh[0][0], Hh[0][1] + 0.5) : 0).toFixed(2)} m por cuadro`);
  bien(errores === 0, `${errores} errores de consola`);
} finally { await br.close(); srv.kill(); }
console.log(mal ? `NO PASA · ${mal} fallos` : 'PASA · la cámara anda con el paso y sacude en el choque');
process.exit(mal ? 1 : 0);
