/* Maqueta PL9-C · viaje por mar (fuera del juego). Cielo, bruma y agua salen de UNA función de color (idea FF1).
   Parámetros: ?escena=navegar|peces|egina|noche&fija=1 (fija: sin movimiento, para capturas). */
import * as THREE from 'three';
const q = new URLSearchParams(location.search);
const escena = q.get('escena') || 'navegar', fija = q.get('fija') === '1';
const noche = escena === 'noche';
const $ = (i) => document.getElementById(i);

const r = new THREE.WebGLRenderer({ antialias: true });
let pr = Math.min(devicePixelRatio || 1, 1.5);
r.setPixelRatio(pr); r.setSize(innerWidth, innerHeight);
document.body.prepend(r.domElement);
const sc = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 1, 30000);

/* ---------- atmósfera única ---------- */
const sol = (noche ? new THREE.Vector3(0.75, 0.025, 0.66) : new THREE.Vector3(-0.2, 0.17, 0.96)).normalize();
const pal = noche
  ? { hor: [1.0, 0.42, 0.18], hor2: [0.36, 0.26, 0.42], cen: [0.07, 0.1, 0.27], sol: [1.0, 0.55, 0.3] }
  : { hor: [1.0, 0.82, 0.6], hor2: [0.62, 0.76, 0.88], cen: [0.2, 0.42, 0.76], sol: [1.0, 0.9, 0.7] };
const V = (a) => new THREE.Vector3(...a);
const comun = { uSol: { value: sol }, uHor: { value: V(pal.hor) }, uHor2: { value: V(pal.hor2) }, uCen: { value: V(pal.cen) }, uSolC: { value: V(pal.sol) },
  uT: { value: 0 }, uFuego: { value: new THREE.Vector3(0, -999, 0) }, uFI: { value: 0 } };
const BRUMA = /* glsl */`
  uniform vec3 uSol, uHor, uHor2, uCen, uSolC;
  vec3 cieloDir(vec3 d) {
    float h = pow(max(dot(normalize(vec3(d.x, 0.0, d.z)), normalize(vec3(uSol.x, 0.0, uSol.z))), 0.0), 2.5);
    vec3 c = mix(mix(uHor2, uHor, h), uCen, smoothstep(0.0, 0.5, d.y));
    float s = max(dot(d, uSol), 0.0);
    c += uSolC * pow(s, 700.0) * 3.0 * step(0.0, d.y) + uSolC * pow(s, 30.0) * 0.3;
    return c;
  }
  vec3 bruma(vec3 col, vec3 pos, vec3 cam) {
    vec3 rd = pos - cam; float dist = length(rd); rd /= dist;
    float f = clamp(1.0 - exp(-dist * 0.0002) + smoothstep(7000.0, 12000.0, dist), 0.0, 1.0);
    return mix(col, cieloDir(vec3(rd.x, max(rd.y, 0.0) * 0.3, rd.z)), f);
  }`;
const cielo = new THREE.Mesh(new THREE.SphereGeometry(20000, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: comun,
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: BRUMA + 'varying vec3 vD; void main(){ gl_FragColor = vec4(cieloDir(normalize(vD)), 1.0); }' }));
sc.add(cielo);
const agua = new THREE.Mesh(new THREE.PlaneGeometry(26000, 26000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
  uniforms: comun,
  vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position,1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP,1.0); }',
  fragmentShader: BRUMA + `uniform float uT; varying vec3 vP;
    float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec3 v = normalize(cameraPosition - vP); vec2 w = vP.xz;
      float a1 = dot(w, vec2(0.05, 0.08)) + uT * 1.2, a2 = dot(w, vec2(-0.11, 0.07)) - uT * 1.6, a3 = dot(w, vec2(0.23, -0.19)) + uT * 2.4;
      vec3 n = normalize(vec3(0.05 * cos(a1) - 0.035 * cos(a2) + 0.02 * cos(a3), 1.0, 0.06 * cos(a1) + 0.03 * cos(a2) - 0.02 * cos(a3)));
      vec3 rf = reflect(-v, n); rf.y = abs(rf.y);
      float fres = 0.04 + 0.96 * pow(1.0 - max(dot(v, n), 0.0), 5.0);
      vec3 prof = mix(vec3(0.02, 0.12, 0.2), vec3(0.04, 0.26, 0.34), 0.5 + 0.5 * cos(a1 * 0.5)) * (0.45 + 0.55 * clamp(uSol.y * 4.0 + 0.3, 0.0, 1.0));
      vec3 col = mix(prof, cieloDir(rf), fres);
      float spec = pow(max(dot(rf, uSol), 0.0), 260.0);
      float chispa = step(0.8, h2(floor(w * 1.2) + floor(uT * 4.0)));
      col += uSolC * spec * (0.8 + 2.5 * chispa);
      gl_FragColor = vec4(bruma(col, vP, cameraPosition), 1.0);
    }` }));
