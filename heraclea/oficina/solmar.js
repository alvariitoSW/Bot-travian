// Sol de última hora de la tarde, mar en la tarjeta gráfica (una sola malla), barco con tablas/remos/vela recogida, laderas con roca y matas, e islote/costa lejana para HERACLEA.
// Paleta nosala-arte: mar y aire #5D8B93, sombra #616C7D (nunca negro), piedra #AD9D8D y canto #C5B3A0.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Sol bajo de última hora de la tarde (+15.4° al este-sur sobre el mar, 11.5° de altura):
// mismo cuadrante derecho-frontal que la luz horneada, pinta un camino dorado nítido sobre el agua y sombras largas por la plaza.
export const L_SUN = new T.Vector3(0.26, 0.20, 0.944).normalize();
const Y_MAR = -2.10;

// Ruido determinista ligero (sin Math.random)
const h2 = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const n2 = (x, y) => {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = h2(ix, iy), b = h2(ix + 1, iy), c = h2(ix, iy + 1), d = h2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
};
const fbm2 = (x, y) => n2(x, y) * 0.55 + n2(x * 2.13 + 7.1, y * 2.13 + 3.7) * 0.30 + n2(x * 4.41 + 19.3, y * 4.41 + 11.2) * 0.15;

/** Prepara una geometría para juntarla en una sola llamada de dibujo, con color por vértice. */
function prepGeo(g, hex, tint = 1) {
  const gg = g.index ? g.toNonIndexed() : g.clone();
  if (!gg.attributes.normal) gg.computeVertexNormals();
  if (!gg.attributes.uv) {
    const n = gg.attributes.position.count;
    gg.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2));
  }
  const c = new T.Color(hex), n = gg.attributes.position.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    col[i * 3] = c.r * tint;
    col[i * 3 + 1] = c.g * tint;
    col[i * 3 + 2] = c.b * tint;
  }
  gg.setAttribute('color', new T.BufferAttribute(col, 3));
  for (const k of Object.keys(gg.attributes)) {
    if (k !== 'position' && k !== 'normal' && k !== 'uv' && k !== 'color') gg.deleteAttribute(k);
  }
  return gg;
}

