/* AQVILA — vista 3D de la ciudad nueva (CN3-C1). El DIBUJO viene de la maqueta gobierno/maquetas/ciudad3/vista.js; las REGLAS, de js/ciudad.js
   (estado E = Game.ciudadE(id)). La interfaz hacia ui.js no cambia: new CityView3D(host, {onPick}), update(city, id, sel, t), view, zoom, resize, meta, fichaTop.
   REAL (arte de 0 A.D., Wildfire Games, CC BY-SA 3.0): casas de nivel II a IV (casa, casa_b, casa_c, casa_d), foro, templo, mercado, almacén,
   aserradero, granja, cantera, mina, cuartel, establo, muelle, capilla de cruce (templo de Vesta reducido), muralla de piedra con torres y puertas,
   árboles, texturas del suelo y del agua, ciudadanos y tropas.
   INVENTADO por código: relieve y río (js/gfx/mundo.js), máscaras del suelo (calles, plaza, campos), mapa de calor, luz, chozas y tiendas de nivel I,
   andamios, empalizada, surco y arado, mojones de las puertas, puente y cañas. Los tintes (toba, encalado, teja vieja) retiñen piezas reales.
   Una sola vista a la vez: el estado vive en este módulo (como en la maqueta). El humo, la gente y el atrezo grandes son de CN11 (people() es provisional).
   Sin SLOTS ni recinto rectangular ni medallas: los edificios están donde los puso la ciudad (E.edificios) y las casas en sus parcelas. */
import { THREE } from './models.js';
import { preloadStatic, getStatic, CULTURA, bajar } from './statics.js';
import * as UN from './units.js';
import * as vida from './vida.js';
import * as Civicas from './civicas.js';          // CN15d: dique, arca del foro y (con tinteC) tejado por barrio
import * as trajin from './trajin.js';              // CN15b: cuadrilla de obra y recuas (lo escribe otro encargo)
import * as Fachadas from './fachadas.js';           // CN15a: puestos, toldos y ropa de la plaza y los barrios (lo escribe otro encargo)
import { crearRio, crearCielo, texturaRuido, texturasMundo, loadGroundTextures, crearSuelo3, GLSL_NUBES, tintesEstacion, OPC_SUELO } from './ground.js';
import { altura, RIO, NIVEL_RIO, azar, distRio, ponMar, ARX, zRio } from './mundo.js';
import * as CI from '../ciudad.js';
import * as Calles from '../calles.js';           // CD2a: calles con el dedo y el arquitecto (reglas)
import * as Calles3d from './calles3d.js';
import { crearBarra } from '../calles-ui.js';
import * as RS from './roma-siglo.js';
import { ESTILO as ES, elige } from './estilo.js';            // 28/12: tres aspectos nuevos a elegir (?estilo=…); null = como siempre
import { PIEZAS as PIEZAS_E, FORMAS } from './casas-estilo.js';
import * as Campos from './campos.js';          // CI1-8: campos de trigo en franjas alrededor de la ciudad (solo vista)          // CI1: Roma de su siglo (templo toscano, muralla de toba, ínsulas, tabernas); RS.ROMA_SIGLO = false la apaga
const { PUENTE } = CI;
const D = window.DATA;

const ASSETS = 'assets/static/', HORIZ = '#e0c698';
let renderer = null, host = null;                  // el renderer y el contenedor los crea CityView3D
const scene = new THREE.Scene(); scene.background = new THREE.Color(HORIZ); scene.fog = new THREE.FogExp2(HORIZ, 0.00022);
const U = { uRuido: { value: null }, uTiempo: { value: 0 }, uPlano: { value: 0 } };          /* CV4a: uPlano = 0 de cerca, 1 en la vista de plano */

/* ---------- carga (copiado de ciudad2) ---------- */
const esperas = [], texs = new Map();
function textura(file, datos) {
  if (texs.has(file)) return texs.get(file);
  const t = new THREE.Texture(); t.flipY = false; if (!datos) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; texs.set(file, t);
  esperas.push(new Promise(ok => { const im = new Image(); im.onload = () => { t.image = im; t.needsUpdate = true; ok(); }; im.onerror = () => { console.warn('Falta la textura ' + file); ok(); }; im.src = ASSETS + file; }));
  return t;
}
const pieza = k => griegas.get(k) || (RS.esPieza(k) ? RS.pieza(k) : getStatic(k));

/* CD7: templo y bouleuterion griegos hechos con Meshy (assets/edificios-griegos, tools/aligerar_edificios_griegos.mjs).
   Solo en ciudades de cultura 'grie'; si no cargan, quedan las piezas de 0 A.D. Lector de .glb mínimo: una malla en flotantes y su textura. */
const GRIEGAS = { grie_templo_m: 'assets/edificios-griegos/templo.glb', grie_bouleuterion: 'assets/edificios-griegos/curia.glb', ald_plebeyo: 'assets/personajes/plebeyo.glb', ald_plebeya: 'assets/personajes/plebeya.glb', ald_artesano: 'assets/personajes/artesano.glb', ald_artesana: 'assets/personajes/artesana.glb' };      // PN3b2: los cuatro últimos son los aldeanos (Meshy, assets/personajes)
const griegas = new Map();
async function piezaGLB(clave, url) {
  const buf = await bajar(url), dv = new DataView(buf); let off = 12, js = null, bin = 0;
  while (off + 8 <= buf.byteLength) { const n = dv.getUint32(off, true), t = dv.getUint32(off + 4, true); if (t === 0x4E4F534A) js = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, off + 8, n))); else if (t === 0x004E4942) bin = off + 8; off += 8 + n; }
  const TIPO = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5122: Int16Array, 5120: Int8Array }, NC = { SCALAR: 1, VEC2: 2, VEC3: 3 }, MAXN = { 5122: 32767, 5120: 127, 5123: 65535 };
  const acc = i => { const a = js.accessors[i], v = js.bufferViews[a.bufferView], T = TIPO[a.componentType], n = NC[a.type], o = bin + (v.byteOffset || 0) + (a.byteOffset || 0); let r; if (!v.byteStride) r = new T(buf.slice(o, o + a.count * n * T.BYTES_PER_ELEMENT)); else { r = new T(a.count * n); for (let k = 0; k < a.count; k++) r.set(new T(buf.slice(o + k * v.byteStride, o + k * v.byteStride + n * T.BYTES_PER_ELEMENT)), k * n); }
    if (a.normalized && MAXN[a.componentType]) { const f = new Float32Array(r.length); for (let k = 0; k < r.length; k++) f[k] = Math.max(r[k] / MAXN[a.componentType], -1); return f; } return r; };      // PN3b2: lee también modelos cuantizados (KHR_mesh_quantization: los de assets/personajes)      // con o sin entrelazar
  const pr = js.meshes[0].primitives[0], geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(acc(pr.attributes.POSITION), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(acc(pr.attributes.NORMAL), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(acc(pr.attributes.TEXCOORD_0), 2));
  geo.setIndex(new THREE.BufferAttribute(acc(pr.indices), 1)); { const nd = js.nodes && js.nodes[0]; if (nd && (nd.translation || nd.scale)) { const M = new THREE.Matrix4().compose(new THREE.Vector3(...(nd.translation || [0, 0, 0])), new THREE.Quaternion(), new THREE.Vector3(...(nd.scale || [1, 1, 1]))); geo.applyMatrix4(M); } }      // la transformación del nodo (cuantizados)
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  const im = js.images[js.textures[js.materials[pr.material].pbrMetallicRoughness.baseColorTexture.index].source], v = js.bufferViews[im.bufferView];
  const tex = new THREE.Texture(await createImageBitmap(new Blob([new Uint8Array(buf, bin + (v.byteOffset || 0), v.byteLength)], { type: im.mimeType }))); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.needsUpdate = true;
  const b = geo.boundingBox; griegas.set(clave, { key: clave, parts: [{ geo, tex, file: 'meshy_' + clave, mode: 0, maps: {} }], bb: [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z] });
}
const cargarGriegas = () => Promise.all(Object.entries(GRIEGAS).map(([k, u]) => piezaGLB(k, u).catch(e => console.warn('Sin pieza griega ' + k, e))));
const romaS = () => RS.ROMA_SIGLO && cul === 'roma';          // CI1: piezas de la Roma de 280–146 a.C. solo en la cultura romana

