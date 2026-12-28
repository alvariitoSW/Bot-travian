/* AQVILA — juez del juego en ORDENADOR (1366×768, con ratón y teclado). El juego es primero para ordenador (usuario, 11/12) y los otros
   jueces de pantalla lo recorren a tamaño de móvil: este hace lo que hace él en su portátil, con clics de verdad.
     P · portada: las tres losas y nada fuera de la pantalla.
     E · Batallas (BT0, js/ui-batallas.js): los caminos, montar una escaramuza (pueblo, reclutar, dinero, ficha), colocar el ejército,
         mandar con el ratón (elegir, recuadro, marchar, cargar, «Alto», formar), «Ojos del oficial» y volver, y el resultado.
     A · Ásculo, desde los dos bandos.
     C · la campaña: las seis pestañas, construir, pasar la estación, guardar y continuar.
   Cada bloque empieza de cero (recarga la página), así que un fallo no arrastra a los siguientes.
   Uso: node gobierno/juez-ordenador.mjs [solo=P,E,A,C]      (lo llama gobierno/jueces.mjs)
   Capturas: gobierno/capturas-ordenador/. Sale con código 1 si falla algo o hay errores de consola. */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, mkdir, rm } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARGS_GL } from './navegador-gl.mjs';
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..'), CAPS = join(RAIZ, 'gobierno', 'capturas-ordenador');
const SOLO = ((process.argv.find(a => a.startsWith('solo=')) || '').slice(5) || 'P,E,A,C').split(',');
const W = 1366, H = 768;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const srv = createServer(async (q, r) => { try { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p += 'juegos.html'; else if (p.endsWith('/')) p += 'index.html'; if (p.includes('..')) throw 0; const d = await readFile(join(RAIZ, p)); r.writeHead(200, { 'content-type': TIPOS[extname(p)] || 'application/octet-stream' }); r.end(d); } catch (e) { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const { chromium } = createRequire(import.meta.url)('playwright');
await rm(CAPS, { recursive: true, force: true }); await mkdir(CAPS, { recursive: true });
const br = await chromium.launch({ args: ARGS_GL });
const RITMO_MS = process.env.RITMO_MS === undefined ? 2000 : +process.env.RITMO_MS;   /* fotogramas espaciados: ver gobierno/ritmo-pruebas.js */
const fallos = []; let page, n = 0;
const bien = (ok, texto) => { console.log((ok ? '  bien: ' : '  MAL: ') + texto); if (!ok) fallos.push(texto); return !!ok; };
const esp = ms => page.waitForTimeout(ms), E = (f, a) => page.evaluate(f, a);
/* sin tarjeta gráfica, los cuadros de batalla que se avanzan de golpe quedan en cola y lo siguiente (un toque, una foto) se agota esperando:
   leer un punto del lienzo obliga a terminarlos */
const dibujado = () => E(() => { const c = document.querySelector('#mn-lienzo'), g = c && c.getContext('webgl2'); if (g) g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); });
const cuarenta = async () => { for (let v = 0; v < 4; v++) { await E(() => { window.__mn.pausa(false); for (let k = 0; k < 10; k++) window.__mn.cuadro(0.1); window.__mn.pausa(true); }); await dibujado(); } };
const foto = async nom => { await dibujado(); await page.screenshot({ timeout: 120000, path: join(CAPS, String(++n).padStart(2, '0') + '-' + nom + '.jpg'), type: 'jpeg', quality: 80 }); };
/* espera a que algo se cumpla en la página; devuelve si llegó (no a un plazo fijo: la máquina de las pruebas es lenta) */
const llega = (f, a, ms = 60000) => page.waitForFunction(f, a, { timeout: ms, polling: 100 }).then(() => true, () => false);
/* botones y textos que se salen de la pantalla por los lados o por debajo (los que están a la vista, no los de una lista con desplazamiento) */
const fuera = sel => E(([sel, W, H]) => [...document.querySelectorAll(sel)].filter(b => b.offsetParent !== null && getComputedStyle(b).visibility !== 'hidden').filter(b => { const r = b.getBoundingClientRect(); return r.width > 0 && (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1); }).map(b => (b.id || b.textContent.trim()).slice(0, 30)), [sel, W, H]);

async function bloque(letra, nombre, fn) {
  if (!SOLO.includes(letra)) return;
  console.log(letra + ' · ' + nombre); const t = Date.now();
  const ctx = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, serviceWorkers: 'block' });
  if (RITMO_MS > 0) await ctx.addInitScript({ content: 'window.__ritmoMs=' + RITMO_MS + ';' + await readFile(join(RAIZ, 'gobierno', 'ritmo-pruebas.js'), 'utf8') });
  page = await ctx.newPage(); page.setDefaultTimeout(120000);
  const err = [];
  page.on('console', m => { if (m.type() === 'error' && !/GPU stall|GL Driver/.test(m.text())) err.push(m.text().slice(0, 250)); });
  page.on('pageerror', e => err.push('EXCEPCIÓN: ' + String(e.message).slice(0, 250)));
  try {
    await page.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'load' });
    await page.waitForSelector('#menu .pa-losa:visible');
    await fn();
  } catch (e) { bien(false, letra + ' se paró: ' + String(e.message).split('\n')[0].slice(0, 200)); try { await foto('fallo-' + letra); } catch (x) { } }
  bien(!err.length, letra + ' sin errores de consola' + (err.length ? ': ' + err.slice(0, 2).join(' ‖ ') : ''));
  console.log('  (' + Math.round((Date.now() - t) / 1000) + ' s)');
  await ctx.close();
}

