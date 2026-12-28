/* AQVILA · MAPAS-7 — comprueba con ratón y teclado de verdad cómo se mueve el mapa de campaña en el ordenador (1366×768).
   Uso: node gobierno/captura-mapa-manejo.mjs [parte=grande|cerca] [dir=gobierno/capturas-tarea]   (cada parte, ≈1 min sin tarjeta gráfica)
   grande: rueda anclada, arrastre 1:1, los dos también encima de un nombre, clic, Esc y teclas.
   cerca:  entrar en Italia, entrar en Roma y volver a la misma vista, minimapa dentro de Italia y hasta Grecia, y salir con Esc. */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARGS_GL } from './navegador-gl.mjs';
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..'), op = Object.fromEntries(process.argv.slice(2).map(a => a.split('='))), DIR = join(RAIZ, op.dir || 'gobierno/capturas-tarea');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const srv = createServer(async (q, r) => { try { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/juegos.html'; if (p.includes('..')) throw 0; const d = await readFile(join(RAIZ, p)); r.writeHead(200, { 'content-type': TIPOS[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); await mkdir(DIR, { recursive: true });
const { chromium } = createRequire(import.meta.url)('playwright'), br = await chromium.launch({ args: ARGS_GL });
const page = await (await br.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: 'block' })).newPage(), errores = []; let fallos = 0;
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|GPU stall|GL Driver/.test(m.text())) errores.push(m.text().slice(0, 300)); }); page.on('pageerror', e => errores.push('EXCEPCIÓN: ' + e.message));
const W = ms => page.waitForTimeout(ms), ok = (c, m, d) => { console.log((c ? 'ok     ' : 'FALLA  ') + m + (d === undefined ? '' : ' (' + JSON.stringify(d) + ')')); if (!c) fallos++; };
const foto = n => page.screenshot({ path: join(DIR, 'mapa-manejo-' + n + '.jpg'), type: 'jpeg', quality: 84, timeout: 120000 });
await page.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'load' }); await page.waitForFunction(() => window.UI && UI.cityV && UI.map, null, { timeout: 120000 });
await page.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'new'; document.body.appendChild(b); b.click(); b.remove(); }); await W(1500);
await page.evaluate(() => { document.getElementById('modal').hidden = true; UI.modalOpen = false; }); await page.click('#tabs3 button:nth-child(5)'); await W(2000);
const R = () => page.evaluate(() => { const c = UI.map.roma.c; return { x: c.x, z: c.z, dist: c.dist }; }), sel = () => page.evaluate(() => UI.sel || null), region = () => page.evaluate(() => UI.map._vivo ? UI.map._vivo.region : 'grande');
const V = () => page.evaluate(() => { const m = UI.map._vivo && UI.map._vivo.mapa; return m ? { x: m.V.x, z: m.V.z, upx: m.V.upx } : null; }), entra = async q => { for (let i = 0; i < 60 && await region() !== q; i++) await W(500); };
const lejos = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), partes = op.parte ? [op.parte] : ['grande', 'cerca'];
if (partes.includes('grande')) {
  const suelo = (x, y) => page.evaluate(([x, y]) => { const m = UI.map.roma, g = m._suelo(x, y); return [m.c.x + g[0], m.c.z + g[1]]; }, [x, y]);
  const nombre = () => page.evaluate(() => { const q = UI.map.roma.cities.roma.el.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
  await page.evaluate(() => { UI.map.roma.c.dist = 70; UI.map.roma.clamp(); }); await W(800);
  let a = await suelo(900, 500), r0 = await R(); await page.mouse.move(900, 500); await page.mouse.wheel(0, -100); await W(2500); let r1 = await R(); ok(r1.dist < r0.dist && lejos(a, await suelo(900, 500)) < 0.5, 'la rueda acerca hacia lo que hay bajo el ratón');
  a = await suelo(700, 500); await page.mouse.move(700, 500); await page.mouse.down(); await page.mouse.move(800, 540, { steps: 5 }); await W(600); ok(lejos(a, await suelo(800, 540)) < 0.5, 'al arrastrar, el suelo sigue a la mano'); await page.mouse.up();
  let p = await nombre(); r0 = await R(); await page.mouse.move(...p); await page.mouse.wheel(0, 100); await W(2000); r1 = await R(); ok(r1.dist > r0.dist, 'la rueda vale encima de un nombre');
  p = await nombre(); await page.mouse.move(...p); await page.mouse.down(); await page.mouse.move(p[0] + 100, p[1] + 20, { steps: 6 }); await page.mouse.up(); await W(700); r0 = await R(); ok(Math.abs(r0.x - r1.x) > 2 && await sel() === null, 'se puede arrastrar desde un nombre, sin elegir la ciudad');
  await page.mouse.click(...await nombre()); await W(700); ok(await sel() === 'roma', 'un clic en el nombre elige la ciudad'); await foto('grande'); await page.keyboard.press('Escape'); await W(500); ok(await sel() === null, 'Esc la suelta');
  r0 = await R(); await page.keyboard.down('KeyD'); await W(800); await page.keyboard.up('KeyD'); await W(300); r1 = await R(); ok(r1.x > r0.x + 2, 'la tecla D mueve a la derecha'); await page.keyboard.press('-'); await W(1500); ok((await R()).dist > r1.dist, 'la tecla − aleja');
}
if (partes.includes('cerca')) {
  await page.evaluate(() => { const m = UI.map.roma; m.zoomA = null; m.center('roma'); m.c.dist = 34; m.clamp(); }); await entra('italia'); await W(1000); ok(await region() === 'italia', 'al acercarse a Roma se entra en Italia'); await foto('italia');
  const v0 = await V(); await page.evaluate(() => UI.map.entrarCiudad('roma')); await W(3000); ok(await page.evaluate(() => UI.tab) === 'city', 'se entra en Roma'); await page.click('#tabs3 button:nth-child(5)'); await W(1500); const v1 = await V(); ok(!!v1 && Math.abs(v1.upx / v0.upx - 1) < 0.02 && Math.hypot(v1.x - v0.x, v1.z - v0.z) < 1, 'al volver de Roma, la misma vista');
  const mm = await page.evaluate(() => { const q = UI.map.roma.miniCv.getBoundingClientRect(); return [q.left, q.top, q.width, q.height, ...UI.map.roma.miniDims()]; }), P = (lon, lat) => [mm[0] + ((lon + 7) * 5 - mm[4]) / mm[6] * mm[2], mm[1] + ((47 - lat) * 6.4 - mm[5]) / mm[7] * mm[3]];
  await page.mouse.click(...P(14.5, 37.6)); await W(1200); ok(await region() === 'italia' && (await V()).z > 30, 'el minimapa lleva a Sicilia sin salir de Italia');
  await page.mouse.click(...P(23, 38)); await W(1500); await entra('grecia'); await W(1000); ok(await region() === 'grecia', 'el minimapa lleva de Italia a Grecia, de cerca'); await foto('grecia');
  await page.keyboard.press('Escape'); await W(1500); ok(await region() === 'grande', 'Esc vuelve al mapa grande');
}
ok(!errores.length, 'sin errores de consola', errores.length ? errores : undefined); await br.close(); srv.close(); process.exit(fallos ? 1 : 0);
