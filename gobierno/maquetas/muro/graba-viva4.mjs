/* AQVILA · VIVA-4 · «Tu voz mueve hombres»: las capturas y el vídeo de la tarea (reloj fijo, como graba-mur.mjs; el sonido se mezcla igual).
   node gobierno/maquetas/muro/graba-viva4.mjs [--sin-audio]
   Deja en gobierno/capturas-tarea/: VIVA-01-arenga.jpg (durante la arenga), VIVA-06-orden.jpg (el texto de «¡Empujad!» en pantalla),
   VIVA-06-orden.mp4 (7 s, 1688×780, 30/s, con sonido: tocas «¡Empujad!», el capitán lo dice, el muro contesta y gana suelo) y
   VIVA-11-derrota.jpg (el veredicto con su línea de causa; bot pasivo). Las voces van en window.__muro.sonidos como '../voces/<id>'. */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { rmSync, mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), SAL = RAIZ + 'gobierno/capturas-tarea/', FPS = 30, PUERTO = 8563;
const { chromium } = createRequire(RAIZ + 'x.js')('playwright'), SIN_AUDIO = process.argv.includes('--sin-audio');
/* ---- sonido: el inicio real del golpe de cada muestra (s) ---- */
const ONSET = {};
function onset(m) {
  if (ONSET[m] != null) return ONSET[m];
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', RAIZ + 'assets/sonido/' + m + '.mp3', '-f', 'f32le', '-ac', '1', '-ar', '32000', '-'], { maxBuffer: 1 << 26 });
  const a = new Float32Array(raw.buffer, raw.byteOffset, raw.length >> 2); let pico = 0; for (const v of a) pico = Math.max(pico, Math.abs(v));
  let i = 0; while (i < a.length && Math.abs(a[i]) < 0.18 * pico) i++;
  return (ONSET[m] = Math.max(0, i / 32000 - 0.002));
}
/* mezcla los sonidos del clip (instantes relativos al primer cuadro) en un .m4a de la duración exacta. VIVA-1: sin bucle fijo de fondo (lo que
   suena lo dice la partitura de la maqueta); la suma se hace aquí (cientos de sonidos en el choque de 30 s) se limita aquí (pico ≤ −1 dBFS) y ffmpeg codifica */
const PCM = {}, HZ = 48000;
function pcm(m) {
  if (PCM[m]) return PCM[m];
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', RAIZ + 'assets/sonido/' + m + '.mp3', '-f', 'f32le', '-ac', '1', '-ar', String(HZ), '-'], { maxBuffer: 1 << 27 });
  return (PCM[m] = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)));
}
function mezcla(sonidos, dura, sal) {
  const N = Math.round(dura * HZ), LR = new Float32Array(N * 2);
  for (const s of sonidos) {
    const x = pcm(s.muestra), i0 = Math.round((s.t - onset(s.muestra)) * HZ), pl = Math.sqrt((1 - s.pan) / 2), pr = Math.sqrt((1 + s.pan) / 2), g = Math.min(3, s.v * 1.4 * (s.rol === 'clang' || s.rol === 'sordo' ? 1.25 : 1));
    for (let k = Math.max(0, -i0); k < x.length && i0 + k < N; k++) { const j = (i0 + k) * 2; LR[j] += x[k] * pl * g; LR[j + 1] += x[k] * pr * g; }
  }
  /* limitador con anticipación (5 ms) hecho aquí: el alimiter de ffmpeg dejaba pasar los golpes del choque por encima de 0 dBFS.
     Techo 0,84 (−1,5 dBFS) para que el AAC, que sobrepasa algo, no pase de −1 dBFS */
  const TECHO = 0.84, W = Math.round(0.005 * HZ), gT = new Float32Array(N), g = new Float32Array(N);
  for (let i = 0; i < N; i++) { const p = Math.max(Math.abs(LR[2 * i]), Math.abs(LR[2 * i + 1])); gT[i] = p > TECHO ? TECHO / p : 1; }
  let sube = 1 / (0.08 * HZ); for (let i = 0; i < N; i++) { let m = 1; for (let k = i; k < Math.min(N, i + W); k++) if (gT[k] < m) m = gT[k]; g[i] = Math.min(m, i ? g[i - 1] + sube : 1); }
  for (let i = N - 2; i >= 0; i--) g[i] = Math.min(g[i], g[i + 1] + 1 / W);
  for (let i = 0; i < N; i++) { LR[2 * i] *= g[i]; LR[2 * i + 1] *= g[i]; }
  const crudo = sal + '.f32'; writeFileSync(crudo, Buffer.from(LR.buffer));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', String(HZ), '-ac', '2', '-i', crudo, '-c:a', 'aac', '-b:a', '192k', '-t', String(dura), sal]);
  rmSync(crudo, { force: true });
}
mkdirSync(SAL, { recursive: true });
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errores = [];
const nueva = async q => { const pg = await br.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); pg.setDefaultTimeout(150000);
  pg.on('pageerror', e => errores.push(String(e).slice(0, 200))); pg.on('console', x => { if (x.type() === 'error') errores.push(x.text().slice(0, 200)); });
  await pg.goto('http://127.0.0.1:' + PUERTO + '/gobierno/maquetas/muro/?batalla=1&manual=1&' + q, { waitUntil: 'load', timeout: 240000 });
  await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 240000 }); await pg.waitForTimeout(1500); return pg; };
