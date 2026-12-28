/* PN3·E1 Politeia: prueba de navegador de la ciudad 3D andable (js/politeia-ciudad.js). Uso: node test/politeia-ciudad.test.mjs [--capturas]
   Página mínima propia: motor de Politeia + abrir({ motor }). Comprueba la línea de arriba, andar al tocar, el mapa con 8 rótulos y el viaje por rótulo.
   Con --capturas deja gobierno/capturas-tarea/PN3-<n>.jpg; con --pn7, POL-03…07 y las PN7b-1…5 del recorrido real (solo esas: --solo=7 --pn7). Sale con código 1 si algo falla. */
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, '..');
const VIEJAS = process.argv.includes('--capturas-viejas'), SOLO_F = process.argv.includes('--pn7f');   // PN7f: las capturas PN7b/PN7c/POL (2×) solo se rehacen a propósito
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
  const f = path.join(RAIZ, u === '/' ? 'juegos.html' : u);
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('no'); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const URL0 = 'http://127.0.0.1:' + srv.address().port;
let chromium; try { chromium = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('MAL   no hay playwright: ' + e.message); process.exit(1); }
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
if (CAP) fs.mkdirSync(DIR, { recursive: true });
const errores = [], PN9 = process.argv.includes('--pn9');   // PN9: solo el tramo del salto de años, la edad y el mapa tumbado (≈ 4 min)
const foto = async (p, n) => { if (CAP && quiere(parseInt(n))) await p.screenshot({ path: path.join(DIR, 'PN3-' + n + '.jpg'), type: 'jpeg', quality: 88 }); };
async function abrirPagina(w, h, dsf = 2, conIntro = false) {
  const ctx = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, hasTouch: true, serviceWorkers: 'block' });
  const p = await ctx.newPage();
  p.on('pageerror', e => errores.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errores.push('consola: ' + m.text()); });
  await p.goto(URL0 + '/__pc.html');
  await p.waitForFunction(() => window.__pciudad && window.__pciudad.listo, null, { timeout: 40000 });
  await p.evaluate(() => { window.__pciudad.dtMax = 0.6; });   // por software va a ~1 fps: se sube el tope para que el tiempo de juego avance
  if (!conIntro) await p.evaluate(() => window.__pciudad.saltarIntro());   // PN7: la presentación de Solón se prueba aparte
  await p.waitForTimeout(1500);
  return p;
}
const asentada = async (p) => { await p.waitForFunction(() => window.__pciudad.cam.hablaT > 0.985, null, { timeout: 60000 }).catch(() => {}); await p.waitForTimeout(2500); };   // espera a que la cámara llegue (por software y a 2× va a 1 imagen cada pocos s)
const foto4 = async (p, n) => { if (CAP) await p.screenshot({ path: path.join(DIR, 'PN4-' + n + '.jpg'), type: 'jpeg', quality: 85 }); };
const gob = p => p.evaluate(() => window.__pciudad.gobernante());
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const andar = async (p, x, z, ms = 5500) => { const [sx, sy] = await p.evaluate(([x, z]) => window.__pciudad.aPantalla(x, z), [x, z]); await p.touchscreen.tap(sx, sy); await p.waitForTimeout(ms); };
const esperar = (p, ms) => p.waitForTimeout(ms);
/* ---------- PN9: salto corto (S590) y largo (E15) en la ciudad, edad visible (CA29) y mapa tumbado sin rótulos bajo la línea (CA32) ----------
   Capturas (siempre, 2×, JPEG 90): POL-16-salto-corto.jpg, POL-16-salto-561.jpg, POL-30-mapa-tumbado.jpg */
async function tramoPN9() {
  fs.mkdirSync(DIR, { recursive: true });
  const cap = (p, nom) => p.screenshot({ path: path.join(DIR, nom), type: 'jpeg', quality: 90 });
  /* sigue la escena hasta que acaba; para en el segundo «alto» (si se da), hace la captura y la suelta */
  async function seguirSalto(p, alto, nom) {
    const o = { maxLineas: 0, titulos: new Set(), lineas: new Set(), vistas: 0, nuevas: 0, crecidas: 0, muestras: 0 };
    if (alto != null) await p.evaluate((a) => { window.__pciudad.saltoAlto = a; }, alto);
    const t0 = Date.now();
    while (Date.now() - t0 < 240000) {
      const s = await p.evaluate(() => window.__pciudad.salto()); if (!s) break; o.muestras++; o.largo = s.largo; o.n = s.n;
      o.maxLineas = Math.max(o.maxLineas, s.lineasVis); o.titulos.add(s.titulo); if (s.linea) o.lineas.add(s.linea); o.vistas = Math.max(o.vistas, s.vistas); o.nuevas = s.nuevas; o.crecidas = Math.max(o.crecidas, s.crecidas);
      if (alto != null && s.tt >= alto) { await p.waitForTimeout(2500); if (nom) await cap(p, nom); alto = null; await p.evaluate(() => { window.__pciudad.saltoAlto = null; }); }
      await p.waitForTimeout(500);
    }
    o.titulos = [...o.titulos]; o.lineas = [...o.lineas]; return o;
  }
  const g = await abrirPagina(390, 844), P = (f, a) => g.evaluate(f, a);
  await P(() => { window.__pciudad.dtMax = 0.3; });
  ok(await P(() => window.__pciudad.escena('S590')), 'PN9 S590: al cerrar el verano de 594 y pulsar «Seguir», arranca el salto en la ciudad');
  const c = await seguirSalto(g, 3.2, 'POL-16-salto-corto.jpg');
  const e1 = await P(() => ({ ...window.__pciudad.edad(), vistos: window.__pciudad.saltosVistos, linea: document.querySelector('#pc-linea').textContent }));
  ok(!c.largo && c.n === 4 && c.titulos.includes('Pasan cuatro años') && c.lineas.length === 2 && !/^Pasan/.test(c.lineas[0]) && c.maxLineas <= 3 && e1.vistos === 1, 'PN9 CA4 salto corto: «Pasan cuatro años», 1 línea, ≤ 3 líneas a la vez, la escena acaba sola (' + JSON.stringify(c) + ')');
  ok(c.titulos.includes('Solón, 44 años') && e1.edad === 44 && /Invierno · 590 a\.C\. · Solón, 44/.test(e1.linea), 'PN9 salto corto: baja a Solón, ahora con 44 años (' + JSON.stringify(e1) + ')');
  ok(await P(() => window.__pciudad.escena('E15')), 'PN9 E15: al cerrar el invierno de 590 y pulsar «Seguir», arranca el salto largo');
  const L = await seguirSalto(g, 13.0, 'POL-16-salto-561.jpg');
  const e2 = await P(() => ({ ...window.__pciudad.edad(), vistos: window.__pciudad.saltosVistos, obras: window.__pciudad.obras(), anio: window.__pciudad.motor().anio }));
  ok(L.largo && L.n === 29 && L.titulos.includes('Pasan veintinueve años') && L.vistas === 3 && L.lineas.length === 4 && L.maxLineas <= 3, 'PN9 CA4 salto largo: «Pasan veintinueve años», 3 líneas una por pantalla, ≤ 3 a la vez (' + JSON.stringify({ ...L, titulos: L.titulos.length }) + ')');
  ok(L.nuevas >= 5 && L.crecidas === L.nuevas && e2.obras.every((o) => o.visible) && e2.obras.some((o) => o.templo), 'PN9 salto largo: la ciudad crece delante (casas nuevas y templo de piedra, ' + L.nuevas + ' obras)');
  ok(e2.anio === -561 && e2.edad === 73 && e2.etapa === 2 && e2.baston && e2.canas === 1 && L.titulos.includes('Solón, 73 años') && L.lineas.includes('Verano de 561 a.C.'), 'PN9 salto largo: baja a Solón, 73 años, con canas y bastón (' + JSON.stringify(e2).slice(0, 160) + ')');
  const et = await P(() => [40, 58, 70].map((e) => window.__pciudad.ponEdad(e)));
  ok(et[0].etapa === 0 && !et[0].canas && !et[0].baston && et[1].etapa === 1 && et[1].canas > 0 && !et[1].baston && et[2].etapa === 2 && et[2].baston && et[2].vel < et[1].vel && et[1].vel < et[0].vel, 'PN9 CA29: tres etapas de edad (40, 55+ canas, 65+ bastón y paso más lento): ' + et.map((e) => e.edad + ':' + e.etapa + '/' + e.vel + ' m/s').join(' · '));
  /* E12 sigue igual (fin de estación sin salto) */
  const e12 = await P(() => { const G = window.__pciudad; const a = G.escena('E12') && !!G.vuelo() && /Seguir: verano/.test(G.pagina() || ''); G.seguir(); return a && !G.salto() && G.motor().estacion === 'verano'; });
  ok(e12, 'PN9: el fin de estación sin salto (E12) sigue cerrando sin escena de años');
  /* CA32: el mapa, de pie y tumbado: 0 rótulos sobre la línea de arriba, 0 cortados */
  const mapa = async (p) => { await p.locator('#pc-mapa').click(); await p.waitForFunction(() => window.__pciudad.cam.mapaT > 0.97, null, { timeout: 60000 }); await p.waitForTimeout(3000); return p.evaluate(() => window.__pciudad.rotSolapes()); };
  const m1 = await mapa(g); await g.close();
  const t = await abrirPagina(844, 390); const m2 = await mapa(t); await cap(t, 'POL-30-mapa-tumbado.jpg'); await t.close();
  ok(m1.n >= 8 && m1.solapes === 0 && m1.cortados === 0, 'PN9 CA32 mapa de pie: 0 rótulos sobre la línea de arriba, 0 cortados (' + JSON.stringify(m1) + ')');
  ok(m2.n >= 8 && m2.solapes === 0 && m2.cortados === 0, 'PN9 CA32 mapa tumbado (844×390): 0 rótulos sobre la línea de arriba, 0 cortados (' + JSON.stringify(m2) + ')');
}
/* ---------- PN9b: el relevo en el mundo (CA5 · E17), la glosa en pantalla (CA7), Timón con más de una salida y la cara con canas ----------
   Capturas (2×, JPEG 90): POL-17-relevo.jpg (el cortejo), POL-17-relevo-cara.jpg (la cara nueva con «Ahora eres…»), POL-16-salto-561.jpg */
