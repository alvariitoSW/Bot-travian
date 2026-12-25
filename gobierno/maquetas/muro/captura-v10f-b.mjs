/* AQVILA · OB-P1v10f · Capturas de luz, rival suelto y huida (1×). node gobierno/maquetas/muro/captura-v10f-b.mjs antes|despues
   → gobierno/capturas-tarea/OB-P1v10f-{luz19,sol-v,rival-suelto,huida}-<fase>.jpg */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), PUERTO = 8524, BASE = `http://127.0.0.1:${PUERTO}/`, OUT = RAIZ + 'gobierno/capturas-tarea/';
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const FASE = process.argv[2] || 'despues';
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errores = 0;
const TOMAS = [['luz19', 'choque30=1&t=19', 844, 390], ['sol-v', 'choque30=1&t=13', 390, 844], ['rival-suelto', 'choque30=1&vista=oficial&t=9', 844, 390],
  ['huida', 'momento=huida', 844, 390], ['huida28', 'choque30=1&t=28', 844, 390]];
try {
  for (const [n, q, w, h] of TOMAS) {
    const pg = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    pg.on('console', m => { if (m.type() === 'error') { errores++; console.log('  [consola]', m.text().slice(0, 300)); } });
    pg.on('pageerror', e => { errores++; console.log('  [error]', String(e).slice(0, 300)); });
    await pg.goto(BASE + 'gobierno/maquetas/muro/index.html?' + q, { waitUntil: 'load' });
    await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 180000 }); await pg.waitForTimeout(2500);
    await pg.screenshot({ path: `${OUT}OB-P1v10f-${n}-${FASE}.jpg`, type: 'jpeg', quality: 85 }); console.log('foto', n); await pg.close();
  }
} finally { await br.close(); srv.kill(); }
console.log(errores ? `${errores} errores` : 'sin errores de consola'); process.exit(errores ? 1 : 0);
