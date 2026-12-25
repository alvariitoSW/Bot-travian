/* Capturas de la maqueta PL9b (Politeia). Uso: node gobierno/maquetas/pl9/capturas-polis.mjs [escena] */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const D = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(D, '..', '..', '..');
const SALIDA = join(RAIZ, 'gobierno', 'capturas-tarea');
const { chromium } = createRequire(import.meta.url)('playwright');
const solo = process.argv[2];

const puerto = await new Promise((ok) => { const s = createServer().listen(0, () => { const p = s.address().port; s.close(() => ok(p)); }); });
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(puerto), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1200));
const errores = [];
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const tomas = [
  { f: 'PL9b-polis-1-andar-pie.jpg', w: 390, h: 844, e: 'andar' },
  { f: 'PL9b-polis-2-hablar-pie.jpg', w: 390, h: 844, e: 'hablar' },
  { f: 'PL9b-polis-3-mapa-pie.jpg', w: 390, h: 844, e: 'mapa' },
  { f: 'PL9b-polis-4-tumbado.jpg', w: 844, h: 390, e: 'tumbado' },
].filter((c) => !solo || c.e === solo);
for (const c of tomas) {
  const ctx = await br.newContext({ viewport: { width: c.w, height: c.h }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text())) errores.push(`${c.f} [${m.type()}] ${m.text()}`); });
  page.on('pageerror', (e) => errores.push(`${c.f} [pageerror] ${e.message}`));
  await page.goto(`http://127.0.0.1:${puerto}/gobierno/maquetas/pl9/polis.html?escena=${c.e}`);
  await page.waitForFunction(() => window.__polis && window.__polis.listo, null, { timeout: 25000 }).catch(() => errores.push(c.f + ' no llegó a estar listo en 25 s'));
  await page.waitForTimeout(2000);
  const fps = await page.evaluate(() => window.__polis && window.__polis.fps);
  console.log(c.f, 'cuadros/s (software) =', fps);
  await page.screenshot({ path: join(SALIDA, c.f), type: 'jpeg', quality: 72 });
  await ctx.close();
}
await br.close(); srv.kill();
console.log(errores.length ? 'ERRORES DE CONSOLA:\n' + errores.join('\n') : 'Sin errores de consola.');
