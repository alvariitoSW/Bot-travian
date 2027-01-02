/* AQVILA · VIVA-4 · TROZOS PARA LA PRUEBA CIEGA DEL HERIDO (CA12). Sin sonido, 2 s cada uno, el golpe al 0,6 s, vista del hombro, 844×390 a 1×.
   node gobierno/maquetas/muro/graba-trozos.mjs --busca            → solo busca heridos (sin grabar) y los lista
   node gobierno/maquetas/muro/graba-trozos.mjs [--n=10] [--sal=dir] → busca y graba
   Cómo: en la batalla (?batalla=1&semilla=S&bot=sensato&manual=1&vista=oficial) se simula sin pintar y se apunta cada evento 'herido' del motor
   (el que usa vida.js) de un hombre de las tres primeras filas, vivo y en pie, con su sitio en la pantalla en ese cuadro (x de −1 a 1).
   Se descarta el herido que tiene otro herido a la vista en su trozo (el examinador no sabría a cuál señalar). Se reparten izquierda (x < −0,33),
   centro y derecha (x > 0,33), mezclando semillas. Luego se graba cada trozo con el reloj fijo (1/30 s por cuadro, como graba-mur.mjs) y se escribe
   la clave (no enseñar al examinador). */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url));
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const A = process.argv.slice(2), BUSCA = A.includes('--busca'), NTROZOS = +((A.find(a => a.startsWith('--n=')) || '--n=10').slice(4));
const SAL = RAIZ + ((A.find(a => a.startsWith('--sal=')) || '').slice(6) || 'gobierno/capturas-tarea/VIVA-07-golpe-trozos-v2/');
const CLAVE = RAIZ + 'gobierno/capturas-tarea/VIVA-07-golpe-clave-v2.txt';
const SEMILLAS = (A.find(a => a.startsWith('--semillas=')) || '--semillas=1,2,3,4,5').slice(11).split(',').map(Number);
const FPS = 30, ANTES = 0.6, DURA = 2, PUERTO = +(process.env.PUERTO || 8533), BASE = `http://127.0.0.1:${PUERTO}/`;
const TUCOL = (A.find(a => a.startsWith('--tucol=')) || '--tucol=7').slice(8).split(',').map(Number);   /* columnas de tu hombre a probar: con la 7 (la de siempre, el extremo) no hay nadie a la derecha */
const param = (s, c) => `batalla=1&semilla=${s}&bot=sensato&manual=1&vista=oficial` + (c !== 7 ? '&tucol=' + c : '');
const lado = x => x < -0.33 ? 'izquierda' : x > 0.33 ? 'derecha' : 'centro';

const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errores = 0;
const nueva = async (s, c) => {
  const pg = await br.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  pg.on('pageerror', e => { errores++; console.log('  [error]', String(e).slice(0, 300)); });
  await pg.goto(BASE + 'gobierno/maquetas/muro/?' + param(s, c), { waitUntil: 'load' });
  await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 180000 });
  await pg.addStyleTag({ content: '#momentos,#respaldo,#diario{display:none!important}' }); await pg.waitForTimeout(900);
  /* en la página: apunta cada herido con su sitio en pantalla (la cámara del hombro de ese cuadro) */
  await pg.evaluate(() => {
    const M = window.__muro, { THREE, camara } = M.g, V = M.V, o = V.paso.bind(V), P = new THREE.Vector3();
    M.donde = h => { camara.updateMatrixWorld(); P.set(h.x, (M.g.H ? M.g.H(h.x, h.z) : 0) + 1.5, h.z).project(camara); return { x: P.x, y: P.y, z: P.z, d: Math.hypot(h.x - camara.position.x, h.z - camara.position.z) }; };
    M.heridos = [];
    V.paso = dt => { const ev = o(dt); for (const e of ev) if (e.tipo === 'herido') { const h = V.B.porId(e.id); if (h && h.vivo && !h.huye) M.heridos.push({ id: h.id, t: V.B.t, fila: h.fila, col: h.col, bando: h.bando, ...M.donde(h) }); } return ev; };
  });
  return pg;
};

/* 1 · buscar: cada semilla, hasta el fin (o 200 s), sin pintar. La cámara se mueve igual (avanza la lleva) */
const cand = [];
for (const s of SEMILLAS) for (const tc of TUCOL) {
  const pg = await nueva(s, tc); await pg.evaluate(() => window.__muro.pintar(false));
  for (let k = 0; k < 200; k++) { const f = await pg.evaluate(() => { window.__muro.corre(30); return window.__muro.V.fase; }); if (f === 'fin' || f === 'huida') break; }
  const L = await pg.evaluate(() => window.__muro.heridos); await pg.close();
  const vis = L.filter(h => h.z < 1 && Math.abs(h.x) < 0.92 && h.y > -0.9 && h.y < 0.9);
  for (const h of vis) {
    if (h.fila > 2) continue;
    if (h.t < 6) continue;
    const otro = vis.some(o => o !== h && o.t > h.t - ANTES - 0.8 && o.t < h.t + DURA - ANTES);   /* otro herido a la vista en su trozo (o recién herido antes) */
    if (otro) continue;
    cand.push({ s, tc, ...h, lado: lado(h.x) });
  }
  console.log(`semilla ${s} (tu hombre en la columna ${tc}): ${L.length} heridos, ${vis.length} a la vista, ${cand.filter(c => c.s === s && c.tc === tc).length} solos en su trozo (filas 0–2): ` + cand.filter(c => c.s === s && c.tc === tc).map(c => `${c.t.toFixed(1)}s ${c.id} ${c.lado} x${c.x.toFixed(2)} ${c.d.toFixed(1)}m`).join(' · '));
}

