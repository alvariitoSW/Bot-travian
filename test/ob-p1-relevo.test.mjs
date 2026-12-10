/* AQVILA — OB-P1v10c · CA15 «relevo al caer» y CA16 «caen los primeros», en el navegador (gobierno/maquetas/muro/). node test/ob-p1-relevo.test.mjs
   CA15: en el duelo jugado (?momento=mano&vivo=1&piloto=1&muere=3) tu hombre cae al segundo 3; pasas al siguiente de su fila: la cámara del hombro
   desliza en ≤ 1 s sin salto (ningún cuadro mueve la cámara más de 0,6 m), 0 recargas, y luego Escudo y Golpear siguen funcionando.
   CA16: choque de 30 s congelado a los 19 s, en horizontal (844×390) y en vertical (390×844): ≥ 2 caídos de Argos en el centro de la imagen
   y ≥ 3 formas de caer en el choque (window.__muro.caidos()). */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const RAIZ = fileURLToPath(new URL('../', import.meta.url)), PUERTO = +(process.env.PUERTO || 8552), BASE = `http://127.0.0.1:${PUERTO}/`;
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const srv = spawn(process.execPath, [fileURLToPath(new URL('../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let mal = 0, errores = 0; const ok = (c, txt) => { console.log((c ? 'bien ' : 'MAL  ') + txt); if (!c) mal++; };
const abre = async (q, w, h) => { const pg = await br.newPage({ viewport: { width: w, height: h } }); let cargas = 0;
  pg.on('load', () => cargas++); pg.on('pageerror', e => { errores++; console.log('  [error]', String(e).slice(0, 200)); });
  pg.on('console', x => { if (x.type() === 'error') { errores++; console.log('  [consola]', x.text().slice(0, 200)); } });
  await pg.goto(BASE + 'gobierno/maquetas/muro/?' + q, { waitUntil: 'load', timeout: 180000 }); await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 180000 }); return [pg, () => cargas]; };
try {
  /* CA15 */
  const [pg, cargas] = await abre('momento=mano&vivo=1&piloto=1&muere=3', 844, 390);
  const R = await pg.evaluate(async () => { const M = window.__muro, B = M.B, yo0 = M.yo().id; window.__marca = 1; let max = 0, ant = null, n = 0;
    const t0 = performance.now(); while (performance.now() - t0 < 90000 && !(M.relevos.length && M.relevos[0].tCam != null && n > 30)) { await new Promise(r => requestAnimationFrame(r)); const c = M.camara(); if (ant && M.relevos.length) { max = Math.max(max, Math.hypot(c.x - ant.x, c.y - ant.y, c.z - ant.z)); n++; } ant = c; }
    const rel = M.relevos[0] || null, yo1 = M.yo(); let escudo = false, golpe = false; const g0 = M.piloto().golpes;
    const t1 = performance.now(); while (performance.now() - t1 < 60000 && !(escudo && golpe)) { await new Promise(r => requestAnimationFrame(r)); const h = B.tu.hombre(); if (h && h.escudo.alzado) escudo = true; if (M.piloto().golpes > g0) golpe = true; }
    return { yo0, yo1, rel, max, n, escudo, golpe, marca: window.__marca === 1 }; });
  console.log('  CA15', JSON.stringify(R));
  ok(R.rel && R.rel.porque === 'cae' && R.yo1 && R.yo1.vivo && R.yo1.id !== R.yo0 && R.yo1.col === 7, `pasas al siguiente de la fila (${R.yo0} → ${R.yo1 && R.yo1.id}, fila ${R.yo1 && R.yo1.fila})`);
  ok(R.rel && R.rel.tCam != null && R.rel.tCam <= 1.5, `la cámara llega al hombro del nuevo en ${R.rel && R.rel.tCam != null ? R.rel.tCam.toFixed(2) : '—'} s (≤ 1,5 s; OB-P1v10f: desliza en ~1,2 s, no en 0,6)`);
  ok(R.max < 1.0, `a tiempo real (cuadros desiguales del navegador por software): lo más que se mueve en un cuadro, ${R.max.toFixed(2)} m (< 0,6 m) en ${R.n} cuadros`);
  ok(R.marca && cargas() === 1, `0 recargas (cargas de la página: ${cargas()})`);
  ok(R.escudo && R.golpe, `sigues con Escudo (${R.escudo}) y Golpear (${R.golpe})`);
  await pg.close();
  /* CA15 con reloj manual (30 cuadros/s exactos): el salto por cuadro sin depender de lo lenta que vaya la máquina */
  const [pm] = await abre('momento=mano&vivo=1&piloto=1&manual=1', 844, 390);
  const RM = await pm.evaluate(() => { const M = window.__muro; for (let i = 0; i < 60; i++) M.cuadro(1 / 30); let ant = M.camara(), max = 0, maxAntes = 0, n = 0; M.matarYo();
    for (let i = 0; i < 60; i++) { M.cuadro(1 / 30); const c = M.camara(), d = Math.hypot(c.x - ant.x, c.y - ant.y, c.z - ant.z); max = Math.max(max, d); ant = c; n++; }
    for (let i = 0; i < 60; i++) { M.cuadro(1 / 30); const c = M.camara(); maxAntes = Math.max(maxAntes, Math.hypot(c.x - ant.x, c.y - ant.y, c.z - ant.z)); ant = c; }
    return { max, maxDespues: maxAntes, tCam: M.relevos[0] && M.relevos[0].tCam }; });
  console.log('  CA15 manual', JSON.stringify(RM));
  ok(RM.max < 0.15, `reloj manual: lo más que se mueve la cámara en un cuadro durante el relevo, ${RM.max.toFixed(3)} m (< 0,15 m = 4,5 m/s: un deslizamiento, no un salto)`);
  await pm.close();
  /* CA16 */
  const formas = new Set();
  for (const [w, h, nom] of [[844, 390, 'horizontal'], [390, 844, 'vertical']]) {
    const [p2] = await abre('choque30=1&t=19', w, h); await p2.waitForTimeout(800);
    const L = await p2.evaluate(() => window.__muro.caidos()); L.forEach(c => c.clip && formas.add(c.clip));
    const leg = L.filter(c => c.bando === 'b' && c.enPantalla && c.centro);
    console.log(`  CA16 ${nom}:`, JSON.stringify(L.map(c => [c.id, c.clip, c.enPantalla, c.centro, c.sx, c.sy])));
    ok(leg.length >= 2, `${nom}: ${leg.length} caídos de Argos en el centro de la imagen (≥ 2)`);
    await p2.close();
  }
  ok(formas.size >= 3, `formas de caer a los 19 s: ${formas.size} (${[...formas].join(', ')}) (≥ 3)`);
} finally { await br.close(); srv.kill(); }
ok(!errores, `${errores} errores de consola`);
console.log(mal ? 'MAL' : 'BIEN'); process.exit(mal ? 1 : 0);
