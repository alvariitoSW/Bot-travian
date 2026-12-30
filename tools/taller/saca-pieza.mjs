#!/usr/bin/env node
/* AQVILA — saca una pieza de la ciudad (assets/static/*.bin, formato propio) a un .glb normal, para abrirla en Blender o en un visor.
   Uso: TALLER=<carpeta de instala.sh> node tools/taller/saca-pieza.mjs <pieza> <salida.glb>      (pieza: casa, foro, prop_pozo…)
   La licencia viaja con la pieza: las de 0 A.D. son CC BY-SA 3.0 (assets/static/LICENSE.txt). */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const req = createRequire((process.env.TALLER || '/tmp/aqvila-taller') + '/');
const { Document, NodeIO } = req('@gltf-transform/core'), sharp = req('sharp');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), BASE = path.join(RAIZ, 'assets/static');
const [clave, salida] = process.argv.slice(2);
const u = JSON.parse(fs.readFileSync(path.join(BASE, 'static.json'), 'utf8'))[clave];
if (!u || !salida) { console.error('Pieza desconocida o falta la salida.'); process.exit(2); }
if (u.nv === undefined) { console.error('Pieza en formato antiguo: pásala antes por tools/indexar_static.mjs.'); process.exit(2); }

const b = fs.readFileSync(path.join(BASE, clave + '.bin')), buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
const nv = u.nv, q = u.q, O = u.off, k = 1 / 65535;
const P16 = new Uint16Array(buf, O[0], nv * 3), N8 = new Int8Array(buf, O[1], nv * 3), T16 = new Uint16Array(buf, O[2], nv * 2);
const I = u.i32 ? new Uint32Array(buf, O[O.length - 1]) : new Uint16Array(buf, O[O.length - 1]);
const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), UV = new Float32Array(nv * 2);
for (let i = 0; i < nv * 3; i++) P[i] = q[i % 3] + P16[i] * k * q[3 + i % 3];
for (let i = 0; i < nv; i++) { const a = N8[i * 3], c = N8[i * 3 + 1], d = N8[i * 3 + 2], l = Math.hypot(a, c, d); if (l) { N[i * 3] = a / l; N[i * 3 + 1] = c / l; N[i * 3 + 2] = d / l; } else N[i * 3 + 1] = 1; }
for (let i = 0; i < nv * 2; i++) UV[i] = q[6 + i % 2] + T16[i] * k * q[8 + i % 2];

const doc = new Document(), bf = doc.createBuffer(), malla = doc.createMesh(clave);
const acc = (t, a) => doc.createAccessor().setType(t).setArray(a).setBuffer(bf);
const pos = acc('VEC3', P), nor = acc('VEC3', N), uv = acc('VEC2', UV);
for (const g of u.groups) {
  const m = doc.createMaterial(g.file || clave).setDoubleSided(true).setRoughnessFactor(0.9).setMetallicFactor(0);
  if (g.file) {
    let im = sharp(path.join(BASE, g.file));
    // modo 1: el alfa no es transparencia, marca dónde va el color del bando; aquí se pinta con el rojo de Roma. modo 2: hojas recortadas
    if (g.mode === 1) im = im.flatten({ background: '#b3261e' }); else if (g.mode === 2) m.setAlphaMode('MASK').setAlphaCutoff(0.45);
    m.setBaseColorTexture(doc.createTexture(g.file).setImage(new Uint8Array(await im.png().toBuffer())).setMimeType('image/png'));
  }
  malla.addPrimitive(doc.createPrimitive().setAttribute('POSITION', pos).setAttribute('NORMAL', nor).setAttribute('TEXCOORD_0', uv)
    .setIndices(acc('SCALAR', I.slice(g.start, g.start + g.count))).setMaterial(m));
}
doc.createScene(clave).addChild(doc.createNode(clave).setMesh(malla));
await new NodeIO().write(salida, doc);
console.log(clave, '→', salida, u.verts / 3, 'triángulos');
