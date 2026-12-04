/* PN3·E1 Politeia: prueba de navegador de la ciudad 3D andable (js/politeia-ciudad.js). Uso: node test/politeia-ciudad.test.mjs [--capturas]
   Página mínima propia: motor de Politeia + abrir({ motor }). Comprueba la línea de arriba, andar al tocar, el mapa con 8 rótulos y el viaje por rótulo.
   Con --capturas deja gobierno/capturas-tarea/PN3-<n>.jpg. Sale con código 1 si algo falla. */
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, '..');
const SOLO = (process.argv.find(a => a.startsWith('--solo=')) || '').slice(7).split(',').filter(Boolean).map(Number), quiere = n => !SOLO.length || SOLO.includes(n);   // --solo=5,6: solo esas capturas
const CAP = process.argv.includes('--capturas'), DIR = path.join(RAIZ, 'gobierno/capturas-tarea'), T0 = Date.now();
const fallos = [], ok = (c, t) => { if (!c) fallos.push(t); console.log((c ? 'bien  ' : 'MAL   ') + t); };
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
const PAGINA = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>prueba ciudad</title><style>body{margin:0;background:#222}</style></head><body>
<script src="/js/politeia-motor-datos.js"></script><script src="/js/politeia-motor.js"></script>
<script type="module">import { abrir } from '/js/politeia-ciudad.js'; window.__ab = abrir; window.__M = POLITEIA_MOTOR.nueva({ semilla: 7 }); window.__o = abrir({ motor: window.__M });</script></body></html>`;
const srv = createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (u === '/__pc.html') { res.writeHead(200, { 'content-type': MIME['.html'] }); return res.end(PAGINA); }
  const f = path.join(RAIZ, u === '/' ? 'index.html' : u);
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('no'); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const URL0 = 'http://127.0.0.1:' + srv.address().port;
let chromium; try { chromium = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('MAL   no hay playwright: ' + e.message); process.exit(1); }
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
if (CAP) fs.mkdirSync(DIR, { recursive: true });
const errores = [];
const foto = async (p, n) => { if (CAP && quiere(parseInt(n))) await p.screenshot({ path: path.join(DIR, 'PN3-' + n + '.jpg'), type: 'jpeg', quality: 88 }); };
async function abrirPagina(w, h) {
  const ctx = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, serviceWorkers: 'block' });
  const p = await ctx.newPage();
  p.on('pageerror', e => errores.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errores.push('consola: ' + m.text()); });
  await p.goto(URL0 + '/__pc.html');
  await p.waitForFunction(() => window.__pciudad && window.__pciudad.listo, null, { timeout: 40000 });
  await p.evaluate(() => { window.__pciudad.dtMax = 0.6; });   // por software va a ~1 fps: se sube el tope para que el tiempo de juego avance
  await p.waitForTimeout(1500);
  return p;
}
const gob = p => p.evaluate(() => window.__pciudad.gobernante());
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const andar = async (p, x, z, ms = 5500) => { const [sx, sy] = await p.evaluate(([x, z]) => window.__pciudad.aPantalla(x, z), [x, z]); await p.touchscreen.tap(sx, sy); await p.waitForTimeout(ms); };
const esperar = (p, ms) => p.waitForTimeout(ms);
try {
  // ---------- vertical 390x844 ----------
  const p = SOLO.length ? null : await abrirPagina(390, 844);
  if (p) {
  ok(await p.evaluate(() => !!document.querySelector('#pc-ciudad canvas#pc-lienzo')), 'se abre #pc-ciudad con su canvas');
  const linea = (await p.locator('#pc-linea').innerText()).trim();
  const esperada = await p.evaluate(() => { const r = POLITEIA_MOTOR.resumen(window.__M); return r.estacion.charAt(0).toUpperCase() + r.estacion.slice(1) + ' · ' + Math.abs(r.anio) + ' a.C. · ' + r.gobernante + ', ' + r.edad + ' años'; });
  ok(linea === esperada && /Primavera.*594 a\.C\..*Solón/.test(linea), 'la línea de arriba dice estación, año y gobernante del motor: «' + linea + '»');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sin desplazamiento horizontal');
  ok(await p.locator('#pc-salir').isVisible(), 'botón «Salir» visible');
  const fps = await p.evaluate(() => window.__pciudad.fps); console.log('      fps (por software): ' + fps);
  await p.evaluate(() => window.__pciudad.ponEn('agora')); await esperar(p, 3000); await foto(p, '1-agora-pie');
  await p.evaluate(() => window.__pciudad.irA('agora')); await esperar(p, 800);

  // tocar el suelo (un punto del camino proyectado) mueve al gobernante
  const g0 = await gob(p);
  await andar(p, g0.x - 1.5, g0.z - 7, 3500);
  const g1 = await gob(p);
  ok(dist(g0, g1) > 2, 'tocar el suelo mueve al gobernante (' + dist(g0, g1).toFixed(1) + ' m)');

  // mapa con los 8 rótulos
  await p.evaluate(() => window.__pciudad.mapa(true)); await p.waitForFunction(() => document.querySelectorAll('.pc-rot.pc-btn').length === 8 && [...document.querySelectorAll('.pc-rot.pc-btn')].every(e => e.style.display === 'block' && e.style.visibility === 'visible'), null, { timeout: 30000 }).catch(() => {});
  const rots = await p.evaluate(() => [...document.querySelectorAll('.pc-rot.pc-btn')].filter(e => e.style.display === 'block' && e.style.visibility !== 'hidden').map(e => e.textContent.trim()));
  ok(rots.length === 8, 'el mapa enseña 8 rótulos: ' + rots.join(', '));
  for (const n of ['Ágora', 'Consejo', 'Asamblea', 'Casas nobles', 'Santuario', 'Tu casa', 'Puerto', 'Puerta']) ok(rots.includes(n), 'rótulo «' + n + '»');
  const dentro = await p.evaluate(() => { const f = [...document.querySelectorAll('.pc-rot.pc-btn')].filter(e => { const b = e.getBoundingClientRect(); return !(b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight); }); return f.map(e => e.textContent + ' ' + JSON.stringify(e.getBoundingClientRect())).join(' | ') || true; });
  if (dentro !== true) console.log('      fuera: ' + dentro);
  ok(dentro === true, 'los 8 rótulos caben en la pantalla');
  await foto(p, '2-mapa-pie');
  await p.locator('.pc-rot.pc-btn[data-id="puerto"]').click(); await esperar(p, 1500);
  const g2 = await gob(p), lug = await p.evaluate(() => window.__pciudad.lugares.puerto);
  ok(dist(g2, lug) < 6 && !(await p.evaluate(() => document.querySelector('.pc-rot.pc-btn').style.display === 'block')), 'tocar el rótulo «Puerto» lleva allí y cierra el mapa (' + dist(g2, lug).toFixed(1) + ' m)');
  await p.evaluate(() => window.__pciudad.ponEn('puerto')); await esperar(p, 3000); await foto(p, '3-puerto-pie');

  // invierno: la luz cambia y los barcos se varan; con seisactia en pie no hay piedras de deuda
  const inv = await p.evaluate(() => { const M = JSON.parse(JSON.stringify(window.__M)); M.estacion = 'invierno'; M.leyes.seisactia = 'en_pie'; window.__o.aplicarMotor(M); return document.querySelector('#pc-linea').textContent; });
  ok(/^Invierno/.test(inv), 'aplicarMotor en invierno cambia la línea: «' + inv + '»');
  await p.close(); }

  // ---------- horizontal 844x390 ----------
  const q = await abrirPagina(844, 390);
  await q.evaluate(() => window.__pciudad.ponEn('santuario')); await esperar(q, 3000); await foto(q, '4-santuario-tumbado');
  await q.evaluate(() => window.__pciudad.ponEn('asamblea')); await esperar(q, 3000); await foto(q, '5-asamblea-tumbado');
  await q.evaluate(() => { window.__pciudad.ponEn('playa'); const M = JSON.parse(JSON.stringify(window.__M)); M.estacion = 'invierno'; window.__o.aplicarMotor(M); }); await esperar(q, 3000); await foto(q, '6-invierno-tumbado');
  await q.evaluate(() => window.__pciudad.irA('asamblea')); await esperar(q, 500);
  const gq = await gob(q); ok(dist(gq, await q.evaluate(() => window.__pciudad.lugares.asamblea)) < 11, 'en horizontal también se llega a la asamblea');
  const h = await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth); ok(h, 'horizontal: sin desplazamiento');
  if (SOLO.length) { await br.close(); srv.close(); console.log(fallos.length ? 'MAL' : 'solo=' + SOLO + ': capturas hechas'); process.exit(fallos.length ? 1 : 0); }
  await q.evaluate(() => window.__pciudad.mapa(true)); await q.waitForFunction(() => [...document.querySelectorAll('.pc-rot.pc-btn')].every(e => e.style.display === 'block' && e.style.visibility === 'visible'), null, { timeout: 30000 }).catch(() => {});
  const fuera = await q.evaluate(() => [...document.querySelectorAll('.pc-rot.pc-btn')].filter(e => { const b = e.getBoundingClientRect(); return !(b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight); }).map(e => e.textContent + ' ' + Math.round(e.getBoundingClientRect().top) + '..' + Math.round(e.getBoundingClientRect().bottom)).join(' | '));
  ok(!fuera, 'horizontal: los 8 rótulos caben' + (fuera ? ' (fuera: ' + fuera + ')' : ''));
  // cerrar libera todo
  await q.evaluate(() => window.__pciudad.mapa(false));
  await q.locator('#pc-salir').click(); await esperar(q, 300);
  ok(await q.evaluate(() => !document.querySelector('#pc-ciudad') && !window.__pciudad), 'Salir quita el contenedor y limpia __pciudad');
  await q.close();

  const mal = errores.filter(x => !/Failed to load resource|favicon/i.test(x));
  ok(mal.length === 0, 'sin errores de consola ni pageerror (' + mal.slice(0, 3).join(' / ') + ')');
} catch (err) { ok(false, 'la prueba se rompió: ' + (err && err.stack || err)); }
await br.close(); srv.close();
const seg = ((Date.now() - T0) / 1000).toFixed(1);
console.log(fallos.length ? '\n' + fallos.length + ' MAL en ' + seg + ' s' : '\npoliteia-ciudad: todo bien en ' + seg + ' s');
process.exit(fallos.length ? 1 : 0);
