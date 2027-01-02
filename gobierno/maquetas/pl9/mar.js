/* Maqueta PL9b-2: Politeia, el mar. Un mercante ateniense del 594 a.C. entre el Falero y Egina, con una decisión a bordo.
   Relieve real de assets/mapa-grecia/alturas.png (golfo Sarónico). Arte de 0 A.D. (CC BY-SA 3.0). */
import * as THREE from 'three';
import { preloadStatic, staticInstances, staticMesh } from '../../../js/gfx/statics.js';

const $ = (id) => document.getElementById(id);
const Q = new URLSearchParams(location.search);
const ESCENA = Q.get('escena') || '';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let sem = 594; const azar = () => { sem = (sem * 1664525 + 1013904223) >>> 0; return sem / 4294967296; };

/* ---------------- el mundo: 1 píxel del relieve (0,366 km) = 3 unidades ---------------- */
const PX0 = 760, PY0 = 800, RW = 400, RH = 320;               // recorte del relieve que se levanta en 3D (golfo Sarónico)
const FX = 1053.6, FZ = 935.6, K = 3, KV = 26;                // el Falero es el origen; KV = metros por unidad de altura (relieve exagerado ×4,7)
const aPix = (lon, lat) => [(lon - 19.3) / 9 * 2160, (41 - lat) / 6.3 * 1920];
const aMundo = (lon, lat) => { const [px, py] = aPix(lon, lat); return [(px - FX) * K, (py - FZ) * K]; };
const deMundo = (x, z) => { const px = x / K + FX, py = z / K + FZ; return [19.3 + px / 240, 41 - py / 304.76]; };
const X0 = (PX0 - FX) * K, Z0 = (PY0 - FZ) * K;

let ALT = null, COA = null, HU = null;                         // relieve completo (m, costa) y alturas en unidades del recorte
async function cargarRelieve() {
  const bl = await (await fetch('assets/mapa-grecia/alturas.png')).blob();
  let img; try { img = await createImageBitmap(bl, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); } catch (e) { img = await createImageBitmap(bl); }
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data, n = c.width * c.height; ALT = new Int16Array(n); COA = new Uint8Array(n);
  for (let i = 0; i < n; i++) { let m = Math.round((d[i * 4] * 256 + d[i * 4 + 1]) / 6 - 5000); const co = d[i * 4 + 2]; if (co >= 128 && m < 2) m = 2; if (co < 128) m = Math.min(m, -4); ALT[i] = m; COA[i] = co; }
  c.width = c.height = 1;
  /* alturas del recorte en unidades: tierra con playas suaves junto a la costa, mar con fondo que baja deprisa */
  HU = new Float32Array(RW * RH); const W = 2160;
  for (let j = 0; j < RH; j++) for (let i = 0; i < RW; i++) {
    const k = (PY0 + j) * W + PX0 + i, co = COA[k];
    if (co >= 128) { const dl = (co - 128) * 0.375; HU[j * RW + i] = Math.max(0.03, ALT[k] / KV * (0.12 + 0.88 * sstep(0, 11, dl))); }
    else { const ds = (128 - co) * 0.375; HU[j * RW + i] = -Math.min(14, 0.1 + 0.3 * ds); }
  }
  /* un suavizado ligero solo en la tierra */
  const cp = HU.slice(); for (let j = 1; j < RH - 1; j++) for (let i = 1; i < RW - 1; i++) { const k = j * RW + i; if (cp[k] <= 0.05) continue; let s = 0, w = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const v = cp[k + b * RW + a]; if (v > 0.02) { s += v; w++; } } HU[k] = lerp(cp[k], s / w, 0.6); }
}
function Hf(x, z) {
  const fx = (x - X0) / K, fz = (z - Z0) / K; if (fx < 0 || fz < 0 || fx > RW - 1.001 || fz > RH - 1.001) return -12;
  const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * RW + i;
  return lerp(lerp(HU[k], HU[k + 1], u), lerp(HU[k + RW], HU[k + RW + 1], u), v);
}
const esMar = (x, z, m = 0.45) => Hf(x, z) < -m;

/* ---------------- olas (la misma suma en CPU y en el sombreador) ---------------- */
const OLAS = [[0.15, 44, 0.62], [0.78, 24, 0.34], [-0.55, 13.5, 0.2], [1.45, 7.6, 0.1], [-1.25, 4.3, 0.055]];
const ESTADO = { mar: 1, zs0: 30, tormenta: 0 };                   // mar: amplitud base; zs0: dónde empieza el mar gruesa; tormenta 0..1: llega
const stormK = (z) => sstep(ESTADO.zs0, ESTADO.zs0 + 420, z);
function olaAlt(x, z, t) {
  const A = ESTADO.mar * (1 + 1.3 * stormK(z)); let h = 0;
  OLAS.forEach(([a, wl, am], i) => { const k = 2 * Math.PI / wl, w = Math.sqrt(1.6 * k); h += am * A * Math.sin(k * (Math.sin(a) * x + Math.cos(a) * z) - w * t + i * 1.7); });
  return h;
}

/* ---------------- render nítido ---------------- */
const lienzo = $('lienzo');
const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const NIEBLA = new THREE.Color(0xc4d6e2);
scene.fog = new THREE.Fog(NIEBLA, 500, 3000);
const camera = new THREE.PerspectiveCamera(58, 1, 0.3, 6000);
const hemi = new THREE.HemisphereLight(0xcfe3ff, 0x8d7a58, 1.15);
const sol = new THREE.DirectionalLight(0xffe6bd, 2.9);
sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.05;
const SOLDIR = new THREE.Vector3(-0.62, 0.5, 0.34).normalize();
const sc = sol.shadow.camera; sc.near = 1; sc.far = 120; sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; sc.updateProjectionMatrix();
scene.add(hemi, sol, sol.target);

/* cielo de tarde de verano; al sur se oscurece con la tormenta */
const GLSL_CIELO = `
  vec3 cieloCol(vec3 d, float tor) {
    float h = clamp(d.y, 0.0, 1.0);
    vec3 c = mix(vec3(0.80, 0.87, 0.92), vec3(0.16, 0.40, 0.78), pow(h, 0.45));
    vec3 oscuro = mix(vec3(0.20, 0.23, 0.30), vec3(0.10, 0.12, 0.18), pow(h, 0.6));
    float sur = smoothstep(-0.15, 0.85, d.z) * (1.0 - smoothstep(0.0, 0.9, h * 1.4));
    c = mix(c, oscuro, clamp(sur * (0.82 + 0.18 * tor) + tor * 0.35 * smoothstep(-0.2, 0.9, d.z), 0.0, 0.97));
    float s = max(dot(d, normalize(vec3(-0.62, 0.5, 0.34))), 0.0);
    c += vec3(1.0, 0.82, 0.55) * (pow(s, 6.0) * 0.28 * (1.0 - 0.6 * tor) + smoothstep(0.9993, 0.9998, s) * 2.2);
    return c;
  }`;
const cieloMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTor: { value: 0 } },
  vertexShader: 'varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `varying vec3 vD; uniform float uTor; ${GLSL_CIELO} void main(){ vec3 d=normalize(vD); vec3 c=cieloCol(d,uTor); c=mix(c, cieloCol(vec3(d.x,0.0,d.z),uTor)*0.97, smoothstep(0.0,-0.12,d.y)); gl_FragColor=vec4(c,1.0); }` });
const cielo = new THREE.Mesh(new THREE.SphereGeometry(5000, 32, 16), cieloMat); cielo.renderOrder = -10; cielo.frustumCulled = false; scene.add(cielo);