sc.add(agua);

/* ---------- islas ---------- */
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function ruido(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function fbm(x, y) { let s = 0, a = 1, f = 1; for (let i = 0; i < 4; i++) { s += a * ruido(x * f, y * f); a *= 0.5; f *= 2.1; } return s / 1.88; }
const ISLAS = [
  { n: 'Egina', x: 120, z: 1250, R: 340, H: 150, s: 1, v: true },
  { n: 'Salamina', x: -330, z: 1500, R: 210, H: 75, s: 2 },
  { n: 'Ceos', x: -520, z: 3000, R: 620, H: 320, s: 3 },
  { n: 'Samos (lejos)', x: 760, z: 5600, R: 1300, H: 720, s: 4 },
];
const altoIsla = (I, x, z) => { const k = I.s * 17.3, rr = Math.hypot(x, z) / I.R * (1 + 0.35 * (fbm(x / I.R * 2 + k, z / I.R * 2) - 0.5));
  const prof = Math.pow(Math.max(0, 1 - rr), 1.1), cresta = 1 - Math.abs(2 * fbm(x / I.R * 3 + k, z / I.R * 3 + 9) - 1);
  return I.H * prof * (0.45 + 0.7 * cresta) - 3; };
const matIsla = new THREE.ShaderMaterial({ uniforms: comun, vertexColors: true,
  vertexShader: 'varying vec3 vP, vN, vC; void main(){ vC = color; vN = normal; vP = (modelMatrix * vec4(position,1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP,1.0); }',
  fragmentShader: BRUMA + `uniform vec3 uFuego; uniform float uFI; varying vec3 vP, vN, vC;
    void main(){ vec3 n = normalize(vN); float dif = max(dot(n, uSol), 0.0);
      vec3 luz = uSolC * dif * 1.5 + mix(uHor2, uCen, 0.5) * (0.55 + 0.3 * n.y);
      float d = length(vP - uFuego); luz += vec3(1.0, 0.55, 0.2) * uFI * 2.4 / (1.0 + d * d / 500.0);
      gl_FragColor = vec4(bruma(vC * luz, vP, cameraPosition), 1.0); }` });
const pueblo = [];   // posiciones del pueblo en el mundo
for (const I of ISLAS) {
  const tam = I.R * 2.3, N = 70, g = new THREE.PlaneGeometry(tam, tam, N, N).rotateX(-Math.PI / 2), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) P.setY(i, altoIsla(I, P.getX(i), P.getZ(i)));
  g.computeVertexNormals(); const nn = g.attributes.normal, col = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i), t = Math.min(1, y / I.H), roca = Math.max(0, 1 - nn.getY(i) - 0.15) * 2.2, rn = 0.85 + 0.3 * fbm(P.getX(i) / 30, P.getZ(i) / 30);
    const arena = [0.78, 0.7, 0.5], oliva = [0.38, 0.4, 0.2], seco = [0.55, 0.5, 0.33], pena = [0.62, 0.58, 0.5];
    let c = y < 3 ? arena : y < I.H * 0.25 ? oliva : seco; const m = Math.min(1, roca + t * 0.7);
    c = c.map((v, k) => (v * (1 - m) + pena[k] * m) * rn); col.set(c, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, matIsla); m.position.set(I.x, 0, I.z); sc.add(m); I.malla = m;
}
/* pueblo de Egina en su costa sur + cipreses */
const Eg = ISLAS[0], bl = new THREE.MeshLambertMaterial({ color: 0xf1e8d4 }), tj = new THREE.MeshLambertMaterial({ color: 0xb3532f });
const ck = new THREE.MeshLambertMaterial({ color: 0x2c4a22 }), mad = new THREE.MeshLambertMaterial({ color: 0x5a3a20 });
let nc = 0; const usados = [];
for (let k = 0; k < 400 && nc < 16; k++) {
  const a = (hash(k, 1) - 0.5) * 1.8, rr = Eg.R * (0.55 + 0.5 * hash(k, 2)), x = Math.sin(a) * rr, z = -Math.cos(a) * rr, h = altoIsla(Eg, x, z);
  if (h < 2.5 || h > 16 || usados.some((u) => Math.hypot(u[0] - x, u[1] - z) < 14)) continue;
  usados.push([x, z]); nc++;
  const gr = new THREE.Group(), w = 7 + hash(k, 3) * 4;
  const caja = new THREE.Mesh(new THREE.BoxGeometry(w, 5, w * 0.8), bl); caja.position.y = 2.5;
  const techo = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 3, 4), tj); techo.rotation.y = Math.PI / 4; techo.scale.z = 0.8; techo.position.y = 6.4;
  gr.add(caja, techo); gr.position.set(Eg.x + x, h - 0.5, Eg.z + z); gr.rotation.y = (hash(k, 4) - 0.5) * 0.6; sc.add(gr);
}
for (let k = 0; k < 140; k++) {
  const x = (hash(k, 7) - 0.5) * Eg.R * 1.6, z = (hash(k, 8) - 0.9) * Eg.R * 1.0, h = altoIsla(Eg, x, z);
  if (h < 4 || h > 70 || usados.some((u) => Math.hypot(u[0] - x, u[1] - z) < 12)) continue;
  const t = new THREE.Mesh(new THREE.ConeGeometry(2.2, 13, 6), ck); t.position.set(Eg.x + x, h + 5, Eg.z + z); sc.add(t);
}
const muelle = new THREE.Mesh(new THREE.BoxGeometry(5, 0.8, 46), mad); muelle.position.set(Eg.x + 30, 1.1, Eg.z - Eg.R * 0.99 - 8); sc.add(muelle);

