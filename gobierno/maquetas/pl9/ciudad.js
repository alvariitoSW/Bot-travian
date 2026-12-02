/* Maqueta PL9: la Politeia como ciudad en la montaña. Todo por código, three.js 0.170.
   Parámetros: ?escena=inicio|megacles|mapa|atardecer&fija=1 */
import * as THREE from 'three';

const Q = new URLSearchParams(location.search);
const ESCENA = Q.get('escena') || 'inicio';
const FIJA = Q.has('fija');
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------- terreno por fórmula (mar al sur, +z; montaña al norte, -z) ----------
function altura(x, z) {
  const colina = 38 * Math.exp(-(x * x / 1800 + (z + 58) * (z + 58) / 3200));
  const llano = -3 + 4.6 * sstep(34, 14, z) + 0.03 * Math.max(0, -z - 20);
  const montes = 30 * Math.exp(-((x - 105) ** 2 / 3200 + (z + 120) ** 2 / 4000)) + 34 * Math.exp(-((x + 110) ** 2 / 3200 + (z + 115) ** 2 / 4000));
  const ruido = 0.3 * Math.sin(x * 0.11) * Math.cos(z * 0.13) + 0.18 * Math.sin(x * 0.31 + z * 0.23);
  return colina + llano + montes + ruido;
}

// ---------- lugares ----------
const LUGARES = {
  puerto:    { n: 'Puerto',    x: 0,   z: 25,  r: 6.5, alt: 6 },
  agora:     { n: 'Ágora',     x: 4,   z: 0,   r: 7,   alt: 6 },
  jardines:  { n: 'Jardines',  x: -27, z: -12, r: 7,   alt: 7 },
  casa:      { n: 'Tu casa',   x: 15,  z: -22, r: 6,   alt: 7 },
  consejo:   { n: 'Consejo',   x: -12, z: -34, r: 7,   alt: 8 },
  santuario: { n: 'Santuario', x: 0,   z: -57, r: 8,   alt: 9 },
  puerta:    { n: 'Puerta',    x: 32,  z: 6,   r: 5,   alt: 7 },
};
const CAMINOS = [
  [[0, 25], [1, 14], [4, 5], [4, 0]],
  [[4, 0], [-10, -4], [-20, -9], [-27, -12]],
  [[4, 0], [9, -10], [13, -17], [15, -22]],
  [[4, 0], [-2, -12], [-8, -22], [-12, -34]],
  [[-12, -34], [-8, -44], [-3, -51], [0, -57]],
  [[4, 0], [15, 5], [24, 7], [32, 6]],
  [[15, -22], [8, -30], [-12, -34]],
];
function distSeg(px, pz, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1]; const l2 = dx * dx + dz * dz;
  const t = clamp(((px - a[0]) * dx + (pz - a[1]) * dz) / l2, 0, 1);
  return Math.hypot(px - (a[0] + t * dx), pz - (a[1] + t * dz));
}
function distCamino(x, z) {
  let m = 99;
  for (const c of CAMINOS) for (let i = 0; i < c.length - 1; i++) m = Math.min(m, distSeg(x, z, c[i], c[i + 1]));
  return m;
}

// ---------- escena ----------
const lienzo = $('lienzo');
const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance' });
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xe8c9a0, 150, 520);
const camera = new THREE.PerspectiveCamera(70, 1, 0.3, 1200);
const hemi = new THREE.HemisphereLight(0xffe8c8, 0x6b5a40, 1.5);
const sol = new THREE.DirectionalLight(0xffe0b0, 2.6);
scene.add(hemi, sol, sol.target);

