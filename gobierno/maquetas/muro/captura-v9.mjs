/* AQVILA · OB-P1v9 · Capturas del choque de 30 s para el examen OB-P1d. node gobierno/maquetas/muro/captura-v9.mjs
   Deja en gobierno/capturas-tarea/: OB-P1v9-c09, -c15, -c19, -c19-v, -c28, -c28-v (vista de cine, choque congelado en ese segundo;
   -v = 390×844) y OB-P1v9-sil-9, -sil-13 (solo los soldados, negro sobre blanco, 390×844). Sin errores de consola. */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), PUERTO = 8521, BASE = `http://127.0.0.1:${PUERTO}/`, OUT = RAIZ + 'gobierno/capturas-tarea/';
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const PIDE = process.argv.slice(2);
const TOMAS = [['c09', 9, 844, 390], ['c15', 15, 844, 390], ['c19', 19, 844, 390], ['c19-v', 19, 390, 844], ['c28', 28, 844, 390], ['c28-v', 28, 390, 844],
  ['c09-v', 9, 390, 844], ['c13-v', 13, 390, 844], ['sil-9', 9, 390, 844, 1], ['sil-13', 13, 390, 844, 1]].filter(x => !PIDE.length || PIDE.includes(x[0]));
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errores = 0; mkdirSync(OUT, { recursive: true });
try {
  for (const [nom, s, w, h, sil] of TOMAS) {
    const q = 'choque30=1&t=' + s + (sil ? '&silueta=1' : '');
    const pg = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    pg.on('console', m => { if (m.type() === 'error') { errores++; console.log('  [consola]', q, m.text().slice(0, 300)); } });
    pg.on('pageerror', e => { errores++; console.log('  [error]', q, String(e).slice(0, 300)); });
    await pg.goto(BASE + 'gobierno/maquetas/muro/?' + q, { waitUntil: 'load' });
    await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 180000 });
    await pg.waitForTimeout(2000);
    const f = `${OUT}OB-P1v9-${nom}.` + (sil ? 'png' : 'jpg');
    await pg.screenshot(sil ? { path: f } : { path: f, type: 'jpeg', quality: 82 });
    if (sil) execFileSync('python3', ['-I', '-c', `import sys,os\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert('L').point(lambda v:255 if v>235 else 0)\nim.convert('RGB').save(sys.argv[1][:-4]+'.jpg',quality=85)\nos.remove(sys.argv[1])`, f]);
    console.log(`OB-P1v9-${nom}.jpg`); await pg.close();
  }
} finally { await br.close(); srv.kill(); }
console.log(errores ? `${errores} errores` : 'sin errores de consola');
process.exit(errores ? 1 : 0);
