#!/usr/bin/env node
// Comprobador de piezas compartidas del soldado y listado en seco de archivos antiguos de HERACLEA (Bloque 3).
// Uso:
//   node heraclea/oficina/prueba/comprueba-compartido.mjs                 (comprueba piel.bin, ropa.bin, indice.json y pide.txt)
//   node heraclea/oficina/prueba/comprueba-compartido.mjs --contra <dir>  (compara contra otra carpeta de datos o salida de junta.sh)
//   node heraclea/oficina/prueba/comprueba-compartido.mjs --archivo [dir] (lista en seco obras/medios sin referencia o de entregas cerradas; nunca borra)
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const OFICINA = resolve(AQUI, '..');
const RAIZ = resolve(OFICINA, '../..');
const DATOS = join(RAIZ, 'nosala', 'datos');
const CRITICOS = ['indice.json', 'piel.bin', 'ropa.bin'];

const sha256 = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const args = process.argv.slice(2);
const idxContra = args.indexOf('--contra');
const CONTRA = idxContra >= 0 ? resolve(args[idxContra + 1] || '') : null;
const MODO_ARCHIVO = args.includes('--archivo');

let fallos = 0;
const ok = (cond, msg) => {
 console.log((cond ? 'bien ' : 'MAL  ') + msg);
 if (!cond) fallos++;
};

if (!MODO_ARCHIVO) {
 // 1. Piezas compartidas canónicas en nosala/datos/
 const hashes = {};
 for (const f of CRITICOS) {
  const p = join(DATOS, f);
  const existe = existsSync(p);
  ok(existe, `existe nosala/datos/${f}`);
  if (!existe) continue;
  const tam = statSync(p).size;
  ok(tam > 0, `nosala/datos/${f} no está vacío (${tam} B)`);
  if (f.endsWith('.json')) {
   let valido = false;
   try { const j = JSON.parse(readFileSync(p, 'utf8')); valido = !!j && typeof j === 'object'; } catch {}
   ok(valido, `nosala/datos/${f} es JSON válido`);
  }
  hashes[f] = sha256(p);
  console.log(`     sha256 ${f}: ${hashes[f]}`);
 }

 // 2. pide.txt incluye las tres piezas compartidas y ninguna ruta rota
 const pidePath = join(OFICINA, 'pide.txt');
 if (existsSync(pidePath)) {
  const lista = readFileSync(pidePath, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  for (const f of CRITICOS) ok(lista.includes(f), `pide.txt pide ${f}`);
  const faltan = lista.filter(f => !existsSync(join(DATOS, f)));
  ok(faltan.length === 0, faltan.length ? `faltan en nosala/datos: ${faltan.join(', ')}` : `los ${lista.length} archivos de pide.txt existen en nosala/datos`);
 }

 // 3. Buscar copias duplicadas de piel.bin / ropa.bin / indice.json dentro del repositorio
 const copias = [];
 const busca = (dir, prof = 0) => {
  if (prof > 4 || !existsSync(dir)) return;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
   if (e.name.startsWith('.') || e.name === 'node_modules') continue;
   const full = join(dir, e.name);
   if (e.isDirectory()) busca(full, prof + 1);
   else if (CRITICOS.includes(e.name) && full !== join(DATOS, e.name)) copias.push(full);
  }
 };
 busca(RAIZ);
 for (const c of copias) {
  const base = c.split('/').pop();
  const rel = relative(RAIZ, c);
  const h = sha256(c);
  ok(h === hashes[base], `copia ${rel} coincide exactamente con nosala/datos/${base} (${h.slice(0, 12)})`);
 }
 if (!copias.length) ok(true, 'sin copias divergentes de piel.bin, ropa.bin ni indice.json en el repositorio');

 // 4. Comparación opcional contra una carpeta externa (por ejemplo salida de junta.sh o rama vecina)
 if (CONTRA) {
  const dirDestino = existsSync(join(CONTRA, 'nosala', 'datos')) ? join(CONTRA, 'nosala', 'datos') : CONTRA;
  for (const f of CRITICOS) {
   const p = join(dirDestino, f);
   if (!existsSync(p)) { ok(false, `falta ${f} en ${dirDestino}`); continue; }
   const h = sha256(p);
   ok(h === hashes[f], `${f} en ${relative(RAIZ, dirDestino) || dirDestino} coincide con nosala/datos/${f}`);
  }
 }
} else {
 // Modo --archivo: inventario en seco (NUNCA borra nada) para vigilar el tope de 512 archivos
 const idx = args.indexOf('--archivo');
 const objetivo = args[idx + 1] && !args[idx + 1].startsWith('--') ? resolve(args[idx + 1]) : join(OFICINA, 'obras');
 const refs = new Set();
 for (const jf of ['estado.json', 'encargos.json', 'departamentos.json', 'muestra.json']) {
  const p = join(OFICINA, jf);
  if (!existsSync(p)) continue;
  const txt = readFileSync(p, 'utf8');
  for (const m of txt.matchAll(/["']([a-zA-Z0-9_./-]+\.(?:jpg|jpeg|png|webp|mp4|webm|glb|json))["']/g)) {
   refs.add(m[1].replace(/^obras\//, ''));
   refs.add(m[1].split('/').pop());
  }
 }
 const archivos = [];
 const anda = (d, pref = '') => {
  if (!existsSync(d)) return;
  for (const e of readdirSync(d, { withFileTypes: true })) {
   const full = join(d, e.name), rel = pref ? `${pref}/${e.name}` : e.name;
   if (e.isDirectory()) anda(full, rel);
   else archivos.push({ rel, nombre: e.name, bytes: statSync(full).size });
  }
 };
 anda(objetivo);
 const huerfanos = archivos.filter(a => !refs.has(a.rel) && !refs.has(a.nombre));
 const totalBytes = huerfanos.reduce((s, a) => s + a.bytes, 0);
 console.log(`Listado en seco (sin borrar) en ${objetivo}:`);
 console.log(`  Total archivos en carpeta: ${archivos.length}`);
 console.log(`  Candidatos sin referencia en estado/encargos/departamentos: ${huerfanos.length} (${(totalBytes / 1048576).toFixed(2)} MB)`);
 for (const h of huerfanos.slice(0, 40)) {
  console.log(`   - ${h.rel} (${(h.bytes / 1024).toFixed(1)} KB)`);
 }
 if (huerfanos.length > 40) console.log(`   … y ${huerfanos.length - 40} más.`);
}

process.exit(fallos ? 1 : 0);