/* ---------- material de edificio (copiado de ciudad2, piel romana): Lambert + AO + tinte de muro y teja por ejemplar ---------- */
const PIEL = { equipo: '#6d4a38', desat: 0.28, tejaSat: 0.56, base: 0.62 };
const mats = new Map();
function material(p, o = {}) {
  const id = [p.file, p.mode, p.maps.ao || '', o.arbol ? 'a' : '', o.sinTeja ? 's' : '', p.alfa || ''].join('|'); if (mats.has(id)) return mats.get(id);
  const m = new THREE.MeshLambertMaterial({ map: p.tex || textura(p.file), side: p.lado !== undefined ? p.lado : THREE.DoubleSide, alphaTest: p.mode === 2 ? (p.alfa || 0.45) : 0 });
  if (p.maps.ao) { m.aoMap = textura(p.maps.ao, true); m.aoMap.channel = 1; m.aoMapIntensity = 1.0; }
  const equipo = new THREE.Color(PIEL.equipo);
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uEquipo: { value: equipo }, uRuido: U.uRuido, uTiempo: U.uTiempo, uPlano: U.uPlano });
    sh.vertexShader = 'attribute vec3 aMuro; attribute vec4 aTeja; varying vec3 vMuro; varying vec4 vTeja; varying float vAlt, vUp; varying vec3 vWP;\n' + sh.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vMuro = aMuro; vTeja = aTeja; vAlt = position.y; vUp = abs(normalize(mat3(instanceMatrix) * normal).y);')
      .replace('#include <project_vertex>', '#include <project_vertex>\n vWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = `uniform vec3 uEquipo; uniform float uPlano; varying vec3 vMuro; varying vec4 vTeja; varying float vAlt, vUp; varying vec3 vWP;\n${GLSL_NUBES}\n` + sh.fragmentShader.replace('#include <map_fragment>', `
      vec4 tx = texture2D(map, vMapUv);
      ${p.mode === 1 ? 'tx.rgb = mix(uEquipo, tx.rgb, tx.a);' : p.mode === 2 ? 'diffuseColor.a *= tx.a;' : ''}
      float lum = dot(tx.rgb, vec3(0.3, 0.59, 0.11));
      ${o.arbol ? 'vec3 c = mix(vec3(lum), tx.rgb, 0.62) * vMuro;' : `
      float rojo = smoothstep(0.05, 0.16, tx.r - tx.g * 1.12);
      float teja = ${o.sinTeja ? '0.0' : 'rojo * smoothstep(0.12, 0.3, vUp)'};
      vec3 muro = mix(tx.rgb, vec3(lum), ${PIEL.desat.toFixed(2)});
      muro = mix(muro, vec3(0.30 + 0.62 * pow(lum, 0.7)), vTeja.a * (1.0 - rojo)) * vMuro;
      vec3 tj = mix(vec3(lum), tx.rgb, ${PIEL.tejaSat.toFixed(2)}) * vTeja.rgb;
      tj = mix(tj, vec3(0.86, 0.36, 0.22) * (0.55 + 0.9 * lum) * mix(vec3(1.0), vTeja.rgb, 0.9), uPlano * 0.8);      /* CV4a: en plano, teja de barro viva (de cerca, la de siempre) */
      muro = mix(muro, muro * vec3(1.12, 1.08, 0.98), uPlano);
      vec3 c = mix(muro, tj, teja);
      c *= mix(${PIEL.base.toFixed(2)}, 1.0, max(teja, smoothstep(-0.5, 5.5, vAlt + (lum - 0.5) * 2.0)));`}
${ES && !o.arbol ? `
      { float tj2 = teja * ${o.sinTeja ? '0.0' : '1.0'}; vec3 mu = mix(tx.rgb, vec3(lum), 0.12) * vMuro * ${p.file === RS.ATLAS ? '1.0' : '1.35'}; c = mix(mu, vTeja.rgb * clamp(${ES.tinta ? 'mix(1.0, lum / 0.17, 0.35)' : 'lum / 0.17'}, 0.35, 1.9), tj2); c *= mix(${ES.tinta ? '0.9' : '0.72'}, 1.0, max(tj2, smoothstep(-0.5, 3.0, vAlt))); }` : ''}
      diffuseColor.rgb *= c * mix(${ES ? `max(nubes(vWP), ${ES.nubes.toFixed(2)})` : 'nubes(vWP)'}, 1.0, uPlano);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      ${ES && ES.brillo && p.file === RS.ATLAS ? `{ vec2 a = vMapUv * 4.0, l = fract(a); float ven = step(1.0, a.y) * step(a.y, 2.0) * step(a.x, 1.0) * step(0.38, l.x) * step(l.x, 0.62) * step(0.26, l.y) * step(l.y, 0.62);
        float ti = step(1.0, a.y) * step(a.y, 2.0) * step(1.0, a.x) * step(a.x, 2.0) * step(0.17, l.x) * step(l.x, 0.83) * step(0.26, l.y) * (1.0 - smoothstep(0.012, 0.03, lum));
        float hz = fract(sin(dot(floor(vWP / 2.7), vec3(12.99, 78.23, 37.72))) * 43758.5); totalEmissiveRadiance += vec3(3.0, 1.35, 0.34) * (ven * step(0.42, hz) * (0.7 + 0.6 * hz) + ti * 0.75); }` : ''}`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n #ifdef USE_AOMAP\n reflectedLight.directDiffuse *= mix(1.0, ambientOcclusion, 0.55);\n #endif');
  };
  m.customProgramCacheKey = () => 'q1k|' + id;
  if (p.mode === 2) { m.userData.prof = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.map, alphaTest: 0.45, side: THREE.DoubleSide }); }
  mats.set(id, m); return m;
}
/* versión ligera de una pieza (copiado de ciudad2): quita los trozos sueltos pequeños y, si se pide, los triángulos diminutos */
const ligeras = new Map();
function ligera(clave, diagMin, areaFrac = 0) {
  const id = clave + '|' + diagMin + '|' + areaFrac; if (ligeras.has(id)) return ligeras.get(id);
  /* las piezas indexadas (tools/indexar_static.mjs) se abren antes: aquí se leen los triángulos de tres en tres vértices. Sin esto, de lejos salían casas y murallas arrugadas */
  const st0 = pieza(clave), st = { ...st0, parts: st0.parts.map(p => p.geo.index ? { ...p, geo: p.geo.toNonIndexed() } : p) }, par = [], idv = new Map(), tri = [], f = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  st.parts.forEach((p, pi) => { const A = p.geo.attributes.position.array; for (let i = 0; i + 8 < A.length; i += 9) { const v = [0, 3, 6].map(k => { const key = Math.round(A[i + k] * 50) + ',' + Math.round(A[i + k + 1] * 50) + ',' + Math.round(A[i + k + 2] * 50); let n = idv.get(key); if (n === undefined) { n = par.length; par.push(n); idv.set(key, n); } return n; }); par[f(v[1])] = f(v[0]); par[f(v[2])] = f(v[0]);
    const ax = A[i + 3] - A[i], ay = A[i + 4] - A[i + 1], az = A[i + 5] - A[i + 2], bx = A[i + 6] - A[i], by = A[i + 7] - A[i + 1], bz = A[i + 8] - A[i + 2]; tri.push({ pi, i: i / 3, v: v[0], area: Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) }); } });
  const caja = new Map(); for (const t of tri) { const c = f(t.v), A = st.parts[t.pi].geo.attributes.position.array; let b = caja.get(c); if (!b) caja.set(c, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); for (let k = t.i * 3; k < t.i * 3 + 9; k += 3) for (let d = 0; d < 3; d++) { b[d] = Math.min(b[d], A[k + d]); b[d + 3] = Math.max(b[d + 3], A[k + d]); } }
  let vivos = tri.filter(t => { const b = caja.get(f(t.v)); return Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) >= diagMin; });
  if (areaFrac) { const tot = vivos.reduce((s, t) => s + t.area, 0), ord = vivos.slice().sort((a, b) => a.area - b.area), fuera = new Set(); let s = 0; for (const t of ord) { s += t.area; if (s > tot * areaFrac) break; fuera.add(t); } vivos = vivos.filter(t => !fuera.has(t)); }
  const parts = st.parts.map((p, pi) => { const keep = vivos.filter(t => t.pi === pi); if (!keep.length) return null; const geo = new THREE.BufferGeometry(); for (const nombre in p.geo.attributes) { const a = p.geo.attributes[nombre], is = a.itemSize, arr = new a.array.constructor(keep.length * 3 * is); keep.forEach((t, k) => arr.set(a.array.subarray(t.i * is, (t.i + 3) * is), k * 3 * is)); geo.setAttribute(nombre, new THREE.BufferAttribute(arr, is, a.normalized)); } return { ...p, geo }; }).filter(Boolean);
  const r = { key: clave, parts, bb: st.bb }; ligeras.set(id, r); return r;
}
/* cartel de un árbol (copiado de ciudad2): su perfil horneado en una textura pequeña, sobre dos planos cruzados */
const hornos = [];
function cartel(clave) {
  const st = pieza(clave), b = st.bb, w = Math.max(b[3] - b[0], b[5] - b[2]), cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2, h = b[4] - b[1], AN = 128, AL = Math.min(512, Math.max(64, Math.round(AN * h / w / 16) * 16));
  const rt = new THREE.WebGLRenderTarget(AN, AL, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  hornos.push(() => { const esc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 300); cam.position.set(cx, (b[1] + b[4]) / 2, cz + 100); cam.lookAt(cx, (b[1] + b[4]) / 2, cz);
    for (const p of st.parts) esc.add(new THREE.Mesh(p.geo, new THREE.MeshBasicMaterial({ map: textura(p.file), alphaTest: p.mode === 2 ? 0.45 : 0, side: THREE.DoubleSide })));
    const ca = new THREE.Color(), al = renderer.getClearAlpha(); renderer.getClearColor(ca); renderer.setRenderTarget(rt); renderer.setClearColor('#1c2410', 0); renderer.clear(); renderer.render(esc, cam);
    const px = new Uint8Array(AN * AL * 4), med = [0, 0, 0]; let np = 0; renderer.readRenderTargetPixels(rt, 0, 0, AN, AL, px); for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 128) { med[0] += px[i]; med[1] += px[i + 1]; med[2] += px[i + 2]; np++; }
    if (np) { renderer.setClearColor(new THREE.Color(med[0] / np / 255, med[1] / np / 255, med[2] / np / 255), 0); renderer.clear(); renderer.render(esc, cam); }
    renderer.setRenderTarget(null); renderer.setClearColor(ca, al); });
  const geo = new THREE.BufferGeometry(), P = [], UV = [], N = [];
  for (const [dx, dz] of [[1, 0], [0, 1]]) for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1], [1, 0], [-1, 0], [1, 1], [1, 1], [-1, 0], [-1, 1]]) { P.push(cx + dx * u * w / 2, b[1] + v * h, cz + dz * u * w / 2); UV.push(u * 0.5 + 0.5, v); N.push(0, 1, 0); }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  return { key: clave, parts: [{ geo, tex: rt.texture, file: 'cartel_' + clave, mode: 2, maps: {}, alfa: 0.3, lado: THREE.FrontSide }], bb: st.bb };
}
/* lote (adaptado de ciudad2): cupo fijo de ejemplares de una pieza; poner() cambia el contenido; repartir() deja en cada nivel de
   detalle solo los que se ven con la cámara del momento */
const lotes = [];
class Lote {
  constructor(clave, niveles, cupo, o) {
    const b = niveles[0].bb; this.rb = 0.5 * Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]); this.cy = (b[1] + b[4]) / 2; this.clave = clave; this.cortes = o.cortes || []; this.cupo = cupo; this.n = 0;
    this.M = new Float32Array(cupo * 16); this.aM = new Float32Array(cupo * 3); this.aT = new Float32Array(cupo * 4); this.E = new Float32Array(cupo * 4);
    this.niv = niveles.map(st => { const iM = new THREE.InstancedBufferAttribute(new Float32Array(cupo * 16), 16), iA = new THREE.InstancedBufferAttribute(new Float32Array(cupo * 3), 3), iT = new THREE.InstancedBufferAttribute(new Float32Array(cupo * 4), 4); for (const a of [iM, iA, iT]) a.setUsage(THREE.DynamicDrawUsage);
      const mallas = st.parts.map(p => { const geo = p.geo.clone(); geo.setAttribute('aMuro', iA); geo.setAttribute('aTeja', iT); const mat = material(p, o), im = new THREE.InstancedMesh(geo, mat, cupo); im.count = 0; im.instanceMatrix = iM; im.frustumCulled = false; im.castShadow = o.sombra !== false && !p.tex; im.receiveShadow = true; if (mat.userData.prof) im.customDepthMaterial = mat.userData.prof; (o.escena || scene).add(im); return im; });
      return { iM, iA, iT, mallas, n: 0 }; });
    if (!o.escena) lotes.push(this);
  }
  poner(lista) { const n = this.n = Math.min(lista.length, this.cupo); for (let i = 0; i < n; i++) { const e = lista[i]; e.m.toArray(this.M, i * 16); this.aM.set(e.muro || [1, 1, 1], i * 3); this.aT.set(e.teja || [1, 1, 1, 0], i * 4); const s = e.m.getMaxScaleOnAxis(), el = e.m.elements; this.E.set([el[12], el[13] + this.cy * s, el[14], this.rb * s], i * 4); } }
  repartir(fr, cam, kf, todo) {
    const E = this.E, P = fr.planes, nv = this.niv, c0 = this.cortes[0] || 0, c1 = this.cortes[1] || 0, ult = nv.length - 1, M = this.M, aM = this.aM, aT = this.aT; for (const v of nv) v.n = 0;
    for (let i = 0; i < this.n; i++) { const x = E[i * 4], y = E[i * 4 + 1], z = E[i * 4 + 2], r = E[i * 4 + 3]; let k = 0;
      if (todo) { if (Math.abs(x) > 640 || Math.abs(z + 70) > 640) continue; if (this.cortes.length > 1) k = 1; /* pase de sombra: solo lo que cae en el mapa, y casas y muralla en su versión ligera */ } else { let fuera = false; for (let j = 0; j < 6; j++) { const pl = P[j]; if (pl.normal.x * x + pl.normal.y * y + pl.normal.z * z + pl.constant < -r) { fuera = true; break; } } if (fuera) continue;
        const s = r * kf / Math.max(1, Math.hypot(x - cam.x, y - cam.y, z - cam.z)); k = s >= c0 ? 0 : s >= c1 ? Math.min(1, ult) : ult; }
      const v = nv[k], j = v.n++, dM = v.iM.array, dA = v.iA.array, dT = v.iT.array; for (let q = 0; q < 16; q++) dM[j * 16 + q] = M[i * 16 + q]; for (let q = 0; q < 3; q++) dA[j * 3 + q] = aM[i * 3 + q]; for (let q = 0; q < 4; q++) dT[j * 4 + q] = aT[i * 4 + q]; }
    for (const v of nv) { for (const m of v.mallas) m.count = v.n; if (v.n) for (const a of [v.iM, v.iA, v.iT]) { a.clearUpdateRanges(); a.addUpdateRange(0, v.n * a.itemSize); a.needsUpdate = true; } }
  }
}
const tris1 = k => { const st = pieza(k); return st ? st.parts.reduce((s, p) => s + (p.geo.index || p.geo.attributes.position).count / 3, 0) : 0; };
function lote(clave, cupo, o = {}) { const st = pieza(clave); if (!st) { console.warn('Falta la pieza ' + clave); return { poner() {}, n: 0 }; }
  const niveles = [st, ...(o.ligeras || []).map(a => ligera(clave, a[0], a[1]))]; if (o.cartel) niveles.push(cartel(clave)); return new Lote(clave, niveles, cupo, o); }
const _q = new THREE.Quaternion(), _e = new THREE.Euler();
const matriz = (x, y, z, giro, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q.setFromEuler(_e.set(0, giro, 0)), new THREE.Vector3(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz));
const suelo = (x, z, r = 6) => Math.min(altura(x, z), altura(x + r, z), altura(x - r, z), altura(x, z + r), altura(x, z - r));
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function tinte(a, b) {                                   // muro y teja de cada casa (el romano de ciudad2). a: 0 toba … 1 encalado
  const v = 0.9 + 0.2 * ((a * 7.13) % 1), muro = a < 0.45 ? lerp3([0.80, 0.70, 0.58], [0.92, 0.80, 0.64], a / 0.45) : a < 0.75 ? [0.96, 0.84, 0.62] : [0.98, 0.95, 0.88], cal = a < 0.45 ? 0.1 : a < 0.75 ? 0.35 : 0.8;
  const teja = b < 0.4 ? [1.12, 0.98, 0.9] : b < 0.78 ? [0.98, 0.9, 0.84] : [0.76, 0.7, 0.66]; return { muro: muro.map(x => x * v), teja: [...teja, cal] };
}

/* cultura de la ciudad: E.cultura 'roma'|'grie'|'cart' (si falta, 'roma' y todo queda como siempre); E.tinte = cultura de origen en ciudades romanas */
const CASAS_C = { roma: ['casa', 'casa_b', 'casa_c', 'casa_d'], grie: ['grie_casa', 'grie_casa_b', 'grie_casa_c', 'grie_casa_d', 'grie_casa_e'], cart: ['cart_casa', 'cart_casa_b', 'cart_casa_c'] };
const ESC_C = { roma: 1, grie: 1.06, cart: 1.17 };            // las casas griegas y púnicas de 0 A.D. son algo menores
const TEMPLO_C = { grie: ['grie_templo', 1.09], cart: ['cart_templo', 1.02] };
const TEMPLO_PZ = ['grie_templo', 'cart_templo', 'grie_templo_m', 'grie_bouleuterion'];
/* CD7: en las ciudades griegas, templo y curia (bouleuterion) de Meshy si cargaron; si no, lo de siempre */
const GRIE_M = { templo: ['grie_templo_m', 1.09], curia: ['grie_bouleuterion', 1.0], foro: ['grie_bouleuterion', 0.95] };      // PN3b: el ágora de la polis es el bouleuterion (no el foro romano)
function piezaGriega(tipo, d) { const g = cul === 'grie' && GRIE_M[tipo] && (tipo !== 'foro' || (E && E.sitioLibre)) && GRIE_M[tipo]; return g && L[g[0]] && L[g[0]].niv ? [g[0], g[1], d[2], d[3]] : null; }
const TINTE_O = { galos: { m: [0.97, 1.03, 0.94], t: [0.96, 1.02, 0.95] }, iberos: { m: [1.04, 0.97, 0.86], t: [1.03, 0.96, 0.88] }, etruscos: { m: [1.03, 0.96, 0.92], t: [1.04, 0.95, 0.9] }, campanos: { m: [1.02, 1.0, 0.94], t: [1.0, 0.98, 0.94] }, mamertinos: { m: [1.0, 0.97, 0.93], t: [1.0, 0.97, 0.94] } };
let cul = 'roma', tinteO = null;
function tinteBase(a, b) {                               // muro y teja por cultura (grie y cart: la función tinte() de gobierno/maquetas/ciudad2)
  const v = 0.9 + 0.2 * ((a * 7.13) % 1), cx = familia() === CASAS_C.roma ? 'roma' : cul;
  if (cx === 'grie') { let muro = a < 0.7 ? lerp3([1.12, 1.06, 0.94], [1.04, 0.95, 0.80], a / 0.7) : [0.98, 0.84, 0.64], teja = b < 0.5 ? [1.12, 1.02, 0.92] : b < 0.85 ? [0.98, 0.94, 0.88] : [0.8, 0.76, 0.72];
    if (esPolis()) { muro = lerp3(muro, [1.14, 1.1, 1.02], 0.4); teja = lerp3(teja, [1.24, 0.8, 0.62], 0.55); }      // CV1: en la polis, muro más claro y teja rojiza
    return { muro: muro.map(x => x * v), teja: [...teja, a < 0.7 ? 0.85 : 0.4] }; }
  if (cx === 'cart') { const muro = a < 0.3 ? [0.98, 0.92, 0.80] : a < 0.8 ? lerp3([0.98, 0.84, 0.60], [0.88, 0.72, 0.52], (a - 0.3) / 0.5) : [0.82, 0.66, 0.50]; return { muro: muro.map(x => x * v), teja: [0.9, 0.86, 0.8, a < 0.3 ? 0.7 : 0.25] }; }
  const r = tinte(a, b); if (!tinteO) return r; return { muro: r.muro.map((x, i) => x * tinteO.m[i]), teja: [r.teja[0] * tinteO.t[0], r.teja[1] * tinteO.t[1], r.teja[2] * tinteO.t[2], r.teja[3]] };
}
/* CN15a: tono por barrio. nb = nivel del barrio (1..4), arr = parcela de arrabal. Solo cambia el color (cero triángulos); sin nb o con el interruptor apagado, igual que antes.
   Rico: más encalado y teja roja. Pobre y arrabal: más toba y teja vieja. Se aplica sobre el tinte de cultura, sin romperlo. */
const MURO_RICO = [0.98, 0.95, 0.88], TEJA_RICA = [1.12, 0.92, 0.84], MURO_POBRE = [0.84, 0.76, 0.62], TEJA_VIEJA = [0.8, 0.76, 0.72];
/* CN15d: barrio con tejas (E.barrios[i].tejas): el tejado se pasa a teja roja y nueva. Sin ese dato no cambia nada. */
const TEJA_NUEVA = [1.2, 0.74, 0.58, 0.95];
function tinteC(a, b, nb, arr, tej) { const r = tinteC0(a, b, nb, arr); return tej && Civicas.CIVICAS_TEJADO ? { muro: r.muro, teja: r.teja.map((x, i) => x + (TEJA_NUEVA[i] - x) * 0.85) } : r; }
function tinteC0(a, b, nb, arr) {
  const r = tinteBase(a, b); if (!Fachadas.FACHADAS_BARRIO || (nb === undefined && !arr)) return r;
  const k = arr ? -0.22 : nb >= 3 ? (nb - 2) * 0.14 : nb <= 1 ? -0.14 : 0; if (!k) return r;
  const mc = k > 0 ? MURO_RICO : MURO_POBRE, tc = k > 0 ? TEJA_RICA : TEJA_VIEJA, w = Math.abs(k);
  return { muro: r.muro.map((x, i) => x + (mc[i] - x) * w), teja: [r.teja[0] + (tc[0] - r.teja[0]) * w, r.teja[1] + (tc[1] - r.teja[1]) * w, r.teja[2] + (tc[2] - r.teja[2]) * w, Math.max(0, Math.min(1, r.teja[3] + k * 0.5))] };
}
/* CN17: tinte suave por carácter del barrio (foro marfil, ribera fresca, loma cálida, llano sin cambio). Solo color. */
const TINTE_CAR = { foro: [1.04, 1.03, 1.0], ribera: [0.94, 0.98, 1.04], loma: [1.05, 0.99, 0.9] };
function tinteK(a, b, nb, arr, tej, car) { const r = tinteC(a, b, nb, arr, tej), k = Fachadas.FACHADAS_BARRIO && TINTE_CAR[car]; return k ? { muro: r.muro.map((x, i) => x * k[i]), teja: r.teja } : r; }
/* familia de casas de la cultura; si falta alguna pieza, vuelve a las romanas */
const familia = () => { const f = CASAS_C[cul].filter(k => pieza(k)); return f.length === CASAS_C[cul].length ? f : CASAS_C.roma; };

/* ---------- bultos por código: cajas y conos de un color, en una malla (copiado de ciudad2) ---------- */
class Bulto { constructor() { this.p = []; this.n = []; this.c = []; }
  add(geo, col, m) { const g = geo.index ? geo.toNonIndexed() : geo; if (m) g.applyMatrix4(m); const P = g.attributes.position, N = g.attributes.normal, c = new THREE.Color(col); for (let i = 0; i < P.count; i++) { this.p.push(P.getX(i), P.getY(i), P.getZ(i)); this.n.push(N.getX(i), N.getY(i), N.getZ(i)); this.c.push(c.r, c.g, c.b); } }
  caja(w, h, d, x, y, z, col, giro = 0, rx = 0, rz = 0) { this.add(new THREE.BoxGeometry(w, h, d), col, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q.setFromEuler(_e.set(rx, giro, rz, 'YXZ')), new THREE.Vector3(1, 1, 1))); }
  cono(r, h, seg, x, y, z, col, sy = 1, giro = 0, sx = 1, sz = 1) { this.add(new THREE.ConeGeometry(r, h, seg), col, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q.setFromEuler(_e.set(0, giro, 0)), new THREE.Vector3(sx, sy, sz))); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); return g; } }
const matBulto = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });

/* ---------- cámara: gira alrededor de un punto del suelo (de la maqueta; el tamaño es el del contenedor, no el de la ventana) ---------- */
export const cam = { tx: 0, tz: -20, d: 640, az: 0, el: 0 };
const PLANO_EL = 86, PLANO_MARGEN = 1.03, PLANO_DMIN = 110, PLANO_PAN = 1.15;  /* CD1a: cenital (86°); la urbe llena el ancho; acercar hasta d=110; el arrastre se limita a la urbe y sus campos */ let planoBaseOn = false; const PLANO_ALT = 0;          /* CV4a: margen 1,22 (antes 1,7): la urbe llena el ancho y deja una franja de campos */                               // CV1: elevación de la vista de plano, en grados
const camara = new THREE.PerspectiveCamera(38, 1, 2, 20000);
const vista = { w: 1, h: 1 };                      // tamaño del lienzo
let desvio = 0;                                    // desplazamiento vertical de la imagen (para dejar sitio a la ficha)
export function ponerCamara() {
  cam.d = Math.max(cam.dMin || 30, Math.min(cam.dMax || 1050, cam.d)); cam.tx = Math.max(-430, Math.min(430, cam.tx)); cam.tz = Math.max(-440, Math.min(400, cam.tz));
  if (cam.pan) { const dx = cam.tx - cam.pan.x, dz = cam.tz - cam.pan.z, dd = Math.hypot(dx, dz), m = cam.pan.r; if (dd > m) { cam.tx = cam.pan.x + dx / dd * m; cam.tz = cam.pan.z + dz / dd * m; } }
  const k = Math.min(1, Math.max(0, (cam.d - 120) / 700)); cam.el = cam.elF || (21 + 13 * k * (2 - k)) * Math.PI / 180;
  const ty = altura(cam.tx, cam.tz); camara.position.set(cam.tx + Math.sin(cam.az) * Math.cos(cam.el) * cam.d, ty + Math.sin(cam.el) * cam.d, cam.tz + Math.cos(cam.az) * Math.cos(cam.el) * cam.d);
  camara.position.y = Math.max(camara.position.y, altura(camara.position.x, camara.position.z) + 2);
  camara.lookAt(cam.tx, ty, cam.tz);
  camara.aspect = vista.w / vista.h; camara.fov = vista.w < vista.h ? 50 : 38;
  if (desvio) camara.setViewOffset(vista.w, vista.h, 0, desvio, vista.w, vista.h); else camara.clearViewOffset();
  camara.updateProjectionMatrix(); camara.updateMatrixWorld();
}
const _ray = new THREE.Raycaster(), _v2 = new THREE.Vector2(), _v3 = new THREE.Vector3();
/* punto del suelo bajo un punto de la pantalla (px, py en coordenadas de la ventana, como clientX/clientY); marcha por el rayo hasta cruzar el relieve */
export function sueloEn(px, py) { const r = host.getBoundingClientRect(); _v2.set((px - r.left) / vista.w * 2 - 1, -((py - r.top) / vista.h) * 2 + 1); _ray.setFromCamera(_v2, camara); const o = _ray.ray.origin, d = _ray.ray.direction; if (d.y > -0.02) return null;
  let t0 = 0, t1 = 0; for (let t = 5; t < 6000; t += 8) { const y = o.y + d.y * t; if (y < altura(o.x + d.x * t, o.z + d.z * t)) { t1 = t; t0 = t - 8; break; } if (y < -20) return null; } if (!t1) return null;
  for (let i = 0; i < 8; i++) { const t = (t0 + t1) / 2; if (o.y + d.y * t < altura(o.x + d.x * t, o.z + d.z * t)) t1 = t; else t0 = t; } return [o.x + d.x * t1, o.z + d.z * t1]; }
/* un punto del suelo en la pantalla (coordenadas de la ventana) */
export function aPantalla(x, z, dy = 0) { const r = host.getBoundingClientRect(); _v3.set(x, altura(x, z) + dy, z).project(camara); return { x: r.left + (_v3.x + 1) / 2 * vista.w, y: r.top + (1 - _v3.y) / 2 * vista.h, ok: _v3.z < 1 && Math.abs(_v3.x) < 1.1 && Math.abs(_v3.y) < 1.1 }; }

/* ---------- luz: el sol bajo de ciudad2, con un solo mapa de sombras para todo el terreno jugable ---------- */
const SOL = new THREE.Vector3(-0.84, 0.49, 0.26).normalize();
/* Q11: luz por estación. Cuatro anclas (primavera, verano, otoño, invierno) que se mezclan sin saltos según Game.state.t; el verano es el aspecto de siempre.
   La dirección del sol (y con ella las sombras) cambia solo al cambiar de estación; la tarde dorada solo tiñe y baja intensidad. */
export const LUZ_ESTACIONAL = true;
/* UR1 (usuario, 20/11: «las luces esas raras no tienen ningún sentido»): el mes ya no hace de día. Con el reloj parado (lo normal por turnos) la ciudad
   quedaba siempre de noche, y en marcha anochecía cada 4 s. Ahora siempre es de día, con la luz de la estación; sin antorchas. true = como antes. */
export const DIA_NOCHE = false;
const ANCLAS = [
  { dir: [-0.82, 0.45, 0.30], sol: '#ffe2b0', si: 3.5, hc: '#b2cade', hg: '#80904c', hi: 1.35, h: '#dccf9c', fog: 0.00023 },     // primavera: verde y limpia
  { dir: [-0.84, 0.52, 0.26], sol: '#ffd8a4', si: 3.7, hc: '#b2c4de', hg: '#8c6a40', hi: 1.25, h: '#e0c698', fog: 0.00022 },     // verano: dorado (como siempre)
  { dir: [-0.86, 0.36, 0.22], sol: '#ffbe80', si: 3.0, hc: '#c8bcb4', hg: '#7c7a40', hi: 1.3, h: '#cba98c', fog: 0.00034 },      // otoño: ocre
  { dir: [-0.90, 0.24, 0.20], sol: '#ffeccc', si: 3.0, hc: '#bccade', hg: '#6f8650', hi: 1.55, h: '#cfc4b0', fog: 0.00032 }];     // invierno: frío, sol bajo
for (const a of ANCLAS) { a.dir = new THREE.Vector3(...a.dir).normalize(); for (const k of ['sol', 'hc', 'hg', 'h']) a[k] = new THREE.Color(a[k]); }
const ORO = { sol: new THREE.Color('#ff8f3c'), h: new THREE.Color('#e2a574'), hc: new THREE.Color('#d8a888') };
const _c1 = new THREE.Color(), _sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
let hemiBase = 1.45, solBase = 3.3, copasM = null, nieblaBase = 0.00029, nieblaK = 1, estSol = -1, luzT = NaN, cieloU = null, noche = 0, estK = 1, estF = 0;
/* CN15a: estación actual para quien la necesite. k = ancla de la que se parte (0 primavera, 1 verano, 2 otoño, 3 invierno; el índice A de luz()), f = mezcla suave hacia la siguiente (0..1), ks = estación del calendario */
export function estacionActual() { return { k: estK, f: estF, ks: estSol < 0 ? estK : estSol }; }
/* CV1: el aspecto de plano (niebla, luz, exposición, río, copas de árbol) sale de un solo número, 0 de cerca y 1 en plano, derivado de nieblaK */
const SOL_P = new THREE.Vector3(-0.90, 0.60, 0.36).normalize(), _dirP = new THREE.Vector3(); let kqLuz = -1;      /* CD1a: sol de tarde en plano, a unos 31° de altura, del oeste-suroeste */
const PLANO_LUZ = { exposicion: 0.08, hemi: 0.7, sol: 0.12, sombra: 0.42 }, _solC = new THREE.Color('#ffdfb4'), _hemC = new THREE.Color('#b6c6de'), _hemG = new THREE.Color('#927252'), LUZ_PLANO = { sol: new THREE.Color('#ffd49c'), cielo: new THREE.Color('#f7e6cc'), suelo: new THREE.Color('#b09a70') }, AZUL_RIO = new THREE.Color('#2a8cc4'), _rio0 = new THREE.Color('#3f8fb8');
function ambientePlano() {
  const k = Math.max(0, Math.min(1, (1 - nieblaK) / 0.98)); scene.fog.density = nieblaBase * nieblaK;
  const pol = esPolis(); hemi.intensity = hemiBase * (1 + PLANO_LUZ.hemi * k); sol.intensity = solBase * (1 + PLANO_LUZ.sol * k); renderer.toneMappingExposure = (1.02 + PLANO_LUZ.exposicion * k) * (pol ? 1.06 - 0.14 * k : 1);
  /* CV4a: en plano la luz es clara y neutra (sin el tinte frío o dorado de la estación en tejados y suelo) y las sombras, más suaves; de cerca no cambia nada */
  const kn = k * (pol ? 0.35 : 0.85);      // CV1: en la polis, la vista de arriba conserva buena parte del atardecer
  if (ES) renderer.toneMappingExposure = ES.expo;
  U.uPlano.value = k; sol.color.copy(_solC).lerp(LUZ_PLANO.sol, kn); hemi.color.copy(_hemC).lerp(LUZ_PLANO.cielo, kn); hemi.groundColor.copy(_hemG).lerp(LUZ_PLANO.suelo, kn); if (sol.shadow) sol.shadow.intensity = 1 - PLANO_LUZ.sombra * k;
  { const kq = Math.round(k * 20) / 20; if (kq !== kqLuz) { kqLuz = kq; _dirP.copy(SOL).lerp(SOL_P, kq).normalize(); sol.position.set(0, 0, -70).addScaledVector(_dirP, 1500); const sc = sol.shadow && sol.shadow.camera; if (sc) { const RS = (ES ? 400 : 600) + 340 * kq; sc.left = -RS; sc.right = RS; sc.top = RS; sc.bottom = -RS; sc.updateProjectionMatrix(); } sombraPend = true; } }
  if (rio && rio.material) rio.material.color.copy(pol ? MAR_VINO : _rio0).lerp(pol ? MAR_PLANO : AZUL_RIO, k); if (ES && rio && rio.material) rio.material.color.set(ES.agua);      // CV1: en la polis, mar color vino
  if (copasM) { copasM.visible = k > 0.02 && copasM.count > 0; copasM.material.opacity = k; }
}
function luz() {
  const Gm = window.Game, t = Gm && Gm.state && typeof Gm.state.t === 'number' ? Gm.state.t : 7.5; if (t === luzT) return; luzT = t;
  const u = t / 3, a = u - 0.5, i0 = Math.floor(a), f = _sm(a - i0), A = ANCLAS[((i0 + 3) % 4 + 4) % 4], B = ANCLAS[((i0 + 4) % 4 + 4) % 4], ks = ((Math.floor(u) + 3) % 4 + 4) % 4; estK = ((i0 + 3) % 4 + 4) % 4; estF = f; Campos.estacion(estK, estF);
  const fm = t - Math.floor(t), oro = DIA_NOCHE ? Math.min(1, _sm((fm - 0.7) / 0.25) + 1 - _sm(fm / 0.12)) : 0;          // tarde dorada: sube al final del mes y baja al empezar el siguiente
  noche = DIA_NOCHE ? Math.min(1, _sm((fm - 0.85) / 0.12) + 1 - _sm(fm / 0.08)) : 0;
  const at = (esPolis() || ROMA_ATARDECER) ? ATARDECER : null, kd = ks + (at ? 10 : 0);      // CV1: en la polis, sol bajo de atardecer; ARTE II: también en Roma
  if (kd !== estSolD) { estSolD = kd; estSol = ks; SOL.copy(at ? at.dir : ANCLAS[ks].dir); if (ES) SOL.set(...ES.dir).normalize(); sol.position.set(0, 0, -70).addScaledVector(SOL, 1500); if (cieloU) cieloU.uSol.value.copy(SOL); sombraPend = true; }
  _solC.copy(A.sol).lerp(B.sol, f).lerp(ORO.sol, oro * 0.75); solBase = (A.si + (B.si - A.si) * f) * (1 - 0.3 * oro);
  _hemC.copy(A.hc).lerp(B.hc, f).lerp(ORO.hc, oro * 0.45); _hemG.copy(A.hg).lerp(B.hg, f); hemiBase = (A.hi + (B.hi - A.hi) * f) * (1 - 0.18 * oro);
  _c1.copy(A.h).lerp(B.h, f).lerp(ORO.h, oro * 0.5); nieblaBase = A.fog + (B.fog - A.fog) * f;
  if (at) { _solC.lerp(at.sol, 0.85); solBase = at.si; _hemC.lerp(at.hc, 0.8); _hemG.lerp(at.hg, 0.7); hemiBase = at.hi; _c1.lerp(at.h, 0.85); nieblaBase = at.fog; }
  if (ES) { _solC.set(ES.sol); solBase = ES.si; _hemC.set(ES.hc); _hemG.set(ES.hg); hemiBase = ES.hi; _c1.set(ES.h); nieblaBase = ES.fog; }
  scene.background.copy(_c1); scene.fog.color.copy(_c1); ambientePlano();
  if (cieloU) for (const c of cieloU.uH) c.copy(_c1);
}
const sol = new THREE.DirectionalLight('#ffdfb4', 3.3), hemi = new THREE.HemisphereLight('#b6c6de', '#927252', 1.45);
function ponerLuz() { const RS = 600; sol.position.set(0, 0, -70).addScaledVector(SOL, 1500); sol.target.position.set(0, 0, -70); sol.castShadow = true; const s = sol.shadow; s.mapSize.set(2048, 2048); s.camera.left = -RS; s.camera.right = RS; s.camera.top = RS; s.camera.bottom = -RS; s.camera.near = 500; s.camera.far = 2600; s.bias = -0.0006; s.normalBias = 0.5; s.radius = 2.2; s.camera.updateProjectionMatrix(); scene.add(sol, sol.target, hemi); }

/* ---------- CV1 (usuario, 30/11, «1A y C» y «2B»): la ciudad de la polis con el ambiente de las láminas de la Politeia ----------
   Solo en la partida de polis (Game.state.polis y ciudad griega): Roma y sus ciudades no cambian. Todo es vista; no toca reglas ni datos.
   Atardecer dorado, cielo de tarde con nubes encendidas, mar color vino, acrópolis en la colina con un templo grande (licencia de juego, «2B»),
   naves junto a un muelle, cipreses y olivos, estandartes con el emblema de cada polis (la lechuza solo en Atenas), braseros con humo y corrillos
   en el ágora. El arte es el de siempre (0 A.D., CC BY-SA 3.0: templo, naves y árboles) y figuras por código. POLIS_AMBIENTE = false lo apaga. */
export const POLIS_AMBIENTE = true;
/* ARTE II (usuario, 11/12, «sí»): un solo estilo; la ciudad romana toma la misma luz dorada de atardecer (la de Guerra civil). false la quita. */
export const ROMA_ATARDECER = true;
const esPolis = () => POLIS_AMBIENTE && cul === 'grie' && !!(window.Game && window.Game.state && window.Game.state.polis);
const ATARDECER = { dir: new THREE.Vector3(-0.9, 0.2, -0.38).normalize(), sol: new THREE.Color('#ffc088'), si: 3.5, hc: new THREE.Color('#cdbab6'), hg: new THREE.Color('#7e5c46'), hi: 1.55, h: new THREE.Color('#e9a676'), fog: 0.00019 };
const MAR_VINO = new THREE.Color('#4a3f70'), MAR_PLANO = new THREE.Color('#4a4a82'), MAR_BRILLO = new THREE.Color('#e09a58'), MONTES_P = ['#4c3a50', '#6c5068', '#8e6c78'];
/* emblema y color de cada polis: Atenas, la lechuza; las demás, el signo de sus monedas (Corinto la qoppa, Tebas el escudo beocio, Calcis la rueda,
   Mileto la estrella del león). Licencia de juego: las polis no llevaban estandartes así; es para reconocer la ciudad de un vistazo */
const EMBLEMA = { atenas: ['#2c5aa0', 'lechuza'], esparta: ['#a3342a', 'Λ'], corinto: ['#6e4a86', 'Ϙ'], argos: ['#8a6a24', 'Α'], tebas: ['#3f6e46', 'escudo'], megara: ['#2a7480', 'ΜΕ'], mileto: ['#b0602a', 'estrella'], calcis: ['#555a72', 'rueda'] };
let puertoP = null; export const polisVista = () => ({ acro, puerto: puertoP, polis: esPolis() });      // para capturas y pruebas
let estSolD = -1, cieloP = null, cieloG = null, polisM = null, polisFuegos = [], banderas = [], polisFirma = '', acro = null, arbolesP = [];
const matBandera = new Map();
function texEmblema(id) {
  const [col, sig] = EMBLEMA[id] || ['#6a5a4a', ''], c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'), claro = '#f3e8cc';
  g.fillStyle = col; g.fillRect(0, 0, 128, 256); g.fillStyle = 'rgba(0,0,0,0.18)'; for (let x = 0; x < 128; x += 16) g.fillRect(x, 0, 3, 256);      // pliegues
  g.fillStyle = claro; g.fillRect(0, 10, 128, 7); g.fillRect(0, 222, 128, 7); for (let x = 3; x < 128; x += 12) g.fillRect(x, 236, 6, 20);         // cenefas y flecos
  g.fillStyle = claro; g.strokeStyle = claro; g.lineWidth = 7; const cx = 64, cy = 120;
  if (sig === 'lechuza') {          // la lechuza de las monedas de Atenas, de frente: cuerpo, cabeza con orejas, ojos grandes y pico
    g.beginPath(); g.ellipse(cx, cy + 22, 30, 42, 0, 0, 6.29); g.fill(); g.beginPath(); g.arc(cx, cy - 24, 27, 0, 6.29); g.fill();
    g.beginPath(); g.moveTo(cx - 26, cy - 34); g.lineTo(cx - 22, cy - 60); g.lineTo(cx - 8, cy - 46); g.fill(); g.beginPath(); g.moveTo(cx + 26, cy - 34); g.lineTo(cx + 22, cy - 60); g.lineTo(cx + 8, cy - 46); g.fill();
    g.fillStyle = col; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 12, cy - 26, 10, 0, 6.29); g.fill(); } g.fillStyle = claro; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 12, cy - 26, 4, 0, 6.29); g.fill(); }
    g.fillStyle = col; g.beginPath(); g.moveTo(cx - 4, cy - 14); g.lineTo(cx + 4, cy - 14); g.lineTo(cx, cy - 4); g.fill();
    g.strokeStyle = col; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(cx, cy + 4 + k * 14, 16 - k * 3, 0.5, 2.64); g.stroke(); }      // plumas del pecho
    g.beginPath(); g.moveTo(cx - 28, cy + 6); g.quadraticCurveTo(cx - 34, cy + 40, cx - 16, cy + 60); g.stroke(); g.beginPath(); g.moveTo(cx + 28, cy + 6); g.quadraticCurveTo(cx + 34, cy + 40, cx + 16, cy + 60); g.stroke();
    g.fillStyle = claro; g.fillRect(cx - 18, cy + 64, 36, 5);      // la rama donde se posa
  } else if (sig === 'escudo') { g.beginPath(); g.ellipse(cx, cy, 34, 50, 0, 0, 6.29); g.fill(); g.fillStyle = col; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 34, cy, 12, 9, 0, 0, 6.29); g.fill(); } g.lineWidth = 3; g.strokeStyle = col; g.beginPath(); g.ellipse(cx, cy, 24, 38, 0, 0, 6.29); g.stroke(); }
  else if (sig === 'rueda') { g.beginPath(); g.arc(cx, cy, 38, 0, 6.29); g.stroke(); g.beginPath(); g.arc(cx, cy, 8, 0, 6.29); g.fill(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(cx + Math.cos(a) * 38, cy + Math.sin(a) * 38); g.lineTo(cx - Math.cos(a) * 38, cy - Math.sin(a) * 38); g.stroke(); } }
  else if (sig === 'estrella') { g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8 - Math.PI / 2, r = k % 2 ? 15 : 42; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fill(); }
  else if (sig) { g.font = 'bold ' + (sig.length > 1 ? 64 : 96) + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sig, cx, cy + 4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function materialBandera(id) {
  if (matBandera.has(id)) return matBandera.get(id);
  const m = new THREE.MeshLambertMaterial({ map: texEmblema(id), side: THREE.DoubleSide });
  m.onBeforeCompile = sh => { sh.uniforms.uTiempo = U.uTiempo; sh.vertexShader = 'uniform float uTiempo;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float cvV = 1.0 - uv.y; transformed.z += sin(uTiempo * 2.3 + cvV * 3.6 + position.x * 0.9 + modelMatrix[3][0] * 0.17) * 0.42 * cvV;'); };
  matBandera.set(id, m); return m;
}
const geoBandera = new THREE.PlaneGeometry(4.6, 9.5, 4, 10).translate(0, -4.75, 0);
/* cielo de la tarde (solo en la polis): naranja en el horizonte, rosa y violeta arriba, el sol bajo con su halo y nubes encendidas que se mueven despacio */
function crearCieloPolis() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(8800, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uSol: { value: ATARDECER.dir.clone() }, uH: { value: new THREE.Color(ATARDECER.h) }, uRuido: U.uRuido, uTiempo: U.uTiempo },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vD; uniform vec3 uSol, uH; uniform sampler2D uRuido; uniform float uTiempo; void main(){ vec3 d = normalize(vD); float h = clamp(d.y, 0.0, 1.0);
      vec3 c = mix(uH, vec3(0.98, 0.52, 0.22), smoothstep(0.0, 0.03, h)); c = mix(c, vec3(0.78, 0.40, 0.38), smoothstep(0.03, 0.11, h)); c = mix(c, vec3(0.30, 0.27, 0.48), smoothstep(0.1, 0.45, h));
      float s = max(dot(d, uSol), 0.0); c += vec3(1.0, 0.6, 0.26) * (pow(s, 5.0) * 0.32 + pow(s, 48.0) * 0.55); c = mix(c, vec3(1.0, 0.95, 0.78), smoothstep(0.9988, 0.9994, s));
      vec2 p = d.xz / max(d.y, 0.05) * 0.16 + vec2(uTiempo * 0.0015, 0.0); float n = texture2D(uRuido, p).r * 0.62 + texture2D(uRuido, p * 2.7 + 0.31).g * 0.38;
      float cl = smoothstep(0.42, 0.7, n) * smoothstep(0.012, 0.07, h) * (1.0 - smoothstep(0.4, 0.75, h));
      vec3 cc = mix(vec3(0.52, 0.32, 0.36), vec3(1.0, 0.74, 0.40), clamp(pow(s, 3.0) * 1.2 + 0.12, 0.0, 1.0)); c = mix(c, cc, cl * 0.88);
      gl_FragColor = vec4(c, 1.0);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }` }));
  m.renderOrder = -10; m.visible = false; return m;
}
/* una roca: icosaedro abollado (cada una distinta), con normales suaves */
function geoRoca(rnd) { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, v = new THREE.Vector3(), sem = rnd() * 97, h = (x, y, z) => { const q = Math.sin(x * 12.99 + y * 78.23 + z * 37.71 + sem) * 43758.55; return q - Math.floor(q); };      // el abollado depende del punto: los vértices repetidos se mueven igual
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 0.7 + 0.45 * h(Math.round(v.x * 100), Math.round(v.y * 100), Math.round(v.z * 100)); p.setXYZ(i, v.x * k, Math.min(v.y * k, 0.5), v.z * k); } g.computeVertexNormals(); return g; }
/* la cumbre de la colina del oeste (ARX de mundo.js): allí va la acrópolis, si la ciudad no ha llegado a ella */
function cumbre() {      // el alto más cercano al ágora entre 150 y 300 m (en la Ática sale en la colina del oeste, ARX de mundo.js), libre de casas
  const f = E.foro || { x: ARX[0], z: ARX[1] }; let b = null;
  for (let dx = -300; dx <= 300; dx += 6) for (let dz = -300; dz <= 300; dz += 6) { const x = f.x + dx, z = f.z + dz, r = Math.hypot(dx, dz); if (r < 150 || r > 300) continue; const y = altura(x, z); if (y < 12) continue;
    const v = y - 0.05 * Math.abs(r - 190); if (!b || v > b.v) b = { x, z, y, v }; }
  if (!b) return null; let m = b; for (let dx = -12; dx <= 12; dx += 3) for (let dz = -12; dz <= 12; dz += 3) { const y = altura(b.x + dx, b.z + dz); if (y > m.y) m = { x: b.x + dx, z: b.z + dz, y }; } return m; }
