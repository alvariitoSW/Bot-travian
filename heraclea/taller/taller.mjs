// El taller de movimientos, servido. Cada movimiento es una sala: El usuario lo ve, toca una parte del cuerpo, dice qué quiere y las tres IA le dan opciones que se ven en el acto.
// Suelto: node taller.mjs <carpeta del visor> <carpeta de salas> [puerto]. Dentro de HERACLEA: import {taller} y se le pasa cada petición que empiece por /taller/, después de comprobar la sesión.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import {fileURLToPath, pathToFileURL} from 'node:url';
import {IAS, propone} from './opciones.mjs';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), ID = /^[\w][\w.-]{0,90}$/;
const TIPO = {html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', mp4: 'video/mp4', glb: 'model/gltf-binary', mp3: 'audio/mpeg', ogg: 'audio/ogg', wasm: 'application/wasm'};
export const lee = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return null } };
const texto = f => { try { return fs.readFileSync(f, 'utf8').trim() } catch { return '' } };
// primero a un lado y luego en su sitio: si se corta a medias, no queda un archivo roto
export const guarda = (f, o) => { fs.writeFileSync(f + '.tmp', JSON.stringify(o, null, 1)); fs.renameSync(f + '.tmp', f) };
const dentro = (base, rel) => { const b = path.resolve(base), f = path.resolve(b, rel); return f.startsWith(b + path.sep) ? f : null };
const ESTADOS = ['pedida', 'haciéndose', 'para verla', 'aprobada', 'descartada'];

const turno = d => { const n = lee(path.join(d, 'nota.json')); return n && {...n, digo: Object.fromEntries(IAS.map(i => [i, lee(path.join(d, `1-${i}.json`))?.digo]).filter(x => x[1])), fallos: Object.fromEntries(IAS.map(i => [i, texto(path.join(d, `fallo-${i}.txt`))]).filter(x => x[1])), salida: lee(path.join(d, 'opciones.json')), eleccion: lee(path.join(d, 'eleccion.json')), fase: texto(path.join(d, 'fase.txt')) || 'espera'} };
/** Lo que el usuario dijo en un chat: entrada/AAAAMMDD-HHMM.md, con sus palabras tal cual. */
const deChats = s => { let L = []; try { L = fs.readdirSync(path.join(s, 'entrada')).filter(f => /^\d{8}-\d{4}.*\.md$/.test(f)) } catch {} return L.map(f => ({id: f.slice(0, 8) + f.slice(9, 13) + '00000', deChat: true, archivo: f, texto: texto(path.join(s, 'entrada', f)), fecha: `${f.slice(0, 4)}-${f.slice(4, 6)}-${f.slice(6, 8)}T${f.slice(9, 11)}:${f.slice(11, 13)}:00.000Z`})) };
export function sala(raiz, id) {
  const s = path.join(raiz, id), f = lee(path.join(s, 'sala.json')); if (!f) return null;
  let L = []; try { L = fs.readdirSync(path.join(s, 'turnos')).filter(d => ID.test(d)) } catch {}
  return {...f, hilo: [...L.map(d => turno(path.join(s, 'turnos', d))).filter(Boolean), ...deChats(s)].sort((a, b) => a.id.localeCompare(b.id)), ordenes: lee(path.join(s, 'ordenes.json')) || []};
}

