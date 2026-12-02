/* PL3 Politeia: prueba de navegador de la pantalla de política (390x844). Uso: node test/politeia-ui.test.mjs [--capturas]
   1) Página mínima propia (css + 3 scripts): se abre, 7 medallones, se juega en Consejo/Tu casa/Ágora, debate, juicio y fin del año pulsando Pasar.
   2) index.html: carga el juego, existe POLITEIA_UI y el botón de la ficha del ágora está enganchado en ui.js. Falla (exit 1) si algo no se cumple. */
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, '..');
const CAP = process.argv.includes('--capturas'), DIR_CAP = path.join(RAIZ, 'gobierno/capturas/pl3'), DIR_PL4 = path.join(RAIZ, 'gobierno/capturas-tarea');
const SEMILLA = 4242, T0 = Date.now();
const fallos = [], ok = (c, t) => { if (!c) fallos.push(t); console.log((c ? 'bien  ' : 'MAL   ') + t); };
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const PAGINA = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>prueba politeia</title><link rel="stylesheet" href="/css/politeia.css">
<style>body{margin:0;background:#222}</style></head><body><script src="/js/politeia-datos.js"></script><script src="/js/politeia.js"></script><script src="/js/politeia-arte.js"></script><script src="/js/politeia-ui.js"></script></body></html>`;
const srv = createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (u === '/__pt.html') { res.writeHead(200, { 'content-type': MIME['.html'] }); return res.end(PAGINA); }
  const f = path.join(RAIZ, u === '/' ? 'index.html' : u);
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('no'); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const URL0 = 'http://127.0.0.1:' + srv.address().port;
let chromium; try { chromium = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('MAL   no hay playwright: ' + e.message); process.exit(1); }
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
if (CAP) fs.mkdirSync(DIR_CAP, { recursive: true });
const errores = [];
async function pagina() {
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, serviceWorkers: 'block' });
  const p = await ctx.newPage();
  p.on('pageerror', e => errores.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errores.push('consola: ' + m.text()); });
  return p;
}
const foto = async (p, n) => { if (CAP) await p.screenshot({ path: path.join(DIR_CAP, n + '.png') }); };
const visible = (p, s) => p.locator(s).first().isVisible().catch(() => false);
// PL6: con un lugar abierto, su escena pintada tapa la ciudad; para ir a otro lugar se cierra primero (como hace quien juega)
const abreLugar = async (pg, lugar) => { if (await visible(pg, '#pt-pergamino .pt-cerrar[data-x="cerrar"]')) { await pg.click('#pt-pergamino .pt-cerrar[data-x="cerrar"]'); await pg.waitForTimeout(150); } await pg.click('.pt-medallon[data-lugar="' + lugar + '"]'); };
const estado = p => p.evaluate(() => { const P = POLITEIA_UI._estado(); return P ? { pasos: P.pasos, est: P.estacion, duelo: !!P.duelo, juicio: !!P.juicio, fin: !!P.fin, cron: P.cronica.length, plata: P.casas.tuya.plata, fama: P.casas.tuya.fama } : null; });
try {
  // ---------- 1. Página mínima ----------
  const p = await pagina();
  await p.goto(URL0 + '/__pt.html');
  await p.evaluate(s => { try { localStorage.clear(); } catch (e) {} POLITEIA_UI.abrir({ polis: 'atenas', semilla: s }); }, SEMILLA);
  ok(await visible(p, '#pt-raiz'), 'se abre la pantalla (#pt-raiz)');
  ok(await p.locator('.pt-medallon').count() === 7, 'hay 7 medallones');
  for (const id of ['consejo', 'casa', 'agora', 'asamblea', 'tribunal', 'santuario', 'puerto']) ok(await p.locator('.pt-medallon[data-lugar="' + id + '"]').count() === 1, 'medallón ' + id);
  const h = await p.evaluate(() => ({ sh: document.querySelector('#pt-scroll').scrollHeight, ch: document.querySelector('#pt-scroll').clientHeight, ho: document.documentElement.scrollWidth, w: innerWidth }));
  ok(h.sh <= h.ch + 1 && await p.evaluate(() => { const i = document.querySelector('#pt-fondo'); return i.complete && i.naturalWidth > 0 && /escena-ciudad\.webp$/.test(i.src); }), 'PL6 la ciudad es una vista pintada que cabe entera, sin deslizar (' + h.sh + ' <= ' + h.ch + ')');
  ok(h.ho <= h.w, 'sin desplazamiento horizontal');
  ok(await visible(p, '#pt-pasar'), '«Pasar» visible al abrir');
  await foto(p, '01-ciudad');
  await p.evaluate(() => { document.querySelector('#pt-scroll').scrollTop = 560; }); await p.waitForTimeout(150); await foto(p, '02-ciudad-abajo');
  await p.evaluate(() => { document.querySelector('#pt-scroll').scrollTop = 0; });

  // juega una acción real desde el pergamino de un lugar
  async function jugarEn(lugar, foto_) {
    if (await visible(p, '#pt-pergamino')) await p.click('#pt-pergamino .pt-cerrar[data-x="cerrar"]');
    const antes = await estado(p);
    await p.click('.pt-medallon[data-lugar="' + lugar + '"]'); await p.waitForTimeout(450);
    const verPerg = await visible(p, '#pt-pergamino'), n = await p.locator('#pt-pergamino .pt-accion').count();
    ok(verPerg && n > 0, 'al tocar ' + lugar + ' sale el pergamino con acciones (' + n + ')');
    ok(await visible(p, '#pt-pasar'), '«Pasar» visible con el pergamino de ' + lugar);
    if (foto_) await foto(p, foto_);
    if (!n) return null;
    const id = await p.locator('#pt-pergamino .pt-accion').first().getAttribute('data-id');
    await p.locator('#pt-pergamino .pt-accion').first().click(); await p.waitForTimeout(100);
    if (await p.locator('.pt-objetivo').count()) {
      const frases = await p.locator('.pt-objetivo').allInnerTexts();
      ok(frases.every(f => f.trim().length > 2 && !/^[a-z]+[:>]/.test(f) && !/undefined|null/.test(f)), 'objetivos en frases llanas de ' + id + ': ' + frases.slice(0, 2).join(' | '));
      await p.locator('.pt-objetivo').first().click(); await p.waitForTimeout(100);
    }
    const des = await estado(p);
    ok(des.cron > antes.cron, 'se jugó «' + id + '» en ' + lugar + ' (la crónica crece)');
    return id;
  }
  const viaPasar = async () => { const b = p.locator('#pt-pasar'); await b.click(); await p.waitForTimeout(60); };
  const pasarHasta = async (cond, max = 12) => { for (let i = 0; i < max; i++) { const e = await estado(p); if (cond(e)) return e; ok(await visible(p, '#pt-pasar') || e.fin, '«Pasar» visible'); await viaPasar(); } return estado(p); };

  // Primavera: Consejo
  let e = await estado(p); ok(e.est === 0, 'empieza en primavera');
  await jugarEn('consejo', '03-consejo');
  e = await pasarHasta(x => x.est === 1);
  // Verano: Tu casa y Ágora
  ok(e.est === 1, 'llega el verano pulsando Pasar');
  await jugarEn('casa', '04-casa');
  await jugarEn('agora', '05-agora');
  if (await visible(p, '#pt-pergamino')) await p.click('#pt-pergamino .pt-cerrar[data-x="cerrar"]');
  e = await pasarHasta(x => x.est === 2);
  // Otoño: una jugada en la asamblea (si se puede) y debate
  ok(e.est === 2, 'llega el otoño');
  if ((await p.locator('.pt-medallon[data-lugar="asamblea"].hay').count())) await jugarEn('asamblea', null);
  e = await pasarHasta(x => x.duelo, 8);
  ok(e.duelo, 'el otoño acaba en debate');
  await p.waitForTimeout(500);
  ok(await visible(p, '#pt-pergamino') && await p.locator('#pt-pergamino[data-lugar="asamblea"]').count() === 1, 'el pergamino del debate se abre solo');
  ok(await visible(p, '#pt-pasar'), '«Pasar» visible en el debate');
  ok(await p.locator('#pt-pergamino .pt-accion').count() > 0, 'el debate ofrece acciones');
  // Preguntar de verdad: así el debate tiene frases
  if (await p.locator('#pt-pergamino .pt-accion[data-id="preguntar"]').count()) {
    await p.click('#pt-pergamino .pt-accion[data-id="preguntar"]'); await p.waitForTimeout(100);
    ok(await p.locator('.pt-objetivo').count() > 0, 'preguntar ofrece objetivos');
    await p.locator('.pt-objetivo').last().click(); await p.waitForTimeout(100);
    { const t = await p.evaluate(() => [...document.querySelectorAll('#pt-pergamino .pt-turnos li')].map(li => ({ a: li.getAttribute('aria-label') || '', ico: li.querySelectorAll('svg').length, b: (li.querySelector('b') || {}).innerText || '' })));
      ok(t.length >= 1 && t.every(x => /^Preguntaste a|te preguntó/.test(x.a) && x.ico >= 3 && /verdad|call|minti|mentiste/.test(x.b)), 'PL5 el debate cuenta lo dicho con dibujos: quién pregunta, a quién y qué respondió (' + JSON.stringify(t.slice(0, 1)) + ')'); }
  }
  await foto(p, '06-debate');
  // responder de verdad cuando toca
  for (let i = 0; i < 6; i++) { const s = await estado(p); if (!s.duelo) break; const a = p.locator('#pt-pergamino .pt-accion[data-id="verdad"], #pt-pergamino .pt-accion[data-id="callar"]'); if (await a.count()) { await a.first().click(); await p.waitForTimeout(80); } else await viaPasar(); }
  e = await pasarHasta(x => !x.duelo && x.est >= 2, 12);
  e = await pasarHasta(x => x.est === 3 || x.fin, 12);
  // Invierno: tribunal
  if (!e.fin) {
    if (e.juicio) ok(await p.locator('#pt-pergamino[data-lugar="tribunal"]').count() === 1 && await visible(p, '#pt-pergamino'), 'con juicio, el tribunal se abre solo');
    else await abreLugar(p, 'tribunal').catch(() => {});
    await p.waitForTimeout(500); await foto(p, '07-tribunal');
    if (await visible(p, '#pt-pergamino')) await p.click('#pt-pergamino .pt-cerrar[data-x="cerrar"]').catch(() => {});
  } else await foto(p, '07-tribunal');
  // Hasta el final del año solo con Pasar (máx. 300)
  let n = 0; while (n < 300 && !(await visible(p, '#pt-fin'))) { const s = await estado(p); if (s.fin) break; await p.locator('#pt-pasar').click({ timeout: 4000 }); n++; }
  await p.waitForTimeout(300);
  ok(await visible(p, '#pt-fin'), 'se llega a #pt-fin pulsando Pasar (' + n + ' veces)');
  const finTxt = await p.locator('#pt-fin').innerText().catch(() => '');
  ok(/Fin del año/.test(finTxt) && /La vasija del año/.test(finTxt) && /Otro año/.test(finTxt) && /Salir/.test(finTxt), 'el final del año trae resultado, la vasija (que hace de crónica, PL4b) y botones');
  ok(!/Senado|Partenón|moneda/i.test(await p.locator('#pt-raiz').innerText()), 'sin «Senado», Partenón ni monedas en la pantalla');
  await foto(p, '08-fin');
  await p.click('#pt-otro'); await p.waitForTimeout(200);
  ok(!(await visible(p, '#pt-fin')) && (await estado(p)).est === 0, '«Otro año» empieza otro año');
  await p.click('#pt-salir'); await p.waitForTimeout(100);
  ok(await p.locator('#pt-raiz').count() === 0, '«Salir» quita la pantalla');
  ok(errores.length === 0, 'sin errores de consola en la pantalla (' + errores.slice(0, 3).join(' / ') + ')');

  // ---------- 1b. PL4: santuario, puerto, tribunal, vasija, hitos, guardado v2 ----------
  const jpg = async (pg, n) => { if (CAP) { fs.mkdirSync(DIR_PL4, { recursive: true }); await pg.screenshot({ path: path.join(DIR_PL4, 'PL4-' + n + '.jpg'), type: 'jpeg', quality: 70 }); } };
  const jpgc = async (pg, n, el) => { if (CAP) { fs.mkdirSync(DIR_PL4, { recursive: true }); await (el ? pg.locator(el) : pg).screenshot({ path: path.join(DIR_PL4, 'PL4c-' + n + '.jpg'), type: 'jpeg', quality: 72 }); } };
  const abre = async (pg, P) => { await pg.evaluate(P0 => { try { localStorage.removeItem('aqvila-politeia-vasijas-v1'); localStorage.setItem('aqvila-politeia-v1', JSON.stringify(P0)); } catch (e) {} POLITEIA_UI.abrir({ polis: 'atenas' }); }, P); await pg.waitForTimeout(300); };
  const jugarAccion = async (pg, lugar, id, obj) => {   // abre el lugar, pulsa la acción y (si hace falta) el objetivo
    if (await visible(pg, '#pt-pergamino')) await pg.click('#pt-pergamino .pt-cerrar[data-x="cerrar"]');
    await pg.click('.pt-medallon[data-lugar="' + lugar + '"]'); await pg.waitForTimeout(450);
    const b = pg.locator('#pt-pergamino .pt-accion[data-id="' + id + '"]'); if (!(await b.count())) return false;
    await b.click(); await pg.waitForTimeout(100);
    if (obj) { const o = pg.locator('.pt-objetivo[data-o="' + obj + '"]'); if (!(await o.count())) return false; await o.click(); await pg.waitForTimeout(150); }
    return true;
  };
  const veranoJS = () => { const P = POLITEIA.nueva({ polis: 'atenas', semilla: 4242 }); let n = 0; while (!P.fin && P.estacion < 1 && n++ < 9) POLITEIA.pasar(P); P.casas.tuya.plata = 300; P.casas.tuya.fama = 5; return P; };
  {
    const pa = await pagina(); await pa.goto(URL0 + '/__pt.html');
    const Pv = await pa.evaluate(veranoJS); await abre(pa, Pv);
    // santuario: oráculo (dice su frase), regalo y ofrenda
    ok(await jugarAccion(pa, 'santuario', 'oraculo'), 'PL4 el santuario ofrece «Consultar el oráculo»');
    let txt = await pa.locator('#pt-pergamino').innerText();
    ok(await pa.locator('.pt-oraculo').count() === 1 && /«[^»]{10,}»/.test(txt), 'PL4 el oráculo dice su frase entre comillas');
    await jpg(pa, '02-santuario-oraculo');
    ok(await jugarAccion(pa, 'santuario', 'inclinar'), 'PL4 el santuario ofrece «Hacer un regalo al oráculo»');
    ok((await pa.evaluate(() => POLITEIA_UI._estado().secretos.some(s => s.t === 'compró al oráculo'))), 'PL4 el regalo deja el secreto «compró al oráculo»');
    ok(await pa.locator('#pt-pergamino .pt-accion[data-id="oraculo"]').count() === 0, 'PL4 el oráculo solo una vez al año');
    ok(await jugarAccion(pa, 'santuario', 'ofrenda'), 'PL4 la ofrenda del santuario sigue jugable');
    await pa.close();
    // puerto: huésped con objetivo en frase llana, boda con objetivo, enviado
    const pb = await pagina(); await pb.goto(URL0 + '/__pt.html'); await abre(pb, await pb.evaluate(veranoJS));
    await abreLugar(pb, 'puerto'); await pb.waitForTimeout(450);
    await jpg(pb, '03-puerto');
    await pb.click('#pt-pergamino .pt-accion[data-id="huesped"]'); await pb.waitForTimeout(100);
    const fr = await pb.locator('.pt-objetivo').allInnerTexts();
    ok(fr.length === 3 && /Corinto, la del istmo/.test(fr.join('|')) && /Egina/.test(fr.join('|')) && /Mégara/.test(fr.join('|')), 'PL4 el huésped ofrece las tres polis en frases llanas (' + fr.join(' | ') + ')');
    await pb.locator('.pt-objetivo[data-o="corinto"]').click(); await pb.waitForTimeout(150);
    ok(await pb.evaluate(() => POLITEIA_UI._estado().huesped.polis === 'corinto'), 'PL4 el huésped de Corinto queda en la partida');
    await pb.click('#pt-pergamino .pt-accion[data-id="boda"]'); await pb.waitForTimeout(100);
    const fb = await pb.locator('.pt-objetivo').allInnerTexts();
    ok(fb.length > 0 && fb.every(f => /^Una boda con la casa del /.test(f)), 'PL4 la boda ofrece casas con frase llana (' + fb.slice(0, 2).join(' | ') + ')');
    await pb.locator('.pt-objetivo').first().click(); await pb.waitForTimeout(150);
    ok(await pb.evaluate(() => !!POLITEIA_UI._estado().boda), 'PL4 la boda se concierta');
    await pb.close();
    // tribunal con juicio: jueces con nombre y cómo te miran, y el testigo
    const pc = await pagina(); await pc.goto(URL0 + '/__pt.html');
    const Pj = await pc.evaluate(() => {
      for (let s = 1; s < 80; s++) {
        const P = POLITEIA.nueva({ polis: 'atenas', semilla: s }); let n = 0; while (!P.fin && P.estacion < 1 && n++ < 9) POLITEIA.pasar(P);
        P.casas.tuya.plata = 300; P.casas.tuya.fama = 5; POLITEIA.jugar(P, 'huesped', 'egina'); POLITEIA.jugar(P, 'inclinar'); POLITEIA.jugar(P, 'inclinar');
        n = 0; while (!P.fin && !P.juicio && n++ < 40) POLITEIA.pasar(P);
        if (P.juicio && P.estacion === 3 && P.juicio.jueces.filter(j => j.inc < 1).length >= 2) return P;
      } return null; });
    ok(!!Pj, 'PL4 hay una partida con juicio y huésped para probar el tribunal');
    if (Pj) {
      await abre(pc, Pj); await abreLugar(pc, 'tribunal'); await pc.waitForTimeout(450);
      const nj = await pc.locator('.pt-jueces li').count(), tj = await pc.locator('.pt-jueces').innerText();
      { const lj = await pc.evaluate(() => [...document.querySelectorAll('.pt-jueces li')].map(li => ({ a: li.getAttribute('aria-label') || '', img: li.querySelectorAll('svg.pt-juez-img').length, w: Math.round((li.querySelector('svg') || li).getBoundingClientRect().width), n: (li.querySelector('b') || {}).innerText || '', m: (li.querySelector('span') || {}).innerText || '' })));
        ok(nj === 5 && lj.every(j => /te mira (bien|regular|mal)$/.test(j.a) && j.img === 1 && j.w >= 52 && j.n.length > 2 && /^(bien|regular|mal)$/.test(j.m)) && tj.length > 20, 'PL4/PL5 el tribunal enseña cinco jueces dibujados, con nombre y si te miran bien, regular o mal (' + JSON.stringify(lj[0]) + ')'); }
      ok(/te acusa de/.test(await pc.locator('#pt-pergamino').innerText()), 'PL4 el tribunal enseña los cargos');
      { const g = await pc.evaluate(() => { const pg = document.querySelector('#pt-pergamino'), b = pg.querySelector('.pt-accion[data-id="testigo"]'), r = b && b.getBoundingClientRect(), rp = pg.getBoundingClientRect(), pa = document.querySelector('#pt-pasar').getBoundingClientRect();
          return { hay: !!b, st: pg.scrollTop, dentro: !!b && r.top >= rp.top && r.bottom <= rp.bottom - 2 && r.bottom <= pa.top, b: r && Math.round(r.bottom), p: Math.round(Math.min(rp.bottom, pa.top)) }; });
        ok(g.hay && g.st === 0 && g.dentro, 'PL4c el botón del testigo se ve entero sin desplazar, por encima de «Pasar» (' + JSON.stringify(g) + ')'); }
      { const f = await pc.evaluate(() => [...document.querySelectorAll('.pt-jueces li, .pt-jueces li span, .pt-jueces li b')].map(e => parseFloat(getComputedStyle(e).fontSize)));
        ok(f.length === 15 && Math.min(...f) >= 12, 'PL5 los jueces van dibujados; su nombre y su palabra miden al menos 12 px (' + Math.min(...f) + ' px)'); }
      await jpg(pc, '04-juicio-jueces'); await jpgc(pc, '01-juicio-testigo');
      // PL4b: un cargo con el mismo texto que otro se dice una vez con «×2»
      await pc.evaluate(() => { const P = POLITEIA_UI._estado(), s = P.secretos.find(x => x.id === P.juicio.cargos[0]); const c = JSON.parse(JSON.stringify(s)); c.id = s.id + '-b'; P.secretos.push(c); P.juicio.cargos.push(c.id); });
      await abreLugar(pc, 'tribunal'); await pc.waitForTimeout(300);
      { const lin = await pc.locator('#pt-pergamino .pt-linea', { hasText: 'te acusa de' }).first().innerText(), m = lin.match(/«[^»]+»/g) || [];
        ok(/×[2-9]/.test(lin) && new Set(m).size === m.length, 'PL4b el juicio no repite un cargo: lo agrupa con «×n» (' + lin.slice(0, 90) + ')'); }
      const sum0 = Pj.juicio.jueces.reduce((a, j) => a + j.inc, 0);
      await pc.click('#pt-pergamino .pt-accion[data-id="testigo"]'); await pc.waitForTimeout(200);
      ok((await pc.evaluate(() => POLITEIA_UI._estado().juicio.jueces.reduce((a, j) => a + j.inc, 0))) > sum0 && await pc.locator('#pt-pergamino .pt-accion[data-id="testigo"]').count() === 0, 'PL4 el testigo sube jueces y no se repite');
    }
    await pc.close();
    // hito: un asunto aprobado se dibuja en la ciudad y al tocarlo dice su texto
    const pd = await pagina(); await pd.goto(URL0 + '/__pt.html');
    const Ph = await pd.evaluate(() => {
      for (let s = 1; s < 80; s++) { const P = POLITEIA.nueva({ polis: 'atenas', semilla: s }); let n = 0; while (!P.fin && P.estacion < 3 && n++ < 40) POLITEIA.pasar(P); if (!P.fin && POLITEIA.hitos(P).length >= 1) return P; } return null; });
    ok(!!Ph, 'PL4 hay una partida con un asunto aprobado para probar el hito');
    if (Ph) {
      await abre(pd, Ph); const hs = await pd.evaluate(() => POLITEIA.hitos(POLITEIA_UI._estado()));
      ok(await pd.locator('.pt-hito').count() === hs.length && hs.length >= 1, 'PL4 cada asunto aprobado aparece dibujado en la ciudad (' + hs.map(h => h.cinta).join(', ') + ')');
      ok((await pd.locator('.pt-hito-cinta').allInnerTexts()).join('|') === hs.map(h => h.cinta).join('|'), 'PL4 cada hito lleva una cinta con su nombre');
      const imgOk = await pd.evaluate(() => Promise.all([...document.querySelectorAll('.pt-hito img')].map(i => i.complete ? i.naturalWidth > 0 : new Promise(r => { i.onload = () => r(true); i.onerror = () => r(false); }))));
      ok(imgOk.every(Boolean), 'PL4 los dibujos de los hitos cargan');
      const y = await pd.evaluate(() => { const b = document.querySelector('.pt-hito'); return parseFloat(b.style.top); });
      await pd.evaluate(yy => { document.querySelector('#pt-scroll').scrollTop = Math.max(0, yy - 280); }, y); await pd.waitForTimeout(400);
      await pd.locator('.pt-hito').first().click(); await pd.waitForTimeout(450);
      ok((await pd.locator('#pt-pergamino').innerText()).includes(hs[0].texto) && !(await visible(pd, '#pt-cinta')), 'PL4 tocar un hito dice su texto (PL4c: en el pergamino de abajo, no en una cinta arriba)');
      { const g = await pd.evaluate(() => {
          const pg = document.querySelector('#pt-pergamino'), top = pg.getBoundingClientRect().top, esc = document.querySelector('#pt-escena').getBoundingClientRect();
          const libre = el => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (y < esc.top || y > top) return null; const e = document.elementFromPoint(x, y); return !!e && el.contains(e); };
          const h = document.querySelector('.pt-hito'), meds = [...document.querySelectorAll('.pt-medallon .pt-med-disco')].map(libre).filter(v => v !== null);
          const lum = c => { const m = c.match(/[\d.]+/g).slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
          const cs = getComputedStyle(pg.querySelector('.pt-linea')), a = lum(cs.color), b = lum(getComputedStyle(pg).backgroundColor);
          return { hito: libre(h), meds: meds.length, tapados: meds.filter(v => !v).length, contraste: +((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(1) }; });
        ok(g.hito === true && g.tapados === 0, 'PL4c la explicación del hito no tapa el hito ni los medallones a la vista (' + JSON.stringify(g) + ')');
        ok(g.contraste >= 7, 'PL4c la explicación del hito tiene buen contraste (' + g.contraste + ':1)'); }
      await jpg(pd, '07-ciudad-hito'); await jpgc(pd, '02-hito');
      await pd.click('#pt-pergamino [data-x="cerrar"]'); await pd.waitForTimeout(150);
      ok(!(await visible(pd, '#pt-pergamino')), 'PL4c la explicación del hito se cierra');
      // la vasija se abre con escenas en bandas y la vasija del año
      await pd.click('#pt-vasija'); await pd.waitForTimeout(250);
      const nb = await pd.locator('#pt-vas .pt-banda').count();
      ok(await visible(pd, '#pt-vas') && nb >= 1 && nb <= 8 && await pd.locator('#pt-vas .pt-vasija-img').count() === 1, 'PL4 la vasija se abre con su dibujo y escenas en bandas (' + nb + ')');
      // PL5: la vasija es un ánfora grande con una escena pintada por cada cosa que pasó; debajo, una sola frase (la de la escena tocada)
      { const v = await pd.evaluate(() => { const r = document.querySelector('#pt-vas .pt-vasija-img'), E = POLITEIA.escenas(POLITEIA_UI._estado()), tipos = E.map(POLITEIA_ARTE.tipoEscena);
          const esc = [...r.querySelectorAll('.pt-esc')], ley = () => (document.querySelector('#pt-vas .pt-ley-txt') || {}).innerText || '', l0 = ley();
          const mx = Math.max(...Object.values(tipos.reduce((o, t) => (o[t] = (o[t] || 0) + 1, o), {})));
          return { w: Math.round(r.getBoundingClientRect().width), esc: esc.length, n: E.length, dist: new Set(tipos).size, mx, tipos: tipos.join(','), l0, frases: document.querySelectorAll('#pt-vas .pt-banda').length, sinDibujo: tipos.filter(t => !POLITEIA_ARTE.ESCENAS.includes(t)).length }; });
        ok(v.w >= 280 && v.esc === v.n && v.sinDibujo === 0, 'PL5 la vasija es grande y lleva pintada una escena por cada cosa que pasó (' + v.w + ' px, ' + v.esc + ' de ' + v.n + ')');
        ok(v.dist >= Math.min(4, v.n) && v.mx <= 3, 'PL5 las escenas de la vasija son dibujos distintos, no las mismas tres figuras (' + v.tipos + ')');
        ok(v.frases === 1 && /Primavera|Verano|Otoño|Invierno/.test(v.l0), 'PL5 debajo de la vasija hay una sola frase, con su estación (' + v.l0.replace(/\s+/g, ' ').slice(0, 60) + ')');
        if (v.n > 1) { await pd.locator('#pt-vas .pt-esc').last().click(); await pd.waitForTimeout(80); const l1 = await pd.locator('#pt-vas .pt-ley-txt').innerText();
          await pd.click('#pt-vas [data-esc-paso="-1"]'); await pd.waitForTimeout(80); const l2 = await pd.locator('#pt-vas .pt-ley-txt').innerText();
          ok(l1 !== v.l0 && l2 !== l1 && await pd.locator('#pt-vas .pt-esc.on').count() === 1, 'PL5 tocar una escena de la vasija (o las flechas) cambia la frase y marca la escena'); } }
      await jpg(pd, '05-vasija'); await jpgc(pd, '03-vasija');
      await pd.click('#pt-vas [data-x="cerrar-vasija"]'); await pd.waitForTimeout(100);
      ok(!(await visible(pd, '#pt-vas')), 'PL4 la vasija se cierra');
      // hasta el final: la vasija del año sale en el pergamino final, y el año se guarda
      let n2 = 0; while (n2 < 300 && !(await visible(pd, '#pt-fin'))) { const s = await estado(pd); if (s.fin) break; await pd.locator('#pt-pasar').click({ timeout: 4000 }); n2++; }
      await pd.waitForTimeout(300);
      ok(await visible(pd, '#pt-fin') && await pd.locator('#pt-fin .pt-banda').count() >= 1 && /La vasija del año/.test(await pd.locator('#pt-fin').innerText()), 'PL4 el final del año trae la vasija del año');
      { const r = await pd.evaluate(() => { const f = document.querySelector('#pt-fin'), t = f.innerText, c = f.querySelector('.pt-fin-caja');
          return { orden: t.indexOf('El tribunal') >= 0 && t.indexOf('El tribunal') < t.indexOf('La vasija del año') && (t.indexOf('Lo votado') < 0 || t.indexOf('Lo votado') < t.indexOf('La vasija del año')),
            cron: f.querySelectorAll('.cronica').length, rep: f.querySelectorAll('.pt-banda.voto, .pt-banda.veredicto, .pt-banda.fin').length, todas: f.querySelectorAll('.pt-banda').length, alto: c.scrollHeight }; });
        ok(r.orden && r.cron === 0, 'PL4b el pergamino final pone lo votado y el tribunal antes de la vasija, sin crónica aparte');
        ok(r.rep === 0 || r.rep === r.todas, 'PL4b la vasija del final no repite votaciones ni sentencia (' + r.rep + ' de ' + r.todas + ')');
        ok(r.alto <= 1500, 'PL4b el pergamino final cabe en menos de dos pantallas (' + r.alto + ' px)'); }
      await jpg(pd, '06-fin-vasija');
      const gv = await pd.evaluate(() => JSON.parse(localStorage.getItem('aqvila-politeia-vasijas-v1') || '[]'));
      ok(gv.length === 1 && gv[0].escenas.length >= 1, 'PL4 la vasija del año se guarda en localStorage (' + gv.length + ')');
      await pd.click('#pt-otro'); await pd.waitForTimeout(300);
      const guardados = gv[0].hitos.filter(h => ['deudas', 'esclavitud', 'salamina', 'aceite', 'pozos', 'censo', 'apelacion', 'entierros'].includes(h.id)).length;
      ok(await pd.locator('.pt-hito.viejo').count() === guardados, 'PL4 en el año nuevo siguen dibujados los hitos guardados (' + guardados + ')');
      await pd.click('#pt-vasija'); await pd.waitForTimeout(200);
      ok(await pd.locator('#pt-vas .pt-mini').count() === 1, 'PL4 la vasija enseña las de años pasados en fila pequeña');
      await pd.locator('#pt-vas .pt-mini').first().click(); await pd.waitForTimeout(150);
      ok(await pd.locator('#pt-vas .pt-banda').count() >= 1, 'PL4 se puede mirar una vasija pasada');
      await pd.click('#pt-vas [data-x="cerrar-vasija"]'); await pd.waitForTimeout(100);
      // PL4c: al acabar el segundo año, el final enseña la fila de años pasados (sin la del año que acaba) y se puede abrir
      let n3 = 0; while (n3 < 300 && !(await visible(pd, '#pt-fin'))) { await pd.locator('#pt-pasar').click({ timeout: 4000 }).catch(() => {}); n3++; }
      await pd.waitForTimeout(300);
      { const f = await pd.evaluate(() => ({ minis: document.querySelectorAll('#pt-fin .pt-mini').length, t: (document.querySelector('#pt-fin .pt-mini') || {}).innerText || '', h: Math.round(((document.querySelector('#pt-fin .pt-mini') || { getBoundingClientRect: () => ({}) }).getBoundingClientRect().height) || 0), sub: /Vasijas de otros años/.test(document.querySelector('#pt-fin').innerText) }));
        ok(f.minis === 1 && f.sub && /Año 1/.test(f.t) && f.h >= 44, 'PL4c el final del segundo año trae la fila de vasijas pasadas (' + JSON.stringify(f) + ')'); }
      await pd.evaluate(() => { const m = document.querySelector('#pt-fin .pt-fila-vasijas'); if (m) m.scrollIntoView({ block: 'center' }); }); await pd.waitForTimeout(150);
      await jpgc(pd, '04-fin-fila-vasijas');
      await pd.locator('#pt-fin .pt-mini').first().click(); await pd.waitForTimeout(250);
      ok(await visible(pd, '#pt-vas') && /La vasija del año 1/.test(await pd.locator('#pt-vas').innerText()) && await pd.locator('#pt-vas .pt-banda').count() >= 1, 'PL4c desde el final se abre la vasija de un año pasado');
    }
    await pd.close();
    // guardado v2: sin los campos nuevos, la pantalla lo carga y se juega
    const pe = await pagina(); await pe.goto(URL0 + '/__pt.html');
    const v2 = await pe.evaluate(() => { const P = POLITEIA.nueva({ polis: 'atenas', semilla: 77 }); P.v = 2; delete P.oraculo; delete P.huesped; delete P.boda; delete P.testigo; return P; });
    await abre(pe, v2); await pe.evaluate(() => { const l = []; for (let i = 0; i < 12; i++) l.push({ n: i + 1, escenas: [{ estacion: 0, quien: 'ciudad', texto: 'x' + i, tipo: 'ciudad' }], hitos: [] }); localStorage.setItem('aqvila-politeia-vasijas-v1', JSON.stringify(l)); });
    ok(await visible(pe, '#pt-raiz') && await pe.evaluate(() => { const P = POLITEIA_UI._estado(); return P.v === 3 && P.huesped === null && P.testigo === false; }), 'PL4 un guardado v2 carga y se migra a v3');
    let m = 0; while (m++ < 40 && !(await pe.evaluate(() => POLITEIA_UI._estado().fin))) await pe.locator('#pt-pasar').click({ timeout: 4000 }).catch(() => {});
    ok(await visible(pe, '#pt-fin'), 'PL4 el año del guardado v2 se juega hasta el final');
    ok((await pe.evaluate(() => JSON.parse(localStorage.getItem('aqvila-politeia-vasijas-v1')).length)) === 10, 'PL4 se guardan como mucho 10 vasijas');
    await pe.close();
  }

  // PL3b: la barra de abajo. Partida de polis: botón «Politeia» que abre la política. Partida romana: ni botón ni hueco.
  const menu = async pg => { await pg.goto(URL0 + '/index.html', { waitUntil: 'load' }); await pg.waitForSelector('#menu .pn-carta [data-pn="nueva"]', { timeout: 30000 }); await pg.waitForTimeout(1200); };
  const cierraModal = pg => pg.evaluate(() => { const m = document.getElementById('modal'); if (m) m.hidden = true; const h = document.getElementById('popsheet'); if (h) h.hidden = true; });
  {
    const pg = await pagina(); pg.on('dialog', d => d.accept()); await menu(pg);
    await pg.evaluate(() => { UI.semillaPolis = 7; });
    await pg.click('#menu .pn-carta [data-pn="nueva"]'); await pg.waitForTimeout(400);
    await pg.click('#menu [data-pnpolis="atenas"]'); await pg.waitForTimeout(300);
    await pg.click('#menu [data-act="newpolis"]'); await pg.waitForTimeout(5000); await cierraModal(pg);
    const bt = pg.locator('#tabs3 [data-act="politeia"]');
    ok(await bt.count() === 1 && await bt.isVisible(), 'PL3b partida de polis: el botón «Politeia» está en la barra de abajo');
    const geo = await pg.evaluate(() => { const bs = [...document.querySelectorAll('#tabs3 button')].filter(x => x.offsetParent), b = document.querySelector('#tabs3 [data-act="politeia"]'); return { n: bs.length, w: innerWidth, ok: bs.every(x => { const r = x.getBoundingClientRect(), s = x.querySelector('span'); return r.left >= 0 && r.right <= innerWidth + 0.5 && s.scrollWidth <= s.clientWidth + 1 && s.getBoundingClientRect().right <= r.right + 0.5; }), txt: b.innerText.trim() }; });
    ok(geo.n === 6 && geo.ok && /^politeia$/i.test(geo.txt), 'PL3b la barra tiene sus botones (6, con Politeia y sin Senado: PL4c) y caben a 390 px sin cortar el texto (' + JSON.stringify(geo) + ')');
    { const t = await pg.evaluate(() => ({ vis: [...document.querySelectorAll('#tabs3 button')].filter(b => b.offsetParent).map(b => b.innerText.trim()).join(' '), n: document.getElementById('tabs3').dataset.n }));
      ok(!/Senado/i.test(t.vis) && t.n === '6', 'PL4c partida de polis: la barra no enseña «Senado» (su sala es la romana) (' + t.vis + ' · data-n ' + t.n + ')'); }
    await jpgc(pg, '05-barra-polis', '#tabs3');
    { const v = [];
      await pg.evaluate(() => document.querySelector('#tabs3 [data-v="senado"]').click()); await pg.waitForTimeout(400); v.push(await pg.evaluate(() => UI.tab));
      await pg.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'inf-senado'; document.body.appendChild(b); b.click(); b.remove(); }); await pg.waitForTimeout(400); v.push(await pg.evaluate(() => UI.tab));
      await pg.evaluate(() => { UI.tab = 'senado'; UI.dirty = true; }); await pg.waitForTimeout(600); v.push(await pg.evaluate(() => UI.tab));
      const r = await pg.evaluate(t => ({ tabs: t, boton: document.querySelectorAll('#inf-senado').length, sala: !!document.querySelector('.sn2-sala, .sen-tabs') }), v);
      ok(r.tabs.every(t => t !== 'senado') && r.boton === 0 && !r.sala, 'PL4c partida de polis: no se entra al Senado romano por la barra, «Ir al Senado» ni el estado guardado (' + JSON.stringify(r) + ')'); }
    // PL4d (examen SB26, usuario «2A»): el mercado de la polis no lleva al Senado romano, y la portada no habla de Roma
    { const r = await pg.evaluate(() => {
        const cap = Game.myCities()[0], c = Game.state.cities[cap]; c.b.mercado = Math.max(1, c.b.mercado || 0); UI.dirty = true;
        MercadoUI.abrir(cap, 'senado'); const h = document.getElementById('mu'), tabs = [...h.querySelectorAll('.mu-tab')].map(b => b.innerText.trim());
        const txt = h.innerText; const pro = [...h.querySelectorAll('[data-m="proponer"], [data-m="pujar"]')].length;
        const k = Game.contratoProponer('annona'), k2 = Game.contratoProponer('tratado', { f: 'cartago' }), pu = Game.publicanoPujar('x');
        const vig = JSON.stringify((Game.state.mercado || {}).contratos || {}); MercadoUI.cerrar();
        return { cap, tabs, senado: /Senado|censores|publicanos/i.test(txt), pro, k: k.ok, k2: k2.ok, motivo: k.motivo, pu: pu.ok, vig };
      });
      ok(r.tabs.length === 3 && !r.tabs.some(t => /Senado/i.test(t)) && !r.senado && r.pro === 0, 'PL4d partida de polis: el mercado no trae la pestaña «Senado y aduanas» ni contratos del Senado, aunque se pida (' + JSON.stringify(r.tabs) + ')');
      // PL5 (usuario «2A», 30/11): aduanas, casas rivales y sucesos vuelven en una pestaña griega, sin nada romano
      { const e = await pg.evaluate(() => { const cap = Game.myCities()[0]; MercadoUI.abrir(cap, 'emporio'); const h = document.getElementById('mu'), on = (h.querySelector('.mu-tab.on') || {}).innerText || '', txt = h.innerText;
          const mas = h.querySelector('[data-m="tasa"][data-d="1"]'), antes = (Game.aduanasVer()[0] || {}).tasa; if (mas) mas.click(); const despues = (Game.aduanasVer()[0] || {}).tasa;
          const tw = [...h.querySelectorAll('.mu-tab')].every(b => b.scrollWidth <= b.clientWidth + 1); MercadoUI.cerrar();
          UI.dirty = true; return { on: on.trim(), txt, antes, despues, tw }; });
        await pg.waitForTimeout(600); const btn = await pg.evaluate(() => (document.querySelector('[data-act="mercadoui"]') || {}).innerText || '');
        ok(/^Emporio y aduanas$/i.test(e.on) && /ADUANA DEL EMPORIO/i.test(e.txt) && /CASAS RIVALES/i.test(e.txt) && /SUCESOS DEL MES/i.test(e.txt), 'PL5 partida de polis: la pestaña «Emporio y aduanas» trae la aduana, las casas rivales y los sucesos del mes (' + e.on + ')');
        ok(!/Senado|censor|publican|portori|Roma\b|cónsul/i.test(e.txt), 'PL5 la pestaña del emporio no dice nada romano');
        ok(e.despues > e.antes && e.tw, 'PL5 la aduana del emporio se sube con «+» y las tres pestañas caben a 390 px (' + e.antes + ' → ' + e.despues + ')');
        ok(!btn || !/Senado/i.test(btn), 'PL5 el botón del mercado en la ficha de la polis no dice «Senado» (' + btn + ')'); }
      ok(!r.k && !r.k2 && !r.pu && /polis/i.test(r.motivo), 'PL4d partida de polis: proponer un contrato al Senado o pujar con los censores se niega (' + r.motivo + ')');
      await pg.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'menu'; document.body.appendChild(b); b.click(); b.remove(); }); await pg.waitForTimeout(800);
      const m = await pg.evaluate(() => (document.querySelector('#menu .mprogt') || {}).innerText || '');
      ok(/Ciudades de Atenas/.test(m) && !/Roma/.test(m), 'PL4d la portada de una partida de polis dice sus ciudades, no «Ciudades de Roma» (' + m.replace(/\s+/g, ' ') + ')');
      await pg.evaluate(() => { const b = document.querySelector('#menu [data-act="continue"]'); if (b) b.click(); }); await pg.waitForTimeout(1500); await cierraModal(pg); }
    await jpg(pg, '01-barra-politeia');
    await bt.click(); await pg.waitForTimeout(500);
    ok(await visible(pg, '.pt-ep-tarj[data-ep="modo-anio"]') && await visible(pg, '.pt-ep-tarj[data-ep="modo-epoca"]'), 'PL7b sin partida a medias, el botón de la barra enseña la elección (Una época / Un año suelto)');
    await pg.click('.pt-ep-tarj[data-ep="modo-anio"]'); await pg.waitForTimeout(500);
    ok(await visible(pg, '#pt-raiz') && await visible(pg, '#pt-pasar'), 'PL3b el botón de la barra abre Politeia');
    await pg.click('#pt-salir'); await pg.waitForTimeout(200);
    ok(await pg.locator('#pt-raiz').count() === 0 && await bt.count() === 1, 'PL3b al salir de Politeia se vuelve al juego con el botón en la barra');
    await pg.close();
    const pr = await pagina(); pr.on('dialog', d => d.accept()); await menu(pr);
    await pr.evaluate(() => { const b = document.createElement('button'); b.dataset.act = 'new'; document.body.appendChild(b); b.click(); b.remove(); }); await pr.waitForTimeout(5000); await cierraModal(pr);
    const rom = await pr.evaluate(() => ({ n: document.querySelectorAll('#tabs3 button').length, p: document.querySelectorAll('#tabs3 [data-act="politeia"]').length, d: document.getElementById('tabs3').dataset.n, polis: Game.polis() }));
    ok(rom.polis === null && rom.p === 0 && rom.n === 6 && rom.d === '6', 'PL3b partida romana: no hay botón «Politeia» ni hueco (' + rom.n + ' botones)');
    { const tr = await pr.evaluate(() => { const cap = Game.myCities()[0]; MercadoUI.abrir(cap, 'senado'); const tabs = [...document.querySelectorAll('#mu .mu-tab')].map(b => b.innerText.trim()), p = document.querySelectorAll('#mu [data-m="proponer"]').length; MercadoUI.cerrar(); return { tabs, p }; });
      ok(tr.tabs.some(t => /Senado/.test(t)) && tr.p > 0, 'PL4d partida romana: el mercado sigue con «Senado y aduanas» y sus contratos (' + JSON.stringify(tr) + ')'); }
    ok(await pr.evaluate(() => { const b = document.querySelector('#tabs3 [data-v="senado"]'); return !!b && !!b.offsetParent && /^senado$/i.test(b.innerText.trim()); }), 'PL4c partida romana: la barra sigue con «Senado»');
    await pr.close();
  }

  // ---------- 1c. PL8b: la época entera por el paseo por la ciudad, de pie (390×844) y tumbado (844×390) ----------
  const DIR_PL8 = path.join(RAIZ, 'gobierno/capturas-tarea');
  const jpgPl8 = (p, n) => p.screenshot({ path: path.join(DIR_PL8, 'PL8b-' + n + '.jpg'), type: 'jpeg', quality: 70 });
  for (const [W, H, nom, suf] of [[390, 844, 'de pie', 'pie'], [844, 390, 'tumbado', 'tumbado']]) {
    const e0 = errores.length, pe = await pagina(); await pe.setViewportSize({ width: W, height: H });
    await pe.goto(URL0 + '/__pt.html');
    await pe.evaluate(() => { try { localStorage.clear(); } catch (e) {} POLITEIA_UI.abrir({}); }); await pe.waitForTimeout(200);
    ok(await visible(pe, '.pt-ep-tarj[data-ep="modo-epoca"]') && await visible(pe, '.pt-ep-tarj[data-ep="modo-anio"]'), 'PL8b ' + nom + ': sin partida, Politeia enseña la elección con dos tarjetas');
    await pe.click('.pt-ep-tarj[data-ep="modo-epoca"]'); await pe.waitForTimeout(400);
    await pe.evaluate(() => { try { localStorage.clear(); localStorage.setItem('aqvila-politeia-guia-v2', '1'); } catch (e) {} POLITEIA_UI.abrirEpoca({ nueva: true, semilla: 11 }); }); await pe.waitForTimeout(500);
    const mapa = await pe.evaluate(() => { const q = s => document.querySelectorAll(s).length, r = document.querySelector('#pt-raiz').getBoundingClientRect(), img = document.querySelector('.pt-pa-fondo');
      const pins = [...document.querySelectorAll('.pt-pa-pin')].map(b => b.getBoundingClientRect()), mp = document.querySelector('.pt-pa-mapa').getBoundingClientRect();
      return { lug: q('.pt-pa-pin.lug'), casa: q('.pt-pa-pin.casa'), jarras: q('.pt-pa-jarra'), pasos: q('.pt-pa-pasos i:not(.no)'), marcas: q('.pt-pa-pasos i'), viejo: q('.pt-ep-carta') + q('.pt-ep-casa') + q('.pt-ep-sucesoc'), ir: (document.querySelector('.pt-pa-ir') || {}).innerText, ayuda: !!document.querySelector('#pt-ayuda'), medio: (document.querySelector('.pt-pa-medio') || {}).innerText,
        img: !!img && img.complete && img.naturalWidth > 0 && /escena-ciudad\.webp$/.test(img.src), w: Math.round(r.width), h: Math.round(r.height), dentro: pins.every(p => p.left >= mp.left - 1 && p.right <= mp.right + 1 && p.top >= mp.top && p.bottom <= mp.bottom + 1), hscroll: document.documentElement.scrollWidth > innerWidth + 1 || document.querySelector('#pt-raiz').scrollWidth > innerWidth + 1 }; });
    ok(mapa.lug === 4 && mapa.casa === 4 && mapa.jarras === 3 && mapa.marcas === 3 && mapa.pasos === 3 && mapa.img, 'PL8b ' + nom + ': el mapa trae la ciudad pintada, 4 lugares, 4 casas, 3 jarras y 3 marcas de pasos (' + JSON.stringify(mapa).slice(0, 110) + ')');
    const pl = await pe.evaluate(() => { const p = document.querySelector('.pt-pa-barra .pt-pa-plata'), b = document.querySelector('.pt-pa-barra .pt-pa-f2'), r = p && p.getBoundingClientRect(), br = b && b.getBoundingClientRect(); return { t: p ? p.innerText.trim() : '', svg: !!(p && p.querySelector('svg')), dentro: !!r && r.left >= 0 && r.right <= innerWidth && r.width > 0 && br.right <= innerWidth + 1, plata: String(POLITEIA_UI._estado().plata), sc: document.querySelector('.pt-pa-f2').scrollWidth <= document.querySelector('.pt-pa-f2').clientWidth + 1 }; });
    ok(pl.t === pl.plata && pl.svg && pl.dentro && pl.sc, 'PL8e ' + nom + ': la plata (' + pl.t + ') se ve arriba con su icono, junto a las jarras y cabe');
    ok(/Ir a la asamblea/.test(mapa.ir) && mapa.ayuda && /Medio año 1\/10/.test(mapa.medio) && mapa.viejo === 0, 'PL8b ' + nom + ': barra con medio año, «?» y «Ir a la asamblea»; sin la fila de cartas ni la tarjeta de crisis de antes (' + mapa.medio + ')');
    ok(mapa.dentro && !mapa.hscroll && mapa.w >= W - 2 && mapa.h >= H - 2, 'PL8b ' + nom + ': los lugares caben en el mapa y no hay desplazamiento horizontal');
    const peq = () => pe.evaluate(() => { const o = []; for (const el of document.querySelectorAll('#pt-raiz *')) { if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') continue; const tn = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1); if (!tn) continue; const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue; const f = parseFloat(getComputedStyle(el).fontSize); if (f < 12.95) o.push(el.className + ':' + f + ':' + el.textContent.trim().slice(0, 20)); } return o.slice(0, 4); });
    const p1 = await peq(); ok(p1.length === 0, 'PL8b ' + nom + ': mapa con textos de 13 px o más' + (p1.length ? ' (' + p1.join(' | ') + ')' : ''));
    await jpgPl8(pe, 'mapa-' + suf);
    // un lugar con acciones
    const lugar = await pe.evaluate(() => { const b = [...document.querySelectorAll('.pt-pa-pin.lug')].find(x => x.dataset.id !== 'asamblea' && x.querySelector('.n')); return b ? b.dataset.id : null; });
    ok(!!lugar, 'PL8b ' + nom + ': algún lugar tiene acciones (' + lugar + ')');
    await pe.click('.pt-pa-pin.lug[data-id="' + lugar + '"]'); await pe.waitForTimeout(350);
    const hl = await pe.evaluate(() => { const h = document.querySelector('#pt-pa-hoja'), c = h.querySelector('.pt-pa-caja').getBoundingClientRect(), a = h.querySelector('.pt-pa-acc'); return { vis: !h.hidden, n: h.querySelectorAll('.pt-pa-acc').length, ico: h.querySelectorAll('.pt-pa-acc .arr > svg').length, bt: [...h.querySelectorAll('.pt-pa-bt')].map(b => b.innerText.replace(/\s+/g, ' ')), da: h.querySelectorAll('.pt-pa-acc .da').length, quien: a ? a.querySelector('.tx small').innerText : '', dentro: c.left >= -1 && c.right <= innerWidth + 1 && c.top >= -1 && c.bottom <= innerHeight + 1, hs: h.querySelector('.pt-pa-caja').scrollWidth <= h.querySelector('.pt-pa-caja').clientWidth + 1, izq: Math.round(document.querySelector('.pt-pa-mapa').getBoundingClientRect().right), cx: Math.round(c.left) }; });
    ok(hl.vis && hl.n > 0 && hl.ico === hl.n && hl.da === hl.n && hl.bt.every(t => /1 paso/.test(t)) && !!hl.quien, 'PL8b ' + nom + ': tocar un lugar abre su hoja con icono, qué da, quién paga y botón «1 paso» (' + hl.bt.join(' | ') + ' / ' + hl.quien + ')');
    ok(hl.dentro && hl.hs, 'PL8b ' + nom + ': la hoja del lugar cabe en la pantalla sin corte');
    if (W > H) ok(hl.cx >= hl.izq - 4, 'PL8b tumbado: la hoja está a la derecha y no tapa el mapa (hoja desde ' + hl.cx + ', mapa hasta ' + hl.izq + ')');
    await jpgPl8(pe, 'lugar-' + suf);
    // hacer la acción (con pago si lo pide) → aviso y vuelta al mapa
    const p0 = await pe.evaluate(() => POLITEIA_UI._estado().pasos);
    await pe.click('.pt-pa-bt[data-ep="hacer"]:not([disabled])'); await pe.waitForTimeout(150);
    if (await visible(pe, '.pt-ep-hoja-caja')) { const r = pe.locator('.pt-ep-hoja-caja [data-p^="rico:"]:not([disabled])'), t = pe.locator('.pt-ep-hoja-caja [data-p="tu"]:not([disabled])'), u = pe.locator('.pt-ep-hoja-caja [data-p="pueblo"]:not([disabled])'); await (await r.count() ? r : await t.count() ? t : u).first().click(); }
    await pe.waitForTimeout(250);
    const a1 = await pe.evaluate(() => ({ pasos: POLITEIA_UI._estado().pasos, hoja: !document.querySelector('#pt-pa-hoja').hidden, cinta: !document.querySelector('#pt-ep-cinta').hidden, txt: document.querySelector('#pt-ep-cinta').innerText.replace(/\s+/g, ' ').slice(0, 80), marcas: document.querySelectorAll('.pt-pa-pasos i:not(.no)').length }));
    ok(a1.pasos === p0 - 1 && !a1.hoja && a1.cinta && a1.marcas === a1.pasos, 'PL8b ' + nom + ': tras la acción cuesta 1 paso, sale el aviso («' + a1.txt + '») y se vuelve al mapa');
    // la ficha de una casa (PL8e: una que tenga respuestas; si el jefe pide algo que hoy no hay, la ficha lo dice y no ofrece prometer)
    const casaOk = await pe.evaluate(() => { const E = POLITEIA_UI._estado(); return ['gallo', 'caballo', 'carnero', 'delfin'].find(c => !POLITEIA.epoca.conversa(E, c).noHay && !E.usadas.includes('casa:' + c)) || 'gallo'; });
    await pe.click('.pt-pa-pin.casa[data-id="' + casaOk + '"]'); await pe.waitForTimeout(350);
    const fc = await pe.evaluate(() => { const h = document.querySelector('#pt-pa-hoja'), t = h.innerText, c = h.querySelector('.pt-pa-caja'), r = c.getBoundingClientRect(); return { vis: !h.hidden, jefe: !!h.querySelector('.pt-pa-bloque.jefe'), pal: ['Quiere', 'Recuerda', 'Votará', 'Su jefe'].every(x => t.indexOf(x) >= 0), resp: h.querySelectorAll('.pt-pa-resp .pt-pa-bt').length, volver: /Volver a la ciudad/.test(t), emb: !!h.querySelector('.pt-pa-casa-cab svg'), dentro: r.left >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1, hs: c.scrollWidth <= c.clientWidth + 1, ult: [...h.querySelectorAll('.pt-pa-bt')].every(b => b.getBoundingClientRect().height >= 44) }; });
    ok(fc.vis && fc.jefe && fc.pal && fc.resp === 2 && fc.volver && fc.emb, 'PL8b ' + nom + ': la ficha de la casa trae emblema, el jefe que habla, Quiere, Recuerda, Votará, dos respuestas y «Volver a la ciudad»');
    ok(fc.dentro && fc.hs && fc.ult, 'PL8b ' + nom + ': la ficha cabe en la pantalla y los botones miden 44 px o más');
    const p2 = await peq(); ok(p2.length === 0, 'PL8b ' + nom + ': ficha con textos de 13 px o más' + (p2.length ? ' (' + p2.join(' | ') + ')' : ''));
    await jpgPl8(pe, 'casa-' + suf);
    await pe.click('.pt-pa-hoja [data-ep="volver"]'); await pe.waitForTimeout(200);
    ok(await visible(pe, '.pt-pa-pin.casa') && !(await visible(pe, '#pt-pa-hoja')), 'PL8b ' + nom + ': «Volver a la ciudad» deja el mapa libre');
    await pe.click('.pt-pa-pin.casa[data-id="' + casaOk + '"]'); await pe.waitForTimeout(250);
    const p3 = await pe.evaluate(() => POLITEIA_UI._estado().pasos);
    await pe.click('.pt-pa-resp .pt-pa-bt:not([disabled])'); await pe.waitForTimeout(250);
    ok(await pe.evaluate(() => { const E = POLITEIA_UI._estado(); return E.pasos; }) === p3 - 1 && !(await visible(pe, '#pt-pa-hoja')) && await visible(pe, '#pt-ep-cinta'), 'PL8b ' + nom + ': responder al jefe cuesta 1 paso, da aviso y vuelve al mapa');
    await pe.click('.pt-pa-pin.casa[data-id="' + casaOk + '"]'); await pe.waitForTimeout(200);
    ok(await pe.locator('.pt-pa-resp .pt-pa-bt:not([disabled])').count() === 0, 'PL8b ' + nom + ': la misma casa no se visita dos veces el mismo medio año');
    await pe.click('.pt-pa-hoja [data-ep="volver"]');
    // gasta el último paso con otra casa
    await pe.click('.pt-pa-pin.casa[data-id="carnero"]'); await pe.waitForTimeout(200); await pe.click('.pt-pa-resp .pt-pa-bt:not([disabled])'); await pe.waitForTimeout(250);
    ok(await pe.evaluate(() => POLITEIA_UI._estado().pasos) === 0 && await pe.locator('.pt-pa-pasos i:not(.no)').count() === 0, 'PL8b ' + nom + ': gastados los 3 pasos, las marcas quedan vacías');
    await pe.click('.pt-pa-pin.casa[data-id="delfin"]'); await pe.waitForTimeout(200);
    ok(await pe.locator('.pt-pa-resp .pt-pa-bt:not([disabled])').count() === 0 && /Sin pasos/.test(await pe.locator('.pt-pa-resp').innerText()), 'PL8b ' + nom + ': sin pasos, las respuestas salen desactivadas con «Sin pasos»');
    await pe.click('.pt-pa-hoja [data-ep="volver"]'); await pe.waitForTimeout(150);
    await pe.click('.pt-pa-pin.lug[data-id="puerto"]'); await pe.waitForTimeout(250);
    ok(await pe.locator('.pt-pa-acc .pt-pa-bt:not([disabled])').count() === 0, 'PL8b ' + nom + ': sin pasos, los botones del lugar salen desactivados');
    await pe.click('.pt-pa-hoja [data-ep="volver"]'); await pe.waitForTimeout(150);
    // la asamblea (provisional) y el resumen
    await pe.click('.pt-pa-pie [data-ep="pasar"]'); await pe.waitForTimeout(300);
    ok(await visible(pe, '.pt-as.asamblea') && await visible(pe, '[data-ep="votar"]') && await pe.locator('.pt-as-fila').count() === 5, 'PL8b ' + nom + ': «Ir a la asamblea» enseña las 5 voces y «Votar»');
    await pe.click('[data-ep="votar"]'); await pe.waitForTimeout(300);
    ok(await visible(pe, '.pt-rs-sello') && await visible(pe, '[data-ep="siguiente"]') || await visible(pe, '.pt-ep-bat'), 'PL8b ' + nom + ': tras votar sale el resumen con «Siguiente medio año» (o antes la batalla)');
    let vueltas = 0, batalla = false;
    while (vueltas++ < 80 && !(await visible(pe, '.pt-ep-fin-lleno'))) {
      if (await visible(pe, '.pt-ep-seguir')) { if (await visible(pe, '.pt-ep-bat')) batalla = true; await pe.click('.pt-ep-seguir'); }
      else if (await visible(pe, '[data-ep="siguiente"]')) await pe.click('[data-ep="siguiente"]');
      else if (await visible(pe, '[data-ep="votar"]')) await pe.click('[data-ep="votar"]');
      else await pe.click('.pt-pa-pie [data-ep="pasar"]');
      await pe.waitForTimeout(60);
    }
    ok(await visible(pe, '.pt-ep-fin-lleno'), 'PL8b ' + nom + ': se llega a un final a pantalla completa (' + vueltas + ' pasos' + (batalla ? ', con batalla' : '') + ')');
    const fin = await pe.evaluate(() => { const f = document.querySelector('.pt-ep-fin-lleno'), r = f.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), esc: !!f.querySelector('.pt-fin-esc'), tit: (f.querySelector('.pt-ep-fin-tit') || {}).innerText, meds: f.querySelectorAll('.pt-ep-fin-m').length, bot: [...f.querySelectorAll('.pt-ep-fin-bot button')].map(b => b.innerText.trim()) }; });
    ok(fin.esc && !!fin.tit && fin.meds === 3 && fin.bot.join('|') === 'Otra partida|Salir' && fin.w >= W - 2 && fin.h >= H - 2, 'PL8b ' + nom + ': el final trae escena, título «' + fin.tit + '», tres medidas y los botones');
    await pe.click('.pt-ep-fin-bot [data-ep="otra"]'); await pe.waitForTimeout(300);
    ok(await visible(pe, '.pt-pa-pin.casa') && !(await visible(pe, '.pt-ep-fin-lleno')), 'PL8b ' + nom + ': «Otra partida» empieza otra época en el mapa');
    // el «?» sigue
    await pe.click('#pt-ayuda'); await pe.waitForTimeout(250);
    const ay = await pe.evaluate(() => { const c = document.querySelector('.pt-ay'); return { vis: !!c && !!c.offsetParent, filas: c ? c.querySelectorAll('.pt-ay-f').length : 0, guia: !!document.querySelector('.pt-ay-guia'), cw: c ? c.scrollWidth <= c.clientWidth + 1 : false }; });
    ok(ay.vis && ay.filas >= 20 && ay.cw && ay.guia, 'PL8b ' + nom + ': el «?» abre «Cómo se lee» (' + ay.filas + ' filas) con «Ver la guía otra vez»');
    await pe.click('[data-ep="ayuda-cerrar"]'); await pe.waitForTimeout(100);
    ok(!(await visible(pe, '.pt-ay')), 'PL8b ' + nom + ': «Cerrar» cierra la hoja de ayuda');
    await pe.click('#pt-salir'); await pe.waitForTimeout(100);
    ok(await pe.locator('#pt-raiz').count() === 0, 'PL8b ' + nom + ': «Salir» quita la pantalla');
    const mal7 = errores.slice(e0).filter(x => !/Failed to load resource|favicon/i.test(x));
    ok(mal7.length === 0, 'PL8b ' + nom + ': sin errores de consola (' + mal7.slice(0, 3).join(' / ') + ')');
    await pe.close();
  }

  // ---------- 1d. PL8c: guía de 3 bocadillos, asamblea con hemiciclo, resumen del medio año ----------
  const jpgPl8c = (p, n) => p.screenshot({ path: path.join(DIR_PL8, 'PL8c-' + n + '.jpg'), type: 'jpeg', quality: 70 });
  const pequeno = p => p.evaluate(() => { const o = []; for (const el of document.querySelectorAll('#pt-raiz *')) { if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') continue; if (el.closest('svg')) continue; const tn = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1); if (!tn) continue; const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue; const f = parseFloat(getComputedStyle(el).fontSize); if (f < 12.95) o.push(el.className + ':' + f + ':' + el.textContent.trim().slice(0, 20)); } return o.slice(0, 4); });
  for (const [W, H, nom, suf] of [[390, 844, 'de pie', 'pie'], [844, 390, 'tumbado', 'tumbado']]) {
    const e0 = errores.length, pe = await pagina(); await pe.setViewportSize({ width: W, height: H });
    await pe.goto(URL0 + '/__pt.html');
    const abre = (sem) => pe.evaluate(s => { POLITEIA_UI.abrirEpoca({ nueva: true, semilla: s }); }, sem || 11);
    const guia = () => pe.evaluate(() => { const g = document.querySelector('#pt-ep-guia'), b = g && g.querySelector('.pt-gu-bub'); if (!b || g.hidden) return null; const r = b.getBoundingClientRect(); return { txt: b.querySelector('.pt-gu-txt').innerText, aros: g.querySelectorAll('.pt-gu-aro').length, dentro: r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1, botones: [...b.querySelectorAll('button')].map(x => x.innerText.trim()), solapa: (() => { const a = g.querySelector('.pt-gu-aro'); if (!a) return false; const q = a.getBoundingClientRect(); return !(r.right < q.left || r.left > q.right || r.bottom < q.top || r.top > q.bottom); })() }; });
    await pe.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await abre(); await pe.waitForTimeout(500);
    // guía: 3 bocadillos
    let g = await guia();
    ok(g && /árbitro de Atenas 5 años/.test(g.txt) && /tres jarras/.test(g.txt) && g.aros === 3 && g.dentro && !g.solapa && g.botones.join('|') === 'Saltar|Siguiente', 'PL8c ' + nom + ': la guía abre con el fin («' + (g && g.txt.slice(0, 40)) + '»), señala las 3 jarras, cabe y no tapa lo señalado');
    await jpgPl8c(pe, 'guia1-' + suf);
    await pe.click('[data-ep="guia-sig"]'); await pe.waitForTimeout(200); g = await guia();
    ok(g && /Tienes 3 pasos/.test(g.txt) && /casa o un lugar/.test(g.txt) && g.aros === 1 && g.dentro && !g.solapa, 'PL8c ' + nom + ': segundo bocadillo: los pasos, señalando una casa');
    await jpgPl8c(pe, 'guia2-' + suf);
    await pe.click('[data-ep="guia-sig"]'); await pe.waitForTimeout(200); g = await guia();
    ok(g && /asamblea/.test(g.txt) && /el Sí/.test(g.txt) && g.aros === 1 && g.dentro && g.botones.join('|') === 'Saltar|¡A jugar!', 'PL8c ' + nom + ': tercer bocadillo: la asamblea, señalando el botón');
    ok((await pequeno(pe)).length === 0, 'PL8c ' + nom + ': la guía con textos de 13 px o más');
    await jpgPl8c(pe, 'guia3-' + suf);
    await pe.click('[data-ep="guia-sig"]'); await pe.waitForTimeout(150);
    ok(!(await guia()) && await pe.evaluate(() => localStorage.getItem('aqvila-politeia-guia-v2')) === '1', 'PL8c ' + nom + ': al acabar la guía se marca como vista');
    await abre(); await pe.waitForTimeout(300);
    ok(!(await guia()), 'PL8c ' + nom + ': no vuelve a salir');
    // «Ver la guía otra vez» desde el «?»
    await pe.click('#pt-ayuda'); await pe.waitForTimeout(150);
    ok(/Ver la guía otra vez/.test(await pe.locator('.pt-ay-guia').innerText()), 'PL8c ' + nom + ': el «?» ofrece «Ver la guía otra vez»');
    await pe.click('.pt-ay-guia'); await pe.waitForTimeout(250); g = await guia();
    ok(g && /árbitro/.test(g.txt) && !(await visible(pe, '.pt-ay')), 'PL8c ' + nom + ': «Ver la guía otra vez» la abre de nuevo');
    await pe.click('[data-ep="guia-saltar"]'); await pe.waitForTimeout(150);
    ok(!(await guia()), 'PL8c ' + nom + ': «Saltar» la cierra');
    await pe.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await abre(); await pe.waitForTimeout(300);
    await pe.click('[data-ep="guia-saltar"]'); await pe.waitForTimeout(150);
    ok(!(await guia()) && await pe.evaluate(() => localStorage.getItem('aqvila-politeia-guia-v2')) === '1', 'PL8c ' + nom + ': «Saltar» en el primer bocadillo cierra y marca la guía');
    // mapa: la línea de lo que se vota
    const mp = await pe.evaluate(() => { const v = document.querySelector('.pt-pa-prob .vota'), t = v ? v.innerText.replace(/\s+/g, ' ') : '', mh = document.querySelector('.pt-pa-prob .vota .mh'), r = v ? v.getBoundingClientRect() : { left: 0, right: 0, bottom: 0 }; return { t, mh: !!mh && mh.offsetParent !== null && mh.querySelectorAll('circle').length === 21, dentro: r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight, hs: document.documentElement.scrollWidth <= innerWidth + 1 }; });
    ok(/Hoy se vota: .+ (· )?Sí \d+ · hacen falta 11/.test(mp.t) && mp.dentro && mp.hs && (W < H || mp.mh), 'PL8c ' + nom + ': el mapa dice lo que se vota y la cuenta («' + mp.t + '»)' + (W > H ? ' con el mini-hemiciclo de 21 votos' : ''));
    ok((await pequeno(pe)).length === 0, 'PL8c ' + nom + ': mapa con textos de 13 px o más');
    await jpgPl8c(pe, 'mapa-' + suf);
    // la ficha de casa trae la promesa / lo que ganas (PL8e: casas con respuestas; si el jefe pide algo que hoy no hay, no se ofrece prometer)
    const casasOk = await pe.evaluate(() => { const E = POLITEIA_UI._estado(); return ['gallo', 'carnero', 'caballo', 'delfin'].filter(c => !POLITEIA.epoca.conversa(E, c).noHay); });
    const noHayC = await pe.evaluate(() => { const E = POLITEIA_UI._estado(); return ['gallo', 'carnero', 'caballo', 'delfin'].find(c => POLITEIA.epoca.conversa(E, c).noHay) || null; });
    if (noHayC) { await pe.click('.pt-pa-pin.casa[data-id="' + noHayC + '"]'); await pe.waitForTimeout(250); const nh = await pe.evaluate(() => ({ t: (document.querySelector('.pt-pa-nohay') || {}).innerText || '', bt: document.querySelectorAll('.pt-pa-resp .pt-pa-bt').length })); ok(/Hoy no hay .*Vuelve otro medio año/.test(nh.t) && nh.bt === 0, 'PL8e ' + nom + ': si el jefe pide algo que hoy no hay, la ficha lo dice y no ofrece prometer («' + nh.t + '»)'); await pe.click('.pt-pa-hoja [data-ep="volver"]'); await pe.waitForTimeout(100); }
    await pe.click('.pt-pa-pin.casa[data-id="' + casasOk[0] + '"]'); await pe.waitForTimeout(300);
    const fc = await pe.evaluate(() => { const b = document.querySelector('.pt-pa-bloque.prom'), r = [...document.querySelectorAll('.pt-pa-resp .pt-pa-bt')].map(x => x.getBoundingClientRect()); return { prom: b ? b.innerText.replace(/\s+/g, ' ') : '', fuera: r.some(x => x.bottom > innerHeight + 1 || x.right > innerWidth + 1) }; });
    ok(!fc.fuera, 'PL8e ' + nom + ': en la ficha de casa las respuestas se ven sin desplazar');
    ok(/ganas al pactar/i.test(fc.prom) && true, 'PL8c ' + nom + ': la ficha de casa explica lo que ganas al pactar («' + fc.prom.slice(0, 50) + '»)');
    await pe.click('.pt-pa-hoja [data-ep="volver"]'); await pe.waitForTimeout(100);
    // gasta 2 pasos (dos casas) y deja 1 para convencer
    for (const c of casasOk.slice(0, 2)) { await pe.click('.pt-pa-pin.casa[data-id="' + c + '"]'); await pe.waitForTimeout(150); await pe.click('.pt-pa-resp .pt-pa-bt:last-child'); await pe.waitForTimeout(150); }
    ok(await pe.evaluate(() => POLITEIA_UI._estado().pasos) === 1, 'PL8c ' + nom + ': quedan 1 paso para la asamblea');
    await pe.click('.pt-pa-pie [data-ep="pasar"]'); await pe.waitForTimeout(300);
    const as0 = await pe.evaluate(() => { const o = s => document.querySelectorAll(s).length, c = x => document.querySelectorAll('.pt-hemi circle.' + x).length; return { fase: document.querySelector('#pt-raiz').dataset.fase, c: o('.pt-hemi circle'), si: c('si'), no: c('no'), duda: c('duda'), filas: o('.pt-as-fila'), conv: o('.pt-as-fila .pt-pa-mini:not([disabled])'), cuenta: document.querySelector('.pt-as-cuenta .g').innerText.replace(/\s+/g, ' '), asunto: (document.querySelector('.pt-as-asunto b') || {}).innerText, votar: (document.querySelector('.pt-as-votar') || {}).innerText }; });
    ok(as0.fase === 'asamblea' && as0.c === 21 && as0.si + as0.no + as0.duda === 21 && as0.filas === 5 && !!as0.asunto && /Sí \d+/.test(as0.cuenta) && as0.votar === 'Votar', 'PL8c ' + nom + ': asamblea con asunto, hemiciclo de 21 votos (' + as0.si + ' Sí, ' + as0.duda + ' Duda, ' + as0.no + ' No), cuenta «' + as0.cuenta + '», 5 filas y «Votar»');
    ok(as0.conv > 0, 'PL8c ' + nom + ': hay grupos que se pueden convencer con 1 paso (' + as0.conv + ')');
    // convencer: el hemiciclo cambia al momento y cuesta un paso
    await pe.click('.pt-as-fila .pt-pa-mini:not([disabled])'); await pe.waitForTimeout(120);
    const as1 = await pe.evaluate(() => { const c = x => document.querySelectorAll('.pt-hemi circle.' + x).length; return { si: c('si'), no: c('no'), duda: c('duda'), pasos: POLITEIA_UI._estado().pasos, marcas: document.querySelectorAll('.pt-pa-pasos i:not(.no)').length, mv: document.querySelectorAll('.pt-hemi circle.mv').length, dis: [...document.querySelectorAll('.pt-as-fila .pt-pa-mini')].map(b => b.disabled + ':' + b.innerText.replace(/\s+/g, ' ')) }; });
    ok((as1.si !== as0.si || as1.duda !== as0.duda) && as1.pasos === 0 && as1.marcas === 0 && as1.mv > 0, 'PL8c ' + nom + ': convencer cambia el hemiciclo al momento (Sí ' + as0.si + '→' + as1.si + ') y gasta el paso');
    ok(as1.dis.every(x => /^true:.*Sin pasos/.test(x)), 'PL8c ' + nom + ': sin pasos, los demás «Convencer» salen apagados con «Sin pasos» (' + as1.dis.join(' | ') + ')');
    const lay = await pe.evaluate(() => { const a = document.querySelector('.pt-as'), b = document.querySelector('.pt-as-votar').getBoundingClientRect(), h = document.querySelector('.pt-as-hemi').getBoundingClientRect(), f = document.querySelector('.pt-as-filas').getBoundingClientRect(); return { sinScroll: a.scrollHeight <= a.clientHeight + 1 && a.scrollWidth <= a.clientWidth + 1, votar: b.bottom <= innerHeight + 1 && b.height >= 44, hemiIzq: h.right <= f.left + 4 || h.bottom <= f.top + 4 }; });
    ok(lay.sinScroll && lay.votar, 'PL8c ' + nom + ': la asamblea cabe sin desplazar y «Votar» se alcanza');
    if (W > H) ok(lay.hemiIzq, 'PL8c tumbado: el hemiciclo queda a la izquierda y las filas a la derecha');
    ok((await pequeno(pe)).length === 0, 'PL8c ' + nom + ': asamblea con textos de 13 px o más');
    await jpgPl8c(pe, 'asamblea-' + suf);
    // votar → resumen
    const voto = await pe.evaluate(() => { const v = POLITEIA_UI._estado(); return v.concordia; });
    await pe.click('.pt-as-votar'); await pe.waitForTimeout(300);
    if (await visible(pe, '.pt-ep-bat')) { await pe.click('.pt-ep-seguir'); await pe.waitForTimeout(150); }
    const rs = await pe.evaluate(() => { const a = document.querySelector('.pt-as'), s = document.querySelector('.pt-rs-sello'), ls = [...document.querySelectorAll('.pt-rs-l')]; return { fase: document.querySelector('#pt-raiz').dataset.fase, sello: s ? s.querySelector('b').innerText : '', jarras: document.querySelectorAll('.pt-rs-j').length, flechas: [...document.querySelectorAll('.pt-rs-j b')].every(b => /→/.test(b.innerText)), lineas: ls.length, viene: !!document.querySelector('.pt-rs-l.viene'), sig: (document.querySelector('[data-ep="siguiente"]') || {}).innerText, sinScroll: a.scrollHeight <= a.clientHeight + 1 && a.scrollWidth <= a.clientWidth + 1, boton: document.querySelector('[data-ep="siguiente"]').getBoundingClientRect().bottom <= innerHeight + 1 }; });
    ok(rs.fase === 'resumen' && /^(Aprobada|Rechazada)$/i.test(rs.sello) && rs.jarras >= 3 && rs.flechas && rs.lineas >= 1 && rs.lineas <= 3 && rs.viene && rs.sig === 'Siguiente medio año', 'PL8c ' + nom + ': resumen con sello «' + rs.sello + '», ' + rs.jarras + ' jarras con antes→después, ' + rs.lineas + ' líneas y «Siguiente medio año»');
    ok(rs.sinScroll && rs.boton, 'PL8c ' + nom + ': el resumen cabe sin desplazar');
    const r8 = await pe.evaluate(() => { const t = document.querySelector('.pt-as').innerText, s = document.querySelector('.pt-rs-sello em'), lb = [...document.querySelectorAll('.pt-rs-libro li')], bar = document.querySelector('.pt-pa-barra .pt-pa-plata, .pt-as-barra .pt-pa-plata'), E = POLITEIA_UI._estado();
      const ja = [...document.querySelectorAll('.pt-rs-j')].map(j => { const r = j.getBoundingClientRect(); return [Math.round(r.top / 8), Math.round(r.left)]; });
      return { mas: /más\)/.test(t), frase: s ? s.innerText : '', libro: lb.length, plata: bar ? bar.innerText.trim() : '', plataE: String(E.plata), faltan: /hacían falta 11/.test(t), ja }; });
    ok(!r8.mas && !!r8.frase && r8.libro <= 4 && r8.faltan, 'PL8e ' + nom + ': resumen sin «(y N más)», con la frase del sello («' + r8.frase + '»), ' + r8.libro + ' líneas del libro y «hacían falta 11»');
    ok(r8.plata === r8.plataE, 'PL8e ' + nom + ': la plata se ve arriba también en el resumen (' + r8.plata + ')');
    ok(r8.ja.length >= 3 && r8.ja.every((x, i, a) => !i || a[i - 1][0] < x[0] || (a[i - 1][0] === x[0] && a[i - 1][1] < x[1])), 'PL8e ' + nom + ': las jarras del resumen van en orden (' + JSON.stringify(r8.ja) + ')');
    const ct = await pe.evaluate(() => { const c = document.createElement('div'); c.className = 'pt-ep-res-caja pt-ep-bat'; c.innerHTML = '<div class="pt-ep-bat-cuerpo"><p>frase</p></div>'; document.querySelector('#pt-raiz').appendChild(c); const p = c.querySelector('p'), f = getComputedStyle(c).backgroundColor, t = getComputedStyle(p).color; c.remove(); const lum = x => { const m = x.match(/[\d.]+/g).map(Number); return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; }; return { f, t, d: Math.abs(lum(f) - lum(t)) }; });
    ok(ct.f !== ct.t && ct.d > 0.5, 'PL8e ' + nom + ': Salamina, el texto (' + ct.t + ') contrasta con el fondo (' + ct.f + ')');
    ok((await pequeno(pe)).length === 0, 'PL8c ' + nom + ': resumen con textos de 13 px o más');
    await jpgPl8c(pe, 'resumen-' + suf);
    await pe.click('[data-ep="siguiente"]'); await pe.waitForTimeout(300);
    const sg = await pe.evaluate(() => { const E = POLITEIA_UI._estado(); return { fase: E.fase, turno: E.turno, pasos: E.pasos, pins: document.querySelectorAll('.pt-pa-pin').length, medio: (document.querySelector('.pt-pa-medio') || {}).innerText }; });
    ok(sg.fase === 'paseo' && sg.turno === 1 && sg.pasos === 3 && sg.pins === 8 && /Medio año 2\/10/.test(sg.medio), 'PL8c ' + nom + ': «Siguiente medio año» vuelve al mapa en el medio año 2 con 3 pasos');
    await pe.click('#pt-salir'); await pe.waitForTimeout(100);
    const malc = errores.slice(e0).filter(x => !/Failed to load resource|favicon/i.test(x));
    ok(malc.length === 0, 'PL8c ' + nom + ': sin errores de consola (' + malc.slice(0, 3).join(' / ') + ')');
    await pe.close();
  }

  { const pa = await pagina(); await pa.goto(URL0 + '/__pt.html');
    const r = await pa.evaluate(() => { const A = POLITEIA_ARTE, ids = Object.keys(POLITEIA_DATOS.FINALES); return { ids, ok: ids.every(i => /<svg/.test(A.escenaFin(i))), bat: /<svg/.test(A.escenaBatalla(true)) && /<svg/.test(A.escenaBatalla(false)), sello: ['bueno', 'malo', 'neutro'].every(t => /<svg/.test(A.selloFin(t, 40))) }; });
    ok(r.ids.length === 8 && r.ok && r.bat && r.sello, 'PL7b hay una escena pintada por cada uno de los 8 finales, la batalla (victoria y derrota) y los sellos laurel / tejo roto'); await pa.close(); }

  // ---------- 2. El juego entero ----------
  const errAntes = errores.length;
  const q = await pagina();
  await q.goto(URL0 + '/index.html', { waitUntil: 'load' });
  await q.waitForFunction(() => typeof window.POLITEIA_UI === 'object' && typeof window.POLITEIA === 'object', null, { timeout: 20000 }).catch(() => {});
  ok(await q.evaluate(() => typeof window.POLITEIA_UI === 'object' && typeof POLITEIA_UI.abrir === 'function'), 'index.html carga POLITEIA_UI');
  const uiSrc = fs.readFileSync(path.join(RAIZ, 'js/ui.js'), 'utf8');
  ok(/case 'politeia'/.test(uiSrc) && /data-act="politeia"/.test(uiSrc), 'js/ui.js trae el botón y el case «politeia» (no se arranca una partida de polis entera: sería lento y frágil)');
  const sw = fs.readFileSync(path.join(RAIZ, 'sw.js'), 'utf8');
  ok(['js/politeia-ui.js', 'css/politeia.css', 'assets/politeia/ciudad.svg'].every(f => sw.includes(f)), 'sw.js lista los archivos nuevos');
  const mal = errores.slice(errAntes).filter(x => !/Failed to load resource|favicon|manifest|service ?worker/i.test(x));
  ok(mal.length === 0, 'sin errores de consola en index.html (' + mal.slice(0, 3).join(' / ') + ')');
} catch (err) { ok(false, 'la prueba se rompió: ' + (err && err.stack || err)); }
await br.close(); srv.close();
const seg = ((Date.now() - T0) / 1000).toFixed(1);
console.log(fallos.length ? '\n' + fallos.length + ' MAL en ' + seg + ' s' : '\npoliteia-ui: todo bien en ' + seg + ' s');
process.exit(fallos.length ? 1 : 0);
