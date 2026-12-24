/* AQVILA · la escena de examen (usuario, 22/12: «Sí, primero la lucha»): un manípulo contra otro, 20 s, de lado y a la altura del pecho.
   Graba el juego de verdad fotograma a fotograma, con el reloj del juego parado entre uno y otro: el vídeo sale fluido y a velocidad
   normal aunque la máquina no tenga tarjeta gráfica. Con --medir no dibuja: solo cuenta lo que se ve (sin rival, muertes con golpe...).
   Uso: node gobierno/graba-lucha.mjs salida.mp4 [--seg 20] [--fps 30] [--ancho 1280] [--alto 720] [--desde 6] [--semilla 3]
          [--propios hastati] [--ajenos hoplitas] [--n 120] [--dist 9] [--altura 1.6] [--fotos 0,2.5,5 (solo esos segundos, en .jpg)] [--medir]
          Cámara: [--giro -.35 (menos = más por el lado de los de enfrente)] [--fov 42] [--px 0] [--pz 0]; [--trozo 0-149] graba solo esos fotogramas, para repartir. */
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARGS_GL } from './navegador-gl.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..'), A = process.argv.slice(2), SALIDA = A[0] && !A[0].startsWith('--') ? A[0] : null;
const op = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : typeof d === 'number' ? +A[i + 1] : A[i + 1]; }, MEDIR = A.includes('--medir');
const SEG = op('seg', 20), FPS = op('fps', 30), ANCHO = op('ancho', 1280), ALTO = op('alto', 720), DESDE = op('desde', 6), SEM = op('semilla', 3), N = op('n', 120);
const PROPIOS = op('propios', 'hastati'), AJENOS = op('ajenos', 'hoplitas'), DIST = op('dist', 9), ALTURA = op('altura', 1.6), GIRO = op('giro', 0.32), PX = op('px', 0), PZ = op('pz', 0), FOV = op('fov', 32), FOTOS = op('fotos', '') ? op('fotos', '').split(',').map(Number) : null;
const DESLIZA = op('desliza', '') ? op('desliza', '').split(',').map(Number) : null;   /* con --fija: x,z,rumbo a los que se desliza la cámara, y entre qué segundos; si se añade otro x,z, va en curva, tirando hacia ese punto */
const FIJA = op('fija', '') ? op('fija', '').split(',').map(Number) : null, MIRA = op('mira', 0.75);   /* cámara quieta: x,z,rumbo (radianes; 0 mira hacia +x), y cuánto baja la mirada a 4,5 m */
const [DE, HASTA] = (op('trozo', '0-99999')).split('-').map(Number);   /* solo esos fotogramas: para grabar en varios procesos a la vez y unirlos */
const PUERTO = 8830 + Math.floor(Math.random() * 900);
const srv = spawn(process.execPath, [join(RAIZ, 'gobierno', 'servidor.mjs'), String(PUERTO)], { cwd: RAIZ, stdio: 'ignore' });
const br = await chromium.launch({ args: ARGS_GL && ARGS_GL.length ? ARGS_GL : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let mal = 0;
try {
  await new Promise(r => setTimeout(r, 1000));
  const p = await br.newPage({ viewport: { width: ANCHO, height: ALTO }, deviceScaleFactor: 1, serviceWorkers: 'block' });
  p.setDefaultTimeout(400000); p.on('pageerror', e => { mal++; console.error('excepción:', e.message.slice(0, 300)); });
  /* azar repetible, y el bucle del juego se para en cuanto está listo: desde ahí manda este archivo */
  await p.addInitScript(s => { let x = s >>> 0; Math.random = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; };
    const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => window.__mn && window.__mn.lista ? 0 : raf(t => { if (!(window.__mn && window.__mn.lista)) cb(t); }); }, SEM * 7919);
  await p.goto(`http://127.0.0.1:${PUERTO}/`); await p.waitForFunction(() => window.UIMando && window.UIMando.abrir);
  await p.evaluate(o => { window.UIMando.abrir({ semilla: o.SEM, campo: 'llano', manipulos: [{ lado: 0, tropa: o.PROPIOS, n: o.N, x: 0, y: -22, a: Math.PI / 2, mando: 'jugador' }, { lado: 1, tropa: o.AJENOS, n: o.N, x: 0, y: 22, a: -Math.PI / 2, mando: 'jugador' }] }, () => {}); }, { SEM, PROPIOS, AJENOS, N });
  await p.waitForFunction(() => window.__mn && window.__mn.lista, null, { polling: 200 });
  const info = await p.evaluate(({ DIST, ALTURA, DESDE, GIRO, PX, PZ, FOV, FIJA, MIRA, DESLIZA }) => {
    const m = window.__mn, R = m.render(), pinta = R.render.bind(R), dibuja = (e, c) => { if (FIJA) e.traverse(o => { if (o.name === 'estandarte') o.visible = false; }); pinta(e, c); };   /* de cerca, el estandarte (que se agranda para verse de lejos) tapa a los hombres */
    window.__R = R; window.__dibuja = dibuja; R.render = () => {};
    for (const id of ['mn-hud', 'mn-capa']) { const e = document.getElementById(id); if (e) e.style.display = 'none'; }
    m.pausa(false); m.ordenar({ tipo: 'cargar', lado: 0, ids: [0], objetivo: 1 }); m.Sim.ordenar(m.S, { tipo: 'cargar', lado: 1, ids: [1], objetivo: 0 });
    let k = 0; while (!(m.S.cont && m.S.cont[0] && m.S.cont[0].length) && k++ < 1200) m.cuadro(0.05);
    { let q = performance.now(); performance.now = () => q; window.__reloj = dt => { q += dt * 1000; }; }   /* capas y banderas, con el reloj del vídeo */
    const t0 = m.S.t; for (let i = 0; i < DESDE * 30; i++) m.cuadro(1 / 30);
    const ini = m.S.t; m.camara({ d: 14 });
    /* la cámara, en la punta de la línea de choque, mirando a lo largo de ella: cada pareja se ve de perfil y las demás detrás, en fila */
    m.plano = (c, t) => { if (FIJA) { const s0 = DESLIZA ? Math.min(1, Math.max(0, (t - ini - DESLIZA[3]) / (DESLIZA[4] - DESLIZA[3]))) : 0, s = s0 * s0 * (3 - 2 * s0), [x, z, g] = FIJA.map((v, i) => !s ? v : i < 2 && DESLIZA.length > 6 ? (1 - s) * (1 - s) * v + 2 * s * (1 - s) * DESLIZA[5 + i] + s * s * DESLIZA[i] : v + (DESLIZA[i] - v) * s); c.fov = FOV; c.near = 0.3; c.updateProjectionMatrix(); c.position.set(x + 0.05 * Math.sin(t * 0.4), ALTURA, z + 0.05 * Math.sin(t * 0.3)); c.lookAt(x + 4.5 * Math.cos(g), ALTURA - MIRA, z + 4.5 * Math.sin(g)); c.updateMatrixWorld(); return; } const F = m.figs().filter(f => f.est === 0 && f.lucha && f.du && f.du.rival && !f.du.seg); if (!F.length) return; let z = 0, x = -1e9; for (const f of F) { z += (f.z + (f.oz || 0)) / F.length; x = Math.max(x, f.x + (f.ox || 0)); }
      const P = window.__pl || (window.__pl = { x, z }); P.z += (z - P.z) * 0.015; P.x += (x - P.x) * 0.01;
      const g = GIRO + 0.03 * Math.sin(t * 0.25); c.fov = FOV; c.near = 0.3; c.updateProjectionMatrix();
      c.position.set(P.x + PX + Math.cos(g) * DIST, ALTURA, P.z + PZ + Math.sin(g) * DIST); c.lookAt(P.x + PX - 3, ALTURA * 0.66, P.z + PZ); c.updateMatrixWorld(); };
    return { choque: t0, t: m.S.t, figuras: m.figs().length, n: m.S.man.map(u => u.n) };
  }, { DIST, ALTURA, DESDE, GIRO, PX, PZ, FOV, FIJA, MIRA, DESLIZA });
  console.log('escena', JSON.stringify(info));
  if (MEDIR) console.log(JSON.stringify(await p.evaluate(({ SEG, FPS }) => {   /* se cuenta mirando a las figuras desde fuera, no lo que dice la lucha de sí misma */
      const m = window.__mn, figs = m.figs(), dt = 1 / FPS, P = f => [f.x + (f.ox || 0) + (f.fx || 0), f.z + (f.oz || 0) + (f.fz || 0)], dis = (a, b) => { const p = P(a), q = P(b); return Math.hypot(p[0] - q[0], p[1] - q[1]); };
      const antes = new Map(), R = { hombreSeg: 0, sinRival: 0, sinRivalCerca: 0, muertes: 0, conGolpe: 0, saltos: 0, resbala: 0, ataques: 0, minDist: 9 }, por = {}, dists = [];
      for (const f of figs) antes.set(f.idx, { est: f.est, p: P(f), st: '' });
      const V = { t: [], caen: [] };
      for (let i = 0; i < SEG * FPS; i++) { m.cuadro(dt); if (i % 3 === 0) V.t.push(figs.filter(f => f.est < 2).map(f => [f.idx, f.lado, +P(f)[0].toFixed(2), +P(f)[1].toFixed(2), f.est, f.fila])); if (m.S.man.some(u => u.estado === 'roto' || u.estado === 'huye')) { R.rompe = +(i * dt).toFixed(1); break; }   /* lo que pasa al huir no es la lucha */
        for (const f of figs) { const a = antes.get(f.idx), p = P(f), st = f.du ? f.du.st : '';
          if (f.est === 0) { const v = Math.hypot(p[0] - a.p[0], p[1] - a.p[1]) / dt; if (v > 5) R.saltos++;
            if (f.lucha && f.fila === 0) { R.hombreSeg += dt; const g = f.du && f.du.rival; if (!g || g.est !== 0) { R.sinRival += dt; if (!figs.some(h => h.est === 0 && h.lado !== f.lado && dis(f, h) < (f.key === 'falange' || h.key === 'falange' ? 7 : 4))) R.sinRivalCerca += dt; } else dists.push(dis(f, g)); if (v > 0.35 && st !== 'guardia') R.resbala += dt; if (st === 'arma' && a.st !== 'arma') R.ataques++; } }
          if (f.est === 1 && a.est === 0) { R.muertes++; V.caen.push([+(i * dt).toFixed(2), f.idx, f.golpeDe, f.cae]); const g = figs.find(h => h.est === 0 && h.lado !== f.lado && h.du && (h.du.rival === f || (h.du.at && h.du.at.g === f)) && ['golpe', 'recupera'].includes(h.du.st) && dis(f, h) - Math.max(0, h.lx || 0) < (h.key === 'falange' ? 7 : 3.6)); if (g) R.conGolpe++; por[f.cae || 'sin golpe'] = (por[f.cae || 'sin golpe'] || 0) + 1; }
          a.est = f.est; a.p = p; a.st = st; } }
      dists.sort((a, b) => a - b); const pc = (a, b) => +(100 * a / Math.max(1e-9, b)).toFixed(1);
      window.__vuelco = V; return { segundos: R.rompe || SEG, rompe: R.rompe,  primeraFila: +(R.hombreSeg / (R.rompe || SEG)).toFixed(1), 'sinRival_%': pc(R.sinRival, R.hombreSeg), 'sinNadieCerca_%': pc(R.sinRivalCerca, R.hombreSeg), muertes: R.muertes, 'conGolpe_%': pc(R.conGolpe, R.muertes), por, ataquesPorHombreMin: +(R.ataques / (R.hombreSeg / 60)).toFixed(1), saltos: R.saltos, 'resbala_%': pc(R.resbala, R.hombreSeg), distancia: [0.05, 0.5, 0.95].map(q => +(dists[Math.floor(dists.length * q)] || 0).toFixed(2)), quedan: m.S.man.map(u => [Math.round(u.n), u.estado]), golpes: m.golpes && m.golpes() };
    }, { SEG, FPS }), null, 1)), op('vuelco', '') && fs.writeFileSync(op('vuelco', ''), JSON.stringify(await p.evaluate(() => window.__vuelco)));   /* dónde está cada uno, para elegir el plano */
  else {
    await p.evaluate(() => { const R = window.__R; R.render = window.__dibuja; });
    const lista = FOTOS ? new Set(FOTOS.map(s => Math.round(s * FPS))) : null; let ff = null, t = Date.now();
    if (!FOTOS) ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', SALIDA], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < SEG * FPS + (FOTOS ? 1 : 0); i++) {
      if (i > HASTA) break; const foto = lista ? lista.has(i) : i >= DE;
      const d = await p.evaluate(({ foto, dt }) => { const m = window.__mn, R = window.__R, r = R.render; if (!foto) R.render = () => {}; window.__reloj(dt); m.cuadro(dt); R.render = r; return foto ? m.taller.lienzo().toDataURL('image/jpeg', 0.92) : null; }, { foto, dt: 1 / FPS });
      if (d) { const b = Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'); if (ff) { if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); } else fs.writeFileSync(SALIDA.replace(/\.\w+$/, '') + '-' + (i / FPS).toFixed(2) + '.jpg', b); }
      if (i === 10 || i % 150 === 149) console.log('fotograma', i, ((Date.now() - t) / (i + 1)).toFixed(0), 'ms cada uno');
    }
    if (ff) { ff.stdin.end(); await new Promise(r => ff.once('close', r)); }
  }
} catch (e) { mal++; console.error(e); } finally { await br.close(); srv.kill(); }
process.exit(mal ? 1 : 0);
