// Maqueta RD7: remontar el Tíber al anochecer. Todo por código, formas sencillas.
import * as THREE from 'three';

const Q = new URLSearchParams(location.search);
const T0 = parseFloat(Q.get('t')) || 0;
const FIJA = Q.has('fija');           // sin bajada automática de calidad (capturas)
const DUR = 55;                        // segundos del bucle
const FIN_BOTE = 196;                  // metros que recorre la barca

const $ = (id) => document.getElementById(id);
const lienzo = $('lienzo');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance' });
} catch (e) {
  document.body.insertAdjacentHTML('beforeend', '<p style="position:fixed;top:40%;left:10%;right:10%">No se pudo iniciar el 3D en este navegador.</p>');
  throw e;
}
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, 1, 0.3, 900);
camera.rotation.order = 'YXZ';

// ---------- utilidades ----------
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
let semilla = 12345;
const rnd = () => { semilla = (semilla * 1664525 + 1013904223) >>> 0; return semilla / 4294967296; };
const srgb = (hex) => new THREE.Color(hex);
const flick = (t, s) => 0.86 + 0.14 * Math.sin(t * 13 + s) * Math.sin(t * 7.3 + s * 2.1) + 0.06 * Math.sin(t * 29 + s * 5);

// ---------- orillas (misma fórmula en JS y en el shader) ----------
const bankL = (z) => -12.5 + 2.2 * Math.sin(z * 0.045 + 0.5) + 1.2 * Math.sin(z * 0.11);
const bankR = (z) => 12.5 + 2.0 * Math.sin(z * 0.04 + 2.0) + 1.1 * Math.sin(z * 0.13 + 1.0);
const centro = (z) => (bankL(z) + bankR(z)) / 2;
const GLSL_ORILLAS = `
float bankL(float z){ return -12.5 + 2.2*sin(z*0.045+0.5) + 1.2*sin(z*0.11); }
float bankR(float z){ return 12.5 + 2.0*sin(z*0.04+2.0) + 1.1*sin(z*0.13+1.0); }
`;

function suelo(x, z) {
  const dd = Math.max(bankL(z) - x, x - bankR(z));
  let h = -1.6 + 1.78 * ss(-3, 0, dd);
  h += Math.max(dd, 0) * 0.09;
  h += (0.5 * Math.sin(x * 0.21 + z * 0.13) + 0.4 * Math.sin(x * 0.07 - z * 0.19) + 0.25 * Math.sin(x * 0.5 + z * 0.43)) * ss(0, 10, dd) * 0.9;
  h += Math.min(dd * dd * 0.0011, 24) * ss(10, 40, dd);
  h += ss(0, 1, (-z - 218) / 14) * 4.2;
  h += 17 * Math.exp(-(((x - 22) ** 2 + (z + 262) ** 2) / (2 * 26 * 26)));
  h += 12 * Math.exp(-(((x + 38) ** 2 + (z + 270) ** 2) / (2 * 22 * 22)));
  return h;
}

// ---------- cielo (paleta que va oscureciendo) ----------
const PAL = {
  a: { zen: srgb('#2b3366'), mid: srgb('#b0607a'), hor: srgb('#ffae62'), sol: srgb('#ffb86e') },
  b: { zen: srgb('#141a44'), mid: srgb('#573c72'), hor: srgb('#d8765a'), sol: srgb('#ff9a58') },
};
const cielo = {
  zen: new THREE.Color(), mid: new THREE.Color(), hor: new THREE.Color(), sol: new THREE.Color(),
  dir: new THREE.Vector3(),
};
const GLSL_CIELO = `
uniform vec3 uZen; uniform vec3 uMid; uniform vec3 uHor; uniform vec3 uSolCol; uniform vec3 uSolDir;
vec3 skyCol(vec3 d){
  float h = max(d.y, 0.0);
  vec3 c = mix(uHor, uMid, smoothstep(0.0, 0.22, h));
  c = mix(c, uZen, smoothstep(0.12, 0.75, h));
  c += uHor * 0.3 * exp(-h * 14.0);
  float s = max(dot(d, uSolDir), 0.0);
  c += uSolCol * (pow(s, 5.0) * 0.4 + pow(s, 60.0) * 0.6);
  c += uSolCol * smoothstep(0.9994, 0.9998, s) * 2.5;
  return c;
}
`;
const uCielo = {
  uZen: { value: cielo.zen }, uMid: { value: cielo.mid }, uHor: { value: cielo.hor },
  uSolCol: { value: cielo.sol }, uSolDir: { value: cielo.dir },
};
function actualizarCielo(k) {
  cielo.zen.lerpColors(PAL.a.zen, PAL.b.zen, k);
  cielo.mid.lerpColors(PAL.a.mid, PAL.b.mid, k);
  cielo.hor.lerpColors(PAL.a.hor, PAL.b.hor, k);
  cielo.sol.lerpColors(PAL.a.sol, PAL.b.sol, k);
  cielo.dir.set(-0.24, lerp(0.085, 0.012, k), -0.97).normalize();
}
actualizarCielo(0);

const FOG_D = 0.0052;
scene.fog = new THREE.FogExp2(0xffffff, FOG_D);

