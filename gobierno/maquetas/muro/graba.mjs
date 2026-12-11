/* AQVILA · OB-P1 · Vídeos y hojas de contactos del muro de hoplitas, CUADRO A CUADRO (el movimiento se juzga andando, no en fotos).
   node gobierno/maquetas/muro/graba.mjs [nombre…]      → gobierno/capturas-tarea/OB-P1-<nombre>.webm y OB-P1-<nombre>-hoja.jpg
   node gobierno/maquetas/muro/graba.mjs --tiras [clip…] → gobierno/capturas-tarea/OB-P1-tira-<clip>.jpg (ocho instantes seguidos de cada movimiento)
   El reloj lo lleva este guion (&manual=1 y window.__muro.cuadro(dt)): cada cuadro avanza 1/30 s justo y se fotografía, así el vídeo va a su
   velocidad real aunque aquí se pinte por software (grabar la pantalla en vivo daría 5 cuadros por segundo y no enseñaría el movimiento).
   Chromium con --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader; ffmpeg monta el .webm (VP9, ≤ 3 MB) y la hoja. */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, statSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), PUERTO = 8519, BASE = `http://127.0.0.1:${PUERTO}/`, SAL = RAIZ + 'gobierno/capturas-tarea/';
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const arg = process.argv.slice(2), TIRAS = arg.includes('--tiras'), PIDE = arg.filter(a => !a.startsWith('--'));
/* [nombre, parámetros, segundos, cuadros de calentamiento] */
const VIDEOS = [
  ['duelo', 'momento=duelo&vivo=1&auto=1&cam=5.3,1.7,1.9,2.6,1.25,0', 11, 0],
  ['duelo-oficial', 'momento=duelo&vivo=1&auto=1', 11, 0],
  ['choque', 'momento=marcha&vivo=1&auto=1&cam=6.4,1.8,1.2,1.0,1.15,0', 11, 0],
  ['choque-oficial', 'momento=marcha&vivo=1&auto=1', 12, 0]
].filter(v => !PIDE.length || PIDE.includes(v[0]));
const CLIPS = ['guardia1', 'cubre', 'segunda', 'alta1', 'andarG', 'andarA', 'empujeG', 'empujeQG', 'lanzada1', 'lanzada2', 'encaja', 'encaja2', 'abierto', 'caer1', 'caer2', 'caer3', 'huir'].filter(c => !PIDE.length || PIDE.includes(c));
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
mkdirSync(SAL, { recursive: true }); let errores = 0;
async function abre(q, w, h) {
  const pg = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  pg.on('console', m => { if (m.type() === 'error') { errores++; console.log('  [consola]', m.text().slice(0, 300)); } });
  pg.on('pageerror', e => { errores++; console.log('  [error]', String(e).slice(0, 300)); });
  await pg.goto(BASE + 'gobierno/maquetas/muro/?' + q, { waitUntil: 'load' });
  await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 120000 });
  return pg;
}
try {
  if (TIRAS) for (const c of CLIPS) {
    const pg = await abre('tira=' + c, 1280, 470); await pg.waitForTimeout(900);
    await pg.screenshot({ path: SAL + 'OB-P1-tira-' + c + '.jpg', type: 'jpeg', quality: 80 }); console.log('OB-P1-tira-' + c + '.jpg'); await pg.close();
  }
  else for (const [nom, q, seg] of VIDEOS) {
    const dir = mkdtempSync(tmpdir() + '/ob-p1-'), pg = await abre(q + '&manual=1', 844, 390), n = Math.round(seg * 30);
    for (let i = 0; i < n; i++) { await pg.evaluate(() => window.__muro.cuadro(1 / 30)); await pg.screenshot({ path: dir + '/c' + String(i).padStart(4, '0') + '.jpg', type: 'jpeg', quality: 90 }); }
    await pg.close();
    const sal = SAL + 'OB-P1-' + nom + '.webm';
    for (const crf of [34, 40, 46]) {   /* hasta que quepa en 3 MB */
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', dir + '/c%04d.jpg', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-an', sal]);
      if (statSync(sal).size <= 3e6) break;
    }
    /* hoja de contactos: un cuadro de cada 6 (0,2 s) del tramo central, 6 por fila */
    const hoja = PIDE.length && arg.includes('--hoja-fina') ? 3 : 9;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', dir + '/c%04d.jpg', '-vf', `select='not(mod(n\\,${hoja}))',scale=422:-1,tile=4x${Math.ceil(n / hoja / 4)}`, '-frames:v', '1', '-q:v', '4', SAL + 'OB-P1-' + nom + '-hoja.jpg']);
    console.log('OB-P1-' + nom + '.webm', Math.round(statSync(sal).size / 1e3) + ' KB,', n, 'cuadros');
    if (!arg.includes('--deja')) rmSync(dir, { recursive: true, force: true }); else console.log('  cuadros en', dir);
  }
} finally { await br.close(); srv.kill(); }
console.log(errores ? `${errores} errores` : 'sin errores de consola');
process.exit(errores ? 1 : 0);
