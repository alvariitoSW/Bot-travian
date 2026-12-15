// AQVILA · MAPAS-4 — prueba de los datos del mapa vivo de Italia (assets/mapa-italia/ y js/gfx/mapa-italia-datos.js). Node puro.
// Uso: node test/mapa-italia.test.mjs. Ciudades en tierra con el id de la campaña, puertos en el mar, caminos y rutas por donde deben, peso.
import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), DIR = path.join(AQUI, '..', 'assets', 'mapa-italia');
let fallos = 0; const ok = (c, m) => { if (!c) { fallos++; console.log('FALLA: ' + m); } };
function leerPNG(buf) {
  let p = 8, w = 0, h = 0, idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), tipo = buf.toString('latin1', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (tipo === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); if (d[8] !== 8 || d[9] !== 2 || d[12] !== 0) throw new Error('PNG no es RGB 8 bits sin entrelazar'); }
    if (tipo === 'IDAT') idat.push(d);
    p += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat)), bpp = 3, st = w * bpp, px = Buffer.alloc(h * st);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (st + 1)], o = y * (st + 1) + 1, q = y * st;
    for (let x = 0; x < st; x++) {
      const v = raw[o + x], a = x >= bpp ? px[q + x - bpp] : 0, b = y ? px[q - st + x] : 0, c = x >= bpp && y ? px[q - st + x - bpp] : 0;
      let r;
      if (f === 0) r = v; else if (f === 1) r = v + a; else if (f === 2) r = v + b; else if (f === 3) r = v + ((a + b) >> 1);
      else { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); r = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); }
      px[q + x] = r & 255;
    }
  }
  return { w, h, px };
}

const D = await import(pathToFileURL(path.join(AQUI, '..', 'js', 'gfx', 'mapa-italia-datos.js')).href);
const R = await import(pathToFileURL(path.join(AQUI, '..', 'js', 'gfx', 'mapa-region.js')).href);
const IMG = leerPNG(fs.readFileSync(path.join(DIR, 'alturas.png'))), M = D.MARCO;
ok(IMG.w === M.nx && IMG.h === M.nz, 'alturas.png mide ' + IMG.w + 'x' + IMG.h + ' y el marco dice ' + M.nx + 'x' + M.nz);
const costa = (lon, lat) => { const i = Math.floor((lon - M.x0) / (M.x1 - M.x0) * IMG.w), j = Math.floor((M.y1 - lat) / (M.y1 - M.y0) * IMG.h); return (IMG.px[(j * IMG.w + i) * 3 + 2] - 128) / 8; };
const tierra = (lon, lat) => costa(lon, lat) > 0;
const DATA = (await import(pathToFileURL(path.join(AQUI, '..', 'js', 'data.js')).href)).default || globalThis.DATA;
for (const p of D.POLIS) {
  ok(tierra(p.lon, p.lat), p.n + ' cae en el mar');
  if (p.puerto) ok(!tierra(...p.puerto), 'el puerto de ' + p.n + ' cae en tierra');
  ok(DATA && DATA.CITIES[p.id], p.id + ' no es una ciudad de la campaña (js/data.js)');
  ok(R.LUJOS === undefined || D.LUJOS[p.lujo], p.n + ': lujo «' + p.lujo + '» sin ficha');
}
if (DATA) for (const id in DATA.CITIES) { const c = DATA.CITIES[id]; if (c.lon > M.x0 + 0.3 && c.lon < M.x1 - 0.3 && c.lat > M.y0 + 0.3 && c.lat < M.y1 - 0.3) ok(D.POLIS.some(p => p.id === id), 'la ciudad de la campaña ' + id + ' cae en Italia y no está en el mapa vivo'); }
let malos = 0; for (const c of D.CAMINOS) for (let a = 1; a < c.length; a++) for (let t = 0; t <= 1; t += 0.1) { if (!tierra(c[a - 1][0] + (c[a][0] - c[a - 1][0]) * t, c[a - 1][1] + (c[a][1] - c[a - 1][1]) * t)) malos++; }
ok(malos === 0, malos + ' puntos de caminos pisan el mar');
const RUTAS = (await import(pathToFileURL(path.join(DIR, 'rutas.js')).href)).default; let enT = 0;
for (const r of RUTAS) for (const q of r.l) if (tierra(q[0], q[1])) enT++;
ok(RUTAS.length >= 16 && enT === 0, RUTAS.length + ' rutas de barcos, ' + enT + ' vértices en tierra');
const RIOS = (await import(pathToFileURL(path.join(DIR, 'rios.js')).href)).default;
ok(RIOS.some(r => r.n === 'Tíber') && RIOS.some(r => r.n === 'Po'), 'faltan el Tíber o el Po');
const B = ['grano', 'madera', 'piedra', 'hierro']; for (const b of B) ok(D.ZONAS.filter(z => z.t === b).length >= 3, b + ' en menos de 3 comarcas');
ok(tierra(12.5, 41.9) && !tierra(15.6, 38.23), 'Roma en tierra y estrecho de Mesina abierto');
let tot = 0; for (const f of fs.readdirSync(DIR)) tot += fs.statSync(path.join(DIR, f)).size;
ok(tot <= 5.2 * 1048576, 'assets/mapa-italia pesa ' + (tot / 1048576).toFixed(2) + ' MB (<= 5,2 MB)');
console.log('Italia: ' + D.POLIS.length + ' ciudades, ' + D.ZONAS.length + ' comarcas, ' + D.LUGARES.length + ' nombres, ' + RIOS.length + ' tramos de río, ' + RUTAS.length + ' rutas; ' + (tot / 1048576).toFixed(2) + ' MB');
console.log(fallos ? fallos + ' fallos' : 'APTO: mapa vivo de Italia');
process.exit(fallos ? 1 : 0);