/* ---------- P · portada ---------- */
await bloque('P', 'portada', async () => {
  const losas = await E(() => [...document.querySelectorAll('#menu .pa-losa')].filter(e => e.offsetParent).map(e => e.innerText.replace(/\s+/g, ' ').trim()));
  bien(losas.length === 3 && losas.some(t => /Batallas/i.test(t)), 'tres losas a la vista: ' + losas.join(' | ').slice(0, 160));
  const f = await fuera('#menu .pa-losa, #menu button'); bien(!f.length, 'nada se sale de la pantalla' + (f.length ? ': ' + f.join(', ') : ''));
  await foto('portada');
});

/* ---------- la batalla: lo común a Escaramuza y Ásculo ---------- */
const abreBatallas = async () => { await page.click('#menu .pa-losa[data-act="hoja"][data-v="escaramuza"]'); await page.waitForSelector('#bt.bt-portada'); };
const mandoListo = () => llega(() => !!(window.__mn && window.__mn.lista && !window.__mn.cerrado), null, 180000);   /* sin «cerrado», la segunda batalla leía la primera */
const punto = id => E(id => window.__mn.pantalla(id), id);
const elegidos = () => E(() => window.__mn.estado().sel);
const arrastra = async (a, b, button) => { await page.mouse.move(a.x, a.y); await page.mouse.down({ button }); for (let k = 1; k <= 6; k++) await page.mouse.move(a.x + (b.x - a.x) * k / 6, a.y + (b.y - a.y) * k / 6); await page.mouse.up({ button }); };
/* los tuyos que se ven y no quedan debajo de los paneles: es donde pincharía el jugador */
const aLaVista = lado => E(lado => { const M = window.__mn, lz = document.getElementById('mn-lienzo'); return M.S.man.filter(u => u.lado === lado && (u.estado === 'firme' || u.estado === 'duda')).map(u => ({ id: u.id, tropa: u.tropa, ...M.pantalla(u.id) })).filter(p => p.x > 5 && p.x < innerWidth - 5 && p.y > 5 && p.y < innerHeight - 5 && document.elementFromPoint(p.x, p.y) === lz); }, lado);
const hudCabe = async cuando => { const f = await fuera('#mn button, #mn-mapa, #mn-ficha'); bien(!f.length, cuando + ': todo el mando cabe en 1366×768' + (f.length ? '; se salen ' + f.join(', ') : '')); };
const acaba = async () => { await E(() => { const g = window.__mn, S = g.S; if (S.pausa) g.pausa(false); g.Sim.avanzar(S, Math.max(0, S.limite - S.t) + 1); g.salta(1); }); await page.waitForSelector('#mn-seguir:visible'); };