export function taller({visor, salas, pregunta = null, raiz = '/taller/'}) {
  fs.mkdirSync(salas, {recursive: true}); const marcha = new Set();
  // de una en una: tres IA por turno ya son bastantes para un portátil
  let cola = Promise.resolve();
  const echa = (id, t) => { const k = id + '/' + t; if (!pregunta || marcha.has(k)) return; marcha.add(k); cola = cola.then(() => propone(path.join(salas, id, 'turnos', t), lee(path.join(salas, id, 'sala.json')), sala(salas, id), pregunta)).catch(e => console.error('taller', k, e.message)).finally(() => marcha.delete(k)) };
  // lo que se quedó a medias al cerrar HERACLEA sigue solo
  if (pregunta) for (const id of fs.readdirSync(salas).filter(d => ID.test(d))) for (const t of sala(salas, id)?.hilo || []) if (!t.deChat && !['listo', 'fallo'].includes(t.fase)) echa(id, t.id);
  const di = (r, c, o) => { r.writeHead(c, {'content-type': TIPO.json, 'cache-control': 'no-store'}); r.end(JSON.stringify(o)) };
  const cuerpo = q => new Promise((s, n) => { let t = 0; const L = []; q.on('data', d => { t += d.length; if (t > 2e6) { n(new Error('Demasiado grande')); q.destroy() } else L.push(d) }).on('end', () => { try { s(JSON.parse(Buffer.concat(L).toString('utf8'))) } catch { n(new Error('No se entiende')) } }).on('error', n) });
  const manda = (q, r, f) => { let s; try { s = fs.statSync(f) } catch {} if (!s?.isFile()) { r.writeHead(404); return r.end('No está') }
    const h = {'content-type': TIPO[path.extname(f).slice(1).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', 'accept-ranges': 'bytes'}, m = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || '');
    if (m && +m[1] < s.size) { const a = +m[1], b = m[2] ? Math.min(+m[2], s.size - 1) : s.size - 1; if (b >= a) { r.writeHead(206, {...h, 'content-range': `bytes ${a}-${b}/${s.size}`, 'content-length': b - a + 1}); return fs.createReadStream(f, {start: a, end: b}).on('error', () => r.destroy()).pipe(r) } }
    r.writeHead(200, {...h, 'content-length': s.size}); fs.createReadStream(f).on('error', () => r.destroy()).pipe(r) };
  const num = (v, a, b) => typeof v === 'number' && isFinite(v) ? Math.max(a, Math.min(b, v)) : null, corto = (v, n) => String(v ?? '').trim().slice(0, n);
  const nuevo = (id, o) => { let t = new Date().toISOString().replace(/\D/g, '').slice(0, 17); while (fs.existsSync(path.join(salas, id, 'turnos', t))) t = String(BigInt(t) + 1n); const d = path.join(salas, id, 'turnos', t); fs.mkdirSync(d, {recursive: true}); const im = /^data:image\/jpeg;base64,([\w+/=]+)$/.exec(o.foto || ''); if (im) fs.writeFileSync(path.join(d, 'foto.jpg'), Buffer.from(im[1], 'base64')); guarda(path.join(d, 'nota.json'), {...o, id: t, fecha: new Date().toISOString(), foto: !!im}); echa(id, t) };

  return async (q, r) => {
    const u = new URL(q.url, 'http://x'); let p; try { p = decodeURIComponent(u.pathname) } catch { return false }
    if (p === raiz.slice(0, -1)) { r.writeHead(302, {location: raiz}); r.end(); return true } if (!p.startsWith(raiz)) return false; p = p.slice(raiz.length);
    try {
      if (q.method === 'POST') { // solo desde la propia página
        let o = null; try { o = new URL(q.headers.origin).host } catch {}
        if (o !== q.headers.host || !/^application\/json/.test(q.headers['content-type'] || '')) { di(r, 403, {error: 'Solo desde el taller'}); return true }
        const b = await cuerpo(q), id = String(b.movimiento || ''); if (!ID.test(id)) { di(r, 400, {error: 'Falta el movimiento'}); return true }
        const s = path.join(salas, id), F = path.join(s, 'sala.json');
        if (p === 'api/sala') { // el visor cuenta qué movimiento es y qué se puede cambiar en vivo
          fs.mkdirSync(s, {recursive: true}); const a = lee(F) || {}, M = Array.isArray(b.mandos) ? b.mandos.slice(0, 16).filter(m => m && ID.test(m.clave) && isFinite(m.min) && isFinite(m.max) && isFinite(m.valor) && m.min < m.max).map(m => ({clave: m.clave, nombre: corto(m.nombre, 60) || m.clave, parte: corto(m.parte, 60), min: +m.min, max: +m.max, valor: +m.valor, unidad: corto(m.unidad, 12)})) : a.mandos || [];
          guarda(F, {id, titulo: corto(b.titulo, 80) || a.titulo || id, duracion: num(b.duracion, 0, 600) ?? a.duracion ?? 0, version: corto(b.version, 40) || a.version || '1', mandos: M}); di(r, 200, sala(salas, id)); return true }
        const S = lee(F); if (!S) { di(r, 404, {error: 'Ese movimiento no está'}); return true }
        if (p === 'api/pide') { const t = corto(b.texto, 3000), parte = corto(b.parte, 60); if (!t && !parte) { di(r, 400, {error: 'Toca una parte o escribe qué quieres'}); return true }
          nuevo(id, {texto: t, parte, hueso: corto(b.hueso, 60), segundo: num(b.segundo, 0, 600), x: num(b.x, 0, 1), y: num(b.y, 0, 1), foto: b.foto, version: S.version}); di(r, 200, sala(salas, id)); return true }
        if (p === 'api/proponed') { // ellos primero: una sola vez por movimiento y versión
          if (!sala(salas, id).hilo.some(t => t.solos && t.version === S.version)) nuevo(id, {solos: true, texto: '', parte: '', segundo: null, foto: b.foto, version: S.version}); di(r, 200, sala(salas, id)); return true }
        if (p === 'api/reintenta' && ID.test(b.turno || '')) { const d = path.join(s, 'turnos', b.turno); if (fs.existsSync(d) && !marcha.has(id + '/' + b.turno)) { fs.rmSync(path.join(d, 'fase.txt'), {force: true}); echa(id, b.turno) } di(r, 200, sala(salas, id)); return true }
        if (p === 'api/elige' && ID.test(b.turno || '')) { const d = path.join(s, 'turnos', b.turno), t = turno(d); if (!t) { di(r, 404, {error: 'Eso ya no está'}); return true }
          const op = t.salida?.opciones?.[b.opcion] || null, propio = corto(b.texto, 3000); if (!op && b.opcion !== 'ninguna' && !propio) { di(r, 400, {error: 'Falta la opción'}); return true }
          if (t.eleccion?.orden) { di(r, 409, {error: 'Ya elegiste en este punto. Abre otro si quieres cambiarlo.'}); return true }
          const e = {opcion: op ? b.opcion : 'ninguna', fecha: new Date().toISOString()}; if (op) { const O = lee(path.join(s, 'ordenes.json')) || []; O.push({id: t.id, fecha: e.fecha, nombre: op.nombre, parte: t.parte, segundo: t.segundo, pidio: t.texto, ajustes: op.ajustes, construir: op.construir, version: S.version, estado: 'pedida'}); guarda(path.join(s, 'ordenes.json'), O); e.orden = t.id } guarda(path.join(d, 'eleccion.json'), e); di(r, 200, sala(salas, id)); return true }
        if (p === 'api/orden' && ESTADOS.includes(b.estado)) { const O = lee(path.join(s, 'ordenes.json')) || [], o = O.find(x => x.id === b.orden); if (o) { o.estado = b.estado; guarda(path.join(s, 'ordenes.json'), O) } di(r, 200, sala(salas, id)); return true }
        di(r, 404, {error: 'No sé hacer eso'}); return true }
      if (q.method !== 'GET') { r.writeHead(405); r.end(); return true }
      if (p === 'api/salas') { di(r, 200, {contesta: !!pregunta, salas: fs.readdirSync(salas).filter(d => ID.test(d)).map(d => sala(salas, d)).filter(Boolean).map(s => ({id: s.id, titulo: s.titulo, puntos: s.hilo.length, pendientes: s.ordenes.filter(o => !['aprobada', 'descartada'].includes(o.estado)).length, ver: s.ordenes.some(o => o.estado === 'para verla')}))}); return true }
      if (p === 'api/sala') { const id = u.searchParams.get('id') || '', s = ID.test(id) && sala(salas, id); di(r, s ? 200 : 404, s || {error: 'No está'}); return true }
      const m = /^(visor|salas)\/(.+)$/.exec(p); let f = m ? dentro({visor, salas}[m[1]], m[2]) : dentro(AQUI, p || 'index.html');
      if (m?.[1] === 'salas' && !/\/turnos\/\d+\/foto\.jpg$/.test('/' + m[2])) f = null; if (!m && f && !/\.(html|css|js)$/.test(f)) f = null;
      if (!f) { r.writeHead(404); r.end('No está') } else manda(q, r, f)
    } catch (e) { if (!r.headersSent) di(r, 400, {error: e.message}); else r.destroy() } return true }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , v, s, p = '8797', falsa] = process.argv; if (!v || !s) { console.log('node taller.mjs <visor> <salas> [puerto]'); process.exit(1) }
  const pregunta = falsa === 'falsas' ? (await import('./prueba/falsas.mjs')).pregunta : null, t = taller({visor: v, salas: s, pregunta});
  http.createServer(async (q, r) => { if (!await t(q, r)) { r.writeHead(302, {location: '/taller/'}); r.end() } }).listen(+p, '127.0.0.1', () => console.log(`http://127.0.0.1:${p}/taller/`));
}
