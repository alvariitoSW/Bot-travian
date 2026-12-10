/* AQVILA · VIVA-7 · el sonido de la batalla viva, SOLO audio (sin cuadros, sin 2x): lleva la batalla entera sin pintar, mezcla lo que apuntó la partitura
   (window.__muro.sonidos) como graba-viva4/5 y mide: astats por segundo (RMS), silencedetect (-40 dB, 1 s) y los resúmenes de marcha y choque.
   node gobierno/maquetas/muro/graba-viva7.mjs [--solo=s3|s2] [--sal=carpeta]
   s3 = semilla 3, bot sensato; s2 = semilla 2, bot pasivo. Deja VIVA7-<s3|s2>.wav y .mp3 en gobierno/capturas-tarea/ (o --sal). */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), PUERTO = 8567, HZ0 = 48000;
const ARG = n => (process.argv.find(a => a.startsWith('--' + n + '=')) || '').slice(n.length + 3);
const SAL = ARG('sal') || RAIZ + 'gobierno/capturas-tarea/';
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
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
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', String(HZ), '-ac', '2', '-i', crudo, '-c:a', 'pcm_s16le', '-t', String(dura), sal]);
  rmSync(crudo, { force: true });
}

mkdirSync(SAL, { recursive: true });
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errores = [];
const CASOS = { s3: { sem: 3, bot: 'sensato' }, s2: { sem: 2, bot: 'pasivo' } }, SOLO = ARG('solo');
/* mide el .wav: RMS por segundo (astats), silencios y el resumen */
function mide(wav) {
  const o = execFileSync('ffmpeg', ['-v', 'error', '-i', wav, '-af', 'asetnsamples=n=48000:p=0,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-', '-f', 'null', '-'], { maxBuffer: 1 << 26 }).toString();
  const r = [...o.matchAll(/RMS_level=(-?[\d.]+|-inf)/g)].map(m => m[1] === '-inf' ? -99 : +m[1]);
    return r;
}
function silencios(wav) { return spawnSync('ffmpeg', ['-i', wav, '-af', 'silencedetect=n=-40dB:d=1', '-f', 'null', '-'], { encoding: 'utf8' }).stderr || ''; }
try {
  for (const [k, c] of Object.entries(CASOS)) {
    if (SOLO && SOLO !== k) continue;
    const pg = await br.newPage({ viewport: { width: 844, height: 390 } }); pg.setDefaultTimeout(240000);
    pg.on('pageerror', e => errores.push(String(e).slice(0, 200))); pg.on('console', x => { if (x.type() === 'error') errores.push(x.text().slice(0, 200)); });
    await pg.goto('http://127.0.0.1:' + PUERTO + '/gobierno/maquetas/muro/?batalla=1&manual=1&semilla=' + c.sem + '&bot=' + c.bot, { waitUntil: 'load', timeout: 240000 });
    await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 240000 });
    const R = await pg.evaluate(() => { const M = window.__muro; M.pintar(false); const r0 = M.reloj(); let n = 0, fin = null;
      while (n++ < 260 * 30) { M.cuadro(1 / 30); if (M.V.fase === 'fin' && fin == null) fin = M.reloj(); if (fin != null && M.reloj() > fin + 12) break; }
      return { r0, t1: M.reloj(), fin, sonidos: M.sonidos.map(s => ({ ...s })), choque: (M.sonidos.find(s => s.rol === 'choque') || {}).t, diario: M.V.diario.map(d => ({ t: d.t, tipo: d.tipo, bando: d.bando, lado: d.lado })), veredicto: M.V.veredicto && M.V.veredicto.texto }; });
    const dura = Math.ceil(R.t1 - R.r0), son = R.sonidos.filter(s => s.t >= R.r0).map(s => ({ ...s, t: s.t - R.r0 }));
    const wav = tmpdir() + '/VIVA7-' + k + '.wav';   /* el .wav pesa 26 MB: va a la carpeta temporal; el .mp3 se queda en SAL */ mezcla(son, dura, wav);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-b:a', '128k', SAL + 'VIVA7-' + k + '.mp3']);
    const fin = Math.floor(R.fin - R.r0), rms = mide(wav), tc = R.choque != null ? R.choque - R.r0 : null;
    const media = (a, b) => { const x = rms.slice(Math.max(0, Math.floor(a)), Math.floor(b)).filter(v => v > -90); return x.length ? +(10 * Math.log10(x.reduce((q, v) => q + Math.pow(10, v / 10), 0) / x.length)).toFixed(1) : null; };
    console.log('== ' + k + ' (semilla ' + c.sem + ', ' + c.bot + ') · ' + dura + ' s · ' + son.length + ' sonidos · choque a ' + (tc != null ? tc.toFixed(1) : '—') + ' s · ' + (R.veredicto || '') + ' · crisis: ' + R.diario.filter(d => d.tipo === 'crisis').map(d => d.t + (d.bando + d.lado)).join(',')); 
    console.log('RMS por segundo (dB) 0-60 s: ' + rms.slice(0, 60).map(v => Math.round(v)).join(' '));
    console.log('RMS por segundo (dB) 60-' + dura + ' s: ' + rms.slice(60).map(v => Math.round(v)).join(' '));
    if (tc != null) console.log('marcha (' + Math.round(Math.max(12, tc - 24)) + '-' + Math.round(tc - 3) + ' s): ' + media(Math.max(12, tc - 24), tc - 3) + ' dB · choque (' + tc.toFixed(0) + '-' + (tc + 2).toFixed(0) + '): ' + media(tc, tc + 2) + ' dB · mínimo por segundo de 12 a ' + fin + ' s: ' + Math.min(...rms.slice(12, fin)).toFixed(0) + ' dB');
    else console.log('sin choque · mínimo por segundo de 12 a ' + fin + ' s: ' + Math.min(...rms.slice(12, fin)).toFixed(0) + ' dB · media 12-60: ' + media(12, 60));
    const sil = silencios(wav).split('\n').filter(l => /silence_(start|end)/.test(l)).map(l => l.replace(/^.*silence_/, ''));
    console.log('silencedetect -40 dB / 1 s: ' + (sil.length ? sil.join(' | ') : 'ninguno'));
    const cuenta = (rol, g) => son.filter(x => x.rol === rol && (!g || x.grupo === g)).length;
    console.log('notas: cama ' + cuenta('cama') + ' · peán ' + son.filter(x => x.rol === 'marcha' && x.grupo === 'canto').length + ' · aulós ' + cuenta('marcha', 'aulos') + ' · Argos ' + cuenta('enemigo') + ' · crisis ' + cuenta('crisis') + ' · jadeo ' + cuenta('jadeo') + ' + voces de cansancio ' + son.filter(x => /cansancio/.test(x.muestra)).length);
    await pg.close();
  }
} finally { await br.close(); srv.kill(); }
console.log(errores.length ? 'errores de consola: ' + errores.join(' · ') : 'sin errores de consola');
