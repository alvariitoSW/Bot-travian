/* AQVILA · OB-P1v10b · La luz del choque, medida (no a ojo). node gobierno/maquetas/muro/mide-luz.mjs --sal=<carpeta> [--2x] [--solo=c3,c9,...]
   CA6  banda: solo el objetivo y el rótulo del guion; 0 textos de estado; cada rótulo cabe en su caja (390×844 y 844×390).
   CA7  choque s 3 y 9 en horizontal (cine): el sol dentro del encuadre, del lado de Argos y por encima de su muro, a ≤ 15°; cielo del lado de
        Argos ≥ 1,3× más claro que el del otro lado; ≥ 50 % de los cascos de la 1.ª fila de Argos con borde iluminado.
   CA9  s 13 y 19: el polvo no tapa la 1.ª fila (≥ 70 % visible) ni a los caídos (100 %): se pinta con y sin polvo y se comparan los píxeles.
   CA10 duelo (?momento=rojo&vivo=1&manual=1): palanca a la izquierda, ≤ 3 botones a la derecha, nada visible en el tercio central.
   CA23 (VIVA-5) b23: ?batalla=1&semilla=1, 0,5–1 s tras el primer contacto, de hombro y de arriba: polvo a la vista en ≥ 80 % del frente
        trabado y la línea de contacto visible en ≥ 70 % de su largo (con y sin polvo, misma vara que CA9). Capturas VIVA-04-choque(-arriba).
   Deja capturas en --sal: MUR-01-muros (s 9), MUR-02-contacto (s 13), MUR-02-contacto-v (s 13 vertical), MUR-03-caidos (s 19) y otras. */
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
const RAIZ = fileURLToPath(new URL('../../../', import.meta.url)), PUERTO = 8523, BASE = `http://127.0.0.1:${PUERTO}/`;
const { chromium } = createRequire(RAIZ + 'x.js')('playwright');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const SAL = arg('sal', '/tmp/mide-luz/').replace(/\/?$/, '/'), DPR = process.argv.includes('--2x') ? 2 : 1, SOLO = arg('solo', '');
mkdirSync(SAL, { recursive: true });
/* [nombre, segundo, ancho, alto, medidas, captura] */
const TOMAS = [['c3', 3, 844, 390, 'ca6 ca7', 'MUR-00-avanzan'], ['c9', 9, 844, 390, 'ca6 ca7', 'MUR-01-muros'], ['c9v', 9, 390, 844, 'ca6', 'MUR-01-muros-v'],
  ['c13', 13, 844, 390, 'ca7 ca9', 'MUR-02-contacto'], ['c13v', 13, 390, 844, 'ca6 ca7 ca9', 'MUR-02-contacto-v'], ['c19', 19, 844, 390, 'ca7 ca9', 'MUR-03-caidos'], ['c25', 25, 844, 390, 'ca7', 'MUR-03b-cede'],
  ['c19v', 19, 390, 844, 'ca9', 'MUR-03-caidos-v'], ['dh', -1, 844, 390, 'ca6 ca10', 'MUR-04-duelo'], ['dv', -1, 390, 844, 'ca6 ca10', 'MUR-04-duelo-v'],
  ['b23', -2, 844, 390, 'ca23', 'VIVA-04-choque']]
  .filter(x => !SOLO || SOLO.split(',').includes(x[0]));

