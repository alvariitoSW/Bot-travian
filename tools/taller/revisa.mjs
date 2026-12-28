#!/usr/bin/env node
/* AQVILA — revisa las piezas .glb antes de meterlas en el juego: errores de formato (validador oficial de Khronos), peso y triángulos.
   Uso: TALLER=<carpeta de instala.sh> node tools/taller/revisa.mjs [--cerca] [archivos.glb]      (sin archivos: todas las de assets/)
   Sale con código 1 si alguna tiene errores o se pasa de los topes. Los topes son los que ya cumplen las piezas de hoy.
   --cerca: para personas vistas de cerca, con topes más altos y PROVISIONALES (falta medir la fluidez en el ordenador del usuario). */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const req = createRequire((process.env.TALLER || '/tmp/aqvila-taller') + '/'), validador = req('gltf-validator');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CERCA = process.argv.includes('--cerca'), ARGS = process.argv.slice(2).filter(a => a !== '--cerca');
const TOPE_KB = CERCA ? 2000 : 500, TOPE_TRI = CERCA ? 40000 : 15000, TOPE_IMG = 1024;
// el lector del juego (leerGLB en js/clases-ui.js) no entiende compresiones, solo la cuantización: una pieza que exija otra cosa no se vería.
// Ojo: el lector de js/gfx/city3d.js es más corto y lee una sola malla en flotantes, sin cuantizar.
const busca = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? busca(path.join(d, e.name)) : e.name.endsWith('.glb') ? [path.join(d, e.name)] : []);
const lista = ARGS.length ? ARGS : busca(path.join(RAIZ, 'assets'));
let mal = 0;
for (const f of lista) {
  const datos = fs.readFileSync(f), pegas = [];
  const r = await validador.validateBytes(new Uint8Array(datos)).catch(() => null);
  if (!r) { mal++; console.log('MAL  ' + path.relative(process.cwd(), f) + ' · no es un .glb o está roto'); continue; }
  const i = r.info || {};
  const json = datos.length > 20 && datos.readUInt32LE(0) === 0x46546C67 ? JSON.parse(datos.subarray(20, 20 + datos.readUInt32LE(12)).toString('utf8')) : {};
  const kb = Math.round(datos.length / 1024), tri = i.totalTriangleCount || 0, imgs = (i.resources || []).filter(x => x.image).map(x => x.image);
  for (const m of r.issues.messages.filter(m => m.severity === 0).slice(0, 3)) pegas.push(m.code + ' en ' + m.pointer);
  if (r.issues.numErrors > 3) pegas.push('y ' + (r.issues.numErrors - 3) + ' errores más');
  if (kb > TOPE_KB) pegas.push('pesa más de ' + TOPE_KB + ' KB');
  if (tri > TOPE_TRI) pegas.push('más de ' + TOPE_TRI + ' triángulos');
  if (imgs.some(m => Math.max(m.width, m.height) > TOPE_IMG)) pegas.push('imagen de más de ' + TOPE_IMG + ' px');
  const raras = (json.extensionsRequired || []).filter(x => x !== 'KHR_mesh_quantization');
  if (raras.length) pegas.push('el juego no lee: ' + raras.join(', '));
  if (pegas.length) mal++;
  console.log((pegas.length ? 'MAL ' : 'bien') + ' ' + path.relative(process.cwd(), f) + ' · ' + kb + ' KB · ' + tri + ' triángulos' + (r.issues.numWarnings ? ' · ' + r.issues.numWarnings + ' avisos' : '') + (pegas.length ? '\n     ' + pegas.join('\n     ') : ''));
}
console.log(lista.length + ' piezas, ' + mal + ' con pegas.');
process.exit(mal ? 1 : 0);