// cielo: degradado y disco del sol
const cieloMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSol: { value: new THREE.Vector3(0, 1, 0) }, uSolCol: { value: new THREE.Color() } },
  vertexShader: 'varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `varying vec3 vD; uniform vec3 uTop,uHor,uSol,uSolCol;
    void main(){ vec3 d=normalize(vD); float h=clamp(d.y,0.0,1.0);
      vec3 c=mix(uHor,uTop,pow(h,0.45));
      float s=max(dot(d,normalize(uSol)),0.0);
      c+=uSolCol*(pow(s,6.0)*0.35+pow(s,60.0)*0.5+smoothstep(0.9993,0.9998,s)*2.0);
      c=mix(c,uHor,smoothstep(0.0,-0.15,d.y));
      gl_FragColor=vec4(c,1.0); }`,
});
const cielo = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 14), cieloMat); cielo.renderOrder = -10; scene.add(cielo);

// terreno
const TX = 340, TZ = 240, PASO = 1.5;
const tg = new THREE.PlaneGeometry(TX, TZ, Math.round(TX / PASO), Math.round(TZ / PASO));
tg.rotateX(-Math.PI / 2); tg.translate(0, 0, -50);
{
  const p = tg.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  const arena = new THREE.Color(0xd9c79a), hierba = new THREE.Color(0x7c8a44), seco = new THREE.Color(0x8e8a4c), roca = new THREE.Color(0x908874), tierra = new THREE.Color(0xb59560);
  const ag = LUGARES.agora;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), h = altura(x, z); p.setY(i, h);
    const ru = 0.5 + 0.5 * Math.sin(x * 0.7) * Math.sin(z * 0.6);
    c.copy(hierba).lerp(seco, 0.35 + 0.4 * ru);
    c.lerp(roca, sstep(16, 32, h));
    c.lerp(arena, sstep(2.2, 0.6, h));
    const dc = distCamino(x, z); c.lerp(tierra, sstep(1.6, 0.8, dc) * 0.95);
    const da = Math.hypot(x - ag.x, z - ag.z); c.lerp(tierra, sstep(7, 5, da));
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  tg.setAttribute('color', new THREE.BufferAttribute(col, 3)); tg.computeVertexNormals();
}
const terreno = new THREE.Mesh(tg, new THREE.MeshLambertMaterial({ vertexColors: true }));
scene.add(terreno);

// mar con brillo barato (sin espejo)
const marMat = new THREE.ShaderMaterial({
  fog: false, transparent: false,
  uniforms: { uT: { value: 0 }, uSol: { value: new THREE.Vector3(0, 1, 0) }, uSolCol: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uFog: { value: new THREE.Color() }, uProf: { value: new THREE.Color(0x2f7a90) }, uSomero: { value: new THREE.Color(0x4f9a9a) } },
  vertexShader: 'varying vec3 vP; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: `varying vec3 vP; uniform float uT; uniform vec3 uSol,uSolCol,uHor,uFog,uProf,uSomero;
    void main(){
      vec3 v=normalize(vP-cameraPosition);
      vec2 q=vP.xz;
      vec3 n=normalize(vec3(sin(q.x*0.35+uT*0.9)*0.07+sin(q.y*0.8+q.x*0.3+uT*1.7)*0.05, 1.0, cos(q.y*0.31-uT*0.8)*0.07+sin(q.x*0.9-q.y*0.4+uT*1.3)*0.05));
      vec3 r=reflect(v,n);
      float s=max(dot(r,normalize(uSol)),0.0);
      float fr=pow(1.0-clamp(-v.y,0.0,1.0),3.0);
      vec3 base=mix(uSomero,uProf,smoothstep(28.0,90.0,vP.z));
      vec3 c=mix(base,uHor,fr*0.8);
      c+=uSolCol*(pow(s,40.0)*0.8+pow(s,400.0)*2.5);
      float d=length(vP-cameraPosition);
      c=mix(c,uFog,smoothstep(150.0,520.0,d));
      gl_FragColor=vec4(c,1.0); }`,
});
const mar = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000).rotateX(-Math.PI / 2), marMat);
mar.position.set(0, 0, 100); scene.add(mar);

// ---------- piezas sencillas ----------
const mats = {}; const M = (hex, o = {}) => (mats[hex + JSON.stringify(o)] ||= new THREE.MeshLambertMaterial({ color: hex, ...o }));
function tejado(w, d, h, vuelo, hex) {
  const a = w / 2 + vuelo, b = d / 2 + vuelo;
  const P = [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b], [0, h, -b], [0, h, b]];
  const T = [[0, 3, 5], [0, 5, 4], [1, 4, 5], [1, 5, 2], [0, 4, 1], [3, 2, 5]];
  const pos = []; T.forEach((t) => t.forEach((i) => pos.push(...P[i])));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: hex, side: THREE.DoubleSide }));
}
function casa(x, z, w, d, hp, paredHex, tejaHex, yaw) {
  const c = Math.cos(yaw), s = Math.sin(yaw); let mn = 1e9, mx = -1e9;
  for (const [ax, az] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const hh = altura(x + (ax * w / 2) * c + (az * d / 2) * s, z - (ax * w / 2) * s + (az * d / 2) * c); mn = Math.min(mn, hh); mx = Math.max(mx, hh); }
  const g = new THREE.Group(); const alto = mx - mn + 0.8 + hp;
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(w, alto, d), M(paredHex)); cuerpo.position.y = mn - 0.8 + alto / 2; g.add(cuerpo);
  const t = tejado(w, d, hp * 0.55 + 0.4, 0.25, tejaHex); t.position.y = mn - 0.8 + alto; g.add(t);
  const puerta = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.4, 0.1), M(0x4a3020)); puerta.position.set(0, mx + 0.7 - 0.1, d / 2 + 0.03); puerta.position.y = Math.max(mn, mx - 0.4) + 0.65; g.add(puerta);
  g.position.set(x, 0, z); g.rotation.y = yaw; scene.add(g); return g;
}
function cil(rt, rb, h, hex, seg = 10) { return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), M(hex)); }
function caja(w, h, d, hex) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(hex)); }

// núcleo de casas (≈20) por azar fijo
let sem = 7; const azar = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const pos = []; const paredes = [0xe8dcc0, 0xdccfae, 0xeadfc8, 0xd8c8a4], tejas = [0xb5502f, 0xa84628, 0xc05a36, 0x9c4a2c];
for (let intento = 0; intento < 4000 && pos.length < 21; intento++) {
  const x = -42 + azar() * 84, z = -44 + azar() * 70, h = altura(x, z);
  if (h < 1.6 || h > 26) continue;
  if (Object.values(LUGARES).some((l) => Math.hypot(x - l.x, z - l.z) < (l === LUGARES.agora ? 13 : 9))) continue;
  if (distCamino(x, z) < 3.4) continue;
  if (z < -4 && z > -44 && Math.abs(x - 5) < 9) continue; // corredor de la cámara de inicio
  if (pos.some((p) => Math.hypot(p[0] - x, p[1] - z) < 8)) continue;
  pos.push([x, z]);
  casa(x, z, 3 + azar() * 1.2, 2.6 + azar() * 0.8, 1.8 + azar() * 0.5, paredes[(azar() * 4) | 0], tejas[(azar() * 4) | 0], Math.round(azar() * 4) * Math.PI / 2 + (azar() - 0.5) * 0.4);
}

// Puerto: muelle y barco
{
  const g = new THREE.Group(); const p = LUGARES.puerto;
  const tab = caja(2.6, 0.25, 15, 0x8a6a42); tab.position.set(p.x, 0.55, p.z + 7); g.add(tab);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const po = cil(0.16, 0.16, 2, 0x5a4028, 6); po.position.set(p.x + s * 1.2, 0.1, p.z + 1 + i * 2.6); g.add(po); }
  const barco = new THREE.Group();
  const casco = caja(2.4, 0.9, 6, 0x6e4a2c); barco.add(casco);
  const proa = caja(1.6, 0.9, 1.6, 0x6e4a2c); proa.position.set(0, 0.1, 3.4); proa.rotation.y = Math.PI / 4; barco.add(proa);
  const mastil = cil(0.08, 0.1, 5, 0x4a3320, 6); mastil.position.y = 3; barco.add(mastil);
  const vela = new THREE.Mesh(new THREE.PlaneGeometry(3, 3.4), new THREE.MeshLambertMaterial({ color: 0xf0e4c6, side: THREE.DoubleSide })); vela.position.set(0, 3.6, 0.1); barco.add(vela);
  barco.position.set(p.x + 5, 0.1, p.z + 12); barco.rotation.y = 0.5; g.add(barco); scene.add(g); LUGARES.puerto.barco = barco;
}
// Ágora: explanada de tierra, un altar bajo y puestos de tela (sin pórticos)
{
  const a = LUGARES.agora;
  for (const [dx, dz, hex] of [[-3.5, 3, 0xb04a3a], [3.8, -2.5, 0x3d6f8a], [5, 3.6, 0xc8a04a]]) {
    const y = altura(a.x + dx, a.z + dz);
    const toldo = tejado(2.4, 1.8, 0.6, 0.1, hex); toldo.position.set(a.x + dx, y + 1.7, a.z + dz); scene.add(toldo);
    for (const s of [-1, 1]) { const po = cil(0.05, 0.05, 1.8, 0x5a4028, 5); po.position.set(a.x + dx + s * 1.1, y + 0.9, a.z + dz); scene.add(po); }
  }
  const ar = caja(1.2, 0.7, 1.2, 0xcfc5b0); ar.position.set(a.x, altura(a.x, a.z + 0.4) + 0.3, a.z + 0.4); scene.add(ar);
}
// Jardines: olivos verde-gris y una fuente
{
  const j = LUGARES.jardines; let s2 = 3; const az2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 11; i++) {
    const x = j.x + (az2() - 0.5) * 17, z = j.z + (az2() - 0.5) * 15; if (Math.hypot(x - j.x, z - j.z) < 3.5) continue;
    const y = altura(x, z), tr = cil(0.16, 0.24, 1.7, 0x5a4630, 6); tr.position.set(x, y + 0.8, z);
    const cop = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 0), M(0x7a8f62, { flatShading: true })); cop.scale.set(1, 0.75, 1); cop.position.set(x, y + 2.3, z);
    const cop2 = cop.clone(); cop2.scale.set(0.7, 0.6, 0.7); cop2.position.set(x + 0.5, y + 3, z - 0.3); scene.add(tr, cop, cop2);
  }
  const y = altura(j.x, j.z);
  const taza = cil(1.7, 1.9, 0.6, 0xcfc5b0, 14); taza.position.set(j.x, y + 0.3, j.z); scene.add(taza);
  const agua = cil(1.45, 1.45, 0.05, 0x58a8c4, 14); agua.position.set(j.x, y + 0.6, j.z); scene.add(agua);
  const col = cil(0.2, 0.3, 1.5, 0xcfc5b0, 8); col.position.set(j.x, y + 1.1, j.z); scene.add(col);
  const chorro = cil(0.05, 0.05, 0.8, 0xaee0f0, 5); chorro.position.set(j.x, y + 2, j.z); scene.add(chorro);
}
// Tu casa (brilla al atardecer), Consejo
let ventanaCasa, brilloCasa;
{
  const c = LUGARES.casa; const g = casa(c.x, c.z, 5, 4, 2.4, 0xefe3c8, 0xb5502f, 0.3);
  ventanaCasa = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.1), new THREE.MeshBasicMaterial({ color: 0x6a5a40 }));
  const w = new THREE.Vector3(1.3, 0, 2.06); ventanaCasa.position.copy(w); ventanaCasa.position.y = Math.max(altura(c.x, c.z), 0) + 1.5; g.add(ventanaCasa);
  const co = LUGARES.consejo; const gc = casa(co.x, co.z, 8, 5, 3, 0xf0e8d4, 0x9c4a2c, -0.2);
  const cl = cil(0.25, 0.25, 3, 0xe8dcc0, 8); cl.position.set(-2.5, altura(co.x, co.z) + 1.2, 3.1); gc.add(cl); const cl2 = cl.clone(); cl2.position.x = 2.5; gc.add(cl2);
}
// Santuario arcaico (pequeño, madera y piedra; sin Partenón)
{
  const s = LUGARES.santuario, y = altura(s.x, s.z); const g = new THREE.Group();
  const base = caja(9, 0.7, 6.4, 0xcfc5b0); base.position.y = y - 0.1; g.add(base);
  const cella = caja(5.2, 3.2, 4, 0xe6dcc4); cella.position.y = y + 1.85; g.add(cella);
  const t = tejado(5.6, 4.6, 1.6, 0.5, 0xa84628); t.position.y = y + 3.45; t.rotation.y = Math.PI / 2; t.scale.set(1, 1, 1); g.add(t);
  for (let i = 0; i < 4; i++) { const c = cil(0.22, 0.26, 3, 0xd8b784, 8); c.position.set(-1.8 + i * 1.2, y + 1.9, 2.5); g.add(c); }
  const tr = caja(4.6, 0.3, 0.5, 0xd8b784); tr.position.set(0, y + 3.5, 2.5); g.add(tr);
  const al = caja(1, 0.8, 1, 0xcfc5b0); al.position.set(0, y + 0.7, 5.2); g.add(al);
  g.position.set(s.x, 0, s.z); scene.add(g);
}
// Puerta de la muralla (a un lado, camino al monte)
{
  const p = LUGARES.puerta;
  for (let i = -5; i <= 5; i++) {
    if (Math.abs(i) < 1) continue; const z = p.z + i * 3.6, x = 36, y = altura(x, z);
    const b = caja(3.8, 5, 1.6, 0xb8aa90); b.position.set(x, y + 1.2, z); scene.add(b);
    const al = caja(3.9, 0.5, 1.8, 0xa89a80); al.position.set(x, y + 3.9, z); scene.add(al);
  }
  for (const s of [-1, 1]) {
    const x = 36, z = p.z + s * 3.1, y = altura(x, z);
    const tw = caja(3.4, 8, 3.4, 0xaa9c82); tw.position.set(x, y + 2.8, z); scene.add(tw);
    const tt = tejado(3.4, 3.4, 1.8, 0.3, 0x9c4a2c); tt.position.set(x, y + 6.8, z); scene.add(tt);
  }
  const din = caja(1.6, 0.4, 5, 0x5a4028); din.position.set(36, altura(36, p.z) + 4.2, p.z); scene.add(din);
}

// ---------- figuras ----------
function figura(mantoHex, esc) {
  const g = new THREE.Group();
  const tun = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.42, 1.25, 10), M(0xf4eee0)); tun.position.y = 0.65; g.add(tun);
  const manto = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.5, 1.2, 10, 1, true, Math.PI * 0.6, Math.PI * 1.35), new THREE.MeshLambertMaterial({ color: mantoHex, side: THREE.DoubleSide })); manto.position.y = 0.68; g.add(manto);
  const hombros = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 6), M(mantoHex)); hombros.scale.set(1, 0.5, 0.8); hombros.position.y = 1.2; g.add(hombros);
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), M(0xe0b088)); cab.position.y = 1.52; g.add(cab);
  const pelo = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), M(0x3a2a1e)); pelo.position.y = 1.55; g.add(pelo);
  g.scale.setScalar(esc); return g;
}
const jug = new THREE.Group(); const cuerpoJ = figura(0x2b5fa8, 1.7); jug.add(cuerpoJ); scene.add(jug);
const anilloJ = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.95, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x78b4ff, transparent: true, opacity: 0.75, depthWrite: false })); anilloJ.position.y = 0.06; jug.add(anilloJ);
const meg = figura(0xb8262c, 1.7); scene.add(meg); const MEG = { x: -1, z: -2 }; meg.position.set(MEG.x, altura(MEG.x, MEG.z), MEG.z); meg.rotation.y = 0.9;
function brilloTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,230,150,1)'); g.addColorStop(0.35, 'rgba(255,200,90,.5)'); g.addColorStop(1, 'rgba(255,180,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const TEX_B = brilloTex();
const mkBrillo = (hex) => new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX_B, color: hex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
const haloMeg = mkBrillo(0xffd870); haloMeg.position.set(MEG.x, altura(MEG.x, MEG.z) + 1.5, MEG.z); scene.add(haloMeg);
const columna = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 7, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd870, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
columna.position.set(MEG.x, altura(MEG.x, MEG.z) + 3.5, MEG.z); scene.add(columna);
brilloCasa = mkBrillo(0xffb050); brilloCasa.position.set(LUGARES.casa.x + 1.4, altura(LUGARES.casa.x, LUGARES.casa.z) + 2.2, LUGARES.casa.z + 2.4); brilloCasa.scale.setScalar(0.01); scene.add(brilloCasa);

// marcas del modo mapa
const marcasMapa = new THREE.Group(); marcasMapa.visible = false; scene.add(marcasMapa);
const marcaJug = mkBrillo(0x78b4ff); marcaJug.scale.setScalar(9); marcaJug.material.depthTest = false; marcaJug.renderOrder = 998; marcasMapa.add(marcaJug);

// rótulos flotantes
function rotulo(texto) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 96; const x = c.getContext('2d');
  x.font = '600 44px system-ui,Segoe UI,Roboto,sans-serif'; const w = Math.min(300, x.measureText(texto).width + 40);
  x.fillStyle = 'rgba(30,20,10,.82)'; x.strokeStyle = '#e8cf94'; x.lineWidth = 4; const X = (320 - w) / 2;
  x.beginPath(); x.roundRect(X, 6, w, 62, 20); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(160 - 12, 68); x.lineTo(160, 88); x.lineTo(160 + 12, 68); x.fillStyle = 'rgba(30,20,10,.82)'; x.fill();
  x.fillStyle = '#fff2d2'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(texto, 160, 38);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, sizeAttenuation: false, depthTest: false, transparent: true, fog: false })); s.renderOrder = 999; return s;
}
const rotulos = [];
for (const [id, l] of Object.entries(LUGARES)) {
  const s = rotulo(l.n); s.center.set(0.5, 0); const y = altura(l.x, l.z); s.position.set(l.x, y + l.alt, l.z); scene.add(s); rotulos.push({ id, s });
  const p = mkBrillo(0xffe08a); p.scale.setScalar(5); p.position.set(l.x, y + 1, l.z); marcasMapa.add(p);
}
const sMeg = rotulo('Megacles'); sMeg.center.set(0.5, 0); sMeg.position.set(MEG.x, altura(MEG.x, MEG.z) + 3.6, MEG.z); scene.add(sMeg);

// ---------- estado ----------
const st = { plata: 6, con: 5, bon: 4, laz: 2, k: 0.1, kObj: 0.1, mapa: false, hablado: false, finMostrada: false };
const jug1 = { x: 5, z: -8, yaw: 0, dest: null };
const cam = { yaw: Math.PI, pit: 0.66, dist: 24, snap: true, tx: 0, ty: 0, tz: 0 };
let dentro = new Set();
const inicial = () => { for (const [id, l] of Object.entries(LUGARES)) if (Math.hypot(jug1.x - l.x, jug1.z - l.z) < l.r) dentro.add(id); };
if (ESCENA === 'megacles') { jug1.x = 1; jug1.z = -7.5; cam.yaw = Math.PI + 0.3; cam.dist = 20; cam.pit = 0.55; }
if (ESCENA === 'atardecer') { jug1.x = 17; jug1.z = -37; cam.yaw = Math.PI + 0.25; cam.pit = 0.55; cam.dist = 26; st.k = st.kObj = 0.92; st.hablado = true; }
if (ESCENA === 'mapa') { st.mapa = true; }
inicial();
jug.position.set(jug1.x, altura(jug1.x, jug1.z), jug1.z);

function jarra(id, nombre, n, hex) {
  const f = clamp(n / 8, 0.1, 1);
  $(id).innerHTML = `<svg viewBox="0 0 12 16"><defs><clipPath id="c${id}"><path d="M4 1h4v2.5c2.2.8 3.4 2.6 3.4 5.3 0 3.6-2.3 6.2-5.4 6.2S.6 12.4.6 8.8C.6 6.1 1.8 4.3 4 3.5z"/></clipPath></defs><path d="M4 1h4v2.5c2.2.8 3.4 2.6 3.4 5.3 0 3.6-2.3 6.2-5.4 6.2S.6 12.4.6 8.8C.6 6.1 1.8 4.3 4 3.5z" fill="#2b1c10" stroke="#e8cf94" stroke-width=".9"/><rect x="0" y="${15 - 14 * f}" width="12" height="16" fill="${hex}" clip-path="url(#c${id})"/></svg>${nombre} ${n}`;
}
function pintarMarcador() { jarra('j-con', 'Concordia', st.con, '#7fc27a'); jarra('j-bon', 'Bonanza', st.bon, '#e8c04a'); jarra('j-laz', 'Lazos', st.laz, '#d0705a'); $('plata').textContent = 'Plata ' + st.plata; }
pintarMarcador();

// ---------- bocadillo ----------
const bub = $('bocadillo'); let bubFuente = null, bubTimer = 0;
function abrirBocadillo(fuente, texto, frases) {
  clearTimeout(bubTimer); bubFuente = fuente; bub.querySelector('.quien').innerHTML = texto;
  const f = bub.querySelector('.frases'); f.innerHTML = '';
  for (const fr of frases) { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = fr.t + (fr.s ? `<small>${fr.s}</small>` : ''); b.addEventListener('click', (e) => { e.stopPropagation(); fr.f(); }); f.appendChild(b); }
  bub.classList.add('abierto'); requestAnimationFrame(() => bub.classList.add('visible'));
}
function cerrarBocadillo() { bub.classList.remove('visible'); bubFuente = null; setTimeout(() => { if (!bubFuente) bub.classList.remove('abierto'); }, 320); }
function responder(txt, auto = 3600) { clearTimeout(bubTimer); bub.querySelector('.quien').innerHTML = txt; bub.querySelector('.frases').innerHTML = ''; bubFuente = 'resp'; bubTimer = setTimeout(cerrarBocadillo, auto); }
function hablarMegacles() {
  abrirBocadillo('megacles', '<b>Megacles, del Caballo:</b> «Hace tiempo que nadie nos invita a cenar, Solón.»', [
    { t: 'Te daré la cena que pides', s: '−1 plata · el Caballo te debe una', f() { st.plata--; st.laz++; st.hablado = true; pintarMarcador(); avanzar(0.16); responder('<b>Megacles</b> sonríe: «Mi casa recordará tu mesa, Solón.»'); } },
    { t: 'Hoy no, Megacles', s: 'el Caballo se enfría', f() { st.con = Math.max(0, st.con - 1); st.hablado = true; pintarMarcador(); avanzar(0.16); responder('<b>Megacles</b> frunce el ceño: «Como quieras. Los del Caballo no olvidan.»'); } },
    { t: '¿Y qué me das tú?', s: 'quiere saber tu precio', f() { st.hablado = true; avanzar(0.16); responder('<b>Megacles</b> ríe: «Un voto en el Consejo, quizá. Hablemos con calma.»'); } },
  ]);
}
function avanzar(d) { st.kObj = clamp(st.kObj + d, 0, 1); }

// ---------- llegada a sitios ----------
function alLlegar(id) {
  avanzar(0.07);
  if (id === 'puerta') abrirBocadillo('puerta', 'La Puerta se abre al monte. <b>Salir al monte a caballo</b> <i>(próximamente)</i>.', [{ t: 'Quedarme en la ciudad', f: cerrarBocadillo }]);
  if (id === 'casa' && st.kObj >= 0.78 && !st.finMostrada) { st.finMostrada = true; $('tarjeta').style.display = 'block'; }
}
$('otra').addEventListener('click', () => { $('tarjeta').style.display = 'none'; st.finMostrada = false; st.kObj = 0.1; st.hablado = false; });

// ---------- entrada táctil ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const ptrs = new Map(); let pinch0 = 0, dist0 = 0, mov = 0, t0 = 0;
lienzo.addEventListener('pointerdown', (e) => { lienzo.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); mov = 0; t0 = performance.now(); if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); dist0 = cam.dist; } });
lienzo.addEventListener('pointermove', (e) => {
  const p = ptrs.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY;
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch0 > 0) cam.dist = clamp(dist0 * pinch0 / d, 8, 70); mov = 99; return; }
  mov += Math.abs(dx) + Math.abs(dy);
  if (mov > 8 && !st.mapa) { cam.yaw -= dx * 0.007; cam.pit = clamp(cam.pit + dy * 0.004, 0.12, 1.2); }
});
function fin(e) {
  const habia = ptrs.has(e.pointerId); ptrs.delete(e.pointerId);
  if (habia && e.type === 'pointerup' && ptrs.size === 0 && mov < 9 && performance.now() - t0 < 600) tocar(e.clientX, e.clientY);
}
lienzo.addEventListener('pointerup', fin); lienzo.addEventListener('pointercancel', fin);
lienzo.addEventListener('wheel', (e) => { e.preventDefault(); cam.dist = clamp(cam.dist * (1 + Math.sign(e.deltaY) * 0.1), 8, 70); }, { passive: false });
function tocar(cx, cy) {
  if (st.mapa) {
    let mejor = null, md = 60;
    for (const [id, l] of Object.entries(LUGARES)) { const v = new THREE.Vector3(l.x, altura(l.x, l.z) + 2, l.z).project(camera); const sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * innerHeight; const d = Math.hypot(sx - cx, sy - cy); if (d < md) { md = d; mejor = id; } }
    if (mejor) saltar(mejor); return;
  }
  ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  const h = ray.intersectObject(terreno)[0]; if (!h) return;
  if (altura(h.point.x, h.point.z) < 0.4) return;
  jug1.dest = [h.point.x, h.point.z];
}
function saltar(id) {
  const l = LUGARES[id]; $('fundido').style.opacity = 1;
  setTimeout(() => { jug1.x = l.x + 2; jug1.z = l.z + 4; jug1.dest = null; dentro = new Set(); st.mapa = false; cam.snap = true; actualizarBoton(); $('fundido').style.opacity = 0; }, 480);
}
function actualizarBoton() { $('mapa').style.borderColor = st.mapa ? '#ffd878' : '#e8cf94'; $('mapa').setAttribute('aria-label', st.mapa ? 'Cerrar el mapa' : 'Ver el mapa de la ciudad'); }
$('mapa').addEventListener('click', () => { st.mapa = !st.mapa; cam.snap = false; actualizarBoton(); });
actualizarBoton();

// ---------- cielo y luz según el sol ----------
const C = (h) => new THREE.Color(h);
const PAL = [ // k = 0 mañana, 0.5 mediodía, 1 atardecer
  { top: C(0x78aadc), hor: C(0xf4dcc2), sol: C(0xffe2b0), hl: C(0xfff0dc), hs: 1.5, ds: 2.4, fog: C(0xf1d9bc) },
  { top: C(0x5b9be4), hor: C(0xd2e4f2), sol: C(0xfff4dd), hl: C(0xf0f6ff), hs: 1.7, ds: 2.9, fog: C(0xd8e6ef) },
  { top: C(0x4f64a8), hor: C(0xf0bb7c), sol: C(0xffb45a), hl: C(0x93a8dc), hs: 1.6, ds: 2.4, fog: C(0xe0b88c) },
];
const ca = { top: new THREE.Color(), hor: new THREE.Color(), sol: new THREE.Color(), hl: new THREE.Color(), fog: new THREE.Color() };
function actualizarCielo(k) {
  const i = k < 0.5 ? 0 : 1, t = k < 0.5 ? k / 0.5 : (k - 0.5) / 0.5, A = PAL[i], B = PAL[i + 1];
  ca.top.copy(A.top).lerp(B.top, t); ca.hor.copy(A.hor).lerp(B.hor, t); ca.sol.copy(A.sol).lerp(B.sol, t); ca.hl.copy(A.hl).lerp(B.hl, t); ca.fog.copy(A.fog).lerp(B.fog, t);
  const hs = lerp(A.hs, B.hs, t), ds = lerp(A.ds, B.ds, t);
  const el = (k < 0.5 ? lerp(24, 60, sstep(0, 0.5, k)) : lerp(60, 6, sstep(0.5, 1, k))) * Math.PI / 180, az = lerp(-1.1, 1.1, k);
  const d = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  cieloMat.uniforms.uTop.value.copy(ca.top); cieloMat.uniforms.uHor.value.copy(ca.hor); cieloMat.uniforms.uSol.value.copy(d); cieloMat.uniforms.uSolCol.value.copy(ca.sol);
  marMat.uniforms.uSol.value.copy(d); marMat.uniforms.uSolCol.value.copy(ca.sol); marMat.uniforms.uHor.value.copy(ca.hor); marMat.uniforms.uFog.value.copy(ca.fog);
  scene.fog.color.copy(ca.fog); hemi.color.copy(ca.hl); hemi.intensity = hs; sol.color.copy(ca.sol); sol.intensity = ds;
  sol.position.set(jug.position.x + d.x * 80, d.y * 80, jug.position.z + d.z * 80); sol.target.position.copy(jug.position);
}

// ---------- calidad automática ----------
const NIVELES = [{ pr: Math.min(window.devicePixelRatio || 1, 2), etq: 'alta' }, { pr: 1, etq: 'alta' }, { pr: 0.75, etq: 'media' }, { pr: 0.5, etq: 'baja' }, { pr: 0.5, etq: 'baja', f30: true }];
let nivel = 0, ema = 16.7, nFot = 0, ultimo = performance.now(), ultimoRender = 0, fpsAcc = 0, fpsN = 0;
function aplicarTamano() {
  const w = innerWidth, h = innerHeight, vert = w / h < 1;
  const pr = Math.min(NIVELES[nivel].pr, Math.sqrt(2.1e6 / (w * h)));
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = vert ? 70 : 52; camera.updateProjectionMatrix();
  $('calidad').textContent = 'Calidad: ' + NIVELES[nivel].etq;
}
addEventListener('resize', aplicarTamano);
function vigilar(dtMs) { if (FIJA) return; nFot++; ema = lerp(ema, dtMs, 0.08); if (nFot > 90 && nFot % 45 === 0 && ema > 24 && nivel < NIVELES.length - 1) { nivel++; ema = 16.7; nFot = 20; aplicarTamano(); } }
aplicarTamano();

// ---------- bucle ----------
const mira = new THREE.Vector3(), cp = new THREE.Vector3(), tmpV = new THREE.Vector3();
let tt = 0; window.__pl9 = { fps: 0, k: 0 };
const _ini = performance.now();
function render(ahora) {
  requestAnimationFrame(render);
  const dtMs = ahora - ultimo; if (NIVELES[nivel].f30 && ahora - ultimoRender < 31) return;
  ultimo = ahora; ultimoRender = ahora; vigilar(dtMs);
  const dt = Math.min(dtMs / 1000, 0.1); tt += dt;
  fpsAcc += dtMs; fpsN++; if (fpsAcc > 1000) { window.__pl9.fps = Math.round(fpsN * 1000 / fpsAcc); fpsAcc = 0; fpsN = 0; }
  if (ahora - _ini > 300 && $('fundido').dataset.listo !== '1') { $('fundido').dataset.listo = '1'; $('fundido').style.opacity = 0; }

  // andar
  let anda = false;
  if (jug1.dest && !st.mapa) {
    const dx = jug1.dest[0] - jug1.x, dz = jug1.dest[1] - jug1.z, d = Math.hypot(dx, dz);
    if (d < 0.25) jug1.dest = null; else {
      const paso = Math.min(8 * dt, d), nx = jug1.x + dx / d * paso, nz = jug1.z + dz / d * paso;
      if (altura(nx, nz) < 0.35) jug1.dest = null; else { jug1.x = nx; jug1.z = nz; anda = true; let da = Math.atan2(dx, dz) - jug1.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); jug1.yaw += da * Math.min(1, dt * 10); }
    }
  }
  jug.position.set(jug1.x, altura(jug1.x, jug1.z) + (anda ? Math.abs(Math.sin(tt * 11)) * 0.08 : 0), jug1.z); jug.rotation.y = jug1.yaw;
  cuerpoJ.rotation.z = anda ? Math.sin(tt * 11) * 0.05 : 0;

  // llegadas y conversación
  if (!st.mapa) {
    for (const [id, l] of Object.entries(LUGARES)) {
      const d = Math.hypot(jug1.x - l.x, jug1.z - l.z);
      if (d < l.r && !dentro.has(id)) { dentro.add(id); alLlegar(id); } else if (d > l.r * 1.6) dentro.delete(id);
    }
    const dm = Math.hypot(jug1.x - MEG.x, jug1.z - MEG.z);
    if (!st.hablado && dm < 6.5 && !bubFuente) hablarMegacles();
    if (bubFuente === 'megacles' && dm > 13) cerrarBocadillo();
    if (bubFuente === 'puerta' && Math.hypot(jug1.x - LUGARES.puerta.x, jug1.z - LUGARES.puerta.z) > 12) cerrarBocadillo();
    if (!st.hablado) meg.rotation.y = Math.atan2(jug1.x - MEG.x, jug1.z - MEG.z);
  }
  // sol
  st.k = lerp(st.k, st.kObj, Math.min(1, dt * 1.6)); window.__pl9.k = st.k; actualizarCielo(st.k);
  marMat.uniforms.uT.value = tt;
  if (LUGARES.puerto.barco) { const b = LUGARES.puerto.barco; b.position.y = 0.1 + Math.sin(tt * 1.3) * 0.08; b.rotation.z = Math.sin(tt * 1.1) * 0.03; }
  // halo de Megacles y casa
  const late = 0.5 + 0.5 * Math.sin(tt * 3);
  haloMeg.visible = columna.visible = sMeg.visible = !st.hablado && !st.mapa; haloMeg.scale.setScalar(4 + late * 1.6); haloMeg.material.opacity = 0.6 + late * 0.4; columna.material.opacity = 0.1 + late * 0.12;
  const noche = sstep(0.7, 0.95, st.k);
  brilloCasa.scale.setScalar(0.01 + noche * (6 + late * 1.5)); ventanaCasa.material.color.setHex(noche > 0.3 ? 0xffc060 : 0x6a5a40);
  // rótulos y mapa
  const vert = camera.aspect < 1, esc = (vert ? 0.06 : 0.075) * (st.mapa ? 1.1 : 1);
  const vp = new THREE.Vector3();
  for (const { id, s } of rotulos) { vp.copy(s.position).project(camera); s.visible = vp.z < 1 && Math.abs(vp.x) < 0.9 && vp.y < 1 - 2 * 62 / innerHeight && vp.y > -0.92; s.scale.set(esc * 3.33, esc, 1); s.material.opacity = id === 'casa' && noche > 0.3 ? 1 : 0.95; }
  { const vis = rotulos.filter((r) => r.s.visible).map((r) => ({ r, p: r.s.position.clone().project(camera), d: r.s.position.distanceTo(camera.position) }));
    for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) { const A = vis[i], B = vis[j]; if (!A.r.s.visible || !B.r.s.visible) continue;
      if (Math.abs(A.p.x - B.p.x) * innerWidth / 2 < 110 && Math.abs(A.p.y - B.p.y) * innerHeight / 2 < 34) (A.d > B.d ? A : B).r.s.visible = false; } }
  sMeg.scale.set(esc * 3.33 * 0.9, esc * 0.9, 1);
  marcasMapa.visible = st.mapa; marcaJug.position.set(jug1.x, altura(jug1.x, jug1.z) + 2, jug1.z); anilloJ.visible = !st.mapa;
  // cámara
  const alvo = st.mapa ? { x: 0, y: 0, z: -18 } : { x: jug.position.x, y: jug.position.y + 1.6, z: jug.position.z };
  if (cam.snap) { cam.tx = alvo.x; cam.ty = alvo.y; cam.tz = alvo.z; } else { const kk = Math.min(1, dt * 4); cam.tx = lerp(cam.tx, alvo.x, kk); cam.ty = lerp(cam.ty, alvo.y, kk); cam.tz = lerp(cam.tz, alvo.z, kk); }
  if (st.mapa) { const alto = vert ? 170 : 112; cp.set(0, alto, 12); } else cp.set(cam.tx + Math.sin(cam.yaw) * Math.cos(cam.pit) * cam.dist, cam.ty + Math.sin(cam.pit) * cam.dist, cam.tz + Math.cos(cam.yaw) * Math.cos(cam.pit) * cam.dist);
  if (!st.mapa) cp.y = Math.max(cp.y, altura(cp.x, cp.z) + 2);
  if (cam.snap) camera.position.copy(cp); else camera.position.lerp(cp, Math.min(1, dt * (st.mapa ? 3 : 6)));
  if (st.mapa || !vert) mira.set(cam.tx, cam.ty, cam.tz); else { const fx = cam.tx - Math.sin(cam.yaw) * 34, fz = cam.tz - Math.cos(cam.yaw) * 34; mira.set(fx, Math.max(altura(fx, fz), 0) + 1, fz); }
  camera.lookAt(mira); cam.snap = false;
  cielo.position.copy(camera.position);
  renderer.render(scene, camera);
}
if (ESCENA === 'mapa') { camera.position.set(0, innerWidth / innerHeight < 1 ? 170 : 112, 12); cam.snap = true; }
requestAnimationFrame(render);