/* lo que corre dentro de la página: pinta y lee el lienzo en la misma tarea (sin preserveDrawingBuffer) */
function enPagina(que) {
  const M = window.__muro, { THREE, escena, camara, renderer, SOL, cielo, halo, raya, H } = M.g, B = M.g.B(), PO = M.g.PO();
  const gl = renderer.getContext(), W = gl.drawingBufferWidth, Hh = gl.drawingBufferHeight;
  const lee = () => { M.g.pinta(); const px = new Uint8Array(W * Hh * 4); gl.readPixels(0, 0, W, Hh, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
  const at = (px, x, y) => { const i = ((Hh - 1 - y) * W + x) * 4; return [px[i], px[i + 1], px[i + 2]]; };   /* y desde arriba */
  const lum = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const pro = v => { const p = v.clone().project(camara); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * Hh, z: p.z, dentro: Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1 && p.z < 1 }; };
  const r = {};
  const A = lee();
  /* la máscara del cielo: el cielo en magenta puro */
  const matC = cielo.material, mag = new THREE.MeshBasicMaterial({ color: 0xff00ff, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false });
  cielo.material = mag; halo.visible = false; const Mk = lee(); cielo.material = matC; halo.visible = true;
  const esCielo = (x, y) => { const c = at(Mk, x, y); return c[0] > 235 && c[1] < 30 && c[2] > 235; };
  const ba = B.bloque('a'), bb = B.bloque('b'), cen = b => pro(new THREE.Vector3(b.x, H(b.x, b.z) + 1.7, b.z));
  if (que.includes('ca7')) {
    const s = pro(camara.position.clone().addScaledVector(SOL, 1000)), pa = cen(ba), pb = cen(bb);
    const ladoB = Math.sign(pb.x - pa.x) || 1;
    r.sol = { x: Math.round(s.x), y: Math.round(s.y), dentro: s.dentro, alturaGrados: +(Math.asin(SOL.y) * 180 / Math.PI).toFixed(1), ladoArgos: Math.sign(s.x - pa.x) === ladoB, encimaArgos: s.y < pb.y, argos: [Math.round(pb.x), Math.round(pb.y)], tuyo: [Math.round(pa.x), Math.round(pa.y)] };
    let sB = 0, nB = 0, sO = 0, nO = 0; const mx = W / 2;
    for (let y = 0; y < Hh; y += 2) for (let x = 0; x < W; x += 2) if (esCielo(x, y)) { const l = lum(at(A, x, y)); if ((x - mx) * ladoB > 0) { sB += l; nB++; } else { sO += l; nO++; } }
    r.cielo = { ladoArgos: nB ? +(sB / nB).toFixed(1) : null, otroLado: nO ? +(sO / nO).toFixed(1) : null, razon: nB && nO ? +((sB / nB) / (sO / nO)).toFixed(2) : null, pixeles: [nB, nO] };
    /* los cascos de la 1.ª fila de Argos: alrededor de la cabeza proyectada, píxeles que no son cielo y están encendidos */
    const cascos = []; const R1 = Math.max(3, Math.round(0.24 / Math.tan(camara.fov * Math.PI / 360) * Hh / 2 / 9));
    for (const c of bb.cols) { const h = c.ids[0]; if (!h || !h.vivo) continue; const y0 = H(h.x, h.z), p = pro(new THREE.Vector3(h.x, y0 + 1.68, h.z)); if (!p.dentro) continue;
      const d = camara.position.distanceTo(new THREE.Vector3(h.x, y0 + 1.68, h.z)), rr = Math.max(3, Math.round(0.26 / d / Math.tan(camara.fov * Math.PI / 360) * Hh / 2));
      let n = 0, claro = 0, max = 0; for (let y = Math.round(p.y - rr); y <= p.y + rr; y++) for (let x = Math.round(p.x - rr); x <= p.x + rr; x++) { if (x < 0 || y < 0 || x >= W || y >= Hh || esCielo(x, y)) continue; const l = lum(at(A, x, y)); n++; max = Math.max(max, l); if (l >= 175) claro++; }
      cascos.push({ id: h.id, n, claro, max: Math.round(max), lit: claro >= 3 }); }
    r.cascos = { n: cascos.length, encendidos: cascos.filter(c => c.lit).length, pct: cascos.length ? Math.round(100 * cascos.filter(c => c.lit).length / cascos.length) : 0, detalle: cascos.map(c => c.max).join(',') };
    void R1;
    /* el sol no es una mancha blanca: radio equivalente de los píxeles quemados (L ≥ 250) a ≤ 150 px del sol; y el primer plano izquierdo sin quemar */
    let nb = 0; for (let y = Math.max(0, Math.round(s.y - 150)); y < Math.min(Hh, s.y + 150); y++) for (let x = Math.max(0, Math.round(s.x - 150)); x < Math.min(W, s.x + 150); x++) if (Math.hypot(x - s.x, y - s.y) <= 150 && lum(at(A, x, y)) >= 250) nb++;
    let nq = 0, nt = 0; for (let y = Math.round(Hh / 2); y < Hh; y++) for (let x = 0; x < W / 2; x++) { nt++; if (lum(at(A, x, y)) >= 250) nq++; }
    r.quemado = { radioSol: +(Math.sqrt(nb / Math.PI) / (W / 844)).toFixed(1), primerPlano: +(100 * nq / nt).toFixed(2) };
  }
  if (que.includes('ca9')) {
    PO.malla.visible = false; const vel = raya.userData.velo, vv = vel.visible; vel.visible = false; const S = lee(); PO.malla.visible = true; vel.visible = vv;
    const tapa = (v) => { const p = pro(v); if (!p.dentro) return null; let d = 0, n = 0; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const X = Math.round(p.x) + x, Y = Math.round(p.y) + y; if (X < 0 || Y < 0 || X >= W || Y >= Hh) continue; const a = at(A, X, Y), b = at(S, X, Y); d += (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2])) / 3; n++; } return n ? d / n > 18 : null; };
    const fila = []; for (const b of [ba, bb]) for (const c of b.cols) { const h = c.ids[0]; if (h && h.vivo) fila.push(tapa(new THREE.Vector3(h.x, H(h.x, h.z) + 1.25, h.z))); }
    const caidos = []; for (const h of B.hombres) if (!h.vivo && h.muerto && !h.fuera) { const m = h.muerto, ap = m.ap || { x: 0, z: 0 }, x = m.x + ap.x, z = m.z + ap.z; caidos.push(tapa(new THREE.Vector3(x, H(x, z) + 0.2, z))); }
    const pc = a => { const v = a.filter(x => x !== null); return { n: v.length, visibles: v.filter(x => !x).length, pct: v.length ? Math.round(100 * v.filter(x => !x).length / v.length) : 100 }; };
    r.polvo = { fila: pc(fila), caidos: pc(caidos), motas: PO.malla.count };
  }
  return r;
}
/* CA23 (VIVA-5): el golpe de polvo del choque, por tramos del frente trabado. Cada columna en contacto da un tramo del frente. Polvo a la vista: en la caja de su tramo (de 0 a 0,9 m de alto) ≥ 4 % de los píxeles cambian ≥ 8 niveles al
   quitar el polvo. La línea se ve: en los dos hombres de 1.ª fila que se tocan, a 1,1 y 1,4 m (escudos y torsos), el polvo no cambia los píxeles más de 18 (vara de CA9) */
