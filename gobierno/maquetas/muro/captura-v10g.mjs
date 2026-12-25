/* AQVILA · OB-P1v10g · Capturas de movimiento (844×390, 1×): marcha de lado, huida y fila del hombro.
   node gobierno/maquetas/muro/captura-v10g.mjs antes|despues → gobierno/capturas-tarea/OB-P1v10g-{marcha,huida,fila}-<fase>.jpg */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), PUERTO = 8525, BASE = `http://127.0.0.1:${PUERTO}/`, OUT = RAIZ + 'gobierno/capturas-tarea/';
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const FASE = process.argv[2] || 'despues';
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errores = 0;
const TOMAS = [['marcha', 'choque30=1&manual=1&cam=2.8,0.35,0,0,0.45,0&t=5'], ['huida', 'choque30=1&t=28'], ['fila', 'choque30=1&vista=oficial&t=10']];
try {
  for (const [n, q] of TOMAS) {
    const pg = await br.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
    pg.on('console', m => { if (m.type() === 'error') { errores++; console.log('  [consola]', m.text().slice(0, 300)); } });
    pg.on('pageerror', e => { errores++; console.log('  [error]', String(e).slice(0, 300)); });
    await pg.goto(BASE + 'gobierno/maquetas/muro/index.html?' + q, { waitUntil: 'load' });
    await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 180000 }); await pg.waitForTimeout(2500);
    if (q.includes('manual')) await pg.evaluate(() => window.__muro.cuadro(0));
    await pg.screenshot({ path: `${OUT}OB-P1v10g-${n}-${FASE}.jpg`, type: 'jpeg', quality: 85 }); console.log('foto', n); await pg.close();
  }
} finally { await br.close(); srv.kill(); }
console.log(errores ? `${errores} errores` : 'sin errores de consola'); process.exit(errores ? 1 : 0);
