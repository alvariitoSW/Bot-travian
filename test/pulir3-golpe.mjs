/* AQVILA — PULIR-3 (usuario 11/12: «que el golpe se sienta»): en «Ojos del oficial», cada golpe de tu duelo se nota
   (respingo de cámara, parpadeo y sonido seco). Abre la batalla de verdad a 844×390, baja a los ojos del oficial de los Hastati,
   pega y se cubre, y comprueba que los golpes se notan sin errores. Capturas PULIR3-*.jpg. Uso: node test/pulir3-golpe.mjs [carpeta] */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..'), SALIDA = process.argv[2] || join(RAIZ, 'gobierno', 'capturas-tarea'), PUERTO = 8817;
const srv = spawn(process.execPath, [join(RAIZ, 'gobierno', 'servidor.mjs'), String(PUERTO)], { cwd: RAIZ, stdio: 'ignore' });
const fallos = [], bien = (ok, t) => { console.log((ok ? '  bien: ' : '  MAL: ') + t); if (!ok) fallos.push(t); };
await mkdir(SALIDA, { recursive: true });
await new Promise(r => setTimeout(r, 1200));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const ctx = await br.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }), page = await ctx.newPage(), esp = ms => page.waitForTimeout(ms);
  page.on('console', m => { if (m.type() === 'error' && !/GPU stall|GL Driver/.test(m.text())) fallos.push('consola: ' + m.text().slice(0, 250)); });
  page.on('pageerror', e => fallos.push('excepción: ' + String(e.message).slice(0, 250)));
  const M = (f, a) => page.evaluate(f, a);
  await page.goto('http://127.0.0.1:' + PUERTO + '/'); await esp(1500);
  await M(() => { window.UIMando.abrir({ semilla: 3, ejercitos: [{ hastati: 600, principes: 600, triarii: 300 }, { galos: 1500 }], campo: 'llano' }, () => {}); });
  await page.waitForFunction('window.__mn && window.__mn.lista === true', null, { timeout: 150000 }); await esp(1000);
  await M(() => { const m = window.__mn; m.pausa(true); const o = document.getElementById('mn-golpe'); window.__parpadeos = {}; new MutationObserver(() => { const c = o.className; if (c) window.__parpadeos[c] = (window.__parpadeos[c] || 0) + 1; }).observe(o, { attributes: true }); });
  /* los Hastati cargan contra los galos más cercanos */
  const [h, e] = await M(() => { const m = window.__mn, u = m.S.man.find(u => u.lado === 0 && u.tropa === 'hastati'); let e = null, d = 1e9; for (const v of m.S.man) if (v.lado === 1) { const q = Math.hypot(v.x - u.x, v.y - u.y); if (q < d) { d = q; e = v; } } return [u.id, e.id]; });
  for (const id of [h, e]) { const q = await M(i => window.__mn.pantalla(i), id); await M(([x, y]) => window.__mn.toca(x, y), [q.x, q.y]); }
  await M(id => { window.__mn.pausa(false); window.__mn.oficial(id); }, h);
  let hay = false; for (let i = 0; i < 600 && !hay; i++) { await M(() => { for (let k = 0; k < 5; k++) window.__mn.cuadro(0.05); }); hay = await M(() => window.__mn.tuDuelo().fig); }
  bien(hay, 'tu oficial tiene un rival delante');
  const pulsa = k => M(k => document.querySelector('#mn-duelo button[data-duelo="' + k + '"]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })), k);
  let foto = 0;
  for (let r = 0; r < 20; r++) {
    for (let w = 0; w < 40 && !(await M(() => window.__mn.tuDuelo().fig)); w++) await M(() => { for (let k = 0; k < 4; k++) window.__mn.cuadro(0.05); });   /* si cayó tu hombre, otro toma el relevo */
    for (let w = 0; w < 12 && !(await M(() => ['guardia', 'rehace', 'recupera'].includes(window.__mn.tuDuelo().st))); w++) await M(() => window.__mn.cuadro(0.05));   /* espera a estar libre */
    await pulsa(['alto', 'bajo', 'escudo', 'alto', 'empuja'][r % 5]);
    for (let k = 0; k < 10; k++) {
      await M(() => window.__mn.cuadro(0.05));
      const c = await M(() => document.getElementById('mn-golpe').className);
      if (c && foto < 3 && !(await M(c => window['__f' + c], c))) { await M(c => { window['__f' + c] = 1; }, c); await page.screenshot({ path: join(SALIDA, 'PULIR3-' + c + '.jpg'), type: 'jpeg', quality: 84 }); foto++; }
    }
  }
  const td = await M(() => window.__mn.tuDuelo()), par = await M(() => window.__parpadeos);
  console.log('  duelo:', JSON.stringify(td), 'parpadeos:', JSON.stringify(par));
  const n = Object.values(td.sentido || {}).reduce((a, b) => a + b, 0);
  bien(n >= 5, 'se notaron ' + n + ' golpes');
  bien((td.sentido.entra || 0) + (td.sentido.empujas || 0) >= 1, 'al menos un golpe tuyo entra y se nota');
  bien(Object.keys(par).length >= 1, 'la pantalla parpadea (' + Object.keys(par).join(', ') + ')');
  await M(() => window.__mn.subir && window.__mn.oficial(null));
} finally { await br.close(); srv.kill(); }
for (const f of fallos) console.log('  · ' + f);
console.log(fallos.length ? 'PULIR-3: ' + fallos.length + ' fallos' : 'PULIR-3: todo bien');
process.exit(fallos.length ? 1 : 0);