function mideCA23() {
  const M = window.__muro, { THREE, camara, renderer, raya, H } = M.g, B = M.g.B(), PO = M.g.PO();
  const gl = renderer.getContext(), W = gl.drawingBufferWidth, Hh = gl.drawingBufferHeight;
  const lee = () => { M.g.pinta(); const px = new Uint8Array(W * Hh * 4); gl.readPixels(0, 0, W, Hh, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
  const at = (px, x, y) => { const i = ((Hh - 1 - y) * W + x) * 4; return [px[i], px[i + 1], px[i + 2]]; };
  const pro = v => { const p = v.clone().project(camara); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * Hh, dentro: Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1 && p.z < 1 }; };
  const vel = raya.userData.velo, vv = vel ? vel.visible : false;
  const A = lee(); PO.malla.visible = false; if (vel) vel.visible = false; const S = lee(); PO.malla.visible = true; if (vel) vel.visible = vv; M.g.pinta();
  const df = (X, Y) => { const a = at(A, X, Y), b = at(S, X, Y); return (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2])) / 3; };
  const tapa = v => { const p = pro(v); if (!p.dentro) return null; let d = 0, n = 0; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const X = Math.round(p.x) + x, Y = Math.round(p.y) + y; if (X < 0 || Y < 0 || X >= W || Y >= Hh) continue; d += df(X, Y); n++; } return n ? d / n > 18 : null; };
  const ba = B.bloque('a'), bb = B.bloque('b'), tramos = [], linea = [];
  for (const c of ba.cols) { const h = c.ids[0]; if (!c.nEmp || !h || !h.vivo) continue; const fx = Math.sin(ba.yaw), fz = -Math.cos(ba.yaw), lx = -fz, lz = fx, x0 = h.x + fx * 0.75, z0 = h.z + fz * 0.75;
    /* la caja del tramo: el ancho de la columna (±0,5 m) y de 0 a 0,9 m de alto, proyectada */
    const es = []; for (const u of [-0.5, 0.5]) for (const yy of [0, 0.9]) { const x = x0 + lx * u, z = z0 + lz * u; es.push(pro(new THREE.Vector3(x, H(x, z) + yy, z))); }
    if (!es.some(e => e.dentro)) continue;
    const x1 = Math.max(0, Math.round(Math.min(...es.map(e => e.x)))), x2 = Math.min(W - 1, Math.round(Math.max(...es.map(e => e.x)))), y1 = Math.max(0, Math.round(Math.min(...es.map(e => e.y)))), y2 = Math.min(Hh - 1, Math.round(Math.max(...es.map(e => e.y))));
    let n = 0, m = 0; for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) { n++; if (df(x, y) >= 8) m++; }
    tramos.push(n ? m / n : 0);
    /* la línea de contacto son las dos 1.ª filas que se tocan: el de esta columna y el de Argos que tiene delante, a 1,1 y 1,4 m */
    let r = null, dr = 9; for (const q of bb.cols) { const k = q.ids[0]; if (!k || !k.vivo) continue; const d = Math.hypot(k.x - h.x, k.z - h.z); if (d < dr) { dr = d; r = k; } }
    for (const k of r ? [h, r] : [h]) for (const yy of [1.1, 1.4]) linea.push(tapa(new THREE.Vector3(k.x, H(k.x, k.z) + yy, k.z)));
  }
  const lv = linea.filter(x => x !== null);
  return { tPrimer: PO.tPrimer, t: B.t, motas: PO.malla.count, llamadas: renderer.info.render.calls,
    frente: { n: tramos.length, conPolvo: tramos.filter(f => f >= 0.04).length, pct: tramos.length ? Math.round(100 * tramos.filter(f => f >= 0.04).length / tramos.length) : 0, detalle: tramos.map(f => Math.round(f * 100)).join(',') },
    linea: { n: lv.length, pct: lv.length ? Math.round(100 * lv.filter(x => !x).length / lv.length) : 0 } };
}
/* la batalla sin guion hasta 0,5–1 s tras el primer contacto (sin pintar), y las dos medidas: de hombro y de arriba */
async function tomaB23(pg, cap) {
  /* la marcha: con la 1.ª fila de Argos andando (> 0,5 m/s) a unos 10 m, una captura del polvo de los pies */
  const tm = await pg.evaluate(() => { const M = window.__muro, B = M.g.B(); M.pintar(false); let t = null, i = 0; const v = () => { const f = B.bloque('b').cols.map(c => c.ids[0]).filter(h => h && h.vivo); return f.reduce((s, h) => s + Math.hypot(h.vx, h.vz), 0) / Math.max(1, f.length); };
    while (i++ < 30 * 90 && M.g.PO().tPrimer == null) { M.cuadro(1 / 30); const a = B.bloque('a'), b = B.bloque('b'); if (t == null && v() > 0.5 && Math.hypot(a.x - b.x, a.z - b.z) < 13) { t = B.t; break; } } M.pintar(true); M.cuadro(1 / 30); return t; });
  if (tm != null) await pg.screenshot({ path: SAL + 'VIVA-02-marcha-polvo.jpg', type: 'jpeg', quality: 88 });
  const t0 = await pg.evaluate(() => { const M = window.__muro; M.pintar(false); let i = 0; while (M.g.PO().tPrimer == null && i++ < 30 * 90) M.cuadro(1 / 30); for (let k = 0; k < 22; k++) M.cuadro(1 / 30); M.pintar(true); M.cuadro(1 / 30); return M.g.PO().tPrimer; });
  if (t0 == null) return { error: 'no hubo contacto en 90 s' };
  await pg.evaluate(() => { const M = window.__muro; M.pausa(true); for (let k = 0; k < 8; k++) M.cuadro(1 / 30); });
  const hombro = await pg.evaluate(mideCA23); await pg.screenshot({ path: SAL + cap + '.jpg', type: 'jpeg', quality: 88 });
  await pg.evaluate(() => { const M = window.__muro; M.vista('arriba'); for (let k = 0; k < 45; k++) M.cuadro(1 / 30); });
  const arriba = await pg.evaluate(mideCA23); await pg.screenshot({ path: SAL + cap + '-arriba.jpg', type: 'jpeg', quality: 88 });
  return { hombro, arriba };
}
/* CA6 y CA10: el DOM */
function dom(duelo) {
  const W = innerWidth, Hh = innerHeight, vis = e => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0.05 && !e.closest('[hidden]'); };
  const malas = /firme|entero|herido|cede|pierde|agotado|huye\b|muy herido|aguanta/i;
  const textos = [...document.querySelectorAll('body *')].filter(e => vis(e) && e.children.length === 0 && e.textContent.trim() && !e.closest('#respaldo') && !e.closest('#carga')).map(e => e.textContent.trim());
  const caben = ['obj', 'rot'].map(id => document.getElementById(id)).filter(e => e && vis(e)).map(e => ({ id: e.id, texto: e.textContent, cabe: e.scrollWidth <= e.clientWidth }));
  const r = { textos, estado: textos.filter(t => malas.test(t)), caben, marcador: !!document.querySelector('.marc') && vis(document.querySelector('.marc')), vista: document.getElementById('bVista').textContent };
  if (duelo) {
    const cx0 = W / 3, cx1 = 2 * W / 3, cy0 = Hh / 3, cy1 = 2 * Hh / 3;
    const ui = [...document.querySelectorAll('button, .palanca, .marc, .obj, .rot, .lucha, .banda > *')].filter(e => vis(e) && !e.closest('#respaldo') && !e.closest('#carga'));
    const centro = ui.filter(e => { const b = e.getBoundingClientRect(); return b.right > cx0 && b.left < cx1 && b.bottom > cy0 && b.top < cy1; }).map(e => e.id || e.className || e.tagName);
    const pal = document.getElementById('palanca').getBoundingClientRect(), bts = [...document.querySelectorAll('.lucha button')].filter(vis);
    r.mando = { centro, palancaIzq: pal.left + pal.width / 2 < W / 2, botones: bts.map(b => b.textContent.trim()), botonesDer: bts.every(b => { const q = b.getBoundingClientRect(); return q.left + q.width / 2 > W / 2; }) };
  }
  return r;
}

