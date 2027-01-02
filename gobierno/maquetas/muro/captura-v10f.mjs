/* AQVILA · OB-P1v10f · Capturas del duelo (844×390, 1×): parada con chispazo, rival abierto y lanza encendida del aviso.
   node gobierno/maquetas/muro/captura-v10f.mjs antes|despues → gobierno/capturas-tarea/OB-P1v10f-{duelo-parada,duelo-abierto,lanza}-<fase>.jpg */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), PUERTO = 8523, BASE = `http://127.0.0.1:${PUERTO}/`, OUT = RAIZ + 'gobierno/capturas-tarea/';
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const FASE = process.argv[2] || 'despues';
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errores = 0;
const abre = async q => { const pg = await br.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 });
  pg.on('console', m => { if (m.type() === 'error') { errores++; console.log('  [consola]', m.text().slice(0, 300)); } });
  pg.on('pageerror', e => { errores++; console.log('  [error]', String(e).slice(0, 300)); });
  await pg.goto(BASE + 'gobierno/maquetas/muro/index.html?' + q, { waitUntil: 'load' });
  await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 180000 }); await pg.waitForTimeout(900); return pg; };
const foto = (pg, n) => pg.screenshot({ path: `${OUT}OB-P1v10f-${n}-${FASE}.jpg`, type: 'jpeg', quality: 85 });
try {
  let pg = await abre('momento=rojo&vivo=1&manual=1'); await pg.evaluate(() => window.__muro.cuadro(0)); await foto(pg, 'lanza'); await pg.close();
  pg = await abre('momento=mano&vivo=1&manual=1&piloto=1'); await pg.evaluate(() => window.__muro.pintar(false));
  let ch = await pg.evaluate(() => window.__muro.chispas.length), hecho = 0;
  for (let i = 0; i < 3000 && hecho < 5; i++) {
    const s = await pg.evaluate(() => { window.__muro.corre(1); const ri = window.__muro.rival(); return { n: window.__muro.chispas.length, ab: !!(ri && ri.fase === "abierto") }; });
    if (!hecho && s.n > ch) { await pg.evaluate(() => { window.__muro.corre(1); window.__muro.pintar(true); window.__muro.cuadro(0); window.__muro.pintar(false); }); await foto(pg, 'duelo-parada'); hecho = 1; }
    else if (hecho >= 1 && s.ab && ++hecho === 5) { await pg.evaluate(() => { window.__muro.pintar(true); window.__muro.cuadro(0); }); await foto(pg, 'duelo-abierto'); }
    ch = s.n;
  }
  console.log('tomas', hecho); await pg.close();
} finally { await br.close(); srv.kill(); }
console.log(errores ? `${errores} errores` : 'sin errores de consola'); process.exit(errores ? 1 : 0);
