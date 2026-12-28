/* MN5: auditoría de «enanos» (letra < 14 px o zona de toque < 44 px) en portada, menús y ciudad, a 390×844 y 844×390.
   Uso: node gobierno/MN5-enanos.mjs. Deja capturas en gobierno/capturas-tarea/MN5-antes-*.jpg y gobierno/estudios/MN5-enanos.json.
   Solo mide: no cambia el juego. */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const srv = createServer(async (q, r) => { try { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/juegos.html'; if (p.includes('..')) throw 0; const d = await readFile(join(RAIZ, p)); r.writeHead(200, { 'content-type': TIPOS[extname(p)] || 'application/octet-stream' }); r.end(d); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const { chromium } = createRequire(import.meta.url)('playwright');
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
const page = await ctx.newPage();
const URL0 = 'http://127.0.0.1:' + srv.address().port + '/';
const salida = [];
function medir() {
  const vis = e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth && !e.closest('[hidden]') && arriba(e, r); };
  function arriba(e, r) { const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(innerHeight - 1, Math.max(0, r.top + Math.min(r.height / 2, 8))); const t = document.elementFromPoint(x, y); return !!t && (t === e || e.contains(t) || t.contains(e)); }
  const nom = e => (e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : ''));
  const letra = [], toque = [], txt = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const t = n.textContent.trim(); if (!t || !n.parentElement) continue;
    const e = n.parentElement; if (txt.has(e) || !vis(e) || e.closest('canvas,svg,script,style')) continue; txt.add(e);
    const fs = parseFloat(getComputedStyle(e).fontSize);
    if (fs < 14) letra.push({ px: Math.round(fs * 10) / 10, el: nom(e), t: t.slice(0, 40) });
  }
  const clic = document.querySelectorAll('button,a[href],input,select,textarea,[data-act],[data-pn],[data-pnpolis],[role=button],[onclick]');
  let nclic = 0;
  for (const e of clic) {
    if (!vis(e) || e.disabled) continue; if (e.parentElement && e.parentElement.closest('button,[data-act],[data-pn]') && e.parentElement.closest('button,[data-act],[data-pn]') !== e) continue;
    nclic++;
    const r = e.getBoundingClientRect();
    if (r.width < 44 || r.height < 44) toque.push({ w: Math.round(r.width), h: Math.round(r.height), el: nom(e), t: (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 30) });
  }
  return { ntextos: txt.size, nclic, letra, toque };
}
const foto = async (n, o) => {
  await page.waitForTimeout(600);
  await page.screenshot({ path: join(RAIZ, 'gobierno/capturas-tarea', 'MN5-antes-' + o + '-' + n + '.jpg'), type: 'jpeg', quality: 72 });
  const m = await page.evaluate(medir);
  salida.push({ pantalla: n, orient: o, ...m });
  console.log(o, n.padEnd(22), 'textos', m.ntextos, 'letra<14:', m.letra.length, '| toques', m.nclic, '<44:', m.toque.length);
};
for (const [an, al, o] of [[390, 844, 'v'], [844, 390, 'h']]) {
  await page.setViewportSize({ width: an, height: al });
  await page.goto(URL0, { waitUntil: 'load' }); await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'load' });
  await page.waitForSelector('#menu', { timeout: 30000 }); await page.waitForTimeout(4000);
  await foto('portada', o);
  await page.evaluate(() => PORTADA.vista('nueva')); await foto('partida-nueva', o);
  const pol = await page.$('#menu [data-pnpolis]'); if (pol) { await pol.click(); await foto('ficha-polis', o); }
  await page.evaluate(() => PORTADA.vista('campana')); await foto('campana', o);
  await page.evaluate(() => PORTADA.vista('inicio'));
  const paneles = await page.$$eval('#menu [data-act="mpanel"]', b => b.map(x => x.dataset.v));
  for (const v of paneles) { await page.evaluate(v => { PORTADA.vista('inicio'); const b = document.querySelector('#menu [data-act="mpanel"][data-v="' + v + '"]'); b && b.click(); }, v); await foto('menu-' + v, o); }
  if (o === 'h') break;   // en horizontal, solo portada (la ciudad horizontal no es el uso principal)
  await page.evaluate(() => PORTADA.vista('campana'));
  await page.waitForFunction(() => window.UI && window.UI.cityV, null, { timeout: 120000 });
  await page.click('#menu [data-act="new"]'); await page.waitForTimeout(6000);
  const cierra = () => page.evaluate(() => { Game.state.speed = 0; const m = document.getElementById('modal'); if (m) m.hidden = true; });
  await foto('ciudad-aviso', o); await cierra(); await foto('ciudad', o);
  const barras = await page.$$eval('#tabs3 [data-act="barra"]', b => b.map(x => x.dataset.v));
  for (const v of barras) { await page.click('#tabs3 [data-act="barra"][data-v="' + v + '"]'); await page.waitForTimeout(1200); await cierra(); await foto('barra-' + v, o); }
}
await writeFile(join(RAIZ, 'gobierno/estudios/MN5-enanos.json'), JSON.stringify(salida, null, 1));
await br.close(); srv.close();
