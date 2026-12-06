/* AQVILA — VIVA-1 · CA4 de gobierno/specs/BATALLA-VIVA.md: la cámara del hombro anda con el paso y sacude en el choque.
   node test/viva-camara.test.mjs   → mide; código 1 si no pasa.
   Abre ?choque30=1&manual=1&vista=oficial y lo lleva cuadro a cuadro (1/30 s) sin pintar hasta el segundo 10, leyendo cada cuadro
   window.__muro.camVaiven ({ y, x: vaivén vertical y lateral en m; sac: la sacudida del choque en m }). Cifras:
   · marcha (2–7 s): amplitud del vaivén vertical (mitad de máx − mín) entre 1 y 3 cm, y lateral > 0;
   · choque: la sacudida llega a ≥ 6 cm y, 0,4 s después de su inicio, el desvío total es < 0,5 cm;
   · quieto (los dos muros trabados, 11–14 s): el vaivén se apaga (< 0,3 cm);
   · con vista=arriba: 0 en todo (ni vaivén ni sacudida). 0 errores de consola. */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const RAIZ = new URL('../', import.meta.url).pathname, PUERTO = +(process.env.PUERTO || 8572), BASE = `http://127.0.0.1:${PUERTO}/`;
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const srv = spawn('python3', ['-m', 'http.server', String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errores = 0, mal = 0;
const bien = (ok, txt) => { console.log((ok ? 'bien ' : 'MAL  ') + txt); if (!ok) mal++; };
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
  bien(errores === 0, `${errores} errores de consola`);
} finally { await br.close(); srv.kill(); }
console.log(mal ? `NO PASA · ${mal} fallos` : 'PASA · la cámara anda con el paso y sacude en el choque');
process.exit(mal ? 1 : 0);