/* ---------- barco ---------- */
const barco = new THREE.Group(); sc.add(barco);
{
  const L = 7, A = 2.5, D = 1.7, NZ = 26, NA = 14, pos = [], idx = [];
  const sheer = (z) => 0.9 * z * z * (z > 0 ? 1.2 : 1.7);
  const ancho = (z) => A * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(z), 3.2)), 0.55);
  for (let i = 0; i <= NZ; i++) { const z = -1 + 2 * i / NZ; for (let j = 0; j <= NA; j++) { const a = -Math.PI / 2 + Math.PI * j / NA;
    pos.push(ancho(z) * Math.sin(a), -D * Math.cos(a) * (1 - 0.35 * z * z) + sheer(z), z * L); } }
  for (let i = 0; i < NZ; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const gc = new THREE.BufferGeometry(); gc.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gc.setIndex(idx); gc.computeVertexNormals();
  barco.add(new THREE.Mesh(gc, new THREE.MeshLambertMaterial({ color: 0x3a2417, side: THREE.DoubleSide })));
  const dp = [], di = []; for (let i = 0; i <= NZ; i++) { const z = -1 + 2 * i / NZ; dp.push(-ancho(z) * 0.97, sheer(z) - 0.35, z * L, ancho(z) * 0.97, sheer(z) - 0.35, z * L); }
  for (let i = 0; i < NZ; i++) { const a = i * 2; di.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const gd = new THREE.BufferGeometry(); gd.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3)); gd.setIndex(di); gd.computeVertexNormals();
  barco.add(new THREE.Mesh(gd, new THREE.MeshLambertMaterial({ color: 0x9a7a4c, side: THREE.DoubleSide })));
  const banda = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), mad); barco.add(banda);
  const mastil = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 10, 8), mad); mastil.position.set(0, 4.6, 1.2); barco.add(mastil);
  const verga = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 8.4, 8), mad); verga.rotation.z = Math.PI / 2; verga.position.set(0, 8.6, 1.2); barco.add(verga);
  /* vela con emblema de lechuza */
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 200; const c = cv.getContext('2d');
  c.fillStyle = '#efe3c4'; c.fillRect(0, 0, 256, 200); c.fillStyle = '#b8402a'; c.fillRect(0, 170, 256, 14); c.fillRect(0, 12, 256, 8);
  c.strokeStyle = '#3a2417'; c.lineWidth = 6; c.beginPath(); c.arc(128, 94, 58, 0, 7); c.stroke();
  c.fillStyle = '#fff6dc'; for (const dx of [-22, 22]) { c.beginPath(); c.arc(128 + dx, 84, 19, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#3a2417'; c.beginPath(); c.arc(128 + dx, 84, 8, 0, 7); c.fill(); c.fillStyle = '#fff6dc'; }
  c.fillStyle = '#c98b2a'; c.beginPath(); c.moveTo(118, 100); c.lineTo(138, 100); c.lineTo(128, 126); c.fill();
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const gv = new THREE.PlaneGeometry(7.6, 6.2, 12, 4), Pv = gv.attributes.position;
  for (let i = 0; i < Pv.count; i++) Pv.setZ(i, 0.9 * Math.cos(Pv.getX(i) / 7.6 * Math.PI) * (1 - (Pv.getY(i) / 6.2 + 0.5) * 0.4));
  gv.computeVertexNormals();
  const vela = new THREE.Mesh(gv, new THREE.MeshLambertMaterial({ map: tx, side: THREE.DoubleSide })); vela.rotation.y = Math.PI / 2 * 0; vela.position.set(0, 5.4, 1.4);
  vela.rotation.y = Math.PI / 2; vela.rotation.y = 0; barco.add(vela);
  /* ojo pintado en la proa (ambos lados) */
  for (const s of [-1, 1]) { const x = ancho(0.72) * Math.sin(-Math.PI / 2 + Math.PI * 0.86 / 1) * 0 + s * (ancho(0.7) * 0.93 + 0.02);
    const o = new THREE.Mesh(new THREE.CircleGeometry(0.5, 16), new THREE.MeshBasicMaterial({ color: 0xfff6dc, side: THREE.DoubleSide })); o.scale.x = 1.3; o.rotation.y = Math.PI / 2; o.position.set(x, sheer(0.7) - 0.55, 0.7 * L);
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.22, 12), new THREE.MeshBasicMaterial({ color: 0x14100c, side: THREE.DoubleSide })); p.rotation.y = Math.PI / 2; p.position.set(x + s * 0.02, sheer(0.7) - 0.55, 0.7 * L);
    barco.add(o, p); }
  const remo = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 4.5), mad); remo.position.set(1.6, 1.0, -L * 0.95); remo.rotation.set(0.5, 0.3, 0); barco.add(remo);
  const hileras = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 1.8), new THREE.MeshLambertMaterial({ color: 0x7c5a30 })); hileras.position.set(0, 0.3, -3.2); barco.add(hileras);
}
barco.scale.setScalar(noche ? 1.0 : 0.7);
/* estela */
const estela = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-2, 0, 0), new THREE.Vector3(2, 0, 0), new THREE.Vector3(10, 0, -46), new THREE.Vector3(-10, 0, -46)]),
  new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide })); estela.geometry.setIndex([0, 1, 2, 0, 2, 3]);