// esfera de cielo
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { ...uCielo },
  vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }',
  fragmentShader: GLSL_CIELO + `
varying vec3 vD;
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
void main(){
  vec3 d = normalize(vD);
  vec3 c = skyCol(d);
  vec2 g = floor(vec2(atan(d.x, d.z) * 90.0, d.y * 160.0));
  float st = step(0.9965, h21(g)) * smoothstep(0.25, 0.6, d.y) * 0.55;
  c += vec3(st);
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
});
const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), skyMat);
skyMesh.frustumCulled = false; skyMesh.renderOrder = -10;
scene.add(skyMesh);

// ---------- luces ----------
const hemi = new THREE.HemisphereLight(0x9a7aa8, 0x2a2418, 2.2);
scene.add(hemi);
const solLuz = new THREE.DirectionalLight(0xffa860, 2.0);
scene.add(solLuz);
const relleno = new THREE.DirectionalLight(0x7f88c0, 0.9);
relleno.position.set(-20, 30, 60);
scene.add(relleno);

// ---------- brillo (sprites) ----------
function texBrillo() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d').createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  const x = c.getContext('2d'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const TEX_BRILLO = texBrillo();
function brillo(x, y, z, tam, hex) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_BRILLO, color: hex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  s.position.set(x, y, z); s.scale.set(tam, tam, 1); s.userData.tam = tam; scene.add(s); return s;
}

// ---------- terreno ----------
const matSuelo = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x4a3826, side: THREE.DoubleSide });
function colorSuelo(x, z, y, dd, out) {
  const c = new THREE.Color();
  const pasto = c.setRGB(0.2, 0.23, 0.1, THREE.SRGBColorSpace).clone();
  const arena = new THREE.Color().setRGB(0.46, 0.37, 0.25, THREE.SRGBColorSpace);
  const roma = new THREE.Color().setRGB(0.4, 0.33, 0.24, THREE.SRGBColorSpace);
  const roca = new THREE.Color().setRGB(0.3, 0.27, 0.22, THREE.SRGBColorSpace);
  const v = 0.85 + 0.25 * Math.sin(x * 0.31 + z * 0.17) * Math.sin(z * 0.23 - x * 0.11);
  pasto.multiplyScalar(v * 1.5);
  pasto.lerp(arena, 1 - ss(0.0, 3.5, dd));
  pasto.lerp(roma, ss(-214, -226, z));
  pasto.lerp(roca, ss(18, 60, dd) * 0.6);
  out.push(pasto.r, pasto.g, pasto.b);
}
function mallaLado(signo) {
  const us = [-1.2, 0, 0.6, 1.5, 3, 5, 8, 12, 18, 26, 36, 50, 70, 100, 140, 200];
  const zs = []; for (let z = 50; z >= -340; z -= 3) zs.push(z);
  const pos = [], col = [], idx = [];
  zs.forEach((z) => us.forEach((u) => {
    const x = signo < 0 ? bankL(z) - u : bankR(z) + u;
    const y = suelo(x, z);
    pos.push(x, y, z); colorSuelo(x, z, y, u, col);
  }));
  const n = us.length;
  for (let r = 0; r < zs.length - 1; r++) for (let c = 0; c < n - 1; c++) {
    const a = r * n + c, b = a + 1, d = a + n, e = d + 1;
    idx.push(a, d, b, b, d, e);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, matSuelo);
}
scene.add(mallaLado(-1), mallaLado(1));
(function tapon() { // tierra firme que cierra el río junto a Roma (z de -214 a -340)
  const zs = []; for (let z = -214; z >= -340; z -= 3) zs.push(z);
  const N = 26, pos = [], col = [], idx = [];
  zs.forEach((z) => { for (let i = 0; i <= N; i++) {
    const x = lerp(bankL(z), bankR(z), i / N); pos.push(x, suelo(x, z), z); colorSuelo(x, z, 0, 0, col);
  } });
  for (let r = 0; r < zs.length - 1; r++) for (let c = 0; c < N; c++) {
    const a = r * (N + 1) + c, b = a + 1, d = a + N + 1, e = d + 1; idx.push(a, d, b, b, d, e);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  scene.add(new THREE.Mesh(g, matSuelo));
})();

// ---------- agua ----------
const luces5 = [0, 1, 2, 3, 4].map(() => new THREE.Vector4(0, -50, 0, 0));
const aguaMat = new THREE.ShaderMaterial({
  uniforms: { ...uCielo, uT: { value: 0 }, uFog: { value: new THREE.Color() }, uFogD: { value: FOG_D }, uGl: { value: luces5 }, uGlCol: { value: srgb('#ff9a48') } },
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: GLSL_CIELO + GLSL_ORILLAS + `
uniform float uT; uniform vec3 uFog; uniform float uFogD; uniform vec4 uGl[5]; uniform vec3 uGlCol;
varying vec3 vW;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
vec2 ola(vec2 p, vec2 d, float fr, float am, float sp){ return d * fr * am * cos(dot(p, d) * fr + uT * sp); }
void main(){
  vec2 p = vW.xz;
  float dist = length(vW - cameraPosition);
  vec2 g = vec2(0.0);
  g += ola(p, normalize(vec2(0.2, 1.0)), 0.9, 0.1, 1.1);
  g += ola(p, normalize(vec2(-0.6, 0.8)), 1.7, 0.07, 1.5);
  g += ola(p, normalize(vec2(0.8, 0.5)), 2.9, 0.045, 1.9);
  g += ola(p, normalize(vec2(-0.3, 1.0)), 5.3, 0.025, 2.4);
  float e = 0.12; vec2 q = p * 2.4 + vec2(0.0, uT * 0.6);
  float n0 = vn(q);
  g += vec2(vn(q + vec2(e,0.0)) - n0, vn(q + vec2(0.0,e)) - n0) / e * 0.09;
  g *= 1.0 / (1.0 + dist * 0.016);
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
  vec3 V = normalize(cameraPosition - vW);
  vec3 R = reflect(-V, N); R.y = abs(R.y) + 0.01; R = normalize(R);
  float F = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  F = clamp(F + 0.18, 0.0, 1.0);
  vec3 deep = vec3(0.02, 0.045, 0.05) + uMid * 0.05;
  vec3 col = mix(deep, skyCol(R), F);
  // reflejo de las antorchas
  vec2 cam2 = cameraPosition.xz;
  for (int i = 0; i < 5; i++) {
    vec4 L = uGl[i];
    if (L.w > 0.01) {
      vec2 dir = normalize(cam2 - L.xz + vec2(0.0001));
      vec2 rel = p - L.xz;
      float al = dot(rel, dir); float la = rel.x * dir.y - rel.y * dir.x;
      la += sin(al * 1.9 - uT * 2.2) * 0.22 + (vn(vec2(al * 0.7, uT * 0.8 + float(i))) - 0.5) * 0.5;
      float w = 0.5 + 0.07 * max(al, 0.0);
      float len = 3.0 + L.y * 5.0;
      float s = exp(-la * la / (w * w)) * smoothstep(-0.6, 0.8, al) * exp(-max(al, 0.0) / len);
      col += uGlCol * s * L.w * 1.6;
    }
  }
  // orilla: oscurece, espuma
  float d = min(vW.x - bankL(vW.z), bankR(vW.z) - vW.x);
  d = min(d, vW.z + 224.0);
  col = mix(col, vec3(0.02, 0.03, 0.025), (1.0 - smoothstep(0.0, 4.5, d)) * 0.5);
  float rz = vn(p * 1.6 + vec2(uT * 0.2, -uT * 0.15));
  float banda = (1.0 - smoothstep(0.0, 4.6, d + (rz - 0.5) * 2.2 + sin(uT * 0.9 + vW.z * 0.35) * 0.5)) * (0.6 + 0.4 * rz);
  float linea = 1.0 - smoothstep(0.08, 0.5, d + (rz - 0.5) * 0.45 + sin(uT * 1.2 + vW.z * 0.7) * 0.25 + sin(uT * 2.3 + vW.z * 1.9) * 0.1);
  vec3 esp = mix(vec3(0.85, 0.78, 0.7), uHor * 1.2, 0.35);
  col = mix(col, esp, clamp(banda * 0.95 + linea * 1.0, 0.0, 0.97));
  float f = 1.0 - exp(-uFogD * uFogD * dist * dist);
  col = mix(col, uFog, f);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
});
const agua = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), aguaMat);
agua.rotation.x = -Math.PI / 2; agua.frustumCulled = false;
scene.add(agua);