/** Grano de piedra/madera + suelo de sombra azul pizarra #616C7D (nunca negro) en MeshLambertMaterial. */
export function pintaPiedra(m, tMu, tSu, opts = {}) {
  const {esPlaza = false, esVert = false, esMadera = false, escala = 0.28, recortaHueco = false} = opts;
  m.onBeforeCompile = s => {
    s.uniforms.tMu = {value: tMu};
    s.uniforms.tSu = {value: tSu};
    s.uniforms.uSun = {value: L_SUN};
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP, vWN;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP, vWN;\nuniform sampler2D tMu, tSu;\nuniform vec3 uSun;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      ${recortaHueco ? 'if((abs(vWP.x)<4.92&&vWP.y<4.66&&vWP.z>-2.5&&vWP.z<3.95)||(cameraPosition.y<4.5&&abs(vWP.x)<2.2&&vWP.y<7.1&&vWP.z>-5.6&&vWP.z<3.95))discard;' : ''}
      {
        vec3 N = normalize(vWN), aN = abs(N);
        vec3 w = pow(aN, vec3(4.0)); w /= max(w.x + w.y + w.z, 1e-4);
        vec3 gX = texture2D(tMu, vWP.zy * ${escala.toFixed(2)}).rgb;
        vec3 gY = texture2D(${esPlaza ? 'tSu' : 'tMu'}, vWP.xz * ${(escala * 0.92).toFixed(2)}).rgb;
        vec3 gZ = texture2D(tMu, vWP.xy * ${escala.toFixed(2)}).rgb;
        float gl = dot(gX * w.x + gY * w.y + gZ * w.z, vec3(0.333));
        float macro = 0.5 + 0.5 * sin(vWP.x * 0.27 + sin(vWP.z * 0.21) * 1.5) * cos(vWP.z * 0.23 + vWP.y * 0.35);
        ${esMadera
          ? `// Vetas horizontales de tablas del casco + grano sutil de madera sin oscurecer
             float tabla = 0.88 + 0.12 * smoothstep(-0.92, -0.65, sin(vWP.y * 26.0 + vWP.x * 0.45));
             float veta = 0.90 + 0.20 * sin(vWP.x * 9.0 + gl * 6.0);
             diffuseColor.rgb *= mix(0.86, 1.12, gl) * tabla * veta;`
          : esVert
            ? `float estratos = 0.88 + 0.22 * (0.5 + 0.5 * sin(vWP.y * 3.1 + macro * 3.5));
               diffuseColor.rgb *= mix(0.80, 1.16, gl) * mix(0.90, 1.08, macro) * estratos;`
            : `// Devolver la piedra quemada al travertino cálido #AD9D8D / #C5B3A0 manteniendo frisos y tejas vivos
               vec3 raw = max(diffuseColor.rgb, vec3(0.0));
               float mx = max(raw.r, max(raw.g, raw.b)), mn = min(raw.r, min(raw.g, raw.b));
               float sat = (mx - mn) / max(mx, 0.001);
               vec3 piedra = pow(raw, vec3(1.18)) * vec3(0.60, 0.53, 0.45);
               vec3 vivo = pow(raw, vec3(1.06)) * vec3(0.82, 0.76, 0.68);
               diffuseColor.rgb = mix(piedra, vivo, smoothstep(0.14, 0.42, sat));
               diffuseColor.rgb *= mix(0.83, 1.11, gl) * mix(0.92, 1.06, macro);
               ${esPlaza
                 ? `float mu = smoothstep(23.5, 27.4, vWP.z);
                    float humedad = smoothstep(-0.35, -2.05, vWP.y);
                    diffuseColor.rgb *= (1.0 - 0.14 * mu) * mix(1.0, 0.50, humedad);`
                 : `float h_ = mod(max(vWP.y, 0.0), 5.75), pie = smoothstep(0.0, 1.35, h_);
                    diffuseColor.rgb *= mix(0.84, 1.0, pie);`}`}
      }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      {
        // Sombras azules #616C7D (lineal ~0.12, 0.15, 0.21), nunca negras
        vec3 sombraAzul = vec3(0.125, 0.158, 0.220);
        reflectedLight.indirectDiffuse = max(reflectedLight.indirectDiffuse, diffuseColor.rgb * sombraAzul * 0.92);
      }`);
  };
  m.customProgramCacheKey = () => `solmar_p2_${esPlaza ? 'p' : esMadera ? 'm' : esVert ? 'v' : 'a'}${recortaHueco ? 'r' : ''}`;
  return m;
}

/** Cielo limpio mediterráneo de última hora de la tarde, aire #5D8B93, sol bajo dorado y pocas nubes altas. */
function matCielo(uT) {
  return new T.ShaderMaterial({
    uniforms: {t: uT, uSun: {value: L_SUN}},
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = position;
        gl_Position = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0);
        gl_Position.z = gl_Position.w * 0.99999;
      }`,
    fragmentShader: `#include <common>
      varying vec3 vDir;
      uniform float t;
      uniform vec3 uSun;

      float hash(vec2 p) {
        p = fract(p * vec2(0.1031, 0.1030));
        p += dot(p, p.yx + 33.33);
        return fract((p.x + p.y) * p.x);
      }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      float fbm(vec2 p) {
        float s = 0.0, a = 0.5;
        mat2 r = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          s += a * noise(p);
          p = r * p * 2.06 + 4.3;
          a *= 0.5;
        }
        return s;
      }

      void main() {
        vec3 v = normalize(vDir);
        float mu = max(dot(v, uSun), 0.0);
        float elev = max(v.y, 0.0);

        // Aire #5D8B93 en el horizonte -> azul mediterráneo limpio hacia el cenit
        vec3 aireHoriz = vec3(0.24, 0.42, 0.47);
        vec3 cieloMedio = vec3(0.13, 0.33, 0.55);
        vec3 cenit = vec3(0.055, 0.175, 0.40);
        vec3 col = mix(aireHoriz, cieloMedio, pow(clamp(elev * 2.5, 0.0, 1.0), 0.62));
        col = mix(col, cenit, pow(clamp(elev * 1.15, 0.0, 1.0), 0.85));

        // Luz cálida natural de última hora de la tarde en la dirección del sol (sin destellos de lente)
        float bandaBaja = exp(-elev * 5.0);
        col += vec3(0.68, 0.37, 0.13) * pow(mu, 2.8) * (0.35 + 0.65 * bandaBaja);
        col += vec3(0.95, 0.56, 0.22) * pow(mu, 16.0) * 0.55;
        // Disco solar limpio de tamaño natural (~0.6° de diámetro aparente)
        float disco = smoothstep(0.99935, 0.99988, mu);
        col += vec3(3.4, 2.25, 1.15) * disco;

        // Pocas nubes altas y estiradas (cirros iluminados por debajo por el sol bajo)
        if (v.y > 0.025) {
          vec2 uv = v.xz / (v.y + 0.28) * 0.78;
          uv += vec2(t * 0.0020, -t * 0.0012);
          float c1 = fbm(uv * vec2(1.5, 0.68));
          float c2 = fbm(uv * vec2(3.2, 1.7) + 9.2);
          float nube = smoothstep(0.63, 0.86, c1 * 0.72 + c2 * 0.28) * smoothstep(0.04, 0.22, v.y) * smoothstep(0.85, 0.36, v.y);
          vec3 nubeSol = mix(vec3(0.92, 0.84, 0.72), vec3(1.25, 0.86, 0.50), pow(mu, 1.6));
          vec3 nubeSom = vec3(0.24, 0.30, 0.38); // #616C7D
          vec3 nubeCol = mix(nubeSom, nubeSol, 0.45 + 0.55 * pow(mu, 0.65));
          col = mix(col, nubeCol, nube * 0.55);
        } else {
          vec3 marLejos = mix(vec3(0.07, 0.22, 0.29), aireHoriz, exp(v.y * 14.0));
          marLejos += vec3(0.55, 0.30, 0.11) * pow(mu, 3.5) * 0.45;
          col = mix(col, marLejos, smoothstep(0.0, -0.025, v.y));
        }

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
}

/** Mar de verdad: una sola malla GPU con ola larga + rizo pequeño, color por distancia, camino del sol y espuma solo de contacto. */
function creaMar(uT) {
  const NX = 104, NZ = 92;
  const pos = new Float32Array((NX + 1) * (NZ + 1) * 3);
  const idx = [];
  const mapX = u => Math.sign(u) * (Math.abs(u) * 26 + Math.pow(Math.abs(u), 2.35) * 455);
  const mapZ = v => {
    if (v < 0) return 27 - Math.abs(v) * 48 - Math.pow(Math.abs(v), 2.0) * 85;
    return 27 + v * 36 + Math.pow(v, 2.35) * 420;
  };
  let k = 0;
  for (let j = 0; j <= NZ; j++) {
    const v = (j / NZ) * 2 - 1, z = mapZ(v);
    for (let i = 0; i <= NX; i++) {
      const u = (i / NX) * 2 - 1, x = mapX(u);
      pos[k++] = x; pos[k++] = Y_MAR; pos[k++] = z;
    }
  }
  for (let j = 0; j < NZ; j++) {
    for (let i = 0; i < NX; i++) {
      const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  geo.setIndex(idx);

  const mat = new T.ShaderMaterial({
    uniforms: {t: uT, uSun: {value: L_SUN}},
    vertexShader: `
      uniform float t;
      varying vec3 vW;
      varying float vOla;

      float ola(vec2 p, float tm) {
        float h = 0.0;
        h += sin(dot(p, vec2(0.08, -0.24)) - tm * 1.22) * 0.165;
        h += sin(dot(p, vec2(-0.16, -0.18)) - tm * 1.48 + 1.3) * 0.095;
        h += sin(dot(p, vec2(0.30, -0.15)) - tm * 1.98 + 2.7) * 0.048;
        h += sin(dot(p, vec2(-0.10, 0.36)) - tm * 2.30 + 4.1) * 0.028;
        return h;
      }

      void main() {
        vec3 p = position;
        float distMuelle = max(0.0, p.z - 27.3);
        float calma = smoothstep(0.0, 4.2, distMuelle + max(0.0, abs(p.x) - 16.5));
        float distLejos = 1.0 - smoothstep(145.0, 420.0, length(p.xz - vec2(0.0, 27.0)));
        float h = ola(p.xz, t) * (0.40 + 0.60 * calma) * (0.25 + 0.75 * distLejos);
        p.y += h;
        vOla = h;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vW = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `#include <common>
      uniform float t;
      uniform vec3 uSun;
      varying vec3 vW;
      varying float vOla;

      float hash(vec2 p) {
        p = fract(p * vec2(0.1031, 0.1030));
        p += dot(p, p.yx + 33.33);
        return fract((p.x + p.y) * p.x);
      }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }

      // Ola larga + oleaje medio + rizo fino (en movimiento real)
      float marH(vec2 p, float tm, float lod) {
        float h = 0.0;
        h += sin(dot(p, vec2(0.08, -0.24)) - tm * 1.22) * 0.18;
        h += sin(dot(p, vec2(-0.16, -0.18)) - tm * 1.48 + 1.3) * 0.11;
        h += sin(dot(p, vec2(0.30, -0.15)) - tm * 1.98 + 2.7) * 0.055;
        float m1 = sin(p.x * 0.58 - p.y * 0.92 - tm * 2.15 + noise(p * 0.24) * 1.8) * 0.044;
        float m2 = sin(-p.x * 1.12 - p.y * 0.78 - tm * 2.65) * 0.024;
        float r1 = (noise(p * 1.05 + vec2(tm * 0.52, -tm * 0.78)) - 0.5) * 0.044;
        float r2 = (noise(p * 2.65 + vec2(-tm * 0.85, -tm * 1.05)) - 0.5) * 0.022;
        float r3 = (noise(p * 6.0 + vec2(tm * 1.15, tm * 0.65)) - 0.5) * 0.010;
        return h + (m1 + m2 + r1) * lod + (r2 + r3) * lod * lod;
      }

      vec3 cieloRef(vec3 d) {
        float mu = max(dot(d, uSun), 0.0);
        float elev = max(d.y, 0.0);
        vec3 aireHoriz = vec3(0.24, 0.42, 0.47);
        vec3 cieloMedio = vec3(0.13, 0.33, 0.55);
        vec3 cenit = vec3(0.055, 0.175, 0.40);
        vec3 col = mix(aireHoriz, cieloMedio, pow(clamp(elev * 2.5, 0.0, 1.0), 0.62));
        col = mix(col, cenit, pow(clamp(elev * 1.15, 0.0, 1.0), 0.85));
        col += vec3(0.68, 0.37, 0.13) * pow(mu, 2.8) * (0.35 + 0.65 * exp(-elev * 5.0));
        col += vec3(0.95, 0.56, 0.22) * pow(mu, 16.0) * 0.52;
        return col;
      }

      float distMuelle(vec2 p) {
        vec2 q = abs(p - vec2(0.0, 17.5)) - vec2(17.4, 10.1);
        return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
      }
      float distBarco(vec2 p) {
        vec2 q = p - vec2(-1.0, 31.1);
        float cs = 0.999, sn = 0.04;
        q = vec2(q.x * cs + q.y * sn, -q.x * sn + q.y * cs);
        return (length(vec2(q.x / 6.3, q.y / 1.65)) - 1.0) * 2.4;
      }
      float distLaderas(vec2 p) {
        float dx = abs(p.x) - 29.0;
        float dz = p.y - 4.0;
        vec2 q = abs(vec2(dx, dz)) - vec2(13.0, 23.5);
        return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) + (noise(p * 0.16) - 0.5) * 3.8;
      }
      float distIslote(vec2 p) {
        vec2 q = p - vec2(-22.0, 168.0);
        return (length(vec2(q.x / 30.0, q.y / 14.0)) - 1.0) * 16.0;
      }

      void main() {
        vec3 V = normalize(cameraPosition - vW);
        float dist = length(cameraPosition - vW);
        float lod = clamp(1.0 - smoothstep(22.0, 210.0, dist), 0.18, 1.0);

        float e = mix(0.08, 0.42, smoothstep(15.0, 165.0, dist));
        float h0 = marH(vW.xz, t, lod);
        float hx = marH(vW.xz + vec2(e, 0.0), t, lod);
        float hz = marH(vW.xz + vec2(0.0, e), t, lod);
        vec3 N = normalize(vec3((h0 - hx) / e * 1.18, 1.0, (h0 - hz) / e * 1.18));

        float dM = distMuelle(vW.xz);
        float dB = distBarco(vW.xz);
        float dL = distLaderas(vW.xz);
        float dI = distIslote(vW.xz);
        float dCosta = min(min(dM, dL), dI);

        // Color que cambia con profundidad y distancia (turquesa #5D8B93 en orilla -> azul Egeo profundo mar adentro)
        float orilla = smoothstep(18.0, 0.0, dCosta);
        vec3 aguaOrilla = vec3(0.080, 0.285, 0.310);
        vec3 aguaMedia  = vec3(0.025, 0.145, 0.210);
        vec3 aguaFondo  = vec3(0.012, 0.068, 0.135);
        vec3 cuerpo = mix(aguaFondo, aguaMedia, smoothstep(170.0, 18.0, dist));
        cuerpo = mix(cuerpo, aguaOrilla, orilla * 0.85);

        // Contraste claro-oscuro entre lomo iluminado y seno de la ola (se lee el oleaje también desde el mar)
        float ndl = max(dot(N, uSun), 0.0);
        cuerpo *= mix(0.66, 1.34, ndl);
        // Facetas celestes en los lomos inclinados de las olas largas (legibles mirando hacia el edificio)
        float lomo = smoothstep(0.03, 0.22, length(N.xz));
        cuerpo += vec3(0.035, 0.115, 0.155) * lomo * (0.45 + 0.55 * ndl);

        // Luz esmeralda traslúcida en las crestas cuando el sol bajo atraviesa la ola
        float tras = pow(max(dot(V, -uSun + N * 0.50), 0.0), 2.8) * smoothstep(-0.08, 0.20, vOla);
        cuerpo += vec3(0.06, 0.27, 0.24) * tras * 0.75;

        // Sombra suave del barco y del muelle sobre el agua
        float somBarco = smoothstep(2.4, -0.5, dB);
        cuerpo *= mix(1.0, 0.48, somBarco * 0.75);
        float somMuelle = smoothstep(2.4, 0.0, dM) * smoothstep(29.0, 27.2, vW.z);
        cuerpo *= mix(1.0, 0.70, somMuelle);

        // Reflexión Fresnel del cielo de tarde
        float ndv = max(dot(N, V), 0.001);
        float fresnel = 0.04 + 0.92 * pow(1.0 - ndv, 3.8);
        vec3 R = reflect(-V, N);
        R.y = max(R.y, 0.012);
        vec3 refCielo = cieloRef(normalize(R));
        vec3 col = mix(cuerpo, refCielo, fresnel * 0.86);

        // Camino dorado del sol sobre el agua (glitter ancho + facetas chispeantes en los rizos)
        vec3 H = normalize(uSun + V);
        float ndh = max(dot(N, H), 0.0);
        float rizoBrillo = 0.42 + 0.58 * noise(vW.xz * 2.1 + vec2(t * 0.85, -t * 1.15));
        float caminoAncho = pow(ndh, 22.0) * 0.62;
        float caminoVivo  = pow(ndh, 140.0) * 2.85 * rizoBrillo;
        float chispa      = pow(ndh, 480.0) * 5.2 * smoothstep(0.40, 0.80, rizoBrillo);
        vec3 luzSol = vec3(1.32, 0.84, 0.38);
        col += luzSol * (caminoAncho + caminoVivo + chispa) * (1.0 - 0.65 * somBarco);

        // Espuma SOLO de contacto (muelle, rocas y casco del barco; nunca manchas sueltas en mar abierto)
        float encaje = noise(vW.xz * 1.85 + vec2(t * 0.32, -t * 0.42)) * 0.60 +
                       noise(vW.xz * 5.2 - vec2(t * 0.48, t * 0.36)) * 0.40;
        float vaiven = 0.5 + 0.5 * sin(t * 1.55 + vW.x * 0.38 + vW.z * 0.25);

        float espMuelle = smoothstep(1.55, 0.0, dM) * smoothstep(0.36, 0.74, encaje + 0.24 * vaiven + smoothstep(0.60, 0.0, dM) * 0.45);
        float espRoca   = smoothstep(2.5, -0.3, dL) * smoothstep(0.38, 0.76, encaje + 0.22 * vaiven + smoothstep(0.95, -0.2, dL) * 0.42);
        float espBarco  = smoothstep(1.05, -0.1, dB) * smoothstep(0.36, 0.74, encaje + 0.24 * vaiven) * 0.80;
        float espIslote = smoothstep(3.4, -0.4, dI) * smoothstep(0.44, 0.78, encaje) * 0.52;
        float espuma = clamp(max(max(espMuelle, espRoca), max(espBarco, espIslote)), 0.0, 0.90);

        vec3 colEspuma = mix(vec3(0.64, 0.71, 0.76), vec3(1.0, 0.92, 0.80), 0.35 + 0.65 * ndl);
        col = mix(col, colEspuma, espuma);

        // Fusión continua con el cielo al fondo
        vec3 vHoriz = normalize(vec3(vW.x - cameraPosition.x, 0.015, vW.z - cameraPosition.z));
        vec3 niebla = cieloRef(vHoriz);
        float fNiebla = clamp(1.0 - exp(-pow(dist / 295.0, 2.0)), 0.0, 1.0);
        col = mix(col, niebla, fNiebla);

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });

  const m = new T.Mesh(geo, mat);
  m.name = 'mar';
  m.frustumCulled = false;
  return m;
}

/** Barco antiguo en el muelle con tablas de cedro cálido, borda, bancos, ánforas, remos y vela recogida (2 llamadas). */
function creaBarco(tMur) {
  const gMad = [], gTel = [];
  const L = 12.8, BX = 1.65;
  const push = (arr, geo, hex, tint = 1) => arr.push(prepGeo(geo, hex, tint));

  const beam = t => BX * Math.pow(Math.sin(Math.PI * Math.max(0.001, Math.min(0.999, t))), 0.58);
  const sheer = t => 1.05 + 1.24 * Math.pow(Math.abs(2 * t - 1), 2.5);
  const keelY = t => -0.84 + 0.55 * Math.pow(Math.abs(2 * t - 1), 3.3);

  // 1. Casco de tablas (tracas de madera clara y cálida de cedro, cinta ocre/terracota y regala de roble)
  const NS = 24, NR = 7;
  const plankHex = ['#62452d', '#8e643e', '#a6784d', '#b7895c', '#8f6540', '#bf5e3c', '#6e4a2d'];
  const hullPos = [], hullCol = [];
  const addQuad = (a, b, c, d, colHex, shade = 1) => {
    const col = new T.Color(colHex).multiplyScalar(shade);
    const pts = [a, b, c, a, c, d];
    for (const p of pts) { hullPos.push(p[0], p[1], p[2]); hullCol.push(col.r, col.g, col.b); }
  };
  const hullPt = (t, r, side, inset = 0) => {
    const x = (t - 0.5) * L;
    const w = Math.max(0, beam(t) * Math.pow(Math.sin((r / NR) * Math.PI * 0.52), 0.72) - inset);
    const y0 = keelY(t), y1 = sheer(t);
    const y = y0 + (y1 - y0) * Math.pow(r / NR, 1.10);
    return [x, y, side * w];
  };
  for (let s = 0; s < NS; s++) {
    const t0 = s / NS, t1 = (s + 1) / NS;
    for (let r = 0; r < NR; r++) {
      const hex = plankHex[r % plankHex.length];
      const v0 = 0.90 + 0.18 * h2(s * 1.7, r * 3.1);
      for (const side of [-1, 1]) {
        const p00 = hullPt(t0, r, side), p10 = hullPt(t1, r, side);
        const p11 = hullPt(t1, r + 1, side), p01 = hullPt(t0, r + 1, side);
        if (side > 0) addQuad(p00, p10, p11, p01, hex, v0);
        else addQuad(p10, p00, p01, p11, hex, v0);
        if (r >= 2) {
          const i00 = hullPt(t0, r, side, 0.12), i10 = hullPt(t1, r, side, 0.12);
          const i11 = hullPt(t1, r + 1, side, 0.12), i01 = hullPt(t0, r + 1, side, 0.12);
          if (side > 0) addQuad(i10, i00, i01, i11, '#8c6642', 0.85);
          else addQuad(i00, i10, i11, i01, '#8c6642', 0.85);
        }
      }
      if (r === NR - 1) {
        for (const side of [-1, 1]) {
          const o0 = hullPt(t0, NR, side), o1 = hullPt(t1, NR, side);
          const i0 = hullPt(t0, NR, side, 0.16), i1 = hullPt(t1, NR, side, 0.16);
          if (side > 0) addQuad(o0, o1, i1, i0, '#7c5534', 1.0);
          else addQuad(o1, o0, i0, i1, '#7c5534', 1.0);
        }
      }
    }
    const w0 = Math.max(0.05, beam(t0) * 0.80), w1 = Math.max(0.05, beam(t1) * 0.80);
    const x0 = (t0 - 0.5) * L, x1 = (t1 - 0.5) * L, yd = 0.28;
    addQuad([x0, yd, -w0], [x1, yd, -w1], [x1, yd, w1], [x0, yd, w0], '#b48a5d', 0.92 + 0.14 * h2(s, 9));
  }
  const geoHull = new T.BufferGeometry();
  geoHull.setAttribute('position', new T.BufferAttribute(new Float32Array(hullPos), 3));
  geoHull.setAttribute('color', new T.BufferAttribute(new Float32Array(hullCol), 3));
  geoHull.setAttribute('uv', new T.BufferAttribute(new Float32Array((hullPos.length / 3) * 2), 2));
  geoHull.computeVertexNormals();
  gMad.push(geoHull);

  const addBox = (arr, w, h, d, x, y, z, hex, rx = 0, ry = 0, rz = 0) => {
    const g = new T.BoxGeometry(w, h, d);
    if (rx || ry || rz) g.rotateX(rx).rotateY(ry).rotateZ(rz);
    g.translate(x, y, z);
    push(arr, g, hex);
  };
  const addCyl = (arr, rt, rb, h, seg, x, y, z, hex, rx = 0, ry = 0, rz = 0) => {
    const g = new T.CylinderGeometry(rt, rb, h, seg);
    if (rx || ry || rz) g.rotateX(rx).rotateY(ry).rotateZ(rz);
    g.translate(x, y, z);
    push(arr, g, hex);
  };

  // Quilla, roda alta de proa y codaste con voluta dorada
  addBox(gMad, L * 0.88, 0.24, 0.22, 0, -0.84, 0, '#5a3c24');
  for (const s of [-1, 1]) {
    for (let k = 0; k < 6; k++) {
      const a = k / 5;
      const x = s * (L * 0.46 + a * 0.72 - a * a * 0.34);
      const y = 1.68 + a * 1.48;
      addBox(gMad, 0.24 - a * 0.04, 0.38, 0.20 - a * 0.03, x, y, 0, k > 3 ? '#d4a652' : '#7b5333', 0, 0, -s * (0.28 - a * 0.55));
    }
    if (s > 0) addBox(gMad, 0.95, 0.24, 0.22, L * 0.50 + 0.32, -0.10, 0, '#c09042', 0, 0, 0.08);
  }

  // Bancos de remeros (bancos transversales) y cuadernas
  for (let i = 0; i < 7; i++) {
    const t = 0.22 + (i / 6) * 0.56, x = (t - 0.5) * L, w = beam(t) * 1.72;
    addBox(gMad, 0.34, 0.07, w, x, 0.76, 0, '#a67b50');
    for (const s of [-1, 1]) addBox(gMad, 0.09, 0.65, 0.08, x, 0.58, s * (w * 0.47), '#7c5636');
  }

  // 3. Remos (6 por banda, tendidos hacia fuera desde las chumaceras con pala plana bien visible)
  for (let i = 0; i < 6; i++) {
    const t = 0.23 + (i / 5) * 0.54;
    const x = (t - 0.5) * L;
    const by = sheer(t) - 0.04, bz = beam(t) * 0.92;
    for (const side of [-1, 1]) {
      // Remo saliendo en ángulo abierto (~19° hacia abajo sobre el agua), con mango dentro del casco y pala hacia fuera
      const pIn = new T.Vector3(x + 0.25, by + 0.16, side * (bz - 0.55));
      const pOut = new T.Vector3(x - 0.55, by - 0.68, side * (bz + 2.25));
      const dir = pOut.clone().sub(pIn), len = dir.length();
      const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize());
      const gShaft = new T.CylinderGeometry(0.028, 0.036, len, 7);
      gShaft.applyQuaternion(q);
      gShaft.translate((pIn.x + pOut.x) / 2, (pIn.y + pOut.y) / 2, (pIn.z + pOut.z) / 2);
      push(gMad, gShaft, '#c69a68');

      // Pala plana ancha en el extremo exterior
      const gBlade = new T.BoxGeometry(0.20, 0.72, 0.035);
      gBlade.applyQuaternion(q);
      const pTip = pOut.clone().addScaledVector(dir.clone().normalize(), 0.22);
      gBlade.translate(pTip.x, pTip.y, pTip.z);
      push(gMad, gBlade, '#d5ad7c');
    }
  }
  // Remo timón a popa (-X)
  addCyl(gMad, 0.04, 0.05, 3.3, 8, -L * 0.42, 0.72, -1.25, '#9d7247', -0.62, 0, 0.24);
  addBox(gMad, 0.36, 0.05, 1.0, -L * 0.46, -0.45, -1.92, '#b58859', -0.62, 0, 0.24);

  // Ánforas de carga sobre cubierta
  for (const [ax, az] of [[-2.4, 0.35], [-2.05, -0.42], [2.5, 0.28]]) {
    const pts = [[0, 0], [0.09, 0], [0.20, 0.22], [0.22, 0.48], [0.08, 0.68], [0.11, 0.84], [0, 0.84]].map(([r, y]) => new T.Vector2(r, y));
    const ga = new T.LatheGeometry(pts, 10);
    ga.translate(ax, 0.28, az);
    push(gMad, ga, '#c26c46');
  }

  // 4. Mástil de pino cálido, verga y jarcias
  const mastX = 0.25, mastH = 6.35;
  addCyl(gMad, 0.075, 0.135, mastH, 12, mastX, 0.28 + mastH / 2, 0, '#9c7146');
  addBox(gMad, 0.52, 0.26, 0.52, mastX, 0.38, 0, '#6e4a2d');
  const yardY = 5.42, yardL = 6.5;
  addCyl(gMad, 0.055, 0.072, yardL, 10, mastX, yardY, 0.16, '#a97d51', 0, 0, Math.PI / 2 + 0.025);

  const addRope = (p1, p2, r = 0.018, hex = '#8c7250') => {
    const v1 = new T.Vector3(...p1), v2 = new T.Vector3(...p2);
    const dir = v2.clone().sub(v1), len = dir.length();
    const g = new T.CylinderGeometry(r, r, len, 5);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize()));
    g.translate((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, (p1[2] + p2[2]) / 2);
    push(gTel, g, hex);
  };
  addRope([mastX, mastH - 0.06, 0], [L * 0.48, 2.30, 0], 0.022);
  addRope([mastX, mastH - 0.06, 0], [-L * 0.48, 2.30, 0], 0.022);
  for (const s of [-1, 1]) {
    addRope([mastX, mastH - 0.32, 0], [mastX - 0.55, 1.08, s * 1.48], 0.017);
    addRope([mastX, mastH - 0.32, 0], [mastX + 0.55, 1.08, s * 1.48], 0.017);
    addRope([mastX + s * 2.85, yardY, 0.16], [mastX + s * 1.85, 1.18, -1.35], 0.014, '#9a805c');
  }

  // 5. Vela de lino recogida y atada bajo la verga con rizos oscuros
  const NSail = 9;
  for (let i = 0; i < NSail; i++) {
    const u = (i + 0.5) / NSail - 0.5;
    const sx = mastX + u * (yardL - 0.55);
    const segL = (yardL - 0.55) / NSail;
    const bul = 0.24 + 0.06 * Math.cos(u * Math.PI * 1.9);
    const gy = yardY - 0.25 - 0.03 * Math.cos(u * Math.PI) + u * 0.16;
    const gs = new T.CylinderGeometry(bul * 0.86, bul, segL * 0.94, 10);
    gs.scale(1.0, 1.0, 0.85);
    gs.rotateZ(Math.PI / 2 + 0.025);
    gs.translate(sx, gy, 0.22);
    push(gTel, gs, i % 2 ? '#e6dac0' : '#dcd0b4');
    const gr = new T.TorusGeometry(bul * 0.96, 0.025, 6, 12);
    gr.rotateY(Math.PI / 2);
    gr.translate(sx + segL * 0.46, gy + 0.04, 0.20);
    push(gTel, gr, '#684f34');
  }

  // Material de madera cálida (sin multiplicar por textura oscura)
  const mMad = new T.MeshLambertMaterial({vertexColors: true, side: T.DoubleSide});
  pintaPiedra(mMad, tMur, tMur, {esMadera: true, escala: 0.42});
  const mTel = new T.MeshLambertMaterial({vertexColors: true, side: T.DoubleSide});
  pintaPiedra(mTel, tMur, tMur, {esVert: true, escala: 0.65});

  const meshMad = new T.Mesh(mergeGeometries(gMad, false), mMad);
  const meshTel = new T.Mesh(mergeGeometries(gTel, false), mTel);
  meshMad.castShadow = meshMad.receiveShadow = true;
  meshTel.castShadow = meshTel.receiveShadow = true;

  const grp = new T.Group();
  grp.name = 'barco_real';
  grp.add(meshMad, meshTel);
  const baseY = Y_MAR + 0.56;
  grp.position.set(-1.0, baseY, 31.1);
  grp.rotation.y = 0.04;

  // Amarras tendidas desde los bolardos del muelle (-6 y +6, z=26.85) hasta proa y popa
  const gAm = [];
  const amarre = (p1, p2) => {
    const segs = 10;
    for (let i = 0; i < segs; i++) {
      const a0 = i / segs, a1 = (i + 1) / segs;
      const pt = a => [
        p1[0] + (p2[0] - p1[0]) * a,
        p1[1] + (p2[1] - p1[1]) * a - Math.sin(a * Math.PI) * 0.34,
        p1[2] + (p2[2] - p1[2]) * a
      ];
      const v1 = new T.Vector3(...pt(a0)), v2 = new T.Vector3(...pt(a1));
      const d = v2.clone().sub(v1);
      const g = new T.CylinderGeometry(0.028, 0.028, d.length() * 1.03, 5);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()));
      g.translate((v1.x + v2.x) / 2, (v1.y + v2.y) / 2, (v1.z + v2.z) / 2);
      push(gAm, g, '#8f7552');
    }
  };
  amarre([-6.0, 0.30, 26.85], [-6.6, -0.15, 30.8]);
  amarre([6.0, 0.30, 26.85], [4.7, -0.15, 31.3]);
  const meshAm = new T.Mesh(mergeGeometries(gAm, false), mTel);
  meshAm.castShadow = true;

  return {grp, amarras: meshAm, baseY};
}

/** Montes de los lados con roca caliza escarpada (#AD9D8D / #C5B3A0) y matas irregulares bien asentadas (2 llamadas). */
function creaLaderas(tMu, tSu) {
  const gRoca = [], gMatas = [];
  const altLadera = (s, x, z) => {
    const ax = Math.abs(x);
    const W = 16.4 - Math.max(0, 9 - z) * 0.22;
    const d = Math.max(0, ax - W);
    const perfilZ = Math.max(-3.8, Math.min(18.5, (12.8 - z) * 0.94));
    const campana = Math.exp(-Math.pow(d / 14.5, 1.8));
    const cala = z > 18 ? (z - 18) * 0.68 : 0;
    // Relieve escarpado mediterráneo (crestas y escalones calizos en vez de duna lisa)
    const ridge = Math.abs(fbm2(x * 0.095 + s * 5.2, z * 0.095) - 0.5) * 4.4;
    const step = Math.sin(z * 0.32 + fbm2(x * 0.16, z * 0.16) * 3.0) * 0.75;
    let y = (perfilZ + 1.9) * campana - 2.05 - cala + (ridge - 1.1 + step) * Math.min(1, d / 3.0 + 0.35);
    if (ax < W - 0.5) y = -4.2;
    else if (ax < W + 0.9) {
      const k = (ax - (W - 0.5)) / 1.4;
      y = -4.2 * (1 - k) + y * k;
    }
    return y;
  };

  for (const s of [-1, 1]) {
    const NX = 28, NZ = 34;
    const pos = [], col = [], idx = [];
    const cRoca = new T.Color('#ad9d8d'), cCanto = new T.Color('#c5b3a0'), cGrieta = new T.Color('#7a7673'), cTierra = new T.Color('#8e775c'), cMata = new T.Color('#576642'), cMojado = new T.Color('#52585c');
    const grid = [];
    for (let j = 0; j <= NZ; j++) {
      const z = 28.5 - (j / NZ) * 74;
      for (let i = 0; i <= NX; i++) {
        const u = i / NX, ax = 15.0 + u * 33.0, x = s * ax;
        const y = altLadera(s, x, z);
        grid.push([x, y, z]);
        pos.push(x, y, z);
        const f = fbm2(x * 0.16, z * 0.16);
        const est = 0.5 + 0.5 * Math.sin(y * 2.4 + f * 3.5);
        const c = cRoca.clone().lerp(cCanto, est * 0.55);
        if (est < 0.28) c.lerp(cGrieta, 0.38);
        if (y > 0.4) {
          c.lerp(cTierra, Math.max(0, f - 0.42) * 0.85);
          if (y > 1.5 && f > 0.50) c.lerp(cMata, (f - 0.50) * 1.25);
        }
        if (y < Y_MAR + 1.2) {
          const k = Math.max(0, Math.min(1, (Y_MAR + 1.2 - y) / 1.5));
          c.lerp(cMojado, k * 0.58);
        }
        col.push(c.r, c.g, c.b);
      }
    }
    for (let j = 0; j < NZ; j++) {
      for (let i = 0; i < NX; i++) {
        const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1;
        if (Math.max(grid[a][1], grid[b][1], grid[c][1], grid[d][1]) < -3.65) continue;
        if (s > 0) idx.push(a, b, c, b, d, c);
        else idx.push(a, c, b, b, c, d);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(col), 3));
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    gRoca.push(g.toNonIndexed());

    // Peñascos calizos angulosos (IcosahedronGeometry detalle 0 = 20 triángulos: roca facetada nítida y ligera)
    for (let k = 0; k < 34; k++) {
      const rz = 25.5 - h2(k * 3.1, s * 7.7) * 44;
      const W = 16.4 - Math.max(0, 9 - rz) * 0.22;
      const rx = s * (W + 1.2 + h2(k * 5.7, s * 2.3) * 14.5);
      const ry = altLadera(s, rx, rz);
      if (ry < -3.0 || ry > 14.0) continue;
      const rad = 0.65 + h2(k, s * 9.1) * 1.45;
      const b = new T.IcosahedronGeometry(rad, 0);
      const bp = b.attributes.position;
      for (let v = 0; v < bp.count; v++) {
        const vx = bp.getX(v), vy = bp.getY(v), vz = bp.getZ(v);
        const f = 0.72 + 0.48 * h2(vx * 3.1 + k, vz * 3.1 + vy);
        bp.setXYZ(v, vx * f * 1.28, vy * f * 0.62, vz * f * 1.15);
      }
      b.rotateY(h2(k, 11) * 6.28);
      b.translate(rx, ry - rad * 0.12, rz);
      gRoca.push(prepGeo(b, k % 3 === 0 ? '#c5b3a0' : '#ad9d8d', 0.88 + 0.20 * h2(k, 4)));
    }

    // Matas mediterráneas bajas e irregulares (detalle 0 = 20 tris, bien hundidas en el terreno, nunca bolas flotando)
    const greens = ['#3f5232', '#52643f', '#36462b', '#62704a'];
    for (let k = 0; k < 64; k++) {
      const mz = 22.0 - h2(k * 4.3, s * 13.1) * 46;
      const W = 16.4 - Math.max(0, 9 - mz) * 0.22;
      const mx = s * (W + 1.5 + h2(k * 8.9, s * 5.3) * 13.5);
      const my = altLadera(s, mx, mz);
      if (my < -0.2 || my > 15.8) continue;
      const r0 = 0.34 + h2(k * 2.1, s * 17.3) * 0.42;
      const hex = greens[k % greens.length];
      for (let j = 0; j < 3; j++) {
        const a = j * 2.09 + h2(k, j) * 1.4;
        const r = r0 * (j === 0 ? 1.0 : 0.72);
        const m = new T.IcosahedronGeometry(r, 0);
        const mp = m.attributes.position;
        for (let v = 0; v < mp.count; v++) {
          const vx = mp.getX(v), vy = mp.getY(v), vz = mp.getZ(v);
          const f = 0.72 + 0.55 * h2(vx * 5.3 + k + j, vz * 5.3 + vy);
          mp.setXYZ(v, vx * f * 1.32, vy * f * 0.62, vz * f * 1.24);
        }
        m.translate(mx + Math.cos(a) * r0 * (j ? 0.56 : 0), my + r * 0.16, mz + Math.sin(a) * r0 * (j ? 0.56 : 0));
        gMatas.push(prepGeo(m, hex, 0.85 + 0.26 * h2(k + j, s)));
      }
    }
  }

  const mRoca = new T.MeshLambertMaterial({vertexColors: true, side: T.DoubleSide});
  pintaPiedra(mRoca, tMu, tSu, {esVert: true, escala: 0.22});
  const mMata = new T.MeshLambertMaterial({vertexColors: true});
  pintaPiedra(mMata, tMu, tSu, {esVert: true, escala: 0.55});

  const meshRoca = new T.Mesh(mergeGeometries(gRoca, false), mRoca);
  const meshMatas = new T.Mesh(mergeGeometries(gMatas, false), mMata);
  meshRoca.castShadow = meshRoca.receiveShadow = true;
  meshMatas.castShadow = meshMatas.receiveShadow = true;
  meshRoca.name = 'laderas_roca';
  meshMatas.name = 'laderas_matas';
  return [meshRoca, meshMatas];
}

/** Islote calizo de perfil natural (loma y acantilado, sin pico polar) + costa lejana en bruma #5D8B93 (1 llamada). */
function creaCosta() {
  const parts = [];
  const addRidge = (cx, cz, rx, rz, hMax, seed) => {
    const NR = 14, NA = 32;
    const pos = [], col = [], idx = [];
    const cBase = new T.Color('#ad9d8d'), cTop = new T.Color('#c5b3a0'), cVerde = new T.Color('#5a6948');
    for (let r = 0; r <= NR; r++) {
      const f = r / NR;
      for (let a = 0; a <= NA; a++) {
        const ang = (a / NA) * Math.PI * 2;
        const cs = Math.cos(ang), sn = Math.sin(ang);
        const jitter = 0.84 + 0.30 * fbm2(cs * 1.6 + seed, sn * 1.6 + seed * 2);
        const px = cx + cs * rx * f * jitter;
        const pz = cz + sn * rz * f * jitter;
        // Loma suave en coordenadas cartesianas (cero pinzamiento en el centro f=0)
        const u = (px - cx) / rx, v = (pz - cz) / rz;
        const r2 = Math.min(1, u * u + v * v);
        const domo = Math.pow(Math.max(0, 1 - r2), 1.35);
        const hombro = 0.78 + 0.28 * Math.sin(u * 2.6 + seed) + 0.24 * (fbm2(px * 0.045 + seed, pz * 0.045) - 0.5);
        const py = Y_MAR - 1.1 + hMax * domo * Math.max(0.25, hombro);
        pos.push(px, py, pz);
        const c = cBase.clone().lerp(cTop, Math.min(1, domo * 1.2));
        if (domo > 0.22 && domo < 0.80) c.lerp(cVerde, 0.42);
        col.push(c.r, c.g, c.b);
      }
    }
    for (let r = 0; r < NR; r++) {
      for (let a = 0; a < NA; a++) {
        const i0 = r * (NA + 1) + a, i1 = i0 + 1, i2 = i0 + NA + 1, i3 = i2 + 1;
        idx.push(i0, i2, i1, i1, i2, i3);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(col), 3));
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    parts.push(g.toNonIndexed());
  };

  // Islote rocoso a media distancia a la derecha al mirar al mar (-X), equilibrando el camino dorado del sol a la izquierda (+X)
  addRidge(-32, 174, 32, 14, 9.2, 3.1);
  addRidge(-52, 182, 18, 10, 5.0, 8.7);
  // Costa lejana baja y tendida en el horizonte
  addRidge(-150, 305, 138, 38, 21.0, 11.7);
  addRidge(165, 290, 118, 34, 17.5, 19.3);

  const mat = new T.ShaderMaterial({
    uniforms: {uSun: {value: L_SUN}},
    vertexShader: `
      attribute vec3 color;
      varying vec3 vC, vN, vW;
      void main() {
        vC = color;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vW = wp.xyz;
        vN = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `#include <common>
      uniform vec3 uSun;
      varying vec3 vC, vN, vW;
      void main() {
        vec3 N = normalize(vN);
        float ndl = max(dot(N, uSun), 0.0);
        vec3 luz = mix(vec3(0.18, 0.23, 0.30), vec3(1.22, 0.88, 0.54), ndl);
        vec3 col = vC * luz;
        float dist = length(cameraPosition - vW);
        vec3 vHor = normalize(vec3(vW.x - cameraPosition.x, 0.02, vW.z - cameraPosition.z));
        float mu = max(dot(vHor, uSun), 0.0);
        vec3 bruma = vec3(0.24, 0.42, 0.47) + vec3(0.68, 0.37, 0.13) * pow(mu, 2.8) * 0.72;
        float k = clamp(smoothstep(90.0, 340.0, dist), 0.0, 0.86);
        col = mix(col, bruma, k);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });

  const m = new T.Mesh(mergeGeometries(parts, false), mat);
  m.name = 'costa_lejana';
  return m;
}

/** Retira el barco de cartón y los triángulos viejos de ladera de hojas (deja cipreses y macetas intactos). */
export function limpiaHojas(hojas) {
  if (!hojas?.geometry?.index) return;
  hojas.updateMatrixWorld(true);
  const pos = hojas.geometry.attributes.position, idx = hojas.geometry.index;
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  const keep = [];
  for (let i = 0; i < idx.count; i += 3) {
    const i0 = idx.getX(i), i1 = idx.getX(i + 1), i2 = idx.getX(i + 2);
    a.fromBufferAttribute(pos, i0).applyMatrix4(hojas.matrixWorld);
    b.fromBufferAttribute(pos, i1).applyMatrix4(hojas.matrixWorld);
    c.fromBufferAttribute(pos, i2).applyMatrix4(hojas.matrixWorld);
    const cx = (a.x + b.x + c.x) / 3, cz = (a.z + b.z + c.z) / 3;
    const emax = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a));
    if (cz > 27.6) continue;
    if (Math.abs(cx) > 13.5 && emax > 0.95) continue;
    keep.push(i0, i1, i2);
  }
  hojas.geometry.setIndex(keep);
}

/** Silueta ligera (~300 tris) del pórtico HERACLEA y los 2 puestos para hornear una sola vez sus sombras largas en solFuera sin tocar sala.glb. */
function creaSiluetaPortico() {
  const gs = [];
  const box = (w, h, d, x, y, z, ry = 0) => {
    const g = new T.BoxGeometry(w, h, d);
    if (ry) g.rotateY(ry);
    g.translate(x, y, z);
    gs.push(g.toNonIndexed());
  };
  const cyl = (r, h, x, y, z) => {
    const g = new T.CylinderGeometry(r, r * 1.12, h, 8);
    g.translate(x, y, z);
    gs.push(g.toNonIndexed());
  };
  // 4 columnas del pórtico HERACLEA (z = 11.3) + entablamento y frontón (z = 8..12)
  for (const x of [-4.5, -2.35, 2.35, 4.5]) cyl(0.30, 4.55, x, 2.28, 11.3);
  box(10.6, 1.3, 4.1, 0, 5.15, 9.9);
  box(10.4, 1.6, 4.6, 0, 6.45, 9.7);
  // Muros laterales del vestíbulo
  box(10.2, 4.6, 0.5, 0, 2.3, 8.15);
  // Puestos de ChatGPT (-4.3, 15.2) y Antigravity (+4.3, 15.2)
  for (const [x, z, g] of [[-4.3, 15.2, 0.42], [4.3, 15.2, -0.42]]) {
    box(3.2, 3.6, 1.2, x, 1.8, z - 0.6, g);
  }
  const mg = mergeGeometries(gs, false);
  for (const g of gs) g.dispose();
  const m = new T.Mesh(mg, new T.MeshBasicMaterial({colorWrite: false, depthWrite: false}));
  m.castShadow = true;
  m.name = 'silueta_portico';
  return m;
}

/** Aplica sol de tarde solo al pórtico exterior de sala.glb (wP.z > 8.05) sin tocar el interior ni activar castShadow sobre sala.glb. */
export function templaPorticoExterior(M) {
  const hechos = new Set();
  M.e.traverse(o => {
    if (!o.isMesh || !o.material || o.parent?.name === 'Scene') return;
    const m = o.material;
    if (!m.isMeshBasicMaterial) return;
    if (o.name === 'plaza' || o.name === 'alto' || o.name === 'hojas') return;
    if (hechos.has(m)) return;
    hechos.add(m);
    const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey?.() || '';
    m.onBeforeCompile = (s, r) => {
      if (prev) prev(s, r);
      s.uniforms.uSunExt = {value: L_SUN};
      if (!s.vertexShader.includes('varying vec3 vExtP')) {
        s.vertexShader = s.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec3 vExtP, vExtN;')
          .replace('#include <project_vertex>', '#include <project_vertex>\nvExtP = (modelMatrix * vec4(transformed, 1.0)).xyz; vExtN = normalize(mat3(modelMatrix) * normal);');
      }
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vExtP, vExtN;\nuniform vec3 uSunExt;')
        .replace('#include <opaque_fragment>', `{
          // Solo exterior (z > 8.05): pórtico HERACLEA y puestos de la plaza. Dentro (z <= 8.0) queda 100% intacto.
          float ext = smoothstep(8.04, 8.32, vExtP.z);
          if (ext > 0.001) {
            vec3 N = normalize(vExtN);
            float ndl = max(dot(N, uSunExt), 0.0);
            float bajoTecho = smoothstep(12.2, 10.6, vExtP.z) * smoothstep(5.4, 3.6, vExtP.y) * smoothstep(5.3, 4.3, abs(vExtP.x));
            float enSol = ndl * (1.0 - 0.65 * bajoTecho);
            // Sombras largas y suaves de las 4 columnas sobre el suelo del porche (z 8..12)
            float somCol = 0.0;
            if (vExtP.y < 0.35 && vExtP.z > 8.1 && vExtP.z < 12.6) {
              float cxs[4]; cxs[0] = -4.5; cxs[1] = -2.35; cxs[2] = 2.35; cxs[3] = 4.5;
              vec2 sd = normalize(-uSunExt.xz);
              for (int i = 0; i < 4; i++) {
                vec2 q = vExtP.xz - vec2(cxs[i], 11.3);
                float along = dot(q, sd);
                float perp = abs(q.x * sd.y - q.y * sd.x);
                somCol = max(somCol, smoothstep(0.56, 0.22, perp) * smoothstep(-0.1, 0.35, along) * smoothstep(5.5, 0.6, along));
              }
            }
            enSol *= (1.0 - 0.78 * somCol);
            vec3 c = max(outgoingLight, vec3(0.0));
            float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b));
            float sat = (mx - mn) / max(mx, 0.001);
            vec3 base = mix(pow(c / 2.25, vec3(1.14)) * vec3(0.84, 0.76, 0.67), pow(c / 1.85, vec3(1.06)) * vec3(0.95, 0.89, 0.82), smoothstep(0.18, 0.48, sat));
            vec3 somAzul = vec3(0.24, 0.30, 0.40);   // #616C7D
            vec3 solCal  = vec3(1.48, 1.08, 0.72);   // sol cálido de última hora
            vec3 lit = base * mix(somAzul, solCal, enSol);
            outgoingLight = mix(outgoingLight, lit, ext);
          }
        }\n#include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => prevKey + '|extSol14b';
    m.needsUpdate = true;
  });
}