/* 2 · elegir: al menos 3 de cada lado, mezclando semillas; sin trozos que se pisen en la misma semilla */
const eleg = [], por = { izquierda: [], centro: [], derecha: [] };
for (const c of cand) por[c.lado].push(c);
const cabe = c => !eleg.some(e => e.s === c.s && e.tc === c.tc && Math.abs(e.t - c.t) < DURA + 0.2);
const reparto = { izquierda: 0, centro: 0, derecha: 0 };
for (let ronda = 0; eleg.length < NTROZOS && ronda < 40; ronda++) {
  let puso = false;
  for (const l of ['derecha', 'izquierda', 'centro']) { if (eleg.length >= NTROZOS) break;
    const usadas = eleg.map(e => e.s + '|' + e.tc), L = por[l].filter(cabe).sort((a, b) => usadas.filter(u => u === a.s + '|' + a.tc).length - usadas.filter(u => u === b.s + '|' + b.tc).length || Math.abs(a.d - 10) - Math.abs(b.d - 10));
    if (L.length) { eleg.push(L[0]); reparto[l]++; puso = true; } }
  if (!puso) break;
}
console.log('elegidos:', JSON.stringify(reparto));
if (BUSCA) { await br.close(); srv.kill(); process.exit(0); }

/* 3 · grabar (en orden de semilla y de tiempo: una página por semilla) y barajar el orden de los trozos (fijo) */
mkdirSync(SAL, { recursive: true });
const orden = eleg.map((e, i) => ({ e, k: Math.sin(i * 12.9898 + 4.1) * 43758.5453 % 1 })).sort((a, b) => a.k - b.k).map(x => x.e);
orden.forEach((e, i) => { e.n = i + 1; });
const lineas = [];
for (const sc of [...new Set(orden.map(e => e.s + '|' + e.tc))].sort()) {
  const [s, tc] = sc.split('|').map(Number), pg = await nueva(s, tc); await pg.evaluate(() => window.__muro.pintar(false));
  for (const e of orden.filter(x => x.s === s && x.tc === tc).sort((a, b) => a.t - b.t)) {
    /* hasta el cuadro t0 por el reloj del motor (B.t), no por el de la escena: el parón de los golpes cercanos frena B.t y el trozo llegaba tarde */
    const t0 = e.t - ANTES; await pg.evaluate(t0 => { const M = window.__muro; while (M.V.B.t < t0 - 1e-6 && M.V.fase !== 'fin') M.corre(1); }, t0); await pg.evaluate(() => window.__muro.pintar(true));
    const dir = mkdtempSync(tmpdir() + '/trozo-'); let enGolpe = null;
    for (let i = 0; i < DURA * FPS; i++) {
      const r = await pg.evaluate(id => { const M = window.__muro; M.cuadro(1 / 30); const h = M.V.B.porId(id); return { t: M.V.B.t, ...M.donde(h) }; }, e.id);
      if (enGolpe == null && await pg.evaluate(([id, t]) => window.__muro.heridos.some(x => x.id === id && Math.abs(x.t - t) < 0.05), [e.id, e.t])) enGolpe = { ...r, i };   /* el mismo herido en el mismo instante */
      writeFileSync(dir + '/c' + String(i).padStart(4, '0') + '.jpg', await pg.screenshot({ type: 'jpeg', quality: 92 }));
    }
    await pg.evaluate(() => window.__muro.pintar(false));
    const sal = SAL + 'trozo-' + String(e.n).padStart(2, '0') + '.mp4';
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', dir + '/c%04d.jpg', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', '-an', sal]);
    rmSync(dir, { recursive: true, force: true });
    if (!enGolpe) console.log(`  ✘ trozo ${e.n}: el golpe a ${e.id} no se repitió al grabar`);
    const g = enGolpe || e;
    e.linea = `trozo-${String(e.n).padStart(2, '0')}.mp4: ${lado(g.x)} (x en pantalla ${g.x.toFixed(2)}; herido ${e.id}, ${e.bando === 'b' ? 'de Argos' : 'de los tuyos'}, fila ${e.fila}, columna ${e.col}, a ${g.d.toFixed(1)} m de la cámara; semilla ${e.s}${e.tc !== 7 ? ', tu hombre en la columna ' + e.tc + ' (?tucol=' + e.tc + ')' : ''}; golpe a los ${enGolpe ? (enGolpe.i / FPS + 1 / FPS).toFixed(2) + ' s del trozo' : '¿? (no se repitió)'})`;
    console.log(e.linea);
  }
  await pg.close();
}
for (const e of orden) lineas.push(e.linea);
writeFileSync(CLAVE, `VIVA-4 · CA12 · clave de los trozos de ${SAL.replace(RAIZ, '')} (no enseñar al examinador).
Batalla ?batalla=1&semilla=N&bot=sensato (y ?tucol=N si tu hombre va en otra columna que la 7), vista del hombro, 844×390 a 1×, sin sonido. Cada trozo: 2 s; el herido recibe el golpe hacia los 0,6 s.
Solo heridos de las tres primeras filas, sin otro herido a la vista en el mismo trozo. Lado por la x en pantalla (−1 izquierda, 1 derecha; |x| ≤ 0,33 centro).
${lineas.join('\n')}
`);
await br.close(); srv.kill();
console.log(errores ? `${errores} errores de consola` : 'sin errores de consola');
process.exit(errores ? 1 : 0);