const cargador = new THREE.TextureLoader();
const tex = (f, srgb = true) => { const t = cargador.load('assets/static/' + f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
const T = { grass: tex('terr_grass.webp'), dry: tex('terr_dry.webp'), dirt: tex('terr_dirt.webp'), sand: tex('terr_sand.webp'), aguaN: tex('water_norm.webp', false) };

/* ---------------- tierra: la costa de verdad ---------------- */
function crearTierra() {
  const g = new THREE.PlaneGeometry((RW - 1) * K, (RH - 1) * K, RW - 1, RH - 1).rotateX(-Math.PI / 2); g.translate(X0 + (RW - 1) * K / 2, 0, Z0 + (RH - 1) * K / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, HU[i]); g.computeVertexNormals();
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uGrass: { value: T.grass }, uDry: { value: T.dry }, uDirt: { value: T.dirt }, uSand: { value: T.sand } });
    sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP = (modelMatrix * vec4(position,1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vWP; uniform sampler2D uGrass,uDry,uDirt,uSand;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      vec2 p = vWP.xz; float h = vWP.y;
      vec3 nrm = normalize(cross(dFdx(vWP), dFdy(vWP)));
      float pend = 1.0 - abs(nrm.y);
      float macro = 0.8 + 0.45 * texture2D(uDry, p / 83.0).g;
      vec3 gra = texture2D(uGrass, p / 7.0).rgb * texture2D(uGrass, p / 2.2).rgb * 2.0 * macro * vec3(0.95, 0.98, 0.7);
      vec3 sec = texture2D(uDry, p / 8.0).rgb * (0.8 + 0.4 * texture2D(uDry, p / 2.6).r) * macro * vec3(1.08, 0.98, 0.84);
      vec3 roca = texture2D(uDirt, p / 5.0).rgb * texture2D(uDirt, p / 1.7).rgb * 2.2 * vec3(1.05, 0.98, 0.9);
      vec3 are = texture2D(uSand, p / 6.0).rgb * 1.12 * vec3(1.0, 0.95, 0.82);
      float ruido = texture2D(uDry, p / 61.0 + 0.3).r;
      float wSec = clamp(sstep0(3.0, 14.0, h) * 0.75 + (ruido - 0.5) * 0.9 + 0.12, 0.0, 1.0);
      vec3 col = mix(gra, sec, wSec);
      col = mix(col, roca, clamp(sstep0(0.16, 0.5, pend) * 0.85 + sstep0(15.0, 24.0, h) * 0.5, 0.0, 1.0));
      col = mix(are, col, sstep0(0.25, 1.5, h));
      col = mix(vec3(0.46, 0.5, 0.42) * texture2D(uSand, p / 5.0).rgb * 1.5, col, sstep0(-0.4, 0.15, h));       // bajo el agua
      diffuseColor.rgb *= col;`).replace('void main()', 'float sstep0(float a, float b, float x){ float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }\nvoid main()');
  };
  const t = new THREE.Mesh(g, m); t.frustumCulled = false; return t;
}

/* textura de alturas para que el agua sepa dónde es poco profundo */
function texAlturas() {
  const a = new Uint16Array(RW * RH); for (let i = 0; i < a.length; i++) a[i] = THREE.DataUtils.toHalfFloat(HU[i]);
  const t = new THREE.DataTexture(a, RW, RH, THREE.RedFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; return t;
}

/* ---------------- agua: olas que se mueven, color del Egeo, espuma y orilla ---------------- */
const glslOlas = OLAS.map(([a, wl, am], i) => { const k = 2 * Math.PI / wl, w = Math.sqrt(1.6 * k), sx = Math.sin(a), cz = Math.cos(a);
  return `{ float ph = ${k.toFixed(5)} * (${sx.toFixed(5)} * p.x + ${cz.toFixed(5)} * p.y) - ${w.toFixed(5)} * uT + ${(i * 1.7).toFixed(2)}; float s = sin(ph), c = cos(ph); h += ${am} * A * s; gx += ${am} * A * ${(k * sx).toFixed(5)} * c; gz += ${am} * A * ${(k * cz).toFixed(5)} * c; }`; }).join('\n');
const aguaMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: true, fog: false, side: THREE.DoubleSide,
  uniforms: { uT: { value: 0 }, uMar: { value: 1 }, uZs0: { value: 30 }, uCam: { value: new THREE.Vector3() }, uHT: { value: null }, uN: { value: T.aguaN }, uSol: { value: SOLDIR.clone() }, uTor: { value: 0 },
    uRect: { value: new THREE.Vector4(X0, Z0, RW * K, RH * K) } },
  vertexShader: `uniform float uT, uMar, uZs0; varying vec3 vW; varying vec3 vN; varying float vH; varying float vA;
    float ss(float a, float b, float x){ float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
    void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vec2 p = w.xz; float h = 0.0, gx = 0.0, gz = 0.0; float A = uMar * (1.0 + 1.3 * ss(uZs0, uZs0 + 300.0, p.y)); vA = A;
      ${glslOlas}
      w.y = h; vW = w.xyz; vH = h; vN = normalize(vec3(-gx, 1.0, -gz)); gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform float uT, uTor, uZs0; uniform vec3 uCam, uSol; uniform sampler2D uHT, uN; uniform vec4 uRect; varying vec3 vW; varying vec3 vN; varying float vH; varying float vA;
    float ss(float a, float b, float x){ float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
    ${GLSL_CIELO}
    void main(){
      vec3 V = normalize(uCam - vW); float dist = length(uCam - vW);
      float tor = ss(uZs0, uZs0 + 300.0, vW.z);
      vec2 uv1 = vW.xz * 0.055 + vec2(uT * 0.010, uT * 0.017), uv2 = vW.xz * 0.16 + vec2(-uT * 0.021, uT * 0.009), uv3 = vW.xz * 0.43 + vec2(uT * 0.03, -uT * 0.02);
      vec3 n1 = texture2D(uN, uv1).xyz * 2.0 - 1.0, n2 = texture2D(uN, uv2).xyz * 2.0 - 1.0, n3 = texture2D(uN, uv3).xyz * 2.0 - 1.0;
      float lej = 1.0 - ss(120.0, 700.0, dist);
      vec3 N = normalize(vN + vec3(n1.x + n2.x * 0.8 + n3.x * 0.5, 0.0, n1.y + n2.y * 0.8 + n3.y * 0.5) * (0.26 + 0.12 * tor) * (0.35 + 0.65 * lej));
      vec2 uvT = (vW.xz - uRect.xy) / uRect.zw; float ht = -50.0; float dentro = step(0.0, uvT.x) * step(uvT.x, 1.0) * step(0.0, uvT.y) * step(uvT.y, 1.0);
      ht = mix(-14.0, texture2D(uHT, uvT).r, dentro); float prof = -ht;
      vec3 prof_c = mix(vec3(0.16, 0.66, 0.62), vec3(0.03, 0.30, 0.46), ss(0.2, 5.5, prof)); prof_c = mix(prof_c, vec3(0.02, 0.17, 0.34), ss(4.0, 13.0, prof));
      vec3 tormenta = vec3(0.045, 0.14, 0.19); vec3 base = mix(prof_c, tormenta * (0.6 + 0.5 * ss(0.0, 5.0, prof)), min(1.0, tor * 1.0 + uTor * 0.5));
      float luz = 0.62 + 0.45 * max(dot(N, normalize(uSol)), 0.0); base *= luz * mix(1.0, 0.65, tor);
      vec3 R = reflect(-V, N); R.y = abs(R.y); vec3 sky = cieloCol(normalize(R), max(tor, uTor));
      float fr = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 4.2); fr = clamp(fr * (1.0 + 0.4 * ss(0.0, 1.0, tor)), 0.0, 0.88);
      vec3 col = mix(base, sky, fr);
      float spec = pow(max(dot(R, normalize(uSol)), 0.0), 380.0) * 2.6 * (1.0 - 0.8 * tor) + pow(max(dot(R, normalize(uSol)), 0.0), 36.0) * 0.18 * (1.0 - 0.8 * tor);
      col += vec3(1.0, 0.86, 0.62) * spec;
      float ruido = n1.x * n2.y + n3.x * 0.5;
      float cresta = ss(0.55, 1.0, vH / (0.55 * vA + 0.001) + ruido * 0.45) * (0.1 + 0.9 * ss(0.0, 0.9, tor + uTor * 0.8));
      float olaOri = ss(0.9, 0.0, prof + 0.28 * sin(uT * 1.1 + vW.x * 0.4 + vW.z * 0.31) + ruido * 0.25);
      float esp = clamp(max(cresta * 0.85, olaOri), 0.0, 1.0) * (1.0 - 0.3 * ss(0.0, 1.0, tor)) ;
      col = mix(col, vec3(0.96, 0.98, 0.98), esp * 0.9);
      vec3 hd = normalize(vec3(vW.x - uCam.x, 0.02, vW.z - uCam.z)); vec3 fogc = cieloCol(hd, max(tor, uTor)) * 0.96;
      col = mix(col, fogc, ss(500.0, 3200.0, dist) * 0.92);
      float alfa = ss(-0.02, 0.16, prof) * (1.0 - 0.0 * olaOri);
      gl_FragColor = vec4(col, alfa); }` });
function crearAgua() {
  const NR = 200, NS = 360, pos = new Float32Array((NR + 1) * NS * 3 + 3), idx = []; let n = 0; pos[n++] = 0; pos[n++] = 0; pos[n++] = 0;
  for (let i = 1; i <= NR; i++) { const r = 1700 * Math.pow(i / NR, 2.5) + 0.4; for (let s = 0; s < NS; s++) { const a = s / NS * Math.PI * 2; pos[n++] = Math.cos(a) * r; pos[n++] = 0; pos[n++] = Math.sin(a) * r; } }
  for (let s = 0; s < NS; s++) idx.push(0, 1 + s, 1 + (s + 1) % NS);
  for (let i = 1; i < NR; i++) for (let s = 0; s < NS; s++) { const a = 1 + (i - 1) * NS + s, b = 1 + (i - 1) * NS + (s + 1) % NS, c = a + NS, d = b + NS; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  const m = new THREE.Mesh(g, aguaMat); m.frustumCulled = false; m.renderOrder = 3; return m;
}
const MARGEN_LEJOS = new THREE.Mesh(new THREE.PlaneGeometry(14000, 14000).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0b2b45, fog: false })); MARGEN_LEJOS.position.y = -16; scene.add(MARGEN_LEJOS);

/* ---------------- nubes: masas con volumen y bordes nítidos ---------------- */
const nubeMat = new THREE.ShaderMaterial({ fog: false, uniforms: { uSol: { value: SOLDIR.clone() }, uFlash: { value: 0 } },
  vertexShader: 'attribute float aOsc; varying vec3 vN; varying vec3 vW; varying float vOsc; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vOsc = aOsc; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec3 uSol; uniform float uFlash; varying vec3 vN; varying vec3 vW; varying float vOsc;
    float ss(float a, float b, float x){ float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
    void main(){ vec3 n = normalize(vN); vec3 V = normalize(cameraPosition - vW); vec3 S = normalize(uSol);
      float nl = dot(n, S) * 0.5 + 0.5; float alto = ss(25.0, 230.0, vW.y);
      float r = sin(vW.x * 0.071 + vW.y * 0.043) * sin(vW.z * 0.063 - vW.y * 0.05) * 0.5 + 0.5;
      vec3 sombra = mix(vec3(0.07, 0.09, 0.13), vec3(0.34, 0.37, 0.44), alto * 0.8 + r * 0.25);
      vec3 luz = mix(vec3(0.74, 0.76, 0.82), vec3(1.0, 0.94, 0.82), ss(0.4, 1.0, nl));
      vec3 blanco = mix(vec3(0.58, 0.64, 0.74), vec3(1.0, 0.98, 0.94), ss(0.25, 0.95, nl));
      vec3 cum = mix(sombra, luz, ss(0.28, 0.95, nl * (0.55 + 0.45 * alto) + r * 0.12)); cum = mix(cum, blanco, 0.55);
      vec3 somS = mix(vec3(0.035, 0.048, 0.08), vec3(0.15, 0.18, 0.25), alto * 0.6 + r * 0.3);
      vec3 luzS = mix(vec3(0.30, 0.34, 0.42), vec3(1.0, 0.88, 0.7), ss(0.6, 1.0, nl));
      vec3 sto = mix(somS, luzS, ss(0.42, 0.99, nl * (0.45 + 0.55 * alto) + r * 0.1));
      vec3 c = mix(cum, sto, vOsc);
      float borde = pow(1.0 - max(dot(n, V), 0.0), 2.6);
      c += vec3(1.0, 0.88, 0.62) * borde * ss(0.35, 1.0, dot(n, S) + 0.45) * 0.85 * (0.4 + 0.6 * vOsc);
      c += vec3(0.8, 0.86, 1.0) * uFlash * (0.35 + 0.65 * alto) * vOsc;
      float f = ss(900.0, 4200.0, length(cameraPosition - vW)); c = mix(c, vec3(0.62, 0.7, 0.78), f * 0.7);
      gl_FragColor = vec4(c, 1.0); }` });
function ruidoV(x, y, z) { return Math.sin(x * 0.9 + Math.sin(y * 1.3 + z * 0.7)) * Math.sin(y * 1.1 + Math.sin(z * 1.7 + x * 0.5)) * Math.sin(z * 0.8 + Math.sin(x * 1.9 - y * 0.6)); }
function blob(r, osc, aplast) {
  const g = new THREE.SphereGeometry(r, 36, 24); const p = g.attributes.position, n = p.count, oscA = new Float32Array(n).fill(osc);
  for (let i = 0; i < n; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r; const d = 1 + 0.2 * ruidoV(x * 2.2, y * 2.2, z * 2.2) + 0.1 * ruidoV(x * 5, y * 5, z * 5) + 0.05 * ruidoV(x * 11, y * 11, z * 11); p.setXYZ(i, x * r * d, y * r * d * aplast, z * r * d); }
  g.setAttribute('aOsc', new THREE.BufferAttribute(oscA, 1)); g.computeVertexNormals(); return g;
}
const nubesGrupo = new THREE.Group(); scene.add(nubesGrupo); const frenteTormenta = new THREE.Group(); nubesGrupo.add(frenteTormenta);
function nube(grupo, x, y, z, r, osc, aplast = 0.8) { const m = new THREE.Mesh(blob(r, osc, aplast), nubeMat); m.position.set(x, y, z); m.rotation.y = azar() * 6; m.frustumCulled = false; grupo.add(m); return m; }
function montarNubes() {
  /* el muro de la tormenta, al sur: base plana y oscura, torres hacia arriba */
  for (let k = 0; k < 15; k++) {
    const cx = -820 + k * 118 + (azar() - 0.5) * 60, cz = 640 + (azar() - 0.5) * 140 + Math.abs(k - 7) * 22, alt = 70 + azar() * 110;
    for (let b = 0; b < 4; b++) nube(frenteTormenta, cx + (azar() - 0.5) * 120, 52 + azar() * 20, cz + (azar() - 0.5) * 90, 52 + azar() * 38, 1, 0.55);
    for (let b = 0; b < 6; b++) { const f = b / 5; nube(frenteTormenta, cx + (azar() - 0.5) * 80, 85 + f * alt, cz + (azar() - 0.5) * 70, (62 - f * 26) + azar() * 22, 0.9 - 0.25 * f, 0.9); }
    if (k % 3 === 1) nube(frenteTormenta, cx + 40, 85 + alt + 36, cz, 78, 0.72, 0.5);              // yunque
  }
  /* cúmulos blancos del buen tiempo, al norte y al este */
  for (const [x, z, y, s] of [[-300, -1500, 210, 1], [350, -1700, 260, 1.2], [1250, -400, 230, 1], [-1400, -900, 240, 1.1], [900, -1300, 200, 1.2], [1700, 200, 250, 1.1], [-1700, 300, 220, 1], [100, -2000, 300, 1.3]])
    for (let b = 0; b < 6; b++) nube(nubesGrupo, x + (azar() - 0.5) * 220 * s, y + (azar() - 0.4) * 36 * s + (b > 3 ? 40 : 0), z + (azar() - 0.5) * 100 * s, (46 + azar() * 28) * s, 0.0, 0.6);
  /* cortinas de lluvia bajo la tormenta */
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); g.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { const x = azar() * 256, l = 80 + azar() * 170, y = azar() * (256 - l); const gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, 'rgba(190,205,220,0)'); gr.addColorStop(0.25, `rgba(190,205,220,${0.25 + azar() * 0.4})`); gr.addColorStop(1, 'rgba(190,205,220,0.05)'); g.strokeStyle = gr; g.lineWidth = 1 + azar() * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 7, y + l); g.stroke(); }
  const tl = new THREE.CanvasTexture(c); tl.wrapS = tl.wrapT = THREE.RepeatWrapping; tl.colorSpace = THREE.SRGBColorSpace; tl.repeat.set(5, 1);
  const lm = new THREE.MeshBasicMaterial({ map: tl, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.5, fog: false, color: 0xb8c4d4 });
  for (const [x, z, w] of [[-520, 470, 520], [-60, 500, 420], [330, 480, 520], [-230, 420, 220]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 130), lm); m.position.set(x, 52, z + 160); m.rotation.y = (azar() - 0.5) * 0.4; m.renderOrder = 4; frenteTormenta.add(m); }
  return tl;
}

