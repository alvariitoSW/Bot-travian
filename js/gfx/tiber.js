/* AQVILA RD7b — Remontar el Tíber de Ostia a Roma (todo lo visual; la ruta y el avance están en js/tiber-ruta.js).
   Arte: todo por código (formas sencillas fusionadas), sin modelos ni texturas externas.
   Créditos del agua (idea y fórmulas reescritas a WebGL): Fjord Flight, © 2026 Prasenjit Nayak, licencia MIT
   (Fresnel de Schlick, cielo compartido por bóveda/bruma/reflejo, normales de varias capas con fwidth, camino de brillos, orilla por profundidad).
   Viñeta: Feather, codevember-2026 día 12, © 2026 Theo Tillberg, licencia MIT.
   Histórico: dictamen en gobierno/historia/tiber-ostia-roma.md (toba, madera, terracota; nada de mármol, puentes de piedra ni velas latinas). */
import * as THREE from '../vendor/three.module.min.js';
import { fijar as fluidez } from './fluidez.js';
import './sonido.js'; // un solo grifo: window.Sonido (contexto y maestro compartidos)

const R = window.TiberRuta;
const Q = new URLSearchParams(location.search);
const T_PARAM = Q.has('t') ? Math.max(0, Math.min(1, parseFloat(Q.get('t')) || 0)) : null;
const AUTO = Q.get('auto') === '1';
const MIRAR_ABAJO = Q.get('mirar') === 'abajo';
const MOSTRAR_INFO = Q.get('info') === '1';
const FIJA = T_PARAM !== null || AUTO || Q.has('fija');      // sin bajada automática de calidad (capturas)
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let semilla = 20260212;
const rnd = () => { semilla = (semilla * 1664525 + 1013904223) >>> 0; return semilla / 4294967296; };
const rr = (a, b) => a + (b - a) * rnd();

window.TIBER = { progreso: 0, llegado: false, desvios: 0, segundos: 0, lugar: 'Ostia', listo: false };

/* ---------- renderizador ---------- */
const lienzo = $('lienzo');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance' }); }
catch (e) { document.body.insertAdjacentHTML('beforeend', '<p style="position:fixed;top:40%;left:10%;right:10%;text-align:center">No se pudo iniciar el 3D en este navegador.</p>'); throw e; }
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;               // el tono lo llevan los propios shaders
let pr = Math.min(window.devicePixelRatio || 1, 1.5);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(66, 1, 0.3, 2400);
camera.rotation.order = 'YXZ';
function redimensionar() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w >= h ? 54 : 74; camera.updateProjectionMatrix();
}
window.addEventListener('resize', redimensionar);

/* ---------- paleta de ocaso: UN solo cielo para bóveda, bruma y reflejo del agua ---------- */
const col = (h) => new THREE.Color(h);
const U = {
  uZen: { value: col('#1f2760') }, uMid: { value: col('#b55a7c') }, uHSun: { value: col('#ffb04e') }, uHAway: { value: col('#a35878') },
  uSunDir: { value: new THREE.Vector3(0.04, 0.012, -1).normalize() }, uSunCol: { value: col('#ffbf6e') },
  uT: { value: 0 }, uFogL: { value: 0.00165 },
};
const GLSL_CIELO = `
uniform vec3 uZen; uniform vec3 uMid; uniform vec3 uHSun; uniform vec3 uHAway; uniform vec3 uSunDir; uniform vec3 uSunCol;
vec3 skyBase(vec3 d){
  float u = max(d.y, 0.0);
  vec2 hz = normalize(d.xz + vec2(1e-5));
  float a = pow(max(dot(hz, normalize(uSunDir.xz)) * 0.5 + 0.5, 0.0), 3.2);
  vec3 c = mix(mix(uHAway, uHSun, a), uMid, smoothstep(0.0, 0.24, u));
  c = mix(c, uZen, smoothstep(0.08, 0.78, u));
  float s = max(dot(d, uSunDir), 0.0);
  c += uSunCol * (pow(s, 10.0) * 0.12 + pow(s, 150.0) * 0.85);
  return c;
}
vec3 tm(vec3 c){ vec3 k = max(c - 0.7, vec3(0.0)); return min(c, vec3(0.7)) + 0.3 * (vec3(1.0) - exp(-k / 0.3)); }
vec3 enc(vec3 c){ return pow(max(c, vec3(0.0)), vec3(1.0 / 2.2)); }
`;

/* Material con bruma de aire del color del cielo (misma función de cielo, algo más apagada: la tierra lejana queda como silueta). */
function conBruma(mat, sway) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uZen: U.uZen, uMid: U.uMid, uHSun: U.uHSun, uHAway: U.uHAway, uSunDir: U.uSunDir, uSunCol: U.uSunCol, uFogL: U.uFogL, uT: U.uT });
    sh.vertexShader = 'varying vec3 vWp;\nuniform float uT;\n' + sh.vertexShader.replace('#include <project_vertex>',
      (sway ? `transformed.x += sin(uT * 1.5 + instanceMatrix[3].x * 0.8 + instanceMatrix[3].z * 0.6) * 0.14 * position.y; transformed.z += cos(uT * 1.2 + instanceMatrix[3].z) * 0.08 * position.y;\n` : '') +
      `#include <project_vertex>
       vec4 wp_ = vec4(transformed, 1.0);
       #ifdef USE_INSTANCING
         wp_ = instanceMatrix * wp_;
       #endif
       vWp = (modelMatrix * wp_).xyz;`);
    sh.fragmentShader = 'varying vec3 vWp;\nuniform float uFogL;\n' + GLSL_CIELO + sh.fragmentShader.replace('#include <fog_fragment>', `
      { vec3 dv = vWp - cameraPosition; float dd = length(dv);
        float f = min(0.9, 1.0 - exp(-pow(dd * uFogL, 2.0)));
        vec3 hz = skyBase(normalize(vec3(dv.x, 3.0 + dd * 0.02, dv.z)));
        hz = mix(hz, uMid * 0.75, 0.42);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, enc(tm(hz)), f); }`);
  };
  return mat;
}
const lambert = (extra) => conBruma(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), !!(extra && extra.sway));

/* ---------- luces ---------- */
scene.add(new THREE.HemisphereLight(0xb88aa6, 0x3a2c22, 2.1));
const luzSol = new THREE.DirectionalLight(0xffa860, 1.6); luzSol.position.copy(U.uSunDir.value).multiplyScalar(100); scene.add(luzSol);
const luzRelleno = new THREE.DirectionalLight(0xffc9a0, 1.35); luzRelleno.position.set(0.3, 0.55, 1); scene.add(luzRelleno);

/* ---------- bóveda del cielo ---------- */
const domo = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: U,
  vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = (projectionMatrix * modelViewMatrix * vec4(position, 1.0)).xyww; }',
  fragmentShader: GLSL_CIELO + `varying vec3 vD;
    float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main(){
      vec3 d = normalize(vD);
      vec3 c = skyBase(d);
      c += uSunCol * smoothstep(0.99962, 0.99984, dot(d, uSunDir)) * 2.6;
      vec2 g = floor(vec2(atan(d.x, d.z) * 110.0, d.y * 200.0));
      c += vec3(step(0.9972, h21(g)) * smoothstep(0.35, 0.7, d.y) * 0.35);
      gl_FragColor = vec4(enc(tm(c)), 1.0);
    }`,
}));
domo.frustumCulled = false; domo.renderOrder = -10; scene.add(domo);

/* ---------- campo de distancias (de la ruta) → textura para el agua y altura del terreno ---------- */
const campo = R.construirCampo();
const texCampo = new THREE.DataTexture(campo.datos, campo.W, campo.H, THREE.RGFormat, THREE.UnsignedByteType);
texCampo.minFilter = THREE.LinearFilter; texCampo.magFilter = THREE.LinearFilter; texCampo.generateMipmaps = false;
texCampo.wrapS = texCampo.wrapT = THREE.ClampToEdgeWrapping; texCampo.needsUpdate = true;
const CJ = R.CAJA;