estela.position.set(0, 0.35, -6); barco.add(estela);
sc.add(new THREE.HemisphereLight(noche ? 0x8a6a8a : 0xcfe4ff, noche ? 0x2a2030 : 0x6a5a40, noche ? 1.6 : 1.9));
if (noche) comun.uFI.value = 0;
const dl = new THREE.DirectionalLight(V(pal.sol).getHex ? new THREE.Color(...pal.sol) : 0xffffff, noche ? 1.4 : 2.2); dl.position.copy(sol); sc.add(dl);

/* ---------- banco de peces ---------- */
const NP = 24, pp = new Float32Array(NP * 3), fase = [];
for (let i = 0; i < NP; i++) fase.push([hash(i, 1) * 6.28, (hash(i, 2) - 0.5) * 9, (hash(i, 3) - 0.5) * 9]);
const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.BufferAttribute(pp, 3));
const cc = document.createElement('canvas'); cc.width = cc.height = 32; { const x = cc.getContext('2d'), gr = x.createRadialGradient(16, 16, 1, 16, 16, 15); gr.addColorStop(0, '#fff'); gr.addColorStop(0.5, '#dfeaf2'); gr.addColorStop(1, 'rgba(200,220,235,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); }
const peces = new THREE.Points(gp, new THREE.PointsMaterial({ size: 3.6, map: new THREE.CanvasTexture(cc), transparent: true, depthWrite: false, sizeAttenuation: true }));
peces.frustumCulled = false; sc.add(peces);
const banco = new THREE.Vector3(); let pez = 12, agu = 0.72, pan = 0.55;

/* ---------- estado ---------- */
let rumbo = 0, objetivo = null, destino = ISLAS[0], pos = new THREE.Vector3(0, 0, 0), vel = fija || escena === 'egina' || noche ? 0 : 7, t0 = performance.now(), ult = t0;
if (escena === 'peces') banco.set(8, 0, 48);
else banco.set(30, 0, 135);
if (escena === 'egina') { pos.set(Eg.x + 22, 0, Eg.z - Eg.R * 0.98 - 80); rumbo = 0; }
let suelo = 0.55;
if (noche) { pos.set(-12, 0, 19); rumbo = 1.25; comun.uFuego.value.set(8, 1.2, 30); }
const hogueraLuz = new THREE.PointLight(0xff8a3a, 0, 140, 2); sc.add(hogueraLuz); let llama = null;
if (noche) { hogueraLuz.position.set(8, 4, 30); hogueraLuz.intensity = 1600; hogueraLuz.distance = 120;
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(200, 90).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xcdb98a })); pl.position.set(0, 0.5, 55); sc.add(pl);
  llama = new THREE.Mesh(new THREE.ConeGeometry(1.5, 4.2, 8), new THREE.MeshBasicMaterial({ color: 0xffc050 })); llama.position.set(8, 3.1, 30); sc.add(llama);
  const nuc = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.4, 8), new THREE.MeshBasicMaterial({ color: 0xfff0a0 })); nuc.position.set(8, 2.4, 30); sc.add(nuc);
  const ls = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3, 0.8, 10), new THREE.MeshLambertMaterial({ color: 0x2a1c10 })); ls.position.set(8, 0.9, 30); sc.add(ls);
  const brillo = new THREE.Mesh(new THREE.CircleGeometry(16, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff8a30, transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending })); brillo.position.set(8, 0.7, 30); sc.add(brillo);
  for (const [fx, fz, c] of [[2, 25, 0x6a4a30], [14, 26, 0x4a3a50], [9, 37, 0x5a3a2a]]) {
    const cu = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3, 8), new THREE.MeshLambertMaterial({ color: c })); cu.position.set(fx, 2, fz); sc.add(cu);
    const ca = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 8), new THREE.MeshLambertMaterial({ color: 0xc89a70 })); ca.position.set(fx, 3.8, fz); sc.add(ca); } }
