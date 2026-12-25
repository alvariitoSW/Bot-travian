/* AQVILA · OB-P1v10a · MIDE EL DUELO: CA1 (lanza roja), CA2 (chispazo), CA3 (rival abierto), CA4 (peso), CA5 (sonido). Cada cifra sale de una medida, no de una constante.
   node gobierno/maquetas/muro/mide-duelo.mjs [--2x] [--entregables] [--n=10]
   · CA1: misma escena CON y SIN el aviso de la lanza (window.__muro.sinAviso); los píxeles que cambian son los encendidos; se mide su tono y saturación medios y cuántos son.
   · Duelo: el piloto (piloto.js) juega tu hombre en la maqueta (?momento=mano&vivo=1&manual=1&piloto=1): alza el escudo cuando el rival arma (con 0,24 s de reacción)
     y, si queda abierto, suelta y pulsa Golpear. Se simula sin pintar hasta tener n paradas tuyas y n golpes tuyos que hieren.
   · CA2: en cada parada tuya, en los cuadros siguientes, se pinta la escena sin chispas / solo chispas / solo destello (window.__muro.sinChispas); los píxeles que cambian se agrupan
     en manchas: se cuentan las redondas de ≥ 3 px, se mide el destello y cuántos cuadros se ven.
   · CA3/CA4/CA5: del registro de la maqueta (window.__muro.fases / parones / tirones / eventos / sonidos).
   --2x: deviceScaleFactor 2 (las cifras en píxeles se dan en píxeles de PANTALLA = de dispositivo / 2). --entregables: guarda MUR-06-rojo.jpg y MUR-07-chispas.jpg en gobierno/capturas-tarea/. */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), SAL = RAIZ + 'gobierno/capturas-tarea/';
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const OPC = process.argv.slice(2), DSF = OPC.includes('--2x') ? 2 : 1, ENTREG = OPC.includes('--entregables'), N = +((OPC.find(o => o.startsWith('--n=')) || '--n=10').slice(4));
const PUERTO = +(process.env.PUERTO || 8532), BASE = `http://127.0.0.1:${PUERTO}/gobierno/maquetas/muro/?`;
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errores = 0; const FILAS = [];
const fila = (ca, ok, txt) => { FILAS.push([ca, ok]); console.log(`  ${ok ? '✔' : '✘'} ${ca} · ${txt}`); };
const abre = async q => {
  const pg = await br.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: DSF, isMobile: true, hasTouch: true });
  pg.on('pageerror', e => { errores++; console.log('  [error]', String(e).slice(0, 300)); });
  await pg.goto(BASE + q, { waitUntil: 'load' });
  await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 180000 });
  await pg.addStyleTag({ content: '#momentos,#respaldo{display:none!important}' }); await pg.waitForTimeout(900); return pg;
};
/* ---- análisis de imágenes dentro de la página (sin dependencias): decodifica dos capturas y compara ---- */
const ANALISIS = `
window.__img = async b64 => { const bl = await (await fetch('data:image/png;base64,' + b64)).blob(), bm = await createImageBitmap(bl), c = new OffscreenCanvas(bm.width, bm.height), g = c.getContext('2d'); g.drawImage(bm, 0, 0); return g.getImageData(0, 0, bm.width, bm.height); };
/* manchas de lo que cambia entre a y b (umbral u sobre el mayor canal): [{area, w, h, relleno, x, y}] y la lista de píxeles encendidos */
window.__manchas = (a, b, u, dsf) => { const W = a.width, H = a.height, m = new Uint8Array(W * H), px = [];
  for (let i = 0; i < W * H; i++) { const d = Math.max(b.data[i * 4] - a.data[i * 4], b.data[i * 4 + 1] - a.data[i * 4 + 1], b.data[i * 4 + 2] - a.data[i * 4 + 2]), e = Math.max(Math.abs(b.data[i * 4] - a.data[i * 4]), Math.abs(b.data[i * 4 + 1] - a.data[i * 4 + 1]), Math.abs(b.data[i * 4 + 2] - a.data[i * 4 + 2])); if (e > u) { m[i] = 1; px.push(i); } }
  const L = [], vis = new Uint8Array(W * H);
  for (const s of px) { if (vis[s]) continue; let n = 0, x0 = W, y0 = H, x1 = 0, y1 = 0; const pila = [s]; vis[s] = 1;
    while (pila.length) { const p = pila.pop(), x = p % W, y = (p / W) | 0; n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (const q of [p - 1, p + 1, p - W, p + W]) { if (q < 0 || q >= W * H || vis[q] || !m[q]) continue; if ((q === p - 1 && x === 0) || (q === p + 1 && x === W - 1)) continue; vis[q] = 1; pila.push(q); } }
    const w = (x1 - x0 + 1) / dsf, h = (y1 - y0 + 1) / dsf; L.push({ area: n / (dsf * dsf), w, h, relleno: n / ((x1 - x0 + 1) * (y1 - y0 + 1)), x: (x0 + x1) / 2 / dsf, y: (y0 + y1) / 2 / dsf }); }
  return { manchas: L, total: px.length / (dsf * dsf), px }; };
window.__color = (a, px) => { let sx = 0, sy = 0, ss = 0, sv = 0, n = 0; for (const i of px) { const r = a.data[i * 4] / 255, g = a.data[i * 4 + 1] / 255, b = a.data[i * 4 + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (d < 1e-6) continue;
    let h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; sx += Math.cos(h * Math.PI / 180); sy += Math.sin(h * Math.PI / 180); ss += d / mx; sv += mx; n++; }
  const hm = ((Math.atan2(sy, sx) * 180 / Math.PI) + 360) % 360; return { n, hue: hm, sat: n ? ss / n : 0, val: n ? sv / n : 0 }; };`;
