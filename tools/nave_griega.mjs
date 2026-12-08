/* AQVILA · CV1c — la nave griega del puerto de la polis: la trirreme de 0 A.D. (structures/hellenes/trireme, Wildfire Games,
   CC BY-SA 3.0; ya trae espolón, remos y el ojo pintado en la proa) más una vela cuadrada desplegada en su verga, hecha aquí por código
   con la textura de tools/nave_griega_vela.py. Lee assets/static/grie_trirreme.bin (formato indexado) y escribe grie_nave.bin y su
   entrada en static.json. No toca la trirreme original (la usan el mapa y la batalla). Se puede repetir.
   Uso: python3 tools/nave_griega_vela.py && node tools/nave_griega.mjs [carpeta]   (por defecto assets/static) */
import fs from 'node:fs';
import path from 'node:path';
const dir = process.argv[2] || 'assets/static', ij = path.join(dir, 'static.json'), idx = JSON.parse(fs.readFileSync(ij, 'utf8'));
const u = idx.grie_trirreme; if (!u || u.nv === undefined) { console.error('Falta grie_trirreme (formato indexado) en ' + ij); process.exit(1); }
const b0 = fs.readFileSync(path.join(dir, 'grie_trirreme.bin')), ab = b0.buffer.slice(b0.byteOffset, b0.byteOffset + b0.length);
const nv = u.nv, q = u.q, O = u.off, tieneUV1 = O.length > 4;
const P16 = Array.from(new Uint16Array(ab, O[0], nv * 3)), N = Array.from(new Int8Array(ab, O[1], nv * 3)), T16 = Array.from(new Uint16Array(ab, O[2], nv * 2));
const T1 = tieneUV1 ? Array.from(new Uint16Array(ab, O[3], nv * 2)) : null, I = Array.from(u.i32 ? new Uint32Array(ab, O[O.length - 1]) : new Uint16Array(ab, O[O.length - 1]));
const cu = (v, lo, s) => Math.max(0, Math.min(65535, Math.round((v - lo) / s * 65535)));
const pos = [], nor = [], uv = [], ix = [];
const vert = (x, y, z, nx, ny, nz, s, t) => { const l = Math.hypot(nx, ny, nz) || 1; pos.push(x, y, z); nor.push(Math.round(nx / l * 127), Math.round(ny / l * 127), Math.round(nz / l * 127)); uv.push(s, t); return nv + pos.length / 3 - 1; };
/* Medidas sacadas del casco (eje z = eslora, la proa con el espolón hacia +z; palo mayor en z ≈ 0,5, cubierta a y ≈ 3,5, tope a y = 20) */
const MZ = 0.5, YV = 17.2, YB = 6.4, W = 8.2, PANZA = 1.9, CX = 10, CY = 8, VS = 20 / 256;
/* vela: rejilla abombada hacia proa (viento de popa); arriba recta en la verga, la panza mayor hacia el pujamen */
const dz = (s, t) => PANZA * (1 - s * s) * Math.sin(Math.PI * (0.15 + 0.7 * t)) * (0.35 + 0.65 * t);
const pz = (s, t) => MZ + 0.45 + dz(s, t);
const base = [];
for (let j = 0; j <= CY; j++) for (let i = 0; i <= CX; i++) {
  const s = -1 + 2 * i / CX, t = j / CY, e = 0.02;
  const x = s * W * (1 - 0.04 * t), y = YV - (YV - YB) * t + 0.25 * (1 - s * s) * t, z = pz(s, t);
  const ax = 2 * W * e, az = pz(Math.min(1, s + e), t) - pz(Math.max(-1, s - e), t), by = -(YV - YB) * 2 * e, bz = pz(s, Math.min(1, t + e)) - pz(s, Math.max(0, t - e));
  const n = [0 * bz - az * by, az * 0 - ax * bz, ax * by - 0];   // (ax,0,az) × (0,by,bz)
  base.push(vert(x, y, z, n[0], n[1], n[2], (i / CX) * 0.98 + 0.01, VS + (1 - VS) * t * 0.99));
}
for (let j = 0; j < CY; j++) for (let i = 0; i < CX; i++) { const a = base[j * (CX + 1) + i], b = a + 1, c = a + CX + 1, d = c + 1; ix.push(a, c, b, b, c, d); }
/* verga: viga de madera de banda a banda, delante del palo */
const caja = (x0, x1, y0, y1, z0, z1) => { const C = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
  for (const [f, n] of [[[0, 1, 2, 3], [0, 0, -1]], [[5, 4, 7, 6], [0, 0, 1]], [[3, 2, 6, 7], [0, 1, 0]], [[4, 5, 1, 0], [0, -1, 0]], [[1, 5, 6, 2], [1, 0, 0]], [[4, 0, 3, 7], [-1, 0, 0]]]) {
    const k = f.map((c, m) => vert(...C[c], ...n, m === 0 || m === 3 ? 0.02 : 0.98, m < 2 ? 2 / 256 : 13 / 256)); ix.push(k[0], k[1], k[2], k[0], k[2], k[3]); } };
