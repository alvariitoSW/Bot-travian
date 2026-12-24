/* AQVILA · OB-P1 · El manto corto (clámide) del hoplita, hecho por código (arte propio del proyecto; ver LICENSE.txt de esta carpeta).
   Un paño de 7 × 9 puntos que cuelga de los hombros por la espalda hasta los muslos, unos centímetros por fuera de la cota: se mide la espalda
   del propio soldado en reposo (sus vértices) y se le ata a los huesos del tronco (spine01 arriba … spine05 y root abajo), así que se mueve
   con él, en la misma textura de huesos (las filas del modelo y las posturas del muro). Del color del bando.
   Va por detrás: no llega al escudo (delante, a la izquierda) ni a los brazos (por fuera de su ancho). Una llamada de dibujo por bando y nivel.
   Vuelta 3 (Fable): ya no es una tabla. El bajo se queda atrás cuando el hombre anda o embiste, ondea con el aire (cada uno a su aire) y
   tiene pliegues y el bajo sucio. Sin simulación: cuentas en el sombreador, con la velocidad de cada hombre (aMov) y el reloj (uT). */
import { THREE } from './models.js';

const SK = `attribute vec4 aSkinI; attribute vec4 aSkinW; attribute vec3 aCuadro; attribute vec2 aMez; attribute vec4 aMov; attribute vec2 aPano; uniform sampler2D uHuesos; uniform float uT; varying vec3 vPano;
mat4 huesoC(float h, int f) { int x = int(h + 0.5) * 3; vec4 a = texelFetch(uHuesos, ivec2(x, f), 0), b = texelFetch(uHuesos, ivec2(x + 1, f), 0), c = texelFetch(uHuesos, ivec2(x + 2, f), 0);
  return mat4(vec4(a.x, b.x, c.x, 0.0), vec4(a.y, b.y, c.y, 0.0), vec4(a.z, b.z, c.z, 0.0), vec4(a.w, b.w, c.w, 1.0)); }
mat4 pielC(int f) { return huesoC(aSkinI.x, f) * aSkinW.x + huesoC(aSkinI.y, f) * aSkinW.y; }
mat4 pielCF(float f) { float i = floor(f + 0.001), r = f - i; mat4 m = pielC(int(i + 0.5)); if (r > 0.004) m = m * (1.0 - r) + pielC(int(i + 1.5)) * r; return m; }
`;

