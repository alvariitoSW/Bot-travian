/* MN5b: prueba de la portada «Cuadro vivo». Capturas en vertical (390×844) y horizontal (844×390), sin partida, con partida de polis y con
   partida de Roma; mide los «enanos» (letra < 14 px o toque < 44 px) y prueba cada botón (abre lo que debe, sin errores de consola).
   Uso: node gobierno/MN5b-portada.mjs [carpeta del juego] [prefijo]   (por defecto, este repositorio y «despues»; «antes» solo hace capturas). */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { join, extname, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const AQUI = join(dirname(fileURLToPath(import.meta.url)), '..'), RAIZ = process.argv[2] ? resolve(process.argv[2]) : AQUI, PRE = process.argv[3] || 'despues';
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const srv = createServer(async (q, r) => { try { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/juegos.html'; if (p.includes('..')) throw 0; const d = await readFile(join(RAIZ, p)); r.writeHead(200, { 'content-type': TIPOS[extname(p)] || 'application/octet-stream' }); r.end(d); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const { chromium } = createRequire(import.meta.url)('playwright');
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
const page = await ctx.newPage();
const errores = []; page.on('pageerror', e => errores.push('pageerror: ' + e.message)); page.on('console', m => { if (m.type() === 'error') errores.push(m.text()); });
const URL0 = 'http://127.0.0.1:' + srv.address().port + '/';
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
const fallos = [], salida = [];
const ok = (c, t) => { console.log((c ? 'BIEN ' : 'MAL  ') + t); if (!c) fallos.push(t); };
const portada = async save => {
  await page.goto(URL0, { waitUntil: 'load' }); await page.evaluate(s => { localStorage.clear(); if (s) localStorage.setItem('aqvila-save-v1', s); }, save);
  await page.reload({ waitUntil: 'load' }); await page.waitForSelector('#menu:not([hidden])', { timeout: 30000 }); await page.waitForTimeout(3500);
  await page.evaluate(() => { const c = document.getElementById('carga'); if (c) c.remove(); });
};
// partidas de prueba (polis y Roma), hechas con los botones de siempre
const haz = async tipo => {
  await portada(null);
  if (tipo === 'polis') { await page.evaluate(() => PORTADA.vista('polis', 'atenas')); await page.click('#menu [data-act="newpolis"]'); }
  else { await page.evaluate(() => PORTADA.vista('nueva')); await page.click('#menu [data-act="newregion"]'); }
  await page.waitForTimeout(5000); return page.evaluate(() => { Game.state.t += 40; Game.save(); return localStorage.getItem('aqvila-save-v1'); });
};
const SAVES = { sin: null, polis: await haz('polis'), roma: await haz('roma') };
for (const [an, al, o] of [[390, 844, 'v'], [844, 390, 'h']]) {
  await page.setViewportSize({ width: an, height: al });
  for (const k of ['sin', 'polis', 'roma']) {
    await portada(SAVES[k]);
    await page.screenshot({ path: join(AQUI, 'gobierno/capturas-tarea', 'MN5b-' + PRE + '-' + o + '-' + k + '.jpg'), type: 'jpeg', quality: 75 });
    const m = await page.evaluate(medir); salida.push({ o, k, ...m });
    console.log(o, k, 'textos', m.ntextos, 'letra<14:', m.letra.length, '| toques', m.nclic, '<44:', m.toque.length, JSON.stringify(m.letra.slice(0, 4)), JSON.stringify(m.toque.slice(0, 4)));
    if (PRE === 'despues') ok(!m.letra.length && !m.toque.length, o + ' ' + k + ': 0 enanos');
  }
}
if (PRE === 'despues') {
  await page.setViewportSize({ width: 390, height: 844 });
  const visible = s => page.evaluate(s => { const e = document.querySelector(s); if (!e || e.hidden || e.closest('[hidden]')) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.height > 0 && c.display !== 'none' && c.visibility !== 'hidden'; }, s);
  const vuelve = async () => { await page.evaluate(() => { const b = document.querySelector('#menu .pn-propia .mvolver, #menu .mnueva .mvolver'); if (b) b.click(); }); await page.waitForTimeout(300); };
  for (const k of ['polis', 'roma']) {
    await portada(SAVES[k]);
    const t = await page.evaluate(() => document.querySelector('#menu [data-act="continue"]').innerText.replace(/\s+/g, ' '));
    ok(/Continuar · \S/.test(t) && /a\.C\./.test(t) && /habitantes/.test(t), 'Continuar (' + k + ') dice ciudad, año y habitantes: «' + t + '»');
    ok(await page.evaluate(k => document.querySelector('#menu .pa-fondo').dataset.tipo === (k === 'polis' ? 'gr' : 'ro'), k), 'fondo de la partida de ' + k);
  }
  await portada(SAVES.polis);
  await page.click('#menu [data-pn="nueva"]'); await page.waitForTimeout(400); ok(await visible('#menu [data-pnpolis="atenas"]'), 'Polis griega abre «Elige tu polis»');
  await page.screenshot({ path: join(AQUI, 'gobierno/capturas-tarea/MN5b-despues-v-polis-griega.jpg'), type: 'jpeg', quality: 75 });
  await vuelve(); ok(await visible('#menu .pa-home'), 'Volver de Polis griega lleva a la portada');
  await page.click('#menu [data-pn="roma"]'); await page.waitForTimeout(400); ok(await visible('#menu .pn-propia [data-act="newregion"]') && await visible('#menu .pn-propia [data-act="hoja"][data-v="corta"]'), 'Ciudad romana abre Italia y partida corta');
  await page.screenshot({ path: join(AQUI, 'gobierno/capturas-tarea/MN5b-despues-v-ciudad-romana.jpg'), type: 'jpeg', quality: 75 });
  await vuelve(); ok(await visible('#menu .pa-home'), 'Volver de Ciudad romana lleva a la portada');
  await page.click('#menu .pa-losa[data-act="mpanel"]'); await page.waitForTimeout(400); ok(await visible('#menu [data-act="new"]'), 'Vive la historia abre la campaña');
  await vuelve(); ok(await visible('#menu .pa-home'), 'Volver de la campaña lleva a la portada');
  await page.click('#menu .pa-losa[data-v="escaramuza"]'); await page.waitForTimeout(1500); ok(await visible('#hoja') && /Escaramuzas/i.test(await page.innerText('#hoja')), 'Batallas abre Escaramuzas');
  await page.evaluate(() => { const b = document.querySelector('#hoja [data-act="hojax"], #hoja .hx'); if (b) b.click(); }); await portada(SAVES.polis);
  for (const [sel, re, n] of [['[data-v="sonmenu"]', /Sonido|Música/, 'Opciones'], ['[data-v="creditos"]', /0 A\.D\.[\s\S]*CC BY-SA 3\.0[\s\S]*FLUX/, 'Créditos (0 A.D., CC BY-SA y FLUX)']]) {
    await page.click('#menu .pa-pie ' + sel); await page.waitForTimeout(800); ok(await visible('#hoja') && re.test(await page.innerText('#hoja')), n + ' abre su hoja');
    await portada(SAVES.polis);
  }
  await page.click('#menu .pa-pie [data-act="novedades"]'); await page.waitForTimeout(500); ok(await visible('#menu .nv-hoja'), 'Novedades abre lo nuevo');
  await portada(SAVES.polis);
  ok(await page.evaluate(() => document.querySelector('#menu .pa-amigos').disabled), 'Con amigos está desactivado (próximamente)');
  await page.click('#menu .pa-losa[data-act="politeia"]'); await page.waitForTimeout(2500); ok(await visible('#pt-raiz'), 'Politeia se abre');
  await page.screenshot({ path: join(AQUI, 'gobierno/capturas-tarea/MN5b-despues-v-politeia.jpg'), type: 'jpeg', quality: 70 });
  await portada(SAVES.roma);
  await page.click('#menu [data-act="continue"]'); await page.waitForTimeout(4000); ok(await page.evaluate(() => document.getElementById('menu').hidden && !!Game.state), 'Continuar abre la partida guardada');
  ok(!errores.length, 'sin errores de consola' + (errores.length ? ': ' + errores.slice(0, 5).join(' | ') : ''));
  await writeFile(join(AQUI, 'gobierno/estudios/MN5b-portada.json'), JSON.stringify({ medidas: salida, fallos }, null, 1));
  console.log(fallos.length ? 'NO APTO: ' + fallos.length + ' fallos' : 'APTO');
}
await br.close(); srv.close(); process.exit(fallos.length ? 1 : 0);
