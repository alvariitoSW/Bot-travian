/* AQVILA · OB-P1v10e · Prueba de la página publicada del muro (CA19 y CA20 de gobierno/specs/MURO.md).
   node gobierno/maquetas/muro/prueba-pagina.mjs [carpeta]
   - Monta la página con publica.mjs en la carpeta (por omisión, la del scratchpad o PAGINA_DIR).
   - La sirve en una RUTA HONDA (/a/b/c/d/), como el móvil la recibe del Artifact: lo que se salga de ahí da 404.
   - CA20: Pixel 5 en vertical; tiempo hasta window.__muro.listo (≤ 10 s), 0 <base href>, 0 errores de consola ni 404,
     y cada vídeo MUR-*.mp4 de la carpeta ofrecido en la botonera «Momentos» y respondiendo 200.
   - CA19: Pixel 5 en horizontal con ?fps=1; el contador sale, da una cifra y no tapa botones ni el rótulo.
   - VIVA-1 · CA5: 1 botón de silencio (🔊/🔇) que no tapa nada, en vertical y en horizontal; el sonido arranca al primer toque y el botón lo calla.
   - Captura: gobierno/capturas-tarea/MUR-11-pagina-v.jpg (Pixel 5 horizontal, escala del propio Pixel 5).
   Sale con código 1 si algo falla. */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, readdirSync, statSync, existsSync, rmSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url));
const { chromium, devices } = createRequire(RAIZ + 'x.js')('playwright');
const DIR = process.argv[2] || process.env.PAGINA_DIR || '/tmp/claude-0/s/358885421730/scratchpad/pagina-v9';
const HONDA = '/a/b/c/d/', PUERTO = +(process.env.PUERTO || 8541), URL0 = `http://127.0.0.1:${PUERTO}${HONDA}`;
const fallos = [], mal = m => { fallos.push(m); console.log('  FALLA ·', m); };

/* 1) montar la carpeta desde cero */
if (existsSync(DIR)) rmSync(DIR, { recursive: true });
console.log(execFileSync('node', [RAIZ + 'gobierno/maquetas/muro/publica.mjs', DIR], { encoding: 'utf8' }).trim());
const pesa = d => readdirSync(d, { withFileTypes: true }).reduce((s, e) => s + (e.isDirectory() ? pesa(join(d, e.name)) : statSync(join(d, e.name)).size), 0);
const MB = pesa(DIR) / 1048576;
const html = readFileSync(DIR + '/index.html', 'utf8'), bases = (html.match(/<base\s/gi) || []).length;
if (bases) mal(`index.html publicado tiene ${bases} <base href>`);
const mp4 = readdirSync(DIR + '/gobierno/capturas-tarea').filter(f => /^(VIVA|MUR)-.*\.mp4$/.test(f));

/* 2) servidor: solo responde bajo la ruta honda */
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream',
  '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.txt': 'text/plain; charset=utf-8', '.ktx2': 'image/ktx2' };
const srv = createServer((q, r) => {
  const ruta = decodeURIComponent(q.url.split('?')[0]);
  if (!ruta.startsWith(HONDA)) { r.writeHead(404); return r.end(); }
  let f = normalize(join(DIR, ruta.slice(HONDA.length)));
  if (!f.startsWith(DIR)) { r.writeHead(404); return r.end(); }
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TIPOS[extname(f)] || 'application/octet-stream', 'content-length': statSync(f).size });
  if (q.method === 'HEAD') return r.end();
  r.end(readFileSync(f));
}).listen(PUERTO, '127.0.0.1');
await new Promise(r => srv.once('listening', r));

const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function abre(dispositivo, consulta) {
  const ctx = await br.newContext({ ...devices[dispositivo] }), pg = await ctx.newPage(), errores = [];
  pg.on('console', m => { if (m.type() === 'error') errores.push('consola: ' + m.text()); });
  pg.on('pageerror', e => errores.push('página: ' + e.message));
  pg.on('requestfailed', q => errores.push('no baja: ' + q.url()));
  pg.on('response', s => { if (s.status() >= 400) errores.push(s.status() + ': ' + s.url()); });
  const t0 = Date.now();
  await pg.goto(URL0 + consulta);
  let listo = false;
  try { await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 30000, polling: 100 }); listo = true; } catch {}
  return { ctx, pg, errores, s: (Date.now() - t0) / 1000, listo };
}

