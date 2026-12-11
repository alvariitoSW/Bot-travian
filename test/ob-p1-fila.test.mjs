/* AQVILA — OB-P1v10c · CA23 «la fila viva» en el muro de hoplitas (gobierno/maquetas/muro/).
   node test/ob-p1-fila.test.mjs   → mide; código 1 si no pasa.
   El choque de 30 s (?choque30=1&manual=1&vista=oficial: el plano del hombro), cuadro a cuadro (1/30 s) del segundo 8 al 15. En cada cuadro,
   window.__muro.fila(6): los 6 más cercanos a la cámara de cada muro (12), su movimiento y su fase. Cifras: desfase entre vecinos ≥ 0,15 s en el
   100 % de los pares (dos que hacen movimientos distintos, o el mismo a ritmos que difieren > 25 %, no van en coro); ≥ 3 variantes de estocada y ≥ 2 de empuje en pantalla a la vez (en algún
   momento); nadie quieto del todo (misma postura) > 1,5 s. Además cuenta las formas de caer de todo el choque (CA16: ≥ 3). */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const RAIZ = fileURLToPath(new URL('../', import.meta.url)), PUERTO = +(process.env.PUERTO || 8543), BASE = `http://127.0.0.1:${PUERTO}/`;
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const srv = spawn(process.execPath, [fileURLToPath(new URL('../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errores = 0, R;
try {
  const pg = await br.newPage({ viewport: { width: 844, height: 390 } });
  pg.on('console', x => { if (x.type() === 'error') { errores++; console.log('  [consola]', x.text().slice(0, 200)); } });
  pg.on('pageerror', e => { errores++; console.log('  [error]', String(e).slice(0, 200)); });
  await pg.goto(BASE + 'gobierno/maquetas/muro/?choque30=1&manual=1&vista=oficial', { waitUntil: 'load' });
  await pg.waitForFunction(() => window.__muro && window.__muro.listo && window.__muro.fila, null, { timeout: 120000 });
  R = await pg.evaluate(() => {
    const M = window.__muro, o = { pares: 0, coro: [], maxE: 0, maxP: 0, aLaVez: 0, quieto: { s: 0 }, cuadros: 0, caer: new Set() };
    M.pintar(false); while (M.g.B().t < 7.98) M.cuadro(1 / 30); M.pintar(true);
    while (M.g.B().t < 15) { M.cuadro(1 / 30); const F = M.fila(6); o.cuadros++;
      for (const p of F.pares) { o.pares++; if (p.desfase < 0.15) o.coro.push({ t: +M.g.B().t.toFixed(2), ...p, desfase: +p.desfase.toFixed(3) }); }
      o.maxE = Math.max(o.maxE, F.estocadas); o.maxP = Math.max(o.maxP, F.empujes); if (F.estocadas >= 3 && F.empujes >= 2) o.aLaVez++;
      for (const h of F.hombres) if (h.quieto > o.quieto.s) o.quieto = { s: h.quieto, id: h.id, k: h.k, t: +M.g.B().t.toFixed(2) }; }
    M.pintar(false); while (M.g.B().t < 30) M.cuadro(1 / 30);
    for (const [id, V] of M.HO.vis) if (V.k && V.k.startsWith('caer')) o.caer.add(V.k);
    o.caer = [...o.caer]; return o;
  });
  await pg.close();
} finally { await br.close(); srv.kill(); }
const pc = R.pares ? 100 * (1 - R.coro.length / R.pares) : 0;
console.log(`CA23 · ${R.cuadros} cuadros (8–15 s), ${R.pares} pares de vecinos medidos: ${pc.toFixed(1)} % con desfase ≥ 0,15 s`);
if (R.coro.length) console.log(`  en coro: ${R.coro.length} pares·cuadro; p. ej.:`, JSON.stringify(R.coro.filter((_, i) => i % Math.max(1, R.coro.length >> 2) === 0).slice(0, 5)));
console.log(`  variantes a la vez: estocada hasta ${R.maxE}, empuje hasta ${R.maxP}; cuadros con ≥ 3 y ≥ 2 a la vez: ${R.aLaVez}`);
console.log(`  el más quieto: ${JSON.stringify(R.quieto)}`);
console.log(`CA16 · formas de caer en el choque: ${R.caer.length} (${R.caer.join(', ')})`);
const ok = errores === 0 && R.pares > 0 && R.coro.length === 0 && R.aLaVez > 0 && R.quieto.s <= 1.5;
console.log(ok ? 'APTO · CA23' : 'NO APTO · CA23');
process.exit(ok ? 0 : 1);