const foto = (pg, n) => pg.screenshot({ path: SAL + n, type: 'jpeg', quality: 90, timeout: 150000 });
try {
  /* 1 · la arenga */
  let pg = await nueva('semilla=1');
  await pg.evaluate(() => window.__muro.corre(45)); await foto(pg, 'VIVA-01-arenga.jpg');
  console.log('arenga:', await pg.evaluate(() => [window.__muro.arenga(), document.getElementById('voz').textContent]));
  /* 2 · «¡Empujad!»: avanzas, se traban, 6 s de lucha y grabas 7 s; la orden en el cuadro 15 */
  await pg.evaluate(() => { window.__muro.orden('avanzad'); window.__muro.pintar(false); });
  for (let i = 0; i < 200; i++) { const c = await pg.evaluate(() => { window.__muro.corre(30); const e = window.__muro.V.estado(); return e.tChoque != null && e.t >= e.tChoque + 6; }); if (c) break; }
  await pg.evaluate(() => window.__muro.pintar(true));
  const dir = mkdtempSync(tmpdir() + '/viva4-'), n = 7 * FPS, ini = await pg.evaluate(() => window.__muro.reloj()); let f0 = null, f5 = null;
  for (let i = 0; i < n; i++) {
    if (i === 15) f0 = await pg.evaluate(() => { window.__muro.orden('empujad'); return window.__muro.V.estado().frente; });
    await pg.evaluate(d => window.__muro.cuadro(d), 1 / FPS);
    const b = await pg.screenshot({ type: 'jpeg', quality: 95, timeout: 150000 }); writeFileSync(dir + '/c' + String(i).padStart(4, '0') + '.jpg', b);
    if (i === 15 + 24) writeFileSync(SAL + 'VIVA-06-orden.jpg', await pg.screenshot({ type: 'jpeg', quality: 90, timeout: 150000 }));
    if (i === 15 + 150) f5 = await pg.evaluate(() => window.__muro.V.estado().frente);
  }
  const sonidos = (await pg.evaluate(() => window.__muro.sonidos)).filter(s => s.t >= ini - 1e-6 && s.t < ini + n / FPS).map(s => ({ ...s, t: s.t - ini }));
  console.log('suelo ganado en 5 s tras «¡Empujad!»:', (f5 - f0).toFixed(2), 'm · voces:', sonidos.filter(s => s.rol === 'voz' || s.rol === 'orden').map(s => s.t.toFixed(2) + ' ' + s.muestra).join(' · '));
  await pg.close();
  const tmp = dir + '/v.mp4', au = dir + '/a.m4a', sal = SAL + 'VIVA-06-orden.mp4';
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', dir + '/c%04d.jpg', '-c:v', 'libx264', '-preset', 'medium', '-b:v', '9M', '-pix_fmt', 'yuv420p', '-r', String(FPS), tmp]);
  if (SIN_AUDIO) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-c', 'copy', '-movflags', '+faststart', sal]);
  else { mezcla(sonidos, n / FPS, au); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-i', au, '-c:v', 'copy', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', sal]); }
  rmSync(dir, { recursive: true, force: true });
  /* 3 · la derrota (pasivo): corre sin pintar hasta el veredicto */
  pg = await nueva('semilla=2&bot=pasivo&t=150');
  await pg.evaluate(() => window.__muro.corre(20)); await foto(pg, 'VIVA-11-derrota.jpg');
  console.log('derrota:', await pg.evaluate(() => document.getElementById('veredicto').innerText.replace(/\n+/g, ' | ')));
} finally { await br.close(); srv.kill(); }
console.log(errores.length ? 'errores de consola: ' + errores.join(' · ') : 'sin errores de consola');