/* VIVA-1 · CA5: un solo botón de silencio, que no tapa botones ni el rótulo, y sonido tras el primer toque (el contexto de audio en marcha) */
async function silencio(pg, nom) {
  const r = await pg.evaluate(() => {
    const L = document.querySelectorAll('#bSon'), b = L[0]; if (!b) return { n: 0 };
    const a = b.getBoundingClientRect(), tapa = [], cruza = e => { const q = e.getBoundingClientRect(); return q.width && q.height && a.left < q.right && q.left < a.right && a.top < q.bottom && q.top < a.bottom; };
    for (const e of document.querySelectorAll('button, .palanca, .obj, .rot, .marc, #fps')) if (e !== b && e.offsetParent !== null && cruza(e)) tapa.push(e.id || e.className || e.tagName);
    return { n: L.length, tapa, dentro: a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight, texto: b.textContent };
  });
  if (r.n !== 1) return mal(`(${nom}) hay ${r.n} botones de silencio (1)`);
  if (r.tapa.length) mal(`(${nom}) el botón de silencio tapa: ${r.tapa.join(', ')}`);
  if (!r.dentro) mal(`(${nom}) el botón de silencio se sale de la pantalla`);
  const c = await pg.$('canvas'), q = await c.boundingBox(); await pg.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2); await pg.waitForTimeout(1200);
  const son = await pg.evaluate(() => ({ estado: window.Sonido && window.Sonido.ctx && window.Sonido.ctx.state, activo: !!(window.Sonido && window.Sonido.activo) }));
  if (son.estado !== 'running') mal(`(${nom}) tras el primer toque el sonido no arranca (${son.estado})`);
  await pg.click('#bSon'); const mudo = await pg.evaluate(() => [window.Sonido.activo, document.getElementById('bSon').textContent]); await pg.click('#bSon');
  if (mudo[0] !== false || mudo[1] !== '🔇') mal(`(${nom}) el botón de silencio no calla (${mudo})`);
  console.log(`  silencio (${nom}): 1 botón «${r.texto}», no tapa nada · tras el toque: ${son.estado} · al pulsarlo: ${mudo[1]}`);
}
/* 3) CA20 · Pixel 5 vertical, ruta honda */
console.log(`CA20 · Pixel 5 vertical en ${URL0}`);
const v = await abre('Pixel 5', '');
if (!v.listo) mal('el muro no llegó a estar listo en 30 s'); else if (v.s > 10) mal(`tardó ${v.s.toFixed(1)} s (más de 10)`);
await v.pg.waitForTimeout(1500);
const ofrecidos = await v.pg.$$eval('#momentos a', as => as.map(a => ({ h: a.getAttribute('href'), t: a.textContent })).filter(a => /\.mp4$/.test(a.h)));
for (const f of mp4) if (!ofrecidos.some(a => a.h.endsWith('/' + f))) mal(`la botonera no ofrece ${f}`);
for (const a of ofrecidos) {
  const r = await fetch(new URL(a.h, URL0), { method: 'HEAD' });
  if (r.status !== 200) mal(`${a.h} responde ${r.status}`);
}
const fpsV = await v.pg.$('#fps');
if (fpsV) mal('sin ?fps=1 sale el contador');
await silencio(v.pg, 'vertical');
if (v.errores.length) for (const e of v.errores) mal(e);
console.log(`  listo en ${v.s.toFixed(1)} s · ${v.errores.length} errores · ${bases} <base> · vídeos: ${ofrecidos.map(a => a.t).join(' | ')}`);
await v.ctx.close();

/* 4) CA19 · Pixel 5 horizontal con ?fps=1 */
console.log('CA19 · Pixel 5 horizontal con ?fps=1');
const h = await abre('Pixel 5 landscape', '?fps=1');
if (!h.listo) mal('(horizontal) el muro no llegó a estar listo');
await h.pg.waitForTimeout(3000);
const m = await h.pg.evaluate(() => {
  const c = document.getElementById('fps'); if (!c) return null;
  const R = e => e.getBoundingClientRect(), a = R(c), tapa = [];
  const cruza = b => b.width && b.height && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  for (const e of document.querySelectorAll('button, #momentos a, .palanca, .obj, .rot, .marc')) if (e.offsetParent !== null && cruza(R(e))) tapa.push(e.id || e.className || e.tagName);
  return { cifra: c.firstChild.textContent, fps: window.__fps, alto: parseFloat(getComputedStyle(c.firstChild).fontSize), caja: [a.left, a.top, a.width, a.height].map(Math.round), tapa,
    dentro: a.left >= 0 && a.top >= 0 && a.right <= innerWidth && a.bottom <= innerHeight };
});
if (!m) mal('con ?fps=1 no sale el contador');
else {
  if (!/^\d+$/.test(m.cifra)) mal(`el contador no da cifra («${m.cifra}»)`);
  if (m.tapa.length) mal('el contador tapa: ' + m.tapa.join(', '));
  if (!m.dentro) mal('el contador se sale de la pantalla');
  if (m.alto < 20) mal(`el número es pequeño (${m.alto} px)`);
  console.log(`  contador: ${m.cifra} img/s (media ${m.fps && m.fps.toFixed(1)}) · número de ${m.alto} px · caja ${m.caja.join('×')}`);
}
await silencio(h.pg, 'horizontal');
if (h.errores.length) for (const e of h.errores) mal('(horizontal) ' + e);
await h.pg.screenshot({ path: RAIZ + 'gobierno/capturas-tarea/MUR-11-pagina-v.jpg', type: 'jpeg', quality: 82 });
await h.ctx.close(); await br.close(); srv.close();

console.log(`Carpeta: ${DIR} · ${MB.toFixed(1)} MB${MB > 60 ? ' (AVISO: más de 60 MB)' : ''}`);
console.log(fallos.length ? `NO APTO · ${fallos.length} fallos` : 'APTO · página publicada');
process.exit(fallos.length ? 1 : 0);
