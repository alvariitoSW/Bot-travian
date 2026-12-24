/* AQVILA · GM44c: el soldado nuevo (de la maqueta gobierno/maquetas/soldado-rome2) en las batallas.
   Malla con huesos y movimientos horneados en una textura; una tropa = N hombres en una sola llamada de dibujo.
   Cada soldado viene en cuatro niveles de detalle ('', _lejos, _muylejos, _fondo); quien lo pinta elige el nivel por tamaño en pantalla.
   Arte: cuerpo, esqueleto y pesos de MakeHuman 1.3.2 (CC0 1.0); movimientos de Quaternius Universal Animation Library 1 y 2 (CC0 1.0);
   equipo, ropa y texturas hechos por código en el proyecto. Licencia en assets/soldados/LICENSE.txt.
   Sin cartón plano (impostores): una figura del juego vale por varios hombres y no pasan de ~700. El cartón, solo en batallas de miles.
   Sin mapas de sombra: la batalla usa círculos planos en el suelo. */
import { THREE } from './models.js';
import { hazYelmo, puntosCabeza, crearYelmos } from './yelmo.js';
import { crearCapa } from './capa.js';
import { agarres, cierraMalla } from './manos.js';
import { hazPosturas, anadeTestudo, MANERAS, anadeMocap, astaDe, escudoDe } from './testudo.js';
import { hazMovimientos } from './movimientos.js';
const AQUI = new URL('../../assets/soldados/', import.meta.url).href;
/* UNA-2 · lo más fino del muro de hoplitas (gobierno/maquetas/muro), para todos los de la batalla:
   · yelmo: el corintio hecho por código (yelmo.js), medido sobre la cabeza del soldado fino; el yelmo viejo del modelo (un «huevo») se quita.
     Solo el hoplita: el falangita ya trae su yelmo (tracio/calcídico, el de su época), y el corintio sobre él sería un error de siglo.
   · capa: la clámide (capa.js), de los hombros a la cintura, del color del bando; ondea y se queda atrás al andar.
   · manos: los dedos cierran tangentes al asta (y a la antilabé del aspis, o a la sarisa con las dos manos) en vez de meterse en ella (manos.js);
     los niveles sin dedos llevan el mismo puño en la malla.
   Yelmo y capa, en los dos niveles cercanos ('' y '_lejos'); van colgados de la malla de la tropa y comparten con ella matrices, cuadros y suerte
   de cada hombre: quien pinta no hace nada más. ?equipo=0 lo apaga (para comparar). */
export const EQUIPO = { hoplita: { yelmo: true, capa: true, manos: true }, falangita: { yelmo: false, capa: true, manos: true } };
const SIN_EQUIPO = typeof location !== 'undefined' && /[?&]equipo=0/.test(location.search);
const YELMO_VIEJO = ['yelmo_cuenco', 'yelmo_nuca', 'yelmo_carrillera', 'yelmo_cresta'];
function piezasDe(j, idx) { const o = {}; let t = 0; for (const [nom, k] of Object.entries(j.piezas || {})) { o[nom] = [t, k]; t += k; } return o; }   /* nombre -> [primer triángulo, cuántos] */
function verticesDe(j, idx) { const o = {}; for (const [nom, [t, k]] of Object.entries(piezasDe(j))) { const s = new Set(); for (let q = t * 3; q < (t + k) * 3; q++) s.add(idx[q]); o[nom] = [...s]; } return o; }
/* las manos en la textura de huesos (copia propia de este soldado): cada falange va con su muñeca y el agarre medido (K, reposo); los
   metacarpos, con la muñeca. Matrices 3×4 por filas, en medio flotante */
const mul12 = (A, B) => { const o = new Array(12); for (let r = 0; r < 3; r++) { const a = A[r * 4], b = A[r * 4 + 1], c = A[r * 4 + 2]; o[r * 4] = a * B[0] + b * B[4] + c * B[8]; o[r * 4 + 1] = a * B[1] + b * B[5] + c * B[9]; o[r * 4 + 2] = a * B[2] + b * B[6] + c * B[10]; o[r * 4 + 3] = a * B[3] + b * B[7] + c * B[11] + A[r * 4 + 3]; } return o; };
function manosEnTabla(crudo, huesos, cuadros, K) {
  const nb = huesos.length, h2f = THREE.DataUtils.fromHalfFloat, f2h = THREE.DataUtils.toHalfFloat, ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], lista = [];
  huesos.forEach((n, h) => { const m = /^(finger\d-\d|metacarpal\d)\.([LR])$/.exec(n); if (m) lista.push([h, huesos.indexOf('wrist.' + m[2]), K.get(h) || ID]); });
  for (let f = 0; f < cuadros; f++) for (const [h, w, Kh] of lista) {
    const bw = (f * nb + w) * 12, W = new Array(12); for (let k = 0; k < 12; k++) W[k] = h2f(crudo[bw + k]);
    const M = mul12(W, Kh), b = (f * nb + h) * 12; for (let k = 0; k < 12; k++) crudo[b + k] = f2h(M[k]);
  }
}
export const NIVELES = ['', '_lejos', '_muylejos', '_fondo'];

const V_CAB = `attribute vec4 aSkinI; attribute vec4 aSkinW; attribute float aSet;
attribute vec3 aCuadro; attribute vec4 aVar; attribute float aMuestra;
#ifdef AQVILA_CONTACTOS
  attribute vec4 aDesvio; attribute vec3 aPuno; attribute vec4 aPies; uniform vec4 uPiernas;
  /* el pie clavado: la pierna se inclina desde la cadera hasta donde pisa. Cada par guarda avance de lado (con lo que se alza, en cuartos de cm) y de frente */
  vec3 pisar(float a, float z){ float n = floor(a * 0.5 + 0.5); return vec3(a - 2.0 * n, n * 0.0025, abs(z) > 0.9 ? 0.0 : z); }
  float deLa(vec2 r){ vec4 d = step(vec4(r.x - 0.5), aSkinI) * step(aSkinI, vec4(r.y + 0.5)); return dot(d, aSkinW); }
  vec3 apoyo(float y){ return aSet > 0.5 ? vec3(0.0) : (pisar(aPies.x, aPies.y) * deLa(uPiernas.xy) + pisar(aPies.z, aPies.w) * deLa(uPiernas.zw)) * clamp((0.88 - y) / 0.79, 0.0, 1.0); }
#else
  #define aDesvio vec4(0.0)
  #define aPuno vec3(0.0)
  #define apoyo(y) vec3(0.0)
#endif
vec3 desviar(vec3 v){return v+2.0*cross(aDesvio.xyz,cross(aDesvio.xyz,v)+aDesvio.w*v);}
uniform sampler2D uHuesos; uniform vec4 uCab; uniform vec3 uTiroC; uniform vec3 uTiroN; varying vec4 vVar; varying vec3 vObj; varying float vHer;
mat4 hueso(float h, int f) { int x = int(h + 0.5) * 3; vec4 a = texelFetch(uHuesos, ivec2(x, f), 0), b = texelFetch(uHuesos, ivec2(x + 1, f), 0), c = texelFetch(uHuesos, ivec2(x + 2, f), 0);
  return mat4(vec4(a.x, b.x, c.x, 0.0), vec4(a.y, b.y, c.y, 0.0), vec4(a.z, b.z, c.z, 0.0), vec4(a.w, b.w, c.w, 1.0)); }
mat4 piel(int f) { mat4 m = hueso(aSkinI.x, f) * aSkinW.x; if (aSkinW.y > 0.0) m += hueso(aSkinI.y, f) * aSkinW.y; if (aSkinW.z > 0.0) m += hueso(aSkinI.z, f) * aSkinW.z; if (aSkinW.w > 0.0) m += hueso(aSkinI.w, f) * aSkinW.w; return m; }
/* 24/12: la fila puede llevar decimales: se mezcla con la siguiente, también durante un fundido (antes, al cambiar de gesto se iba a saltos de 1/30 s) */
mat4 pielF(float f) { float i = floor(f + 0.001), r = f - i; mat4 m = piel(int(i + 0.5)); if (r > 0.004) m = m * (1.0 - r) + piel(int(i + 1.5)) * r; return m; }
`;
const V_SK = `mat4 sk = pielF(aCuadro.x); if (aCuadro.z > 0.001) { mat4 s2 = pielF(aCuadro.y); sk = sk * (1.0 - aCuadro.z) + s2 * aCuadro.z; }
  /* cada hombre, su cabeza: algo más ancha, más larga o más honda (el yelmo va con ella) */
  float wc = 0.0; if (abs(aSkinI.x - uCab.w) < 0.5) wc += aSkinW.x; if (abs(aSkinI.y - uCab.w) < 0.5) wc += aSkinW.y; if (abs(aSkinI.z - uCab.w) < 0.5) wc += aSkinW.z; if (abs(aSkinI.w - uCab.w) < 0.5) wc += aSkinW.w;
  vec3 fc = vec3(0.94 + 0.12 * fract(aVar.z * 23.7), 0.96 + 0.09 * fract(aVar.y * 31.3), 0.95 + 0.10 * fract(aVar.x * 17.9)); vec3 pcab = uCab.xyz + (position - uCab.xyz) * mix(vec3(1.0), fc, wc);
  /* agarre de tiro (clip 'lanzar2'): con el bit 8 de la muestra, el arma de la mano (conjunto 1) gira media vuelta en la palma y queda con la punta hacia el meñique. Sin triángulos de más */
  float gira = (abs(aSet - 1.0) < 0.5 && mod(floor(aMuestra / 8.0 + 0.001), 2.0) > 0.5) ? 1.0 : 0.0; vec3 n0 = normal;
  if (gira > 0.5) { vec3 dq = pcab - uTiroC; pcab = uTiroC + 2.0 * uTiroN * dot(uTiroN, dq) - dq; n0 = 2.0 * uTiroN * dot(uTiroN, n0) - n0; }
  float oculto = (aSet > 0.5 && mod(floor(aMuestra / exp2(aSet - 1.0) + 0.001), 2.0) < 0.5) ? 0.0 : 1.0;`;
