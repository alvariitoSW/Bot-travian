// AQVILA OB-P1v8b · cuenta rápida de cruces: lo mismo que test/ob-p1-atraviesa.test.mjs (las dos vistas por toma), 4 páginas a la vez; no mira el techo. SOLO=rojo,cede para unas pocas
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), P = 8520, BASE = `http://127.0.0.1:${P}/`;
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const MOM = ['quieto', 'rojo', 'verde', 'choque', 'caidos', 'cede', 'huida'];
let T = [...MOM.map(m => [m, 'momento=' + m + '&vista=oficial', ['oficial', 'arriba']]), ...[10, 14, 19, 27].map(t => ['c30-' + t, 'choque30=1&t=' + t, ['cine', 'arriba']])];
if (process.env.SOLO) T = T.filter(t => process.env.SOLO.split(',').includes(t[0]));
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(P), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const med = {}; const cola = [...T];
async function obrero() { while (cola.length) { const [m, q, vs] = cola.shift(); const pg = await br.newPage({ viewport: { width: 844, height: 390 } });
  pg.on('pageerror', e => console.log('[error]', m, String(e).slice(0, 150)));
  await pg.goto(BASE + 'gobierno/maquetas/muro/?' + q, { waitUntil: 'load', timeout: 240000 }); await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 240000 }); await pg.waitForTimeout(800);
  for (const v of vs) { const c = await pg.evaluate(async v => { window.__muro.vista(v); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); return (await window.__muro.choques()).cuenta; }, v);
    for (const [k, n] of Object.entries(c)) med[m + ' · ' + k] = (med[m + ' · ' + k] || 0) + n; }
  await pg.close(); } }
await Promise.all([obrero(), obrero(), obrero(), obrero()]);
await br.close(); srv.kill();
let tot = 0; for (const k of Object.keys(med).sort()) { tot += med[k]; console.log(k, med[k]); } console.log('TOTAL', tot);
