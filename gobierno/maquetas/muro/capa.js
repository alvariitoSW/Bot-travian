/* AQVILA · OB-P1 · El manto corto (clámide) del hoplita, hecho por código (arte propio del proyecto; ver LICENSE.txt de esta carpeta).
   Un paño de 7 × 9 puntos que cuelga de los hombros por la espalda hasta los muslos, unos centímetros por fuera de la cota: se mide la espalda
   del propio soldado en reposo (sus vértices) y se le ata a los huesos del tronco (spine01 arriba … spine05 y root abajo), así que se mueve
   con él, en la misma textura de huesos (las filas del modelo y las posturas del muro). Del color del bando.
   Va por detrás: no llega al escudo (delante, a la izquierda) ni a los brazos (por fuera de su ancho). Una llamada de dibujo por bando y nivel. */
import { THREE } from '../../../js/gfx/models.js';

const SK = `attribute vec4 aSkinI; attribute vec4 aSkinW; attribute vec3 aCuadro; uniform sampler2D uHuesos;
mat4 huesoC(float h, int f) { int x = int(h + 0.5) * 3; vec4 a = texelFetch(uHuesos, ivec2(x, f), 0), b = texelFetch(uHuesos, ivec2(x + 1, f), 0), c = texelFetch(uHuesos, ivec2(x + 2, f), 0);
  return mat4(vec4(a.x, b.x, c.x, 0.0), vec4(a.y, b.y, c.y, 0.0), vec4(a.z, b.z, c.z, 0.0), vec4(a.w, b.w, c.w, 1.0)); }
mat4 pielC(int f) { return huesoC(aSkinI.x, f) * aSkinW.x + huesoC(aSkinI.y, f) * aSkinW.y; }
`;

export function crearCapa(nv, tex, color, cap) {
  const j = nv.j, H = n => j.huesos.indexOf(n), po = nv.geo.attributes.position.array, idx = nv.idx0 || nv.geo.index.array;
  /* la espalda: por bandas de altura, lo más atrás (−z) de la cota y la piel cerca del eje (|x| < 0,2) */
  const cuerpo = new Set(); let t = 0;
  for (const [nom, k] of Object.entries(j.piezas || {})) { if (/^(piel|cota|hombrera|manga|faldon|pteruges)/.test(nom)) for (let q = t * 3; q < (t + k) * 3; q++) cuerpo.add(idx[q]); t += k; }
  const espalda = y => { let z = 0; for (const v of cuerpo) { const vy = po[v * 3 + 1]; if (Math.abs(vy - y) < 0.06 && Math.abs(po[v * 3]) < 0.2) z = Math.min(z, po[v * 3 + 2]); } return z; };
  const NX = 7, NY = 9, P = [], I = [], SI = [], SW = [];
  const hb = [H('spine01'), H('spine02'), H('spine03'), H('spine04'), H('spine05'), H('root')].map(h => Math.max(0, h));
  for (let r = 0; r < NY; r++) {
    const v = r / (NY - 1), y = 1.42 - v * 0.7, ancho = 0.21 + 0.08 * v, zb = espalda(y) - 0.045 - 0.05 * v;
    /* peso: arriba los huesos altos del tronco; abajo, los bajos (cuelga de la cadera) */
    const k = Math.min(4.999, v * 5), a = Math.floor(k), w = k - a;
    for (let c = 0; c < NX; c++) { const u = c / (NX - 1) * 2 - 1, x = u * ancho; P.push(x, y, zb + 0.16 * u * u * (0.6 + 0.4 * v)); SI.push(hb[a], hb[Math.min(5, a + 1)], 0, 0); SW.push(1 - w, w, 0, 0); }
  }
  for (let r = 0; r < NY - 1; r++) for (let c = 0; c < NX - 1; c++) { const q = r * NX + c; I.push(q, q + NX, q + 1, q + 1, q + NX, q + NX + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  g.setAttribute('aSkinI', new THREE.Float32BufferAttribute(SI, 4)); g.setAttribute('aSkinW', new THREE.Float32BufferAttribute(SW, 4));
  const cu = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); cu.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aCuadro', cu);
  const mat = new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide });
  mat.onBeforeCompile = sh => {
    sh.uniforms.uHuesos = { value: tex };
    sh.vertexShader = SK + sh.vertexShader.replace('#include <beginnormal_vertex>', 'mat4 sk = pielC(int(aCuadro.x + 0.5)); if (aCuadro.z > 0.001) sk = sk * (1.0 - aCuadro.z) + pielC(int(aCuadro.y + 0.5)) * aCuadro.z;\n vec3 objectNormal = normalize(mat3(sk) * normal);')
      .replace('#include <begin_vertex>', 'vec3 transformed = (sk * vec4(position, 1.0)).xyz;');
  };
  mat.customProgramCacheKey = () => 'ob-p1-capa';
  const m = new THREE.InstancedMesh(g, mat, cap); m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return { malla: m, limpiar() { m.count = 0; },
    pon(m16, fa, fb, w) { const i = m.count; if (i >= cap) return; m.count++; m.instanceMatrix.array.set(m16, i * 16); m.instanceMatrix.needsUpdate = true; cu.setXYZ(i, fa, fb, w); cu.needsUpdate = true; } };
}
