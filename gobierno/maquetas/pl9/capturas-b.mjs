/* Capturas de la maqueta PL9-B. Uso: node gobierno/maquetas/pl9/capturas-b.mjs */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const D = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(D, '..', '..', '..');
const SALIDA = join(RAIZ, 'gobierno', 'capturas-tarea');
const { chromium } = createRequire(import.meta.url)('playwright');

const puerto = await new Promise((ok) => { const s = createServer().listen(0, () => { const p = s.address().port; s.close(() => ok(p)); }); });
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(puerto), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1200));
const errores = [];
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const tomas = [
  { f: 'PL9-B-1-inicio-pie.jpg', w: 390, h: 844, e: 'inicio' },
  { f: 'PL9-B-2-megacles-pie.jpg', w: 390, h: 844, e: 'megacles' },
  { f: 'PL9-B-3-mapa-pie.jpg', w: 390, h: 844, e: 'mapa' },
  { f: 'PL9-B-4-atardecer-tumbado.jpg', w: 844, h: 390, e: 'atardecer' },
  { f: 'PL9-B-5-megacles-tumbado.jpg', w: 844, h: 390, e: 'megacles' },
];
for (const c of tomas) {
  const ctx = await br.newContext({ viewport: { width: c.w, height: c.h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text())) errores.push(`${c.f} [${m.type()}] ${m.text()}`); });
  page.on('pageerror', (e) => errores.push(`${c.f} [pageerror] ${e.message}`));
  await page.goto(`http://127.0.0.1:${puerto}/gobierno/maquetas/pl9/ciudad.html?escena=${c.e}&fija=1`);
  await page.waitForTimeout(6000);
  const fps = await page.evaluate(() => window.__pl9 && window.__pl9.fps);
  console.log(c.f, 'cuadros/s (software) =', fps);
  await page.screenshot({ path: join(SALIDA, c.f), type: 'jpeg', quality: 80 });
  await ctx.close();
}
await br.close(); srv.kill();
console.log(errores.length ? 'ERRORES DE CONSOLA:\n' + errores.join('\n') : 'Sin errores de consola.');
