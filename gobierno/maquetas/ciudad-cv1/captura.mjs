/* AQVILA — CV1: la ciudad de la polis en 3D con el ambiente de las láminas. Uso: AQ_SUF=antes|despues [AQ_RAIZ=otra copia] node gobierno/maquetas/ciudad-cv1/captura.mjs
   Deja en gobierno/capturas-tarea/ (390×844): CV1-<suf>-atenas-cerca, -atenas-arriba, -atenas-calle, -esparta-cerca y una horizontal (844×390).
   Cuenta los errores de consola (deben ser 0) y mide los cuadros por segundo (software, solo para comparar antes/después). */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const AQUI = dirname(fileURLToPath(import.meta.url)), RAIZ = process.env.AQ_RAIZ || join(AQUI, '../../..'), SAL = join(AQUI, '../../capturas-tarea'), SUF = process.env.AQ_SUF || 'despues', SOLO = process.env.AQ_SOLO;
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.bin': 'application/octet-stream', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
const srv = createServer(async (q, r) => { try { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; if (p.includes('..')) throw 0; const d = await readFile(join(RAIZ, p)); r.writeHead(200, { 'content-type': TIPOS[extname(p)] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const { chromium } = createRequire(import.meta.url)('playwright');
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
await mkdir(SAL, { recursive: true });
const errores = [];
async function sesion(nombre, ancho, alto, f) {
  if (SOLO && !SOLO.split(',').includes(nombre)) return;
  const ctx = await br.newContext({ viewport: { width: ancho, height: alto }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|GPU stall|GL Driver/.test(m.text())) errores.push(m.text().slice(0, 300)); });
  page.on('pageerror', e => errores.push('EXCEPCIÓN: ' + String(e.stack || e.message).slice(0, 500)));
  page.on('dialog', d => d.accept());
  await page.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'load' });
  await page.waitForSelector('#menu .pn-carta [data-pn="nueva"]', { timeout: 30000 }); await page.waitForTimeout(1500);
  await f(page); await ctx.close();
}
const foto = (page, n) => page.screenshot({ path: join(SAL, 'CV1-' + SUF + '-' + n + '.jpg'), type: 'jpeg', quality: 82 });
const ciudad = page => page.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'impc'; b.dataset.v = 'roma'; document.body.appendChild(b); b.click(); b.remove(); });
const accion = (page, a, v) => page.evaluate(([a, v]) => { const b = document.createElement('button'); b.dataset.act = a; if (v) b.dataset.v = v; document.body.appendChild(b); b.click(); b.remove(); }, [a, v]);
const cierra = page => page.evaluate(() => { const m = document.getElementById('modal'); if (m) m.hidden = true; const h = document.getElementById('popsheet'); if (h) h.hidden = true; const l = document.getElementById('linea'); if (l) l.hidden = true; if (window.Game && Game.state) Game.state.speed = 0; });
async function empezar(page, polis, semilla) {
  await page.evaluate(s => { UI.semillaPolis = s; }, semilla);
  await page.click('#menu .pn-carta [data-pn="nueva"]'); await page.waitForTimeout(400);
  await page.click('#menu [data-pnpolis="' + polis + '"]'); await page.waitForTimeout(300);
  await page.click('#menu [data-act="newpolis"]'); await page.waitForTimeout(4000); await cierra(page);
  await ciudad(page); await page.waitForTimeout(11000); await cierra(page);
  console.log(polis, JSON.stringify(await page.evaluate(() => { const E = Game.ciudadE('roma'), k = Game.state.comarca; return { comarca: k && (k.nombre + ' · ' + k.terreno), casas: E.parcelas.filter(l => l.casa && !l.casa.ruina).length, fecha: Game.dateStr(Game.state.t) }; })));
}
const plano = async (page, arriba) => { const en = await page.evaluate(() => !!(UI.cityV && UI.cityV.enPlano)); if (en !== arriba) { await accion(page, 'cplano'); await page.waitForTimeout(2500); } };
const fps = page => page.evaluate(() => new Promise(ok => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else ok(Math.round(n / ((performance.now() - t0) / 1000) * 10) / 10); }; requestAnimationFrame(f); }));

await sesion('sonda', 390, 844, async page => { await empezar(page, 'atenas', 1013); console.log(JSON.stringify(await page.evaluate(() => { const E = Game.ciudadE('roma'); return { foro: E.foro, sitio: E.sitio, cultura: E.cultura, terreno: E.terreno, sinUrbe: E.sinUrbe, polis: Game.state.polis, edif: (E.edificios||[]).map(e => [e.tipo, Math.round(e.x), Math.round(e.z)]), casas: (E.parcelas||[]).filter(l => l.casa).map(l => [Math.round(l.x), Math.round(l.z)]).slice(0, 20), arboles: (E.arboles||[]).length, arbK: [...new Set((E.arboles||[]).map(a => a.k || a.tipo))], ald: UI.cityV.aldea && UI.cityV.aldea(), cam: Object.keys(UI.cityV).slice(0,40) }; }))); });
await sesion('atenas', 390, 844, async page => {
  await empezar(page, 'atenas', 1013);
  await plano(page, false); await page.waitForTimeout(1500); await foto(page, 'atenas-cerca'); console.log('fps cerca', await fps(page)); console.log('medidas cerca', JSON.stringify(await page.evaluate(async () => { const m = await import('/js/gfx/city3d.js'); return m.medidas; })));
  await plano(page, true); await foto(page, 'atenas-arriba');
  const pv = () => page.evaluate(async () => { const m = await import('/js/gfx/city3d.js'); return m.polisVista ? m.polisVista() : {}; });
  const v = await pv(); console.log('vista', JSON.stringify(v));
  await plano(page, false);
  const ver = async (x, z, d, az, n) => { await page.evaluate(([x, z, d, az]) => UI.cityV.mirar(x, z, d, az), [x, z, d, az]); await page.waitForTimeout(2500); await foto(page, n); };
  if (v.acro) await ver(v.acro.x + 20, v.acro.z, 150, 1.9, 'atenas-acropolis');
  await page.evaluate(() => { const f = Game.ciudadE('roma').foro; UI.cityV.mirar(f.x, f.z, 95, 1.9); }); await page.waitForTimeout(2500); await foto(page, 'atenas-agora'); console.log('fps agora', await fps(page));
  if (v.puerto) await ver(v.puerto.x, v.puerto.z - 20, 170, 0.6, 'atenas-puerto');
});
await sesion('esparta', 390, 844, async page => { await empezar(page, 'esparta', 31337); await plano(page, false); await page.waitForTimeout(1500); await foto(page, 'esparta-cerca'); });
await sesion('horiz', 844, 390, async page => { await empezar(page, 'atenas', 1013); await plano(page, false); await page.waitForTimeout(1500); await foto(page, 'atenas-horizontal'); });
await sesion('roma', 390, 844, async page => { await accion(page, 'newregion', 'italia'); await page.waitForTimeout(3500); await cierra(page); await ciudad(page); await page.waitForTimeout(11000); await cierra(page); await plano(page, false); await page.waitForTimeout(2500); await page.evaluate(() => { if (window.Game) Game.state.t = 7.5; }); await page.waitForTimeout(1500); await foto(page, 'roma-cerca'); });
await br.close(); srv.close();
console.log(errores.length ? 'ERRORES DE CONSOLA (' + errores.length + '):\n' + errores.join('\n') : 'Errores de consola: 0');
