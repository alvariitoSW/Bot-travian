/* AQVILA · CG4: el entorno de la pantalla de mando (js/ui-mando.js): luz, niebla, cielo, suelo, piedras, árboles y polvo.
   A1 lo puso con la luz de la pantalla vieja de la campaña (ui-guerra, retirada en CG4b); A2 (este archivo) trae la luz y el campo de la maqueta GM43e («testudo-luz-campo»,
   aprobada por el usuario): sol bajo con sombras alargadas, gradación de color dentro del tonemapping, cielo con nubes
   teñido por el sol, bruma cálida, suelo de fotos con senda, calvas, manchas verdes y flores, piedras, árboles de 0 A.D.,
   lomas y montes con bruma, y polvo que levantan los pies. Adaptado a un campo de 1 200 × 700 m visto desde arriba.
   Arte: texturas y cielo de Poly Haven (CC0) y árboles de 0 A.D. (CC BY-SA 3.0); ver gobierno/maquetas/testudo-luz-campo/LICENSE.txt.
   BT1: la luz, la bruma, el cielo, el color del suelo y las matas son los de la escena a pie (MUNDO y lo de abajo, que importan
   gobierno/maquetas/bloque/escena.js y ../falange/campo.js): un solo mundo arriba y abajo.
   Uso: prepararLuz(THREE, renderer) antes de compilar nada; const E = await montarEntorno({ THREE, escena, Gr, St, UNIT_SCALE, campo });
   E.alt(x, z) da la altura; E.sombra dice hacia dónde cae la sombra; E.tick(dt, S, Sim, camara, altoPx) mueve el polvo; E.soltar() lo quita.
   Coordenadas de la escena: X = x del simulador, Z = −y (Roma, en y < 0, queda hacia +Z, cerca de la cámara). */
const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/* campo de la escaramuza: solo paisaje (lomas, piedras y árboles alrededor); el simulador aún no tiene terreno */
const CAMPOS = { llano: { h: 0.35, arb: 140, pie: 120 }, colina: { h: 2.6, arb: 300, pie: 260 }, bosque: { h: 0.9, arb: 900, pie: 160 }, mixto: { h: 1, arb: 400, pie: 200 }, rio: { h: 0.5, arb: 260, pie: 170 } };
export const LLANO = { x: 640, z: 390 };      /* la zona llana donde se lucha (las figuras van a ras de suelo, y = 0) */
const ARTE = n => 'gobierno/maquetas/testudo-luz-campo/arte/' + n;   /* las fotos de la maqueta GM43e (ya en la caché de sw.js) */
/* ---------- BT1 · un solo mundo: lo que comparten la batalla grande (este archivo, js/ui-mando.js) y la escena a pie
   (gobierno/maquetas/bloque/escena.js con ../falange/campo.js). La luz, la bruma, el cielo, el color del suelo y las matas de hierba
   salen de aquí; cada escena solo pone su escala (dónde va la senda, qué es «lejos»). Lo comprueba test/graficos-bt1.mjs ---------- */
export const MUNDO = Object.freeze({
  id: 'gm43e-bt1',                     /* el mismo en las dos escenas (window.__mundo); si cambia la luz o el suelo, súbelo */
  horiz: '#dcb888',                    /* el cielo junto al horizonte y el fondo */
  bruma: '#c9a77a',                    /* la bruma, cálida */
  /* el sol: bajo (unos 21 grados), delante y a la derecha. Un término medio: a pie da contraluz dorado (GM43e) y desde arriba no deja
     a los hombres negros (lo que pasaba con el sol de frente visto desde lo alto) */
  sol: [0.45, 0.36, -0.82], colSol: 0xffcb90, fuerzaSol: 3.0,
  cielo: [0xb9c8e0, 0x6e5a3e, 1.5],    /* luz del cielo: arriba, suelo, fuerza */
  relleno: [0xfff0dc, 2.4, -0.4, 0.6, 1],   /* el cielo que rebota, desde detrás de la cámara: sin él, las espaldas a contraluz salen negras */
  exposicion: 1.08,
  /* las matas de hierba: secas y verdes */
  seca: ['#c9b46c', '#b3a05a', '#a8a85a'], verde: ['#7e9440', '#6b8436', '#94a050']
});
/* la bruma, con una sola regla para las dos alturas: las tropas a la distancia de juego (D: de la cámara al suelo que mira en el centro
   de la pantalla) quedan nítidas y el horizonte se pierde. FogExp2: bruma = 1 − e^(−(k·d)²); con k = 0,15 / D, a D un 2 %, a 2·D un 9 %,
   a 6·D (el horizonte) más del 50 %. A pie D ≈ 55 m (k ≈ 0,0027; antes 0,0042 fijo); en Ásculo D ≈ 140 m; desde arriba, cientos de metros */
