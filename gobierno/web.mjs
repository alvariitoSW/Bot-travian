#!/usr/bin/env node
/* AQVILA — prepara la web pública: copia a una carpeta solo lo que el juego necesita.
   El repositorio entero pasa de 1 GB (sobre todo capturas) y GitHub Pages no admite webs mayores de 1 GB.
   Uso:  node gobierno/web.mjs <carpeta de destino>
   Sale con código 1 si falta algún archivo de los que sw.js guarda para jugar sin conexión. */
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..'), destino = process.argv[2];
if (!destino) { console.error('Falta la carpeta de destino.'); process.exit(2); }
const ENTRA = /^((index|juegos|ciudad-pc|tiber|atenas)\.html|manifest\.webmanifest|sw\.js|README\.md|\.nojekyll|(css|icons|js|assets|gobierno\/maquetas)\/.+)$/;
const archivos = execFileSync('git', ['ls-files', '-z'], { cwd: RAIZ, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\0').filter(f => ENTRA.test(f));
let peso = 0;
for (const f of archivos) {
  const a = join(destino, f);
  mkdirSync(dirname(a), { recursive: true }); copyFileSync(join(RAIZ, f), a); peso += statSync(a).size;
}
const lista = /const FILES = \[([^\]]*)\]/.exec(readFileSync(join(RAIZ, 'sw.js'), 'utf8'));
if (!lista) { console.error('No encuentro la lista FILES en sw.js.'); process.exit(1); }
const faltan = [...lista[1].matchAll(/'([^']*)'/g)].map(m => m[1]).filter(f => !existsSync(join(destino, f)));
if (faltan.length) { console.error('Faltan ' + faltan.length + ' archivos que pide sw.js: ' + faltan.slice(0, 5).join(', ')); process.exit(1); }
console.log('Web preparada: ' + archivos.length + ' archivos, ' + Math.round(peso / 1e6) + ' MB.');
