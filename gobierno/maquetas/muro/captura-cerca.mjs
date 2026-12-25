/* AQVILA · OB-P1v10f · El hombre de cerca: el plano corto del rival (yelmo, cara, brazos) como MUR-14-yelmo.
   node gobierno/maquetas/muro/captura-cerca.mjs antes|despues → OB-P1v10f-cerca-<fase>.jpg (1×) · con «mur14», además MUR-14-yelmo.jpg (2×) */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), PUERTO = 8524, BASE = `http://127.0.0.1:${PUERTO}/`, OUT = RAIZ + 'gobierno/capturas-tarea/';
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const FASE = process.argv[2] || 'despues', MUR14 = process.argv.includes('mur14');
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errores = 0;
const toma = async (escala, ruta) => { const pg = await br.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: escala });
  pg.on('console', m => { if (m.type() === 'error') { errores++; console.log('  [consola]', m.text().slice(0, 300)); } });
  pg.on('pageerror', e => { errores++; console.log('  [error]', String(e).slice(0, 300)); });
  await pg.goto(BASE + 'gobierno/maquetas/muro/index.html?momento=rojo&vivo=1&manual=1&plano=yelmo', { waitUntil: 'load' });
  await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 180000 }); await pg.waitForTimeout(900);
  await pg.evaluate(() => window.__muro.cuadro(0)); await pg.screenshot({ path: ruta, type: 'jpeg', quality: 88 }); await pg.close(); };
try {
  await toma(1, `${OUT}OB-P1v10f-cerca-${FASE}.jpg`);
  if (MUR14) await toma(2, `${OUT}MUR-14-yelmo.jpg`);
} finally { await br.close(); srv.kill(); }
console.log(errores ? `${errores} errores` : 'sin errores de consola'); process.exit(errores ? 1 : 0);