async function tramoPN9b() {
  fs.mkdirSync(DIR, { recursive: true });
  const cap = (p, nom) => p.screenshot({ path: path.join(DIR, nom), type: 'jpeg', quality: 90 }), e0 = errores.length;
  const g = await abrirPagina(390, 844), P = (f, a) => g.evaluate(f, a), espera = (f, ms = 180000) => g.waitForFunction(f, null, { timeout: ms, polling: 250 });
  await P(() => { window.__pciudad.dtMax = 0.3; });
  const tim = await P(() => { window.__pciudad.escena('E3'); return window.__pciudad.timon(); });
  ok(tim.length >= 2 && tim.every((t) => t.txt && t.coste) && tim.some((t) => t.id === 'timon_prestar'), 'PN9 Timón: ≥ 2 salidas, cada una con su coste (' + tim.map((t) => t.txt + ' [' + t.coste + ']').join(' · ') + ')');
  const gls = await P(() => { const G = window.__pciudad; G.escena('E3'); const a = G.glosa('La Costa y la Llanura'), b = G.glosa('La Costa y la Llanura'); G.escena('E5'); const boc = document.querySelector('#pc-bocadillo').textContent; return { a, b, n: G.glosas().length, boc: boc.slice(0, 160) }; });
  ok(/Costa \(los del mar/.test(gls.a) && /Llanura \(/.test(gls.a) && gls.b === 'La Costa y la Llanura', 'PN9 CA7: la glosa sale la 1.ª vez y no la 2.ª («' + gls.a + '» → «' + gls.b + '»)');
  ok(gls.n >= 1, 'PN9 CA7: las palabras glosadas se guardan en la partida (' + gls.n + '); bocadillo: ' + gls.boc);
  /* PN9 (examen 7,7): glosa en los costes, Megacles de 561 sin deudas, «Pactar plazos» no se repite */
  const meg = await P(() => { const G = window.__pciudad; G.escena('E3'); window.__M.glosas = []; G.responder(-1); G.hablarCon('nobles'); const b = document.querySelector('#pc-bocadillo');
    return { txt: b.textContent, botones: [...b.querySelectorAll('button')].map((x) => x.textContent) }; });
  const primeraGlosada = (t, w) => { const i = t.indexOf(w); return i < 0 || t.slice(i + w.length, i + w.length + 2) === ' ('; };
  ok(['Llanura', 'Montaña', 'Costa'].every((w) => primeraGlosada(meg.txt, w)) && /Llanura|Montaña/.test(meg.txt), 'PN9 CA7: 1.er diálogo con Megacles, Llanura/Montaña/Costa glosadas en su 1.ª aparición, también en los costes (' + meg.botones.join(' · ').slice(0, 260) + ')');
  const pac = await P(() => { const G = window.__pciudad; G.reaccionMs = 60000; const b0 = [...document.querySelectorAll('#pc-bocadillo button')], i = b0.findIndex((x) => /Pactar/.test(x.textContent)); if (i < 0) return { i };
    const est = window.__M.anio + window.__M.estacion; G.responder(i); G.responder(-1); G.hablarCon('nobles'); const est2 = window.__M.anio + window.__M.estacion;
    return { i, mismo: est === est2, despues: [...document.querySelectorAll('#pc-bocadillo button')].map((x) => x.textContent) }; });
  ok(pac.i >= 0 && pac.mismo && !pac.despues.some((t) => /Pactar/.test(t)), 'PN9: «Pactar plazos» hecho no vuelve a ofrecerse en la misma estación (' + JSON.stringify(pac).slice(0, 220) + ')');
  const m561 = await P(() => { const G = window.__pciudad; G.reaccionMs = 5000; G.responder(-1); G.escena('E3'); const M2 = POLITEIA_MOTOR.nueva({ semilla: 3 }); M2.anio = -561; M2.paso = 30; M2.estacion = 'verano'; window.__o.aplicarMotor(M2); G.hablarCon('nobles'); const f = document.querySelector('#pc-bocadillo .pc-frase').textContent; G.responder(-1);
    const V = window.POLITEIA_VOCES, v = V.vozDe('nobles', { anio: -561, paso: 30 }); return { f, todas: [v.primera, ...Object.values(v.saludo).flat()].join(' ') }; });
  ok(!/deud/i.test(m561.f) && !/deud/i.test(m561.todas) && /Pisístrato/.test(m561.todas), 'PN9: Megacles en 561 no habla de deudas, sí de Pisístrato («' + m561.f + '»)');
  /* E17: el cortejo en marcha; se para a los 6 s para la captura */
  await P(() => { window.__pciudad.relevoAlto = 6; });
  ok(await P(() => window.__pciudad.escena('E17')), 'PN9 E17: arranca el relevo (Solón muere; Fócilo hereda)');
  await espera(() => { const r = window.__pciudad.relevo(); return r && r.tt >= 6; }); await g.waitForTimeout(2500);
  const r1 = await P(() => window.__pciudad.relevo());
  ok(r1 && r1.causa === 'muerte' && r1.lecho && r1.personas >= 5 && r1.inclinadas >= 3 && r1.brazos === 0 && /Solón ha muerto/.test(r1.titulo) && r1.figura === 'ecuestre' && r1.nombre === 'Fócilo' && r1.canasDifunto >= 0.85, 'PN9 CA5 E17: cortejo con lecho, ' + (r1 && r1.personas) + ' personas, mujeres inclinadas hacia el lecho en lamento, el heredero de pie (' + JSON.stringify(r1) + ')');
  await cap(g, 'POL-17-relevo.jpg');
  await P(() => { window.__pciudad.relevoAlto = null; }); await espera(() => { const r = window.__pciudad.relevo(); return r && r.fase === 'cara'; });
  await P(() => { window.__pciudad.relevoAlto = 2.5; }); await espera(() => { const r = window.__pciudad.relevo(); return r && r.tt >= 2.5; }); await g.waitForTimeout(2500);
  const r2 = await P(() => ({ ...window.__pciudad.relevo(), lineas: document.querySelector('#pc-salto p').getClientRects().length, alto: Math.round(document.querySelector('#pc-salto p').getBoundingClientRect().height) }));
  ok(r2.fase === 'cara' && /^Ahora eres Fócilo/.test(r2.linea) && r2.alto <= 3 * 27, 'PN9 CA5: primer plano de la cara nueva con «Ahora eres…», ≤ 3 líneas (' + r2.linea + ', ' + r2.alto + ' px)');
  await cap(g, 'POL-17-relevo-cara.jpg');
  await P(() => { window.__pciudad.relevoAlto = null; }); await espera(() => !window.__pciudad.relevo());
  const f1 = await P(() => ({ ...window.__pciudad.figura(), vistos: window.__pciudad.relevosVistos }));
  ok(f1.figura === 'ecuestre' && f1.nombre === 'Fócilo' && /Fócilo, \d+/.test(f1.linea) && f1.vistos === 1, 'PN9 CA5: después llevas al nuevo personaje (otra figura) y la línea de arriba lo dice (' + JSON.stringify(f1) + ')');
  /* relevo de verdad: cierre desde casa, salto de años entero y la escena después */
  ok(await P(() => window.__pciudad.escena('R17')), 'PN9 R17: el bot avanza hasta la estación en que muere Solón y cierra desde casa');
  await espera(() => !!window.__pciudad.relevo(), 240000);
  const r3 = await P(() => ({ ...window.__pciudad.relevo(), salto: !!window.__pciudad.salto(), saltos: window.__pciudad.saltosVistos }));
  ok(r3.causa === 'muerte' && r3.lecho && !r3.salto && r3.nombre === 'Fócilo', 'PN9 CA5: el relevo de verdad también da escena, tras el salto (' + JSON.stringify(r3).slice(0, 200) + ')');
  /* la cara con canas (POL-16-salto-561): el gris solo en pelo y barba */
  await P(() => { const G = window.__pciudad; G.saltoAlto = 13; G.escena('E15'); });
  await espera(() => { const s = window.__pciudad.salto(); return s && s.tt >= 13; }); await g.waitForTimeout(2500); await cap(g, 'POL-16-salto-561.jpg');
  await P(() => { window.__pciudad.saltoAlto = null; }); await g.close();
  ok(errores.length === e0, 'PN9b: 0 errores de consola (' + errores.slice(e0).join(' | ').slice(0, 300) + ')');
}
/* PN10a: toque con la cámara girando sin parar (~1 imagen/s por software). Se toca donde estaba la persona en un cuadro ya pintado:
   (A) el dedo llega cuando ya salió el cuadro siguiente (el tiempo de reacción), (B) la cámara gira entre el dedo abajo y el dedo arriba.
   Timón, Megacles y el heraldo, con giros distintos; exige 10/10 o más. Uso: node test/politeia-ciudad.test.mjs --pn10a (≈ 2–3 min) */
async function tramoPN10a() {
  const e0 = errores.length, g = await abrirPagina(390, 844, 1), P = (f, a) => g.evaluate(f, a);
  await P((c) => { window.__pciudad.saltarGuia(); if (c) window.__pciudad.vistoMs = 0; }, !!process.env.CONTROL);   // CONTROL=1: solo el cuadro en pantalla (como antes de PN10), para ver que la prueba distingue
  const quien = { puerta: 'Timón', nobles: 'Megacles', asamblea: 'el heraldo' }, filas = []; let bien = 0, n = 0;
  let pruebas = [['puerta', 0.06, 'A'], ['puerta', -0.09, 'A'], ['puerta', 0.12, 'B'], ['puerta', -0.05, 'A'], ['nobles', 0.08, 'A'], ['nobles', -0.11, 'A'], ['nobles', 0.1, 'B'], ['asamblea', 0.07, 'A'], ['asamblea', -0.1, 'A'], ['asamblea', -0.13, 'B'], ['puerta', 0.12, 'A'], ['nobles', 0.05, 'A'], ['asamblea', 0.12, 'A'], ['puerta', 0.2, 'A'], ['nobles', -0.2, 'A'], ['asamblea', 0.22, 'A'], ['puerta', -0.25, 'A']];
  if (process.env.DIAG) pruebas = pruebas.slice(0, 2);
  for (const [voz, paso, modo] of pruebas) {
    await P(([v, k]) => { const G = window.__pciudad; G.ponSolon(v, 5.5, k > 0 ? 0.4 : -0.4); }, [voz, paso]); await esperar(g, 1500);
    const r = await P(([v, paso, modo]) => new Promise((fin) => {
      const G = window.__pciudad, L = document.querySelector('canvas'), ev = (ty, s) => L.dispatchEvent(new PointerEvent(ty, { pointerId: 9, pointerType: 'touch', isPrimary: true, clientX: s[0], clientY: s[1], bubbles: true }));
      let vivo = true; const gira = () => { if (!vivo) return; G.cam.az += paso; G.cam.tocado = performance.now(); requestAnimationFrame(gira); }; requestAnimationFrame(gira);
      const trasCuadro = (n0, f) => { G.alPintar = () => { if (G.nCuadro > n0) { G.alPintar = null; f(); } }; };   // justo después de pintar un cuadro nuevo (el dedo llega con la imagen recién salida)
      let intentos = 0; const tomar = () => {   // deja girar un cuadro y toma uno pintado con la persona a la vista
        const n1 = G.nCuadro, s = G.cuerpo(v, 1.0), dentro = s && s[0] > 20 && s[0] < innerWidth - 20 && s[1] > 60 && s[1] < innerHeight - 60;
        if (!dentro) { if (++intentos > 12) { vivo = false; G.alPintar = null; return fin({ sin: 'fuera de pantalla' }); } return trasCuadro(n1, tomar); }
        if (modo === 'A') trasCuadro(n1, () => { const s2 = G.cuerpo(v, 1.0), t0 = performance.now(); ev('pointerdown', s); ev('pointerup', s); vivo = false; G.alPintar = null;
          fin({ d: JSON.stringify(G.diag().eleccion) + ' fotos ' + JSON.stringify(G.fotosToque), movio: s2 ? Math.round(Math.hypot(s2[0] - s[0], s2[1] - s[1])) : 'fuera', ms: Math.round(performance.now() - t0), el: G.elegida() || G.hablandoCon() }); });
        else { const t0 = performance.now(); ev('pointerdown', s); G.cam.az += 0.6; trasCuadro(n1, () => { const s2 = G.cuerpo(v, 1.0); ev('pointerup', s); vivo = false; G.alPintar = null;
          fin({ movio: s2 ? Math.round(Math.hypot(s2[0] - s[0], s2[1] - s[1])) : 'fuera', ms: Math.round(performance.now() - t0), el: G.elegida() || G.hablandoCon() }); }); }
      }; trasCuadro(G.nCuadro + 1, tomar); }), [voz, paso, modo]);
    if (r.sin || r.ms >= 800) { filas.push(quien[voz] + ' ' + modo + ': sin probar (' + (r.sin || r.ms + ' ms') + ')'); continue; }
    n++; const acierto = r.el === voz; if (acierto) bien++; filas.push(quien[voz] + ' ' + modo + ' giro ' + paso + ': ' + (acierto ? 'bien' : 'MAL → ' + r.el + ' ' + (process.env.DIAG ? r.d : '')) + ' (se movió ' + r.movio + ' px)');
  }
  console.log('      ' + filas.join('\n      '));
  ok(n >= 10 && bien === n, 'PN10 toque con la cámara girando: ' + bien + '/' + n + ' aciertos (Timón, Megacles, heraldo)');
  await g.close(); ok(errores.length === e0, 'PN10a: 0 errores de consola (' + errores.slice(e0).join(' | ').slice(0, 300) + ')');
}
/* PN10b (CA15 · E8–E9): la ley de Solón votada en el mundo. E8 forma el corro (≥ 20 figuras en pantalla, cabezas libres), hablan los tres
   oradores, se elige argumento, se alzan las manos grupo a grupo (brazos alzados = sí) y sale el resultado. Una semilla que sale y otra que no;
   de pie y tumbado. Uso: node test/politeia-ciudad.test.mjs --pn10b [--capturas] (con --capturas, a 2×: POL-09, POL-10, POL-10-tumbado, PN10-no-sale) */
async function tramoPN10b() {
  const e0 = errores.length, t0 = Date.now(), cap2 = (g, n) => CAP ? g.screenshot({ path: path.join(DIR, n + '.jpg'), type: 'jpeg', quality: 90 }) : null;
  const fase = (g, f, tt = 0) => g.waitForFunction(([f, tt]) => { const a = window.__pciudad.asam(); return a && a.fase === f && a.tt >= tt; }, [f, tt], { timeout: 90000 });
  const vuelta = async (g, nombre, quiere, fotos) => {
    const P = (f, a) => g.evaluate(f, a), t1 = Date.now();
    await P(() => { window.__pciudad.asamAlto = 2.9; });   // cada fase se detiene en ese segundo hasta que la prueba la salta (por software el reloj va a saltos de 0,6 s)
    ok(await P(() => window.__pciudad.escena('E8')), 'PN10b ' + nombre + ': E8 abre la Asamblea (corro y debate)');
    await fase(g, 'corro', 2.6); const c = await P(() => window.__pciudad.asam());
    ok(c.figuras >= 20 && c.visibles >= 20 && c.cabezasLibres >= 20, `PN10b ${nombre}: corro de ${c.figuras}, ${c.visibles} enteras en pantalla, ${c.cabezasLibres} cabezas libres (sin franja ni línea encima)`);
    ok(c.guiaVis === 0, `PN10b ${nombre}: la guía vieja («El heraldo te espera», «Saltar guía») oculta en la Asamblea (${c.guiaVis} visibles)`);
    await P(() => { window.__pciudad.asamAlto = 2.2; window.__pciudad.asamSaltar(); }); const dichos = [];
    for (let k = 0; k < 3; k++) {
      await fase(g, 'orador', 2.2); const a = await P(() => window.__pciudad.asam()), o = a.oradores.find(x => x.id === a.orador);
      dichos.push(a.orador + (o && o.enPantalla ? '' : ' (FUERA)') + ': «' + a.titulo + ' / ' + a.linea + '»');
      if (k === 0 && fotos === 'POL-10-votacion') { await fase(g, 'orador', 2.2); await g.waitForTimeout(3000); await cap2(g, 'POL-09-debate'); }
      if (!o || !o.enPantalla || a.linea.length < 8) dichos.push('MAL');
      await P(() => window.__pciudad.asamSaltar());
    }
    console.log('      ' + dichos.join('\n      '));
    ok(dichos.length === 3 && /megacles/.test(dichos[0]) && /licurgo/.test(dichos[1]) && /pisistrato/.test(dichos[2]), 'PN10b ' + nombre + ': hablan Megacles, Licurgo y Pisístrato, cada uno en pantalla con su frase');
    await fase(g, 'argumento'); const args = (await P(() => window.__pciudad.asam())).args;
    ok(args.join() === 'pobres,ricos,dioses', 'PN10b ' + nombre + ': tres argumentos para tocar (' + args.join(', ') + ')');
    const rng = await P((q) => { for (let r = 1; r < 400; r++) { const v = window.__pciudad.asamPrueba('pobres', r * 7919); if (v && v.sale === q) return r * 7919; } return null; }, quiere);
    ok(rng != null, 'PN10b ' + nombre + ': hay semilla con la ley que ' + (quiere ? 'sale' : 'no sale') + ' (' + rng + ')');
    await P((r) => { window.__pciudad.rngVoto = r; }, rng);
    await P(() => document.querySelector('#pc-asam .pa-args button[data-arg="pobres"]').click());   // se toca el botón, como el jugador
    ok((await P(() => window.__pciudad.asam())).fase === 'solon', 'PN10b ' + nombre + ': al tocar «Hablar a los pobres», Solón habla');
    await P(() => { window.__pciudad.rngVoto = null; window.__pciudad.asamAlto = 3.0; window.__pciudad.asamSaltar(); });
    const grupos = [];
    for (let k = 0; k < 3; k++) { await fase(g, 'voto'); await g.waitForFunction((k) => { const a = window.__pciudad.asam(); return a && (a.fase !== 'voto' || (a.gi === k && a.tt >= 3.0)); }, k, { timeout: 90000 });
      grupos.push(await P(() => { const a = window.__pciudad.asam(); return a.fase === 'voto' ? a.titulo + ' · brazos ' + a.brazos + ' · ' + a.cuenta + ' · en cuadro ' + a.enCuadro + ' · tapadas ' + a.tapadas + ' · guía ' + a.guiaVis : a.fase; })); if (k < 2) await P(() => window.__pciudad.asamSaltar()); }
    console.log('      ' + grupos.join('\n      '));
    ok(grupos.every(x => /en cuadro (\d+)/.test(x) && +x.match(/en cuadro (\d+)/)[1] >= 20 && / tapadas 0 · guía 0$/.test(x)) && !grupos.some(x => /\b1 manos\b/.test(x)), 'PN10b ' + nombre + ': al votar, ≥ 20 figuras en cuadro en cada grupo, ninguna tapada por las tarjetas, sin guía, «1 mano» en singular');
    await P(() => window.__pciudad.asamSaltar()); await fase(g, 'resultado', 1.2); const r = await P(() => window.__pciudad.asam());
    ok(r.v && r.v.sale === quiere && r.brazos === r.v.si && r.cuenta === 'Sí ' + r.v.si + ' · No ' + r.v.no && r.titulo === (quiere ? 'La ley sale' : 'La ley no sale'),
      `PN10b ${nombre}: brazos alzados ${r.brazos} = sí ${r.v && r.v.si}; «${r.cuenta}»; «${r.titulo}» — ${r.linea}`);
    ok(r.visibles >= 20, 'PN10b ' + nombre + ': en el resultado se ve el corro (' + r.visibles + ' figuras)');
    if (fotos) { await fase(g, 'resultado', 3.0); await g.waitForTimeout(3000); await cap2(g, fotos); }
    await P(() => { window.__pciudad.asamAlto = null; window.__pciudad.asamSaltar(); }); await g.waitForFunction(() => !window.__pciudad.asam(), null, { timeout: 30000 });
    const fin = await P(() => { const r = POLITEIA_MOTOR.resumen(window.__pciudad.motor()); return { vistas: window.__pciudad.asambleasVistas, timon: !!(r.mundo && r.mundo.timonVendido), boc: document.querySelector('#pc-bocadillo').textContent.slice(0, 90) }; });
    ok(fin.vistas >= 1 && (quiere || fin.timon), 'PN10b ' + nombre + ': vuelve a la ciudad; ' + (quiere ? 'la ley en pie' : 'Timón vendido = ' + fin.timon) + ' · heraldo: «' + fin.boc + '»');
    console.log('      ' + nombre + ': ' + Math.round((Date.now() - t1) / 1000) + ' s de reloj');
  };
  { const g = await abrirPagina(390, 844, CAP ? 2 : 1); await g.evaluate(() => window.__pciudad.saltarGuia());
    await vuelta(g, 'de pie, sale', true, 'POL-10-votacion'); await vuelta(g, 'de pie, no sale', false, 'PN10-no-sale'); await g.close(); }
  { const g = await abrirPagina(844, 390, CAP ? 2 : 1); await g.evaluate(() => window.__pciudad.saltarGuia());
    await vuelta(g, 'tumbado', true, 'POL-10-votacion-tumbado'); await g.close(); }
  console.log('      PN10b en ' + Math.round((Date.now() - t0) / 1000) + ' s');
  ok(errores.length === e0, 'PN10b: 0 errores de consola (' + errores.slice(e0).join(' | ').slice(0, 300) + ')');
}
/* PN10b (CA14): los 8 dilemas en pantalla. Por cada uno se abre su ventana en el motor, se habla con su lugar y se toca una salida:
   ¿se ofrece en el bocadillo? ¿deja algo a la vista (rótulo con el resultado, o la Asamblea en el mundo para el dilema 1)?
   Uso: node test/politeia-ciudad.test.mjs --pn10d (a 1×) */
async function tramoPN10d() {
  const e0 = errores.length, t0 = Date.now(), g = await abrirPagina(390, 844, CAP ? 2 : 1), P = (f, a) => g.evaluate(f, a);
  await P(() => window.__pciudad.saltarGuia()); const base = await P(() => JSON.parse(JSON.stringify(window.__pciudad.motor())));
  const lista = await P(() => POLITEIA_MOTOR.salidasDilemas ? POLITEIA_MOTOR.salidasDilemas() : POLITEIA_MOTOR_DATOS.DILEMAS.map((d) => ({ id: d.id, salidas: (d.salidas || []).map((s) => 'dil_' + d.id + '_' + s.id) })));
  let ofrecidos = 0, vistos = 0;
  for (const d of lista) {
    const r = await P(([B, d]) => { const D = POLITEIA_MOTOR_DATOS, dd = D.DILEMAS.find((x) => x.id === d.id), M = JSON.parse(JSON.stringify(B)); M.paso = (dd.pasos || D.LEYES.find((l) => l.dilema === dd.id).pasos)[0]; M.ratos = 5; M.dilemas = {}; M.crisis = [];
      window.__pciudad.aplicar(M); const V = POLITEIA_VOCES, ac = POLITEIA_MOTOR.acciones(window.__pciudad.motor()), a = ac.find((x) => d.salidas.includes(x.id)); if (!a) return { id: null };
      const lug = V.LUGAR_MOTOR[a.lugar] || a.lugar; window.__pciudad.hablarCon(lug); return { id: a.id, lug }; }, [base, d]);
    if (!r.id) { ok(false, `PN10d ${d.id}: el motor no la ofrece`); continue; }
    await g.waitForTimeout(600); const en = await P((id) => !!document.querySelector(`#pc-bocadillo button[data-a="${id}"]`), r.id); if (en) ofrecidos++;
    if (en) await P((id) => document.querySelector(`#pc-bocadillo button[data-a="${id}"]`).click(), r.id);
    await g.waitForTimeout(500);
    const v = await P((id) => { const A = window.__pciudad, e = document.getElementById('pc-paseo-rot'); if (id.startsWith('ley_')) return { ok: !!A.asam(), txt: 'Asamblea en el mundo' }; return { ok: !!(A.dilemaVis && A.dilemaVis.id === id && e && !e.hidden && e.textContent), txt: e ? e.textContent : '' }; }, r.id);
    if (v.ok) vistos++; ok(en && v.ok, `PN10d ${d.id}: ${r.id} en «${r.lug}» ${en ? 'ofrecida' : 'NO ofrecida'}; a la vista: ${v.ok ? '«' + v.txt + '»' : 'nada'}`);
    if (r.id.startsWith('ley_')) await g.waitForFunction(() => { if (window.__pciudad.asam()) window.__pciudad.asamSaltar(); return !window.__pciudad.asam() || (window.__pciudad.asam().fase === 'argumento'); }, null, { timeout: 90000, polling: 400 }).catch(() => {});
    if (r.id.startsWith('ley_') && await P(() => !!window.__pciudad.asam())) { await P(() => document.querySelector('#pc-asam .pa-args button').click()); if (CAP) { await g.waitForFunction(() => { const a = window.__pciudad.asam(); return !a || (a.fase === 'voto' && a.brazos >= 10); }, null, { timeout: 60000, polling: 100 }); await g.waitForTimeout(700); await g.screenshot({ path: path.join(DIR, 'PN10b-A-voto-depie.jpg'), type: 'jpeg', quality: 90 }); }   /* con --capturas, a 2×: los brazos alzados de pie */ await g.waitForFunction(() => { if (window.__pciudad.asam()) window.__pciudad.asamSaltar(); const v = window.__pciudad.mundoVis(); return !window.__pciudad.asam() && !v.paseo; }, null, { timeout: 120000, polling: 400 }); }
  }
  console.log(`      PN10d: dilemas ofrecidos en pantalla ${ofrecidos}/${lista.length}, cambio visible ${vistos}/${lista.length}, en ${Math.round((Date.now() - t0) / 1000)} s`);
  ok(ofrecidos === 8 && vistos === 8, `PN10d CA14: ${ofrecidos}/8 ofrecidos, ${vistos}/8 a la vista`);
  ok(errores.length === e0, 'PN10d: 0 errores de consola (' + errores.slice(e0).join(' | ').slice(0, 300) + ')'); await g.close();
}
/* PN10c (E10 · CA16 · CA23): tras la ley que sale, las piedras de deuda caen y no vuelven; barco con rescatados; un axon en el ágora.
   Uso: node test/politeia-ciudad.test.mjs --pn10c [--capturas] (con --capturas, a 2×: POL-11-horoi-fuera, POL-24-leyes) */
async function tramoPN10c() {
  const e0 = errores.length, t0 = Date.now();
  async function flujo(W, Hh, tumbado) {   // PN10b: E8 → sale la seisactía → campos (piedras cayendo), muelle (barco), ágora (axon)
    const g = await abrirPagina(W, Hh, CAP ? 2 : 1), P = (f, a) => g.evaluate(f, a), V = () => P(() => window.__pciudad.mundoVis()), VI = () => P(() => window.__pciudad.vista()), et = tumbado ? 'PN10c tumbado' : 'PN10c';
    const cap2 = (n) => CAP ? g.screenshot({ path: path.join(DIR, n + '.jpg'), type: 'jpeg', quality: 90 }) : null;
    await P(() => window.__pciudad.saltarGuia()); const v0 = await V();
    ok(v0.horoi > 0 && !v0.barco && v0.axones === 0, `${et} antes: ${v0.horoi} horoi, barco ${v0.barco}, ${v0.axones} axones`);
    ok(await P(() => window.__pciudad.escena('E8')), et + ': E8 abre la Asamblea');
    await g.waitForFunction(() => { const a = window.__pciudad.asam(); if (a && a.fase !== 'argumento') window.__pciudad.asamSaltar(); return a && a.fase === 'argumento'; }, null, { timeout: 90000, polling: 400 });
    const rng = await P(() => { for (let r = 1; r < 400; r++) { const v = window.__pciudad.asamPrueba('pobres', r * 7919); if (v && v.sale) return r * 7919; } return null; });
    await P(([r, c]) => { window.__pciudad.rngVoto = r; window.__pciudad.caidaAlto = c ? 1.45 : null; }, [rng, CAP]);
    await P(() => document.querySelector('#pc-asam .pa-args button[data-arg="pobres"]').click()); await P(() => { window.__pciudad.rngVoto = null; });
    await g.waitForFunction(() => { if (window.__pciudad.asam()) window.__pciudad.asamSaltar(); return !window.__pciudad.asam(); }, null, { timeout: 90000, polling: 400 });
    const v1 = await V(); ok(v1.caida != null && v1.paseo && v1.campesinos === 3, `${et}: sale la ley; ${v1.campesinos} campesinos junto a las piedras, la cámara pasea`);
    const c0 = await VI(); ok(c0.parada === 'campos' && (v1.caida == null || v1.caida <= 0.3), `${et}: la cámara va a los campos antes de que caigan (parada ${c0.parada}, caída ${v1.caida})`);
    await g.waitForFunction(() => { const s = window.__pciudad.mundoVis().caida >= 1.0; if (s) window.__pciudad.paseoPausa = true; return s; }, null, { timeout: 30000, polling: 50 });
    const c1 = await VI(); ok(c1.parada === 'campos' && c1.horoi.dentro === c1.horoi.total && c1.horoi.total >= 3 && c1.horoi.tapados === 0, `${et}: al caer, la cámara mira los horoi: ${c1.horoi.dentro}/${c1.horoi.total} en cuadro, ${c1.horoi.tapados} tapados`);
    ok(c1.guia.length === 0, `${et}: sin guía vieja en el paseo (${c1.guia.join(',') || 'nada'})`); await P(() => { window.__pciudad.paseoPausa = false; });
    if (CAP) { await g.waitForFunction(() => window.__pciudad.mundoVis().caida >= 1.45, null, { timeout: 30000 }); await g.waitForTimeout(2500); await cap2(tumbado ? 'PN10b-B-horoi-tumbado' : 'POL-11-horoi-fuera'); await P(() => { window.__pciudad.caidaAlto = null; }); }
    await g.waitForFunction(() => { const v = window.__pciudad.vista(); const s = v.parada === 'muelle' && v.barco.z < 44.2 && window.__pciudad.mundoVis().rescatados === 5; if (s) window.__pciudad.paseoPausa = true; return s; }, null, { timeout: 30000, polling: 50 });
    const c2 = await VI(); ok(c2.barco.dentro === 1 && c2.barco.tapados === 0 && /5 atenienses/.test(c2.rotulo) && c2.guia.length === 0, `${et}: barco atracado en cuadro (${c2.barco.dentro}, tapado ${c2.barco.tapados}), 5 rescatados, rótulo «${c2.rotulo}»`);
    if (CAP && !tumbado) { await P(() => { window.__pciudad.paseoPausa = false; }); await g.waitForTimeout(1200); await P(() => { window.__pciudad.paseoPausa = true; }); await g.waitForTimeout(800); await cap2('PN10b-B-barco'); }
    await P(() => { window.__pciudad.paseoPausa = false; });
    await g.waitForFunction(() => { const s = window.__pciudad.vista().parada === 'axon'; if (s) window.__pciudad.paseoPausa = true; return s; }, null, { timeout: 30000, polling: 50 });
    const c3 = await VI(); ok(/axones/.test(c3.rotulo) && c3.senales.dentro === 1 && c3.senales.tapados === 0, `${et}: la primera vez, el axon de cerca con rótulo «${c3.rotulo}»`); await P(() => { window.__pciudad.paseoPausa = false; });
    await g.waitForFunction(() => { const v = window.__pciudad.mundoVis(); return v.caida == null && !v.paseo; }, null, { timeout: 60000 });
    const v2 = await V(); ok(v2.horoi === 0 && v2.campesinos === 0 && v2.barco && v2.rescatados === 5 && v2.axones === 1 && !(await VI()).rotulo, `${et} después: ${v2.horoi} horoi, barco ${v2.barco} con ${v2.rescatados} rescatados, ${v2.axones} axon, sin rótulo`);
    if (CAP && !tumbado) { await P(() => window.__pciudad.mirarLeyes(true, true)); await g.waitForTimeout(3000); await cap2('POL-24-leyes'); await P(() => window.__pciudad.mirarLeyes(false)); }
    if (tumbado) { await g.close(); return; }
    await P(() => { const M = window.__pciudad.motor(); POLITEIA_MOTOR.jugar(M, 'cerrar'); window.__pciudad.aplicar(M); });
    const v3 = await V(); ok(v3.horoi === 0 && !v3.barco && v3.axones === 1, `${et} estación siguiente: ${v3.horoi} horoi, barco ${v3.barco}, ${v3.axones} axon`);
    const n5 = await P(() => { const M = window.__pciudad.motor(); for (const l of POLITEIA_MOTOR_DATOS.LEYES) if (!l.dilema || l.id === 'seisactia') M.leyes[l.id] = 'en_pie';   /* una ley por dilema: las cinco que pueden salir juntas */ window.__pciudad.aplicar(M); return POLITEIA_MOTOR.resumen(M).mundo.senales.length; });
    await P(() => window.__pciudad.mirarLeyes()); await g.waitForTimeout(2500); const c4 = await VI(), v4 = await V();
    ok(n5 === 5 && v4.axones + v4.estelas === n5 && c4.senales.dentro === n5 && c4.senales.tapados === 0, `${et}: ${n5} leyes, ${v4.axones} axones y ${v4.estelas} estelas; en pantalla ${c4.senales.dentro}/${n5}, ${c4.senales.tapados} tapadas`);
    await P(() => window.__pciudad.mirarLeyes(false)); await g.close();
  }
  await flujo(390, 844, false); if (CAP) await flujo(844, 390, true);
  console.log('      PN10c en ' + Math.round((Date.now() - t0) / 1000) + ' s');
  ok(errores.length === e0, 'PN10c: 0 errores de consola (' + errores.slice(e0).join(' | ').slice(0, 300) + ')');
}
/* PN11a (CA17 · E13): Salamina en el mundo. E13 → Solón recita sobre la piedra del heraldo con el corro y la franja → zarpar → ≥ 3 naves
   alejándose → vuelven: hoguera en Salamina (o, en el segundo caso, velas megarenses y menos naves). Tumbado, lo mismo en corto.
   Uso: node test/politeia-ciudad.test.mjs --pn11a [--capturas] (con --capturas, a 2×: POL-14-salamina, -naves, -hoguera, -tumbado) */
async function tramoPN11a() {
  const e0 = errores.length, t0 = Date.now();
  async function caso(W, Hh, res, corto) {
    const g = await abrirPagina(W, Hh, CAP ? 2 : 1), P = (f, a) => g.evaluate(f, a), S = () => P(() => window.__pciudad.sal()), et = 'PN11a ' + (W > Hh ? 'tumbado' : 'de pie') + ' · ' + res;
    const cap = (n) => CAP || process.env.PN11_VER ? g.screenshot({ path: path.join(CAP ? DIR : process.env.PN11_VER, n + '.jpg'), type: 'jpeg', quality: 90 }) : null;   // PN11_VER=<carpeta>: a 1×, para mirar mientras se construye
    const saltar = () => P(() => window.__pciudad.salSaltar());
    await P(() => { window.__pciudad.saltarGuia(); window.__pciudad.salAlto = 3; });   // cada fase se para a los 3 s hasta que la prueba la pasa
    ok(await P(() => window.__pciudad.escena('E13')), et + ': E13 abre la recitación');
    await esperar(g, 3500); await saltar(); await esperar(g, 2500); await saltar();   // ley → verso 1 → verso 2
    await g.waitForFunction(() => { const s = window.__pciudad.sal(); return s.fase === 'verso2' && s.visibles >= 12; }, null, { timeout: 30000, polling: 500 }).catch(() => {});
    const r = await S();
    ok(r.fase === 'verso2' && r.solon && r.solonArriba && r.gorro && r.visibles >= 12 && /Folegandros/.test(r.linea) && r.franjaArriba + r.franjaAlto <= Hh, `${et}: Solón con gorro sobre la piedra (${r.solon}, ${r.solonArriba}, gorro ${r.gorro}), ${r.visibles}/${r.figuras} figuras en cuadro, franja «${r.linea.slice(0, 40)}…»`);
    await cap(W > Hh ? 'POL-14-salamina-tumbado' : 'POL-14-salamina');
    await saltar(); await esperar(g, 1200); await saltar();
    await g.waitForFunction(() => !window.__pciudad.sal().tipo && window.__pciudad.salActs().includes('dil_salamina_zarpar'), null, { timeout: 20000, polling: 400 }).catch(() => {});
    ok(await P(() => window.__pciudad.salActs().includes('dil_salamina_zarpar')), et + ': tras recitar, el capitán ofrece las tres salidas (' + (await P(() => window.__pciudad.salActs())).filter((a) => a.startsWith('dil_sal')).length + ')');
    await P((x) => window.__pciudad.salaminaPrueba(x), res); ok(await P(() => window.__pciudad.salElegir('zarpar')), et + ': zarpar empieza la escena de las naves');
    await esperar(g, 1500); const n1 = (await S()).naves || []; await esperar(g, 3000); const s2 = await S(), n2 = s2.naves || [];
    ok(n2.length >= 3 && n2.filter((n) => n.vis).length >= 3 && n2.every((n, i) => n1[i] && n.d > n1[i].d), `${et}: ${n2.filter((n) => n.vis).length} naves en cuadro alejándose (${n1.map((n) => n.d).join(',')} → ${n2.map((n) => n.d).join(',')} m)`);
    if (!corto) await cap('POL-14-salamina-naves');
    await saltar(); await esperar(g, 3000); const s3 = await S(), m = s3.mundo || {};
    if (res === 'hoguera') ok(s3.fase === 'vuelta' && m.hogueraVis && (s3.naves || []).length === 3, `${et}: vuelven 3 naves y la hoguera se ve en pantalla (${m.hogueraVis}) · «${s3.titulo}»`);
    else ok(s3.fase === 'vuelta' && m.velasVis >= 2 && !m.hoguera && (s3.naves || []).length === 2, `${et}: velas megarenses en cuadro (${m.velasVis}), sin hoguera, vuelven ${(s3.naves || []).length} naves · «${s3.titulo}»`);
    if (!corto && res === 'hoguera') await cap('POL-14-salamina-hoguera');
    if (!corto) { await saltar(); await g.waitForFunction(() => !window.__pciudad.sal().tipo, null, { timeout: 15000, polling: 400 }).catch(() => {}); const s4 = await S(), m4 = s4.mundo || {};
      ok(s4.flotas === 1 && (res === 'hoguera' ? m4.hoguera && !m4.velas : m4.velas >= 3 && !m4.hoguera), `${et}: después, en el mundo queda ${res === 'hoguera' ? 'la hoguera' : 'las velas'} (hoguera ${m4.hoguera}, velas ${m4.velas}, barcos en el puerto ${m4.barcosPuerto})`);
      await esperar(g, 2500); const m5 = (await S()).mundo || {}, cv = await P(() => window.__pciudad.camVista());   /* PN11: al cerrar, al hombro de Solón en el muelle, con la isla en cuadro */
      ok((res === 'hoguera' ? m5.hogueraVis : m5.velasVis > 0) && cv.sobre > 1.5 && cv.delante === 0 && cv.muelle, `${et}: tras cerrar, Solón en el muelle (${cv.muelle}), cámara ${cv.sobre} m sobre el agua sin nada delante (${cv.delante}), ${res === 'hoguera' ? 'hoguera en cuadro ' + m5.hogueraVis : 'velas en cuadro ' + m5.velasVis}`);
      await cap(res === 'hoguera' ? 'POL-14-salamina-despues' : 'POL-14-salamina-despues-velas'); }
    await g.context().close();
  }
  await caso(390, 844, 'hoguera', false); await caso(390, 844, 'velas', false); await caso(844, 390, 'hoguera', true);
  console.log('      PN11a en ' + Math.round((Date.now() - t0) / 1000) + ' s');
  ok(errores.length === e0, 'PN11a: 0 errores de consola (' + errores.slice(e0).join(' | ').slice(0, 300) + ')');
}
/* PN11b (CA21 · CA22 · CA20): la peste y la guerra a la vista, y Timón vuelve. E21 → piras ≥ 2 y santuario cerrado en cuadro; se cura
   la peste → 0 piras y santuario abierto. E22 → ≥ 6 hoplitas en pantalla y fuegos de vigía; se acaba la guerra → 0. E05 → Timón a tu
   puerta con la frase de su vuelta. Uso: node test/politeia-ciudad.test.mjs --pn11b [--capturas] (a 2×: POL-22-peste[-tumbado],
   POL-23-guerra[-tumbado], POL-05-timon); PN11_VER=<carpeta> deja las mismas a 1× para mirar mientras se construye */
async function tramoPN11b() {
  const e0 = errores.length, t0 = Date.now();
  for (const [W, Hh] of [[390, 844], [844, 390]]) {
    const g = await abrirPagina(W, Hh, CAP ? 2 : 1), P = (f, a) => g.evaluate(f, a), V = () => P(() => window.__pciudad.crisisVista()), et = 'PN11b ' + (W > Hh ? 'tumbado' : 'de pie'), tb = W > Hh ? '-tumbado' : '';
    const cap = (n) => CAP || process.env.PN11_VER ? g.screenshot({ path: path.join(CAP ? DIR : process.env.PN11_VER, n + '.jpg'), type: 'jpeg', quality: 90 }) : null;
    await P(() => window.__pciudad.saltarGuia());
    ok(await P(() => window.__pciudad.escena('E21')), et + ': E21 abre la peste ante el santuario'); await esperar(g, 5000);
    let v = await V(); ok(v && v.peste && v.pirasVis >= 2 && v.cierreVis && !v.sacerdoteDentro, `${et}: peste → ${v && v.pirasVis}/${v && v.piras} piras en cuadro, santuario cerrado en cuadro (${v && v.cierreVis})`);
    await cap('POL-22-peste' + tb);
    await P(() => window.__pciudad.crisisQuitar('peste')); await esperar(g, 800); v = await V();
    ok(!v.peste && v.piras === 0 && !v.santuarioCerrado, `${et}: curada la peste → ${v.piras} piras, santuario abierto (${!v.santuarioCerrado})`);
    ok(await P(() => window.__pciudad.escena('E22')), et + ': E22 abre la guerra'); await esperar(g, 3000);   /* PN11: a la velocidad normal de la patrulla, ≥ 6 en cuadro durante ≥ 8 s de juego (la cámara la sigue) */
    const t1 = await P(() => window.__pciudad.tJuego()), serie = []; let t2 = t1;
    while (t2 - t1 < 8.5) { await esperar(g, 1200); v = await V(); t2 = await P(() => window.__pciudad.tJuego()); serie.push(v.hoplitasVis); }
    ok(v && v.guerra && Math.min(...serie) >= 6 && v.fuegos >= 2 && (W > Hh || v.fuegosVis >= 1), `${et}: guerra → hoplitas en pantalla ${serie.join(',')} durante ${(t2 - t1).toFixed(1)} s, ${v && v.fuegos} fuegos de vigía (${v && v.fuegosVis} en cuadro)`);
    await cap('POL-23-guerra' + tb);
    await P(() => window.__pciudad.crisisQuitar('guerra')); await esperar(g, 800); v = await V();
    ok(!v.guerra && v.hoplitas === 0 && v.fuegos === 0, `${et}: acabada la guerra → ${v.hoplitas} hoplitas, ${v.fuegos} fuegos`);
    if (W < Hh) { ok(await P(() => window.__pciudad.escena('E05')), et + ': E05 abre la vuelta de Timón'); await esperar(g, 3000);
      const tv = await P(() => window.__pciudad.timonVista()), fr = tv && tv.vuelta && tv.vuelta.frase || '';
      ok(tv && tv.vuelta && tv.habla && fr && tv.texto.includes(fr) && !/Prometerle|Prestarle/.test(tv.texto) && (tv.vuelta.estado === 'perdido' ? tv.nombre === 'Hijo de Timón' && tv.hijo : tv.nombre === 'Timón'), `${et}: ${tv && tv.nombre} (${tv && tv.vuelta && tv.vuelta.estado}, paso ${tv && tv.vuelta && tv.vuelta.paso}) a ${tv && tv.d} m dice «${fr.slice(0, 50)}…»`);
      await cap('POL-05-timon'); }
    await g.context().close();
  }
  console.log('      PN11b en ' + Math.round((Date.now() - t0) / 1000) + ' s');
  ok(errores.length === e0, 'PN11b: 0 errores de consola (' + errores.slice(e0).join(' | ').slice(0, 300) + ')');
}
/* PN12a (CA18 · E14): el año sin arconte (invierno de 590). E14 → en cuadro el sillón vacío y los 3 corrillos (el de la Montaña, vuelto
   hacia Solón), puestos cerrados, y el barco esperando en el Falero. E14a/b/c → cada salida con su escena: el barco se aleja con Solón;
   guardia de porras a tu puerta (y se queda); diez sillas en el ágora y los corrillos se deshacen. Al cerrar, cámara sobre el suelo sin
   nada delante. Uso: node test/politeia-ciudad.test.mjs --pn12a [--capturas] (a 2×: POL-15-anarquia[-tumbado], POL-15-irse, -tirano, -diez);
   PN12_VER=<carpeta> deja las mismas a 1× para mirar mientras se construye */
async function tramoPN12a() {
  const e0 = errores.length, t0 = Date.now();
  for (const [W, Hh] of [[390, 844], [844, 390]]) {
    const g = await abrirPagina(W, Hh, CAP ? 2 : 1), P = (f, a) => g.evaluate(f, a), V = () => P(() => window.__pciudad.anqVista()), pie = W < Hh, et = 'PN12a ' + (pie ? 'de pie' : 'tumbado');
    const cap = (n) => CAP || process.env.PN12_VER ? g.screenshot({ path: path.join(CAP ? DIR : process.env.PN12_VER, n + '.jpg'), type: 'jpeg', quality: 90 }) : null;
    await P(() => { window.__pciudad.saltarGuia(); window.__pciudad.salAlto = 6.5; });   // cada fase se para a los 6,5 s (ya llegó la guardia y salieron las sillas) hasta que la prueba la pasa
    ok(await P(() => window.__pciudad.escena('E14')), et + ': E14 abre el invierno de 590 en el ágora'); await esperar(g, 4000);
    let v = await V(); ok(v && v.activo && v.sillonVis && v.corrillosVis === 3 && v.callan >= 1 && v.telas === 6 && v.barco, `${et}: sillón vacío en cuadro (${v && v.sillonVis}), ${v && v.corrillosVis}/3 corrillos en cuadro (${v && v.callan} vuelto a Solón), ${v && v.telas} puestos cerrados, barco en el Falero (${v && v.barco})`);
    await cap(pie ? 'POL-15-anarquia' : 'POL-15-anarquia-tumbado');
    for (const [id, sid, nom] of [['E14a', 'viaje', 'irse'], ['E14b', 'tirano', 'tirano'], ['E14c', 'diez', 'diez']]) {
      ok(await P((x) => window.__pciudad.escena(x), id), `${et}: ${id} abre la salida «${sid}»`); await esperar(g, 1500);
      if (sid === 'viaje') { await P(() => window.__pciudad.salSaltar()); await esperar(g, 2500); v = await V(); const d1 = v.barcoDist; await esperar(g, 2500); v = await V();
        ok(v.fase === 'zarpa' && v.barcoVis && v.barcoDist > d1 && v.solonOculto, `${et}: Solón a bordo y el barco se aleja en cuadro (${d1} → ${v.barcoDist} m) · «${v.titulo}»`); }
      else if (sid === 'tirano') { await g.waitForFunction(() => window.__pciudad.anqVista().guardiaVis >= 4, null, { timeout: 25000, polling: 500 }).catch(() => {}); await esperar(g, 1500); v = await V(); ok(v.fase === 'guardia' && v.guardiaVis >= 3, `${et}: guardia de porras a tu puerta, ${v.guardiaVis}/${v.guardia} en cuadro · «${v.titulo}»`); }
      else { await g.waitForFunction(() => window.__pciudad.anqVista().sillasVis >= 10, null, { timeout: 25000, polling: 500 }).catch(() => {}); await esperar(g, 1500); v = await V(); ok(v.fase === 'sillas' && v.sillasVis >= 8 && !v.sillon, `${et}: ${v.sillasVis}/10 sillas en cuadro, sin sillón único · «${v.titulo}»`); }
      if (pie) await cap('POL-15-' + nom);
      await P(() => window.__pciudad.salSaltar()); await g.waitForFunction(() => !window.__pciudad.anqVista().fase, null, { timeout: 20000, polling: 400 }).catch(() => {}); await esperar(g, 2500);
      v = await V(); const cv = await P(() => window.__pciudad.camVista());
      if (sid === 'viaje') { await g.waitForFunction(() => !!document.querySelector('#pc-pagina:not([hidden])') || !!window.__pciudad.salto(), null, { timeout: 20000, polling: 400 }).catch(() => {}); const pc = await P(() => ({ pag: !!document.querySelector('#pc-pagina:not([hidden])'), cerro: window.__pciudad.viajeCerro || 0 })); ok(pc.cerro >= 1 && pc.pag, `${et}: tras irse, Solón no vuelve al espigón: se cierra la estación (${JSON.stringify(pc)})`); }
      const queda = sid === 'viaje' ? !v.barco : sid === 'tirano' ? v.guardia === 4 && v.guardiaVis >= 2 : v.sillas === 10 && v.corrillos === 0;
      ok(!v.fase && queda && cv.sobre > 1.5 && cv.delante === 0, `${et}: tras «${sid}» queda ${sid === 'viaje' ? 'sin barco' : sid === 'tirano' ? 'la guardia (' + v.guardiaVis + ' en cuadro)' : 'las diez sillas, sin corrillos'}; cámara ${cv.sobre} m sobre el suelo, nada delante (${cv.delante})`);
    }
    await g.context().close();
  }
  console.log('      PN12a en ' + Math.round((Date.now() - t0) / 1000) + ' s');
  ok(errores.length === e0, 'PN12a: 0 errores de consola (' + errores.slice(e0).join(' | ').slice(0, 300) + ')');
}
/* PN12b (CA24 · CA47 · E15 · E16): el salto 590→561 con ≥ 3 cambios en pantalla (casas en la ladera, templo, olivares) y Solón 73 a su puerta;
   la guardia de Pisístrato en la Asamblea (herido, ante el corro; Solón en contra en el diálogo, que cabe a 390 px) y sus tres salidas:
   dar (≥ 8 porras en la acrópolis), negar (armas a la puerta de Solón y corrillo armado en la Montaña) y vigilada (porras y hoplitas);
   al cerrar, cámara sobre el suelo sin nada delante; y, de pie, el cierre de la estación: salto, cortejo y «Ahora eres Fócilo».
   Uso: node test/politeia-ciudad.test.mjs --pn12b [--capturas] (a 2×: POL-16-salto-561[-tumbado], POL-29-solon-armas[-tumbado], POL-29-dar,
   POL-29-vigilada); PN12_VER=<carpeta> deja las mismas (y más) a 1× */
async function tramoPN12b() {
  const e0 = errores.length, t0 = Date.now();
  for (const [W, Hh] of [[390, 844], [844, 390]]) {
    const g = await abrirPagina(W, Hh, CAP ? 2 : 1), P = (f, a) => g.evaluate(f, a), pie = W < Hh, et = 'PN12b ' + (pie ? 'de pie' : 'tumbado'), V = () => P(() => window.__pciudad.guaVista());
    const cap = (n) => CAP || process.env.PN12_VER ? g.screenshot({ path: path.join(CAP ? DIR : process.env.PN12_VER, n + '.jpg'), type: 'jpeg', quality: 90 }) : null;
    const espera = (f, a, ms = 30000) => g.waitForFunction(f, a, { timeout: ms, polling: 400 }).catch(() => {});
    await P(() => window.__pciudad.saltarGuia());
    /* 1 · el salto largo: arriba, lo nuevo en pantalla; abajo, Solón a su puerta */
    ok(await P(() => { window.__pciudad.saltoAlto = 4; return window.__pciudad.escena('E15'); }), et + ': E15 arranca el salto 590 → 561');
    const dur = await P(() => window.__pciudad.salto().dur); let c = { casas: 0, templo: 0, olivos: 0 };
    for (const al of [dur - 5.5, dur - 4.5, dur - 3.5]) { await P((a) => { window.__pciudad.saltoAlto = a; }, al);   /* lo que cae a la vez en pantalla, en tres momentos de lo alto: el mejor */
      await espera((a) => { const s = window.__pciudad.salto(); return s && s.tt >= a; }, al, 90000); await esperar(g, 2000);
      const k = await P(() => window.__pciudad.saltoCambios()); if (Math.min(k.casas, 1) + k.templo + Math.min(k.olivos, 1) + (k.casas + k.olivos) / 100 > Math.min(c.casas, 1) + c.templo + Math.min(c.olivos, 1) + (c.casas + c.olivos) / 100) { c = k; await cap(pie ? 'POL-16-salto-561-ciudad' : 'POL-16-salto-561-ciudad-tumbado'); } }
    ok(c.casas >= 1 && c.templo === 1 && c.olivos >= 1, `${et}: CA24, en pantalla a la vez ${c.casas} casas nuevas en la ladera, ${c.templo} templo de piedra y ${c.olivos} olivos nuevos (≥ 3 cambios)`);
    await P((a) => { window.__pciudad.saltoAlto = a; }, dur - 0.95); await espera((a) => { const s = window.__pciudad.salto(); return s && s.tt >= a; }, dur - 0.95, 60000); await esperar(g, 2500);
    let v = await V(); const ti = await P(() => window.__pciudad.salto().titulo);
    ok(v.edad === 73 && v.baston && v.solonVis && /Solón, 73/.test(ti), `${et}: Solón, 73, con bastón y canas a su puerta en cuadro («${ti}»)`);
    await cap(pie ? 'POL-16-salto-561' : 'POL-16-salto-561-tumbado');
    await P(() => { window.__pciudad.saltoAlto = null; }); await espera(() => !window.__pciudad.salto(), null, 30000);
    /* 2 · la Asamblea de 561 */
    ok(await P(() => window.__pciudad.escena('E16')), et + ': E16 abre el verano de 561 en la Asamblea'); await esperar(g, 4000);
    v = await V(); ok(v.activo && v.pisVis && v.corroVis >= 5 && v.edad === 73, `${et}: Pisístrato herido en cuadro (${v.pisVis}) ante el corro (${v.corroVis}/9 en cuadro); Solón ${v.edad}`);
    await cap(pie ? 'POL-29-asamblea' : 'POL-29-asamblea-tumbado');
    const dl = await P(() => { const G = window.__pciudad; G.hablarCon('asamblea'); const b = document.querySelector('#pc-bocadillo'), bt = [...b.querySelectorAll('button')];
      return { txt: b.innerText, n: bt.filter((x) => /dil_guardia_/.test(x.dataset.a || '')).length, cabe: bt.every((x) => x.scrollWidth <= x.clientWidth + 1), alto: Math.round(b.getBoundingClientRect().height), ancho: Math.round(b.getBoundingClientRect().width) }; });
    ok(dl.n === 3 && dl.cabe && /patria cuanto pude/.test(dl.txt) && dl.ancho <= W, `${et}: diálogo con las 3 salidas cortas y Solón en contra (${dl.ancho}×${dl.alto} px): ${dl.txt.replace(/\s+/g, ' ').slice(0, 220)}`);
    if (pie) await cap('POL-29-dilema'); await P(() => window.__pciudad.responder(-1));
    /* 3 · las tres salidas */
    for (const [id, sid, f2, nom] of [['E16a', 'dar', 'acropolis', 'POL-29-dar'], ['E16b', 'negar', 'armas', 'POL-29-solon-armas'], ['E16c', 'vigilada', 'acropolis', 'POL-29-vigilada']]) {
      await P(() => { const M = POLITEIA_MOTOR.nueva({ semilla: 7 }); window.__M = M; window.__o.aplicarMotor(M); window.__pciudad.salAlto = window.__pciudad.guaFaseS - 0.4; });
      ok(await P((x) => window.__pciudad.escena(x), id), `${et}: ${id} abre la salida «${sid}»`); await esperar(g, 2000);
      await P(() => window.__pciudad.salSaltar()); await espera((n) => { const v = window.__pciudad.guaVista(); return v.fase === n && (v.porrasVis >= 8 || v.armasVis); }, f2); await esperar(g, 2500); v = await V();
      if (sid === 'dar') ok(v.fase === 'acropolis' && v.porrasVis >= 8, `${et}: ${v.porrasVis}/10 porras en la acrópolis en cuadro · «${v.titulo}»`);
      else if (sid === 'negar') ok(v.fase === 'armas' && v.armasVis && v.solonVis && v.toldoTapa <= 0.12, `${et}: Solón y sus armas a la puerta en cuadro (${v.armasVis}), sin toldo delante (tapa ${Math.round(v.toldoTapa * 100)} % del cuadro) · «${v.titulo}»`);
      else ok(v.fase === 'acropolis' && v.porrasVis >= 8 && v.hoplitasVis >= 6, `${et}: ${v.porrasVis} porras y ${v.hoplitasVis}/8 hoplitas enfrente en cuadro · «${v.titulo}»`);
      if (pie || sid === 'negar') await cap(pie ? nom : nom + '-tumbado');
      if (sid === 'negar') { await P(() => window.__pciudad.salSaltar()); await espera(() => window.__pciudad.guaVista().corrilloVis >= 4, null); await esperar(g, 2000); v = await V();
        ok(v.fase === 'montana' && v.corrilloVis >= 4, `${et}: corrillo armado en la Montaña, ${v.corrilloVis}/6 en cuadro · «${v.titulo}»`); if (process.env.PN12_VER && pie) await cap('POL-29-montana'); }
      await P(() => window.__pciudad.salSaltar()); await espera(() => !window.__pciudad.guaVista().fase, null, 20000); await esperar(g, 2500);
      v = await V(); const cv = await P(() => window.__pciudad.camVista());
      const queda = sid === 'dar' ? v.porras === 10 && v.hoplitas === 0 : sid === 'negar' ? v.armas && v.armasVis && v.corrillo === 6 : v.porras === 10 && v.hoplitas === 8;
      ok(!v.fase && queda && !v.pisistrato && cv.sobre > 1.5 && cv.delante === 0, `${et}: tras «${sid}» queda ${sid === 'negar' ? 'las armas a la puerta (en cuadro ' + v.armasVis + ')' : v.porras + ' porras' + (v.hoplitas ? ' y ' + v.hoplitas + ' hoplitas' : '')}; cámara ${cv.sobre} m sobre el suelo, nada delante (${cv.delante})`);
      if (process.env.PN12_VER) await cap('POL-29-' + sid + '-despues' + (pie ? '' : '-tumbado'));
      if (sid === 'negar' && pie) {   /* el cierre de la estación: salto, cortejo de Solón y la cara de Fócilo */
        await P(() => { const G = window.__pciudad; G.salAlto = null; G.responder(-1); G.hablarCon('casa'); const b = [...document.querySelectorAll('#pc-bocadillo button')], i = b.findIndex((x) => x.dataset.a === 'cerrar'); G.responder(+b[i].dataset.i); G.seguir(); });
        await espera(() => { const r = window.__pciudad.relevo(); return r && r.fase === 'cara'; }, null, 240000); await esperar(g, 2000);
        const r = await P(() => window.__pciudad.relevo());
        ok(r && r.causa === 'muerte' && /^En 560 hereda Fócilo, hijo de Solón, con 46 años/.test(r.linea), `${et}: CA47, al cerrar 561 encadena el cortejo de Solón y «${r && r.linea}»`);
        await espera(() => !window.__pciudad.relevo(), null, 60000); v = await V();
        ok(v.porras === 10, `${et}: CA19, en 546 las porras siguen en la acrópolis (${v.porras})`);
      }
    }
    await g.context().close();
  }
  console.log('      PN12b en ' + Math.round((Date.now() - t0) / 1000) + ' s');
  ok(errores.length === e0, 'PN12b: 0 errores de consola (' + errores.slice(e0).join(' | ').slice(0, 300) + ')');
}
/* PN12c (examen 7,92): el Dilema 6 lo dice Pisístrato (real, en primer plano, sin ánimo genérico) y «Ahora no» cabe entero a 390×844;
   el año sin arconte con el barco en el plano, sin los avisos de crisis encima mientras dura (vuelven al andar) y el sillón de mármol veteado;
   y la muerte de Solón con el relevo a Fócilo, abierta directa con la escena E17m. Uso: node test/politeia-ciudad.test.mjs --pn12c [--capturas]
   (a 2×: PN12c-dilema6, -anarquia, -anarquia-tumbado, -sillon, -muerte, -focilo); --antes deja solo PN12c-antes-dilema6 y -antes-anarquia */
async function tramoPN12c() {
  const e0 = errores.length, t0 = Date.now(), ANTES = process.argv.includes('--antes');
  for (const [W, Hh] of [[390, 844], [844, 390]]) {
    if (ANTES && W > Hh) break;
    const g = await abrirPagina(W, Hh, CAP ? 2 : 1), P = (f, a) => g.evaluate(f, a), pie = W < Hh, et = 'PN12c ' + (pie ? 'de pie' : 'tumbado');
    const cap = (n) => CAP || process.env.PN12_VER ? g.screenshot({ path: path.join(CAP ? DIR : process.env.PN12_VER, n + '.jpg'), type: 'jpeg', quality: 90 }) : null;
    const espera = (f, a, ms = 30000) => g.waitForFunction(f, a, { timeout: ms, polling: 400 }).catch(() => {});
    await P(() => window.__pciudad.saltarGuia());
    if (pie) {   /* 1 · el Dilema 6: habla Pisístrato */
      ok(await P(() => window.__pciudad.escena('E16')), et + ': E16 abre la Asamblea de 561'); await esperar(g, 3000);
      await P(() => window.__pciudad.hablarCon('asamblea')); await esperar(g, 3500);
      const d = await P(() => { const b = document.querySelector('#pc-bocadillo'), no = b.querySelector('.pc-no'), r = no.getBoundingClientRect(), v = window.__pciudad.guaVista();
        return { quien: b.querySelector('.pc-quien').innerText, frase: b.querySelector('.pc-frase').innerText, todo: b.innerText, noArr: Math.round(r.top), noAb: Math.round(r.bottom), alto: innerHeight, pisVis: v.pisVis, pisCam: v.pisCam, herCam: v.herCam }; });
      await cap(ANTES ? 'PN12c-antes-dilema6' : 'PN12c-dilema6');
      if (!ANTES) {
        ok(/Pisístrato/.test(d.quien) && /personaje real/.test(d.quien) && !/inventado|Heraldo/.test(d.quien), `${et}: habla Pisístrato, personaje real («${d.quien.replace(/\s+/g, ' ')}»)`);
        ok(/heridas/.test(d.frase) && /porras|guarden/.test(d.frase) && !/en paz|Aprovéchala|buen ánimo/.test(d.todo), `${et}: pide guardia, sin ánimo genérico: ${d.frase}`);
        ok(d.pisVis && d.pisCam < d.herCam, `${et}: Pisístrato en cuadro y en primer plano (${d.pisCam} m de la cámara; el heraldo, ${d.herCam} m)`);
        ok(d.noArr >= 0 && d.noAb <= d.alto, `${et}: «Ahora no» cabe entero (${d.noArr}–${d.noAb} px de ${d.alto})`);
      }
      await P(() => window.__pciudad.responder(-1));
    }
    /* 2 · el año sin arconte: barco en el plano, sin avisos encima; vuelven al andar */
    ok(await P(() => window.__pciudad.escena('E14')), et + ': E14 abre el invierno de 590'); await esperar(g, 4000);
    const av = () => P(() => { const c = document.querySelector('#pc-avisos'); return { n: c.querySelectorAll('button').length, vis: getComputedStyle(c).display !== 'none' && c.getBoundingClientRect().height > 0 }; });
    let v = await P(() => window.__pciudad.anqVista()), a = await av();
    await cap(ANTES ? 'PN12c-antes-anarquia' : pie ? 'PN12c-anarquia' : 'PN12c-anarquia-tumbado');
    if (ANTES) { await g.context().close(); continue; }
    ok(v.sillonVis && v.corrillosVis === 3 && v.barcoVis, `${et}: en el plano, sillón (${v.sillonVis}), ${v.corrillosVis}/3 corrillos y el barco en cuadro (${v.barcoVis})`);
    ok(a.n >= 1 && !a.vis, `${et}: los ${a.n} avisos de crisis, ocultos durante el plano`);
    ok(v.sillonVeta, `${et}: el sillón lleva textura de mármol veteado (${v.sillonVeta})`);
    if (pie) { await P(() => window.__pciudad.mirarSillon()); await esperar(g, 2500); await cap('PN12c-sillon'); }
    await g.mouse.click(W / 2, Hh * 0.75); await espera(() => { const c = document.querySelector('#pc-avisos'); return getComputedStyle(c).display !== 'none'; }, null, 15000);
    a = await av(); ok(a.n >= 1 && a.vis, `${et}: al andar, el plano acaba y vuelven los ${a.n} avisos`);
    if (pie) {   /* 3 · la muerte de Solón y el relevo a Fócilo (CA47) */
      await P(() => { window.__pciudad.relevoMundoS0 = window.__pciudad.relevoMundoS; window.__pciudad.relevoMundoS = 30; });   // el funeral dura lo que tarda la captura a 2×
      ok(await P(() => window.__pciudad.escena('E17m')), et + ': E17m cierra el verano de 561 y abre la muerte de Solón');
      await espera(() => { const r = window.__pciudad.relevo(); return r && r.fase === 'mundo' && r.tt > 3; }, null, 120000); await esperar(g, 1500);
      let r = await P(() => window.__pciudad.relevo());
      ok(r && r.causa === 'muerte' && r.lecho && /Solón ha muerto/.test(r.titulo), `${et}: el funeral de Solón, en su lecho («${r && r.titulo}», ${r && r.personas} personas)`);
      await cap('PN12c-muerte'); await P(() => { window.__pciudad.relevoMundoS = window.__pciudad.relevoMundoS0; });
      await espera(() => !window.__pciudad.relevo(), null, 120000); await esperar(g, 2500);
      const f = await P(() => ({ linea: document.querySelector('#pc-linea').textContent, nombre: window.__pciudad.solonEstado ? (window.__pciudad.solonEstado() || {}).nombre : null }));
      ok(/Fócilo, \d+/.test(f.linea), `${et}: después juegas con Fócilo: «${f.linea}»`);
      await cap('PN12c-focilo');
    }
    await g.context().close();
  }
  console.log('      PN12c en ' + Math.round((Date.now() - t0) / 1000) + ' s');
  ok(errores.length === e0, 'PN12c: 0 errores de consola (' + errores.slice(e0).join(' | ').slice(0, 300) + ')');
}
/* PN12d: tumbado, el Dilema 6 entero sin desplazar y el plano de 590 sin pared; el funeral de Solón con su año (560, 74), el salto 560 → 546
   después del relevo y Fócilo a los 60. Uso: node test/politeia-ciudad.test.mjs --pn12d [--capturas] [--antes] (a 2×: PN12d-dilema6-tum, -dilema6-pie,
   -590-tum, -funeral-pie, -salto-pie, -focilo-pie, -venda; con --antes, solo PN12d-antes-dilema6-tum, -antes-590-tum y -antes-funeral-pie) */
async function tramoPN12d() {
  const e0 = errores.length, t0 = Date.now(), ANTES = process.argv.includes('--antes'), pre = ANTES ? 'PN12d-antes-' : 'PN12d-';
  for (const [W, Hh] of [[844, 390], [390, 844]]) {
    const g = await abrirPagina(W, Hh, CAP ? 2 : 1), P = (f, a) => g.evaluate(f, a), pie = W < Hh, et = 'PN12d ' + (pie ? 'de pie' : 'tumbado');
    const cap = (n) => CAP ? g.screenshot({ path: path.join(DIR, pre + n + '.jpg'), type: 'jpeg', quality: 88 }) : null;
    const espera = (f, a, ms = 30000) => g.waitForFunction(f, a, { timeout: ms, polling: 400 }).catch(() => {});
    await P(() => window.__pciudad.saltarGuia());
    if (!ANTES || !pie) {   /* 1 · el Dilema 6: todas las opciones y «Ahora no» enteras, sin desplazar; Pisístrato a la derecha */
      ok(await P(() => window.__pciudad.escena('E16')), et + ': E16 abre la Asamblea de 561'); await esperar(g, 3000);
      await P(() => window.__pciudad.hablarCon('asamblea')); await esperar(g, 3500);
      const d = await P(() => { const b = document.querySelector('#pc-bocadillo'), rb = b.getBoundingClientRect(), bs = [...b.querySelectorAll('button')].filter((x) => x.offsetParent).map((x) => x.getBoundingClientRect());
        const enteros = bs.every((r) => r.top >= rb.top - 1 && r.bottom <= rb.bottom + 1 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth);
        const solapan = bs.some((r, i) => bs.some((q, j) => j > i && r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1));
        return { n: bs.length, enteros, solapan, scroll: b.scrollHeight - b.clientHeight, der: Math.round(rb.right), W: innerWidth, v: window.__pciudad.guaVista() }; });
      await cap(pie ? 'dilema6-pie' : 'dilema6-tum');
      if (!ANTES) {
        ok(d.n >= 4 && d.enteros && !d.solapan && d.scroll <= 1, `${et}: las ${d.n} opciones y «Ahora no», enteras y sin desplazar (sobra ${d.scroll} px)`);
        ok(d.v.pisVis, `${et}: Pisístrato en cuadro`);
        if (!pie) ok(d.der <= d.W * 0.6, `${et}: el bocadillo a la izquierda, dejando la derecha a Pisístrato (acaba en ${d.der} de ${d.W} px)`);
        if (pie) { await P(() => { document.querySelector('#pc-bocadillo').style.visibility = 'hidden'; }); await esperar(g, 600); await cap('venda');
          await P(() => { document.querySelector('#pc-bocadillo').style.visibility = ''; }); }
      }
      await P(() => window.__pciudad.responder(-1)); await esperar(g, 800);
    }
    if (!pie) {   /* 2 · tumbado, el plano de 590: sillón, corrillos y barco, sin pared */
      ok(await P(() => window.__pciudad.escena('E14')), et + ': E14 abre el invierno de 590'); await esperar(g, 4000);
      const v = await P(() => window.__pciudad.anqVista()); await cap('590-tum');
      if (!ANTES) ok(v.sillonVis && v.corrillosVis === 3 && v.barcoVis && !(v.pared > 0.1), `${et}: sillón (${v.sillonVis}), ${v.corrillosVis}/3 corrillos, barco (${v.barcoVis}); pared ${v.pared}`);
    } else {   /* 3 · el funeral con el año de la muerte; después el salto 560 → 546 y Fócilo a los 60 */
      await P(() => { window.__pciudad.relevoMundoS0 = window.__pciudad.relevoMundoS; window.__pciudad.relevoMundoS = 30; });
      ok(await P(() => window.__pciudad.escena('E17m')), et + ': E17m abre la muerte de Solón');
      await espera(() => { const r = window.__pciudad.relevo(); return r && r.fase === 'mundo' && r.tt > 3; }, null, 120000); await esperar(g, 1500);
      const l1 = await P(() => document.querySelector('#pc-linea').textContent); await cap('funeral-pie');
      if (ANTES) { await g.context().close(); continue; }
      ok(/560 a\.C\. · Muere Solón, 74/.test(l1) && !/546/.test(l1), `${et}: en el funeral, arriba el año de la muerte: «${l1}»`);
      await P(() => { window.__pciudad.relevoMundoS = 0.5; window.__pciudad.relevoCaraS = 30; document.querySelector('#pc-salto').click(); });
      await espera(() => { const r = window.__pciudad.relevo(); return r && r.fase === 'cara'; }, null, 60000); await esperar(g, 1500);
      const rot = await P(() => document.querySelector('#pc-salto p').textContent);
      ok(/En 560 hereda Fócilo, hijo de Solón, con 46 años/.test(rot), `${et}: el rótulo del relevo: «${rot}»`);
      await P(() => { window.__pciudad.saltoAlto = 3.5; document.querySelector('#pc-salto').click(); });
      await espera(() => /560 → 546/.test(document.querySelector('#pc-salto b').textContent), null, 60000); await esperar(g, 2500);
      const s = await P(() => ({ b: document.querySelector('#pc-salto b').textContent, l: document.querySelector('#pc-linea').textContent })); await cap('salto-pie');
      ok(/560 → 546: pasan catorce años/.test(s.b) && !/546/.test(s.l), `${et}: después del relevo, el salto «${s.b}» (arriba «${s.l}»)`);
      await P(() => { window.__pciudad.saltoAlto = null; window.__pciudad.relevoMundoS = window.__pciudad.relevoMundoS0; window.__pciudad.relevoCaraS = 6.5; });
      await espera(() => document.querySelector('#pc-salto').hidden && !window.__pciudad.relevo(), null, 120000); await esperar(g, 2500);
      const l2 = await P(() => document.querySelector('#pc-linea').textContent); await cap('focilo-pie');
      ok(/Otoño · 546 a\.C\. · Fócilo, 60/.test(l2), `${et}: solo al acabar el salto, «${l2}»`);
    }
    await g.context().close();
  }
  console.log('      PN12d en ' + Math.round((Date.now() - t0) / 1000) + ' s');
  ok(errores.length === e0, 'PN12d: 0 errores de consola (' + errores.slice(e0).join(' | ').slice(0, 300) + ')');
}
const PN9B = process.argv.includes('--pn9b');
const PN10A = process.argv.includes('--pn10a'), PN10B = process.argv.includes('--pn10b');   // PN9b: solo el relevo, la glosa y Timón (≈ 3 min); --pn9 pasa los dos tramos
try {
  if (process.argv.includes('--pn12d')) await tramoPN12d(); else if (process.argv.includes('--pn12c')) await tramoPN12c(); else if (process.argv.includes('--pn12b')) await tramoPN12b(); else if (process.argv.includes('--pn12a')) await tramoPN12a(); else if (process.argv.includes('--pn11b')) await tramoPN11b(); else if (process.argv.includes('--pn11a')) await tramoPN11a(); else if (process.argv.includes('--pn10d')) await tramoPN10d(); else if (process.argv.includes('--pn10c')) await tramoPN10c(); else if (PN10B) await tramoPN10b(); else if (PN10A) await tramoPN10a(); else if (PN9B) await tramoPN9b(); else if (PN9) { await tramoPN9(); await tramoPN9b(); } else {
  // ---------- vertical 390x844 ----------
  const p = SOLO.length ? null : await abrirPagina(390, 844);
  if (p) {
  ok(await p.evaluate(() => !!document.querySelector('#pc-ciudad canvas#pc-lienzo')), 'se abre #pc-ciudad con su canvas');
  const linea = (await p.locator('#pc-linea').innerText()).trim();
  const esperada = await p.evaluate(() => { const r = POLITEIA_MOTOR.resumen(window.__M); return r.estacion.charAt(0).toUpperCase() + r.estacion.slice(1) + ' · ' + Math.abs(r.anio) + ' a.C. · ' + r.gobernante + ', ' + r.edad + ' · ' + '☀'.repeat(r.ratos) + ' ' + r.ratos + ' ratos'; });
  const lineaTxt = await p.evaluate(() => document.querySelector('#pc-linea').textContent);
  ok(lineaTxt === esperada && lineaTxt === 'Primavera · 594 a.C. · Solón, 40 · ☀☀☀☀ 4 ratos', 'PN7 la línea de arriba dice estación, año, gobernante, edad y ratos del motor: «' + lineaTxt + '»');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sin desplazamiento horizontal');
  ok(await p.locator('#pc-salir').isVisible(), 'botón «Salir» visible');
  const fps = await p.evaluate(() => window.__pciudad.fps); console.log('      fps (por software): ' + fps);
  await p.evaluate(() => window.__pciudad.ponEn('agora')); await esperar(p, 3000); await foto(p, '1-agora-pie');
  await p.evaluate(() => window.__pciudad.irA('agora')); await esperar(p, 800);

  // tocar el suelo (un punto del camino proyectado) mueve al gobernante
  const g0 = await gob(p);
  { const az = await p.evaluate(() => window.__pciudad.cam.az); await andar(p, g0.x - Math.sin(az) * 7, g0.z - Math.cos(az) * 7, 3500); }   // PN7b: un punto delante de la cámara (la cámara al hombro gira hacia quien busca la guía)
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
    /* PN8: el aro del paso a se elige cuando Solón ha salido de su puerta y la cámara está al hombro (guiaOk): se espera a que exista */
    await g.waitForFunction(() => !!window.__pciudad.aroGuia(), null, { timeout: 30000 }).catch(() => {});
    { const ar = await P(() => { const A = window.__pciudad.aroGuia(); if (!A) return null; const [sx, sy] = window.__pciudad.aPantalla(A.x, A.z); return { v: A.visible, fx: sx / innerWidth, fy: sy / innerHeight }; });
      ok(ar && ar.v && ar.fy >= 0.25 && ar.fy <= 0.7 && ar.fx >= 0.05 && ar.fx <= 0.95, 'paso a: el aro va en el suelo y proyecta dentro de la pantalla (' + (ar ? Math.round(ar.fx * 100) + '% ancho, ' + Math.round(ar.fy * 100) + '% alto' : 'sin aro') + ')'); }
    ok(await P(() => window.__pciudad.esperan().length > 0 && getComputedStyle(document.querySelector('#pc-saltar')).display !== 'none'), 'hay aro dorado y el botón «Saltar guía»');
    await esperar(g, 5000); if (CAP3) { fs.mkdirSync(CAP3, { recursive: true }); await g.screenshot({ path: path.join(CAP3, 'e3-guia.jpg'), type: 'jpeg', quality: 85 }); }
    let llego = false; { const A = await P(() => window.__pciudad.aroGuia()); if (A) { await P(([x, z]) => { const G = window.__pciudad; G.estado.destino = { x, z }; }, [A.x, A.z]); for (let i = 0; i < 20 && !llego; i++) { await esperar(g, 700); llego = await P(() => window.__pciudad.guia()) === 'b'; } } }
    ok(llego, 'PN7 paso a: al llegar junto al aro, paso b (Timón)');
    ok(/Timón/.test(await P(() => document.querySelector('#pc-guia').innerText)) && await P(() => window.__pciudad.aros().includes('puerta')), 'PN7 paso b: la pista nombra a Timón y él tiene el aro dorado');
    await P(() => { window.__pciudad.reaccionMs = 60000; window.__pciudad.hablarCon('puerta'); });
    ok(await P(() => window.__pciudad.guia()) === 'c', 'al hablar con Timón la guía pasa al paso c (mapa)');
    await P(() => window.__pciudad.responder(-1)); await esperar(g, 600);
    ok(await P(() => document.querySelector('#pc-mapa').classList.contains('pc-pulsa') && /Megacles/.test(document.querySelector('#pc-guia').innerText)), 'paso c: el botón del mapa pulsa y la pista dice que Megacles espera');
    await P(() => window.__pciudad.mapa(true)); await esperar(g, 500);
    ok(await P(() => window.__pciudad.guia()) === 'd' && await P(() => document.querySelector('.pc-rot[data-id="nobles"]').classList.contains('pc-espera') && !document.querySelector('.pc-rot[data-id="agora"]').classList.contains('pc-espera')), 'al abrir el mapa: paso d, las Casas nobles resaltadas');
    await P(() => window.__pciudad.irA('nobles')); ok(await P(() => window.__pciudad.guia()) === 'e' && await P(() => window.__pciudad.aros().includes('nobles')), 'al ir a las Casas nobles: paso e, aro bajo Megacles');
    await P(() => window.__pciudad.hablarCon('nobles')); await esperar(g, 300);
    ok(await P(() => window.__pciudad.guia()) === 'f', 'al hablar con Megacles: paso f (la Asamblea)');
    await P(() => window.__pciudad.responder(0)); await P(() => window.__pciudad.responder(-1)); await esperar(g, 300);
    ok(await P(() => window.__pciudad.aros().includes('asamblea') && /☀☀☀ 3 ratos/.test(document.querySelector('#pc-linea').textContent)), 'PN7 E6: tras decidir con Megacles, aro dorado en la Asamblea y arriba «☀☀☀ 3 ratos»');
    await P(() => window.__pciudad.irA('asamblea'));
    await P(() => window.__pciudad.hablarCon('asamblea')); await esperar(g, 300);
    const botones = await P(() => [...document.querySelectorAll('#pc-bocadillo button[data-i]')].map(e => e.innerText.replace(/\n/g, ' | ')));
    console.log('      botones del heraldo: ' + botones.join(' // '));
    const iLey = botones.findIndex(t => /cargas|clases|apelación/i.test(t)), iAcc = iLey >= 0 ? iLey : 0;
    await P(i => window.__pciudad.responder(i), iAcc); await esperar(g, 300);
    const cam1 = await P(() => document.querySelector('#pc-guia').innerText);
    console.log('      línea de cambios: «' + cam1 + '»');
    ok(cam1.length > 0 && !/\d/.test(cam1) && await P(() => window.__pciudad.guia()) === 'g', 'tras decidir: línea de cambios en palabras sin cifras y paso g (a casa)');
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

  // ---------- PN7: los tres primeros minutos (CA1, CA2, CA27, CA31, CA33), de pie 390×844 ----------
  if (!SOLO.length) {
    const g = await abrirPagina(390, 844, 1, true), P = (f, ...a) => g.evaluate(f, ...a);
    // CA1: Solón se presenta de cerca en su puerta con 3 frases de ≤ 25 palabras; se pasan tocando
    const i0 = await P(() => { const r = { i: window.__pciudad.intro(), F: window.__pciudad.introFrases, ms: window.__pciudad.introMs, txt: document.querySelector('#pc-intro .pc-intro-frase').textContent }; window.__pciudad.introMs = 600000; window.__pciudad.introSigue(); window.__pciudad.introVuelve(); return r; });   // por software va lento: aquí no pasan solas
    ok(i0.i === 0 && i0.F.length === 3 && i0.F.every(f => f.split(/\s+/).length <= 25), 'CA1 al entrar, Solón se presenta: 3 frases de ≤ 25 palabras (' + i0.F.map(f => f.split(/\s+/).length).join(', ') + ' palabras)');
    ok(/pobres/.test(i0.F[0]) && /venden/.test(i0.F[0]) && /ricos/.test(i0.F[1]) && /miedo/.test(i0.F[1]) && /elegido árbitro/.test(i0.F[2]), 'CA1 las frases: los pobres vendidos por deudas, los ricos con miedo, «me han elegido árbitro»');
    ok(i0.ms * 3 <= 20000, 'CA1 sin tocar, las tres pasan solas en ≤ 20 s (' + (i0.ms * 3 / 1000) + ' s)');
    await asentada(g);
    const pi = await P(() => window.__pciudad.planoInfo());
    ok(pi && pi.quien === 'Solón' && pi.frente >= 0.5 && pi.delante === 0 && pi.detras >= 1 && pi.alto <= 1.2, 'CA1 de cerca y de frente, sin nada delante ni muro a < 1 m detrás (' + JSON.stringify(pi) + ')');
    for (let k = 0; k < 3; k++) { const b = await g.locator('#pc-intro').boundingBox(); await g.touchscreen.tap(b.x + b.width / 2, b.y + b.height * 0.3); await esperar(g, 250); }
    ok(await P(() => window.__pciudad.intro() === null && window.__pciudad.guia() === 'a'), 'CA1 tres toques pasan la presentación y empieza la guía');
    // CA31 y CA33: el primer paso, al hombro y con solo dos botones fijos
    await esperar(g, 6000);
    const h = await P(() => { const G = window.__pciudad; return { alto: G.altoGobernante(), bot: G.botonesFijos(), az: G.cam.az, yaw: G.gobernante().yaw }; });
    const espalda = Math.cos(h.az - (h.yaw + Math.PI));
    ok(h.alto >= 90, 'CA31 en el primer paso Solón mide ' + h.alto + ' px de alto (≥ 90 a 390×844)');
    ok(espalda >= 0.3, 'CA31 la cámara está detrás de él, al hombro (coseno con su espalda ' + espalda.toFixed(2) + ')');
    ok(h.bot.length <= 2 && h.bot.every(t => /Salir|mapa/i.test(t)), 'CA33 en la ciudad solo hay botones fijos de mapa y salir: ' + h.bot.join(' · '));
    // CA27: ningún primer plano de espaldas ni con muro a < 1 m detrás de la cara, con los 8 interlocutores
    await P(() => { window.__pciudad.saltarGuia(); window.__pciudad.reaccionMs = 600000; });
    for (const id of ['puerta', 'nobles', 'asamblea', 'consejo', 'agora', 'santuario', 'casa', 'puerto']) {
      await P(id => { window.__pciudad.responder(-1); window.__pciudad.hablarCon(id); }, id); await asentada(g);
      const r = await P(() => window.__pciudad.planoInfo());
      ok(r && r.frente >= 0.5 && r.delante === 0 && r.detras >= 1 && r.alto <= 1.2, 'CA27 primer plano de ' + (r && r.quien) + ': de frente y con hueco detrás (' + JSON.stringify(r) + ')');
    }
    const fr = await P(() => { const G = window.__pciudad; G.escena('E4'); const a = document.querySelector('#pc-bocadillo').innerText; G.escena('E5'); const b = document.querySelector('#pc-bocadillo').innerText; G.responder(-1); G.saltarGuia(); return [a, b]; });
    ok(/Timón/.test(fr[0]) && /Si no pago en otoño, me venden a mí y a mi hijo/.test(fr[0]), 'E4 Timón, junto a su piedra: «Si no pago en otoño, me venden a mí y a mi hijo»');
    ok(/Megacles/.test(fr[1]) && /Quitar las deudas es robarnos\. Hazlo y no cuentes con mi casa/.test(fr[1]), 'E5 Megacles: «Quitar las deudas es robarnos. Hazlo y no cuentes con mi casa»');
    // CA2: cada acción baja un sol en la línea de arriba, en 50 acciones seguidas
    const c2 = await P(() => {
      const G = window.__pciudad, soles = () => (document.querySelector('#pc-linea').textContent.match(/☀/g) || []).length, num = () => +(document.querySelector('#pc-linea').textContent.match(/(\d+) ratos?$/) || [0, -1])[1];
      const forma = /^(Primavera|Verano|Otoño|Invierno) · \d+ a\.C\. · [A-ZÁÉÍÓÚ][\wáéíóúñ]+, \d+ · (☀+ )?\d+ ratos?$/;
      let bien = 0, mal = [], n = 0, cierres = 0, vueltas = 0; const nuevas = [];
      const ids = ['asamblea', 'nobles', 'agora', 'consejo', 'santuario', 'puerto', 'casa'];
      while (n < 50 && vueltas++ < 400) {
        if (G.pagina()) { if (!G.seguir()) G.repetir(); nuevas.push(document.querySelector('#pc-linea').textContent); continue; }
        G.responder(-1); const id = ids[vueltas % ids.length]; G.hablarCon(id);
        const bs = [...document.querySelectorAll('#pc-bocadillo button[data-i]')].filter(b => +b.dataset.i >= 0 && !/cerrar la estación|Retirarte/i.test(b.innerText));
        if (!bs.length) continue;
        const a0 = soles(), t0 = document.querySelector('#pc-linea').textContent; G.responder(+bs[0].dataset.i); n++;
        const a1 = soles(), t1 = document.querySelector('#pc-linea').textContent, cerro = !!G.pagina();
        if (cerro) cierres++;
        if (a1 === a0 - 1 && num() === a1 && forma.test(t1) && t1.split(' · ').slice(0, 2).join() === t0.split(' · ').slice(0, 2).join()) bien++; else mal.push(t0 + ' → ' + t1);
      }
      return { n, bien, mal: mal.slice(0, 3), cierres, nuevas };
    });
    ok(c2.n === 50 && c2.bien === 50, 'CA2 en ' + c2.n + ' acciones la línea de arriba baja un sol cada vez: ' + c2.bien + '/' + c2.n + ' (' + c2.cierres + ' cierres de estación' + (c2.mal.length ? '; mal: ' + c2.mal.join(' | ') : '') + ')');
    ok(c2.nuevas.length > 0 && c2.nuevas.every(t => /☀☀☀☀ 4 ratos$/.test(t)), 'CA2 tras cada cierre, la estación nueva empieza con cuatro soles (' + c2.nuevas.length + ' veces; p. ej. «' + c2.nuevas[c2.nuevas.length - 1] + '»)');
    // las escenas se abren directas (para el examinador)
    const es = await P(() => { const G = window.__pciudad, o = {}; o.E2 = G.escena('E2') && G.intro() === 0; o.E3 = G.escena('E3') && G.guia() === 'a'; o.E4 = G.escena('E4') && /Timón/.test(document.querySelector('#pc-bocadillo').innerText); o.E5 = G.escena('E5') && /Megacles/.test(document.querySelector('#pc-bocadillo').innerText);
      o.E6 = G.escena('E6') && /☀☀☀ 3 ratos$/.test(document.querySelector('#pc-linea').textContent); return o; });
    /* PN8: el aro se enciende en el cuadro siguiente (antes salía ya encendido porque el heraldo esperaba por la crisis; con el dilema 1 espera por la guía) */
    await esperar(g, 1500); es.E6 = es.E6 && await P(() => window.__pciudad.aros().includes('asamblea'));
    ok(Object.values(es).every(Boolean), 'PN7 las escenas E2–E6 se abren directas con __pciudad.escena(): ' + JSON.stringify(es));
    /* PN8: E7 (heraldo), E11 (último rato con su aviso), E12 (fin de estación en el mundo); las salidas dicen a quién enfadan */
    const e8 = await P(() => { const G = window.__pciudad, bo = () => document.querySelector('#pc-bocadillo').innerText, o = {};
      o.E7 = G.escena('E7') && /Heraldo/.test(bo()) && /gasta 1\s*rato/.test(bo());
      o.E5enfada = G.escena('E5') && /enfada a la (Llanura|Costa|Montaña)/.test(bo());
      o.E11 = G.escena('E11') && /Último rato: luego vuelves a casa/.test(bo()) && /☀ 1 rato$/.test(document.querySelector('#pc-linea').textContent) && /gasta el último\s*rato/.test(bo());
      o.E12 = G.escena('E12') && !!G.vuelo() && /Seguir: verano/.test(G.pagina() || '');
      const pg = document.querySelector('#pc-pagina'), cj = pg.querySelector('.pc-caja').getBoundingClientRect(), pr = pg.getBoundingClientRect();
      o.franja = pg.classList.contains('pc-mundo') && cj.top > innerHeight * 0.55 && cj.bottom <= innerHeight && pr.height < innerHeight * 0.45;
      o.lineas = pg.querySelectorAll('.pc-caja p').length; o.sinBocadillo = !document.querySelector('#pc-bocadillo').classList.contains('pc-abierto');
      G.seguir(); o.tras = !G.vuelo() && G.pagina() === null && G.motor().estacion === 'verano'; return o; });
    ok(e8.E7 && e8.E5enfada && e8.E11, 'PN8 E7 heraldo con su dilema; las salidas dicen a quién enfadan; E11 con «Último rato: luego vuelves a casa» (' + JSON.stringify(e8) + ')');
    ok(e8.E12 && e8.franja && e8.lineas <= 3 && e8.sinBocadillo && e8.tras, 'PN8 CA48 E12: fin de estación en el mundo (vuelo de cámara), franja abajo con ≤ 3 líneas y «Seguir: verano» que la cierra (' + JSON.stringify(e8) + ')');
    await g.close();
    /* PN8 (fallo 2): un toque con la cámara girando entre el dedo abajo y el dedo arriba elige a quien estaba bajo el dedo al bajarlo */
    { const t = await abrirPagina(390, 844, 1), PT = (f, ...a) => t.evaluate(f, ...a);
      await PT(() => { window.__pciudad.saltarGuia(); window.__pciudad.ponSolon('puerta', 6, 0.4); }); await esperar(t, 2500);
      const r = await PT(async () => { const G = window.__pciudad, L = document.querySelector('canvas'), s = G.cuerpo('puerta', 1.0), t0 = performance.now(), ev = (ty) => L.dispatchEvent(new PointerEvent(ty, { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: s[0], clientY: s[1], bubbles: true }));
        ev('pointerdown'); G.cam.az += 0.9; await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))); const s2 = G.cuerpo('puerta', 1.0), movio = !s2 || Math.hypot(s2[0] - s[0], s2[1] - s[1]);
        ev('pointerup'); return { movio: typeof movio === 'number' ? Math.round(movio) : 'fuera', ms: Math.round(performance.now() - t0), elegida: G.elegida() || G.hablandoCon() }; });
      ok(r.ms >= 800 || (r.elegida === 'puerta' && (r.movio === 'fuera' || r.movio > 30)), 'PN8 toque con la cámara girando: elige a Timón aunque en pantalla ya se movió (' + JSON.stringify(r) + ')' + (r.ms >= 800 ? ' [sin probar: tardó más de 0,8 s]' : ''));
      await t.close(); }
  }

  // ---------- PN7b: el recorrido REAL, desde la portada y con gestos de verdad (de pie 390×844 y tumbado 844×390) ----------
  /* portada → «Politeia» → tarjeta «Atenas, 594 a.C.» → pasar la presentación tocando → tocar el suelo junto al aro → Timón (tocarle)
     → mapa → «Casas nobles» → Megacles (tocarle, decidir) → mapa → «Asamblea». En cada parada: Solón ≥ 90 px (CA31), cámara baja
     (no cenital), el aro de la guía en pantalla y sin tapar o una flecha al borde que apunta a él, y quien busca la guía en pantalla. */
  if ((!SOLO.length || SOLO.includes(7)) && !SOLO_F) for (const [W, Hh, suf] of [[390, 844, ''], [844, 390, '-tumbado']]) {
    const PN7B = process.argv.includes('--pn7'), dsf = 1, nom = W > Hh ? 'tumbado' : 'de pie';
    const ctx = await br.newContext({ viewport: { width: W, height: Hh }, deviceScaleFactor: dsf, hasTouch: true, serviceWorkers: 'block' });
    const g = await ctx.newPage(), P = (f, ...a) => g.evaluate(f, ...a);
    g.on('pageerror', e => errores.push('pageerror: ' + e.message)); g.on('console', m => { if (m.type() === 'error') errores.push('consola: ' + m.text()); }); g.on('dialog', d => d.accept());
    const capB = async (n) => { if (PN7B && VIEJAS) { fs.mkdirSync(DIR, { recursive: true }); await g.screenshot({ path: path.join(DIR, 'PN7b-' + n + suf + '.jpg'), type: 'jpeg', quality: 88 }); } };
    const toca = async (sel) => { const b = await g.locator(sel).first().boundingBox(); if (!b) return false; await g.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); return true; };
    const fijo = async (voz) => { let a = await P(v => window.__pciudad.enPantalla(v), voz); for (let i = 0; i < 20; i++) { await esperar(g, 800); const b = await P(v => window.__pciudad.enPantalla(v), voz); if (b && a && Math.abs(b.x - a.x) < 4 && Math.abs(b.y1 - a.y1) < 4) return b; a = b; } return a; };   // espera a que la cámara deje de girar
    /* mantener el dedo y arrastrar: con el puntero real de Playwright (a escala 1). A 2× (capturas) cada imagen tarda 3-4 s por software y el
       navegador entrega tarde los movimientos: el gesto se hace con eventos de puntero dentro de la página, en orden, sobre el mismo lienzo */
    const sint = (pasos) => P(async (ps) => { const L = document.getElementById('pc-lienzo'), ev = (t, x, y) => L.dispatchEvent(new PointerEvent(t, { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, bubbles: true }));
      for (const [t, x, y, ms] of ps) { ev(t, x, y); if (ms) await new Promise(r => setTimeout(r, ms)); } }, pasos);
    const tocar = async (x, y) => { await sint([['pointerdown', x, y, 0], ['pointerup', x, y, 0]]); for (let i = 0; i < 40; i++) { await esperar(g, 700); if (await P(() => document.querySelector('#pc-bocadillo').classList.contains('pc-abierto'))) break; } };   // PN7f: hablar es tocar (abajo y arriba); si está lejos, Solón va y habla al llegar
    const arrastrar = async (x, y, dx, n) => { const X = (i) => Math.max(4, Math.min(W - 4, x + i * dx)); if (dsf > 1) return sint([['pointerdown', x, y, 0], ...Array.from({ length: n }, (_, i) => ['pointermove', X(i + 1), y, 0])]); await g.mouse.move(x, y); await g.mouse.down(); for (let i = 1; i <= n; i++) { await g.mouse.move(X(i), y); await esperar(g, 60); } };
    const soltar = async (x, y) => { if (dsf > 1) return sint([['pointerup', x, y, 0]]); await g.mouse.up(); };   // por software cada imagen tarda ~1 s: se mantiene 2,5 s para que la página vea el gesto   // mantener el dedo (puntero real sobre el lienzo)
    const vista = () => P(() => { const G = window.__pciudad; return { alto: G.altoGobernante(), el: G.elevacion(), aro: G.vistaAro(), guia: G.guia() }; });
    const aroBien = (v) => v.aro.hay && ((v.aro.dentro && !v.aro.tapado) || v.aro.flecha);
    const quieto = async () => { for (let i = 0; i < 40; i++) { await esperar(g, 700); if (await P(() => !window.__pciudad.gobernante().anda && !window.__pciudad.estado.destino)) break; } await esperar(g, 2500); };   // por software va a ~1 imagen/s: deja asentarse la cámara
    await g.goto(URL0 + '/juegos.html', { waitUntil: 'load' });
    await g.evaluate(() => { try { localStorage.removeItem('aqvila-politeia-guia-v1'); } catch (e) { /* sin almacenamiento */ } });
    await g.waitForSelector('#menu [data-act="politeia"]', { timeout: 30000 }); await esperar(g, 1200);
    ok(await toca('#menu [data-act="politeia"]'), 'PN7b ' + nom + ': en la portada se toca «Politeia»');
    await g.waitForSelector('.pt-ep-tarj[data-ep="modo-pasear"]', { timeout: 20000 }).catch(() => {});
    ok(await toca('.pt-ep-tarj[data-ep="modo-pasear"]'), 'PN7b ' + nom + ': se toca la tarjeta «Atenas, 594 a.C.»');
    await g.waitForFunction(() => window.__pciudad && window.__pciudad.listo, null, { timeout: 60000 });
    await P(d => { window.__pciudad.dtMax = 0.6; window.__pciudad.reaccionMs = 2500 * d; window.__pciudad.guiaEsperaS = 30 * d * d; window.__pciudad.guiaCercaS = 25 * d * d; window.__pciudad.guiaAyudaS = 6 * d; window.__pciudad.introMs = 600000; window.__pciudad.introVuelve(); }, 2); await esperar(g, 1600);   /* PN7f: tiempos de la guía como a 2× aunque el navegador vaya a 1× */   // a 2× todo va 3-4 veces más lento
    // PN7c (fallo 7): un toque avanza exactamente una frase
    { const i0 = await P(() => window.__pciudad.intro()); await toca('#pc-intro'); await esperar(g, 900); const i1 = await P(() => window.__pciudad.intro());
      ok(i0 === 0 && i1 === 1, 'PN7c ' + nom + ': en la presentación, un toque pasa de la frase ' + (i0 + 1) + ' a la ' + (i1 === null ? 'fin' : i1 + 1) + ' (una sola)'); }
    for (let k = 0; k < 8 && await P(() => window.__pciudad.intro() !== null); k++) { await toca('#pc-intro'); await esperar(g, 700); }
    ok(await P(() => window.__pciudad.intro() === null && window.__pciudad.guia() === 'a'), 'PN7b ' + nom + ': tocando se pasa la presentación y empieza la guía');
    await g.waitForFunction(() => (window.__pciudad.cam.hablaT || 0) < 0.03 && window.__pciudad.aroGuia(), null, { timeout: 60000 }).catch(() => {}); await esperar(g, 5000);
    // 1 · a la puerta de casa: el aro del primer paso en pantalla y sin tapar; el ágora con gente y humo delante
    const v1 = await vista(), A1 = await P(() => window.__pciudad.aroGuia());
    ok(v1.aro.hay && v1.aro.dentro && !v1.aro.tapado, 'PN7b ' + nom + ': a la puerta, el aro del primer paso está en pantalla y sin tapar (' + JSON.stringify({ x: Math.round(v1.aro.x), y: Math.round(v1.aro.y), tapado: v1.aro.tapado }) + ')');
    ok(v1.alto >= 90 && v1.el < 0.6, 'PN7b ' + nom + ': a la puerta, Solón ' + v1.alto + ' px y cámara baja (elevación ' + v1.el.toFixed(2) + ' rad)');
    const ag = await P(() => { const G = window.__pciudad, mer = G.enPantalla('agora'); return { mer, humo: G.humoActivo() }; });
    ok(ag.mer && ag.mer.dentro, 'PN7b ' + nom + ': desde la puerta se ve el ágora (el mercader en pantalla) y hay humo (' + ag.humo + ')');
    /* PN7d: humo de verdad en el cuadro (opaco y ancho) y ninguna pared pegada a los tercios laterales (antes la casa de Solón, tumbado) */
    const hu = await P(() => window.__pciudad.humoEnPantalla()), pl = await P(() => window.__pciudad.paredLado()), m3 = (v) => v === null || v >= 3;
    ok(hu.n >= 1 && hu.op >= 0.6 && hu.ancho >= 20, 'PN7d ' + nom + ': en el primer paso hay humo en pantalla, opaco y ancho (' + hu.n + ' bocanadas, opacidad ' + hu.op + ', ' + hu.ancho + ' px)');
    ok(m3(pl.izq) && m3(pl.der), 'PN7d ' + nom + ': en el primer paso no hay ningún sólido a < 3 m en los tercios laterales (izq ' + (pl.izq ?? '> 8') + ' m, der ' + (pl.der ?? '> 8') + ' m)');
    await capB('1-salir-casa'); if (PN7B && VIEJAS) await g.screenshot({ path: path.join(DIR, 'PN7c-1-humo' + suf + '.jpg'), type: 'jpeg', quality: 88 });
    // 2 · el primer paso: tocar el suelo junto al aro (toque real en la pantalla)
    { const [sx, sy] = await P(([x, z]) => window.__pciudad.aPantalla(x, z), [A1.x, A1.z]); await g.touchscreen.tap(sx + 6, sy + 4); }
    await quieto();
    const v2 = await vista(), t2 = await P(() => window.__pciudad.enPantalla('puerta'));
    ok(v2.guia === 'b', 'PN7b ' + nom + ': tras el primer paso, la guía pide hablar con Timón (paso ' + v2.guia + ')');
    ok(v2.alto >= 90, 'PN7b ' + nom + ' CA31: tras el primer paso Solón mide ' + v2.alto + ' px (≥ 90)');
    ok(v2.el < 0.6, 'PN7b ' + nom + ': tras el primer paso la cámara no es cenital (elevación ' + v2.el.toFixed(2) + ' rad, < 0,6)');
    ok(t2 && t2.dentro && !t2.tapado, 'PN7b ' + nom + ': Timón está en pantalla y sin tapar (' + JSON.stringify(t2 && { x: Math.round(t2.x), alto: Math.round(t2.alto) }) + ')');
    ok(aroBien(v2), 'PN7b ' + nom + ': el aro de Timón se ve o hay flecha (' + JSON.stringify(v2.aro) + ')');
    await capB('2-timon-a-la-vista');
    // 3 · si giras la cámara y el aro se sale, una flecha al borde apunta a él; al soltar, la cámara vuelve a enseñar a Timón
    { let cx = W / 2, cy = Hh * 0.45; for (const [fx, fy] of [[0.7, 0.45], [0.75, 0.6], [0.7, 0.35], [0.8, 0.3], [0.5, 0.45], [0.6, 0.75]]) if (!await P(([x, y]) => window.__pciudad.hayPersona(x, y), [W * fx, Hh * fy])) { cx = W * fx; cy = Hh * fy; break; }   // el arrastre empieza donde no hay nadie (si no, por software se toma por «mantener el dedo»)
      await arrastrar(cx, cy, -16, 16); await esperar(g, dsf > 1 ? 6000 : 1500);
      const v3 = await vista(); ok(v3.aro.flecha || (v3.aro.dentro && !v3.aro.tapado), 'PN7b ' + nom + ': girando la cámara, si el aro sale de la pantalla aparece la flecha (' + (v3.aro.flecha ? 'flecha' : 'aro a la vista') + ')');
      await capB('3-aro-o-flecha'); await soltar(Math.max(4, cx - 16 * 16), cy); }
    let t3 = null; for (let i = 0; i < 20 * dsf && !(t3 && t3.dentro); i++) { await esperar(g, 800); t3 = await P(() => window.__pciudad.enPantalla('puerta')); }
    ok(t3 && t3.dentro, 'PN7b ' + nom + ': al soltar, la cámara vuelve a dejar ver a Timón');
    // PN7c (fallo 3): dedo quieto 0,6 s sobre Timón y luego arrastrar: era un arrastre, no queda conversación abierta y la guía sigue en «Timón»
    if (dsf === 1) { const t = await fijo('puerta'), y = (t.y0 + t.y1) / 2; await g.mouse.move(t.x, y); await g.mouse.down(); await esperar(g, 700); for (let i = 1; i <= 12; i++) { await g.mouse.move(t.x - i * 8, y); await esperar(g, 60); } await g.mouse.up(); await esperar(g, 1200);
      ok(await P(() => !document.querySelector('#pc-bocadillo').classList.contains('pc-abierto') && window.__pciudad.guia() === 'b'), 'PN7c ' + nom + ': pararse y arrastrar no deja una conversación abierta y la guía sigue pidiendo a Timón');
      /* una vecina (sin voz): «Ahora no» la cierra al momento y vuelve la pista de la guía */
      await P(() => window.__pciudad.hablarVecina()); await esperar(g, 600); const ab = await P(() => document.querySelector('#pc-bocadillo').classList.contains('pc-abierto'));
      await g.locator('#pc-bocadillo button[data-i="-1"]').click(); await esperar(g, 500);
      ok(ab && await P(() => !document.querySelector('#pc-bocadillo').classList.contains('pc-abierto') && window.__pciudad.guia() === 'b' && document.querySelector('#pc-guia').style.display !== 'none' && /Timón/.test(document.querySelector('#pc-guia').textContent)), 'PN7c ' + nom + ': con una vecina, «Ahora no» cierra al momento y vuelve la guía «Toca a Timón»');
      t3 = null; for (let i = 0; i < 20 && !(t3 && t3.dentro); i++) { await esperar(g, 800); t3 = await P(() => window.__pciudad.enPantalla('puerta')); } }
    // PN7c (fallo 5): sin hacer nada, a los ~6 s sale sobre Timón la etiqueta «Toca a Timón» (y Timón no ha hablado solo)
    { let vis = false; for (let i = 0; i < 60 && !vis; i++) { await esperar(g, 700); vis = await P(() => window.__pciudad.ayudaToca()); }
      const tx = await P(() => document.querySelector('#pc-toca b').textContent), cerrado = await P(() => !document.querySelector('#pc-bocadillo').classList.contains('pc-abierto'));
      ok(vis && cerrado && /Toca a Timón/.test(tx), 'PN7c ' + nom + ': parado junto a Timón aparece la ayuda del gesto («' + tx + '») y él no habla solo');
      /* PN7d: el círculo va encima de la cabeza de Timón y no pisa a Solón */
      const dc = await P(() => window.__pciudad.tocaCaja()), sc = await P(() => window.__pciudad.cajaSolon()), tt = await P(() => window.__pciudad.enPantalla('puerta'));
      const solapa = dc && !(dc.x1 <= sc.x0 || dc.x0 >= sc.x1 || dc.y1 <= sc.y0 || dc.y0 >= sc.y1);
      ok(dc && !solapa && (dc.y0 + dc.y1) / 2 < tt.y1, 'PN7d ' + nom + ': el círculo de ayuda está sobre la cabeza de Timón y sin tapar a Solón (' + JSON.stringify(dc && { x: Math.round((dc.x0 + dc.x1) / 2), y: Math.round((dc.y0 + dc.y1) / 2), cabezaTimon: Math.round(tt.y1), solon: [Math.round(sc.x0), Math.round(sc.x1)] }) + ')');
      if (PN7B && VIEJAS && !suf) await g.screenshot({ path: path.join(DIR, 'PN7c-2-ayuda-dedo.jpg'), type: 'jpeg', quality: 88 }); }
    // 4 · tocar a Timón
    { const t = await fijo('puerta'); await tocar(t.x, (t.y0 + t.y1) / 2); await esperar(g, 1500); }
    ok(/Timón/.test(await P(() => document.querySelector('#pc-bocadillo').innerText)) && await P(() => window.__pciudad.guia()) === 'c', 'PN7b ' + nom + ': tocándole, Timón habla y la guía manda al mapa');
    { const tb = await P(() => document.querySelector('#pc-bocadillo').innerText), bts = await P(() => [...document.querySelectorAll('#pc-bocadillo button[data-i]')].map((b) => b.innerText.replace(/\n/g, ' · ')));
      ok(/me venden a mí y a mi hijo/.test(tb), 'PN7c ' + nom + ' (fallo 6): la primera frase de Timón es la de la spec E4');
      ok(bts.length >= 2 && bts.some((t) => /Asamblea|Montaña/.test(t) && /cuesta \d/.test(t)), 'PN7c ' + nom + ' (fallo 4): Timón ofrece una respuesta con peso además de «Ahora no»: ' + bts.join(' | '));
      if (PN7B && VIEJAS && !suf) await g.screenshot({ path: path.join(DIR, 'PN7c-3-timon-respuestas.jpg'), type: 'jpeg', quality: 88 }); }
    await g.locator('#pc-bocadillo button[data-i]').last().click(); await esperar(g, 2500);
    // 5 · el mapa y las Casas nobles
    await toca('#pc-mapa'); await esperar(g, 5000);
    await g.waitForFunction(() => { const e = document.querySelector('.pc-rot.pc-btn[data-id="nobles"]'); return e && e.style.visibility === 'visible'; }, null, { timeout: 30000 }).catch(() => {});
    await toca('.pc-rot.pc-btn[data-id="nobles"]'); await quieto();
    const v5 = await vista(), m5 = await P(() => window.__pciudad.enPantalla('nobles'));
    ok(v5.guia === 'e' && m5 && m5.dentro && !m5.tapado, 'PN7b ' + nom + ': en las Casas nobles, Megacles en pantalla y sin tapar (paso ' + v5.guia + ')');
    ok(v5.alto >= 90 && v5.el < 0.6 && aroBien(v5), 'PN7b ' + nom + ': Solón ' + v5.alto + ' px, cámara baja (' + v5.el.toFixed(2) + ') y el aro de Megacles a la vista o con flecha');
    await capB('4-megacles');
    { const t = await fijo('nobles'); await tocar(t.x, (t.y0 + t.y1) / 2); await esperar(g, 1500); }
    { const tb = await P(() => document.querySelector('#pc-bocadillo').classList.contains('pc-abierto') ? document.querySelector('#pc-bocadillo').innerText : '(cerrado)'); ok(/Megacles/.test(tb), 'PN7b ' + nom + ': tocándole, Megacles habla (' + tb.slice(0, 40).replace(/\n/g, ' ') + ')'); if (!/Megacles/.test(tb)) await P(() => { window.__pciudad.responder(-1); window.__pciudad.hablarCon('nobles'); }); }
    await g.locator('#pc-bocadillo button[data-i="0"]').click(); await esperar(g, 4500);
    if (await P(() => !!window.__pciudad.pagina())) { await P(() => window.__pciudad.seguir()); await esperar(g, 1000); }
    if (await P(() => document.querySelector('#pc-bocadillo').classList.contains('pc-abierto') && !!document.querySelector('#pc-bocadillo button[data-i]'))) { await g.locator('#pc-bocadillo button[data-i]').last().click(); await esperar(g, 800); }
    ok(await P(() => window.__pciudad.guia()) === 'f' && /☀☀☀ 3 ratos/.test(await P(() => document.querySelector('#pc-linea').textContent)), 'PN7b ' + nom + ': tras decidir con Megacles, la guía lleva a la Asamblea y arriba quedan 3 ratos');
    // 6 · la Asamblea por el mapa: el aro del heraldo a la vista (delante de la tribuna, no detrás del muro) o con flecha
    await toca('#pc-mapa'); await esperar(g, 5000);
    await g.waitForFunction(() => { const e = document.querySelector('.pc-rot.pc-btn[data-id="asamblea"]'); return e && e.style.visibility === 'visible'; }, null, { timeout: 30000 }).catch(() => {});
    await toca('.pc-rot.pc-btn[data-id="asamblea"]'); await quieto();
    const v6 = await vista();
    ok(v6.aro.hay && v6.aro.dentro && !v6.aro.tapado, 'PN7b ' + nom + ': en la Asamblea el aro del heraldo está en pantalla y sin tapar (' + JSON.stringify({ x: Math.round(v6.aro.x), y: Math.round(v6.aro.y), tapado: v6.aro.tapado, flecha: v6.aro.flecha }) + ')');
    ok(v6.alto >= 90 && v6.el < 0.6, 'PN7b ' + nom + ': en la Asamblea Solón ' + v6.alto + ' px y cámara baja (' + v6.el.toFixed(2) + ')');
    await capB('5-asamblea-aro');
    // 7 · la puerta de la ciudad vuelve a llevar a alguien
    await toca('#pc-mapa'); await esperar(g, 4000); await toca('.pc-rot.pc-btn[data-id="puerta"]'); await esperar(g, 2500);
    ok(await P(() => { const G = window.__pciudad, s = G.gobernante(), L = G.lugares.puerta; return Math.hypot(s.x - L.x, s.z - L.z) < 8; }) && await P(() => window.__pciudad.campesino()), 'PN7b ' + nom + ': el rótulo «Puerta» lleva a la puerta de la ciudad, donde espera un campesino');
    await ctx.close();
  }

  // ---------- PN7: capturas POL-03…07 (--pn7), a 2× y JPEG 88 en gobierno/capturas-tarea ----------
  if (process.argv.includes('--pn7') && !SOLO_F) {
    fs.mkdirSync(DIR, { recursive: true });
    const cap7 = (pg, nombre) => !VIEJAS ? null : pg.screenshot({ path: path.join(DIR, 'POL-' + nombre + '.jpg'), type: 'jpeg', quality: 88 });
    const C = await abrirPagina(390, 844, 1, true), PC = (f, ...a) => C.evaluate(f, ...a);
    await PC(() => { window.__pciudad.introMs = 600000; window.__pciudad.reaccionMs = 600000; window.__pciudad.introVuelve(); });
    await asentada(C); await esperar(C, 4000); await cap7(C, '03-intro-solon');
    await PC(() => window.__pciudad.escena('E3')); await esperar(C, 12000); await cap7(C, '04-primer-paso');
    await PC(() => window.__pciudad.escena('E4')); await asentada(C); await esperar(C, 3000); await cap7(C, '05-timon');
    /* PN7e: el dedo sobre la cabeza o el pecho de Timón elige a Timón; Solón rodea un puesto y nunca queda andando en el sitio; la promesa a Timón no gasta rato */
    { await PC(() => window.__pciudad.responder(-1)); const q = await PC(() => { const G = window.__pciudad, bx = G.enPantalla('puerta'); return [G.quienEn(bx.x, bx.y1 + 6), G.quienEn(bx.x, (bx.y0 + bx.y1) / 2), G.quienEn(bx.x, bx.y0 - 6)]; });   /* en una sola llamada: la cámara se mueve entre una y otra */
      ok(q.every((v) => v === 'puerta'), 'PN7e el dedo sobre la cabeza, el pecho y los pies de Timón elige a Timón: ' + q.join(', '));
      await PC(() => window.__pciudad.pruebaAtasco()); let se = null; for (let i = 0; i < 30; i++) { await esperar(C, 1500); se = await PC(() => window.__pciudad.solonEstado()); if (!se.anda && !se.destino) break; }   /* por software van pocas imágenes por s: se espera a que termine (con dtMax 0,6 s son < 15 imágenes) */
      
      ok(!se.anda && !se.destino, 'PN7e Solón mandado tras un puesto llega o se rinde (no queda andando; ' + JSON.stringify(se) + ')');
      const rt = await PC(() => { const G = window.__pciudad; const r0 = window.__M.ratos; G.hablarCon('puerta'); const b = document.querySelector('#pc-bocadillo button[data-i="0"]'); if (!b || /Ahora no/.test(b.innerText)) return { r0, r1: r0, sinBoton: true }; G.responder(0); return { r0, r1: window.__M.ratos }; });
      ok(rt.sinBoton || rt.r1 === rt.r0, 'PN7e la promesa a Timón no gasta rato (' + JSON.stringify(rt) + ')'); await PC(() => window.__pciudad.responder(-1)); }
    await PC(() => window.__pciudad.escena('E5')); await asentada(C); await esperar(C, 3000); await cap7(C, '06-megacles');
    await PC(() => window.__pciudad.escena('E6')); await esperar(C, 12000); await cap7(C, '07-ratos');
    await C.close(); console.log('      capturas POL-03…07 hechas en ' + DIR);
  }
  if (process.argv.includes('--pn7') || SOLO_F) {
    /* PN7f: hablar es TOCAR. Toques reales (pointerdown + pointerup en el lienzo) en un punto al azar del cuerpo (pies, pecho o cabeza, ±10 px),
       de pie y tumbado, cerca y lejos, antes y después de andar y tras «Ahora no»; se mira con quién se abre la conversación */
    { const T = await abrirPagina(390, 844, 1), PT = (f, ...a) => T.evaluate(f, ...a); let sem = 11; const az = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
      await PT(() => { const G = window.__pciudad; G.saltarGuia(); G.dtMax = 0.6; G.reaccionMs = 600000; });
      const cerrarNo = async () => { await PT(() => { const b = document.querySelector('#pc-bocadillo button[data-i="-1"]'); if (b) b.click(); else window.__pciudad.responder(-1); }); await esperar(T, 500); };
      const asentar = async (voz) => { let a = null; for (let i = 0; i < 14; i++) { await esperar(T, 500); const b = await PT(v => window.__pciudad.enPantalla(v), voz); if (b && a && b.dentro && Math.abs(b.x - a.x) < 3 && Math.abs(b.y1 - a.y1) < 3) return b; a = b; } return a; };
      const ev = (ps) => PT((ps) => { const L = document.getElementById('pc-lienzo'); for (const [t, x, y] of ps) L.dispatchEvent(new PointerEvent(t, { pointerId: 9, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, bubbles: true })); }, ps);
      const toque = (voz, fijo) => { let h = [0.15, 1.0, 1.65][Math.floor(az() * 3)], ox = az() * 20 - 10, oy = az() * 20 - 10; if (fijo) { h = 1.0; ox = oy = 0; }   // fijo: en el pecho (para la captura)   /* se calcula y se toca en la misma llamada: la cámara no se mueve entre medias */
        return PT(([voz, h, ox, oy]) => { const s = window.__pciudad.cuerpo(voz, h); if (!s) return null; const x = s[0] + ox, y = s[1] + oy, L = document.getElementById('pc-lienzo');
          for (const t of ['pointerdown', 'pointerup']) L.dispatchEvent(new PointerEvent(t, { pointerId: 9, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, bubbles: true })); return { x: Math.round(x), y: Math.round(y), h }; }, [voz, h, ox, oy]); };
      const quien = async () => { for (let i = 0; i < 80; i++) { const se = await PT(() => ({ ...window.__pciudad.solonEstado(), sel: window.__pciudad.elegida(), h: window.__pciudad.hablandoCon() })); if (se.h) return se.h; if (i > 1 && !se.anda && !se.destino && !se.sel) return 'nadie'; await esperar(T, 500); } return 'tarde'; };   // en una sola lectura: si no, entre dos lecturas Solón llega y habla y se contaría «nadie»
      const poner = async (voz, d, camD) => { for (let k = 0; k < 6; k++) { await PT(([v, d, g, c]) => window.__pciudad.ponSolon(v, d, g, c), [voz, d, az() * 6.283, camD]); const b = await asentar(voz); if (b && b.dentro && !b.tapado) return true; } return false; };
      const ronda = async (voz, casos) => { let bien = 0; const mal = [];
        for (const [W, Hh, d, camD] of casos) {
          const vp = T.viewportSize(); if (vp.width !== W) { await T.setViewportSize({ width: W, height: Hh }); await esperar(T, 1200); }
          if (d) await poner(voz, d, camD); else await asentar(voz);   // d = 0: sin moverle (tras andar y cerrar con «Ahora no»)
          const t = await toque(voz), r = t ? await quien() : 'fuera'; if (r === voz) bien++; else mal.push((W > Hh ? 'tumbado' : 'de pie') + ' d=' + d + ' → ' + r + ' ' + JSON.stringify(t) + ' ' + JSON.stringify(await PT(() => window.__pciudad.diag())));
          await cerrarNo(); }
        return { bien, mal }; };
      const P_ = 390, Q_ = 844;
      const rt = await ronda('puerta', [[P_, Q_, 3, 5.4], [P_, Q_, 0], [P_, Q_, 12, 5.4], [P_, Q_, 0], [P_, Q_, 18, 9], [P_, Q_, 25, 14], [P_, Q_, 0], [P_, Q_, 10, 20], [P_, Q_, 3.5, 8], [P_, Q_, 22, 6],
        [Q_, P_, 3, 5.4], [Q_, P_, 0], [Q_, P_, 14, 5.4], [Q_, P_, 0], [Q_, P_, 20, 9], [Q_, P_, 25, 12], [Q_, P_, 0], [Q_, P_, 10, 18], [Q_, P_, 3.2, 7], [Q_, P_, 16, 6]]);
      const rm = await ronda('nobles', [[P_, Q_, 3, 5.4], [P_, Q_, 14, 6], [P_, Q_, 22, 10], [Q_, P_, 3, 5.4], [Q_, P_, 15, 6], [Q_, P_, 24, 12]]);
      console.log('      PN7f Timón ' + rt.bien + '/20 · Megacles ' + rm.bien + '/6' + (rt.mal.length + rm.mal.length ? ' (fallos:\n        ' + rt.mal.concat(rm.mal).join('\n        ') + ')' : ''));
      ok(rt.bien >= 19, 'PN7f tocando a Timón (de pie y tumbado, cerca y lejos) se abre su conversación ' + rt.bien + '/20 (≥ 19)');
      ok(rm.bien === 6, 'PN7f tocando a Megacles se abre su conversación ' + rm.bien + '/6');
      /* PN7g: el heraldo, subido en la tribuna, se alcanza siempre: tocarle desde varios puntos alrededor de la Asamblea abre su charla,
         y tocar su aro dorado (al pie de los escalones) también, aunque un vecino pise el aro */
      const rh = await ronda('asamblea', [[P_, Q_, 5, 6], [P_, Q_, 9, 8], [P_, Q_, 13, 9], [P_, Q_, 18, 12], [Q_, P_, 5, 6], [Q_, P_, 10, 8], [Q_, P_, 14, 10], [Q_, P_, 18, 12]]);
      let ra = 0; const raMal = [];
      for (const [W, Hh, d, camD] of [[P_, Q_, 6, 7], [P_, Q_, 11, 9], [P_, Q_, 16, 12], [Q_, P_, 6, 7], [Q_, P_, 11, 9], [Q_, P_, 16, 12]]) {
        const vp = T.viewportSize(); if (vp.width !== W) { await T.setViewportSize({ width: W, height: Hh }); await esperar(T, 1200); }
        await poner('asamblea', d, camD); await PT(() => window.__pciudad.esperaAro('asamblea')); await esperar(T, 400);
        const t = await PT(() => { const s = window.__pciudad.aroEn('asamblea'); if (!s) return null; const L = document.getElementById('pc-lienzo');
          for (const ty of ['pointerdown', 'pointerup']) L.dispatchEvent(new PointerEvent(ty, { pointerId: 9, pointerType: 'touch', isPrimary: true, clientX: s[0], clientY: s[1], bubbles: true })); return s.map(Math.round); });
        const r = t ? await quien() : 'fuera'; if (r === 'asamblea') ra++; else raMal.push((W > Hh ? 'tumbado' : 'de pie') + ' d=' + d + ' → ' + r + ' ' + JSON.stringify(t) + ' ' + JSON.stringify(await PT(() => window.__pciudad.diag())));
        await cerrarNo(); }
      console.log('      PN7g heraldo tocándole ' + rh.bien + '/8 · tocando su aro ' + ra + '/6' + (rh.mal.length + raMal.length ? ' (fallos:\n        ' + rh.mal.concat(raMal).join('\n        ') + ')' : ''));
      ok(rh.bien === 8, 'PN7g tocando al heraldo (de pie y tumbado, alrededor de la Asamblea) se abre su charla ' + rh.bien + '/8');
      ok(ra === 6, 'PN7g tocando el aro dorado del heraldo se abre su charla ' + ra + '/6');
      ok(!/Orador/.test(await PT(() => document.body.innerText)), 'PN7g ningún texto llama «Orador» al heraldo');
      /* arrastrar sobre Timón no elige a nadie */
      await T.setViewportSize({ width: 390, height: 844 }); await esperar(T, 1200); await poner('puerta', 6, 5.4);
      { const s = await PT(() => window.__pciudad.cuerpo('puerta', 1.0)); await ev([['pointerdown', s[0], s[1]], ...Array.from({ length: 12 }, (_, i) => ['pointermove', s[0] - (i + 1) * 9, s[1]]), ['pointerup', s[0] - 108, s[1]]]); await esperar(T, 2000);
        const r = await PT(() => ({ h: window.__pciudad.hablandoCon(), sel: window.__pciudad.elegida(), ab: document.querySelector('#pc-bocadillo').classList.contains('pc-abierto') }));
        ok(!r.h && !r.sel && !r.ab, 'PN7f un arrastre largo sobre Timón gira la cámara y no abre nada (' + JSON.stringify(r) + ')'); }
      /* captura: Solón andando hacia Timón, con el aro sobre él */
      await poner('puerta', 16, 6); { await toque('puerta', true); let sel = null; for (let i = 0; i < 6 && sel !== 'puerta'; i++) { await esperar(T, 500); sel = await PT(() => window.__pciudad.elegida()); }
        await T.screenshot({ path: path.join(DIR, 'PN7f-1-andando-a-timon.jpg'), type: 'jpeg', quality: 88 }); ok(sel === 'puerta', 'PN7f al tocar a Timón de lejos, Solón va hacia él con el aro puesto (' + sel + ')'); await quien(); await cerrarNo(); }
      /* destino inalcanzable: Solón no puede avanzar; tras rodear, se rinde, avisa «No llego hasta Timón» y no queda andando */
      await poner('puerta', 12, 6); await PT(() => { window.__pciudad.bloqueo = true; }); await toque('puerta');
      { let fr = '', se = null; for (let i = 0; i < 90; i++) { await esperar(T, 500); fr = await PT(() => window.__pciudad.frase()); if (/No llego/.test(fr)) break; }
        await esperar(T, 300); se = await PT(() => ({ ...window.__pciudad.solonEstado(), sel: window.__pciudad.elegida(), h: window.__pciudad.hablandoCon() }));
        await T.screenshot({ path: path.join(DIR, 'PN7f-2-no-llego.jpg'), type: 'jpeg', quality: 88 });
        ok(/No llego hasta Timón/.test(fr) && !se.anda && !se.destino && !se.sel && !se.h, 'PN7f destino inalcanzable: aviso «' + fr + '», Solón parado y sin aro (' + JSON.stringify({ anda: se.anda, destino: se.destino, sel: se.sel }) + ')'); }
      await PT(() => { window.__pciudad.bloqueo = false; }); await T.close(); }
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

  }
  const mal = errores.filter(x => !/Failed to load resource|favicon/i.test(x));
  ok(mal.length === 0, 'sin errores de consola ni pageerror (' + mal.slice(0, 3).join(' / ') + ')');
} catch (err) { ok(false, 'la prueba se rompió: ' + (err && err.stack || err)); }
await br.close(); srv.close();
const seg = ((Date.now() - T0) / 1000).toFixed(1);
console.log(fallos.length ? '\n' + fallos.length + ' MAL en ' + seg + ' s' : '\npoliteia-ciudad: todo bien en ' + seg + ' s');
process.exit(fallos.length ? 1 : 0);