/* ---------------- el barco: mercante de vela de 0 A.D. con carga y marineros ---------------- */
const velaU = { uBulge: { value: 0 }, uLower: { value: 0 }, uT: { value: 0 } };
const nave = new THREE.Group(); const casco = new THREE.Group(); nave.add(casco); scene.add(nave);
const LAY = {
  proa: 1,                                  // signo de z en el modelo hacia donde mira la proa
  cubierta: 1.7,                            // altura de la cubierta (unidades del mundo, en el marco de la nave)
  mastil: [0, 1.75],                        // x, z del mástil
  anforas: [], sacos: [], gente: [],
};
let ribbon = null, ribbonG = null; const anforasMesh = [], lanzadas = [];
function texVela() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#efe3c3'; g.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 256; y += 2) { g.fillStyle = `rgba(120,96,56,${0.05 + 0.05 * Math.sin(y * 1.7)})`; g.fillRect(0, y, 512, 1); }
  for (let x = 0; x < 512; x += 64) { g.fillStyle = 'rgba(110,84,46,0.35)'; g.fillRect(x, 0, 2, 256); g.fillStyle = 'rgba(255,250,235,0.25)'; g.fillRect(x + 2, 0, 1, 256); }
  for (const [y, h] of [[40, 16], [208, 20]]) { g.fillStyle = '#9b2f22'; g.fillRect(0, y, 512, h); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, y + h - 2, 512, 2); }
  for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${90 + (i * 7) % 60},${70 + (i * 5) % 40},40,0.06)`; g.fillRect((i * 97) % 512, (i * 53) % 256, 1 + (i % 3), 1); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function armarNave() {
  const st = staticMesh('barco'); if (!st) { console.warn('Falta el barco'); return; }
  st.scale.setScalar(0.5); st.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  /* la vela cuadrada no viene en el modelo (en 0 A.D. es otra pieza): se cuelga de la verga mayor y se hincha con el viento */
  const W = 15.4, Hh = 5.2, g = new THREE.PlaneGeometry(W, Hh, 30, 16); g.translate(0, -Hh / 2, 0);
  const mat = new THREE.MeshLambertMaterial({ map: texVela(), side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, velaU);
    const forma = `float u = position.x / 7.7, vv = clamp(-position.y / ${Hh.toFixed(2)}, 0.0, 1.0); float sh = sin(3.14159 * vv) * 0.6 + vv * 0.4;`;
    sh.vertexShader = 'uniform float uBulge, uLower, uT;\n' + sh.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      { ${forma} float k = uBulge * (1.0 - uLower) * 3.3; float dzx = k * sh * (-2.0 * u / 7.7); float dzy = k * (1.0 - u * u) * (3.14159 * cos(3.14159 * vv) * 0.6 + 0.4) * (-1.0 / ${Hh.toFixed(2)}); objectNormal = normalize(vec3(-dzx, -dzy, 1.0)); }`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      { ${forma} float k = uBulge * (1.0 - uLower) * 3.3; transformed.z += k * (1.0 - u * u) * sh + 0.13 * sin(uT * 2.7 + position.x * 0.8 + vv * 3.0) * (0.25 + abs(uBulge)) * vv * (1.0 - uLower);
        transformed.x *= 1.0 - 0.07 * vv; transformed.y *= 1.0 - 0.88 * uLower; }`); };
  const vela = new THREE.Mesh(g, mat); vela.position.set(0, 12.85, 4.0); vela.castShadow = true; vela.receiveShadow = true; vela.frustumCulled = false; st.add(vela);
  if (LAY.proa < 0) casco.rotation.y = Math.PI; casco.add(st); return st;
}
function pieza(clave, k) { const g = staticMesh(clave); if (!g) return null; g.scale.setScalar(k); g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; }
function cargarCubierta() {
  const P = LAY.proa;
  /* ánforas de aceite en filas a ambos lados del mástil y a proa */
  const filas = LAY.anforas;
  for (const [x, z, giro, dy0] of filas) { const a = pieza('prop_vaso', 0.44); if (!a) continue; a.position.set(x, LAY.cubierta + dy0, z); a.rotation.y = giro || 0; nave.add(a); anforasMesh.push(a); }
  for (const [x, z, giro, dy0] of LAY.sacos) { const a = pieza('prop_sacos', 0.5); if (!a) continue; a.position.set(x, LAY.cubierta + dy0, z); a.rotation.y = giro || 0; nave.add(a); }
}
const MODS = ['plebeyo', 'artesano', 'plebeyo']; const marineros = [];
function armarGente() {
  LAY.gente.forEach(([x, z, yaw, k, mod, dy0], i) => { const base = glbs[mod]; if (!base) return; const o = base.clone(true); o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    const piv = new THREE.Group(); piv.add(o); piv.scale.setScalar(k); piv.position.set(x, LAY.cubierta + dy0, z); piv.rotation.y = yaw; nave.add(piv); marineros.push({ piv, x, z, yaw, fase: i * 2.1, k, y0: LAY.cubierta + dy0 }); });
}
function armarCinta() {
  const N = 16; const g = new THREE.BufferGeometry(); const pos = new Float32Array((N + 1) * 2 * 3), col = new Float32Array((N + 1) * 2 * 3), idx = [];
  for (let i = 0; i <= N; i++) { const c = (i >> 1) % 2 ? [0.96, 0.92, 0.82] : [0.72, 0.12, 0.1]; for (let s = 0; s < 2; s++) col.set(c, (i * 2 + s) * 3); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  ribbon = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); ribbon.frustumCulled = false; nave.add(ribbon); ribbonG = N;
}
function moverCinta(t, vientoLocal, fuerza) {
  const N = ribbonG, p = ribbon.geometry.attributes.position, L = 2.9, ancho = 0.42, base = new THREE.Vector3(LAY.mastil[0], 8.75, LAY.mastil[1]);
  const dx = vientoLocal.x, dz = vientoLocal.z, lh = Math.hypot(dx, dz) || 1, ux = dx / lh, uz = dz / lh, px = -uz, pz = ux;
  for (let i = 0; i <= N; i++) { const s = i / N, d = s * L, caida = (1 - fuerza) * s * s * 0.9, o = Math.sin(t * (8 + 5 * fuerza) - s * 7.5) * (0.06 + 0.2 * fuerza) * s * 1.6, o2 = Math.sin(t * 9.3 - s * 6.0 + 1.3) * 0.1 * fuerza * s;
    for (let k = 0; k < 2; k++) { const w = (k - 0.5) * ancho * (1 - 0.35 * s); p.setXYZ(i * 2 + k, base.x + ux * d + px * (w + o), base.y - caida + o2 + (k - 0.5) * 0.0, base.z + uz * d + pz * (w + o)); } }
  p.needsUpdate = true;
}
/* sombra bajo el casco, sin depender del agua */
const tdisco = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const salpicaduras = [];
function salpicar(x, z) { const s = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tdisco, transparent: true, depthWrite: false, opacity: 0.9, fog: false })); s.position.set(x, olaAlt(x, z, reloj) + 0.08, z); s.renderOrder = 5; scene.add(s); salpicaduras.push({ s, t: 0 }); }

/* ---------------- árboles reales sobre la tierra ---------------- */
function plantarArboles() {
  const lista = { olivo: [], pino: [] }, q = new THREE.Quaternion(), ax = new THREE.Vector3(0, 1, 0);
  for (let z = Z0 + 8; z < Z0 + RH * K - 8; z += 5.2) for (let x = X0 + 8; x < X0 + RW * K - 8; x += 5.2) {
    const xx = x + (azar() - 0.5) * 4.6, zz = z + (azar() - 0.5) * 4.6, h = Hf(xx, zz); if (h < 0.55 || h > 24) continue;
    const pend = Math.hypot(Hf(xx + 1.5, zz) - Hf(xx - 1.5, zz), Hf(xx, zz + 1.5) - Hf(xx, zz - 1.5)) / 3; if (pend > 0.55) continue;
    const bosque = 0.5 + 0.5 * Math.sin(xx * 0.021 + 1.7) * Math.cos(zz * 0.017 - 0.6); if (azar() > 0.1 + 0.34 * bosque * bosque) continue;
    const pino = h > 5.5 ? azar() < 0.8 : azar() < 0.22, k = (pino ? 0.27 : 0.24) * (0.75 + azar() * 0.6);
    q.setFromAxisAngle(ax, azar() * 6.28); lista[pino ? 'pino' : 'olivo'].push(new THREE.Matrix4().compose(new THREE.Vector3(xx, h - 0.08, zz), q.clone(), new THREE.Vector3(k, k * (0.9 + azar() * 0.25), k)));
  }
  for (const [c, m] of Object.entries(lista)) { const g = staticInstances(c, m); if (g) scene.add(g); }
  return lista.olivo.length + lista.pino.length;
}

/* ---------------- lluvia: rayas nítidas alrededor de la cámara ---------------- */
const lluviaU = { uT: { value: 0 }, uC: { value: new THREE.Vector3() }, uQ: { value: 0 } };
function crearLluvia() {
  const N = 1400, pos = new Float32Array(N * 6), sem = new Float32Array(N * 6), ext = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { const a = azar(), b = azar(), c = azar(); for (let e = 0; e < 2; e++) { sem.set([a, b, c], i * 6 + e * 3); ext[i * 2 + e] = e; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aS', new THREE.BufferAttribute(sem, 3)); g.setAttribute('aE', new THREE.BufferAttribute(ext, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: lluviaU,
    vertexShader: 'attribute vec3 aS; attribute float aE; uniform float uT, uQ; uniform vec3 uC; varying float vA; void main(){ float caida = fract(aS.y - uT * (0.9 + aS.x * 0.3)); vec3 c = uC + vec3((aS.x - 0.5) * 70.0, 0.0, (aS.z - 0.5) * 70.0); c.y = uC.y + 24.0 - caida * 38.0; c += vec3(-0.9, 2.6, 0.3) * aE * (0.55 + aS.x * 0.4); vA = step(aS.z * 0.999, uQ) * 0.55; gl_Position = projectionMatrix * viewMatrix * vec4(c, 1.0); }',
    fragmentShader: 'varying float vA; void main(){ gl_FragColor = vec4(0.86, 0.9, 0.95, vA); }' });
  const l = new THREE.LineSegments(g, m); l.frustumCulled = false; l.renderOrder = 8; scene.add(l); return l;
}
/* ---------------- cargador mínimo de .glb (copiado de js/clases-ui.js) ---------------- */
const COMP = { 5120: ['getInt8', 1, 127], 5121: ['getUint8', 1, 255], 5122: ['getInt16', 2, 32767], 5123: ['getUint16', 2, 65535], 5125: ['getUint32', 4, 4294967295], 5126: ['getFloat32', 4, 0] };
const NCOMP = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
async function leerGLB(url) {
  const r = await fetch(url); if (!r.ok) throw new Error('No hay ' + url);
  const buf = await r.arrayBuffer(), dvGLB = new DataView(buf);
  if (dvGLB.getUint32(0, true) !== 0x46546C67) throw new Error('No es un .glb');
  let off = 12, json = null, binOff = 0;
  while (off + 8 <= buf.byteLength) {
    const len = dvGLB.getUint32(off, true), tipo = dvGLB.getUint32(off + 4, true);
    if (tipo === 0x4E4F534A) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, off + 8, len)));
    else if (tipo === 0x004E4942 && !binOff) binOff = off + 8;
    off += 8 + len;
  }
  if (!json) throw new Error('.glb sin JSON');
  const mal = (json.extensionsRequired || []).filter(x => x !== 'KHR_mesh_quantization');   // la cuantización la cubre el lector de accesores
  if (mal.length) throw new Error('Extensiones no admitidas: ' + mal.join(','));
  const acc = (i, indices) => {
    const a = json.accessors[i], n = NCOMP[a.type], [fn, tam, max] = COMP[a.componentType], out = indices ? new Uint32Array(a.count * n) : new Float32Array(a.count * n);   // los atributos siempre en flotantes (ya sin cuantizar)
    if (a.bufferView === undefined) return { arr: out, n };
    const v = json.bufferViews[a.bufferView], ini = binOff + (v.byteOffset || 0) + (a.byteOffset || 0), paso = v.byteStride || tam * n;
    for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) { let x = dvGLB[fn](ini + k * paso + c * tam, true); if (a.normalized && max) x = Math.max(x / max, -1); out[k * n + c] = x; }
    return { arr: out, n };
  };
  const imagen = async i => {
    const im = json.images[i]; let blob;
    if (im.bufferView !== undefined) { const v = json.bufferViews[im.bufferView]; blob = new Blob([new Uint8Array(buf, binOff + (v.byteOffset || 0), v.byteLength)], { type: im.mimeType || 'image/png' }); }
    else if (im.uri) blob = await (await fetch(im.uri.indexOf('data:') === 0 ? im.uri : url.replace(/[^/]*$/, '') + im.uri)).blob();
    else return null;
    return createImageBitmap(blob);
  };
  const texCache = new Map(), materiales = [];
  for (const m of (json.materials || [])) {
    const p = m.pbrMetallicRoughness || {}, f = p.baseColorFactor || [1, 1, 1, 1], mat = new THREE.MeshLambertMaterial({ color: new THREE.Color(f[0], f[1], f[2]), side: THREE.DoubleSide });
    const ti = p.baseColorTexture && p.baseColorTexture.index;
    if (ti !== undefined && json.textures && json.textures[ti] && json.textures[ti].source !== undefined) {
      const src = json.textures[ti].source;
      if (!texCache.has(src)) { let t = null; try { const bm = await imagen(src); if (bm) { t = new THREE.Texture(bm); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; } } catch (e) { t = null; } texCache.set(src, t); }
      const t = texCache.get(src); if (t) { mat.map = t; mat.color.set(0xffffff); }
    }
    materiales.push(mat);
  }
  const porDefecto = new THREE.MeshLambertMaterial({ color: 0xc8b090, side: THREE.DoubleSide });
  const grupoGLB = new THREE.Group(), M4 = new THREE.Matrix4();
  const nodo = (i, padre) => {
    const nd = json.nodes[i], L = new THREE.Matrix4();
    if (nd.matrix) L.fromArray(nd.matrix); else L.compose(new THREE.Vector3(...(nd.translation || [0, 0, 0])), new THREE.Quaternion(...(nd.rotation || [0, 0, 0, 1])), new THREE.Vector3(...(nd.scale || [1, 1, 1])));
    const W = new THREE.Matrix4().multiplyMatrices(padre, L);
    if (nd.mesh !== undefined) {
      for (const pr of json.meshes[nd.mesh].primitives) {
        if (pr.mode !== undefined && pr.mode !== 4) continue;
        const g = new THREE.BufferGeometry(), P = acc(pr.attributes.POSITION);
        g.setAttribute('position', new THREE.BufferAttribute(P.arr, 3));
        if (pr.attributes.NORMAL !== undefined) g.setAttribute('normal', new THREE.BufferAttribute(acc(pr.attributes.NORMAL).arr, 3));
        if (pr.attributes.TEXCOORD_0 !== undefined) g.setAttribute('uv', new THREE.BufferAttribute(acc(pr.attributes.TEXCOORD_0).arr, 2));
        if (pr.indices !== undefined) g.setIndex(new THREE.BufferAttribute(acc(pr.indices, true).arr, 1));
        if (pr.attributes.NORMAL === undefined) g.computeVertexNormals();
        if (nd.skin === undefined) g.applyMatrix4(W);   // con huesos, la malla ya viene en la postura de reposo: se ignora la matriz del nodo
        grupoGLB.add(new THREE.Mesh(g, (pr.material !== undefined && materiales[pr.material]) || porDefecto));
      }
    }
    for (const h of (nd.children || [])) nodo(h, W);
  };
  const esc0 = json.scenes && json.scenes[json.scene || 0]; for (const i of ((esc0 && esc0.nodes) || [])) nodo(i, M4.identity());
  if (!grupoGLB.children.length) throw new Error('.glb sin mallas');
  /* de pie sobre y=0, centrado y de 1,8 de alto */
  const caja = new THREE.Box3().setFromObject(grupoGLB), alto = caja.max.y - caja.min.y || 1, e = 1.8 / alto, c = caja.getCenter(new THREE.Vector3());
  const pivote = new THREE.Group(); grupoGLB.scale.setScalar(e); grupoGLB.position.set(-c.x * e, -caja.min.y * e, -c.z * e); pivote.add(grupoGLB);
  return pivote;
}
const glbs = {};

/* ---------------- el viaje ---------------- */
let reloj = 0;
const ST = { x: 0, z: 0, yaw: 0, v: 0, velaV: 1, vela: true, steer: 0, modo: 'navega', destino: null, dest0: null, fin: false, tormenta: 0, objTor: 0, congelado: false, vientoFuerza: 0.6 };
const linea = $('linea'), pista = $('pista'), bocadillo = $('bocadillo');
function buscarMar(x, z, m = 1.2) { if (esMar(x, z, m)) return [x, z]; for (let r = 4; r < 160; r += 4) for (let a = 0; a < 24; a++) { const xx = x + Math.cos(a / 24 * 6.283) * r, zz = z + Math.sin(a / 24 * 6.283) * r; if (esMar(xx, zz, m)) return [xx, zz]; } return [x, z]; }
const INICIO = () => buscarMar(...aMundo(23.62, 37.868), 1.5);
const META_EGINA = () => buscarMar(...aMundo(23.50, 37.812), 1.5);
function playaSalamina() {                                                   // desde el centro de la isla hacia el este hasta la orilla
  let [x, z] = aMundo(23.47, 37.93); for (let i = 0; i < 400 && !esMar(x, z, 0.3); i++) { x += 1.5; z += 0.2; }
  return buscarMar(x + 8, z + 2, 0.3);
}
const rumboA = (tx, tz) => Math.atan2(tx - ST.x, tz - ST.z);
function textoLinea(t) { linea.textContent = t; }
function decirPiloto() {
  bocadillo.innerHTML = `<p class="quien"><b>El piloto:</b> «Esa nube trae temporal antes de la noche.»</p><div class="frases">
    <button data-o="1"><b>«Varamos en la playa de Salamina»</b><small>perdemos un día · la carga, a salvo</small></button>
    <button data-o="2"><b>«Seguimos hasta Egina»</b><small>llegamos antes · podemos perder ánforas</small></button>
    <button data-o="3"><b>«Tiramos al mar la mitad de la carga»</b><small>el barco aguanta mejor · se pierde ganancia</small></button></div>`;
  bocadillo.classList.add('abierto'); pista.style.opacity = 0;
  bocadillo.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => elegir(+b.dataset.o)));
}
function elegir(o) {
  bocadillo.classList.remove('abierto'); ST.congelado = false;
  if (o === 1) { ST.modo = 'varar'; ST.destino = playaSalamina(); ST.vela = true; textoLinea('Verano · 594 a.C. · hacia Salamina'); ST.objTor = 0.55; }
  else if (o === 2) { ST.modo = 'sigue'; ST.objTor = 1; ST.vela = true; textoLinea('Verano · 594 a.C. · con mar gruesa'); }
  else { ST.modo = 'sigue'; ST.objTor = 0.8; textoLinea('Verano · 594 a.C. · carga a la mar'); tirarCarga(); }
  pista.textContent = 'Desliza el dedo para llevar el timón · toca la vela para izarla o arriarla'; pista.style.opacity = 1; setTimeout(() => { pista.style.opacity = 0; }, 7000);
}
function tirarCarga() {
  const orden = anforasMesh.map((a, i) => i).filter((i) => i % 2 === 0); let n = 0;
  for (const i of orden) { const a = anforasMesh[i]; const lado = a.position.x >= 0 ? 1 : -1; lanzadas.push({ a, t: -n * 0.16, x0: a.position.x, z0: a.position.z, lado, dur: 1.1 }); n++; }
}
function animarLanzadas(dt) {
  for (const l of lanzadas) { if (l.hecho) continue; l.t += dt; if (l.t < 0) continue; const u = Math.min(1, l.t / l.dur), a = l.a;
    a.position.x = l.x0 + l.lado * (3.6 * u + Math.max(0, 1.2 - Math.abs(l.x0))) * (u > 0 ? 1 : 0); a.position.y = LAY.cubierta + Math.sin(Math.PI * Math.min(u, 0.5) * 1.0) * 1.6 - Math.max(0, u - 0.5) * 3.2; a.rotation.z = u * 3 * l.lado; a.position.z = l.z0 + u * 0.6;
    if (u >= 1) { l.hecho = true; a.visible = false; const w = new THREE.Vector3(); a.getWorldPosition(w); salpicar(w.x, w.z); } }
}

/* ---------------- cámara que sigue al barco ---------------- */
const cam = { back: 21, up: 5.2, ahead: 40, lookY: -2.4, extra: 0.55, yaw: 0, y0: 0, fov: 58, desplaza: 0 };
function colocarCamara(dt) {
  const portrait = innerHeight > innerWidth; camera.fov = portrait ? 60 : 50;
  const objetivo = ST.yaw + cam.extra; let d = objetivo - cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); cam.yaw += d * Math.min(1, dt * 1.6);
  const s = Math.sin(cam.yaw), c = Math.cos(cam.yaw), back = cam.back * (portrait ? 1 : 0.92);
  const hh = nave.position.y;
  camera.position.set(ST.x - s * back, hh + cam.up + 1.2 * Math.sin(reloj * 0.5), ST.z - c * back);
  camera.position.y = Math.max(camera.position.y, olaAlt(camera.position.x, camera.position.z, reloj) + 2.6);
  camera.lookAt(ST.x + s * cam.ahead, hh + cam.lookY, ST.z + c * cam.ahead); camera.updateProjectionMatrix();
}

/* ---------------- controles: deslizar = timón, tocar la vela = izar o arriar ---------------- */
let dedo = null; const teclas = {};
lienzo.addEventListener('pointerdown', (e) => { dedo = { x0: e.clientX, y0: e.clientY, t0: performance.now(), mov: false }; lienzo.setPointerCapture(e.pointerId); });
lienzo.addEventListener('pointermove', (e) => { if (!dedo) return; const dx = e.clientX - dedo.x0; if (Math.abs(dx) > 10) dedo.mov = true; if (dedo.mov) ST.steer = clamp(dx / 90, -1, 1) * 1; });
const soltar = (e) => { if (!dedo) return; if (!dedo.mov && performance.now() - dedo.t0 < 450) tocar(e.clientX, e.clientY); dedo = null; ST.steer = 0; };
lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar);
function tocar(x, y) { const v = new THREE.Vector3(0, 5.2, LAY.mastil[1]); nave.localToWorld(v); v.project(camera); const sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * innerHeight; if (Math.hypot(x - sx, y - sy) < Math.max(70, innerWidth * 0.17)) alternarVela(); }
function alternarVela() { if (ST.modo === 'varado') return; ST.vela = !ST.vela; }
addEventListener('keydown', (e) => { const k = e.key.toLowerCase(); teclas[k] = true; if (k === ' ') { alternarVela(); e.preventDefault(); } if (k === 'm') ponerCarta(!$('carta').classList.contains('abierta')); });
addEventListener('keyup', (e) => { teclas[e.key.toLowerCase()] = false; });

/* ---------------- la carta del Egeo, dibujada del relieve real ---------------- */
const REG_MAPA = { lon0: 22.5, lon1: 28.3, lat0: 34.95, lat1: 39.65 }, REG_GOLFO = { lon0: 22.78, lon1: 24.12, lat0: 37.52, lat1: 38.18 };
const asp = (R) => (R.lon1 - R.lon0) * 240 / ((R.lat1 - R.lat0) * 304.76);
const LUGARES = [   // nombre, lon, lat, dx, dy, alineación, tamaño, punto, dónde (m mapa, d detalle)
  ['Atenas', 23.73, 37.98, 6, -6, 'left', 2, 1, 'm'], ['Egina', 23.46, 37.72, -6, 11, 'right', 2, 1, 'm'],
  ['Atenas', 23.73, 38.00, 7, -8, 'left', 3, 1, 'd'], ['Falero', 23.69, 37.93, 8, 9, 'left', 4, 1, 'd'], ['Salamina', 23.45, 37.955, 0, -2, 'center', 3, 0, 'd'], ['Mégara', 23.35, 38.04, 0, -13, 'center', 3, 1, 'd'],
  ['Egina', 23.46, 37.72, 0, 15, 'center', 3, 1, 'd'], ['Corinto', 22.93, 37.91, 7, -9, 'left', 3, 1, 'd'],
  ['Eubea', 23.98, 38.55, 14, 0, 'left', 1, 0, 'm'], ['Ceos', 24.33, 37.63, 0, 12, 'center', 0, 0, 'm'], ['Andros', 24.78, 37.83, 12, -3, 'left', 0, 0, 'm'],
  ['Delos', 25.27, 37.40, 4, -6, 'left', 0, 1, 'm'], ['Naxos', 25.50, 37.05, 14, 0, 'left', 0, 0, 'm'], ['Paros', 25.18, 37.06, -12, 4, 'right', 0, 0, 'm'], ['Melos', 24.40, 36.70, 0, 14, 'center', 0, 0, 'm'],
  ['Tera', 25.43, 36.41, 12, 0, 'left', 0, 0, 'm'], ['Samos', 26.85, 37.72, 0, 16, 'center', 1, 0, 'm'], ['Quíos', 26.05, 38.40, -14, 0, 'right', 1, 0, 'm'], ['Lesbos', 26.30, 39.15, 0, -20, 'center', 1, 0, 'm'],
  ['Rodas', 28.05, 36.17, -14, 4, 'right', 1, 0, 'm'], ['Creta', 24.95, 35.22, 0, -4, 'center', 1, 0, 'm'],
];
let cartaListo = null;
function tamCarta() {
  const port = innerHeight > innerWidth, aM = asp(REG_MAPA), aD = asp(REG_GOLFO);
  if (port) { let wM = Math.min(innerWidth - 36, 420), wD = wM; const disp = innerHeight - 262, hs = wM / aM + wD / aD; if (hs > disp) { const k = disp / hs; wM *= k; wD *= k; } return { wM, wD }; }
  const hM = innerHeight - 40, wM = hM * aM; return { wM, wD: Math.min(innerWidth - wM - 60, 330) };
}
function pintarRegion(cv, R, wC, detalle) {
  const dpr = Math.min(devicePixelRatio || 1, 2), hC = wC / asp(R), W = Math.round(wC * dpr), Hh = Math.round(hC * dpr); cv.style.width = wC + 'px'; cv.style.height = hC + 'px'; cv.width = W; cv.height = Hh;
  const g = cv.getContext('2d'), im = g.createImageData(W, Hh), d = im.data, SW = 2160;
  const sx0 = (R.lon0 - 19.3) * 240, sx1 = (R.lon1 - 19.3) * 240, sy0 = (41 - R.lat1) * 304.76, sy1 = (41 - R.lat0) * 304.76, dx = (sx1 - sx0) / W, dy = (sy1 - sy0) / Hh;
  const bil = (A, x, y) => { x = clamp(x, 0, 2158.9); y = clamp(y, 0, 1918.9); const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * SW + i; return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + SW] * (1 - u) + A[k + SW + 1] * u) * v; };
  const cx = (23.35 - 19.3) * 240, cy = (41 - 37.9) * 304.76, perg = [0xe6, 0xd8, 0xb2], ancho = detalle ? 1 : 1.86, lw = 2.5 * Math.max(1, dx / 0.54 * 0.5);
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
    const x = sx0 + (i + 0.5) * dx, y = sy0 + (j + 0.5) * dy, f = bil(COA, x, y) - 128, o = (j * W + i) * 4;
    const dd = Math.hypot((x - cx) / 240 * 0.79, (y - cy) / 304.76), desc = detalle ? 1 : 1 - sstep(0.7, 1.7, dd);
    let r, gg, b;
    if (f >= 0) { const m = bil(ALT, x, y), sh = (bil(ALT, x - 2, y - 2) - bil(ALT, x + 2, y + 2)) / (detalle ? 200 : 130), t = clamp(m / (detalle ? 700 : 900), 0, 1), luz = clamp(0.94 + sh * (detalle ? 0.4 : 0.55), 0.6, 1.25); r = lerp(226, 160, t) * luz; gg = lerp(190, 122, t) * luz; b = lerp(122, 78, t) * luz; }
    else { const p = clamp(-f / 40, 0, 1), q = clamp(-f / 130, 0, 1); r = lerp(150, 44, Math.sqrt(p) * 0.55 + q * 0.45); gg = lerp(200, 112, Math.sqrt(p) * 0.55 + q * 0.45); b = lerp(214, 160, Math.sqrt(p) * 0.5 + q * 0.5); }
    const lin = 1 - sstep(2.5, 9.5 * (detalle ? 1.1 : 1), Math.abs(f)); const vis = 0.32 + 0.68 * desc;
    r = lerp(r, 86, lin * 0.9); gg = lerp(gg, 58, lin * 0.9); b = lerp(b, 28, lin * 0.9);
    const lav = (1 - vis) * 0.85; r = lerp(r, perg[0], lav); gg = lerp(gg, perg[1], lav); b = lerp(b, perg[2], lav);
    d[o] = r; d[o + 1] = gg; d[o + 2] = b; d[o + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const aC = (lon, lat) => [((lon - R.lon0) / (R.lon1 - R.lon0)) * W, ((R.lat1 - lat) / (R.lat1 - R.lat0)) * Hh];
  g.strokeStyle = 'rgba(70,50,20,0.16)'; g.lineWidth = 1; g.setLineDash([]);
  const paso = detalle ? 0.5 : 1; for (let lo = Math.ceil(R.lon0 / paso) * paso; lo <= R.lon1; lo += paso) { const [x] = aC(lo, 0); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, Hh); g.stroke(); } for (let la = Math.ceil(R.lat0 / paso) * paso; la <= R.lat1; la += paso) { const [, y] = aC(0, la); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  const [fx, fy] = aC(23.69, 37.93), [gx, gy] = aC(23.43, 37.76), [mx, my] = aC(23.60, 37.84);
  g.save(); g.strokeStyle = '#8a1c12'; g.lineWidth = (detalle ? 3.2 : 2.2) * dpr; g.lineCap = 'round'; g.setLineDash([0.1, (detalle ? 7 : 5) * dpr]); g.beginPath(); g.moveTo(fx, fy); g.quadraticCurveTo(mx + 3 * dpr, my + 2 * dpr, gx, gy); g.stroke(); g.restore();
  g.textBaseline = 'middle';
  for (const [n, lo, la, ox, oy, al, tam, pt, donde] of LUGARES) {
    if (donde !== (detalle ? 'd' : 'm')) continue; const [x, y] = aC(lo, la), des = detalle ? 1 : 1 - sstep(0.7, 1.7, Math.hypot((lo - 23.35) * 0.79, la - 37.9)), fs = ({ 0: 10.5, 1: 11.5, 2: 11.5, 3: 12.5, 4: 10 })[tam] * dpr;
    if (pt) { g.fillStyle = '#3a2410'; g.strokeStyle = '#f4e8c6'; g.lineWidth = 1.2 * dpr; g.beginPath(); g.arc(x, y, 2.8 * dpr, 0, 6.283); g.fill(); g.stroke(); }
    g.font = `700 ${fs}px Cinzel, Georgia, serif`; g.textAlign = al; g.lineJoin = 'round'; g.lineWidth = 3.2 * dpr; g.strokeStyle = 'rgba(244,232,198,0.92)'; g.fillStyle = des > 0.5 ? '#2a1808' : '#6b5a3c';
    g.strokeText(n.toUpperCase(), x + ox * dpr, y + oy * dpr); g.fillText(n.toUpperCase(), x + ox * dpr, y + oy * dpr);
  }
  if (detalle) { g.font = `italic 400 ${12 * dpr}px Georgia, serif`; g.textAlign = 'center'; g.fillStyle = 'rgba(20,60,100,0.75)'; g.letterSpacing = (3 * dpr) + 'px'; const [x, y] = aC(23.78, 37.6); g.fillText('golfo Sarónico', x, y); g.letterSpacing = '0px'; }
  else { const [x0, y0] = aC(REG_GOLFO.lon0, REG_GOLFO.lat1), [x1, y1] = aC(REG_GOLFO.lon1, REG_GOLFO.lat0); g.save(); g.strokeStyle = 'rgba(122,24,16,0.85)'; g.lineWidth = 1.5 * dpr; g.setLineDash([4 * dpr, 3 * dpr]); g.strokeRect(x0, y0, x1 - x0, y1 - y0); g.restore(); }
  return { W, Hh, aC, dpr, base: g.getImageData(0, 0, W, Hh), cv, detalle };
}
async function dibujarCarta() {
  await document.fonts.load('700 12px Cinzel').catch(() => {}); const t = tamCarta();
  cartaListo = [pintarRegion($('cartaLienzo'), REG_MAPA, t.wM, false), pintarRegion($('detalleLienzo'), REG_GOLFO, t.wD, true)];
}
function marcarBarco() {
  if (!cartaListo) return; const [lo, la] = deMundo(ST.x, ST.z);
  for (const c of cartaListo) { const g = c.cv.getContext('2d'); g.putImageData(c.base, 0, 0); const [x, y] = c.aC(lo, la), k = c.dpr * (c.detalle ? 1.15 : 0.8);
    g.save(); g.translate(x, y); g.rotate(ST.yaw + Math.PI); g.fillStyle = 'rgba(255,248,224,0.92)'; g.beginPath(); g.arc(0, 0, 11 * k, 0, 6.283); g.fill(); g.strokeStyle = '#7a1810'; g.lineWidth = 1.6 * k; g.stroke();
    g.fillStyle = '#7a1810'; g.beginPath(); g.moveTo(0, 8 * k); g.lineTo(5.2 * k, -4 * k); g.lineTo(0, -2 * k); g.lineTo(-5.2 * k, -4 * k); g.closePath(); g.fill(); g.restore();
    if (c.detalle) { g.font = `700 ${11 * c.dpr}px Cinzel, Georgia, serif`; g.textAlign = 'right'; g.textBaseline = 'middle'; g.lineWidth = 3.2 * c.dpr; g.strokeStyle = 'rgba(244,232,198,0.95)'; g.fillStyle = '#7a1810'; g.strokeText('TU BARCO', x - 14 * c.dpr, y - 14 * c.dpr); g.fillText('TU BARCO', x - 14 * c.dpr, y - 14 * c.dpr); } }
}
async function ponerCarta(on) { const e = $('carta'); if (on) { if (!cartaListo || ESCENA === 'carta') await dibujarCarta(); marcarBarco(); e.classList.add('abierta'); } else e.classList.remove('abierta'); }
$('mapa').addEventListener('click', () => ponerCarta(true)); $('cerrarCarta').addEventListener('click', () => ponerCarta(false));
addEventListener('resize', () => { tamano(); cartaListo = null; });

/* ---------------- bucle ---------------- */
function tamano() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
let tormenta = 0;
const vTmp = new THREE.Vector3();
function paso(dt) {
  reloj += dt;
  if (!ST.congelado) {
    const f = [Math.sin(ST.yaw), Math.cos(ST.yaw)];
    let giro = ST.steer + (teclas['a'] ? 1 : 0) - (teclas['d'] ? 1 : 0);
    if (ST.modo === 'varar' && ST.destino) { let dy = rumboA(ST.destino[0], ST.destino[1]) - ST.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); giro = clamp(dy * 1.4, -1, 1); if (Math.hypot(ST.destino[0] - ST.x, ST.destino[1] - ST.z) < 7) { ST.modo = 'varado'; ST.vela = false; textoLinea('Verano · 594 a.C. · en Salamina'); } }
    ST.yaw += giro * 0.34 * clamp(ST.v / 2, 0.25, 1) * dt;
    const favor = Math.max(0, f[1]), empuje = ST.velaV * (0.22 + 0.78 * favor);
    let vObj = ST.modo === 'varado' ? 0 : 0.7 + empuje * 4.4; if (ST.modo === 'varado') ST.velaV = Math.max(0, ST.velaV - dt * 0.2);
    ST.v += (vObj - ST.v) * Math.min(1, dt * 0.7);
    const nx = ST.x + f[0] * ST.v * dt, nz = ST.z + f[1] * ST.v * dt;
    if (ST.modo === 'varado' || esMar(nx + f[0] * 6, nz + f[1] * 6, 0.35)) { ST.x = nx; ST.z = nz; } else { ST.v *= 0.9; ST.yaw += 0.25 * dt; }
  }
  ST.velaV += ((ST.vela ? 1 : 0) - ST.velaV) * Math.min(1, dt * 1.4);
  tormenta += (ST.objTor - tormenta) * Math.min(1, dt * 0.35); ST.tormenta = tormenta;
  ESTADO.zs0 = lerp(30, -330, tormenta); ESTADO.mar = 1 + 0.25 * tormenta; frenteTormenta.position.z = -tormenta * 420;
  aguaMat.uniforms.uT.value = reloj; aguaMat.uniforms.uMar.value = ESTADO.mar; aguaMat.uniforms.uZs0.value = ESTADO.zs0; aguaMat.uniforms.uTor.value = tormenta * 0.55; cieloMat.uniforms.uTor.value = tormenta * 0.55;
  /* el barco sube y baja con las olas */
  const f0 = [Math.sin(ST.yaw), Math.cos(ST.yaw)], l0 = [Math.cos(ST.yaw), -Math.sin(ST.yaw)];
  const hc = olaAlt(ST.x, ST.z, reloj), hb = olaAlt(ST.x + f0[0] * 5.5, ST.z + f0[1] * 5.5, reloj), hs = olaAlt(ST.x - f0[0] * 5.5, ST.z - f0[1] * 5.5, reloj), hl = olaAlt(ST.x + l0[0] * 2.6, ST.z + l0[1] * 2.6, reloj), hr = olaAlt(ST.x - l0[0] * 2.6, ST.z - l0[1] * 2.6, reloj);
  const varado = ST.modo === 'varado';
  nave.position.set(ST.x, (varado ? 0.1 : (hc + hb + hs) / 3 * 0.9 + 0.15), ST.z); nave.rotation.order = 'YXZ'; nave.rotation.set(varado ? -0.04 : -Math.atan2(hb - hs, 11) * 0.65, ST.yaw, varado ? 0.03 : Math.atan2(hl - hr, 5.2) * 0.65);
  const vientoLocal = vTmp.set(Math.cos(ST.yaw) * 0 - Math.sin(ST.yaw) * 1, 0, Math.sin(ST.yaw) * 0 + Math.cos(ST.yaw) * 1);        // el viento sopla hacia el sur (+z del mundo)
  velaU.uT.value = reloj; velaU.uLower.value = 1 - ST.velaV; velaU.uBulge.value = ST.velaV * (0.35 + 0.65 * (0.5 + 0.5 * f0[1])) * (1 + 0.35 * tormenta) * (f0[1] >= -0.2 ? 1 : -0.6);
  if (ribbon) moverCinta(reloj, vientoLocal, 0.55 + 0.4 * tormenta);
  for (const m of marineros) { m.piv.rotation.z = Math.sin(reloj * 1.3 + m.fase) * 0.025; m.piv.position.y = m.y0 + Math.abs(Math.sin(reloj * 1.7 + m.fase)) * 0.015; }
  animarLanzadas(dt);
  for (const s of salpicaduras) { s.t += dt; const u = s.t / 1.3; s.s.scale.setScalar(0.4 + u * 3.2); s.s.material.opacity = Math.max(0, 0.9 * (1 - u)); s.s.position.y = olaAlt(s.s.position.x, s.s.position.z, reloj) + 0.08; } while (salpicaduras.length && salpicaduras[0].t > 1.3) { const s = salpicaduras.shift(); scene.remove(s.s); }
  /* cámara, agua y luz siguen al barco */
  colocarCamara(dt);
  aguaMesh.position.set(Math.round(camera.position.x / 4) * 4, 0, Math.round(camera.position.z / 4) * 4); aguaMat.uniforms.uCam.value.copy(camera.position);
  sol.position.set(ST.x + SOLDIR.x * 60, SOLDIR.y * 60, ST.z + SOLDIR.z * 60); sol.target.position.set(ST.x, 1, ST.z); sol.target.updateMatrixWorld();
  lluviaU.uT.value = reloj; lluviaU.uC.value.set(camera.position.x + Math.sin(cam.yaw) * 14, camera.position.y - 6, camera.position.z + Math.cos(cam.yaw) * 14); lluviaU.uQ.value = clamp((tormenta - 0.35) / 0.6, 0, 1) * 0.9;
  nubeMat.uniforms.uFlash.value = (!ESCENA && tormenta > 0.3 && (reloj % 7.3) < 0.18) ? 0.8 * Math.abs(Math.sin(reloj * 40)) : 0;
  hemi.intensity = 1.15 - 0.45 * tormenta; sol.intensity = 2.9 - 1.5 * tormenta;
}
let ult = performance.now(), cuadros = 0, tFps = ult, aguaMesh;
const API = window.__mar = { listo: false, fps: 0, avanzar: (seg) => { for (let i = 0; i < seg * 20; i++) paso(0.05); }, elegir: (o) => elegir(o), dbg: () => ({ h: Hf(ST.x, ST.z), x: ST.x, z: ST.z, i: ((ST.z - Z0) / K | 0) * RW + ((ST.x - X0) / K | 0), tex: aguaMat.uniforms.uHT.value.image.data.length, camy: camera.position.y, aguaY: aguaMesh.position.toArray(), lonlat: deMundo(ST.x, ST.z) }) };
function bucle(ahora) {
  const dt = Math.min(0.1, (ahora - ult) / 1000); ult = ahora; paso(dt);
  renderer.render(scene, camera); cuadros++; if (ahora - tFps > 1000) { API.fps = Math.round(cuadros * 1000 / (ahora - tFps) * 10) / 10; cuadros = 0; tFps = ahora; }
  requestAnimationFrame(bucle);
}

/* ---------------- arranque ---------------- */
async function cargar() {
  tamano(); addEventListener('orientationchange', tamano);
  await Promise.all([preloadStatic(['barco', 'olivo', 'pino', 'prop_vaso', 'prop_sacos']), cargarRelieve(), document.fonts.load('700 12px Cinzel').catch(() => {}), ...[...new Set(MODS)].map(async (id) => { glbs[id] = await leerGLB('assets/personajes/' + id + '.glb'); })]);
  const tierra = crearTierra(); scene.add(tierra); aguaMat.uniforms.uHT.value = texAlturas(); aguaMesh = crearAgua(); scene.add(aguaMesh);
  const nArb = plantarArboles(); montarNubes(); crearLluvia();
  armarNave(); LAY.mastil = [0, 1.75 * LAY.proa]; LAY.anforas = LAY.anforasF(); LAY.sacos = LAY.sacosF(); LAY.gente = LAY.genteF(); cargarCubierta(); armarGente(); armarCinta();
  const [sx, sz] = INICIO(), [ex, ez] = META_EGINA(); ST.x = sx; ST.z = sz; ST.yaw = rumboA(ex, ez); cam.yaw = ST.yaw; ST.v = 2.6;
  if (!esMar(ST.x, ST.z, 0.5)) console.warn('El barco no empieza en el mar');
  if (ESCENA) { ST.congelado = true; reloj = 3.1; }
  if (ESCENA === 'travesia' || ESCENA === 'tumbado' || ESCENA === 'carta') { pista.style.display = 'none'; }
  if (ESCENA === 'travesia') { cam.yaw = ST.yaw + cam.extra; decirPiloto(); }
  else if (ESCENA === 'tumbado') { cam.back = 20; cam.up = 6.0; cam.ahead = 40; cam.lookY = 0.0; cam.yaw = ST.yaw + cam.extra; ST.vela = true; }
  else if (ESCENA === 'carta') { await ponerCarta(true); }
  else if (ESCENA === 'barco') { cam.back = +(Q.get('back') || 15); cam.up = +(Q.get('up') || 8); cam.ahead = 3; cam.lookY = 2; cam.extra = +(Q.get('extra') || 0.6); cam.yaw = ST.yaw + cam.extra; }
  else { pista.textContent = 'Desliza el dedo para llevar el timón · toca la vela para izarla o arriarla'; setTimeout(decirPiloto, 9000); setTimeout(() => { pista.style.opacity = 0; }, 8000); }
  for (let i = 0; i < 6; i++) paso(0.016);
  $('fundido').style.opacity = 0; setTimeout(() => $('fundido').remove(), 700);
  console.info('Árboles', nArb);
  API.listo = true; requestAnimationFrame(bucle);
}
LAY.anforasF = () => { const o = []; for (const [z, n, x0] of [[2.65, 8, -1.9], [3.4, 8, -1.9], [4.15, 7, -1.6]]) for (let i = 0; i < n; i++) o.push([x0 + i * 0.54 + (azar() - 0.5) * 0.06, z + (azar() - 0.5) * 0.06, azar() * 6, 0]);
  for (const [x, z] of [[1.7, -4.0], [2.2, -4.5], [-1.7, -4.0], [-2.2, -4.5], [-2.0, -3.3], [2.0, -3.3]]) o.push([x, z, azar() * 6, 0.23]); return o; };
LAY.sacosF = () => [[-1.9, 5.0, 0.3, 0], [1.9, 4.9, -0.4, 0]];
LAY.genteF = () => [[-1.4, -3.5, 0.3, 0.8, 'plebeyo', 0.23], [-1.9, 0.9, 2.2, 0.8, 'artesano', 0], [0.9, 5.3, 3.5, 0.8, 'plebeyo', 0]];
cargar().catch((e) => { console.error('Fallo al cargar la maqueta', e); });