/* ---------- terreno ---------- */
const gauss = (x, z, cx, cz, rx, rz, A) => A * Math.exp(-(((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2));
const plano = (x, z, cx, cz, rx, rz, f) => 1 - ss(0, f, Math.max(Math.abs(x - cx) - rx, Math.abs(z - cz) - rz));   // 1 dentro, cae en f metros
const SITIOS = {
  castrum: { x: 52, z: -118 }, pans: { x: -112, z: -330 }, isla: { x: -1.5, z: -1296 }, foro: { x: 62, z: -1388 },
  capitolio: { x: 46, z: -1520 }, aventino: { x: 130, z: -1310 }, palatino: { x: 210, z: -1440 }, janiculo: { x: -150, z: -1480 },
};
function altura(x, z) {
  const c = R.leerCampo(campo, x, z), sd = c.sd;
  let h = lerp(-1.9, 0.9, ss(-5, 3, sd)) + Math.max(0, sd - 4) * 0.05;
  h += ss(6, 30, sd) * (1.2 * Math.sin(x * 0.021 + z * 0.017) + 0.9 * Math.sin(x * 0.047 - z * 0.031 + 1.7) + 0.4 * Math.sin(x * 0.11 + z * 0.09)) * 0.9;
  h += 0.016 * Math.max(Math.abs(x) - 70, 0) * ss(0, 20, sd);
  if (z < -1360) h += ss(-1360, -1700, z) * 30 * ss(8, 40, sd);
  h += gauss(x, z, SITIOS.aventino.x, SITIOS.aventino.z, 55, 70, 17) + gauss(x, z, SITIOS.capitolio.x, SITIOS.capitolio.z, 62, 52, 34) +
       gauss(x, z, SITIOS.palatino.x, SITIOS.palatino.z, 60, 55, 24) + gauss(x, z, SITIOS.janiculo.x, SITIOS.janiculo.z, 85, 60, 26);
  // planos: castrum, salinas, isla, foro, cima del Capitolio
  let w = plano(x, z, SITIOS.castrum.x, SITIOS.castrum.z, 40, 26, 14) * ss(2, 8, sd); h = lerp(h, 1.0, w);
  w = plano(x, z, SITIOS.pans.x + 10, SITIOS.pans.z, 70, 110, 20) * ss(3, 7, sd); h = lerp(h, 0.65, w * 0.8);
  w = plano(x, z, SITIOS.isla.x, SITIOS.isla.z, 8, 30, 8) * ss(0, 4, sd); h = lerp(h, 1.1, w);
  w = plano(x, z, SITIOS.foro.x, SITIOS.foro.z, 55, 24, 14) * ss(3, 8, sd); h = lerp(h, 1.3, w);
  w = plano(x, z, SITIOS.capitolio.x, SITIOS.capitolio.z, 22, 22, 22); h = lerp(h, 36.5, w * w);
  return h;
}
const CPASTO = col('#566a2c'), CTIERRA = col('#6f5733'), CARENA = col('#a98f5c'), CTOBA = col('#85704e'), CFRIO = col('#2f4a45'), CMAR = col('#b9a26a');
const _c = new THREE.Color();
function colorTerreno(x, z, h, sd, malo, out) {
  const v = 0.8 + 0.4 * (0.5 + 0.5 * Math.sin(x * 0.31 + z * 0.17) * Math.sin(z * 0.23 - x * 0.11));
  _c.copy(CPASTO).multiplyScalar(v);
  _c.lerp(CTIERRA, ss(2, 12, h) * 0.55 + ss(-1260, -1400, z) * 0.0);
  if (z < -1360) _c.lerp(CTOBA, ss(-1360, -1460, z) * 0.7);
  _c.lerp(CARENA, 1 - ss(0.5, 4.5, sd));                         // orilla de arena y barro
  if (z > -40 || (sd < 14 && z > -130 && Math.abs(x) > 40 && h < 1.2)) _c.lerp(CMAR, ss(-60, 20, z) * 0.9);   // costa de arena cerca del mar
  _c.lerp(CFRIO, malo * 0.6); _c.multiplyScalar(1 - malo * 0.25);
  // brillo de las hogueras, cocido en el suelo
  for (const f of R.fuegos) {
    const d2 = (x - f.x) ** 2 + (z - f.z) ** 2;
    if (d2 < 1500) { const k = Math.exp(-d2 / 170) * 1.15; _c.r += k * 0.95; _c.g += k * 0.46; _c.b += k * 0.12; }
  }
  out.push(_c.r, _c.g, _c.b);
}
const matTerreno = lambert();
const terrenoTiles = [];
const porDistancia = [];   // objetos que se apagan lejos: { obj, cx, cz, r, max }
(function construirTerreno() {
  const PASO = 8, NX = Math.round(CJ.w / PASO) + 1, TILE = 24;
  const zFilas = []; for (let z = CJ.z0 + CJ.h; z >= CJ.z0 - 0.1; z -= PASO) zFilas.push(z);
  for (let r0 = 0; r0 < zFilas.length - 1; r0 += TILE) {
    const r1 = Math.min(zFilas.length - 1, r0 + TILE), pos = [], cl = [], nm = [], idx = [];
    for (let r = r0; r <= r1; r++) for (let i = 0; i < NX; i++) {
      const x = CJ.x0 + i * PASO, z = zFilas[r], h = altura(x, z), q = R.leerCampo(campo, x, z);
      pos.push(x, h, z); colorTerreno(x, z, h, q.sd, q.malo, cl);
      const dx = altura(x + 2, z) - altura(x - 2, z), dz = altura(x, z + 2) - altura(x, z - 2), l = Math.hypot(dx / 4, 1, dz / 4);
      nm.push(-dx / 4 / l, 1 / l, -dz / 4 / l);
    }
    const filas = r1 - r0, niveles = [];
    for (const st of [1, 2, 4]) {
      if (filas % st || (NX - 1) % st) continue;
      const ix = [];
      for (let r = 0; r < filas; r += st) for (let i = 0; i < NX - 1; i += st) { const a = r * NX + i, b = a + st, d = a + st * NX, e = d + st; ix.push(a, d, b, b, d, e); }
      niveles.push({ st, ix });
    }
    const g0 = new THREE.BufferGeometry();
    g0.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g0.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    g0.setAttribute('normal', new THREE.Float32BufferAttribute(nm, 3));
    const malla = niveles.map((n) => { const g = g0.clone(); g.setIndex(n.ix); g.computeBoundingSphere(); const m = new THREE.Mesh(g, matTerreno); m.visible = n.st === 1; scene.add(m); return m; });
    terrenoTiles.push({ z: (zFilas[r0] + zFilas[r1]) / 2, malla, niveles });
  }
}());

/* ---------- agua ---------- */
const NFUEGO = 8;
const fuegosAgua = []; for (let i = 0; i < NFUEGO; i++) fuegosAgua.push(new THREE.Vector4(0, 0, 0, 0));
const aguaMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: Object.assign({}, U, {
    uCampo: { value: texCampo }, uCD: { value: new THREE.Vector4(CJ.x0, CJ.z0, 1 / CJ.w, 1 / CJ.h) },
    uCal: { value: 1 }, uFuego: { value: fuegosAgua }, uFuegoCol: { value: col('#ff9a40') },
    uBody: { value: col('#929a30') }, uBed: { value: col('#b09a58') },
  }),
  vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: GLSL_CIELO + `
  uniform sampler2D uCampo; uniform vec4 uCD; uniform float uT; uniform float uCal; uniform vec4 uFuego[${NFUEGO}]; uniform vec3 uFuegoCol; uniform vec3 uBody; uniform vec3 uBed;
  varying vec3 vW;
  float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  vec3 nd(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); vec2 du = 6.0 * f * (1.0 - f);
    float a = hh(i), b = hh(i + vec2(1.0, 0.0)), c = hh(i + vec2(0.0, 1.0)), d = hh(i + vec2(1.0, 1.0));
    float v = a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y;
    return vec3(v, du * vec2((b - a) + (a - b - c + d) * u.y, (c - a) + (a - b - c + d) * u.x)); }
  void main(){
    vec3 P = vW;
    vec4 cf = texture2D(uCampo, (P.xz - uCD.xy) * uCD.zw);
    float sd = cf.r * 32.0 - 6.0, malo = cf.g;
    float foot = length(fwidth(P.xz));
    vec3 toCam = cameraPosition - P; float dist = length(toCam); vec3 V = toCam / dist;
    // normales: varias capas de ruido que se deslizan y se apagan a lo lejos
    vec3 a = nd(P.xz * 0.015625 + vec2(0.006, 0.0025) * uT);
    vec3 b = nd(P.xz * 0.0625 + vec2(-0.021, 0.012) * uT + 7.3);
    vec3 c = nd(P.xz * 0.25 + vec2(0.05, -0.09) * uT + 3.1);
    vec3 e = nd(P.xz * 1.1 + vec2(0.4, 0.7) * uT + 11.7);
    float fb = 1.0 - smoothstep(2.4, 7.2, foot), fc = 1.0 - smoothstep(0.6, 1.8, foot), fe = (1.0 - smoothstep(0.12, 0.4, foot)) * uCal;
    vec2 sl = a.yz * 0.015625 * 0.9 + b.yz * 0.0625 * 0.6 * fb + c.yz * 0.25 * 0.34 * fc + e.yz * 1.1 * 0.05 * fe;
    sl *= (1.0 - malo * 0.5);
    vec3 N = normalize(vec3(-sl.x, 1.0, -sl.y));
    float cv = max(dot(N, V), 0.0);
    float F = 0.02 + 0.98 * pow(1.0 - cv, 5.0);
    vec3 R = reflect(-V, N); R.y = max(R.y, 0.004); R = normalize(R);
    vec3 refl = skyBase(R) * 0.94;
    refl = mix(refl, refl * vec3(0.45, 0.58, 0.8) * 0.55, malo * 0.9);
    // cuerpo del agua: amarillo turbio del Tíber; en los brazos malos, oscuro y frío
    vec3 amb = vec3(0.78, 0.62, 0.5) + uHSun * 0.12;
    vec3 body = uBody * amb * 0.62;
    body = mix(body, uBed * amb * 0.8, exp(-0.55 * max(-sd, 0.0)) * 0.75);
    body = mix(body, vec3(0.012, 0.035, 0.04) * (0.5 + uMid), malo * 0.8);
    vec3 col = mix(body, refl, F);
    // camino de brillos bajo el sol
    vec3 H = normalize(V + uSunDir); float nh = max(dot(N, H), 0.0);
    float tw = nd(P.xz * 0.9 + vec2(uT * 0.7, -uT * 0.5)).x;
    float sp = pow(nh, 900.0) * 60.0 + pow(nh, 300.0) * 0.6;
    sp *= smoothstep(0.46, 0.74, tw) * 1.7 + 0.05;
    col += uSunCol * sp * (1.0 - malo * 0.6);
    // estelas verticales bajo cada hoguera
    vec2 cam2 = cameraPosition.xz;
    for (int i = 0; i < ${NFUEGO}; i++) {
      vec4 L = uFuego[i];
      if (L.w > 0.01) {
        vec2 dir = normalize(cam2 - L.xz + vec2(0.0001)); vec2 rel = P.xz - L.xz;
        float al = dot(rel, dir); float la = rel.x * dir.y - rel.y * dir.x;
        la += sin(al * 1.7 - uT * 2.0 + float(i)) * 0.2 + (nd(vec2(al * 0.6, uT * 0.8 + float(i))).x - 0.5) * 0.5;
        float w = 0.35 + 0.0045 * max(al, 0.0);
        float s = exp(-la * la / (w * w)) * smoothstep(-0.8, 1.0, al) * exp(-max(al, 0.0) / max(L.y, 3.0));
        col += uFuegoCol * s * L.w * 1.5;
      }
    }
    col = mix(col, col * vec3(0.22, 0.34, 0.55) * 0.7, malo * 0.97);          // brazos malos: más oscuros y fríos, también de lejos
    // bruma: el agua lejana se funde con el cielo (la misma función)
    float fg = 1.0 - exp(-pow(dist * 0.0021, 2.0));
    col = mix(col, mix(skyBase(normalize(vec3(-V.x, 0.9 / max(dist, 5.0), -V.z))), vec3(0.05, 0.08, 0.13), malo * 0.92), fg);
    float alfa = 1.0 - smoothstep(-1.7, 0.4, sd);          // orilla sin costura: la transparencia sigue la profundidad
    gl_FragColor = vec4(enc(tm(col)), alfa);
  }`,
});
const agua = new THREE.Mesh(new THREE.PlaneGeometry(CJ.w, CJ.h, 1, 1), aguaMat);
agua.rotation.x = -Math.PI / 2; agua.position.set(0, 0, CJ.z0 + CJ.h / 2); agua.renderOrder = 1; agua.frustumCulled = false;
scene.add(agua);