const F_CAB = `varying vec4 vVar; varying vec3 vObj; varying float vHer; uniform sampler2D uMasc; uniform float uHayMasc; uniform vec3 uTela[6]; uniform vec3 uEscudo[4]; uniform vec3 uPiel[2]; uniform vec3 uPelo[2]; uniform vec3 uBarba;
float ruido(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float n = dot(i, vec3(1.0, 57.0, 113.0));
  vec4 a = fract(sin(vec4(n, n + 1.0, n + 57.0, n + 58.0)) * 43758.5453), b = fract(sin(vec4(n + 113.0, n + 114.0, n + 170.0, n + 171.0)) * 43758.5453);
  vec4 m = mix(a, b, f.z); vec2 q = mix(m.xy, m.zw, f.y); return mix(q.x, q.y, f.x); }
/* 24/12: las heridas se ven. Una mancha en cada sitio (1 muslo, 2 pecho, 4 vientre, 8 cara y cuello) que chorrea hacia abajo */
float mancha(vec3 c, float r, float n) { vec3 d = vObj - c; d.y *= d.y < 0.0 ? 0.36 : 1.25; return smoothstep(r, r * 0.55, length(d) + (n - 0.5) * r * 0.9); }
float sangra(float n) { float h = vHer + 0.01, s = 0.0; if (mod(h, 2.0) >= 1.0) s = max(s, mancha(vec3(0.13, 0.66, 0.09), 0.15, n)); if (mod(floor(h / 2.0), 2.0) >= 1.0) s = max(s, mancha(vec3(0.10, 1.33, 0.10), 0.15, n));
  if (mod(floor(h / 4.0), 2.0) >= 1.0) s = max(s, mancha(vec3(0.05, 1.08, 0.13), 0.18, n)); if (mod(floor(h / 8.0), 2.0) >= 1.0) s = max(s, mancha(vec3(0.03, 1.53, 0.09), 0.095, n)); return s; }
`;
const F_COLOR = `#include <map_fragment>
#ifdef USE_MAP
  if (uHayMasc > 0.5) { vec4 mk = texture2D(uMasc, vMapUv);
    float pelo = min(mk.r, mk.b), barba = clamp(min(mk.r, mk.g) * 2.0 - pelo * 2.0, 0.0, 1.0); mk.r = max(mk.r - max(pelo, min(mk.r, mk.g)), 0.0); mk.b = max(mk.b - pelo, 0.0);
    int it = int(floor(vVar.x * 5.999)); vec3 tela = uTela[it];
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * tela * 2.2, mk.r);
    diffuseColor.rgb *= mix(vec3(1.0), mix(uPiel[0], uPiel[1], vVar.y), mk.g);
    float h1 = fract(vVar.z * 17.3 + vVar.y * 5.1), h2 = fract(vVar.x * 13.7 + vVar.w * 9.1); vec3 tono = mix(uPelo[0], uPelo[1], h1 * h1);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * tono, pelo); diffuseColor.rgb = mix(diffuseColor.rgb, uBarba * tono, barba * smoothstep(0.25, 0.95, h2) * 0.75);
    int ie = int(floor(vVar.w * 3.999)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * uEscudo[ie] * 2.2, mk.b); }
#endif
  { float alto = vObj.y; float n = ruido(vObj * 9.0 + vVar.z * 31.0) * 0.6 + ruido(vObj * 31.0 + vVar.z * 7.0) * 0.4;
    float barro = smoothstep(0.55, 0.0, alto) * (0.35 + 0.65 * vVar.z) * smoothstep(0.25, 0.75, n + 0.25 * (1.0 - alto));
    float polvo = (0.16 + 0.34 * vVar.z) * smoothstep(0.3, 0.8, n); diffuseColor.rgb *= 0.86 + 0.24 * fract(vVar.z * 7.31 + vVar.x * 3.7);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.19, 0.14, 0.09), clamp(barro * 0.85 + polvo * 0.5, 0.0, 0.9));
    if (vHer > 0.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.20, 0.010, 0.008), 0.88 * sangra(ruido(vObj * 38.0 + vVar.z * 11.0))); }`;

/* BT7: los dos niveles lejanos, ligeros: luz sencilla, sin ruido por píxel y con dos huesos por vértice. De lejos no se nota y la tarjeta trabaja bastante menos */
const F_COLOR_L = F_COLOR.slice(0, F_COLOR.indexOf('#endif')) + '#endif\n  diffuseColor.rgb = mix(diffuseColor.rgb * (0.86 + 0.24 * fract(vVar.z * 7.31 + vVar.x * 3.7)), vec3(0.19, 0.14, 0.09), smoothstep(0.55, 0.0, vObj.y) * (0.15 + 0.3 * vVar.z) + 0.05 * vVar.z); if (vHer > 0.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.20, 0.010, 0.008), 0.8 * sangra(0.5));';
const LIGEROS = typeof location === 'undefined' || !/[?&]ligeros=0/.test(location.search);
function dosHuesos(g) {
  const I = g.attributes.aSkinI.array, W = g.attributes.aSkinW.array;
  for (let v = 0; v < W.length; v += 4) {
    let a = 0, b = -1; for (let k = 1; k < 4; k++) if (W[v + k] > W[v + a]) a = k; for (let k = 0; k < 4; k++) if (k !== a && (b < 0 || W[v + k] > W[v + b])) b = k;
    const ia = I[v + a], ib = I[v + b], s = W[v + a] + W[v + b] || 1, wa = Math.round(W[v + a] / s * 255);
    I[v] = ia; I[v + 1] = ib; I[v + 2] = I[v + 3] = 0; W[v] = wa; W[v + 1] = 255 - wa; W[v + 2] = W[v + 3] = 0;
  }
}
/* 24/12 · sombra de verdad de los de cerca: el mismo hombre, con sus huesos, visto desde el sol. La enciende la batalla (ui-mando.js, SOMBRA) */
function matSombra(u) {
  const mat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); sh.vertexShader = V_CAB + sh.vertexShader.replace('#include <begin_vertex>', V_SK.replace('vec3 n0 = normal;', 'vec3 n0 = vec3(0.0, 1.0, 0.0);') + '\n vec3 transformed = (sk * vec4(pcab, 1.0)).xyz * oculto; vVar = aVar; vObj = pcab; vHer = aSet > 0.5 ? 0.0 : floor(aMuestra / 256.0 + 0.001);'); };
  mat.customProgramCacheKey = () => 'gm45-sombra'; return mat;
}
function parche(mat, u, ligero) {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = V_CAB + sh.vertexShader
      .replace('#include <beginnormal_vertex>', V_SK + '\n bool desv = aSet > 0.5 && aSet < 2.5 && aDesvio.w > 0.0; vec3 objectNormal = normalize(mat3(sk) * n0); if(desv) objectNormal=desviar(objectNormal);')
      .replace('#include <begin_vertex>', '\n vec3 transformed = (sk * vec4(pcab, 1.0)).xyz; if(desv) transformed=aPuno+desviar(transformed-aPuno); transformed+=apoyo(position.y); transformed*=oculto; vVar = aVar; vObj = pcab; vHer = aSet > 0.5 ? 0.0 : floor(aMuestra / 256.0 + 0.001);');
    sh.fragmentShader = F_CAB + sh.fragmentShader.replace('#include <map_fragment>', ligero ? F_COLOR_L : F_COLOR)
      /* el sol de refilón en el metal salía blanco puro (el cubrenuca del yelmo): el brillo tiene tope y conserva su color */
      .replace('#include <opaque_fragment>', '{ float bri = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)), top = ' + (ligero ? '0.7' : 'mix(0.7, 0.3, metalnessFactor)') + '; if (bri > top) outgoingLight *= (top + (bri - top) * 0.08) / bri; }\n if (!gl_FrontFacing) outgoingLight = max(outgoingLight, vec3(0.055, 0.036, 0.02));\n#include <opaque_fragment>')   /* por dentro de la ropa, sombra parda: en negro puro parecía un agujero al arrodillarse */;
  };
  mat.customProgramCacheKey = () => 'gm46-soldado' + (ligero ? '-l' : '');
  return mat;
}
const TELAS = ['#8f2f22', '#a03a26', '#7a2a24', '#983624', '#a8946c', '#94452c'], ESCUDOS = ['#8f2a20', '#9c3324', '#7d2620', '#a23a22'];
async function imagen(url, srgb) { try { const t = await new THREE.TextureLoader().loadAsync(url); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; } catch (e) { return null; } }

