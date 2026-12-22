/* AQVILA · BT3: el servidor del PC para jugar y pulir la batalla con el Taller (F2 dentro de la batalla).
   Sirve la carpeta del juego y guarda las notas del botón «Esto está mal»: una foto (.jpg) y un texto (.json) por nota en
   C:\AQVILA\notas-taller (o la carpeta de NOTAS_TALLER). Solo escucha en este PC (127.0.0.1).
   Uso: node tools/servir-pc.mjs [carpeta del juego] [puerto]   (SIN_SW=1 apaga el service worker para ver los cambios al momento)
   /combate abre directamente una batalla de infantería (pruebas). /combate?mini=hoplitas: un manípulo de hastati contra 120 de esa tropa (la escena de 20 s). */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const puerto = Number(process.argv[3] || 8770);
const NOTAS = process.env.NOTAS_TALLER || 'C:\\AQVILA\\notas-taller';
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.ktx2': 'image/ktx2', '.hdr': 'application/octet-stream', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.mp4': 'video/mp4', '.webm': 'video/webm' };
const TOPE = 12 * 1024 * 1024;
const COMENTAR = '<script type="module" src="js/comentar.js"></script></body>';   /* CM1: el botón «Comentar», solo en el PC */

function nota(req, res) {
  let n = 0; const trozos = [];
  req.on('data', c => { n += c.length; if (n > TOPE) { res.writeHead(413); res.end('demasiado grande'); req.destroy(); } else trozos.push(c); });
  req.on('end', () => {
    if (res.writableEnded) return;
    try {
      const d = JSON.parse(Buffer.concat(trozos).toString('utf8'));
      fs.mkdirSync(NOTAS, { recursive: true });
      const sello = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19), base = path.join(NOTAS, 'nota-' + sello);
      const m = /^data:image\/jpeg;base64,(.+)$/.exec(String(d.foto || ''));
      if (m) fs.writeFileSync(base + '.jpg', Buffer.from(m[1], 'base64'));
      const resto = Object.assign({}, d); delete resto.foto; resto.foto = m ? path.basename(base + '.jpg') : null;
      fs.writeFileSync(base + '.json', JSON.stringify(resto, null, 2), 'utf8');
      res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ ok: true, archivo: path.basename(base) }));
    } catch (e) { res.writeHead(400, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ ok: false, error: e.message })); }
  });
}

http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/taller/nota' && req.method === 'POST') return nota(req, res);
  if (p === '/taller/notas') {   /* cuántas notas hay (el Taller lo enseña) */
    let n = 0; try { n = fs.readdirSync(NOTAS).filter(f => f.endsWith('.json')).length; } catch (e) { /* aún ninguna */ }
    res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ n, carpeta: NOTAS }));
  }
  if (p === '/taller/comentarios') {   /* CM1: los comentarios (sin la foto), numerados por orden; «hecho» lo escribe Claude en la .json */
    let l = []; try { l = fs.readdirSync(NOTAS).filter(f => f.endsWith('.json')).sort().map(f => { try { return JSON.parse(fs.readFileSync(path.join(NOTAS, f), 'utf8')); } catch (e) { return null; } }).filter(c => c && c.tipo === 'comentario'); } catch (e) { /* aún ninguno */ }
    l.forEach((c, i) => { c.n = i + 1; });
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify(l));
  }
  if (p === '/combate') {   /* atajo de pruebas: el juego abre directamente una batalla de infantería en vivo */
    const h = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8').replace('</body>', `<script>(function e(){ if (!window.UIMando || !window.UIMando.abrir || !document.querySelector('#menu .pa-losa')) return setTimeout(e, 500); setTimeout(function(){ var mi=(/[?&]mini=(\\w+)/.exec(location.search)||[])[1], x=mi?[{hastati:120},{}]:[{hastati:480,principes:480,triarii:240},{hoplitas:960,falange:480}]; if(mi)x[1][mi]=120; x.pueblo='roma'; x.pueblos=['roma','tarento']; window.UIMando.abrir({semilla:3,desplegar:/[?&]desplegar/.test(location.search),campo:(/[?&]campo=(\\w+)/.exec(location.search)||[])[1]||'llano',ejercitos:x}, function(){ location.reload(); }); }, 800); })();</script>${COMENTAR}`);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' }); return res.end(h);
  }
  if (p.endsWith('/')) p += 'index.html';
  if (p === '/index.html') { const h = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8').replace('</body>', COMENTAR); res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' }); return res.end(h); }
  if (process.env.SIN_SW && p === '/sw.js') { res.writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-store' }); return res.end("self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.map(x=>caches.delete(x)))).then(()=>self.registration.unregister())));"); }
  const f = path.join(raiz, p);
  if (!f.startsWith(raiz)) { res.writeHead(403); return res.end(); }
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404); return res.end('no'); }
    res.writeHead(200, { 'Content-Type': tipos[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'no-cache' });
    fs.createReadStream(f).pipe(res);
  });
}).listen(puerto, '127.0.0.1', () => console.log('listo http://127.0.0.1:' + puerto + ' · notas en ' + NOTAS));