function acropolisLibre(c) {
  if (E.foro && Math.hypot(E.foro.x - c.x, E.foro.z - c.z) < 80) return false;
  for (const e of E.edificios || []) if (Math.hypot(e.x - c.x, e.z - c.z) < 50) return false;
  for (const l of E.parcelas || []) if (l.casa && Math.hypot(l.x - c.x, l.z - c.z) < 46) return false;
  return true;
}
const cercaDeAlgo = (x, z, r) => (E.parcelas || []).some(l => l.casa && Math.abs(l.x - x) < r && Math.abs(l.z - z) < r) || (E.edificios || []).some(e => Math.abs(e.x - x) < r + 8 && Math.abs(e.z - z) < r + 8) || (E.foro && Math.abs(E.foro.x - x) < (E.foro.w || 40) + r && Math.abs(E.foro.z - z) < (E.foro.w || 40) + r);
/* el puerto: el punto de la costa más cerca del ágora */
function costa() { const f = E.foro; if (!f || !E || E.terreno !== 'costa') return null; let b = null; for (let x = f.x - 200; x <= f.x + 200; x += 6) { const z = zRio(x), d = Math.hypot(x - f.x, z - f.z); if (!b || d < b.d) b = { x, z, d }; } if (!b) return null;
  const t = [zRio(b.x + 8) - zRio(b.x - 8), 16], l = Math.hypot(t[0], t[1]); b.tx = 16 / l; b.tz = t[0] / l; b.nx = b.tz; b.nz = -b.tx; if (b.nz > 0) { b.nx = -b.nx; b.nz = -b.nz; } return b; }      // n: hacia el mar (al norte)
function polisDecor() {
  const pol = esPolis(); polisFuegos = []; for (const b of banderas) { scene.remove(b); } banderas = []; arbolesP = []; acro = null;
  if (polisM) { scene.remove(polisM); polisM.geometry.dispose(); polisM = null; }
  if (L.acro) L.acro.poner([]); if (L.barco) L.barco.poner([]); if (L.trirreme) L.trirreme.poner([]); vida.corrillos([]); vida.braseros([]); vida.masGente(pol); vida.colorGuarnicion(pol && E && EMBLEMA[window.Game.state.polis] ? EMBLEMA[window.Game.state.polis][0] : D.FACTIONS.roma.col);
  if (!pol || !E) return;
  const B = new Bulto(), rnd = azar(E.semilla ? E.semilla * 7 + 11 : 4242), R = (a, b) => a + (b - a) * rnd(), id = window.Game.state.polis;
  const mastil = (x, z, giro, alto = 15) => { const y = altura(x, z), c = Math.cos(giro), s = Math.sin(giro); B.caja(0.42, alto, 0.42, x, y + alto / 2 - 0.3, z, '#5a4430'); B.caja(5.4, 0.34, 0.34, x, y + alto - 0.6, z, '#5a4430', -giro); B.cono(0.5, 1.3, 6, x, y + alto + 0.3, z, '#c8a040');
    const m = new THREE.Mesh(geoBandera, materialBandera(id)); m.position.set(x, y + alto - 0.75, z); m.rotation.y = -giro; m.castShadow = true; scene.add(m); banderas.push(m); void c; void s; };
  const brasero = (x, z) => { const y = altura(x, z); for (let k = 0; k < 3; k++) { const a = k * 2.094; B.caja(0.24, 3.4, 0.24, x + Math.cos(a) * 0.55, y + 1.6, z + Math.sin(a) * 0.55, '#6a4a28', 0, Math.sin(a) * 0.22, -Math.cos(a) * 0.22); }
    B.add(new THREE.CylinderGeometry(1.05, 0.55, 0.75, 9), '#9a6a30', new THREE.Matrix4().makeTranslation(x, y + 3.4, z)); B.add(new THREE.CylinderGeometry(0.88, 0.88, 0.12, 9), '#3a2014', new THREE.Matrix4().makeTranslation(x, y + 3.75, z));
    polisFuegos.push({ x, z, y: 3.7 }); };
  /* ágora: estandartes en las esquinas, dos braseros y corrillos de vecinos */
  const f = E.foro; if (f) { const c = Math.cos(f.ang || 0), s = Math.sin(f.ang || 0), w = Math.min(40, (f.w || 40) - 4), d = Math.min(30, (f.d || 30) - 3), en = (u, v) => [f.x + u * c - v * s, f.z + u * s + v * c];
    for (const [u, v] of [[-w, -d], [w, -d], [-w, d], [w, d]]) { const p = en(u, v); mastil(p[0], p[1], (f.ang || 0) + (u < 0 ? 0.3 : -0.3)); }
    for (const [u, v] of [[-w * 0.55, d * 0.82], [w * 0.55, d * 0.82]]) { const p = en(u, v); brasero(p[0], p[1]); }
    const cor = []; for (const [u, v, n] of [[-w * 0.5, -d * 0.35, 4], [w * 0.45, d * 0.1, 3], [-w * 0.1, d * 0.55, 3]]) { const q = en(u, v); for (let k = 0; k < n; k++) { const a = k / n * 6.283 + R(-0.3, 0.3), r = R(2.6, 3.6); cor.push({ x: q[0] + Math.cos(a) * r, z: q[1] + Math.sin(a) * r, yaw: Math.PI / 2 - a + Math.PI, f: R(0, 6) }); } }
    vida.corrillos(cor); }
  /* acrópolis: roca clara, muro de sillares, basamento y templo grande; cipreses y olivos por la ladera */
  const cb = cumbre(); if (cb && L.acro && acropolisLibre(cb)) { acro = cb; const st = pieza(L.acro.clave), bb = st.bb, lx = bb[3] - bb[0], lz = bb[5] - bb[2], k = 50 / Math.max(lx, lz), f0 = E.foro || cb, ux = cb.x - f0.x, uz = cb.z - f0.z, ax = -uz, az = ux, gT = lx >= lz ? Math.atan2(-az, ax) : Math.atan2(ax, az), ky = k * 0.8;      // de costado a la ciudad, para que se vea su columnata; algo más bajo que el modelo      // licencia: un templo grande en lo alto («2B»)      // el templo mira a levante (eje este-oeste)
    const yB = cb.y + 2.2, wP = Math.max(lx, lz) * k * 1.1, dP = Math.min(lx, lz) * k * 1.22;
    const gP = Math.atan2(-az, ax); B.caja(wP, 10, dP, cb.x, yB - 5, cb.z, '#d9cdb0', gP); B.caja(wP + 3, 1.2, dP + 3, cb.x, yB - 2.4, cb.z, '#cbbd9c', gP);
    { const ox = (bb[0] + bb[3]) / 2 * k, oz = (bb[2] + bb[5]) / 2 * k, cg = Math.cos(gT), sg = Math.sin(gT); L.acro.poner([{ m: matriz(cb.x - (ox * cg + oz * sg), yB - bb[1] * ky, cb.z - (-ox * sg + oz * cg), gT, k, ky, k), muro: [1.12, 1.08, 1.0], teja: [1, 1, 1, 0] }]); }
    for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283, rx = 46, rz = 40, x0 = cb.x + Math.cos(a) * rx, z0 = cb.z + Math.sin(a) * rz, a1 = (i + 1) / 44 * 6.283, x1 = cb.x + Math.cos(a1) * rx, z1 = cb.z + Math.sin(a1) * rz;
      if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.16) { if (i % 2 === 0) B.caja(3, 9, 3, x0, altura(x0, z0) + 3.5, z0, '#d6cab0'); continue; }       // la entrada, a levante
      const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, ym = Math.min(altura(x0, z0), altura(x1, z1)); B.caja(Math.hypot(x1 - x0, z1 - z0) + 0.8, 7, 2.2, xm, ym + 1.6, zm, i % 3 ? '#cdbf9e' : '#c2b392', -Math.atan2(z1 - z0, x1 - x0)); }
    const roca = (x, z, sx, sy, sz, col) => B.add(geoRoca(rnd), col, new THREE.Matrix4().compose(new THREE.Vector3(x, altura(x, z) - sy * 0.55, z), _q.setFromEuler(_e.set(R(0, 3), R(0, 6), R(0, 3))), new THREE.Vector3(sx, sy, sz)));
    for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + R(-0.08, 0.08), q = R(50, 60), x = cb.x + Math.cos(a) * q, z = cb.z + Math.sin(a) * q * 0.88; roca(x, z, R(7, 12), R(2.5, 4.5), R(6, 10), ['#b3a586', '#a39476', '#bfb192'][i % 3]); }
    for (let i = 0; i < 12; i++) { const a = R(0, 6.283), q = R(62, 95), x = cb.x + Math.cos(a) * q, z = cb.z + Math.sin(a) * q * 0.88; if (!cercaDeAlgo(x, z, 10)) roca(x, z, R(4, 8), R(2, 4), R(3, 6), ['#a29272', '#948466'][i % 2]); }
    { const lu = Math.hypot(ux, uz) || 1, fx = -ux / lu, fz = -uz / lu, en = (fr, lat) => [cb.x + fx * fr + fz * lat, cb.z + fz * fr - fx * lat];      // ante la fachada larga que mira a la ciudad
      for (const l of [-9, 9]) brasero(...en(dP / 2 + 9, l)); for (const l of [-18, 18]) { const q = en(dP / 2 + 5, l); mastil(q[0], q[1], Math.atan2(-fz, fx) + Math.PI / 2, 18); } }
    for (let i = 0; i < 70; i++) { const a = R(0, 6.283), q = R(54, 125), x = cb.x + Math.cos(a) * q, z = cb.z + Math.sin(a) * q * 0.88; if (cercaDeAlgo(x, z, 9) || altura(x, z) < NIVEL_RIO + 1) continue; arbolesP.push({ x, z, pieza: q < 90 || rnd() < 0.6 ? 'cipres' : 'olivo', esc: R(0.85, 1.25), tono: rnd(), ang: R(0, 6.28) }); } }
  /* el puerto: un muelle de tablas y naves fondeadas */
  const P = costa(); puertoP = P; if (P && L.barco) { const ang = Math.atan2(P.nz, P.nx), y = NIVEL_RIO + 1.7; let u = -8; for (; u < 40; u += 1.4) { const x = P.x + P.nx * u, z = P.z + P.nz * u; B.caja(1.3, 0.4, 7, x, y, z, u % 2.8 < 1.4 ? '#7a6044' : '#6a5238', -ang); }
    for (let u2 = -2; u2 < 40; u2 += 6) for (const l of [-3.2, 3.2]) { const x = P.x + P.nx * u2 - P.nz * l, z = P.z + P.nz * u2 + P.nx * l; B.caja(0.6, 9, 0.6, x, y - 4, z, '#4e3c2a'); }
    const nave = (u, l, giro) => matriz(P.x + P.nx * u - P.nz * l, NIVEL_RIO - 0.2, P.z + P.nz * u + P.nx * l, -ang + giro, 1.15);
    const fond = []; if (acro) { let b = null; for (let x = acro.x - 60; x <= acro.x + 260; x += 8) { const z = zRio(x), d = Math.hypot(x - acro.x, z - acro.z) + 0.4 * Math.hypot(x - E.foro.x, z - E.foro.z); if (!b || d < b.d) b = { x, z, d }; }      // y en la costa bajo la acrópolis, a la vista al entrar
      if (b) for (const [dx, dz, g] of [[0, -55, 0.3], [40, -85, -0.4]]) if (altura(b.x + dx, b.z + dz) < NIVEL_RIO - 3) fond.push({ m: matriz(b.x + dx, NIVEL_RIO - 0.2, b.z + dz, g, 1.15) }); }
    const ab = L.barco.clave === 'grie_nave' ? 17 : 13; L.barco.poner([{ m: nave(24, ab, Math.PI / 2) }, { m: nave(34, -ab - 1, -Math.PI / 2 + 0.1) }, ...fond.slice(0, 1)]); if (L.trirreme) L.trirreme.poner([{ m: nave(78, 32, 0.5) }, ...fond.slice(1)]); }
  vida.braseros(polisFuegos); polisM = new THREE.Mesh(B.geo(), matBulto); polisM.castShadow = polisM.receiveShadow = true; scene.add(polisM);
  nTalados = -1; sombraPend = true; pedirReparto = true;
}
/* CV1: al entrar, la cámara mira hacia la acrópolis y el mar (si hay acrópolis); si no, al norte como siempre */
function azPolis(x, z) { if (!acro || !esPolis()) return 0; let fx = acro.x - x, fz = acro.z - z; const l = Math.hypot(fx, fz) || 1; fx /= l; fz = fz / l - 0.38; return Math.atan2(-fx, -fz); }
/* firma de lo que mueve la decoración: polis, sitio del ágora y lo construido cerca de la acrópolis */
function polisAlDia() { const pol = esPolis(); const f = pol && E ? [window.Game.state.polis, E.foro ? Math.round(E.foro.x) + ',' + Math.round(E.foro.z) : '', (E.edificios || []).length, (E.parcelas || []).filter(l => l.casa).length].join('|') : ''; if (f === polisFirma) return; polisFirma = f; polisDecor(); }
function polisAmbiente() {
  const pol = esPolis(); if (cieloP) cieloP.visible = pol; if (cieloG) { cieloG.children[0].visible = !pol; cieloG.children.slice(1).forEach((m, i) => { const u = m.material.uniforms && m.material.uniforms.uC; if (!u) return; if (!m.userData.c0) m.userData.c0 = u.value.clone(); u.value.copy(pol ? new THREE.Color(MONTES_P[i] || MONTES_P[2]) : m.userData.c0); }); }
  if (rio && rio.material) { rio.material.specular.set(pol ? MAR_BRILLO : '#e0d2b8'); rio.material.shininess = pol ? 48 : 60; }
  luzT = NaN; estSolD = -1; polisFirma = '#';
}

/* ---------- piezas del juego ---------- */
/* tipo -> [pieza, escala, giro de fachada, hundido] */
const PZ = { foro: ['foro', 0.78, 0, 0.2], fuente: ['prop_pozo', 2.2, 0, 0.1], granero: ['almacen', 1.35, 0, 0.3], almacen: ['almacen', 1.1, 0, 0.3], granja: ['granja', 1.0, 0, 0.3], aserradero: ['aserradero', 1.25, 0, 0.2], taller: ['aserradero', 1.25, 0, 0.2],
  cantera: ['cantera', 0.8, 0, 0.3], mina: ['mina', 1.0, 0, 0.3], templo: ['templo', 0.86, 0, 1.2], mercado: ['mercado', 0.82, 0, 0.2], herreria: ['aserradero', 0.95, 0, 0.2], escuela: ['mercado', 0.7, 0, 0.2], cuartel: ['cuartel', 1.1, 0, 0.3], establo: ['establo', 1.1, 0, 0.3],
  muelle: ['puerto', 0.85, 0, 0], salinas: ['almacen', 0.8, 0, 0.3], zanja: ['prop_pozo', 1.2, 0, 0.1], compitum: ['vesta', 0.5, 0, 0.6], dique: ['muro', 1.0, 0, 0.2],
  termas: ['termas', 0.7, 0, 0.2], acueducto: ['acueducto', 0.8, 0, 0.2], cloaca: ['prop_pozo', 1.4, 0, 0.1], medico: ['casa_c', 0.9, 0, 0.3], jardin: ['olivo', 1.4, 0, 0], parque: ['cipres', 1.4, 0, 0],
  curia: ['foro', 0.55, 0, 0.2], comicio: ['mercado', 0.95, 0, 0.2], astillero: ['puerto', 0.8, 0, 0], faro: ['torre', 1.6, 0, 0.2],
  circo: ['rs_circo3', 1, 0, 0.1], teatro: ['rs_teatro3', 1, 0, 0.1], columna: ['rs_columna', 1.3, 0, 0.1] };       // herrería usa el taller reducido (aún no hay pieza propia); la fuente espera a prop_pozo
const PIEL_U = ES ? { muro: ES.muro[0].map(x => x * 0.95), teja: [...ES.teja[0], 0] } : { muro: [0.93, 0.86, 0.76], teja: [0.86, 0.8, 0.76, 0.15] };
const L = {}, G = {};                 // lotes y mallas sueltas
let pinM, sueloJ, rio, crecida, dinM, andM, andL, estM, anilloM, surcoM, gromaM, aradoM, chozaM, tiendaM, plazaM, plazaF = '';
let estQ = 0, estClave = -1;       // CN15a: paso discreto de la mezcla de estación (0..8) y clave k*9+paso para repintar solo al cambiar
const ANDAMIO_NUEVO = true;       // CN15b-B: andamio con lona, cuerdas y escalera; obra en pausa apagada; sin árboles dentro de la obra activa. false = como antes
let firmaArb = '';
let E = null, revVista = -1, fantasma = null, sombraPend = true, animHasta = 0, surcoT0 = -1, esperaSurco = 0, nTalados = -1;
const tNace = new Map(), firma = new Map();
const ahora = () => performance.now() / 1000;

