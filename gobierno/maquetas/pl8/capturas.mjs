// PL8 · capturas de las maquetas. Uso: node gobierno/maquetas/pl8/capturas.mjs [A B C]
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'child_process';
const raiz = fileURLToPath(new URL('../../../', import.meta.url));
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), '8791'], { cwd: raiz, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 800));
const cuales = process.argv.slice(2).length ? process.argv.slice(2) : ['A', 'B', 'C'];
const b = await chromium.launch();
const errores = [];
for (const m of cuales) for (const p of ['mapa', 'asamblea', 'casa', 'resumen']) {
  const tum = m === 'A' && p === 'asamblea' ? [false, true] : [false];
  for (const t of tum) {
    const pg = await b.newPage({ viewport: t ? { width: 844, height: 390 } : { width: 390, height: 844 }, deviceScaleFactor: 1 });
    pg.on('pageerror', e => errores.push(m + p + ': ' + e.message));
    pg.on('console', e => e.type() === 'error' && errores.push(m + p + ': ' + e.text()));
    await pg.goto('http://localhost:8791/gobierno/maquetas/pl8/' + m + '.html?p=' + p);
    await pg.waitForTimeout(500);
    await pg.screenshot({ path: raiz + 'gobierno/capturas-tarea/PL8-' + m + '-' + p + (t ? '-tumbado' : '') + '.jpg', type: 'jpeg', quality: 80 });
    await pg.close();
  }
}
await b.close(); srv.kill();
console.log(errores.length ? errores.join('\n') : 'sin errores de consola');