const camP = new THREE.Vector3(), camL = new THREE.Vector3();
function colocaCam(salto) {
  const f = new THREE.Vector3(Math.sin(rumbo), 0, Math.cos(rumbo)), land = innerWidth > innerHeight;
  const dist = noche ? 46 : escena === "egina" ? 36 : land ? 34 : 38, alt = land ? 12 : 13;
  const p = pos.clone().addScaledVector(f, -dist); p.y = noche ? 20 : alt; const l = pos.clone().addScaledVector(f, 24); l.y = noche ? suelo + 6 : land ? 6 : 5;
  if (noche) { p.set(2, 9, -16); l.set(4, 4, 30); }
  if (salto) { camP.copy(p); camL.copy(l); } else { camP.lerp(p, 0.06); camL.lerp(l, 0.08); }
  cam.position.copy(camP); cam.lookAt(camL);
}
colocaCam(true);

/* ---------- interfaz ---------- */
function pon() { $('bAgua').style.width = Math.round(agu * 100) + '%'; $('bPan').style.width = Math.round(pan * 100) + '%'; $('nPez').textContent = pez; }
function titulo() { $('titulo').textContent = noche ? 'Día 2 de 4 · varados en una playa' : escena === 'egina' ? 'Día 3 de 4 · en el puerto de Egina' : 'Día 2 de 4 · rumbo a ' + destino.n.replace(' (lejos)', ''); }
function aviso(t) { const a = $('aviso'); a.textContent = t; a.classList.add('v'); setTimeout(() => a.classList.remove('v'), 1400); }
function perg(txt, frases) { $('pTxt').textContent = txt; const f = $('pFr'); f.innerHTML = '';
  for (const [t, res] of frases) { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { $('pTxt').textContent = res; f.innerHTML = ''; setTimeout(() => $('perg').classList.remove('abierto'), 2600); }; f.appendChild(b); }
  $('perg').classList.add('abierto'); }
