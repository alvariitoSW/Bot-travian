#!/usr/bin/env node
/* JZ-WIN — servidor de archivos estáticos en Node, en lugar de «python3 -m http.server» (en el portátil Windows no hay Python).
   Acepta los mismos argumentos que usaban las pruebas:  node gobierno/servidor.mjs <puerto> [--bind 127.0.0.1] [-d carpeta]
   Sirve la carpeta -d o, si no se da, la carpeta desde la que se lanza (cwd). Solo lectura; nada fuera de esa carpeta. */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';

const a = process.argv.slice(2), opt = n => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : null; };
const PUERTO = +(a.find((x, i) => /^\d+$/.test(x) && !['--bind', '-d', '--directory'].includes(a[i - 1])) || 8000);
const HOST = opt('--bind') || opt('-b') || '0.0.0.0', DIR = resolve(opt('-d') || opt('--directory') || process.cwd());
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg',
  '.wav': 'audio/wav', '.mp4': 'video/mp4', '.webm': 'video/webm', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream', '.ktx2': 'image/ktx2', '.wasm': 'application/wasm', '.woff2': 'font/woff2' };

createServer(async (req, res) => {
  try {
    let ruta = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^([/\\])+/, '');
    let f = join(DIR, ruta);
    if (f !== DIR && !f.startsWith(DIR + sep)) throw new Error('fuera');
    if ((await stat(f)).isDirectory()) f = join(f, 'index.html');
    const datos = await readFile(f);
    res.writeHead(200, { 'Content-Type': TIPOS[extname(f).toLowerCase()] || 'application/octet-stream', 'Content-Length': datos.length });
    res.end(req.method === 'HEAD' ? undefined : datos);
  } catch (e) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('no encontrado'); }
}).listen(PUERTO, HOST);
