/* Capturas de RD7b (Tíber): 6 JPG a 390×844 (la 6 en horizontal 844×390) con su prueba de silueta.
   Uso: node gobierno/maquetas/rd7b-tiber/capturas.mjs            (también mide fps con ?auto=1&info=1)
   Escribe gobierno/capturas-tarea/RD7b-tiber-{1..6}.jpg, ...-silueta.jpg y gobierno/maquetas/rd7b-tiber/medidas.json */
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:net';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const D = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(D, '..', '..', '..');
const SALIDA = join(RAIZ, 'gobierno', 'capturas-tarea');
const { chromium } = createRequire(import.meta.url)('playwright');
const SOLO = process.argv.slice(2).map(Number).filter(Boolean);

const puerto = await new Promise((ok) => { const s = createServer().listen(0, () => { const p = s.address().port; s.close(() => ok(p)); }); });
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(puerto), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1200));
const errores = [];
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const tomas = [
  { n: 1, w: 390, h: 844, q: 't=0', nota: 'salida de Ostia', espera: 5000 },
  { n: 2, w: 390, h: 844, q: 't=0.15&mirar=abajo', nota: 'agua cerca', espera: 2500 },
  { n: 3, w: 390, h: 844, q: 't=0.30', nota: 'tramo abierto con horizonte', espera: 2500 },
  { n: 4, w: 390, h: 844, q: 't=0.86', nota: 'bifurcación de la Isla Tiberina, hogueras guiando', espera: 2500 },
  { n: 5, w: 390, h: 844, q: 't=0.97', nota: 'llegada a Roma: isla, puente, Capitolio', espera: 2800 },
  { n: 6, w: 844, h: 390, q: 't=0.5', nota: 'horizontal a media ruta', espera: 2500 },
];
const medidas = {};
for (const c of tomas) {
  if (SOLO.length && !SOLO.includes(c.n)) continue;
  const ctx = await br.newContext({ viewport: { width: c.w, height: c.h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|swiftshader|Automatic fallback/i.test(m.text())) errores.push(`#${c.n} [${m.type()}] ${m.text()}`); });
  page.on('pageerror', (e) => errores.push(`#${c.n} [pageerror] ${e.message}`));
  await page.goto(`http://127.0.0.1:${puerto}/tiber.html?${c.q}`);
  await page.waitForFunction(() => window.TIBER && window.TIBER.listo, null, { timeout: 120000 });
  await page.waitForTimeout(c.espera);
  const f = join(SALIDA, `RD7b-tiber-${c.n}.jpg`), s = join(SALIDA, `RD7b-tiber-${c.n}-silueta.jpg`);
  await page.screenshot({ path: f, type: 'jpeg', quality: 86 });
  const m = JSON.parse(execFileSync('python3', ['-I', join(D, 'mide.py'), f, s], { encoding: 'utf8' }));
  m.nota = c.nota; m.consulta = c.q; m.tiber = await page.evaluate(() => window.TIBER);
  medidas[c.n] = m;
  console.log(c.n, c.nota, '| claro en', m.claro_x, m.claro_y, '| cielo', m.cielo_tercio_superior, 'lejana', m.agua_lejana, 'cercana', m.agua_cercana);
  await ctx.close();
}
if (!SOLO.length) {
  // fluidez aquí (render por software): se deja correr 14 s con la barca conduciéndose sola
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errores.push(`[fps pageerror] ${e.message}`));
  await page.goto(`http://127.0.0.1:${puerto}/tiber.html?auto=1&info=1&fija=1`);
  await page.waitForFunction(() => window.TIBER && window.TIBER.listo, null, { timeout: 120000 });
  await page.waitForTimeout(14000);
  medidas.fps = await page.evaluate(() => ({ fluidez: window.AQ_FLUIDEZ && { media: window.AQ_FLUIDEZ.media, peor: window.AQ_FLUIDEZ.peor }, info: window.TIBER.info, progreso: window.TIBER.progreso, textoInfo: document.getElementById('info') && document.getElementById('info').textContent }));
  console.log('fps (software)', JSON.stringify(medidas.fps));
  await ctx.close();
  const claras = Object.entries(medidas).filter(([k, v]) => /^\d$/.test(k) && v.claro_y >= 0.28 && v.claro_y <= 0.64).length;
  medidas.resumen = { 'silueta: lo más claro está en la franja del horizonte (28–64 % de la altura)': claras + ' de 6' };
}
let previo = {}; try { previo = JSON.parse((await import('node:fs')).readFileSync(join(D, 'medidas.json'), 'utf8')); } catch (_) { /* primera vez */ }
writeFileSync(join(D, 'medidas.json'), JSON.stringify(Object.assign(previo, medidas), null, 1));
await br.close(); srv.kill();
console.log(errores.length ? 'ERRORES DE CONSOLA:\n' + errores.join('\n') : 'Sin errores de consola.');
