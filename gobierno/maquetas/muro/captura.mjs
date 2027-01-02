/* AQVILA · OB-P1 · Capturas del muro de hoplitas. node gobierno/maquetas/muro/captura.mjs [momento…] [--archivos]
   Sirve la raíz del repositorio (python3 -m http.server), abre la página en Chromium con render por software, espera a que carguen los modelos
   y deja en gobierno/capturas-tarea/ OB-P1-<momento>.jpg a 844×390 (y una 390×844 de cada vista). Sin errores de consola.
   --archivos: además escribe gobierno/maquetas/muro/archivos.json con TODO lo que carga la página (rutas desde la raíz). */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), PUERTO = 8517, BASE = `http://127.0.0.1:${PUERTO}/`;
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const ARCHIVOS = process.argv.includes('--archivos'), PIDE = process.argv.slice(2).filter(a => !a.startsWith('--'));
/* [nombre, parámetros, ancho, alto] */
const TOMAS = [
  ['oficial-quieto', 'momento=quieto', 844, 390], ['rojo', 'momento=rojo', 844, 390], ['verde', 'momento=verde', 844, 390],
  ['choque', 'momento=choque', 844, 390], ['caidos', 'momento=caidos', 844, 390], ['caidos-cerca', 'momento=caidos&cam=3,2.6,0.8,0,0.2,-1.5', 844, 390], ['arriba-cede', 'momento=cede', 844, 390],
  ['huida', 'momento=huida', 844, 390], ['caidos-arriba', 'momento=caidos&vista=arriba', 844, 390], ['huida-oficial', 'momento=huida&vista=oficial', 844, 390],
  ['oficial-vertical', 'momento=rojo', 390, 844], ['arriba-vertical', 'momento=cede', 390, 844]
].filter(t => !PIDE.length || PIDE.some(p => t[0].includes(p)));
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const cargados = new Set(); let errores = 0;
mkdirSync(RAIZ + 'gobierno/capturas-tarea', { recursive: true });
try {
  for (const [nom, q, w, h] of TOMAS) {
    const pg = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    pg.on('console', m => { if (m.type() === 'error') { errores++; console.log('  [consola]', nom, m.text().slice(0, 300)); } });
    pg.on('pageerror', e => { errores++; console.log('  [error]', nom, String(e).slice(0, 300)); });
    pg.on('requestfinished', r => { const u = r.url(); if (u.startsWith(BASE)) cargados.add(decodeURIComponent(u.slice(BASE.length).split('?')[0])); });
    pg.on('requestfailed', r => { errores++; console.log('  [falla]', nom, r.url()); });
    await pg.goto(BASE + 'gobierno/maquetas/muro/?' + q, { waitUntil: 'load' });
    await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 120000 });
    await pg.waitForTimeout(2500);
    await pg.screenshot({ path: RAIZ + 'gobierno/capturas-tarea/OB-P1-' + nom + '.jpg', type: 'jpeg', quality: 82 });
    const est = await pg.evaluate(() => window.__muro.estado());
    console.log('OB-P1-' + nom + '.jpg', w + '×' + h, JSON.stringify(est));
    await pg.close();
  }
} finally { await br.close(); srv.kill(); }
if (ARCHIVOS) {
  /* el banco de sonido se baja tras el primer toque (js/gfx/sonido.js BANCO): no sale en la red de la captura, se añade aquí */
  const { readFileSync: lee } = await import('node:fs'); const fuente = lee(RAIZ + 'js/gfx/sonido.js', 'utf8'), m = fuente.match(/const BANCO = (\{[^}]*\})/);
  if (m) for (const [g, n] of Object.entries(Function('return ' + m[1])())) for (let i = 1; i <= n; i++) cargados.add('assets/sonido/' + g + i + '.mp3');
  cargados.add('assets/sonido/LICENSE.txt'); cargados.add('gobierno/maquetas/muro/LICENSE.txt'); cargados.add('assets/soldados/LICENSE.txt'); cargados.add('assets/static/LICENSE.txt'); cargados.add('gobierno/maquetas/testudo-luz-campo/LICENSE.txt');
  const lista = [...cargados].filter(f => f && !f.endsWith('/')).concat(['gobierno/maquetas/muro/index.html']).filter((v, i, a) => a.indexOf(v) === i).sort();
  writeFileSync(RAIZ + 'gobierno/maquetas/muro/archivos.json', JSON.stringify({ _ayuda: 'OB-P1: todo lo que carga gobierno/maquetas/muro/ (rutas desde la raíz del repositorio). Lo escribe captura.mjs --archivos.', pagina: 'gobierno/maquetas/muro/index.html', archivos: lista }, null, 1) + '\n');
  console.log('archivos.json:', lista.length, 'archivos');
}
console.log(errores ? `${errores} errores` : 'sin errores de consola');
process.exit(errores ? 1 : 0);