const srv = spawn(process.execPath, [fileURLToPath(new URL('../../../gobierno/servidor.mjs', import.meta.url)), String(PUERTO), '--bind', '127.0.0.1'], { cwd: RAIZ, stdio: 'ignore' });
await new Promise(r => setTimeout(r, 900));
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let errores = 0; const todo = {};
try {
  for (const [nom, s, w, h, que, cap] of TOMAS) {
    const viva = s === -2, duelo = s === -1, q = viva ? 'batalla=1&semilla=1&manual=1' : duelo ? 'momento=rojo&vivo=1&manual=1' : 'choque30=1&t=' + s;
    const pg = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: DPR });
    pg.on('console', m => { if (m.type() === 'error') { errores++; console.log('  [consola]', q, m.text().slice(0, 300)); } });
    pg.on('pageerror', e => { errores++; console.log('  [error]', q, String(e).slice(0, 300)); });
    await pg.goto(BASE + 'gobierno/maquetas/muro/?' + q, { waitUntil: 'load' });
    await pg.waitForFunction(() => window.__muro && window.__muro.listo, null, { timeout: 180000 });
    await pg.waitForTimeout(duelo || viva ? 1500 : 2500);
    if (viva) { const r = await tomaB23(pg, cap); todo[nom] = r; console.log(nom, cap, JSON.stringify(r)); await pg.close(); continue; }
    if (duelo) await pg.evaluate(() => window.__muro.cuadro(1 / 30));
    const r = { dom: await pg.evaluate(dom, duelo) };
    if (!duelo && /ca7|ca9/.test(que)) Object.assign(r, await pg.evaluate(enPagina, que));
    await pg.screenshot({ path: SAL + cap + '.jpg', type: 'jpeg', quality: 88 });
    todo[nom] = r; console.log(nom, cap, JSON.stringify(r)); await pg.close();
  }
} finally { await br.close(); srv.kill(); }
/* el veredicto */
const v = [], ok = (c, t) => v.push((c ? 'BIEN ' : 'MAL  ') + t);
for (const [k, r] of Object.entries(todo)) {
  if (k === 'b23') { if (r.error) { ok(false, 'CA23 b23: ' + r.error); continue; }
    for (const [v2, m] of Object.entries(r)) ok(m.frente.n > 0 && m.frente.pct >= 80 && m.linea.pct >= 70, `CA23 b23 ${v2}: polvo a la vista en ${m.frente.pct} % del frente trabado (${m.frente.conPolvo}/${m.frente.n}; % por tramo ${m.frente.detalle}); línea de contacto visible ${m.linea.pct} % (${m.linea.n} puntos); ${(m.t - m.tPrimer).toFixed(2)} s tras el primer contacto; ${m.motas} motas; ${m.llamadas} llamadas`);
    continue; }
  ok(r.dom.estado.length === 0 && r.dom.caben.every(c => c.cabe), `CA6 ${k}: textos de estado ${r.dom.estado.length}; rótulos que caben ${r.dom.caben.filter(c => c.cabe).length}/${r.dom.caben.length} (${r.dom.caben.map(c => c.texto).join(' | ')}); vista «${r.dom.vista}»${k.startsWith('c') ? '; marcador ' + (r.dom.marcador ? 'VISIBLE' : 'oculto') : ''}`);
  if (k.startsWith('c') && r.dom.marcador) ok(false, `CA6 ${k}: el marcador se ve en el choque`);
  if (r.sol) ok(r.sol.dentro && r.sol.ladoArgos && r.sol.encimaArgos && r.sol.alturaGrados <= 15, `CA7 ${k}: sol en (${r.sol.x},${r.sol.y}) dentro=${r.sol.dentro} lado de Argos=${r.sol.ladoArgos} encima=${r.sol.encimaArgos} altura ${r.sol.alturaGrados}°`);
  if (r.cielo) ok(r.cielo.razon >= 1.3, `CA7 ${k}: cielo lado Argos ${r.cielo.ladoArgos} / otro ${r.cielo.otroLado} = ${r.cielo.razon}×`);
  if (r.quemado) ok(r.quemado.radioSol <= 40 && r.quemado.primerPlano < 2, `CA7b ${k}: mancha blanca del sol, radio ${r.quemado.radioSol} px (≤ 40 a 844); quemado abajo a la izquierda ${r.quemado.primerPlano} % (< 2)`);
  if (r.cascos) ok(r.cascos.pct >= 50, `CA7 ${k}: cascos de la 1.ª fila de Argos con borde encendido ${r.cascos.encendidos}/${r.cascos.n} (${r.cascos.pct} %)`);
  if (r.polvo) ok(r.polvo.fila.pct >= 70 && r.polvo.caidos.pct === 100, `CA9 ${k}: 1.ª fila visible ${r.polvo.fila.pct} % (${r.polvo.fila.n}); caídos ${r.polvo.caidos.pct} % (${r.polvo.caidos.n})`);
  if (r.dom.mando) { const m = r.dom.mando; ok(m.palancaIzq && m.botonesDer && m.botones.length <= 3 && m.centro.length === 0, `CA10 ${k}: palanca izq=${m.palancaIzq}; botones ${m.botones.join('/')} a la derecha=${m.botonesDer}; en el tercio central ${m.centro.length} ${m.centro.join(',')}`); }
}
ok(errores === 0, `consola: ${errores} errores`);
console.log('\n' + v.join('\n')); writeFileSync(SAL + 'mide-luz.json', JSON.stringify({ todo, veredicto: v }, null, 1));
process.exit(v.some(x => x.startsWith('MAL')) ? 1 : 0);
