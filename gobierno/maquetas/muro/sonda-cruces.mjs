// AQVILA OB-P1v8b · sonda de cruces: por cada cruce, qué hace cada hombre (clip, fase), cuánto se apartó al pintarse (sh) y dónde caen regatón y punta. uso: node sonda-cruces.mjs "momento=cede&vista=oficial" "choque30=1&t=19"
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), P = 8519, BASE = `http://127.0.0.1:${P}/`;
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(P), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const qs = process.argv.slice(2);
await Promise.all(qs.map(async q => {
  const pg = await br.newPage({ viewport: { width: 844, height: 390 } });
  pg.on('pageerror', e => console.log('[error]', String(e).slice(0, 200)));
  await pg.goto(BASE + 'gobierno/maquetas/muro/?' + q, { waitUntil: 'load' });
  await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 180000 });
  await pg.waitForTimeout(800);
  const out = await pg.evaluate(async () => {
    const lines = []; const B = window.__muro.B || null;
    for (const v of (window.__SV||['arriba'])) { window.__muro.vista(v); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const R = await window.__muro.choques(); const HO = window.__muro.HO;
      const qe = t => { const m = /fila (\d+) col (\d+) (\w)@(-?[\d.]+),(-?[\d.]+)/.exec(t || ''); return m ? { fila: +m[1], col: +m[2], bando: m[3], x: +m[4], z: +m[5], caido: /caído/.test(t) } : null; };
      const hs = window.__muro.hombres ? window.__muro.hombres() : null;
      for (const c of R.choques) {
        const d = qe(c.de), e = qe(c.en); let s = v + ' ' + JSON.stringify(c);
        const busca = p => p && window.__muro.B.hombres?.find(x => !x.fuera && x.bando === p.bando && x.col === p.col && p.caido === !x.vivo && (p.caido || x.fila === p.fila));
        const hd = busca(d), he = busca(e);
        const k = h => h ? (HO.vis.get(h.id) || {}).k + (h.vivo ? '' : '†') + ' d=' + h.d?.fase + ' huye=' + !!h.huye + ' yaw=' + (h.yaw - h.bloque.yaw).toFixed(2) : '?';
        if (hd && hd.vivo && c.arma) { const lz = HO.lanzaDe(hd); if (lz && e) s += `\n   regaton→en ${Math.hypot(lz.regaton[0]-e.x, lz.regaton[2]-e.z).toFixed(2)} (y ${lz.regaton[1].toFixed(2)}) punta→en ${Math.hypot(lz.punta[0]-e.x, lz.punta[2]-e.z).toFixed(2)} (y ${lz.punta[1].toFixed(2)})`; }
        s += `\n   de: ${k(hd)} sh=${hd && HO.vis.get(hd.id).sx?.toFixed(2)},${hd && HO.vis.get(hd.id).sz?.toFixed(2)} base=${hd&&hd.x.toFixed(2)},${hd&&hd.z.toFixed(2)} | en: ${k(he)} sh=${he && HO.vis.get(he.id).sx?.toFixed(2)},${he && HO.vis.get(he.id).sz?.toFixed(2)} base=${he&&he.x.toFixed(2)},${he&&he.z.toFixed(2)}`; lines.push(s); }
    } return lines; });
  console.log('=== ' + q + '\n' + out.join('\n'));
  await pg.close();
}));
await br.close(); srv.kill();