export async function montar() {
  const claves = ['casa', 'almacen', 'aserradero', 'mercado', 'foro', 'vesta', 'templo', 'granja', 'puerto', 'cantera', 'mina', 'cuartel', 'establo', 'muro', 'torre', 'puerta', 'cipres', 'olivo', 'pino', 'algarrobo', 'casa_b', 'casa_c', 'casa_d', 'prop_paja', 'prop_pozo', 'prop_carreta', 'prop_mesa', 'prop_cesto', 'prop_sacos', 'prop_vaso', 'prop_caja', 'prop_cajas', 'prop_paja_grande', 'prop_puesto_cart', 'arco', 'termas', 'acueducto', ...CASAS_C.grie, ...CASAS_C.cart, 'grie_templo', 'cart_templo', 'barco', 'grie_trirreme', 'grie_nave'];
  await Promise.all([preloadStatic(claves), cargarGriegas(), loadGroundTextures(), UN.preload(['ciudadana', 'sacerdote'])]);
  const T = texturasMundo();
  U.uRuido.value = texturaRuido(); ponerCamara(); ponerLuz(); { const cl = crearCielo(SOL, HORIZ, U); cieloU = cl.userData.luz; scene.add(cl); cieloG = cl; cieloP = crearCieloPolis(); scene.add(cieloP); cieloU.uH.push(cieloP.material.uniforms.uH.value); }      // CV1: cielo de tarde de la polis
  G.T = T;
  /* CI1: atlas pintado por código y lotes de las piezas romanas de su siglo */
  texs.set(RS.ATLAS, RS.atlas()); L.rs_templo = lote('rs_templo', 12); L.rs_dique = lote('rs_dique', 12, { sinTeja: true }); L.rs_tabernas = lote('rs_tabernas', 4); L.rs_insula = lote('rs_insula', 220); L.rs_dom = lote('rs_dom', 260); L.rs_taber = lote('rs_taber', RS.CUPO.taber);
  L.rs_fondo = lote('rs_fondo', RS.CUPO.fondo); L.rs_fondo3 = lote('rs_fondo3', RS.CUPO.fondo3); L.rs_patio = lote('rs_patio', RS.CUPO.patio, { sinTeja: true }); L.rs_huerto = lote('rs_huerto', RS.CUPO.huerto, { sinTeja: true });      // CI1-7: relleno de manzanas y arrabal
  if (ES) { RS.registrar(PIEZAS_E); for (const k in PIEZAS_E) L[k] = lote(k, 2600); }
  Campos.iniciar({ scene, altura, distRio, NIVEL_RIO, CI, uPlano: U.uPlano });
  Campos.fijarPlantado(() => { const Gm = window.Game, cid = window.UI && window.UI.city; if (!Gm || !Gm.parcelas || !Gm.state || !cid || !Gm.state.cities[cid]) return null; const ps = Gm.parcelas(cid); return { clave: cid + '|' + (Gm.saberesHechos ? Gm.saberesHechos().join() : '') + '|' + ps.map(p => p.campo + p.suelo + p.mejoras.join('+')).join(','), hechos: Gm.saberesHechos(), plantados: ps.map(p => ({ campo: p.campo, suelo: p.suelo, mejoras: p.mejoras, granja: !!p.granja })) }; });
  L.rs_muro = lote('rs_muro', 64, { sinTeja: true }); L.rs_torre = lote('rs_torre', 96, { sinTeja: true }); L.rs_puerta = lote('rs_puerta', 12, { sinTeja: true });
  /* casas: cuatro piezas reales, con versiones ligeras de lejos */
  for (const k of ['casa', 'casa_b', 'casa_c', 'casa_d']) L[k] = lote(k, 220, { ligeras: [[3, 0], [6, 0]], cortes: [0.09, 0.05] });
  for (const k of [...CASAS_C.grie, ...CASAS_C.cart]) if (pieza(k)) L[k] = lote(k, k === 'cart_casa' ? 440 : 220, { ligeras: [[3, 0], [6, 0]], cortes: [0.09, 0.05] });
  for (const k in GRIEGAS) if (pieza(k)) L[k] = lote(k, 4);          // CD7
  for (const k of ['grie_templo', 'cart_templo']) if (pieza(k)) L[k] = lote(k, 4, tris1(k) > 4000 ? { ligeras: [[0, 0.012]], cortes: [0.12] } : {});
  for (const k of Object.values(RS.MONUMENTO).flat()) L[k] = lote(k, 2, { sinTeja: true });      // uno por ciudad; el segundo sitio es el del fantasma
  for (const t in PZ) { const k = PZ[t][0]; if (!L[k]) L[k] = lote(k, t === 'fuente' ? 24 : 12, tris1(k) > 4000 ? { ligeras: [[0, 0.012]], cortes: [0.12], sinTeja: t === 'fuente' } : { sinTeja: t === 'fuente' }); }
  L.muro = lote('muro', 48, { sinTeja: true, ligeras: [[3, 0], [4, 0]], cortes: [0.11, 0.06] }); L.torre = lote('torre', 40, { sinTeja: true, ligeras: [[3, 0], [4, 0]], cortes: [0.11, 0.06] }); L.puerta = lote('puerta', 10, { sinTeja: true, ligeras: [[3, 0], [4, 0]], cortes: [0.11, 0.06] });
  L.arbol = {}; for (const k of ['cipres', 'olivo', 'pino', 'algarrobo']) L.arbol[k] = lote(k, k === 'olivo' || k === 'cipres' ? 4800 : 3200, { arbol: true, cartel: true, cortes: [0.05] });
  /* chozas y tiendas de nivel I (por código) */
  { /* choza: cabaña oval de adobe con techo de paja (texturas reales de 0 A.D.: paja y tierra); tienda: lona por código */
    const une = (gs) => { const g = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'uv', 'color']) { const is = n === 'uv' ? 2 : 3, a = new Float32Array(gs.reduce((t, x) => t + x.attributes[n].count * is, 0)); let o = 0; for (const x of gs) { a.set(x.attributes[n].array, o); o += x.attributes[n].count * is; } g.setAttribute(n, new THREE.BufferAttribute(a, is)); } return g; };
    const col = (g, v, ku = 1, kv = 1) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, c = new Float32Array(n * 3).fill(v); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const uv = g.attributes.uv; for (let i = 0; i < n; i++) uv.setXY(i, uv.getX(i) * ku, uv.getY(i) * kv); return g; };
    const muro = une([col(new THREE.CylinderGeometry(3.5, 3.75, 4.6, 12, 1, true).translate(0, 1.1, 0).scale(1.25, 1, 1), 1, 3, 1), col(new THREE.BoxGeometry(1.5, 2.7, 0.5).translate(0.4, 1.35, 3.62), 0.22)]);
    const techo = col(new THREE.ConeGeometry(5.2, 4.9, 12, 1, true).translate(0, 5.45, 0).scale(1.25, 1, 1), 1, 5, 2.2);
    const mMuro = new THREE.MeshLambertMaterial({ map: textura('terr_dirt.webp'), color: '#e2c8a0', vertexColors: true, side: THREE.DoubleSide }), mTecho = new THREE.MeshLambertMaterial({ map: textura('props_celt_prop_1.webp'), color: '#c2aa76', vertexColors: true, side: THREE.DoubleSide });
    chozaM = [new THREE.InstancedMesh(muro, mMuro, 220), new THREE.InstancedMesh(techo, mTecho, 220)];
    const t = new Bulto(); t.cono(5.2, 4.6, 4, 0, 2.3, 0, '#d8ccb0', 1, Math.PI / 4, 1.15, 0.8); t.caja(0.25, 5.6, 0.25, 0, 2.8, 0, '#5a4632'); t.caja(1.6, 0.7, 1.2, 4.6, 0.35, 1.5, '#8a6a48');
    tiendaM = new THREE.InstancedMesh(t.geo(), matBulto, 40); for (const m of [...chozaM, tiendaM]) { m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); } }
  L.paja = lote('prop_paja', 90, { sinTeja: true });
  L.carreta = lote('prop_carreta', 8, { sinTeja: true });
  /* CV1: acrópolis y puerto de la polis. CV1c: las naves son la nave griega con vela cuadrada (grie_nave); si falta, las de antes */
  { const kT = pieza('grie_templo_m') ? 'grie_templo_m' : 'grie_templo'; if (pieza(kT)) L.acro = lote(kT, 1); }
  { const kN = pieza('grie_nave') ? 'grie_nave' : null, kB = kN || 'barco', kR = kN || 'grie_trirreme'; if (pieza(kB)) L.barco = lote(kB, 3, { sinTeja: true }); if (pieza(kR)) L.trirreme = lote(kR, 2, { sinTeja: true }); }
  const aldeanos = ['ald_plebeyo', 'ald_plebeya', 'ald_artesano', 'ald_artesana'].map(k => griegas.get(k)).filter(Boolean).map(g => ({ geo: g.parts[0].geo, tex: g.parts[0].tex, alto: Math.max(0.01, g.bb[4] - g.bb[1]), y0: g.bb[1] }));
  vida.iniciar({ aldeanos, scene, colorGuarn: D.FACTIONS.roma.col, U, HORIZ, altura, azar, carros: L.carreta, pedirReparto: () => { pedirReparto = true; } });
  trajin.iniciar({ scene, colorGuarn: D.FACTIONS.roma.col, U, HORIZ, altura, azar, pieza, lote, matriz, Bulto, matBulto, pedirReparto: () => { pedirReparto = true; } });
  Civicas.iniciar({ scene, altura, azar, pieza, lote, matriz, Bulto, matBulto, pedirReparto: () => { pedirReparto = true; } });
  Fachadas.iniciar({ scene, altura, azar, pieza, lote, matriz, Bulto, matBulto, pedirReparto: () => { pedirReparto = true; } });
}
/* el terreno de una partida: suelo, río, bosque, puente */
export function mundo(estado) {
  estJuego = '';
  vida.reiniciar(); E = estado; cul = CASAS_C[estado.cultura] ? estado.cultura : 'roma'; OPC_SUELO.apretado = romaS(); tinteO = cul === 'roma' && estado.tinte ? TINTE_O[estado.tinte] || null : null; revVista = -1; tNace.clear(); firma.clear(); fantasma = null; surcoT0 = -1; esperaSurco = 0; nTalados = -1; estClave = -1; firmaArb = ''; Fachadas.reiniciar(); Civicas.reiniciar(); trajin.reiniciar();
  for (const m of [sueloJ && sueloJ.malla, rio, crecida, estM, dinM, andM, andL, estBarM, estBarL, surcoM, aradoM, plazaM]) if (m) { scene.remove(m); if (m.geometry) m.geometry.dispose(); }
  dinM = andM = andL = estBarM = estBarL = surcoM = aradoM = plazaM = null; plazaF = ''; if (antM) { scene.remove(antM); antM.geometry.dispose(); antM = null; } antFirma = ''; obrasF = []; firmaObras = '';
  const hayMar = !!(E && E.terreno === 'costa'); ponMar(hayMar);      // PN3b: la polis de costa tiene mar al norte del río (antes de crear suelo y árboles)
  sueloJ = crearSuelo3(G.T, U, E ? E.bosquetes : []); sueloJ.terreno(E && E.terreno); scene.add(sueloJ.malla); rio = crearRio(G.T, U, hayMar); scene.add(rio);
  /* lámina de la crecida: una cinta más ancha que el río, escondida bajo el cauce hasta que toca */
  { const n = RIO.length, pos = new Float32Array(n * 6), uv = new Float32Array(n * 4), idx = []; let sl = 0; for (let i = 0; i < n; i++) { const a = RIO[Math.max(0, i - 1)], b = RIO[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, w = 124; if (i) sl += Math.hypot(RIO[i][0] - RIO[i - 1][0], RIO[i][1] - RIO[i - 1][1]); pos.set([RIO[i][0] + nx * w, 0, RIO[i][1] + nz * w, RIO[i][0] - nx * w, 0, RIO[i][1] - nz * w], i * 6); uv.set([0, sl / 60, 2.5, sl / 60], i * 4); if (i < n - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const mc = rio.material.clone(); mc.color.set('#78847e'); mc.opacity = 0.92; mc.onBeforeCompile = rio.material.onBeforeCompile; crecida = new THREE.Mesh(g, mc); crecida.receiveShadow = true; crecida.visible = false; crecida.position.y = NIVEL_RIO; scene.add(crecida); }
  /* fijo: puente de madera y cañas (de ciudad2) */
  { const B = new Bulto(), rnd = azar(99), Rr = (a, b) => a + (b - a) * rnd(), P = PUENTE, c = Math.cos(P.ang), s = Math.sin(P.ang), y = NIVEL_RIO + 5.2, AN = 9.6;
    /* UR1: puente de pilotes, de orilla a orilla (antes medía 84 y el río 104: no llegaba). Tablero de tablas sobre caballetes de tres pilotes con riostras,
       largueros, barandilla y una rampa de tierra en cada cabeza. Modelo: el pons Sublicius, todo de madera y sin hierro (Dionisio 3.45; Plinio 36.100). */
    const orilla = sg => { let u = 20; while (u < (hayMar && sg < 0 ? 42 : 110) && altura(P.x + c * u * sg, P.z + s * u * sg) < NIVEL_RIO + 1.6) u += 1; return u + 2; }, u0 = -orilla(-1), u1 = orilla(1);
    const en = (u, l) => [P.x + c * u - s * l, P.z + s * u + c * l];
    for (let u = u0; u < u1; u += 1.6) { const q = en(u + 0.8, 0), k = rnd(); B.caja(1.52, 0.42, AN, q[0], y, q[1], k < 0.33 ? '#7a6347' : k < 0.66 ? '#6c573e' : '#84704f', -P.ang); }      // tablas
    for (const l of [-3.9, 0, 3.9]) { const q = en((u0 + u1) / 2, l); B.caja(u1 - u0, 0.7, 0.6, q[0], y - 0.55, q[1], '#4f3f2e', -P.ang); }                                              // largueros
    for (let u = u0 + 5; u <= u1 - 5; u += 9) { const fondo = Math.min(altura(...en(u, 0)), NIVEL_RIO) - 2.5, hp = y - 0.9 - fondo;                                                     // caballetes
      for (const l of [-4.2, 0, 4.2]) { const q = en(u, l); B.caja(0.85, hp, 0.85, q[0], fondo + hp / 2, q[1], '#463829', -P.ang, 0, 0); }
      { const q = en(u, 0); B.caja(1, 0.8, AN + 1.6, q[0], y - 1.25, q[1], '#54432f', -P.ang); B.caja(0.4, 0.4, 9.6, q[0], y - 3.4, q[1], '#463829', -P.ang, 0.42); B.caja(0.4, 0.4, 9.6, q[0], y - 3.4, q[1], '#463829', -P.ang, -0.42); } }
    for (const l of [-AN / 2 + 0.3, AN / 2 - 0.3]) { { const q = en((u0 + u1) / 2, l); B.caja(u1 - u0, 0.3, 0.3, q[0], y + 2.3, q[1], '#5c4a38', -P.ang); B.caja(u1 - u0, 0.22, 0.22, q[0], y + 1.3, q[1], '#5c4a38', -P.ang); }      // barandilla
      for (let u = u0 + 0.5; u <= u1 - 0.4; u += 4.5) { const q = en(u, l); B.caja(0.42, 2.5, 0.42, q[0], y + 1.2, q[1], '#4f3f2e', -P.ang); } }
    for (const [u, sg] of [[u0, -1], [u1, 1]]) for (let k = 0; k < (hayMar && sg < 0 ? 0 : 40); k++) { const q = en(u + sg * (0.8 + k * 1.6), 0), ys = altura(q[0], q[1]), yt = y - 0.3 * (k + 1); if (yt < ys + 0.25) break; B.caja(1.56, 0.42, AN, q[0], yt, q[1], k % 2 ? '#7a6347' : '#6c573e', -P.ang, 0, 0); if (k % 3 === 0) for (const l of [-4.2, 4.2]) { const e = en(u + sg * (0.8 + k * 1.6), l); B.caja(0.7, yt - ys + 2, 0.7, e[0], (yt + ys - 2) / 2, e[1], '#463829', -P.ang); } }      // rampas de tablas hasta el suelo
    for (let i = 0; i < RIO.length - 1; i++) { const p = RIO[i], q = RIO[i + 1]; if (Math.abs(p[0]) > 900) continue; const ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
      for (const l of [1, -1]) for (let k = 0; k < 3; k++) { if (rnd() < 0.45) continue; const r = Rr(17, 27), x = p[0] - Math.sin(ang) * r * l + Rr(-5, 5), z = p[1] + Math.cos(ang) * r * l + Rr(-5, 5), yy = altura(x, z); if (yy > NIVEL_RIO + 2.5 || yy < NIVEL_RIO - 1.2) continue; for (let j = 0; j < 4; j++) B.cono(Rr(0.5, 0.9), Rr(3, 5), 4, x + Rr(-1.6, 1.6), Math.max(yy, NIVEL_RIO) + 1.8, z + Rr(-1.6, 1.6), rnd() < 0.5 ? '#7c8448' : '#9a9050', 1, Rr(0, 3)); } }
    estM = new THREE.Mesh(B.geo(), matBulto); estM.castShadow = estM.receiveShadow = true; scene.add(estM); }
  /* anillo de alcance y groma */
  if (!anilloM) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(97 * 6), 3)); const ix = []; for (let i = 0; i < 96; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix);
    anilloM = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#fff4d0', transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide, fog: false })); anilloM.frustumCulled = false; anilloM.visible = false; anilloM.renderOrder = 3; scene.add(anilloM);
    const b = new Bulto(); b.caja(0.5, 13, 0.5, 0, 6.5, 0, '#6a4a2c'); b.caja(9, 0.45, 0.45, 0, 12.6, 0, '#8a6a3c'); b.caja(0.45, 0.45, 9, 0, 12.6, 0, '#8a6a3c'); for (const [u, v] of [[4.3, 0], [-4.3, 0], [0, 4.3], [0, -4.3]]) b.caja(0.12, 3.4, 0.12, u, 10.9, v, '#d8c890'); b.cono(1, 2, 6, 0, 14, 0, '#c9a13c');
    gromaM = new THREE.Mesh(b.geo(), matBulto); gromaM.visible = false; scene.add(gromaM);
    const pg = new THREE.ConeGeometry(2.6, 6, 4).rotateX(Math.PI).translate(0, 3, 0); pinM = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); pinM.visible = false; pinM.renderOrder = 4; scene.add(pinM); }
  if (!E) vaciar();
  polisAmbiente(); sombraPend = true; sincronizar(true);
}
/* ciudad sin estado (no es nuestra o no hay módulo): solo queda el terreno vacío */
function vaciar() { for (const l of lotes) l.poner([]); for (const m of [...chozaM, tiendaM]) { m.count = 0; m.instanceMatrix.needsUpdate = true; } nTalados = -1; if (surcoM) surcoM.visible = false; }

/* ---------- anillo en el suelo (alcance de un edificio, o tamaño de la ciudad al fundar) ---------- */
function anillo(x, z, r, color, ancho = 1.6) { if (!r) { anilloM.visible = false; return; } const P = anilloM.geometry.attributes.position;
  for (let i = 0; i <= 96; i++) { const t = i / 96 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), a = [x + c * (r - ancho), z + s * (r - ancho)], b = [x + c * (r + ancho), z + s * (r + ancho)]; P.setXYZ(i * 2, a[0], Math.max(altura(a[0], a[1]), NIVEL_RIO) + 0.9, a[1]); P.setXYZ(i * 2 + 1, b[0], Math.max(altura(b[0], b[1]), NIVEL_RIO) + 0.9, b[1]); }
  P.needsUpdate = true; anilloM.material.color.set(color); anilloM.visible = true; }
const COLOR = { verde: '#9be07a', ocre: '#f2c45a', rojo: '#f07a5a', nada: '#f07a5a' }, TINTE_F = { verde: [0.75, 1.35, 0.7], ocre: [1.4, 1.15, 0.6], rojo: [1.6, 0.55, 0.45], nada: [1.6, 0.55, 0.45] };
export function calor(notas) { sueloJ.calor(notas); }
export function ponerGroma(g) { if (!g) { gromaM.visible = false; if (!fantasma) anillo(0, 0, 0); return; } gromaM.visible = true; gromaM.position.set(g.x, altura(g.x, g.z), g.z); gromaM.scale.setScalar(Math.max(1, cam.d / 260)); anillo(g.x, g.z, 150, COLOR[g.color], 1.4); }
/* una flecha dorada sobre la casa cuya ficha está abierta (pantalla estrecha) */
export function senala(p) { if (fantasma || !pinM) return; pinM.visible = !!p; if (p) { pinM.position.set(p.x, altura(p.x, p.z) + 11, p.z); pinM.material.color.set('#ffd873'); pinM.scale.setScalar(Math.max(0.8, cam.d / 330)); } }
export function ponerFantasma(f) { fantasma = f; if (!pinM) return; pinM.visible = !!f; if (f) { const d = PZ[f.id] || ['', 1], st = d[0] ? pieza(d[0]) : null; pinM.position.set(f.x, altura(f.x, f.z) + (st ? st.bb[4] * d[1] : 8) + 3, f.z); pinM.material.color.set(COLOR[f.color]); pinM.scale.setScalar(Math.max(1, cam.d / 330)); }
  if (!f) anillo(0, 0, 0); else anillo(f.x, f.z, f.radio || Math.max(CI.EDIF[f.id].w, CI.EDIF[f.id].d) * 0.75, COLOR[f.color], f.radio ? 1.6 : 0.9); edificios(); rellenoVista(); pedirReparto = true; }

/* CI1-7: relleno de la vista (casas de fondo, ínsulas, patios y huertos del arrabal) en las celdas libres; cede ante calles, parcelas, edificios y el fantasma */
let rellenoC = null, rellenoN = -1;
/* CD5b: teja con tono por casa: rojizo, anaranjado u ocre, ±8 % (la teja nueva, más viva). h: azar fijo 0..1 de la casa */
const TEJAS_T = [[1.16, 0.74, 0.72], [1.12, 1.0, 0.78], [1.04, 1.3, 1.2]];
const muroE = (x, z) => { const h = hashXZ(z + 1.7, x), v = 0.94 + 0.1 * hashXZ(x + 5, z), b = elige(ES.muro, h); return b.map(c => c * v); };
/* reparte las casas entre las formas del estilo; sin estilo, todas a la pieza de siempre */
function repartirFormas(k, lista) { if (!ES || !FORMAS[k]) { L[k].poner(lista); return; } L[k].poner([]); formasE[k] = lista; const por = {}; for (const f in PIEZAS_E) por[f] = []; for (const q in formasE) for (const e of formasE[q]) { const m = e.m.elements, h = hashXZ(m[12] + 2, m[14] - 3); por[elige(FORMAS[q], h)].push(e); } for (const f in por) L[f].poner(por[f]); }
const formasE = {};
const hashXZ = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };
const tejaTono = (h, nueva) => { if (ES) { const b = elige(ES.teja, h), v = 0.9 + 0.2 * ((h * 37) % 1); return b.map(x => x * v); } if (nueva) return TEJA_NUEVA.slice(0, 3); const b = TEJAS_T[Math.floor(h * 3) % 3], v = 1 + (((h * 37) % 1) - 0.5) * 0.16; return [b[0] * v, b[1] * v, b[2] * v]; };
/* CD5b: estado de un barrio a la vista. 'sube' = andamios en unas casas; 'cae' = casas tapiadas y tejados rotos; 'revuelta' = gentío apiñado y humo.
   Se fuerza con estadoBarrioVista(i, estado) (la ficha de barrio y las capturas) y, si no, se lee de E.barrios[i].estado (o .sube / .cae / .revuelta). null = como siempre. */
let estJuego = '';   // CDe2: firma de los estados que dio el juego (estadosBarrios)
const estForzado = new Map(); let estBarM = null, estBarL = null, estHumos = [], estFirma = '', ultR = null;
export function estadoBarrioVista(i, est) { if (est) estForzado.set(i, est); else estForzado.delete(i); estFirma = ''; aplicarEstados(); }
const estadoDe = i => { if (estForzado.has(i)) return estForzado.get(i); const b = E && E.barrios && E.barrios[i]; return b ? (b.estado || (b.revuelta ? 'revuelta' : b.sube ? 'sube' : b.cae ? 'cae' : null)) : null; };
function casasDeBarrio(i) {
  const b = E.barrios[i], c = [];
  if (ultR) for (const [n, top] of [['fondo', 4.6], ['fondo3', 7.6], ['taber', 4.6]]) for (const q of ultR[n]) if (CI.barrioDe(E, q.x, q.z) === i) c.push({ x: q.x, z: q.z, giro: q.giro, hx: RS.MEDIA * (q.sx || 1), top: top * (q.sy || 1) });
  const hp = RS.huellasParcelas(E); for (const l of E.parcelas) { const h = hp.get(l.id); if (h && h.k && l.barrio === i) c.push({ x: l.x, z: l.z, giro: -l.ang + (l.lado > 0 ? Math.PI : 0), hx: RS.MEDIA * h.s, top: (h.k === 'rs_insula' ? 7.6 : 4.6) * 0.85 * h.s }); }
  return c.sort((p, q) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z));
}
function aplicarEstados() {
  for (const m of [estBarM, estBarL]) if (m) { scene.remove(m); m.geometry.dispose(); } estBarM = estBarL = null; for (const h of estHumos) vida.apagar(h); estHumos = []; vida.gentio([]);
  if (!E || !E.barrios || !E.parcelas) return;
  const B = new Bulto(), B2 = new Bulto(), rr = azar(21), gente = []; let hay = false;
  E.barrios.forEach((b, i) => { const st = estadoDe(i); if (!st) return; const cs = casasDeBarrio(i); hay = true;
    if (st === 'sube') cs.filter((_, k) => k % 7 === 2).slice(0, 4).forEach(q => andamio(B, { x: q.x, z: q.z, ang: -q.giro - Math.PI / 2, w: q.hx * 2, d: q.hx * 2, av: 0.5, pausa: false }, rr, B2));
    if (st === 'cae') cs.forEach((q, k) => { if (k % 5 > 1) return; const y = altura(q.x, q.z) + q.top;
      B2.caja(q.hx * 0.9, 0.35, q.hx * 0.8, q.x, y - 0.35, q.z, '#1d1511', q.giro);                                 // agujero negro en el tejado
      B2.caja(0.3, 0.3, q.hx * 1.5, q.x, y - 0.1, q.z, '#5a4028', q.giro + 0.5, 0.15, 0); B2.caja(0.3, 0.3, q.hx * 1.2, q.x + 0.5, y - 0.2, q.z - 0.5, '#4a3622', q.giro - 0.6, -0.1, 0);       // vigas caídas
      const c = Math.cos(q.giro), s = Math.sin(q.giro), px = q.x + s * (-q.hx * 0.88), pz = q.z + c * (-q.hx * 0.88);
      B2.caja(q.hx * 0.5, 2.2, 0.25, px, altura(px, pz) + 1.2, pz, '#2a1f17', q.giro); B2.caja(q.hx * 0.6, 0.18, 0.3, px, altura(px, pz) + 1.4, pz, '#6a5030', q.giro + 0.7); });      // puerta tapiada con tablas cruzadas
    if (st === 'revuelta') { for (let k = 0; k < 46; k++) { const a = rr() * 6.283, r = 3 + Math.sqrt(rr()) * 20; gente.push({ x: b.x + Math.cos(a) * r, z: b.z + Math.sin(a) * r }); }
      for (const q of [[b.x + 8, b.z - 6], [b.x - 10, b.z + 4], [b.x + 1, b.z + 12]]) estHumos.push(vida.pedirHumo(q[0], q[1], { y: 6, f: 0.7, col: [0.14, 0.13, 0.12], op: 1.2 }), vida.pedirHumo(q[0] + 1, q[1], { y: 2, f: 0.25, col: [1.6, 0.55, 0.08], op: 1.3, fuego: 1 })); } });
  if (!hay) return; vida.gentio(gente);
  if (B.p.length) { estBarM = new THREE.Mesh(B.geo(), matBulto); estBarM.castShadow = estBarM.receiveShadow = true; scene.add(estBarM); }
  if (B2.p.length) { estBarL = new THREE.Mesh(B2.geo(), matBulto); estBarL.castShadow = false; estBarL.receiveShadow = true; scene.add(estBarL); }
  sombraPend = true; pedirReparto = true;
}
const hayEstados = () => estForzado.size > 0 || !!(E && E.barrios && E.barrios.some(b => b.estado || b.revuelta || b.sube || b.cae));
const rellenoDe = f => RS.relleno(E, { X0: CI.X0, Z0: CI.Z0, C: CI.C, N: CI.N, barrioDe: CI.barrioDe, cercado: CI.cercado, altura, distRio, NIVEL_RIO }, f, CI.EDIF);
/* todas las casas con su sitio y giro, para que el suelo les pinte jardín y sombra */
function casasPlano() { const r = rellenoDe(null), o = r ? ['fondo', 'fondo3', 'patio', 'huerto', 'taber'].flatMap(n => n === 'taber' || n === 'fondo3' ? r[n].map(q => ({ ...q, luz: 1 })) : r[n]) : [], hp = RS.huellasParcelas(E); for (const l of E.parcelas) { const h = hp.get(l.id); if (l.casa && !l.fuera && h && h.k) o.push({ x: l.x, z: l.z, giro: -l.ang, sx: h.s }); } return o; }
function rellenoVista() {
  const r = romaS() && E ? RS.relleno(E, { X0: CI.X0, Z0: CI.Z0, C: CI.C, N: CI.N, barrioDe: CI.barrioDe, cercado: CI.cercado, altura, distRio, NIVEL_RIO }, fantasma, CI.EDIF) : null;
  const tm = q => { const v = 0.86 + 0.2 * q.tono, h = hashXZ(q.x, q.z); return { muro: ES ? muroE(q.x, q.z) : [v, v * 0.96, v * 0.9], teja: [...tejaTono(h, false), 0.05 + 0.25 * h] }; };
  for (const n of ['fondo', 'fondo3', 'patio', 'huerto', 'taber']) repartirFormas('rs_' + n, r ? r[n].map(q => ({ m: matriz(q.x, suelo(q.x, q.z, 4) - 0.1, q.z, q.giro, q.sx || 1, q.sy, q.sz || 1), ...tm(q) })) : []);
  ultR = r; { const hu = [], ro = [];      // CD5b: humo de hornos (tabernas y casas al azar fijo) y ropa tendida en los patios de las ínsulas
    if (r) { for (const q of r.taber) if (hashXZ(q.x + 3, q.z) < 0.16) hu.push({ x: q.x, z: q.z, y: 6 }); for (const q of r.fondo) if (hashXZ(q.x, q.z + 5) < 0.02) hu.push({ x: q.x, z: q.z, y: 6 });
      for (const q of r.fondo3) if (hashXZ(q.x + 1, q.z + 9) < 0.55) ro.push({ x: q.x, z: q.z, giro: q.giro, s: 1, y: suelo(q.x, q.z, 4) - 0.1 + 6.4 * (q.sy || 1) });
      const hp = RS.huellasParcelas(E); for (const l of E.parcelas) { const h = hp.get(l.id); if (h && h.k === 'rs_insula') ro.push({ x: l.x, z: l.z, giro: -l.ang + (l.lado > 0 ? Math.PI : 0), s: h.s, y: suelo(l.x, l.z, 4) - 0.1 + 6.4 * 0.85 * h.s }); } }
    vida.humosFijos(hu.slice(0, 60)); Fachadas.ropaPatios(ro.slice(0, 200)); }
  if (hayEstados() || estBarM || estBarL) aplicarEstados();
  const n = r ? r.fondo.length + r.fondo3.length + r.patio.length + r.huerto.length + r.taber.length : 0; if ((r && r.celdas) !== rellenoC || n !== rellenoN) { rellenoC = r && r.celdas; rellenoN = n; nTalados = -1; }
}