/* Colores por pueblo: telas, escudos, piel (de la más clara a la más morena), pelo y barba. Sin entrada: los de la legión. */
export const PUEBLOS = { libio: { pelo: [[0.30, 0.27, 0.26], [0.95, 0.82, 0.70]], barba: [0.09, 0.07, 0.05], telas: ['#6a2c5a', '#7d3348', '#cfc3a4', '#8a3a2a', '#56284e', '#b8a070'], escudos: ['#5a2a5c', '#8a3a28', '#c8b88e', '#3e2c5c'], piel: [[0.96, 0.86, 0.78], [0.70, 0.57, 0.48]] },
  galo: { pelo: [[0.50, 0.42, 0.34], [1.12, 1.02, 0.92]], barba: [0.42, 0.33, 0.20], telas: ['#3f5f7a', '#5a7a4a', '#9a7a3a', '#8a4a30', '#6a5a7a', '#4a6a6a'], escudos: ['#2f5a84', '#3f7a4a', '#b08a2a', '#8f2f22'], piel: [[1.06, 0.99, 0.95], [0.88, 0.78, 0.72]] } };
/* GM44d: más pueblos. Los colores son licencia de juego salvo lo que se dice; piel y pelo, de los mediterráneos (como el libio, algo más claros). */
{ const MED = { pelo: [[0.34, 0.30, 0.28], [1.0, 0.86, 0.72]], barba: [0.10, 0.08, 0.06], piel: [[1.0, 0.91, 0.84], [0.76, 0.63, 0.54]] };
  Object.assign(PUEBLOS, {
    griego: { ...MED, telas: ['#8a3a2a', '#a8946c', '#3f4f7a', '#7a6a4a', '#9a4a2a', '#cfc3a4'], escudos: ['#b08a3a', '#9a7a3a', '#8a3a2a', '#3a4a6a'] },      /* aspis de bronce o pintada: licencia de juego */
    sagrada: { ...MED, telas: ['#cfc3a4', '#e0d8c0', '#6a2c5a', '#b8a070', '#56284e', '#d8ccb0'], escudos: ['#5a2a5c', '#c8b88e', '#3e2c5c', '#b08a3a'] },  /* púrpura de Tiro y lino: licencia de juego */
    milicia: { ...MED, telas: ['#7a6a52', '#8a7a5e', '#6a5a44', '#9a8a6a', '#5e5040', '#a8946c'], escudos: ['#6a5a40', '#7a6448', '#5a4a36', '#8a7454'] },  /* lana sin teñir: licencia de juego */
    ibero: { ...MED, telas: ['#6a2c5a', '#7d3348', '#56284e', '#6a2c5a', '#7d3348', '#56284e'], escudos: ['#7a5a3a', '#8a3a28', '#5a4a3a', '#9a7a4a'] },   /* la túnica es blanca fija en la malla (Polibio 3.114); aquí solo orla y caetra */
    hondero: { ...MED, telas: ['#a8946c', '#8a7a5e', '#cfc3a4', '#7a6a52', '#9a8a6a', '#b8a070'], escudos: ['#7a6448', '#6a5a40', '#8a7454', '#5a4a36'] },  /* baleares: lana parda, licencia de juego */
    peltasta: { ...MED, telas: ['#8a3a2a', '#6a5a7a', '#a8946c', '#3f5f7a', '#9a7a3a', '#7a3a3a'], escudos: ['#9a7a4a', '#8a6a3a', '#a8885a', '#7a5a32'] } });  /* zeira de colores y pelte de mimbre: licencia de juego */
  PUEBLOS.falangita = PUEBLOS.griego; PUEBLOS.hoplita = PUEBLOS.griego; }
/* pueblos que forman con Roma: llevan su color en el bando del jugador */
export const ROMANOS = new Set(['hastatus', 'triario', 'velite']);
/* telas y escudos en la gama de un color de bando (para el pueblo que lucha en el otro bando) */
export function gama(color, base = {}) {
  const c = new THREE.Color(color), t = k => '#' + c.clone().multiplyScalar(k).getHexString();
  return Object.assign({}, base, { telas: [0.8, 0.9, 0.72, 0.85, 0.95, 0.68].map(t), escudos: [0.85, 0.95, 0.75, 0.9].map(t) });
}

/* GM44d: movimientos compartidos. Si el .json trae 'anim', los movimientos están en assets/soldados/<anim>.bin (los mismos para todos
   los soldados con ese juego y esos huesos): se bajan una vez y todas las tropas y niveles usan UNA textura, con cuenta de usos. */
const MOVS = new Map();      /* nombre -> { prom: Promise<{ crudo, tex }>, usos } */
function tomarMov(nom, nb, cuadros, clave = nom, prepara = null) {   /* UNA-2: con «prepara», una copia propia (clave aparte) retocada antes de subirla */
  let m = MOVS.get(clave);
  if (!m) { m = { usos: 0, prom: fetch(AQUI + nom + '.bin').then(r => { if (!r.ok) throw new Error(nom); return r.arrayBuffer(); }).then(buf => {
      const crudo = new Uint16Array(buf); if (crudo.length !== cuadros * nb * 12) throw new Error(nom + ': tamaño'); if (prepara) prepara(crudo);
      const tex = new THREE.DataTexture(crudo, nb * 3, cuadros, THREE.RGBAFormat, THREE.HalfFloatType);
      tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true; return { crudo, tex }; }) };
    MOVS.set(clave, m); m.prom.catch(() => { if (MOVS.get(clave) === m) MOVS.delete(clave); }); }      /* si no baja, se podrá pedir otra vez */
  return m.prom.then(v => { m.usos++; return { ...v, m }; });
}
function soltarMov(m) { if (!m || --m.usos > 0) return; for (const [k, v] of MOVS) if (v === m) MOVS.delete(k); m.prom.then(v => v.tex.dispose(), () => {}); }