// ---------- árboles (cipreses) y cañas ----------
(function arboles() {
  const geo = new THREE.ConeGeometry(0.85, 1, 7); geo.translate(0, 0.5, 0);
  const N = 110, im = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xffffff }), N);
  const m = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const z = 40 - rnd() * 250, lado = rnd() < 0.5 ? -1 : 1, u = 3 + Math.pow(rnd(), 1.5) * 38;
    const x = lado < 0 ? bankL(z) - u : bankR(z) + u, h = 4 + rnd() * 6;
    m.compose(new THREE.Vector3(x, suelo(x, z) - 0.2, z), new THREE.Quaternion(), new THREE.Vector3(0.8 + rnd() * 0.5, h, 0.8 + rnd() * 0.5));
    im.setMatrixAt(i, m);
    im.setColorAt(i, c.setRGB(0.07 + rnd() * 0.05, 0.11 + rnd() * 0.06, 0.05, THREE.SRGBColorSpace));
  }
  scene.add(im);
})();
const uTiempoCanas = { value: 0 };
(function canas() {
  const geo = new THREE.ConeGeometry(0.045, 1.7, 4); geo.translate(0, 0.85, 0);
  const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x3a3418 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uTiempoCanas;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>
       float sw = sin(uTime * 1.6 + instanceMatrix[3].x * 0.9 + instanceMatrix[3].z * 0.6);
       transformed.x += sw * 0.2 * position.y;
       transformed.z += cos(uTime * 1.3 + instanceMatrix[3].z) * 0.1 * position.y;`);
  };
  const N = 900, im = new THREE.InstancedMesh(geo, mat, N);
  const m = new THREE.Matrix4(), c = new THREE.Color(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let i = 0; i < N; i++) {
    const z = 36 - rnd() * 262, lado = rnd() < 0.5 ? -1 : 1;
    const x = (lado < 0 ? bankL(z) + 0.5 : bankR(z) - 0.5) + lado * (rnd() * 2.2 - 1.6) * -1;
    const y = Math.max(suelo(x, z), -0.25) - 0.15;
    e.set((rnd() - 0.5) * 0.25, 0, (rnd() - 0.5) * 0.25); q.setFromEuler(e);
    m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 0.7 + rnd() * 1.1, 1));
    im.setMatrixAt(i, m);
    im.setColorAt(i, c.setRGB(0.2 + rnd() * 0.12, 0.22 + rnd() * 0.08, 0.08, THREE.SRGBColorSpace));
  }
  scene.add(im);
})();

// ---------- antorchas, embarcadero y cabaña ----------
const antorchas = []; // {llama, brillo, x,y,z, ramp(fn)}
const matMadera = new THREE.MeshLambertMaterial({ color: 0x4a3524 });
const matLlama = new THREE.MeshBasicMaterial({ color: 0xffb04a, fog: false });
function poste(x, z, alto, base = -1.2) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, alto - base, 6), matMadera);
  m.position.set(x, (alto + base) / 2, z); scene.add(m); return m;
}
function antorcha(x, y, z, tam = 4) {
  const l = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.38, 5), matLlama);
  l.position.set(x, y + 0.2, z); scene.add(l);
  const b = brillo(x, y + 0.3, z, tam, 0xff8a38);
  const a = { llama: l, brillo: b, x, y: y + 0.3, z, sem: rnd() * 50, ramp: 1 }; antorchas.push(a); return a;
}
const ZJ = -105, ZH = -60, ZQ = -222;
const jetty = (() => {
  const x0 = bankL(ZJ) - 1, largo = 10;
  const cub = new THREE.Mesh(new THREE.BoxGeometry(largo, 0.14, 2.4), new THREE.MeshLambertMaterial({ color: 0x6b5238 }));
  cub.position.set(x0 + largo / 2, 0.62, ZJ); scene.add(cub);
  for (let i = 0; i <= 4; i++) for (const dz of [-1.1, 1.1]) poste(x0 + i * largo / 4, ZJ + dz, 1.2);
  const t1 = antorcha(x0 + largo - 0.2, 1.75, ZJ - 1.1, 5);
  const t2 = antorcha(x0 + 0.8, 1.75, ZJ + 1.1, 3.5);
  poste(t1.x, ZJ - 1.1, 1.8); poste(t2.x, ZJ + 1.1, 1.8);
  // barquita amarrada
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.3, 3.2), new THREE.MeshLambertMaterial({ color: 0x3d2c1f }));
  b.position.set(x0 + largo - 1, 0.1, ZJ + 3); scene.add(b);
  return { t1, t2 };
})();
const cabana = (() => {
  const x = bankR(ZH) + 4;
  const y = suelo(x, ZH);
  const c = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.6, 3.6), new THREE.MeshLambertMaterial({ color: 0x6a5238 }));
  c.position.set(x, y + 1.1, ZH); scene.add(c);
  const t = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.8, 4), new THREE.MeshLambertMaterial({ color: 0x5b3a22 }));
  t.rotation.y = Math.PI / 4; t.position.set(x, y + 3.2, ZH); scene.add(t);
  const px = bankR(ZH) - 0.6; poste(px, ZH + 1, suelo(px, ZH + 1) + 2.0, -0.6);
  return antorcha(px, suelo(px, ZH + 1) + 2.0, ZH + 1, 4.5);
})();
const muelleRoma = (() => {
  const yq = 0.5;
  const q = new THREE.Mesh(new THREE.BoxGeometry(34, 1.2, 5), new THREE.MeshLambertMaterial({ color: 0x8a7b66 }));
  q.position.set(centro(ZQ), yq - 0.2, ZQ - 2.2); scene.add(q);
  const a = antorcha(centro(ZQ) - 7, 3.1, ZQ + 0.2, 5.5); poste(a.x, ZQ + 0.2, 2.9, 0);
  const b = antorcha(centro(ZQ) + 7, 3.1, ZQ + 0.2, 4); poste(b.x, ZQ + 0.2, 2.9, 0);
  return { a, b };
})();

// ---------- Roma ----------
const romaVentanas = new THREE.MeshBasicMaterial({ color: 0xffb44a, fog: true });
const matTemploEmi = [];
const torresRoma = [];
(function roma() {
  const ZW = -236;
  const piedra = new THREE.MeshLambertMaterial({ color: 0xb09c80, emissive: 0x4a3018 });
  // murallas
  for (let x = -66; x <= 66; x += 4.2) {
    if (Math.abs(x) < 3) continue;
    const y = suelo(x, ZW);
    const w = new THREE.Mesh(new THREE.BoxGeometry(4.3, 6, 3), piedra);
    w.position.set(x, y + 1.5, ZW); scene.add(w);
  }
  const hueco = new THREE.Mesh(new THREE.BoxGeometry(6, 7, 2.4), new THREE.MeshBasicMaterial({ color: 0x120c08 }));
  hueco.position.set(0, suelo(0, ZW) + 2, ZW + 0.7); scene.add(hueco);
  const almenas = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 1.1, 3), piedra, 90);
  let k = 0; const m = new THREE.Matrix4();
  for (let x = -66; x <= 66 && k < 90; x += 2.8) {
    if (Math.abs(x) < 3.5) continue;
    m.makeTranslation(x, suelo(x, ZW) + 4.6, ZW); almenas.setMatrixAt(k++, m);
  }
  almenas.count = k; scene.add(almenas);
  for (const x of [-56, -36, -14, -5, 5, 14, 36, 56]) {
    const y = suelo(x, ZW);
    const t = new THREE.Mesh(new THREE.BoxGeometry(5, 10, 5), piedra);
    t.position.set(x, y + 3.5, ZW + 0.2); scene.add(t);
    if (Math.abs(x) < 20) torresRoma.push(antorcha(x, y + 8.6, ZW + 2.9, 7));
  }
  // casas de bloques en la ladera
  const N = 150, casas = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x5a3c24 }), N);
  const techos = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), N);
  const vent = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.55, 0.8), romaVentanas, N * 2);
  const paleta = [0xb9a58a, 0xa8805f, 0xc9b79a, 0x9c7a5c, 0xb59470], tej = [0xa04a2e, 0x8a3e28, 0xb25a36];
  let n = 0, nv = 0; const c = new THREE.Color();
  for (const z0 of [-243, -250, -258, -266, -275, -289, -303]) {
    for (let x0 = -72; x0 <= 72 && n < N; x0 += 6.4) {
      const x = x0 + (rnd() - 0.5) * 2.4, z = z0 + (rnd() - 0.5) * 2;
      if (x > 8 && x < 38 && z < -250 && z > -276) continue; // hueco del templo
      const w = 4 + rnd() * 2.2, d = 3.4 + rnd() * 1.8, h = 4.5 + rnd() * 4;
      const y = suelo(x, z) - 1;
      m.compose(new THREE.Vector3(x, y + h / 2, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d)); casas.setMatrixAt(n, m);
      casas.setColorAt(n, c.set(paleta[(rnd() * paleta.length) | 0]));
      m.compose(new THREE.Vector3(x, y + h + 0.16, z), new THREE.Quaternion(), new THREE.Vector3(w * 1.12, 0.34, d * 1.12)); techos.setMatrixAt(n, m);
      techos.setColorAt(n, c.set(tej[(rnd() * tej.length) | 0]));
      for (let j = 0; j < 2; j++) {
        m.compose(new THREE.Vector3(x + (j ? 0.9 : -0.9), y + h * 0.55, z + d / 2 + 0.03), new THREE.Quaternion(), new THREE.Vector3(1, 1, 1));
        if (rnd() < 0.8) vent.setMatrixAt(nv++, m);
      }
      n++;
    }
  }
  casas.count = n; techos.count = n; vent.count = nv; scene.add(casas, techos, vent);
  // templo en la colina
  const tx = 22, tz = -262, ty = suelo(tx, tz);
  const mc = new THREE.MeshLambertMaterial({ color: 0xd9ccb2, emissive: 0xc88a45, emissiveIntensity: 0.1 });
  matTemploEmi.push(mc);
  const g = new THREE.Group(); g.position.set(tx, ty - 0.3, tz); scene.add(g);
  const add = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); g.add(o); return o; };
  add(new THREE.BoxGeometry(15, 0.6, 11), mc, 0, 0.3, 0);
  add(new THREE.BoxGeometry(13.6, 0.6, 9.8), mc, 0, 0.9, 0);
  add(new THREE.BoxGeometry(12.2, 0.6, 8.6), mc, 0, 1.5, 0);
  const colG = new THREE.CylinderGeometry(0.42, 0.5, 5.2, 10);
  for (let i = 0; i < 6; i++) for (const z of [-3.3, 3.3]) add(colG, mc, -4.75 + i * 1.9, 4.4, z);
  for (let i = 1; i < 4; i++) for (const x of [-5.2, 5.2]) add(colG, mc, x, 4.4, -3.3 + i * 1.65);
  add(new THREE.BoxGeometry(6.2, 5.2, 6.4), mc, 0, 4.4, 0);
  add(new THREE.BoxGeometry(12.2, 0.8, 8.6), mc, 0, 7.4, 0);
  const sh = new THREE.Shape(); sh.moveTo(-6.3, 0); sh.lineTo(6.3, 0); sh.lineTo(0, 2.6); sh.closePath();
  const fr = new THREE.ExtrudeGeometry(sh, { depth: 8.6, bevelEnabled: false }); fr.translate(0, 7.8, -4.3);
  add(fr, mc, 0, 0, 0);
  const cubierta = new THREE.MeshLambertMaterial({ color: 0xa04a2e });
  const t1 = add(new THREE.BoxGeometry(0.3, 0.3, 8.9), cubierta, 0, 10.5, 0); t1.visible = false;
})();
const brilloCiudad = brillo(0, 20, -252, 150, 0xff8a3a);
brilloCiudad.scale.set(170, 46, 1);

// ---------- barca ----------
const barca = new THREE.Group();
const remero = {};
(function hacerBarca() {
  const N = 17, pos = [], idx = [];
  for (let i = 0; i < N; i++) {
    const z = lerp(-2.9, 2.9, i / (N - 1)), t = Math.abs(z) / 2.9;
    const w = 0.82 * (1 - Math.pow(t, 3)) + 0.02, top = 0.62 + (z < 0 ? 1.0 : 0.45) * t * t;
    pos.push(-w, top, z, -w * 0.72, 0.08, z, 0, -0.06, z, w * 0.72, 0.08, z, w, top, z);
  }
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < 4; j++) {
    const a = i * 5 + j, b = a + 1, c = a + 5, d = c + 1; idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  barca.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x8a5c36, emissive: 0x2a1a0e, side: THREE.DoubleSide })));
  const tabla = new THREE.MeshLambertMaterial({ color: 0x8a6440 });
  const borda = new THREE.MeshLambertMaterial({ color: 0xe0b878, emissive: 0x3a2a14 }), banda = new THREE.MeshLambertMaterial({ color: 0xb03a28, emissive: 0x2a0c08 });
  for (let i = 0; i < N - 1; i++) {
    const za = lerp(-2.9, 2.9, i / (N - 1)), zb = lerp(-2.9, 2.9, (i + 1) / (N - 1));
    const f = (z) => { const t = Math.abs(z) / 2.9; return [0.82 * (1 - Math.pow(t, 3)) + 0.02, 0.62 + (z < 0 ? 1.0 : 0.45) * t * t]; };
    const [wa, ya] = f(za), [wb, yb] = f(zb), len = Math.hypot(zb - za, yb - ya) + 0.03, ang = Math.atan2(yb - ya, zb - za);
    for (const s of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, len), borda); b.position.set(s * (wa + wb) / 2, (ya + yb) / 2 + 0.03, (za + zb) / 2); b.rotation.x = -ang; barca.add(b);
      const bb = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, len), banda); bb.position.set(s * ((wa + wb) / 2 + 0.01), (ya + yb) / 2 - 0.15, (za + zb) / 2); bb.rotation.x = -ang; barca.add(bb);
    }
  }
  for (const z of [-1.2, 0.9]) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.3), tabla); b.position.set(0, 0.5, z); barca.add(b); }
  // remero (de cajas), mira a popa (+z)
  const tunica = new THREE.MeshLambertMaterial({ color: 0xb04a32, emissive: 0x2a1008 }), piel = new THREE.MeshLambertMaterial({ color: 0xd2a07a });
  const torso = new THREE.Group(); torso.position.set(0, 0.62, 0.2); barca.add(torso);
  const cu = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.3), tunica); cu.position.y = 0.34; torso.add(cu);
  const ca = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.24), piel); ca.position.y = 0.82; torso.add(ca);
  const go = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.1, 0.27), new THREE.MeshLambertMaterial({ color: 0x3a2a22 })); go.position.y = 0.97; torso.add(go);
  remero.torso = torso; remero.brazos = [];
  const remos = [];
  for (const s of [-1, 1]) {
    const br = new THREE.Group(); br.position.set(s * 0.28, 0.5, 0.05); torso.add(br);
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.62), tunica); a.position.z = 0.3; br.add(a); remero.brazos.push(br);
    const rg = new THREE.Group(); rg.position.set(s * 0.95, 0.88, 0.2); barca.add(rg);
    const vara = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.07, 0.07), tabla); vara.position.x = s * 0.7; rg.add(vara);
    const pala = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 0.4), borda); pala.position.x = s * 2.0; rg.add(pala);
    remos.push(rg);
  }
  remero.remos = remos;
  // pequeño farol de proa (adorno)
  const f = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.16), matLlama); f.position.set(0, 1.45, -2.65); barca.add(f);
  const pf = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 5), matMadera); pf.position.set(0, 0.98, -2.65); barca.add(pf);
})();
scene.add(barca);

// ---------- farolillo guía ----------
const farol = new THREE.Group();
(function () {
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.65, 0.5), new THREE.MeshBasicMaterial({ color: 0xffc46a, fog: false }));
  cuerpo.position.y = 0.55; farol.add(cuerpo);
  const balsa = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 1.4), matMadera); balsa.position.y = 0.1; farol.add(balsa);
  const tapa = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.3, 4), matMadera); tapa.position.y = 1.02; tapa.rotation.y = Math.PI / 4; farol.add(tapa);
  const b1 = brillo(0, 0.6, 0, 7, 0xffb050); b1.parent && b1.parent.remove(b1); farol.add(b1);
  farol.userData.brillo = b1;
})();
scene.add(farol);

// ---------- luces puntuales (máximo 4) ----------
const pl = (hex) => { const l = new THREE.PointLight(hex, 0, 46, 2); scene.add(l); return l; };
const luzJetty = pl(0xff8a3a), luzCabana = pl(0xff8a3a), luzRoma = pl(0xff8a3a), luzFarol = pl(0xffb560);
luzJetty.position.set(jetty.t1.x, 2.6, ZJ - 1.1);
luzCabana.position.set(cabana.x, cabana.y + 0.6, cabana.z);
luzRoma.position.set(muelleRoma.a.x, 3.9, ZQ + 0.2);

// ---------- vida: aves, luciérnagas ----------
const aves = [];
(function () {
  const mat = new THREE.MeshBasicMaterial({ color: 0x100c18, side: THREE.DoubleSide, fog: false });
  for (let i = 0; i < 14; i++) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9 * 2), 3)); g.getAttribute('position').setUsage(THREE.DynamicDrawUsage);
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; scene.add(m);
    aves.push({ m, f: rnd(), fx: rnd(), dz: 60 + rnd() * 90, y: 9 + rnd() * 14, v: 5 + rnd() * 4, esc: 0.7 + rnd() * 0.6, dir: rnd() < 0.5 ? 1 : -1 });
  }
})();
function actualizarAves(t, bz) {
  for (const a of aves) {
    const fl = Math.sin(t * 9 + a.f * 30) * 0.6;
    const x = -90 + ((t * a.v + a.fx * 180) % 180);
    const px = a.dir > 0 ? x : -x, pz = bz - a.dz, py = a.y + Math.sin(t * 0.8 + a.f * 9) * 1.2;
    const p = a.m.geometry.getAttribute('position'), s = a.esc;
    const v = [-1.1 * s, fl * 0.9, 0.0, 0, 0, -0.5 * s, 0, 0, 0.35 * s, 0, 0, -0.5 * s, 1.1 * s, fl * 0.9, 0.0, 0, 0, 0.35 * s];
    for (let i = 0; i < 6; i++) p.setXYZ(i, v[i * 3], v[i * 3 + 1], v[i * 3 + 2]);
    p.needsUpdate = true;
    a.m.position.set(px, py, pz); a.m.rotation.y = a.dir > 0 ? -Math.PI / 2 : Math.PI / 2;
  }
}
const lucierPts = (() => {
  const N = 520, pos = new Float32Array(N * 3), sem = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const z = 40 - rnd() * 262, lado = rnd() < 0.5 ? -1 : 1, u = -1 + rnd() * 9;
    const x = lado < 0 ? bankL(z) - u : bankR(z) + u;
    pos.set([x, Math.max(suelo(x, z), 0) + 0.4 + rnd() * 2.4, z], i * 3); sem[i] = rnd();
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSem', new THREE.BufferAttribute(sem, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uPx: { value: 600 } },
    vertexShader: `uniform float uT; uniform float uPx; attribute float aSem; varying float vA;
      void main(){ vec3 p = position; p.x += cos(uT*0.6 + aSem*40.0)*0.6; p.y += sin(uT*0.8 + aSem*30.0)*0.35; p.z += sin(uT*0.5 + aSem*20.0)*0.5;
        vec4 mv = modelViewMatrix * vec4(p, 1.0); float d = -mv.z;
        float b = pow(0.5 + 0.5 * sin(uT * (1.2 + aSem * 2.0) + aSem * 60.0), 3.0);
        vA = b * smoothstep(110.0, 25.0, d);
        gl_PointSize = clamp((0.22 + 0.2 * aSem) * uPx / d * (0.4 + b), 1.0, 14.0); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, r) * vA;
      gl_FragColor = vec4(vec3(0.75, 1.0, 0.35) * a * 1.4, a); }`,
  });
  const p = new THREE.Points(g, mat); p.frustumCulled = false; scene.add(p); return p;
})();

// ---------- trayecto ----------
function avance(t) { const u = clamp(t / 50, 0, 1); return FIN_BOTE * (0.3 * u + 0.7 * Math.sin(u * Math.PI / 2)); }
const bumpX = (z) => 3.2 * Math.exp(-(((z + 105) / 24) ** 2));
function estadoBarca(t) {
  const s = avance(t), z = -s, x = centro(z) * 0.8 + bumpX(z);
  const z2 = -avance(t + 0.4) - 0.01, x2 = centro(z2) * 0.8 + bumpX(z2);
  return { x, z, yaw: Math.atan2(-(x2 - x), -(z2 - z)) };
}

// ---------- cámara, arrastre ----------
const cam = { p: new THREE.Vector3(), v: new THREE.Vector3(), yaw: 0, pit: 0, vy: 0, snap: true };
let arrastre = null;
lienzo.addEventListener('pointerdown', (e) => { arrastre = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pit: cam.pit }; lienzo.setPointerCapture(e.pointerId); });
lienzo.addEventListener('pointermove', (e) => {
  if (!arrastre) return;
  cam.yaw = clamp(arrastre.yaw - (e.clientX - arrastre.x) * 0.006, -1.0, 1.0);
  cam.pit = clamp(arrastre.pit - (e.clientY - arrastre.y) * 0.003, -0.25, 0.3);
});
const soltar = () => { arrastre = null; };
lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar);

// ---------- calidad automática ----------
const NIVELES = [
  { pr: Math.min(window.devicePixelRatio || 1, 2), etq: 'alta' }, { pr: 1, etq: 'alta' }, { pr: 0.75, etq: 'media' },
  { pr: 0.5, etq: 'baja' }, { pr: 0.5, etq: 'baja', f30: true },
];
let nivel = 0, ema = 16.7, nFot = 0, ultimo = performance.now(), ultimoRender = 0;
function aplicarTamano() {
  const w = window.innerWidth, h = window.innerHeight;
  const pr = Math.min(NIVELES[nivel].pr, Math.sqrt(2.1e6 / (w * h)));
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w / h < 1 ? 74 : 52; camera.updateProjectionMatrix();
  lucierPts.material.uniforms.uPx.value = h * pr * 0.85;
  $('calidad').textContent = 'Calidad: ' + NIVELES[nivel].etq;
}
window.addEventListener('resize', aplicarTamano);
function vigilarCalidad(dtMs) {
  if (FIJA) return;
  nFot++; ema = lerp(ema, dtMs, 0.08);
  if (nFot > 90 && nFot % 45 === 0 && ema > 24 && nivel < NIVELES.length - 1) { nivel++; ema = 16.7; nFot = 20; aplicarTamano(); }
}

// ---------- interfaz ----------
let simT = T0, reinicio = 0;
$('reiniciar').addEventListener('click', () => { simT = 0; cam.snap = true; $('fundido').style.opacity = 1; });
$('info').addEventListener('click', () => $('panel').classList.toggle('abierto'));
aplicarTamano();

// ---------- bucle ----------
const posTmp = new THREE.Vector3(), mira = new THREE.Vector3(), colorFog = new THREE.Color();
function render(ahora) {
  requestAnimationFrame(render);
  const dtMs = ahora - ultimo;
  if (NIVELES[nivel].f30 && ahora - ultimoRender < 31) return;
  ultimo = ahora; ultimoRender = ahora;
  vigilarCalidad(dtMs);
  const dt = Math.min(dtMs / 1000, 0.1);
  simT += dt;
  if (simT >= DUR) { simT = 0; cam.snap = true; }
  const t = simT, k = clamp(t / 50, 0, 1);
  actualizarCielo(k);
  colorFog.copy(cielo.hor).lerp(cielo.mid, 0.35);
  scene.fog.color.copy(colorFog); aguaMat.uniforms.uFog.value.copy(colorFog);
  const bs = estadoBarca(t);

  // proximidades
  const rJ = ss(95, 22, Math.abs(bs.z - ZJ)), rH = ss(70, 12, Math.abs(bs.z - ZH)), rR = ss(150, 35, Math.abs(bs.z - (ZQ + 6)));
  const rCiudad = ss(170, 60, Math.abs(bs.z + 236));

  // luz del sol y ambiente
  solLuz.position.copy(cielo.dir).multiplyScalar(100); solLuz.color.copy(cielo.sol); solLuz.intensity = lerp(2.2, 0.9, k);
  hemi.color.copy(cielo.mid).lerp(cielo.zen, 0.4); hemi.intensity = lerp(3.0, 2.8, k);
  relleno.intensity = lerp(1.7, 1.4, k);

  // antorchas
  for (const a of antorchas) {
    let r = 0.3;
    if (a === jetty.t1 || a === jetty.t2) r = 0.28 + 0.72 * rJ;
    else if (a === cabana) r = 0.35 + 0.65 * rH;
    else if (a === muelleRoma.a || a === muelleRoma.b) r = 0.28 + 0.72 * rR;
    else r = 0.18 + 0.82 * rCiudad;
    const f = flick(t, a.sem);
    a.brillo.scale.setScalar(a.brillo.userData.tam * (0.7 + 0.5 * r) * (0.9 + 0.1 * f));
    a.brillo.material.opacity = clamp(r * f, 0, 1); a.llama.scale.set(1, 0.8 + 0.4 * f, 1);
    a.ramp = r * f;
  }
  luzJetty.intensity = 70 * (0.25 + 0.75 * rJ) * flick(t, 1.3);
  luzCabana.intensity = 50 * (0.3 + 0.7 * rH) * flick(t, 4.1);
  luzRoma.intensity = 90 * (0.3 + 0.7 * rR) * flick(t, 8.7);

  // farolillo
  const lz = Math.max(bs.z - 24, -214), lx = centro(lz) * 0.8 + bumpX(lz) * 0.9 + Math.sin(t * 0.5) * 0.5;
  farol.position.set(lx, 0.1 + Math.sin(t * 1.4) * 0.07, lz);
  const ff = flick(t, 17); farol.userData.brillo.scale.setScalar(6.5 * (0.85 + 0.15 * ff));
  luzFarol.position.set(lx, 1.4, lz); luzFarol.intensity = 28 * ff;

  // agua: luces para el reflejo
  luces5[0].set(jetty.t1.x, 1.0, jetty.t1.z, (0.15 + 0.85 * rJ) * flick(t, 1.3));
  luces5[1].set(jetty.t2.x, 1.0, jetty.t2.z, (0.1 + 0.6 * rJ) * flick(t, 2.2));
  luces5[2].set(cabana.x, 1.0, cabana.z, (0.15 + 0.8 * rH) * flick(t, 4.1));
  luces5[3].set(lx, 1.2, lz, 1.4 * ff);
  luces5[4].set(muelleRoma.a.x, 1.2, muelleRoma.a.z, (0.15 + 0.9 * rR) * flick(t, 8.7));
  aguaMat.uniforms.uT.value = t; uTiempoCanas.value = t; lucierPts.material.uniforms.uT.value = t;
  matTemploEmi.forEach((m) => { m.emissiveIntensity = 0.1 + 0.5 * rCiudad; });
  romaVentanas.color.setRGB(1, 0.72, 0.32).multiplyScalar(0.18 + 0.9 * rCiudad);
  brilloCiudad.material.opacity = 0.12 + 0.5 * rCiudad;

  // barca
  barca.position.set(bs.x, 0.05 + Math.sin(t * 1.3) * 0.04, bs.z);
  barca.rotation.set(Math.sin(t * 0.8) * 0.015, bs.yaw, Math.sin(t * 1.1) * 0.03, 'YXZ');
  const ph = t * 2.6;
  remero.torso.rotation.x = Math.sin(ph) * 0.4;
  remero.brazos.forEach((b) => { b.rotation.x = -0.6 + Math.sin(ph) * 0.6; });
  remero.remos.forEach((r, i) => { r.rotation.y = Math.sin(ph + (i ? 0 : 0)) * 0.42; r.rotation.z = Math.cos(ph) * 0.12; });

  actualizarAves(t, bs.z);

  // cámara con muelle amortiguado
  const hor = window.innerWidth / window.innerHeight < 1;
  const cs = Math.sin(bs.yaw), cc = Math.cos(bs.yaw), dBack = hor ? 8.2 : 6.0, alt = hor ? 2.6 : 2.3;
  posTmp.set(bs.x + cs * dBack, alt, bs.z + cc * dBack);
  if (cam.snap) { cam.p.copy(posTmp); cam.v.set(0, 0, 0); cam.snap = false; }
  else {
    const n = Math.ceil(dt / 0.016), h = dt / n, kk = 14, cd = 2 * Math.sqrt(kk);
    for (let i = 0; i < n; i++) {
      cam.v.x += (kk * (posTmp.x - cam.p.x) - cd * cam.v.x) * h; cam.v.y += (kk * (posTmp.y - cam.p.y) - cd * cam.v.y) * h; cam.v.z += (kk * (posTmp.z - cam.p.z) - cd * cam.v.z) * h;
      cam.p.addScaledVector(cam.v, h);
    }
  }
  if (!arrastre) { const r = Math.exp(-dt * 1.6); cam.yaw *= r; cam.pit *= r; }
  camera.position.copy(cam.p);
  camera.position.y += Math.sin(t * 0.9) * 0.05;
  mira.set(bs.x - cs * 16, hor ? 1.6 : 7.5, bs.z - cc * 16);
  camera.lookAt(mira);
  camera.rotation.y += cam.yaw; camera.rotation.x += cam.pit;
  skyMesh.position.copy(camera.position);

  // fundido de entrada y salida
  const op = t < 1.4 ? 1 - ss(0, 1.4, t) : ss(50.5, 54, t);
  $('fundido').style.opacity = op.toFixed(3);

  renderer.render(scene, camera);
}
requestAnimationFrame(render);
window.__rd7 = { get t() { return simT; }, get nivel() { return nivel; } };