/* ---------- constructor de mallas fusionadas (una llamada de dibujo por malla) ---------- */
const CC = {};
const cc = (hex, v) => { const k = hex; if (!CC[k]) CC[k] = new THREE.Color(hex); _c.copy(CC[k]); if (v) _c.multiplyScalar(v); return _c; };
class Malla {
  constructor() { this.p = []; this.c = []; this.o = [0, 0, 0]; this.ry = 0; }
  en(x, y, z, ry) { this.o = [x, y, z]; this.ry = ry || 0; return this; }
  V(x, y, z) { const c = Math.cos(this.ry), s = Math.sin(this.ry); return [this.o[0] + x * c + z * s, this.o[1] + y, this.o[2] - x * s + z * c]; }
  tri(a, b, c, k) { for (const v of [a, b, c]) { this.p.push(v[0], v[1], v[2]); this.c.push(k.r, k.g, k.b); } }
  quad(a, b, c, d, k) { this.tri(a, b, c, k); this.tri(a, c, d, k); }
  /* caja con base centrada en (x,y,z); incl > 0 la inclina hacia delante (-z local) */
  caja(x, y, z, w, h, d, hex, v, incl) {
    const k = cc(hex, v ? v * (0.92 + 0.16 * rnd()) : 0).clone(), s = Math.sin(incl || 0), co = Math.cos(incl || 0), q = [];
    for (const dy of [0, h]) for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) q.push(this.V(x + dx * w / 2, y + dy * co, z + dz * d / 2 - dy * s));
    this.quad(q[4], q[5], q[6], q[7], k.clone().multiplyScalar(1.05));
    this.quad(q[0], q[1], q[5], q[4], k); this.quad(q[1], q[2], q[6], q[5], k.clone().multiplyScalar(0.9));
    this.quad(q[2], q[3], q[7], q[6], k.clone().multiplyScalar(0.96)); this.quad(q[3], q[0], q[4], q[7], k.clone().multiplyScalar(0.86));
  }
  /* tejado a dos aguas, cumbrera a lo largo de x local */
  techo(x, y, z, w, d, h, hex, vuelo) {
    const v = vuelo == null ? 0.4 : vuelo, k = cc(hex, 0.9 + 0.2 * rnd()).clone(), W = w / 2 + v, D = d / 2 + v;
    const a = this.V(x - W, y, z - D), b = this.V(x + W, y, z - D), c = this.V(x + W, y, z + D), e = this.V(x - W, y, z + D), r1 = this.V(x - W + 0.2, y + h, z), r2 = this.V(x + W - 0.2, y + h, z);
    this.quad(a, b, r2, r1, k); this.quad(c, e, r1, r2, k.clone().multiplyScalar(1.12));
    this.tri(a, e, r1, k.clone().multiplyScalar(0.8)); this.tri(b, r2, c, k.clone().multiplyScalar(0.8));
  }
  piramide(x, y, z, w, d, h, hex) {
    const k = cc(hex, 0.9 + 0.2 * rnd()).clone(), W = w / 2, D = d / 2, t = this.V(x, y + h, z);
    const a = this.V(x - W, y, z - D), b = this.V(x + W, y, z - D), c = this.V(x + W, y, z + D), e = this.V(x - W, y, z + D);
    this.tri(a, b, t, k); this.tri(b, c, t, k.clone().multiplyScalar(0.88)); this.tri(c, e, t, k.clone().multiplyScalar(1.1)); this.tri(e, a, t, k.clone().multiplyScalar(0.8));
  }
  cil(x, y, z, r, h, seg, hex, r2, v) {
    const k = cc(hex, v || 1).clone(); r2 = r2 == null ? r : r2;
    for (let i = 0; i < seg; i++) {
      const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2, s = 0.85 + 0.3 * Math.cos((a0 + a1) / 2 - 0.8);
      const p0 = this.V(x + Math.cos(a0) * r, y, z + Math.sin(a0) * r), p1 = this.V(x + Math.cos(a1) * r, y, z + Math.sin(a1) * r);
      const q0 = this.V(x + Math.cos(a0) * r2, y + h, z + Math.sin(a0) * r2), q1 = this.V(x + Math.cos(a1) * r2, y + h, z + Math.sin(a1) * r2);
      this.quad(p0, p1, q1, q0, k.clone().multiplyScalar(s));
      if (r2 > 0) this.tri(this.V(x, y + h, z), q0, q1, k.clone().multiplyScalar(1.05));
    }
  }
  /* cuerda / viga fina entre dos puntos del mundo (ya en coordenadas absolutas) */
  viga(a, b, g, hex) {
    const k = cc(hex).clone(), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1;
    let px = -dz / l, pz = dx / l; const pl = Math.hypot(px, pz) || 1; px = px / pl * g; pz = pz / pl * g;
    const A = [[a[0] + px, a[1], a[2] + pz], [a[0] - px, a[1], a[2] - pz], [a[0], a[1] + g, a[2]], [a[0], a[1] - g, a[2]]];
    const B = A.map((p) => [p[0] + dx, p[1] + dy, p[2] + dz]);
    this.quad(A[0], A[2], B[2], B[0], k); this.quad(A[2], A[1], B[1], B[2], k); this.quad(A[1], A[3], B[3], B[1], k.clone().multiplyScalar(0.8)); this.quad(A[3], A[0], B[0], B[3], k.clone().multiplyScalar(0.8));
  }
  /* casco de barca con proa en cuña (proa hacia -z local) */
  casco(x, y, z, L, B, H, exterior, interior) {
    const kE = cc(exterior).clone(), kI = cc(interior).clone();
    const top = [[0, -L / 2, H + 0.7], [B / 2, -L / 2 + L * 0.28, H], [B / 2, L * 0.4, H], [B / 2 * 0.8, L / 2, H + 0.15], [-B / 2 * 0.8, L / 2, H + 0.15], [-B / 2, L * 0.4, H], [-B / 2, -L / 2 + L * 0.28, H]];
    const bot = top.map(([px, pz]) => [px * 0.6, pz * 0.9, 0.1]);
    const T = top.map(([px, pz, py]) => this.V(x + px, y + py, z + pz)), Bo = bot.map(([px, pz, py]) => this.V(x + px, y + py, z + pz));
    for (let i = 0; i < 7; i++) { const j = (i + 1) % 7; this.quad(T[i], T[j], Bo[j], Bo[i], kE.clone().multiplyScalar(0.75 + 0.5 * (i % 2 ? 1 : 0.7))); }
    const fl = Bo.map((p) => [p[0], p[1] + H * 0.55, p[2]]); for (let i = 1; i < 6; i++) this.tri(fl[0], fl[i], fl[i + 1], kI);
  }
  geometria() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeVertexNormals(); g.computeBoundingSphere(); return g;
  }
}
const M = new Malla();                                  // sólido de todo el mundo
const VEN = new Malla();                                // ventanas encendidas (sin luz)
const luces = [];                                       // brillos: {tipo,x,y,z,tw,th,col,fase}
const luz = (tipo, x, y, z, tw, th, rgb) => luces.push({ tipo, x, y, z, tw, th, rgb, fase: rnd() * 50 });
const FUEGO = [1, 0.5, 0.16];

