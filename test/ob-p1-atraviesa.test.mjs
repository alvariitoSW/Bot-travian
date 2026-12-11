/* AQVILA — OB-P1 · «Nada atraviesa nada» en el muro de hoplitas (gobierno/maquetas/muro/). Modelo: test/combate-atraviesa.test.mjs (BT1).
   node test/ob-p1-atraviesa.test.mjs                 → mide; código 1 si algo sube del techo o hay errores de consola
   node test/ob-p1-atraviesa.test.mjs --guarda-techo  → además baja el techo a lo medido (NUNCA lo sube)
   Cada momento (?momento=…) se abre a 844×390 congelado y se mide desde la vista del oficial y desde arriba con window.__muro.choques()
   (la medida de BT1, gobierno/maquetas/bloque/fisica.js medirChoques, sobre la geometría que SE PINTA: matrices, filas de huesos de la tabla
   del muro, triángulos del cuerpo, lanzas y escudos). Tipos: 'asta-companero', 'asta-caido', 'asta-rival' (lanzas), 'brazo', 'escudo',
   'caidos', 'caido-vivo'. TECHO por momento y tipo (suma de sus dos medidas) en test/ob-p1-atraviesa.techo.json: es deuda medida, no
   tolerancia, y SOLO PUEDE BAJAR. Un momento o tipo que no está en el techo vale 0. */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const RAIZ = fileURLToPath(new URL('../', import.meta.url)), PUERTO = 8518, BASE = `http://127.0.0.1:${PUERTO}/`;
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const TECHO_F = fileURLToPath(new URL('./ob-p1-atraviesa.techo.json', import.meta.url)), GUARDA = process.argv.includes('--guarda-techo');
const MOMENTOS = ['quieto', 'rojo', 'verde', 'choque', 'caidos', 'cede', 'huida'];
/* OB-P1v7: también el choque de 30 s seguido, congelado en cuatro segundos (choque, empuje, caídos, huida), con la cámara de cine y arriba */
const TOMAS = [...MOMENTOS.map(m => [m, 'momento=' + m + '&vista=oficial', ['oficial', 'arriba']]), ...[10, 14, 19, 27].map(t => ['c30-' + t, 'choque30=1&t=' + t, ['cine', 'arriba']])].filter(t => !process.env.SOLO || process.env.SOLO.split(',').includes(t[0]));
const HAY = existsSync(TECHO_F), techo = HAY ? JSON.parse(readFileSync(TECHO_F, 'utf8')) : {};
const srv = spawn(process.execPath, [fileURLToPath(new URL('../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const medido = {}; let errores = 0, mal = 0;
try {
  for (const [m, q, vistas] of TOMAS) {
    const pg = await br.newPage({ viewport: { width: 844, height: 390 } });
    pg.on('console', x => { if (x.type() === 'error') { errores++; console.log('  [consola]', m, x.text().slice(0, 200)); } });
    pg.on('pageerror', e => { errores++; console.log('  [error]', m, String(e).slice(0, 200)); });
    await pg.goto(BASE + 'gobierno/maquetas/muro/?' + q, { waitUntil: 'load' });
    await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 120000 });
    await pg.waitForTimeout(800);
    for (const v of vistas) {
      const R = await pg.evaluate(async v => { window.__muro.vista(v); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const R = await window.__muro.choques(); return { hombres: R.hombres, astas: R.astas, cuenta: R.cuenta, ej: R.choques.slice(0, 3) }; }, v);
      console.log(`${m} · ${v}: ${R.hombres} hombres pintados, ${R.astas} lanzas; choques ${JSON.stringify(R.cuenta)}`);
      for (const e of R.ej) console.log('     p. ej.', JSON.stringify(e));
      if (!(R.hombres > 0 && R.astas > 0)) { mal++; console.log(`MAL ${m} · ${v}: no se mide nada (${R.hombres} hombres, ${R.astas} lanzas)`); }
      for (const [k, n] of Object.entries(R.cuenta)) medido[m + ' · ' + k] = (medido[m + ' · ' + k] || 0) + n;
    }
    await pg.close();
  }
} finally { await br.close(); srv.kill(); }
const claves = new Set([...Object.keys(techo), ...Object.keys(medido)]);
for (const k of [...claves].sort()) {
  const v = medido[k] || 0, t = HAY ? techo[k] ?? 0 : v;
  if (v > t) { mal++; console.log(`SUBE ${k}: ${v} (techo ${t})`); } else if (v) console.log(`deuda ${k}: ${v} (techo ${t})`);
}
if (GUARDA) {
  const nuevo = {}; for (const k of [...claves].sort()) { const v = medido[k] || 0, t = HAY ? Math.min(techo[k] ?? 0, v) : v;   /* la primera vez, lo medido; luego, solo baja */ if (t > 0) nuevo[k] = t; }
  writeFileSync(TECHO_F, JSON.stringify(nuevo, null, 1) + '\n'); console.log('techo guardado (solo baja):', TECHO_F);
}
console.log(errores ? `${errores} errores de consola` : 'sin errores de consola');
console.log(mal || errores ? 'MAL' : 'BIEN');
process.exit(mal || errores ? 1 : 0);