/* GM44d: alto del hombre sin las armas largas (la sarisa pasa de 3,9 m): lo más alto por debajo de 2,3 m (un penacho no llega) */
function altoCuerpo(po, y0) { let y = y0; for (let i = 0; i < po.count; i++) { const v = po.getY(i); if (v < 2.3 && v > y) y = v; } return y - y0; }
async function uno(nombre, o, eq = null, eq0 = false) {   /* eq0: lo pide la batalla (BT7: niveles lejanos ligeros) */
  const j = await (await fetch(AQUI + nombre + '.json')).json(), buf = await (await fetch(AQUI + nombre + '.bin')).arrayBuffer(), n = j.verts, off = j.off;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buf, off.pos, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf, off.nor, n * 3), 3, true));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(buf, off.uv, n * 2), 2));
  g.setAttribute('aSkinI', new THREE.BufferAttribute(new Uint8Array(buf, off.si, n * 4), 4)); g.setAttribute('aSkinW', new THREE.BufferAttribute(new Uint8Array(buf, off.sw, n * 4), 4, true));
  g.setAttribute('aSet', new THREE.BufferAttribute(new Uint8Array(buf, off.set, n), 1));
  g.setIndex(new THREE.BufferAttribute(j.idx32 ? new Uint32Array(buf, off.idx, j.tris * 3) : new Uint16Array(buf, off.idx, j.tris * 3), 1));
  const nb = j.huesos.length; let crudo, anim, mov = null;
  /* UNA-2: el agarre de las manos (solo el nivel con dedos); con él, este soldado lleva su propia copia de los movimientos */
  let AG = null; if (eq && eq.manos && j.huesos.includes('finger2-1.R')) try { AG = agarres({ j, geo: g }); } catch (e) { AG = null; }
  if (j.anim) ({ crudo, tex: anim, m: mov } = AG ? await tomarMov(j.anim, nb, j.cuadros, j.anim + '|manos:' + nombre, c => manosEnTabla(c, j.huesos, j.cuadros, AG.K)) : await tomarMov(j.anim, nb, j.cuadros));      /* desde aquí cuenta un uso: lo devuelve soltarSoldado */
  else { crudo = new Uint16Array(buf, off.anim, j.cuadros * nb * 12); anim = new THREE.DataTexture(crudo, nb * 3, j.cuadros, THREE.RGBAFormat, THREE.HalfFloatType);
    anim.minFilter = anim.magFilter = THREE.NearestFilter; anim.generateMipmaps = false; anim.needsUpdate = true; }
  try {
  const tx = j.texturas || {}, [color, normal, orm, masc] = await Promise.all([tx.color && imagen(AQUI + tx.color, true), tx.normal && imagen(AQUI + tx.normal), tx.orm && imagen(AQUI + tx.orm), tx.masc && imagen(AQUI + tx.masc)]);
  const u = { uHuesos: { value: anim }, uMasc: { value: masc || null }, uHayMasc: { value: masc ? 1 : 0 }, uTela: { value: (o.telas || TELAS).map(c => new THREE.Color(c)) }, uEscudo: { value: (o.escudos || ESCUDOS).map(c => new THREE.Color(c)) }, uPiel: { value: (o.piel || [[1.10, 1.02, 0.96], [0.76, 0.64, 0.57]]).map(c => new THREE.Vector3(...c)) },
    uPelo: { value: (o.pelo || [[0.45, 0.42, 0.42], [2.3, 1.9, 1.5]]).map(c => new THREE.Vector3(...c)) }, uBarba: { value: new THREE.Vector3(...(o.barba || [0.13, 0.095, 0.07])) }, uCab: { value: new THREE.Vector4(0, 1.5, 0, -9) },
    uTiroC: { value: new THREE.Vector3(...((j.tiro && j.tiro.c) || [0, 0, 0])) }, uTiroN: { value: new THREE.Vector3(...((j.tiro && j.tiro.n) || [0, 1, 0])) } };
  { const ic = j.huesos.indexOf('head'), si = g.attributes.aSkinI, sw = g.attributes.aSkinW, po = g.attributes.position; let y0 = 9, z0 = 9, z1 = -9;      // pivote: la base del cráneo
    for (let i = 0; i < n; i++) if (si.getX(i) === ic && sw.getX(i) > 0.9) { y0 = Math.min(y0, po.getY(i)); z0 = Math.min(z0, po.getZ(i)); z1 = Math.max(z1, po.getZ(i)); } if (ic >= 0 && y0 < 9) u.uCab.value.set(0, y0 + 0.03, (z0 + z1) / 2 - 0.02, ic); }
  { const r = l => { const k = j.huesos.map((h, i) => /^(upperleg0[12]|lowerleg0[12]|foot)\./.test(h) && h.endsWith(l) ? i : -1).filter(i => i >= 0); return k.length ? [Math.min(...k), Math.max(...k)] : [-9, -9]; };
    u.uPiernas = { value: new THREE.Vector4(...r('.L'), ...r('.R')) }; }
  const ligero = LIGEROS && !!eq0 && /_(muylejos|fondo)$/.test(nombre); if (ligero) dosHuesos(g);
  const mat = ligero ? parche(new THREE.MeshLambertMaterial({ map: color || null, color: new THREE.Color(color ? '#ffffff' : '#b8926e').multiplyScalar(1.18), side: THREE.DoubleSide, alphaTest: 0.5 }), u, true) : parche(new THREE.MeshStandardMaterial({ map: color || null, color: color ? '#ffffff' : '#b8926e', normalMap: normal || null, roughnessMap: orm || null, metalnessMap: orm || null, aoMap: orm || null,
    roughness: orm ? 1 : 0.75, metalness: orm ? 1 : 0, side: THREE.DoubleSide, alphaTest: 0.5 }), u);
  g.computeBoundingBox();
  return { j, geo: g, idx0: g.index.array, mat, u, anim, mov, crudo, AG, cab: u.uCab.value, texs: [color, normal, orm, masc].filter(Boolean), alto: altoCuerpo(g.attributes.position, g.boundingBox.min.y) };
  } catch (e) { g.dispose(); if (mov) soltarMov(mov); else anim.dispose(); throw e; }
}

/* Zancada de un clip cíclico (metros que avanza el cuerpo en un ciclo, a escala 1): se suma lo que el pie apoyado (el más bajo)
   va hacia atrás de un cuadro al siguiente. Se mide en un vértice de la suela de cada pie, con la textura de huesos. */
function zancada(s, clip) {
  const { j, geo, crudo } = s, c = j.clips[clip]; if (!c) return 0;
  const nb = j.huesos.length, si = geo.attributes.aSkinI, sw = geo.attributes.aSkinW, po = geo.attributes.position, h2f = THREE.DataUtils.fromHalfFloat;
  const pies = ['foot.L', 'foot.R'].map(nom => { const ib = j.huesos.indexOf(nom); let mejor = -1, my = 9; for (let i = 0; i < po.count; i++) if (si.getX(i) === ib && sw.getX(i) > 0.9 && po.getY(i) < my) { my = po.getY(i); mejor = i; } return { ib, v: mejor }; });
  if (pies.some(p => p.ib < 0 || p.v < 0)) return 0;
  const donde = (p, f) => { const x = po.getX(p.v), y = po.getY(p.v), z = po.getZ(p.v), b = (f * nb * 3 + p.ib * 3) * 4, fila = r => [0, 1, 2, 3].map(k => h2f(crudo[b + r * 4 + k]));
    const B = fila(1), C = fila(2); return [B[0] * x + B[1] * y + B[2] * z + B[3], C[0] * x + C[1] * y + C[2] * z + C[3]]; };
  let d = 0; for (let k = 0; k < c.n - 1; k++) { const a = pies.map(p => donde(p, c.ini + k)), b = pies.map(p => donde(p, c.ini + k + 1)), ap = a[0][0] <= a[1][0] ? 0 : 1; d += Math.max(0, a[ap][1] - b[ap][1]); }
  return d;
}

/* Carga los cuatro niveles de un soldado. paleta: colores (ver PUEBLOS); sin ella, los de su pueblo. Si algo falla devuelve null, sin lanzar.
   Devuelve { niveles: [4], alto (m, nivel fino), zw, zr (zancadas de andar y correr, m), dw, dr (duración de sus ciclos, s), clips } */
