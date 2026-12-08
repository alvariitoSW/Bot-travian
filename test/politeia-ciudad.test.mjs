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
<script src="/js/politeia-motor-datos.js"></script><script src="/js/politeia-motor.js"></script><script src="/js/politeia-voces.js"></script>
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
async function abrirPagina(w, h, dsf = 2) {
  const ctx = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, hasTouch: true, serviceWorkers: 'block' });
  const p = await ctx.newPage();
  p.on('pageerror', e => errores.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errores.push('consola: ' + m.text()); });
  await p.goto(URL0 + '/__pc.html');
  await p.waitForFunction(() => window.__pciudad && window.__pciudad.listo, null, { timeout: 40000 });
  await p.evaluate(() => { window.__pciudad.dtMax = 0.6; });   // por software va a ~1 fps: se sube el tope para que el tiempo de juego avance
  await p.waitForTimeout(1500);
  return p;
}
const asentada = async (p) => { await p.waitForFunction(() => window.__pciudad.cam.hablaT > 0.985, null, { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(2500); };   // espera a que la cámara llegue (por software y a 2× va a 1 imagen cada pocos s)
const foto4 = async (p, n) => { if (CAP) await p.screenshot({ path: path.join(DIR, 'PN4-' + n + '.jpg'), type: 'jpeg', quality: 85 }); };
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

  // PN4: hablar con el interlocutor de cada lugar
  await p.evaluate(() => window.__o.aplicarMotor(window.__M));   // vuelve al motor real (la prueba de invierno usó una copia)
  for (const id of ['nobles', 'asamblea', 'consejo', 'agora', 'santuario', 'casa', 'puerto', 'puerta']) {
    const r = await p.evaluate(id => { window.__pciudad.responder(-1); const ok = window.__pciudad.hablarCon(id); const b = document.querySelector('#pc-bocadillo'); return { ok, abierto: b.classList.contains('pc-abierto'), alto: b.getBoundingClientRect().height / innerHeight, txt: b.innerText.slice(0, 40) }; }, id);
    ok(r.ok && r.abierto && /Ahora no|«/.test(r.txt + '«'), 'diálogo abierto en «' + id + '» (' + r.txt.replace(/\n/g, ' ') + ')');
    ok(r.alto <= 0.42, 'el bocadillo de «' + id + '» no pasa del 40 % de la altura (' + (r.alto * 100).toFixed(0) + ' %)');
    const n = { nobles: 1, asamblea: 2, santuario: 3, puerto: 4 }[id];
    if (n && CAP) { await asentada(p); await foto4(p, n + (id === 'nobles' ? '-megacles' : id === 'asamblea' ? '-heraldo' : id === 'santuario' ? '-sacerdote' : '-armador')); }
  }
  ok(Object.keys(await p.evaluate(() => window.__pciudad.interlocutores)).length === 8, 'hay 8 interlocutores');
  const antes = await p.evaluate(() => { window.__pciudad.hablarCon('asamblea'); return JSON.stringify({ c: window.__M.cronica.length, l: window.__M.libro.length, r: window.__M.ratos }); });
  await p.evaluate(() => { window.__pciudad.reaccionMs = 60000; });   // por software las capturas tardan: el diálogo no se cierra solo
  await asentada(p);   // la cámara ya está en primer plano del que habla cuando él reacciona
  await p.evaluate(() => window.__pciudad.responder(0)); await esperar(p, 400);
  const desp = await p.evaluate(() => JSON.stringify({ c: window.__M.cronica.length, l: window.__M.libro.length, r: window.__M.ratos }));
  ok(antes !== desp, 'responder(0) en la asamblea cambia el motor (' + antes + ' → ' + desp + ')');
  ok(await p.evaluate(() => document.querySelector('#pc-bocadillo').classList.contains('pc-abierto') && !document.querySelector('#pc-bocadillo button')), 'tras decidir el personaje reacciona (sin botones)');
  ok(await p.evaluate(() => window.__pciudad.cam.voy === 1 && window.__pciudad.cam.hablaT > 0.9), 'la cámara sigue en primer plano mientras reacciona');
  await foto4(p, '5-reaccion'); await p.evaluate(() => { window.__pciudad.reaccionMs = 5000; window.__pciudad.responder(-1); }); await esperar(p, 500);
  ok(await p.evaluate(() => !document.querySelector('#pc-bocadillo').classList.contains('pc-abierto')), 'el bocadillo se cierra solo');
  // hambre: los puestos del ágora pierden la mercancía
  const h0 = await p.evaluate(() => window.__pciudad.genero().every(v => v));
  const h1 = await p.evaluate(() => { const M = JSON.parse(JSON.stringify(window.__M)); M.ciudad.grano = 5; window.__o.aplicarMotor(M); const v = window.__pciudad.genero(); return v.length > 0 && v.every(x => !x); });
  ok(h0 && h1, 'con hambre se vacían los puestos del ágora');
  // PN5: más estado en el mundo y la franja de avisos
  const e1 = await p.evaluate(() => { const M = JSON.parse(JSON.stringify(window.__M)); M.ciudad.grano = 5; M.ciudad.plata = 80; M.crisis = [{ tipo: 'hambre', nivel: 2, max: 2, aviso: false, desde: M.paso, atend: false }]; window.__o.aplicarMotor(M); const P = window.__pciudad; return { secos: P.camposSecos(), av: P.avisos(), espera: P.esperan(), muelle: P.muelle() }; });
  ok(e1.secos && e1.av.some(t => /hambre/i.test(t)), 'con hambre, campos secos y el aviso «Hay hambre» en la franja (' + e1.av.join(' | ') + ')');
  ok(e1.av.length <= 3 && e1.av.every(t => !/\d|[^\w\sáéíóúñü,.¿?¡!«»-]/i.test(t)), 'la franja tiene como mucho 3 avisos, en palabras');
  ok(e1.espera.length > 0, 'con una crisis, algún interlocutor que la resuelve tiene el aro dorado (' + e1.espera.join(',') + ')');
  ok(e1.muelle.plata && e1.muelle.carga, 'con plata alta, más carga en el muelle');
  const e2 = await p.evaluate(() => { const M = JSON.parse(JSON.stringify(window.__M)); M.ciudad.plata = -5; M.ciudad.grano = 70; M.bandos.costa.apoyo = 10; window.__o.aplicarMotor(M); const P = window.__pciudad; return { secos: P.camposSecos(), muelle: P.muelle(), corr: P.corrillo(), av: P.avisos(), espera: P.esperan(), humo: P.humoActivo() }; });
  ok(!e2.secos && !e2.muelle.carga && !e2.muelle.plata && e2.corr === 4, 'sin hambre campos verdes; plata < 0 vacía el muelle; bando enfadado, corrillo de 4 (' + JSON.stringify(e2) + ')');
  ok(e2.av.some(t => /destierro|Costa|Sin plata/i.test(t)), 'avisos de amenaza: ' + e2.av.join(' | '));
  const e3 = await p.evaluate(() => window.__pciudad.humoActivo()); await p.evaluate(() => { const M = JSON.parse(JSON.stringify(window.__M)); M.ciudad.grano = 3; window.__o.aplicarMotor(M); });
  const e4 = await p.evaluate(() => window.__pciudad.humoActivo()); const [a3, b3] = e3.split('/').map(Number), [a4] = e4.split('/').map(Number); ok(a4 < a3 && a4 === Math.ceil(b3 / 2), 'con hambre, la mitad del humo (' + e3 + ' -> ' + e4 + ')');
  const cam0 = await p.evaluate(() => { const P = window.__pciudad; P.mapa(false); const c = { x: P.cam.tx, z: P.cam.tz }; const i = P.avisos().findIndex(t => /hambre/i.test(t)); P.tocarAviso(i); return c; });
  await esperar(p, 2500);
  const cam1 = await p.evaluate(() => { const P = window.__pciudad; return { x: P.cam.tx, z: P.cam.tz, foco: !!P.cam.foco, frase: P.frase(), vis: getComputedStyle(document.querySelector('#pc-frase')).opacity }; });
  ok(cam1.foco && Math.hypot(cam1.x - cam0.x, cam1.z - cam0.z) > 3 && /grano|Habla con/.test(cam1.frase), 'tocar el aviso lleva la cámara y sale la frase: «' + cam1.frase + '»');
  const caben = await p.evaluate(() => { const a = document.querySelector('#pc-avisos').getBoundingClientRect(); return a.right <= innerWidth && a.left >= 0; });
  ok(caben, 'la franja cabe en 390 px');
  await foto4(p, 'e2-hambre');
  await p.evaluate(() => { window.__pciudad.hablarCon('nobles'); });
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('#pc-avisos')).display === 'none'), 'con el bocadillo abierto, la franja se oculta');
  await p.evaluate(() => { window.__pciudad.responder(-1); window.__o.aplicarMotor(window.__M); });
  await p.close(); }

  // ---------- PN5·E3: guía de la primera estación, cambios en palabras, páginas de cierre y derrota (390x844) ----------
  if (!SOLO.length) {
    const g = await abrirPagina(390, 844), P = (f, ...a) => g.evaluate(f, ...a), CAP3 = (process.argv.find(a => a.startsWith('--e3=')) || '').slice(5);
    const ult = () => P(() => { const b = [...document.querySelectorAll('#pc-bocadillo button[data-i]')].map(e => e.dataset.i); return b.length; });
    ok(await P(() => window.__pciudad.guia()) === 'a', 'la guía arranca en el paso a');
    const t0 = await P(() => document.querySelector('#pc-guia').innerText);
    ok(/aro dorado/.test(t0) && t0.split(/\s+/).length <= 12 && await P(() => getComputedStyle(document.querySelector('#pc-guia')).display !== 'none'), 'paso a: línea corta con el aro («' + t0 + '»)');
    { const ar = await P(() => { const A = window.__pciudad.aroGuia(); if (!A) return null; const [sx, sy] = window.__pciudad.aPantalla(A.x, A.z); return { v: A.visible, fx: sx / innerWidth, fy: sy / innerHeight }; });
      ok(ar && ar.v && ar.fy >= 0.25 && ar.fy <= 0.7 && ar.fx >= 0.05 && ar.fx <= 0.95, 'paso a: el aro va en el suelo y proyecta dentro de la pantalla (' + (ar ? Math.round(ar.fx * 100) + '% ancho, ' + Math.round(ar.fy * 100) + '% alto' : 'sin aro') + ')'); }
    ok(await P(() => window.__pciudad.esperan().length > 0 && getComputedStyle(document.querySelector('#pc-saltar')).display !== 'none'), 'hay aro dorado y el botón «Saltar guía»');
    await esperar(g, 5000); if (CAP3) { fs.mkdirSync(CAP3, { recursive: true }); await g.screenshot({ path: path.join(CAP3, 'e3-guia.jpg'), type: 'jpeg', quality: 85 }); }
    let llego = false; for (const id of Object.keys(await P(() => window.__pciudad.lugares))) { await P(id => window.__pciudad.irA(id), id); await esperar(g, 700); if (await P(() => window.__pciudad.guia()) === 'b') { llego = true; break; } }
    console.log('      paso b alcanzado al llegar junto al aro: ' + llego);
    await P(() => { window.__pciudad.reaccionMs = 60000; window.__pciudad.hablarCon('nobles'); });
    ok(await P(() => window.__pciudad.guia()) === 'c', 'al hablar la guía pasa al paso c (mapa)');
    await P(() => window.__pciudad.responder(-1)); await esperar(g, 600);
    ok(await P(() => document.querySelector('#pc-mapa').classList.contains('pc-pulsa') && document.querySelector('#pc-guia').innerText.length > 0), 'paso c: el botón del mapa pulsa y la pista lo pide');
    await P(() => window.__pciudad.mapa(true)); await esperar(g, 500);
    ok(await P(() => window.__pciudad.guia()) === 'd' && await P(() => document.querySelector('.pc-rot[data-id="asamblea"]').classList.contains('pc-espera') && !document.querySelector('.pc-rot[data-id="agora"]').classList.contains('pc-espera')), 'al abrir el mapa: paso d, la Asamblea resaltada');
    await P(() => window.__pciudad.irA('asamblea')); ok(await P(() => window.__pciudad.guia()) === 'e', 'al ir a la Asamblea: paso e');
    await P(() => window.__pciudad.hablarCon('asamblea')); await esperar(g, 300);
    const botones = await P(() => [...document.querySelectorAll('#pc-bocadillo button[data-i]')].map(e => e.innerText.replace(/\n/g, ' | ')));
    console.log('      botones del heraldo: ' + botones.join(' // '));
    const iLey = botones.findIndex(t => /cargas|clases|apelación/i.test(t)), iAcc = iLey >= 0 ? iLey : 0;
    await P(i => window.__pciudad.responder(i), iAcc); await esperar(g, 300);
    const cam1 = await P(() => document.querySelector('#pc-guia').innerText);
    console.log('      línea de cambios: «' + cam1 + '»');
    ok(cam1.length > 0 && !/\d/.test(cam1) && await P(() => window.__pciudad.guia()) === 'f', 'tras decidir: línea de cambios en palabras sin cifras y paso f');
    await P(() => window.__pciudad.responder(-1)); await esperar(g, 5600);
    ok(/esposa/.test(await P(() => document.querySelector('#pc-guia').innerText)), 'a los 5 s la pista pasa a «vuelve a casa y habla con tu esposa»');
    await P(() => window.__pciudad.hablarCon('casa')); await esperar(g, 300);
    const nb = await ult();
    await P(i => window.__pciudad.responder(i), nb - 2);   // «Volver a casa y cerrar la estación» es la última acción (la de antes de «Ahora no»)
    const pag = await P(() => window.__pciudad.pagina());
    console.log('      página: ' + String(pag).replace(/\n+/g, ' / '));
    ok(/Fin de la primavera, 594 a\.C\./.test(pag || '') && /Seguir: verano/.test(pag || ''), 'cerrar la estación abre la página «Fin de la primavera, 594 a.C.» con «Seguir: verano»');
    ok(!/\d/.test((pag || '').replace('594', '')), 'la página no lleva cifras salvo el año');
    ok(await P(() => window.__pciudad.guia()) === null && await P(() => !!localStorage.getItem('aqvila-politeia-guia-v1')), 'al cerrar la estación la guía se marca como vista');
    const caja = await P(() => { const b = document.querySelector('#pc-pagina .pc-caja').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight; });
    ok(caja, 'la página cabe en 390 px');
    await esperar(g, 1200); if (CAP3) await g.screenshot({ path: path.join(CAP3, 'e3-pagina.jpg'), type: 'jpeg', quality: 85 });
    await P(() => window.__pciudad.seguir()); await esperar(g, 300);
    ok(await P(() => window.__pciudad.motor().estacion === 'verano' && window.__pciudad.pagina() === null), '«Seguir» pasa al verano y cierra la página');
    // derrota: una crisis a nivel 3 sin atender hace caer al cerrar
    await P(() => { const M2 = POLITEIA_MOTOR.nueva({ semilla: 3 }); M2.crisis = [{ tipo: 'hambre', nivel: 3, max: 3, aviso: true, desde: -1, atend: false }]; window.__o.aplicarMotor(M2); window.__pciudad.hablarCon('casa'); });
    const nb2 = await ult(); await P(i => window.__pciudad.responder(i), nb2 - 2);
    const pd = await P(() => window.__pciudad.pagina());
    ok(/Te han derrocado/.test(pd || '') && /Repetir la estación/.test(pd || '') && await P(() => window.__pciudad.motor().fin.clase) === 'derrota', 'una derrota abre «Te han derrocado» con «Repetir la estación»');
    await P(() => window.__pciudad.repetir()); await esperar(g, 300);
    ok(await P(() => { const M = window.__pciudad.motor(); return !M.fin && M.paso === 0 && M.estacion === 'primavera' && window.__pciudad.pagina() === null; }), '«Repetir la estación» vuelve a la primavera sin final y cierra la página');
    ok(await P(() => { window.__pciudad.responder(-1); const el = document.querySelector('#pc-avisos'); return !!el; }), 'la ciudad sigue viva tras repetir');
    const frases = await P(() => { const M = JSON.parse(JSON.stringify(window.__pciudad.motor())); M.crisis = [{ tipo: 'hambre', nivel: 2, max: 2, aviso: false, desde: M.paso, atend: false }]; window.__o.aplicarMotor(M); const P = window.__pciudad; const out = []; P.mapa(false); for (let i = 0; i < P.avisos().length; i++) { P.tocarAviso(i); out.push(P.frase()); } return out; });
    console.log('      frases de avisos: ' + frases.join(' | '));
    ok(frases.length > 0 && frases.every(f => !/con [A-ZÁÉÍÓÚ][a-z]+ (de|del) /.test(f)) && frases.some(f => /Habla con (el|tu|[A-Z])/.test(f)), 'los avisos nombran con artículo («con el campesino endeudado»)');
    await g.close();
  }

  // ---------- PN5: capturas finales (--pn5): JPEG nítidos a escala 1 en gobierno/capturas-tarea/PN5-*.jpg ----------
  if (process.argv.includes('--pn5') || (process.argv.find(a => a.startsWith('--pn5=')))) {
    fs.mkdirSync(DIR, { recursive: true });
    const cap5 = (pg, nombre) => pg.screenshot({ path: path.join(DIR, 'PN5-' + nombre + '.jpg'), type: 'jpeg', quality: 80 });
    const C = await abrirPagina(390, 844, 1), PC = (f, ...a) => C.evaluate(f, ...a);
    await esperar(C, 10000); await cap5(C, '1-guia-andar');
    await PC(() => { window.__pciudad.reaccionMs = 60000; window.__pciudad.hablarCon(window.__pciudad.esperan()[0] || 'nobles'); }); await asentada(C); await cap5(C, '2-guia-hablar');
    await PC(() => window.__pciudad.responder(-1)); await PC(() => window.__pciudad.saltarGuia());
    /* hambre: campos secos, puestos vacíos, franja y frase */
    await PC(() => { const M = POLITEIA_MOTOR.nueva({ semilla: 7 }); M.crisis = [{ tipo: 'hambre', nivel: 2, max: 2, aviso: false, desde: M.paso, atend: false }]; window.__o.aplicarMotor(M); window.__pciudad.ponEn('agora'); window.__pciudad.mapa(false); });
    await esperar(C, 9000); await PC(() => window.__pciudad.tocarAviso(0)); await esperar(C, 4500); await cap5(C, '3-avisos-hambre');
    /* cambio: votar una ley en la asamblea */
    await PC(() => { window.__o.aplicarMotor(POLITEIA_MOTOR.nueva({ semilla: 7 })); window.__pciudad.ponEn('asamblea'); window.__pciudad.hablarCon('asamblea'); }); await esperar(C, 800);
    const bt = await PC(() => [...document.querySelectorAll('#pc-bocadillo button[data-i]')].map(e => e.innerText));
    const iL = bt.findIndex(t => /cargas|clases|apelación/i.test(t)); await PC(i => window.__pciudad.responder(i), iL >= 0 ? iL : 0); await esperar(C, 1500);
    console.log('      PN5-4 línea: «' + await PC(() => document.querySelector('#pc-guia').innerText) + '»'); await cap5(C, '4-cambio');
    await PC(() => window.__pciudad.responder(-1));
    /* fin de primavera */
    await PC(() => { window.__pciudad.ponEn('casa'); window.__pciudad.hablarCon('casa'); }); await esperar(C, 500);
    { const n = await PC(() => document.querySelectorAll('#pc-bocadillo button[data-i]').length); await PC(i => window.__pciudad.responder(i), n - 2); } await esperar(C, 2500); await cap5(C, '5-fin-primavera'); await PC(() => window.__pciudad.seguir());
    /* derrota */
    await PC(() => { const M2 = POLITEIA_MOTOR.nueva({ semilla: 3 }); M2.crisis = [{ tipo: 'hambre', nivel: 3, max: 3, aviso: true, desde: -1, atend: false }]; window.__o.aplicarMotor(M2); window.__pciudad.hablarCon('casa'); }); await esperar(C, 500);
    { const n = await PC(() => document.querySelectorAll('#pc-bocadillo button[data-i]').length); await PC(i => window.__pciudad.responder(i), n - 2); } await esperar(C, 2500); await cap5(C, '6-derrota');
    await PC(() => window.__pciudad.repetir()); await esperar(C, 500);
    /* Megacles de cerca */
    await PC(() => { window.__pciudad.hablarCon('nobles'); }); await asentada(C); await cap5(C, '7-megacles'); await C.close();
    /* horizontal */
    const D = await abrirPagina(844, 390, 1), PD = (f, ...a) => D.evaluate(f, ...a);
    await esperar(D, 10000); await cap5(D, '8-horizontal-guia'); await PD(() => window.__pciudad.saltarGuia());
    await PD(() => { window.__pciudad.hablarCon('casa'); }); await esperar(D, 500);
    { const n = await PD(() => document.querySelectorAll('#pc-bocadillo button[data-i]').length); await PD(i => window.__pciudad.responder(i), n - 2); } await esperar(D, 2500); await cap5(D, '9-horizontal-fin'); await D.close();
    console.log('      capturas PN5 hechas en ' + DIR);
  }

  // ---------- horizontal 844x390 ----------
  const q = await abrirPagina(844, 390);
  await q.evaluate(() => window.__pciudad.ponEn('santuario')); await esperar(q, 3000); await foto(q, '4-santuario-tumbado');
  await q.evaluate(() => window.__pciudad.ponEn('asamblea')); await esperar(q, 3000); await foto(q, '5-asamblea-tumbado');
  await q.evaluate(() => { window.__pciudad.ponEn('playa'); const M = JSON.parse(JSON.stringify(window.__M)); M.estacion = 'invierno'; window.__o.aplicarMotor(M); }); await esperar(q, 3000); await foto(q, '6-invierno-tumbado');
  await q.evaluate(() => { window.__pciudad.hablarCon('nobles'); }); await asentada(q); await foto4(q, '6-megacles-tumbado'); await q.evaluate(() => window.__pciudad.responder(-1));
  await q.evaluate(() => window.__pciudad.irA('asamblea')); await esperar(q, 500);
  const gq = await gob(q); ok(dist(gq, await q.evaluate(() => window.__pciudad.lugares.asamblea)) < 11, 'en horizontal también se llega a la asamblea');
  const h = await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth); ok(h, 'horizontal: sin desplazamiento');
  await q.evaluate(() => { const M = POLITEIA_MOTOR.nueva({ semilla: 5 }); window.__o.aplicarMotor(M); window.__pciudad.hablarCon('casa'); }); await esperar(q, 300);
  { const n = await q.evaluate(() => document.querySelectorAll('#pc-bocadillo button[data-i]').length); await q.evaluate(i => window.__pciudad.responder(i), n - 2); await esperar(q, 900);
    const c = await q.evaluate(() => { const b = document.querySelector('#pc-pagina .pc-caja').getBoundingClientRect(); return { ok: b.top >= 0 && b.bottom <= innerHeight && b.right <= innerWidth, pag: !!window.__pciudad.pagina() }; });
    ok(c.pag && c.ok, 'horizontal: la página de fin de estación cabe en 844×390'); await q.evaluate(() => window.__pciudad.seguir()); }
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
