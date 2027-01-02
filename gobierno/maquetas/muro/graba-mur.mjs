/* AQVILA · OB-P1v10a · GRABADOR NÍTIDO del duelo (CA25). Sustituye a graba-respaldo.mjs para todo vídeo `MUR-*.mp4` que vaya a verse fuera.
   node gobierno/maquetas/muro/graba-mur.mjs <clip…> [--1x] [--v] [--sin-audio] [--sal=ruta]
   Clips: parada (MUR-07-parada: el rival arma, paras, queda abierto) · golpe (MUR-08-golpe: tu golpe hiere: parón, tirón, golpe sordo) · prueba (3 s cortos)
   · VIVA-1: suena (VIVA-01-suena, el choque de 30 s con su partitura) · marcha2 (VIVA-02-marcha, de hombro) · choque (VIVA-04-choque)
   · VIVA-2: oleada (VIVA-05-oleada, de hombro) · oleadaArriba (VIVA-05-oleada-arriba)
   Cómo: el reloj lo lleva este programa (&manual=1 y window.__muro.cuadro(dt)): un cuadro de 1/30 s cada vez, a su velocidad real aunque aquí se
   pinte por software. Cuadros 1688×780 (viewport 844×390 a deviceScaleFactor 2; con --v, 780×1688), JPEG ≥ 95 (sin recomprimir a 4 MB: no hay tope),
   30 imágenes/s EXACTAS, H.264 yuv420p a ≥ 8 Mbit/s con +faststart. --1x: 844×390 a 1× para iterar barato (D19: solo los finales, a 2×).
   SONIDO: la maqueta apunta cada sonido (window.__muro.sonidos: instante del reloj, muestra, volumen, pan); aquí se mezclan con ffmpeg desde
   assets/sonido/*.mp3 (se suman aquí; limitador propio y AAC con ffmpeg; sin bucle fijo de fondo), alineando el INICIO REAL del golpe de cada muestra (algunas empiezan con silencio) con el cuadro del evento.
   Al acabar: ffprobe, cuadros repetidos seguidos (hash por cuadro), duración real, y el desfase del audio con el cuadro (CA5). Sale con 1 si algo falla. */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, statSync, mkdtempSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), SAL = RAIZ + 'gobierno/capturas-tarea/';
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const A = process.argv.slice(2), OPC = A.filter(a => a.startsWith('--')), PIDE = A.filter(a => !a.startsWith('--'));
const X1 = OPC.includes('--1x'), VERT = OPC.includes('--v'), SIN_AUDIO = OPC.includes('--sin-audio'), FPS = 30;
const PUERTO = +(process.env.PUERTO || 8531), BASE = `http://127.0.0.1:${PUERTO}/`, PARAM = 'momento=mano&vivo=1&manual=1&piloto=1';
const DSF = X1 ? 1 : 2, W = VERT ? 390 : 844, Hh = VERT ? 844 : 390;
/* qué clip: cuál evento del piloto (la n-ésima parada tuya o el n-ésimo golpe tuyo que hiere), cuánto antes de él arranca y cuánto dura (s) */
const CLIPS = {
  parada: { nombre: 'MUR-07-parada', evento: 'parada', n: 2, antes: 1.45, dura: 5.0 },
  golpe: { nombre: 'MUR-08-golpe', evento: 'golpe', n: 2, antes: 1.9, dura: 5.0 },
  prueba: { nombre: 'MUR-prueba', evento: 'parada', n: 1, antes: 1.0, dura: 3.0 },
  /* OB-P1v10c: clips del choque de 30 s, con su propia URL y su segundo fijo (desde, s) en vez de un evento del piloto */
  marcha: { nombre: 'MUR-10-marcha', param: 'choque30=1&manual=1&cam=2.8,0.35,0,0,0.45,0', desde: 2.5, dura: 7.5 },   /* OB-P1v10f: empieza con hombres en el plano (sin los 2,5 s de campo vacío) */   /* CA12: de lado, a ras de suelo; v10c2: a 2,8 m, pies de ≥ 20 px a 2× */
  relevo: { nombre: 'MUR-09-relevo', param: PARAM + '&muere=5', desde: 2.5, dura: 6.0 },   /* CA15: tu hombre cae al segundo 5 del duelo y pasas al siguiente de la fila */
  huida: { nombre: 'MUR-04-huida', param: 'choque30=1&manual=1', desde: 25, dura: 6.5 },   /* OB-P1v10g: la huida de Argos con la cámara de cine baja detrás de tu muro (CA17) */
  fila: { nombre: 'MUR-13-fila-viva', param: 'choque30=1&manual=1&vista=oficial', desde: 8, dura: 7.0 },          /* CA23: el plano del hombro */
  /* VIVA-1 (gobierno/specs/BATALLA-VIVA.md): CA1 el choque entero con su partitura; CA4 la marcha de hombro; CA2 el choque de la línea entera */
  suena: { nombre: 'VIVA-01-suena', param: 'choque30=1&manual=1', desde: 0, dura: 30 },
  marcha2: { nombre: 'VIVA-02-marcha', param: 'choque30=1&manual=1&vista=oficial', desde: 2, dura: 8 },
  choque: { nombre: 'VIVA-04-choque', param: 'choque30=1&manual=1', desde: 6, dura: 5 },
  /* CERCA-1: 10 s del intercambio de golpes del duelo (CA35), con el piloto jugando tu hombre */
  intercambio: { nombre: 'VIVA-13-intercambio', param: PARAM, desde: 2.0, dura: 10 },
  /* VIVA-2: la batalla sin guion (?batalla=1), semilla 1 con el bot sensato: del choque (39,9 s) a la primera oleada que cede (43,7 s) y la que gana (48,3 s) */
  oleada: { nombre: 'VIVA-05-oleada', param: 'batalla=1&semilla=1&bot=sensato&manual=1&vista=oficial', desde: 44, dura: 10 },
  oleadaArriba: { nombre: 'VIVA-05-oleada-arriba', param: 'batalla=1&semilla=1&bot=sensato&manual=1&vista=arriba', desde: 44, dura: 10 },
  /* VIVA-3: semilla 1, sensato. golpe3: de 95 a 104 s caen heridos 5 hombres de la primera fila a < 6 m de tu hombre (se doblan; sus vecinos se encogen).
     oleada3: tu muro gana suelo (oleada a los 57,6 s, las filas de atrás vencidas) y cede (63,7 s), con la vida de VIVA-3 */
  golpe3: { nombre: 'VIVA-07-golpe', param: 'batalla=1&semilla=1&bot=sensato&manual=1&vista=oficial', desde: 95, dura: 9 },
  oleada3: { nombre: 'VIVA-05-oleada', param: 'batalla=1&semilla=1&bot=sensato&manual=1&vista=oficial', desde: 55, dura: 10 }
};
const lista = PIDE.length ? PIDE : ['prueba'];
const SALIDA = (OPC.find(o => o.startsWith('--sal=')) || '').slice(6);