caja(-W - 0.9, W + 0.9, YV - 0.12, YV + 0.28, MZ + 0.25, MZ + 0.6);
/* escotas: dos cabos finos de los puños de la vela a la borda */
const cabo = (x0, y0, z0, x1, y1, z1) => { const r = 0.06; for (const [ox, oz] of [[r, 0], [0, r]]) { const k = [vert(x0 - ox, y0, z0 - oz, 0, 1, 0, 0.5, 6 / 256), vert(x0 + ox, y0, z0 + oz, 0, 1, 0, 0.5, 6 / 256), vert(x1 + ox, y1, z1 + oz, 0, 1, 0, 0.5, 9 / 256), vert(x1 - ox, y1, z1 - oz, 0, 1, 0, 0.5, 9 / 256)]; ix.push(k[0], k[1], k[2], k[0], k[2], k[3]); } };
for (const sx of [-1, 1]) cabo(sx * W * 0.96, YB + 0.05, pz(1, 1), sx * 3.1, 3.6, -5.5);
/* todo en la misma caja y rango de textura que la trirreme (la vela cabe dentro), así los vértices viejos no cambian */
const nn = pos.length / 3;
for (let i = 0; i < nn; i++) { P16.push(cu(pos[i * 3], q[0], q[3]), cu(pos[i * 3 + 1], q[1], q[4]), cu(pos[i * 3 + 2], q[2], q[5])); N.push(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]); T16.push(cu(uv[i * 2], q[6], q[8]), cu(uv[i * 2 + 1], q[7], q[9])); if (T1) T1.push(0, 0); }
const total = nv + nn, parts = [new Uint16Array(P16), new Int8Array(N), new Uint16Array(T16)]; if (T1) parts.push(new Uint16Array(T1));
parts.push(total < 65536 ? new Uint16Array(I.concat(ix)) : new Uint32Array(I.concat(ix)));
const off = []; let o = 0; const bufs = parts.map(p => Buffer.from(p.buffer, p.byteOffset, p.byteLength)); for (const b of bufs) { off.push(o); o += b.length; o += (4 - o % 4) % 4; }
const bin = Buffer.alloc(o); bufs.forEach((b, i) => b.copy(bin, off[i]));
fs.writeFileSync(path.join(dir, 'grie_nave.bin'), bin);
const vela = { tex: 'aqvila/nave_vela (CV1c, propia)', ao: null, norm: null, spec: null, mode: 0, start: I.length, count: ix.length, file: 'nave_vela.webp', aoFile: null, normFile: null, specFile: null };
idx.grie_nave = Object.assign({}, u, { groups: u.groups.concat([vela]), off, nv: total, verts: u.verts + ix.length, i32: total >= 65536 ? 1 : undefined, actor: u.actor + ' + vela cuadrada (AQVILA, CV1c)' });
fs.writeFileSync(ij, JSON.stringify(idx));
console.log('grie_nave:', (bin.length / 1024 | 0) + ' KB,', (idx.grie_nave.verts / 3) + ' triángulos (' + ix.length / 3 + ' de la vela)');