export async function cargarSoldado(nombre, paleta, { equipo = false } = {}) {   /* UNA-2: equipo = true pone yelmo, capa y manos (EQUIPO); lo pide la batalla (ui-mando.js), no las maquetas */
  try {
    const eq = equipo && !SIN_EQUIPO ? EQUIPO[nombre] || null : null;
    const o = paleta || PUEBLOS[nombre] || {}, hechos = await Promise.allSettled(NIVELES.map(n => uno(nombre + n, o, eq, equipo))), niveles = hechos.map(h => h.value);
    if (hechos.some(h => h.status !== 'fulfilled')) { soltarSoldado({ niveles: niveles.filter(Boolean) }); return null; }   /* si falla un nivel, se sueltan los que sí cargaron */
    if (eq) try { equipar(niveles, eq, o); } catch (e) { console.warn('[UNA-2] sin equipo', nombre, e); }
    if (equipo) try { await ponPosturas(nombre, niveles); } catch (e) { console.warn('[UNA-5] sin posturas', nombre, e); }
    if(eq?.manos&&nombre==='hoplita'){
      // Dejar sitio a los dedos entre la empuñadura y el bronce. Medir
      // la normal en la malla fina y mantener el ajuste al cambiar de nivel.
      const fino=niveles[0],piezas=verticesDe(fino.j,fino.idx0);
      const centro=ids=>ids.reduce((v,i)=>v.add(new THREE.Vector3().fromBufferAttribute(fino.geo.attributes.position,i)),new THREE.Vector3()).divideScalar(ids.length);
      if(piezas.escudo_frente?.length&&piezas.escudo_dorso?.length){
        const paso=centro(piezas.escudo_frente).sub(centro(piezas.escudo_dorso)).setLength(.048);
        for(const nv of niveles){
          const p=nv.geo.attributes.position,partes=verticesDe(nv.j,nv.idx0);
          const tabla=new Set(Object.entries(partes).filter(([k])=>k.startsWith('escudo_')&&k!=='escudo_asa').flatMap(([,v])=>v));
          for(const i of tabla)p.setXYZ(i,p.getX(i)+paso.x,p.getY(i)+paso.y,p.getZ(i)+paso.z);
          p.needsUpdate=true;
        }
      }
    }
    const s = niveles[0], c = s.j.clips, dur = k => c[k] ? (c[k].n - 1) / c[k].fps : 1;
    return { nombre, niveles, alto: s.alto, zw: zancada(s, 'andar'), zr: zancada(s, 'correr'), dw: dur('andar'), dr: dur('correr'), clips: c };
  } catch (e) { return null; }
}
/* UNA-2: el puño en los niveles sin dedos, el yelmo medido sobre el soldado fino (y el viejo fuera: sus triángulos quedan en un punto) y,
   en los dos niveles cercanos, lo que tropa() les cuelga (nv.equipo) */
function equipar(niveles, eq, o) {
  const fino = niveles[0];
  if (eq.manos && fino.AG) for (const nv of niveles.slice(1)) if (!nv.j.huesos.includes('finger2-1.R')) cierraMalla(nv, fino, fino.AG.K);
  let YG = null;
  if (eq.yelmo) { const po = fino.geo.attributes.position, si = fino.geo.attributes.aSkinI, pts = puntosCabeza(v => [po.getX(v), po.getY(v), po.getZ(v)], verticesDe(fino.j, fino.idx0), v => si.getX(v), fino.j.huesos); if (pts.length > 50) YG = hazYelmo(pts); }
  const col = (o.escudos || ESCUDOS)[1], colCapa = (o.telas || TELAS)[0];
  for (let i = 0; i < 2 && i < niveles.length; i++) { const nv = niveles[i];
    if (YG) { const pz = piezasDe(nv.j), idx = nv.geo.index.array; for (const nom of YELMO_VIEJO) if (pz[nom]) { const [t, k] = pz[nom], v0 = idx[t * 3]; for (let q = t * 3; q < (t + k) * 3; q++) idx[q] = v0; } nv.geo.index.needsUpdate = true; }
    nv.equipo = { yelmo: YG, capa: !!eq.capa, color: col, colCapa };
  }
}
/* UNA-5: el testudo (testudo.js) en los legionarios: posturas medidas en el nivel fino (una vez por soldado) y puestas, por nombre de hueso,
   al final de la tabla de cada nivel (copia propia). Clips nuevos: testudo_muro, testudo_techo y sus «_andar»; con la espada en la mano */
const MUESTRA_T = { hastatus: [[0, 2]], triario: [[0, 2]] };   /* con la espada en la mano; los demás, como en «quieto» */
const TCACHE = new Map(), MCACHE = new Map(), SIN_MOV9 = typeof location !== 'undefined' && /[?&]mov9=0/.test(location.search);
let MOCAP = null;   /* UNA-5: los movimientos del duelo (captura real del muro), una sola vez */
const cargaMocap = () => MOCAP || (MOCAP = fetch(AQUI + 'movimientos_ob.json').then(r => r.json()).then(j => fetch(AQUI + j.anim + '.bin').then(r => r.arrayBuffer()).then(b => ({ crudo: new Uint16Array(b), clips: j.clips, nb: j.huesos }))).catch(() => null));
const SIN_DUELO = typeof location !== 'undefined' && /[?&]duelo=0/.test(location.search);
async function ponPosturas(nombre, niveles) {
  const fino = niveles[0], g = fino.geo.attributes, pos = v => [g.position.getX(v), g.position.getY(v), g.position.getZ(v)];
  let T = null;
  if (MANERAS[nombre]) {
    T = TCACHE.get(nombre);
    if (T === undefined) {
      const si = g.aSkinI, sw = g.aSkinW;
      T = hazPosturas({ j: fino.j, n: g.position.count, pos, peso: v => [[si.getX(v), sw.getX(v)], [si.getY(v), sw.getY(v)], [si.getZ(v), sw.getZ(v)], [si.getW(v), sw.getW(v)]], piezas: verticesDe(fino.j, fino.idx0) }, fino.crudo, MANERAS[nombre]);
      TCACHE.set(nombre, T);
    }
  }
  const M = !SIN_DUELO && /^movimientos_escudo/.test(fino.j.anim || '') ? await cargaMocap() : null;
  const huesos36 = niveles.find(nv => nv.j.huesos.length === (M && M.nb)), asta = M && nombre === 'hoplita' ? astaDe(pos, verticesDe(fino.j, fino.idx0)) : null, escu = M ? escudoDe(pos, verticesDe(fino.j, fino.idx0)) : null;
  /* BT9: andar, correr, la guardia y los golpes, hechos en casa (movimientos.js). ?mov9=0 deja los de antes */
  let Q = MCACHE.get(nombre); if (Q === undefined) { Q = null; if (!SIN_MOV9) try { const si = g.aSkinI, sw = g.aSkinW; Q = hazMovimientos({ j: fino.j, n: g.position.count, pos, peso: v => [[si.getX(v), sw.getX(v)], [si.getY(v), sw.getY(v)], [si.getZ(v), sw.getZ(v)], [si.getW(v), sw.getW(v)]], piezas: verticesDe(fino.j, fino.idx0) }, fino.crudo); } catch (e) { console.warn('[BT9] sin movimientos nuevos', nombre, e); } MCACHE.set(nombre, Q); }
  if (!T && !Q && !(M && huesos36)) return;
  for (const nv of niveles) {
    let crudo = nv.crudo, cuadros = crudo.length / (nv.j.huesos.length * 12); const nuevos = {}, mu = {};
    if (T) { const R = anadeTestudo(T, nv.j, crudo); crudo = R.crudo; cuadros = R.cuadros; Object.assign(nuevos, R.clips); for (const k in R.clips) mu[k] = (!(k === 'carga' && nombre === 'triario') && MUESTRA_T[nombre]) || (nv.j.muestra || {}).quieto || [[0, 1]]; nv.j.anchoE = T.anchoE; }
    if (M && huesos36) { const R = anadeMocap(nv.j, crudo, { huesos: huesos36.j.huesos, crudo: M.crudo, clips: M.clips }, asta, undefined, escu, Q ? Q.clips : {}); crudo = R.crudo; cuadros = R.cuadros; Object.assign(nuevos, R.clips); for (const k in R.clips) mu[k] = MUESTRA_T[nombre] || (nv.j.muestra || {}).guardia || (nv.j.muestra || {}).quieto || [[0, 1]]; }
    if (Q) { const R = anadeTestudo(Q, nv.j, crudo); crudo = R.crudo; cuadros = R.cuadros; Object.assign(nuevos, R.clips); Object.assign(mu, Q.muestra); if (Q.sueltos) crudo = huesosSueltos(nv, crudo, cuadros, Q, R.clips); }
    const nb = nv.j.huesos.length, tex = new THREE.DataTexture(crudo, nb * 3, cuadros, THREE.RGBAFormat, THREE.HalfFloatType);
    tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
    if (nv.animPropia) nv.animPropia.dispose(); nv.animPropia = tex; nv.anim = tex; nv.crudo = crudo; nv.u.uHuesos.value = tex;
    Object.assign(nv.j.clips, nuevos); nv.j.cuadros = cuadros; nv.j.muestra = Object.assign({}, nv.j.muestra || {}, mu);
  }
}
/* 24/12: dos huesos más, «escudo» y «arma». Iban soldados a la muñeca (o al antebrazo), y para enderezar el escudo la muñeca se partía. Ahora la mano
   se cierra sobre ellos y al caer se sueltan. En los movimientos de antes siguen a su mano, como estaban */
