/* Capturas de la maqueta PN0 (el puerto). Uso: node gobierno/maquetas/pn0/capturas.mjs [escena] */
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
  { f: 'PN0-1-bajar-pie.jpg', w: 390, h: 844, e: 'bajar' },
  { f: 'PN0-2-puerto-pie.jpg', w: 390, h: 844, e: 'puerto' },
  { f: 'PN0-3-zarpar-pie.jpg', w: 390, h: 844, e: 'zarpar' },
  { f: 'PN0-4-pireo-tumbado.jpg', w: 844, h: 390, e: 'pireo', q: '&anio=480' },
  { f: 'PN0-5-volver-tumbado.jpg', w: 844, h: 390, e: 'volver' },
].filter((c) => !solo || c.e === solo);
for (const c of tomas) {
  const ctx = await br.newContext({ viewport: { width: c.w, height: c.h }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text())) errores.push(`${c.f} [${m.type()}] ${m.text()}`); });
  page.on('pageerror', (e) => errores.push(`${c.f} [pageerror] ${e.message}`));
  await page.goto(`http://127.0.0.1:${puerto}/gobierno/maquetas/pn0/puerto.html?escena=${c.e}${c.q || ""}`);
  await page.waitForFunction(() => window.__polis && window.__polis.listo, null, { timeout: 25000 }).catch(() => errores.push(c.f + ' no llegó a estar listo en 25 s'));
  await page.waitForTimeout(2000);
  const fps = await page.evaluate(() => window.__polis && window.__polis.fps);
  console.log(c.f, 'cuadros/s (software) =', fps);
  await page.screenshot({ path: join(SALIDA, c.f), type: 'jpeg', quality: 84 });
  await ctx.close();
}
await br.close(); srv.kill();
console.log(errores.length ? 'ERRORES DE CONSOLA:\n' + errores.join('\n') : 'Sin errores de consola.');