/** Monta cielo, mar GPU, barco, laderas, costa lejana y luz solar de tarde con mapa de sombras horneado una sola vez (0 coste por cuadro). */
export function montaSolYMar(M) {
  let cielo = null;
  M.e.traverse(o => {
    if (o.isMesh && o.renderOrder === -1 && o.material?.isShaderMaterial) cielo = o;
  });
  if (cielo) {
    cielo.material.dispose();
    cielo.material = matCielo(M.U.t);
  }

  // Luz solar cálida de última hora de la tarde; su mapa de sombras se dibuja UNA sola vez (autoUpdate = false)
  const solFuera = new T.DirectionalLight('#ffba68', 3.15);
  solFuera.position.copy(L_SUN).multiplyScalar(58).add(new T.Vector3(0, 2, 13));
  solFuera.target.position.set(0, 2, 13);
  solFuera.castShadow = true;
  solFuera.shadow.mapSize.set(2048, 2048);
  const sc = solFuera.shadow.camera;
  sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -18; sc.near = 10; sc.far = 135;
  sc.updateProjectionMatrix();
  solFuera.shadow.bias = -0.0005;
  solFuera.shadow.normalBias = 0.035;
  solFuera.shadow.radius = 2.6;
  solFuera.shadow.autoUpdate = false;
  solFuera.shadow.needsUpdate = true;

  // Relleno hemisférico exterior: aire #5D8B93 y sombra azul #616C7D (nunca negro)
  const hemiFuera = new T.HemisphereLight('#78a6b4', '#616c7d', 0.54);
  M.e.add(solFuera, solFuera.target, hemiFuera);

  // Localizamos las luces interiores de biblioteca/sala.js para atenuarlas solo en el exterior (no lavar las sombras)
  const lucesInt = [];
  M.e.traverse(o => {
    if ((o.isHemisphereLight || o.isDirectionalLight) && o !== solFuera && o !== hemiFuera) {
      lucesInt.push({o, int0: o.intensity, cast0: o.castShadow});
    }
  });

  const mar = creaMar(M.U.t);
  const barco = creaBarco(M.tx.muro);
  const laderas = creaLaderas(M.tx.muro, M.tx.suelo);
  const costa = creaCosta();
  const silueta = creaSiluetaPortico();

  const grp = new T.Group();
  grp.name = 'solmar_exterior';
  grp.add(mar, barco.grp, barco.amarras, ...laderas, costa, silueta);
  M.e.add(grp);

  M.fuera.mar = mar;
  M.fuera.barco = barco.grp;
  M.fuera.costa = costa;
  M.fuera.laderas = laderas;

  // Después de que se hornee el mapa de sombras estático de solFuera (cuadro 2), desactivamos castShadow en la
  // arquitectura estática para que M.sol (sombra de personajes) no redibuje edificio/laderas/barco en cada cuadro.
  let tm = 0, horneado = false;
  return {
    solFuera,
    hemiFuera,
    mar,
    paso(dt, enSala, cz, enVista = false) {
      tm += dt;
      const verMar = !enSala && cz > 5.5;
      const verExt = !enSala && cz > 4.0;

      mar.visible = verMar;
      costa.visible = verMar;
      barco.grp.visible = verExt;
      barco.amarras.visible = verExt;
      laderas[0].visible = verExt;
      laderas[1].visible = verExt;

      solFuera.visible = verExt;
      hemiFuera.visible = verExt;

      // En cuanto Three.js termina el horneado único del mapa de sombras (needsUpdate pasa a false),
      // apagamos la silueta y quitamos castShadow estático para no duplicar llamadas en la sombra de personajes.
      if (!horneado && !solFuera.shadow.needsUpdate) {
        horneado = true;
        silueta.visible = false;
        for (const o of [M.fuera.alto, M.fuera.hojas, ...laderas, barco.amarras]) {
          if (o) o.castShadow = false;
        }
        barco.grp.traverse(o => { if (o.isMesh) o.castShadow = false; });
        M.e.traverse(o => {
          if (o.isMesh && o.parent?.userData?.esPlazaProp) o.castShadow = false;
        });
      }

      // En exterior atenuamos hemi/clave del vestíbulo para que dominen el sol de tarde y las sombras #616C7D;
      // desde 68 m en el mar (C.vista) tampoco hace falta la pasada de sombra de personajes cercanos.
      for (const l of lucesInt) {
        if (l.o.isHemisphereLight) l.o.intensity = verExt ? 0.14 : l.int0;
        else if (!l.cast0) l.o.intensity = verExt ? 0.10 : l.int0;
        else if (l.cast0) l.o.castShadow = !enVista;
      }

      if (verExt) {
        barco.grp.position.y = barco.baseY + Math.sin(tm * 1.22) * 0.09 + Math.sin(tm * 1.98) * 0.025;
        barco.grp.rotation.z = Math.sin(tm * 1.05 + 0.7) * 0.018;
        barco.grp.rotation.x = Math.cos(tm * 1.32) * 0.022;
      }
    }
  };
}
