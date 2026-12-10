/* AQVILA — UNA-3: mandar como en la colina, en la pantalla de verdad (js/ui-mando.js), a 390×844 y 844×390.
   Uso: node test/una3-pantalla.mjs [carpeta] → capturas UNA-*.jpg (por defecto gobierno/capturas-tarea/). Sale con 1 si algo falla.
   Recorre: tocar unidad y sitio (flecha), cargar a un enemigo (flecha roja), «Después…» (flecha punteada), la segunda orden arranca
   sola, rótulo de moral con su motivo, recolocar a los que huyen y verlos rehechos. */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..'), SALIDA = process.argv[2] || join(RAIZ, 'gobierno', 'capturas-tarea'), PUERTO = 8813;
const srv = spawn(process.execPath, [join(RAIZ, 'gobierno', 'servidor.mjs'), String(PUERTO)], { cwd: RAIZ, stdio: 'ignore' });
const fallos = [], bien = (ok, t) => { console.log((ok ? '  bien: ' : '  MAL: ') + t); if (!ok) fallos.push(t); };
await mkdir(SALIDA, { recursive: true });
await new Promise(r => setTimeout(r, 1200));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const SOLO = process.env.UNA3_SOLO;   /* 'v' o 'h': solo una orientación */
try {
  for (const [w, hh, n] of [[390, 844, 'v'], [844, 390, 'h']]) {
    if (SOLO && SOLO !== n) continue;
    const ctx = await br.newContext({ viewport: { width: w, height: hh }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }), page = await ctx.newPage(), esp = ms => page.waitForTimeout(ms);
    page.on('console', m => { if (m.type() === 'error' && !/GPU stall|GL Driver/.test(m.text())) fallos.push('consola: ' + m.text().slice(0, 250)); });
    page.on('pageerror', e => fallos.push('excepción: ' + String(e.message).slice(0, 250)));
    const foto = async nom => { await page.evaluate(() => window.__mn.cuadro(0.05)); await esp(400); await page.screenshot({ path: join(SALIDA, nom + '-' + n + '.jpg'), type: 'jpeg', quality: 86, timeout: 180000 }); console.log('  captura ' + nom + '-' + n); };
    await page.goto('http://127.0.0.1:' + PUERTO + '/'); await esp(1500);
    await page.evaluate(() => { window.UIMando.abrir({ semilla: 3, ejercitos: [{ hastati: 600, principes: 600, triarii: 300, velites: 240, equites: 120 }, { galos: 1500, jinetes: 120 }], campo: 'llano' }, () => {}); });
    await page.waitForFunction('window.__mn && window.__mn.lista === true', null, { timeout: 150000 }); await esp(1500);
    const M = (f, a) => page.evaluate(f, a);
    await M(() => { const m = window.__mn; m.pausa(true); m.camara(); });
    /* E2–E3 · CA7: tocar el manípulo y luego el sitio */
    const h = await M(() => { const m = window.__mn, u = m.S.man.find(u => u.lado === 0 && u.tropa === 'hastati'); m.camara({ x: u.x + 10, z: -u.y - 45, d: 230 }); return u.id; });   /* de cerca, como se juega en el móvil */
    const pH = await M(id => window.__mn.pantalla(id), h);
    const sel = await M(([x, y]) => window.__mn.toca(x, y), [pH.x, pH.y]);
    bien(sel.length === 1 && sel[0] === h, 'un toque elige a los Hastati');
    const aviso1 = await M(() => document.getElementById('mn-aviso').textContent);
    bien(/toca dónde ir/.test(aviso1), 'dice «' + aviso1 + '»');
    const meta = await M(id => { const m = window.__mn, u = m.S.man[id];   /* un sitio libre delante, a la izquierda (sin otro manípulo debajo) */
      for (const [dx, dy] of [[-25, 55], [-25, 80], [-30, 110], [0, 100], [-40, 40]]) { const x = u.x + dx, y = u.y + dy; if (!m.S.man.some(v => Math.hypot(v.x - x, v.y - y) < 30)) return m.enPantalla(x, y); }
      return m.enPantalla(u.x - 25, u.y + 120); }, h);
    await M(([x, y]) => window.__mn.toca(x, y), [meta.x, meta.y]);
    let fl = await M(() => window.__mn.flechas());
    const u1 = await M(id => window.__mn.S.man[id], h);
    bien(!!u1.dest && u1.orden === 'mover', 'el segundo toque manda marchar');
    bien(fl.some(f => !f.punteada && f.col === '#ffd76a'), 'flecha dorada en el suelo (' + fl.length + ' flechas)');
    await foto('UNA-03-tocar-mover');
    /* E4 · CA9: «Después…» → «si resisten, apoya este flanco» → toque: flecha punteada desde el final de la primera */
    bien(await M(() => window.__mn.despues()), 'se abre el menú «Después…»');
    await foto('UNA-04a-menu-despues');
    await M(() => window.__mn.despues('resisten'));
    const flanco = await M(id => { const u = window.__mn.S.man[id]; return window.__mn.enPantalla(u.dest.x - 45, u.dest.y + 5); }, h);
    await M(([x, y]) => window.__mn.toca(x, y), [flanco.x, flanco.y]);
    fl = await M(() => window.__mn.flechas());
    const cola = await M(id => (window.__mn.S.man[id].cola || []).length, h);
    bien(cola === 1, 'queda una orden para después');
    const pu = fl.find(f => f.punteada), d0 = u1.dest;
    bien(pu && Math.hypot(pu.x0 - d0.x, pu.y0 - d0.y) < 1, 'la flecha punteada sale del final de la primera');
    /* CA8: otro manípulo, tocar un enemigo: flecha roja */
    const p2 = await M(() => window.__mn.S.man.find(u => u.lado === 0 && u.tropa === 'principes').id);
    const e1 = await M(() => window.__mn.S.man.filter(u => u.lado === 1 && u.tropa === 'galos')[2].id);
    for (const id of [p2, e1]) { const q = await M(i => window.__mn.pantalla(i), id); await M(([x, y]) => window.__mn.toca(x, y), [q.x, q.y]); }
    const u2 = await M(id => window.__mn.S.man[id], p2);
    bien(u2.orden === 'cargar' && u2.obj === e1, 'tocar un enemigo es cargar contra él');
    fl = await M(() => window.__mn.flechas()); bien(fl.some(f => f.col === '#ff5a43'), 'flecha roja hasta el enemigo');
    await M(id => window.__mn.elegir([id]), h);
    await foto('UNA-04-encadenar');
    /* E5 · CA10: la primera acaba y la segunda arranca sola, con aviso */
    await M(() => window.__mn.pausa(false));
    let enc = null; for (let i = 0; i < 40 && !enc; i++) enc = await M(() => { window.__mn.salta(1); return window.__mn.S.reg.find(e => e.tipo === 'encadena' || e.tipo === 'cola-no') || null; });
    bien(enc && enc.tipo === 'encadena', 'arranca la orden encadenada: ' + (enc && enc.texto));
    await M(() => window.__mn.cuadro(0.05)); const cinta = await M(() => document.getElementById('mn-cinta').textContent);
    bien(enc && cinta.includes(enc.texto), 'sale el aviso en la cinta');
    await foto('UNA-05-choque-plan');
    /* E6 · CA15: moral con su motivo junto al estandarte */
    let flojo = null; for (let i = 0; i < 90 && flojo === null; i++) flojo = await M(() => { const m = window.__mn; m.salta(1); const u = m.S.man.find(u => u.lado === 0 && (u.estado === 'firme' || u.estado === 'duda') && u.moral < 0.6); return u ? u.id : (m.S.fase === 'fin' ? -1 : null); });
    bien(flojo !== null && flojo >= 0, 'algún manípulo flaquea');
    if (flojo >= 0) {
      await M(id => { const m = window.__mn; m.pausa(true); m.elegir([id]); const u = m.S.man[id]; m.camara({ x: u.x, z: -u.y + 40, d: 170 }); }, flojo);
      const rot = await M(id => window.__mn.rotulo(id), flojo);
      bien(/^Moral \d+ · /.test(rot), 'rótulo: «' + rot + '»');
      await foto('UNA-06-moral-motivos');
    }
    /* E7 · CA13: uno que huye: tocarlo, tocar un sitio detrás → corren y se rehacen */
    const r = await M(() => { const m = window.__mn, S = m.S; let u = S.man.find(u => u.lado === 0 && u.estado === 'roto'); if (!u) { u = S.man.find(u => u.lado === 0 && u.tropa === 'hastati' && (u.estado === 'firme' || u.estado === 'duda')); u.moral = -0.1; m.pausa(false); m.salta(0.2); } m.pausa(true); m.camara({ x: u.x, z: -u.y + 60, d: 230 }); return u.id; });
    const pr = await M(id => window.__mn.pantalla(id), r);
    await M(([x, y]) => window.__mn.toca(x, y), [pr.x, pr.y]);
    bien((await M(() => window.__mn.estado().sel)).includes(r), 'se puede tocar a los que huyen');
    const detras = await M(id => { const u = window.__mn.S.man[id]; return window.__mn.enPantalla(u.x, u.y - 55); }, r);
    await M(([x, y]) => window.__mn.toca(x, y), [detras.x, detras.y]);
    const ur = await M(id => window.__mn.S.man[id], r);
    bien(!!ur.rehacer, 'van a rehacerse allí'); bien(/rehacerse|Se rehacen/.test(await M(id => window.__mn.rotulo(id), r)), 'su estandarte dice que huyen y adónde van');
    fl = await M(() => window.__mn.flechas()); bien(fl.some(f => f.col === '#8fe07a'), 'flecha verde hasta el sitio');
    await foto('UNA-07-recolocar');
    await M(() => window.__mn.pausa(false));
    let reh = null; for (let i = 0; i < 60 && !reh; i++) reh = await M(id => { const m = window.__mn; m.salta(1); return m.S.reg.find(e => e.tipo === 'rehecho' && e.id === id) || (m.S.fase === 'fin' ? { fin: 1 } : null); }, r);
    bien(reh && !reh.fin, 'se rehacen' + (reh && reh.fin ? ' (acabó la batalla antes)' : ''));
    if (reh && !reh.fin) {
      await M(id => { const m = window.__mn; m.salta(4); m.pausa(true); m.elegir([id]); const u = m.S.man[id]; m.camara({ x: u.x, z: -u.y + 40, d: 170 }); }, r);
      const rot = await M(id => window.__mn.rotulo(id), r); bien(/^Rehechos · moral \d+/.test(rot), 'rótulo: «' + rot + '»');
      await foto('UNA-08-rehechos');
    }
    await ctx.close();
  }
} finally { await br.close(); srv.kill(); }
if (fallos.length) { console.log('MAL:\n' + fallos.join('\n')); process.exit(1); }
console.log('APTO');