/* ---------- lo que cambia: casas, edificios, muralla, obras, humo ---------- */
const _c = new THREE.Color();
const facil = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3);
function casas(t) {
  const fam = familia(), hp = romaS() && E.urbe ? RS.huellasParcelas(E) : null, por = {}; for (const k in L) if (k.startsWith('casa') || k.startsWith('grie_casa') || k.startsWith('cart_casa') || k === 'rs_insula' || k === 'rs_dom') por[k] = []; const rs = romaS(), vec = rs ? RS.estirones(E.parcelas) : null; const EC = fam === CASAS_C.roma ? 1 : ESC_C[cul]; let nc = 0, nt = 0, anim = false;
  for (const l of E.parcelas) { const c = l.casa; if (!c || l.fuera) continue;
    const fm = c.nivel + '|' + (c.ruina ? 1 : 0); if (firma.get(l.id) !== fm) { firma.set(l.id, fm); tNace.set(l.id, Math.max(t, esperaSurco) + (E.mesN === 0 ? 0.3 + (l.id % 20) * 0.09 : (l.id % 7) * 0.06)); }
    const u = (t - tNace.get(l.id)) / 0.9, f = facil(u); if (u < 1) { anim = true; animHasta = Math.max(animHasta, tNace.get(l.id) + 1.2); /* CI1: aunque un cuadro tarde, la casa termina de crecer */ } const giro = -l.ang + (l.lado > 0 ? Math.PI : 0), sy = 0.12 + 0.88 * f, sx = u < 0 ? 0.001 : 0.8 + 0.2 * f;
    if (c.ruina) { const k = fam[fam.length - 1 - l.id % 2]; por[k].push({ m: matriz(l.x, suelo(l.x, l.z, 5) - 0.3, l.z, giro, 0.8 * EC, 0.22 * EC, 0.8 * EC), muro: c.arde ? [0.2, 0.17, 0.15] : [0.3, 0.27, 0.23], teja: [0.2, 0.18, 0.17, 0] }); continue; }
    if (rs && E.urbe && hp && !(c.nivel === 1 && !E.urbe)) { const h = hp.get(l.id); if (!h || !h.k) continue;
      const nbr = E.barrios && E.barrios[l.barrio], hh = hashXZ(l.x, l.z), tj = tinteK(l.tono * 0.8 + 0.1, l.teja, nbr ? nbr.nivel : undefined, l.arrabal, nbr && nbr.tejas, nbr ? CI.caracterBarrio(E, l.barrio) : undefined), ss = h.s * (u < 0 ? 0.001 : 0.8 + 0.2 * f);
      por[h.k].push({ m: matriz(l.x, suelo(l.x, l.z, 3.3 * h.s) - 0.1, l.z, giro, ss, ss * 0.85 * (0.15 + 0.85 * f), ss), muro: ES ? muroE(l.x, l.z) : tj.muro, teja: [...tejaTono(hh, !!(nbr && nbr.tejas)), tj.teja[3]] }); continue; }
    const n1 = c.nivel === 1 && rs && !!E.urbe;      // UR1: en la Roma en pie, la casa de nivel I es una casa baja de teja, no una choza de paja en mitad del foro
    if (c.nivel === 1 && !n1) { const tienda = c.desde === 0 && E.mesN < 8, i = tienda ? nt++ : nc++, e = (tienda ? 0.82 + 0.3 * l.tono : 0.8 + 0.2 * l.tono) * (E.sinUrbe ? (tienda ? 2.4 : 1.8) : 1);   /* PN3c: en la aldea de la polis, a su escala (antes ×1,6) */ if (i < (tienda ? 40 : 220)) { const mm = matriz(l.x, suelo(l.x, l.z, 4) - 0.05, l.z, giro + (tienda ? l.tipo * 3 : Math.PI / 2 + (l.tipo - 0.5) * 0.5), e * sx, e * sy, e * sx), cc = _c.setScalar(0.8 + 0.34 * l.teja); for (const m of tienda ? [tiendaM] : chozaM) { m.setMatrixAt(i, mm); m.setColorAt(i, cc); } } continue; }
    const nb = E.barrios && E.barrios[l.barrio] ? E.barrios[l.barrio].nivel : undefined;
    let k; if (fam === CASAS_C.roma) k = c.nivel === 2 ? (l.tipo < 0.5 ? 'casa_c' : 'casa_d') : c.nivel === 3 ? ['casa_b', 'casa_c', 'casa_d'][Math.floor(l.tipo * 3) % 3] : (l.tipo < 0.55 ? 'casa' : 'casa_b');
    else { const n = fam.length, lo = Math.max(1, Math.round(n * 0.4)), a = c.nivel === 2 ? 0 : c.nivel === 3 ? Math.floor(n * 0.25) : n - Math.max(2, Math.round(n * 0.5)), b = c.nivel === 2 ? lo : c.nivel === 3 ? Math.min(n, a + Math.max(2, Math.round(n * 0.6))) : n; k = fam[a + Math.floor(l.tipo * (b - a)) % (b - a)]; }
    if (rs) k = c.nivel <= 2 ? (l.tipo < 0.5 ? 'casa_c' : 'casa_d') : c.nivel === 3 ? ['casa_b', 'casa_c', 'casa_d'][Math.floor(l.tipo * 3) % 3] : (l.tipo < 0.55 ? 'casa_d' : 'casa_b');      // CI1: sin 'casa' (la de entramado de madera)
    if (rs && RS.esInsula(l, nb)) k = 'rs_insula';
    const e = (n1 ? 0.56 : c.nivel === 2 ? 0.64 : c.nivel === 3 ? 0.84 : 0.97) * (E.sinUrbe && c.nivel <= 2 ? 2 : 1),   /* PN3c: las casas de la aldea de la polis, a su escala (eran más pequeñas que un árbol) */ alto = c.nivel === 4 ? 1.3 : c.nivel === 3 ? 1 : n1 ? 0.8 : 0.9, tn = c.nivel <= 2 ? l.tono * 0.42 : c.nivel === 3 ? 0.3 + l.tono * 0.45 : 0.62 + l.tono * 0.38, tj = c.nivel <= 2 ? 0.6 + l.teja * 0.4 : c.nivel === 4 ? l.teja * 0.6 : l.teja;
    /* CI1: pared con pared: se estira a lo largo de la calle hasta tocar a la vecina; la ínsula, a su tamaño */
    const ins = k === 'rs_insula', eX = ins ? 1 : e * EC, eY = ins ? (c.nivel === 4 ? 1 : 0.9) : e * EC * alto, vv = vec && vec.get(l.id), dv = vv ? Math.min(vv.iz || 99, vv.de || 99) : 0, kx = dv ? Math.min(1.45, Math.max(1, (dv + 0.6) / ((ins ? 14.4 : 15) * eX))) : 1;
    por[k].push({ m: matriz(l.x, suelo(l.x, l.z, 6 * e) - (ins ? 0.1 : 0.25), l.z, giro, eX * sx * kx, eY * sy, eX * sx), ...tinteK(tn, tj, E.barrios && E.barrios[l.barrio] ? E.barrios[l.barrio].nivel : undefined, l.arrabal, E.barrios && E.barrios[l.barrio] && E.barrios[l.barrio].tejas, E.barrios && E.barrios[l.barrio] ? CI.caracterBarrio(E, l.barrio) : undefined) }); }
  for (const k in por) repartirFormas(k, por[k]);
  tiendaM.count = nt; for (const m of [...chozaM, tiendaM]) { if (m !== tiendaM) m.count = nc; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  return anim;
}
/* CI1: pieza romana de su siglo para un tipo, o null. El templo toscano hasta 146 a.C.; desde entonces, el de mármol (Veleyo 1.11) */
/* un monumento enseña la fase que tiene acabada; sin fase (carta y fantasma), entero */
const faseMon = (tipo, d, fase) => { const F = RS.MONUMENTO[tipo]; return F && fase !== undefined ? [F[Math.min(F.length - 1, fase)], d[1], d[2], d[3]] : d; };
/* circo y teatro tienen suelo propio: se apoyan en lo más alto de su planta (el zócalo baja 7) para que la hierba no tape la arena */
const sobreTierra = (tipo, x, z, ang) => { const D = CI.EDIF[tipo], c = Math.cos(ang + Math.PI / 2), s = Math.sin(ang + Math.PI / 2); let h = -1e9; for (let i = -6; i <= 6; i++) for (let j = -3; j <= 3; j++) { const u = i / 12 * D.w, t = j / 6 * D.d; h = Math.max(h, altura(x + u * c - t * s, z + u * s + t * c)); } return h - suelo(x, z, 7); };
function piezaRS(tipo) { if (!romaS()) return null; if (tipo === 'templo' && planoBaseOn) return null; if (tipo === 'templo' && CI.fecha(E).ano > 146) return ['rs_templo', 1, 0, 0.3]; if (tipo === 'dique') return ['rs_dique', 1.0, 0, 0.2]; return null; }
function edificios() {
  contornoSucio = true;      // E5: el contorno se rehace con las matrices nuevas
  const por = {}; for (const t in PZ) por[PZ[t][0]] = []; for (const k of TEMPLO_PZ) por[k] = []; for (const k of ['rs_templo', 'rs_dique', 'rs_tabernas', ...Object.values(RS.MONUMENTO).flat()]) por[k] = [];
  const pon = (tipo, x, z, ang, sy, piel, dy = 0, fase) => { let d = PZ[tipo]; if (!d) return; d = faseMon(tipo, d, fase); if (tipo === 'templo' && TEMPLO_C[cul] && L[TEMPLO_C[cul][0]]) d = [TEMPLO_C[cul][0], TEMPLO_C[cul][1], d[2], d[3]]; d = piezaRS(tipo) || d; d = piezaGriega(tipo, d) || d; const y = tipo === 'muelle' ? NIVEL_RIO + 1.4 : suelo(x, z, tipo === 'fuente' || tipo === 'compitum' ? 2 : tipo === 'columna' ? 3 : 7) - d[3] + (tipo === 'circo' || tipo === 'teatro' ? sobreTierra(tipo, x, z, ang) : 0); por[d[0]].push({ m: matriz(x, y + dy, z, Math.PI / 2 - ang + d[2], d[1], d[1] * sy, d[1]), ...piel }); };
  if (E.foro && ahora() >= esperaSurco) { const f = E.foro; pon('foro', f.x - Math.cos(f.ang) * 8, f.z - Math.sin(f.ang) * 8, f.ang, 1, PIEL_U); }
  for (const e of E.edificios) { const pr = e.obra ? 1 - e.obra / (e.total + 0.6) : 1; pon(e.tipo, e.x, e.z, e.ang, e.ruina ? 0.55 : 0.3 + 0.7 * pr, e.ruina ? { muro: [0.3, 0.27, 0.24], teja: [0.22, 0.2, 0.19, 0] } : e.obra ? { muro: [0.86, 0.82, 0.76], teja: [0.8, 0.76, 0.72, 0.3] } : PIEL_U, 0, e.mejora || 0); }
  for (const o of obrasF) if (o.nuevo) pon(o.pieza, o.x, o.z, o.ang, 0.12 + 0.88 * o.av, { muro: [0.86, 0.82, 0.76], teja: [0.8, 0.76, 0.72, 0.3] }, 0, 0);      // obra nueva: crece con el avance
  if (fantasma) pon(fantasma.id, fantasma.x, fantasma.z, fantasma.ang, 1, { muro: TINTE_F[fantasma.color], teja: [...TINTE_F[fantasma.color], 0.5] }, 0.4);
  if (romaS() && E.foro && ahora() >= esperaSurco) for (const q of RS.tabernasForo(E.foro)) por.rs_tabernas.push({ m: matriz(q.x, suelo(q.x, q.z, 6) - 0.1, q.z, q.giro, 1), ...PIEL_U });      // CI1: tiendas en los lados largos del foro
  for (const k in por) if (L[k]) L[k].poner(por[k]);
}
/* estilos nuevos: cipreses, pinos y olivos en los huecos de la ciudad que no son calle, casa ni obra. Solo vista */
let huecoK = '', huecoL = [];
function arbolesHueco() {
  if (!ES || !E || !E.foro || !romaS()) return []; const k = E.rev + '|' + (fantasma ? 1 : 0); if (k === huecoK) return huecoL; huecoK = k; huecoL = [];
  const ocupa = new Set(), cel = (x, z) => Math.round(x / 3) + ',' + Math.round(z / 3), pon = (x, z, r) => { for (let i = -r; i <= r; i += 2.5) for (let j = -r; j <= r; j += 2.5) if (i * i + j * j <= r * r) ocupa.add(cel(x + i, z + j)); };
  for (const [p, w] of [...E.vias.map(v => [v.p, v.w + 1.5]), ...(E.urbe ? E.urbe.calles.map(v => [v.p, v.w + 1]) : [])]) for (let i = 1; i < p.length; i++) { const L0 = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); for (let s = 0; s <= L0; s += 2) pon(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * s / (L0 || 1), p[i - 1][1] + (p[i][1] - p[i - 1][1]) * s / (L0 || 1), w); }
  for (const q of casasPlano()) pon(q.x, q.z, 5.5); for (const e of [...E.edificios, ...(fantasma ? [fantasma] : [])]) pon(e.x, e.z, 24); pon(E.foro.x, E.foro.z, Math.max(E.foro.w, E.foro.d) * 0.62);
  const r = azar(77); for (let i = 0; i < 6000 && huecoL.length < 700; i++) { const a = r() * 6.283, d = 30 + 300 * Math.sqrt(r()), x = E.foro.x + Math.cos(a) * d, z = E.foro.z + Math.sin(a) * d, g = r(), t = r(); if (ocupa.has(cel(x, z)) || distRio(x, z) < 48 || altura(x, z) < NIVEL_RIO + 1) continue; pon(x, z, 4); huecoL.push({ x, z, pieza: g < 0.55 ? 'cipres' : g < 0.85 ? 'olivo' : 'algarrobo', esc: 0.5 + 0.25 * t, tono: t, ang: g * 6 }); }
  return huecoL;
}
function arboles() { const n = E.arboles.reduce((s, a) => s + (a.talado ? 1 : 0), 0), fa = ANDAMIO_NUEVO ? obrasF.filter(o => !o.pausa).map(o => o.x + ',' + o.z).join('|') : ''; if (n === nTalados && fa === firmaArb) return; nTalados = n; firmaArb = fa; const act = ANDAMIO_NUEVO ? obrasF.filter(o => !o.pausa) : []; const arb = {}, te = LUZ_ESTACIONAL ? tintesEstacion(estK, estQ / 8).arbol : [1, 1, 1];      // te: tinte de la estación (multiplica el color de cada árbol)
  const polT = esPolis(); for (const a of [...E.arboles, ...Campos.arbolesExtra(), ...arbolesP, ...arbolesHueco()]) { if (a.talado) continue; if (act.length && act.some(o => Math.hypot(a.x - o.x, a.z - o.z) < 3.5)) continue; if (rellenoC && rellenoC.has(Math.floor((a.z - CI.Z0) / CI.C) * CI.N + Math.floor((a.x - CI.X0) / CI.C))) continue; if (Campos.tapa(a.x, a.z)) continue; const pz = polT && (a.pieza === 'algarrobo' || a.pieza === 'pino') ? (a.tono < 0.2 ? 'cipres' : 'olivo') : a.pieza, y = altura(a.x, a.z), v = 0.62 + 0.3 * a.tono, col = polT ? (pz === 'olivo' ? [v * 1.78, v * 1.58, v * 1.32] : [v * 1.5, v * 1.38, v * 1.1]) : pz === 'olivo' ? [v * 1.7, v * 1.7, v * 1.5] : pz === 'cipres' ? [v * 1.5, v * 1.5, v * 1.2] : [v * 1.9, v * 1.75, v * 1.25];      /* CV1d: en la polis, verde oliva seco de verano */ (arb[pz] = arb[pz] || []).push({ m: matriz(a.x, y - 0.3, a.z, a.ang, a.esc, a.esc * (0.9 + 0.3 * a.tono), a.esc), muro: ES ? ES.arbol.map(c => c * (0.8 + 0.4 * a.tono)) : [col[0] * te[0], col[1] * te[1], col[2] * te[2]] }); }
  for (const k in L.arbol) L.arbol[k].poner(arb[k] || []);
  copas(te); }
/* CV1: en plano cada árbol lleva una copa redonda plana (disco con borde oscuro) sobre su cartel; solo se ve en plano */
/* CD1a: copa pintada (canvas pequeño, semilla fija): redonda y opaca, luz arriba a la izquierda, sombra abajo a la derecha */
function texCopa() {
  const N = 64, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); let sd = 12345; const r = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const gr = g.createRadialGradient(N * 0.38, N * 0.34, N * 0.04, N * 0.5, N * 0.5, N * 0.5); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, '#c9c9c9'); gr.addColorStop(1, '#6e6e6e');
  g.fillStyle = gr; g.beginPath(); g.arc(N / 2, N / 2, N * 0.47, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(N / 2, N / 2, N * 0.47, 0, 7); g.clip();
  for (let i = 0; i < 60; i++) { const a = r() * 6.28, d = r() * N * 0.42, x = N / 2 + Math.cos(a) * d, y = N / 2 + Math.sin(a) * d, luz = (x + y) < N, q = 3 + r() * 4; g.fillStyle = luz ? 'rgba(255,255,255,' + (0.16 + 0.2 * r()) + ')' : 'rgba(40,50,30,' + (0.14 + 0.2 * r()) + ')'; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }
  g.restore(); g.strokeStyle = 'rgba(30,40,20,0.45)'; g.lineWidth = 2; g.beginPath(); g.arc(N / 2, N / 2, N * 0.46, 0.1, 1.7); g.stroke();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const VERDES = [[0.20, 0.42, 0.13], [0.26, 0.50, 0.16], [0.17, 0.36, 0.14], [0.32, 0.50, 0.14], [0.14, 0.34, 0.20]];
/* CV1d (usuario, 01/12, «5A»): en la polis, copas en plano de verde oliva seco y gris, no verde vivo (color final, sin multiplicar) */
const VERDES_P = [[0.40, 0.46, 0.27], [0.46, 0.50, 0.30], [0.35, 0.42, 0.27], [0.45, 0.48, 0.27], [0.33, 0.40, 0.29]];
function copas(te) {
  if (!copasM) { const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2);
    copasM = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ map: texCopa(), alphaTest: 0.45, transparent: true, opacity: 0 }), 9000); copasM.count = 0; copasM.visible = false; copasM.frustumCulled = false; copasM.renderOrder = 3; scene.add(copasM); }
  const col = new THREE.Color(), m4 = new THREE.Matrix4(), pol = esPolis(); let n = 0;
  for (const a of [...E.arboles, ...Campos.arbolesExtra()]) { if (n >= 9000) break; if (a.talado || Campos.tapa(a.x, a.z)) continue; if (rellenoC && rellenoC.has(Math.floor((a.z - CI.Z0) / CI.C) * CI.N + Math.floor((a.x - CI.X0) / CI.C))) continue;
    const st = pieza(a.pieza); if (!st) continue; const b = st.bb, r = Math.max(b[3] - b[0], b[5] - b[2]) * 0.5 * a.esc * 0.8, y = altura(a.x, a.z) + (b[4] - b[1]) * a.esc * 0.8;
    copasM.setMatrixAt(n, m4.compose(new THREE.Vector3(a.x, y, a.z), _q.identity(), new THREE.Vector3(r, 1, r))); const v = 0.9 + 0.25 * a.tono, vc = VERDES[Math.floor(((a.tono * 7.3 + a.x * 0.013 + a.z * 0.007) % 1 + 1) % 1 * VERDES.length)];
    const pv = pol ? VERDES_P[Math.floor(((a.tono * 7.3 + a.x * 0.013 + a.z * 0.007) % 1 + 1) % 1 * VERDES_P.length)] : null;
    copasM.setColorAt(n, pv ? col.setRGB(pv[0] * v * te[0], pv[1] * v * te[1], pv[2] * v * te[2]) : col.setRGB(vc[0] * v * te[0] * 1.6, vc[1] * v * te[1] * 1.3, vc[2] * v * te[2] * 1.4)); n++; }
  copasM.count = n; copasM.instanceMatrix.needsUpdate = true; if (copasM.instanceColor) copasM.instanceColor.needsUpdate = true; ambientePlano(); }
/* UR1 (usuario, 20/11: «muralla de madera que la ciudad se la ha comido»): con la urbe grande a la vista (E.urbe, plano 3) la muralla se DIBUJA por el borde
   de fuera, abrazando todas las casas, y no por el surco de dentro. Solo vista: la fase, las puertas del juego y «dentro o fuera» siguen saliendo de ciudad.js.
   Puertas dibujadas: donde una vía ancha (camino o vía) cruza ese borde. Devuelve null si la ciudad no tiene urbe: entonces, el surco de siempre. */