export function crearCapa(nv, tex, color, cap) {
  const j = nv.j, H = n => j.huesos.indexOf(n), po = nv.geo.attributes.position.array, idx = nv.idx0 || nv.geo.index.array;
  /* la espalda: por bandas de altura, lo más atrás (−z) de la cota y la piel cerca del eje (|x| < 0,2) */
  const cuerpo = new Set(); let t = 0;
  for (const [nom, k] of Object.entries(j.piezas || {})) { if (/^(piel|cota|hombrera|manga|faldon|pteruges|cuerpo)/.test(nom)) for (let q = t * 3; q < (t + k) * 3; q++) cuerpo.add(idx[q]); t += k; }
  const espalda = y => { let z = 0; for (const v of cuerpo) { const vy = po[v * 3 + 1]; if (Math.abs(vy - y) < 0.06 && Math.abs(po[v * 3]) < 0.2) z = Math.min(z, po[v * 3 + 2]); } return z; };
  const NX = 9, NY = 11, P = [], I = [], SI = [], SW = [], PA = [];
  const hb = [H('spine01'), H('spine02'), H('spine03'), H('spine04'), H('spine05'), H('root')].map(h => Math.max(0, h));
  for (let r = 0; r < NY; r++) {
    const v = r / (NY - 1), ancho = 0.12 + 0.07 * Math.sqrt(v), zb0 = 0.06 + 0.04 * v;   /* recogido en el cuello, abre hacia abajo; separado de la espalda (que no se meta al echarse atrás) */
    /* peso: arriba los huesos altos del tronco; abajo, los bajos (cuelga de la cadera) */
    const k = Math.min(4.999, v * 5), a = Math.floor(k), w = k - a;
    for (let c = 0; c < NX; c++) { const u = c / (NX - 1) * 2 - 1, x = u * ancho, y = 1.44 - v * (0.40 + 0.08 * (1 - u * u))   /* corto: a la cintura, no tapa el cuerpo */, zb = espalda(y) - zb0; P.push(x, y, zb + 0.09 * u * u * (0.6 + 0.4 * v)); SI.push(hb[a], hb[Math.min(5, a + 1)], 0, 0); SW.push(1 - w, w, 0, 0); PA.push(u, v); }
  }
  for (let r = 0; r < NY - 1; r++) for (let c = 0; c < NX - 1; c++) { const q = r * NX + c; I.push(q, q + NX, q + 1, q + 1, q + NX, q + NX + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  g.setAttribute('aSkinI', new THREE.Float32BufferAttribute(SI, 4)); g.setAttribute('aSkinW', new THREE.Float32BufferAttribute(SW, 4)); g.setAttribute('aPano', new THREE.Float32BufferAttribute(PA, 2));
  const inst = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * n), n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; };
  const cu = inst(3, 'aCuadro'), mz = inst(2, 'aMez'), mo = inst(4, 'aMov'), uT = { value: 0 };
  const mat = new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide }), uBando = { value: new THREE.Color(color) };
  mat.onBeforeCompile = sh => {
    sh.uniforms.uHuesos = { value: tex }; sh.uniforms.uT = uT; sh.uniforms.uBando = uBando;
    sh.vertexShader = SK + sh.vertexShader.replace('#include <beginnormal_vertex>', `mat4 sk = pielCF(aCuadro.x); if (aCuadro.z > 0.001) sk = sk * (1.0 - aCuadro.z) + pielCF(aCuadro.y) * aCuadro.z;
  if (aMez.y > 0.001) sk = sk * (1.0 - aMez.y) + pielC(int(aMez.x + 0.5)) * aMez.y;
  /* el paño: cuelga (v = 0 arriba, 1 en el bajo). Se queda atrás al andar, ondea y hace pliegues a lo ancho */
  float v = aPano.y, v2 = v * v, fs = aMov.z * 6.283, vel = length(aMov.xy);
  float onda = sin(uT * (2.1 + aMov.z) + fs + v * 2.6) * (0.012 + 0.03 * min(1.0, vel)) + sin(uT * 5.3 + fs * 1.7 + aPano.x * 4.0 + v * 5.0) * 0.006 * (1.0 + 2.0 * min(1.0, vel));
  float pliegue = sin(aPano.x * 9.5 + fs) * 0.022 * v + sin(aPano.x * 17.0 + fs * 2.0 + uT * 0.6) * 0.008 * v;
  vec3 dPano = vec3(-aMov.x * 0.09 * v2 + sin(uT * 1.3 + fs) * 0.012 * v2, 0.02 * min(1.5, vel) * v2, -clamp(aMov.y, -1.0, 3.5) * 0.10 * v2 - aMov.w * 0.03 * v2 + onda * v + pliegue);
  vec3 nPano = normalize(normal + vec3(cos(aPano.x * 9.5 + fs) * 0.9 * v + cos(aPano.x * 17.0 + fs * 2.0 + uT * 0.6) * 0.5 * v, 0.0, 0.0));
  vPano = vec3(aPano, aMov.z);
  vec3 objectNormal = normalize(mat3(sk) * nPano);`)
      .replace('#include <begin_vertex>', 'vec3 transformed = (sk * vec4(position, 1.0)).xyz + mat3(sk) * dPano;');
    sh.fragmentShader = 'varying vec3 vPano; uniform vec3 uBando;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { /* lana: cada hombre, la suya (el color del bando ya lavado, parda o cruda), con hilo y pelusa */
    float q = fract(vPano.z * 13.7); vec3 lana = q < 0.45 ? uBando : q < 0.75 ? vec3(0.30, 0.22, 0.15) : vec3(0.50, 0.44, 0.34);
    diffuseColor.rgb = lana * (0.90 + 0.14 * sin(vPano.y * 140.0) * sin(vPano.x * 90.0 + vPano.z * 31.0));
    float pl = 0.5 + 0.5 * sin(vPano.x * 9.5 + vPano.z * 6.283); diffuseColor.rgb *= (0.72 + 0.36 * pl) * (0.86 + 0.28 * fract(vPano.z * 7.3));
    float sucio = smoothstep(0.55, 1.0, vPano.y + 0.12 * sin(vPano.x * 23.0 + vPano.z * 40.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.20, 0.15, 0.10), 0.55 * sucio); }`);
  };
  mat.customProgramCacheKey = () => 'ob-p1-capa-4';
  const m = new THREE.InstancedMesh(g, mat, cap); m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return { malla: m, limpiar(t) { m.count = 0; if (t != null) uT.value = t; },
    /* vL, vF: velocidad del hombre hacia su izquierda y hacia delante (m/s); sem: su semilla */
    pon(m16, fa, fb, w, mf = 0, mw = 0, vL = 0, vF = 0, sem = 0) { const i = m.count; if (i >= cap) return; m.count++; m.instanceMatrix.array.set(m16, i * 16); m.instanceMatrix.needsUpdate = true;
      cu.setXYZ(i, fa, fb, w); cu.needsUpdate = true; mz.setXY(i, mf, mw); mz.needsUpdate = true; mo.setXYZW(i, vL, vF, sem, 1); mo.needsUpdate = true; } };
}