const DE_ESCUDO = /^escudo_/, DE_ARMA = /^(pilum_|lanza_|jabalina_(?!rep)|espada_(?!env))/;
/* la muñeca: el modelo cambiaba de antebrazo a mano en medio centímetro y al doblarla se abría un escalón. La piel pasa de uno a otra poco a poco
   (según dónde está cada vértice, así los dos lados de una costura van juntos). Medidas del cuerpo de MakeHuman, el mismo en todos */
/* El costado de la cota iba atado al brazo casi hasta la cintura: al levantarlo para dar por encima del escudo, la malla se estiraba como el ala de un
   murciélago (examen del 24/12). Lo que cae lejos del brazo, por debajo o por delante y por detrás, se queda con el tronco: copia a su vecino */
function sueltaSobaco(nv, fuera) {
  const po = nv.geo.attributes.position, no = nv.geo.attributes.normal, si = nv.geo.attributes.aSkinI, sw = nv.geo.attributes.aSkinW, H = nv.j.huesos, n = po.count, P = v => [po.getX(v), po.getY(v), po.getZ(v)];
  const pesos = v => [[si.getX(v), sw.getX(v)], [si.getY(v), sw.getY(v)], [si.getZ(v), sw.getZ(v)], [si.getW(v), sw.getW(v)]].filter(q => q[1] > 0.004);
  const deBrazo = H.map(h => /^(upperarm|lowerarm|wrist|metacarpal|finger)/.test(h)), W = Array.from({ length: n }, (_, v) => pesos(v)), brazo = W.map(w => w.reduce((a, [h, x]) => a + (deBrazo[h] ? x : 0), 0));
  const tronco = []; for (let v = 0; v < n; v++) if (!fuera.has(v) && brazo[v] < 0.01 && W[v].some(([h, x]) => x > 0.3 && /^(spine|breast|clavicle|shoulder01)/.test(H[h]))) tronco.push(v);
  if (tronco.length < 20) return; const tocados = new Set();
  for (const L of ['L', 'R']) {
    const x = L === 'L' ? 1 : -1, S = [0.14 * x, 1.4, 0.015], e = [0.722 * x, -0.692, 0], u = [-0.692 * x, -0.722, 0], suyo = new Set(H.flatMap((h, i) => h === 'upperarm01.' + L || h === 'upperarm02.' + L ? [i] : []));   /* e: del hombro al codo en reposo; u: hacia la axila */
    for (let v = 0; v < n; v++) {
      if (fuera.has(v) || !W[v].some(([h, w]) => suyo.has(h) && w > 0.02)) continue;
      const p = P(v), d = p.map((c, i) => c - S[i]), t = d[0] * e[0] + d[1] * e[1], a = d[0] * u[0] + d[1] * u[1], r = Math.hypot(Math.max(0, a), d[2]); if (t < -0.05) continue;
      /* el costado mira hacia el brazo; el bajo de la manga, hacia fuera de él: con la normal se distinguen aunque se toquen */
      const m = no ? (no.getX(v) * (d[0] - t * e[0]) + no.getY(v) * (d[1] - t * e[1]) + no.getZ(v) * d[2]) / Math.max(0.01, Math.hypot(d[0] - t * e[0], d[1] - t * e[1], d[2])) : 1;
      const q = Math.max(0, Math.min(1, (r - 0.09) / 0.045), r > 0.045 + 0.2 * t && t > 0.02 && t < 0.13 ? Math.min(1, (0.15 - m) / 0.3) : 0), k = q * q * (3 - 2 * q); if (k <= 0) continue;
      let mejor = -1, md = 9; for (const c of tronco) { const D = (po.getX(c) - p[0]) ** 2 + (po.getY(c) - p[1]) ** 2 + (po.getZ(c) - p[2]) ** 2; if (D < md) { md = D; mejor = c; } }
      const M = new Map(); for (const [h, w] of W[v]) M.set(h, (M.get(h) || 0) + w * (1 - k)); for (const [h, w] of W[mejor]) M.set(h, (M.get(h) || 0) + w * k);
      const F = [...M].sort((A, B) => B[1] - A[1]).slice(0, 4), s = F.reduce((A, f) => A + f[1], 0), E = F.map(f => Math.round(255 * f[1] / s)); E[0] += 255 - E.reduce((A, c) => A + c, 0); while (F.length < 4) { F.push([0, 0]); E.push(0); }
      si.setXYZW(v, F[0][0], F[1][0], F[2][0], F[3][0]); sw.array.set(E, v * 4); tocados.add(v);
    }
  }
  /* y se reparte entre vecinos, para que no quede un escalón donde acaba la manga */
  const idx = nv.idx0 || nv.geo.index.array, sitio = new Map(), id = new Int32Array(n); for (let v = 0; v < n; v++) { const k = P(v).map(c => Math.round(c * 2000)).join(); if (!sitio.has(k)) sitio.set(k, sitio.size); id[v] = sitio.get(k); }
  const zona = new Set(); for (const v of tocados) zona.add(id[v]); const vec = new Map(), de = new Map();
  for (let q = 0; q < idx.length; q += 3) for (let a = 0; a < 3; a++) { const A = id[idx[q + a]]; for (const c of [1, 2]) { const B = id[idx[q + (a + c) % 3]]; if (A === B || fuera.has(idx[q + a])) continue; if (!vec.has(A)) vec.set(A, new Set()); vec.get(A).add(B); } }
  for (let k = 0; k < 2; k++) for (const A of [...zona]) for (const B of vec.get(A) || []) zona.add(B);
  for (let v = 0; v < n; v++) if (!fuera.has(v) && vec.has(id[v]) && !de.has(id[v])) de.set(id[v], new Map(pesos(v).map(([h, w]) => [h, w])));
  for (let k = 0; k < 6; k++) { const nu = new Map(); for (const A of zona) { if (!de.has(A)) continue; const L = [...(vec.get(A) || [])].filter(B => de.has(B)); if (!L.length) continue; const M = new Map(); for (const [h, w] of de.get(A)) M.set(h, w * 0.4); for (const B of L) for (const [h, w] of de.get(B)) M.set(h, (M.get(h) || 0) + 0.6 * w / L.length); nu.set(A, M); } for (const [A, M] of nu) de.set(A, M); }
  for (let v = 0; v < n; v++) if (!fuera.has(v) && zona.has(id[v]) && de.has(id[v])) { const F = [...de.get(id[v])].sort((A, B) => B[1] - A[1]).slice(0, 4), s = F.reduce((A, f) => A + f[1], 0), E = F.map(f => Math.round(255 * f[1] / s)); E[0] += 255 - E.reduce((A, c) => A + c, 0); while (F.length < 4) { F.push([0, 0]); E.push(0); } si.setXYZW(v, F[0][0], F[1][0], F[2][0], F[3][0]); sw.array.set(E, v * 4); }
}
/* El antebrazo de las tropas con túnica o malla acababa en un corte más ancho que la muñeca de la mano, y parecía un guante
   suelto. Se afina poco a poco (los últimos 12 cm) hasta el grueso de la mano: así el brazo entra en la mano sin escalón. */
