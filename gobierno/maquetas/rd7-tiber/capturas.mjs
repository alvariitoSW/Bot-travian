/* Capturas de la maqueta RD7 (Tíber). Uso: node gobierno/maquetas/rd7-tiber/capturas.mjs */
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
  { f: 'RD7-tiber-1.jpg', w: 390, h: 844, t: 0, abrir: false },
  { f: 'RD7-tiber-2.jpg', w: 390, h: 844, t: 10, abrir: true },
  { f: 'RD7-tiber-3.jpg', w: 844, h: 390, t: 40, abrir: false },
];
for (const c of tomas) {
  const ctx = await br.newContext({ viewport: { width: c.w, height: c.h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text())) errores.push(`${c.f} [${m.type()}] ${m.text()}`); });
  page.on('pageerror', (e) => errores.push(`${c.f} [pageerror] ${e.message}`));
  await page.goto(`http://127.0.0.1:${puerto}/gobierno/maquetas/rd7-tiber/index.html?t=${c.t}&fija=1`);
  await page.waitForTimeout(6000);
  if (c.abrir) { await page.click('#info'); await page.waitForTimeout(400); }
  const tt = await page.evaluate(() => window.__rd7 && window.__rd7.t);
  console.log(c.f, 't simulado =', tt && tt.toFixed(1));
  await page.screenshot({ path: join(SALIDA, c.f), type: 'jpeg', quality: 85 });
  await ctx.close();
}
await br.close(); srv.kill();
console.log(errores.length ? 'ERRORES DE CONSOLA:\n' + errores.join('\n') : 'Sin errores de consola.');
