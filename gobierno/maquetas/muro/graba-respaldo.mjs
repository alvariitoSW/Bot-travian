/* AQVILA · OB-P1m · Vídeos de RESPALDO del muro (para el móvil que no puede pintar la escena en 3D).
   node gobierno/maquetas/muro/graba-respaldo.mjs [nombre…]  → gobierno/capturas-tarea/OB-P1m-<nombre>.mp4 (H.264, ≤ 4 MB cada uno)
   Igual que graba.mjs: el reloj lo lleva el guion (&manual=1 y window.__muro.cuadro(dt)), cuadro a cuadro, así va a su velocidad real
   aunque aquí se pinte por software. Se oculta la botonera «Momentos» (no sirve dentro de un vídeo); el rótulo de arriba se deja. */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, statSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), PUERTO = +(process.env.PUERTO || 8521), BASE = `http://127.0.0.1:${PUERTO}/`, SAL = RAIZ + 'gobierno/capturas-tarea/';
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const PIDE = process.argv.slice(2).filter(a => !a.startsWith('--')), FPS = 25, TOPE = 4e6;
/* [nombre, parámetros, segundos, ancho, alto] */
const VIDEOS = [
  ['choque30-v', 'choque30=1', 30.5, 390, 844],
  ['choque30-h', 'choque30=1', 30.5, 844, 390],
  ['duelo-v', 'momento=duelo&vivo=1&auto=1', 11, 390, 844],
  ['duelo-h', 'momento=duelo&vivo=1&auto=1', 11, 844, 390]
].filter(v => !PIDE.length || PIDE.includes(v[0]));
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
mkdirSync(SAL, { recursive: true }); let errores = 0;
try {
  for (const [nom, q, seg, w, h] of VIDEOS) {
    const pg = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    pg.on('pageerror', e => { errores++; console.log('  [error]', String(e).slice(0, 300)); });
    await pg.goto(BASE + 'gobierno/maquetas/muro/?' + q + '&manual=1', { waitUntil: 'load' });
    await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 120000 });
    await pg.addStyleTag({ content: '#momentos,#respaldo{display:none!important}' }); await pg.waitForTimeout(600);
    const dir = mkdtempSync(tmpdir() + '/ob-p1m-'), n = Math.round(seg * FPS);
    for (let i = 0; i < n; i++) { await pg.evaluate(d => window.__muro.cuadro(d), 1 / FPS); await pg.screenshot({ path: dir + '/c' + String(i).padStart(4, '0') + '.jpg', type: 'jpeg', quality: 92 }); }
    await pg.close();
    const sal = SAL + 'OB-P1m-' + nom + '.mp4';
    for (const crf of [26, 29, 32, 35]) {   /* hasta que quepa en 4 MB */
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', dir + '/c%04d.jpg', '-c:v', 'libx264', '-profile:v', 'main', '-level', '4.0',
        '-preset', 'slow', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', sal]);
      if (statSync(sal).size <= TOPE) break;
    }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(Math.min(seg - 1, 13)), '-i', sal, '-frames:v', '1', '-q:v', '4', SAL + 'OB-P1m-' + nom + '.jpg']);
    console.log('OB-P1m-' + nom + '.mp4', Math.round(statSync(sal).size / 1e3) + ' KB,', n, 'cuadros');
    rmSync(dir, { recursive: true, force: true });
  }
} finally { await br.close(); srv.kill(); }
console.log(errores ? `${errores} errores` : 'sin errores de consola');
process.exit(errores ? 1 : 0);
