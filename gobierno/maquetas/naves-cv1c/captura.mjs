/* AQVILA — CV1c: las naves del puerto de la polis. Uso: AQ_SUF=antes|despues node gobierno/maquetas/naves-cv1c/captura.mjs
   Deja en gobierno/capturas-tarea/ (390×844): CV1c-<suf>-puerto (vista del puerto) y CV1c-<suf>-nave (de cerca). Cuenta errores de consola. */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const AQUI = dirname(fileURLToPath(import.meta.url)), RAIZ = join(AQUI, '../../..'), SAL = join(AQUI, '../../capturas-tarea'), SUF = process.env.AQ_SUF || 'despues';
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.bin': 'application/octet-stream', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
const srv = createServer(async (q, r) => { try { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; if (p.includes('..')) throw 0; const d = await readFile(join(RAIZ, p)); r.writeHead(200, { 'content-type': TIPOS[extname(p)] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const { chromium } = createRequire(import.meta.url)('playwright');
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
await mkdir(SAL, { recursive: true });
const errores = [];
const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), page = await ctx.newPage();
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|GPU stall|GL Driver/.test(m.text())) errores.push(m.text().slice(0, 300)); });
page.on('pageerror', e => errores.push('EXCEPCIÓN: ' + String(e.stack || e.message).slice(0, 500)));
page.on('dialog', d => d.accept());
await page.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'load' });
await page.waitForSelector('#menu .pn-carta [data-pn="nueva"]', { timeout: 30000 }); await page.waitForTimeout(1500);
const cierra = () => page.evaluate(() => { for (const id of ['modal', 'popsheet', 'linea']) { const m = document.getElementById(id); if (m) m.hidden = true; } if (window.Game && Game.state) Game.state.speed = 0; });
await page.evaluate(s => { UI.semillaPolis = s; }, 1013);
await page.click('#menu .pn-carta [data-pn="nueva"]'); await page.waitForTimeout(400);
await page.click('#menu [data-pnpolis="atenas"]'); await page.waitForTimeout(300);
await page.click('#menu [data-act="newpolis"]'); await page.waitForTimeout(4000); await cierra();
await page.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'impc'; b.dataset.v = 'roma'; document.body.appendChild(b); b.click(); b.remove(); });
await page.waitForTimeout(12000); await cierra();
const v = await page.evaluate(async () => { const m = await import('/js/gfx/city3d.js'); return m.polisVista ? m.polisVista() : {}; });
console.log('vista', JSON.stringify(v));
const ver = async (x, z, d, az, n) => { await page.evaluate(([x, z, d, az]) => UI.cityV.mirar(x, z, d, az), [x, z, d, az]); await page.waitForTimeout(3000); await page.screenshot({ path: join(SAL, 'CV1c-' + SUF + '-' + n + '.jpg'), type: 'jpeg', quality: 82 }); };
if (v.puerto) { await ver(v.puerto.x, v.puerto.z - 20, 170, 0.6, 'puerto'); await ver(v.puerto.x, v.puerto.z, 90, 1.2, 'nave'); }
await br.close(); srv.close();
console.log(errores.length ? 'ERRORES DE CONSOLA (' + errores.length + '):\n' + errores.join('\n') : 'Errores de consola: 0');