if (escena === 'egina') perg('Puerto de Egina. Un mercader te ofrece grano por tu aceite y tu pescado salado.', [
  ['Cambiar 10 ánforas de aceite por grano', 'Trato hecho: 10 ánforas de aceite por 6 sacos de grano.'], ['Vender el pescado y seguir a Samos', 'Vendes el pescado por 9 dracmas y zarpas rumbo a Samos.']]);
if (noche) perg('Anochece. Varáis el barco en una playa y encendéis una hoguera.', [['Dormir junto al fuego hasta el alba', 'Descansáis. Al alba, el viento es favorable.']]);
const rot = {}; for (const I of ISLAS) { const d = document.createElement('div'); d.className = 'rotulo'; d.textContent = I.n; $('rotulos').appendChild(d); rot[I.n] = d; }
const v3 = new THREE.Vector3(); const aPantalla = (p) => { v3.copy(p).project(cam); return { x: (v3.x + 1) / 2 * innerWidth, y: (1 - v3.y) / 2 * innerHeight, z: v3.z }; };
function rotulos() {
  const vistos = [];
  for (const I of [ISLAS[0], ISLAS[2], ISLAS[1], ISLAS[3]]) { const s = aPantalla(new THREE.Vector3(I.x, I.H * 0.55 + 12, I.z)), d = rot[I.n];
    let ok = s.z < 1 && !noche && (escena !== 'egina' || I === Eg) && !vistos.some((u) => Math.abs(u.x - s.x) < 85 && Math.abs(u.y - s.y) < 22);
    d.style.display = ok ? 'block' : 'none'; if (ok) { vistos.push(s); d.style.left = s.x + 'px'; d.style.top = s.y + 'px'; } }
  const sp = aPantalla(banco.clone().setY(6)), e = $('peces'); e.style.display = s_ok(sp) && escena === 'peces' ? 'block' : 'none'; e.style.left = sp.x + 'px'; e.style.top = sp.y + 'px';
}
const s_ok = (s) => s.z < 1 && s.x > 0 && s.x < innerWidth;

