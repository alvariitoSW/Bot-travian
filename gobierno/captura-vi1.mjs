/* AQVILA — PN3: capturas de la comarca aleatoria y el arranque mínimo de la polis. Uso: node gobierno/captura-pn3.mjs
   Deja en gobierno/capturas-tarea/ (390×844): PN3-a-atenas-arriba, PN3-b-atenas-cerca, PN3-c-atenas-otra-semilla, PN3-d-tebas, PN3-d-esparta,
   PN3-e-barra-800, PN3-f-ficha-agora. Cuenta los errores de consola (deben ser 0). */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const RAIZ = process.env.AQ_RAIZ || join(dirname(fileURLToPath(import.meta.url)), '..'), SAL = process.env.AQ_SAL || join(dirname(fileURLToPath(import.meta.url)), 'capturas-tarea'), SOLO = process.env.AQ_SOLO_ROMA, B2 = process.env.AQ_B2 || process.env.AQ_B3, B3 = process.env.AQ_B3;
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.bin': 'application/octet-stream', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = createServer(async (q, r) => { try { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; if (p.includes('..')) throw 0; const d = await readFile(join(RAIZ, p)); r.writeHead(200, { 'content-type': TIPOS[extname(p)] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const { chromium } = createRequire(import.meta.url)('playwright');
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
await mkdir(SAL, { recursive: true });
const errores = [];
async function sesion(ancho, alto, f) {
  if ((SOLO && !f.roma) || (B2 && !f.b2)) return;
  const ctx = await br.newContext({ viewport: { width: ancho, height: alto }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|GPU stall|GL Driver/.test(m.text())) errores.push(m.text().slice(0, 300)); });
  page.on('pageerror', e => errores.push('EXCEPCIÓN: ' + String(e.stack || e.message).slice(0, 500)));
  page.on('dialog', d => d.accept());
  await page.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'load' });
  await page.waitForSelector('#menu .pn-carta [data-pn="nueva"]', { timeout: 30000 }); await page.waitForTimeout(1500);
  await f(page); await ctx.close();
}
const foto = (page, n) => page.screenshot({ path: join(SAL, n + '.jpg'), type: 'jpeg', quality: 80 });
const desborda = page => page.evaluate(() => { const m = document.getElementById('menu'); return { scrollW: m.scrollWidth, clientW: m.clientWidth, scrollH: m.scrollHeight, clientH: m.clientHeight }; });

const ciudad = page => page.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'impc'; b.dataset.v = 'roma'; document.body.appendChild(b); b.click(); b.remove(); });
const accion = (page, a, v) => page.evaluate(([a, v]) => { const b = document.createElement('button'); b.dataset.act = a; if (v) b.dataset.v = v; document.body.appendChild(b); b.click(); b.remove(); }, [a, v]);
const cierra = page => page.evaluate(() => { const m = document.getElementById('modal'); if (m) m.hidden = true; const h = document.getElementById('popsheet'); if (h) h.hidden = true; if (window.Game && Game.state) Game.state.speed = 0; });
async function empezar(page, polis, semilla) {
  await page.evaluate(s => { UI.semillaPolis = s; }, semilla);
  await page.click('#menu .pn-carta [data-pn="nueva"]'); await page.waitForTimeout(400);
  await page.click('#menu [data-pnpolis="' + polis + '"]'); await page.waitForTimeout(300);
  await page.click('#menu [data-act="newpolis"]'); await page.waitForTimeout(4000); await cierra(page);
  await ciudad(page); await page.waitForTimeout(10000); await cierra(page);
  const info = await page.evaluate(() => { const E = Game.ciudadE('roma'), k = Game.state.comarca; return { comarca: k && (k.nombre + ' · ' + k.terreno + ' · ' + k.agua + ' · semilla ' + k.semilla), casas: E.parcelas.filter(l => l.casa && !l.casa.ruina).length, pop: Game.state.cities.roma.pop, urbe: !!E.urbe, sitio: E.sitio, fecha: Game.dateStr(Game.state.t), foro: DATA.BUILD.foro.n }; });
  console.log(polis, JSON.stringify(info));
}
const plano = async (page, arriba) => { const en = await page.evaluate(() => !!(UI.cityV && UI.cityV.enPlano)); if (en !== arriba) { await accion(page, 'cplano'); await page.waitForTimeout(2500); } };

/* VI1: capturas de las dos vistas de la polis y de Roma sin cambios. Uso: AQ_PRE=VI1-despues node gobierno/captura-vi1.mjs */
const P = process.env.AQ_PRE || 'VI1-x';
const menu = async page => { await accion(page, 'cvistas'); await page.waitForTimeout(600); };
await sesion(390, 844, async page => {
  await empezar(page, 'atenas', 1013);
  await plano(page, true); await page.waitForTimeout(1500); await foto(page, P + '-1-arriba');
  if (await page.evaluate(() => !!document.querySelector('#ctop [data-act="cvistas"]'))) { await menu(page); await foto(page, P + '-0-menu'); await accion(page, 'cvistas'); }
  const toca = async (sel, alt) => { if (await page.$(sel)) await page.tap(sel); else await alt(); };
  await toca('#ctop .vd[data-act="cplano"]', () => plano(page, false)); await page.waitForTimeout(2500); await foto(page, P + '-2-cerca');
  await toca('#ctop .vnec', () => accion(page, 'capas')); await page.waitForTimeout(1500);
  await foto(page, P + '-3-necesidades'); console.log('nec on', await page.evaluate(() => !!document.querySelector('#ctop .vnec.on')));
  await toca('#bui-fila .bf-x', async () => {}); await page.waitForTimeout(800); console.log('nec tras cerrar', await page.evaluate(() => !!document.querySelector('#ctop .vnec.on')));
  await toca('#ctop .vd[data-act="cplano"]', async () => {}); await page.waitForTimeout(2500); console.log('vuelve arriba', await page.evaluate(() => UI.cityV.enPlano));
  console.log('ctop', await page.evaluate(() => document.getElementById('ctop').innerText.replace(/\n/g,' | ')));
});
await sesion(390, 844, async page => { await accion(page, 'newregion', 'italia'); await page.waitForTimeout(3500); await cierra(page); await ciudad(page); await page.waitForTimeout(10000); await cierra(page); await plano(page, false); await page.waitForTimeout(1500); await foto(page, P + '-4-roma'); await menu(page); await foto(page, P + '-5-roma-menu'); });
console.log('errores', errores.length, errores.slice(0,3)); await br.close(); srv.close();