function afinaMuneca(nv, vs) {
  const po = nv.geo.attributes.position, si = nv.geo.attributes.aSkinI, H = nv.j.huesos;
  for (const x of [1, -1]) {
    const l = x > 0 ? '.L' : '.R', mu = [0.478 * x, 1.066, 0.204], e = [0.555 * x, -0.49, 0.67], L = [];
    for (const v of vs) { const h = H[si.getX(v)] || ''; if (!h.endsWith(l) || !/^(lowerarm|wrist)/.test(h)) continue; const d = [po.getX(v) - mu[0], po.getY(v) - mu[1], po.getZ(v) - mu[2]], s = d[0] * e[0] + d[1] * e[1] + d[2] * e[2]; if (s > -0.12 && s < 0.05) L.push([v, s, d.map((c, i) => c - s * e[i])]); }
    const fin = L.filter((q) => q[1] > -0.012); if (fin.length < 6) continue;
    const R = fin.reduce((a, q) => a + Math.hypot(...q[2]), 0) / fin.length, f = Math.min(1, 0.0235 / R); if (f > 0.95) continue;
    for (const [v, s, r] of L) { const u = Math.min(1, (s + 0.12) / 0.11), k = (1 - f) * u * u * (3 - 2 * u); po.setXYZ(v, po.getX(v) - r[0] * k, po.getY(v) - r[1] * k, po.getZ(v) - r[2] * k); }
  }
  po.needsUpdate = true;
}
function suavizaMuneca(nv, fuera) {
  const po = nv.geo.attributes.position, si = nv.geo.attributes.aSkinI, sw = nv.geo.attributes.aSkinW, H = nv.j.huesos;
  for (const [L, x] of [['L', 1], ['R', -1]]) {
    const w = H.indexOf('wrist.' + L), a = H.indexOf('lowerarm02.' + L); if (w < 0 || a < 0) continue; const mu = [0.478 * x, 1.066, 0.204], e = [0.555 * x, -0.49, 0.67], suyo = new Set(H.flatMap((n, h) => n.endsWith('.' + L) && /^(lowerarm|wrist|metacarpal|finger)/.test(n) ? [h] : []));
    for (let v = 0; v < po.count; v++) { if (fuera.has(v) || !suyo.has(si.getX(v))) continue; const d = [po.getX(v) - mu[0], po.getY(v) - mu[1], po.getZ(v) - mu[2]], s = d[0] * e[0] + d[1] * e[1] + d[2] * e[2]; if (s < -0.065 || s > 0.022 || Math.hypot(...d) > 0.1) continue;
      const u = Math.max(0, Math.min(1, (s + 0.055) / 0.077)), k = Math.round(255 * u * u * (3 - 2 * u)); si.setXYZW(v, k > 127 ? w : a, k > 127 ? a : w, 0, 0); sw.array.set(k > 127 ? [k, 255 - k, 0, 0] : [255 - k, k, 0, 0], v * 4); }
  }
}
export function huesosSueltos(nv, crudo, cuadros, Q, clips) {
  const pz = verticesDe(nv.j, nv.idx0 || nv.geo.index.array), si = nv.geo.attributes.aSkinI, sw = nv.geo.attributes.aSkinW, nb = nv.j.huesos.length, esc = [], arm = [];
  for (const k in pz) if (DE_ESCUDO.test(k)) esc.push(...pz[k]); else if (DE_ARMA.test(k)) arm.push(...pz[k]);
  if (!esc.length || !arm.length) return crudo;
  if (pz.piel_mano && pz.cuerpo) afinaMuneca(nv, pz.cuerpo);
  sueltaSobaco(nv, new Set([...esc, ...arm]));
  suavizaMuneca(nv, new Set([...esc, ...arm]));
  const he = si.getX(esc[0]), ha = si.getX(arm[0]), n2 = nb + 2, out = new Uint16Array(cuadros * n2 * 12), f2h = THREE.DataUtils.toHalfFloat;
  for (let f = 0; f < cuadros; f++) { const a = f * nb * 12, b = f * n2 * 12; out.set(crudo.subarray(a, a + nb * 12), b); out.set(crudo.subarray(a + he * 12, a + he * 12 + 12), b + nb * 12); out.set(crudo.subarray(a + ha * 12, a + ha * 12 + 12), b + nb * 12 + 12); }
  for (const [k, c] of Object.entries(Q.clips)) for (let f = 0; f < c.n; f++) ['escudo', 'arma'].forEach((h, q) => { const m = Q.fila(c.ini + f, h); if (m) for (let i = 0; i < 12; i++) out[((clips[k].ini + f) * n2 + nb + q) * 12 + i] = f2h(m[i]); });
  for (const [vs, h] of [[esc, nb], [arm, nb + 1]]) for (const v of vs) { si.setXYZW(v, h, 0, 0, 0); sw.array.set([255, 0, 0, 0], v * 4); }
  si.needsUpdate = sw.needsUpdate = true; nv.j.huesos.push('escudo', 'arma'); return out;
}
export function soltarSoldado(S) { if (!S) return; for (const s of S.niveles) { if (s.animPropia) s.animPropia.dispose(); s.geo.dispose(); s.mat.dispose(); if (s.mov) soltarMov(s.mov); else s.anim.dispose(); for (const t of s.texs) t.dispose(); } }

/* Una tropa: hasta cap hombres de un mismo soldado (un nivel) en una llamada. Cada cuadro: limpiar() y luego, por hombre,
   i = sig(), matriz en malla.instanceMatrix.array[i*16..], vars(i, [4 números 0–1]) y pose(i, clip, t, muestra). */