/* ---------- hogueras de los sirgadores ---------- */
function hoguera(x, z, tam) {
  const y = altura(x, z);
  M.en(x, y - 0.1, z);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; M.caja(Math.cos(a) * 0.75, 0, Math.sin(a) * 0.75, 0.5, 0.35, 0.5, '#4d4640', 1); }
  M.caja(0, 0.1, 0, 1.2, 0.3, 0.2, '#3c2616', 1); M.caja(0, 0.15, 0, 0.2, 0.3, 1.2, '#3c2616', 1);
  luz(1, x, y + 0.25, z, 1.5 * tam, 3.2 * tam, [1, 0.78, 0.35]);
  luz(0, x, y + 1.6, z, 26 * tam, 18 * tam, FUEGO);
}
for (const f of R.fuegos) hoguera(f.x, f.z, 1);

/* ---------- barcazas (naves caudicariae) y sirgadores ---------- */
function barcaza(b) {
  const y = 0.02;
  M.en(b.x, y, b.z, -b.rumbo);
  M.casco(0, 0, 0, 15, 3.8, 1.25, '#2e2016', '#6b4c30');
  M.caja(0, 0.7, 1.5, 2.6, 0.9, 6, '#7a5c3a', 1);                          // carga: fardos y sacos
  M.caja(0.4, 1.4, -1.5, 1.6, 0.8, 2.2, '#a2744a', 1);
  M.cil(0, 1.2, -3.6, 0.12, 6, 5, '#4a3622', 0.1); M.caja(0, 6.4, -3.6, 4.6, 0.12, 0.12, '#4a3622', 1);   // mástil y verga (vela cuadrada recogida)
  M.caja(0, 5.7, -3.6, 4.0, 0.7, 0.3, '#b9a67c', 1);
  luz(0, b.x, 2.2, b.z, 6, 5, [0.9, 0.5, 0.2]);
  // la sirga: del mástil a los hombres, clara y tensa, apuntando río arriba
  const mx = b.x + Math.sin(b.rumbo) * 3.6, mz = b.z - Math.cos(b.rumbo) * 3.6;
  let prev = [mx, 6.6, mz];
  for (const h of b.hombres) { const pt = [h.x, altura(h.x, h.z) + 2.0, h.z]; M.viga(prev, pt, 0.11, '#ead8a0'); prev = pt; }
  for (const h of b.hombres) hombre(h);
}
function hombre(h) {
  const y = altura(h.x, h.z), S = 2.2;
  const tunica = ['#7a4a35', '#5d3a2c', '#6e4a30', '#4f3626'][(rnd() * 4) | 0];       // siluetas oscuras contra el agua brillante
  M.en(h.x, y, h.z, -h.rumbo);
  M.caja(-0.13 * S, 0, 0.18 * S, 0.2 * S, 0.8 * S, 0.22 * S, '#2f241c', 1, 0.3); M.caja(0.13 * S, 0, -0.1 * S, 0.2 * S, 0.8 * S, 0.22 * S, '#2f241c', 1, -0.25);
  M.caja(0, 0.72 * S, 0, 0.5 * S, 0.72 * S, 0.3 * S, tunica, 1, 0.5);
  M.caja(0, 1.36 * S, -0.34 * S, 0.28 * S, 0.3 * S, 0.28 * S, '#6b4c36', 1);
  M.caja(0, 1.2 * S, -0.7 * S, 0.12 * S, 0.12 * S, 0.7 * S, '#6b4c36', 1);
}
for (const b of R.barcazas) barcaza(b);

/* ---------- Ostia: castrum de toba, embarcadero y salinas ---------- */
(function ostia() {
  const cx = SITIOS.castrum.x, cz = SITIOS.castrum.z, y0 = 1.0, ry = 0.08;
  M.en(cx, y0, cz, ry);
  const TW = 60, TD = 40, H = 4.6, G = 2.6;
  M.caja(0, 0, -TD / 2, TW, H, G, '#9b8d6a', 1); M.caja(0, 0, TD / 2, TW, H, G, '#9b8d6a', 1);
  M.caja(TW / 2, 0, 0, G, H, TD, '#948565', 1);
  M.caja(-TW / 2, 0, -TD / 4 - 5, G, H, TD / 2 - 10, '#9b8d6a', 1); M.caja(-TW / 2, 0, TD / 4 + 5, G, H, TD / 2 - 10, '#9b8d6a', 1);   // puerta hacia el río
  M.caja(-TW / 2, H - 0.5, 0, G + 0.6, 0.9, 10.5, '#5b4328', 1);
  for (let i = 0; i < 16; i++) {
    const hx = -TW / 2 + 9 + (i % 4) * 13 + rr(-1.5, 1.5), hz = -TD / 2 + 7.5 + ((i / 4) | 0) * 8.2 + rr(-1, 1), w = rr(6, 8), d = rr(4.5, 6), h = rr(3, 4.4);
    M.caja(hx, 0, hz, w, h, d, ['#b39c76', '#a98e68', '#bfa882'][i % 3], 1);
    M.techo(hx, h, hz, w, d, 1.5, ['#9a5c3c', '#a8693f', '#8e5538'][i % 3], 0.5);
    if (rnd() < 0.7) VEN.caja(hx + rr(-2, 2), 1.2, hz + d / 2 + 0.03, 0.8, 1.0, 0.05, '#ffb55a', 1);
  }
  M.caja(-5, 0, 0, 3.2, 7.5, 3.2, '#9b8d6a', 1); M.techo(-5, 7.5, 0, 3.2, 3.2, 1.3, '#9a5c3c', 0.5);
  hoguera(cx - 34, cz + 6, 1.0); hoguera(cx - 34, cz - 6, 0.8);
  luz(0, cx, 6, cz, 70, 30, [0.9, 0.45, 0.16]);
  // embarcadero de madera y barcas de pesca
  const px = 6, pz = cz + 4;
  M.en(0, 0, 0, 0);
  M.caja(px + 5, 0.7, pz, 11, 0.22, 3.4, '#6a5034', 1);
  for (let i = 0; i < 4; i++) for (const dz of [-1.5, 1.5]) M.cil(px + i * 3.3, -1.8, pz + dz, 0.2, 2.9, 5, '#44301e', 0.2);
  for (const [bx, bz] of [[px + 1, pz + 6.5], [px + 2, pz - 6.5]]) { M.en(0, 0, 0, 0); M.casco(bx, 0.1, bz, 6.5, 1.9, 0.7, '#2d2a28', '#73543a'); }
  hoguera(px + 11, pz + 3.2, 0.7);
  // salinas: estanques planos con montones de sal a ambos lados del canal
  const sal = R.canales.find((c) => c.id === 'salinas');
  for (let i = 10; i < sal.pts.length - 12; i += 5) {
    const p = sal.pts[i], q = sal.pts[i + 1], ang = Math.atan2(q.x - p.x, -(q.z - p.z)), nx = Math.cos(ang), nz = Math.sin(ang);
    for (const lado of [-1, 1]) {
      const off = p.hw + 6 + 8, x = p.x + nx * lado * off, z = p.z + nz * lado * off;
      if (R.consulta(x, z).sd < 8) continue;
      const y = altura(x, z) + 0.12; M.en(x, y, z, -ang);
      M.caja(0, 0, 0, 16, 0.12, 9, rnd() < 0.5 ? '#74645a' : '#6e5f54', 1);
      M.caja(0, 0, -4.7, 16.8, 0.45, 0.6, '#7d6a4b', 1); M.caja(0, 0, 4.7, 16.8, 0.45, 0.6, '#7d6a4b', 1);
      for (let k = 0; k < 2; k++) M.piramide(-5.8 * lado + rr(-1, 1), 0.05, rr(-3, 3), rr(3.6, 5), rr(3.6, 5), rr(2.6, 3.8), '#e2d6bb');
    }
  }
}());

