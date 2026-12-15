/* PUBLICAR — pone solo el número de versión (caché de sw.js) y su entrada en js/novedades.js.
   Regla (usuario, 15/12): las ramas NO tocan el número de caché; lo pone esto al llegar a main.
   Cada trabajo deja sus novedades en llano en gobierno/novedades/<rama>.txt (una frase por línea, 1 a 6).
   Al publicar se juntan todas (máx. 6 frases), se borran esos archivos y se sube la versión en uno.
   Si nadie dejó frases, salen de los títulos de los commits desde la última versión.
   Uso:  node gobierno/publicar.mjs            (cambia sw.js, js/novedades.js y borra gobierno/novedades/*.txt)
         node gobierno/publicar.mjs --ver      (solo dice qué haría)
   La GitHub Action «publicar» lo corre sola en cada subida a main que no traiga ya su número. */
import { readFileSync, writeFileSync, readdirSync, unlinkSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const VER = process.argv.includes('--ver');
const SW = join(RAIZ, 'sw.js'), NOV = join(RAIZ, 'js/novedades.js'), DIR = join(RAIZ, 'gobierno/novedades');

const sw = readFileSync(SW, 'utf8');
const m = sw.match(/const CACHE = 'aqvila-v(\d+)'/);
if (!m) { console.error('No encuentro la versión de la caché en sw.js'); process.exit(1); }
const nueva = +m[1] + 1;

/* 1. Frases que dejaron los trabajos */
let frases = [], usados = [];
if (existsSync(DIR)) for (const f of readdirSync(DIR).filter(f => f.endsWith('.txt')).sort()) {
  usados.push(join(DIR, f));
  for (const l of readFileSync(join(DIR, f), 'utf8').split('\n')) { const t = l.replace(/^[-*·\s]+/, '').trim(); if (t && !t.startsWith('#')) frases.push(t); }
}

/* 2. Si no hay, de los commits desde que cambió por última vez sw.js */
function deCommits() {
  try {
    const ult = execFileSync('git', ['log', '-1', '--format=%H', '--', 'sw.js'], { cwd: RAIZ, encoding: 'utf8' }).trim();
    const t = execFileSync('git', ['log', '--no-merges', '--format=%s', ult ? ult + '..HEAD' : '-10'], { cwd: RAIZ, encoding: 'utf8' });
    return t.split('\n').map(s => s.trim()).filter(Boolean)
      .filter(s => !/^(Merge|Publicar v|Revert)/.test(s))
      .map(s => s.replace(/^[A-Za-z0-9ÁÉÍÓÚÑ-]{1,14}:\s*/, '').replace(/\s*\(.*$/, '').trim())
      .filter(s => s.length > 8)
      .map(s => s.charAt(0).toUpperCase() + s.slice(1).replace(/\.?$/, '.'));
  } catch (e) { return []; }
}
if (!frases.length) frases = deCommits();
if (!frases.length) frases = ['Arreglos pequeños.'];
frases = [...new Set(frases)].slice(0, 6);

const hoy = new Date(), fecha = String(hoy.getDate()).padStart(2, '0') + '/' + String(hoy.getMonth() + 1).padStart(2, '0') + '/' + hoy.getFullYear();
const esc = s => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const entrada = `    { v: ${nueva}, fecha: '${fecha}', cosas: [\n` + frases.map(f => `      '${esc(f)}'`).join(',\n') + '] },\n';

const nov = readFileSync(NOV, 'utf8'), ancla = nov.indexOf('    { v: ');
if (ancla < 0) { console.error('No encuentro la lista NOVEDADES en js/novedades.js'); process.exit(1); }

console.log('Versión v' + m[1] + ' → v' + nueva + ' (' + fecha + ')');
for (const f of frases) console.log('  · ' + f);
if (VER) process.exit(0);

writeFileSync(SW, sw.replace(m[0], `const CACHE = 'aqvila-v${nueva}'`));
writeFileSync(NOV, nov.slice(0, ancla) + entrada + nov.slice(ancla));
for (const f of usados) unlinkSync(f);
console.log('Hecho: sw.js y js/novedades.js en v' + nueva + (usados.length ? '; borradas ' + usados.length + ' notas de gobierno/novedades/' : ''));