const CERCO_FUERA = true;
/* La ribera queda abierta: a menos de RIBERA del eje del río no se dibuja muro ni puerta (junto al Tíber no consta muro continuo; el río hacía de defensa). */
const RIBERA = 100;
function cercoVista() {
  if (!CERCO_FUERA || !E.urbe || !E.foro) return null; const f = E.foro, RU = E.urbe.RU, NR = RU.length, K = 7, D2 = Math.PI * 2;
  const rad = (x, z) => { const q = ((Math.atan2(z - f.z, x - f.x) / D2) % 1 + 1) % 1 * NR, i = Math.floor(q), u = q - i; return RU[i % NR] * (1 - u) + RU[(i + 1) % NR] * u + K; }, den = (x, z) => Math.hypot(x - f.x, z - f.z) < rad(x, z);
  /* la muralla nunca pisa el agua: en la ribera se retira hacia dentro hasta quedar en tierra firme, a 12 de la orilla */
  const seco = (x, z) => !CI.esAgua(x, z) && distRio(x, z) >= 64 && altura(x, z) > NIVEL_RIO + 1.6;
  const S = RU.map((r, i) => { const c = Math.cos(i / NR * D2), z = Math.sin(i / NR * D2); let q = r + K; while (q > r - 30 && !seco(f.x + c * q, f.z + z * q)) q -= 1.5; return [f.x + c * q, f.z + z * q]; }), PU = [];
  for (const v of E.vias) { if (!(v.w >= 3) || !v.p) continue; for (let i = 1; i < v.p.length; i++) { let a = v.p[i - 1], b = v.p[i]; if (den(a[0], a[1]) === den(b[0], b[1])) continue; const da = den(a[0], a[1]);
      for (let k = 0; k < 12; k++) { const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (den(c[0], c[1]) === da) a = c; else b = c; }
      const t = Math.atan2(a[1] - f.z, a[0] - f.x), j = Math.round(((t / D2) % 1 + 1) % 1 * NR) % NR, p0 = S[(j + NR - 1) % NR], p1 = S[(j + 1) % NR];
      if (distRio(a[0], a[1]) >= RIBERA && !PU.some(p => Math.hypot(p.x - a[0], p.z - a[1]) < 40)) PU.push({ x: a[0], z: a[1], ang: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) }); } }
  return { S, PU };
}
/* muralla: por el surco; primero empalizada (por código), luego tramos de piedra reales con torres; puertas donde cruzan las calles */
function muralla(B) {
  const m = E.muralla, rs = romaS(); for (const k of ['muro', 'torre', 'puerta', 'rs_muro', 'rs_torre', 'rs_puerta']) L[k].poner([]); if (!E.surco) return;
  const CV = cercoVista(), S = CV ? CV.S : (E.muralla.rec && E.muro) || E.surco, PU = CV ? CV.PU : E.puertas, n = S.length, cerca = (x, z, r) => PU.find(p => Math.hypot(p.x - x, p.z - z) < r);
  /* mojones en las puertas mientras no hay muralla de piedra */
  if (m.fase < 2 && !(rs && m.fase >= 1 && E.modoJuego && E.semilla === CI.semillaDe('roma'))) for (const p of PU) for (const sg of [1, -1]) { const x = p.x + Math.cos(p.ang) * 7 * sg, z = p.z + Math.sin(p.ang) * 7 * sg, y = altura(x, z); if (m.fase === 1 || m.obra) { B.caja(1.1, 9, 1.1, x, y + 4.5, z, '#5c4630', -p.ang); if (sg > 0) B.caja(15.5, 1, 1, p.x, altura(p.x, p.z) + 8.6, p.z, '#5c4630', -p.ang); } else { B.caja(1.6, 3.4, 1.6, x, y + 1.7, z, '#b0a690', -p.ang); B.cono(1.2, 1.2, 4, x, y + 4, z, '#b0a690', 1, -p.ang + 0.785); } }
  if (!m.fase && !m.obra) return;
  const per = []; let largo = 0; for (let i = 0; i < n; i++) { const a = S[i], b = S[(i + 1) % n]; per.push(largo); largo += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  const en = s => { s = ((s % largo) + largo) % largo; let i = 0; while (i < n - 1 && per[i + 1] <= s) i++; const a = S[i], b = S[(i + 1) % n], u = (s - per[i]) / Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
  /* UR1 (usuario, 20/11, «sí a lo recomendado»): la Roma de 280 a.C. ya tenía su muralla de toba (Serviana, h. 378 a.C.; Livio 6.32). Solo vista: en Roma la fase 1 del juego
     («empalizada») se dibuja ya de piedra; la defensa, el coste y la obra de la fase 2 no cambian (subir el nivel inicial descuadraba la campaña del bot). */
  const vieja = rs && m.fase >= 1 && E.modoJuego && E.semilla === CI.semillaDe('roma');
  const hechoEmp = m.fase >= 1 ? 1 : (3 - m.obra) / 3, hechoPie = m.fase >= 2 || vieja ? 1 : m.fase === 1 && m.obra ? (3 - m.obra) / 3 : 0, rr = azar(5);
  /* piedra: tramos de 30,5 entre puertas */
  const tm = () => { const v = 0.62 + 0.18 * rr(); return { muro: [v, v * 0.94, v * 0.84], teja: [0.8, 0.76, 0.72, 0] }; }, muros = [], torres = [], puertasL = [];
  const nT = Math.round(largo / 30.5), paso = largo / nT;
  for (let i = 0; i < nT; i++) { const q = en((i + 0.5) * paso), ini = en(i * paso); if (CV && distRio(q[0], q[1]) < RIBERA) continue;
    if (CV && rs && i / nT < hechoPie && !cerca(q[0], q[1], paso * 0.8)) { let nx = Math.sin(q[2]), nz = -Math.cos(q[2]); if (nx * (q[0] - E.foro.x) + nz * (q[1] - E.foro.z) < 0) { nx = -nx; nz = -nz; }      // UR1: agger (terraplén por dentro y foso por fuera) solo en llano
      const hd = altura(q[0] - nx * 16, q[1] - nz * 16), hf = altura(q[0] + nx * 16, q[1] + nz * 16), h0 = altura(q[0], q[1]);
      if (Math.abs(hd - hf) < 2.2) { B.caja(paso + 1.5, 6, 11, q[0] - nx * 6.5, h0 + 1.2, q[1] - nz * 6.5, '#7f744e', -q[2]); B.caja(paso + 1.5, 5, 7, q[0] - nx * 13, h0 + 0.2, q[1] - nz * 13, '#857a54', -q[2]); B.caja(paso + 1.5, 0.5, 8, q[0] + nx * 10, altura(q[0] + nx * 10, q[1] + nz * 10) + 0.05, q[1] + nz * 10, '#62563a', -q[2]); } }
    if (i / nT >= hechoPie) {            // empalizada: estacas
      if (i / nT < hechoEmp) for (let s = i * paso; s < (i + 1) * paso; s += 1.7) { const e = en(s); if (cerca(e[0], e[1], 7)) continue; const h = (6.2 + rr() * 1.4) * (m.fase >= 1 ? 1 : 0.3 + 0.7 * hechoEmp); B.caja(1.5, h + 2, 1.2, e[0], altura(e[0], e[1]) + h / 2 - 1, e[1], rr() < 0.5 ? '#6b5338' : '#7a6042', -e[2]); }
      continue; }
    const pu = cerca(q[0], q[1], paso * 0.55);
    if (rs) { const J = !cerca(ini[0], ini[1], 14); if (pu && !pu._hecha) { pu._hecha = true; puertasL.push({ m: matriz(pu.x, suelo(pu.x, pu.z, 8) - 1.2, pu.z, -pu.ang, 0.83, 0.86, 0.8), ...tm() }); }      // CI1: muralla Servia lisa: tramos, juntas y algún bastión bajo, sin almenas
      else if (!pu) { muros.push({ m: matriz(q[0], suelo(q[0], q[1], 10) - 1.5, q[1], -q[2], paso / 30.5 * 0.83, 0.86, 0.8), ...tm() }); }
      if (J) torres.push({ m: i % 6 === 0 ? matriz(ini[0], suelo(ini[0], ini[1], 4) - 1.5, ini[1], -ini[2], 0.85, 0.72, 0.85) : matriz(ini[0], suelo(ini[0], ini[1], 4) - 1, ini[1], -ini[2], 0.62, 0.645, 0.62), ...tm() }); continue; }
    if (pu && !pu._hecha) { pu._hecha = true; puertasL.push({ m: matriz(pu.x, suelo(pu.x, pu.z, 8) - 1.2, pu.z, -pu.ang, 0.83, 0.86, 0.8), ...tm() }); torres.push({ m: matriz(ini[0], suelo(ini[0], ini[1], 4) - 1.5, ini[1], 0, 0.8, 0.72, 0.8), ...tm() }); }
    else if (!pu) { muros.push({ m: matriz(q[0], suelo(q[0], q[1], 10) - 1.5, q[1], -q[2], paso / 30.5 * 0.83, 0.86, 0.8), ...tm() }); if (i % 3 === 0) torres.push({ m: matriz(ini[0], suelo(ini[0], ini[1], 4) - 1.5, ini[1], rr() * 0.2, 0.8, 0.72, 0.8), ...tm() }); } }
  for (const p of PU) delete p._hecha;
  if (rs) { L.rs_muro.poner(muros); L.rs_torre.poner(torres); L.rs_puerta.poner(puertasL); } else { L.muro.poner(muros); L.torre.poner(torres); L.puerta.poner(puertasL); }
}
/* andamio de obra (CN3): uno por cada entrada de Game.state.cities[id].obras. obrasAlDia() corre cada cuadro y solo reconstruye cuando el avance cambia un 5 % */
let obrasF = [], firmaObras = '', obrasLista = null; const angObra = new WeakMap();
const _gris = new THREE.Color();
const apaga = (col, pausa) => { if (!pausa) return col; _gris.set(col); const l = (_gris.r + _gris.g + _gris.b) / 3 * 0.8; _gris.r = _gris.r * 0.3 + l * 0.7; _gris.g = _gris.g * 0.3 + l * 0.7; _gris.b = _gris.b * 0.3 + l * 0.7; return '#' + _gris.getHexString(); };
/* paño de lona (8 triángulos, doble cara): de (xa,za) a (xb,zb), de y0 a y1; hinchado si hay obra, caído y gris si está en pausa */
function lonaPaño(B, xa, za, xb, zb, y0, y1, col, pausa, fase) {
  const L = Math.hypot(xb - xa, zb - za), g = new THREE.PlaneGeometry(L, y1 - y0, 4, 1), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) P.setZ(i, pausa ? 0.05 : Math.sin(P.getX(i) / L * 6.28 + fase) * 0.35);
  g.computeVertexNormals(); B.add(g, col, new THREE.Matrix4().compose(new THREE.Vector3((xa + xb) / 2, (y0 + y1) / 2, (za + zb) / 2), _q.setFromEuler(_e.set(0, -Math.atan2(zb - za, xb - xa), 0, 'YXZ')), new THREE.Vector3(1, 1, 1))); }
/* lona, cuerdas y escalera de un andamio (≈112 triángulos); mallas sin sombra aparte del armazón */
function andamioExtra(B, o, rr, en, h, y) {
  const { w, d, ang, pausa } = o, hl = pausa ? 0.38 : 0.62, col = apaga(pausa ? '#c2b698' : '#e0cfa0', pausa), cu = apaga('#6a5636', pausa), mad = apaga('#8a6c48', pausa), fase = rr() * 6;
  const a = en(-(w / 2 + 1), -(d / 2 + 1.1)), b = en(w / 2 + 1, -(d / 2 + 1.1)), c = en(w / 2 + 1.1, -(d / 2 + 1)), e = en(w / 2 + 1.1, d / 2 + 1);       // lona de frente y de un costado
  const ytop = y + h * 0.9; lonaPaño(B, a[0], a[1], b[0], b[1], ytop - h * hl, ytop, col, pausa, fase); lonaPaño(B, c[0], c[1], e[0], e[1], ytop - h * hl, ytop, col, pausa, fase + 2);
  for (const [p, q] of [[a, b], [c, e]]) { const mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, L = Math.hypot(q[0] - p[0], q[1] - p[1]); B.caja(L, 0.07, 0.07, mx, ytop + 0.1, mz, cu, -Math.atan2(q[1] - p[1], q[0] - p[0])); }      // cuerda de la que cuelga cada paño
  const hE = Math.min(h * 0.72, 7), ia = pausa ? 0.4 : 0.25, gir = -(ang + Math.PI / 2), v0 = -(d / 2 + 1) - 1.3, y0 = altura(en(0, v0)[0], en(0, v0)[1]);       // escalera apoyada en el frente, inclinada hacia la obra
  for (const k of [-0.4, 0.4]) { const p = en(w * 0.25 + k, v0 + hE / 2 * Math.sin(ia)); B.caja(0.12, hE, 0.12, p[0], y0 + hE / 2 * Math.cos(ia), p[1], mad, gir, ia); }
  for (let i = 0; i < 4; i++) { const u = (i + 0.8) / 4.6, p = en(w * 0.25, v0 + hE * u * Math.sin(ia)); B.caja(0.8, 0.1, 0.1, p[0], y0 + hE * u * Math.cos(ia), p[1], mad, gir); }
}
function andamio(B, o, rr, B2) {
  const { x, z, ang, w, d, av } = o, ap = ANDAMIO_NUEVO && o.pausa ? c => apaga(c, true) : c => c, c = Math.cos(ang + Math.PI / 2), s = Math.sin(ang + Math.PI / 2), en = (u, v) => [x + u * c - v * s, z + u * s + v * c], h = Math.min(16, Math.max(w, d) * 0.6) + 2;
  for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1]]) { const p = en(u * (w / 2 + 1), v * (d / 2 + 1)); B.caja(0.4, h + 2, 0.4, p[0], altura(p[0], p[1]) + h / 2 - 1, p[1], ap('#8a6c48')); }
  const niv = av > 0.66 ? [0.38, 0.72, 1] : av > 0.33 ? [0.38, 0.72] : [0.38];            // los tablones suben con la obra
  for (const hh of niv) for (const v of [-1, 1]) { const p = en(0, v * (d / 2 + 1)); B.caja(w + 2.4, 0.3, 0.9, p[0], altura(x, z) + h * hh, p[1], ap('#a08458'), -(ang + Math.PI / 2)); }
  for (const hh of niv.slice(0, 2)) for (const u of [-1, 1]) { const p = en(u * (w / 2 + 1), 0); B.caja(0.3, 0.3, d + 2.4, p[0], altura(x, z) + h * hh, p[1], ap('#a08458'), -(ang + Math.PI / 2)); }
  for (let i = 0, n = Math.ceil(3 * (1 - av)); i < n; i++) { const p = en((rr() - 0.5) * (w + 10), (d / 2 + 3 + rr() * 3) * -1); B.caja(2.2, 1.2, 1.4, p[0], altura(p[0], p[1]) + 0.6, p[1], ['#b0a48c', '#9a8e78', '#8a6c48'][i % 3], rr() * 3); }
  if (ANDAMIO_NUEVO && B2) andamioExtra(B2, o, rr, en, h, altura(x, z));
}
function obrasAlDia() {
  const G = window.Game, lista = obrasLista, t = G && G.state ? G.state.t : 0, nuevas = [];
  for (const o of lista || []) { if (!o.pieza || !CI.EDIF[o.pieza]) continue; const D0 = CI.EDIF[o.pieza]; let ang = angObra.get(o);
    if (ang === undefined) { const e = o.eid != null ? E.edificios.find(q => q.id === o.eid) : null; ang = e ? e.ang : 0; if (!e) { try { const n = CI.notaSitio(E, o.pieza, o.x, o.z); if (n && isFinite(n.ang)) ang = n.ang; } catch (_) {} } angObra.set(o, ang); }
    const av = Math.max(0, Math.min(1, (t - o.t0) / Math.max(1e-6, o.t1 - o.t0)));
    nuevas.push({ pieza: o.pieza, x: o.x, z: o.z, ang, w: D0.w, d: D0.d, nuevo: !!o.nuevo, av: Math.floor(av * 20) / 20, pausa: ANDAMIO_NUEVO && !!o.pausa }); }
  const f = nuevas.map(o => o.pieza + o.x + o.z + o.av + o.nuevo + (o.pausa ? 'p' : '')).join('|'); if (f === firmaObras) return; firmaObras = f; obrasF = nuevas;
  if (andL) { scene.remove(andL); andL.geometry.dispose(); andL = null; }
  if (andM) { scene.remove(andM); andM.geometry.dispose(); andM = null; }
  if (nuevas.length) { const B = new Bulto(), B2 = ANDAMIO_NUEVO ? new Bulto() : null, rr = azar(11); for (const o of nuevas) andamio(B, o, rr, B2); andM = new THREE.Mesh(B.geo(), matBulto); andM.castShadow = andM.receiveShadow = true; scene.add(andM);
    if (B2 && B2.p.length) { andL = new THREE.Mesh(B2.geo(), matBulto); andL.castShadow = false; andL.receiveShadow = true; scene.add(andL); } }
  if (ANDAMIO_NUEVO && E) arboles();
  edificios(); sombraPend = true; pedirReparto = true;
}
function dinamico() {
  const B = new Bulto(), rr = azar(7), pajas = [];
  muralla(B);
  /* escombros de las casas en ruina: piedras caídas y vigas quemadas */
  for (const l of E.parcelas) { const c = l.casa; if (!c || !c.ruina || l.fuera) continue; for (let i = 0; i < 5; i++) { const x = l.x + (rr() - 0.5) * 9, z = l.z + (rr() - 0.5) * 9, y = altura(x, z); if (i < 3) B.caja(0.9 + rr() * 1.1, 0.5 + rr() * 0.5, 0.9 + rr(), x, y + 0.3, z, ['#6a6054', '#5a5046', '#4a4238'][i], rr() * 3); else B.caja(0.4, 3.2, 0.4, x, y + 1.3, z, '#241e1a', 0, (rr() - 0.5) * 0.5, (rr() - 0.5) * 0.5); } }
  for (const e of E.edificios) { const c = Math.cos(e.ang + Math.PI / 2), s = Math.sin(e.ang + Math.PI / 2), en = (u, v) => [e.x + u * c - v * s, e.z + u * s + v * c];
    if (e.tipo === 'granja' && !e.obra && e.campo) { for (let i = 0; i < 4; i++) { const a = e.campo[i], b = e.campo[(i + 1) % 4], Lg = Math.hypot(b[0] - a[0], b[1] - a[1]), nn = Math.round(Lg / 6); for (let k = 0; k <= nn; k++) { const x = a[0] + (b[0] - a[0]) * k / nn, z = a[1] + (b[1] - a[1]) * k / nn; B.caja(0.3, 1.5, 0.3, x, altura(x, z) + 0.75, z, '#6a5540'); } }
      if (!e.ruina) for (let i = 0; i < 5; i++) { const p = en(-28 + i * 14 + rr() * 4, 20 + rr() * 34); pajas.push({ m: matriz(p[0], altura(p[0], p[1]), p[1], rr() * 6, 1.1 + rr() * 0.6) }); } }
    if (e.tipo === 'fuente' && !e.obra) { const y = altura(e.x, e.z); B.add(new THREE.CylinderGeometry(6.6, 6.9, 0.5, 14), '#a89e8a', new THREE.Matrix4().makeTranslation(e.x, y + 0.2, e.z)); } }
  L.paja.poner(pajas);
  if (dinM) { scene.remove(dinM); dinM.geometry.dispose(); } dinM = new THREE.Mesh(B.geo(), matBulto); dinM.castShadow = dinM.receiveShadow = true; scene.add(dinM);
}
/* el surco: una cinta oscura pegada al relieve que el arado va abriendo */
export function surcar() {
  const S = E.surco, n = S.length, pos = [], idx = []; for (let i = 0; i <= n; i++) { const p = S[i % n], t = Math.atan2(p[1] - E.foro.z, p[0] - E.foro.x); for (const o of [-1.5, 1.5]) { const x = p[0] + Math.cos(t) * o, z = p[1] + Math.sin(t) * o; pos.push(x, altura(x, z) + 0.35, z); } if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  surcoM = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#4a3524', side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); surcoM.receiveShadow = true; surcoM.frustumCulled = false; g.setDrawRange(0, 0); scene.add(surcoM);
  const b = new Bulto(); for (const v of [-1.6, 1.6]) { b.caja(5, 2.8, 2, 3, 2.6, v, v < 0 ? '#e8e2d2' : '#d8d0bc'); b.caja(1.6, 1.5, 1.4, 6, 3.4, v, '#e8e2d2'); for (const u of [1.2, 4.8]) b.caja(0.6, 1.4, 0.6, u, 0.7, v, '#cfc6b2'); } b.caja(6, 0.3, 0.3, -1.5, 2.2, 0, '#6a4a2c', 0, 0, 0.3); b.caja(0.4, 2.6, 0.4, -4.4, 2.2, 0, '#6a4a2c'); b.caja(0.9, 3.4, 0.9, -5.6, 2.2, 0, '#b8a888');
  aradoM = new THREE.Mesh(b.geo(), matBulto); aradoM.castShadow = true; scene.add(aradoM);
  surcoT0 = ahora(); esperaSurco = surcoT0 + 2.7; animHasta = esperaSurco + 3;
}
/* CN17: plaza empedrada en el cruce de cada barrio (menos el del foro): losas, y una fuente (ribera y llano) o un ara (loma). Una sola malla, pocos triángulos. */
export const PLAZAS_CRUCE = true;
function plazas() {
  const L = PLAZAS_CRUCE ? CI.plazasCruce(E) : [], f = L.map(q => Math.round(q.x) + ',' + Math.round(q.z) + q.car).join('|'); if (f === plazaF) return; plazaF = f;
  if (plazaM) { scene.remove(plazaM); plazaM.geometry.dispose(); plazaM = null; } if (!L.length) return;
  const B = new Bulto(); for (const q of L) { const y = altura(q.x, q.z);
    B.cono(10, 0.5, 14, q.x, y + 0.2, q.z, '#7a6c58'); B.cono(8.6, 0.6, 14, q.x, y + 0.3, q.z, '#b8ab94');
    if (q.car === 'loma') { B.caja(2.2, 0.5, 2.2, q.x, y + 0.85, q.z, '#cfc6b2'); B.caja(1.5, 1.5, 1.5, q.x, y + 1.6, q.z, '#e0d8c4'); B.caja(2, 0.3, 2, q.x, y + 2.5, q.z, '#cfc6b2'); }
    else { B.cono(3, 0.9, 10, q.x, y + 0.9, q.z, '#cfc6b2'); B.cono(2.4, 0.5, 10, q.x, y + 1.15, q.z, '#4f86a8'); B.caja(0.6, 2.2, 0.6, q.x, y + 1.9, q.z, '#e0d8c4'); } }
  plazaM = new THREE.Mesh(B.geo(), matBulto); plazaM.castShadow = plazaM.receiveShadow = true; scene.add(plazaM);
}
let pedirReparto = false;
/* pone la escena al día con el estado. Las sombras se piden aquí (como mucho una vez por cambio) */
let revAgro = '';
export function sincronizar(forzar) {
  const kAgro = Campos.claveDatos();   // CDe3-F2c: si el jugador planta o mejora un campo, la vega se rehace
  if (!E || (!forzar && E.rev === revVista && kAgro === revAgro) || ahora() < esperaSurco) return; revVista = E.rev; revAgro = kAgro;
  sueloJ.pintar(E, ES && romaS() ? casasPlano() : undefined); if (Campos.poner(E, estK, estF)) nTalados = -1; polisAlDia(); edificios(); rellenoVista(); arboles(); dinamico(); plazas();
  if (surcoM) surcoM.visible = E.muralla.fase < 2 && !(E.urbe && E.muralla.fase >= 1);      /* CV4a: con muralla por fuera, la cinta del surco no deja un anillo dentro del caserío */
  if (casas(ahora())) animHasta = Math.max(animHasta, ahora() + 2.6);
  sombraPend = true; pedirReparto = true;
}

/* ---------- miniaturas de las fichas: cada pieza real, dibujada una vez en un lienzo pequeño ---------- */
export function miniaturas() {
  const out = {}, T = 144, rt = new THREE.WebGLRenderTarget(T, T), esc = new THREE.Scene(); esc.add(new THREE.DirectionalLight('#ffe8c8', 3.2).translateX(-3).translateY(4).translateZ(3), new THREE.HemisphereLight('#c8d4e8', '#8a7458', 1.6));
  const c2 = document.createElement('canvas'); c2.width = c2.height = T; const g = c2.getContext('2d'), px = new Uint8Array(T * T * 4), ca = new THREE.Color(); renderer.getClearColor(ca);
  for (const [id, k] of [...Object.entries(PZ).map(([t, d]) => [t, RS.ROMA_SIGLO && cul === 'roma' && (t === 'templo' ? !planoBaseOn : t === 'dique') ? (t === 'templo' ? 'rs_templo' : 'rs_dique') : d[0]]), ['muralla', RS.ROMA_SIGLO && cul === 'roma' ? 'rs_puerta' : 'torre']]) { const st = pieza(k); if (!st) continue; const lt = new Lote(k, [st], 1, { escena: esc, sinTeja: id === 'fuente' || id === 'muralla' }); lt.poner([{ m: new THREE.Matrix4(), ...(id === 'muralla' ? { muro: [0.7, 0.66, 0.6] } : PIEL_U) }]); for (const m of lt.niv[0].mallas) { m.count = 1; lt.niv[0].iM.array.set(lt.M.subarray(0, 16)); lt.niv[0].iA.array.set(lt.aM.subarray(0, 3)); lt.niv[0].iT.array.set(lt.aT.subarray(0, 4)); }
    const b = st.bb, y0 = Math.max(b[1], -1), cx = (b[0] + b[3]) / 2, cy = (y0 + b[4]) / 2, cz = (b[2] + b[5]) / 2, r = 0.5 * Math.hypot(b[3] - b[0], b[4] - y0, b[5] - b[2]), cm = new THREE.PerspectiveCamera(30, 1, 1, 500); cm.position.set(cx + r * 2.1, cy + r * 1.7, cz + r * 2.4); cm.lookAt(cx, cy, cz);
    renderer.setRenderTarget(rt); renderer.setClearColor('#000000', 0); renderer.clear(); renderer.render(esc, cm); renderer.readRenderTargetPixels(rt, 0, 0, T, T, px); renderer.setRenderTarget(null);
    const im = g.createImageData(T, T); for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const o = ((T - 1 - y) * T + x) * 4, d = (y * T + x) * 4; for (let q = 0; q < 3; q++) im.data[d + q] = 255 * Math.pow(Math.min(1, px[o + q] / 255 * 1.15), 1 / 2.2); im.data[d + 3] = px[o + 3]; }
    g.putImageData(im, 0, 0); out[id] = c2.toDataURL('image/png'); for (const m of lt.niv[0].mallas) { esc.remove(m); m.geometry.dispose(); } }
  renderer.setClearColor(ca, 1); rt.dispose(); return out;
}

/* ---------- antorchas (Q11): una sola malla instanciada junto a las puertas y el foro; llama = sprite que mira a la cámara, sin luces reales ---------- */
let antM = null, antFirma = '';
function antorchas() {
  if (!E || !E.fundada || !E.foro) { if (antM) antM.visible = false; return; }
  const f = E.puertas.length + '|' + Math.round(E.foro.x) + '|' + Math.round(E.foro.z);
  if (f !== antFirma) { antFirma = f; if (antM) { scene.remove(antM); antM.geometry.dispose(); antM = null; }
    const P = []; for (const p of E.puertas) for (const sg of [1, -1]) { const x = p.x + Math.cos(p.ang) * 9.5 * sg, z = p.z + Math.sin(p.ang) * 9.5 * sg; P.push(x, altura(x, z), z, (x * 0.37 + z * 0.11) % 6.28); }
    for (let i = 0; i < 6; i++) { const k = i / 6 * Math.PI * 2 + 0.4, x = E.foro.x + Math.cos(k) * 30, z = E.foro.z + Math.sin(k) * 30; P.push(x, altura(x, z), z, i * 1.9); }
    const n = P.length / 4, g = new THREE.InstancedBufferGeometry(), pos = [], fl = [], idx = [];
    /* poste: caja fina de 12 triángulos; llama: un cuadrado */
    const bx = [[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1], [-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]]; for (const [x, y, z] of bx) { pos.push(x * 0.22, y * 3.5, z * 0.22); fl.push(0); }
    idx.push(0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7);
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x, y, 0); fl.push(1); } idx.push(8, 9, 10, 8, 10, 11);
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aFl', new THREE.Float32BufferAttribute(fl, 1)); g.setIndex(idx); g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(P), 4)); g.instanceCount = n;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { uTiempo: U.uTiempo, uNoche: { value: 0 } },
      vertexShader: 'attribute vec4 aP; attribute float aFl; uniform float uTiempo, uNoche; varying vec2 vQ; varying float vF, vPh; void main(){ vF = aFl; vPh = aP.w; vQ = position.xy; vec4 mv;' +
        ' if (aFl > 0.5) { float fl = 1.0 + 0.2 * sin(uTiempo * 13.0 + aP.w * 7.0) + 0.12 * sin(uTiempo * 29.0 + aP.w * 3.0); mv = modelViewMatrix * vec4(aP.xyz + vec3(0.0, 4.1, 0.0), 1.0); mv.xy += position.xy * 2.3 * fl * uNoche; }' +
        ' else mv = modelViewMatrix * vec4(aP.xyz + position, 1.0); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying vec2 vQ; varying float vF, vPh; uniform float uTiempo, uNoche; void main(){ if (vF < 0.5) { gl_FragColor = vec4(0.22, 0.15, 0.09, 1.0); } else { float r = length(vQ); float a = exp(-r * r * 3.2) * uNoche; if (a < 0.01) discard; vec3 c = mix(vec3(1.0, 0.45, 0.1), vec3(1.0, 0.9, 0.5), exp(-r * r * 9.0)); gl_FragColor = vec4(c, min(1.0, a * 1.25)); }\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }' });
    antM = new THREE.Mesh(g, m); antM.frustumCulled = false; antM.renderOrder = 5; scene.add(antM); }
  antM.material.uniforms.uNoche.value = noche; antM.visible = DIA_NOCHE && LUZ_ESTACIONAL && E.fundada;
}

/* ---------- cuadro ---------- */
const _fr = new THREE.Frustum(), _pm = new THREE.Matrix4(), _ult = new Float32Array(16);
function repartir(todo) { camara.updateMatrixWorld(); _pm.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm); const kf = 1 / Math.tan(camara.fov * Math.PI / 360); for (const l of lotes) l.repartir(_fr, camara.position, kf, todo); }
/* ---------- E5: ambiente. Tono por estación (suave, SE SUMA a la luz y los tintes de Q11/CN15a), viñeta y contorno dorado de lo elegido.
   Las piezas de efectos de three.js (js/vendor/postprocessing/) se cargan aparte: si fallan, la ciudad sigue sin efectos. Apagado = renderer.render directo, como siempre. ---------- */