/* ---------- Roma: Pons Sublicius, isla, Foro Boario, muralla, colinas ---------- */
function columna(x, y, z, h, r) { M.cil(x, y, z, r, h, 8, '#c6ab7c', r * 0.88, 1); M.caja(x, y + h, z, r * 2.9, 0.4, r * 2.9, '#a98c62', 1); }
function temploPequeno(x, y, z, ry, W, D, hc) {
  M.en(x, y, z, ry);
  M.caja(0, 0, 0, W + 1.5, 1.2, D + 1.5, '#8f7f5e', 1);
  M.caja(0, 1.2, -D * 0.2, W * 0.8, hc, D * 0.55, '#c9b088', 1);
  for (let i = 0; i < 4; i++) columna(-W * 0.35 + i * W * 0.23, 1.2, D * 0.32, hc, 0.38);
  M.caja(0, 1.2 + hc, 0, W + 0.8, 0.5, D + 0.8, '#a98a5c', 1);
  M.en(x, y, z, ry + Math.PI / 2); M.techo(0, 1.7 + hc, 0, D + 1.2, W + 2.4, 1.5, '#9a5a3a', 0.8);
}
(function roma() {
  // Pons Sublicius: puente de madera sin hierro sobre pilotes
  const bz = -1410;
  M.en(0, 0, 0, 0);
  M.caja(0, 4.2, bz, 72, 0.6, 5.6, '#6c5336', 1); M.caja(0, 4.9, bz - 2.7, 72, 0.14, 0.3, '#4a3622', 1); M.caja(0, 4.9, bz + 2.7, 72, 0.14, 0.3, '#4a3622', 1);
  for (let x = -32; x <= 32; x += 8) {
    for (const dz of [-1.9, 1.9]) M.cil(x, -2.0, bz + dz, 0.5, 7.0, 6, '#45311f', 0.42);
    M.caja(x, 3.8, bz, 0.5, 0.5, 5.2, '#5a4128', 1);
    M.viga([x - 4, 0.6, bz - 2.1], [x, 3.9, bz - 2.1], 0.14, '#4d3820'); M.viga([x + 4, 0.6, bz - 2.1], [x, 3.9, bz - 2.1], 0.14, '#4d3820');
  }
  for (let x = -34; x <= 34; x += 4) M.caja(x, 4.8, bz - 2.7, 0.22, 1.1, 0.22, '#4a3622', 1);
  // Foro Boario y muelle (Portus Tiberinus)
  const fx = SITIOS.foro.x, fz = SITIOS.foro.z, fy = altura(fx, fz);
  M.en(0, 0, 0, 0);
  M.caja(12, 0.55, -1386, 13, 0.3, 28, '#6a5034', 1);
  for (let i = 0; i < 7; i++) for (const dx of [-5.5, 5.5]) M.cil(12 + dx, -1.8, -1398 + i * 4.2, 0.22, 2.8, 5, '#44301e', 0.2);
  for (let i = 0; i < 9; i++) M.cil(8 + rr(0, 8), 0.85, -1396 + rr(0, 20), 0.3, 0.9, 6, '#a4623c', 0.2, 1);                    // ánforas
  M.caja(fx, fy - 0.2, fz, 90, 0.5, 40, '#85775a', 1);                                                                       // empedrado de toba
  M.caja(48, fy + 0.2, -1370, 3.2, 1.6, 2.2, '#8a7c5e', 1);                                                                  // Ara Máxima, altar al aire libre
  temploPequeno(78, fy + 0.2, -1394, -0.1, 9, 12, 4.4);                                                                       // templo de Portuno
  hoguera(22, -1372, 1.1); hoguera(23, -1400, 1.1); hoguera(60, -1372, 1.0);
  // Isla Tiberina con su templo de Esculapio (pequeño)
  const ix = SITIOS.isla.x, iz = SITIOS.isla.z;
  temploPequeno(ix, altura(ix, iz) + 0.2, iz - 2, 0, 8, 11, 4.0);
  hoguera(ix + 5, iz + 22, 0.9);
  // muralla de toba con torres y la puerta Trigémina
  const wy = (x, z) => altura(x, z);
  const tramos = [[26, -1428, 70, -1440], [70, -1440, 150, -1462], [150, -1462, 215, -1470], [215, -1470, 290, -1440], [150, -1250, 150, -1330], [150, -1330, 195, -1395]];
  for (const [x0, z0, x1, z1] of tramos) {
    const L = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(x1 - x0, -(z1 - z0)), n = Math.ceil(L / 8);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = lerp(x0, x1, t), z = lerp(z0, z1, t);
      if (Math.abs(x - 112) < 6 && z < -1450 && z > -1470) continue;                // puerta
      M.en(x, wy(x, z) - 0.8, z, -ang); M.caja(0, 0, 0, 3.0, 8.6, L / n + 0.5, '#9a8a66', 1);
    }
    for (const [tx, tz] of [[x0, z0], [x1, z1]]) {
      const y = wy(tx, tz) - 0.8; M.en(tx, y, tz, 0); M.caja(0, 0, 0, 6.5, 12.5, 6.5, '#a39370', 1); M.techo(0, 12.5, 0, 6.5, 6.5, 2, '#9a5a3a', 0.8);
      if (rnd() < 0.8) { VEN.caja(tx, y + 8.5, tz + 3.3, 0.9, 1.2, 0.05, '#ffb050', 1); luz(0, tx, y + 9.5, tz + 4, 7, 5, [1, 0.55, 0.2]); }
    }
  }
  M.en(112, wy(112, -1458) - 0.8, -1458, 0); M.caja(-5.2, 0, 0, 3.2, 9, 3.4, '#9a8a66', 1); M.caja(5.2, 0, 0, 3.2, 9, 3.4, '#9a8a66', 1); M.caja(0, 7.0, 0, 13, 1.6, 3.4, '#6a4c2c', 1);
  luz(0, 112, wy(112, -1458) + 6, -1452, 14, 9, [1, 0.55, 0.2]);
  // Capitolio: el templo de Júpiter, ancho, de terracota y con cuadriga
  const cx = SITIOS.capitolio.x, cz = SITIOS.capitolio.z, cy = 36.5;
  M.en(cx, cy, cz, 0.12);
  M.caja(0, -6, 0, 46, 6.2, 44, '#7d6c4c', 1);
  const K = 1.2, W = 33, D = 30;
  M.caja(0, 0, 0, W + 4, 1.2, D + 4, '#8a7a5a', 1); M.caja(0, 1.2, 0, W + 2, 1.2, D + 2, '#8f7f5e', 1);
  const yb = 2.4, ch = 6.6;
  M.caja(0, yb, -D * 0.2, W * 0.85, ch, D * 0.5, '#d4be94', 1);
  for (let i = 0; i < 6; i++) for (const zz of [D * 0.34, D * 0.14]) columna(-W * 0.4 + i * W * 0.16, yb, zz, ch, 0.8);
  for (const xx of [-W * 0.4, W * 0.4]) columna(xx, yb, -D * 0.08, ch, 0.8);
  M.caja(0, yb + ch, 0, W + 1.4, 1.2, D + 1.4, '#b08a58', 1);
  M.en(cx, cy, cz, 0.12 + Math.PI / 2); M.techo(0, yb + ch + 1.2, 0, D + 3, W + 4, 3.4, '#9a5a3a', 3.4); M.en(cx, cy, cz, 0.12);
  for (let i = -8; i <= 8; i++) M.caja(i * 2, yb + ch + 0.4, D / 2 + 1.7, 0.7, 0.7, 0.3, '#a8693f', 1);                // antefijas de terracota
  M.caja(0, yb + ch + 4.6, 0, 3.2, 1.3, 1.6, '#a8693f', 1); for (const dx of [-1.4, -0.5, 0.5, 1.4]) M.caja(dx, yb + ch + 5.8, 0.5, 0.5, 1.6, 0.8, '#a8693f', 1);   // cuadriga
  luz(0, cx, cy + 12, cz + 6, 60, 24, [1, 0.62, 0.28]);
  // casas con tejados de terracota en las colinas
  const zonas = [[SITIOS.aventino.x, SITIOS.aventino.z, 75, 110, 70], [SITIOS.palatino.x, SITIOS.palatino.z, 70, 70, 50], [SITIOS.capitolio.x, SITIOS.capitolio.z, 90, 66, 60], [SITIOS.janiculo.x, SITIOS.janiculo.z, 100, 90, 85], [-60, -1440, 80, 60, 30], [-30, -1480, 70, 70, 20]];
  for (const [zx, zz, rx, rz, n] of zonas) for (let i = 0; i < n; i++) {
    const x = zx + rr(-rx, rx), z = zz + rr(-rz, rz);
    if (R.consulta(x, z).sd < 6 || (Math.hypot(x - cx, z - cz) < 34) || (x > 10 && x < 100 && z > -1420 && z < -1350) || (z > -1425 && z < -1405 && Math.abs(x) < 40)) continue;
    const w = rr(4.5, 7), d = rr(4, 6), h = rr(3, 5.2), y = altura(x, z) - 0.5, ang = rr(-0.5, 0.5);
    M.en(x, y, z, ang); M.caja(0, 0, 0, w, h, d, ['#b59a74', '#a98d68', '#bfa77f', '#a38660'][(rnd() * 4) | 0], 1);
    M.techo(0, h, 0, w, d, rr(1.2, 2.0), ['#9a5c3c', '#a8693f', '#8e5538'][(rnd() * 3) | 0], 0.4);
    if (rnd() < 0.75) { VEN.en(x, y, z, ang); VEN.caja(rr(-1, 1), h * 0.35, d / 2 + 0.04, 0.7, 0.9, 0.05, rnd() < 0.5 ? '#ffb552' : '#ffa23e', 1); }
    if (rnd() < 0.16) luz(0, x, y + h + 1.5, z, 5.5, 4.5, [1, 0.58, 0.22]);
  }
  luz(0, 40, 36, -1560, 560, 120, [1, 0.5, 0.18]);                           // la ciudad entera, un resplandor cálido tras las colinas
}());