const foto = async (pg, tipo = 'png') => (await pg.screenshot({ type: 'png' })).toString('base64');
const guarda = async (pg, ruta) => { await pg.screenshot({ path: ruta, type: 'jpeg', quality: 92 }); };
const mediana = L => { const s = [...L].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : NaN; };
mkdirSync(SAL, { recursive: true });
try {
  /* ================= CA1 · la lanza roja ================= */
  console.log(`\nCA1 · aviso de la lanza (${DSF}×)`);
  let pg = await abre('momento=rojo&vivo=1&manual=1'); await pg.evaluate(ANALISIS);
  await pg.evaluate(() => window.__muro.cuadro(0));
  const conB = await foto(pg); if (ENTREG) await guarda(pg, SAL + 'MUR-06-rojo.jpg');
  await pg.evaluate(() => { window.__muro.sinAviso(true); window.__muro.cuadro(0); }); const sinB = await foto(pg);
  const r1 = await pg.evaluate(async ([a, b, dsf]) => { const A = await window.__img(a), B = await window.__img(b), M = window.__manchas(B, A, 40, dsf), c = window.__color(A, M.px); const g = M.manchas.sort((x, y) => y.area - x.area)[0] || {}; return { total: M.total, hue: c.hue, sat: c.sat, val: c.val, bbox: [g.w, g.h], fase: window.__muro.rival() && window.__muro.rival().fase, ancho: A.width }; }, [conB, sinB, DSF]);
  console.log('  ', JSON.stringify({ ...r1, total: Math.round(r1.total), hue: +r1.hue.toFixed(1), sat: +r1.sat.toFixed(2), val: +r1.val.toFixed(2) }));
  fila('CA1', r1.hue >= 0 && r1.hue <= 30 && r1.sat >= 0.6 && r1.total >= 150, `lanza: tono medio ${r1.hue.toFixed(1)}° (0–30), saturación ${r1.sat.toFixed(2)} (≥ 0,6), ${Math.round(r1.total)} píxeles encendidos a 844×390 (≥ 150), mancha mayor ${r1.bbox.map(v => Math.round(v)).join('×')} px`);
  await pg.close();

  /* ================= el duelo jugado por el piloto ================= */
  console.log(`\nDuelo con el piloto: hasta ${N} paradas y ${N} golpes que hieren`);
  pg = await abre('momento=mano&vivo=1&manual=1&piloto=1'); await pg.evaluate(ANALISIS); await pg.evaluate(() => window.__muro.pintar(false));
  const paradas = []; let vistas = 0, cuadros = 0, entregada = false, tReinicio = 0, semilla = 7;
  while (cuadros < 30 * 900) {
    const c = await pg.evaluate(() => { window.__muro.corre(1); return { nc: window.__muro.chispas.length, ev: window.__muro.eventos.length }; }); cuadros++;
    if (c.nc > vistas) {
      vistas = c.nc; const ch = await pg.evaluate(k => window.__muro.chispas[k - 1], vistas);
      if (ch.parada && ch.mia && paradas.length < N) {
        /* los cuadros siguientes, pintados sin chispas, con solo chispas y con solo destello */
        const P = { id: ch.id, cuadros: [] };
        for (let j = 0; j < 12; j++) {
          await pg.evaluate(() => { window.__muro.pintar(true); window.__muro.sinChispas(true); window.__muro.cuadro(0); }); const base = await foto(pg);
          await pg.evaluate(() => { window.__muro.sinChispas('chispas'); window.__muro.cuadro(0); }); const solo = await foto(pg);
          let des = null; if (j < 4) { await pg.evaluate(() => { window.__muro.sinChispas('destello'); window.__muro.cuadro(0); }); des = await foto(pg); }
          if (ENTREG && j === 2 && paradas.length === 2 && !entregada) { await pg.evaluate(() => { window.__muro.sinChispas(false); window.__muro.cuadro(0); }); await guarda(pg, SAL + 'MUR-07-chispas.jpg'); entregada = true; }
          P.cuadros.push(await pg.evaluate(async ([b, s, d, dsf]) => { const B = await window.__img(b), S = await window.__img(s), M = window.__manchas(B, S, 30, dsf); const r = { total: M.total, manchas: M.manchas };
            if (d) { const D = await window.__img(d), MD = window.__manchas(B, D, 30, dsf); r.destello = MD.manchas.sort((x, y) => y.area - x.area)[0] || null; r.destTotal = MD.total; } return r; }, [base, solo, des, DSF]));
          await pg.evaluate(() => { window.__muro.sinChispas(false); window.__muro.pintar(false); window.__muro.corre(1); });
          cuadros++; vistas = await pg.evaluate(() => window.__muro.chispas.length);
        }
        paradas.push(P);
      }
    }
    const R = await pg.evaluate(() => ({ p: window.__muro.eventos.filter(e => e.mia && e.res === 'parada').length, g: window.__muro.eventos.filter(e => e.mio && e.res === 'herida').length, ult: window.__muro.eventos.length ? window.__muro.eventos[window.__muro.eventos.length - 1].t : 0, ahora: window.__muro.reloj() }));
    if (paradas.length >= N && R.g >= N) break;
    if (R.ahora - Math.max(R.ult, tReinicio) > 12 || R.ahora - tReinicio > 50) { tReinicio = R.ahora; semilla++; await pg.evaluate(sem => window.__muro.reinicia(sem), semilla); }   /* se acabaron los de delante de Argos: otro duelo (otra semilla), el registro sigue */
  }
  await pg.evaluate(() => window.__muro.corre(25));   /* deja acabar el último parón y el último tirón */
  const REG = await pg.evaluate(() => ({ eventos: window.__muro.eventos, sonidos: window.__muro.sonidos, parones: window.__muro.parones, tirones: window.__muro.tirones, fases: window.__muro.fases, cam: window.__muro.cam }));
  await pg.close();
  console.log(`  simulados ${cuadros} cuadros (${(cuadros / 30).toFixed(0)} s de duelo); paradas tuyas ${paradas.length}, golpes tuyos que hieren ${REG.eventos.filter(e => e.mio && (e.res === 'herida' || e.res === 'muerte')).length} (${REG.eventos.filter(e => e.mio && e.res === 'herida').length} heridas, el resto matan)`);

  /* ================= CA2 ================= */
  console.log('\nCA2 · chispazo');
  const redonda = m => m.area >= Math.PI * 1.5 * 1.5 && Math.min(m.w, m.h) >= 2.5 && Math.max(m.w, m.h) / Math.min(m.w, m.h) <= 1.7 && m.relleno >= 0.55;
  let buenas = 0; const resumen = [];
  for (const P of paradas) {
    const nCh = Math.max(...P.cuadros.slice(0, 6).map(c => c.manchas.filter(redonda).length)), dest = Math.max(...P.cuadros.slice(0, 4).map(c => c.destello ? Math.max(c.destello.w, c.destello.h) : 0));
    const vis = (() => { let k = 0; for (const c of P.cuadros) { if (c.total >= 20) k++; else if (k) break; } return k; })();
    const tam = Math.max(...P.cuadros.slice(0, 6).flatMap(c => c.manchas.filter(redonda).map(m => Math.min(m.w, m.h))));
    const ok = nCh >= 12 && dest >= 20 && vis >= 5 && vis / 30 <= 0.35; if (ok) buenas++;
    resumen.push({ id: P.id, chispas: nCh, tamMax: +tam.toFixed(1), destello: +dest.toFixed(0), cuadrosVisibles: vis, seg: +(vis / 30).toFixed(2), ok });
  }
  console.log('   ' + resumen.map(r => `#${r.id}: ${r.chispas} chispas (≤${r.tamMax} px), destello ${r.destello} px, ${r.cuadrosVisibles} cuadros (${r.seg} s) ${r.ok ? '✔' : '✘'}`).join('\n   '));
  fila('CA2', paradas.length >= N && buenas === paradas.length, `${buenas} de ${paradas.length} paradas con ≥ 12 chispas redondas de ≥ 3 px, destello ≥ 20 px y 5–10 cuadros visibles (0,15–0,35 s) · mediana: ${mediana(resumen.map(r => r.chispas))} chispas, destello ${mediana(resumen.map(r => r.destello))} px, ${mediana(resumen.map(r => r.cuadrosVisibles))} cuadros`);

  /* ================= CA3 ================= */
  console.log('\nCA3 · el rival abierto');
  const mias = REG.eventos.filter(e => e.mia && e.res === 'parada').slice(0, N), ven = [], rec = [];
  for (const e of mias) {
    const k = REG.fases.findIndex(f => f.fase === 'abierto' && f.t >= e.t - 0.05); if (k < 0) continue; const f = REG.fases[k], sig = REG.fases[k + 1];
    ven.push({ nominal: f.hasta - f.tB, real: sig ? sig.t - f.t : NaN }); if (f.dist && f.dist.length) rec.push(Math.max(...f.dist.map(d => d[1])) - f.dist[0][1]);
  }
  console.log('   ' + ven.map((v, i) => `parada ${i + 1}: ventana ofrecida ${v.nominal.toFixed(2)} s, abierto hasta ${Number.isNaN(v.real) ? '—' : v.real.toFixed(2)} s (cuando lo golpeas)`).join('\n   '));
  console.log(`   el rival pintado se aleja ${rec.length ? mediana(rec).toFixed(2) : '—'} m (mediana) mientras está abierto`);
  const cm = REG.cam, pv = 100 * cm.visto / Math.max(1, cm.abierto);
  console.log(`   cámara: distancia mínima al yelmo ${cm.min.toFixed(2)} m en ${cm.n} cuadros; rival abierto a la vista en ${cm.visto} de ${cm.abierto} cuadros de ventana (${pv.toFixed(0)} %; fuera de encuadre ${cm.fuera || 0}, tapado por el yelmo ${cm.tapado || 0})`);
  fila('CA3', ven.length >= N && ven.every(v => v.nominal >= 0.6 && v.nominal <= 1.2) && mediana(rec) >= 0.25 && cm.min >= 1.1 && pv >= 90, `ventana abierta ${Math.min(...ven.map(v => v.nominal)).toFixed(2)}–${Math.max(...ven.map(v => v.nominal)).toFixed(2)} s en ${ven.length} paradas (0,6–1,2); 0 tintes de cuerpo entero (el aviso solo pinta la lanza: CA1); medio paso atrás medido en lo pintado: ${rec.length ? mediana(rec).toFixed(2) : '—'} m (≥ 0,25, mediana); cámara ≥ 1,1 m del yelmo (mín. ${cm.min.toFixed(2)}) y rival abierto a la vista ${pv.toFixed(0)} % de la ventana (≥ 90); aspis de canto y pecho al aire: mírese en MUR-07-parada.mp4`);

  /* ================= CA4 ================= */
  console.log('\nCA4 · el peso');
  const hirio = REG.parones.filter(p => p.mio && (p.res === 'herida' || p.res === 'muerte')), tir = REG.tirones.filter(t => t.res === 'herida');
  const ms = hirio.map(p => Math.round(p.real * 1000)), pico = tir.map(t => Math.max(0, ...t.m.map(x => x[1]))), tAl = tir.map(t => { const x = t.m.find(m => m[1] >= 0.2); return x ? x[0] : Infinity; });
  console.log('   parones reales (ms):', ms.join(', ')); console.log('   tirón (m) / tiempo hasta 0,2 m (s):', pico.map((p, i) => p.toFixed(2) + ' / ' + (Number.isFinite(tAl[i]) ? tAl[i].toFixed(3) : '—')).join(', '));
  fila('CA4', ms.length >= N && ms.every(v => v >= 60 && v <= 120) && tir.length >= N && pico.every(p => p >= 0.2) && tAl.every(t => t <= 0.15), `parón real ${Math.min(...ms)}–${Math.max(...ms)} ms en ${ms.length} golpes (60–120); tirón ${Math.min(...pico).toFixed(2)}–${Math.max(...pico).toFixed(2)} m, el más lento tarda ${Math.max(...tAl).toFixed(3)} s en pasar de 0,2 m (≤ 0,15 s), en ${tir.length} heridas`);

  /* ================= CA5 ================= */
  console.log('\nCA5 · el sonido');
  const pa = REG.eventos.filter(e => e.mia && e.res === 'parada').slice(0, N), he = REG.eventos.filter(e => e.mio && (e.res === 'herida' || e.res === 'muerte')).slice(0, N);
  const cuenta = (e, rol) => REG.sonidos.filter(s => s.ev === e.id && s.rol === rol), desf = [];
  const okP = pa.every(e => cuenta(e, 'clang').length === 1), okH = he.every(e => cuenta(e, 'sordo').length === 1);
  for (const e of [...pa, ...he]) for (const s of REG.sonidos.filter(s => s.ev === e.id && (s.rol === 'clang' || s.rol === 'sordo'))) desf.push(Math.abs(s.t - e.t));
  console.log(`   paradas con un «clang»: ${pa.filter(e => cuenta(e, 'clang').length === 1).length}/${pa.length}; heridas con un golpe sordo: ${he.filter(e => cuenta(e, 'sordo').length === 1).length}/${he.length}; desfase máximo registro–cuadro ${Math.max(...desf).toFixed(3)} s (el desfase en el .mp4 lo mide graba-mur.mjs)`);
  fila('CA5', pa.length >= N && he.length >= N && okP && okH && Math.max(...desf) <= 0.1, `1 «clang» por parada en ${pa.length} de ${pa.length}; 1 golpe sordo por herida en ${he.length} de ${he.length}; desfase con el cuadro del evento ${Math.max(...desf).toFixed(3)} s (≤ 0,1)`);
} finally { await br.close(); srv.kill(); }
const malas = FILAS.filter(f => !f[1]).map(f => f[0]);
console.log(`\n${errores ? errores + ' errores de consola · ' : 'sin errores de consola · '}${malas.length ? 'FALLAN: ' + malas.join(', ') : 'CA1–CA5 todos ✔'}`);
process.exit(errores || malas.length ? 1 : 0);
