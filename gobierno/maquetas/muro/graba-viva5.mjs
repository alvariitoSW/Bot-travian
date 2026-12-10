/* AQVILA · VIVA-5 · CA25: la cámara que se recoloca sola. Vídeos de la tarea (reloj fijo; el sonido se mezcla como en graba-viva4.mjs).
   node gobierno/maquetas/muro/graba-viva5.mjs [--mira] [--sin-audio]
   --mira: solo 3 cuadros a 1× de cada vídeo (VIVA5-mira-*.jpg en la carpeta temporal que dice) para mirarlos antes de grabar a 2×.
   Deja en gobierno/capturas-tarea/ (1688×780, 30/s, con sonido): VIVA-04-choque.mp4 (el choque, el polvo y la cámara que retrocede y vuelve),
   VIVA-09-huida.mp4 (Argos rompe, abanico, aclamación; la cámara se abre y vuelve a tu hombro), VIVA-08-comba.mp4 (pulsar Arriba y volver a Cerca
   durante la lucha) y VIVA-10-veredicto.jpg (el veredicto tras «Otra vez»), y mide cuánto tarda «Otra vez» en estar jugando (CA27). Semilla 6, bot sensato. */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { rmSync, mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), SAL = RAIZ + 'gobierno/capturas-tarea/', FPS = 30, PUERTO = 8564;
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
const MIRA = process.argv.includes('--mira'), ESC = MIRA ? 1 : 2, CARP = MIRA ? mkdtempSync(tmpdir() + '/viva5-mira-') + '/' : SAL;
const nueva = async () => { const pg = await br.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: ESC, isMobile: true, hasTouch: true }); pg.setDefaultTimeout(150000);
  pg.on('pageerror', e => errores.push(String(e).slice(0, 200))); pg.on('console', x => { if (x.type() === 'error') errores.push(x.text().slice(0, 200)); });
  await pg.goto('http://127.0.0.1:' + PUERTO + '/gobierno/maquetas/muro/?batalla=1&manual=1&semilla=6&bot=sensato', { waitUntil: 'load', timeout: 240000 });
  await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 240000 }); await pg.waitForTimeout(1500); return pg; };
/* lleva la batalla sin pintar, cuadro a cuadro (igual que la prueba), hasta el segundo t de la batalla */
const hasta = (pg, t) => pg.evaluate(t => { const M = window.__muro; M.pintar(false); let bt = 0; for (let i = 0; i < 200 * 30 && (bt = M.cuadro(1 / 30)) < t; i++); M.pintar(true); return bt; }, t);
/* graba s segundos; antes(i) se llama antes de cada cuadro (para pulsar botones) */
async function graba(pg, nombre, s, antes) {
  const dir = mkdtempSync(tmpdir() + '/viva5-'), n = Math.round(s * FPS), ini = await pg.evaluate(() => window.__muro.reloj()), mira = [0, Math.floor(n / 2), n - 1];
  for (let i = 0; i < n; i++) {
    if (antes) await antes(i);
    await pg.evaluate(d => window.__muro.cuadro(d), 1 / FPS);
    if (MIRA) { if (mira.includes(i)) writeFileSync(CARP + nombre + '-' + i + '.jpg', await pg.screenshot({ type: 'jpeg', quality: 85 })); continue; }
    writeFileSync(dir + '/c' + String(i).padStart(4, '0') + '.jpg', await pg.screenshot({ type: 'jpeg', quality: 95, timeout: 150000 }));
  }
  if (MIRA) { console.log(nombre + ': mirado'); return rmSync(dir, { recursive: true, force: true }); }
  const sonidos = (await pg.evaluate(() => window.__muro.sonidos)).filter(x => x.t >= ini - 1e-6 && x.t < ini + n / FPS).map(x => ({ ...x, t: x.t - ini }));
  const tmp = dir + '/v.mp4', au = dir + '/a.m4a', sal = SAL + nombre + '.mp4';
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', dir + '/c%04d.jpg', '-c:v', 'libx264', '-preset', 'medium', '-b:v', '9M', '-pix_fmt', 'yuv420p', '-r', String(FPS), tmp]);
  if (SIN_AUDIO) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-c', 'copy', '-movflags', '+faststart', sal]);
  else { mezcla(sonidos, n / FPS, au); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-i', au, '-c:v', 'copy', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', sal]); }
  rmSync(dir, { recursive: true, force: true }); console.log(nombre + ':', n, 'cuadros,', sonidos.length, 'sonidos');
}
const SOLO = (process.argv.find(a => a.startsWith('--solo=')) || '').slice(7);
try {
  if (!SOLO || SOLO === 'choque' || SOLO === 'huida') {
    /* el choque (tu columna llega ~40 s) y la huida (Argos rompe ~133 s): la misma batalla, sin tocar la vista (cambiarla cambia el curso) */
    const pg = await nueva();
    if (SOLO !== 'huida') { await hasta(pg, 37.6); await graba(pg, 'VIVA-04-choque', 8); }
    await hasta(pg, 131.6); if (SOLO !== 'choque') await graba(pg, 'VIVA-09-huida', 8);
    /* CA27 · el veredicto y «Otra vez»: cuánto tarda en estar jugando de nuevo */
    await hasta(pg, 141.5); await pg.evaluate(() => window.__muro.cuadro(1 / 30));
    await pg.screenshot({ path: CARP + 'VIVA-10-veredicto.jpg', type: 'jpeg', quality: 90 });
    const ms = await pg.evaluate(() => { const t0 = performance.now(); window.__muro.otraVez(); window.__muro.cuadro(1 / 30); return [performance.now() - t0, document.getElementById('veredicto').hidden, window.__muro.V.fase]; });
    const t1 = Date.now(); await pg.screenshot({ type: 'jpeg', quality: 60 }); const pinta = Date.now() - t1;
    console.log('«Otra vez»: lógica', (ms[0] / 1000).toFixed(2), 's + primer cuadro pintado', (pinta / 1000).toFixed(2), 's · veredicto oculto:', ms[1], '· fase:', ms[2]);
    await pg.close();
  }
  if (!SOLO || SOLO === 'comba') {
    /* pulsar Arriba en plena lucha (cuadro 20) y volver a Cerca (cuadro 140) */
    const pg = await nueva(); await hasta(pg, 52);
    await graba(pg, 'VIVA-08-comba', 9, i => (i === 20 || i === 140) && pg.evaluate(() => document.getElementById('bVista').click()));
    await pg.close();
  }
} finally { await br.close(); srv.kill(); }
if (MIRA) console.log('cuadros para mirar en', CARP);
console.log(errores.length ? 'errores de consola: ' + errores.join(' · ') : 'sin errores de consola');