/* ---------- cañas (cauce encajado), sauces y álamos ---------- */
(function vegetacion() {
  // mata de cañas: 7 hojas finas
  const g = new THREE.BufferGeometry(), p = [], c = [];
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * 6.283 + rnd(), r = rr(0.08, 0.5), h = rr(1.7, 2.7), lean = rr(0.15, 0.55), ax = Math.cos(a), az = Math.sin(a), w = 0.07;
    const bx = ax * r, bz = az * r, tx = bx + ax * lean, tz = bz + az * lean, px = -az * w, pz = ax * w;
    p.push(bx - px, 0, bz - pz, bx + px, 0, bz + pz, tx, h, tz);
    const base = cc('#6b6a30'), tip = cc('#c9b66a');
    c.push(base.r, base.g, base.b, base.r, base.g, base.b, tip.r, tip.g, tip.b);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals();
  const canas = [];
  const poner = (x, z, esc, malo) => { const sd = R.consulta(x, z).sd; if (sd < -4.8) return; canas.push([x, z, esc, malo]); };
  for (const ch of R.canales) {
    for (let i = 0; i < ch.pts.length - 1; i += 1) {
      const a = ch.pts[i], b = ch.pts[i + 1];
      if (a.z > 20) continue;
      const ang = Math.atan2(b.x - a.x, -(b.z - a.z)), nx = Math.cos(ang), nz = Math.sin(ang);
      if (i % 2) continue;
      for (const lado of [-1, 1]) for (let k = 0; k < 2; k++) {
        const off = a.hw + rr(-1.4, 2.4), along = rr(0, 6);
        poner(a.x + nx * lado * off + Math.sin(ang) * along, a.z + nz * lado * off - Math.cos(ang) * along, rr(0.8, 1.5) * (k ? 1.0 : 1.25), !ch.bueno);
      }
    }
    if (!ch.bueno || ch.id === 'cola') {          // el final del brazo muerto se cierra con una pared de cañas
      const e = ch.pts[ch.pts.length - 1];
      for (let k = 0; k < 90; k++) { const a = rnd() * 6.283, r = rnd() * (e.hw + 7); const x = e.x + Math.cos(a) * r, z = e.z + Math.sin(a) * r - 4; if (R.consulta(x, z).sd > -9 || r < 4) canas.push([x, z, rr(1.0, 1.8), !ch.bueno]); }
    }
  }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), matCanas = lambert({ sway: true }), matArb = lambert();
  const zonas = (lst) => { const mp = new Map(); for (const c of lst) { const k = Math.floor((c[1] - CJ.z0) / 330); if (!mp.has(k)) mp.set(k, []); mp.get(k).push(c); } return [...mp.values()]; };
  for (const lst of zonas(canas)) {
    const imC = new THREE.InstancedMesh(g, matCanas, lst.length);
    lst.forEach(([x, z, s2, malo], i) => {
      e3.set(rr(-0.08, 0.08), rnd() * 6.28, rr(-0.08, 0.08)); q.setFromEuler(e3);
      m4.compose(new THREE.Vector3(x, Math.max(altura(x, z), -0.2) - 0.1, z), q, new THREE.Vector3(s2, s2 * rr(0.8, 1.2), s2));
      imC.setMatrixAt(i, m4); imC.setColorAt(i, _c.setRGB(1, 1, 1).lerp(new THREE.Color(0.45, 0.7, 0.85), malo ? 0.7 : 0).multiplyScalar(rr(0.8, 1.15)));
    });
    imC.computeBoundingSphere(); scene.add(imC); porDistancia.push({ obj: imC, cx: imC.boundingSphere.center.x, cz: imC.boundingSphere.center.z, r: imC.boundingSphere.radius, max: 700 });
  }
  // sauces y álamos
  const sauce = new Malla();
  sauce.cil(0, 0, 0, 0.32, 2.4, 5, '#4d3b2a', 0.4, 1);
  for (const [dx, dy, dz, r] of [[0, 3.3, 0, 1.9], [1.3, 2.7, 0.4, 1.4], [-1.2, 2.5, -0.5, 1.5], [0.2, 1.9, 1.3, 1.1]]) {
    const hi = cc('#7d8a3c', 0.85 + 0.3 * rnd()).clone(), lo = cc('#4f6128', 0.9).clone();
    for (let i = 0; i < 6; i++) {
      const a0 = i / 6 * 6.283 + 0.3, a1 = (i + 1) / 6 * 6.283 + 0.3, j0 = 0.8 + 0.4 * rnd(), j1 = 0.8 + 0.4 * rnd();
      sauce.tri([dx, dy + r * 0.7, dz], [dx + Math.cos(a0) * r * j0, dy, dz + Math.sin(a0) * r * j0], [dx + Math.cos(a1) * r * j1, dy, dz + Math.sin(a1) * r * j1], hi);
      sauce.tri([dx, dy - r * 1.35, dz], [dx + Math.cos(a1) * r * j1, dy, dz + Math.sin(a1) * r * j1], [dx + Math.cos(a0) * r * j0, dy, dz + Math.sin(a0) * r * j0], lo);
    }
  }
  const alamo = new Malla();
  alamo.cil(0, 0, 0, 0.3, 2.2, 5, '#6d6048', 0.25, 1); alamo.cil(0, 2, 0, 1.5, 9.5, 6, '#4f6a2c', 0.15, 1);
  const arboles = [];
  const evitar = [[SITIOS.castrum.x, SITIOS.castrum.z, 60], [SITIOS.pans.x, SITIOS.pans.z, 70], [SITIOS.foro.x, SITIOS.foro.z, 80], [20, -1386, 30], [0, -1410, 50]];
  let intentos = 0;
  while (arboles.length < 300 && intentos++ < 6000) {
    const x = rr(-330, 330), z = rr(-1480, -30);
    const q2 = R.leerCampo(campo, x, z);
    if (q2.sd < 4.5 || q2.sd > 60 || evitar.some(([ex, ez, er]) => Math.hypot(x - ex, z - ez) < er)) continue;
    if (z < -1360 && rnd() < 0.8) continue;
    if (rnd() < ss(18, 60, q2.sd) * 0.8) continue;
    arboles.push([x, z, rnd() < 0.62 ? 0 : 1, q2.malo]);
  }
  for (const [kind, malla] of [[0, sauce], [1, alamo]]) {
    const geo = malla.geometria();
    for (const lst of zonas(arboles.filter((a2) => a2[2] === kind).map(([x, z, k2, malo]) => [x, z, malo]))) {
      const im = new THREE.InstancedMesh(geo, matArb, lst.length);
      lst.forEach(([x, z, malo], i) => {
        const s2 = (kind ? rr(0.8, 1.3) : rr(0.7, 1.25)); e3.set(0, rnd() * 6.28, 0); q.setFromEuler(e3);
        m4.compose(new THREE.Vector3(x, altura(x, z) - 0.2, z), q, new THREE.Vector3(s2, s2 * rr(0.85, 1.2), s2));
        im.setMatrixAt(i, m4); im.setColorAt(i, _c.setRGB(1, 1, 1).lerp(new THREE.Color(0.55, 0.78, 0.85), malo * 0.7).multiplyScalar(rr(0.75, 1.1)));
      });
      im.computeBoundingSphere(); scene.add(im); porDistancia.push({ obj: im, cx: im.boundingSphere.center.x, cz: im.boundingSphere.center.z, r: im.boundingSphere.radius, max: 950 });
    }
  }
}());

/* ---------- mallas fusionadas del mundo ---------- */
const mundo = new THREE.Mesh(M.geometria(), lambert()); mundo.frustumCulled = false; scene.add(mundo);
const ventanas = new THREE.Mesh(VEN.geometria(), conBruma(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }))); ventanas.frustumCulled = false; scene.add(ventanas);

