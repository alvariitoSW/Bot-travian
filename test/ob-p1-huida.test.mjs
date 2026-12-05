/* AQVILA — OB-P1v10e · CA17 y CA18 del muro de hoplitas (gobierno/specs/MURO.md): la huida de cine y el muro visto desde arriba.
   node test/ob-p1-huida.test.mjs              → mide; código 1 si no llega o hay errores de consola
   node test/ob-p1-huida.test.mjs --capturas   → además saca MUR-04-huida.jpg y MUR-05-arriba.jpg a 2× en gobierno/capturas-tarea/
   El choque de 30 s (?choque30=1&manual=1) se lleva cuadro a cuadro (window.__muro.cuadro) hasta su segundo, sin pintar, y se mide con B.
   CA17 · segundo 28, cine: ≥ 10 de tus hombres (azules, vivos) dentro del plano; ≥ 8 de Argos huyendo y moviéndose dentro del plano.
   CA18 · segundo 22, arriba: comba ≥ 2 m (frente de Argos: columna más adelantada contra la más retrasada); 0 hombres de un color
   dentro del bloque del otro; ≥ 3 caídos en pantalla. */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const RAIZ = new URL('../', import.meta.url).pathname, PUERTO = 8561, BASE = `http://127.0.0.1:${PUERTO}/`;
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const CAPTURAS = process.argv.includes('--capturas'), DIR = RAIZ + 'gobierno/capturas-tarea/';
const srv = spawn('python3', ['-m', 'http.server', String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errores = 0, mal = 0;
const bien = (ok, txt) => { console.log((ok ? 'bien ' : 'MAL  ') + txt); if (!ok) mal++; };

/* abre el choque, lo lleva sin pintar hasta el segundo s y deja la cámara asentada en la vista v */
async function lleva(s, v, escala) {
  const pg = await br.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: escala });
  pg.on('console', x => { if (x.type() === 'error') { errores++; console.log('  [consola]', x.text().slice(0, 200)); } });
  pg.on('pageerror', e => { errores++; console.log('  [error]', String(e).slice(0, 200)); });
  await pg.goto(BASE + 'gobierno/maquetas/muro/?choque30=1&manual=1' + (v === 'arriba' ? '&vista=arriba' : ''), { waitUntil: 'load' });
  await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 120000 });
  await pg.evaluate(([s, v]) => { const M = window.__muro; M.vista(v); M.pintar(false); let k = 0; while (M.B.t < s - 0.2 && k++ < 3000) M.cuadro(1 / 30); }, [s, v]);
  return pg;
}
/* los últimos 0,2 s: se apunta dónde estaba cada uno para saber quién se mueve; luego se pinta y se mide en pantalla */
const mide = (pg, s) => pg.evaluate(s => {
  const M = window.__muro, B = M.B, { THREE, camara, H } = M.g, antes = new Map(B.hombres.map(h => [h.id, [h.x, h.z]]));
  let k = 0; while (B.t < s && k++ < 300) M.cuadro(1 / 30);
  M.pintar(true); M.cuadro(0); M.cuadro(0); camara.updateMatrixWorld();
  const V = new THREE.Vector3(), enPlano = h => { V.set(h.x, H(h.x, h.z) + 1.0, h.z).project(camara); return Math.abs(V.x) < 0.97 && Math.abs(V.y) < 0.97 && V.z < 1; };
  const vivos = B.hombres.filter(h => h.vivo && !h.fuera);
  const azules = vivos.filter(h => h.bloque.id === 'a' && enPlano(h)).length;
  const corren = vivos.filter(h => h.bloque.id === 'b' && h.huye && enPlano(h) && Math.hypot(h.x - antes.get(h.id)[0], h.z - antes.get(h.id)[1]) > 0.1).length;
  /* comba: la z de la primera fila viva (no huida) de cada columna de Argos (mira hacia +z) */
  const fr = B.bloque('b').cols.map(c => c.ids.find(h => h && h.vivo && !h.huye && !h.fuera)).filter(Boolean).map(h => h.z);
  const comba = fr.length > 1 ? Math.max(...fr) - Math.min(...fr) : 0;
  /* mezcla: un hombre dentro de una columna del otro bloque (en su banda de x y entre su primera y su última fila) */
  const bandas = id => B.bloque(id).cols.map(c => c.ids.filter(h => h && h.vivo && !h.huye && !h.fuera)).filter(L => L.length > 1).map(L => { const xs = L.map(h => h.x), zs = L.map(h => h.z); return { x: xs.reduce((a, b) => a + b) / xs.length, z0: Math.min(...zs), z1: Math.max(...zs) }; });
  const ba = bandas('a'), bb = bandas('b'), paso = ba.length > 1 ? Math.abs(ba[1].x - ba[0].x) : 1;
  const dentro = (h, L) => L.some(c => Math.abs(h.x - c.x) < paso * 0.35 && h.z > c.z0 + 0.1 && h.z < c.z1 - 0.1);
  const mezcla = vivos.filter(h => !h.huye && dentro(h, h.bloque.id === 'a' ? bb : ba)).length;
  const caidos = M.caidos().filter(c => c.enPantalla).length;
  const p = camara.position, d = new THREE.Vector3(); camara.getWorldDirection(d);
  return { t: +B.t.toFixed(2), azules, corren, huyen: vivos.filter(h => h.bloque.id === 'b' && h.huye).length, comba: +comba.toFixed(2), mezcla, caidos,
    cam: [p.x, p.y, p.z].map(x => +x.toFixed(1)), picado: +(Math.asin(-d.y) * 180 / Math.PI).toFixed(0) };
}, s);

try {
  if (CAPTURAS) mkdirSync(DIR, { recursive: true });
  for (const [s, v, ca, foto] of [[28, 'cine', 'CA17', 'MUR-04-huida.jpg'], [22, 'arriba', 'CA18', 'MUR-05-arriba.jpg']]) {
    const pg = await lleva(s, v, CAPTURAS ? 2 : 1), R = await mide(pg, s);
    console.log(`${ca} · segundo ${R.t}, ${v}: ${JSON.stringify(R)}`);
    if (ca === 'CA17') {
      bien(R.azules >= 10, `CA17 tus hombres en el plano: ${R.azules} (≥ 10)`);
      bien(R.corren >= 8, `CA17 de Argos corriendo en el plano: ${R.corren} (≥ 8; huyen ${R.huyen})`);
      bien(R.picado <= 50, `CA17 no es cenital: la cámara mira ${R.picado}° hacia abajo (≤ 50°)`);
    } else {
      bien(R.comba >= 2, `CA18 comba de Argos: ${R.comba} m (≥ 2)`);
      bien(R.mezcla === 0, `CA18 hombres dentro del bloque del otro: ${R.mezcla} (0)`);
      bien(R.caidos >= 3, `CA18 caídos en pantalla: ${R.caidos} (≥ 3)`);
    }
    if (CAPTURAS) { await pg.screenshot({ path: DIR + foto, type: 'jpeg', quality: 88 }); console.log('   captura', DIR + foto); }
    await pg.close();
  }
} finally { await br.close(); srv.kill(); }
console.log(errores ? `${errores} errores de consola` : 'sin errores de consola');
console.log(mal || errores ? 'MAL' : 'BIEN');
process.exit(mal || errores ? 1 : 0);