let FX = null, fxFallo = false, fxCarga = null, composer = null, fxTono = null, fxContorno = null, ambienteOn = true, neutro = false, contornoClave = '', contornoMallas = [], contornoSucio = true, vistaActual = null, selActual = null;
const TONO_E = [{ m: [0.96, 1.05, 0.98], s: 1.18 }, { m: [1.05, 1.0, 0.93], s: 1.16 }, { m: [1.06, 1.0, 0.9], s: 1.14 }, { m: [0.92, 1.07, 0.94], s: 1.22 }];      // primavera fresca, verano cálido, otoño dorado, invierno frío y apagado (en luz lineal)
const matFantasma = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
function cargarFX() {
  if (!fxCarga) fxCarga = Promise.all([import('../vendor/postprocessing/EffectComposer.js'), import('../vendor/postprocessing/RenderPass.js'), import('../vendor/postprocessing/ShaderPass.js'), import('../vendor/postprocessing/OutlinePass.js')])
    .then(m => { FX = { EffectComposer: m[0].EffectComposer, RenderPass: m[1].RenderPass, ShaderPass: m[2].ShaderPass, OutlinePass: m[3].OutlinePass }; }).catch(e => { fxFallo = true; console.warn('Ciudad 3D: sin efectos de ambiente', e); });
  return fxCarga;
}
const SHADER_TONO = {
  uniforms: { tDiffuse: { value: null }, uTono: { value: new THREE.Vector3(1, 1, 1) }, uSat: { value: 1 }, uVig: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform vec3 uTono; uniform float uSat, uVig; varying vec2 vUv; void main() { vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)); vec3 r = mix(vec3(l), c.rgb, uSat) * uTono; r = 0.18 * pow(max(r, vec3(0.0)) / 0.18, vec3(1.12)); r *= mix(vec3(0.94, 0.95, 1.04), vec3(1.05, 1.0, 0.92), smoothstep(0.03, 0.5, l)); float d = length((vUv - 0.5) * vec2(1.0, 1.15)) * 1.414; r *= 1.0 - uVig * smoothstep(0.55, 1.15, d); gl_FragColor = vec4(r, c.a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' };      // va a pantalla: hace también el ACES y el sRGB (una sola pasada; sin OutputPass)
/* estilos nuevos: la última pasada lee también la profundidad. Sombra de rincón (8 muestras) o línea de tinta, según el estilo */
function prepararProfundidad(c, w, h, pr) {
  for (const t of [c.renderTarget1, c.renderTarget2]) { const d = new THREE.DepthTexture(Math.max(1, w * pr), Math.max(1, h * pr)); d.type = THREE.UnsignedIntType; t.depthTexture = d; }
  const base = fxTono.render; fxTono.render = function (r, wb, rb, a, b) { this.uniforms.tProf.value = rb.depthTexture; this.uniforms.uPx.value.set(1 / rb.width, 1 / rb.height); return base.call(this, r, wb, rb, a, b); };
}
function shaderEstilo() {
  const f = x => x.toFixed(3);
  return { uniforms: { ...SHADER_TONO.uniforms, tProf: { value: null }, uPx: { value: new THREE.Vector2() }, uCam: { value: new THREE.Vector4(2, 20000, 1, 1) } }, vertexShader: SHADER_TONO.vertexShader,
    fragmentShader: `uniform sampler2D tDiffuse, tProf; uniform vec3 uTono; uniform float uSat, uVig; uniform vec2 uPx; uniform vec4 uCam; varying vec2 vUv;
    float zed(vec2 u) { float d = texture2D(tProf, u).x; return uCam.x * uCam.y / (uCam.y - d * (uCam.y - uCam.x)); }
    void main() { vec4 c = texture2D(tDiffuse, vUv); float z0 = zed(vUv), esc = 1.0 / (2.0 * uCam.z * z0); vec2 r1 = vec2(esc / uCam.w, esc);
      float oc = 0.0; for (int i = 0; i < 8; i++) { float a = float(i) * 0.7854 + fract(sin(dot(gl_FragCoord.xy, vec2(12.9, 78.2))) * 437.5) * 0.7854, r = i % 2 == 0 ? 1.3 : 3.0; vec2 o = vec2(cos(a), sin(a)) * r * r1; float d1 = z0 - zed(vUv + o), d2 = z0 - zed(vUv - o); float s = max(d1 + d2, 0.0); oc += smoothstep(0.15, 1.6, s) * (1.0 - smoothstep(6.0, 16.0, s)); }
      c.rgb *= mix(vec3(1.0), vec3(0.30, 0.30, 0.42), clamp(oc / 8.0 * 1.7, 0.0, 1.0) * ${f(ES.ao)} * (1.0 - smoothstep(500.0, 1100.0, z0)));
      ${ES.brillo ? `vec3 br = vec3(0.0); float gi = fract(sin(dot(gl_FragCoord.xy, vec2(12.9, 78.2))) * 437.5) * 6.283; for (int i = 0; i < 20; i++) { float a = float(i) * 2.4 + gi, r = 1.5 + 14.0 * sqrt(float(i) / 20.0); vec3 q = min(texture2D(tDiffuse, vUv + vec2(cos(a), sin(a)) * r * uPx).rgb, vec3(1.6)); br += q * smoothstep(0.75, 1.5, q.r - q.b * 0.6) * (1.0 - r / 17.0); } c.rgb += br * vec3(0.10, 0.055, 0.02);` : ''}
      float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)); vec3 r = mix(vec3(l), c.rgb, uSat) * uTono; r = 0.18 * pow(max(r, vec3(0.0)) / 0.18, vec3(${f(ES.contraste)}));
      ${ES.tinta ? `float g = 1.15; vec2 ax = vec2(uPx.x * g, 0.0), ay = vec2(0.0, uPx.y * g); float zx = zed(vUv + ax) + zed(vUv - ax) - 2.0 * z0, zy = zed(vUv + ay) + zed(vUv - ay) - 2.0 * z0; float bo = smoothstep(0.0011, 0.0034, max(abs(zx), abs(zy)) / z0) * (1.0 - smoothstep(420.0, 1000.0, z0)); r = mix(r, vec3(0.055, 0.022, 0.016), bo * 0.85);` : ''}
      float d = length((vUv - 0.5) * vec2(1.0, 1.15)) * 1.414; r *= 1.0 - uVig * smoothstep(0.55, 1.15, d); gl_FragColor = vec4(r, c.a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }` };
}
function montarComposer() {
  if (composer || !FX || fxFallo) return !!composer;
  try {
    const w = vista.w, h = vista.h, pr = renderer.getPixelRatio();
    const rt = new THREE.WebGLRenderTarget(Math.max(1, w * pr), Math.max(1, h * pr), { type: THREE.HalfFloatType, samples: 4 });      // con MSAA, como el lienzo directo
    const c = new FX.EffectComposer(renderer, rt); c.setPixelRatio(pr); c.setSize(w, h);
    c.addPass(new FX.RenderPass(scene, camara));
    fxContorno = new FX.OutlinePass(new THREE.Vector2(w, h), scene, camara); fxContorno.edgeStrength = 5; fxContorno.edgeThickness = 1; fxContorno.edgeGlow = 0; fxContorno.pulsePeriod = 0;
    fxContorno.visibleEdgeColor.set('#ffc94a'); fxContorno.hiddenEdgeColor.set('#7a5614'); fxContorno.enabled = false; c.addPass(fxContorno);
    fxTono = new FX.ShaderPass(ES ? shaderEstilo() : SHADER_TONO); c.addPass(fxTono); if (ES) prepararProfundidad(c, w, h, pr);      // última pasada, a pantalla: tono, viñeta, ACES y sRGB juntos (el OutputPass sobraría: una pasada menos)
    composer = c; contornoSucio = true;
  } catch (e) { fxFallo = true; composer = null; console.warn('Ciudad 3D: no se pudo montar el ambiente', e); }
  return !!composer;
}
/* mezcla suave del tono entre la estación de la que se parte (k) y la siguiente según f; neutro = sin tono ni viñeta (para comparar con el dibujo directo) */
function ponerTono() {
  const A = TONO_E[estK], B = TONO_E[(estK + 1) % 4], f = estF, u = fxTono.uniforms;
  if (ES) { u.uTono.value.set(...ES.tono); u.uSat.value = ES.sat; u.uVig.value = ES.vig; u.uCam.value.set(camara.near, camara.far, Math.tan(camara.fov * Math.PI / 360), camara.aspect); return; }
  if (neutro) { u.uTono.value.set(1, 1, 1); u.uSat.value = 1; u.uVig.value = 0; return; }
  u.uTono.value.set(A.m[0] + (B.m[0] - A.m[0]) * f, A.m[1] + (B.m[1] - A.m[1]) * f, A.m[2] + (B.m[2] - A.m[2]) * f); u.uSat.value = A.s + (B.s - A.s) * f; u.uVig.value = 0.3;
}
/* contorno: malla temporal solo con la pieza elegida (misma geometría y matriz que su ejemplar en el lote); invisible en el dibujo normal */
function quitarContorno() { for (const m of contornoMallas) { scene.remove(m); m.dispose(); } contornoMallas = []; if (fxContorno) { fxContorno.selectedObjects = []; fxContorno.enabled = false; } }
function loteDe(tipo) { let d = PZ[tipo]; if (!d) return null; if (tipo === 'templo' && TEMPLO_C[cul] && L[TEMPLO_C[cul][0]]) d = [TEMPLO_C[cul][0]]; d = (E && piezaRS(tipo)) || d; d = (E && piezaGriega(tipo, d)) || d; const l = L[d[0]]; return l && l.niv ? l : null; }
function ponerContorno(pos, sel) {
  quitarContorno(); if (!pos || !composer || !E) return;
  const tipo = typeof sel === 'string' ? (sel === 'foro' ? 'foro' : CI.PIEZA_DE[sel]) : null, lotes1 = tipo ? [loteDe(tipo)] : Object.keys(PZ).map(loteDe), vistos = new Set();
  let mejor = null, dm = 16; for (const l of lotes1) { if (!l || vistos.has(l)) continue; vistos.add(l); for (let i = 0; i < l.n; i++) { const d = Math.hypot(l.M[i * 16 + 12] - pos.x, l.M[i * 16 + 14] - pos.z); if (d < dm) { dm = d; mejor = [l, i]; } } }
  if (!mejor) return; const [l, i] = mejor;
  for (const mm of l.niv[0].mallas) { const im = new THREE.InstancedMesh(mm.geometry, matFantasma, 1); im.instanceMatrix.array.set(l.M.subarray(i * 16, i * 16 + 16)); im.frustumCulled = false; im.castShadow = im.receiveShadow = false; scene.add(im); contornoMallas.push(im); }
  fxContorno.selectedObjects = contornoMallas; fxContorno.enabled = contornoMallas.length > 0;
}
export function ponerAmbiente(on) { ambienteOn = !!on; if (ambienteOn) cargarFX(); else quitarContorno(); }
/* el dibujo final: con Ambiente, por el composer; si algo falla, directo como siempre */
function pintarFinal(sel) {
  if (ambienteOn && !fxFallo) {
    if (FX && montarComposer()) {
      try {
        const clave = sel ? (typeof sel === 'object' ? 'p' + sel.x + ',' + sel.z : sel) : ''; if (clave !== contornoClave || contornoSucio) { contornoClave = clave; contornoSucio = false; ponerContorno(clave ? vistaActual.posDe(sel) : null, sel); }
        ponerTono(); renderer.info.autoReset = false; renderer.info.reset(); composer.render(); renderer.info.autoReset = true; return;
      } catch (e) { fxFallo = true; renderer.info.autoReset = true; quitarContorno(); composer = null; console.warn('Ciudad 3D: falló el ambiente; sigo sin efectos', e); }
    } else if (!FX) cargarFX();
  } else if (contornoMallas.length) { quitarContorno(); contornoClave = ''; }
  renderer.render(scene, camara);
}
export const medidas = { triangulos: 0, llamadas: 0, sombras: 0, conSombra: 0 };
/* CD5b: cuenta huellas de casa que se pisan entre sí o pisan una calle (0 = bien). Solo para pruebas y capturas */
export function solapes() {
  const A = [], rejilla = new Map(), cl = (x, z) => Math.floor(x / 24) + ',' + Math.floor(z / 24);
  for (const k of ['rs_dom', 'rs_insula', 'rs_fondo', 'rs_fondo3', 'rs_patio', 'rs_huerto', 'rs_taber']) { const l = L[k]; if (!l || !l.n) continue;
    for (let i = 0; i < l.n; i++) { const e = l.M, o = i * 16, sx = Math.hypot(e[o], e[o + 1], e[o + 2]), sz = Math.hypot(e[o + 8], e[o + 9], e[o + 10]), q = { k, x: e[o + 12], z: e[o + 14], hx: RS.MEDIA * sx, hz: RS.MEDIA * sz, c: e[o] / sx, s: -e[o + 2] / sx }; A.push(q); const g = cl(q.x, q.z); if (!rejilla.has(g)) rejilla.set(g, []); rejilla.get(g).push(q); } }
  let casas = 0, entre = 0, calle = 0; const malos = [];
  for (const a of A) { casas++; const gx = Math.floor(a.x / 24), gz = Math.floor(a.z / 24);
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) for (const b of rejilla.get((gx + dx) + ',' + (gz + dz)) || []) if (b !== a && b.x + b.z * 1e-3 > a.x + a.z * 1e-3 && RS.chocan(a, b, 0)) { entre++; if (malos.length < 6) malos.push([a.k, b.k, Math.round(a.x), Math.round(a.z)]); } }
  const calles = [...(E.vias || []).filter(v => v.p && v.w >= 2).map(v => ({ p: v.p, w: v.w })), ...(E.urbe && E.urbe.calles || [])];
  for (const v of calles) for (let i = 1; i < v.p.length; i++) { const p0 = Array.isArray(v.p[i - 1]) ? v.p[i - 1] : [v.p[i - 1].x, v.p[i - 1].z], p1 = Array.isArray(v.p[i]) ? v.p[i] : [v.p[i].x, v.p[i].z], Ls = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (!Ls) continue; const ux = (p1[0] - p0[0]) / Ls, uz = (p1[1] - p0[1]) / Ls, m = Math.max(0, v.w / 2 - 0.5);
    for (let t = 0; t <= Ls; t += 1.2) for (const o of m ? [-m, 0, m] : [0]) { const x = p0[0] + ux * t - uz * o, z = p0[1] + uz * t + ux * o, gx = Math.floor(x / 24), gz = Math.floor(z / 24);
      for (const a of [-1, 0, 1].flatMap(i => [-1, 0, 1].flatMap(j => rejilla.get((gx + i) + ',' + (gz + j)) || []))) { const dx = x - a.x, dz = z - a.z, px = dx * a.c - dz * a.s, pz = dx * a.s + dz * a.c; if (Math.abs(px) < a.hx && Math.abs(pz) < a.hz) { a.enCalle = true; } } } }
  for (const a of A) if (a.enCalle) { calle++; if (malos.length < 6) malos.push([a.k, 'calle', Math.round(a.x), Math.round(a.z)]); }
  return { casas, solapes: entre, enCalle: calle, malos };
}
export const lotesInfo = () => Object.fromEntries(Object.entries(L).filter(([, v]) => v.n).map(([k, v]) => [k, v.n]));      // CD5b: cuántos ejemplares hay de cada lote (para pruebas y capturas)
function dibujar() {
  if (LUZ_ESTACIONAL) luz(); antorchas();
  /* CN15a: tinte por estación (suelo, árboles, humo). Solo al cambiar de estación o de paso (8 pasos): sin repintar sombras */
  if (LUZ_ESTACIONAL && sueloJ && estClave !== estK * 9 + Math.round(estF * 8)) { estQ = Math.round(estF * 8); estClave = estK * 9 + estQ; sueloJ.estacion(estK, estQ / 8); vida.tinteHumo(scene.fog.color); if (E) { nTalados = -1; arboles(); pedirReparto = true; } }
  const t = ahora(), dtC = Math.min(0.25, t - (U.uTiempo.value || t)); U.uTiempo.value = t; if (pinM && pinM.visible) pinM.rotation.y = t * 2;
  if (E) { sincronizar(false); if (ahora() >= esperaSurco) obrasAlDia(); }
  /* arado y surco */
  if (surcoM && surcoT0 >= 0) { const u = Math.min(1, (t - surcoT0) / 2.6), n = E.surco.length, k = Math.floor(u * n); surcoM.geometry.setDrawRange(0, k * 6); if (aradoM) { if (u >= 1) { scene.remove(aradoM); aradoM.geometry.dispose(); aradoM = null; surcoT0 = -1; revVista = -1; } else { const p = E.surco[k % n], q = E.surco[(k + 1) % n]; aradoM.position.set(p[0], altura(p[0], p[1]), p[1]); aradoM.rotation.y = -Math.atan2(q[1] - p[1], q[0] - p[0]); } } }
  /* crecida: el agua sube el mes de la crecida y baja después */
  if (crecida && E) { const sube = E.crecida === E.mesN && E.fundada, obj = NIVEL_RIO + (sube ? 3.9 : -0.6), y = crecida.position.y + (obj - crecida.position.y) * Math.min(1, dtC * 1.6); crecida.position.y = y; crecida.visible = y > NIVEL_RIO + 0.05; }
  const anim = t < animHasta; if (anim && E && t >= esperaSurco) { if (!casas(t) && t > esperaSurco + 1) animHasta = 0; pedirReparto = true; if (animHasta === 0) sombraPend = true; }
  if (sombraPend && !anim) { repartir(true); renderer.shadowMap.needsUpdate = true; renderer.render(scene, camara); sombraPend = false; _ult[0] = NaN; medidas.sombras++; medidas.conSombra = renderer.info.render.triangles; }
  camara.updateMatrixWorld(); _pm.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse); let igual = !pedirReparto; for (let i = 0; i < 16; i++) if (_pm.elements[i] !== _ult[i]) { igual = false; _ult[i] = _pm.elements[i]; }
  if (!igual) { repartir(false); pedirReparto = false; }
  pintarFinal(selActual); medidas.triangulos = renderer.info.render.triangles; medidas.llamadas = renderer.info.render.calls;
}
async function texturasListas() { await Promise.all(esperas); hornos.forEach(f => f()); hornos.length = 0; }

/* ---------- los ganchos que usará la pantalla (CN4, CN5) ---------- */
export const ganchos = { calor, ponerFantasma, ponerGroma, sueloEn, aPantalla, miniaturas, surcar, sincronizar };