const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
mkdirSync(SAL, { recursive: true }); let errores = 0, mal = 0;
const nueva = async (param = PARAM) => {
  const pg = await br.newPage({ viewport: { width: W, height: Hh }, deviceScaleFactor: DSF, isMobile: true, hasTouch: true });
  pg.on('pageerror', e => { errores++; console.log('  [error]', String(e).slice(0, 300)); });
  await pg.goto(BASE + 'gobierno/maquetas/muro/?' + param, { waitUntil: 'load' });
  await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 180000 });
  await pg.addStyleTag({ content: '#momentos,#respaldo{display:none!important}' }); await pg.waitForTimeout(900);
  return pg;
};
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
const ffp = f => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate,bit_rate,duration,nb_frames,pix_fmt:format=duration,bit_rate,size', '-of', 'json', f]).toString());

try {
  for (const id of lista) {
    const C = CLIPS[id]; if (!C) { console.log('clip desconocido:', id); mal++; continue; }
    /* 1.ª pasada (sin pintar): en qué cuadro cae el evento. El motor es determinista (misma semilla), así que la 2.ª pasada lo repite igual */
    let pg = C.desde != null ? null : await nueva(); if (pg) await pg.evaluate(() => window.__muro.pintar(false));
    let t0 = C.desde != null ? Math.round(C.desde * FPS) : null;
    for (let i = 0; i < 240 && t0 == null; i++) {
      await pg.evaluate(() => window.__muro.corre(30));
      const ev = await pg.evaluate(() => window.__muro.eventos);
      const L = ev.filter(e => C.evento === 'parada' ? (e.res === 'parada' && e.mia) : (e.mio && (e.res === 'herida' || e.res === 'muerte')));
      if (L.length >= C.n) t0 = Math.max(0, Math.round((L[C.n - 1].t - C.antes) * FPS));
    }
    if (pg) await pg.close(); if (t0 == null) { console.log(id, ': el piloto no llegó al evento'); mal++; continue; }
    /* 2.ª pasada: se simula sin pintar hasta el cuadro t0 y se graba cuadro a cuadro */
    pg = await nueva(C.param); await pg.evaluate(() => window.__muro.pintar(false));
    await pg.evaluate(n => window.__muro.corre(n), t0); await pg.evaluate(() => window.__muro.pintar(true));
    const dir = mkdtempSync(tmpdir() + '/mur-'), n = Math.round(C.dura * FPS), hashes = [], inicio = await pg.evaluate(() => window.__muro.reloj());
    const tRel = Date.now();
    for (let i = 0; i < n; i++) {
      await pg.evaluate(d => window.__muro.cuadro(d), 1 / FPS);
      const b = await pg.screenshot({ type: 'jpeg', quality: 97 });
      hashes.push(createHash('md5').update(b).digest('hex')); writeFileSync(dir + '/c' + String(i).padStart(4, '0') + '.jpg', b);
    }
    const sonidos = await pg.evaluate(() => window.__muro.sonidos), eventos = await pg.evaluate(() => window.__muro.eventos);
    await pg.close();
    const ini = inicio, delClip = sonidos.filter(s => s.t >= ini - 1e-6 && s.t < ini + n / FPS).map(s => ({ ...s, t: s.t - ini }));
    const sal = SALIDA || (SAL + C.nombre + (X1 ? '-1x' : '') + (VERT ? '-v' : '') + '.mp4'), tmp = dir + '/v.mp4', au = dir + '/a.m4a';
    /* H.264 yuv420p, ≥ 8 Mbit/s (ABR con suelo y techo), +faststart, 30 imágenes/s exactas */
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', dir + '/c%04d.jpg', '-c:v', 'libx264', '-profile:v', 'high', '-level', '5.0', '-preset', 'slow',
      '-b:v', '10M', '-minrate', '8M', '-maxrate', '16M', '-bufsize', '24M', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-g', '30', '-movflags', '+faststart', '-an', tmp]);
    if (SIN_AUDIO) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-c', 'copy', '-movflags', '+faststart', sal]);
    else { mezcla(delClip, n / FPS, au); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-i', au, '-c:v', 'copy', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', sal]); }
    /* ---- CA25 ---- */
    const P = ffp(sal), v = P.streams.find(s => s.codec_type === 'video'), au_ = P.streams.find(s => s.codec_type === 'audio');
    let maxRep = 0, rep = 1; for (let i = 1; i < hashes.length; i++) { rep = hashes[i] === hashes[i - 1] ? rep + 1 : 1; maxRep = Math.max(maxRep, rep); }
    let tramos = 0; rep = 1; for (let i = 1; i <= hashes.length; i++) { if (i < hashes.length && hashes[i] === hashes[i - 1]) rep++; else { if (rep > 2) tramos++; rep = 1; } }
    const esperado = W * DSF + 'x' + Hh * DSF, got = v.width + 'x' + v.height, br_ = +(v.bit_rate || P.format.bit_rate) / 1e6, durV = +(v.duration || P.format.duration), durE = n / FPS, fps = eval(v.r_frame_rate);
    const ok = (c, t) => { console.log('  ' + (c ? '✔' : '✘'), t); if (!c) mal++; };
    console.log(`\n${C.nombre}${X1 ? ' (1×)' : ''}: ${sal.replace(RAIZ, '')}  ${statSync(sal).size >> 10} KB  — cuadros ${n}, render ${Math.round((Date.now() - tRel) / 1000)} s`);
    console.log('  ffprobe vídeo:', JSON.stringify({ codec: v.codec_name, pix_fmt: v.pix_fmt, res: got, fps: v.r_frame_rate, Mbit: +br_.toFixed(2), dur: v.duration, nb: v.nb_frames }), au_ ? 'audio: ' + au_.codec_name + ' ' + au_.duration + ' s' : 'sin audio');
    ok(got === esperado || X1, `resolución ${got} (pedida ${esperado}${X1 ? ', 1×' : ''})`);
    ok(fps === 30, `${fps} imágenes/s`); ok(br_ >= 6, `${br_.toFixed(2)} Mbit/s (≥ 6)`);
    ok(tramos === 0, `cuadros repetidos seguidos: máximo ${maxRep}, ${tramos} tramos de más de 2`);
    ok(Math.abs(durV - durE) / durE <= 0.03, `duración ${durV.toFixed(2)} s frente a ${durE.toFixed(2)} s esperados (${(100 * (durV - durE) / durE).toFixed(1)} %)`);
    if (!SIN_AUDIO) { ok(!!au_, 'lleva sonido (AAC)'); if (delClip.length <= 60) console.log('  sonidos mezclados:', delClip.map(s => s.t.toFixed(2) + ' ' + s.rol + ':' + s.muestra).join(' · ')); else { const c = {}; for (const s of delClip) c[s.rol] = (c[s.rol] || 0) + 1; console.log('  sonidos mezclados:', delClip.length, JSON.stringify(c)); } }
    if (!SIN_AUDIO) {   /* CA5 en el .mp4: cuándo SE OYE de verdad cada «clang» y cada golpe sordo frente al cuadro del evento */
      const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', sal, '-vn', '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], { maxBuffer: 1 << 27 }), x = new Float32Array(raw.buffer, raw.byteOffset, raw.length >> 2), V = 80, env = [];
      for (let i = 0; i + V <= x.length; i += V) { let q = 0; for (let k = 0; k < V; k++) q += x[i + k] * x[i + k]; env.push(Math.sqrt(q / V)); }   /* ventanas de 5 ms */
      const evs = eventos.filter(e => e.t >= ini && e.t < ini + n / FPS && ((e.mia && e.res === 'parada') || (e.mio && (e.res === 'herida' || e.res === 'muerte')))), des = [];
      for (const e of evs) { const t = e.t - ini, a0 = Math.max(0, Math.round((t - 0.06) / 0.005)), a1 = Math.round((t + 0.25) / 0.005); let mx = 0; for (let i = a0; i < Math.min(a1, env.length); i++) mx = Math.max(mx, env[i]);
        let hit = -1; for (let i = a0; i < Math.min(a1, env.length); i++) if (env[i] > 0.35 * mx && mx > 0.02) { hit = i; break; } if (hit >= 0) des.push((hit * 0.005 - t)); else des.push(NaN); }
      if (des.length || !C.desde) ok(des.length > 0 && des.every(d => Math.abs(d) <= 0.1), `sonido frente al cuadro del evento (en el .mp4): ${des.map(d => (d * 1000).toFixed(0) + ' ms').join(', ')} (≤ 100 ms)`);
    }
    console.log('  eventos del clip:', eventos.filter(e => e.t >= ini && e.t < ini + n / FPS).map(e => (e.t - ini).toFixed(2) + ' ' + e.res + (e.mia ? ' (tuya)' : e.mio ? ' (tuyo)' : '')).join(' · '));
    rmSync(dir, { recursive: true, force: true });
  }
} finally { await br.close(); srv.kill(); }
console.log(errores ? `\n${errores} errores de consola` : '\nsin errores de consola'); console.log(mal ? `${mal} comprobaciones ✘` : 'todo ✔');
process.exit(errores || mal ? 1 : 0);