/* ---------- brillos y llamas (una sola llamada) ---------- */
const brillos = (function () {
  const n = luces.length, base = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry();
  g.index = base.index; g.setAttribute('position', base.getAttribute('position')); g.instanceCount = n;
  const pos = new Float32Array(n * 3), tam = new Float32Array(n * 2), cl = new Float32Array(n * 3), tp = new Float32Array(n * 2);
  luces.forEach((l, i) => { pos.set([l.x, l.y, l.z], i * 3); tam.set([l.tw, l.th], i * 2); cl.set(l.rgb, i * 3); tp.set([l.tipo, l.fase], i * 2); });
  g.setAttribute('aPos', new THREE.InstancedBufferAttribute(pos, 3)); g.setAttribute('aTam', new THREE.InstancedBufferAttribute(tam, 2));
  g.setAttribute('aCol', new THREE.InstancedBufferAttribute(cl, 3)); g.setAttribute('aTipo', new THREE.InstancedBufferAttribute(tp, 2));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT },
    vertexShader: `attribute vec3 aPos; attribute vec2 aTam; attribute vec3 aCol; attribute vec2 aTipo; uniform float uT;
      varying vec2 vUv; varying vec3 vCol; varying float vTipo; varying float vFl; varying float vF; varying float vF2;
      void main(){
        float fl = 0.86 + 0.14 * sin(uT * 9.0 + aTipo.y * 7.0) * sin(uT * 5.3 + aTipo.y * 3.0) + 0.05 * sin(uT * 23.0 + aTipo.y);
        vec4 mv = viewMatrix * vec4(aPos, 1.0);
        float dd = length(mv.xyz); float kk = aTipo.x > 0.5 ? 1.0 : clamp(dd / 80.0, 0.22, 1.0);
        vF2 = aTipo.x > 0.5 ? 1.0 : smoothstep(6.0, 45.0, dd);
        vec2 sz = aTam * kk * (aTipo.x > 0.5 ? (0.92 + 0.16 * fl) : (0.96 + 0.04 * fl));
        vec2 q = position.xy; if (aTipo.x > 0.5) q.y += 0.5;
        mv.xy += q * sz; vUv = position.xy * 2.0; vCol = aCol; vTipo = aTipo.x; vFl = fl; vF = aTipo.y;
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: GLSL_CIELO + `varying vec2 vUv; varying vec3 vCol; varying float vTipo; varying float vFl; varying float vF; varying float vF2; uniform float uT;
      void main(){
        if (vTipo < 0.5) { float r = length(vUv); float a = pow(max(1.0 - r, 0.0), 2.4) * 0.95 * vFl * vF2; gl_FragColor = vec4(enc(tm(vCol * a)), a); }
        else { float y = (vUv.y + 1.0) * 0.5; float w = pow(max(1.0 - y, 0.0), 0.8) * 0.8 * (0.75 + 0.25 * sin(y * 9.0 - uT * 14.0 + vF));
          float m = smoothstep(w, w - 0.3, abs(vUv.x + 0.0)) * smoothstep(1.0, 0.7, y);
          vec3 c = mix(vec3(1.0, 0.3, 0.06), vCol, smoothstep(0.7, 0.0, y)) * 1.3; gl_FragColor = vec4(enc(tm(c)), m); }
      }`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 3; scene.add(mesh); return mesh;
}());

/* ---------- la barca del jugador: casco en cuña oscura, remero y remos ---------- */
const barcaGrupo = new THREE.Group(); barcaGrupo.scale.setScalar(0.62); scene.add(barcaGrupo);
const remos = [];
(function () {
  const H = new Malla();
  H.casco(0, 0, 0, 6.2, 1.75, 0.62, '#1a110c', '#5b4028');
  H.caja(0, 0.3, 1.0, 0.46, 0.55, 0.3, '#6e3b2a', 1, 0.0); H.caja(0, 0.85, 0.95, 0.3, 0.3, 0.3, '#c19a73', 1);       // el remero, de espaldas a la proa
  H.caja(0, 0.5, -1.0, 1.5, 0.06, 0.25, '#3a2918', 1); H.caja(0, 0.5, 0.4, 1.5, 0.06, 0.25, '#3a2918', 1);          // bancadas
  const casco = new THREE.Mesh(H.geometria(), lambert()); barcaGrupo.add(casco);
  const matR = lambert();
  for (const lado of [-1, 1]) {
    const o = new Malla(); o.caja(0, 0, 0, 0.09, 0.09, 2.6, '#6b4c2e', 1); o.caja(0, 0, 1.2, 0.07, 0.05, 0.7, '#4a3622', 1);
    const mesh = new THREE.Mesh(o.geometria(), matR), piv = new THREE.Group(); mesh.position.z = 0.9; piv.add(mesh);
    piv.position.set(lado * 0.95, 0.65, 0.3); barcaGrupo.add(piv); remos.push({ piv, lado });
  }
}());

/* ---------- aves (siluetas que giran sobre el valle) ---------- */
const aves = [];
(function () {
  for (const [cx, cz, cy, r] of [[-30, -330, 26, 40], [40, -870, 34, 55], [30, -1180, 30, 45], [100, -1330, 44, 50]]) {
    const A = new Malla();
    for (let i = 0; i < 5; i++) { const x = rr(-1, 1) * r, z = rr(-1, 1) * r * 0.5, y = rr(-4, 4), k = cc('#2a1d26'); A.tri([x - 0.9, y + 0.25, z], [x, y, z + 0.1], [x - 0.15, y + 0.05, z - 0.5], k); A.tri([x + 0.9, y + 0.25, z], [x, y, z + 0.1], [x + 0.15, y + 0.05, z - 0.5], k); }
    const m = new THREE.Mesh(A.geometria(), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.position.set(cx, cy, cz); m.frustumCulled = false; scene.add(m); aves.push(m);
  }
}());

/* ---------- sonido situado, sintetizado (arranca al primer toque) ---------- */
const Snd = (function () {
  let ctx = null, master = null, gAgua = null, gCiudad = null, gVoz = null, pan = null, oscA = null, oscB = null, proxGolpe = 0, paso = 0, bandCiudad = null;
  const notas = [110, 123.5, 98, 110, 130.8, 110];
  function ruido(seg, pardo) {
    const b = ctx.createBuffer(1, ctx.sampleRate * seg, ctx.sampleRate), d = b.getChannelData(0); let ult = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (pardo) { ult = (ult + 0.02 * w) / 1.02; d[i] = ult * 3.5; } else d[i] = w * 0.5; }
    return b;
  }
  function iniciar() {
    try {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
      const So = window.Sonido; const c = So && So.contexto(); if (!c || !So.maestro) return;
      ctx = c; master = ctx.createGain(); master.gain.value = 0.75; master.connect(So.maestro);
      let s = ctx.createBufferSource(); s.buffer = ruido(4, true); s.loop = true;
      let f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; gAgua = ctx.createGain(); gAgua.gain.value = 0.32; s.connect(f); f.connect(gAgua); gAgua.connect(master); s.start();
      s = ctx.createBufferSource(); s.buffer = ruido(3, false); s.loop = true;
      bandCiudad = ctx.createBiquadFilter(); bandCiudad.type = 'bandpass'; bandCiudad.frequency.value = 700; bandCiudad.Q.value = 0.5;
      gCiudad = ctx.createGain(); gCiudad.gain.value = 0; s.connect(bandCiudad); bandCiudad.connect(gCiudad); gCiudad.connect(master); s.start();
      oscA = ctx.createOscillator(); oscA.type = 'sawtooth'; oscA.frequency.value = 110; oscB = ctx.createOscillator(); oscB.type = 'sawtooth'; oscB.frequency.value = 165.5;
      f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 560; gVoz = ctx.createGain(); gVoz.gain.value = 0;
      pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      oscA.connect(f); oscB.connect(f); f.connect(gVoz); if (pan) { gVoz.connect(pan); pan.connect(master); } else gVoz.connect(master);
      oscA.start(); oscB.start();
    } catch (e) { ctx = null; }
  }
  function golpe(t, vol, destino) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); o.connect(g); g.connect(destino); o.start(t); o.stop(t + 0.25);
  }
  function actualizar(bx, bz, yaw, prog) {
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    let dmin = 1e9, gx = 0, gz = 0;
    for (const b of R.barcazas) { const h = b.hombres[2], d = Math.hypot(h.x - bx, h.z - bz); if (d < dmin) { dmin = d; gx = h.x - bx; gz = h.z - bz; } }
    const vol = Math.pow(clamp(1 - dmin / 170, 0, 1), 1.6);
    if (pan) pan.pan.setTargetAtTime(clamp((gx * Math.cos(yaw) + gz * Math.sin(yaw)) / Math.max(dmin, 12), -0.9, 0.9), t, 0.1);
    gAgua.gain.setTargetAtTime(0.3, t, 0.5);
    gCiudad.gain.setTargetAtTime(0.42 * ss(0.5, 0.98, prog) * (0.85 + 0.15 * Math.sin(t * 0.7)), t, 0.4);
    bandCiudad.frequency.setTargetAtTime(600 + 200 * Math.sin(t * 0.37), t, 0.5);
    if (t >= proxGolpe) {
      proxGolpe = t + 0.62; paso++;
      if (vol > 0.015) {
        const n = notas[(paso >> 1) % notas.length] * (paso & 1 ? 1.5 : 1);
        oscA.frequency.setTargetAtTime(n, t, 0.05); oscB.frequency.setTargetAtTime(n * 1.504, t, 0.05);
        gVoz.gain.cancelScheduledValues(t); gVoz.gain.setTargetAtTime(vol * (paso & 1 ? 0.05 : 0.09), t, 0.04); gVoz.gain.setTargetAtTime(vol * 0.008, t + 0.3, 0.15);
        golpe(t, vol * 0.6, pan || master);
      } else gVoz.gain.setTargetAtTime(0, t, 0.1);
    }
  }
  return { iniciar, actualizar };
}());

/* ---------- mando: arrastrar el dedo, o A/D y flechas ---------- */
let dedo = 0, teclas = 0, x0 = null, giroTotal = 0;
lienzo.addEventListener('pointerdown', (e) => { x0 = e.clientX; Snd.iniciar(); try { lienzo.setPointerCapture(e.pointerId); } catch (_) { /* sin captura */ } });
lienzo.addEventListener('pointermove', (e) => { if (x0 !== null) { const v = clamp((e.clientX - x0) / 100, -1, 1); dedo = Math.sign(v) * Math.pow(Math.abs(v), 1.25); } });
const soltar = () => { x0 = null; dedo = 0; };
lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar);
window.addEventListener('keydown', (e) => { Snd.iniciar(); if (/^(ArrowLeft|a|q)$/i.test(e.key)) teclas = -1; else if (/^(ArrowRight|d)$/i.test(e.key)) teclas = 1; });
window.addEventListener('keyup', (e) => { if (/^(ArrowLeft|a|q|ArrowRight|d)$/i.test(e.key)) teclas = 0; });

/* ---------- texto en pantalla: UNA frase de encargo, el nombre del lugar y una ayuda que se va sola ---------- */
const tactil = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
function texto(id, t, on) { const el = $(id); if (t != null) el.textContent = t; el.classList.toggle('on', !!on); }
const agenda = [];
const cuando = (seg, f) => agenda.push({ seg, f, hecho: false });

/* ---------- partida ---------- */
const barca = new R.Barca(T_PARAM || 0);
const pausa = T_PARAM !== null && !AUTO;
let psi = barca.rumbo, tReloj = 0, primeroMs = 0, ayudaOn = false, ayudaGastada = false, ultimoLugar = '', finMostrado = false;
const lugarInicial = R.lugarEn(barca.progreso);
if (T_PARAM === null || T_PARAM === 0) {
  cuando(0.8, () => texto('frase', 'Sube hasta Roma antes de que caiga la noche.', true)); cuando(7, () => texto('frase', null, false));
  cuando(7.8, () => { texto('lugar', 'Ostia', true); }); cuando(11.5, () => texto('lugar', null, false)); ultimoLugar = 'Ostia';
} else {
  cuando(0.8, () => { texto('lugar', lugarInicial === 'Valle del Tíber' ? '' : lugarInicial, lugarInicial !== 'Valle del Tíber'); }); cuando(5, () => texto('lugar', null, false)); ultimoLugar = lugarInicial;
}
cuando(2, () => { if (T_PARAM === null || T_PARAM === 0) { ayudaOn = true; texto('ayuda', tactil ? 'Arrastra el dedo para girar' : 'Gira con A y D, o con las flechas', true); } });
function ciclo(ahoraMs) {
  if (!primeroMs) primeroMs = ahoraMs;
  return (ahoraMs - primeroMs) / 1000;
}

/* ---------- bucle ---------- */
let ultimo = 0, acum = 0, nFrames = 0, msMedio = 16, ultInfo = 0, bajaCont = 0;
const elInfo = MOSTRAR_INFO ? document.body.appendChild(Object.assign(document.createElement('div'), { id: 'info', textContent: '…' })) : null;
fluidez(true, false);
redimensionar();
const tmpV = new THREE.Vector3();
function fuegosCercanos() {
  const cands = [];
  for (const f of R.fuegos) {
    const dx = f.x - camera.position.x, dz = f.z - camera.position.z, d = Math.hypot(dx, dz);
    const fwd = dx * -Math.sin(camera.rotation.y) + dz * -Math.cos(camera.rotation.y);   // delante de la cámara
    if (d < 520 && fwd > -25) cands.push({ f, d });
  }
  cands.sort((a, b) => a.d - b.d);
  for (let i = 0; i < NFUEGO; i++) {
    const c = cands[i], v = fuegosAgua[i];
    if (!c) { v.w = 0; continue; }
    const fl = 0.86 + 0.14 * Math.sin(tReloj * 9 + c.f.s) * Math.sin(tReloj * 5.3 + c.f.s * 0.3);
    v.set(c.f.x, Math.max(3, c.d * 0.3), c.f.z, fl * ss(520, 300, c.d) * Math.min(1, c.d / 14));
  }
}
function cuadro(ahoraMs) {
  requestAnimationFrame(cuadro);
  const t = ahoraMs / 1000, dt = Math.min(0.1, ultimo ? t - ultimo : 0.016); ultimo = t;
  tReloj = t; U.uT.value = t;
  const seg = ciclo(ahoraMs);
  for (const a of agenda) if (!a.hecho && seg >= a.seg) { a.hecho = true; a.f(); }
  // mando
  const entrada = Math.abs(dedo) > Math.abs(teclas) ? dedo : teclas, giro = AUTO ? R.pilotoAuto(barca) : entrada;
  if (!pausa) barca.paso(dt, giro);
  if (Math.abs(giro) > 0.3 && !AUTO) giroTotal += dt;
  if (ayudaOn && (Math.abs(giro) > 0.25 || seg > 8)) { ayudaOn = false; ayudaGastada = true; texto('ayuda', null, false); }
  if (ayudaGastada && barca.bloqueado > 2.4 && !pausa) texto('ayuda', 'Las cañas cierran el paso: gira para volver al cauce', true);
  else if (ayudaGastada && barca.bloqueado < 0.3 && $('ayuda').classList.contains('on')) texto('ayuda', null, false);
  // lugar
  const prog = barca.progreso, lugar = R.lugarEn(prog);
  if (lugar !== ultimoLugar) { ultimoLugar = lugar; if (lugar !== 'Valle del Tíber') { texto('lugar', lugar, true); setTimeout(() => texto('lugar', null, false), 4200); } }
  if (barca.llegado && !finMostrado) {
    finMostrado = true; texto('lugar', 'Foro Boario', true); texto('frase', null, false);
    setTimeout(() => { const s = Math.round(barca.t), d = barca.desvios; $('finTitulo').textContent = 'Has llegado a Roma'; $('finTexto').textContent = 'Atracas junto al Pons Sublicius en ' + Math.floor(s / 60) + ' min ' + (s % 60) + ' s' + (d ? ' · ' + d + (d === 1 ? ' desvío' : ' desvíos') : ' sin desvíos') + '.'; $('fin').classList.add('on'); }, 2200);
  }
  const W = window.TIBER; W.progreso = prog; W.llegado = barca.llegado; W.desvios = barca.desvios; W.segundos = barca.t; W.lugar = lugar; W.listo = true;
  // cámara baja tras la proa; se inclina un poco hacia Roma para que la meta quede a la vista
  const ahead = R.puntoEn(barca.s + 90), aMeta = Math.atan2(ahead.x - barca.x, -(ahead.z - barca.z)), lean = clamp(R.envolver(aMeta - barca.rumbo) * 0.4, -0.1, 0.1);
  psi += R.envolver(barca.rumbo + lean - psi) * Math.min(1, dt * 3.2);
  const bob = 0.05 * Math.sin(t * 1.7) + 0.03 * Math.sin(t * 2.9 + 1);
  barcaGrupo.position.set(barca.x, bob - 0.05, barca.z); barcaGrupo.rotation.set(0.01 * Math.sin(t * 1.3), -barca.rumbo, -barca.gv * 0.12, 'YXZ');
  const remar = barca.vel > 0.5 ? t * 3.2 : 0;
  for (const r of remos) { r.piv.rotation.y = r.lado * (1.15 + 0.35 * Math.sin(remar)); r.piv.rotation.z = r.lado * 0.1 * Math.cos(remar); }
  const dback = 5.1;
  camera.position.set(barca.x - Math.sin(psi) * dback, 2.45 + bob, barca.z + Math.cos(psi) * dback);
  camera.rotation.set(MIRAR_ABAJO ? -0.36 : -0.1, -psi, 0, 'YXZ');
  domo.position.copy(camera.position);
  for (const [i, a] of aves.entries()) { a.rotation.y = t * (0.12 + i * 0.03) * (i % 2 ? -1 : 1); }
  fuegosCercanos();
  for (const t2 of terrenoTiles) { const d = Math.abs(t2.z - camera.position.z), k = d < 330 ? 1 : d < 800 ? 2 : 4; for (let i = 0; i < t2.malla.length; i++) t2.malla[i].visible = t2.niveles[i].st === Math.min(k, t2.niveles[t2.niveles.length - 1].st) || (t2.niveles.length === 1); }
  for (const o of porDistancia) o.obj.visible = Math.hypot(o.cx - camera.position.x, o.cz - camera.position.z) < o.max + o.r;
  Snd.actualizar(barca.x, barca.z, psi, prog);
  renderer.render(scene, camera);
  // calidad que baja sola si va lenta
  nFrames++; msMedio += (dt * 1000 - msMedio) * 0.06;
  if (!FIJA && nFrames > 60) {
    if (msMedio > 36) bajaCont++; else bajaCont = Math.max(0, bajaCont - 1);
    if (bajaCont > 90 && pr > 0.55) { pr = Math.max(0.55, pr * 0.85); aguaMat.uniforms.uCal.value = pr > 0.9 ? 1 : 0; redimensionar(); bajaCont = 0; nFrames = 30; }
  }
  if (elInfo && t - ultInfo > 0.5) { ultInfo = t; const i = renderer.info; elInfo.textContent = 'llamadas ' + i.render.calls + ' · triángulos ' + i.render.triangles + ' · ' + Math.round(1000 / Math.max(msMedio, 1)) + ' img/s · pr ' + pr.toFixed(2); window.TIBER.info = { llamadas: i.render.calls, triangulos: i.render.triangles }; }
}
requestAnimationFrame(cuadro);