/* ---------- la vista del juego ---------- */
const PK = 0.7;                                    // escala de las personas respecto a las piezas
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export class CityView3D {
  constructor(hostEl, opts) {
    host = this.host = hostEl; this.opts = opts || {}; planoBaseOn = !!this.opts.planoBase; vistaActual = this; try { const Gm = window.Game; ambienteOn = !Gm || !Gm.ambiente || Gm.ambiente(); if (ambienteOn) cargarFX(); } catch (e) { }
    renderer = this.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02; renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;      // la sombra se calcula a petición
    this.cv = renderer.domElement; this.cv.className = 'gl'; this.cv.style.touchAction = 'none'; host.appendChild(this.cv);
    this.labels = document.createElement('div'); this.labels.className = 'mlabels'; host.appendChild(this.labels);      // vacío: las medallas las quitó CN3 (CN4 pone la ficha)
    this.els = {}; this.figs = new Map(); this.cit = []; this.shift = 0; this.shiftT = 0; this.men = 0; this.coast = false; this.listo = false; this.camA = null; this.guarn = null; this._sel = null; this._rev = -1;
    this.armyEl = document.createElement('button'); this.armyEl.className = 'mlabel cityb army2'; this.armyEl.style.display = 'none';
    this.armyEl.addEventListener('click', ev => { ev.stopPropagation(); this.view('ejercito'); if (this.opts.onArmy) this.opts.onArmy(); }); this.labels.appendChild(this.armyEl);
    const self = this; this.c = { get dist() { return cam.d; }, set dist(v) { cam.d = v; ponerCamara(); }, get yaw() { return cam.az; }, set yaw(v) { cam.az = v; ponerCamara(); } };      // compatibilidad con captura-ciudad.mjs
    this.resize(); this.bind();
    montar().then(texturasListas).then(() => { this.fallo = !getStatic('casa'); this.listo = true; }).catch(e => { this.fallo = true; console.error('Ciudad 3D: no se pudo montar', e); });
  }
  /* ganchos de CN3 (los conectan CN4 y CN5) */
  calor(notas) { if (sueloJ) sueloJ.calor(notas); }
  ponerFantasma(f) { if (this.listo) ponerFantasma(f); }
  ponerGroma(g) { if (this.listo) ponerGroma(g); }
  senala(p) { if (this.listo) senala(p); }
  sueloEn(px, py) { return sueloEn(px, py); }
  aPantalla(x, z, dy) { return aPantalla(x, z, dy); }
  miniaturas() { return miniaturas(); }
  surcar() { surcar(); }
  /* pone la cámara mirando al punto (x, z) del mundo (d = distancia, az = giro; opcionales). Para fichas, avisos y capturas */
  mirar(x, z, d, az) { this.camA = null; cam.tx = x; cam.tz = z; if (d) cam.d = d; if (az !== undefined) cam.az = az; cam.elF = 0; ponerCamara(); }
  sincronizar(forzar) { sincronizar(forzar); }
  /* CN18: postal (copia del dibujo actual, en el mismo instante en que se pinta) y modo contemplar (la cámara gira sola) */
  foto() { if (!this.listo) return null; try { dibujar(); const c = document.createElement('canvas'); c.width = this.cv.width; c.height = this.cv.height; c.getContext('2d').drawImage(this.cv, 0, 0); return c; } catch (e) { return null; } }
  contemplar(on) { this.cont = !!on; if (on) this.camA = null; }

  /* figuras reales (ciudadanos y guarnición): una malla instanciada por tipo */
  fig(key, cap) {
    let e = this.figs.get(key); if (e) return e; const u = UN.getUnit(key); if (!u) return null;
    const g = UN.instancedGeometry(u, cap), m = new THREE.InstancedMesh(g, UN.unitMaterialReal(u, D.FACTIONS.roma.col), cap); m.frustumCulled = false; m.count = 0; scene.add(m);
    e = { m: m, M: m.instanceMatrix.array, a: g.attributes.aFrame.array, cap: cap, i: 0, u: u }; this.figs.set(key, e); return e;
  }
  put(e, x, z, yaw, clip, t, esc) {
    if (!e || e.i >= e.cap) return; const M = e.M, o = e.i * 16, k = esc || PK, c = Math.cos(yaw) * k, s = Math.sin(yaw) * k;
    M[o] = c; M[o + 1] = 0; M[o + 2] = -s; M[o + 3] = 0; M[o + 4] = 0; M[o + 5] = k; M[o + 6] = 0; M[o + 7] = 0; M[o + 8] = s; M[o + 9] = 0; M[o + 10] = c; M[o + 11] = 0; M[o + 12] = x; M[o + 13] = altura(x, z) + 0.1; M[o + 14] = z; M[o + 15] = 1;
    e.a[e.i] = UN.frameOf(clip, t); e.i++;
  }
  /* CN15c: sonido ambiente (sonido-ciudad.js); solo lee lo que ya existe y nunca rompe el cuadro */
  sonar(city, id) {
    try {
      const S = window.SonidoCiudad; if (!S || !E || (window.Sonido && window.Sonido.activo === false)) return; const Gm = window.Game, st = Gm && Gm.state, ed = E.edificios || [], n = tp => ed.filter(q => q.tipo === tp && !q.obra && !q.ruina).length, ob = city && city.obras || [];
      const fm = DIA_NOCHE && st && typeof st.t === 'number' ? st.t - Math.floor(st.t) : 0.45;      // el mes hace de día: 0,45 = mediodía, el final del mes es la noche (misma curva que la luz)
      S.actualizar({ camD: cam.d, camX: camara.position.x, camZ: camara.position.z, estacion: estacionActual().ks, hora: ((fm - 0.45) * 24 + 36) % 24,
        nObrasActivas: ob.filter(o => !o.pausa).length, forja: n('taller') + n('herreria'), mercado: n('mercado'), granjas: n('granja'),
        fuego: E.fuego && E.fuego.mes === E.mesN ? 1 : 0, hambre: E.hambre ? 1 : 0, crecida: E.crecida === E.mesN ? 1 : 0, dRio: distRio(cam.tx, cam.tz),
        pending: !!(st && st.pending && st.pending.length), vivo: !!(st && st.vivo), obreros: trajin.obreros(), recuas: trajin.recuas() });
    } catch (e) { /* el sonido nunca rompe la vista */ }
  }
  /* ciudadanos, humo y carros: vida.js (CN11-A). La guarnición formada ante la puerta principal es provisional (CN11-B) */
  people(city, t, dt) {
    for (const e of this.figs.values()) e.i = 0;
    vida.actualizar(E, cam.d, t, dt, ahora() >= esperaSurco); Fachadas.actualizar(E, cam.d); Civicas.actualizar(E, cam.d); trajin.actualizar(E, city, cam.d, t, dt, ahora() >= esperaSurco);
    /* guarnición: vida.js (CN11-B), real de cerca y cajas de lejos */
    const g = vida.guarnicion(E, city.units, camara.position, t, { PK, D }); this.men = g.men; this.guarn = g.hay ? { x: g.x, z: g.z } : null;
    for (const e of this.figs.values()) { e.m.count = e.i; e.m.instanceMatrix.needsUpdate = true; e.m.geometry.attributes.aFrame.needsUpdate = true; }
  }

  /* pone la escena al día y dibuja un cuadro. city = c de Game.state.cities; sel = id D.BUILD elegido o null */
  update(city, id, sel, t) {
    const dt = Math.min(0.1, Math.max(0, t - (this.lastT || t))); this.lastT = t;
    this.coast = !!(D.CITIES[id] && D.CITIES[id].sea);
    if (!this.listo) { renderer.render(scene, camara); return; }
    const Gm = window.Game, e = Gm && Gm.ciudadE ? Gm.ciudadE(id) : null;
    if (e !== E || !sueloJ) { mundo(e); this.view('ciudad'); this._sel = null; if (planoBaseOn) this.planoBase(); }
    if (sel !== this._sel) { this._sel = sel || null; const p = sel && this.posDe(sel); if (p) { if (this._plano && planoBaseOn) { /* CD1a: en plano base la ficha no saca de la vista de arriba */ } else if (this._plano) this.plano(false, { tx: p.x, tz: p.z, d: 300, az: cam.az }); else this.camA = { t0: performance.now(), de: { tx: cam.tx, tz: cam.tz, d: cam.d }, tx: p.x, tz: p.z, d: Math.min(cam.d, 300) }; } }
    if (this.camA) { const u = Math.min(1, (performance.now() - this.camA.t0) / 900), f = 1 - Math.pow(1 - u, 3), A = this.camA; cam.tx = A.de.tx + (A.tx - A.de.tx) * f; cam.tz = A.de.tz + (A.tz - A.de.tz) * f; cam.d = A.de.d + (A.d - A.de.d) * f; if (u >= 1) this.camA = null; }
    /* la ficha tapa la parte de abajo: la imagen sube para que el punto mirado quede en el centro de lo que se ve */
    const H = vista.h, top = this.fichaTop ? this.fichaTop - host.getBoundingClientRect().top : 0;
    this.shiftT = sel && top > 0 ? Math.max(-60, Math.min(420, H / 2 - (top / 2 + 24))) : 0;
    this.shift += (this.shiftT - this.shift) * 0.15; if (Math.abs(this.shift - desvio) > 0.4) desvio = this.shift; else if (!this.shiftT && Math.abs(this.shift) < 0.4) desvio = 0;
    obrasLista = city && city.obras || null;
    if (this.cont) cam.az += dt * 0.12;
    this.planoPaso();
    ponerCamara();
    this.people(city, t, dt);
    this.sonar(city, id);
    try { const am = !window.Game || !window.Game.ambiente || window.Game.ambiente(); if (am !== ambienteOn) ponerAmbiente(am); } catch (e) { }      // E5: manda el ajuste de la partida
    selActual = sel || null;
    dibujar();
    this.etiquetasBarrio(H);
    const el = this.armyEl, txt = '⚔️ ' + ((window.DATA && DATA.LEVA_FICHAS && DATA.LEVA_FICHAS.campo_marte && DATA.LEVA_FICHAS.campo_marte.n) || 'Campo de Marte') + ' · ' + this.men; if (el._t !== txt) { el._t = txt; el.textContent = txt; }   // PN3: en partida de polis, «Campo de armas»
    if (this.guarn && this.men && cam.d < 700) { const p = aPantalla(this.guarn.x, this.guarn.z, 14), r = host.getBoundingClientRect(), y = p.y - r.top; if (p.ok && y > 104 && y < H - 150) { el.style.display = ''; el.style.transform = 'translate(' + (p.x - r.left).toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-100%)'; } else el.style.display = 'none'; } else el.style.display = 'none';
  }
  /* CN6: una etiqueta pequeña por barrio («Foro · II»), solo con la cámara lejos y lejos de la línea de arriba y de la bandeja de abajo */
  etiquetasBarrio(H) {
    const bs = E && E.barrios || [], lejos = cam.d >= 380 && bs.length > 0 && !['popsheet', 'hoja', 'cuentas', 'csheet', 'modal'].some(i => { const q = document.getElementById(i); return q && !q.hidden; }); this.bel = this.bel || [];
    while (this.bel.length < bs.length) { const el = document.createElement('div'); el.className = 'mlabel barrio'; el.style.display = 'none'; this.labels.appendChild(el); this.bel.push(el); }
    const r = host.getBoundingClientRect();
    this.bel.forEach((el, i) => {
      const b = bs[i]; if (!b || !lejos) { el.style.display = 'none'; return; }
      const txt = (b.corto || b.nombre) + ' · ' + (CI.ROMANOS[b.nivel || 1] || 'I'); if (el._t !== txt) { el._t = txt; el.textContent = txt; }
      const p = aPantalla(b.x, b.z, 6), y = p.y - r.top;
      if (p.ok && y > 200 && y < H - 240) { el.style.display = ''; el.style.transform = 'translate(' + Math.max((el.offsetWidth || 96) / 2 + 6, Math.min(r.width - (el.offsetWidth || 96) / 2 - 6, p.x - r.left)).toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%)'; } else el.style.display = 'none';
    });
  }
  /* dónde está el edificio de D.BUILD b en la ciudad */
  posDe(b) { if (!E) return null; if (b && typeof b === 'object') { if (b.k === 'foro') b = 'foro'; else return Number.isFinite(b.x) && Number.isFinite(b.z) ? { x: b.x, z: b.z } : null; } if (b === 'foro') return E.foro ? { x: E.foro.x, z: E.foro.z } : null; const pz = CI.PIEZA_DE[b], e = pz && E.edificios.find(q => q.tipo === pz); return e ? { x: e.x, z: e.z } : null; }
  /* qué se ha tocado: id D.BUILD o null */
  tocar(x, y) {
    if (this.opts.onSuelo && this.opts.onSuelo(x, y)) return;      // CN4: en modo colocar el toque mueve el fantasma
    const g = sueloEn(x, y); let b = null, ed = null;
    if (g && E) { if (E.foro && Math.hypot(g[0] - E.foro.x, g[1] - E.foro.z) < 26) b = 'foro';
      else { ed = E.edificios.find(q => Math.hypot(q.x - g[0], q.z - g[1]) < Math.max(q.w, q.d) * 0.6) || null; const bid = ed && CI.EDIF[ed.tipo] && CI.EDIF[ed.tipo].bid; if (bid && D.BUILD[bid]) b = bid; } }
    if (this.opts.onPick) this.opts.onPick(b, ed, g, x, y);      // CN4: id D.BUILD (o null), la pieza tocada de E.edificios (o null) y el punto del suelo
  }
  /* dedos y ratón: un dedo arrastra el suelo; dos dedos acercan, giran y arrastran; la rueda acerca; el botón derecho o Mayús gira */
  bind() {
    const cv = this.cv, dedos = new Map(); let gesto = null; const fija = () => this._plano && planoBaseOn;      // CD1a: en plano no se gira ni se inclina
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.camA = null;
      if (dedos.size === 1) gesto = { tipo: (e.button === 2 || e.shiftKey) && !fija() ? 'giro' : 'mover', x0: e.clientX, y0: e.clientY, t0: performance.now(), movido: 0, g: sueloEn(e.clientX, e.clientY) };
      if (dedos.size === 1 && this._calles) { gesto = { tipo: 'calle', x0: e.clientX, y0: e.clientY, t0: performance.now(), movido: 0 }; this.callesEmpieza(e.clientX, e.clientY); }      // CD2a: con «Calles» activo un dedo traza
      else if (dedos.size === 1 && this.opts.agarra) { const o = this.opts.agarra(e.clientX, e.clientY); if (o) Object.assign(gesto, { tipo: 'ficha', dx: o.dx, dy: o.dy }); }      // CN4: un dedo cerca del fantasma lo arrastra
      if (dedos.size === 2) { if (this._calles) this.callesAbandona(); const [a, b] = [...dedos.values()]; gesto = { tipo: 'dos', d: Math.hypot(a.x - b.x, a.y - b.y), ang: Math.atan2(b.y - a.y, b.x - a.x), cd: cam.d, az: cam.az, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, movido: 99 }; } });
    cv.addEventListener('pointermove', e => { const p = dedos.get(e.pointerId); if (!p || !gesto) return; const ax = p.x; p.x = e.clientX; p.y = e.clientY;
      if (gesto.tipo === 'dos' && dedos.size >= 2) { const [a, b] = [...dedos.values()], d = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(b.y - a.y, b.x - a.x), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; let da = ang - gesto.ang; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
        cam.d = gesto.cd * gesto.d / Math.max(20, d); if (!fija() && (Math.abs(da) > 0.12 || gesto.gira)) { gesto.gira = true; cam.az = gesto.az - da; } const k = cam.d / vista.h * 0.9, c = Math.cos(cam.az), s = Math.sin(cam.az), ux = -(mx - gesto.mx) * k, uy = -(my - gesto.my) * k * (fija() ? 1.0 : 1.6); cam.tx += ux * c + uy * s; cam.tz += -ux * s + uy * c; gesto.mx = mx; gesto.my = my; ponerCamara(); return; }
      if (dedos.size !== 1) return; gesto.movido = Math.max(gesto.movido, Math.hypot(e.clientX - gesto.x0, e.clientY - gesto.y0));
      if (gesto.tipo === 'calle') this.callesSigue(e.clientX, e.clientY);
      else if (gesto.tipo === 'ficha') { if (this.opts.onFicha) this.opts.onFicha(e.clientX + gesto.dx, e.clientY + gesto.dy); }
      else if (gesto.tipo === 'giro') { cam.az -= (e.clientX - ax) * 0.008; ponerCamara(); }
      else if (gesto.movido > 6 && gesto.g) { const g = sueloEn(e.clientX, e.clientY); if (g) { cam.tx += gesto.g[0] - g[0]; cam.tz += gesto.g[1] - g[1]; ponerCamara(); } } });
    const soltar = e => { if (!dedos.has(e.pointerId)) return; dedos.delete(e.pointerId);
      if (gesto && gesto.tipo === 'calle') { if (dedos.size === 0) { if (e.type === 'pointerup') this.callesSuelta(); else this.callesAbandona(); gesto = null; } return; }
      if (gesto && gesto.tipo !== 'dos' && dedos.size === 0 && gesto.movido < 9 && performance.now() - gesto.t0 < 600 && e.type === 'pointerup') this.tocar(e.clientX, e.clientY);
      if (dedos.size === 1) { const p = [...dedos.values()][0]; gesto = { tipo: 'mover', x0: p.x, y0: p.y, t0: 0, movido: 99, g: sueloEn(p.x, p.y) }; } else if (dedos.size === 0) gesto = null; };
    cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);
    cv.addEventListener('wheel', e => { e.preventDefault(); this.camA = null; cam.d *= Math.exp(e.deltaY * 0.0012); ponerCamara(); }, { passive: false });
    cv.addEventListener('contextmenu', e => e.preventDefault());
  }
  zoom(f) { cam.d /= f; ponerCamara(); }
  /* CD2a: modo «Calles». Con él activo, un dedo dibuja el trazo sobre el suelo; dos dedos siguen moviendo la cámara. Apagado, nada cambia. */
  get enCalles() { return !!this._calles; }
  calles(on) {
    on = !!on; if (on === !!this._calles) return;
    if (!on) { const c = this._calles; c.barra.quitar(); Calles3d.limpiar(); this._calles = null; if (c.puso && this._plano) this.plano(false); if (this.opts.onCallesSalir) this.opts.onCallesSalir(); return; }
    if (!E) return; const puso = !this._plano; if (puso) this.plano(true);
    Calles3d.montar(scene);
    const c = this._calles = { puso, trazo: [], formas: null, cual: 'tal', prop: null, barra: null };
    c.barra = crearBarra(this.host, { salir: () => this.calles(false), proponer: () => this.callesProponer(), forma: k => { c.cual = k; this.callesMuestra(); }, borrar: () => this.callesBorra(),
      hacer: () => this.callesHaz(c.formas && c.formas[c.cual]), aceptar: () => this.callesHaz(c.prop && c.prop.pts), descartar: () => this.callesBorra() });
  }
  callesBorra() { const c = this._calles; if (!c) return; c.trazo = []; c.formas = null; c.prop = null; Calles3d.pintar({}); c.barra.elegir(); }
  callesEmpieza(x, y) { const c = this._calles; c.trazo = []; c.formas = null; c.prop = null; c.barra.elegir(); const g = sueloEn(x, y); if (g) c.trazo.push(g); Calles3d.pintar({ trazo: c.trazo }); }
  callesSigue(x, y) { const c = this._calles; if (!c) return; const g = sueloEn(x, y), u = c.trazo[c.trazo.length - 1]; if (!g) return; if (!u || Math.hypot(g[0] - u[0], g[1] - u[1]) >= 3) { c.trazo.push(g); Calles3d.pintar({ trazo: c.trazo }); } }
  callesAbandona() { const c = this._calles; if (c) { c.trazo = []; Calles3d.pintar({}); } }
  callesSuelta() { const c = this._calles; if (!c) return; if (c.trazo.length < 2 || CI.largoTrazo(c.trazo) < 6) { this.callesBorra(); return; }
    c.formas = Calles.formas(E, c.trazo); c.cual = 'tal'; this.callesMuestra(); }
  callesMuestra() { const c = this._calles; if (!c || !c.formas) return; const pts = c.formas[c.cual], v = Calles.validar(E, pts);
    Calles3d.pintar({ forma: pts, ok: v.ok }); c.barra.trazado({ cual: c.cual, ok: v.ok, motivo: v.motivo, largo: v.largo, costeTxt: Calles.costeTexto(v.coste) }); }
  callesProponer() { const c = this._calles; if (!c) return; const p = Calles.proponer(E);
    if (!p) { Calles3d.pintar({}); c.barra.aviso('Ahora el arquitecto no ve un buen sitio para otra calle.'); return; }
    c.trazo = []; c.formas = null; c.prop = p; Calles3d.pintar({ propuesta: p.pts }); c.barra.propuesta({ porque: p.porque, costeTxt: Calles.costeTexto(Calles.coste(p.largo)) }); }
  callesHaz(pts) { const c = this._calles; if (!c || !pts) return;
    const r = this.opts.onCalle ? this.opts.onCalle(pts) : CI.trazarCalle(E, pts, false);
    if (r === false || (r && r.ok === false)) { Calles3d.pintar({}); c.barra.aviso((r && r.motivo) || 'No se pudo hacer la calle.'); return; }
    sincronizar(true); this.callesBorra(); Calles3d.pintar({ hecha: pts }); clearTimeout(c.tHecha); c.tHecha = setTimeout(() => { if (this._calles === c) Calles3d.pintar({}); }, this.opts.msDestello || 3000); }
  /* CV1: vista de plano. Cámara casi a plomo que encuadra la urbe entera y sin bruma. Solo vista; no toca reglas ni datos. */
  get enPlano() { return !!this._plano; }
  /* PN3: la aldea de la polis (E.sinUrbe, sin urbe): su centro y su radio (ágora, casas y edificios menos los campos), para encuadrarla de cerca */
  aldea() { if (!E || !E.sinUrbe || !E.foro) return null; const pts = [[E.foro.x, E.foro.z]]; for (const l of E.parcelas || []) if (l.casa && !l.casa.ruina && !l.fuera) pts.push([l.x, l.z]); for (const e of E.edificios || []) if (e.tipo !== 'granja') pts.push([e.x, e.z]);
    let cx = 0, cz = 0; for (const q of pts) { cx += q[0]; cz += q[1]; } cx /= pts.length; cz /= pts.length; let r = 30; for (const q of pts) r = Math.max(r, Math.hypot(q[0] - cx, q[1] - cz) + 12); return { cx, cz, r }; }
  plano(on, hacia, ya) {
    on = !!on; if (on === !!this._plano && !ya) return; if (on === !!this._plano && ya && !this.planoA) return;
    const now = performance.now(), de = { tx: cam.tx, tz: cam.tz, d: cam.d, az: cam.az, el: cam.el, nk: nieblaK };
    const kEl = d => { const k = Math.min(1, Math.max(0, (d - 120) / 700)); return (21 + 13 * k * (2 - k)) * Math.PI / 180; };
    let a;
    if (on) {
      this.camA = null; this._prev = { tx: cam.tx, tz: cam.tz, d: cam.d, az: cam.az, elF: cam.elF || 0 };
      const u = E && E.urbe, f = E && E.foro; let R = (u && u.RU ? Math.max(...u.RU) + 7 : 300), cx = f ? f.x : 0, cz = f ? f.z : -20;
      /* CV4a: se encuadra el contorno de la urbe (su centro y su radio de verdad), no un círculo alrededor del foro: junto al río la urbe queda descentrada y se veía pequeña */
      if (u && u.borde && u.borde.length) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of u.borde) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[1]); z1 = Math.max(z1, q[1]); } cx = (x0 + x1) / 2; cz = (z0 + z1) / 2; R = 7; for (const q of u.borde) R = Math.max(R, Math.hypot(q[0] - cx, q[1] - cz) + 7); }
      const ald = !u && this.aldea(); if (ald) { cx = ald.cx; cz = ald.cz; R = ald.r * 1.1; }      // PN3b3: la aldea (ágora, casas y edificios) llena el ancho para contar las casas a ojo
      const asp = vista.w / Math.max(1, vista.h), fov = vista.w < vista.h ? 50 : 38;
      const tv = Math.tan(fov * Math.PI / 360), th = Math.min(tv, tv * asp);
      const dEnc = Math.min(4000, R * PLANO_MARGEN / th);
      a = { tx: cx, tz: cz, d: dEnc, az: planoBaseOn ? 0 : cam.az, el: PLANO_EL * Math.PI / 180, nk: 0.02 }; cam.dMax = planoBaseOn ? (ald ? Math.max(dEnc * 1.12, 1600) : dEnc * 1.12) : 4000; if (planoBaseOn) { cam.dMin = PLANO_DMIN; cam.pan = { x: cx, z: cz, r: ald ? Math.max(R * PLANO_PAN, 450) : R * PLANO_PAN }; } this._plano = true;
    } else {
      const P = hacia || this._prev || { tx: cam.tx, tz: cam.tz, d: Math.min(cam.d, 640), az: cam.az, elF: 0 }, efi = P.elF || 0;
      a = { tx: P.tx, tz: P.tz, d: P.d, az: P.az === undefined ? cam.az : P.az, el: efi || kEl(P.d), nk: 1, fin: true, elF: efi }; this._plano = false; this._prev = null;
    }
    if (!de.el) de.el = kEl(de.d);
    if (ya) { this.planoA = null; Object.assign(cam, { tx: a.tx, tz: a.tz, d: a.d, az: a.az, elF: on ? a.el : (a.elF || 0) }); nieblaK = a.nk; ambientePlano(); if (!on) { delete cam.dMax; delete cam.dMin; delete cam.pan; } ponerCamara(); return; }
    cam.elF = de.el; this.planoA = { t0: now, de, a }; if (this.opts && this.opts.onPlano && !hacia) this.opts.onPlano(on);
  }
  /* CD1a: vuelve a la vista de arriba sin animación, con la urbe entera encuadrada */
  planoBase() { planoBaseOn = true; this.plano(false, null, true); this.plano(true, null, true); }
  planoPaso() {
    const A = this.planoA;
    if (A) { const u = Math.min(1, (performance.now() - A.t0) / 800), f = u * u * (3 - 2 * u), d = A.de, a = A.a, L = (x, y) => x + (y - x) * f;
      cam.tx = L(d.tx, a.tx); cam.tz = L(d.tz, a.tz); cam.d = Math.exp(L(Math.log(d.d), Math.log(a.d))); cam.az = L(d.az, a.az); cam.elF = L(d.el, a.el); nieblaK = L(d.nk, a.nk); ambientePlano();
      if (u >= 1) { this.planoA = null; if (a.fin) { cam.elF = a.elF || 0; delete cam.dMax; delete cam.dMin; delete cam.pan; } } }
    else if (this._plano && !planoBaseOn && cam.d < 300) { this.plano(false, { tx: cam.tx, tz: cam.tz, d: cam.d, az: cam.az }); if (this.opts && this.opts.onPlano) this.opts.onPlano(false); }
  }
  /* vistas rápidas: ciudad entera, calle o ejército */
  view(name) {
    this.plano(false, null, true); this.camA = null; cam.elF = 0; const f = E && E.foro, vert = vista.w < vista.h;
    if (name === 'calle') { let v = null, mejor = 0; if (E && E.vias && E.parcelas) { const nc = {}; for (const l of E.parcelas) if (l.casa && !l.fuera) nc[l.via] = (nc[l.via] || 0) + 1; for (const q of E.vias) if (q.p && q.p.length > 1 && q.largo >= 40 && (nc[q.id] || 0) > mejor) { mejor = nc[q.id]; v = q; } }      // la vía con más casas, vista a lo largo
      if (v) { const p = v.p; let sx = 0, sz = 0, n = 0; for (const l of E.parcelas) if (l.casa && !l.fuera && l.via === v.id) { sx += l.x; sz += l.z; n++; } sx /= n || 1; sz /= n || 1;      // el centro de las casas de esa vía
        let k = 0, dm = 1e9; p.forEach((q, i) => { const dd = Math.hypot(q[0] - sx, q[1] - sz); if (dd < dm) { dm = dd; k = i; } }); const i0 = Math.max(0, k - 2), i1 = Math.min(p.length - 1, k + 2), a = p[i0], b = p[k]; cam.tx = b[0]; cam.tz = b[1]; cam.az = Math.atan2(-(p[i1][0] - a[0]), -(p[i1][1] - a[1])); } else { cam.tx = f ? f.x : 0; cam.tz = f ? f.z + 20 : 0; cam.az = 0.25; }
      cam.d = 70; cam.elF = 0.3; }
    else if (name === 'ejercito') { const g = this.guarn || (f ? { x: f.x, z: f.z + 46 } : { x: 0, z: 0 }); cam.tx = g.x; cam.tz = g.z; cam.d = 90; cam.az = 0.35; cam.elF = 0.3; }
    else if (this.aldea()) { const A = this.aldea(); cam.tx = A.cx; cam.tz = A.cz; cam.az = azPolis(A.cx, A.cz); cam.d = Math.max(85, A.r * (vert ? 2.3 : 1.7)); if (acro && esPolis()) { cam.d *= vert ? 1.35 : 1.5; cam.elF = vert ? 0.27 : 0.12; cam.tx -= Math.cos(cam.az) * 45; cam.tz += Math.sin(cam.az) * 45; } }      // CV1: algo más baja, para ver la acrópolis y el cielo      // PN3b: la aldea de cerca, más cerca que antes (se cuentan las casas)
    else { let cx = f ? f.x : 0, cz = f ? f.z - 10 : -20, r = 120; if (E && E.surco && E.surco.length) { cx = cz = 0; for (const p of E.surco) { cx += p[0]; cz += p[1]; } cx /= E.surco.length; cz /= E.surco.length; r = 0; for (const p of E.surco) r = Math.max(r, Math.hypot(p[0] - cx, p[1] - cz)); r = Math.max(r, 120); } cam.tx = cx; cam.tz = cz; cam.az = 0; cam.d = Math.max(260, r * (vert ? 3.6 : 2.8)); }
    ponerCamara();
  }
  resize() { const w = host.clientWidth || 1, h = host.clientHeight || 1; renderer.setSize(w, h, false); vista.w = w; vista.h = h; if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); } ponerCamara(); }
  ponerAmbiente(on) { ponerAmbiente(on); }
  ambienteNeutro(b) { neutro = !!b; }      // pruebas: sin tono ni viñeta, para comparar con el dibujo directo
}

/* ---------- CD5b: capas pintadas sobre el suelo (manchas de barrio, zonas de servicio) ----------
   Una malla plana por capa, con una textura de canvas transparente y UNA llamada de dibujo. Sigue el relieve (altura) y se pinta
   por encima de tejados y suelo (sin prueba de profundidad), como una acuarela encima del plano. Solo funciones nuevas: nada de lo anterior cambia. */
const capasSuelo = new Map();
export function quitarCapa(nombre) {
  const c = capasSuelo.get(nombre); if (!c) return;
  scene.remove(c.malla); c.malla.geometry.dispose(); c.malla.material.map.dispose(); c.malla.material.dispose(); capasSuelo.delete(nombre);
}
/* canvas: dibujo con la esquina de arriba a la izquierda en (x0, z0) del mundo. rect = {x0, z0, x1, z1}. opc = {orden, opacidad} */
export function capaSuelo(nombre, canvas, rect, opc = {}) {
  const k = [rect.x0, rect.z0, rect.x1, rect.z1].join(','), c = capasSuelo.get(nombre), op = opc.opacidad === undefined ? 1 : opc.opacidad;
  if (c && c.k === k && c.malla.material.map.image === canvas) { c.malla.material.map.needsUpdate = true; c.malla.material.opacity = op; return; }
  quitarCapa(nombre);
  const { x0, z0, x1, z1 } = rect, sx = Math.max(2, Math.min(80, Math.ceil((x1 - x0) / 10))), sz = Math.max(2, Math.min(80, Math.ceil((z1 - z0) / 10)));
  const pos = new Float32Array((sx + 1) * (sz + 1) * 3), uv = new Float32Array((sx + 1) * (sz + 1) * 2), idx = [];
  for (let j = 0; j <= sz; j++) for (let i = 0; i <= sx; i++) {
    const n = j * (sx + 1) + i, x = x0 + (x1 - x0) * i / sx, z = z0 + (z1 - z0) * j / sz;
    pos[n * 3] = x; pos[n * 3 + 1] = altura(x, z) + 1.2; pos[n * 3 + 2] = z; uv[n * 2] = i / sx; uv[n * 2 + 1] = 1 - j / sz;
    if (i < sx && j < sz) { const a = n, b = n + 1, d = n + sx + 1, e = n + sx + 2; idx.push(a, b, d, b, e, d); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: !!opc.bajoCasas || false, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide, opacity: op }));  /* bajoCasas: la mancha queda bajo los tejados, no los tiñe */
  m.renderOrder = 20 + (opc.orden || 0); m.frustumCulled = false; scene.add(m); capasSuelo.set(nombre, { malla: m, k });
}
/* ganchos para la vista (barrio-ui.js los usa por la instancia, sin importar este módulo) */
CityView3D.prototype.capaSuelo = function (n, c, r, o) { capaSuelo(n, c, r, o); };
CityView3D.prototype.quitarCapa = function (n) { quitarCapa(n); };
CityView3D.prototype.camObj = function () { return cam; };
/* CDe2: estados de los barrios que da el juego (Game.necEstados): solo repinta si cambian. Reemplaza lo forzado antes. */
CityView3D.prototype.estadosBarrios = function (lista) { const f = (lista || []).map(x => x || '').join(','); if (f === estJuego) return; estJuego = f; estForzado.clear(); (lista || []).forEach((e, i) => { if (e) estForzado.set(i, e); }); estFirma = ''; aplicarEstados(); };
CityView3D.prototype.firma = function () { return [cam.tx.toFixed(1), cam.tz.toFixed(1), cam.d.toFixed(1), cam.az.toFixed(3), desvio.toFixed(1), vista.w, vista.h].join('|'); };
