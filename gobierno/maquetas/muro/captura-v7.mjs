/* AQVILA · OB-P1v7 · Capturas del choque de 30 s. node gobierno/maquetas/muro/captura-v7.mjs [fases|arriba|silueta|fps]…
   Deja en gobierno/capturas-tarea/:
   · OB-P1v7-<seg>-<fase>.jpg (844×390) y -vertical (390×844): el choque congelado en cada fase (?choque30=1&t=N).
   · OB-P1v7-arriba-<seg>.jpg: la vista de arriba en el mismo segundo.
   · OB-P1v7-silueta-<seg>.jpg (390×844): solo los soldados, en negro sobre blanco (sin campo, sin luz, sin polvo).
   · fps: el choque entero a tiempo real 30 s; cuenta los cuadros pintados (render por software: es la cifra de esta máquina, no del móvil).
   Sin errores de consola. */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), PUERTO = 8519, BASE = `http://127.0.0.1:${PUERTO}/`, OUT = RAIZ + 'gobierno/capturas-tarea/';
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const PIDE = process.argv.slice(2), quiere = k => !PIDE.length || PIDE.includes(k);
const SEGS = [[3, 'acercan'], [7, 'bajan'], [9, 'choque'], [13, 'empuje'], [18, 'caidos'], [23, 'cede'], [28, 'huida']];
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errores = 0; mkdirSync(OUT, { recursive: true });
async function abre(q, w, h) {
  const pg = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  pg.on('console', m => { if (m.type() === 'error') { errores++; console.log('  [consola]', q, m.text().slice(0, 300)); } });
  pg.on('pageerror', e => { errores++; console.log('  [error]', q, String(e).slice(0, 300)); });
  await pg.goto(BASE + 'gobierno/maquetas/muro/?' + q, { waitUntil: 'load' });
  await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 180000 });
  await pg.waitForTimeout(1500); return pg;
}
try {
  for (const [s, nom] of SEGS) {
    const sg = String(s).padStart(2, '0');
    if (quiere('fases')) for (const [w, h, suf] of [[844, 390, ''], [390, 844, '-vertical']]) {
      const pg = await abre('choque30=1&t=' + s, w, h); await pg.screenshot({ path: `${OUT}OB-P1v7-${sg}-${nom}${suf}.jpg`, type: 'jpeg', quality: 82 });
      console.log(`OB-P1v7-${sg}-${nom}${suf}.jpg`, JSON.stringify(await pg.evaluate(() => window.__muro.estado()))); await pg.close();
    }
    if (quiere('arriba')) { const pg = await abre('choque30=1&vista=arriba&t=' + s, 844, 390); await pg.screenshot({ path: `${OUT}OB-P1v7-arriba-${sg}.jpg`, type: 'jpeg', quality: 82 }); await pg.close(); console.log(`OB-P1v7-arriba-${sg}.jpg`); }
    if (quiere('silueta') && [7, 13, 23, 28].includes(s)) {
      const pg = await abre('choque30=1&silueta=1&t=' + s, 390, 844), f = `${OUT}OB-P1v7-silueta-${sg}-${nom}.png`;
      await pg.screenshot({ path: f });
      /* umbral: lo que no es fondo blanco, negro */
      execFileSync('python3', ['-I', '-c', `import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert('L').point(lambda v:255 if v>235 else 0)\nim.convert('RGB').save(sys.argv[1][:-4]+'.jpg',quality=85)\nimport os\nos.remove(sys.argv[1])`, f]);
      await pg.close(); console.log(`OB-P1v7-silueta-${sg}-${nom}.jpg`);
    }
  }
  if (quiere('fps')) for (const [w, h] of [[844, 390], [390, 844]]) {
    const pg = await abre('choque30=1', w, h);
    const r = await pg.evaluate(() => new Promise(ok => { let n = 0; const t0 = performance.now(), b0 = window.__muro.B.t; const f = () => { n++; if (performance.now() - t0 < 30000) requestAnimationFrame(f); else ok({ cuadros: n, s: (performance.now() - t0) / 1000, batalla: window.__muro.B.t - b0 }); }; requestAnimationFrame(f); }));
    console.log(`fps ${w}×${h}: ${(r.cuadros / r.s).toFixed(1)} cuadros/s (${r.cuadros} en ${r.s.toFixed(1)} s; la batalla avanzó ${r.batalla.toFixed(1)} s)`); await pg.close();
  }
} finally { await br.close(); srv.kill(); }
console.log(errores ? `${errores} errores` : 'sin errores de consola');
process.exit(errores ? 1 : 0);