/* tocar y arrastrar */
let ini = null;
r.domElement.addEventListener('pointerdown', (e) => { ini = { x: e.clientX, y: e.clientY, mov: false, ult: e.clientX }; r.domElement.setPointerCapture(e.pointerId); });
r.domElement.addEventListener('pointermove', (e) => { if (!ini) return; if (Math.abs(e.clientX - ini.x) > 8) ini.mov = true; if (ini.mov) { rumbo -= (e.clientX - ini.ult) * 0.004; objetivo = null; } ini.ult = e.clientX; });
r.domElement.addEventListener('pointerup', (e) => { if (ini && !ini.mov) toca(e.clientX, e.clientY); ini = null; });
function toca(x, y) {
  const sb = aPantalla(banco.clone().setY(2));
  if (s_ok(sb) && Math.hypot(sb.x - x, sb.y - y) < 80 && escena !== 'egina' && !noche) {
    pez += 3; pon(); aviso('+3 pescado'); banco.copy(pos).add(new THREE.Vector3(Math.sin(rumbo + 0.3) * 190, 0, Math.cos(rumbo + 0.3) * 190)); return; }
  let mejor = null, md = 1e9;
  for (const I of ISLAS) { const s = aPantalla(new THREE.Vector3(I.x, I.H * 0.3, I.z)), dist = Math.hypot(I.x - pos.x, I.z - pos.z), rad = Math.max(50, I.R * 0.8 / dist * (innerHeight / 1.25));
    const d = Math.hypot(s.x - x, s.y - y); if (s.z < 1 && d < rad && d < md) { md = d; mejor = I; } }
  if (mejor) { destino = mejor; objetivo = Math.atan2(mejor.x - pos.x, mejor.z - pos.z); titulo(); }
}

/* ---------- bucle ---------- */
let cuadros = 0, acum = 0, nivel = 0;
function pinta(t) {
  const dt = Math.min(0.05, (t - ult) / 1000); ult = t; const T = (t - t0) / 1000;
  if (objetivo !== null) { let d = objetivo - rumbo; d = Math.atan2(Math.sin(d), Math.cos(d)); rumbo += d * Math.min(1, dt * 1.4); }
  pos.x += Math.sin(rumbo) * vel * dt; pos.z += Math.cos(rumbo) * vel * dt;
  const bal = Math.sin(T * 1.3) * 0.04;
  barco.position.set(pos.x, noche ? suelo + 1.0 : 0.45 + Math.sin(T * 1.7) * 0.18, pos.z); barco.rotation.set(noche ? 0.05 : Math.sin(T * 1.1) * 0.025, rumbo, noche ? 0.1 : bal);
  estela.visible = vel > 0 && !noche;
  colocaCam(false); cielo.position.copy(cam.position); agua.position.set(cam.position.x, 0, cam.position.z);
  comun.uT.value = T;
  const a = peces.geometry.attributes.position;
  for (let i = 0; i < NP; i++) { const f = fase[i], s = Math.sin(T * 3.2 + f[0]); a.setXYZ(i, banco.x + f[1] + Math.sin(T + f[0]) * 1.5, Math.max(0.2, s * 3.4), banco.z + f[2]); }
  a.needsUpdate = true;
  if (llama) { llama.scale.set(1 + Math.sin(T * 13) * 0.15, 1 + Math.sin(T * 9) * 0.25, 1); hogueraLuz.intensity = 1600 * (0.85 + 0.15 * Math.sin(T * 17)); }
  if (!fija) { agu = Math.max(0.1, agu - dt * 0.002); pan = Math.max(0.1, pan - dt * 0.0015); pon(); }
  { const rel = 0.9 - rumbo; $('viento').lastElementChild.style.transform = 'rotate(' + (rel * 57.3) + 'deg)'; }
  rotulos(); r.render(sc, cam);
  cuadros++; acum += dt;
  if (acum > 2) { const fps = cuadros / acum; window.__barco.fps = Math.round(fps); cuadros = 0; acum = 0;
    if (!fija && fps < 24 && nivel < 2) { nivel++; pr = nivel === 1 ? 1 : 0.7; r.setPixelRatio(pr); r.setSize(innerWidth, innerHeight); $('calidad').textContent = 'Calidad: ' + (nivel === 1 ? 'media' : 'baja'); } }
  requestAnimationFrame(pinta);
}
window.__barco = { fps: 0 };
addEventListener('resize', () => { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); r.setSize(innerWidth, innerHeight); });
pon(); titulo(); $('calidad').textContent = 'Calidad: alta';
requestAnimationFrame(pinta);
setTimeout(() => { $('fundido').style.opacity = 0; }, 300);