const SUELTA = 1.1;   /* BT1: s del clip «morir» en que el arma de la mano deja de verse */
export function tropa(s, cap, contactos=false) {
  const g = new THREE.BufferGeometry(); for (const k in s.geo.attributes) g.setAttribute(k, s.geo.attributes[k]); g.setIndex(s.geo.index);
  const cu = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3), va = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4), mu = new THREE.InstancedBufferAttribute(new Float32Array(cap), 1);
  cu.setUsage(THREE.DynamicDrawUsage); va.setUsage(THREE.DynamicDrawUsage); mu.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aCuadro', cu); g.setAttribute('aVar', va); g.setAttribute('aMuestra', mu);
  const m = new THREE.InstancedMesh(g, s.mat, cap); m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; const ms = matSombra(s.u); m.customDepthMaterial = ms; m.count = 0;
  // El muro clásico emplea los 16 atributos de WebGL para su propia IK.
  // Reservar los del puño solo en las dos vistas que resuelven desvíos.
  let giroArma,puno,pies;
  if(contactos){
    giroArma=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(THREE.DynamicDrawUsage);
    puno=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3).setUsage(THREE.DynamicDrawUsage);
    pies=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aDesvio',giroArma);g.setAttribute('aPuno',puno);g.setAttribute('aPies',pies);
    s.mat.defines={...s.mat.defines,AQVILA_CONTACTOS:1};s.mat.needsUpdate=true;
  }
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.userData.nivel = s;   /* BT1: la medida de choques (bloque/fisica.js medirChoques) lee sus huesos */
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  /* UNA-2: yelmo y capa, hijos de la malla (entran en la escena con ella) y con las MISMAS matrices, cuadros y suerte de cada hombre */
  const extra = [], eq = s.equipo; let mo = null;
  if (eq && eq.yelmo) { const y = crearYelmos(THREE, { tex: s.anim, uCab: s.cab, cap, color: eq.color, geo: eq.yelmo }); y.malla.geometry.setAttribute('aCuadro', cu); y.malla.geometry.setAttribute('aVar', va); extra.push(y.malla); }
  if (eq && eq.capa) { const c = crearCapa(s, s.anim, eq.colCapa, cap); c.malla.geometry.setAttribute('aCuadro', cu); mo = c.malla.geometry.attributes.aMov; extra.push(c.malla); c.malla.userData.capa = c; }
  for (const x of extra) { x.instanceMatrix = m.instanceMatrix; x.userData.nivel = null; x.onBeforeRender = () => { x.count = m.count; }; m.add(x); }
  const cuenta = () => { for (const x of extra) x.count = m.count; };
  const T = { malla: m, s,
    limpiar() { m.count = 0; cuenta(); for (const x of extra) if (x.userData.capa) x.userData.capa.limpiar(performance.now() / 1000); },
    sig() { const i = m.count < cap ? m.count++ : -1; cuenta(); if (giroArma && i>=0 && giroArma.getW(i)) { giroArma.setXYZW(i,0,0,0,0); giroArma.needsUpdate=true; } if (pies && i>=0 && (pies.getX(i)||pies.getY(i)||pies.getZ(i)||pies.getW(i))) { pies.setXYZW(i,0,0,0,0); pies.needsUpdate=true; } return i; },
    /* lo que cada pie se aparta de su sitio en la postura: [de lado, arriba, de frente], en metros de figura */
    pies(i, a, b) { if (!pies) return; const v = d => Math.max(-.45, Math.min(.45, d)), n = d => 2 * Math.round(Math.max(0, d) * 400); pies.setXYZW(i, v(a[0]) + n(a[1]), v(a[2]), v(b[0]) + n(b[1]), v(b[2])); pies.needsUpdate = true; },
    desvia(i, centro, q) { puno.setXYZ(i,...centro); giroArma.setXYZW(i,...q); puno.needsUpdate=giroArma.needsUpdate=true; },
    /* matriz ya hecha (16 números, por columnas) */
    matriz(i, m16) { m.instanceMatrix.array.set(m16, i * 16); m.instanceMatrix.needsUpdate = true; if (i >= m.count) m.count = i + 1; cuenta(); },
    vars(i, v) { va.setXYZW(i, v[0], v[1], v[2], v[3]); va.needsUpdate = true; if (mo) { mo.setZ(i, v[2]); mo.setW(i, 1); mo.needsUpdate = true; } },
    /* UNA-2: lo que anda el hombre (m/s, hacia su izquierda y hacia delante): la capa se queda atrás. Sin llamarla, la capa cuelga y ondea */
    mov(i, vL, vF) { if (mo) { mo.setX(i, vL); mo.setY(i, vF); mo.needsUpdate = true; } },
    /* como en la maqueta: de pie en (x, z), girado y con su talla */
    pon(i, x, z, giro, semilla, talla = 1) { p.set(x, 0, z); q.setFromAxisAngle(Y, giro); const an = 0.95 + 0.12 * (Math.abs(Math.sin(semilla * 91.7)) % 1); e.set(talla * an, talla, talla * an); M.compose(p, q, e); m.setMatrixAt(i, M); const r = k => { const v = Math.sin(semilla * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
      T.vars(i, [r(1), r(2), r(3), r(4)]); m.instanceMatrix.needsUpdate = true; if (i >= m.count) m.count = i + 1; cuenta(); },
    /* clip y tiempo (s) -> dos filas de la textura y su mezcla; muestra = qué piezas se ven (pilum en mano o no) */
    pose(i, clip, t, muestra = 0) { const c = s.j.clips[clip] || s.j.clips.quieto; let f = t * c.fps; f = c.bucle ? f % (c.n - 1) : Math.min(f, c.n - 1); if (f < 0) f += c.n - 1; cu.setXYZ(i, c.ini + f, c.ini + f, 0); cu.needsUpdate = true; mu.setX(i, muestra); mu.needsUpdate = true; },
    /* BT7: fundido entre dos movimientos: del cuadro «de» (el último que se vio) al de ahora, k de 0 a 1. Sin esto, al cambiar de movimiento pegaban un salto */
    cuadro(i) { return cu.getY(i); },
    funde(i, de, k) { cu.setXYZ(i, de, T.cuadro(i), k); },
    /* la muestra que toca a un clip en el instante t (s) */
    muestra(clip, t) { let v = 0; for (const [t1, k] of (s.j.muestra || {})[clip] || []) if (t >= t1) v = k; return (clip === 'morir' || /^(caer|muere)/.test(clip)) && t > SUELTA && !(s.j.huesos.includes('arma') && /^muere/.test(clip)) ? v & ~3 : v; },   /* BT1: el caído suelta lo que lleva en la mano (lanza, pilum, espada) al llegar al suelo: no cruza a otros caídos */
    /* BT7: al acabar el cuadro: sube a la tarjeta solo lo de los hombres que se ven (antes, los huecos de toda la tropa en los cuatro niveles) */
    sube() { const n = m.count; if (!n) return; for (const a of mo ? [m.instanceMatrix, cu, va, mu, mo] : [m.instanceMatrix, cu, va, mu]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); } m.instanceMatrix.needsUpdate = true; },
    dispose() { ms.dispose(); for (const x of extra) { m.remove(x); x.geometry.dispose(); x.material.dispose(); } g.dispose(); } };
  return T;
}

/* PIL3: el pilum (o la jabalina) en el aire. Solo se ve; las bajas las deciden las reglas. Quien lanza con 'lanzar2' esconde el arma
   de la mano en el segundo de la suelta (su muestra) y en ese instante la pantalla llama a lanza(): el arma vuela en arco hasta el
   punto pedido. Si clava, se queda hincada en el suelo unos segundos; si no (da en un hombre o en su escudo), desaparece al llegar.
   escala = unidades de la escena por metro. Medidas del pilum: Polibio 6.23 (asta y hierro de unos 3 codos cada uno, la mitad del hierro
   metido en el asta: ≈2,1 m en total). Grosor doble del real para que se lea de lejos: licencia de vista. Una sola llamada de dibujo. */
export function soltarDe(s) { const m = s && s.j.tiro && (s.j.muestra || {}).lanzar2; return m && m.length === 3 ? m[2][0] : null; }
export function crearPila(escena, escala = 1, cap = 160) {
  const trozos = [[0.030, 0.026, 1.30, 0.00, '#86653f'], [0.034, 0.034, 0.10, 1.25, '#4a4d50'], [0.011, 0.011, 0.70, 1.30, '#5b5f63'], [0.000, 0.024, 0.11, 2.00, '#3a3d40']];   /* [radio punta, radio cola, largo, desde la cola, color] */
  const P = [], N = [], Cc = [], I = []; const L = 2.11, col = new THREE.Color();
  for (const [r1, r0, l, z0, c] of trozos) {
    const g = new THREE.CylinderGeometry(r1, r0, l, 6, 1).rotateX(Math.PI / 2).translate(0, 0, z0 + l / 2 - L), b = P.length / 3; col.set(c);
    const pp = g.attributes.position, nn = g.attributes.normal; for (let i = 0; i < pp.count; i++) { P.push(pp.getX(i), pp.getY(i), pp.getZ(i)); N.push(nn.getX(i), nn.getY(i), nn.getZ(i)); Cc.push(col.r, col.g, col.b); }
    for (const k of g.index.array) I.push(b + k); g.dispose();
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P.map(v => v * escala), 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); geo.setIndex(I);      /* la punta en el origen; el arma, hacia −Z */
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.25 }), malla = new THREE.InstancedMesh(geo, mat, cap);
  malla.frustumCulled = false; malla.count = 0; malla.instanceMatrix.setUsage(THREE.DynamicDrawUsage); escena.add(malla);
  const vivos = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), d = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), uno = new THREE.Vector3(1, 1, 1);
  const H = { malla, vivos,
    /* de (x0, y0, z0) a (x1, y1, z1), ahora = reloj de la escena (s); vel en m/s; clava = se queda hincado en el suelo al llegar */
    lanza(x0, y0, z0, x1, y1, z1, ahora, clava = false, vel = 21) {
      if (vivos.length >= cap) return null; const dh = Math.hypot(x1 - x0, z1 - z0);
      const o = { x0, y0, z0, x1, y1, z1, t0: ahora, T: Math.max(0.3, Math.min(3, dh / (vel * escala))), h: Math.min(dh * 0.2, 5 * escala), clava, queda: 4 }; vivos.push(o); return o; },
    paso(ahora) {
      let n = 0;
      for (let i = vivos.length - 1; i >= 0; i--) {
        const o = vivos[i], s = (ahora - o.t0) / o.T;
        if (s < 0) continue;
        if (s >= 1 && (!o.clava || ahora - o.t0 > o.T + o.queda)) { vivos.splice(i, 1); continue; }
        const u = Math.min(1, s); d.set(o.x1 - o.x0, o.y1 - o.y0 + 4 * o.h * (1 - 2 * u), o.z1 - o.z0).normalize();
        p.set(o.x0 + (o.x1 - o.x0) * u, o.y0 + (o.y1 - o.y0) * u + 4 * o.h * u * (1 - u), o.z0 + (o.z1 - o.z0) * u);
        if (s >= 1) p.addScaledVector(d, 0.32 * escala);           /* hincado: la punta entra un palmo en la tierra */
        q.setFromUnitVectors(Z, d); M.compose(p, q, uno); malla.setMatrixAt(n++, M);
      }
      malla.count = n; malla.instanceMatrix.needsUpdate = true; },
    limpia() { vivos.length = 0; malla.count = 0; },
    soltar() { escena.remove(malla); geo.dispose(); mat.dispose(); } };
  return H;
}
