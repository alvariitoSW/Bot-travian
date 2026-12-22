/* Mide si la lucha de cerca es creíble (paso 1 del plan «Qué falla en la batalla», 22/12). Uso:
     node tools/mide-lucha.mjs [puerto=8770] [ruta=combate?mini=hoplitas] [segundos=20]   (con tools/servir-pc.mjs en marcha)
   Abre la escena, espera al choque y mira 20 s de batalla a 20 cuadros por segundo. Cuenta:
   - conGolpe: de cada 100 muertes en la lucha, cuántas llegan con el golpe del rival a la vista (meta 95)
   - sinRival: % del tiempo que un hombre de primera fila está sin nadie con quien luchar (meta < 5)
   - ola: cuánto se mece adelante y atrás el bloque trabado (cm de vaivén medio de la segunda fila)
   Basado en mide2.mjs del hilo «Analizar qué falla en la batalla». La semilla de Math.random es fija (SEM). */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [, , port = '8770', ruta = 'combate?mini=hoplitas', segs = '20'] = process.argv;
const ARGS = process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'];
const b = await chromium.launch({ args: ARGS });
const p = await b.newPage({ viewport: { width: 960, height: 540 }, serviceWorkers: 'block' });
p.setDefaultTimeout(400000); p.on('pageerror', e => console.log('ERR', e.message.slice(0, 300)));
await p.addInitScript(SEMI => { let x = SEMI; Math.random = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; };
  const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => window.__mn?.lista ? 0 : raf(t => window.__mn?.lista ? 0 : cb(t)); }, +(process.env.SEM || 7));
await p.goto(`http://127.0.0.1:${port}/${ruta}`);
await p.waitForFunction(() => window.__mn?.lista, null, { polling: 200 });
const r = await p.evaluate(async N => {
  const m = __mn; m.render().render = () => {};
  if (m.despliegue && m.despliegue()) m.alCombate(); m.pausa(false);
  const figs = m.figuras(), P = f => [f.px ?? f.x, f.pz ?? f.z], D = (a, c) => { const A = P(a), C = P(c); return Math.hypot(A[0] - C[0], A[1] - C[1]); };
  const M = []; m.alMorir((f, T) => { const g = f.du && f.du.rival, d = g && g.du;
    M.push({ lucha: !!f.lucha, fila: f.fila, rival: !!g, gol: !!(d && ((d.st === 'golpe' || d.st === 'empuje') || (d.st === 'recupera' && T - d.t0 < 0.3))), dr: g ? +D(f, g).toFixed(2) : null }); });
  let k = 0; while (!(m.S.cont || []).some(c => c && c.length) && k++ < 400) m.salta(1);
  const t0 = m.S.t; let lu = 0, sin = 0, golpes = 0; const prev = new Map(), y2 = new Map(), vai = []; const st0 = new Map();
  for (let i = 0; i < N; i++) { m.cuadro(0.05);
    for (const f of figs) if (f.est === 0) {
      if (f.lucha) { lu++; if (!(f.du && f.du.rival)) sin++; const s = f.du && f.du.st; if ((s === 'golpe' || s === 'empuje') && st0.get(f.idx) !== s) golpes++; st0.set(f.idx, s); }
      else if (f.apoya && f.fila === 1) { const a = y2.get(f.idx); const q = P(f); if (a) vai.push(Math.hypot(q[0] - a[0], q[1] - a[1])); y2.set(f.idx, q); }
    }
    if (m.S.fase === 'fin') break; }
  const L = M.filter(x => x.lucha), pc = (a, n) => n ? Math.round(100 * a / n) : null;
  return { seg: +(m.S.t - t0).toFixed(1), muertes: M.length, enLucha: L.length, conGolpe: pc(L.filter(x => x.gol).length, L.length), sinRivalAlMorir: pc(L.filter(x => !x.rival).length, L.length),
    sinRival: +(100 * sin / Math.max(1, lu)).toFixed(1), golpesPorHombreMin: +(golpes / Math.max(1, lu * 0.05 / 60)).toFixed(1),
    vaivenSegundaFila_cm_s: +(100 * vai.reduce((a, b) => a + b, 0) / Math.max(1, vai.length) / 0.05).toFixed(1), noLucha: M.length - L.length };
}, Math.round(+segs * 20));
console.log(JSON.stringify(r)); await b.close();
