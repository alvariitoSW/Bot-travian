// Capturas del Senado nuevo (SV1-SV3) en el juego de verdad: sirve wt-senado, Edge con GPU real. node capturas-sv.mjs <salida>
import { createRequire } from 'node:module'; import { createServer } from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '../wt-senado'), OUT = process.argv[2] || path.join(AQUI, '../capturas-sv');
fs.mkdirSync(OUT, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const srv = createServer((q, r) => { try { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(RAIZ, p); if (!f.startsWith(RAIZ)) throw 0; const d = fs.readFileSync(f); r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => srv.listen(8794, '127.0.0.1', ok));
const { chromium } = createRequire('C:/AQVILA/x.js')('playwright');
const br = await chromium.launch({ channel: 'msedge', headless: false, args: ['--ignore-gpu-blocklist', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--window-position=40,20'], ignoreDefaultArgs: ['--enable-unsafe-swiftshader'] });
const pg = await (await br.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, serviceWorkers: 'block' })).newPage();
const errores = []; pg.on('pageerror', e => { errores.push(String(e).slice(0, 300)); console.log('PAGEERR', String(e).slice(0, 300)); });
pg.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 200)); });
const pulsa = (act, v) => pg.evaluate(([a, v]) => { const b = document.createElement('button'); b.dataset.act = a; if (v != null) b.dataset.v = v; document.body.appendChild(b); b.click(); b.remove(); }, [act, v]);
const limpia = () => pg.evaluate(() => { const m = document.getElementById('modal'); if (m) m.hidden = true; const t = document.getElementById('toasts'); if (t) t.innerHTML = ''; });
const foto = async (n, sel) => { await limpia(); await pg.waitForTimeout(1200); await pg.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 88 }); console.log('foto', n); };
try {
  await pg.goto('http://127.0.0.1:8794/', { waitUntil: 'load' });
  await pg.getByText('Ciudad romana').first().click({ timeout: 90000 }); await pg.waitForTimeout(4000);
  await pg.getByText('Tu ciudad en Italia').first().click({ timeout: 30000, noWaitAfter: true }).catch(e => console.log('aviso clic', String(e).slice(0, 80))); await pg.waitForTimeout(5000);
  await pg.waitForFunction(() => window.Game && Game.state && Game.state.cities, null, { timeout: 90000 }); await limpia();
  await pg.addStyleTag({ content: '#toasts,#modal{display:none!important}' });
  await pg.evaluate(() => { UI.city = 'roma'; Game.state.speed = 0; if (Game.state.ajustes) Game.state.ajustes.asesor = false; });
  await pulsa('impc', 'roma'); await pg.waitForTimeout(6000);
  await pg.waitForFunction(() => UI.cityV && UI.cityV.listo, null, { timeout: 90000 });
  // un Senado con algo que contar: sala activa, una casa furiosa con aviso de guerra civil y un edicto puesto
  const est = await pg.evaluate(() => { const s = Game.state, q = s.senado, r = {}; try { if (q && q.humor) { const A = q.bandos || Object.keys(q.humor); if (A[0]) q.humor[A[0]] = 72; if (A[2]) q.humor[A[2]] = 18; if (A[1]) q.humor[A[1]] = 48; s.civil = { fase: 'aviso', bando: A[2] || A[0], mes: Math.floor(s.t || 0) }; } } catch (e) { r.err = e.message; }
    try { Game.setEdicto('roma', 'concordia'); } catch (e) { r.ed = e.message; } r.sb = !!Game.senadoBandos(); r.civil = Game.civilEstado(); return r; });
  console.log('estado', JSON.stringify(est));
  await pulsa('barra', 'senado'); await pg.waitForTimeout(4000);
  // ordenador: el foro a la izquierda (35 % del ancho), sin rótulos ni capas del juego
  await pg.evaluate(() => { document.body.classList.add('cap-limpia'); const st = document.createElement('style'); st.textContent = '.cap-limpia #foro, .cap-limpia #ctop, .cap-limpia #tabs3, .cap-limpia .mlabels, .cap-limpia #toasts, .cap-limpia [class*="bui-"], .cap-limpia #cbtn, .cap-limpia #cubos, .cap-limpia #linea, .cap-limpia #csheet { display: none !important }'; document.head.appendChild(st); });
  for (const [n, k] of [['foro-pc', 1], ['foro-pc-lejos', 1.5]]) {
    const pos = await pg.evaluate(k => { const V = UI.cityV, c = V.camObj(), E = Game.ciudadE(UI.city), F = E.foro; V.mirar(F.x, F.z, c.d * k, c.az); return true; }, k);
    await pg.waitForTimeout(3500);
    const L = await pg.evaluate(() => { const V = UI.cityV, r = V.host.getBoundingClientRect(); return (ForoUI.lugares || []).map(l => { const p = l.ancla ? V.aPantalla(l.ancla[0], l.ancla[1], l.ancla[2]) : null; return { id: l.id, rot: l.rot, x: p && p.ok ? Math.round(p.x - r.left) : null, y: p && p.ok ? Math.round(p.y - r.top) : null }; }); });
    fs.writeFileSync(path.join(OUT, n + '.json'), JSON.stringify(L));
    await pg.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 86 }); console.log('foto', n, JSON.stringify(L));
  }
} catch (e) { console.log('ERROR', String(e).slice(0, 500)); await pg.screenshot({ path: path.join(OUT, 'error.jpg'), type: 'jpeg', quality: 80 }).catch(() => {}); }
finally { console.log('errores de página:', errores.length); await br.close(); srv.close(); }
