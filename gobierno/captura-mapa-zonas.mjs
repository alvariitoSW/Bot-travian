/* AQVILA · MAPAS-4 — capturas de la CAMPAÑA DE ROMA con Italia y Grecia como zonas de detalle del mapa grande (js/gfx/mapa-partida.js).
   Uso: node gobierno/captura-mapa-zonas.mjs <prefijo> [ancho=1366] [alto=768] [dpr=1]
   Para cada vista: pone la cámara del mapa grande, espera a que el mapa de cerca esté a la vista (sin corte: mientras se monta se ve el
   grande) y hace la captura. Comprueba que al alejar se vuelve al mapa grande y que no hay errores de consola. */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const [pref = 'mapa', ...resto] = process.argv.slice(2), op = Object.fromEntries(resto.map(a => a.split('='))), dpr = +(op.dpr || 1);
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream' };
const srv = createServer(async (q, r) => { try { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/juegos.html'; if (p.includes('..')) throw 0; const d = await readFile(join(RAIZ, p)); r.writeHead(200, { 'content-type': TIPOS[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const { chromium } = createRequire(import.meta.url)('playwright');
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await (await br.newContext({ viewport: { width: +(op.ancho || 1366), height: +(op.alto || 768) }, deviceScaleFactor: dpr, hasTouch: true, isMobile: true, serviceWorkers: 'block' })).newPage();
const errores = [];
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|GPU stall|GL Driver/.test(m.text())) errores.push(m.text().slice(0, 300)); });
page.on('pageerror', e => errores.push('EXCEPCIÓN: ' + String(e.message).slice(0, 300)));
await page.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'load' });
await page.waitForFunction(() => window.UI && window.Game, null, { timeout: 30000 }); await page.waitForTimeout(1500);   /* MAPAS-1: la portada nueva ya no enseña «Empezar»; se lanza la misma orden «new» con un botón de paso */
await page.waitForFunction(() => window.UI && window.UI.cityV, null, { timeout: 120000 });
await page.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'new'; document.body.appendChild(b); b.click(); b.remove(); }); await page.waitForTimeout(2500);
const cierra = () => page.evaluate(() => { const m = document.getElementById('modal'); if (m) m.hidden = true; });
await cierra();
await page.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'barra'; b.dataset.v = 'mapa'; document.body.appendChild(b); b.click(); b.remove(); });
await page.waitForFunction(() => window.UI && UI.map, null, { timeout: 60000 });
await page.waitForTimeout(12000); await cierra();
const VISTAS = { 'italia-lejos': { lon: 12.9, lat: 41.9, dist: 40 }, 'lacio': { c: 'roma', dist: 22 }, 'sicilia': { lon: 14.2, lat: 37.7, dist: 22 }, 'roma-cerca': { c: 'roma', dist: 22, luego: { lon: 12.49, lat: 41.89, a: 0.6 } }, 'grecia': { lon: 22.8, lat: 38.2, dist: 26 } };
let fallos = 0;
for (const [n, V] of Object.entries(VISTAS)) {
  await page.evaluate(() => { if (UI.map._salirGrecia) UI.map._salirGrecia(); }); await page.waitForTimeout(1200);
  await page.evaluate(V => { const m = UI.map.roma; m.c.dist = V.dist; if (V.c) m.center(V.c); else { m.c.x = (V.lon + 7) * 5; m.c.z = (47 - V.lat) * 6.4; } m.clamp(); }, V);
  try { await page.waitForFunction(() => UI.map._vivo && UI.map._vivo.mapa && UI.map._vivo.mapa.listo, null, { timeout: 90000 }); } catch (e) { console.log(n + ': FALLA, no entra en el mapa de cerca'); fallos++; }
  if (V.luego) await page.evaluate(L => UI.map._vivo && UI.map._vivo.mapa.vista(L, 0), V.luego);
  await page.waitForTimeout(5000);
  const f = join(RAIZ, op.dir || 'gobierno/capturas-tarea', pref + '-' + n + '.jpg'); await page.screenshot({ path: f, type: 'jpeg', quality: 84, timeout: 180000 });
  console.log(f + ' · ' + await page.evaluate(() => UI.map._vivo ? 'de cerca: ' + UI.map._vivo.region : 'mapa grande'));
}
/* alejar con la rueda en Italia hasta salir al mapa grande */
await page.evaluate(() => { const m = UI.map; if (m._vivo) m._vivo.mapa.irA(m._vivo.mapa.V.x, m._vivo.mapa.V.z, m._vivo.mapa._upxMax, 0); }); await page.waitForTimeout(800);
for (let i = 0; i < 6 && await page.evaluate(() => !!UI.map._vivo); i++) { await page.mouse.move(683, 400); await page.mouse.wheel(0, 600); await page.waitForTimeout(700); }
const fuera = await page.evaluate(() => !UI.map._vivo); console.log('al alejar vuelve al mapa grande: ' + (fuera ? 'ok' : 'FALLA')); if (!fuera) fallos++;
if (errores.length) { console.log('ERRORES:\n' + errores.join('\n')); fallos++; } else console.log('Sin errores de consola.');
await br.close(); srv.close(); process.exit(fallos ? 1 : 0);