/* ---------- E · escaramuza ---------- */
await bloque('E', 'escaramuza, de montar el ejército al resultado', async () => {
  const guardada = await E(() => localStorage.getItem('aqvila-save-v1'));
  await abreBatallas();
  const caminos = await E(() => [...document.querySelectorAll('#bt .bt-camino')].map(b => ({ t: b.innerText.replace(/\s+/g, ' ').slice(0, 60), foto: (/url\(["']?([^"')]+)/.exec((b.querySelector('.bt-cam-img') || b).style.backgroundImage) || [])[1] })));
  const sinFoto = await E(async cs => { const r = []; for (const c of cs) { const im = new Image(); im.src = c.foto || ''; try { await im.decode(); } catch (e) { r.push(c.t); } } return r; }, caminos);
  bien(['Escaramuza', 'Ásculo'].every(x => caminos.some(c => c.t.toLowerCase().includes(x.toLowerCase()))) && !sinFoto.length, 'Batallas ofrece Escaramuza y Ásculo, cada camino con su imagen (' + caminos.length + ' caminos)' + (sinFoto.length ? '; sin imagen: ' + sinFoto.join(', ') : ''));
  await foto('batallas');
  await page.click('#bt [data-bt="salir"]'); bien(await E(() => document.getElementById('bt').hidden) && await page.isVisible('#menu .pa-losa'), '«Menú» vuelve a la portada');
  await abreBatallas(); await page.click('#bt [data-bt="pant:mesa"]'); await page.waitForSelector('#bt.bt-mesa');
  const nombre = l => E(l => document.querySelector('#bt .bt-bando[data-lado="' + l + '"] .bt-est-c b').textContent, l);
  const rival0 = await nombre(1); await page.click('#bt [data-bt="pue:1,1"]'); const rival1 = await nombre(1);
  bien(rival0 !== rival1 && rival1 !== await nombre(0), 'la flecha cambia de rival (' + rival0 + ' → ' + rival1 + ') y nunca es tu mismo pueblo');
  await page.click('#bt [data-bt="pue:1,-1"]'); bien(await nombre(1) === rival0, 'la otra flecha lo devuelve (' + rival0 + ')');
  /* reclutar: vaciar, comprar uno, y el dinero baja lo que cuesta; no se puede pasar del dinero */
  await page.click('#bt [data-bt="vacia:0"]');
  bien(await page.isDisabled('#bt .bt-go'), 'sin tropas, «Al combate» no se puede pulsar');
  await page.click('#bt [data-bt="tab:0,rec"]');
  const dinero = () => E(() => +document.querySelector('#bt .bt-bando[data-lado="0"] .bt-fondos b').textContent.replace(/\D/g, ''));
  const d0 = await dinero(); const carta = page.locator('#bt .bt-bando[data-lado="0"] .bt-rec:not(.caro)').first(), precio = +(await carta.locator('small').innerText()).split('◎')[0].replace(/\D/g, '');
  await carta.locator('.bt-ret').click(); const d1 = await dinero();
  bien(precio > 0 && d0 - d1 === precio, 'reclutar un manípulo cuesta lo que dice su carta (' + precio + ' de ' + d0 + ')');
  await page.locator('#bt .bt-bando[data-lado="0"] .bt-i').first().click(); await page.waitForSelector('#bt .bt-ficha');
  bien(await E(() => document.querySelectorAll('#bt .bt-ficha .bt-f-datos b').length >= 4), 'la ficha de la tropa trae sus datos'); await foto('ficha-tropa');
  await page.click('#bt .bt-f-x');
  await page.click('#bt [data-bt="tipico:0"]'); await page.click('#bt [data-bt="tab:0,ej"]');
  const f1 = await fuera('#bt .bt-cab button, #bt .bt-pie button, #bt .bt-herr button, #bt .bt-fl, #bt .bt-seg button, #bt .bt-campos button'); bien(!f1.length, 'los botones de la mesa caben en 1366×768' + (f1.length ? '; se salen ' + f1.join(', ') : ''));
  bien(!(await page.isDisabled('#bt .bt-go')) && await dinero() >= 0, '«Ejército típico» monta uno que se puede pagar'); await foto('mesa');

  /* despliegue */
  await page.click('#bt .bt-go'); if (!bien(await mandoListo(), 'la batalla carga')) return;
  bien(await llega(() => !!window.__mn.despliegue() && !document.getElementById('mn-desp').hidden), 'antes de luchar se coloca el ejército');
  bien(await llega(() => { const b = document.getElementById('bt'); return !b || b.hidden; }), 'la pantalla de carga se quita sola');
  await E(() => window.__mn.cuadro(0.05)); await foto('despliegue'); await hudCabe('al desplegar');
  const pone = await E(() => { const u = window.__mn.S.man.find(u => u.lado === 0); return { id: u.id, x: u.x, y: u.y }; });
  await page.click('#mn-desp [data-pl="alas"]'); const alas = await E(() => window.__mn.S.man.filter(u => u.lado === 0).map(u => ({ x: u.x, y: u.y })));
  await page.click('#mn-desp [data-pl="inicial"]'); const vuelve = await E(i => { const u = window.__mn.S.man[i]; return { x: u.x, y: u.y }; }, pone.id);
  bien(alas.every(u => u.y <= -60 && Math.abs(u.x) <= 230) && Math.hypot(vuelve.x - pone.x, vuelve.y - pone.y) < 0.01, '«Alas fuertes» coloca dentro de la zona y «Como venían» lo deshace');
  await page.click('#mn-desp-go'); bien(await E(() => !window.__mn.despliegue()) && !(await page.isVisible('#mn-desp')), '«Al combate» quita el despliegue');

  /* si sale la arenga (una pregunta antes de empezar), se contesta como el jugador: su primera respuesta */
  await esp(500); await E(() => { window.__mn.pausa(false); window.__mn.salta(1); window.__mn.pausa(true); window.__mn.camara(); });
  const cam0 = await E(() => window.__mn.estado().cam), mios = await aLaVista(0);
  if (!bien(mios.length >= 3, 'tus manípulos se ven y se pueden pinchar (' + mios.length + ')')) { await foto('sin-manipulos'); return; }
  await page.mouse.click(mios[0].x, mios[0].y); bien((await elegidos()).join() === String(mios[0].id), 'un clic elige un manípulo');
  await E(() => window.__mn.elegir([]));
  const X = mios.map(p => p.x), Y = mios.map(p => p.y);
  await arrastra({ x: Math.max(6, Math.min(...X) - 30), y: Math.min(...Y) - 25 }, { x: Math.min(W - 6, Math.max(...X) + 30), y: Math.max(...Y) + 12 }, 'left');
  const varios = await elegidos(); bien(varios.length >= 2 && mios.every(m => varios.includes(m.id)), 'el recuadro con el izquierdo elige a los que rodea (' + varios.length + ')');
  const cam1 = await E(() => window.__mn.estado().cam); bien(Math.abs(cam0.x - cam1.x) + Math.abs(cam0.z - cam1.z) < 0.01, 'el recuadro no mueve la vista');
  const orden = id => E(id => { const u = window.__mn.S.man[id]; return { orden: u.orden, dest: u.dest && { x: u.dest.x, y: u.dest.y }, forma: u.forma, luego: u.luego, mando: u.mando }; }, id);
  const inf = mios.find(m => m.tropa === 'hastati') || mios[0]; await E(i => window.__mn.elegir([i]), inf.id);
  /* un trozo de campo libre delante de ellos */
  const libre = await E(i => { const M = window.__mn, u = M.S.man[i], lz = document.getElementById('mn-lienzo'); for (const d of [40, 30, 55, 70, 20]) for (const l of [0, -20, 20, -45, 45]) { const x = u.x + l, y = u.y + d, p = M.enPantalla(x, y); if (p.x > 5 && p.y > 5 && document.elementFromPoint(p.x, p.y) === lz && !M.S.man.some(v => Math.hypot(v.x - x, v.y - y) < 32)) return { ...p, mx: x, my: y }; } return null; }, inf.id);
  if (bien(!!libre, 'hay campo libre delante donde mandar')) {
    await page.mouse.click(libre.x, libre.y, { button: 'right' }); const o = await orden(inf.id);
    bien(o.orden === 'mover' && o.dest && Math.hypot(o.dest.x - libre.mx, o.dest.y - libre.my) < 6, 'clic derecho en el suelo: marchan allí');
  }
  await page.click('#mn-ordenes .mn-o[aria-label="Alto"]'); { const o = await orden(inf.id); bien(o.orden === 'aguantar' && o.mando === 'jugador', '«Alto» los para y los llevas tú'); }
  await page.click('#mn-ordenes .mn-o[data-h="propia"]'); const formas = await page.locator('#mn-formas .mn-f[data-o]').count();
  if (bien(formas >= 2, '«Formar…» enseña las formaciones (' + formas + ')')) {
    const t = page.locator('#mn-formas .mn-f[data-o*="testudo"]'), hay = await t.count(); await foto('formar');
    if (hay) { await t.first().click(); const o = await orden(inf.id); bien(o.forma === 'testudo' || o.luego === 'testudo', 'eligen el testudo y lo forman'); }
  }
  const en = await aLaVista(1);
  if (bien(en.length > 0, 'el enemigo se ve al empezar (' + en.length + ')')) { const cab = mios.find(m => m.id !== inf.id); await E(i => window.__mn.elegir([i]), cab.id); await page.mouse.click(en[0].x, en[0].y, { button: 'right' }); bien((await orden(cab.id)).orden === 'cargar', 'clic derecho en un enemigo: cargan'); }
  await hudCabe('con la batalla en marcha');
  { const m = await page.locator('#mn-mapa').boundingBox(); bien(!!m && m.x < 40 && m.y < 120, 'el minimapa está arriba a la izquierda'); }
  await foto('mando');

  /* Ojos del oficial: la misma batalla vista desde la primera fila, sin los botones del duelo */
  await E(i => window.__mn.elegir([i]), inf.id); const alto0 = await E(() => window.__mn.camaraY());
  await page.click('#mn-ficha [data-oficial]'); await cuarenta();
  const alto1 = await E(() => window.__mn.camaraY()); bien(alto1 < 6 && alto1 < alto0 / 3, '«Ojos del oficial» baja la vista a la primera fila (de ' + alto0.toFixed(0) + ' a ' + alto1.toFixed(1) + ' m)');
  bien(!(await page.isVisible('#mn-duelo')), 'sin botones de duelo en la batalla (usuario, 11/12)'); await hudCabe('con los ojos del oficial'); await foto('oficial');
  await page.click('#mn-subir'); await cuarenta();
  const alto2 = await E(() => window.__mn.camaraY()); bien(alto2 > 20 && !(await page.isVisible('#mn-subir')), '«Subir a la colina» devuelve la vista de mando (' + alto2.toFixed(0) + ' m)');

  /* final */
  await acaba(); await page.click('#mn-seguir'); await page.waitForSelector('#bt.bt-res');
  const res = await E(() => ({ t: document.querySelector('#bt h1').textContent, f: [...document.querySelectorAll('#bt .bt-tabla div')].slice(1).map(d => [...d.children].map(c => c.textContent)) }));
  const num = t => +String(t).replace(/\./g, ''), ini = res.f.find(f => f[0] === 'Al empezar'), baj = res.f.find(f => f[0] === 'Bajas');
  bien(/Victoria|Derrota|Retirada|Fin/.test(res.t) && ini && baj && [1, 2].every(k => num(ini[k]) > 0 && num(baj[k]) >= 0 && num(baj[k]) <= num(ini[k])) && num(baj[1]) + num(baj[2]) > 0, 'el resultado cuadra: ' + res.t + ', bajas ' + (baj || []).slice(1).join(' y ') + ' de ' + (ini || []).slice(1).join(' y '));
  await foto('resultado');
  await page.click('#bt [data-bt="otra"]'); bien(await page.isVisible('#bt .bt-mesa'), '«Otra vez» vuelve a la mesa');
  await page.click('#bt [data-bt="atras"]'); await page.click('#bt [data-bt="salir"]');
  bien(await page.isVisible('#menu .pa-losa') && !(await page.locator('#mn').count()) && guardada === await E(() => localStorage.getItem('aqvila-save-v1')), 'se vuelve al menú y la partida guardada no cambia');
});

/* ---------- A · Ásculo ---------- */
await bloque('A', 'Ásculo desde los dos bandos', async () => {
  for (const [b, mio] of [['pirro', 0], ['roma', 1]]) {
    await abreBatallas(); await page.click('#bt [data-bt="pant:asculo"]'); await page.waitForSelector('#bt.bt-asculo');
    if (b === 'pirro') { const f = await fuera('#bt .bt-asc-c, #bt button'); bien(!f.length, 'los dos bandos caben enteros en la pantalla' + (f.length ? '; se salen ' + f.join(', ') : '')); await foto('asculo'); }
    await page.click('#bt [data-bt="asc:' + b + '"]'); if (!bien(await mandoListo(), 'Ásculo carga como ' + b)) return;
    const ele = await E(() => [0, 1].map(l => window.__mn.S.man.filter(u => u.lado === l && u.tropa === 'elefantes').reduce((s, u) => s + u.n, 0)));
    bien(ele[mio] === 20 && ele[1 - mio] === 0, 'los 20 elefantes son de Pirro (' + (mio ? 'enfrente' : 'contigo') + ')');
    await llega(() => window.__mn.despliegue()); await page.click('#mn-desp-go'); await E(() => { window.__mn.pausa(false); window.__mn.salta(2); }); await foto('asculo-' + b);
    await acaba(); await page.click('#mn-seguir'); await page.waitForSelector('#bt.bt-res'); bien(true, 'y llega a su resultado'); await page.click('#bt [data-bt="salir"]');
  }
});

/* ---------- C · campaña ---------- */
await bloque('C', 'campaña', async () => {
  await page.click('#menu .pa-losa[data-act="mpanel"][data-v="nueva"]'); await page.click('#menu [data-act="new"]');
  const cierra = async () => { for (let i = 0; i < 12; i++) { const b = page.locator('#modal:not([hidden]) [data-act="close"]').first(); if (!(await b.count())) break; await b.evaluate(e => e.click()); await esp(120); } };
  if (!bien(await llega(() => window.Game && Game.state && !UI.menu && UI.cityV && UI.cityV.listo, null, 90000), 'la campaña empieza en tu ciudad')) return;
  await esp(1500); await cierra(); await E(() => { if (Game.state.ajustes) Game.state.ajustes.asesor = false; }); await llega(() => { const r = UI.cityV.r; return r && r.info.render.frame > 1; }, null, 20000); await foto('ciudad');
  const VISTA = { ciudad: 'city', saber: 'saber', tropas: 'army', mapa: 'map', imperio: 'imperio' };
  /* SV1: «Senado» acerca la cámara al Foro de tu ciudad; cada lugar abre su parte del Senado y «La ciudad» vuelve */
  await page.click('#tabs3 [data-act="barra"][data-v="senado"]');
  const lugares = await llega(() => window.ForoUI && ForoUI.activo) ? await E(() => ForoUI.lugares.map(l => l.id)) : [];
  if (bien(['curia', 'edictos', 'erario', 'carrera', 'familias'].every(l => lugares.includes(l)), '«Senado» abre el Foro con sus lugares (' + lugares.join(', ') + ')')) {
    await esp(2500); { const f = await fuera('#foro button'); bien(!f.length, 'los lugares del Foro caben en la pantalla' + (f.length ? '; se salen ' + f.join(', ') : '')); } await foto('foro');
    for (const l of ['curia', 'edictos', 'erario', 'carrera', 'familias']) {
      if (!(await E(() => ForoUI.activo))) { await page.click('#tabs3 [data-act="barra"][data-v="senado"]'); await llega(() => ForoUI.activo); }
      await page.click('#foro .fo-l[data-id="' + l + '"]'); const ficha = await page.isVisible('#foro .fo-ficha button'); await page.click('#foro .fo-ficha button'); await esp(1200);
      const r = await E(() => ({ v: document.getElementById('app').dataset.vista, n: document.getElementById('view').innerText.trim().length, ancho: document.documentElement.scrollWidth }));
      bien(ficha && r.v === 'senado' && r.n > 60 && r.ancho <= W, 'Foro → ' + l + ': enseña su ficha y entra en el Senado' + (r.v === 'senado' ? '' : ' (salió «' + r.v + '»)') + ' (' + r.n + ' letras)'); await foto('senado-' + l);
      if (l === 'curia') { const f = await fuera('#view .sn2-pie button'); bien(await page.isVisible('#view .sn2-votar') && !f.length, '«Votar» y «Dejar pasar» se ven enteros sin desplazar' + (f.length ? '; se salen ' + f.join(', ') : '')); }
    }
    await page.click('#tabs3 [data-act="barra"][data-v="senado"]'); await llega(() => ForoUI.activo); await page.click('#foro .fo-asa');
    bien(await E(() => !ForoUI.activo) && await page.isVisible('#tabs3'), '«La ciudad» sale del Foro y vuelve la barra');
  }
  for (const v of ['saber', 'tropas', 'mapa', 'imperio', 'ciudad']) {
    await page.click('#tabs3 [data-act="barra"][data-v="' + v + '"]'); await esp(1500); await cierra();
    const r = await E(() => ({ v: document.getElementById('app').dataset.vista, ancho: document.documentElement.scrollWidth, rotas: [...document.images].filter(i => i.offsetParent && i.complete && !i.naturalWidth).map(i => i.src.split('/').pop()) }));
    bien(r.v === VISTA[v] && r.ancho <= W && !r.rotas.length, v + ' se abre, no se sale por los lados y sin imágenes rotas' + (r.v === VISTA[v] ? '' : ' (salió «' + r.v + '»)') + (r.ancho > W ? ' (mide ' + r.ancho + ' px)' : '') + (r.rotas.length ? ' (rotas: ' + r.rotas.slice(0, 4).join(', ') + ')' : ''));
    if (v !== 'ciudad') await foto(v);
  }
  { const f = await fuera('#tabs3 button, #turno, #tira-b'); bien(!f.length, 'la barra, la fecha y «Pasar estación» caben' + (f.length ? '; se salen ' + f.join(', ') : '')); }
  await page.click('#cbtn'); bien(await page.locator('#cmenu [data-f]:visible').count() >= 3, '«Construir» abre sus familias'); await foto('construir');
  await page.keyboard.press('Escape'); await esp(400);
  const a = await E(() => Game.state.t); await cierra(); await page.click('#turno');
  bien(await llega(t => Game.state.t > t, a), '«Pasar estación» pasa la estación'); await esp(1500); await foto('estacion');
  const g = await E(() => { Game.save(); return { t: Game.state.t, ciudades: Game.myCities().join() }; });
  await page.reload({ waitUntil: 'load' }); await page.click('#menu [data-act="continue"]:visible');
  bien(await llega(() => Game.state && !UI.menu) && JSON.stringify(g) === JSON.stringify(await E(() => ({ t: Game.state.t, ciudades: Game.myCities().join() }))), 'al recargar, «Continuar» devuelve la misma partida');
});

await br.close().catch(() => { }); srv.close();
console.log(fallos.length ? 'NO APTO · ' + fallos.length + ' fallo(s)' : 'APTO');
process.exit(fallos.length ? 1 : 0);