export const brumaPara = D => 0.15 / Math.max(40, D);
export const distanciaVista = camara => { const e = camara.matrixWorld.elements, vy = -e[9]; return vy < -0.05 ? Math.min(3000, camara.position.y / -vy) : 3000; };   /* la cámara mira por −z */
export function ajustaBruma(escena, camara) {
  if (!escena.fog || !escena.fog.isFogExp2) return;
  escena.fog.density = brumaPara(distanciaVista(camara));
}
/* el cielo: la foto con nubes (Kloofendal 48d, Poly Haven, CC0) teñida por el sol; la misma esfera en las dos escenas */
export function crearCielo(THREE, tCielo, SOL) {
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(9000, 40, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uCielo: { value: tCielo }, uSol: { value: SOL }, uH: { value: new THREE.Color(MUNDO.horiz) } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vD; uniform sampler2D uCielo; uniform vec3 uSol, uH;
    void main(){ vec3 d = normalize(vD); float e = asin(clamp(d.y, -1.0, 1.0));
      vec3 c = texture2D(uCielo, vec2(fract((atan(d.z, d.x) - atan(uSol.z, uSol.x)) / 6.2831853 + 0.1), clamp((e + 0.0733) / 1.6441, 0.002, 0.998))).rgb; c = pow(c, vec3(1.25)) * 1.05;
      float s = max(dot(d, uSol), 0.0);
      c *= mix(vec3(0.82, 0.9, 1.04), vec3(1.22, 0.98, 0.72), pow(s, 2.0)) * mix(vec3(1.12, 0.95, 0.76), vec3(1.0), smoothstep(0.02, 0.4, e));
      c = mix(c, c * vec3(0.6, 0.76, 1.0), smoothstep(0.06, 0.5, e) * (1.0 - pow(s, 2.0)));
      c = mix(uH, c, smoothstep(-0.01, 0.1, e));
      c += vec3(1.0, 0.72, 0.42) * (pow(s, 8.0) * 0.55 + pow(s, 90.0) * 1.2) + vec3(1.0, 0.95, 0.85) * smoothstep(0.9993, 0.9997, s) * 6.0;
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  cielo.renderOrder = -10; cielo.frustumCulled = false; return cielo;
}
/* el color del suelo: hierba seca, manchas verdes, calvas y senda de tierra; dos escalas contra la repetición. Va en el lugar de
   #include <map_fragment> de un MeshLambertMaterial. Cada escena define antes las funciones de su escala:
     float mascaraSenda(vec2 p, float n)  la senda (1 en medio)     float orillaSenda(vec2 p, float n)  la hierba pisada a sus lados
     float lejania(vec2 p)                0 donde se lucha, 1 en las lomas (matorral)
   y los uniformes uRuido, uSeca, uVerde, uTierra; varyings vW (posición en el mundo) y vNy (normal hacia arriba). Con LEJOS, menos lecturas */
export const SUELO_GLSL = `
      vec2 p = vW.xz; const mat2 GIRO = mat2(0.8, -0.6, 0.6, 0.8);
      float n1 = texture2D(uRuido, p * 0.0031).r;
      #ifdef LEJOS
      vec3 seca = texture2D(uSeca, GIRO * p * 0.073 + 0.37).rgb * vec3(1.06, 1.1, 0.82), verde = texture2D(uVerde, p * 0.061 + 0.6).rgb * vec3(1.12, 1.18, 0.92);
      float mV = smoothstep(0.32, 0.62, n1), calva = 0.0, senda = 0.0;
      vec3 c = mix(seca, verde, mV * 0.85);
      #else
      vec2 nn = texture2D(uRuido, p * 0.013 + 0.3).gb; float n2 = nn.x, n3 = nn.y;
      vec3 seca = mix(texture2D(uSeca, p * 0.21).rgb, texture2D(uSeca, GIRO * p * 0.073 + 0.37).rgb, 0.45) * vec3(1.06, 1.1, 0.82);
      vec3 verde = texture2D(uVerde, GIRO * p * 0.12).rgb * vec3(1.12, 1.18, 0.92);
      vec3 tierra = texture2D(uTierra, p * 0.26).rgb;
      float mV = smoothstep(0.32, 0.62, n1 + (n2 - 0.5) * 0.5);
      mV = mix(mV, 0.4, 0.35 * smoothstep(150.0, 600.0, distance(vW, cameraPosition)));   /* BT1: de lejos, manchas verdes más suaves */
      vec3 c = mix(seca, verde, mV * 0.85);
      float calva = smoothstep(0.72, 0.82, n2 + (n3 - 0.5) * 0.3) * (1.0 - 0.6 * smoothstep(90.0, 420.0, distance(vW, cameraPosition))), senda = mascaraSenda(p, n3), orilla = orillaSenda(p, n2);   /* BT1: de lejos las calvas se apagan (si no, el campo se ve a manchas de camuflaje) */
      c = mix(c, tierra, max(max(senda * 0.85, calva * 0.6), orilla * 0.3));
      #endif
      /* lejos, las matas ya no se dibujan una a una (o no se distinguirían): su color medio cubre el suelo donde crecerían, fuera de
         calvas y senda. Así el campo visto desde arriba es el mismo que a pie, con su hierba amarilla y verde */
      { float lm = smoothstep(30.0, 140.0, distance(vW, cameraPosition)) * (1.0 - calva * 0.85) * (1.0 - senda * 0.9);
        c = mix(c, mix(vec3(0.25, 0.2, 0.08), vec3(0.14, 0.18, 0.05), mV * 0.7), lm * 0.45); }
      c = mix(c, seca * vec3(1.08, 1.0, 0.86), smoothstep(0.97, 0.85, vNy) * 0.5);   /* laderas, más secas */
      { float mq = texture2D(uRuido, p * 0.0093 + 0.71).g; c = mix(c, vec3(0.2, 0.25, 0.12), smoothstep(0.52, 0.68, mq) * 0.65 * lejania(p)); }   /* lejos, matorral mediterráneo */
      c *= mix(0.84, 1.1, n1);
      diffuseColor.rgb *= c * 1.08;`;
/* una mata de hierba: hojas curvas, cada una distinta (azar: el generador de la escena, para que cada una siga siendo la misma) */
export function geoMata(THREE, HOJAS, azar) {
  const pos = [], col = [], nor = [], idx = []; let v = 0;
  for (let b = 0; b < HOJAS; b++) {
    const a = azar() * Math.PI * 2, r = Math.sqrt(azar()) * 0.17, bx = Math.cos(a) * r, bz = Math.sin(a) * r;
    const h = 0.5 + azar() * 0.5, w = 0.018 + azar() * 0.014, cara = azar() * Math.PI, px = Math.cos(cara) * w, pz = Math.sin(cara) * w;
    const dl = a + (azar() - 0.5) * 1.2, l = (0.12 + azar() * 0.4) * h, lx = Math.cos(dl) * l, lz = Math.sin(dl) * l;
    const pt = t => [bx + lx * t * t, h * t * (1 - 0.15 * t * t * (l / h)), bz + lz * t * t];
    const m = pt(0.5), tp = pt(1);
    pos.push(bx - px, 0, bz - pz, bx + px, 0, bz + pz, m[0] - px * 0.7, m[1], m[2] - pz * 0.7, m[0] + px * 0.7, m[1], m[2] + pz * 0.7, tp[0], tp[1], tp[2]);
    const g0 = 0.55, g1 = 0.85; col.push(g0, g0, g0, g0, g0, g0, g1, g1, g1, g1, g1, g1, 1, 1, 1);
    for (let i = 0; i < 5; i++) nor.push(0, 1, 0);
    idx.push(v, v + 1, v + 3, v, v + 3, v + 2, v + 2, v + 3, v + 4); v += 5;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}


/* ---------- la gradación de color de la maqueta (luz de A; BT1: la misma que a pie, gobierno/maquetas/bloque/escena.js la toma de aquí): ACES y luego algo más de contraste y color, sombras frías y luces cálidas.
   Va dentro del tonemapping de cada material: ninguna pasada de pantalla completa. Solo la usa el renderer que la pide (CustomToneMapping) ---------- */
export function prepararLuz(THREE, renderer) {
  const C = THREE.ShaderChunk, viejo = 'vec3 CustomToneMapping( vec3 color ) { return color; }';
  if (C.tonemapping_pars_fragment.includes(viejo)) C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace(viejo, `vec3 CustomToneMapping( vec3 color ) {
  vec3 p = sqrt( ACESFilmicToneMapping( color ) );
  float l = dot( p, vec3( 0.299, 0.587, 0.114 ) );
  p = mix( vec3( l ), p, 1.18 );
  p = mix( p, p * p * ( 3.0 - 2.0 * p ), 0.45 );
  p += vec3( -0.012, 0.004, 0.022 ) * ( 1.0 - l ) * ( 1.0 - l ) + vec3( 0.03, 0.012, -0.03 ) * l * l;
  p = clamp( p, 0.0, 1.0 );
  return p * p;
}`);
  renderer.toneMapping = THREE.CustomToneMapping; renderer.toneMappingExposure = MUNDO.exposicion;   /* BT1: la de la escena a pie (antes 1,22) */
}

/* ---------- ruido propio (el de la maqueta): 256×256, se repite sin costura. r: manchas grandes; g: medianas; b: finas ---------- */
let RUIDO = null; const NR = 256;
function hazRuido() {
  if (RUIDO) return RUIDO; RUIDO = new Float32Array(NR * NR * 3);
  const red = (f, s) => { const g = new Float32Array(f * f); let k = s; for (let i = 0; i < f * f; i++) { k = (k * 16807) % 2147483647; g[i] = k / 2147483647; } return g; };
  const octava = (f, s) => { const g = red(f, s), o = new Float32Array(NR * NR);
    for (let j = 0; j < NR; j++) for (let i = 0; i < NR; i++) { const x = i / NR * f, y = j / NR * f, x0 = Math.floor(x), y0 = Math.floor(y), tx = x - x0, ty = y - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const v = (a, b) => g[((b % f) * f) + (a % f)]; o[j * NR + i] = (v(x0, y0) * (1 - sx) + v(x0 + 1, y0) * sx) * (1 - sy) + (v(x0, y0 + 1) * (1 - sx) + v(x0 + 1, y0 + 1) * sx) * sy; }
    return o; };
  [[4, 8, 16, 32], [8, 16, 32, 64], [16, 32, 64, 128]].forEach((fs, c) => {
    const os = fs.map((f, k) => octava(f, 11 + c * 97 + k * 13)), pesos = [0.5, 0.27, 0.15, 0.08];
    for (let i = 0; i < NR * NR; i++) { let s = 0; for (let k = 0; k < 4; k++) s += os[k][i] * pesos[k]; RUIDO[i * 3 + c] = s; }
  });
  for (let c = 0; c < 3; c++) { let lo = 1, hi = 0; for (let i = 0; i < NR * NR; i++) { const v = RUIDO[i * 3 + c]; lo = Math.min(lo, v); hi = Math.max(hi, v); } for (let i = 0; i < NR * NR; i++) RUIDO[i * 3 + c] = (RUIDO[i * 3 + c] - lo) / (hi - lo); }
  return RUIDO;
}
function ruido(u, v, c) {
  const R = hazRuido(), x = ((u % 1) + 1) % 1 * NR - 0.5, y = ((v % 1) + 1) % 1 * NR - 0.5, x0 = Math.floor(x), y0 = Math.floor(y), tx = x - x0, ty = y - y0;
  const m = (a, b) => R[((((b % NR) + NR) % NR) * NR + (((a % NR) + NR) % NR)) * 3 + c];
  return (m(x0, y0) * (1 - tx) + m(x0 + 1, y0) * tx) * (1 - ty) + (m(x0, y0 + 1) * (1 - tx) + m(x0 + 1, y0 + 1) * tx) * ty;
}
function texRuido(THREE) {
  const R = hazRuido(), d = new Uint8Array(NR * NR * 4); for (let i = 0; i < NR * NR; i++) { d[i * 4] = R[i * 3] * 255; d[i * 4 + 1] = R[i * 3 + 1] * 255; d[i * 4 + 2] = R[i * 3 + 2] * 255; d[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, NR, NR); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
/* la senda: un camino de tierra que cruza el campo por detrás de las líneas romanas y se tuerce (misma fórmula aquí y en el sombreador) */
const sendaZ = x => 300 + 38 * Math.sin(x * 0.0042 + 0.6) + 12 * Math.sin(x * 0.013) - 0.00009 * x * x;
const GLSL_SENDA = 'float sendaZ(float x){ return 300.0 + 38.0 * sin(x * 0.0042 + 0.6) + 12.0 * sin(x * 0.013) - 0.00009 * x * x; }\n'
  + 'float sendaX(float z){ return 150.0 + 42.0 * sin(z * 0.005 + 1.0) + 14.0 * sin(z * 0.017); }\n';
/* BT1 (2.ª vuelta): una segunda senda de frente, que cruza el campo entre los dos ejércitos, como la de a pie */
const sendaX = z => 150 + 42 * Math.sin(z * 0.005 + 1) + 14 * Math.sin(z * 0.017);
/* BT1: la escala de este campo para SUELO_GLSL: la senda va de lado a lado (a pie, de frente), algo más ancha que a pie para que se lea
   desde arriba; el matorral, en las lomas de fuera del llano */
const GLSL_ESCALA = `float dSenda(vec2 p){ return min(abs(p.y - sendaZ(p.x)), abs(p.x - sendaX(p.y))); }
float anchoSenda(){ return 1.0 + 0.003 * distance(vW, cameraPosition); }   /* la anchura que se ve: 2 m de cerca; de lejos, algo más, para que se lea */
float gW, gD;   /* BT8: la distancia a la senda, una sola vez (orillaSenda va siempre detras) */
float mascaraSenda(vec2 p, float n){ gW = anchoSenda(); gD = dSenda(p); return 1.0 - smoothstep(gW, gW * 2.6, gD + (n - 0.5) * 2.2); }
float orillaSenda(vec2 p, float n){ return 1.0 - smoothstep(gW * 2.4, gW * 5.5, gD + (n - 0.5) * 2.2); }
float lejania(vec2 p){ return smoothstep(700.0, 950.0, max(abs(p.x), abs(p.y) * 1.6)); }
`;
const masSenda = (x, z) => 1 - suave(1.0, 2.6, Math.min(Math.abs(z - sendaZ(x)), Math.abs(x - sendaX(z))) + (ruido(x * 0.013 + 0.3, z * 0.013 + 0.3, 2) - 0.5) * 2.2);
const masCalva = (x, z) => suave(0.72, 0.82, ruido(x * 0.013 + 0.3, z * 0.013 + 0.3, 1) + (ruido(x * 0.013 + 0.3, z * 0.013 + 0.3, 2) - 0.5) * 0.3);
const masVerde = (x, z) => suave(0.32, 0.62, ruido(x * 0.0031, z * 0.0031, 0) + (ruido(x * 0.013 + 0.3, z * 0.013 + 0.3, 1) - 0.5) * 0.5);

export async function montarEntorno({ THREE, escena, Gr, St, UNIT_SCALE, campo, renderer, S: S0 }) {
  /* BT6 · el río: corre a lo largo del campo, por fuera del flanco izquierdo de tu línea, como el Aufidus en Cannas. Solo paisaje: el simulador
     no lo conoce (quien se meta lo vadea, es somero). rioX(z): su centro; dRio: a cuánto queda un punto de su centro */
  let rioBase = -330; if (S0 && S0.man && S0.man.length) { let x0 = 1e9; for (const u of S0.man) x0 = Math.min(x0, u.x); rioBase = Math.max(-560, Math.min(-170, x0 - 120)); }
  const RIO = campo === 'rio', ANR = 17, rioX = z => rioBase + 26 * Math.sin(z * 0.0065 + 0.8) + 9 * Math.sin(z * 0.019), dRio = (x, z) => RIO ? Math.abs(x - rioX(z)) : 1e9;
  const CV = CAMPOS[campo] || CAMPOS.mixto, HORIZ = MUNDO.horiz, puestos = [], texs = [];
  const pon = (o, k) => { o.userData.taller = k || o.userData.taller || 'paisaje'; escena.add(o); puestos.push(o); return o; };   /* BT3: la parte que el Taller puede apagar */
  let semilla = 99; const rnd = () => { semilla = (semilla * 1664525 + 1013904223) >>> 0; return semilla / 4294967296; };
  const SOL = new THREE.Vector3(...MUNDO.sol).normalize();
  /* BT1: la luz y la bruma de la escena a pie (MUNDO), la misma regla de bruma (ajustaBruma en tick: nítido donde miras, bruma en el horizonte).
     Antes aquí: sol de lado 0xffdcb0 3,5, cielo 0xb4c4dc/0x5c5e34, relleno 0xc0cce0 1,7 y bruma verdosa #c3c0a4 fija */
  escena.background = new THREE.Color(HORIZ);
  escena.fog = new THREE.FogExp2(MUNDO.bruma, brumaPara(400));
  pon(new THREE.HemisphereLight(...MUNDO.cielo), 'luz');
  const sol = pon(new THREE.DirectionalLight(MUNDO.colSol, MUNDO.fuerzaSol), 'luz'); sol.position.copy(SOL).multiplyScalar(200);
  /* relleno desde detrás de la cámara (el cielo que rebota): sin él las espaldas, lejos del sol, quedarían negras */
  pon(new THREE.DirectionalLight(MUNDO.relleno[0], MUNDO.relleno[1]), 'luz').position.set(MUNDO.relleno[2], MUNDO.relleno[3], MUNDO.relleno[4]);

  const cargar = n => new THREE.TextureLoader().loadAsync(ARTE(n)).then(t => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 2; texs.push(t); return t; }).catch(() => null);
  const [tSeca, tVerde, tTierra, tRoca, tCielo] = await Promise.all(['hierba_seca.jpg', 'hierba_verde.jpg', 'tierra.jpg', 'roca.jpg', 'cielo.jpg'].map(cargar));
  const uRuido = { value: texRuido(THREE) }; texs.push(uRuido.value);
  const BRUMA = escena.fog.color.clone();

  /* relieve: llano donde se lucha; fuera, lomas suaves y, lejos, un horizonte de colinas */
  function alt(x, z) {
    const dx = Math.max(0, Math.abs(x) - LLANO.x), dz = Math.max(0, Math.abs(z) - LLANO.z), d = Math.hypot(dx, dz), f = suave(0, 220, d);
    let h = CV.h * 3 * f * (1.4 + 1.8 * Math.sin(x * 0.009 + 1.7) * Math.cos(z * 0.008 - 0.6) + 0.9 * Math.sin(x * 0.02 + z * 0.013)) * (1 + d / 400);
    h += f * 30 * ruido(x * 0.0011 + 0.2, z * 0.0011 + 0.6, 0) ** 2;
    const r = Math.hypot(x * 0.8, z); h += 160 * suave(1150, 1700, r) * (0.65 + 0.35 * Math.sin(Math.atan2(x, z) * 4 + 1));
    if (RIO) h *= suave(45, 190, dRio(x, z));   /* BT6: el río va por su vega, llana */
    return Math.max(0, h);
  }

  /* ---------- cielo: la foto con nubes teñida por el sol (crearCielo, el mismo que a pie) ---------- */
  if (tCielo) {
    tCielo.generateMipmaps = false; tCielo.minFilter = THREE.LinearFilter;
    pon(crearCielo(THREE, tCielo, SOL));   /* BT1: el mismo cielo que a pie */
    /* el mismo cielo, como reflejo para el bronce y el hierro de los soldados (sin él, el metal sale negro); se calcula una vez */
    if (renderer) try { const pm = new THREE.PMREMGenerator(renderer), tc = tCielo.clone(); tc.mapping = THREE.EquirectangularReflectionMapping; tc.needsUpdate = true;
      const rt = pm.fromEquirectangular(tc); pm.dispose(); tc.dispose(); escena.environment = rt.texture; escena.environmentIntensity = 0.42; texs.push({ dispose: () => rt.dispose() });
    } catch (e) { console.warn('sin reflejo del cielo', e); }
  }

  /* ---------- montes: dos cordilleras con silueta, pliegues y bruma al pie (de la maqueta, a esta escala) ---------- */
  [[2700, 260, '#3c443e', 0.3, 7.0], [5600, 820, '#59606f', 0.45, 3.0]]   /* BT1: los colores de a pie */.forEach(([r, altM, col, bruma, fq], k) => {
    const n = 300, pos = [], uv = [], idx = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = t * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r;
      const h = altM * (0.18 + 0.75 * ruido(t * fq, 0.13 + k * 0.4, 0) ** 1.5 + 0.22 * ruido(t * fq * 4, 0.7 + k * 0.2, 1) + 0.06 * ruido(t * fq * 16, 0.4, 2));
      pos.push(x, -60, z, x, h, z); uv.push(t, 0, t, 1);
      if (i < n) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: false, depthWrite: false, uniforms: { uRuido, uC: { value: new THREE.Color(col) }, uB: { value: BRUMA }, uBruma: { value: bruma }, uFq: { value: fq } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vUv; uniform sampler2D uRuido; uniform vec3 uC, uB; uniform float uBruma, uFq;
        void main(){ float x = vUv.x * uFq;
          float pl = texture2D(uRuido, vec2(x * 2.3 + vUv.y * 0.18, vUv.y * 0.12)).g, n = texture2D(uRuido, vec2(x * 6.0, vUv.y * 0.9)).b, b = texture2D(uRuido, vec2(x * 3.0, vUv.y * 0.6 + 0.4)).r;
          vec3 c = uC * mix(0.72, 1.18, smoothstep(0.3, 0.75, pl + (n - 0.5) * 0.3));
          c = mix(c, uC * vec3(0.62, 0.74, 0.6), smoothstep(0.45, 0.65, b + (0.5 - vUv.y) * 0.4) * 0.7);
          c = mix(c, uB, uBruma); c = mix(c, uB, (1.0 - smoothstep(0.08, 0.6, vUv.y)) * 0.85);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }` }));
    m.renderOrder = -9 + (1 - k); m.frustumCulled = false; pon(m);
  });

  /* ---------- SELVA-1 · el rastro de la batalla (idea del bosque de Utanomori, de «mesq», MIT; el código es nuestro). Un mapa del llano,
     4 m por casilla, que apunta por dónde han marchado y luchado las tropas: el suelo se vuelve hierba aplastada y luego barro, y las matas
     se tumban y se acortan. Solo se ve: el simulador no lo lee ---------- */
  const RA = { m: 4, x0: -LLANO.x - 160, z0: -LLANO.z - 160 }; RA.w = Math.ceil((2 * LLANO.x + 320) / RA.m); RA.h = Math.ceil((2 * LLANO.z + 320) / RA.m);
  const raD = new Uint8Array(RA.w * RA.h), raT = new THREE.DataTexture(raD, RA.w, RA.h, THREE.RedFormat, THREE.UnsignedByteType);
  raT.unpackAlignment = 1; raT.magFilter = raT.minFilter = THREE.LinearFilter; raT.needsUpdate = true; texs.push(raT);
  const uRastro = { value: raT }, uRastroO = { value: new THREE.Vector2(RA.x0, RA.z0) }, uRastroT = { value: new THREE.Vector2(RA.w * RA.m, RA.h * RA.m) };
  const hashR = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  let raSucio = false, raReloj = 0;
  /* pisa un rectángulo del suelo: centro (x, z) del mundo, eje del frente (ca, sa), ancho F, fondo D (m) y cuánto (0..1); borde algo roto */
  function pisar(x, z, ca, sa, F, D, k) {
    const r = Math.hypot(F, D) / 2 + RA.m;
    const i0 = Math.max(0, Math.floor((x - r - RA.x0) / RA.m)), i1 = Math.min(RA.w - 1, Math.ceil((x + r - RA.x0) / RA.m));
    const j0 = Math.max(0, Math.floor((z - r - RA.z0) / RA.m)), j1 = Math.min(RA.h - 1, Math.ceil((z + r - RA.z0) / RA.m));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const px = RA.x0 + (i + 0.5) * RA.m - x, pz = RA.z0 + (j + 0.5) * RA.m - z, l = px * ca + pz * sa, f = -px * sa + pz * ca, h = hashR(i, j);
      if (Math.abs(l) > F / 2 + (h - 0.5) * 6 || Math.abs(f) > D / 2 + (hashR(j, i) - 0.5) * 4) continue;
      const q = j * RA.w + i; raD[q] = Math.min(255, raD[q] + k * 255 * (0.6 + 0.8 * h));
    }
    raSucio = true;
  }
  const huella = new Map();
  function pisaTropas(S, Sim, dt) {
    for (const u of S.man) {
      const anda = u.estado === 'firme' || u.estado === 'duda' || u.estado === 'huye';
      if (!anda || !(S.t > 0)) { huella.delete(u.id); continue; }   /* antes del combate (despliegue) no se pisa */
      const x = u.x, z = -u.y, p = huella.get(u.id);
      if (!p) { huella.set(u.id, { x, z, t: S.t }); continue; }
      const F = Sim && Sim.frente ? Sim.frente(u) : 30, D = Sim && Sim.fondo ? Sim.fondo(u) : 10, ca = -Math.sin(u.a), sa = -Math.cos(u.a), d = Math.hypot(x - p.x, z - p.z);
      if (d > 60) { p.x = x; p.z = z; }   /* un salto (se ha colocado a mano): no deja raya */
      else if (d >= 3) { const n = Math.ceil(d / 3); for (let k = 1; k <= n; k++) pisar(p.x + (x - p.x) * k / n, p.z + (z - p.z) * k / n, ca, sa, F, D, u.estado === 'huye' ? 0.05 : 0.09); p.x = x; p.z = z; }
      const dT = Math.min(20, S.t - p.t); p.t = S.t;   /* segundos de batalla desde la última vez (también tras un salto) */
      if (dT > 0 && S.cont && S.cont[u.id] && S.cont[u.id].length) { const fx = Math.cos(u.a) * D / 2, fy = Math.sin(u.a) * D / 2; pisar(x + fx, -(u.y + fy), ca, sa, F, 10, 0.12 * dT); }   /* donde chocan, barro: en unos 10 s de lucha */
    }
  }
  /* ---------- SELVA-1 · una sola pincelada para el suelo y la hierba (la idea de Utanomori: la misma textura, leída en el mundo, une el suelo
     y las matas en manchas de un mismo cuadro). Se pinta aquí, con trazos al azar, y se difumina una vez ---------- */
  const uPincel = { value: null };
  {
    const N = 256, a = document.createElement('canvas'); a.width = a.height = N; const g = a.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, N, N);
    let sp = 31; const az = () => { sp = (sp * 16807) % 2147483647; return (sp - 1) / 2147483646; };
    for (let k = 0; k < 520; k++) {
      const x = az() * N, y = az() * N, l = 10 + az() * 34, w = 3 + az() * 9, an = 0.5 + (az() - 0.5) * 1.1, v = Math.round(60 + az() * 136);
      g.fillStyle = `rgba(${v},${v},${v},0.32)`;
      for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { g.save(); g.translate(x + ox, y + oy); g.rotate(an); g.beginPath(); g.ellipse(0, 0, l, w, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    }
    const b = document.createElement('canvas'); b.width = b.height = N; const gb = b.getContext('2d'); gb.filter = 'blur(2.5px)';
    for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) gb.drawImage(a, ox, oy);
    const t = new THREE.CanvasTexture(b); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 2; uPincel.value = t; texs.push(t);
  }
  const uRioB = { value: rioBase }, GLSL_RIO = RIO ? `
      { float dr = abs(p.x - (uRioB + 26.0 * sin(p.y * 0.0065 + 0.8) + 9.0 * sin(p.y * 0.019))) + (n3 - 0.5) * 7.0;
        c = mix(c, verde * vec3(0.8, 0.95, 0.72), (1.0 - smoothstep(24.0, 70.0, dr)) * 0.6);
        c = mix(c, tierra * vec3(0.66, 0.74, 0.7), 1.0 - smoothstep(19.0, 25.0, dr)); c *= mix(0.55, 1.0, smoothstep(14.0, 21.0, dr)); }` : '';
  const GLSL_RASTRO = GLSL_RIO + `
      { vec2 q = (vW.xz - uRastroO) / uRastroT; float pis = smoothstep(0.04, 0.85, texture2D(uRastro, q).r);
        pis *= 1.0 - step(1.0, max(abs(q.x - 0.5), abs(q.y - 0.5)) * 2.0);
        vec3 barro = texture2D(uTierra, p * 0.19 + 0.5).rgb * vec3(0.62, 0.52, 0.4), aplast = c * vec3(0.72, 0.64, 0.46);
        c = mix(c, mix(aplast, barro, smoothstep(0.3, 0.9, pis)), pis * 0.9); }
      { float b = texture2D(uPincel, p * 0.021).r; c *= 0.9 + 0.2 * b; c = mix(c, c * vec3(1.06, 1.0, 0.86), clamp((b - 0.5) * 1.6, 0.0, 1.0) * 0.5); }
      diffuseColor.rgb *= c * 1.08;`;

  /* ---------- suelo: hierba seca, manchas verdes, calvas, flores, tierra pisada donde se lucha y la senda; dos escalas contra la repetición ---------- */
  const g = new THREE.PlaneGeometry(4200, 4200, 160, 160).rotateX(-Math.PI / 2), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) P.setY(i, alt(P.getX(i), P.getZ(i)));
  g.computeVertexNormals(); g.deleteAttribute('uv');
  const matSuelo = new THREE.MeshLambertMaterial({ color: 0xffffff });
  if (tSeca && tVerde && tTierra) matSuelo.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uRuido, uSeca: { value: tSeca }, uVerde: { value: tVerde }, uTierra: { value: tTierra }, uRastro, uRastroO, uRastroT, uPincel, uRioB });
    sh.vertexShader = 'varying vec3 vW; varying float vNy;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = (modelMatrix * vec4(transformed, 1.0)).xyz; vNy = objectNormal.y;');
    /* BT1: el color del suelo de a pie (SUELO_GLSL) con la senda, la orilla y la lejanía de este campo */
    sh.fragmentShader = 'varying vec3 vW; varying float vNy; uniform sampler2D uRuido, uSeca, uVerde, uTierra, uRastro, uPincel; uniform vec2 uRastroO, uRastroT; uniform float uRioB;\n' + GLSL_SENDA + GLSL_ESCALA + sh.fragmentShader.replace('#include <map_fragment>', SUELO_GLSL.replace('diffuseColor.rgb *= c * 1.08;', GLSL_RASTRO));   /* SELVA-1: el rastro y la pincelada, solo en este campo */
  };
  matSuelo.customProgramCacheKey = () => 'bt1-campo-suelo-selva1' + (RIO ? '-rio' : '');
  pon(new THREE.Mesh(g, matSuelo), 'suelo').receiveShadow = true;   /* solo cuenta si la batalla enciende las sombras de verdad (ui-mando.js, SOMBRA) */

  /* ---------- piedras: sueltas por el campo y algún peñasco fuera de donde se lucha (una llamada; 80 triángulos cada una) ---------- */
  const FIJAS = [];   /* [x, z, ancho, largo] de lo que echa sombra fija */
  let gPiedra = null, matPiedra = null;   /* BT1: las mismas piedras, también dentro del llano (ponDentro) */
  {
    const gp = new THREE.IcosahedronGeometry(1, 1), pp = gp.attributes.position, uv = [], col = [], V = new THREE.Vector3();
    for (let i = 0; i < pp.count; i++) {
      V.fromBufferAttribute(pp, i); const n = ruido(V.x * 0.21 + 0.5, V.z * 0.21 + V.y * 0.13, 1), f = 0.78 + 0.42 * n;
      V.multiplyScalar(f); V.y *= 0.62; if (V.y < -0.15) V.y = -0.15 + (V.y + 0.15) * 0.3; pp.setXYZ(i, V.x, V.y, V.z);
      uv.push((V.x + V.z * 0.6) * 0.45, (V.y + V.z * 0.4) * 0.45);
      const ao = 0.55 + 0.45 * suave(-0.2, 0.5, V.y); col.push(ao, ao, ao * 0.97);
    }
    gp.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gp.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gp.computeVertexNormals();
    const lista = [], o = new THREE.Object3D(), c = new THREE.Color();
    const piedra = (x, z, s) => { if (dRio(x, z) < ANR - 3 && s > 1) return; o.position.set(x, alt(x, z) - s * 0.12, z); o.rotation.set((rnd() - 0.5) * 0.5, rnd() * 6.28, (rnd() - 0.5) * 0.5); o.scale.set(s * (0.8 + rnd() * 0.5), s * (0.7 + rnd() * 0.6), s * (0.8 + rnd() * 0.5)); o.updateMatrix(); c.setHSL(0.09 + rnd() * 0.04, 0.12 + rnd() * 0.1, 0.62 + rnd() * 0.2); lista.push([o.matrix.clone(), c.clone()]); };
    for (let i = 0; i < CV.pie; i++) { const x = (rnd() - 0.5) * 1500, z = (rnd() - 0.5) * 900; piedra(x, z, 0.35 + rnd() * rnd() * 1.4); }
    for (let i = 0; i < 40; i++) { const x = (rnd() - 0.5) * 2 * (LLANO.x + 500), z = (rnd() - 0.5) * 2 * (LLANO.z + 450); if (Math.abs(x) < LLANO.x + 20 && Math.abs(z) < LLANO.z + 20) continue; piedra(x, z, 2.5 + rnd() * 4); }
    for (let i = 0; i < 70; i++) { const x = (rnd() - 0.5) * 1400; piedra(x, sendaZ(x) + (rnd() - 0.5) * 12, 0.3 + rnd() * 0.5); }   /* guijarros junto a la senda */
    const mat = matPiedra = new THREE.MeshLambertMaterial({ map: tRoca, vertexColors: true }); gPiedra = gp;
    const im = new THREE.InstancedMesh(gp, mat, lista.length); lista.forEach(([m, cc], i) => { im.setMatrixAt(i, m); im.setColorAt(i, cc); });
    im.frustumCulled = false; pon(im);
    for (const [m] of lista) { const e = m.elements, s = Math.hypot(e[0], e[1], e[2]); if (s > 1.2) FIJAS.push([e[12], e[14], s * 1.6, s * 3.2]); }
  }

  /* ---------- árboles de 0 A.D. alrededor del llano, nunca dentro (taparían a los soldados); una hilera de cipreses junto a la senda ---------- */
  {
    const arboles = { cipres: [], olivo: [], pino: [] }, E = new THREE.Euler(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3();
    const arbol = (tipo, x, z, k) => { if (dRio(x, z) < ANR + 5) return; const e = UNIT_SCALE * k * (0.75 + rnd() * 0.6) * (tipo === 'pino' ? 0.8 : 1); arboles[tipo].push(new THREE.Matrix4().compose(V.set(x, alt(x, z) - 0.2, z), Q.setFromEuler(E.set(0, rnd() * 6.28, 0)), SC.set(e, e * (0.9 + rnd() * 0.25), e))); FIJAS.push([x, z, (tipo === 'cipres' ? 1.3 : 2.6) * e, (tipo === 'cipres' ? 6 : 7) * e]); };
    for (let k = 0, intentos = 0; k < CV.arb && intentos < CV.arb * 6; intentos++) {
      const x = (rnd() - 0.5) * 2 * (LLANO.x + 420), z = (rnd() - 0.5) * 2 * (LLANO.z + 380);
      if (Math.abs(x) < LLANO.x + 30 && Math.abs(z) < LLANO.z + 30) continue;
      if (CV.arb > 200 && ruido(x * 0.0016, z * 0.0016, 1) < 0.42) continue;   /* en bosquetes, no salpicados */
      k++; arbol(rnd() < 0.45 ? 'olivo' : rnd() < 0.6 ? 'cipres' : 'pino', x, z, 1);
    }
    for (let x = -LLANO.x - 300; x < LLANO.x + 300; x += 9 + rnd() * 7) { if (Math.abs(x) < LLANO.x + 30 || rnd() < 0.2) continue; arbol('cipres', x, sendaZ(x) - 9, 1.15); }
    for (const t in arboles) { const m = St.staticInstances(t, arboles[t]); if (m) pon(m); }
  }

  /* ---------- BT1: las matas de hierba de a pie (geoMata, mismas hojas y colores), solo alrededor de donde mira la cámara y solo
     cuando está cerca (desde la altura de general no se verían: serían menos de un píxel). Una llamada; se recolocan al mover la vista.
     Cada mata sale de su casilla del mundo con su propio azar: al volver a un sitio, las mismas matas en el mismo lugar ---------- */
  const uT = { value: 0 }, hazMatas = (N, R, CEL, ESC, DESDE, CERCA) => {   /* metros; ESC: la mata de a pie a la talla de las figuras de aquí (TALLA 1,25) */
    let sm = 7; const azarM = () => { sm = (sm * 16807) % 2147483647; return (sm - 1) / 2147483646; };
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { uT, uRastro, uRastroO, uRastroT, uPincel });
      sh.fragmentShader = 'varying float vPis, vPin;\n' + sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'))   /* la cara de atrás, tan clara */
        .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= mix(vec3(1.0), vec3(0.78, 0.7, 0.5), vPis) * (0.9 + 0.2 * vPin);');   /* SELVA-1: pisada, más parda; y la pincelada del suelo */
      sh.vertexShader = 'uniform float uT; uniform sampler2D uRastro, uPincel; uniform vec2 uRastroO, uRastroT; varying float vPis, vPin;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec2 ip = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
          float pis = smoothstep(0.04, 0.8, texture2D(uRastro, (ip - uRastroO) / uRastroT).r); vPis = pis; vPin = texture2D(uPincel, ip * 0.021).r;   /* SELVA-1 */
          vec2 tumba = normalize(vec2(sin(ip.x * 1.7 + ip.y * 0.3), cos(ip.y * 1.3 - ip.x * 0.5)) + 0.0001);
          transformed.xz += tumba * transformed.y * pis * 0.6; transformed.y *= 1.0 - 0.72 * pis;   /* tumbada y más baja donde han pasado */
          float h = transformed.y * transformed.y;
          float w = sin(uT * 1.6 + ip.x * 0.31 + ip.y * 0.17) * 0.7 + sin(uT * 2.7 + ip.x * 0.8 - ip.y * 0.5) * 0.3;
          transformed.x += w * h * 0.16; transformed.z += w * h * 0.07; }`);
    };
    mat.customProgramCacheKey = () => 'bt1-matas-selva1';
    const im = new THREE.InstancedMesh(geoMata(THREE, DESDE ? 3 : 4, azarM), mat, N); im.count = 0; im.visible = false; im.frustumCulled = false; pon(im, 'hierba');
    const SECA = MUNDO.seca.map(h => new THREE.Color(h)), VERDE = MUNDO.verde.map(h => new THREE.Color(h)), o = new THREE.Object3D(), c = new THREE.Color();
    const hash = (i, j, k) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    let cx = 1e9, cz = 1e9;
    function rellena(x0, z0) {
      cx = x0; cz = z0; let n = 0;
      for (let i = Math.floor((x0 - R) / CEL); i <= Math.ceil((x0 + R) / CEL) && n < N; i++) for (let j = Math.floor((z0 - R) / CEL); j <= Math.ceil((z0 + R) / CEL) && n < N; j++) {
        const x = (i + hash(i, j, 1)) * CEL, z = (j + hash(i, j, 2)) * CEL; if ((x - x0) ** 2 + (z - z0) ** 2 > R * R || dRio(x, z) < ANR + 1) continue;
        const d = (1 - masSenda(x, z) * 0.9) * (1 - masCalva(x, z) * 0.85) * (0.45 + 0.55 * ruido(x * 0.03, z * 0.03, 2) ** 0.7); if (hash(i, j, 3) > d) continue;
        const pal = hash(i, j, 4) < masVerde(x, z) ? VERDE : SECA; c.copy(pal[Math.floor(hash(i, j, 5) * 3)]).multiplyScalar(0.85 + hash(i, j, 6) * 0.3);
        const e = ESC * (0.6 + hash(i, j, 7) * hash(i, j, 8));
        o.position.set(x, alt(x, z) - 0.02, z); o.rotation.set((hash(i, j, 9) - 0.5) * 0.25, hash(i, j, 10) * 6.28, (hash(i, j, 11) - 0.5) * 0.25); o.scale.set(e * (0.8 + hash(i, j, 12) * 0.5), e * (0.7 + hash(i, j, 13) * 0.6), e * (0.8 + hash(i, j, 14) * 0.5)); o.updateMatrix();
        im.setMatrixAt(n, o.matrix); im.setColorAt(n, c); n++;
      }
      im.count = n; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
    return { im, mira(camara, D) {
      im.visible = D >= DESDE && D < CERCA; if (!im.visible) return;
      const e = camara.matrixWorld.elements, vy = -e[9], x = camara.position.x - e[8] * D, z = camara.position.z - e[10] * D;   /* el suelo que mira el centro de la pantalla */
      if (vy < -0.05 && Math.hypot(x - cx, z - cz) > R * 0.3) rellena(x, z);
    } };
  };
  /* BT7: dos capas: la de cerca (la de siempre) y otra más suelta y alta, que llega más lejos: en la vista normal también se ve hierba */
  const capasM = [hazMatas(5200, 58, 1.45, 0.62 * 1.25, 0, 120), hazMatas(4200, 135, 3.6, 0.62 * 1.25 * 1.5, 60, 360)], matas = { mira(c, D) { for (const k of capasM) k.mira(c, D); } };

  /* ---------- BT6: el agua (una cinta que sigue el cauce: reflejo del cielo, corriente y espuma en la orilla) y las cañas de las orillas ---------- */
  if (RIO) {
    const pos = [], uv = [], idx = [], N = 150, LZ = 1250, A = ANR + 5;
    for (let i = 0; i <= N; i++) { const z = -LZ + 2 * LZ * i / N, x = rioX(z); pos.push(x - A, 0.1, z, x + A, 0.1, z); uv.push(-A, z, A, z); if (i < N) { const b = i * 2; idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } }
    const ga = new THREE.BufferGeometry(); ga.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ga.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); ga.setIndex(idx);
    const ma = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
      uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uRuido, uT, uSol: { value: SOL }, uH: { value: new THREE.Color(HORIZ) } },
      vertexShader: `varying vec2 vUv; varying vec3 vP;
      #include <fog_pars_vertex>
      void main(){ vUv = uv; vP = position; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
      fragmentShader: `varying vec2 vUv; varying vec3 vP; uniform sampler2D uRuido; uniform float uT; uniform vec3 uSol, uH;
      #include <fog_pars_fragment>
      void main(){ float n = texture2D(uRuido, vP.xz * 0.013 + 0.3).b, d = abs(vUv.x) + (n - 0.5) * 7.0, hondo = 1.0 - smoothstep(4.0, ${ANR.toFixed(1)}, d), a = 1.0 - smoothstep(${(ANR - 2).toFixed(1)}, ${(ANR + 1).toFixed(1)}, d);
        vec2 q = vec2(vUv.x, vP.z); float dist = distance(vP, cameraPosition), cerca = 1.0 - smoothstep(60.0, 420.0, dist);
        vec2 r1 = texture2D(uRuido, q * vec2(0.034, 0.015) + vec2(0.0, -uT * 0.021)).gb - 0.5, r2 = texture2D(uRuido, q * vec2(0.11, 0.06) + vec2(0.13, -uT * 0.05)).bg - 0.5;
        vec3 nn = normalize(vec3((r1.x * 0.22 + r2.x * 0.2 * cerca), 1.0, (r1.y * 0.22 + r2.y * 0.2 * cerca))), v = normalize(cameraPosition - vP);
        float fr = 0.04 + 0.45 * pow(1.0 - max(dot(nn, v), 0.0), 4.0);
        vec3 fondo = mix(vec3(0.17, 0.14, 0.07), vec3(0.045, 0.085, 0.06), hondo) * (0.9 + r1.x * 0.7), cielo = mix(uH * 0.36, vec3(0.2, 0.29, 0.35), clamp(reflect(-v, nn).y * 1.5, 0.0, 1.0));
        vec3 c = mix(fondo, cielo, clamp(fr + 0.14, 0.0, 0.7));
        c += vec3(1.0, 0.78, 0.5) * pow(max(dot(reflect(-v, nn), uSol), 0.0), 260.0) * 0.5;
        float es = smoothstep(${(ANR - 5).toFixed(1)}, ${(ANR - 1).toFixed(1)}, d) * smoothstep(0.08, 0.26, r2.x + r1.y * 0.5); c = mix(c, vec3(0.5, 0.46, 0.38), es * 0.3 * cerca);
        gl_FragColor = vec4(c, a * mix(0.6, 0.95, smoothstep(0.0, 0.5, hondo)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` });
    const agua = new THREE.Mesh(ga, ma); agua.frustumCulled = false; pon(agua, 'agua');
    let sc = 5; const az = () => { sc = (sc * 16807) % 2147483647; return (sc - 1) / 2147483646; }, NC = 1400;
    const mc = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); mc.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); }; mc.customProgramCacheKey = () => 'bt6-canas';   /* la cara de atrás, tan clara */
    const ca = new THREE.InstancedMesh(geoMata(THREE, 9, az), mc, NC), o = new THREE.Object3D(), cc = new THREE.Color();
    for (let i = 0; i < NC; i++) { let z = 0; do z = (az() - 0.5) * 1500; while (ruido(z * 0.004, 0.3, 1) < 0.5 && az() < 0.94);   /* en matorrales, no en fila */
      const lado = az() < 0.5 ? -1 : 1, x = rioX(z) + lado * (ANR - 2 + az() * az() * 9), h = 1.3 + az() * 1.5; o.position.set(x, alt(x, z) - 0.05, z); o.rotation.set(0, az() * 6.28, 0); o.scale.set(1.5 + az(), h, 1.5 + az()); o.updateMatrix(); ca.setMatrixAt(i, o.matrix); ca.setColorAt(i, cc.set(az() < 0.6 ? '#7d8a3e' : '#b0a058').multiplyScalar(0.75 + az() * 0.4)); }
    ca.frustumCulled = false; pon(ca, 'hierba');
  }

  /* ---------- sombra fija de árboles y peñascos, echada hacia donde cae la sombra del sol (una llamada) ---------- */
  const L2 = Math.hypot(SOL.x, SOL.z), DX = -SOL.x / L2, DZ = -SOL.z / L2, largoSol = L2 / SOL.y;   /* metros de sombra por metro de alto */
  const cS = document.createElement('canvas'); cS.width = cS.height = 64;
  { const gc = cS.getContext('2d'), r = gc.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(0.45, 'rgba(0,0,0,.7)'); r.addColorStop(1, 'rgba(0,0,0,0)'); gc.fillStyle = r; gc.fillRect(0, 0, 64, 64); }
  const tS = new THREE.CanvasTexture(cS), gS = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); texs.push(tS);
  const matS = new THREE.MeshBasicMaterial({ map: tS, transparent: true, opacity: 0.42, depthWrite: false, color: 0x1a1408, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  function sombras(lista) {
    if (!lista.length) return;
    const som = new THREE.InstancedMesh(gS, matS, lista.length);
    const Qs = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(DX, DZ)), M = new THREE.Matrix4(), Ps = new THREE.Vector3(), Es = new THREE.Vector3();
    lista.forEach(([x, z, an, la], i) => { const px = x + DX * la * 0.35, pz = z + DZ * la * 0.35; Ps.set(px, alt(px, pz) + 0.08, pz); Es.set(an, 1, la); M.compose(Ps, Qs, Es); som.setMatrixAt(i, M); });
    som.frustumCulled = false; som.renderOrder = 1; pon(som, 'sombras');
  }
  sombras(FIJAS);

  /* ---------- BT1 (2.ª vuelta): dentro del llano también hay árboles, piedras y cipreses junto a las sendas, como a pie; solo donde no
     estorban: fuera del rectángulo que ocupan los dos ejércitos al empezar, con holgura para que avancen. Se ponen en el primer tick,
     cuando se sabe dónde están (el simulador no tiene terreno: los árboles no cambian nada de lo que se juega) ---------- */
  let dentroPuesto = false;
  function ponDentro(S) {
    dentroPuesto = true; if (!S || !S.man || !S.man.length) return;
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const u of S.man) { x0 = Math.min(x0, u.x); x1 = Math.max(x1, u.x); z0 = Math.min(z0, -u.y); z1 = Math.max(z1, -u.y); }
    x0 -= 45; x1 += 45; z0 -= 70; z1 += 70;   /* holgura: el frente que pueden desplegar y la retaguardia; entre los dos ejércitos queda libre */
    const libre = (x, z, r) => dRio(x, z) > ANR + 4 + r && (x < x0 - r || x > x1 + r || z < z0 - r || z > z1 + r) && Math.abs(x) < LLANO.x + 320 && Math.abs(z) < LLANO.z + 300;   /* y una orla de 300 m alrededor del llano */
    const arb = { cipres: [], olivo: [], pino: [] }, nuevas = [], o = new THREE.Object3D(), E = new THREE.Euler(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3();
    const arbol = (tipo, x, z, k) => { const e = UNIT_SCALE * k * (0.75 + rnd() * 0.6) * (tipo === 'pino' ? 0.8 : 1); arb[tipo].push(new THREE.Matrix4().compose(V.set(x, alt(x, z) - 0.2, z), Q.setFromEuler(E.set(0, rnd() * 6.28, 0)), SC.set(e, e * (0.9 + rnd() * 0.25), e))); nuevas.push([x, z, (tipo === 'cipres' ? 1.3 : 2.6) * e, (tipo === 'cipres' ? 6 : 7) * e]); };
    /* bosquetes de olivos y pinos (las encinas del campo de a pie) */
    const nB = Math.round(CV.arb / 3);
    for (let k = 0, intentos = 0; k < nB && intentos < nB * 20; intentos++) {
      const cx = (rnd() - 0.5) * 2 * (LLANO.x + 300), cz = (rnd() - 0.5) * 2 * (LLANO.z + 280); if (!libre(cx, cz, 12) || masSenda(cx, cz) > 0.1) continue;
      k++; const n = 4 + Math.floor(rnd() * 10), pino = rnd() < 0.15;   /* el pino tiene 1 000 triángulos: pocos */
      for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * 22, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (libre(x, z, 0)) arbol(pino && rnd() < 0.7 ? 'pino' : 'olivo', x, z, 1.9); }   /* algo mayores, como las figuras de lejos (licencia de vista) */
    }
    /* hileras de cipreses junto a las sendas, como el lindero de a pie */
    for (let x = -LLANO.x; x < LLANO.x; x += 9 + rnd() * 7) { const z = sendaZ(x) - 9; if (rnd() > 0.2 && libre(x, z, 0)) arbol('cipres', x, z, 1.15); }
    for (let z = -LLANO.z; z < LLANO.z; z += 9 + rnd() * 7) { const x = sendaX(z) + 10; if (rnd() > 0.25 && libre(x, z, 0)) arbol('cipres', x, z, 1.15); }
    for (const t in arb) { const m = St.staticInstances(t, arb[t]); if (m) pon(m); }
    /* peñascos y piedras sueltas en las mismas zonas (una llamada) */
    const lista = []; for (let i = 0; i < 160; i++) { const x = (rnd() - 0.5) * 2 * LLANO.x, z = (rnd() - 0.5) * 2 * LLANO.z; if (libre(x, z, 5)) { const s = rnd() < 0.2 ? 2 + rnd() * 3 : 0.5 + rnd() * 1.2; o.position.set(x, alt(x, z) - s * 0.12, z); o.rotation.set((rnd() - 0.5) * 0.5, rnd() * 6.28, (rnd() - 0.5) * 0.5); o.scale.set(s * (0.8 + rnd() * 0.5), s * (0.7 + rnd() * 0.6), s * (0.8 + rnd() * 0.5)); o.updateMatrix(); lista.push(o.matrix.clone()); if (s > 1.2) nuevas.push([x, z, s * 1.6, s * 3.2]); } }
    if (lista.length && gPiedra) { const im = new THREE.InstancedMesh(gPiedra, matPiedra, lista.length); const c = new THREE.Color(); lista.forEach((m, i) => { im.setMatrixAt(i, m); im.setColorAt(i, c.setHSL(0.09 + rnd() * 0.04, 0.12 + rnd() * 0.1, 0.62 + rnd() * 0.2)); }); im.frustumCulled = false; pon(im); }
    sombras(nuevas);
  }

  /* ---------- polvo que levantan los pies: nubecillas donde se marcha o se lucha; a contraluz se doran (una llamada, 420 puntos). CG8a: y una nube grande donde chocan (golpe) ---------- */
  const NP = 420, pPos = new Float32Array(NP * 3), pVida = new Float32Array(NP).fill(1), pTam = new Float32Array(NP), pVel = new Float32Array(NP * 2);
  const gPol = new THREE.BufferGeometry(); gPol.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); gPol.setAttribute('aVida', new THREE.BufferAttribute(pVida, 1)); gPol.setAttribute('aTam', new THREE.BufferAttribute(pTam, 1));
  const POL_U = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uSol: { value: SOL }, uEsc: { value: 400 } };
  const polvo = new THREE.Points(gPol, new THREE.ShaderMaterial({ uniforms: POL_U, transparent: true, depthWrite: false, fog: true,
    vertexShader: `attribute float aVida, aTam; uniform float uEsc; uniform vec3 uSol, fogColor; uniform float fogDensity; varying vec4 vC; varying vec2 vAl;
      #include <tonemapping_pars_fragment>
      void main(){ vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
        float t = clamp(aVida, 0.0, 1.0), vA = t < 1.0 ? smoothstep(0.0, 0.15, t) * (1.0 - t) * mix(0.05, 1.0, smoothstep(16.0, 70.0, -mvPosition.z)) : 0.0;   /* UNA-1: de cerca el polvo se aclara y deja ver el duelo. BT2: más lejos (16–70 m): en la vista del oficial velaba todo */
        gl_PointSize = t < 1.0 ? min(aTam * (0.6 + 1.4 * t) * uEsc / max(1.0, -mvPosition.z), uEsc * 0.22) : 0.0; vAl = vec2(position.y, gl_PointSize * max(1.0, -mvPosition.z) / uEsc);   /* BT2: tope de tamaño: una nube pegada a la cámara llenaba la pantalla y ahogaba la tarjeta gráfica */
        vec3 vista = normalize(position - cameraPosition); float luz = pow(max(dot(vista, normalize(vec3(uSol.x, 0.3, uSol.z))), 0.0), 3.0);
        /* BT8: el color, el tono y la bruma, una vez por mota y no en cada pixel: son iguales en toda ella */
        vec3 c = CustomToneMapping(mix(vec3(0.36, 0.28, 0.18), vec3(0.5, 0.39, 0.24), luz));   /* BT7: polvo de tierra, no niebla blanca */
        c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(0.41666)) - 0.055, step(vec3(0.0031308), c));
        c = mix(c, fogColor, 1.0 - exp(-fogDensity * fogDensity * mvPosition.z * mvPosition.z)); vC = vec4(c, vA * 0.2);
      }`,
    fragmentShader: `varying vec4 vC; varying vec2 vAl;
      void main(){ vec2 q = gl_PointCoord - 0.5; float r = max(0.0, 1.0 - dot(q, q) * 4.0);
        gl_FragColor = vec4(vC.rgb, vC.a * r * r * smoothstep(-0.2, 2.4, vAl.x + (0.5 - gl_PointCoord.y) * vAl.y));   /* BT7: se deshace al llegar al suelo en vez de cortarse */
      }` }));
  polvo.frustumCulled = false; polvo.renderOrder = 4; pon(polvo, 'polvo');
  let sigP = 0; const antes = new Map();
  function soltarPolvo(x, z, tam) { const i = sigP; sigP = (sigP + 1) % NP; pPos[i * 3] = x; pPos[i * 3 + 1] = 0.6 + rnd() * 0.8; pPos[i * 3 + 2] = z; pVida[i] = 0; pTam[i] = tam; pVel[i * 2] = (rnd() - 0.5) * 1.2; pVel[i * 2 + 1] = (rnd() - 0.5) * 1.2; }
  /* CG8a: el golpe de un choque o una carga: una cortina de polvo a lo largo del frente (x, z del centro, ancho en m, a = dirección del frente) */
  function golpe(x, z, ancho, a, fuerza) {
    const n = Math.round(14 + 10 * fuerza), ca = Math.cos(a), sa = Math.sin(a);
    for (let k = 0; k < n; k++) { const l = (rnd() - 0.5) * ancho; soltarPolvo(x + ca * l + (rnd() - 0.5) * 4, z - sa * l + (rnd() - 0.5) * 4, (10 + rnd() * 9) * fuerza); const i = (sigP + NP - 1) % NP; pVel[i * 2] *= 3; pVel[i * 2 + 1] *= 3; pPos[i * 3 + 1] = 0.5 + rnd() * 2.5; }
  }
  /* la herida del que cae: unas gotas que saltan hacia donde iba el arma y caen al suelo (una llamada, 200 puntos). Se ve de cerca; de lejos no se nota */
  const NG = 200, gPos = new Float32Array(NG * 3).fill(-99), gVel = new Float32Array(NG * 3), gVida = new Float32Array(NG).fill(9), gGo = new THREE.BufferGeometry(); let sigG = 0;
  gGo.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
  const gotas = new THREE.Points(gGo, new THREE.PointsMaterial({ color: '#6e0d0a', size: 0.045, sizeAttenuation: true, transparent: true, opacity: 0.92, depthWrite: false })); gotas.material.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  if (length(gl_PointCoord - 0.5) > 0.5) discard;'); }; gotas.frustumCulled = false; gotas.renderOrder = 3; pon(gotas, 'gotas');
  function herida(x, y, z, dx, dz, n) { for (let k = 0; k < n; k++) { const i = sigG; sigG = (sigG + 1) % NG; const v = 0.4 + rnd() * 1.7; gPos[i * 3] = x + (rnd() - 0.5) * 0.1; gPos[i * 3 + 1] = y + (rnd() - 0.5) * 0.12; gPos[i * 3 + 2] = z + (rnd() - 0.5) * 0.1; gVel[i * 3] = dx * v + (rnd() - 0.5) * 1.3; gVel[i * 3 + 1] = rnd() * 0.7 - 0.1; gVel[i * 3 + 2] = dz * v + (rnd() - 0.5) * 1.3; gVida[i] = 0; } }
  function mueveGotas(dt) { for (let i = 0; i < NG; i++) { if (gVida[i] > 5) continue; gVida[i] += dt; const j = i * 3; if (gVida[i] > 5) { gPos[j + 1] = -99; continue; } const s = alt(gPos[j], gPos[j + 2]) + 0.03; if (gPos[j + 1] > s) { gVel[j + 1] -= 9.8 * dt; gPos[j] += gVel[j] * dt; gPos[j + 1] = Math.max(s, gPos[j + 1] + gVel[j + 1] * dt); gPos[j + 2] += gVel[j + 2] * dt; } } gGo.attributes.position.needsUpdate = true; }
  /* el golpe que da en el escudo o en otro hierro: polvo y astillas del cuero y la madera, o unas pocas chispas (una llamada, 240 puntos) */
  const NI = 240, iPos = new Float32Array(NI * 3).fill(-99), iVel = new Float32Array(NI * 3), iVida = new Float32Array(NI).fill(9), iDura = new Float32Array(NI).fill(1), iCol = new Float32Array(NI * 4), iTam = new Float32Array(NI), gIm = new THREE.BufferGeometry(); let sigI = 0, hayIm = 0;
  gIm.setAttribute('position', new THREE.BufferAttribute(iPos, 3)); gIm.setAttribute('aCol', new THREE.BufferAttribute(iCol, 4)); gIm.setAttribute('aTam', new THREE.BufferAttribute(iTam, 1));
  const impactos = new THREE.Points(gIm, new THREE.ShaderMaterial({ uniforms: { uAlto: { value: 720 } }, transparent: true, depthWrite: false,
    vertexShader: 'attribute vec4 aCol; attribute float aTam; uniform float uAlto; varying vec4 vC; void main() { vC = aCol; vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = clamp(aTam * projectionMatrix[1][1] * uAlto * 0.5 / max(0.3, -m.z), 0.0, uAlto * 0.2); }',
    fragmentShader: 'varying vec4 vC; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; float a = vC.a * (vC.a > 0.6 ? step(r, 1.0) : pow(max(0.0, 1.0 - r), 1.5)); if (a < 0.01) discard; gl_FragColor = vec4(vC.rgb, a); }' }));
  impactos.frustumCulled = false; impactos.renderOrder = 5; pon(impactos, 'impactos');
  function mota(x, y, z, vx, vy, vz, tam, dura, r, g, b, a) { const i = sigI, j = i * 3; sigI = (sigI + 1) % NI; iPos[j] = x; iPos[j + 1] = y; iPos[j + 2] = z; iVel[j] = vx; iVel[j + 1] = vy; iVel[j + 2] = vz; iTam[i] = tam; iDura[i] = dura; iVida[i] = 0; iCol.set([r, g, b, a], i * 4); hayIm = 1; }
  function impacto(x, y, z, dx, dz, que) {
    const al = (v) => (rnd() - 0.5) * v;
    if (que === 'hierro') for (let k = 0; k < 7; k++) { const v = 1 + rnd() * 2.4; mota(x, y, z, dx * v * 0.5 + al(3), rnd() * 2.2, dz * v * 0.5 + al(3), 0.011 + rnd() * 0.008, 0.12 + rnd() * 0.2, 1, 0.78, 0.42, 0.95); }
    else for (let k = 0; k < 5; k++) mota(x, y, z, dx * (0.8 + rnd()) + al(1.8), 0.4 + rnd() * 1.4, dz * (0.8 + rnd()) + al(1.8), 0.012 + rnd() * 0.014, 0.45 + rnd() * 0.3, 0.27, 0.16, 0.08, 0.9);
    for (let k = 0; k < (que === 'hierro' ? 1 : 4); k++) mota(x + al(0.12), y + al(0.2), z + al(0.12), dx * 0.35 + al(0.5), 0.1 + rnd() * 0.25, dz * 0.35 + al(0.5), 0.22 + rnd() * 0.16, 0.45 + rnd() * 0.35, 0.62, 0.52, 0.38, 0.26);
  }
  function mueveImpactos(dt, altoPx) {
    if (altoPx) impactos.material.uniforms.uAlto.value = altoPx; if (!hayIm) return; hayIm = 0;
    for (let i = 0; i < NI; i++) { if (iVida[i] >= iDura[i]) continue; const j = i * 3; iVida[i] += dt; if (iVida[i] >= iDura[i]) { iPos[j + 1] = -99; continue; } hayIm = 1; const nube = iTam[i] > 0.1;
      if (nube) { const f = Math.exp(-3 * dt); iVel[j] *= f; iVel[j + 2] *= f; iTam[i] += 0.5 * dt; iCol[i * 4 + 3] = 0.26 * (1 - iVida[i] / iDura[i]); } else iVel[j + 1] -= 9.8 * dt;
      for (let c = 0; c < 3; c++) iPos[j + c] += iVel[j + c] * dt; }
    for (const k in gIm.attributes) gIm.attributes[k].needsUpdate = true;
  }
  let reloj = 0, ultimaD = 400;
  function tick(dt, S, Sim, camara, altoPx) {
    if (!dentroPuesto && S) ponDentro(S);
    if (camara) { camara.updateMatrixWorld(); const D = ultimaD = distanciaVista(camara); escena.fog.density = brumaPara(D); matas.mira(camara, D); }   /* BT1: la bruma y la hierba, según lo cerca que mires */
    if (dt > 0) { reloj += dt; uT.value = reloj; }
    if (camara && altoPx) POL_U.uEsc.value = altoPx / (2 * Math.tan(camara.fov * Math.PI / 360));
    if (S) { pisaTropas(S, Sim, dt); raReloj += dt > 0 ? dt : 0; if (raSucio && (raReloj > 0.25 || !(dt > 0))) { raT.needsUpdate = true; raSucio = false; raReloj = 0; } }   /* SELVA-1: el rastro sube a la gráfica 4 veces por segundo */
    if (!(dt > 0) || !S) return;
    mueveGotas(dt); mueveImpactos(dt, altoPx);
    for (let i = 0; i < NP; i++) if (pVida[i] < 1) { pVida[i] = Math.min(1, pVida[i] + dt / 3.2); pPos[i * 3] += pVel[i * 2] * dt; pPos[i * 3 + 2] += pVel[i * 2 + 1] * dt; pPos[i * 3 + 1] += dt * 0.9; }
    for (const u of S.man) {
      if (u.estado !== 'firme' && u.estado !== 'duda' && u.estado !== 'huye') { antes.delete(u.id); continue; }
      const a = antes.get(u.id), v = a ? Math.hypot(u.x - a.x, u.y - a.y) / dt : 0; antes.set(u.id, { x: u.x, y: u.y });
      const lucha = S.cont && S.cont[u.id] && S.cont[u.id].length > 0, ritmo = (lucha ? 2.2 : 0) + (v > 0.6 ? Math.min(2.6, v * 0.55) : 0);
      if (ritmo <= 0 || rnd() > ritmo * dt * 3) continue;
      const fr = Sim && Sim.frente ? Sim.frente(u) : 30, l = (rnd() - 0.5) * fr, lx = -Math.sin(u.a), ly = Math.cos(u.a), atras = lucha ? 0 : -6 * rnd();
      soltarPolvo(u.x + lx * l + Math.cos(u.a) * atras, -(u.y + ly * l + Math.sin(u.a) * atras), lucha ? 7 + rnd() * 6 : 5 + rnd() * 4);
    }
    gPol.attributes.position.needsUpdate = true; gPol.attributes.aVida.needsUpdate = true; gPol.attributes.aTam.needsUpdate = true;
  }

  /* BT1: para las pruebas (test/graficos-bt1.mjs): el mismo mundo que a pie */
  if (typeof window !== 'undefined') window.__mundo = { rastro: () => { let s = 0, n = 0; for (const v of raD) { s += v; if (v > 40) n++; } return { media: s / raD.length / 255, casillas: n }; }, id: MUNDO.id, sol: sol.color.getHexString(), bruma: escena.fog.color.getHexString(), horiz: escena.background.getHexString(), suelo: SUELO_GLSL.length, exposicion: renderer ? renderer.toneMappingExposure : null, densidad: () => escena.fog.density, vista: () => ultimaD, matas: () => matas.im.visible ? matas.im.count : 0 };
  return { rio: RIO ? { x: rioX, an: ANR } : null, alt, sol, SOL, HORIZ, sombra: { dx: DX, dz: DZ, largo: largoSol }, tick, golpe, herida, impacto,
    soltar() {
      for (const o of puestos) { escena.remove(o); if (o.geometry) o.geometry.dispose(); }   /* los árboles (grupos) comparten geometría con el resto del juego: no se sueltan */
      for (const t of texs) t.dispose(); puestos.length = 0; texs.length = 0; escena.fog = null; escena.environment = null; if (typeof window !== 'undefined') delete window.__mundo;
    } };
}
