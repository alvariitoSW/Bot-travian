/* AQVILA · CERCA-1 · MIDE EL INTERCAMBIO A LA VISTA (a 1×, 844×390): el piloto juega tu hombre en el duelo (?momento=mano&vivo=1&manual=1&piloto=1).
   · Chispazo: en tus paradas a tiempo, cada cuadro se pinta con y sin chispas; cuenta los cuadros en que se ve (≥ 30 px que cambian), el mayor % de pantalla
     y a cuántos px del centro del aspis salta (el borde, en pantalla).
   · Rival abierto: por cuadro, si la cámara lo ve (window.__muro.cam.visto de la maqueta) y la racha más larga visible en cada ventana abierta.
   · Respuestas: los tipos distintos que se ven (para, bloquea, recula, encaja, amago, tantea, tarde) y cuándo alzó el piloto (pronto / a tiempo / tarde).
   · Caídos (CA34): tras caer, cada caído se sigue pintando 4 s; desde 1 s después de acabar su clip de caer, cuánto se mueve su cuerpo (cm, todos los puntos).
   node gobierno/maquetas/muro/mide-cerca.mjs */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url));
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const PUERTO = +(process.env.PUERTO || 8533), BASE = `http://127.0.0.1:${PUERTO}/gobierno/maquetas/muro/?`;
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errores = 0;
try {
  const pg = await br.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  pg.on('pageerror', e => { errores++; console.log('  [error]', String(e).slice(0, 300)); });
  await pg.goto(BASE + 'momento=mano&vivo=1&manual=1&piloto=1', { waitUntil: 'load' });
  await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 180000 });
  await pg.addStyleTag({ content: '#momentos,#respaldo,#banda,.botones,button{display:none!important}' }); await pg.waitForTimeout(800);
  await pg.evaluate(() => {
    window.__dif = async (a, b) => { const img = async s => { const bm = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()), c = new OffscreenCanvas(bm.width, bm.height), g = c.getContext('2d'); g.drawImage(bm, 0, 0); return g.getImageData(0, 0, bm.width, bm.height); };
      const A = await img(a), B = await img(b); let n = 0; for (let i = 0; i < A.width * A.height; i++) if (Math.max(Math.abs(A.data[i * 4] - B.data[i * 4]), Math.abs(A.data[i * 4 + 1] - B.data[i * 4 + 1]), Math.abs(A.data[i * 4 + 2] - B.data[i * 4 + 2])) > 30) n++; return { n, pct: 100 * n / (A.width * A.height) }; };
  });
  const foto = async () => (await pg.screenshot({ type: 'png' })).toString('base64');
  /* ---- 1. el duelo, sin pintar salvo en los chispazos ---- */
  await pg.evaluate(() => window.__muro.pintar(false));
  const CH = []; let vistas = 0, cuadros = 0; const ventanas = []; let racha = 0, enVentana = false, cur = null, vAnt = 0, aAnt = 0;
  while (cuadros < 30 * 150 && (CH.length < 3 || ventanas.length < 8)) {
    const c = await pg.evaluate(() => { window.__muro.corre(1); const M = window.__muro; return { nc: M.chispas.length, vis: M.cam.visto, ab: M.cam.abierto }; }); cuadros++;
    /* el rival abierto: ¿este cuadro contó como ventana abierta y visto? */
    const abierto = c.ab > aAnt, visto = c.vis > vAnt; aAnt = c.ab; vAnt = c.vis;
    if (abierto) { if (!enVentana) { enVentana = true; cur = { n: 0, vis: 0, racha: 0 }; racha = 0; } cur.n++; if (visto) { cur.vis++; racha++; cur.racha = Math.max(cur.racha, racha); } else racha = 0; }
    else if (enVentana) { enVentana = false; ventanas.push(cur); }
    if (c.nc > vistas) { vistas = c.nc; const ch = await pg.evaluate(k => window.__muro.chispas[k - 1], vistas);
      if (ch.parada && ch.mia && CH.length < 3) { const P = { pant: ch.pant, cuadros: [] };
        for (let j = 0; j < 12; j++) {
          await pg.evaluate(() => { const M = window.__muro; M.pintar(true); M.sinChispas(true); M.cuadro(0); }); const a = await foto();
          await pg.evaluate(() => { const M = window.__muro; M.sinChispas(false); M.cuadro(0); }); const b = await foto();
          P.cuadros.push(await pg.evaluate(([a, b]) => window.__dif(a, b), [a, b]));
          await pg.evaluate(() => { window.__muro.pintar(false); window.__muro.corre(1); }); cuadros++;
        }
        vistas = await pg.evaluate(() => window.__muro.chispas.length); aAnt = await pg.evaluate(() => window.__muro.cam.abierto); vAnt = await pg.evaluate(() => window.__muro.cam.visto); CH.push(P); } }
    if (await pg.evaluate(() => { const y = window.__muro.yo(); return !y || !y.vivo || !window.__muro.rival(); })) await pg.evaluate(s => window.__muro.reinicia(s), 11 + cuadros);
  }
  console.log(`\nChispazo (tus paradas a tiempo, ${CH.length}):`);
  for (const P of CH) { const vis = P.cuadros.filter(c => c.n >= 30).length, mx = Math.max(...P.cuadros.map(c => c.pct)), b = P.pant, dB = b && b.borde && b.centro ? Math.hypot(b.borde[0] - b.centro[0], b.borde[1] - b.centro[1]) : null;
    console.log(`   cuadros visibles ${vis} (≥ 6) · mayor ${mx.toFixed(2)} % de pantalla (≥ 0,5) · salta a ${dB == null ? '?' : dB.toFixed(0)} px del centro del aspis · por cuadro: ${P.cuadros.map(c => c.pct.toFixed(2)).join(' ')}`); }
  console.log(`\nRival abierto (${ventanas.length} ventanas): visto ${ventanas.map(v => `${Math.round(100 * v.vis / v.n)} %`).join(' ')} · racha visible más larga ${ventanas.map(v => (v.racha / 30).toFixed(2) + ' s').join(' ')}`);
  const R = await pg.evaluate(() => ({ resp: window.__muro.resp, picados: window.__muro.piloto() && window.__muro.piloto().picados, golpes: window.__muro.piloto() && window.__muro.piloto().golpes }));
  const tipos = {}, cu = {}; for (const r of R.resp) { tipos[r.tipo] = (tipos[r.tipo] || 0) + 1; if (r.cuando) cu[r.cuando] = (cu[r.cuando] || 0) + 1; }
  console.log(`\nRespuestas distintas: ${Object.keys(tipos).length} · ${JSON.stringify(tipos)} · el piloto alzó: ${JSON.stringify(cu)} · amagos en que picó: ${R.picados || 0}`);
  /* ---- 2. caídos quietos (pintando) ---- */
  await pg.evaluate(s => { window.__muro.reinicia(s); window.__muro.pintar(false); }, 101);
  for (let i = 0; i < 600 && (await pg.evaluate(() => window.__muro.caen.length)) < 3; i++) await pg.evaluate(() => window.__muro.corre(10));
  await pg.evaluate(() => window.__muro.pintar(true));
  console.log(`\n(caídos apuntados: ${await pg.evaluate(() => window.__muro.caen.length)})`); const hist = {};
  for (let f = 0; f < 150; f++) {
    const m = await pg.evaluate(() => { const M = window.__muro, B = M.B, HO = M.HO; M.corre(1); const o = {};
      for (const h of B.hombres) { const id = h.id; if (h.vivo || !h.muerto) continue; const c = HO.cuerpo(h); const V = HO.vis.get(id); if (!c) continue; o[id] = { t: B.t - h.muerto.t, k: V && V.pintado && V.pintado.k, f: V && V.pintado && V.pintado.f, p: Object.values(c).filter(v => Array.isArray(v) && v.length === 3).flat() }; } return o; });
    for (const [id, v] of Object.entries(m)) (hist[id] = hist[id] || []).push(v);
  }
  console.log('\nCaídos (CA34): desde 1 s tras acabar el clip de caer');
  for (const [id, L] of Object.entries(hist)) {
    const fin = L.findIndex(v => v.t >= 2.2); if (fin < 0) { console.log(`   ${id}: no llegó a 2,2 s en el suelo (${L.at(-1).t.toFixed(2)} s)`); continue; }
    const ref = L[fin].p; let mx = 0; for (const v of L.slice(fin)) for (let i = 0; i < ref.length; i++) mx = Math.max(mx, Math.abs(v.p[i] - ref[i]));
    console.log(`   ${id}: ${L.length - fin} cuadros desde t = ${L[fin].t.toFixed(2)} s · se mueve como mucho ${(mx * 100).toFixed(2)} cm · clip ${L[fin].k} cuadro ${L[fin].f && L[fin].f.toFixed ? L[fin].f.toFixed(1) : L[fin].f} → ${L.at(-1).f && L.at(-1).f.toFixed ? L.at(-1).f.toFixed(1) : L.at(-1).f}`);
  }
  console.log(`\nerrores de página: ${errores}`);
} finally { await br.close(); srv.kill(); }
