/* BT7 · el ratón en la batalla, con clics de verdad: recuadro, clic derecho (marchar, correr, cargar) y dibujar el frente.
   Uso: node test/bt7-raton.mjs [puerto] (con tools/servir-pc.mjs sirviendo el juego) */
import { createRequire } from 'node:module';
let chromium; for (const r of ['playwright', 'C:/AQVILA/node_modules/playwright']) { try { chromium = createRequire(import.meta.url)(r).chromium; break; } catch (e) { /* el siguiente */ } }
const puerto = process.argv[2] || 8770, fotos = process.argv[3] || '';
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [];
p.on('pageerror', e => errs.push(e.message));
let bien = 0, mal = 0; const ok = (c, t, x = '') => { c ? bien++ : mal++; console.log((c ? 'OK  ' : 'MAL ') + t, x); };
const E = f => p.evaluate(f), pt = id => p.evaluate(id => window.__mn.pantalla(id), id), sel = () => E(() => window.__mn.estado().sel);
const man = id => p.evaluate(id => { const u = window.__mn.S.man[id]; return { x: u.x, y: u.y, a: u.a, orden: u.orden, obj: u.obj, dest: u.dest && { ...u.dest } }; }, id);
const arrastra = async (a, c, boton = 'left') => { await p.mouse.move(a.x, a.y); await p.mouse.down({ button: boton }); for (let k = 1; k <= 6; k++) await p.mouse.move(a.x + (c.x - a.x) * k / 6, a.y + (c.y - a.y) * k / 6); };
try {
  await p.goto(`http://127.0.0.1:${puerto}/combate`); await p.waitForFunction(() => window.__mn && window.__mn.lista, null, { timeout: 240000 });
  await E(() => { const M = window.__mn; M.camara(); M.pausa(true); M.S.man.forEach(u => {}); });
  if (await E(() => !!window.__mn.despliegue())) { console.log('en despliegue'); await E(() => window.__mn.alCombate()); await E(() => window.__mn.pausa(true)); }
  const mios = await E(() => window.__mn.S.man.filter(u => u.lado === 0).map(u => ({ id: u.id, tropa: u.tropa })));
  const P = []; for (const u of mios) P.push({ ...u, ...(await pt(u.id)) });
  const vis = P.filter(q => q.x > 20 && q.x < 1260 && q.y > 60 && q.y < 560), x0 = Math.min(...vis.map(q => q.x)), x1 = Math.max(...vis.map(q => q.x)), y0 = Math.min(...vis.map(q => q.y)), y1 = Math.max(...vis.map(q => q.y));
  const cam0 = await E(() => window.__mn.estado().cam);
  await arrastra({ x: Math.max(8, x0 - 45), y: y0 - 25 }, { x: Math.min(1272, x1 + 45), y: y1 + 25 }); if (fotos) await p.screenshot({ path: fotos + '-caja.jpg', type: 'jpeg', quality: 85 }); await p.mouse.up();
  const s1 = await sel(); ok(s1.length >= 2 && s1.length === vis.length, 'el recuadro con el izquierdo elige a varios', s1.length + ' de ' + vis.length);
  const cam1 = await E(() => window.__mn.estado().cam); ok(Math.abs(cam0.x - cam1.x) + Math.abs(cam0.z - cam1.z) < 0.01, 'el recuadro no mueve la vista');
  /* clic derecho: marchan todos */
  const c = { x: (x0 + x1) / 2, y: y0 - 60 }; await p.mouse.click(c.x, c.y, { button: 'right' });
  let m = await man(s1[0]); ok(m.orden === 'mover' && m.dest, 'clic derecho en el suelo: marchan', JSON.stringify(m.dest));
  await p.waitForTimeout(500); await p.mouse.click(c.x, c.y, { button: 'right' }); await p.mouse.click(c.x, c.y, { button: 'right' });
  m = await man(s1[0]); ok(m.dest && m.dest.vel > 2, 'dos clics derechos: a la carrera', m.dest && m.dest.vel);
  /* dibujar el frente */
  await arrastra({ x: 320, y: c.y + 20 }, { x: 960, y: c.y + 20 }, 'right'); if (fotos) { await E(() => window.__mn.cuadro(0)); await p.screenshot({ path: fotos + '-frente.jpg', type: 'jpeg', quality: 85 }); } await p.mouse.up({ button: 'right' });
  const D = []; for (const i of s1) D.push(await man(i)); ok(D.every(d => d.dest && Math.abs(d.dest.a - Math.PI / 2) < 0.25), 'arrastrar con el derecho dibuja el frente y miran hacia delante');
  let cerca = 1e9; D.forEach((d, i) => D.forEach((e, j) => { if (j > i) cerca = Math.min(cerca, Math.hypot(d.dest.x - e.dest.x, d.dest.y - e.dest.y)); })); ok(cerca > 8, 'en el frente nadie se pisa', cerca.toFixed(1) + ' m');
  /* clic derecho en un enemigo: cargan */
  const en = await E(() => window.__mn.S.man.filter(u => u.lado === 1).map(u => u.id)); let dado = -1;
  for (const i of en) { const q = await pt(i); if (q.x > 60 && q.x < 1220 && q.y > 70 && q.y < 520) { await p.mouse.click(q.x, q.y, { button: 'right' }); dado = i; break; } }
  m = await man(s1[0]); ok(m.orden === 'cargar', 'clic derecho en un enemigo: cargan', 'a ' + dado);
  /* clic en vacío suelta; clic en uno elige; dos clics, todos los de su clase */
  await p.mouse.click(1150, 430); ok((await sel()).length === 0 || !(await sel()).length, 'clic izquierdo en el suelo: suelta');
  const uno = vis[0]; await p.mouse.click(uno.x, uno.y); ok((await sel()).join() === String(uno.id), 'clic en uno lo elige');
  await p.waitForTimeout(450); await p.mouse.dblclick(uno.x, uno.y); const s2 = await sel(), esp = mios.filter(u => u.tropa === uno.tropa).length; ok(s2.length === esp, 'dos clics: todos los de su clase', s2.length + ' de ' + esp);
  /* la carga: que corran */
  const v = await E(() => { const M = window.__mn, S = M.S; M.pausa(false); const u = S.man.find(x => x.lado === 0 && x.tropa === 'hastati') || S.man.find(x => x.lado === 0), t = S.man.filter(x => x.lado === 1).sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0]; M.elegir([u.id]); M.ordenar({ tipo: 'cargar', objetivo: t.id }); const r = []; for (let i = 0; i < 90 && !S.cont[u.id].length; i++) { const x = u.x, y = u.y; M.salta(1); r.push(+Math.hypot(u.x - x, u.y - y).toFixed(1)); } return { r, fat: +u.fatiga.toFixed(2) }; });
  ok(Math.max(...v.r) > 3.1 /* el doble que andando (1,6) */, 'la carga llega a la carrera', 'máx ' + Math.max(...v.r) + ' m/s, sale a ' + v.r[2] + ', cansancio ' + v.fat);
  /* el despliegue: el recuadro elige y el derecho coloca dentro de la zona */
  await p.goto(`http://127.0.0.1:${puerto}/combate?desplegar=1`); await p.waitForFunction(() => window.__mn && window.__mn.lista, null, { timeout: 240000 });
  ok(await E(() => !!window.__mn.despliegue()), 'se abre en despliegue'); await p.mouse.click(1150, 430); await p.waitForTimeout(500);
  const Q = []; for (const u of mios) Q.push(await pt(u.id)); const q = Q.filter(v => v.y < 560); const X0 = Math.min(...q.map(v => v.x)), X1 = Math.max(...q.map(v => v.x)), Y0 = Math.min(...q.map(v => v.y)), Y1 = Math.max(...q.map(v => v.y));
  await arrastra({ x: X0 - 70, y: Y0 - 40 }, { x: X1 + 70, y: Y1 + 12 }); await p.mouse.up(); const s3 = await sel(); ok(s3.length > 1, 'despliegue: el recuadro elige a varios', s3.length);
  await arrastra({ x: 250, y: Y1 }, { x: 1030, y: Y1 }, 'right'); if (fotos) await p.screenshot({ path: fotos + '-despliegue.jpg', type: 'jpeg', quality: 85 }); await p.mouse.up({ button: 'right' });
  const G = []; for (const i of s3) G.push(await man(i)); ok(G.every(u => !u.dest && u.y <= -60 && Math.abs(u.x) <= 230), 'despliegue: el derecho los coloca en línea, dentro de la zona', G.map(u => Math.round(u.x)).join(' '));
  ok(!errs.length, 'sin errores', errs.slice(0, 3).join(' | '));
} catch (e) { mal++; console.log('MAL  se paró:', e.message); }
console.log(`${bien} bien, ${mal} mal`); await b.close(); process.exit(mal ? 1 : 0);
