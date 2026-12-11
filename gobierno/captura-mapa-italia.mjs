/* AQVILA · MAPAS-4 — capturas del MAPA VIVO DE ITALIA (el mismo motor que Grecia) en la página suelta gobierno/maquetas/mapa-vivo/,
   primero para ordenador (1366×768) y luego móvil (390×844). Uso: node gobierno/captura-mapa-italia.mjs <prefijo> [dir=gobierno/capturas-tarea] [movil=1] [solo=entera,sicilia]
   Vistas: Italia entera (carta antigua, sola por el zoom), corazón (Lacio y Campania), Lacio de cerca, Roma de cerca, Sicilia, Campania con
   recursos, y Grecia (para ver que sigue igual). Sale con 1 si hay errores de consola. Render por software: aquí no se mide fluidez. */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const [pref = 'mapa-italia', ...resto] = process.argv.slice(2), op = Object.fromEntries(resto.map(a => a.split('='))), DIR = op.dir || 'gobierno/capturas-tarea';
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary' };
const srv = createServer(async (q, r) => { try { const p = decodeURIComponent(q.url.split('?')[0]); if (p.includes('..')) throw 0; const d = await readFile(join(RAIZ, p)); r.writeHead(200, { 'content-type': TIPOS[extname(p)] || 'application/octet-stream' }); r.end(d); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const BASE = 'http://127.0.0.1:' + srv.address().port + '/gobierno/maquetas/mapa-vivo/index.html';
const { chromium } = createRequire(import.meta.url)('playwright');
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errores = [];
await mkdir(join(RAIZ, DIR), { recursive: true });
const TAM = op.movil ? [390, 844, 'movil'] : [1366, 768, 'pc'];
const VISTAS = [
  ['italia', 'entera', 'entera'], ['italia', 'corazon', 'corazon'], ['italia', 'lacio', 'lacio'], ['italia', { lon: 12.49, lat: 41.89, a: 0.5 }, 'roma'],
  ['italia', 'sicilia', 'sicilia'], ['italia', 'campania', 'campania-recursos', true], ['grecia', 'corazon', 'grecia-corazon'], ['grecia', 'egeo', 'grecia-egeo']
];
for (const [region, v, nombre, rec] of VISTAS.filter(x => !op.solo || op.solo.split(',').includes(x[2]))) {
  const ctx = await br.newContext({ viewport: { width: TAM[0], height: TAM[1] }, deviceScaleFactor: 1, serviceWorkers: 'block' }), page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|GPU stall|GL Driver/.test(m.text())) errores.push(nombre + ': ' + m.text().slice(0, 300)); });
  page.on('pageerror', e => errores.push(nombre + ': EXCEPCIÓN ' + String(e.message).slice(0, 300)));
  const q = 'region=' + region + (typeof v === 'string' ? '&vista=' + v : '') + (rec ? '&rec=1' : '') + '&t=40';
  await page.goto(BASE + '?' + q, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__mapa && window.__mapa.listo, null, { timeout: 120000 });
  if (typeof v !== 'string') await page.evaluate(v => window.__mapa.vista(v), v);
  await page.waitForTimeout(6000);
  const f = join(DIR, pref + '-' + TAM[2] + '-' + nombre + '.jpg');
  await page.screenshot({ path: join(RAIZ, f), type: 'jpeg', quality: 82 }); console.log('captura', f);
  await ctx.close();
}
await br.close(); srv.close();
if (errores.length) { console.log('ERRORES:\n' + errores.join('\n')); process.exit(1); }
console.log('sin errores de consola');
